/**
 * "Bu satır ne işe yarıyor?" (0.9.5): tek satırlık kodun hazır açıklaması. Tahmin yürütmez; tanımadığı satırda
 * `null` döner. Metin ve yorum içeriği açıklamaya komut gibi karışmaz, yalnız gösterilir.
 */
import { komutAcikla } from "../gitdepo/komutlar.ts";
import type { YardimDili } from "./baglam.ts";
import { C } from "./satir-c.ts";
import {
  ASM_YALIN,
  asmEk,
  CPP_EK,
  CPP_ON,
  JS_EK,
  JS_ON,
  SQL_EK,
  SQL_ON,
} from "./satir-ek.ts";

export interface SatirAciklamasi {
  metin: string;
  ders: string;
}
export type Kural = [RegExp, (m: RegExpMatchArray) => string, string];

const CPP: Kural[] = [
  [
    /^#\s*include\s*<(\w+)>/,
    (m) =>
      `${m[1]} başlığını programa ekler. O başlıktaki hazır araçlar artık kullanılabilir.`,
    "cpp.c01-ilk-program",
  ],
  [
    /^using\s+namespace\s+std\s*;/,
    () => "std ad alanındaki adları std:: yazmadan kullanmanı sağlar.",
    "cpp.c01-ilk-program",
  ],
  [
    /^int\s+main\s*\(/,
    () =>
      "Programın başladığı fonksiyondur. İşletim sistemi programı buradan çalıştırır.",
    "cpp.c01-ilk-program",
  ],
  [
    /^\/\//,
    () => "Bu bir yorumdur. Derleyici okumaz, program üzerinde etkisi yoktur.",
    "cpp.c01-ilk-program",
  ],
  [
    /^for\s*\(([^;:]*);([^;]*);([^)]*)\)/,
    (m) =>
      `for döngüsüdür. Önce ${m[1]?.trim() || "(boş)"} bir kez çalışır. ${m[2]?.trim() ? `${m[2].trim()} doğru oldukça gövde yinelenir` : "Koşul yazılmadığı için döngü kendiliğinden durmaz"}; her turun sonunda ${m[3]?.trim() || "hiçbir şey"} çalışır.`,
    "cpp.c05-for-dongusu",
  ],
  [
    /^for\s*\((.+?)\s*:\s*([^)]+)\)/,
    (m) =>
      `${m[2]} içindeki öğeleri sırayla gezer. Her turda sıradaki öğe ${m[1]
        ?.trim()
        .split(/[\s&*]+/)
        .at(
          -1,
        )} adıyla kullanılır${/&/.test(m[1] ?? "") ? "; & olduğu için öğenin kendisine erişilir, kopya alınmaz" : ""}.`,
    "cpp.c16-vector",
  ],
  [
    /^while\s*\((.*)\)/,
    (m) =>
      `${m[1]} doğru olduğu sürece gövdeyi yineler. Koşul her turdan önce yeniden denetlenir.`,
    "cpp.c05-while-dowhile",
  ],
  [
    /^\}?\s*else\s+if\s*\((.*)\)/,
    (m) => `Önceki koşullar yanlışsa ve ${m[1]} doğruysa bu blok çalışır.`,
    "cpp.c04-if-else",
  ],
  [
    /^if\s*\((.*)\)/,
    (m) => `${m[1]} doğruysa ardından gelen blok çalışır, yanlışsa atlanır.`,
    "cpp.c04-if-else",
  ],
  [
    /^\}?\s*else\b/,
    () => "Yukarıdaki koşulların hiçbiri doğru değilse bu blok çalışır.",
    "cpp.c04-if-else",
  ],
  [
    /^switch\s*\((.*)\)/,
    (m) => `${m[1]} değerine göre uygun case satırına gider.`,
    "cpp.c04-switch-case",
  ],
  [
    /^case\s+(.+?):/,
    (m) =>
      `switch değeri ${m[1]} ise buradan devam edilir. break yoksa sonraki case de çalışır.`,
    "cpp.c04-switch-case",
  ],
  [
    /^break\s*;/,
    () => "En içteki döngüden ya da switch bloğundan hemen çıkar.",
    "cpp.c05-break-continue",
  ],
  [
    /^continue\s*;/,
    () => "Bu turun kalanını atlar ve döngünün sonraki turuna geçer.",
    "cpp.c05-break-continue",
  ],
  [
    /^return\b\s*(.*?);/,
    (m) =>
      m[1]
        ? `Fonksiyonu bitirir ve ${m[1]} değerini çağıran yere verir.`
        : "Fonksiyonu bitirir; geri değer vermez.",
    "cpp.c07-parametre-donus",
  ],
  [
    /^(?:std::)?getline\s*\(\s*(?:std::)?cin\s*,\s*(\w+)/,
    (m) => `Klavyeden bütün satırı boşluklarıyla okur ve ${m[1]} içine koyar.`,
    "cpp.c06-getline",
  ],
  [
    /^(?:std::)?cin\s*>>\s*(.+?);/,
    (m) =>
      `Girdiden değer okur ve sırayla ${m[1]
        ?.split(">>")
        .map((x) => x.trim())
        .join(", ")} içine koyar. Boşlukta durur.`,
    "cpp.c02-cin",
  ],
  [
    /^(?:std::)?cout\s*<<\s*(.+?);/,
    (m) =>
      `Ekrana sırayla ${m[1]?.split("<<").length} parça yazar: ${m[1]
        ?.split("<<")
        .map((x) => x.trim())
        .join(
          ", ",
        )}.${/endl|\\n/.test(m[1] ?? "") ? " Sonunda alt satıra geçer." : ""}`,
    "cpp.c01-cout",
  ],
  [
    /^(\w+)\s*(?:\+\+|\+=\s*1)\s*;|^\+\+(\w+)\s*;/,
    (m) => `${m[1] ?? m[2]} değerini 1 artırır.`,
    "cpp.c03-aritmetik",
  ],
  [
    /^(\w+)\s*([-+*/%])=\s*(.+?);/,
    (m) =>
      `${m[1]} ile ${m[3]} arasında ${m[2]} işlemini yapar ve sonucu yine ${m[1]} içine koyar.`,
    "cpp.c03-aritmetik",
  ],
  [
    /^(\w+)\.push_back\((.*)\)\s*;/,
    (m) => `${m[1]} vector'ünün sonuna ${m[2]} ekler; boyut 1 artar.`,
    "cpp.c16-vector",
  ],
  [
    /^(?:std::)?sort\s*\(/,
    () =>
      "Verilen aralığı küçükten büyüğe sıralar. Üçüncü değer verilirse sıralama kuralını o belirler.",
    "cpp.c17-algoritmalar",
  ],
  [
    /^(?:std::)?vector\s*<(.+?)>\s+(\w+)/,
    (m) =>
      `${m[1]} türünde öğeler tutan, büyüyebilen ${m[2]} listesini oluşturur.`,
    "cpp.c16-vector",
  ],
  [
    /^delete(\[\])?\s+(\w+)/,
    (m) =>
      `${m[2]} ile gösterilen ve new ile alınmış belleği geri verir. Bu adres artık kullanılmaz.`,
    "cpp.c10-dinamik-bellek",
  ],
  [
    /^(struct|class)\s+(\w+)/,
    (m) =>
      `${m[2]} adında yeni bir tür tanımlar. ${m[1] === "struct" ? "struct üyeleri kendiliğinden herkese açıktır." : "class üyeleri kendiliğinden gizlidir (private)."}`,
    "cpp.c11-struct",
  ],
  [
    /^(const\s+)?(int|long|double|float|bool|char|auto|(?:std::)?string|unsigned|long long)\s*([*&])?\s*(\w+)\s*\[(.*?)\]/,
    (m) =>
      `${m[2]} türünde ${m[5] || "başlangıç değerleri kadar"} öğelik ${m[4]} dizisini oluşturur.`,
    "cpp.c06-diziler",
  ],
  [
    /^(const\s+)?(int|long|double|float|bool|char|auto|(?:std::)?string|unsigned|long long)\s*([*&])\s*(\w+)\s*=\s*(.+?);/,
    (m) =>
      m[3] === "*"
        ? `${m[4]} adında bir pointer (adres tutan değişken) oluşturur ve içine ${m[5]} adresini koyar.`
        : `${m[4]}, ${m[5]} için ikinci bir addır (referans). Birini değiştirmek ötekini de değiştirir.`,
    "cpp.c09-pointer-mantigi",
  ],
  [
    /^(const\s+)?(int|long|double|float|bool|char|auto|(?:std::)?string|unsigned|long long)\s+(\w+)\s*(?:=\s*|\{)(.+?)\}?;/,
    (m) =>
      `${m[2]} türünde ${m[3]} ${m[1] ? "sabitini" : "değişkenini"} oluşturur ve ${m[4]} değeriyle başlatır.${m[1] ? " Değeri sonradan değişmez." : ""}`,
    "cpp.c02-degiskenler",
  ],
  [
    /^(int|long|double|float|bool|char)\s+(\w+)\s*;/,
    (m) =>
      `${m[1]} türünde ${m[2]} değişkenini oluşturur ama değer vermez. Okumadan önce bir değer koymalısın.`,
    "cpp.c02-degiskenler",
  ],
  [
    /^(\w+(?:\[[^\]]*\])?)\s*=\s*([^=].*?);/,
    (m) =>
      `${m[2]} hesaplanır ve sonuç ${m[1]} içine yazılır. Eski değer silinir.`,
    "cpp.c03-aritmetik",
  ],
  [/^\}/, () => "Açılmış bir bloğu kapatır.", "cpp.c01-ilk-program"],
];

