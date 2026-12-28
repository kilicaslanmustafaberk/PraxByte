/**
 * Teknik İngilizce (0128): kelime kartları, aralıklı tekrar ve hata iletisi çözümlemesi. Programlama anlamı ve örnekler
 * sözlükten gelir, burada tekrarlanmaz; yalnız sözcüğün günlük anlamı ve sözlükte karşılığı olmayan birkaç terim durur.
 */
import type { kayitDeposu } from "../profile/ogrenciKaydi.ts";

export interface TemelKelime {
  en: string;
  tr: string;
  /** Sözcüğün günlük İngilizcedeki anlamı. */
  gunluk: string;
  /** Sözlükteki kaydı; yoksa `anlam` ve `ornek` buradadır. */
  terim?: string;
  anlam?: string;
  ornek?: string;
}
const k = (
  en: string,
  tr: string,
  gunluk: string,
  terim: string,
): TemelKelime => ({ en, tr, gunluk, terim });
const ek = (
  en: string,
  tr: string,
  gunluk: string,
  anlam: string,
  ornek: string,
): TemelKelime => ({ en, tr, gunluk, anlam, ornek });

/** Hata iletilerinde ve belgelerde en sık karşılaşılan sözcükler. */
export const TEMEL_KELIMELER: readonly TemelKelime[] = [
  k("variable", "değişken", "değişebilen şey", "python|variable"),
  k("function", "fonksiyon", "işlev, görev", "python|function"),
  k("array", "dizi", "düzenli sıra, dizilim", "c|array"),
  k(
    "string",
    "metin (karakter dizisi)",
    "ip, sicim; art arda dizilen şeyler",
    "cpp|string",
  ),
  k("integer", "tam sayı", "tam sayı", "cpp|integer"),
  k(
    "float",
    "ondalıklı sayı",
    "yüzmek, su üstünde durmak; adı “kayan nokta” anlamındaki floating point'ten gelir",
    "python|float",
  ),
  ek(
    "return",
    "döndürmek",
    "geri dönmek, geri vermek",
    "Fonksiyonu bitirir ve değeri çağrıldığı yere verir.",
    "return a + b",
  ),
  k("break", "döngüden çıkmak", "kırmak; ara vermek", "tsql|break"),
  k(
    "continue",
    "sonraki tura geçmek",
    "sürdürmek, devam etmek",
    "tsql|continue",
  ),
  k("loop", "döngü", "halka, ilmek", "python|loop"),
  k("condition", "koşul", "koşul; durum", "python|condition"),
  k("statement", "deyim", "açıklama, beyan", "cpp|statement"),
  k("expression", "ifade", "anlatım, dile getirme", "cpp|expression"),
  k("pointer", "işaretçi", "işaret eden şey, ibre", "c|pointer"),
  k(
    "reference",
    "referans (başvuru)",
    "gönderme, kaynak gösterme",
    "cpp|reference",
  ),
  ek(
    "memory",
    "bellek",
    "hafıza, anı",
    "Programın çalışırken verilerini tuttuğu yer.",
    "out of memory",
  ),
  k("address", "adres", "adres", "c|address"),
  k("stack", "yığın", "üst üste konmuş şeyler", "asm8086|stack"),
  k("heap", "öbek", "gelişigüzel küme", "c|heap"),
  ek(
    "allocation",
    "bellek ayırma",
    "pay ayırma, paylaştırma",
    "Program için bellekte yer ayrılması. Eylemi “allocate” sözcüğüdür.",
    "int *p = malloc(4 * sizeof *p);",
  ),
  ek(
    "release",
    "geri vermek, serbest bırakmak",
    "serbest bırakmak; yayımlamak",
    "Ayrılan belleğin ya da açılan dosyanın geri verilmesi. Git ve GitHub'da ise yayımlanan sürüm demektir.",
    "free(p);",
  ),
  k("compiler", "derleyici", "derleyen kişi", "cpp|compiler"),
  k("linker", "bağlayıcı", "bağlayan şey", "c|linker"),
  k("runtime", "çalışma zamanı", "çalışma süresi", "cpp|runtime"),
  k(
    "exception",
    "özel durum (istisna)",
    "istisna, kural dışı durum",
    "python|exception",
  ),
  ek(
    "error",
    "hata",
    "yanlış, hata",
    "Programın ya da derleyicinin işi sürdüremediğini bildirir. Uyarıdan (warning) farkı budur.",
    "error: expected ';' before 'return'",
  ),
  k("warning", "uyarı", "uyarı", "c|warning"),
  k("input", "girdi", "içeri verilen şey, katkı", "python|input"),
  k("output", "çıktı", "ortaya çıkan ürün", "cpp|output"),
  ek(
    "file",
    "dosya",
    "dosya, klasördeki belge",
    "Diskte bir adla saklanan veri.",
    "No such file or directory",
  ),
  ek(
    "directory",
    "klasör (dizin)",
    "rehber, liste",
    "Dosyaları gruplayan yer; Windows'taki klasörün karşılığıdır.",
    "not a directory",
  ),
  k("path", "dosya yolu", "patika, yol", "python|path"),
  k("branch", "dal", "ağaç dalı; şube", "git|branch"),
  k("merge", "birleştirmek", "birleşmek, iç içe geçmek", "git|merge"),
  k("commit", "kaydetmek (Git kaydı)", "söz vermek, üstlenmek", "git|commit"),
  k("query", "sorgu", "soru, sorma", "tsql|query"),
  k("table", "tablo", "masa; çizelge", "tsql|table"),
  k("column", "sütun", "sütun, direk", "tsql|column"),
  k("row", "satır", "sıra", "tsql|row"),
  k("register", "yazmaç", "kayıt, kütük", "asm8086|register"),
  k("flag", "bayrak", "bayrak", "asm8086|flag"),
  k("interrupt", "kesme", "sözünü kesmek, araya girmek", "asm8086|interrupt"),
  k("voltage", "gerilim", "gerilim", "elektronik|voltage"),
  k("resistance", "direnç", "karşı koyma, direniş", "elektronik|resistance"),
  k("current", "akım", "akıntı; şu anki", "elektronik|current"),
];

