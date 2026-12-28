import { cev } from "../dil/index.ts";
/**
 * Hibrit 8086 laboratuvarı arayüzünün saf yardımcıları (0.6C.14H): sayı biçimleri, yazmaç ve
 * bayrak tanımları, düğme kullanılabilirliği, durum metinleri ve "Son işlem" açıklaması.
 * React'ten ve Tauri'den bağımsızdır; birim sınamalıdır. Bütün değerler gerçek işlemci
 * durumundan gelir; açıklama yalnız önceki ve sonraki değerlerle doğrulanabildiğinde üretilir.
 */
import type {
  BayrakAdi,
  BayrakEtkisi,
  BellekDegisimi,
  GecmisAdimi,
  LabAsama,
  LabNeden,
  PortIslemi,
  Yazmaclar,
} from "./types.ts";

// ------------------------------------------------------------------ Sayı biçimleri

export type Taban = "hex" | "dec" | "bin";

/** 8 ya da 16 bitlik değeri seçilen tabanda yazar. HEX: 000Ah, BIN: 4 bitlik gruplar. */
export function sayi(deger: number, bit: 8 | 16, taban: Taban): string {
  const v = deger & (bit === 16 ? 0xffff : 0xff);
  if (taban === "dec") return String(v);
  if (taban === "hex")
    return `${v
      .toString(16)
      .toUpperCase()
      .padStart(bit / 4, "0")}h`;
  const b = v.toString(2).padStart(bit, "0");
  return b.replace(/(.{4})(?=.)/g, "$1 ");
}

/** Açıklamalarda: onluk değer ve parantez içinde onaltılık (10 ya da daha büyükse). */
export function okunur(deger: number, bit: 8 | 16): string {
  const v = deger & (bit === 16 ? 0xffff : 0xff);
  return v < 10 ? String(v) : `${v} (${sayi(v, bit, "hex")})`;
}

export const hex = (v: number, basamak = 4) =>
  v.toString(16).toUpperCase().padStart(basamak, "0");

/** "1234:0100" ya da "0100" biçimindeki adresi çözer (onaltılık). Geçersizse null. */
export function adresCoz(
  metin: string,
  varsayilanSegment: number,
): { segment: number; ofset: number } | null {
  const t = metin.trim().replace(/h/gi, "");
  const m = /^(?:([0-9a-f]{1,4})\s*:\s*)?([0-9a-f]{1,4})$/i.exec(t);
  if (!m) return null;
  return {
    segment: m[1] !== undefined ? Number.parseInt(m[1], 16) : varsayilanSegment,
    ofset: Number.parseInt(m[2] ?? "0", 16),
  };
}

export const fiziksel = (segment: number, ofset: number) =>
  ((segment << 4) + ofset) & 0xfffff;

// ------------------------------------------------------------------ Yazmaçlar

export type Yazmac16 = Exclude<keyof Yazmaclar, "durdu" | "flags">;
export type Yazmac8 = "ah" | "al" | "bh" | "bl" | "ch" | "cl" | "dh" | "dl";

export const GENEL: Yazmac16[] = ["ax", "bx", "cx", "dx"];
export const ISARETCI: Yazmac16[] = ["sp", "bp", "si", "di"];
export const SEGMENT: Yazmac16[] = ["cs", "ds", "es", "ss"];

export const YAZMAC_ACIKLAMA: Record<Yazmac16, string> = {
  ax: cev("Akümülatör (Accumulator)"),
  bx: "Taban (Base)",
  cx: cev("Sayaç (Count)"),
  dx: "Veri (Data)",
  sp: cev("Yığın işaretçisi (Stack Pointer)"),
  bp: cev("Taban işaretçisi (Base Pointer)"),
  si: "Kaynak indisi (Source Index)",
  di: "Hedef indisi (Destination Index)",
  cs: "Kod kesimi (Code Segment)",
  ds: "Veri kesimi (Data Segment)",
  es: "Ek kesim (Extra Segment)",
  ss: cev("Yığın kesimi (Stack Segment)"),
  ip: cev("Komut işaretçisi (Instruction Pointer)"),
};

/** 0.6C.14H.1: yazmaçların kısa teknik açıklaması (İngilizce adı ve görevi). */
export const YAZMAC_BILGI: Record<Yazmac16, { ing: string; metin: string }> = {
  ax: {
    ing: "Accumulator",
    metin: cev(
      "Akümülatör yazmacı. Aritmetik işlemlerde, MUL/DIV ve IN/OUT komutlarında öncelikli kullanılır.",
    ),
  },
  bx: {
    ing: "Base",
    metin: cev(
      "Taban yazmacı. Bellek adreslemede taban olarak kullanılabilir ([BX]).",
    ),
  },
  cx: {
    ing: "Count",
    metin: cev(
      "Sayaç yazmacı. LOOP ve REP önekli dizi komutları sayaç olarak CX'i kullanır.",
    ),
  },
  dx: {
    ing: "Data",
    metin: cev(
      "Veri yazmacı. 16 bit MUL/DIV'de AX ile birlikte kullanılır; IN/OUT'ta port numarasını tutabilir.",
    ),
  },
  sp: {
    ing: "Stack Pointer",
    metin: cev(
      "Yığının tepesinin SS içindeki ofseti. PUSH 2 azaltır, POP 2 artırır.",
    ),
  },
  bp: {
    ing: "Base Pointer",
    metin: cev(
      "Yığındaki verilere erişim için taban. [BP] varsayılan olarak SS kesimini kullanır.",
    ),
  },
  si: {
    ing: "Source Index",
    metin: cev("Kaynak indisi. Dizi komutlarında kaynak adresi DS:SI'dır."),
  },
  di: {
    ing: "Destination Index",
    metin: cev("Hedef indisi. Dizi komutlarında hedef adresi ES:DI'dır."),
  },
  cs: {
    ing: "Code Segment",
    metin: cev(
      "Kod kesimi. CS:IP yürütülecek komutun adresidir. Bu laboratuvarda CS = DS = ES = SS.",
    ),
  },
  ds: {
    ing: "Data Segment",
    metin: cev("Veri kesimi. Çoğu bellek erişiminin varsayılan kesimidir."),
  },
  es: {
    ing: "Extra Segment",
    metin: cev("Ek kesim. Dizi komutlarında hedef kesimidir (ES:DI)."),
  },
  ss: {
    ing: "Stack Segment",
    metin: cev("Yığın kesimi. SS:SP yığının tepesini gösterir."),
  },
  ip: {
    ing: "Instruction Pointer",
    metin: cev(
      "Komut işaretçisi. CS içinde sıradaki komutun ofsetidir; MOV ile doğrudan yazılamaz.",
    ),
  },
};