const ATLAMA: Record<string, string> = {
  jmp: "Koşulsuz olarak",
  je: "Son karşılaştırma eşitse (ZF=1)",
  jz: "Sonuç sıfırsa (ZF=1)",
  jne: "Son karşılaştırma eşit değilse (ZF=0)",
  jnz: "Sonuç sıfır değilse (ZF=0)",
  jc: "Elde varsa (CF=1)",
  jnc: "Elde yoksa (CF=0)",
  ja: "İşaretsiz karşılaştırmada büyükse",
  jae: "İşaretsiz karşılaştırmada büyük ya da eşitse",
  jb: "İşaretsiz karşılaştırmada küçükse",
  jbe: "İşaretsiz karşılaştırmada küçük ya da eşitse",
  jg: "İşaretli karşılaştırmada büyükse",
  jge: "İşaretli karşılaştırmada büyük ya da eşitse",
  jl: "İşaretli karşılaştırmada küçükse",
  jle: "İşaretli karşılaştırmada küçük ya da eşitse",
  js: "Sonuç eksiyse (SF=1)",
  jns: "Sonuç eksi değilse (SF=0)",
  jcxz: "CX sıfırsa",
  jo: "Taşma varsa (OF=1)",
  jno: "Taşma yoksa (OF=0)",
  jp: "Sonuçtaki 1 bitlerinin sayısı çiftse (PF=1)",
  jnp: "Sonuçtaki 1 bitlerinin sayısı tekse (PF=0)",
};
/** Aynı komutun öteki adları. */
const ES_ATLAMA: Record<string, string> = {
  jna: "jbe",
  jnbe: "ja",
  jnb: "jae",
  jnae: "jb",
  jng: "jle",
  jnle: "jg",
  jnl: "jge",
  jnge: "jl",
};
const IKILI: Record<string, [string, string]> = {
  mov: [
    "{b} değerini {a} içine kopyalar. {b} değişmez, bayraklar etkilenmez.",
    "01-mov",
  ],
  add: [
    "{a} ile {b} toplanır, sonuç {a} içine yazılır. Bayraklar değişir.",
    "a04-add",
  ],
  adc: [
    "{a}, {b} ve elde bayrağı (CF) toplanır, sonuç {a} içine yazılır.",
    "a13-adc-sbb",
  ],
  sub: [
    "{a} değerinden {b} çıkarılır, sonuç {a} içine yazılır. Bayraklar değişir.",
    "a05-sub",
  ],
  sbb: ["{a} değerinden {b} ve elde bayrağı (CF) çıkarılır.", "a13-adc-sbb"],
  cmp: [
    "{a} ile {b} karşılaştırılır: çıkarma yapılır ama sonuç saklanmaz, yalnız bayraklar değişir.",
    "a08-cmp-test",
  ],
  test: [
    "{a} ile {b} arasında AND yapılır; sonuç saklanmaz, yalnız bayraklar değişir.",
    "a08-cmp-test",
  ],
  and: [
    "{a} içinde yalnız {b} değerinde de 1 olan bitler kalır.",
    "a12-mantik",
  ],
  or: ["{b} değerindeki 1 bitleri {a} içinde de 1 yapılır.", "a12-mantik"],
  xor: [
    "{a} içinde {b} değerinin 1 olduğu bitler ters çevrilir. Bir yazmacın kendisiyle XOR'u 0 verir.",
    "a12-mantik",
  ],
  shl: [
    "{a} bitleri {b} kadar sola kayar; işaretsiz sayıda her adım 2 ile çarpmaktır.",
    "a12-kaydirma",
  ],
  shr: [
    "{a} bitleri {b} kadar sağa kayar; işaretsiz sayıda her adım 2'ye bölmektir.",
    "a12-kaydirma",
  ],
  sar: [
    "{a} bitleri {b} kadar sağa kayar ve işaret biti korunur.",
    "a12-kaydirma",
  ],
  lea: [
    "{b} adresinin ofsetini {a} içine koyar; bellekteki değeri okumaz.",
    "a11-lea",
  ],
  xchg: ["{a} ile {b} değerleri yer değiştirir.", "a11-xchg"],
  in: [
    "{b} numaralı giriş kapısından okunan değer {a} içine konur.",
    "a16-port",
  ],
  out: ["{b} değeri {a} numaralı çıkış kapısına gönderilir.", "a16-port"],
};
const TEKLI: Record<string, [string, string]> = {
  inc: ["{a} 1 artar. Elde bayrağı (CF) değişmez.", "a06-inc"],
  dec: ["{a} 1 azalır. Elde bayrağı (CF) değişmez.", "a07-dec"],
  neg: ["{a} değerinin işareti değişir.", "a05-neg"],
  not: ["{a} içindeki bütün bitler ters çevrilir.", "a12-mantik"],
  push: ["{a} yığına konur; SP 2 azalır.", "a14-yigin"],
  pop: ["Yığının üstündeki değer {a} içine alınır; SP 2 artar.", "a14-yigin"],
  mul: [
    "İşaretsiz çarpma. 8 bitte AL ile, 16 bitte AX ile {a} çarpılır; sonuç AX ya da DX:AX içindedir.",
    "a13-carpma",
  ],
  imul: [
    "İşaretli çarpma. 8 bitte AL ile, 16 bitte AX ile {a} çarpılır.",
    "a13-carpma",
  ],
  div: [
    "İşaretsiz bölme. Bölen {a}; bölüm AL ya da AX, kalan AH ya da DX içine yazılır.",
    "a13-bolme",
  ],
  idiv: [
    "İşaretli bölme. Bölen {a}; bölüm AL ya da AX, kalan AH ya da DX içine yazılır.",
    "a13-bolme",
  ],
  call: [
    "Dönüş adresini yığına koyar ve {a} alt programına gider.",
    "a14-call-ret",
  ],
  loop: ["CX 1 azalır; CX sıfır değilse {a} etiketine döner.", "a09-loop"],
  int: ["{a} numaralı kesmeyi çağırır; işi kesme hizmeti yapar.", "a16-int"],
};
const YALIN: Record<string, [string, string]> = {
  ret: [
    "Yığındaki dönüş adresini alır ve alt programı çağıran yere döner.",
    "a14-call-ret",
  ],
  hlt: ["İşlemciyi durdurur.", "a00-program-ve-islemci"],
  nop: [
    "Hiçbir şey yapmaz; yalnız bir komutluk süre geçer.",
    "a00-satir-yapisi",
  ],
  cbw: ["AL içindeki işaretli sayıyı AX'e genişletir.", "a13-bolme"],
  cwd: ["AX içindeki işaretli sayıyı DX:AX'e genişletir.", "a13-bolme"],
};
function asm(s: string): SatirAciklamasi | null {
  let k = s.replace(/;.*$/, "").trim();
  const e = k.match(/^([A-Za-z_.][\w.]*):\s*(.*)$/);
  if (e && !e[2])
    return {
      metin: `${e[1]} adında bir etikettir. Atlama komutları bu yeri adıyla bulur.`,
      ders: "asm8086.a00-satir-yapisi",
    };
  if (e) k = e[2] ?? "";
  // "bir: db 5" yazımında ad etikettedir; adsız "db 1, 2" üstteki verinin devamıdır.
  if (e && /^d[bw]\s/i.test(k)) k = `${e[1]} ${k}`;
  const d = k.match(/^(db|dw)\s+(.+)$/i);
  if (d)
    return {
      metin: `Belleğe sırayla ${d[2]} değerlerini koyar; adı olmadığı için üstteki verinin devamı gibi kullanılır. ${d[1]?.toLowerCase() === "db" ? "Her değer 1 bayttır." : "Her değer 2 bayttır."}`,
      ders: "asm8086.a10-veri-tanimi",
    };
  const ek = asmEk(k);
  if (ek) return ek;
  const v = k.match(/^([A-Za-z_]\w*)\s+(db|dw)\s+(.+)$/i);
  if (v)
    return {
      metin: `${v[1]} adıyla bellekte yer ayırır ve ${v[3]} değerlerini koyar. ${v[2]?.toLowerCase() === "db" ? "Her değer 1 bayttır." : "Her değer 2 bayttır."}`,
      ders: "asm8086.a10-veri-tanimi",
    };
  const m = k.match(/^([A-Za-z]+)\s*(.*)$/);
  const yazilan = m?.[1]?.toLowerCase() ?? "";
  const ad = ES_ATLAMA[yazilan] ?? yazilan;
  const [a = "", b = ""] = (m?.[2] ?? "")
    .split(/,(?![^[]*\])/)
    .map((x) => x.trim());
  const yaz = (l: Record<string, [string, string]>) =>
    l[ad] && {
      metin: l[ad][0].replaceAll("{a}", a).replaceAll("{b}", b),
      ders: `asm8086.${l[ad][1]}`,
    };
  if (ATLAMA[ad] && a)
    return {
      metin: `${ATLAMA[ad]} ${a} etiketine gider${ad === "jmp" ? "" : "; değilse sonraki satırdan sürer"}.`,
      ders: "asm8086.a08-karar-kaliplari",
    };
  if (b && IKILI[ad]) return yaz(IKILI) ?? null;
  if (a && !b && TEKLI[ad]) return yaz(TEKLI) ?? null;
  if (!a) return yaz(YALIN) || yaz(ASM_YALIN) || null;
  return null;
}

