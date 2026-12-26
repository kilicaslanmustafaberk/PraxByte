/**
 * satir.ts kurallarının ikinci bölümü (0.9.5): derslerde sık geçen, ilk bölümde açıklaması olmayan satırlar.
 * `ON` kuralları ilk bölümden önce denenir; çünkü oradaki genel kural (ör. kapanan blok) satırı eksik anlatırdı.
 */
import type { Kural } from "./satir.ts";

const veri = (s: string | undefined) =>
  s?.trim() ? ` Verilen değer: ${s.trim()}.` : "";

export const CPP_ON: Kural[] = [
  [
    /^\}\s*while\s*\((.*)\)\s*;/,
    (m) =>
      `do-while döngüsünün koşuludur: ${m[1]} doğruysa gövde yinelenir. Gövde en az bir kez çalışır.`,
    "cpp.c05-while-dowhile",
  ],
  [
    /^\}?\s*catch\s*\(([^)]*)\)/,
    (m) => {
      const tur = m[1]
        ?.replace(/^\s*const\s+/, "")
        .replace(/\s*&\s*\w*\s*$/, "")
        .trim();
      return tur === "..."
        ? "try içinde fırlatılan her türden hatayı burada yakalar."
        : `try içinde ${tur} türünde bir hata fırlatılırsa burası çalışır.`;
    },
    "cpp.c15-istisnalar",
  ],
];
const BELIRTEC =
  /^(?:static|inline|constexpr|consteval|virtual|explicit|friend|\[\[nodiscard\]\])\s+/;
