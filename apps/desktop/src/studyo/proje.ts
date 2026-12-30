/**
 * Kod Stüdyosu'nun çalışma kaydı (0137, K92; deneysel). Her çalışma profilin kayıtlarında tek gövdedir ve
 * profil yedeğine girer. Kaydedilmemiş metin ayrı bir taslak kaydında durur: uygulama beklenmedik kapanırsa
 * açılışta kurtarılır, asıl kaydın üzerine kendiliğinden yazılmaz.
 */
import { kayitDeposu } from "../profile/ogrenciKaydi.ts";

export type StudyoDili = "cpp" | "c" | "python" | "javascript";
export const STUDYO_DILLERI: Record<
  StudyoDili,
  { ad: string; uzanti: string; giris: string; ilk: string; kod: RegExp }
> = {
  cpp: {
    ad: "C++",
    uzanti: "cpp",
    giris: "main.cpp",
    kod: /\.(cpp|cc|cxx|h|hpp)$/i,
    ilk: '#include <iostream>\n\nint main() {\n    std::cout << "Merhaba\\n";\n    return 0;\n}\n',
  },
  c: {
    ad: "C",
    uzanti: "c",
    giris: "main.c",
    kod: /\.(c|h)$/i,
    ilk: '#include <stdio.h>\n\nint main(void) {\n    printf("Merhaba\\n");\n    return 0;\n}\n',
  },
  python: {
    ad: "Python",
    uzanti: "py",
    giris: "main.py",
    kod: /\.py$/i,
    ilk: 'print("Merhaba")\n',
  },
  javascript: {
    ad: "JavaScript",
    uzanti: "js",
    giris: "main.js",
    kod: /\.js$/i,
    ilk: 'console.log("Merhaba");\n',
  },
};

export interface Dosya {
  /** Çalışmanın içindeki göreli yol; ayırıcı her zaman "/". */
  yol: string;
  kod: string;
}
export interface Calisma {
  id: string;
  ad: string;
  dil: StudyoDili;
  tur: "hizli" | "proje";
  /** Çalıştırılan dosyanın yolu. */
  giris: string;
  dosyalar: Dosya[];
  /** İçinde dosya olmayan klasörler de korunur. */
  klasorler: string[];
  /** Açık sekmeler; yeniden açılınca aynı düzen gelir. */
  acik: string[];
  etkin: string;
  /** Son değişiklik. */
  zaman: number;
  /** Çöp kutusuna atıldığı an. */
  silindi?: number;
}
type Depo = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export const AILE = "studyo-kayit";
export const CALISMA_EN_COK = 50;
export const DOSYA_EN_COK = 40;
/** Bir çalışmanın bütün kodu; profil kaydının 1 MB sınırının güvenle altında. */
export const METIN_EN_COK = 300_000;

const KIMLIK = /^[\w-]{1,40}$/;
const PARCA = /^[\p{L}\p{N}_.\- ]{1,60}$/u;
/** Windows'ta dosya adı olamayan aygıt adları; çalışma ileride klasöre aktarılabilsin. */
const AYGIT = /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i;
export type YolSorunu = "bos" | "gecersiz" | "var" | "derin";

/** Yolu düzeltip denetler. Çalışmanın dışına çıkan yol kabul edilmez. */
export function yolDenetle(
  yol: string,
  dolu: readonly string[] = [],
): { yol: string } | { sorun: YolSorunu } {
  const y = yol.trim().replaceAll("\\", "/").normalize("NFC");
  if (!y) return { sorun: "bos" };
  const p = y.split("/");
  if (p.length > 6 || y.length > 160) return { sorun: "derin" };
  if (
    p.some(
      (x) =>
        !PARCA.test(x) || AYGIT.test(x) || /^[ .]|[ .]$/.test(x) || x === "..",
    )
  )
    return { sorun: "gecersiz" };
  const k = kucuk(y);
  // "a" adlı dosya varken "a/b" açılamaz; tersi de geçerlidir.
  if (
    dolu.some((x) => {
      const d = kucuk(x);
      return d === k || k.startsWith(`${d}/`) || d.startsWith(`${k}/`);
    })
  )
    return { sorun: "var" };
  return { yol: y };
}
const kucuk = (x: string) => x.toLowerCase();