const SQL: Kural[] = [
  [/^--/, () => "Bu bir yorumdur; motor okumaz.", "tsql.t01-select-from"],
  [
    /^SELECT\s+DISTINCT\s+(.+)/i,
    (m) =>
      `Sonuçta ${m[1]} sütunlarını gösterir ve birbirinin aynısı olan satırları teke indirir.`,
    "tsql.t01-distinct",
  ],
  [
    /^SELECT\s+TOP\s*\(?(\d+)\)?/i,
    (m) =>
      `Sonucun ilk ${m[1]} satırını getirir. Hangi satırların ilk olduğu ORDER BY ile belli olur.`,
    "tsql.t03-top",
  ],
  [
    /^SELECT\s+\*/i,
    () => "Tablonun bütün sütunlarını gösterir.",
    "tsql.t01-select-from",
  ],
  [
    /^SELECT\s+(.+)/i,
    (m) => `Sonuçta görünecek sütunları seçer: ${m[1]?.replace(/;$/, "")}.`,
    "tsql.t01-select-from",
  ],
  [
    /^FROM\s+(\S+)(?:\s+(?:AS\s+)?(\w+))?/i,
    (m) =>
      `Satırların okunacağı tabloyu belirtir: ${m[1]?.replace(/;$/, "")}.${m[2] ? ` Sorguda kısaca ${m[2]} diye anılır.` : ""}`,
    "tsql.t01-select-from",
  ],
  [
    /^LEFT\s+(?:OUTER\s+)?JOIN\s+(\S+)/i,
    (m) =>
      `Soldaki tablonun bütün satırlarını korur, ${m[1]} içinden eşi olanları yanına ekler. Eşi yoksa sütunları NULL olur.`,
    "tsql.t06-left-join",
  ],
  [
    /^(?:INNER\s+)?JOIN\s+(\S+)/i,
    (m) =>
      `${m[1]} tablosunu ekler. Yalnız ON koşulunda eşleşen satırlar kalır.`,
    "tsql.t06-inner-join",
  ],
  [
    /^ON\s+(.+)/i,
    (m) => `İki tablonun hangi satırlarının eşleşeceğini söyler: ${m[1]}.`,
    "tsql.t06-inner-join",
  ],
  [
    /^WHERE\s+(.+)/i,
    (m) =>
      `Yalnız koşulu doğru olan satırları bırakır: ${m[1]?.replace(/;$/, "")}. NULL ile karşılaştırma doğru sayılmaz.`,
    "tsql.t02-where",
  ],
  [
    /^GROUP\s+BY\s+(.+)/i,
    (m) =>
      `Aynı ${m[1]?.replace(/;$/, "")} değerini taşıyan satırları tek grupta toplar.`,
    "tsql.t05-group-by",
  ],
  [
    /^HAVING\s+(.+)/i,
    (m) =>
      `Gruplandıktan sonra yalnız koşulu sağlayan grupları bırakır: ${m[1]?.replace(/;$/, "")}.`,
    "tsql.t05-having",
  ],
  [
    /^ORDER\s+BY\s+(.+)/i,
    (m) =>
      `Sonucu ${m[1]?.replace(/;$/, "")} sırasına koyar. DESC yazılan sütun büyükten küçüğe gider.`,
    "tsql.t03-order-by",
  ],
  [
    /^INSERT\s+INTO\s+(\S+)/i,
    (m) => `${m[1]?.replace(/\(.*/, "")} tablosuna yeni satır ekler.`,
    "tsql.t09-insert",
  ],
  [
    /^UPDATE\s+(\S+)/i,
    (m) =>
      `${m[1]} tablosundaki satırları değiştirir. WHERE yoksa bütün satırlar değişir.`,
    "tsql.t09-update",
  ],
  [
    /^SET\s+(.+)/i,
    (m) => `Yeni değerleri verir: ${m[1]?.replace(/;$/, "")}.`,
    "tsql.t09-update",
  ],
  [
    /^DELETE\s+FROM\s+(\S+)/i,
    (m) =>
      `${m[1]?.replace(/;$/, "")} tablosundan satır siler. WHERE yoksa bütün satırlar silinir.`,
    "tsql.t09-delete",
  ],
  [
    /^CREATE\s+TABLE\s+(\S+)/i,
    (m) => `${m[1]?.replace(/\(.*/, "")} adında yeni bir tablo oluşturur.`,
    "tsql.t10-create-table",
  ],
  [
    /^BEGIN\s+TRAN/i,
    () =>
      "Bir işlem (transaction) başlatır: buradan sonraki değişiklikler ya hep birlikte kalır ya da hep birlikte geri alınır.",
    "tsql.t11-begin-commit-ve-rollback",
  ],
  [
    /^COMMIT/i,
    () => "İşlemdeki değişiklikleri kalıcı yapar.",
    "tsql.t11-begin-commit-ve-rollback",
  ],
  [
    /^ROLLBACK/i,
    () => "İşlemdeki değişiklikleri geri alır.",
    "tsql.t11-begin-commit-ve-rollback",
  ],
];

