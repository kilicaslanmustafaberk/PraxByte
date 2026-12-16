import type { LineExplanation, Term } from "./types.ts";

/**
 * C++ satır açıklamaları. Yalnız yaygın ve tek satırda tanınabilen kalıplar açıklanır.
 * Tür denetimi veya anlamsal çözümleme yapılmaz; tanınmayan satır için açıklama yoktur.
 */

const TYPE_NAMES: Record<string, string> = {
  int: "tam sayı",
  long: "uzun tam sayı",
  short: "kısa tam sayı",
  double: "ondalıklı sayı",
  float: "ondalıklı sayı",
  char: "karakter",
  bool: "doğru/yanlış",
  "std::string": "metin",
  string: "metin",
  auto: "türü derleyicinin belirlediği",
};

const LIBRARIES: Record<string, string> = {
  iostream: "ekrana yazma (std::cout) ve klavyeden okuma (std::cin)",
  vector: "boyutu değişebilen dizi (std::vector)",
  string: "metin türü (std::string)",
  cmath: "matematik fonksiyonları",
  algorithm: "sıralama ve arama algoritmaları",
};

const T = {
  variable: {
    term: "Değişken",
    english: "variable",
    meaning: "Bir değeri adıyla saklayan bellek alanı.",
  },
  constant: {
    term: "Sabit",
    english: "const",
    meaning: "Değeri tanımlandıktan sonra değiştirilemeyen değişken.",
  },
  loop: {
    term: "Döngü",
    english: "loop",
    meaning: "Bir kod bloğunu koşul sağlandıkça tekrarlar.",
  },
  condition: {
    term: "Koşul",
    english: "condition",
    meaning: "Doğru (true) veya yanlış (false) olan ifade.",
  },
  vector: {
    term: "Vektör",
    english: "std::vector",
    meaning: "Eleman eklendikçe büyüyen dizi.",
  },
  struct: {
    term: "Yapı",
    english: "struct",
    meaning: "İlgili değerleri tek bir türde toplar.",
  },
  library: {
    term: "Kitaplık",
    english: "library",
    meaning: "Hazır yazılmış kod topluluğu.",
  },
  reference: {
    term: "Başvuru",
    english: "reference (&)",
    meaning: "Değeri kopyalamadan aynı nesneye başka bir adla erişim.",
  },
  stream: {
    term: "Akış",
    english: "stream",
    meaning: "Verinin sırayla aktığı giriş veya çıkış kanalı.",
  },
} satisfies Record<string, Term>;

type Pattern = (code: string) => Omit<LineExplanation, "title"> | null;

const typeName = (t: string) => {
  const clean = t.replace(/^const\s+/, "").trim();
  const known = TYPE_NAMES[clean];
  return known ? `${known} (${clean})` : clean;
};