/** Kart kimliği: temel kelimede `en|…`, sözlük teriminde sözlük anahtarı. */
export const temelKimlik = (x: TemelKelime) => `en|${x.en}`;

/** Kutu numarasına göre bir sonraki tekrara kalan gün. 0: aynı gün yeniden. */
export const ARALIK: readonly number[] = [0, 1, 3, 7, 14, 30];
const GUN = 86_400_000;
export interface Kart {
  /** Üst üste bilme sayısına göre kutu, 0–5. */
  kutu: number;
  /** Yeniden sorulacağı an. */
  sira: number;
  /** Kaç kez bakıldı, kaçında bilindi. */
  bakis: number;
  bilinen: number;
}
export type Kartlar = Record<string, Kart>;
export const yeniKart = (an: number): Kart => ({
  kutu: 0,
  sira: an,
  bakis: 0,
  bilinen: 0,
});
/** Bilinen kart bir kutu ilerler, bilinmeyen başa döner. */
export function yanitla(e: Kart, bildi: boolean, an: number): Kart {
  const kutu = bildi ? Math.min(ARALIK.length - 1, e.kutu + 1) : 0;
  return {
    kutu,
    sira: an + (ARALIK[kutu] ?? 0) * GUN,
    bakis: e.bakis + 1,
    bilinen: e.bilinen + (bildi ? 1 : 0),
  };
}
/** Zamanı gelen kartlar; en çok geciken önde. */
export const bekleyenler = (l: Kartlar, an: number): string[] =>
  Object.entries(l)
    .filter(([, x]) => x.sira <= an)
    .sort((a, b) => a[1].sira - b[1].sira)
    .map(([id]) => id);

type Depo = Pick<typeof kayitDeposu, "getItem" | "setItem">;
const anahtar = (profil: string) => `kelime-kayit-${profil}`;
const sayi = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n) && n >= 0;
/** Kayıt okunamıyorsa null: bozuk kaydın üzerine yazılmaz. */
export function kartlariOku(profil: string, depo: Depo): Kartlar | null {
  const ham = depo.getItem(anahtar(profil));
  if (ham === null) return {};
  try {
    const d = JSON.parse(ham);
    if (!d || typeof d !== "object" || Array.isArray(d)) return null;
    return Object.fromEntries(
      Object.entries(d as Record<string, Partial<Kart> | null>).flatMap(
        ([id, x]) =>
          x && sayi(x.kutu) && sayi(x.sira) && sayi(x.bakis) && sayi(x.bilinen)
            ? [
                [
                  id,
                  {
                    kutu: Math.min(ARALIK.length - 1, Math.floor(x.kutu)),
                    sira: x.sira,
                    bakis: x.bakis,
                    bilinen: x.bilinen,
                  },
                ],
              ]
            : [],
      ),
    );
  } catch {
    return null;
  }
}
export function kartlariYaz(profil: string, l: Kartlar, depo: Depo): boolean {
  try {
    depo.setItem(anahtar(profil), JSON.stringify(l));
    return true;
  } catch {
    return false;
  }
}

/** Yazılan yanıt: büyük küçük harf ve baştaki “to” ya da “a/an/the” önemsizdir. */
export const ayniKelime = (a: string, b: string) => {
  const t = (x: string) =>
    x
      .trim()
      .toLowerCase()
      .replace(/^(to|an?|the)\s+/, "")
      .replace(/\s+/g, " ");
  return t(a) !== "" && t(a) === t(b);
};

