/**
 * Güncelleme akışı prototipi (0131). Ağ, imza ve kurulum işleri dışarıdan verilir; gerçek bir hizmete bağlı değildir.
 * Ayrıntılı tasarım: docs/architecture/GUNCELLEME.md. Kurulum adımı yalnız imza doğrulanmış ve bütün kayıtlar
 * tamamlanmışken çağrılır; ondan önceki her hata çalışan sürümü olduğu gibi bırakır.
 */

/** Yayın anahtarı ve imzalı yayın hazır olmadan açılmaz. */
export const GUNCELLEME_ACIK = false;

const PLATFORM = "windows-x86_64";
/** İndirilebilecek tek yer; bilgi dosyası başka adres gösteremez. */
const YAYIN =
  "https://github.com/kilicaslanmustafaberk/PraxByte/releases/download/";

export interface Bilgi {
  surum: string;
  notlar: string;
  tarih: string;
  adres: string;
  imza: string;
}

const SURUM =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

function parcala(s: string) {
  const m = SURUM.exec(s);
  if (!m) return null;
  return { sayi: [m[1], m[2], m[3]].map(Number), ek: m[4]?.split(".") ?? null };
}

/** Anlamsal sürüm karşılaştırması: a yeniyse artı, eskiyse eksi. Okunamayan sürümde null. */
export function surumKarsilastir(a: string, b: string): number | null {
  const x = parcala(a);
  const y = parcala(b);
  if (!x || !y) return null;
  for (let i = 0; i < 3; i++) {
    const f = (x.sayi[i] ?? 0) - (y.sayi[i] ?? 0);
    if (f) return f;
  }
  // Aday sürüm, aynı numaralı asıl sürümden eskidir.
  if (!x.ek || !y.ek) return (x.ek ? 0 : 1) - (y.ek ? 0 : 1);
  for (let i = 0; i < Math.max(x.ek.length, y.ek.length); i++) {
    const p = x.ek[i];
    const q = y.ek[i];
    if (p === undefined) return -1;
    if (q === undefined) return 1;
    if (p === q) continue;
    const ps = /^\d+$/.test(p);
    const qs = /^\d+$/.test(q);
    if (ps && qs) return Number(p) - Number(q);
    if (ps !== qs) return ps ? -1 : 1;
    return p < q ? -1 : 1;
  }
  return 0;
}

/** Tauri'nin `latest.json` biçimini çözer. Eksik, bozuk ya da yabancı adresli bilgi kabul edilmez. */
export function bilgiCoz(metin: string): Bilgi | null {
  if (metin.length > 100_000) return null;
  let j: Record<string, unknown>;
  try {
    j = JSON.parse(metin);
  } catch {
    return null;
  }
  const p = (j?.platforms as Record<string, Record<string, unknown>>)?.[
    PLATFORM
  ];
  const { version, notes = "", pub_date: tarih } = j ?? {};
  if (
    typeof version !== "string" ||
    !parcala(version) ||
    typeof notes !== "string" ||
    typeof tarih !== "string" ||
    Number.isNaN(Date.parse(tarih)) ||
    typeof p?.url !== "string" ||
    typeof p.signature !== "string" ||
    !p.signature.trim()
  )
    return null;
  // Adres çözülünce de yayın klasöründe kalmalı ("..", kullanıcı adı ve başka sunucu geçmez).
  let adres: string;
  try {
    adres = new URL(p.url).href;
  } catch {
    return null;
  }
  // Ad ve sürüm tam eşleşmeli: derleyici paketi ya da başka sürümün dosyası uygulama güncellemesi sayılmaz.
  if (adres !== `${YAYIN}v${version}/PraxByte_${version}_x64-setup.exe`)
    return null;
  return { surum: version, notlar: notes, tarih, adres, imza: p.signature };
}

export type Durum =
  | { ad: "guncel" }
  | { ad: "yeni"; bilgi: Bilgi }
  | { ad: "indiriliyor"; alinan: number; toplam: number }
  | { ad: "hazir"; bilgi: Bilgi }
  | { ad: "kuruluyor" }
  | { ad: "iptal" }
  | {
      ad: "hata";
      neden:
        | "cevrimdisi"
        | "bilgi-bozuk"
        | "surum-okunamadi"
        | "yer-yok"
        | "yarida-kaldi"
        | "imza-gecersiz"
        | "kayit-bekliyor"
        | "kurulamadi";
    };

/** Ağ, disk, imza ve kurulum; üretimde Rust tarafı, testte sahte uygulama verir. */
export interface Baglanti {
  bilgiAl(signal: AbortSignal): Promise<string>;
  bosAlan(): Promise<number>;
  indir(
    adres: string,
    signal: AbortSignal,
  ): Promise<{ toplam: number; parcalar: AsyncIterable<Uint8Array> }>;
  imzaDogru(veri: Uint8Array, imza: string): Promise<boolean>;
  /** Not, taslak, ayar ve veritabanı yazımlarını bitirir; bitmediyse false döner. */
  kayitlariBitir(): Promise<boolean>;
  yedekAl(): Promise<boolean>;
  kur(veri: Uint8Array): Promise<void>;
}

