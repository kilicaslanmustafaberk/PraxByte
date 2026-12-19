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
  LabAsama,
  LabNeden,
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
  ax: "Akümülatör (Accumulator)",
  bx: "Taban (Base)",
  cx: "Sayaç (Count)",
  dx: "Veri (Data)",
  sp: "Yığın işaretçisi (Stack Pointer)",
  bp: "Taban işaretçisi (Base Pointer)",
  si: "Kaynak indisi (Source Index)",
  di: "Hedef indisi (Destination Index)",
  cs: "Kod kesimi (Code Segment)",
  ds: "Veri kesimi (Data Segment)",
  es: "Ek kesim (Extra Segment)",
  ss: "Yığın kesimi (Stack Segment)",
  ip: "Komut işaretçisi (Instruction Pointer)",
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
  { ad: "PF", bit: 2, turkce: "Eşlik", ingilizce: "Parity Flag" },
  {
    ad: "AF",
    bit: 4,
    turkce: "Yardımcı elde",
    ingilizce: "Auxiliary Carry Flag",
  },
  { ad: "ZF", bit: 6, turkce: "Sıfır", ingilizce: "Zero Flag" },
  { ad: "SF", bit: 7, turkce: "İşaret", ingilizce: "Sign Flag" },
  { ad: "TF", bit: 8, turkce: "Tek adım (tuzak)", ingilizce: "Trap Flag" },
  {
    ad: "IF",
    bit: 9,
    turkce: "Kesme izni",
    ingilizce: "Interrupt Enable Flag",
  },
  { ad: "DF", bit: 10, turkce: "Yön", ingilizce: "Direction Flag" },
  { ad: "OF", bit: 11, turkce: "Taşma", ingilizce: "Overflow Flag" },
];

export const bayrak = (flags: number, b: BayrakTanimi) => (flags >> b.bit) & 1;