export function yazmac8(y: Yazmaclar, ad: Yazmac8): number {
  const v = y[`${ad[0]}x` as Yazmac16];
  return ad[1] === "h" ? (v >> 8) & 0xff : v & 0xff;
}

// ------------------------------------------------------------------ Bayraklar

export interface BayrakTanimi {
  ad: BayrakAdi;
  bit: number;
  turkce: string;
  ingilizce: string;
}

export const BAYRAKLAR: BayrakTanimi[] = [
  { ad: "CF", bit: 0, turkce: "Elde", ingilizce: "Carry Flag" },
  { ad: "PF", bit: 2, turkce: cev("Eşlik"), ingilizce: "Parity Flag" },
  {
    ad: "AF",
    bit: 4,
    turkce: cev("Yardımcı elde"),
    ingilizce: "Auxiliary Carry Flag",
  },
  { ad: "ZF", bit: 6, turkce: cev("Sıfır"), ingilizce: "Zero Flag" },
  { ad: "SF", bit: 7, turkce: cev("İşaret"), ingilizce: "Sign Flag" },
  { ad: "TF", bit: 8, turkce: cev("Tek adım (tuzak)"), ingilizce: "Trap Flag" },
  {
    ad: "IF",
    bit: 9,
    turkce: "Kesme izni",
    ingilizce: "Interrupt Enable Flag",
  },
  { ad: "DF", bit: 10, turkce: cev("Yön"), ingilizce: "Direction Flag" },
  { ad: "OF", bit: 11, turkce: cev("Taşma"), ingilizce: cev("Overflow Flag") },
];

export const bayrak = (flags: number, b: BayrakTanimi) => (flags >> b.bit) & 1;

export type BayrakDegisimi =
  "degisti" | "belirlendi" | "tanimsiz" | "etkilenmedi" | null;

/**
 * Son komutun belirlediği bayrak neden bu değeri aldı (0.9.9). Yalnız kuralı kesin olan aritmetik, mantık ve
 * kaydırma komutlarında açıklar; diğerlerinde null döner.
 */
export function bayrakNedeni(
  ad: BayrakAdi,
  deger: number,
  komut: string,
): string | null {
  const k = /^\s*(?:\w+:\s*)?(\w+)/.exec(komut)?.[1]?.toUpperCase() ?? "";
  const aritmetik = /^(ADD|ADC|SUB|SBB|CMP|NEG|INC|DEC)$/.test(k);
  const mantik = /^(AND|OR|XOR|TEST)$/.test(k);
  const kaydirma = /^(SHL|SAL|SHR|SAR)$/.test(k);
  if (!aritmetik && !mantik && !kaydirma) return null;
  const v = deger === 1;
  if (ad === "ZF") return v ? cev("Sonuç 0 çıktı.") : cev("Sonuç 0 değil.");
  if (ad === "SF")
    return v
      ? cev("Sonucun en soldaki biti 1; işaretli okununca sonuç negatiftir.")
      : cev(
          "Sonucun en soldaki biti 0; işaretli okununca sonuç negatif değildir.",
        );
  if (ad === "PF")
    return v
      ? cev("Sonucun alt baytında 1 olan bitlerin sayısı çift.")
      : cev("Sonucun alt baytında 1 olan bitlerin sayısı tek.");
  if (mantik && (ad === "CF" || ad === "OF"))
    return cev("{0} bir mantık komutudur; bu bayrağı her zaman 0 yapar.", k);
  if (kaydirma)
    return ad === "CF" ? cev("Dışarı kayan son bit {0} idi.", deger) : null;
  const cikarma = /^(SUB|SBB|CMP|NEG|DEC)$/.test(k);
  if (ad === "CF")
    return cikarma
      ? v
        ? cev(
            "Çıkarmada ödünç alındı; işaretsiz okununca ilk sayı küçük kaldı.",
          )
        : cev("Çıkarmada ödünç alınmadı.")
      : v
        ? cev("Toplam bu genişliğe sığmadı; bir elde oluştu.")
        : cev("Toplam bu genişliğe sığdı; elde oluşmadı.");
  if (ad === "OF")
    return v
      ? cev("İşaretli sonuç bu genişliğe sığmadı; işareti yanlış görünür.")
      : cev("İşaretli sonuç bu genişliğe sığdı.");
  if (ad === "AF")
    return v
      ? cev("Alt dört bitten üst dört bite elde ya da ödünç geçti.")
      : cev("Alt dört bitten üst dört bite elde ya da ödünç geçmedi.");
  return null;
}