const JS: Kural[] = [
  [
    /^\/\//,
    () => "Bu bir yorumdur; program çalışırken atlanır.",
    "javascript.j00-ilk-program",
  ],
  [
    /^for\s*\(\s*(?:const|let)\s+(\w+)\s+of\s+(.+?)\)/,
    (m) => `${m[2]} içindeki değerleri sırayla ${m[1]} adıyla verir.`,
    "javascript.j05-diziler",
  ],
  [
    /^for\s*\(([^;]*);([^;]*);([^)]*)\)/,
    (m) =>
      `Önce ${m[1]?.trim()} çalışır. ${m[2]?.trim()} doğru oldukça gövde yinelenir; her turun sonunda ${m[3]?.trim()} çalışır.`,
    "javascript.j03-for",
  ],
  [
    /^while\s*\((.*)\)/,
    (m) => `${m[1]} doğru oldukça gövdeyi yineler.`,
    "javascript.j03-while",
  ],
  [
    /^if\s*\((.*)\)/,
    (m) => `${m[1]} doğruysa ardından gelen blok çalışır.`,
    "javascript.j03-if-else",
  ],
  [
    /^\}?\s*else\b/,
    () => "Yukarıdaki koşul doğru değilse bu blok çalışır.",
    "javascript.j03-if-else",
  ],
  [
    /^return\b\s*(.*?);?$/,
    (m) =>
      m[1]
        ? `Fonksiyonu bitirir ve ${m[1]} değerini geri verir.`
        : "Fonksiyonu bitirir; geriye değer döndürmez.",
    "javascript.j04-fonksiyonlar",
  ],
  [
    /^console\.log\((.*)\)/,
    (m) => `Konsola ${m[1]} değerini yazar.`,
    "javascript.j00-ilk-program",
  ],
  [
    /^(?:async\s+)?function\s+(\w+)\s*\((.*?)\)/,
    (m) =>
      `${m[1]} adında bir fonksiyon tanımlar.${m[2] ? ` Çağrılırken ${m[2]} değerlerini alır.` : ""} Çağrılana kadar çalışmaz.`,
    "javascript.j04-fonksiyonlar",
  ],
  [
    /^const\s+(\w+)\s*=\s*(.+?);?$/,
    (m) =>
      `${m[1]} adını ${m[2]} değerine bağlar. Bu ada sonradan başka değer atanamaz.`,
    "javascript.j01-let-const-var",
  ],
  [
    /^let\s+(\w+)\s*=\s*(.+?);?$/,
    (m) =>
      `${m[1]} değişkenini oluşturur ve ${m[2]} değerini koyar. Değeri sonradan değişebilir.`,
    "javascript.j01-let-const-var",
  ],
];