export type BayrakDegisimi =
  "degisti" | "belirlendi" | "tanimsiz" | "etkilenmedi" | null;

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
    return hepsi(kapali(b.kullanilamaz ?? "Laboratuvar açılıyor."));
  if (a === "hata")
    return hepsi(
      kapali(
        "Laboratuvar oturumu bir hatayla durdu; ekrandan çıkıp yeniden girin.",
      ),
    );
  const yuklu = a === "hazir" || a === "duraklatildi";
  const eski = "Kaynak değişti; önce derleyin (F7).";
  const program = "Önce programı derleyin (F7).";
  const calisiyor = "Program çalışıyor; önce duraklatın (F6).";
  // Kaynak eskiyse eski makine kodu hiçbir yolla yürütülmez; neden her zaman "derleyin"dir.
  const yurut = (izin: boolean, neden: string): DugmeDurumu =>
    b.eskimis && a !== "calisiyor"
      ? kapali(eski)
      : !izin
        ? kapali(neden)
        : b.bekliyor
          ? kapali("Önceki işlem sürüyor.")
          : acik;
  const neden = (): string =>
    a === "calisiyor"
      ? calisiyor
      : a === "derleniyor"
        ? "Derleme sürüyor."
        : a === "bitti"
          ? "Program bitti; Sıfırla ya da Geri adım kullanın."
          : program;
  return {
    derle:
      a === "calisiyor"
        ? kapali(calisiyor)
        : a === "derleniyor" || b.bekliyor
          ? kapali("Derleme sürüyor.")
          : acik,
    calistir:
      a === "duraklatildi"
        ? kapali("Program duraklatıldı; Devam et (F5) kullanın.")
        : yurut(a === "hazir", neden()),
    duraklat: a === "calisiyor" ? acik : kapali("Program çalışmıyor."),
    devam: yurut(
      a === "duraklatildi",
      a === "hazir" ? "Program başlamadı; Çalıştır (F5) kullanın." : neden(),
    ),
    durdur:
      a === "calisiyor" || a === "duraklatildi" || a === "bitti"
        ? acik
        : kapali("Durdurulacak çalışma yok."),
    adim: yurut(yuklu, neden()),
    uzerinden: yurut(yuklu, neden()),
    geri: yurut(
      (a === "duraklatildi" || a === "bitti") && b.geriVar,
      a === "duraklatildi" || a === "bitti"
        ? "Geri alınacak adım yok."
        : a === "calisiyor"
          ? calisiyor
          : "Geri adım için önce en az bir adım yürütün.",
    ),
    imlec: !b.imlecKomutta
      ? kapali("İmleç bir komut satırında değil.")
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
      return { tur: "hazir", metin: "Hazır" };
    case "calisiyor":
      return { tur: "calisiyor", metin: "Çalışıyor" };
    case "duraklatildi":
      return neden?.tur === "kesmeNoktasi"
        ? {
            tur: "kesmeNoktasi",
            metin: `Kesme noktasında${neden.satir ? ` (${neden.satir}. satır)` : ""}`,
          }
        : { tur: "duraklatildi", metin: "Duraklatıldı" };
    case "bitti":
      if (neden?.durum === "durdu")
        return { tur: "islemciDurdu", metin: "İşlemci durdu (HLT)" };
      if (neden?.tur === "bosKesme" || neden?.tur === "adimSiniri")
        return { tur: "islemciDurdu", metin: neden.aciklama };
      return { tur: "tamamlandi", metin: "Program tamamlandı" };
    case "hata":
      return { tur: "hata", metin: "Hata: laboratuvar oturumu durdu" };
    case "bos":
      return derlemeHatasi
        ? { tur: "hata", metin: "Derleme hatası" }
        : { tur: "derlenmedi", metin: "Derlenmedi" };
    default:
      return { tur: "derlenmedi", metin: "Laboratuvar kapalı" };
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

export interface Aciklama {
  /** Yürütülen komut (kaynaktaki biçimiyle). */
  komut: string;
  /** Doğrulanmış açıklama satırları; boşsa yalnız gerçek değişiklikler gösterilir. */
  satirlar: string[];
  /** Değişen yazmaçlar: ad, eski, yeni. */
  degisenler: { ad: string; eski: number; yeni: number }[];
  bellek: BellekDegisimi[];
  /** Açıklama gerçek değerlerle doğrulanabildi mi. */
  dogrulandi: boolean;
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
    satirlar: [],
    degisenler,
    bellek,
    dogrulandi: false,
  };
  const k = komutAyir(kaynakSatiri);
  if (!k) return sonuc;
  const [a, b] = k.islenenler.map(islenen);
  const yaz = (satirlar: string[]) => {
    sonuc.satirlar = satirlar;
    sonuc.dogrulandi = true;
    return sonuc;
  };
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
      if (a?.tur !== "yazmac") break;
      const kaynak = deger(b, once);
      if (kaynak === null || oku(sonra, a.ad) !== (kaynak & maske)) break;
      const kaynakAd = b?.tur === "yazmac" ? b.ad : "sabit değer";
      return yaz([
        `Kaynak: ${kaynakAd}`,
        `Hedef: ${a.ad}`,
        b?.tur === "yazmac"
          ? `${ek(b.ad, "bulunma")} ${okunur(kaynak, bit)} değeri ${ek(a.ad, "yonelme")} kopyalandı. ${b.ad} değişmedi.`
          : `${okunur(kaynak, bit)} değeri ${ek(a.ad, "yonelme")} yazıldı.`,
      ]);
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
      if (k.komut === "CMP") {
        if (yeni !== x) break;
        return yaz([
          `${a.ad} ile ${b?.tur === "yazmac" ? b.ad : okunur(y, bit)} karşılaştırıldı.`,
          `İşlem: ${okunur(x, bit)} ${isaret} ${okunur(y, bit)} = ${okunur(beklenen, bit)} (sonuç saklanmaz, yalnız bayraklar ayarlanır)`,
        ]);
      }
      if (yeni !== beklenen) break;
      const satirlar = [
        `${a.ad}: ${okunur(x, bit)} → ${okunur(yeni, bit)}`,
        ...(b?.tur === "yazmac" && b.ad !== a.ad
          ? [
              oku(sonra, b.ad) === y
                ? `${b.ad}: ${okunur(y, bit)} (değişmedi)`
                : `${b.ad}: ${okunur(y, bit)} → ${okunur(oku(sonra, b.ad), b.bit)}`,
            ]
          : []),
        `İşlem: ${okunur(x, bit)} ${isaret} ${okunur(y, bit)} = ${okunur(beklenen, bit)}`,
      ];
      if (ham !== beklenen && (k.komut === "ADD" || k.komut === "SUB"))
        satirlar.push(
          `Sonuç ${bit} bite sığmadı; yalnız alt ${bit} bit saklandı.`,
        );
      return yaz(satirlar);
    }
    case "INC":
    case "DEC": {
      if (a?.tur !== "yazmac") break;
      const x = oku(once, a.ad);
      const beklenen = (k.komut === "INC" ? x + 1 : x - 1) & maske;
      if (oku(sonra, a.ad) !== beklenen) break;
      return yaz([
        `${a.ad}: ${okunur(x, bit)} → ${okunur(beklenen, bit)}`,
        `İşlem: ${okunur(x, bit)} ${k.komut === "INC" ? "+" : "-"} 1 = ${okunur(beklenen, bit)} (CF değişmez)`,
      ]);
    }
    case "PUSH": {
      if (a?.tur !== "yazmac" || a.bit !== 16) break;
      const v = oku(once, a.ad);
      if (sonra.sp !== ((once.sp - 2) & 0xffff)) break;
      return yaz([
        `${ek(a.ad, "bulunma")} ${okunur(v, 16)} değeri yığına yazıldı.`,
        `SP: ${sayi(once.sp, 16, "hex")} → ${sayi(sonra.sp, 16, "hex")} (2 azaldı)`,
      ]);
    }
    case "POP": {
      if (a?.tur !== "yazmac" || a.bit !== 16) break;
      if (sonra.sp !== ((once.sp + 2) & 0xffff)) break;
      return yaz([
        `Yığının tepesindeki ${okunur(oku(sonra, a.ad), 16)} değeri ${ek(a.ad, "yonelme")} alındı.`,
        `SP: ${sayi(once.sp, 16, "hex")} → ${sayi(sonra.sp, 16, "hex")} (2 arttı)`,
      ]);
    }
    case "LOOP": {
      const cx = (once.cx - 1) & 0xffff;
      if (sonra.cx !== cx || komutUzunlugu === null) break;
      const atladi = sonra.ip !== ((once.ip + komutUzunlugu) & 0xffff);
      if (atladi === (cx === 0)) break;
      return yaz([
        `CX: ${okunur(once.cx, 16)} → ${okunur(cx, 16)}`,
        atladi
          ? "CX sıfır olmadığı için etikete dönüldü."
          : "CX sıfır oldu; döngüden çıkıldı.",
      ]);
    }
    default: {
      if (k.komut.startsWith("J") && komutUzunlugu !== null) {
        const sirali = (once.ip + komutUzunlugu) & 0xffff;
        return yaz([
          sonra.ip === sirali
            ? "Koşul sağlanmadı; atlanmadı, sıradaki komuta geçildi."
            : `Atlandı: IP ${sayi(once.ip, 16, "hex")} → ${sayi(sonra.ip, 16, "hex")}`,
        ]);
      }
    }
  }
  return sonuc;
}