/** Son komutun bu bayrağa etkisi: önce Intel tablosu (sonEtki), sonra gerçek değer farkı. */
export function bayrakDegisimi(
  b: BayrakTanimi,
  once: number | null,
  sonra: number,
  etki: BayrakEtkisi | null,
): BayrakDegisimi {
  if (etki?.tanimsiz.includes(b.ad)) return "tanimsiz";
  if (once !== null && bayrak(once, b) !== bayrak(sonra, b)) return "degisti";
  if (etki?.belirlenen.includes(b.ad)) return "belirlendi";
  if (etki?.degismeyen.includes(b.ad)) return "etkilenmedi";
  return null;
}

// ------------------------------------------------------------------ Geçmiş ve portlar

/** 0.6C.14H.1: port işleminin kısa metni; genişlik yalnız arka uçtan gelir. */
export function portMetni(p: PortIslemi): string {
  const bit = p.genislik ?? 8;
  const deger = sayi(p.deger, bit === 16 ? 16 : 8, "hex");
  const gen = p.genislik ? `${p.genislik} bit` : cev("genişlik bilinmiyor");
  return p.yon === "cikis"
    ? `OUT ${hex(p.port)}h ← ${deger} (${gen})`
    : `IN ${hex(p.port)}h → ${deger} (${gen}${p.tanimli ? "" : cev(", kuyruk boştu")})`;
}

/** Bir geçmiş adımının gerçek önce/sonra farkları (IP ve FLAGS ayrı tutulur). */
export function gecmisFarki(k: GecmisAdimi): {
  yazmaclar: string[];
  bayraklar: string[];
  bellek: string[];
} {
  const yazmaclar = [...GENEL, ...ISARETCI, ...SEGMENT]
    .filter((a) => k.once[a] !== k.sonra[a])
    .map((a) => `${a.toUpperCase()} ${hex(k.once[a])}h→${hex(k.sonra[a])}h`);
  const bayraklar = BAYRAKLAR.filter(
    (b) => bayrak(k.once.flags, b) !== bayrak(k.sonra.flags, b),
  ).map((b) =>
    k.tanimsizBayraklar?.includes(b.ad)
      ? cev("{0} tanımsız", b.ad)
      : `${b.ad} ${bayrak(k.once.flags, b)}→${bayrak(k.sonra.flags, b)}`,
  );
  const bellek = k.bellek.map(
    (d) => `${hex(d.adres, 5)}h: ${hex(d.eski, 2)}→${hex(d.yeni, 2)}`,
  );
  if (k.bellekToplam > k.bellek.length)
    bellek.push(`+${k.bellekToplam - k.bellek.length} bayt`);
  return { yazmaclar, bayraklar, bellek };
}

// ------------------------------------------------------------------ Düğmeler

export type Islem =
  | "derle"
  | "calistir"
  | "duraklat"
  | "devam"
  | "durdur"
  | "adim"
  | "uzerinden"
  | "geri"
  | "imlec"
  | "sifirla";

export interface DugmeDurumu {
  etkin: boolean;
  /** Kullanılamıyorsa nedeni (Türkçe). */
  neden?: string;
}

export interface Baglam {
  /** null: laboratuvar oturumu yok (açılıyor ya da kullanılamaz). */
  asama: LabAsama | null;
  /** Oturum yoksa gösterilecek neden (ör. masaüstü dışında, NASM yok). */
  kullanilamaz: string | null;
  /** Bir istek yanıt bekliyor. */
  bekliyor: boolean;
  /** Kaynak, son başarılı derlemeden sonra değişti. */
  eskimis: boolean;
  /** Geri alınabilecek adım var mı (görünümdeki adım > 0). */
  geriVar: boolean;
  /** İmleç bir komut satırında mı. */
  imlecKomutta: boolean;
}

export function dugmeler(b: Baglam): Record<Islem, DugmeDurumu> {
  const kapali = (neden: string): DugmeDurumu => ({ etkin: false, neden });
  const acik: DugmeDurumu = { etkin: true };
  const a = b.asama;
  const hepsi = (d: DugmeDurumu) =>
    ({
      derle: d,
      calistir: d,
      duraklat: d,
      devam: d,
      durdur: d,
      adim: d,
      uzerinden: d,
      geri: d,
      imlec: d,
      sifirla: d,
    }) satisfies Record<Islem, DugmeDurumu>;
  if (a === null)
    return hepsi(kapali(b.kullanilamaz ?? cev("Laboratuvar açılıyor.")));
  if (a === "hata")
    return hepsi(
      kapali(
        cev(
          "Laboratuvar oturumu bir hatayla durdu; ekrandan çıkıp yeniden gir.",
        ),
      ),
    );
  const yuklu = a === "hazir" || a === "duraklatildi";
  const eski = cev("Kaynak değişti; önce derle (F7).");
  const program = cev("Önce programı derle (F7).");
  const calisiyor = cev("Program çalışıyor; önce duraklatın (F6).");
  // Kaynak eskiyse eski makine kodu hiçbir yolla yürütülmez; neden her zaman "derle"dir.
  const yurut = (izin: boolean, neden: string): DugmeDurumu =>
    b.eskimis && a !== "calisiyor"
      ? kapali(eski)
      : !izin
        ? kapali(neden)
        : b.bekliyor
          ? kapali(cev("Önceki işlem sürüyor."))
          : acik;
  const neden = (): string =>
    a === "calisiyor"
      ? calisiyor
      : a === "derleniyor"
        ? cev("Derleme sürüyor.")
        : a === "bitti"
          ? cev("Program bitti; Sıfırla ya da Geri adım kullan.")
          : program;
  return {
    derle:
      a === "calisiyor"
        ? kapali(calisiyor)
        : a === "derleniyor" || b.bekliyor
          ? kapali(cev("Derleme sürüyor."))
          : acik,
    calistir:
      a === "duraklatildi"
        ? kapali(cev("Program duraklatıldı; Devam et (F5) kullan."))
        : yurut(a === "hazir", neden()),
    duraklat: a === "calisiyor" ? acik : kapali(cev("Program çalışmıyor.")),
    devam: yurut(
      a === "duraklatildi",
      a === "hazir" ? cev("Program başlamadı; Çalıştır (F5) kullan.") : neden(),
    ),
    durdur:
      a === "calisiyor" || a === "duraklatildi" || a === "bitti"
        ? acik
        : kapali(cev("Durdurulacak çalışma yok.")),
    adim: yurut(yuklu, neden()),
    uzerinden: yurut(yuklu, neden()),
    geri: yurut(
      (a === "duraklatildi" || a === "bitti") && b.geriVar,
      a === "duraklatildi" || a === "bitti"
        ? cev("Geri alınacak adım yok.")
        : a === "calisiyor"
          ? calisiyor
          : cev("Geri adım için önce en az bir adım yürütün."),
    ),
    imlec: !b.imlecKomutta
      ? kapali(cev("İmleç bir komut satırında değil."))
      : yurut(yuklu, neden()),
    sifirla: yurut(
      a === "hazir" || a === "duraklatildi" || a === "bitti",
      a === "calisiyor" ? calisiyor : program,
    ),
  };
}

