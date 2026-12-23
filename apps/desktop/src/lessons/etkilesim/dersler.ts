import type { Degerler } from "./tip.ts";

export type KonuId =
  | "degisken"
  | "kosul"
  | "for"
  | "dizi"
  | "mov"
  | "add"
  | "yigin"
  | "select"
  | "where"
  | "join"
  | CppEk
  | AsmEk
  | SqlEk;

type CppEk =
  | "cin"
  | "bolme"
  | "mantik"
  | "switch"
  | "while"
  | "icice"
  | "kesme"
  | "fonksiyon"
  | "parametre"
  | "referans"
  | "isaretci"
  | "metin"
  | "vektor"
  | "siralama"
  | "sinif"
  | "yapi"
  | "dinamik"
  | "yiginkuyruk";

type AsmEk =
  | "axahal"
  | "taban"
  | "sub"
  | "incdec"
  | "cmp"
  | "atlama"
  | "loop"
  | "bitmantik"
  | "kaydirma"
  | "adres"
  | "segment"
  | "cagri"
  | "gezinme"
  | "carpma"
  | "bolen"
  | "port"
  | "blok"
  | "tara";

type SqlEk =
  | "distinct"
  | "sqlmantik"
  | "aralik"
  | "like"
  | "orderby"
  | "ozet"
  | "groupby"
  | "having"
  | "disbirlesim"
  | "altsorgu"
  | "insert"
  | "update"
  | "delete"
  | "anahtar"
  | "islem"
  | "durum"
  | "sirano"
  | "aratoplam";

/** Etkileşimli anlatımı olan dersler (0.9.1); aynı konu iki derste farklı başlangıç değeriyle açılabilir. */
export const ETKILESIMLI: Record<
  string,
  { konu: KonuId; baslangic?: Degerler }
> = {
  "cpp.c02-degiskenler": { konu: "degisken" },
  "cpp.c04-if-else": { konu: "kosul" },
  "cpp.c05-for-dongusu": { konu: "for" },
  "cpp.c06-diziler": { konu: "dizi" },
  "cpp.c02-cin": { konu: "cin" },
  "cpp.c03-aritmetik": { konu: "bolme", baslangic: { a: 17, b: 5 } },
  "cpp.c03-tur-donusumleri": { konu: "bolme" },
  "cpp.c04-karsilastirma-mantiksal": { konu: "mantik" },
  "cpp.c04-switch-case": { konu: "switch" },
  "cpp.c05-while-dowhile": { konu: "while" },
  "cpp.c05-ic-ice-donguler": { konu: "icice" },
  "cpp.c05-break-continue": { konu: "kesme" },
  "cpp.c06-string-temel": { konu: "metin" },
  "cpp.c07-fonksiyon-temel": { konu: "fonksiyon" },
  "cpp.c07-parametre-donus": { konu: "parametre" },
  "cpp.c09-referanslar": { konu: "referans" },
  "cpp.c09-pointer-mantigi": { konu: "isaretci" },
  "cpp.c12-sinif-nesne": { konu: "sinif" },
  "cpp.c16-vector": { konu: "vektor" },
  "cpp.c22-siralama": { konu: "siralama" },
  "asm8086.01-mov": { konu: "mov" },
  "asm8086.a04-add": { konu: "add" },
  "asm8086.a04-bayraklar": { konu: "add", baslangic: { x: 100, y: 50 } },
  "asm8086.a14-yigin": { konu: "yigin" },
  "asm8086.a02-genel-yazmaclar": { konu: "axahal" },
  "asm8086.a01-ikilik-onaltilik": { konu: "taban" },
  "asm8086.a05-sub": { konu: "sub" },
  "asm8086.a06-inc": { konu: "incdec" },
  "asm8086.a08-cmp-test": { konu: "cmp" },
  "asm8086.a08-atlamalar": { konu: "atlama" },
  "asm8086.a09-loop": { konu: "loop" },
  "asm8086.a12-mantik": { konu: "bitmantik" },
  "asm8086.a12-kaydirma": { konu: "kaydirma" },
  "asm8086.a11-adresleme-modlari": { konu: "adres" },
  "asm8086.a10-segment-ofset": { konu: "segment" },
  "asm8086.a14-call-ret": { konu: "cagri" },
  "asm8086.a11-dizi-erisimi": { konu: "gezinme" },
  "asm8086.a13-carpma": { konu: "carpma" },
  "asm8086.a13-bolme": { konu: "bolen" },
  "asm8086.a16-port": { konu: "port" },
  "asm8086.a07-dec": { konu: "incdec", baslangic: { op: "dec", x: 0 } },
  "tsql.t01-select-from": { konu: "select" },
  "tsql.t02-where": { konu: "where" },
  "tsql.t02-is-null": { konu: "where", baslangic: { op: "null" } },
  "tsql.t06-inner-join": { konu: "join" },
  "tsql.t06-left-join": { konu: "join", baslangic: { tur: "LEFT" } },
  "tsql.t01-distinct": { konu: "distinct" },
  "tsql.t02-and-or-not": { konu: "sqlmantik" },
  "tsql.t02-in-between": { konu: "aralik" },
  "tsql.t02-like": { konu: "like" },
  "tsql.t03-order-by": { konu: "orderby" },
  "tsql.t05-count-sum-ve-avg": { konu: "ozet", baslangic: { f: "avg" } },
  "tsql.t05-ozet-fonksiyonlarinda-null": { konu: "ozet" },
  "tsql.t05-group-by": { konu: "groupby" },
  "tsql.t05-having": { konu: "having" },
  "tsql.t06-diger-birlestirmeler": { konu: "disbirlesim" },
  "tsql.t07-alt-sorgular": { konu: "altsorgu" },
  "tsql.t09-insert": { konu: "insert" },
  "tsql.t09-update": { konu: "update" },
  "tsql.t09-delete": { konu: "delete" },
  "tsql.t09-where-unutmanin-sonucu": {
    konu: "update",
    baslangic: { w: "bir", n: 0 },
  },
  "tsql.t00-birincil-anahtar": {
    konu: "anahtar",
    baslangic: { no: 101, b: 7 },
  },
  "tsql.t00-yabanci-anahtar": { konu: "anahtar" },
  "tsql.t11-begin-commit-ve-rollback": { konu: "islem" },
  "cpp.c10-dinamik-bellek": { konu: "dinamik" },
  "cpp.c11-struct": { konu: "yapi" },
  "cpp.c21-yigin-kuyruk": { konu: "yiginkuyruk" },
  "asm8086.a15-movs-lods-stos": { konu: "blok" },
  "asm8086.a15-yon-ve-rep": { konu: "blok", baslangic: { y: "std", n: 3 } },
  "asm8086.a15-cmps-scas": { konu: "tara" },
  "tsql.t04-coalesce-ve-case": { konu: "durum" },
  "tsql.t08-row-number-ve-rank": { konu: "sirano" },
  "tsql.t08-over-ile-ara-toplam": { konu: "aratoplam" },
};