const KAP: Record<string, string> = {
  queue: "ilk giren ilk çıkan bir kuyruk",
  stack: "son giren ilk çıkan bir yığın",
  priority_queue: "en öncelikli değeri önce veren bir kuyruk",
  list: "öğeleri birbirine bağlı bir liste",
  deque: "iki ucundan da eklenip çıkarılabilen bir dizi",
  array: "boyu derlenirken belli olan bir dizi",
  pair: "iki değeri birlikte tutan bir çift",
  optional: "değeri olabilen ya da boş kalabilen bir kutu",
  unique_ptr: "tek sahibi olan akıllı pointer",
  shared_ptr: "sahipliği paylaşılabilen akıllı pointer",
};
const KAP_DERSI: Record<string, string> = {
  queue: "cpp.c21-yigin-kuyruk",
  stack: "cpp.c21-yigin-kuyruk",
  unique_ptr: "cpp.c19-akilli-pointerlar",
  shared_ptr: "cpp.c19-akilli-pointerlar",
  optional: "cpp.c15-hata-stratejileri",
};
const icerik = (ad: string | undefined, tur: string) => {
  const a = ad === "array" ? tur.match(/^(.+),\s*(\w+)$/) : null;
  return a ? `${a[2]} tane ${a[1]} değeri tutar.` : `İçindeki tür: ${tur}.`;
};
const kap = (adlar: string, ders: string): Kural => [
  new RegExp(
    `^(?!.*\\)\\s*(?:const\\s*)?\\{)(?:const\\s+)?(?:std::)?(${adlar})\\s*<(.+)>\\s+(\\w+)\\s*(?:[;={(]|$)`,
  ),
  (m) =>
    `${m[3]} adında, ${KAP[m[1] ?? ""]} oluşturur. ${icerik(m[1], m[2] ?? "")}`,
  ders,
];
export const CPP_EK: Kural[] = [
  kap("queue|stack|priority_queue", KAP_DERSI.queue as string),
  kap("unique_ptr|shared_ptr", KAP_DERSI.unique_ptr as string),
  kap("optional", KAP_DERSI.optional as string),
  kap("list|deque|array", "cpp.c16-array-deque-list"),
  kap("pair", "cpp.c16-map"),
  [
    /^(\w+)--\s*;|^--(\w+)\s*;/,
    (m) => `${m[1] ?? m[2]} değerini 1 azaltır.`,
    "cpp.c03-aritmetik",
  ],
  [
    /^constexpr\s+[\w:]+\s+(\w+)\s*(?:=\s*|\{)([^;]+?)\}?;/,
    (m) =>
      `${m[1]} sabitini tanımlar. Değeri (${m[2]}) program çalışmadan, derlenirken hesaplanır.`,
    "cpp.c20-constexpr-consteval",
  ],
  [
    /^(\w+)->(\w+)\s*=\s*([^=].*?);/,
    (m) =>
      `${m[1]} pointer'ının gösterdiği nesnenin ${m[2]} alanına ${m[3]} değerini yazar.`,
    "cpp.c09-pointer-mantigi",
  ],
  [
    /^(\w+)\.(\w+)\s*=\s*([^=].*?);/,
    (m) => `${m[1]} nesnesinin ${m[2]} alanına ${m[3]} değerini yazar.`,
    "cpp.c11-struct",
  ],
  [
    /^(?!.*=\s*(?:delete|default)\s*;)(?:friend\s+)?[\w:<>&\s]+?\boperator\s*([-+*/=<>!]{1,3}|\[\]|\(\))\s*\(/,
    (m) => `${m[1]} işlecinin bu türdeki nesnelerle ne yapacağını tanımlar.`,
    "cpp.c14-operator-asiri-yukleme",
  ],
  [
    /^(?:void|int|double|bool|char|long|float|std::string)\s+(\w+)\s*\(([^()]*)\)\s*;/,
    (m) =>
      m[2]?.trim() &&
      !/^(?:const\s|std::|int|double|bool|char|long|float|unsigned)/.test(
        m[2].trim(),
      )
        ? `${m[1]} değişkenini ${m[2].trim()} değeriyle tanımlar.`
        : `${m[1]} fonksiyonunu bildirir; gövdesi başka yerde yazılır.`,
    "cpp.c07-fonksiyon-temel",
  ],
  [
    /^([A-Z]\w*)\s+(\w+)\s*(?:;|\(([^()]*)\)\s*;|\{([^{}]*)\}\s*;)/,
    (m) => {
      const d = (m[3] ?? m[4])?.trim();
      return `${m[1]} türünden ${m[2]} adında bir nesne oluşturur.${d ? ` Başlangıç değeri: ${d}.` : ""}`;
    },
    "cpp.c12-sinif-nesne",
  ],
  [
    /^(public|private|protected)\s*:/,
    (m) =>
      m[1] === "public"
        ? "Bundan sonraki üyelere sınıfın dışından da erişilebilir."
        : m[1] === "private"
          ? "Bundan sonraki üyelere yalnız sınıfın kendi fonksiyonları erişir."
          : "Bundan sonraki üyelere sınıfın kendisi ve ondan türeyen sınıflar erişir.",
    "cpp.c12-kapsulleme",
  ],
  [
    /^try\s*\{?/,
    () =>
      "Hata fırlatabilecek kodu dener. Hata olursa kalan satırlar atlanır ve uygun catch bölümüne geçilir.",
    "cpp.c15-istisnalar",
  ],
  [
    /^throw\b\s*(.*?);/,
    (m) =>
      m[1]
        ? `${m[1]} hatasını fırlatır. Fonksiyon burada bırakılır, uygun catch aranır.`
        : "Yakalanan hatayı yeniden fırlatır.",
    "cpp.c15-istisnalar",
  ],
  [
    /^do\s*\{/,
    () => "do-while döngüsünü başlatır. Koşul sonda denetlenir.",
    "cpp.c05-while-dowhile",
  ],
  [
    /^default\s*:/,
    () => "switch içinde hiçbir case uymadığında çalışacak bölümdür.",
    "cpp.c04-switch-case",
  ],
  [
    /^template\s*<(.+)>\s*$/,
    (m) =>
      `Ardından gelen tanımın bir şablon olduğunu bildirir. ${m[1]} yerine ne geleceği kullanılırken belli olur.`,
    "cpp.c18-fonksiyon-sablonu",
  ],
  [
    /^enum\s+(?:class\s+)?(\w+)/,
    (m) =>
      `${m[1]} adında, yalnız sayılan adları değer olarak alan bir tür tanımlar.`,
    "cpp.c11-enum",
  ],
  [
    /^static_assert\s*\((.+?)(?:,\s*"[^"]*")?\)\s*;/,
    (m) => `${m[1]} doğru değilse program derlenmez.`,
    "cpp.c20-constexpr-consteval",
  ],
  [
    /^assert\s*\((.+)\)\s*;/,
    (m) => `${m[1]} doğru değilse program burada durur.`,
    "cpp.c08-assert-ve-test",
  ],
  [
    /\)\s*(?:const\s*)?=\s*0\s*;$/,
    () =>
      "Gövdesi olmayan bir sanal fonksiyon bildirir. Türeyen sınıf onu yazmadıkça o sınıftan nesne oluşturulamaz.",
    "cpp.c13-soyut-sinif",
  ],
  [
    /\)\s*(?:noexcept\s*)?=\s*delete\s*;$/,
    () => "Bu işlemi yasaklar; kullanan kod derlenmez.",
    "cpp.c19-sifir-uc-bes",
  ],
  [
    /^(?:virtual\s+)?~(\w+)\s*\(\)/,
    (m) => `${m[1]} nesnesi yok edilirken kendiliğinden çalışan yıkıcıdır.`,
    "cpp.c12-constructor-destructor",
  ],
  [
    /^(?:std::)?string\s+(\w+)\s*;/,
    (m) => `${m[1]} adında bir metin oluşturur; başlangıçta boştur.`,
    "cpp.c06-string-temel",
  ],
  [
    /^(?:std::)?((?:unordered_)?(?:map|set))\s*<(.+)>\s+(\w+)/,
    (m) =>
      m[1]?.endsWith("map")
        ? `${m[3]} adında, her anahtara bir değer bağlayan bir ${m[1]} oluşturur.`
        : `${m[3]} adında, aynı değeri bir kez saklayan bir ${m[1]} oluşturur.`,
    "cpp.c16-map",
  ],
  [
    /^(?!return\b|else\b|new\b|delete\b)((?:[\w:[\]]+(?:<[^()]*>)?[\s*&]+)+)(\w+)\s*\(([^()]*)\)\s*(?:const\s*)?(?:noexcept\s*)?(?:override\s*)?\{/,
    (m) => {
      let tur = m[1]?.trim() ?? "";
      while (BELIRTEC.test(`${tur} `))
        tur = `${tur} `.replace(BELIRTEC, "").trim();
      return `${m[2]} adında bir fonksiyon tanımlar. ${m[3]?.trim() ? `Aldığı: ${m[3].trim()}.` : "Değer almaz."} ${tur === "void" ? "Değer döndürmez." : `Döndürdüğü tür: ${tur}.`}`;
    },
    "cpp.c07-fonksiyon-temel",
  ],
  [
    /^(?!if|for|while|switch|return|sizeof|catch)(\w+)\s*\((.*)\)\s*;$/,
    (m) => `${m[1]} fonksiyonunu çağırır.${veri(m[2])}`,
    "cpp.c07-fonksiyon-temel",
  ],
  [
    /^(\w+)(?:\.|->)(\w+)\s*\(((?:(?!\)\s*(?:\.|->)).)*)\)\s*;$/,
    (m) => `${m[1]} nesnesinin ${m[2]} fonksiyonunu çağırır.${veri(m[3])}`,
    "cpp.c12-sinif-nesne",
  ],
];

const KOMUT = /^(ROLLBACK|COMMIT|THROW|RETURN|PRINT|SET|BREAK|EXEC|IF)\b/i;
const SQL_NESNE: Record<string, [string, string]> = {
  VIEW: ["görünüm oluşturur; sorguyu bu adla saklar", "t12-gorunum-view"],
  PROCEDURE: [
    "saklı yordam oluşturur; EXEC ile çalıştırılır",
    "t12-sakli-yordam-stored-procedure",
  ],
  FUNCTION: [
    "fonksiyon oluşturur; sorgu içinde kullanılabilir",
    "t12-kullanici-tanimli-fonksiyon",
  ],
  TRIGGER: [
    "tetikleyici oluşturur; tablo değişince kendiliğinden çalışır",
    "t12-tetikleyici",
  ],
};
const nesne = (ad: string): Kural => [
  new RegExp(
    `^CREATE\\s+(?:OR\\s+ALTER\\s+)?${ad === "PROCEDURE" ? "PROC(?:EDURE)?" : ad}\\s+(\\S+)`,
    "i",
  ),
  (m) => `${m[1]?.replace(/\($/, "")} adında bir ${SQL_NESNE[ad]?.[0]}.`,
  `tsql.${SQL_NESNE[ad]?.[1]}`,
];
export const SQL_ON: Kural[] = [
  [
    /^SET\s+(@\w+)\s*=\s*(.+?);?$/i,
    (m) => `${m[1]} değişkenine ${m[2]} değerini verir.`,
    "tsql.t12-degisken-ve-if",
  ],
  [
    /^SET\s+XACT_ABORT\s+ON/i,
    () => "Hata olursa açık işlemin tamamının geri alınmasını sağlar.",
    "tsql.t14-xact-abort-ve-xact-state",
  ],
  [
    /^SET\s+NOCOUNT\s+ON/i,
    () => "“… satır etkilendi” iletilerini kapatır; sonuç değişmez.",
    "tsql.t12-sakli-yordam-stored-procedure",
  ],
  [
    /^BEGIN\s+TRY/i,
    () =>
      "Hata verebilecek komutları dener. Hata olursa CATCH bölümüne geçilir.",
    "tsql.t14-try-ve-catch",
  ],
  [
    /^END\s+TRY/i,
    () => "Denenen bölümü kapatır. Hemen ardından BEGIN CATCH gelmelidir.",
    "tsql.t14-try-ve-catch",
  ],
  [
    /^BEGIN\s+CATCH/i,
    () => "TRY bölümünde hata olursa çalışacak komutları başlatır.",
    "tsql.t14-try-ve-catch",
  ],
  [/^END\s+CATCH/i, () => "Hata bölümünü kapatır.", "tsql.t14-try-ve-catch"],
];
export const SQL_EK: Kural[] = [
  [
    /^GO$/i,
    () =>
      "Önceki komutları tek küme olarak sunucuya gönderir. SQL komutu değildir; SSMS ve sqlcmd tanır.",
    "tsql.t12-sakli-yordam-stored-procedure",
  ],
  [
    /^BEGIN$/i,
    () => "Birlikte çalışacak komutların başlangıcıdır; END ile kapanır.",
    "tsql.t12-degisken-ve-if",
  ],
  [
    /^END\s+(?:AS\s+)?(\w+),?$/i,
    (m) => `CASE ifadesini kapatır ve sonuca ${m[1]} adını verir.`,
    "tsql.t04-coalesce-ve-case",
  ],
  [
    /^END\s*;?$/i,
    () => "Açılmış BEGIN bölümünü ya da CASE ifadesini kapatır.",
    "tsql.t12-degisken-ve-if",
  ],
  [
    /^AS$/i,
    () => "Yukarıda adı yazılan nesnenin tanımı bu sözcükten sonra başlar.",
    "tsql.t12-gorunum-view",
  ],
  [
    /^WITH\s+(\w+)(?:\s*\([^)]*\))?\s+AS\s*\(/i,
    (m) =>
      `Parantez içindeki sorguya ${m[1]} adını verir. Ardından gelen sorgu onu tablo gibi kullanır (CTE).`,
    "tsql.t07-with-ile-cte",
  ],
  [
    /^CASE\b/i,
    () =>
      "Koşullara göre değer seçen ifadeyi başlatır; ilk doğru WHEN kullanılır.",
    "tsql.t04-coalesce-ve-case",
  ],
  [
    /^WHEN\s+(.+?)\s+THEN\s+(.+)/i,
    (m) =>
      `${m[1]} doğruysa sonuç ${m[2]} olur; sonraki WHEN satırlarına bakılmaz.`,
    "tsql.t04-coalesce-ve-case",
  ],
  [
    /^ELSE\b\s*(.*?);?$/i,
    (m) =>
      `Yukarıdaki koşulların hiçbiri doğru değilse ${!m[1] ? "bu bölüm çalışır" : KOMUT.test(m[1]) ? `${m[1]} çalışır` : `${m[1]} kullanılır`}.`,
    "tsql.t04-coalesce-ve-case",
  ],
  [
    /^(AND|OR)\s+(.+?);?$/i,
    (m) =>
      m[1]?.toUpperCase() === "AND"
        ? `Koşula ${m[2]} şartını ekler; öncekiyle birlikte ikisi de doğru olmalıdır.`
        : `Koşula ${m[2]} seçeneğini ekler; ikisinden birinin doğru olması yeter.`,
    "tsql.t02-and-or-not",
  ],
  [
    /^UNION(\s+ALL)?\b/i,
    (m) =>
      m[1]
        ? "İki sorgunun satırlarını alt alta ekler; yinelenenler kalır."
        : "İki sorgunun satırlarını alt alta ekler; yinelenenler tek satıra iner.",
    "tsql.t07-kume-islemleri",
  ],
  [
    /^EXCEPT\b/i,
    () => "İlk sorguda olup ikincide olmayan satırları verir.",
    "tsql.t07-kume-islemleri",
  ],
  [
    /^INTERSECT\b/i,
    () => "İki sorguda da bulunan satırları verir.",
    "tsql.t07-kume-islemleri",
  ],
  [
    /^VALUES\b/i,
    () => "Eklenecek satırların değerlerini verir; her parantez bir satırdır.",
    "tsql.t09-insert",
  ],
  [
    /^DECLARE\s+(@\w+)\s+TABLE\b/i,
    (m) =>
      `${m[1]} adında bir tablo değişkeni tanımlar; bu çalıştırma bitince yok olur.`,
    "tsql.t12-gecici-tablo-ve-tablo-degiskeni",
  ],
  [
    /^DECLARE\s+(@\w+)\s+([^=]+?)(?:\s*=\s*(.+?))?;?$/i,
    (m) =>
      `${m[1]} adında, ${m[2]?.trim()} türünde bir değişken tanımlar. ${m[3] ? `İlk değeri ${m[3]}.` : "Değer verilmediği için NULL ile başlar."}`,
    "tsql.t12-degisken-ve-if",
  ],
  [
    /^IF\s+(.+?)(?:\s+((?:ROLLBACK|COMMIT|THROW|RETURN|PRINT|SET|SELECT|BREAK|EXEC)\b.*?))?;?$/i,
    (m) =>
      m[2]
        ? `${m[1]} doğruysa ${m[2]} çalışır.`
        : `${m[1]?.replace(/\s+BEGIN$/i, "")} doğruysa ardındaki komut ya da BEGIN … END bölümü çalışır.`,
    "tsql.t12-degisken-ve-if",
  ],
  [
    /^WHILE\s+(.+)/i,
    (m) => `${m[1]} doğru oldukça ardındaki bölümü yineler.`,
    "tsql.t12-while-dongusu",
  ],
  [
    /^THROW\b\s*(.*?);?$/i,
    (m) =>
      m[1]
        ? `Kendi hatanı fırlatır: ${m[1]}. Sırasıyla hata numarası, ileti ve durum yazılır.`
        : "Yakalanan hatayı çağırana olduğu gibi iletir.",
    "tsql.t14-throw",
  ],
  [
    /^EXEC(?:UTE)?\s+(\S+)/i,
    (m) => `${m[1]?.replace(/;$/, "")} saklı yordamını çalıştırır.`,
    "tsql.t12-sakli-yordam-stored-procedure",
  ],
  [
    /^RETURNS\s+TABLE/i,
    () => "Fonksiyonun tek değer yerine satırlar vereceğini bildirir.",
    "tsql.t12-kullanici-tanimli-fonksiyon",
  ],
  [
    /^RETURNS\s+(.+)/i,
    (m) => `Fonksiyonun ${m[1]} türünde sonuç vereceğini bildirir.`,
    "tsql.t12-kullanici-tanimli-fonksiyon",
  ],
  ...Object.keys(SQL_NESNE).map(nesne),
  [
    /^CREATE\s+(UNIQUE\s+)?(?:NONCLUSTERED\s+|CLUSTERED\s+)?INDEX\s+(\S+)/i,
    (m) =>
      `${m[2]} adında bir dizin oluşturur; aramayı hızlandırabilir.${m[1] ? " Aynı değerin ikinci kez girilmesini de engeller." : ""}`,
    "tsql.t13-dizin-index",
  ],
  [
    /^ALTER\s+TABLE\s+(\S+)/i,
    (m) =>
      `${m[1]} tablosunun yapısını değiştirir; ne değişeceği ardından yazılır.`,
    "tsql.t10-alter-table-ve-drop",
  ],
  [
    /^DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?(\S+)/i,
    (m) =>
      `${m[1]?.replace(/;$/, "")} tablosunu içindeki satırlarla birlikte siler.`,
    "tsql.t10-alter-table-ve-drop",
  ],
  [
    /^OFFSET\s+(\S+)\s+ROWS?(?:\s+FETCH\s+NEXT\s+(\S+))?/i,
    (m) =>
      `Sıralı sonucun ilk ${m[1]} satırını atlar${m[2] ? `, ardından ${m[2]} satır getirir` : ""}.`,
    "tsql.t08-sayfalama-offset-ve-fetch",
  ],
  [
    /^FETCH\s+NEXT\s+(\S+)\s+ROWS?/i,
    (m) => `Atlanan satırlardan sonra ${m[1]} satır getirir.`,
    "tsql.t08-sayfalama-offset-ve-fetch",
  ],
  [
    /^(CROSS|FULL|RIGHT)\s+(?:OUTER\s+)?JOIN\s+(\S+)/i,
    (m) => {
      const t = m[1]?.toUpperCase();
      return t === "CROSS"
        ? `Her satırı ${m[2]} tablosunun bütün satırlarıyla eşleştirir.`
        : t === "FULL"
          ? `${m[2]} tablosunu birleştirir; iki tarafın eşleşmeyen satırları da kalır.`
          : `${m[2]} tablosunu birleştirir; bu tablonun eşleşmeyen satırları da kalır.`;
    },
    "tsql.t06-diger-birlestirmeler",
  ],
  [
    /^(\w+)\s+((?:tiny|small|big)?int|bit|date|datetime2?(?:\(\d\))?|time(?:\(\d\))?|money|float|(?:decimal|numeric)\s*\([^)]*\)|n?(?:var)?char\s*\([^)]*\))(.*)$/i,
    (m) => {
      const ek = m[3] ?? "";
      const l = [
        /PRIMARY\s+KEY/i.test(ek) &&
          "Birincil anahtardır; her satırda ayrı bir değer taşır.",
        /IDENTITY/i.test(ek) && "Numarayı sunucu verir.",
        /NOT\s+NULL/i.test(ek) && "Boş bırakılamaz.",
        /UNIQUE/i.test(ek) && "Aynı değer iki kez girilemez.",
        /DEFAULT/i.test(ek) && "Değer verilmezse hazır değer kullanılır.",
        /CHECK/i.test(ek) && "Koşula uymayan değer reddedilir.",
        /REFERENCES/i.test(ek) &&
          "Başka tablodaki bir satırı gösterir (yabancı anahtar).",
      ].filter(Boolean);
      return `${m[1]} sütununu ${m[2]} türünde tanımlar.${l.length ? ` ${l.join(" ")}` : ""}`;
    },
    "tsql.t10-create-table",
  ],
  [
    /^\)\s*(?:AS\s+)(\w+)\s*,?;?$/i,
    (m) => `Parantez içindeki sorguya ya da ifadeye ${m[1]} adını verir.`,
    "tsql.t01-hesap-ve-takma-ad",
  ],
  [
    /^([^()]+|\w+\s*\(.*\)[^()]*)\s+AS\s+(\w+),?$/i,
    (m) => `${m[1]?.trim()} sonucunu ${m[2]} adıyla gösterir.`,
    "tsql.t01-hesap-ve-takma-ad",
  ],
];