// ------------------------------------------------------------------ Durum metni

export type DurumTuru =
  | "hazir"
  | "derleniyor"
  | "calisiyor"
  | "duraklatildi"
  | "kesmeNoktasi"
  | "islemciDurdu"
  | "tamamlandi"
  | "hata"
  | "derlenmedi";

export function durumMetni(
  asama: LabAsama | null,
  neden: LabNeden | null,
  derlemeHatasi: boolean,
): { tur: DurumTuru; metin: string } {
  switch (asama) {
    case "derleniyor":
      return { tur: "derleniyor", metin: "Derleniyor…" };
    case "hazir":
      return { tur: "hazir", metin: cev("Hazır") };
    case "calisiyor":
      return { tur: "calisiyor", metin: cev("Çalışıyor") };
    case "duraklatildi":
      return neden?.tur === "kesmeNoktasi"
        ? {
            tur: "kesmeNoktasi",
            metin: cev(
              "Kesme noktasında{0}",
              neden.satir ? cev(" ({0}. satır)", neden.satir) : "",
            ),
          }
        : { tur: "duraklatildi", metin: cev("Duraklatıldı") };
    case "bitti":
      if (neden?.durum === "durdu")
        return { tur: "islemciDurdu", metin: cev("İşlemci durdu (HLT)") };
      if (neden?.tur === "bosKesme" || neden?.tur === "adimSiniri")
        return { tur: "islemciDurdu", metin: neden.aciklama };
      return { tur: "tamamlandi", metin: cev("Program tamamlandı") };
    case "hata":
      return { tur: "hata", metin: cev("Hata: laboratuvar oturumu durdu") };
    case "bos":
      return derlemeHatasi
        ? { tur: "hata", metin: cev("Derleme hatası") }
        : { tur: "derlenmedi", metin: cev("Derlenmedi") };
    default:
      return { tur: "derlenmedi", metin: cev("Laboratuvar kapalı") };
  }
}

// ------------------------------------------------------------------ Son işlem açıklaması