const OGE: Record<string, [string, string]> = {
  blockquote: [
    "başka bir kaynaktan alınan uzun alıntıdır",
    "web.w00-basliklar-ve-metin",
  ],
  figure: [
    "resmi açıklamasıyla birlikte tutar",
    "web.w00-baglantilar-ve-resimler",
  ],
  figcaption: [
    "figure içindeki resmin açıklamasıdır",
    "web.w00-baglantilar-ve-resimler",
  ],
  caption: ["tablonun adıdır", "web.w01-listeler-ve-tablolar"],
  thead: ["tablonun başlık satırlarını toplar", "web.w01-listeler-ve-tablolar"],
  tbody: ["tablonun veri satırlarını toplar", "web.w01-listeler-ve-tablolar"],
  fieldset: ["birbiriyle ilgili form alanlarını toplar", "web.w02-formlar"],
  legend: ["fieldset grubunun adıdır", "web.w02-formlar"],
  select: ["açılan seçim listesidir", "web.w02-formlar"],
  option: [
    "seçim listesindeki bir seçenektir; gönderilen değer value içindedir",
    "web.w02-formlar",
  ],
  h1: ["sayfanın ana başlığıdır", "web.w00-basliklar-ve-metin"],
  h2: ["bir bölümün başlığıdır", "web.w00-basliklar-ve-metin"],
  h3: ["bir alt bölümün başlığıdır", "web.w00-basliklar-ve-metin"],
  p: ["bir paragraftır", "web.w00-basliklar-ve-metin"],
  strong: ["önemli bir sözü belirtir", "web.w00-basliklar-ve-metin"],
  em: ["vurgulanan bir sözü belirtir", "web.w00-basliklar-ve-metin"],
  ul: ["sırası önemli olmayan bir liste açar", "web.w01-listeler-ve-tablolar"],
  ol: ["numaralı bir liste açar", "web.w01-listeler-ve-tablolar"],
  li: ["listenin bir maddesidir", "web.w01-listeler-ve-tablolar"],
  table: ["bir tablo açar", "web.w01-listeler-ve-tablolar"],
  tr: ["tablonun bir satırıdır", "web.w01-listeler-ve-tablolar"],
  th: ["tablonun sütun ya da satır başlığıdır", "web.w01-listeler-ve-tablolar"],
  td: ["tablonun bir hücresidir", "web.w01-listeler-ve-tablolar"],
  header: ["sayfanın ya da bölümün üst kısmıdır", "web.w01-anlamli-yapi"],
  nav: ["ana bağlantıların bulunduğu bölümdür", "web.w01-anlamli-yapi"],
  main: ["sayfanın asıl içeriğidir", "web.w01-anlamli-yapi"],
  article: ["tek başına da anlamlı bir içeriktir", "web.w01-anlamli-yapi"],
  section: ["başlığı olan bir bölümdür", "web.w01-anlamli-yapi"],
  footer: ["sayfanın ya da bölümün alt kısmıdır", "web.w01-anlamli-yapi"],
  div: [
    "anlam taşımayan bir kutudur; öğeleri birlikte biçimlendirmek için kullanılır",
    "web.w01-anlamli-yapi",
  ],
  span: [
    "yazının bir parçasını saran, anlam taşımayan öğedir",
    "web.w01-anlamli-yapi",
  ],
  form: ["birlikte gönderilecek alanları toplar", "web.w02-formlar"],
  button: ["bir düğmedir; formun içindeyse formu gönderir", "web.w02-formlar"],
  head: [
    "sayfa hakkındaki, ekranda görünmeyen bilgileri tutar",
    "web.w00-ilk-sayfa",
  ],
  body: ["sayfada görünen bütün içeriği tutar", "web.w00-ilk-sayfa"],
  title: ["tarayıcı sekmesinde görünen sayfa adıdır", "web.w00-ilk-sayfa"],
  html: [
    "sayfanın en dıştaki öğesidir; lang niteliği dilini bildirir",
    "web.w00-ilk-sayfa",
  ],
};
const OZELLIK: Record<string, [string, string]> = {
  top: [
    "Konumlandırılmış öğenin üst kenara uzaklığını",
    "web.w05-konumlandirma",
  ],
  right: [
    "Konumlandırılmış öğenin sağ kenara uzaklığını",
    "web.w05-konumlandirma",
  ],
  bottom: [
    "Konumlandırılmış öğenin alt kenara uzaklığını",
    "web.w05-konumlandirma",
  ],
  left: [
    "Konumlandırılmış öğenin sol kenara uzaklığını",
    "web.w05-konumlandirma",
  ],
  order: [
    "Öğenin flexbox ya da grid içindeki görünme sırasını",
    "web.w05-flexbox",
  ],
  "border-bottom": ["Alt kenarlığı", "web.w04-kutu-modeli"],
  "outline-offset": [
    "Dış çizginin kutuya uzaklığını",
    "web.w07-sayfayi-denetlemek",
  ],
  "margin-top": ["Kutunun üst dış boşluğunu", "web.w04-kutu-modeli"],
  "margin-bottom": ["Kutunun alt dış boşluğunu", "web.w04-kutu-modeli"],
  overflow: [
    "Kutuya sığmayan içeriğin nasıl gösterileceğini",
    "web.w04-kutu-modeli",
  ],
  visibility: [
    "Öğenin yeri korunarak görünürlüğünü",
    "web.w04-blok-ve-satirici",
  ],
  flex: ["Öğenin boş yeri paylaşma oranını", "web.w05-flexbox"],
  outline: ["Yer kaplamayan dış çizgiyi", "web.w07-sayfayi-denetlemek"],
  "border-collapse": [
    "Tablo hücrelerinin kenarlıklarının birleşip birleşmeyeceğini",
    "web.w01-listeler-ve-tablolar",
  ],
  "grid-area": ["Öğenin gireceği grid alanını", "web.w05-grid-alanlari"],
  "grid-template-rows": ["Satırların yüksekliğini", "web.w05-grid-alanlari"],
  content: ["Sözde öğenin metnini", "web.w05-sozde-ogeler"],
  "aspect-ratio": ["Kutunun en-boy oranını", "web.w06-resim-orani"],
  "object-fit": ["Resmin kutuya nasıl sığacağını", "web.w06-resim-orani"],
  color: ["Yazının rengini", "web.w03-renk-ve-yazi"],
  "font-size": ["Yazının boyutunu", "web.w03-renk-ve-yazi"],
  "font-family": ["Yazı türünü", "web.w03-renk-ve-yazi"],
  "font-weight": ["Yazının kalınlığını", "web.w03-renk-ve-yazi"],
  "line-height": ["Satırların yüksekliğini", "web.w03-renk-ve-yazi"],
  "text-align": ["Yazının yatay hizasını", "web.w03-renk-ve-yazi"],
  background: ["Kutunun zeminini", "web.w03-renk-ve-yazi"],
  "background-color": ["Kutunun zemin rengini", "web.w03-renk-ve-yazi"],
  width: ["Kutunun genişliğini", "web.w04-kutu-modeli"],
  "max-width": [
    "Kutunun en çok ne kadar genişleyeceğini",
    "web.w06-duyarli-tasarim",
  ],
  "min-height": ["Kutunun en az yüksekliğini", "web.w04-kutu-modeli"],
  height: ["Kutunun yüksekliğini", "web.w04-kutu-modeli"],
  padding: ["İçerik ile kenarlık arasındaki iç boşluğu", "web.w04-kutu-modeli"],
  margin: [
    "Kutunun komşularıyla arasındaki dış boşluğu",
    "web.w04-kutu-modeli",
  ],
  border: ["Kutunun kenarlığını", "web.w04-kutu-modeli"],
  "border-radius": [
    "Kutunun köşelerinin yuvarlaklığını",
    "web.w04-kutu-modeli",
  ],
  "box-sizing": ["width değerinin neyi ölçeceğini", "web.w04-kutu-modeli"],
  display: ["Öğenin yerleşim biçimini", "web.w04-blok-ve-satirici"],
  gap: ["Yan yana ve alt alta öğelerin arasındaki boşluğu", "web.w05-flexbox"],
  "justify-content": [
    "Öğelerin ana eksende nasıl dağıtılacağını",
    "web.w05-flexbox",
  ],
  "align-items": [
    "Öğelerin çapraz eksende nasıl hizalanacağını",
    "web.w05-flexbox",
  ],
  "flex-direction": ["Öğelerin hangi yönde dizileceğini", "web.w05-flexbox"],
  "flex-wrap": [
    "Sığmayan öğelerin alt satıra geçip geçmeyeceğini",
    "web.w05-flexbox",
  ],
  "grid-template-columns": [
    "Izgaranın sütunlarını ve genişliklerini",
    "web.w05-grid",
  ],
  "grid-column": [
    "Öğenin hangi sütun çizgileri arasında duracağını",
    "web.w05-grid",
  ],
  position: ["Öğenin konumlandırma biçimini", "web.w05-konumlandirma"],
  "z-index": [
    "Üst üste binen öğelerde hangisinin önde duracağını",
    "web.w05-konumlandirma",
  ],
  transition: [
    "Değişikliğin ne kadar sürede olacağını",
    "web.w06-gecis-ve-hareket",
  ],
  transform: [
    "Öğenin nasıl kaydırılacağını, büyüyeceğini ya da döneceğini",
    "web.w06-gecis-ve-hareket",
  ],
};
const WEB: Kural[] = [
  [
    /^<!DOCTYPE\s+html>/i,
    () => "Tarayıcıya sayfayı güncel HTML kurallarıyla okumasını söyler.",
    "web.w00-ilk-sayfa",
  ],
  [
    /^(?:<!--|\/\*)/,
    () => "Bu bir yorumdur; tarayıcı okur ama sayfada göstermez.",
    "web.w00-ilk-sayfa",
  ],
  [
    /^<meta\s[^>]*charset/i,
    () =>
      "Harflerin hangi kodlamayla okunacağını bildirir. utf-8, Türkçe harfleri doğru gösterir.",
    "web.w00-ilk-sayfa",
  ],
  [
    /^<meta\s[^>]*viewport/i,
    () => "Telefonun sayfayı kendi genişliğinde göstermesini sağlar.",
    "web.w06-duyarli-tasarim",
  ],
  [
    /^<a\s[^>]*href=["']([^"']*)["']/i,
    (m) =>
      m[1]?.startsWith("#")
        ? `Aynı sayfada id değeri ${m[1].slice(1)} olan öğeye götüren bağlantıdır.`
        : `${m[1]} adresine götüren bağlantıdır.`,
    "web.w00-baglantilar-ve-resimler",
  ],
  [
    /^<img\s/i,
    (m) => {
      const alt = m.input?.match(/\balt=["']([^"']*)["']/)?.[1];
      return `Sayfaya resim koyar. ${alt === undefined ? "alt niteliği eksik; resmi göremeyen kişi için sözlü karşılık yazılmalı." : alt ? `Resim görünmezse yerine “${alt}” okunur.` : "alt boş bırakılmış; bu, resmin yalnız süs olduğunu bildirir."}`;
    },
    "web.w00-baglantilar-ve-resimler",
  ],
  [
    /^<label\b(?:[^>]*\bfor=["']([^"']*)["'])?/i,
    (m) =>
      m[1]
        ? `id değeri ${m[1]} olan alanın adıdır; yazıya tıklamak o alanı seçer.`
        : "İçindeki alanın adıdır; yazıya tıklamak o alanı seçer.",
    "web.w02-formlar",
  ],
  [
    /^<input\b/i,
    (m) => {
      const s = m.input ?? "";
      const ad = s.match(/\bname=["']([^"']*)["']/)?.[1];
      return `${s.match(/\btype=["']([^"']*)["']/)?.[1] ?? "text"} türünde bir giriş alanıdır. ${ad ? `Bilgi ${ad} adıyla gönderilir.` : "name niteliği olmadığı için formla gönderilmez."}${/\brequired\b/.test(s) ? " Boş bırakılırsa form gönderilmez." : ""}`;
    },
    "web.w02-formlar",
  ],
  [
    /^<\/([a-z][\w-]*)>$/i,
    (m) => `${m[1]?.toLowerCase()} öğesini kapatır.`,
    "web.w00-html-nedir",
  ],
  [
    /^@media\s*\(\s*(min|max)-width:\s*([^)]+)\)/,
    (m) =>
      `İçindeki kurallar yalnız sayfa ${m[1] === "min" ? "en az" : "en çok"} ${m[2]?.trim()} genişlikteyken uygulanır. Sınırın kendisi de koşula girer.`,
    "web.w06-duyarli-tasarim",
  ],
  [
    /^(--[\w-]+)\s*:\s*([^;]+);?/,
    (m) =>
      `${m[1]} adlı CSS değişkenine ${m[2]?.trim()} değerini verir. var(${m[1]}) ile okunur.`,
    "web.w03-oncelik-ve-kalitim",
  ],
  [
    /^([a-z-]+)\s*:\s*clamp\(\s*([^,]+),\s*([^,]+),\s*([^)]+)\);?/,
    (m) =>
      `${m[1]} değerini ${m[3]?.trim()} olarak hesaplar; ${m[2]?.trim()} değerinin altına inmez, ${m[4]?.trim()} değerini geçmez.`,
    "web.w06-hesaplanan-olculer",
  ],
  [
    /^([a-z-]+)\s*:\s*(min|max)\(([^()]+)\);?/,
    (m) =>
      `${m[1]} için ${m[3]?.trim()} değerlerinden ${m[2] === "min" ? "küçük" : "büyük"} olanı seçer.`,
    "web.w06-hesaplanan-olculer",
  ],
  [
    /^([a-z-]+)\s*:\s*calc\((.+)\);?$/,
    (m) => `${m[1]} değerini işlemle bulur: ${m[2]?.trim()}.`,
    "web.w06-hesaplanan-olculer",
  ],
  [
    /^(?:([^{}@;]+?))?::(before|after)\s*\{/,
    (m) =>
      `${m[1] ? `${m[1].trim()} seçicisine uyan öğenin` : "Öğenin"} ${m[2] === "before" ? "başına" : "sonuna"} CSS ile bir parça ekler. content yazılmazsa parça oluşmaz.`,
    "web.w05-sozde-ogeler",
  ],
  [
    /^grid-template-areas\s*:/,
    () =>
      "Yerleşimin krokisini yazar: her tırnak bir satır, içindeki her sözcük bir sütundur.",
    "web.w05-grid-alanlari",
  ],
];
function webSatiri(s: string): SatirAciklamasi | null {
  for (const [r, f, ders] of WEB) {
    const m = s.match(r);
    if (m) return { metin: f(m), ders };
  }
  const oge = s.match(/^<([a-z][\w-]*)\b/i)?.[1]?.toLowerCase();
  const o = oge ? OGE[oge] : undefined;
  if (o) return { metin: `${oge} öğesi ${o[0]}.`, ders: o[1] };
  const b = s.match(/^([a-z-]+)\s*:\s*([^;{}]+);?\s*\}?$/);
  const z = b ? OZELLIK[b[1] ?? ""] : undefined;
  if (b && z)
    return { metin: `${z[0]} ${b[2]?.trim()} olarak ayarlar.`, ders: z[1] };
  const k = s.match(/^([^{}@;]+)\{/);
  if (k) {
    const sec = k[1]?.trim() ?? "";
    const tur = /^\.[\w-]+$/.test(sec)
      ? `class değeri ${sec.slice(1)} olan bütün öğelere`
      : /^#[\w-]+$/.test(sec)
        ? `id değeri ${sec.slice(1)} olan öğeye`
        : /^[a-z][a-z0-9]*$/.test(sec)
          ? `bütün ${sec} öğelerine`
          : `${sec} seçicisine uyan öğelere`;
    return {
      metin: `Süslü parantez içindeki görünümü ${tur} uygular.`,
      ders: "web.w03-css-kurali",
    };
  }
  return null;
}