/** Hata iletilerinde geçen ama teknik terim olmayan sözcükler. */
export const ILETI_KELIMELERI: Readonly<Record<string, string>> = {
  expected: "bekleniyordu",
  before: "önce",
  after: "sonra",
  undeclared: "tanımlanmamış",
  undefined: "tanımsız",
  unknown: "bilinmeyen",
  invalid: "geçersiz",
  missing: "eksik",
  cannot: "yapılamaz",
  "can't": "yapılamaz",
  not: "değil",
  no: "yok, hiç",
  found: "bulundu",
  such: "böyle bir",
  use: "kullanım",
  used: "kullanıldı",
  unused: "kullanılmayan",
  identifier: "ad (tanımlayıcı)",
  name: "ad",
  defined: "tanımlı",
  declared: "bildirilmiş",
  declaration: "bildirim",
  type: "tür",
  types: "türler",
  convert: "dönüştürmek",
  conversion: "dönüşüm",
  converting: "dönüştürürken",
  failed: "başarısız oldu",
  near: "yakınında",
  incorrect: "yanlış",
  syntax: "söz dizimi",
  line: "satır",
  index: "indis",
  range: "aralık",
  out: "dışında",
  of: "…nın (ilgi eki)",
  division: "bölme",
  by: "ile, tarafından",
  zero: "sıfır",
  unsupported: "desteklenmeyen",
  operand: "işlenen",
  operator: "işleç",
  argument: "argüman",
  arguments: "argümanlar",
  too: "fazla",
  few: "az",
  many: "çok",
  is: "…dır",
  are: "…dırlar",
  was: "…idi",
  from: "…den",
  to: "…e",
  in: "içinde",
  this: "bu",
  scope: "geçerlilik alanı",
  object: "nesne",
  module: "modül",
  key: "anahtar",
  value: "değer",
  null: "boş, hiçbir şey",
  duplicate: "yinelenen",
  violation: "ihlal",
  constraint: "kısıtlama",
  insert: "ekleme",
  denied: "reddedildi",
  permission: "izin",
  conflict: "çakışma",
  overwritten: "üzerine yazılır",
  local: "yerel",
  changes: "değişiklikler",
  would: "…ecekti",
  be: "olmak",
  read: "okumak",
  properties: "özellikler",
  property: "özellik",
  uninitialized: "ilk değeri verilmemiş",
  end: "son",
  unexpected: "beklenmeyen",
  indent: "girinti",
  indented: "girintili",
  block: "blok",
  invalidated: "geçersiz kalmış",
  fatal: "ölümcül, sürdürülemeyen",
  match: "eşleşmek",
  matching: "eşleşen",
  call: "çağrı",
  member: "üye",
  default: "varsayılan",
  constant: "sabit",
  segmentation: "bölütleme",
  fault: "arıza, hata",
  overflow: "taşma",
};
/** Örnek iletiler; özgün İngilizceleri değiştirilmez. */
export const ORNEK_ILETILER: readonly string[] = [
  "error: expected ';' before 'return'",
  "error: 'sayi' was not declared in this scope",
  "NameError: name 'toplam' is not defined",
  "TypeError: Cannot read properties of undefined (reading 'length')",
  "IndexError: list index out of range",
  "Invalid column name 'Adi'.",
  "error: Your local changes to the following files would be overwritten by merge",
];
export interface Parca {
  metin: string;
  /** Tırnak içindeki ad: programcının kendi kodundan gelir. */
  tur: "kelime" | "ad" | "diger";
  anlam?: string;
}
/** İletiyi parçalara böler. Parçalar birleştirilince ileti harfi harfine geri gelir. */
export function iletiyiParcala(
  ileti: string,
  bul: (en: string) => string | undefined,
): Parca[] {
  return (
    ileti.match(/'[^'\n]*'|"[^"\n]*"|[A-Za-z]+(?:'t)?|[^A-Za-z'"]+|['"]/g) ?? []
  ).map((metin): Parca => {
    if (/^(['"]).+\1$/.test(metin)) return { metin, tur: "ad" };
    if (!/^[A-Za-z]/.test(metin)) return { metin, tur: "diger" };
    const s = metin.toLowerCase();
    const yalin = [s, s.replace(/s$/, ""), s.replace(/es$/, "")];
    // "NameError" gibi bitişik adlar parçalarıyla açıklanır.
    const bitisik = metin.match(/[A-Z][a-z]+/g);
    const anlam =
      yalin
        .map(
          (x) =>
            bul(x) ??
            (Object.hasOwn(ILETI_KELIMELERI, x)
              ? ILETI_KELIMELERI[x]
              : undefined),
        )
        .find((x) => x) ??
      (bitisik && bitisik.length > 1 && bitisik.join("") === metin
        ? bitisik
            .map((x) => {
              const y = x.toLowerCase();
              return (
                bul(y) ??
                (Object.hasOwn(ILETI_KELIMELERI, y) ? ILETI_KELIMELERI[y] : x)
              );
            })
            .join(" + ")
        : undefined);
    return anlam ? { metin, tur: "kelime", anlam } : { metin, tur: "diger" };
  });
}
