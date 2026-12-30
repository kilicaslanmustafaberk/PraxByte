/**
 * C07 Fonksiyonlar (0.7.1C): tanım ve çağrı, parametre ve dönüş değeri, kapsam ve yaşam süresi,
 * aşırı yükleme ve varsayılan argüman, özyineleme. Örnek programlar ve izleme tabloları MSVC
 * /std:c++20 ile sınanır; izlemede fonksiyonlara giriş ve dönüş sırası da gerçek çalışmayla
 * karşılaştırılır (tools/egitim/cpp-izleme.mjs).
 */
import type { LessonContent, TraceStep } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import { choice, core, ek, iso, prog, ref } from "./common.ts";
import { adAlanlari } from "./ekDersler.ts";

const st = (
  line: number | null,
  vars: Record<string, string>,
  out: string[],
  note: string,
): TraceStep => ({ line, vars, out, note });

const output = (
  title: string,
  code: string[],
  expected: string[],
  solution: string[],
  hints: string[],
  traps: { output: string[]; message: string }[] = [],
  input?: string[],
) => ({
  kind: "output" as const,
  title,
  prompt: input
    ? `Klavyeden sırayla ${input.join(", ")} girildiğinde program ekrana ne yazar?`
    : "Program ekrana ne yazar?",
  code,
  expected,
  traps: traps.filter((t) => t.output.join("\n") !== expected.join("\n")),
  hints,
  solution,
  ...(input ? { input } : {}),
});

/** Fonksiyon tanımları main'den önce gelen tam program. */
const fprog = (
  funcs: string[],
  body: string[],
  inc = ["#include <iostream>"],
) => prog(body, [...inc, "", ...funcs]);

/** İzleme satırı: koddaki n. (0'dan) eşleşen satırın indisi. Bulunamazsa hata verir. */
const at = (code: string[], text: string, nth = 0): number => {
  let seen = 0;
  for (const [i, l] of code.entries())
    if (l.trim() === text && seen++ === nth) return i;
  throw new Error(`İzleme satırı bulunamadı: ${text}`);
};

/* ================= Ders: Fonksiyonlar ================= */

const FN_TRACE = fprog(
  [
    "void cizgi();",
    "",
    "void baslik() {",
    '    std::cout << "RAPOR\\n";',
    "    cizgi();",
    "}",
    "",
    "void cizgi() {",
    '    std::cout << "=====\\n";',
    "}",
  ],
  [
    'std::cout << "Basla\\n";',
    "baslik();",
    "cizgi();",
    'std::cout << "Bitti\\n";',
  ],
);

const fnSteps = (): TraceStep[] => {
  const c = FN_TRACE;
  const o1 = ["Basla"];
  const o2 = [...o1, "RAPOR"];
  const o3 = [...o2, "====="];
  const o4 = [...o3, "====="];
  return [
    st(
      null,
      {},
      [],
      "Program her zaman main'den başlar. Fonksiyonlar yalnız çağrıldıklarında çalışır.",
    ),
    st(
      at(c, 'std::cout << "Basla\\n";'),
      {},
      o1,
      "main'in ilk satırı çalışır.",
    ),
    st(
      at(c, "void baslik() {"),
      {},
      o1,
      "baslik(); çağrısı: program baslik fonksiyonunun gövdesine atlar. main, dönülecek yeri hatırlar.",
    ),
    st(at(c, 'std::cout << "RAPOR\\n";'), {}, o2, "Başlık yazılır."),
    st(
      at(c, "void cizgi() {"),
      {},
      o2,
      "baslik içinden cizgi çağrılır: şimdi cizgi'nin gövdesindeyiz. Yığında main → baslik → cizgi var.",
    ),
    st(
      at(c, 'std::cout << "=====\\n";'),
      {},
      o3,
      "Çizgi yazılır. cizgi biter ve çağrıldığı yere, baslik'e dönülür.",
    ),
    st(
      at(c, "cizgi();", 0),
      {},
      o3,
      "baslik'teki cizgi(); satırı tamamlandı; baslik'in gövdesi de bitti, main'e dönülür.",
    ),
    st(at(c, "baslik();"), {}, o3, "main'de baslik(); satırı tamamlandı."),
    st(
      at(c, "void cizgi() {"),
      {},
      o3,
      "main bu kez cizgi'yi doğrudan çağırır: aynı fonksiyon başka bir yerden yeniden çalışır.",
    ),
    st(at(c, 'std::cout << "=====\\n";'), {}, o4, "Çizgi yine yazılır."),
    st(at(c, "cizgi();", 1), {}, o4, "main'e dönülür."),
    st(
      at(c, 'std::cout << "Bitti\\n";'),
      {},
      [...o4, "Bitti"],
      "main'in son satırı. cizgi'nin tanımı baslik'ten sonra geldiği halde, dosyanın başındaki prototip sayesinde baslik onu çağırabildi.",
    ),
  ];
};