/** Python satırları (0.9.6). Metindeki değerler kodun kendisidir; sonuç hesaplanmaz. */
const PY: Kural[] = [
  [
    /^#/,
    () => "Bu bir yorumdur; program çalışırken atlanır.",
    "python.p00-ilk-program",
  ],
  [
    /^for\s+(.+?)\s+in\s+range\((.+)\):/,
    (m) =>
      `range(${m[2]}) sayılarını sırayla ${m[1]} adıyla verir; son değer dahil değildir.`,
    "python.p02-for-ve-range",
  ],
  [
    /^for\s+(.+?)\s+in\s+(.+):/,
    (m) =>
      `${m[2]} içindeki değerleri sırayla ${m[1]} adıyla verir ve her biri için bloğu çalıştırır.`,
    "python.p02-for-ve-range",
  ],
  [
    /^while\s+True\s*:/,
    () => "Bloğu durmadan yineler; çıkmak için break gerekir.",
    "python.p02-while",
  ],
  [
    /^while\s+(.+):/,
    (m) => `${m[1]} doğru oldukça bloğu yineler.`,
    "python.p02-while",
  ],
  [
    /^if\s+(.+):/,
    (m) => `${m[1]} doğruysa altındaki girintili blok çalışır.`,
    "python.p02-if-elif-else",
  ],
  [
    /^elif\s+(.+):/,
    (m) =>
      `Yukarıdaki koşullar doğru değilse ve ${m[1]} doğruysa bu blok çalışır.`,
    "python.p02-if-elif-else",
  ],
  [
    /^else\s*:/,
    () => "Yukarıdaki yolların hiçbiri seçilmediyse bu blok çalışır.",
    "python.p02-if-elif-else",
  ],
  [/^break$/, () => "Döngüden hemen çıkar.", "python.p02-while"],
  [
    /^continue$/,
    () => "Bu turun kalanını atlar, döngünün başına döner.",
    "python.p02-while",
  ],
  [
    /^def\s+(\w+)\((.*)\).*:/,
    (m) =>
      `${m[1]} adında bir fonksiyon tanımlar.${m[2] ? ` Çağrılırken ${m[2]} değerlerini alır.` : ""} Çağrılana kadar çalışmaz.`,
    "python.p04-def-ve-return",
  ],
  [
    /^return\b\s*(.*)$/,
    (m) =>
      m[1]
        ? `Fonksiyonu bitirir ve ${m[1]} değerini geri verir.`
        : "Fonksiyonu bitirir; None döner.",
    "python.p04-def-ve-return",
  ],
  [
    /^try\s*:/,
    () =>
      "Hata verebilecek satırları dener; hata çıkarsa uyan except bloğuna geçilir.",
    "python.p04-hata-yakalama",
  ],
  [
    /^except\s+(\w+)\s+as\s+(\w+)\s*:/,
    (m) =>
      `${m[1]} hatası çıkarsa bu blok çalışır; hata ${m[2]} adıyla kullanılır.`,
    "python.p04-hata-yakalama",
  ],
  [
    /^except\s+(.+):/,
    (m) => `${m[1]} hatası çıkarsa bu blok çalışır.`,
    "python.p04-hata-yakalama",
  ],
  [
    /^except\s*:/,
    () =>
      "Hangi hata çıkarsa çıksın bu blok çalışır; beklenmeyen sorunları da gizler.",
    "python.p04-hata-yakalama",
  ],
  [
    /^raise\s+(\w+)/,
    (m) => `${m[1]} türünde bir hata oluşturur; yakalanmazsa program durur.`,
    "python.p04-hata-yakalama",
  ],
  [
    /^print\(\)$/,
    () => "Boş bir satır yazar ya da başlamış satırı bitirir.",
    "python.p00-ilk-program",
  ],
  [
    /^print\((.*)\)$/,
    (m) => `Ekrana ${m[1]} değerini yazar.`,
    "python.p00-ilk-program",
  ],
  [
    /^(\w+)\s*=\s*(int|float)\(input\((.*)\)\)$/,
    (m) =>
      `Kullanıcının yazdığını ${m[2] === "int" ? "tam" : "ondalıklı"} sayıya çevirip ${m[1]} adına bağlar.`,
    "python.p01-girdi-ve-donusum",
  ],
  [
    /^(\w+)\s*=\s*input\((.*)\)$/,
    (m) => `Kullanıcının yazdığını metin olarak ${m[1]} adına bağlar.`,
    "python.p01-girdi-ve-donusum",
  ],
  [
    /^(\w+)\.append\((.+)\)$/,
    (m) => `${m[2]} değerini ${m[1]} listesinin sonuna ekler.`,
    "python.p03-listeler",
  ],
  [
    /^([\w.[\]'"]+)\s*(\*\*|\/\/|[-+*/%])=\s*(.+)$/,
    (m) =>
      `${m[1]} değerini ${m[2]} işlemiyle günceller: ${m[1]} = ${m[1]} ${m[2]} ${m[3]}.`,
    "python.p01-degiskenler",
  ],
  [
    /^(\w+(?:\s*,\s*\w+)+)\s*=\s*([^=].*)$/,
    (m) => `Sağdaki değerleri sırayla ${m[1]} adlarına dağıtır.`,
    "python.p03-demet-ve-kume",
  ],
  [
    /^(\w+)\[([^\]:]+)\]\s*=\s*([^=].*)$/,
    (m) => `${m[1]} içindeki ${m[2]} yerine ${m[3]} değerini koyar.`,
    "python.p03-listeler",
  ],
  [
    /^(\w+)\s*=\s*([^=].*)$/,
    (m) => `${m[2]} sonucunu ${m[1]} adına bağlar.`,
    "python.p01-degiskenler",
  ],
];

/** Arduino komutları; geri kalan satırlar C++ kurallarıyla açıklanır. */
const INO: [RegExp, (m: RegExpMatchArray) => string, string][] = [
  [
    /^void\s+setup\s*\(\s*\)/,
    () => "setup kart açılınca bir kez çalışır; hazırlıklar burada yapılır.",
    "elektronik.e05-setup-ve-loop",
  ],
  [
    /^void\s+loop\s*\(\s*\)/,
    () => "loop, kart açık kaldığı sürece baştan sona yinelenir.",
    "elektronik.e05-setup-ve-loop",
  ],
  [
    /pinMode\(\s*([\w[\]]+)\s*,\s*OUTPUT\s*\)/,
    (m) => `${m[1]} bacağını çıkış yapar; program bu bacağı açıp kapatabilir.`,
    "elektronik.e05-dijital-cikis",
  ],
  [
    /pinMode\(\s*([\w[\]]+)\s*,\s*INPUT_PULLUP\s*\)/,
    (m) =>
      `${m[1]} bacağını içteki çekme direnciyle giriş yapar. Butona basılmazken HIGH, basılınca LOW okunur.`,
    "elektronik.e05-dijital-giris",
  ],
  [
    /pinMode\(\s*([\w[\]]+)\s*,\s*INPUT\s*\)/,
    (m) =>
      `${m[1]} bacağını giriş yapar. Bacak boşta kalırsa okuma rastgele değişir.`,
    "elektronik.e05-dijital-giris",
  ],
  [
    /digitalWrite\(\s*([\w[\]]+)\s*,\s*(.+?)\s*\);/,
    (m) =>
      m[2] === "HIGH"
        ? `${m[1]} bacağını 5 V yapar.`
        : m[2] === "LOW"
          ? `${m[1]} bacağını 0 V yapar.`
          : `${m[1]} bacağını ${m[2]} değerine göre açar ya da kapatır.`,
    "elektronik.e05-dijital-cikis",
  ],
  [
    /digitalRead\(\s*([\w[\]]+)\s*\)/,
    (m) => `${m[1]} bacağını okur; sonuç HIGH ya da LOW olur.`,
    "elektronik.e05-dijital-giris",
  ],
  [
    /analogRead\(\s*([\w[\]]+)\s*\)/,
    (m) => `${m[1]} bacağındaki gerilimi 0–1023 arasında bir sayı olarak okur.`,
    "elektronik.e05-analog-giris",
  ],
  [
    /analogWrite\(\s*([\w[\]]+)\s*,\s*(.+?)\s*\);/,
    (m) =>
      `${m[1]} bacağının açık kaldığı süreyi ${m[2]} değeriyle ayarlar; 0 kapalı, 255 sürekli açıktır.`,
    "elektronik.e05-pwm",
  ],
  [
    /\bmap\(\s*(.+?)\s*,\s*(.+?)\s*,\s*(.+?)\s*,\s*(.+?)\s*,\s*(.+?)\s*\)/,
    (m) =>
      `${m[1]} değerini ${m[2]}–${m[3]} aralığından ${m[4]}–${m[5]} aralığına taşır.`,
    "elektronik.e05-analog-giris",
  ],
  [
    /^delay\(\s*(.+?)\s*\);/,
    (m) =>
      `Programı ${m[1]} milisaniye bekletir. Bu sırada başka hiçbir satır çalışmaz.`,
    "elektronik.e05-setup-ve-loop",
  ],
  [
    /\bmillis\(\)/,
    () => "millis, kart açıldığından beri geçen milisaniyeyi verir.",
    "elektronik.e06-millis",
  ],
  [
    /Serial\.begin\(\s*(\d+)\s*\)/,
    (m) => `Seri iletişimi saniyede ${m[1]} bit hızıyla başlatır.`,
    "elektronik.e05-seri-monitor",
  ],
  [
    /Serial\.println\((.*)\);/,
    (m) =>
      m[1]
        ? `${m[1]} değerini seri monitöre yazar ve alt satıra geçer.`
        : "Seri monitörde alt satıra geçer.",
    "elektronik.e05-seri-monitor",
  ],
  [
    /Serial\.print\((.+)\);/,
    (m) => `${m[1]} değerini seri monitöre yazar; alt satıra geçmez.`,
    "elektronik.e05-seri-monitor",
  ],
  [
    /^(\w+)\.attach\(\s*(.+?)\s*\);/,
    (m) => `${m[1]} servosunu ${m[2]} bacağına bağlar.`,
    "elektronik.e06-servo",
  ],
  [
    /^(\w+)\.write\(\s*(.+?)\s*\);/,
    (m) => `${m[1]} servosundan ${m[2]} dereceye gitmesini ister.`,
    "elektronik.e06-servo",
  ],
  [
    /\btone\(\s*(\w+)\s*,\s*(\w+)/,
    (m) => `${m[1]} bacağındaki zilden ${m[2]} hertz ses ister.`,
    "elektronik.e06-trafik-lambasi",
  ],
];

export function satirAcikla(
  satir: string,
  dil: YardimDili,
): SatirAciklamasi | null {
  const s = satir.trim();
  if (!s || s.length > 400) return null;
  if (dil === "asm8086") return asm(s);
  if (dil === "web") return webSatiri(s);
  if (dil === "git") return komutAcikla(s);
  if (dil === "python" || dil === "c") {
    for (const [r, f, ders] of dil === "c" ? C : PY) {
      const m = s.match(r);
      if (m) return { metin: f(m), ders };
    }
    return null;
  }
  const l =
    dil === "elektronik"
      ? [...INO, ...CPP_ON, ...CPP, ...CPP_EK]
      : dil === "cpp"
        ? [...CPP_ON, ...CPP, ...CPP_EK]
        : dil === "tsql"
          ? [...SQL_ON, ...SQL, ...SQL_EK]
          : [...JS_ON, ...JS, ...JS_EK];
  for (const [r, f, ders] of l) {
    const m = s.match(r);
    if (m) return { metin: f(m), ders };
  }
  return null;
}