function calismaOku(v: unknown, id: string): Calisma | null {
  const c = v as Partial<Calisma> | null;
  if (
    !c ||
    typeof c.ad !== "string" ||
    !(String(c.dil) in STUDYO_DILLERI) ||
    !Array.isArray(c.dosyalar)
  )
    return null;
  const dosyalar: Dosya[] = [];
  for (const d of c.dosyalar) {
    if (typeof d?.yol !== "string" || typeof d.kod !== "string") return null;
    const y = yolDenetle(
      d.yol,
      dosyalar.map((x) => x.yol),
    );
    // Okunamayan tek dosya bile sessizce atılmaz; çalışma "açılamadı" diye gösterilir.
    if (!("yol" in y)) return null;
    dosyalar.push({ yol: y.yol, kod: d.kod });
  }
  const ilk = dosyalar[0];
  if (!ilk) return null;
  const varMi = (y: unknown): y is string => dosyalar.some((d) => d.yol === y);
  const acik = (Array.isArray(c.acik) ? c.acik : []).filter(varMi);
  const giris = varMi(c.giris) ? c.giris : ilk.yol;
  const etkin = varMi(c.etkin) ? c.etkin : (acik[0] ?? giris);
  return {
    id,
    ad: c.ad.slice(0, 60),
    dil: c.dil as StudyoDili,
    tur: c.tur === "proje" || dosyalar.length > 1 ? "proje" : "hizli",
    giris,
    dosyalar,
    klasorler: (Array.isArray(c.klasorler) ? c.klasorler : []).filter(
      (k) => typeof k === "string" && "yol" in yolDenetle(k),
    ),
    acik: [...new Set(acik.includes(etkin) ? acik : [...acik, etkin])],
    etkin,
    zaman: Number.isFinite(c.zaman) ? (c.zaman as number) : 0,
    ...(Number.isFinite(c.silindi) ? { silindi: c.silindi as number } : {}),
  };
}

/** Kimlik listesi; kayıt bozuksa null döner ve üzerine yazılmaz. */
function kimlikler(profil: string, depo: Depo): string[] | null {
  try {
    const l = JSON.parse(depo.getItem(`${AILE}-${profil}`) ?? "[]");
    return Array.isArray(l) &&
      l.every((x) => typeof x === "string" && KIMLIK.test(x))
      ? l
      : null;
  } catch {
    return null;
  }
}

export function calismaAc(
  profil: string,
  id: string,
  depo: Depo = kayitDeposu,
): Calisma | null {
  try {
    return calismaOku(
      JSON.parse(depo.getItem(`${AILE}-${profil}/${id}`) ?? "null"),
      id,
    );
  } catch {
    return null;
  }
}

/** Bütün çalışmalar, en son değişen önde. `bozuk`: listede olup okunamayanlar. */
export function calismalar(profil: string, depo: Depo = kayitDeposu) {
  const l = kimlikler(profil, depo);
  const liste: Calisma[] = [];
  let bozuk = l ? 0 : 1;
  for (const id of l ?? []) {
    const c = calismaAc(profil, id, depo);
    if (c) liste.push(c);
    else bozuk++;
  }
  liste.sort((a, b) => b.zaman - a.zaman);
  return {
    liste: liste.filter((c) => !c.silindi),
    cop: liste.filter((c) => c.silindi),
    bozuk,
  };
}

export const calismaBoyu = (c: Pick<Calisma, "dosyalar">) =>
  c.dosyalar.reduce((n, d) => n + d.kod.length, 0);

/** Çalışmayı saklar. Yer yoksa ya da depo yazamazsa false; ekran "Kaydedildi" demez. */
export function calismaSakla(
  profil: string,
  c: Calisma,
  depo: Depo = kayitDeposu,
): boolean {
  const l = kimlikler(profil, depo);
  if (
    !profil ||
    !l ||
    !KIMLIK.test(c.id) ||
    c.dosyalar.length > DOSYA_EN_COK ||
    calismaBoyu(c) > METIN_EN_COK ||
    (!l.includes(c.id) && l.length >= CALISMA_EN_COK)
  )
    return false;
  try {
    const { id, ...govde } = c;
    depo.setItem(
      `${AILE}-${profil}/${id}`,
      JSON.stringify({ surum: 1, ...govde }),
    );
    if (!l.includes(id))
      depo.setItem(`${AILE}-${profil}`, JSON.stringify([id, ...l]));
    return true;
  } catch {
    return false;
  }
}