const fonksiyonTemel: LessonContent = {
  id: "cpp.c07-fonksiyon-temel",
  topic: "cpp.C07.fonksiyon-temel",
  why: "Programlar büyüdükçe aynı işi tekrar tekrar yazmak hem uzun hem de hataya açıktır. Fonksiyon, bir işi bir kez tanımlayıp adıyla istediğin kadar çağırmanı sağlar; programı anlaşılır parçalara böler.",
  use: "Fiş başlığı yazdırmak, menüyü göstermek, bir raporun çizgilerini çizmek, kullanıcıyı karşılamak gibi tekrar eden işler fonksiyonlara ayrılır. Büyük programların hepsi fonksiyonlardan kurulur.",
  intro: [
    {
      heading: "Tanım ve çağrı",
      paragraphs: [
        "Bir fonksiyon (function) tanımı dönüş türü, ad, parantez ve süslü parantez içindeki gövdeden oluşur: void selamla() { ... }. void, fonksiyonun geriye bir değer döndürmediği anlamına gelir.",
        "Tanım tek başına hiçbir şey çalıştırmaz. Fonksiyonun gövdesi, adı ve parantezlerle çağrıldığında (selamla();) çalışır. Aynı fonksiyon birçok kez çağrılabilir.",
      ],
      code: fprog(
        ["void selamla() {", '    std::cout << "Hos geldiniz!\\n";', "}"],
        ["selamla();", 'std::cout << "Menu\\n";', "selamla();"],
      ),
      output: ["Hos geldiniz!", "Menu", "Hos geldiniz!"],
    },
    {
      heading: "Çağrı sırası",
      paragraphs: [
        "Bir çağrıda program fonksiyonun gövdesine atlar, gövde bitince çağrının yapıldığı satıra döner ve oradan devam eder. Bir fonksiyon başka bir fonksiyonu da çağırabilir; her çağrı bitince bir öncekine dönülür.",
        "Adım adım izleme, main → baslik → cizgi zincirindeki atlama ve dönüşleri gösteriyor.",
      ],
    },
    {
      heading: "Bildirim (prototip)",
      paragraphs: [
        "Derleyici dosyayı yukarıdan aşağı okur; bir fonksiyon çağrılmadan önce en azından bildirilmiş olmalıdır. Tanım daha aşağıdaysa, yukarıya yalnız başlığı ve noktalı virgülü içeren bir bildirim (prototip) yazılır: void cizgi();.",
        'Bildirim derleyiciye "böyle bir fonksiyon var" der; tanım ise ne yaptığını söyler.',
      ],
      code: fprog(["void yaz();"], ["yaz();"], ["#include <iostream>"]).concat([
        "",
        "void yaz() {",
        '    std::cout << "Tanim asagida\\n";',
        "}",
      ]),
      output: ["Tanim asagida"],
    },
  ],
  details: [
    {
      heading: "Bildirim yoksa",
      paragraphs: [
        "Prototip olmadan, tanımı main'den sonra gelen bir fonksiyonu main içinde çağırmak derleme hatasıdır: derleyici o noktada adı tanımaz (MSVC: C3861 tanımlayıcı bulunamadı).",
      ],
      code: [
        "#include <iostream>",
        "",
        "int main() {",
        "    yaz();",
        "    return 0;",
        "}",
        "",
        "void yaz() {",
        '    std::cout << "...\\n";',
        "}",
      ],
      compileError: true,
    },
    {
      heading: "Neden fonksiyon?",
      paragraphs: [
        "Tekrarı önler: bir değişiklik tek yerde yapılır. Okunurluğu artırır: hesaplaToplam() gibi bir ad, içindeki on satırdan daha çok şey anlatır. Sınamayı kolaylaştırır: küçük bir parça tek başına denenebilir.",
        "İyi bir fonksiyon tek bir iş yapar ve adı o işi söyler.",
      ],
    },
    {
      heading: "main de bir fonksiyondur",
      paragraphs: [
        "main, programın işletim sistemi tarafından çağrılan başlangıç fonksiyonudur. int döndürür; return 0; programın başarıyla bittiğini bildirir. main'i program içinden çağırmak C++'ta yasaktır.",
      ],
    },
  ],
  trace: { code: FN_TRACE, vars: [], steps: fnSteps() },
  terms: [
    {
      tr: "Fonksiyon",
      en: "function",
      meaning: "Adı olan, çağrıldığında çalışan kod bloğu.",
    },
    {
      tr: "Çağrı",
      en: "function call",
      meaning: "Bir fonksiyonu adıyla çalıştırma: ad();",
    },
    {
      tr: "Bildirim (prototip)",
      en: "declaration (prototype)",
      meaning: "Fonksiyonun yalnız başlığı; derleyiciye varlığını bildirir.",
    },
    {
      tr: "Tanım",
      en: "definition",
      meaning: "Fonksiyonun gövdesiyle birlikte yazılmış hali.",
    },
    {
      tr: "Dönüş türü",
      en: "return type",
      meaning: "Fonksiyonun geri verdiği değerin türü; değer yoksa void.",
    },
  ],
  mistakes: [
    {
      mistake: "Çağrıda parantezleri unutmak",
      why: "selamla; bir çağrı değildir; fonksiyon çalışmaz (derleyici uyarı verir).",
      fix: "Çağırırken her zaman selamla(); yaz.",
    },
    {
      mistake: "Fonksiyonu main'in içinde tanımlamak",
      why: "C++'ta bir fonksiyon başka bir fonksiyonun içinde tanımlanamaz.",
      fix: "Tanımı main'in dışına, tercihen üstüne yaz.",
    },
    {
      mistake: "Prototipin sonundaki noktalı virgülü unutmak",
      why: "void yaz() tek başına bir tanımın başı sanılır ve gövde beklenir.",
      fix: "Bildirim void yaz(); biçiminde biter.",
    },
  ],
  realWorld: [
    "Kasa yazılımı fişin başlığını ve altlığını yazan fonksiyonları her satışta çağırır.",
    "Oyunlar ekranı çizen, girdiyi okuyan ve durumu güncelleyen işleri ayrı fonksiyonlarda tutar.",
    "Bir rapor programı aynı çizgi ve başlık fonksiyonlarını her sayfada yeniden kullanır.",
  ],
  exercises: [
    generator("kolay-fonksiyon", 1, "Kolay", [
      {
        name: "çağrı sırası",
        make: (r, first) => {
          const order = first
            ? ["a", "b", "a"]
            : Array.from({ length: int(r, 3, 5) }, () => pick(r, ["a", "b"]));
          const txt: Record<string, string> = {
            a: first ? "Gunaydin" : pick(r, ["Gunaydin", "Merhaba"]),
            b: first
              ? "Iyi calismalar"
              : pick(r, ["Hosca kal", "Iyi calismalar"]),
          };
          return output(
            "Hangi sırayla?",
            fprog(
              [
                "void a() {",
                `    std::cout << "${txt.a}\\n";`,
                "}",
                "",
                "void b() {",
                `    std::cout << "${txt.b}\\n";`,
                "}",
              ],
              order.map((x) => `${x}();`),
            ),
            order.map((x) => txt[x] as string),
            [
              "Tanımların sırası değil, main'deki çağrıların sırası önemlidir.",
              `Çağrılar: ${order.map((x) => `${x}()`).join(", ")}.`,
            ],
            ["main'deki satırları yukarıdan aşağı izle."],
            [
              {
                output: [txt.a as string, txt.b as string],
                message: "Tanım bir şey yazdırmaz; her çağrı bir satır yazar.",
              },
            ],
          );
        },
      },
      {
        name: "döngüde çağrı",
        make: (r) => {
          const n = int(r, 2, 5);
          const ch = pick(r, ["*", "#", "+"]);
          const w = int(r, 3, 6);
          return output(
            "Fonksiyonu tekrar çağır",
            fprog(
              ["void cizgi() {", `    std::cout << "${ch.repeat(w)}\\n";`, "}"],
              [
                `for (int i = 0; i < ${n}; i++) {`,
                "    cizgi();",
                "}",
                'std::cout << "son\\n";',
              ],
            ),
            [...Array(n).fill(ch.repeat(w)), "son"],
            [`Döngü ${n} tur döner; her turda cizgi() bir satır yazar.`],
            ["Fonksiyon kaç kez çağrılıyor?"],
          );
        },
      },
      {
        name: "tanım mı çağrı mı",
        make: (r) => {
          const q = pick<{ p: string; a: string; w: Record<string, string> }>(
            r,
            [
              {
                p: "Aşağıdakilerden hangisi bir fonksiyon çağrısıdır?",
                a: "rapor();",
                w: {
                  "void rapor();":
                    "Bu bir bildirimdir (prototip); fonksiyonu çalıştırmaz.",
                  "void rapor() { }": "Bu bir tanımdır.",
                  "rapor;": "Parantez olmadan fonksiyon çağrılmaz.",
                },
              },
              {
                p: "Aşağıdakilerden hangisi bir prototiptir?",
                a: "void rapor();",
                w: {
                  "rapor();": "Bu bir çağrıdır.",
                  "void rapor() { }": "Bu, gövdesi olan bir tanımdır.",
                  "void rapor": "Parantez ve noktalı virgül eksik.",
                },
              },
              {
                p: "Aşağıdakilerden hangisi bir tanımdır?",
                a: "void rapor() { }",
                w: {
                  "rapor();": "Bu bir çağrıdır.",
                  "void rapor();": "Bu yalnız bir bildirimdir.",
                  "rapor() void;": "Geçerli bir C++ yazımı değildir.",
                },
              },
            ],
          );
          return {
            kind: "choice",
            title: "Tanım, bildirim, çağrı",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Seçenek", q.a, q.w)],
            hints: ["Gövde (süslü parantez) var mı? Başında tür var mı?"],
            solution: [
              `${q.a}`,
              "Tanım: tür + ad + () + gövde. Bildirim: tür + ad + () + ;. Çağrı: ad + () + ;.",
            ],
          };
        },
      },
    ]),
    generator("orta-fonksiyon", 1, "Orta", [
      {
        name: "iç içe çağrı",
        make: (r) => {
          const k = int(r, 1, 3);
          return output(
            "Fonksiyon içinden fonksiyon",
            fprog(
              [
                "void ic() {",
                '    std::cout << "ic\\n";',
                "}",
                "",
                "void dis() {",
                '    std::cout << "dis basi\\n";',
                ...Array(k).fill("    ic();"),
                '    std::cout << "dis sonu\\n";',
                "}",
              ],
              ['std::cout << "main\\n";', "dis();", "ic();"],
            ),
            ["main", "dis basi", ...Array(k).fill("ic"), "dis sonu", "ic"],
            [
              `dis() kendi içinde ic()'yi ${k} kez çağırır; her çağrı bitince dis'e dönülür.`,
              "dis bitince main'e dönülür ve son satırda ic() bir kez daha çağrılır.",
            ],
            ["Bir çağrı bitince program nereye döner?"],
          );
        },
      },
      {
        name: "prototip gerekli mi",
        make: (r) => {
          const proto = r() < 0.5;
          return {
            kind: "choice",
            title: "Derlenir mi?",
            prompt: `goster() fonksiyonu main'den sonra tanımlanmış ve main içinde çağrılıyor. Dosyanın başında ${proto ? "void goster(); bildirimi var" : "hiçbir bildirim yok"}. Ne olur?`,
            code: [],
            questions: [
              choice(
                r,
                "Sonuç",
                proto
                  ? "Derlenir ve çalışır"
                  : "Derleme hatası: goster tanınmaz",
                {
                  [proto
                    ? "Derleme hatası: goster tanınmaz"
                    : "Derlenir ve çalışır"]: proto
                    ? "Bildirim, derleyiciye fonksiyonun varlığını önceden söyler."
                    : "Derleyici yukarıdan aşağı okur; çağrı noktasında goster henüz bildirilmemiştir.",
                  "Derlenir ama goster hiç çalışmaz":
                    "Derlenen bir çağrı her zaman fonksiyonu çalıştırır.",
                },
              ),
            ],
            hints: ["Derleyici çağrıyı gördüğünde fonksiyonu tanıyor mu?"],
            solution: [
              proto
                ? "Prototip sayesinde derlenir."
                : "Prototip olmadan derlenmez; tanımı main'in üstüne taşı ya da prototip ekle.",
            ],
          };
        },
      },
      {
        name: "çağrıyı yaz",
        make: (r) => {
          const n = int(r, 2, 3);
          return {
            kind: "fill",
            title: "Eksik çağrı",
            prompt: `Fiş başlığının ${n} kez yazılması için döngünün içine fonksiyon çağrısını yaz.`,
            code: fprog(
              ["void fisBasligi() {", '    std::cout << "MARKET\\n";', "}"],
              [`for (int i = 0; i < ${n}; i++) {`, "    ___;", "}"],
            ),
            accept: [["fisBasligi()"]],
            answer: ["fisBasligi()"],
            expected: Array(n).fill("MARKET"),
            traps: [
              {
                blank: 0,
                values: ["fisBasligi"],
                message: "Parantezler olmadan fonksiyon çağrılmaz.",
              },
              {
                blank: 0,
                values: ["void fisBasligi()"],
                message: "Başına tür yazmak bir bildirim olur, çağrı değil.",
              },
            ],
            hints: ["Çağrı: ad ve parantezler."],
            solution: ["fisBasligi() her turda MARKET yazar."],
          };
        },
      },
    ]),
    generator("zor-fonksiyon", 1, "Zor", [
      {
        name: "koşullu çağrı",
        make: (r) => {
          const n = int(r, 3, 6);
          const k = int(r, 2, 3);
          const out: string[] = [];
          for (let i = 1; i <= n; i++) out.push(i % k === 0 ? "BUZZ" : `${i}`);
          return output(
            "Döngü ve fonksiyon",
            fprog(
              ["void buzz() {", '    std::cout << "BUZZ\\n";', "}"],
              [
                `for (int i = 1; i <= ${n}; i++) {`,
                `    if (i % ${k} == 0) {`,
                "        buzz();",
                "    } else {",
                '        std::cout << i << "\\n";',
                "    }",
                "}",
              ],
            ),
            out,
            [
              `${ek(k, "in")} katlarında buzz() çağrılır, diğerlerinde sayı yazılır.`,
            ],
            ["Her i için hangi kol çalışıyor?"],
          );
        },
      },
      {
        name: "zincir",
        make: (r) => {
          const names = ["x", "y", "z"];
          const twice = pick(r, names);
          const code = [
            "void z() {",
            '    std::cout << "z\\n";',
            "}",
            "",
            "void y() {",
            '    std::cout << "y1\\n";',
            "    z();",
            '    std::cout << "y2\\n";',
            "}",
            "",
            "void x() {",
            "    y();",
            '    std::cout << "x\\n";',
            "}",
          ];
          const run: Record<string, string[]> = {
            z: ["z"],
            y: ["y1", "z", "y2"],
            x: ["y1", "z", "y2", "x"],
          };
          const calls = ["x", twice];
          return output(
            "Çağrı zinciri",
            fprog(
              code,
              calls.map((c) => `${c}();`),
            ),
            calls.flatMap((c) => run[c] as string[]),
            [
              "x → y → z zincirinde her fonksiyon bitince bir önceki kaldığı yerden devam eder.",
              `main önce x(), sonra ${twice}() çağırır.`,
            ],
            ["y'nin çıktısında z'nin yeri neresi?"],
          );
        },
      },
      {
        name: "kaç satır",
        make: (r) => {
          const a = int(r, 1, 3);
          const b = int(r, 1, 3);
          const n = int(r, 2, 4);
          return {
            kind: "choice",
            title: "Toplam çıktı",
            prompt: `iki() fonksiyonu ${a} satır yazar ve bir() fonksiyonunu ${b} kez çağırır; bir() 1 satır yazar. main, iki()'yi ${n} kez çağırırsa ekrana toplam kaç satır yazılır?`,
            code: [],
            questions: [
              choice(r, "Satır sayısı", `${n * (a + b)}`, {
                [`${n * a + b}`]:
                  "bir() çağrıları iki()'nin içinde; iki() her çağrıldığında yeniden yapılır.",
                [`${a + b}`]: `iki() ${n} kez çağrılıyor.`,
                [`${n * a}`]: "bir()'in yazdığı satırlar da sayılır.",
              }),
            ],
            hints: ["iki()'nin bir çağrısı kaç satır üretir?"],
            solution: [
              `Bir iki() çağrısı ${a} + ${b} = ${a + b} satır; ${n} çağrı → ${n * (a + b)}.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/functions", "Fonksiyonlar"),
    ref("language/function", "Fonksiyon bildirimi"),
    core("F.2", "Bir fonksiyon tek bir mantıksal işlem yapmalı"),
  ],
};

/* ================= Ders: Parametreler ve dönüş değerleri ================= */

const PR_TRACE = fprog(
  [
    "int indirimli(int fiyat, int yuzde) {",
    "    int indirim = fiyat * yuzde / 100;",
    "    return fiyat - indirim;",
    "}",
  ],
  [
    "int a = indirimli(200, 15);",
    "int b = indirimli(80, 50);",
    'std::cout << a << " " << b << "\\n";',
  ],
);

const parametreDonus: LessonContent = {
  id: "cpp.c07-parametre-donus",
  topic: "cpp.C07.parametre-donus",
  why: "Bir fonksiyon her seferinde aynı işi aynı değerlerle yapsaydı pek işe yaramazdı. Parametreler fonksiyona girdi verir, dönüş değeri sonucu geri getirir; böylece fonksiyon bir hesap makinesi düğmesi gibi farklı değerlerle yeniden kullanılır.",
  use: "İndirimli fiyat, vergi tutarı, not ortalaması, iki sayının büyüğü, bir sayının asal olup olmadığı gibi hesaplar parametre alıp sonuç döndüren fonksiyonlarla yazılır.",
  intro: [
    {
      heading: "Parametre ve argüman",
      paragraphs: [
        "Fonksiyon başlığındaki değişkenlere parametre (parameter) denir: int kare(int x) fonksiyonunun parametresi x'tir. Çağrıda verilen değere argüman (argument) denir: kare(5) çağrısında argüman 5'tir.",
        "Birden çok parametre virgülle ayrılır. Argümanlar parametrelere sırayla eşlenir: birinci argüman birinci parametreye, ikinci argüman ikinci parametreye.",
      ],
      code: fprog(
        [
          "void satir(int adet, char isaret) {",
          "    for (int i = 0; i < adet; i++) {",
          "        std::cout << isaret;",
          "    }",
          '    std::cout << "\\n";',
          "}",
        ],
        ["satir(3, '*');", "satir(5, '-');"],
      ),
      output: ["***", "-----"],
    },
    {
      heading: "return ile değer döndürmek",
      paragraphs: [
        "Dönüş türü void olmayan bir fonksiyon return ile bir değer geri verir. Çağrı ifadesi bu değere dönüşür: int y = kare(5); satırında kare(5) yerine 25 gelir. return çalıştığı anda fonksiyon biter.",
      ],
      code: fprog(
        ["int kare(int x) {", "    return x * x;", "}"],
        ["int y = kare(5);", 'std::cout << y << " " << kare(3) + 1 << "\\n";'],
      ),
      output: ["25 10"],
    },
    {
      heading: "Değerle aktarım: kopya",
      paragraphs: [
        "Varsayılan olarak argümanın bir kopyası parametreye konur (pass by value). Fonksiyon parametreyi değiştirse bile çağıranın değişkeni değişmez. Çağıranın değişkenini değiştirmek için referans gerekir (Referanslar dersinde).",
      ],
      code: fprog(
        [
          "void ikiKat(int x) {",
          "    x = x * 2;",
          '    std::cout << "ic: " << x << "\\n";',
          "}",
        ],
        [
          "int sayi = 7;",
          "ikiKat(sayi);",
          'std::cout << "dis: " << sayi << "\\n";',
        ],
      ),
      output: ["ic: 14", "dis: 7"],
    },
  ],
  details: [
    {
      heading: "Birden çok return",
      paragraphs: [
        "Bir fonksiyonda birden çok return olabilir; hangisi önce çalışırsa fonksiyon orada biter. Değer döndüren bir fonksiyonun her yolu bir return ile bitmelidir; aksi halde dönüş değeri tanımsızdır ve MSVC uyarı verir (C4715).",
      ],
      code: fprog(
        [
          "char harf(int puan) {",
          "    if (puan >= 85) {",
          "        return 'A';",
          "    }",
          "    if (puan >= 70) {",
          "        return 'B';",
          "    }",
          "    return 'C';",
          "}",
        ],
        ['std::cout << harf(90) << harf(72) << harf(40) << "\\n";'],
      ),
      output: ["ABC"],
    },
    {
      heading: "Dönüş değerini kullanmamak",
      paragraphs: [
        "kare(5); gibi dönüş değeri kullanılmayan bir çağrı geçerlidir ama hesaplanan değer kaybolur. Sonucu bir değişkene ata ya da doğrudan bir ifadede kullan.",
      ],
    },
    {
      heading: "Tür dönüşümü",
      paragraphs: [
        "Argümanın türü parametreninkinden farklıysa dönüştürülür: double parametreye 5 verilirse 5.0 olur. int parametreye 2.9 verilirse kesir atılır ve 2 olur; derleyici veri kaybı uyarısı verir.",
      ],
    },
  ],
  trace: {
    code: PR_TRACE,
    vars: ["fiyat", "yuzde", "indirim", "a", "b"],
    steps: [
      st(
        null,
        {},
        [],
        "Aynı indirim fonksiyonu iki farklı ürün için çağrılacak.",
      ),
      st(
        at(PR_TRACE, "int indirimli(int fiyat, int yuzde) {"),
        { fiyat: "200", yuzde: "15" },
        [],
        "indirimli(200, 15): argümanlar sırayla kopyalanır; fiyat = 200, yuzde = 15.",
      ),
      st(
        at(PR_TRACE, "int indirim = fiyat * yuzde / 100;"),
        { fiyat: "200", yuzde: "15", indirim: "30" },
        [],
        "indirim = 200 × 15 / 100 = 30.",
      ),
      st(
        at(PR_TRACE, "return fiyat - indirim;"),
        { fiyat: "200", yuzde: "15", indirim: "30" },
        [],
        "return 200 - 30: fonksiyon 170 değeriyle biter; fiyat, yuzde ve indirim yok olur.",
      ),
      st(
        at(PR_TRACE, "int a = indirimli(200, 15);"),
        { a: "170" },
        [],
        "Çağrı ifadesi 170'e dönüşür: a = 170.",
      ),
      st(
        at(PR_TRACE, "int indirimli(int fiyat, int yuzde) {"),
        { fiyat: "80", yuzde: "50" },
        [],
        "İkinci çağrı: bu kez fiyat = 80, yuzde = 50. Parametreler yeni baştan oluşur.",
      ),
      st(
        at(PR_TRACE, "int indirim = fiyat * yuzde / 100;"),
        { fiyat: "80", yuzde: "50", indirim: "40" },
        [],
        "indirim = 80 × 50 / 100 = 40.",
      ),
      st(
        at(PR_TRACE, "return fiyat - indirim;"),
        { fiyat: "80", yuzde: "50", indirim: "40" },
        [],
        "40 döndürülür.",
      ),
      st(
        at(PR_TRACE, "int b = indirimli(80, 50);"),
        { a: "170", b: "40" },
        [],
        "b = 40.",
      ),
      st(
        at(PR_TRACE, 'std::cout << a << " " << b << "\\n";'),
        { a: "170", b: "40" },
        ["170 40"],
        "İki sonuç yazılır.",
      ),
    ],
  },
  terms: [
    {
      tr: "Parametre",
      en: "parameter",
      meaning: "Fonksiyon başlığında tanımlanan girdi değişkeni.",
    },
    {
      tr: "Argüman",
      en: "argument",
      meaning: "Çağrıda parametreye verilen değer.",
    },
    {
      tr: "Dönüş değeri",
      en: "return value",
      meaning: "Fonksiyonun return ile geri verdiği değer.",
    },
    {
      tr: "Değerle aktarım",
      en: "pass by value",
      meaning: "Argümanın kopyasının parametreye konması.",
    },
  ],
  mistakes: [
    {
      mistake: "Argümanların sırasını karıştırmak",
      why: "indirimli(15, 200) çağrısı fiyatı 15, yüzdeyi 200 yapar; derleyici türler uyduğu için uyarmaz.",
      fix: "Parametre sırasını başlıktan kontrol et; anlamlı parametre adları kullan.",
    },
    {
      mistake:
        "Fonksiyonda değiştirilen parametrenin dışarıyı değiştirdiğini sanmak",
      why: "Değerle aktarımda parametre bir kopyadır.",
      fix: "Sonucu return ile döndür ve çağıranda ata.",
    },
    {
      mistake: "Bir yolda return'ü unutmak",
      why: "Değer döndürmesi gereken fonksiyon bir yoldan return'süz biterse sonuç tanımsızdır.",
      fix: "Her if kolunun ve fonksiyonun sonunun return ile bittiğini denetle; uyarıları dikkate al.",
    },
    {
      mistake: "return'den sonra kod yazmak",
      why: "return fonksiyonu bitirir; aynı bloktaki sonraki satırlar hiç çalışmaz.",
      fix: "Yapılacak işleri return'den önce yap.",
    },
  ],
  realWorld: [
    "E-ticaret sitesi indirimli fiyatı, fiyat ve yüzdeyi alan bir fonksiyonla hesaplar.",
    "Bordro programı brüt maaşı alıp net maaşı döndüren bir fonksiyon kullanır.",
    "Bir harita uygulaması iki konum arasındaki uzaklığı döndüren fonksiyonu sürekli çağırır.",
  ],
  exercises: [
    generator("kolay-parametre", 1, "Kolay", [
      {
        name: "dönüş değeri",
        make: (r, first) => {
          const a = first ? 3 : int(r, 2, 6);
          const b = first ? 1 : int(r, -5, 9);
          const x = first ? 4 : int(r, -3, 8);
          return {
            kind: "predict",
            title: "Fonksiyon ne döndürür?",
            prompt: "y kaç olur?",
            code: fprog(
              ["int f(int x) {", `    return ${a} * x + ${b};`, "}"],
              [`int y = f(${x});`],
            ),
            fields: [
              { key: "y", label: "y", answer: a * x + b, format: "signed" },
            ],
            traps: [],
            hints: ["x yerine argümanı koy."],
            solution: [`f(${x}) = ${a} × ${x} + ${b} = ${a * x + b}.`],
          };
        },
      },
      {
        name: "argüman sırası",
        make: (r) => {
          const p = int(r, 2, 20);
          const q = int(r, 2, 20);
          return output(
            "Hangi argüman hangi parametreye?",
            fprog(
              [
                "int fark(int buyuk, int kucuk) {",
                "    return buyuk - kucuk;",
                "}",
              ],
              [
                `int a = ${p};`,
                `int b = ${q};`,
                'std::cout << fark(a, b) << " " << fark(b, a) << "\\n";',
              ],
            ),
            [`${p - q} ${q - p}`],
            [
              "Argümanlar adlarına göre değil, sıralarına göre eşlenir.",
              `fark(a, b) = ${p} - ${q}; fark(b, a) = ${q} - ${p}.`,
            ],
            [
              "Parametre adları main'deki değişken adlarıyla ilişkili değildir.",
            ],
          );
        },
      },
      {
        name: "void mi değer mi",
        make: (r) => {
          const q = pick(r, [
            {
              task: "iki sayının ortalamasını hesaplayıp sonucu veren",
              a: "double ortalama(double a, double b)",
            },
            {
              task: "ekrana bir karşılama mesajı yazan ve hiçbir şey geri vermeyen",
              a: "void karsila()",
            },
            {
              task: "bir sayının çift olup olmadığını söyleyen",
              a: "bool ciftMi(int n)",
            },
          ]);
          const all = [
            "double ortalama(double a, double b)",
            "void karsila()",
            "bool ciftMi(int n)",
            "void ortalama(double a, double b)",
          ];
          return {
            kind: "choice",
            title: "Doğru başlık",
            prompt: `${q.task} fonksiyon için en uygun başlık hangisi?`,
            code: [],
            questions: [
              choice(
                r,
                "Başlık",
                q.a,
                Object.fromEntries(
                  all
                    .filter((x) => x !== q.a)
                    .map((x) => [
                      x,
                      x.startsWith("void ortalama")
                        ? "void fonksiyon değer döndüremez; ortalamayı geri veremez."
                        : "Bu başlık başka bir işe uygundur.",
                    ]),
                ),
              ),
            ],
            hints: ["Fonksiyon geri bir değer veriyor mu? Veriyorsa türü ne?"],
            solution: [`${q.a}`],
          };
        },
      },
    ]),
    generator("orta-parametre", 1, "Orta", [
      {
        name: "kopya",
        make: (r) => {
          const v = int(r, 2, 20);
          const k = int(r, 2, 9);
          return {
            kind: "predict",
            title: "Değerle aktarım",
            prompt: "Program bittiğinde sayi ve sonuc kaç olur?",
            code: fprog(
              ["int artir(int x) {", `    x += ${k};`, "    return x;", "}"],
              [`int sayi = ${v};`, "int sonuc = artir(sayi);"],
            ),
            fields: [
              { key: "sayi", label: "sayi", answer: v, format: "signed" },
              { key: "sonuc", label: "sonuc", answer: v + k, format: "signed" },
            ],
            traps: [
              {
                values: { sayi: v + k },
                message:
                  "x, sayi'nin kopyasıdır; x'in değişmesi sayi'yi değiştirmez.",
              },
            ],
            hints: ["Fonksiyon kopya üzerinde çalışır."],
            solution: [
              `x = ${v} kopyası ${v + k} olur ve döndürülür; sayi ${v} kalır.`,
            ],
          };
        },
      },
      {
        name: "birden çok return",
        make: (r) => {
          const xs = Array.from({ length: 3 }, () => int(r, -10, 10));
          const sign = (n: number) =>
            n > 0 ? "pozitif" : n < 0 ? "negatif" : "sifir";
          return output(
            "Erken dönüş",
            fprog(
              [
                "std::string isaret(int n) {",
                "    if (n > 0) {",
                '        return "pozitif";',
                "    }",
                "    if (n < 0) {",
                '        return "negatif";',
                "    }",
                '    return "sifir";',
                "}",
              ],
              xs.map((x) => `std::cout << isaret(${x}) << "\\n";`),
              ["#include <iostream>", "#include <string>"],
            ),
            xs.map(sign),
            [
              "İlk doğru koşulun return'ü fonksiyonu bitirir; sonraki satırlar çalışmaz.",
            ],
            ["0 için hangi return çalışır?"],
          );
        },
      },
      {
        name: "return yaz",
        make: (r) => {
          const ctx = pick(r, [
            {
              f: "int enBuyuk(int a, int b)",
              ans: "a > b ? a : b",
              acc: [
                "a > b ? a : b",
                "(a > b) ? a : b",
                "a >= b ? a : b",
                "b > a ? b : a",
              ],
              call: [7, 12],
              exp: "12",
            },
            {
              f: "int mutlak(int a)",
              ans: "a < 0 ? -a : a",
              acc: ["a < 0 ? -a : a", "(a < 0) ? -a : a", "a >= 0 ? a : -a"],
              call: [-9],
              exp: "9",
            },
          ]);
          return {
            kind: "fill",
            title: "return ifadesi",
            prompt: `${ctx.f.split("(")[0]?.split(" ")[1]} fonksiyonunun return satırını koşul işleciyle tamamla.`,
            code: fprog(
              [`${ctx.f} {`, "    return ___;", "}"],
              [
                `std::cout << ${ctx.f.split("(")[0]?.split(" ")[1]}(${ctx.call.join(", ")}) << "\\n";`,
              ],
            ),
            accept: [ctx.acc],
            answer: [ctx.ans],
            expected: [ctx.exp],
            traps: [],
            hints: ["kosul ? dogruysa : yanlissa"],
            solution: [`return ${ctx.ans};`],
          };
        },
      },
    ]),
    generator("zor-parametre", 1, "Zor", [
      {
        name: "iç içe çağrı",
        make: (r) => {
          const x = int(r, 1, 6);
          const k = int(r, 2, 5);
          const g = (v: number) => v + k;
          const f = (v: number) => v * v;
          const order = r() < 0.5;
          const ans = order ? f(g(x)) : g(f(x));
          return {
            kind: "predict",
            title: "Fonksiyon bileşimi",
            prompt: "y kaç olur?",
            code: fprog(
              [
                "int f(int x) {",
                "    return x * x;",
                "}",
                "",
                "int g(int x) {",
                `    return x + ${k};`,
                "}",
              ],
              [`int y = ${order ? `f(g(${x}))` : `g(f(${x}))`};`],
            ),
            fields: [{ key: "y", label: "y", answer: ans, format: "signed" }],
            traps: [
              {
                values: { y: order ? g(f(x)) : f(g(x)) },
                message:
                  "Önce içteki çağrı hesaplanır, sonucu dıştaki fonksiyona argüman olur.",
              },
            ],
            hints: ["İçten dışa doğru hesapla."],
            solution: order
              ? [`g(${x}) = ${g(x)}; f(${g(x)}) = ${ans}.`]
              : [`f(${x}) = ${f(x)}; g(${f(x)}) = ${ans}.`],
          };
        },
      },
      {
        name: "üçün en büyüğü",
        make: (r) => {
          const a = int(r, -20, 50);
          const b = int(r, -20, 50);
          const c = int(r, -20, 50);
          return output(
            "Fonksiyonu yeniden kullan",
            fprog(
              [
                "int buyuk(int x, int y) {",
                "    if (x > y) {",
                "        return x;",
                "    }",
                "    return y;",
                "}",
                "",
                "int buyuk3(int x, int y, int z) {",
                "    return buyuk(buyuk(x, y), z);",
                "}",
              ],
              [`std::cout << buyuk3(${a}, ${b}, ${c}) << "\\n";`],
            ),
            [`${Math.max(a, b, c)}`],
            [
              `buyuk(${a}, ${b}) = ${Math.max(a, b)}; buyuk(${Math.max(a, b)}, ${c}) = ${Math.max(a, b, c)}.`,
            ],
            ["buyuk3 iki sayılık fonksiyonu iki kez kullanır."],
          );
        },
      },
      {
        name: "asal listesi",
        make: (r) => {
          const lo = int(r, 2, 20);
          const hi = lo + int(r, 8, 15);
          const isP = (n: number) => {
            if (n < 2) return false;
            for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
            return true;
          };
          const ps = Array.from(
            { length: hi - lo + 1 },
            (_, i) => lo + i,
          ).filter(isP);
          return output(
            "Asal fonksiyonu",
            fprog(
              [
                "bool asalMi(int n) {",
                "    if (n < 2) {",
                "        return false;",
                "    }",
                "    for (int d = 2; d * d <= n; d++) {",
                "        if (n % d == 0) {",
                "            return false;",
                "        }",
                "    }",
                "    return true;",
                "}",
              ],
              [
                `for (int k = ${lo}; k <= ${hi}; k++) {`,
                "    if (asalMi(k)) {",
                '        std::cout << k << " ";',
                "    }",
                "}",
                'std::cout << "\\n";',
              ],
            ),
            [ps.map((p) => `${p} `).join("")],
            [
              `${lo}–${hi} arasındaki asallar: ${ps.join(", ")}.`,
              "Bir bölen bulununca return false fonksiyonu hemen bitirir.",
            ],
            ["asalMi her k için ayrı ayrı çağrılır."],
          );
        },
      },
    ]),
  ],
  sources: [
    ref("language/return", "return deyimi"),
    ref("language/function", "Fonksiyon bildirimi ve parametreler"),
    core(
      "F.16",
      "Girdi parametrelerinde ucuz kopyalanan türleri değerle aktar",
    ),
  ],
};

/* ================= Ders: Kapsam ve yaşam süresi ================= */

const SC_TRACE = fprog(
  [
    "int sayac() {",
    "    static int adet = 0;",
    "    adet++;",
    "    return adet;",
    "}",
  ],
  [
    "int a = sayac();",
    "int b = sayac();",
    "int c = sayac();",
    'std::cout << a << " " << b << " " << c << "\\n";',
  ],
);

const scSteps = (): TraceStep[] => {
  const c = SC_TRACE;
  const steps: TraceStep[] = [
    st(
      null,
      {},
      [],
      "sayac her çağrıldığında bir artan bir numara döndürecek. adet static olduğu için çağrılar arasında yaşamaya devam eder.",
    ),
  ];
  const names = ["a", "b", "c"];
  const done: Record<string, string> = {};
  names.forEach((n, i) => {
    steps.push(
      st(
        at(c, "int sayac() {"),
        {},
        [],
        `sayac'a ${i + 1}. kez girilir. main'in değişkenleri burada görünmez.`,
      ),
    );
    steps.push(
      st(
        at(c, "static int adet = 0;"),
        { adet: `${i}` },
        [],
        i === 0
          ? "İlk çağrı: adet 0 ile başlatılır."
          : `Başlatma bu kez yapılmaz: adet önceki çağrıdan kalan değeri (${i}) korur.`,
      ),
    );
    steps.push(
      st(at(c, "adet++;"), { adet: `${i + 1}` }, [], `adet = ${i + 1}.`),
    );
    steps.push(
      st(
        at(c, "return adet;"),
        { adet: `${i + 1}` },
        [],
        `${i + 1} döndürülür. adet yok olmaz; static yerel değişken program bitene kadar yaşar.`,
      ),
    );
    done[n] = `${i + 1}`;
    steps.push(
      st(at(c, `int ${n} = sayac();`), { ...done }, [], `${n} = ${i + 1}.`),
    );
  });
  steps.push(
    st(
      at(c, 'std::cout << a << " " << b << " " << c << "\\n";'),
      { ...done },
      ["1 2 3"],
      "Üç çağrı 1, 2, 3 döndürdü. adet static olmasaydı her çağrı 1 döndürürdü.",
    ),
  );
  return steps;
};

const kapsam: LessonContent = {
  id: "cpp.c07-kapsam-yasam-suresi",
  topic: "cpp.C07.kapsam-yasam-suresi",
  why: "Bir değişken programın her yerinden görünseydi, büyük programlarda kimin neyi değiştirdiği izlenemezdi. Kapsam bir adın nerede görülebildiğini, yaşam süresi bir değişkenin bellekte ne kadar kaldığını belirler. Bu iki kavram, hataların çoğunun nedenini anlamanın anahtarıdır.",
  use: "Fonksiyonların birbirinin değişkenini bozmaması, döngü sayaçlarının döngü dışında yanlışlıkla kullanılmaması ve bir fonksiyonun kaç kez çağrıldığını saymak gibi işler kapsam ve yaşam süresi kurallarına dayanır.",
  intro: [
    {
      heading: "Blok kapsamı",
      paragraphs: [
        "Süslü parantezler bir blok oluşturur. Bir blokta tanımlanan değişken yalnız o blokta ve onun içindeki bloklarda görülebilir; buna kapsam (scope) denir. Blok bitince değişken yok olur.",
        "for satırında tanımlanan sayaç da yalnız döngünün içinde vardır.",
      ],
      code: prog([
        "int dis = 1;",
        "{",
        "    int ic = 2;",
        '    std::cout << dis + ic << "\\n";',
        "}",
        'std::cout << dis << "\\n";',
      ]),
      output: ["3", "1"],
    },
    {
      heading: "Yerel ve genel değişken",
      paragraphs: [
        "Bir fonksiyonun içinde tanımlanan değişken yereldir (local): yalnız o fonksiyonda görülür ve her çağrıda yeniden oluşur. İki fonksiyonda aynı adlı yerel değişkenler birbirinden tamamen bağımsızdır.",
        "Bütün fonksiyonların dışında tanımlanan değişken geneldir (global): her yerden görülür ve program boyunca yaşar. Her fonksiyon değiştirebildiği için hataları izlemeyi zorlaştırır; sabitler dışında kaçınılır.",
      ],
      code: fprog(
        [
          "const double KDV = 0.20;",
          "",
          "double vergili(double tutar) {",
          "    double sonuc = tutar * (1 + KDV);",
          "    return sonuc;",
          "}",
        ],
        ["double sonuc = vergili(100);", 'std::cout << sonuc << "\\n";'],
      ),
      output: ["120"],
    },
    {
      heading: "Gölgeleme",
      paragraphs: [
        "İç blokta dıştaki bir değişkenle aynı adı taşıyan yeni bir değişken tanımlanırsa iç blokta yeni değişken dıştakini gizler; buna gölgeleme (shadowing) denir. Kod geçerlidir ama kafa karıştırır.",
      ],
      code: prog([
        "int x = 10;",
        "{",
        "    int x = 99;",
        '    std::cout << x << "\\n";',
        "}",
        'std::cout << x << "\\n";',
      ]),
      output: ["99", "10"],
    },
    {
      heading: "static yerel değişken",
      paragraphs: [
        "Normal yerel değişkenin yaşam süresi otomatiktir (automatic): fonksiyona girişte oluşur, çıkışta yok olur. static yazılan yerel değişken ise yalnız ilk çağrıda başlatılır ve program bitene kadar yaşar; değeri çağrılar arasında korunur. Kapsamı yine de yalnız o fonksiyondur.",
        "Adım adım izleme, static bir sayacın üç çağrıdaki değerini gösteriyor.",
      ],
    },
  ],
  details: [
    {
      heading: "Kapsam dışındaki ad",
      paragraphs: [
        "Bir değişkeni kapsamı dışında kullanmak derleme hatasıdır. En sık örnek, for döngüsünün sayacını döngüden sonra kullanmaktır.",
      ],
      code: prog([
        "for (int i = 0; i < 3; i++) {",
        "}",
        'std::cout << i << "\\n";',
      ]),
      compileError: true,
    },
    {
      heading: "Yaşam süresi ve kapsam farklıdır",
      paragraphs: [
        "Kapsam derleme zamanı kavramıdır: adın kodun neresinde yazılabileceği. Yaşam süresi çalışma zamanı kavramıdır: nesnenin bellekte ne zaman var olduğu. static yerel değişkenin kapsamı fonksiyonla sınırlı, yaşam süresi programla aynıdır.",
      ],
      table: {
        head: ["Değişken türü", "Kapsam", "Yaşam süresi"],
        rows: [
          ["Yerel", "Tanımlandığı blok", "Blok çalışırken (otomatik)"],
          [
            "static yerel",
            "Tanımlandığı blok",
            "İlk çağrıdan program sonuna (statik)",
          ],
          ["Genel", "Dosyanın tanımdan sonrası", "Program boyunca (statik)"],
        ],
      },
    },
    {
      heading: "Gölgelemeden kaçın",
      paragraphs: [
        "MSVC /W4 ile iç değişken dıştakini gölgelediğinde uyarı verebilir (C4456, C4457). İç değişkene farklı ve anlamlı bir ad vermek hem uyarıyı hem karışıklığı giderir.",
      ],
    },
  ],
  trace: { code: SC_TRACE, vars: ["adet", "a", "b", "c"], steps: scSteps() },
  terms: [
    {
      tr: "Kapsam",
      en: "scope",
      meaning: "Bir adın kodda görülebildiği bölge.",
    },
    {
      tr: "Yerel değişken",
      en: "local variable",
      meaning: "Bir fonksiyonun ya da bloğun içinde tanımlanan değişken.",
    },
    {
      tr: "Genel değişken",
      en: "global variable",
      meaning: "Bütün fonksiyonların dışında tanımlanan değişken.",
    },
    {
      tr: "Gölgeleme",
      en: "shadowing",
      meaning: "İç kapsamdaki aynı adlı değişkenin dıştakini gizlemesi.",
    },
    {
      tr: "Yaşam süresi",
      en: "lifetime / storage duration",
      meaning: "Bir nesnenin bellekte var olduğu süre.",
    },
  ],
  mistakes: [
    {
      mistake: "Döngü sayacını döngüden sonra kullanmak",
      why: "for içinde tanımlanan değişkenin kapsamı döngüyle biter.",
      fix: "Değere sonradan ihtiyaç varsa değişkeni döngüden önce tanımla.",
    },
    {
      mistake: "Fonksiyonun main'deki değişkeni görebildiğini sanmak",
      why: "main'in yerel değişkenleri başka fonksiyonlarda görünmez.",
      fix: "Gereken değeri parametre olarak ver.",
    },
    {
      mistake: "Genel değişkenle iletişim kurmak",
      why: "Her fonksiyon değiştirebildiği için hangi çağrının değeri bozduğu izlenemez.",
      fix: "Değerleri parametre ve dönüş değeriyle aktar; genel olarak yalnız sabitleri tut.",
    },
    {
      mistake: "static yerel değişkenin her çağrıda sıfırlandığını sanmak",
      why: "static başlatma yalnız ilk çağrıda yapılır.",
      fix: "Her çağrıda sıfırdan başlaması gereken değişkeni static yapma.",
    },
  ],
  realWorld: [
    "Bir oyunda her düşman nesnesinin kendi can puanı yerel olarak tutulur; birinin hasarı ötekini etkilemez.",
    "Sistem kayıtları, kaçıncı kayıt olduğunu static bir sayaçla numaralandırabilir.",
    "Büyük kod tabanları genel değişkenleri yasaklayarak hataların kaynağını izlenebilir tutar.",
  ],
  exercises: [
    generator("kolay-kapsam", 1, "Kolay", [
      {
        name: "kapsam hatası",
        make: (r, first) => {
          const q = first ? 0 : int(r, 0, 2);
          const items = [
            {
              code: "for (int i = 0; i < 3; i++) { } std::cout << i;",
              a: "Derlenmez",
              why: "i yalnız for döngüsünün içinde vardır.",
            },
            {
              code: "int t = 0; for (int i = 0; i < 3; i++) { t += i; } std::cout << t;",
              a: "Derlenir",
              why: "t döngüden önce tanımlandığı için döngüden sonra da görülür.",
            },
            {
              code: "{ int a = 5; } std::cout << a;",
              a: "Derlenmez",
              why: "a iç blokta tanımlandı ve blok bitince kapsamı sona erdi.",
            },
          ];
          const it = items[q] as (typeof items)[number];
          return {
            kind: "choice",
            title: "Derlenir mi?",
            prompt: `main içindeki şu satır derlenir mi?\n${it.code}`,
            code: [],
            questions: [
              choice(r, "Sonuç", it.a, {
                [it.a === "Derlenir" ? "Derlenmez" : "Derlenir"]: it.why,
              }),
            ],
            hints: [
              "Değişken hangi blokta tanımlandı? Kullanıldığı yer o bloğun içinde mi?",
            ],
            solution: [it.why],
          };
        },
      },
      {
        name: "gölgeleme",
        make: (r) => {
          const a = int(r, 1, 20);
          const b = int(r, 21, 99);
          return output(
            "Aynı ad iki kez",
            prog([
              `int puan = ${a};`,
              "{",
              `    int puan = ${b};`,
              '    std::cout << puan << "\\n";',
              "}",
              'std::cout << puan << "\\n";',
            ]),
            [`${b}`, `${a}`],
            [
              "İç blokta yeni bir puan tanımlanır ve dıştakini gizler.",
              "Blok bitince içteki yok olur; dıştaki puan hiç değişmemiştir.",
            ],
            [
              "İç bloktaki satır yeni bir değişken mi tanımlıyor, yoksa atama mı yapıyor?",
            ],
            [
              {
                output: [`${b}`, `${b}`],
                message:
                  "int puan = ... yeni bir değişken tanımlar; dıştaki puan'a atama yapmaz.",
              },
            ],
          );
        },
      },
      {
        name: "static sayaç",
        make: (r) => {
          const n = int(r, 2, 6);
          const st0 = r() < 0.6;
          return {
            kind: "predict",
            title: "static mi değil mi?",
            prompt: `Fonksiyon ${n} kez çağrıldıktan sonra son çağrının döndürdüğü son kaç olur?`,
            code: fprog(
              [
                "int say() {",
                `    ${st0 ? "static " : ""}int adet = 0;`,
                "    adet++;",
                "    return adet;",
                "}",
              ],
              [
                "int son = 0;",
                `for (int i = 0; i < ${n}; i++) {`,
                "    son = say();",
                "}",
              ],
            ),
            fields: [
              {
                key: "son",
                label: "son",
                answer: st0 ? n : 1,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { son: st0 ? 1 : n },
                message: st0
                  ? "static değişken yalnız ilk çağrıda başlatılır; değeri korunur."
                  : "static olmayan yerel değişken her çağrıda yeniden 0'dan başlar.",
              },
            ],
            hints: ["adet her çağrıda yeniden mi oluşuyor?"],
            solution: [
              st0
                ? `adet çağrılar arasında korunur: 1, 2, ..., ${n}.`
                : "adet her çağrıda 0'dan başlar; her çağrı 1 döndürür.",
            ],
          };
        },
      },
    ]),
    generator("orta-kapsam", 1, "Orta", [
      {
        name: "aynı ad farklı fonksiyon",
        make: (r) => {
          const a = int(r, 1, 9);
          const k = int(r, 2, 5);
          return output(
            "Yerel değişkenler bağımsızdır",
            fprog(
              [
                "void degistir() {",
                `    int sayi = ${a * 100};`,
                `    sayi += ${k};`,
                '    std::cout << "f: " << sayi << "\\n";',
                "}",
              ],
              [
                `int sayi = ${a};`,
                "degistir();",
                'std::cout << "main: " << sayi << "\\n";',
              ],
            ),
            [`f: ${a * 100 + k}`, `main: ${a}`],
            [
              "degistir içindeki sayi, main'deki sayi'dan tamamen ayrı bir değişkendir.",
            ],
            ["Aynı ad aynı değişken demek mi?"],
            [
              {
                output: [`f: ${a * 100 + k}`, `main: ${a * 100 + k}`],
                message:
                  "Fonksiyonun yerel değişkeni main'in değişkenine dokunmaz.",
              },
            ],
          );
        },
      },
      {
        name: "genel değişken",
        make: (r) => {
          const n = int(r, 2, 4);
          const k = int(r, 1, 5);
          return output(
            "Herkes değiştirebilir",
            fprog(
              [
                "int toplam = 0;",
                "",
                "void ekle(int x) {",
                "    toplam += x;",
                "}",
              ],
              [
                `for (int i = 1; i <= ${n}; i++) {`,
                `    ekle(i * ${k});`,
                "}",
                'std::cout << toplam << "\\n";',
              ],
            ),
            [`${(k * n * (n + 1)) / 2}`],
            [
              `toplam geneldir; her ekle çağrısı aynı değişkene ekler: ${Array.from({ length: n }, (_, i) => (i + 1) * k).join(" + ")}.`,
            ],
            ["toplam hangi kapsamda tanımlı?"],
          );
        },
      },
      {
        name: "yaşam süresi",
        make: (r) => {
          const q = pick<{ p: string; a: string; w: Record<string, string> }>(
            r,
            [
              {
                p: "Bir fonksiyonun static olmayan yerel değişkeni ne zaman yok olur?",
                a: "Fonksiyon her bittiğinde",
                w: {
                  "Program bittiğinde":
                    "Bu static ve genel değişkenler içindir.",
                  "Hiçbir zaman":
                    "Otomatik değişkenler bloklarının sonunda yok olur.",
                  "İlk çağrıdan sonra hiç":
                    "Her çağrıda yeniden oluşup yok olur.",
                },
              },
              {
                p: "static yerel bir değişken ne zaman başlatılır?",
                a: "Yalnız ilk çağrıda",
                w: {
                  "Her çağrıda":
                    "Bu, static olmayan yerel değişkenlerin davranışıdır.",
                  "Program hiç çağırmasa da main'den önce her zaman":
                    "Yerel static değişken kontrol akışı tanımına ilk ulaştığında başlatılır.",
                  "Fonksiyon bitince": "Başlatma girişte yapılır.",
                },
              },
              {
                p: "static yerel değişkene başka bir fonksiyondan adıyla erişilebilir mi?",
                a: "Hayır, kapsamı yine yalnız kendi fonksiyonudur",
                w: {
                  "Evet, static onu genel yapar":
                    "static yaşam süresini uzatır; kapsamı değiştirmez.",
                  "Yalnız main'den": "main'in de bu ada erişimi yoktur.",
                  "Evet, aynı adla tanımlanırsa":
                    "Aynı adla yeni bir değişken tanımlanır; ikisi farklıdır.",
                },
              },
            ],
          );
          return {
            kind: "choice",
            title: "Kapsam ve yaşam süresi",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Kapsam: nerede görülür? Yaşam süresi: ne zaman var?"],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("zor-kapsam", 1, "Zor", [
      {
        name: "katmanlı bloklar",
        make: (r) => {
          const a = int(r, 1, 9);
          const b = int(r, 10, 19);
          const c = int(r, 20, 29);
          return output(
            "Hangi x?",
            prog([
              `int x = ${a};`,
              "{",
              "    x = x + 1;",
              `    int x = ${b};`,
              "    {",
              "        x = x + 2;",
              '        std::cout << x << "\\n";',
              "    }",
              '    std::cout << x << "\\n";',
              "}",
              'std::cout << x << "\\n";',
              `x = ${c};`,
              'std::cout << x << "\\n";',
            ]),
            [`${b + 2}`, `${b + 2}`, `${a + 1}`, `${c}`],
            [
              `Blokta int x = ${b} tanımlanmadan önce x = x + 1 dıştaki x'i ${ek(a + 1, "e")} çıkarır.`,
              `Yeni x tanımlandıktan sonra iç bloktaki x = x + 2 yeni x'i ${ek(b + 2, "e")} çıkarır.`,
              `Blok bitince yeni x yok olur; dıştaki x ${a + 1}.`,
            ],
            [
              "Her satırda hangi x'in görüldüğünü belirle: tanımdan önce mi, sonra mı?",
            ],
          );
        },
      },
      {
        name: "static ve yerel birlikte",
        make: (r) => {
          const n = int(r, 2, 4);
          const out = Array.from({ length: n }, (_, i) => `${i + 1} ${1}`);
          return output(
            "İki sayaç",
            fprog(
              [
                "void cagri() {",
                "    static int kalici = 0;",
                "    int gecici = 0;",
                "    kalici++;",
                "    gecici++;",
                '    std::cout << kalici << " " << gecici << "\\n";',
                "}",
              ],
              [`for (int i = 0; i < ${n}; i++) {`, "    cagri();", "}"],
            ),
            out,
            [
              "kalici yalnız ilk çağrıda 0 yapılır ve artmaya devam eder.",
              "gecici her çağrıda 0'dan başlar; hep 1 yazılır.",
            ],
            ["Hangi değişken her çağrıda yeniden oluşuyor?"],
            [
              {
                output: Array.from(
                  { length: n },
                  (_, i) => `${i + 1} ${i + 1}`,
                ),
                message: "gecici static değildir; her çağrıda 0'dan başlar.",
              },
            ],
          );
        },
      },
      {
        name: "döngü sonrası değer",
        make: (r) => {
          const n = int(r, 3, 9);
          return {
            kind: "fill",
            title: "Sayacı dışarıda tut",
            prompt: `Döngüden sonra sayacın son değeri yazdırılmak isteniyor. Boşluğa döngüden önce yazılması gereken tanımı yaz (sayaç adı i, başlangıç 0).`,
            code: prog([
              "___",
              `for (i = 0; i < ${n}; i++) {`,
              "}",
              'std::cout << i << "\\n";',
            ]),
            accept: [
              ["int i = 0;", "int i{0};", "int i{};", "int i = {0};", "int i;"],
            ],
            answer: ["int i = 0;"],
            expected: [`${n}`],
            traps: [
              {
                blank: 0,
                values: ["for (int i = 0;"],
                message:
                  "Döngüden önce yalnız tanım yazılır; for satırı zaten var.",
              },
            ],
            hints: ["for satırı i'yi tanımlamıyor, yalnız değer atıyor."],
            solution: [
              `i döngüden önce tanımlandığı için kapsamı döngüyle bitmez; döngü i = ${n} olunca biter.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/scope", "Kapsam"),
    ref("language/storage_duration", "Yaşam süresi ve bağlantı"),
    core("I.2", "const olmayan genel değişkenlerden kaçın"),
  ],
};

/* ================= Ders: Aşırı yükleme ve varsayılan argüman ================= */

const OV_TRACE = fprog(
  [
    "int alan(int kenar) {",
    "    return kenar * kenar;",
    "}",
    "",
    "int alan(int en, int boy) {",
    "    return en * boy;",
    "}",
    "",
    "double alan(double yaricap) {",
    "    return 3.14 * yaricap * yaricap;",
    "}",
  ],
  [
    "int kare = alan(4);",
    "int dikdortgen = alan(3, 5);",
    "double daire = alan(2.0);",
    'std::cout << kare << " " << dikdortgen << " " << daire << "\\n";',
  ],
);

const asiriYukleme: LessonContent = {
  id: "cpp.c07-asiri-yukleme",
  topic: "cpp.C07.asiri-yukleme",
  why: "Aynı işi farklı türde ya da sayıda girdiyle yapan fonksiyonlara alanKare, alanDikdortgen, alanDaire gibi ayrı adlar vermek yerine C++ hepsine aynı adı vermeye izin verir. Derleyici çağrıdaki argümanlara bakarak doğru olanı seçer.",
  use: "Matematik kütüphanelerinde std::abs'in int ve double sürümleri, yazdırma fonksiyonlarının farklı türler için sürümleri ve isteğe bağlı ayarları (ör. KDV oranı) olan hesaplar aşırı yükleme ve varsayılan argümanla yazılır.",
  intro: [
    {
      heading: "Aynı ad, farklı parametreler",
      paragraphs: [
        "Aynı kapsamda aynı adlı birden çok fonksiyon, parametre listeleri farklıysa tanımlanabilir; buna aşırı yükleme (overloading) denir. Parametre sayısı ya da türleri farklı olmalıdır.",
        "Çağrıda derleyici argümanlara en iyi uyan sürümü derleme sırasında seçer. Adım adım izleme üç alan fonksiyonundan hangisinin çağrıldığını gösteriyor.",
      ],
      code: fprog(
        [
          "void yaz(int x) {",
          '    std::cout << "tamsayi " << x << "\\n";',
          "}",
          "",
          "void yaz(double x) {",
          '    std::cout << "ondalikli " << x << "\\n";',
          "}",
        ],
        ["yaz(5);", "yaz(2.5);"],
      ),
      output: ["tamsayi 5", "ondalikli 2.5"],
    },
    {
      heading: "Varsayılan argüman",
      paragraphs: [
        "Bir parametreye varsayılan değer verilebilir: double kdvli(double tutar, double oran = 0.20). Çağrıda o argüman verilmezse varsayılan değer kullanılır. Varsayılan değerli parametreler listenin sonunda olmalıdır.",
      ],
      code: fprog(
        [
          "double kdvli(double tutar, double oran = 0.20) {",
          "    return tutar * (1 + oran);",
          "}",
        ],
        ['std::cout << kdvli(100) << " " << kdvli(100, 0.10) << "\\n";'],
      ),
      output: ["120 110"],
    },
    {
      heading: "Seçim kuralları (giriş)",
      paragraphs: [
        "Derleyici önce türü birebir uyan sürümü arar. Yoksa küçük türlerin büyütülmesini (char → int, float → double: yükseltme) tercih eder; ondan sonra diğer dönüşümleri (int → double gibi) dener.",
        "Bu yüzden 'a' argümanı int ve double sürümlerinden int olanı seçer. Seçim çağrı anında, argümanların türüne göre yapılır; değerlerine göre değil.",
      ],
      code: fprog(
        [
          "void yaz(int) {",
          '    std::cout << "int\\n";',
          "}",
          "",
          "void yaz(double) {",
          '    std::cout << "double\\n";',
          "}",
        ],
        ["yaz('a');", "yaz(3.0f);", "yaz(7);"],
      ),
      output: ["int", "double", "int"],
    },
  ],
  details: [
    {
      heading: "Belirsiz çağrı",
      paragraphs: [
        "İki sürüm aynı derecede uyuyorsa derleyici seçim yapamaz ve belirsiz çağrı (ambiguous call) hatası verir. Örneğin f(long) ve f(double) varken f(5) çağrısı: 5 (int) her ikisine de bir dönüşümle uyar.",
      ],
      code: fprog(
        ["void f(long) {", "}", "", "void f(double) {", "}"],
        ["f(5);"],
      ),
      compileError: true,
    },
    {
      heading: "Yalnız dönüş türü farklıysa",
      paragraphs: [
        "int al() ve double al() gibi yalnız dönüş türü farklı iki fonksiyon tanımlanamaz; çağrıda derleyici hangisini istediğini anlayamaz. Aşırı yüklemeyi parametre listesi belirler.",
      ],
    },
    {
      heading: "Varsayılan argüman ve aşırı yükleme birlikte",
      paragraphs: [
        "void g(int a, int b = 0) ile void g(int a) birlikte tanımlanırsa g(1) çağrısı belirsiz olur. Varsayılan argüman bir anlamda gizli bir aşırı yüklemedir; ikisini aynı ad için karıştırmaktan kaçın.",
      ],
    },
  ],
  trace: {
    code: OV_TRACE,
    vars: ["kenar", "en", "boy", "yaricap", "kare", "dikdortgen", "daire"],
    steps: [
      st(
        null,
        {},
        [],
        "Üç alan fonksiyonu var: tek int, iki int ve tek double alan. Her çağrıda argümanlara uyan seçilecek.",
      ),
      st(
        at(OV_TRACE, "int alan(int kenar) {"),
        { kenar: "4" },
        [],
        "alan(4): tek bir int argüman → alan(int kenar) seçilir.",
      ),
      st(
        at(OV_TRACE, "return kenar * kenar;"),
        { kenar: "4" },
        [],
        "4 × 4 = 16 döndürülür.",
      ),
      st(at(OV_TRACE, "int kare = alan(4);"), { kare: "16" }, [], "kare = 16."),
      st(
        at(OV_TRACE, "int alan(int en, int boy) {"),
        { en: "3", boy: "5" },
        [],
        "alan(3, 5): iki argüman → iki parametreli sürüm.",
      ),
      st(
        at(OV_TRACE, "return en * boy;"),
        { en: "3", boy: "5" },
        [],
        "3 × 5 = 15.",
      ),
      st(
        at(OV_TRACE, "int dikdortgen = alan(3, 5);"),
        { kare: "16", dikdortgen: "15" },
        [],
        "dikdortgen = 15.",
      ),
      st(
        at(OV_TRACE, "double alan(double yaricap) {"),
        { yaricap: "2" },
        [],
        "alan(2.0): 2.0 bir double → double sürümü. (alan(2) yazılsaydı int sürümü seçilirdi.)",
      ),
      st(
        at(OV_TRACE, "return 3.14 * yaricap * yaricap;"),
        { yaricap: "2" },
        [],
        "3.14 × 2 × 2 = 12.56.",
      ),
      st(
        at(OV_TRACE, "double daire = alan(2.0);"),
        { kare: "16", dikdortgen: "15", daire: "12.56" },
        [],
        "daire = 12.56.",
      ),
      st(
        at(
          OV_TRACE,
          'std::cout << kare << " " << dikdortgen << " " << daire << "\\n";',
        ),
        { kare: "16", dikdortgen: "15", daire: "12.56" },
        ["16 15 12.56"],
        "Üç sonuç yazılır.",
      ),
    ],
  },
  terms: [
    {
      tr: "Aşırı yükleme",
      en: "function overloading",
      meaning: "Aynı adlı, parametre listesi farklı fonksiyonlar tanımlama.",
    },
    {
      tr: "Aşırı yükleme çözümü",
      en: "overload resolution",
      meaning: "Derleyicinin çağrıya en iyi uyan sürümü seçmesi.",
    },
    {
      tr: "Varsayılan argüman",
      en: "default argument",
      meaning: "Çağrıda verilmezse kullanılan parametre değeri.",
    },
    {
      tr: "Belirsiz çağrı",
      en: "ambiguous call",
      meaning: "Birden çok sürümün aynı derecede uyduğu, derlenmeyen çağrı.",
    },
  ],
  mistakes: [
    {
      mistake: "Yalnız dönüş türüyle aşırı yüklemek",
      why: "Dönüş türü sürüm seçiminde kullanılmaz; tanım derlenmez.",
      fix: "Parametre listesini farklılaştır ya da farklı ad ver.",
    },
    {
      mistake: "Varsayılan argümanı ortaya koymak",
      why: "void f(int a = 1, int b) derlenmez; varsayılanlar sondan başlar.",
      fix: "Varsayılan değerli parametreleri listenin sonuna taşı.",
    },
    {
      mistake: "Argümanın değerine göre seçim beklemek",
      why: "alan(2.0) ile alan(2) farklı sürümleri çağırır; değer aynı olsa da tür farklıdır.",
      fix: "İstenen sürüme uyan türde argüman ver.",
    },
  ],
  realWorld: [
    "Standart kütüphanedeki std::abs farklı sayı türleri için aşırı yüklenmiştir.",
    "Bir fatura programı kdvli(tutar) ile varsayılan oranı, kdvli(tutar, oran) ile özel oranı kullanır.",
    "Grafik kütüphaneleri ciz(nokta), ciz(cizgi), ciz(daire) gibi aynı adlı fonksiyonlar sunar.",
  ],
  exercises: [
    generator("kolay-yukleme", 1, "Kolay", [
      {
        name: "hangi sürüm",
        make: (r, first) => {
          const args = first
            ? ["5", "2.5", "'x'"]
            : Array.from({ length: 3 }, () =>
                pick(r, ["5", "2.5", "'x'", "-3", "0.0", "true"]),
              );
          const kind = (a: string) =>
            a.startsWith("'")
              ? "char"
              : a.includes(".")
                ? "double"
                : a === "true"
                  ? "int"
                  : "int";
          return output(
            "Hangisi çağrılır?",
            fprog(
              [
                "void goster(int) {",
                '    std::cout << "int\\n";',
                "}",
                "",
                "void goster(double) {",
                '    std::cout << "double\\n";',
                "}",
                "",
                "void goster(char) {",
                '    std::cout << "char\\n";',
                "}",
              ],
              args.map((a) => `goster(${a});`),
            ),
            args.map(kind),
            [
              "Her çağrıda argümanın türüne birebir uyan sürüm seçilir.",
              ...(args.includes("true")
                ? [
                    "true (bool) için birebir sürüm yok; bool'un int'e yükseltilmesi tercih edilir.",
                  ]
                : []),
            ],
            [
              "Tırnaklı tek karakter char, noktalı sayı double, noktasız sayı int'tir.",
            ],
          );
        },
      },
      {
        name: "varsayılan argüman",
        make: (r) => {
          const t = int(r, 1, 9) * 100;
          const d = pick(r, [10, 20]);
          const o = pick(r, [1, 8, 18]);
          const giveBoth = r() < 0.5;
          return {
            kind: "predict",
            title: "Verilmeyen argüman",
            prompt: "toplam kaç olur?",
            code: fprog(
              [
                `int vergili(int tutar, int yuzde = ${d}) {`,
                "    return tutar + tutar * yuzde / 100;",
                "}",
              ],
              [
                `int toplam = vergili(${t})${giveBoth ? ` + vergili(${t}, ${o})` : ""};`,
              ],
            ),
            fields: [
              {
                key: "toplam",
                label: "toplam",
                answer:
                  t +
                  (t * d) / 100 +
                  (giveBoth ? t + Math.trunc((t * o) / 100) : 0),
                format: "signed",
              },
            ],
            traps: [
              {
                values: {
                  toplam: t + (giveBoth ? t + Math.trunc((t * o) / 100) : 0),
                },
                message: `Argüman verilmeyince yuzde 0 değil, varsayılan değer ${d} olur.`,
              },
            ],
            hints: ["Hangi çağrıda yuzde verilmemiş?"],
            solution: [
              `vergili(${t}) = ${t} + ${(t * d) / 100} = ${t + (t * d) / 100}${giveBoth ? `; vergili(${t}, ${o}) = ${t + Math.trunc((t * o) / 100)}` : ""}.`,
            ],
          };
        },
      },
      {
        name: "geçerli aşırı yükleme",
        make: (r) => {
          const q = pick<{ a: string; w: Record<string, string> }>(r, [
            {
              a: "int topla(int a, int b); ve double topla(double a, double b);",
              w: {
                "int al(); ve double al();":
                  "Yalnız dönüş türü farklı; derlenmez.",
                "void f(int a = 1, int b); tek başına":
                  "Varsayılan argüman sonda olmalı.",
                "int kare(int x); ve int kare(int y);":
                  "Parametre adı farklı olsa da liste aynı (int); aynı fonksiyonun iki tanımı olur.",
              },
            },
            {
              a: "void yaz(int x); ve void yaz(int x, int y);",
              w: {
                "int kare(int x); ve long kare(int x);":
                  "Yalnız dönüş türü farklı.",
                "void yaz(int x); ve void yaz(int y);":
                  "Parametre türleri aynı; yalnız ad farklı.",
                "double alan(double r = 1, double h);":
                  "Varsayılan argümandan sonra varsayılansız parametre gelemez.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Hangisi geçerli?",
            prompt:
              "Aşağıdakilerden hangisi geçerli bir aşırı yükleme (ya da bildirim) örneğidir?",
            code: [],
            questions: [choice(r, "Seçenek", q.a, q.w)],
            hints: ["Parametre listeleri gerçekten farklı mı?"],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("orta-yukleme", 1, "Orta", [
      {
        name: "yükseltme",
        make: (r) => {
          const args = Array.from({ length: 3 }, () =>
            pick(r, ["'k'", "3.5f", "12", "7.0", "short(4)"]),
          );
          const kind = (a: string) =>
            a.endsWith("f") || a.includes(".") ? "double" : "int";
          return output(
            "En iyi uyan",
            fprog(
              [
                "void f(int) {",
                '    std::cout << "int\\n";',
                "}",
                "",
                "void f(double) {",
                '    std::cout << "double\\n";',
                "}",
              ],
              args.map((a) => `f(${a});`),
            ),
            args.map(kind),
            [
              "char ve short int'e yükseltilir; float double'a yükseltilir. Yükseltme, diğer dönüşümlerden önce tercih edilir.",
            ],
            ["3.5f bir float'tır."],
          );
        },
      },
      {
        name: "belirsiz mi",
        make: (r) => {
          const q = pick<{ p: string; a: string; w: Record<string, string> }>(
            r,
            [
              {
                p: "void f(long) ve void f(double) varken f(5) çağrısı ne olur?",
                a: "Belirsiz çağrı: derlenmez",
                w: {
                  "f(long) çağrılır":
                    "int → long da bir dönüşümdür; int → double ile aynı derecededir.",
                  "f(double) çağrılır":
                    "Hiçbiri daha iyi değildir; derleyici seçemez.",
                  "Çalışma sırasında rastgele biri seçilir":
                    "Seçim derleme sırasında yapılır.",
                },
              },
              {
                p: "void g(int) ve void g(double) varken g(5) çağrısı ne olur?",
                a: "g(int) çağrılır",
                w: {
                  "g(double) çağrılır":
                    "5 bir int'tir; birebir uyan sürüm vardır.",
                  "Belirsiz çağrı: derlenmez":
                    "Birebir uyum her dönüşümden iyidir.",
                  "İkisi de çağrılır": "Her çağrı tek bir sürümü çalıştırır.",
                },
              },
              {
                p: "void h(int a, int b = 0) ve void h(int a) varken h(1) çağrısı ne olur?",
                a: "Belirsiz çağrı: derlenmez",
                w: {
                  "h(int a) çağrılır":
                    "İki sürüm de tek argümanla aynı derecede uyar.",
                  "h(int a, int b = 0) çağrılır":
                    "Varsayılan argüman öncelik sağlamaz.",
                  "b = 0 ile ikisi birden çağrılır":
                    "Her çağrı tek bir sürümü çalıştırır.",
                },
              },
            ],
          );
          return {
            kind: "choice",
            title: "Seçim yapılabilir mi?",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Sonuç", q.a, q.w)],
            hints: ["Birebir uyan var mı? Yoksa dönüşümler aynı derecede mi?"],
            solution: [q.a],
          };
        },
      },
      {
        name: "varsayılanı tamamla",
        make: (r) => {
          const d = pick(r, [2, 3]);
          const x = int(r, 2, 6);
          return {
            kind: "fill",
            title: "Varsayılan üs",
            prompt: `us parametresine ${d} varsayılan değerini ver; kuvvet(${x}) çağrısı ${ek(x, "in")} ${d}. kuvvetini döndürsün.`,
            code: fprog(
              [
                "int kuvvet(int taban, ___) {",
                "    int s = 1;",
                "    for (int i = 0; i < us; i++) {",
                "        s *= taban;",
                "    }",
                "    return s;",
                "}",
              ],
              [`std::cout << kuvvet(${x}) << " " << kuvvet(${x}, 1) << "\\n";`],
            ),
            accept: [[`int us = ${d}`, `int us=${d}`]],
            answer: [`int us = ${d}`],
            expected: [`${x ** d} ${x}`],
            traps: [
              {
                blank: 0,
                values: ["int us"],
                message:
                  "Varsayılan değer verilmezse kuvvet(x) çağrısı tek argümanla derlenmez.",
              },
            ],
            hints: ["parametre = değer"],
            solution: [
              `int us = ${d}: kuvvet(${x}) = ${x ** d}, kuvvet(${x}, 1) = ${x}.`,
            ],
          };
        },
      },
    ]),
    generator("zor-yukleme", 1, "Zor", [
      {
        name: "değer değil tür",
        make: (r) => {
          const v = int(r, 2, 6);
          return output(
            "Aynı değer, farklı tür",
            fprog(
              [
                "int yarim(int x) {",
                "    return x / 2;",
                "}",
                "",
                "double yarim(double x) {",
                "    return x / 2;",
                "}",
              ],
              [
                `std::cout << yarim(${v * 2 + 1}) << " " << yarim(${v * 2 + 1}.0) << "\\n";`,
              ],
            ),
            [`${v} ${v + 0.5}`],
            [
              `yarim(${v * 2 + 1}) int sürümünü seçer: tam sayı bölmesi ${v}.`,
              `yarim(${v * 2 + 1}.0) double sürümünü seçer: ${v + 0.5}.`,
            ],
            ["Seçimi argümanın türü belirler."],
            [
              {
                output: [`${v + 0.5} ${v + 0.5}`],
                message:
                  "Noktasız sayı int'tir; int sürümü tam sayı bölmesi yapar.",
              },
            ],
          );
        },
      },
      {
        name: "toplam fiyat",
        make: (r) => {
          const a = int(r, 1, 9) * 10;
          const n = int(r, 2, 5);
          const p = int(r, 1, 9) * 10;
          return {
            kind: "predict",
            title: "Aşırı yüklenmiş hesap",
            prompt: "toplam kaç olur?",
            code: fprog(
              [
                "int fiyat(int birim) {",
                "    return birim;",
                "}",
                "",
                "int fiyat(int birim, int adet) {",
                "    return birim * adet;",
                "}",
              ],
              [`int toplam = fiyat(${a}) + fiyat(${p}, ${n});`],
            ),
            fields: [
              {
                key: "toplam",
                label: "toplam",
                answer: a + p * n,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { toplam: a * n + p * n },
                message:
                  "Tek argümanlı çağrı tek parametreli sürümü seçer; adetle çarpılmaz.",
              },
            ],
            hints: ["Her çağrının argüman sayısına bak."],
            solution: [
              `fiyat(${a}) = ${a}; fiyat(${p}, ${n}) = ${p * n}; toplam ${a + p * n}.`,
            ],
          };
        },
      },
      {
        name: "çoklu varsayılan",
        make: (r) => {
          const calls = [
            { c: "ciz()", out: "5 * 1" },
            { c: "ciz(3)", out: "3 * 1" },
            { c: "ciz(2, '#')", out: "2 # 1" },
            { c: "ciz(4, '+', 2)", out: "4 + 2" },
          ];
          const pickC = [pick(r, calls), pick(r, calls), pick(r, calls)];
          return output(
            "Birden çok varsayılan",
            fprog(
              [
                "void ciz(int adet = 5, char isaret = '*', int kalinlik = 1) {",
                '    std::cout << adet << " " << isaret << " " << kalinlik << "\\n";',
                "}",
              ],
              pickC.map((x) => `${x.c};`),
            ),
            pickC.map((x) => x.out),
            [
              "Verilen argümanlar soldan sağa parametreleri doldurur; kalanlar varsayılan değerini alır.",
            ],
            ["Ortadaki parametreyi atlayıp sonuncuyu vermek mümkün mü?"],
          );
        },
      },
    ]),
  ],
  sources: [
    ref("language/overload_resolution", "Aşırı yükleme çözümü"),
    ref("language/default_arguments", "Varsayılan argümanlar"),
    iso("[over.match]", "Aşırı yükleme çözümü"),
  ],
};

/* ================= Ders: Özyineleme ================= */

const REC_TRACE = fprog(
  [
    "int fakt(int n) {",
    "    if (n <= 1) {",
    "        return 1;",
    "    }",
    "    return n * fakt(n - 1);",
    "}",
  ],
  ["int s = fakt(3);", 'std::cout << s << "\\n";'],
);

const ozyineleme: LessonContent = {
  id: "cpp.c07-ozyineleme",
  topic: "cpp.C07.ozyineleme",
  why: "Bazı problemler kendilerinin daha küçük bir kopyasını içerir: 5! = 5 × 4!, bir klasörün boyutu = dosyaları + alt klasörlerinin boyutu. Özyineleme, bir fonksiyonun kendini daha küçük bir girdiyle çağırarak böyle problemleri doğal biçimde çözmesidir.",
  use: "Klasör ağaçlarını dolaşmak, matematiksel tanımları (faktöriyel, Fibonacci) koda dökmek, sıralama algoritmaları (birleştirme sıralaması) ve oyunlarda olası hamleleri aramak özyinelemeyle yapılır.",
  intro: [
    {
      heading: "Temel durum ve özyinelemeli adım",
      paragraphs: [
        "Özyinelemeli (recursive) bir fonksiyonun iki parçası vardır. Temel durum (base case): cevabın doğrudan bilindiği, kendini çağırmadan biten durum (1! = 1). Özyinelemeli adım: problemi küçültüp fonksiyonu yeniden çağıran durum (n! = n × (n - 1)!).",
        "Her çağrı temel duruma biraz daha yaklaşmalıdır; yoksa çağrılar hiç bitmez.",
      ],
      code: fprog(
        [
          "int topla(int n) {",
          "    if (n == 0) {",
          "        return 0;",
          "    }",
          "    return n + topla(n - 1);",
          "}",
        ],
        ['std::cout << topla(4) << "\\n";'],
      ),
      output: ["10"],
    },
    {
      heading: "Çağrı yığını",
      paragraphs: [
        "Her çağrının kendi parametreleri ve yerel değişkenleri vardır. Çağrılar yarım kaldıkça üst üste birikir; buna çağrı yığını (call stack) denir. fakt(3), fakt(2)'nin sonucunu bekler; fakt(2) de fakt(1)'i bekler. Temel durum dönünce bekleyen çağrılar sondan başa doğru tamamlanır.",
        "Adım adım izleme, fakt(3) çağrısında n'nin her seviyedeki değerini ve dönüşlerin sırasını gösteriyor.",
      ],
      table: {
        head: ["Yığın (üstte en yeni)", "Bekleyen işlem"],
        rows: [
          ["fakt(1)", "Temel durum: 1 döndürür"],
          ["fakt(2)", "2 × fakt(1) bekliyor"],
          ["fakt(3)", "3 × fakt(2) bekliyor"],
          ["main", "s = fakt(3) bekliyor"],
        ],
      },
    },
    {
      heading: "Yazdırma sırası",
      paragraphs: [
        "Yazdırma çağrıdan önce yapılırsa değerler iniş sırasıyla, çağrıdan sonra yapılırsa dönüş sırasıyla (ters) görünür.",
      ],
      code: fprog(
        [
          "void say(int n) {",
          "    if (n == 0) {",
          "        return;",
          "    }",
          '    std::cout << "in " << n << "\\n";',
          "    say(n - 1);",
          '    std::cout << "out " << n << "\\n";',
          "}",
        ],
        ["say(2);"],
      ),
      output: ["in 2", "in 1", "out 1", "out 2"],
    },
  ],
  details: [
    {
      heading: "Yığın taşması",
      paragraphs: [
        "Temel durum yoksa ya da hiç ulaşılamıyorsa çağrılar sonsuza dek birikir. Çağrı yığını sınırlı büyüklüktedir (Windows'ta varsayılan 1 MB); dolunca program yığın taşmasıyla (stack overflow) çöker. Aşağıdaki parça bilerek hatalıdır ve çalıştırılmaz.",
      ],
      code: [
        "int hatali(int n) {",
        "    return n + hatali(n - 1);   // HATALI: temel durum yok",
        "}",
      ],
    },
    {
      heading: "Döngüyle karşılaştırma",
      paragraphs: [
        "Her özyinelemeli çözüm bir döngüyle de yazılabilir. Döngü genellikle daha az bellek kullanır ve daha hızlıdır; özyineleme ise ağaç biçimli problemlerde çok daha anlaşılır olabilir.",
        "Fibonacci'nin doğrudan özyinelemeli yazımı aynı değerleri defalarca hesaplar: fib(30) bir milyondan fazla çağrı yapar. Böyle durumlarda döngü ya da önceki sonuçları saklamak gerekir.",
      ],
      table: {
        head: ["", "Döngü", "Özyineleme"],
        rows: [
          ["Bellek", "Sabit", "Her seviye için yığında yer"],
          ["Uygun problemler", "Düz tekrarlar", "Ağaçlar, böl-ve-yönet"],
          ["Risk", "Sonsuz döngü", "Yığın taşması"],
        ],
      },
    },
  ],
  trace: {
    code: REC_TRACE,
    vars: ["n", "s"],
    steps: [
      st(
        null,
        {},
        [],
        "fakt(3) = 3 × 2 × 1 hesaplanacak. Her çağrının kendi n'si vardır.",
      ),
      st(
        at(REC_TRACE, "int fakt(int n) {"),
        { n: "3" },
        [],
        "main fakt(3)'ü çağırır. Yığın: main → fakt(n=3).",
      ),
      st(
        at(REC_TRACE, "if (n <= 1) {"),
        { n: "3" },
        [],
        "3 <= 1 yanlış: temel durum değil.",
      ),
      st(
        at(REC_TRACE, "int fakt(int n) {"),
        { n: "2" },
        [],
        "return 3 * fakt(2): çarpmadan önce fakt(2) hesaplanmalı. Yeni bir çağrı açılır; bu çağrıda n = 2. Önceki çağrının n'si (3) yığında bekliyor.",
      ),
      st(at(REC_TRACE, "if (n <= 1) {"), { n: "2" }, [], "2 <= 1 yanlış."),
      st(
        at(REC_TRACE, "int fakt(int n) {"),
        { n: "1" },
        [],
        "fakt(1) çağrılır. Yığın: main → fakt(3) → fakt(2) → fakt(1).",
      ),
      st(
        at(REC_TRACE, "if (n <= 1) {"),
        { n: "1" },
        [],
        "1 <= 1 doğru: temel durum.",
      ),
      st(
        at(REC_TRACE, "return 1;"),
        { n: "1" },
        [],
        "fakt(1) 1 döndürür ve yığından çıkar.",
      ),
      st(
        at(REC_TRACE, "return n * fakt(n - 1);"),
        { n: "2" },
        [],
        "fakt(2) kaldığı yerden sürer: 2 × 1 = 2 döndürür.",
      ),
      st(
        at(REC_TRACE, "return n * fakt(n - 1);"),
        { n: "3" },
        [],
        "fakt(3) sürer: 3 × 2 = 6 döndürür.",
      ),
      st(
        at(REC_TRACE, "int s = fakt(3);"),
        { s: "6" },
        [],
        "main'e dönülür: s = 6.",
      ),
      st(
        at(REC_TRACE, 'std::cout << s << "\\n";'),
        { s: "6" },
        ["6"],
        "Sonuç yazılır. Toplam 3 çağrı yapıldı.",
      ),
    ],
  },
  terms: [
    {
      tr: "Özyineleme",
      en: "recursion",
      meaning: "Bir fonksiyonun kendini çağırması.",
    },
    {
      tr: "Temel durum",
      en: "base case",
      meaning: "Özyinelemeyi durduran, cevabı doğrudan veren durum.",
    },
    {
      tr: "Çağrı yığını",
      en: "call stack",
      meaning: "Bitmemiş çağrıların üst üste tutulduğu bellek bölgesi.",
    },
    {
      tr: "Yığın taşması",
      en: "stack overflow",
      meaning: "Çağrı yığınının dolup programın çökmesi.",
    },
  ],
  mistakes: [
    {
      mistake: "Temel durumu unutmak",
      why: "Fonksiyon kendini sonsuza dek çağırır ve yığın taşar.",
      fix: "Önce temel durumu yaz, sonra özyinelemeli adımı.",
    },
    {
      mistake: "Problemi küçültmemek",
      why: "f(n) içinde f(n) çağırmak temel duruma hiç yaklaşmaz.",
      fix: "Her çağrıda argümanın temel duruma doğru değiştiğini denetle (n - 1 gibi).",
    },
    {
      mistake: "Temel durumu atlayan adım",
      why: "Temel durum n == 0 iken adım n - 2 ise tek sayılar 0'ı atlar.",
      fix: "Temel durumu n <= 0 gibi bir aralıkla yaz.",
    },
    {
      mistake: "Özyinelemeli çağrının sonucunu kullanmamak",
      why: "return n * fakt(n - 1) yerine fakt(n - 1); yazmak hesaplanan değeri kaybeder.",
      fix: "Alt çağrının sonucunu ifadede kullan ve döndür.",
    },
  ],
  realWorld: [
    "Dosya yöneticileri bir klasörün toplam boyutunu alt klasörlerine özyinelemeli inerek hesaplar.",
    "Satranç programları olası hamle ağacını özyinelemeli arar.",
    "Derleyiciler iç içe parantezli ifadeleri özyinelemeli çözümlerler.",
  ],
  exercises: [
    generator("kolay-ozyineleme", 1, "Kolay", [
      {
        name: "toplam",
        make: (r, first) => {
          const n = first ? 4 : int(r, 2, 8);
          const mul = !first && r() < 0.4;
          const ans = mul
            ? Array.from({ length: n }, (_, i) => i + 1).reduce(
                (a, b) => a * b,
                1,
              )
            : (n * (n + 1)) / 2;
          return {
            kind: "predict",
            title: "Özyinelemeli hesap",
            prompt: "s kaç olur?",
            code: fprog(
              [
                "int f(int n) {",
                "    if (n == 1) {",
                "        return 1;",
                "    }",
                `    return n ${mul ? "*" : "+"} f(n - 1);`,
                "}",
              ],
              [`int s = f(${n});`],
            ),
            fields: [{ key: "s", label: "s", answer: ans, format: "signed" }],
            traps: [],
            hints: ["f(1)'den başlayarak yukarı doğru hesapla."],
            solution: [
              `f(${n}) = ${Array.from({ length: n }, (_, i) => n - i).join(mul ? " × " : " + ")} = ${ans}.`,
            ],
          };
        },
      },
      {
        name: "geri sayım",
        make: (r) => {
          const n = int(r, 2, 5);
          return output(
            "Önce yaz, sonra çağır",
            fprog(
              [
                "void geri(int n) {",
                "    if (n == 0) {",
                '        std::cout << "Basla!\\n";',
                "        return;",
                "    }",
                '    std::cout << n << "\\n";',
                "    geri(n - 1);",
                "}",
              ],
              [`geri(${n});`],
            ),
            [...Array.from({ length: n }, (_, i) => `${n - i}`), "Basla!"],
            [
              "Her çağrı önce kendi n'sini yazar, sonra bir küçüğünü çağırır.",
              "n = 0 temel durumdur.",
            ],
            ["Yazdırma çağrıdan önce mi sonra mı?"],
          );
        },
      },
      {
        name: "temel durum",
        make: (r) => {
          const q = pick<{ p: string; a: string; w: Record<string, string> }>(
            r,
            [
              {
                p: "Temel durumu olmayan özyinelemeli fonksiyon çağrılınca genellikle ne olur?",
                a: "Çağrılar birikir ve yığın taşmasıyla program çöker",
                w: {
                  "Derleyici hata verir":
                    "Derleyici genellikle bunu yakalamaz; sorun çalışırken çıkar.",
                  "Fonksiyon 0 döndürür": "Fonksiyon hiç dönmez.",
                  "Sonsuz döngü gibi sonsuza dek bekler":
                    "Her çağrı bellekte yer kaplar; yığın kısa sürede dolar.",
                },
              },
              {
                p: "int f(int n) { if (n == 0) return 0; return f(n - 2); } için f(5) ne olur?",
                a: "n 5, 3, 1, -1... diye gider; temel duruma ulaşamaz",
                w: {
                  "0 döndürür": "5'ten ikişer inerek 0'a uğranmaz.",
                  Derlenmez: "Kod derlenir.",
                  "5 döndürür": "Fonksiyon hiç dönmez.",
                },
              },
            ],
          );
          return {
            kind: "choice",
            title: "Temel durum",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Her çağrı temel duruma yaklaşıyor mu?"],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("orta-ozyineleme", 1, "Orta", [
      {
        name: "dönüşte yaz",
        make: (r) => {
          const n = int(r, 2, 5);
          return output(
            "Çağrıdan sonra yaz",
            fprog(
              [
                "void yaz(int n) {",
                "    if (n == 0) {",
                "        return;",
                "    }",
                "    yaz(n - 1);",
                '    std::cout << n << "\\n";',
                "}",
              ],
              [`yaz(${n});`],
            ),
            Array.from({ length: n }, (_, i) => `${i + 1}`),
            [
              "Her çağrı önce küçüğünü çağırır; yazdırma, alt çağrılar bitip dönerken yapılır.",
              "İlk yazan en derindeki çağrıdır (n = 1).",
            ],
            ["Hangi çağrı ilk kez cout satırına ulaşır?"],
            [
              {
                output: Array.from({ length: n }, (_, i) => `${n - i}`),
                message:
                  "Yazdırma özyinelemeli çağrıdan sonra; değerler dönüş sırasıyla (küçükten büyüğe) görünür.",
              },
            ],
          );
        },
      },
      {
        name: "kuvvet",
        make: (r) => {
          const b = int(r, 2, 5);
          const e = int(r, 0, 5);
          return {
            kind: "predict",
            title: "Özyinelemeli kuvvet",
            prompt: "p kaç olur?",
            code: fprog(
              [
                "int us(int taban, int n) {",
                "    if (n == 0) {",
                "        return 1;",
                "    }",
                "    return taban * us(taban, n - 1);",
                "}",
              ],
              [`int p = us(${b}, ${e});`],
            ),
            fields: [
              { key: "p", label: "p", answer: b ** e, format: "signed" },
            ],
            traps:
              e === 0
                ? [
                    {
                      values: { p: 0 },
                      message: "Temel durum n = 0 için 1 döndürür.",
                    },
                  ]
                : [
                    {
                      values: { p: b * e },
                      message: "Taban üs kadar kez kendisiyle çarpılır.",
                    },
                  ],
            hints: ["us(taban, 0) = 1."],
            solution: [
              e === 0
                ? "n = 0: doğrudan 1."
                : `${Array(e).fill(b).join(" × ")} × 1 = ${b ** e}.`,
            ],
          };
        },
      },
      {
        name: "basamak toplamı",
        make: (r) => {
          const n = int(r, 10, 99999);
          const s = String(n)
            .split("")
            .reduce((a, c) => a + Number(c), 0);
          return {
            kind: "predict",
            title: "Basamakları topla",
            prompt: "t kaç olur?",
            code: fprog(
              [
                "int bt(int n) {",
                "    if (n < 10) {",
                "        return n;",
                "    }",
                "    return n % 10 + bt(n / 10);",
                "}",
              ],
              [`int t = bt(${n});`],
            ),
            fields: [{ key: "t", label: "t", answer: s, format: "signed" }],
            traps: [],
            hints: ["Son basamak + kalan sayının basamak toplamı."],
            solution: [`${String(n).split("").reverse().join(" + ")} = ${s}.`],
          };
        },
      },
    ]),
    generator("zor-ozyineleme", 1, "Zor", [
      {
        name: "çağrı sayısı",
        make: (r) => {
          const n = int(r, 2, 7);
          const fib = (k: number): [number, number] => {
            if (k <= 1) return [k, 1];
            const [a, ca] = fib(k - 1);
            const [b, cb] = fib(k - 2);
            return [a + b, ca + cb + 1];
          };
          const [v, calls] = fib(n);
          return {
            kind: "predict",
            title: "Kaç çağrı?",
            prompt: `f(${n}) çağrıldığında sonuc ve toplam çağrı sayısı (sayac) kaç olur?`,
            code: fprog(
              [
                "int sayac = 0;",
                "",
                "int f(int n) {",
                "    sayac++;",
                "    if (n <= 1) {",
                "        return n;",
                "    }",
                "    return f(n - 1) + f(n - 2);",
                "}",
              ],
              [`int sonuc = f(${n});`],
            ),
            fields: [
              { key: "sonuc", label: "sonuc", answer: v, format: "signed" },
              { key: "sayac", label: "sayac", answer: calls, format: "signed" },
            ],
            traps: [{ values: { sayac: n } }].map((t) => ({
              ...t,
              message:
                "Her çağrı iki çağrı daha açar; aynı değerler tekrar tekrar hesaplanır.",
            })),
            hints: ["Çağrı ağacını çiz: f(n) → f(n-1) ve f(n-2)."],
            solution: [
              `f(${n}) = ${v}. Ağaçtaki her düğüm bir çağrıdır: ${calls} çağrı.`,
              "Bu büyüme yüzünden doğrudan özyinelemeli Fibonacci büyük n için çok yavaştır.",
            ],
          };
        },
      },
      {
        name: "ters metin",
        make: (r) => {
          const w = pick(r, ["kod", "deniz", "araba", "C++", "yigin"]);
          return output(
            "Özyinelemeli ters çevirme",
            fprog(
              [
                "void ters(const std::string& s, std::size_t i) {",
                "    if (i == s.size()) {",
                "        return;",
                "    }",
                "    ters(s, i + 1);",
                "    std::cout << s[i];",
                "}",
              ],
              [`ters("${w}", 0);`, 'std::cout << "\\n";'],
              ["#include <iostream>", "#include <string>"],
            ),
            [[...w].reverse().join("")],
            [
              "Her çağrı önce metnin kalanını yazdırır, sonra kendi karakterini.",
              "En derin çağrı son karakteri ilk yazar.",
            ],
            ["Yazdırma çağrıdan sonra."],
            [
              {
                output: [w],
                message:
                  "Karakter, özyinelemeli çağrı döndükten sonra yazılır; sıra tersine döner.",
              },
            ],
          );
        },
      },
      {
        name: "ikili gösterim",
        make: (r) => {
          const n = int(r, 1, 63);
          return output(
            "Sayıyı ikiliye çevir",
            fprog(
              [
                "void ikili(int n) {",
                "    if (n >= 2) {",
                "        ikili(n / 2);",
                "    }",
                "    std::cout << n % 2;",
                "}",
              ],
              [`ikili(${n});`, 'std::cout << "\\n";'],
            ),
            [n.toString(2)],
            [
              `${n} sürekli 2'ye bölünür; kalanlar dönüşte yazıldığı için en anlamlı bit önce çıkar.`,
            ],
            ["Son yazılan rakam hangi çağrıya ait?"],
            [
              {
                output: [[...n.toString(2)].reverse().join("")],
                message:
                  "Kalan, özyinelemeli çağrıdan sonra yazılır; ilk bölümün kalanı en sonda görünür.",
              },
            ],
          );
        },
      },
    ]),
  ],
  labLater: [
    "Temel durumu olmayan bir fonksiyonu hata ayıklayıcıda çalıştırıp çağrı yığınının büyümesini izle.",
  ],
  sources: [
    ref("language/functions", "Fonksiyonlar"),
    ref("language/return", "return deyimi"),
    core("ES.5", "Kapsamları küçük tut (ilgili ilke)"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [fonksiyonTemel.id]: fonksiyonTemel,
  [parametreDonus.id]: parametreDonus,
  [kapsam.id]: kapsam,
  [asiriYukleme.id]: asiriYukleme,
  [ozyineleme.id]: ozyineleme,
  [adAlanlari.id]: adAlanlari,
};