/** Kaynak satırından komut ve işlenenler (yorum ve etiket atılır). */
export function komutAyir(
  satir: string,
): { komut: string; islenenler: string[] } | null {
  let t = satir.replace(/;.*$/, "").trim();
  t = t.replace(/^[A-Za-z_.$?@][\w.$?@]*:\s*/, "");
  if (!t) return null;
  const m = /^([A-Za-z]+)\s*(.*)$/.exec(t);
  if (!m?.[1]) return null;
  const islenenler = (m[2] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return { komut: m[1].toUpperCase(), islenenler };
}

const Y16 = new Set(["AX", "BX", "CX", "DX", "SP", "BP", "SI", "DI"]);
const Y8 = new Set(["AL", "AH", "BL", "BH", "CL", "CH", "DL", "DH"]);

type Islenen =
  | { tur: "yazmac"; ad: string; bit: 8 | 16 }
  | { tur: "sabit"; deger: number }
  | { tur: "diger"; metin: string };

function islenen(m: string): Islenen {
  const u = m.toUpperCase();
  if (Y16.has(u)) return { tur: "yazmac", ad: u, bit: 16 };
  if (Y8.has(u)) return { tur: "yazmac", ad: u, bit: 8 };
  const s = u.replace(/^(BYTE|WORD)\s+/, "");
  let v: number | null = null;
  if (/^[0-9][0-9A-F]*H$/.test(s)) v = Number.parseInt(s.slice(0, -1), 16);
  else if (/^0X[0-9A-F]+$/.test(s)) v = Number.parseInt(s.slice(2), 16);
  else if (/^[01]+B$/.test(s)) v = Number.parseInt(s.slice(0, -1), 2);
  else if (/^-?[0-9]+D?$/.test(s)) v = Number.parseInt(s, 10);
  if (v !== null && Number.isFinite(v)) return { tur: "sabit", deger: v };
  return { tur: "diger", metin: m };
}

/**
 * Yazmaç adına okunuşuna uygun Türkçe ek: AX "a-iks" → AX'teki / AX'e, AL "a-le" → AL'deki /
 * AL'ye, AH "a-ha" → AH'daki / AH'ya.
 */
export function ek(ad: string, tur: "bulunma" | "yonelme"): string {
  const u = ad.toUpperCase();
  if (u.endsWith("X")) return `${u}'${tur === "bulunma" ? "teki" : "e"}`;
  if (u.endsWith("H")) return `${u}'${tur === "bulunma" ? "daki" : "ya"}`;
  return `${u}'${tur === "bulunma" ? "deki" : "ye"}`;
}

function oku(y: Yazmaclar, ad: string): number {
  const k = ad.toLowerCase();
  if (k.length === 2 && (k[1] === "h" || k[1] === "l"))
    return yazmac8(y, k as Yazmac8);
  return y[k as Yazmac16];
}

/** 0.6C.14H.1: veri akışı kutusu (yazmaç, bellek hücresi ya da port). */
export interface AkisKutu {
  ad: string;
  bit: 8 | 16;
  deger: number;
  /** Değer değiştiyse önceki gerçek değer. */
  eski?: number;
  /** Bellek kutusunun fiziksel adresi (ham bayt listesinde yinelenmesin diye). */
  adres?: number;
}

/** Görsel veri akışı: üstteki kaynaklardan (işleçle) alttaki hedeflere. */
export interface Akis {
  ust: AkisKutu[];
  islec: string | null;
  alt: AkisKutu[];
  /** Değişmeden kalan kaynaklar ya da sonuç notu. */
  notlar: string[];
}

export interface Aciklama {
  /** Yürütülen komut (kaynaktaki biçimiyle). */
  komut: string;
  /** Doğrulanmış veri akışı (yalnız gerçek önce/sonra değerleriyle uyuşursa). */
  akis: Akis | null;
  /** Doğrulanmış açıklama satırları; boşsa yalnız gerçek değişiklikler gösterilir. */
  satirlar: string[];
  /** Değişen yazmaçlar: ad, eski, yeni. */
  degisenler: { ad: string; eski: number; yeni: number }[];
  bellek: BellekDegisimi[];
  /** Açıklama gerçek değerlerle doğrulanabildi mi. */
  dogrulandi: boolean;
  /** Açıklamanın türü: tek komut, birden çok komutun toplamı, geri adım ya da başa alma. */
  tur: "tek" | "toplam" | "geri" | "sifir";
  /** Birden çok komutta: son komutun kendi etkisi (arka uç geçmişinden), ayrı gösterilir. */
  sonKomut?: Aciklama | null;
}

/** Bellek değişimlerinden ardışık iki baytı sözcük olarak okur (küçük uçlu). */
function bellekSozcugu(
  bellek: BellekDegisimi[],
  adres: number,
): { eski: number; yeni: number } | null {
  const lo = bellek.find((d) => d.adres === adres);
  const hi = bellek.find((d) => d.adres === ((adres + 1) & 0xfffff));
  if (!lo || !hi) return null;
  return { eski: lo.eski | (hi.eski << 8), yeni: lo.yeni | (hi.yeni << 8) };
}

/** Basit bellek işleneni: [bx], [si+4], [0200h], [bp-2] ve kesim öneki (DS/SS varsayılan). */
function bellekAdresi(
  metin: string,
  y: Yazmaclar,
): { seg: Yazmac16; ofset: number; bit: 8 | 16 | null } | null {
  const u = metin.toUpperCase().replace(/\s+/g, "");
  const m = /^(BYTE|WORD)?(?:([CDES]S):)?\[([^\]]+)\]$/.exec(u);
  if (!m?.[3]) return null;
  let ofset = 0;
  let bp = false;
  for (const parca of m[3].match(/[+-]?[^+-]+/g) ?? []) {
    const isaret = parca.startsWith("-") ? -1 : 1;
    const t = parca.replace(/^[+-]/, "");
    if (["BX", "SI", "DI", "BP"].includes(t)) {
      if (isaret < 0) return null;
      if (t === "BP") bp = true;
      ofset += y[t.toLowerCase() as Yazmac16];
      continue;
    }
    const s = islenen(t);
    if (s.tur !== "sabit") return null;
    ofset += isaret * s.deger;
  }
  const seg =
    (m[2]?.toLowerCase() as Yazmac16 | undefined) ?? (bp ? "ss" : "ds");
  const bit = m[1] === "BYTE" ? 8 : m[1] === "WORD" ? 16 : null;
  return { seg, ofset: ofset & 0xffff, bit };
}

/**
 * Tek bir komutun yürütülmesinden sonra açıklama üretir. `once` ve `sonra` gerçek işlemci
 * görünümleridir. Yaygın komutlarda beklenen sonuç önceki değerlerden hesaplanır ve sonraki
 * değerle karşılaştırılır; uyuşmazsa ya da komut desteklenmiyorsa açıklama metni üretilmez,
 * yalnız gerçek değişiklikler listelenir.
 */