const hata = (neden: Extract<Durum, { ad: "hata" }>["neden"]): Durum => ({
  ad: "hata",
  neden,
});

/** Kararlı kanal "-beta.1" gibi ekli deneme sürümlerini önermez. */
export type Kanal = "kararli" | "beta";

export async function denetle(
  b: Pick<Baglanti, "bilgiAl">,
  yuklu: string,
  signal: AbortSignal,
  kanal: Kanal = "kararli",
): Promise<Durum> {
  let metin: string;
  try {
    metin = await b.bilgiAl(signal);
  } catch {
    return signal.aborted ? { ad: "iptal" } : hata("cevrimdisi");
  }
  const bilgi = bilgiCoz(metin);
  if (!bilgi) return hata("bilgi-bozuk");
  const fark = surumKarsilastir(bilgi.surum, yuklu);
  if (fark === null) return hata("surum-okunamadi");
  if (kanal === "kararli" && parcala(bilgi.surum)?.ek) return { ad: "guncel" };
  // Eski sürüm de "güncel" sayılır: eskiye düşürme hiç önerilmez.
  return fark > 0 ? { ad: "yeni", bilgi } : { ad: "guncel" };
}

/** İndirir ve doğrular. Kurmaz; doğrulanan veri yalnız bu işlevin sonucunda bulunur. */
export async function indir(
  b: Baglanti,
  bilgi: Bilgi,
  signal: AbortSignal,
  bildir: (d: Durum) => void = () => {},
): Promise<{ durum: Durum; veri: Uint8Array | null }> {
  const bitir = (durum: Durum) => ({ durum, veri: null });
  let veri: Uint8Array;
  try {
    const { toplam, parcalar } = await b.indir(bilgi.adres, signal);
    if (!Number.isSafeInteger(toplam) || toplam <= 0)
      return bitir(hata("yarida-kaldi"));
    // Kurulum dosyası ve açılmış hâli birlikte yer ister.
    if ((await b.bosAlan()) < toplam * 4) return bitir(hata("yer-yok"));
    veri = new Uint8Array(toplam);
    let alinan = 0;
    for await (const p of parcalar) {
      if (signal.aborted) return bitir({ ad: "iptal" });
      if (alinan + p.length > toplam) return bitir(hata("yarida-kaldi"));
      veri.set(p, alinan);
      alinan += p.length;
      bildir({ ad: "indiriliyor", alinan, toplam });
    }
    if (signal.aborted) return bitir({ ad: "iptal" });
    if (alinan !== toplam) return bitir(hata("yarida-kaldi"));
  } catch {
    return bitir(signal.aborted ? { ad: "iptal" } : hata("yarida-kaldi"));
  }
  if (!(await b.imzaDogru(veri, bilgi.imza).catch(() => false)))
    return bitir(hata("imza-gecersiz"));
  return { durum: { ad: "hazir", bilgi }, veri };
}

/** Yalnız öğrenci "Kur ve yeniden başlat" deyince çağrılır. */
export async function kur(
  b: Baglanti,
  bilgi: Bilgi,
  veri: Uint8Array,
): Promise<Durum> {
  if (!(await b.kayitlariBitir().catch(() => false)))
    return hata("kayit-bekliyor");
  if (!(await b.yedekAl().catch(() => false))) return hata("kayit-bekliyor");
  // Bekleme sırasında veri değişmiş olamaz, yine de kurmadan hemen önce bir kez daha doğrulanır.
  if (!(await b.imzaDogru(veri, bilgi.imza).catch(() => false)))
    return hata("imza-gecersiz");
  try {
    await b.kur(veri);
    return { ad: "kuruluyor" };
  } catch {
    return hata("kurulamadi");
  }
}

/**
 * "Kapanırken kur" seçeneği: doğrulanan güncelleme uygulama kapanana kadar bekler. Kurulamazsa uygulama yine
 * olağan biçimde kapanır; çalışan sürüm ve kayıtlar değişmez. Vazgeçilen güncelleme kurulmaz.
 */
export function kapanistaKur(b: Baglanti) {
  let bekleyen: { bilgi: Bilgi; veri: Uint8Array } | null = null;
  return {
    bekleyen: () => bekleyen?.bilgi ?? null,
    planla(bilgi: Bilgi, veri: Uint8Array) {
      bekleyen = { bilgi, veri };
    },
    vazgec() {
      bekleyen = null;
    },
    async kapanirken(): Promise<Durum | null> {
      const x = bekleyen;
      bekleyen = null;
      return x && kur(b, x.bilgi, x.veri);
    },
  };
}