/** Kalıcı siler. Yalnız çöp kutusundaki çalışma silinebilir. */
export function kaliciSil(
  profil: string,
  id: string,
  depo: Depo = kayitDeposu,
): boolean {
  const l = kimlikler(profil, depo);
  if (!l || !calismaAc(profil, id, depo)?.silindi) return false;
  depo.setItem(`${AILE}-${profil}`, JSON.stringify(l.filter((x) => x !== id)));
  depo.removeItem(`${AILE}-${profil}/${id}`);
  depo.removeItem(`${AILE}-${profil}/${id}.taslak`);
  return true;
}

// --- Kaydedilmemiş metin ve kurtarma -------------------------------------------------------------

/** Kaydedilmemiş dosyaların metni: yol → kod. Boş nesne taslağı siler. */
export function taslakYaz(
  profil: string,
  id: string,
  t: Record<string, string>,
  depo: Depo = kayitDeposu,
): boolean {
  const k = `${AILE}-${profil}/${id}.taslak`;
  try {
    if (Object.keys(t).length) depo.setItem(k, JSON.stringify(t));
    else if (depo.getItem(k) !== null) depo.removeItem(k);
    return true;
  } catch {
    return false;
  }
}
/**
 * Son oturumda kaydedilemeden kalan metinler. Kayıttakiyle aynı olan sayılmaz; dosyası artık olmayan metin
 * de gösterilir, çünkü başka kopyası yoktur.
 */
export function kurtarilacak(
  profil: string,
  c: Calisma,
  depo: Depo = kayitDeposu,
): Record<string, string> {
  try {
    const t = JSON.parse(
      depo.getItem(`${AILE}-${profil}/${c.id}.taslak`) ?? "{}",
    );
    return Object.fromEntries(
      Object.entries(t ?? {}).filter(
        (x): x is [string, string] =>
          typeof x[1] === "string" &&
          "yol" in yolDenetle(x[0]) &&
          c.dosyalar.find((d) => d.yol === x[0])?.kod !== x[1],
      ),
    );
  } catch {
    return {};
  }
}
/** Metinleri dosyalara işler; olmayan dosya yeniden açılır. */
export function metinleriIsle(c: Calisma, t: Record<string, string>): Calisma {
  const dosyalar = c.dosyalar.map((d) =>
    d.yol in t ? { ...d, kod: t[d.yol] as string } : d,
  );
  for (const [yol, kod] of Object.entries(t))
    if (!dosyalar.some((d) => d.yol === yol)) dosyalar.push({ yol, kod });
  return {
    ...c,
    dosyalar,
    tur: dosyalar.length > 1 ? "proje" : c.tur,
    zaman: Date.now(),
  };
}

// --- Çalışma ve dosya işlemleri; hepsi yeni nesne döndürür ---------------------------------------