const PATTERNS: Pattern[] = [
  (code) => {
    const m = /^#include\s*<([\w./]+)>$/.exec(code);
    if (!m) return null;
    const lib = m[1] as string;
    const use = LIBRARIES[lib];
    return {
      short: use
        ? `<${lib}> kitaplığını ekler: ${use}.`
        : `<${lib}> kitaplığını programa ekler.`,
      name: "#include",
      english: "include",
      meaning: "ekle",
      purpose:
        "Derlemeden önce standart kitaplığın tanımlarını programa ekler. Kitaplık eklenmezse içindeki adlar tanınmaz.",
      changes: [],
      preserves: [],
      terms: [T.library],
    };
  },
  (code) =>
    /^using\s+namespace\s+std\s*;$/.test(code)
      ? {
          short: "std:: önekini yazmadan standart adları kullanmayı sağlar.",
          name: "using namespace",
          english: "using namespace",
          meaning: "ad alanını kullan",
          purpose:
            "std ad alanındaki adları (cout, vector) önek olmadan kullanmayı sağlar.",
          changes: [],
          preserves: [],
          mistake:
            "Büyük projelerde ad çakışmasına yol açabilir; bu yüzden birçok kişi std:: yazmayı tercih eder.",
          terms: [],
        }
      : null,
  (code) => {
    const m = /^struct\s+(\w+)\s*\{?$/.exec(code);
    if (!m) return null;
    return {
      short: `${m[1]} adında yeni bir yapı (struct) türü tanımlar.`,
      name: "struct",
      english: "structure",
      meaning: "yapı",
      purpose:
        "Birlikte anlamlı olan değerleri tek bir türde toplar. Alanlar süslü parantez içinde yazılır.",
      changes: [],
      preserves: [],
      mistake: "Yapı tanımının sonundaki noktalı virgülü (};) unutmak.",
      terms: [T.struct],
    };
  },
  (code) =>
    /^int\s+main\s*\(\s*\)\s*\{?$/.test(code)
      ? {
          short: "Programın başladığı main fonksiyonu.",
          name: "main",
          english: "main function",
          meaning: "ana fonksiyon",
          purpose:
            "C++ programı main fonksiyonundan çalışmaya başlar. int, programın bir tam sayı ile bittiğini gösterir.",
          changes: [],
          preserves: [],
          terms: [],
        }
      : null,
  (code) => {
    const m =
      /^for\s*\(\s*(?:const\s+)?([\w:<>]+)\s*&?\s*(\w+)\s*:\s*([\w.]+)\s*\)\s*\{?$/.exec(
        code,
      );
    if (!m) return null;
    const [, type, item, list] = m as unknown as [
      string,
      string,
      string,
      string,
    ];
    return {
      short: `${list} içindeki her eleman sırayla ${item} adıyla kullanılır.`,
      name: "for",
      english: "range-based for",
      meaning: "aralık döngüsü",
      purpose: `${list} koleksiyonunun başından sonuna kadar her eleman için blok bir kez çalışır. Eleman türü ${type}.`,
      changes: [item],
      preserves: code.includes("const") ? [`${list} (const ile korunur)`] : [],
      more: code.includes("&")
        ? "& ile eleman kopyalanmaz, doğrudan kendisine bakılır; const değiştirilmesini engeller."
        : undefined,
      terms: [T.loop, ...(code.includes("&") ? [T.reference] : [])],
    };
  },
  (code) => {
    const m = /^for\s*\((.*);(.*);(.*)\)\s*\{?$/.exec(code);
    if (!m) return null;
    const [, init, cond, step] = (m as unknown as string[]).map((s) =>
      s.trim(),
    );
    return {
      short: `${init} ile başlar, ${cond} doğru olduğu sürece blok tekrarlanır, her turdan sonra ${step} çalışır.`,
      name: "for",
      english: "for loop",
      meaning: "sayaçlı döngü",
      purpose:
        "Başlangıç bir kez çalışır. Her turdan önce koşul denetlenir; doğruysa blok, ardından artış çalışır.",
      changes: [step?.replace(/[+\-=\s\d]/g, "") || "sayaç"],
      preserves: [],
      mistake: "< ile <= karıştırılırsa döngü bir tur eksik veya fazla döner.",
      terms: [T.loop, T.condition],
    };
  },
  (code) => {
    const m = /^(if|while)\s*\((.*)\)\s*\{?$/.exec(code);
    if (!m) return null;
    const loop = m[1] === "while";
    return {
      short: loop
        ? `${m[2]} doğru olduğu sürece blok tekrarlanır.`
        : `${m[2]} doğruysa blok çalışır.`,
      name: m[1] as string,
      english: loop ? "while loop" : "if statement",
      meaning: loop ? "koşullu döngü" : "koşul",
      purpose: loop
        ? "Koşul her turdan önce denetlenir; yanlış olunca döngü biter."
        : "Koşul yanlışsa blok atlanır; varsa else bloğu çalışır.",
      changes: [],
      preserves: [],
      mistake: loop
        ? "Koşulu değiştirmeyi unutmak sonsuz döngüye yol açar."
        : "Karşılaştırmada == yerine = yazmak değeri değiştirir.",
      terms: loop ? [T.loop, T.condition] : [T.condition],
    };
  },
  (code) => {
    const m = /^std::vector<([\w:]+)>\s+(\w+)\s*;$/.exec(code);
    if (!m) return null;
    return {
      short: `${m[1]} türünde elemanlar tutacak, boş bir ${m[2]} vektörü tanımlar.`,
      name: "std::vector",
      english: "vector",
      meaning: "boyutu değişen dizi",
      purpose:
        "Eleman sayısı önceden bilinmeyen listeler için kullanılır. Başlangıçta boştur.",
      changes: [m[2] as string],
      preserves: [],
      terms: [T.vector],
    };
  },
  (code) => {
    const m = /^(\w+)\.push_back\((.*)\)\s*;$/.exec(code);
    if (!m) return null;
    return {
      short: `${m[1]} vektörünün sonuna yeni bir eleman ekler.`,
      name: "push_back",
      english: "push back",
      meaning: "sona ekle",
      purpose: `${m[2]} değeriyle yeni bir eleman oluşturulur ve vektörün sonuna eklenir; boyut 1 artar.`,
      changes: [m[1] as string],
      preserves: [],
      terms: [T.vector],
    };
  },
  (code) => {
    const m = /^(\w+)\s*([+\-*/])=\s*(.+);$/.exec(code);
    if (!m) return null;
    const [, name, op, value] = m as unknown as [
      string,
      string,
      string,
      string,
    ];
    const verb: Record<string, string> = {
      "+": "eklenir",
      "-": "çıkarılır",
      "*": "ile çarpılır",
      "/": "ile bölünür",
    };
    return {
      short: `${name} ${op}= ${value}, ${name} = ${name} ${op} ${value} ile aynıdır.`,
      name: `${op}=`,
      english: "compound assignment",
      meaning: "birleşik atama",
      purpose: `${name} değişkeninin değerine ${value} ${verb[op]} ve sonuç yine ${name} içine yazılır.`,
      changes: [name],
      preserves: [value],
      terms: [T.variable],
    };
  },
  (code) => {
    if (!/^std::cout\s*<</.test(code) && !/^cout\s*<</.test(code)) return null;
    return {
      short: "Ekrana yazdırır. << ile parçalar sırayla eklenir.",
      name: "std::cout",
      english: "character output",
      meaning: "ekran çıktısı",
      purpose:
        "Standart çıktıya (genellikle ekran) metin ve değer yazar. '\\n' yeni satıra geçer.",
      changes: ["Ekran çıktısı"],
      preserves: [],
      terms: [T.stream],
    };
  },
  (code) => {
    const m = /^(?:std::)?cin\s*>>\s*(.+);$/.exec(code);
    if (!m) return null;
    return {
      short: `Klavyeden okunan değeri ${m[1]} içine yazar.`,
      name: "std::cin",
      english: "character input",
      meaning: "klavye girişi",
      purpose: "Kullanıcının yazdığı değeri okuyup değişkene koyar.",
      changes: [m[1] as string],
      preserves: [],
      terms: [T.stream],
    };
  },
  (code) => {
    const m = /^return\s+(.+);$/.exec(code);
    if (!m) return null;
    const zero = m[1] === "0";
    return {
      short: zero
        ? "Programın hatasız bittiğini işletim sistemine bildirir."
        : `Fonksiyonu bitirir ve ${m[1]} değerini geri verir.`,
      name: "return",
      english: "return",
      meaning: "geri dön",
      purpose: zero
        ? "main içinde return 0, programın başarıyla bittiği anlamına gelir."
        : "Fonksiyon burada biter; çağıran yere değer döner.",
      changes: [],
      preserves: [],
      terms: [],
    };
  },
  (code) => {
    const m = /^(const\s+)?((?:std::)?\w+)\s+(\w+)\s*(?:=\s*(.+))?;$/.exec(
      code,
    );
    if (!m) return null;
    const [, isConst, type, name, value] = m as unknown as [
      string,
      string | undefined,
      string,
      string,
      string | undefined,
    ];
    if (["return", "delete", "using", "typedef"].includes(type)) return null;
    const what = isConst ? "sabit" : "değişken";
    return {
      short: value
        ? `${name} adında ${typeName(type)} türünde bir ${what} tanımlar, değeri ${value}.`
        : `${name} adında ${typeName(type)} türünde bir değişken veya yapı alanı tanımlar.`,
      name: type,
      english: isConst ? "constant declaration" : "variable declaration",
      meaning: isConst ? "sabit tanımı" : "değişken tanımı",
      purpose: isConst
        ? "Değeri bir kez verilir ve program boyunca değişmez. Okunabilirliği artırır."
        : "Bellekte bu ad için yer ayrılır.",
      changes: [name],
      preserves: [],
      mistake:
        !value && !isConst && type === "int"
          ? "Başlangıç değeri verilmeyen yerel int değişkeninin değeri belirsizdir."
          : undefined,
      terms: isConst ? [T.constant] : [T.variable],
    };
  },
];

export function explainCppLine(lineText: string): LineExplanation | null {
  const code = lineText
    .replace(/\/\/.*$/, "")
    .trim()
    .replace(/\s+/g, " ");
  if (!code || code === "{" || code === "}" || code === "};") return null;
  for (const pattern of PATTERNS) {
    const result = pattern(code);
    if (result) return { ...result, title: code };
  }
  return null;
}