const KALAN = (s: string | undefined) => {
  const k = s?.match(/\.\.\.(\w+)/);
  return k ? ` Geriye kalanlar ${k[1]} içinde toplanır.` : "";
};
const ZINCIR: Record<string, string> = {
  map: "Her öğeden yeni bir değer üretir; öğe sayısı değişmez.",
  filter: "Koşula uyan öğeleri bırakır.",
  reduce: "Bütün öğeleri tek sonuca indirir.",
  sort: "Diziyi yerinde sıralar.",
  toSorted: "Sıralı bir kopya verir; asıl dizi değişmez.",
  find: "Koşula uyan ilk öğeyi verir.",
  forEach: "Her öğe için fonksiyonu çalıştırır; sonuç vermez.",
  join: "Öğeleri tek metinde birleştirir.",
  slice: "Seçilen aralığın kopyasını verir.",
};
export const JS_ON: Kural[] = [
  [
    /^\}?\s*catch\b\s*(?:\((\w+)\))?/,
    (m) =>
      `try bölümünde hata olursa burası çalışır.${m[1] ? ` Hata ${m[1]} adıyla kullanılır.` : ""}`,
    "javascript.j07-hata-yonetimi",
  ],
  [
    /^\}?\s*finally\b/,
    () => "Hata olsa da olmasa da en son çalışan bölümdür.",
    "javascript.j07-hata-yonetimi",
  ],
  [
    /^\}\s*while\s*\((.*)\)/,
    (m) =>
      `do-while döngüsünün koşuludur: ${m[1]} doğruysa gövde yinelenir. Gövde en az bir kez çalışır.`,
    "javascript.j03-while",
  ],
];
export const JS_EK: Kural[] = [
  [
    /^for\s*\(\s*(?:const|let|var)\s+(\w+)\s+in\s+(.+?)\)/,
    (m) =>
      `${m[2]} içindeki anahtarları metin olarak sırayla ${m[1]} adına verir. Dizi değerleri için for…of kullanılır.`,
    "javascript.j03-for",
  ],
  [
    /^for\s*\(\s*(?:const|let)\s+([[{].+[\]}])\s+of\s+(.+)\)\s*\{?$/,
    (m) =>
      `${m[2]} içindeki öğeleri sırayla gezer. Her öğe ${m[1]} kalıbıyla parçalarına ayrılır.`,
    "javascript.j06-parcalama",
  ],
  [
    /^(?:const|let)\s+\{(.+)\}\s*=\s*([^=].*?);?$/,
    (m) =>
      `${m[2]} nesnesinin alanlarını ayrı değişkenlere koyar: ${m[1]?.trim()}.${/\w\s*:/.test(m[1] ?? "") ? " İki noktanın sağındaki, değişkenin yeni adıdır." : ""}${/\w\s*=/.test(m[1] ?? "") ? " Eşittir ile yazılan değer, alan yoksa kullanılır." : ""}${KALAN(m[1])}`,
    "javascript.j06-parcalama",
  ],
  [
    /^(?:const|let)\s+\[(.+)\]\s*=\s*([^=].*?);?$/,
    (m) =>
      `${m[2]} içindeki değerleri sırasına göre ayrı değişkenlere koyar: ${m[1]?.trim()}.${/,\s*,/.test(m[1] ?? "") ? " Boş bırakılan yerdeki değer atlanır." : ""}${KALAN(m[1])}`,
    "javascript.j06-parcalama",
  ],
  [
    /^var\s+(\w+)\s*=\s*(.+?);?$/,
    (m) =>
      `${m[1]} değişkenini ${m[2]} değeriyle tanımlar. var ile tanımlanan ad, süslü parantezin dışında da görünür; yeni kodda let ya da const kullanılır.`,
    "javascript.j01-let-const-var",
  ],
  [
    /^set(Timeout|Interval)\s*\(/,
    (m) =>
      m[1] === "Timeout"
        ? "Verilen fonksiyonu bir süre sonra bir kez çalıştırır; program bu sırada beklemez."
        : "Verilen fonksiyonu belirli aralıklarla yineler; clearInterval ile durur.",
    "javascript.j09-asenkron",
  ],
  [
    /^\},\s*(\d+)\)\s*;?$/,
    (m) =>
      `Verilen fonksiyonu kapatır ve ikinci değer olarak ${m[1]} yazar. setTimeout ve setInterval içinde bu sayı milisaniyedir.`,
    "javascript.j09-asenkron",
  ],
  [
    /^#(\w+)\s*(?:=\s*(.+?))?;$/,
    (m) =>
      `Sınıfın dışından erişilemeyen #${m[1]} alanını tanımlar.${m[2] ? ` İlk değeri ${m[2]}.` : ""}`,
    "javascript.j10-siniflar",
  ],
  [
    /^(get|set)\s+(\w+)\s*\(([^)]*)\)\s*\{/,
    (m) =>
      m[1] === "get"
        ? `${m[2]} alanı okununca çalışır; parantez yazılmadan, nesne.${m[2]} biçiminde kullanılır.`
        : `${m[2]} alanına değer atanınca çalışır; yeni değer ${m[3]} adıyla gelir.`,
    "javascript.j10-siniflar",
  ],
  [
    /^(?!if\b|for\b|while\b|switch\b|catch\b|function\b|return\b|constructor\b)(#?\w+)\s*\(([^()]*)\)\s*\{/,
    (m) =>
      `${m[1]} adında bir metot tanımlar. ${m[2]?.trim() ? `Aldığı: ${m[2].trim()}.` : "Değer almaz."}`,
    "javascript.j06-nesneler",
  ],
  [
    /^\.(map|filter|reduce|sort|toSorted|find|forEach|join|slice)\((.*)\)?;?$/,
    (m) =>
      `Üstteki sonuç üzerinde ${m[1]} metodunu çalıştırır. ${ZINCIR[m[1] ?? ""] ?? ""}`,
    "javascript.j05-map-filter-reduce",
  ],
  [
    /^delete\s+(.+?);?$/,
    (m) => `${m[1]} alanını nesneden siler.`,
    "javascript.j06-nesneler",
  ],
  [
    /^\{\s*(\w+\s*:.+)\},?$/,
    (m) => `Listeye bir nesne yazar. Alanları: ${m[1]?.trim()}.`,
    "javascript.j06-nesneler",
  ],
  [
    /^(\w+)\s*:\s*(['"\d[{][^:]*?),?$/,
    (m) => `Nesnenin ${m[1]} alanına ${m[2]} değerini verir.`,
    "javascript.j06-nesneler",
  ],
  [
    /^try\s*\{?/,
    () =>
      "Hata verebilecek kodu dener. Hata olursa kalan satırlar atlanır, catch bölümüne geçilir.",
    "javascript.j07-hata-yonetimi",
  ],
  [
    /^throw\s+(.+?);?$/,
    (m) => `${m[1]} hatasını fırlatır; en yakın catch bölümüne geçilir.`,
    "javascript.j07-hata-yonetimi",
  ],
  [
    /^switch\s*\((.*)\)/,
    (m) =>
      `${m[1]} değerini case satırlarıyla karşılaştırır ve eşit olandan başlar.`,
    "javascript.j03-switch",
  ],
  [
    /^case\s+(.+?):/,
    (m) => `switch değeri ${m[1]} ile eşitse buradan başlar.`,
    "javascript.j03-switch",
  ],
  [
    /^default\s*:/,
    () => "switch içinde hiçbir case uymadığında çalışacak bölümdür.",
    "javascript.j03-switch",
  ],
  [
    /^break\s*;?$/,
    () => "İçinde bulunduğu döngüyü ya da switch bölümünü hemen bitirir.",
    "javascript.j03-switch",
  ],
  [
    /^continue\s*;?$/,
    () => "Turun kalan satırlarını atlar, sıradaki tura geçer.",
    "javascript.j03-for",
  ],
  [
    /^do\s*\{/,
    () => "do-while döngüsünü başlatır. Koşul sonda denetlenir.",
    "javascript.j03-while",
  ],
  [
    /^let\s+(\w+)\s*;?$/,
    (m) =>
      `${m[1]} değişkenini tanımlar. Değer verilmediği için undefined ile başlar.`,
    "javascript.j01-let-const-var",
  ],
  [
    /^(\w+)(\+\+|--);?$/,
    (m) => `${m[1]} değerini 1 ${m[2] === "++" ? "artırır" : "azaltır"}.`,
    "javascript.j02-operatorler",
  ],
  [
    /^([\w.]+)\s*([-+*/%])=\s*(.+?);?$/,
    (m) =>
      `${m[1]} ile ${m[3]} arasında ${m[2]} işlemini yapar, sonucu ${m[1]} içine yazar.`,
    "javascript.j02-operatorler",
  ],
  [
    /^(?:export\s+)?class\s+(\w+)(?:\s+extends\s+(\w+))?/,
    (m) =>
      m[2]
        ? `${m[2]} sınıfından türeyen ${m[1]} sınıfını tanımlar; onun metotlarını da taşır.`
        : `${m[1]} sınıfını tanımlar; new ${m[1]}(…) ile nesne oluşturulur.`,
    "javascript.j10-siniflar",
  ],
  [
    /^constructor\s*\((.*)\)/,
    (m) =>
      `new ile nesne oluşturulurken çalışır.${m[1]?.trim() ? ` Aldığı: ${m[1].trim()}.` : ""}`,
    "javascript.j10-siniflar",
  ],
  [
    /^super\s*\(/,
    () => "Üst sınıfın constructor bölümünü çalıştırır.",
    "javascript.j10-kalitim",
  ],
  [
    /^import\s+(.+)\s+from\s+(['"].+['"])/,
    (m) => {
      const hepsi = m[1]?.match(/^\*\s+as\s+(\w+)$/);
      return hepsi
        ? `${m[2]} dosyasının dışa açtığı her şeyi ${hepsi[1]} adı altında toplar.`
        : `${m[2]} dosyasının dışa açtığı ${m[1]?.replace(/[{}]/g, "").trim()} bu dosyada da kullanılabilir.`;
    },
    "javascript.j10-moduller",
  ],
  [
    /^\w+\.preventDefault\(\)\s*;?$/,
    () =>
      "Tarayıcının olaya verdiği hazır yanıtı durdurur; örneğin form gönderilince sayfa yenilenmez.",
    "javascript.j08-olaylar",
  ],
  [
    /^(.+?)\.addEventListener\(\s*['"](\w+)['"]/,
    (m) =>
      `${m[1]} üzerinde ${m[2]} olayı olunca verilen fonksiyonu çalıştırır.`,
    "javascript.j08-olaylar",
  ],
  [
    /^([\w.]+)\.append\((.*)\)\s*;?$/,
    (m) => `${m[2]} öğesini ${m[1]} öğesinin sonuna ekler.`,
    "javascript.j08-dom",
  ],
  [
    /^([\w.]+)\.push\((.*)\)\s*;?$/,
    (m) =>
      m[2]?.startsWith("...")
        ? `${m[2].slice(3)} içindeki bütün değerleri ${m[1]} dizisinin sonuna ekler.`
        : `${m[2]} değerini ${m[1]} dizisinin sonuna ekler.`,
    "javascript.j05-dizi-metotlari",
  ],
  [
    /^(.+?)\.textContent\s*=\s*(.+?);?$/,
    (m) => `${m[1]} öğesinin yazısını ${m[2]} yapar.`,
    "javascript.j08-dom",
  ],
  [
    /^this\.(#?\w+)\s*=\s*(.+?);?$/,
    (m) => `Nesnenin ${m[1]} alanına ${m[2]} değerini yazar.`,
    "javascript.j10-siniflar",
  ],
  [
    /^([\w$]+(?:\.[\w$]+|\[[^\]]+\])*)\s*=\s*([^=>].*?);?$/,
    (m) => `${m[1]} içine ${m[2]} değerini yazar; önceki değerin yerine geçer.`,
    "javascript.j01-let-const-var",
  ],
  [
    /^await\s+(.+?);?$/,
    (m) =>
      `${m[1]} işinin bitmesini bekler; bu sırada başka işler çalışabilir.`,
    "javascript.j09-async-await",
  ],
  [
    /^(?!if|for|while|switch|return|function|catch)([\w$]+)\((.*)\)\s*;$/,
    (m) => `${m[1]} fonksiyonunu çağırır.${veri(m[2])}`,
    "javascript.j04-fonksiyonlar",
  ],
  [
    /^([\w$]+)\.([\w$]+)\(((?:(?!\)\s*\.).)*)\)\s*;$/,
    (m) => `${m[1]} üzerindeki ${m[2]} metodunu çağırır.${veri(m[3])}`,
    "javascript.j06-nesneler",
  ],
];

/** Assembly: işlem almayan komutlar. Yön: DF 0 ise adres artar, 1 ise azalır. */
export const ASM_YALIN: Record<string, [string, string]> = {
  cld: [
    "Yön bayrağını (DF) 0 yapar; dizi komutları adresleri artırarak ilerler.",
    "a15-yon-ve-rep",
  ],
  std: [
    "Yön bayrağını (DF) 1 yapar; dizi komutları adresleri azaltarak ilerler.",
    "a15-yon-ve-rep",
  ],
  cli: [
    "Kesme bayrağını (IF) 0 yapar; maskelenebilir kesmeler bekletilir.",
    "a16-kesme",
  ],
  sti: [
    "Kesme bayrağını (IF) 1 yapar; maskelenebilir kesmelere izin verir.",
    "a16-kesme",
  ],
  pushf: ["Bayrak yazmacını yığına koyar; SP 2 azalır.", "a14-yigin"],
  popf: [
    "Yığının üstündeki değeri bayrak yazmacına alır; SP 2 artar.",
    "a14-yigin",
  ],
  iret: [
    "Kesme hizmetinden döner; yığından IP, CS ve bayrakları geri alır.",
    "a16-hizmet",
  ],
  clc: ["Elde bayrağını (CF) 0 yapar.", "a13-adc-sbb"],
  stc: ["Elde bayrağını (CF) 1 yapar.", "a13-adc-sbb"],
  cmc: ["Elde bayrağını (CF) tersine çevirir.", "a13-adc-sbb"],
  movsb: [
    "DS:SI adresindeki baytı ES:DI adresine kopyalar; SI ve DI 1 ilerler.",
    "a15-movs-lods-stos",
  ],
  movsw: [
    "DS:SI adresindeki sözcüğü ES:DI adresine kopyalar; SI ve DI 2 ilerler.",
    "a15-movs-lods-stos",
  ],
  lodsb: [
    "DS:SI adresindeki baytı AL içine alır; SI 1 ilerler.",
    "a15-movs-lods-stos",
  ],
  lodsw: [
    "DS:SI adresindeki sözcüğü AX içine alır; SI 2 ilerler.",
    "a15-movs-lods-stos",
  ],
  stosb: [
    "AL içindeki baytı ES:DI adresine yazar; DI 1 ilerler.",
    "a15-movs-lods-stos",
  ],
  stosw: [
    "AX içindeki sözcüğü ES:DI adresine yazar; DI 2 ilerler.",
    "a15-movs-lods-stos",
  ],
  cmpsb: [
    "DS:SI ile ES:DI adreslerindeki baytları karşılaştırır, bayrakları ayarlar; SI ve DI 1 ilerler.",
    "a15-cmps-scas",
  ],
  cmpsw: [
    "DS:SI ile ES:DI adreslerindeki sözcükleri karşılaştırır, bayrakları ayarlar; SI ve DI 2 ilerler.",
    "a15-cmps-scas",
  ],
  scasb: [
    "AL ile ES:DI adresindeki baytı karşılaştırır, bayrakları ayarlar; DI 1 ilerler.",
    "a15-cmps-scas",
  ],
  scasw: [
    "AX ile ES:DI adresindeki sözcüğü karşılaştırır, bayrakları ayarlar; DI 2 ilerler.",
    "a15-cmps-scas",
  ],
  xlat: [
    "AL içindeki sıra numarasını BX'in gösterdiği tabloda arar; bulduğu baytı AL içine koyar.",
    "a11-xlat",
  ],
  xlatb: [
    "AL içindeki sıra numarasını BX'in gösterdiği tabloda arar; bulduğu baytı AL içine koyar.",
    "a11-xlat",
  ],
  daa: [
    "ADD sonrasında AL içindeki sonucu paketli BCD sayısına düzeltir.",
    "a18-duzeltme",
  ],
  das: [
    "SUB sonrasında AL içindeki sonucu paketli BCD sayısına düzeltir.",
    "a18-duzeltme",
  ],
  aaa: [
    "ADD sonrasında AL içindeki sonucu paketsiz BCD basamağına düzeltir; elde varsa AH 1 artar.",
    "a18-duzeltme",
  ],
  aas: [
    "SUB sonrasında AL içindeki sonucu paketsiz BCD basamağına düzeltir; ödünç varsa AH 1 azalır.",
    "a18-duzeltme",
  ],
};
const TEKRAR: Record<string, string> = {
  rep: "CX kez yineler",
  repe: "CX bitene ya da fark bulunana kadar yineler",
  repz: "CX bitene ya da fark bulunana kadar yineler",
  repne: "CX bitene ya da eşitlik bulunana kadar yineler",
  repnz: "CX bitene ya da eşitlik bulunana kadar yineler",
};
/** Assembly yönergeleri ve yineleme önekleri; komut değilse null döner. */
export function asmEk(k: string): { metin: string; ders: string } | null {
  const m = k.match(/^(org|cpu|bits)\s+(\S+)$/i);
  if (m) {
    const ad = m[1]?.toLowerCase();
    return {
      metin:
        ad === "org"
          ? `NASM yönergesidir: program belleğe ${m[2]} adresinden yüklenecekmiş gibi hesaplanır.${/^(100h|0x100|256)$/i.test(m[2] ?? "") ? " .COM programları bu adresten başlar." : ""}`
          : ad === "cpu"
            ? `NASM yönergesidir: yalnız ${m[2]} işlemcisinin tanıdığı komutlara izin verir.`
            : `NASM yönergesidir: ${m[2]} bitlik kod üretilir.`,
      ders: "asm8086.a17-yonerge",
    };
  }
  const e = k.match(/^(\w+)\s+equ\s+(.+)$/i);
  if (e)
    return {
      metin: `${e[1]} adını ${e[2]} değerine bağlar. Bellekte yer kaplamaz.`,
      ders: "asm8086.a17-yonerge",
    };
  const t = k.match(/^(?:(\w+)\s+)?times\s+(\S+)\s+(.+)$/i);
  if (t)
    return {
      metin: `NASM yönergesidir: ${t[3]} satırını ${t[2]} kez yineler.`,
      ders: "asm8086.a17-yonerge",
    };
  const r = k.match(/^(rep(?:n?[ez])?)\s+(\w+)$/i);
  const o = r && ASM_YALIN[r[2]?.toLowerCase() ?? ""];
  if (r && o && /^(movs|lods|stos|cmps|scas)[bw]$/i.test(r[2] ?? ""))
    return {
      metin: `Ardındaki komutu ${TEKRAR[r[1]?.toLowerCase() ?? ""]}; her turda CX 1 azalır. ${o[0]}`,
      ders: "asm8086.a15-yon-ve-rep",
    };
  return null;
}