export function sonIslem(
  kaynakSatiri: string,
  once: Yazmaclar,
  sonra: Yazmaclar,
  bellek: BellekDegisimi[],
  komutUzunlugu: number | null,
  portlar: PortIslemi[] = [],
): Aciklama {
  const degisenler = (
    [
      "ax",
      "bx",
      "cx",
      "dx",
      "sp",
      "bp",
      "si",
      "di",
      "cs",
      "ds",
      "es",
      "ss",
    ] as Yazmac16[]
  )
    .filter((k) => once[k] !== sonra[k])
    .map((k) => ({ ad: k.toUpperCase(), eski: once[k], yeni: sonra[k] }));
  const sonuc: Aciklama = {
    komut: kaynakSatiri.replace(/;.*$/, "").trim(),
    akis: null,
    satirlar: [],
    degisenler,
    bellek,
    dogrulandi: false,
    tur: "tek",
  };
  const k = komutAyir(kaynakSatiri);
  if (!k) return sonuc;
  const [a, b] = k.islenenler.map(islenen);
  const yaz = (satirlar: string[], akis: Akis | null = null) => {
    sonuc.satirlar = satirlar;
    // Bellek kutularına fiziksel adres eklenir: "[SS:FFFAh]" → SS * 16 + FFFAh.
    for (const k of akis ? [...akis.ust, ...akis.alt] : []) {
      const m = /^\[(CS|DS|ES|SS):([0-9A-F]+)h\]$/.exec(k.ad);
      if (m?.[1] && m[2]) {
        const seg = sonra[m[1].toLowerCase() as "cs" | "ds" | "es" | "ss"];
        k.adres = (seg * 16 + Number.parseInt(m[2], 16)) & 0xfffff;
      }
    }
    sonuc.akis = akis;
    sonuc.dogrulandi = true;
    return sonuc;
  };
  const kutu = (ad: string, bt: 8 | 16, o: number, s2: number): AkisKutu =>
    o === s2 ? { ad, bit: bt, deger: s2 } : { ad, bit: bt, deger: s2, eski: o };
  const yk = (ad: string, bt: 8 | 16) =>
    kutu(ad, bt, oku(once, ad), oku(sonra, ad));
  const spKutu = () => kutu("SP", 16, once.sp, sonra.sp);
  const yiginAdi = (ofs: number) => `[SS:${sayi(ofs, 16, "hex")}]`;
  const bit = a?.tur === "yazmac" ? a.bit : 16;
  const maske = bit === 16 ? 0xffff : 0xff;
  const deger = (x: Islenen | undefined, y: Yazmaclar): number | null =>
    x?.tur === "yazmac"
      ? oku(y, x.ad)
      : x?.tur === "sabit"
        ? x.deger & maske
        : null;

  switch (k.komut) {
    case "MOV": {
      // Belleğe yazma: MOV [adres], yazmaç — kanca kayıtlarıyla doğrulanır.
      if (a?.tur === "diger" && b?.tur === "yazmac") {
        const ad = bellekAdresi(a.metin, once);
        if (!ad) break;
        const fz = fiziksel(once[ad.seg], ad.ofset);
        const v = oku(once, b.ad);
        const hucre = `[${ad.seg.toUpperCase()}:${sayi(ad.ofset, 16, "hex")}]`;
        if (b.bit === 16) {
          const w = bellekSozcugu(bellek, fz);
          const eski = w?.eski ?? null;
          // Değişmeyen bayt kancada görünmez; o durumda değer zaten aynıydı.
          if (w && w.yeni !== v) break;
          return yaz(
            [
              cev(
                "{0} {1} değeri belleğe ({2}, fiziksel {3}h) yazıldı.",
                ek(b.ad, "bulunma"),
                okunur(v, 16),
                hucre,
                hex(fz, 5),
              ),
            ],
            {
              ust: [{ ad: b.ad, bit: 16, deger: v }],
              islec: null,
              alt: [
                eski === null
                  ? { ad: hucre, bit: 16, deger: v }
                  : { ad: hucre, bit: 16, deger: v, eski },
              ],
              notlar: [cev("{0} değişmedi.", b.ad)],
            },
          );
        }
        const d = bellek.find((x) => x.adres === fz);
        if (d && d.yeni !== v) break;
        return yaz(
          [
            cev(
              "{0} {1} değeri belleğe ({2}, fiziksel {3}h) yazıldı.",
              ek(b.ad, "bulunma"),
              okunur(v, 8),
              hucre,
              hex(fz, 5),
            ),
          ],
          {
            ust: [{ ad: b.ad, bit: 8, deger: v }],
            islec: null,
            alt: [
              d
                ? { ad: hucre, bit: 8, deger: v, eski: d.eski }
                : { ad: hucre, bit: 8, deger: v },
            ],
            notlar: [cev("{0} değişmedi.", b.ad)],
          },
        );
      }
      if (a?.tur !== "yazmac") break;
      // Bellekten okuma: MOV yazmaç, [adres]. Okunan değer yazmaçtaki yeni gerçek değerdir.
      if (b?.tur === "diger") {
        const ad = bellekAdresi(b.metin, once);
        if (!ad) break;
        const v = oku(sonra, a.ad);
        const hucre = `[${ad.seg.toUpperCase()}:${sayi(ad.ofset, 16, "hex")}]`;
        return yaz(
          [
            cev(
              "Bellekten ({0}, fiziksel {1}h) {2} okundu ve {3} yazıldı.",
              hucre,
              hex(fiziksel(once[ad.seg], ad.ofset), 5),
              okunur(v, a.bit),
              ek(a.ad, "yonelme"),
            ),
          ],
          {
            ust: [{ ad: hucre, bit: a.bit, deger: v }],
            islec: null,
            alt: [yk(a.ad, a.bit)],
            notlar: [cev("Bellek değişmedi.")],
          },
        );
      }
      const kaynak = deger(b, once);
      if (kaynak === null || oku(sonra, a.ad) !== (kaynak & maske)) break;
      const kaynakAd = b?.tur === "yazmac" ? b.ad : cev("sabit değer");
      const akis: Akis = {
        ust: [
          b?.tur === "yazmac"
            ? { ad: b.ad, bit: b.bit, deger: kaynak }
            : { ad: "Sabit", bit, deger: kaynak & maske },
        ],
        islec: null,
        alt: [yk(a.ad, bit)],
        notlar:
          b?.tur === "yazmac" && b.ad !== a.ad
            ? [cev("{0} değişmedi.", b.ad)]
            : [],
      };
      return yaz(
        [
          `Kaynak: ${kaynakAd}`,
          `Hedef: ${a.ad}`,
          b?.tur === "yazmac"
            ? cev(
                "{0} {1} değeri {2} kopyalandı. {3} değişmedi.",
                ek(b.ad, "bulunma"),
                okunur(kaynak, bit),
                ek(a.ad, "yonelme"),
                b.ad,
              )
            : cev(
                "{0} değeri {1} yazıldı.",
                okunur(kaynak, bit),
                ek(a.ad, "yonelme"),
              ),
        ],
        akis,
      );
    }
    case "ADD":
    case "SUB":
    case "CMP":
    case "AND":
    case "OR":
    case "XOR": {
      if (a?.tur !== "yazmac") break;
      const x = oku(once, a.ad);
      const y = deger(b, once);
      if (y === null) break;
      const isaret = {
        ADD: "+",
        SUB: "-",
        CMP: "-",
        AND: "AND",
        OR: "OR",
        XOR: "XOR",
      }[k.komut];
      const ham =
        k.komut === "ADD"
          ? x + y
          : k.komut === "SUB" || k.komut === "CMP"
            ? x - y
            : k.komut === "AND"
              ? x & y
              : k.komut === "OR"
                ? x | y
                : x ^ y;
      const beklenen = ham & maske;
      const yeni = oku(sonra, a.ad);
      const ustKutular: AkisKutu[] = [
        { ad: a.ad, bit, deger: x },
        b?.tur === "yazmac"
          ? { ad: b.ad, bit: b.bit, deger: y }
          : { ad: "Sabit", bit, deger: y },
      ];
      if (k.komut === "CMP") {
        if (yeni !== x) break;
        return yaz(
          [
            cev(
              "{0} ile {1} karşılaştırıldı.",
              a.ad,
              b?.tur === "yazmac" ? b.ad : okunur(y, bit),
            ),
            cev(
              "İşlem: {0} {1} {2} = {3} (sonuç saklanmaz, yalnız bayraklar ayarlanır)",
              okunur(x, bit),
              isaret,
              okunur(y, bit),
              okunur(beklenen, bit),
            ),
          ],
          {
            ust: ustKutular,
            islec: "−",
            alt: [{ ad: cev("Sonuç (saklanmaz)"), bit, deger: beklenen }],
            notlar: [cev("{0} değişmedi; yalnız bayraklar ayarlandı.", a.ad)],
          },
        );
      }
      if (yeni !== beklenen) break;
      const satirlar = [
        `${a.ad}: ${okunur(x, bit)} → ${okunur(yeni, bit)}`,
        ...(b?.tur === "yazmac" && b.ad !== a.ad
          ? [
              oku(sonra, b.ad) === y
                ? cev("{0}: {1} (değişmedi)", b.ad, okunur(y, bit))
                : `${b.ad}: ${okunur(y, bit)} → ${okunur(oku(sonra, b.ad), b.bit)}`,
            ]
          : []),
        cev(
          "İşlem: {0} {1} {2} = {3}",
          okunur(x, bit),
          isaret,
          okunur(y, bit),
          okunur(beklenen, bit),
        ),
      ];
      if (ham !== beklenen && (k.komut === "ADD" || k.komut === "SUB"))
        satirlar.push(
          cev("Sonuç {0} bite sığmadı; yalnız alt {1} bit saklandı.", bit, bit),
        );
      const notlar = [
        `${okunur(x, bit)} ${isaret} ${okunur(y, bit)} = ${okunur(beklenen, bit)}`,
      ];
      if (b?.tur === "yazmac" && b.ad !== a.ad && oku(sonra, b.ad) === y)
        notlar.push(cev("{0} değişmedi.", b.ad));
      return yaz(satirlar, {
        ust: ustKutular,
        islec: isaret === "-" ? "−" : isaret,
        alt: [yk(a.ad, bit)],
        notlar,
      });
    }
    case "INC":
    case "DEC": {
      if (a?.tur !== "yazmac") break;
      const x = oku(once, a.ad);
      const beklenen = (k.komut === "INC" ? x + 1 : x - 1) & maske;
      if (oku(sonra, a.ad) !== beklenen) break;
      return yaz(
        [
          `${a.ad}: ${okunur(x, bit)} → ${okunur(beklenen, bit)}`,
          cev(
            "İşlem: {0} {1} 1 = {2} (CF değişmez)",
            okunur(x, bit),
            k.komut === "INC" ? "+" : "-",
            okunur(beklenen, bit),
          ),
        ],
        {
          ust: [{ ad: a.ad, bit, deger: x }],
          islec: k.komut === "INC" ? "+ 1" : "− 1",
          alt: [yk(a.ad, bit)],
          notlar: [cev("CF değişmez.")],
        },
      );
    }
    case "PUSH": {
      if (a?.tur !== "yazmac" || a.bit !== 16) break;
      const v = oku(once, a.ad);
      if (sonra.sp !== ((once.sp - 2) & 0xffff)) break;
      const w = bellekSozcugu(bellek, fiziksel(once.ss, sonra.sp));
      return yaz(
        [
          cev(
            "{0} {1} değeri yığına yazıldı.",
            ek(a.ad, "bulunma"),
            okunur(v, 16),
          ),
          cev(
            "SP: {0} → {1} (2 azaldı)",
            sayi(once.sp, 16, "hex"),
            sayi(sonra.sp, 16, "hex"),
          ),
        ],
        {
          ust: [{ ad: a.ad, bit: 16, deger: v }],
          islec: null,
          alt: [
            w
              ? { ad: yiginAdi(sonra.sp), bit: 16, deger: v, eski: w.eski }
              : { ad: yiginAdi(sonra.sp), bit: 16, deger: v },
            spKutu(),
          ],
          notlar: [cev("{0} değişmedi; yığın aşağı doğru büyür.", a.ad)],
        },
      );
    }
    case "POP": {
      if (a?.tur !== "yazmac" || a.bit !== 16) break;
      if (sonra.sp !== ((once.sp + 2) & 0xffff)) break;
      return yaz(
        [
          cev(
            "Yığının tepesindeki {0} değeri {1} alındı.",
            okunur(oku(sonra, a.ad), 16),
            ek(a.ad, "yonelme"),
          ),
          cev(
            "SP: {0} → {1} (2 arttı)",
            sayi(once.sp, 16, "hex"),
            sayi(sonra.sp, 16, "hex"),
          ),
        ],
        {
          ust: [{ ad: yiginAdi(once.sp), bit: 16, deger: oku(sonra, a.ad) }],
          islec: null,
          alt: [yk(a.ad, 16), spKutu()],
          notlar: [cev("Bellekteki değer silinmez; yalnız SP yukarı kayar.")],
        },
      );
    }
    case "LOOP": {
      const cx = (once.cx - 1) & 0xffff;
      if (sonra.cx !== cx || komutUzunlugu === null) break;
      const atladi = sonra.ip !== ((once.ip + komutUzunlugu) & 0xffff);
      if (atladi === (cx === 0)) break;
      return yaz(
        [
          `CX: ${okunur(once.cx, 16)} → ${okunur(cx, 16)}`,
          atladi
            ? cev("CX sıfır olmadığı için etikete dönüldü.")
            : cev("CX sıfır oldu; döngüden çıkıldı."),
        ],
        {
          ust: [{ ad: "CX", bit: 16, deger: once.cx }],
          islec: "− 1",
          alt: [yk("CX", 16), kutu("IP", 16, once.ip, sonra.ip)],
          notlar: [
            atladi
              ? cev("CX ≠ 0: etikete dönüldü.")
              : cev("CX = 0: döngü bitti."),
          ],
        },
      );
    }
    case "CALL": {
      if (komutUzunlugu === null) break;
      const donus = (once.ip + komutUzunlugu) & 0xffff;
      if (sonra.sp !== ((once.sp - 2) & 0xffff) || sonra.ip === donus) break;
      const w = bellekSozcugu(bellek, fiziksel(once.ss, sonra.sp));
      if (w && w.yeni !== donus) break;
      return yaz(
        [
          cev(
            "Dönüş adresi {0} yığına yazıldı; IP alt yordama ({1}) geçti.",
            sayi(donus, 16, "hex"),
            sayi(sonra.ip, 16, "hex"),
          ),
          cev(
            "SP: {0} → {1} (2 azaldı)",
            sayi(once.sp, 16, "hex"),
            sayi(sonra.sp, 16, "hex"),
          ),
        ],
        {
          ust: [{ ad: cev("Dönüş adresi"), bit: 16, deger: donus }],
          islec: null,
          alt: [
            w
              ? { ad: yiginAdi(sonra.sp), bit: 16, deger: donus, eski: w.eski }
              : { ad: yiginAdi(sonra.sp), bit: 16, deger: donus },
            spKutu(),
            kutu("IP", 16, once.ip, sonra.ip),
          ],
          notlar: [cev("Yığındaki bu değer değişmezse RET bu adrese döner.")],
        },
      );
    }
    case "RET": {
      if (k.islenenler.length > 0 || sonra.sp !== ((once.sp + 2) & 0xffff))
        break;
      return yaz(
        [
          cev(
            "Yığından {0} dönüş adresi alındı; IP oraya döndü.",
            sayi(sonra.ip, 16, "hex"),
          ),
          cev(
            "SP: {0} → {1} (2 arttı)",
            sayi(once.sp, 16, "hex"),
            sayi(sonra.sp, 16, "hex"),
          ),
        ],
        {
          ust: [{ ad: yiginAdi(once.sp), bit: 16, deger: sonra.ip }],
          islec: null,
          alt: [kutu("IP", 16, once.ip, sonra.ip), spKutu()],
          notlar: [],
        },
      );
    }
    case "IN":
    case "OUT": {
      const p0 = portlar[0];
      if (!p0 || portlar.length !== 1 || p0.genislik === null) break;
      const yaz16 = p0.genislik === 16;
      const yad = yaz16 ? "AX" : "AL";
      const pad = cev("Port {0}", sayi(p0.port, 16, "hex"));
      if (k.komut === "OUT") {
        if (p0.yon !== "cikis" || oku(once, yad) !== p0.deger) break;
        return yaz(
          [
            cev(
              "{0} {1} değeri {2} sanal portuna yazıldı ({3} bit).",
              ek(yad, "bulunma"),
              okunur(p0.deger, p0.genislik),
              pad,
              p0.genislik,
            ),
          ],
          {
            ust: [{ ad: yad, bit: p0.genislik, deger: p0.deger }],
            islec: null,
            alt: [{ ad: pad, bit: p0.genislik, deger: p0.deger }],
            notlar: [cev("{0} değişmedi. Gerçek donanıma erişilmez.", yad)],
          },
        );
      }
      if (p0.yon !== "giris" || oku(sonra, yad) !== p0.deger) break;
      return yaz(
        [
          cev(
            "{0} sanal portundan {1} okundu ve {2} yazıldı ({3} bit).",
            pad,
            okunur(p0.deger, p0.genislik),
            ek(yad, "yonelme"),
            p0.genislik,
          ),
        ],
        {
          ust: [{ ad: pad, bit: p0.genislik, deger: p0.deger }],
          islec: null,
          alt: [yk(yad, p0.genislik)],
          notlar: p0.tanimli ? [] : [cev("Giriş kuyruğu boştu; FFh okundu.")],
        },
      );
    }
    default: {
      if (k.komut.startsWith("J") && komutUzunlugu !== null) {
        const sirali = (once.ip + komutUzunlugu) & 0xffff;
        return yaz([
          sonra.ip === sirali
            ? cev("Koşul sağlanmadı; atlanmadı, sıradaki komuta geçildi.")
            : cev(
                "Atlandı: IP {0} → {1}",
                sayi(once.ip, 16, "hex"),
                sayi(sonra.ip, 16, "hex"),
              ),
        ]);
      }
    }
  }
  return sonuc;
}