export function yeniCalisma(
  dil: StudyoDili,
  tur: Calisma["tur"],
  ad: string,
): Calisma {
  const { giris, ilk } = STUDYO_DILLERI[dil];
  return {
    id: `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
    ad: ad.trim().slice(0, 60),
    dil,
    tur,
    giris,
    dosyalar: [{ yol: giris, kod: ilk }],
    klasorler: [],
    acik: [giris],
    etkin: giris,
    zaman: Date.now(),
  };
}
/** Aynı adda çalışma varsa sonuna sayı ekler. */
export function bosAd(ad: string, var_: readonly string[]): string {
  const dolu = new Set(var_.map(kucuk));
  let y = ad;
  for (let n = 2; dolu.has(kucuk(y)); n++) y = `${ad} ${n}`;
  return y;
}

const ust = (yol: string) => yol.split("/").slice(0, -1).join("/");
/** Yolun üst klasörleri boş kalsa da ağaçta durur. */
function klasorKoru(c: Calisma, yollar: readonly string[]): string[] {
  const k = new Set(c.klasorler);
  for (const y of yollar) if (ust(y)) k.add(ust(y));
  return [...k];
}

export const sekmeAc = (c: Calisma, yol: string): Calisma => ({
  ...c,
  acik: c.acik.includes(yol) ? c.acik : [...c.acik, yol],
  etkin: yol,
});
/** Son sekme kapatılamaz; editör hep bir dosya gösterir. */
export function sekmeKapat(c: Calisma, yol: string): Calisma {
  const i = c.acik.indexOf(yol);
  if (i < 0 || c.acik.length < 2) return c;
  const acik = c.acik.filter((x) => x !== yol);
  return {
    ...c,
    acik,
    etkin:
      c.etkin === yol
        ? (acik[Math.min(i, acik.length - 1)] as string)
        : c.etkin,
  };
}
export const dosyaEkle = (c: Calisma, yol: string, kod = ""): Calisma =>
  sekmeAc({ ...c, dosyalar: [...c.dosyalar, { yol, kod }] }, yol);

/** Dosyayı ya da klasörü yeniden adlandırır; sekmeler ve giriş dosyası birlikte taşınır. */
export function tasi(c: Calisma, eski: string, yeni: string): Calisma {
  const f = (y: string) =>
    y === eski
      ? yeni
      : y.startsWith(`${eski}/`)
        ? yeni + y.slice(eski.length)
        : y;
  return {
    ...c,
    dosyalar: c.dosyalar.map((d) => ({ ...d, yol: f(d.yol) })),
    klasorler: [...new Set(klasorKoru(c, [eski]).map(f))],
    acik: c.acik.map(f),
    etkin: f(c.etkin),
    giris: f(c.giris),
  };
}
/** Dosyayı ya da klasörü çıkarır. Giriş dosyasını içeren silme yapılmaz: null. */
export function cikar(c: Calisma, yol: string): Calisma | null {
  const gider = (y: string) => y === yol || y.startsWith(`${yol}/`);
  if (gider(c.giris)) return null;
  const acik = c.acik.filter((y) => !gider(y));
  if (!acik.length) acik.push(c.giris);
  return {
    ...c,
    dosyalar: c.dosyalar.filter((d) => !gider(d.yol)),
    klasorler: klasorKoru(c, [yol]).filter((k) => !gider(k)),
    acik,
    etkin: gider(c.etkin) ? (acik[0] as string) : c.etkin,
  };
}

export interface AgacSatiri {
  yol: string;
  ad: string;
  tur: "klasor" | "dosya";
  derinlik: number;
}
/** Dosya ağacı, yukarıdan aşağı satırlar olarak: klasörler önce, kapalı klasörün içi yok. */
export function agac(
  c: Pick<Calisma, "dosyalar" | "klasorler">,
  kapali: ReadonlySet<string> = new Set(),
): AgacSatiri[] {
  const klasorler = new Set<string>();
  const ekle = (k: string) => {
    for (let y = k; y; y = ust(y)) klasorler.add(y);
  };
  for (const k of c.klasorler) ekle(k);
  for (const d of c.dosyalar) ekle(ust(d.yol));
  const sonuc: AgacSatiri[] = [];
  const sirala = (l: string[]) => l.sort((a, b) => a.localeCompare(b, "tr"));
  const gez = (kok: string, derinlik: number) => {
    const satir = (yol: string, tur: AgacSatiri["tur"]) =>
      sonuc.push({
        yol,
        ad: yol.slice(yol.lastIndexOf("/") + 1),
        tur,
        derinlik,
      });
    for (const k of sirala([...klasorler].filter((x) => ust(x) === kok))) {
      satir(k, "klasor");
      if (!kapali.has(k)) gez(k, derinlik + 1);
    }
    for (const y of sirala(
      c.dosyalar.map((d) => d.yol).filter((x) => ust(x) === kok),
    ))
      satir(y, "dosya");
  };
  gez("", 0);
  return sonuc;
}

/**
 * Bugünkü motorlar birden çok dosyayı yalnız Python'da birlikte çalıştırır. Öteki dillerde ikinci kod
 * dosyası varsa çalıştırma kapalıdır; dosyanın sessizce dışarıda kalması öğrenciyi yanıltırdı.
 */
export const calisabilir = (c: Pick<Calisma, "dil" | "dosyalar">): boolean =>
  c.dil === "python" ||
  c.dosyalar.filter((d) => STUDYO_DILLERI[c.dil].kod.test(d.yol)).length === 1;

/** Dosyanın editördeki dili; tanınmayan uzantı düz metindir. */
export function editorDili(yol: string): StudyoDili | "html" | "css" | null {
  const u = yol.slice(yol.lastIndexOf(".") + 1).toLowerCase();
  for (const [dil, x] of Object.entries(STUDYO_DILLERI))
    if (x.uzanti === u) return dil as StudyoDili;
  return u === "h" || u === "hpp" || u === "cc" || u === "cxx"
    ? "cpp"
    : u === "html" || u === "css"
      ? u
      : null;
}
