/**
 * Müfredat karşılaştırmasında eksik çıkan üç C++ dersi (0137): ad alanları (C07), öncelikli kuyruk
 * (C16) ve fonksiyon nesneleri (C17). Kendi modüllerinin LESSONS kayıtlarına eklenirler. Her program
 * tools/egitim/cpp-dogrula.mjs ile gerçek derleyicide sınanır.
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import { at, concept, core, fprog, outEx, prog, ref, st } from "./common.ts";

/* ================= Ders: ad alanları ================= */

const AD = [
  "namespace kargo {",
  "int ucret(int kg) { return 40 + kg * 5; }",
  "}",
  "",
  "namespace fatura {",
  "int ucret(int adet) { return adet * 12; }",
  "}",
];
const AD_TRACE = fprog(AD, [
  "int a = kargo::ucret(4);",
  "int b = fatura::ucret(4);",
  'std::cout << a << " " << b << "\\n";',
]);

export const adAlanlari: LessonContent = {
  id: "cpp.c07-ad-alanlari",
  topic: "cpp.C07.ad-alanlari",
  why: "Program büyüdükçe aynı adı iki kişi ayrı işler için kullanır: kargo bölümü de fatura bölümü de fonksiyonuna ucret demek ister. Adları uzatmak yerine her bölüme kendi ad alanını verirsin. Baştan beri yazdığın std:: da böyle bir ad alanıdır.",
  use: "Standart kütüphanenin bütün adları std içindedir. Büyük kütüphaneler ve ekipler, adları başkalarınınkiyle karışmasın diye kodlarını kendi ad alanına koyar.",
  intro: [
    {
      heading: "Ad alanı (namespace)",
      paragraphs: [
        "Aynı sınıfta iki Deniz varsa birini soyadıyla çağırırsın. Ad alanı da adlara böyle bir soyadı verir. namespace kargo { ... } içine yazılan ucret fonksiyonunun dışarıdan tam adı kargo::ucret olur.",
        ":: işaretine kapsam çözümleme işleci denir. Solundaki ad alanına bakılır, sağındaki ad orada aranır. Adım adım izlemede aynı adlı iki fonksiyon yan yana duruyor ve hiç karışmıyor.",
      ],
    },
    {
      heading: "using ile kısaltmak",
      paragraphs: [
        "using kargo::ucret; yazınca yalnız bu tek ad, bulunduğun blokta kısa hâliyle kullanılabilir. using namespace kargo; ise ad alanındaki bütün adları açar.",
        "İlki güvenlidir, çünkü hangi adı aldığın bellidir. İkincisi küçük bir denemede iş görür; iki ad alanını birden açarsan aynı adlar çakışabilir.",
      ],
      code: fprog(AD, [
        "using fatura::ucret;",
        'std::cout << ucret(2) << " " << kargo::ucret(2) << "\\n";',
      ]),
      output: ["24 50"],
    },
  ],
  details: [
    {
      heading: "Belirsiz çağrı derlenmez",
      paragraphs: [
        "Aşağıda iki ad alanı da açılmış ve ikisinde de aynı parametreyi alan ucret var. Derleyici hangisini istediğini bilemez; tahmin etmek yerine “belirsiz çağrı” (ambiguous) diye durur. Çözüm, tam adı yazmaktır.",
      ],
      code: fprog(AD, [
        "using namespace kargo;",
        "using namespace fatura;",
        'std::cout << ucret(3) << "\\n";',
      ]),
      compileError: true,
    },
    {
      heading: "Başlık dosyasında using namespace yazma",
      paragraphs: [
        "Başlık dosyasını ekleyen her dosya, içindeki using namespace satırını da almış olur. O dosyanın yazarı fark etmeden bütün adlar açılır ve bambaşka bir yerde belirsiz çağrı hatası çıkar. Bu yüzden başlıklarda tam ad yazılır.",
        "Derslerde std:: yazmamızın nedeni de budur: ad uzar ama nereden geldiği her satırda görünür.",
      ],
    },
    {
      heading: "İç içe ve adsız ad alanları",
      paragraphs: [
        "Ad alanları iç içe olabilir. C++17’den beri namespace magaza::stok { ... } diye tek satırda yazılır; içindeki ad magaza::stok::adet olur. Uzun bir ada namespace ms = magaza::stok; ile kısa bir takma ad verilebilir.",
        "Adı olmayan namespace { ... } bloğundaki adlar yalnız o kaynak dosyada görünür. Başka dosyada aynı adlı bir yardımcı fonksiyon olsa da bağlama sırasında çakışmazlar.",
      ],
      code: fprog(
        [
          "namespace magaza::stok {",
          "int adet = 5;",
          "}",
          "",
          "namespace {",
          "int ikiKat(int x) { return x * 2; }",
          "}",
          "",
          "namespace ms = magaza::stok;",
        ],
        [
          "ms::adet += 3;",
          'std::cout << magaza::stok::adet << " " << ikiKat(ms::adet) << "\\n";',
        ],
      ),
      output: ["8 16"],
    },
  ],
  trace: {
    code: AD_TRACE,
    vars: ["a", "b"],
    steps: [
      st(
        null,
        {},
        [],
        "İki ad alanında da ucret adlı bir fonksiyon var. Tam adları farklı: kargo::ucret ve fatura::ucret.",
      ),
      st(
        at(AD_TRACE, "int a = kargo::ucret(4);"),
        { a: "60" },
        [],
        "kargo içindeki ucret çağrıldı: 40 + 4 × 5 = 60.",
      ),
      st(
        at(AD_TRACE, "int b = fatura::ucret(4);"),
        { a: "60", b: "48" },
        [],
        "Bu kez fatura içindeki ucret çağrıldı: 4 × 12 = 48.",
      ),
      st(
        at(AD_TRACE, 'std::cout << a << " " << b << "\\n";'),
        { a: "60", b: "48" },
        ["60 48"],
        "Aynı ad, iki ayrı iş. std::cout da std ad alanındaki cout nesnesidir.",
      ),
    ],
  },
  terms: [
    {
      tr: "Ad alanı",
      en: "namespace",
      meaning: "Adları gruplayan ve çakışmalarını önleyen adlandırılmış bölge.",
    },
    {
      tr: "Kapsam çözümleme işleci",
      en: "scope resolution operator",
      meaning: ":: işareti; sağındaki adın hangi alanda aranacağını söyler.",
    },
    {
      tr: "using bildirimi",
      en: "using declaration",
      meaning:
        "Bir ad alanındaki tek bir adı bulunduğun kapsamda kısa kullanmayı sağlayan satır.",
    },
    {
      tr: "Belirsiz çağrı",
      en: "ambiguous call",
      meaning:
        "Birden çok aday eşit derecede uygun olduğu için derlenmeyen çağrı.",
    },
  ],
  mistakes: [
    {
      mistake: "Başlık dosyasına using namespace std; yazmak",
      why: "Başlığı ekleyen her dosyada std içindeki bütün adlar açılır ve çakışma başka yerde ortaya çıkar.",
      fix: "Başlıkta std::string gibi tam adı yaz.",
    },
    {
      mistake: "using namespace yazınca kopya oluştuğunu sanmak",
      why: "Bu satır kod üretmez; yalnız adların nasıl aranacağını değiştirir.",
      fix: "Hız kaygısıyla değil, okunurluğa bakarak karar ver.",
    },
    {
      mistake: "Ad alanı kapanışına ; gerekir sanmak",
      why: "İleride göreceğin struct tanımı ; ile biter, ad alanı bitmez.",
      fix: "Yalnız } yaz; büyük bloklarda yanına hangi ad alanının kapandığını yorumla belirt.",
    },
  ],
  realWorld: [
    "Google Test testing, Boost ise boost ad alanını kullanır; aynı programda ikisi birlikte sorunsuz yaşar.",
    "Şirketler kodlarını çoğu zaman sirket::urun::modul biçiminde iç içe ad alanlarına ayırır.",
  ],
  exercises: [
    generator("kolay-adalani", 1, "Kolay", [
      {
        name: "iki ucret",
        make: (r) => {
          const n = int(r, 2, 9);
          const once = pick(r, ["kargo", "fatura"]);
          const f = (ad: string) => (ad === "kargo" ? 40 + n * 5 : n * 12);
          const diger = once === "kargo" ? "fatura" : "kargo";
          return outEx(
            "Hangi ucret?",
            fprog(AD, [
              `std::cout << ${once}::ucret(${n}) << " " << ${diger}::ucret(${n}) << "\\n";`,
            ]),
            [`${f(once)} ${f(diger)}`],
            [
              `kargo::ucret(${n}) = 40 + ${n} × 5 = ${f("kargo")}.`,
              `fatura::ucret(${n}) = ${n} × 12 = ${f("fatura")}.`,
            ],
            [":: işaretinin solundaki ada bak, o bloktaki gövdeyi kullan."],
            [
              {
                output: [`${f(diger)} ${f(once)}`],
                message: `Önce ${once} içindeki fonksiyon çağrılıyor; iki sonucun yeri karışmış.`,
              },
            ],
          );
        },
      },
      {
        name: "ne işe yarar",
        make: (r) =>
          concept(
            r,
            "Ad alanı",
            [
              {
                p: "Ad alanı hangi sorunu çözer?",
                a: "Aynı adın farklı bölümlerde çakışmasını",
                w: {
                  "Programın yavaş çalışmasını":
                    "Ad alanı yalnız adları düzenler; çalışma hızını değiştirmez.",
                  "Değişkenlerin bellekte yer kaplamasını":
                    "Bellek kullanımıyla ilgisi yoktur.",
                  "Fonksiyonların çok uzun olmasını":
                    "Gövdenin uzunluğunu değiştirmez.",
                },
                h: "İki kişi aynı adı ayrı işler için kullanırsa ne olur?",
              },
              {
                p: "std::cout yazımındaki std nedir?",
                a: "Standart kütüphanenin ad alanı",
                w: {
                  "Bir sınıf": "cout bir sınıfın üyesi değildir.",
                  "Bir başlık dosyası":
                    "Başlık dosyası <iostream>'dir; std içindeki bir addır.",
                  "Ekranın adı": "Ekrana yazan nesne cout'tur.",
                },
                h: ":: işaretinin solunda ne bulunabilir?",
              },
              {
                p: "using kargo::ucret; satırı ne yapar?",
                a: "Yalnız ucret adını kısa kullanmayı sağlar",
                w: {
                  "kargo içindeki bütün adları açar":
                    "Bunu using namespace kargo; yapar.",
                  "ucret fonksiyonunu çağırır":
                    "Çağrı parantez ister: ucret(3).",
                  "ucret fonksiyonunun kopyasını oluşturur":
                    "Yeni fonksiyon oluşmaz; yalnız ad arama kuralı değişir.",
                },
                h: "Satırda kaç ad geçiyor: bütün ad alanı mı, tek bir ad mı?",
              },
            ],
            "Ad alanını bir soyadı gibi düşün.",
          ),
      },
      {
        name: "tam adı yaz",
        make: (r) => {
          const n = int(r, 2, 9);
          return {
            kind: "fill",
            title: "Tam ad",
            prompt: "fatura ad alanındaki ucret çağrılsın.",
            code: fprog(AD, [`std::cout << ___ucret(${n}) << "\\n";`]),
            accept: [["fatura::", "::fatura::"]],
            answer: ["fatura::"],
            expected: [String(n * 12)],
            traps: [
              {
                blank: 0,
                values: ["kargo::"],
                message: "Bu, öteki ad alanındaki fonksiyonu çağırır.",
              },
              {
                blank: 0,
                values: ["fatura."],
                message:
                  "Nokta nesne üyeleri içindir. Ad alanından sonra :: yazılır.",
              },
            ],
            hints: ["Ad alanının adı ve kapsam çözümleme işleci."],
            solution: [`fatura::ucret(${n}) = ${n} × 12 = ${n * 12}.`],
          };
        },
      },
    ]),
    generator("orta-adalani", 1, "Orta", [
      {
        name: "using bildirimi",
        make: (r) => {
          const n = int(r, 2, 9);
          return outEx(
            "Kısa ad hangisi?",
            fprog(AD, [
              "using kargo::ucret;",
              `int toplam = ucret(${n}) + fatura::ucret(1);`,
              'std::cout << toplam << "\\n";',
            ]),
            [String(40 + n * 5 + 12)],
            [
              `Kısa yazılan ucret, kargo::ucret'tir: 40 + ${n} × 5 = ${40 + n * 5}.`,
              "fatura::ucret(1) = 12 eklenir.",
            ],
            ["using satırı kısa adı hangi alana bağladı?"],
            [
              {
                output: [String(n * 12 + 12)],
                message:
                  "Kısa ad fatura'ya değil, using satırındaki kargo'ya bağlandı.",
              },
            ],
          );
        },
      },
      {
        name: "iç içe",
        make: (r) => {
          const a = int(r, 2, 9);
          const b = int(r, 2, 6);
          return {
            kind: "predict",
            title: "İç içe ad alanı",
            prompt: "Program sonunda kalan ve toplam kaç olur?",
            code: fprog(
              [
                "namespace magaza::stok {",
                `int adet = ${a + b};`,
                `void sat(int n) { adet -= n; }`,
                "}",
                "",
                "namespace magaza::kasa {",
                `int fiyat = 10;`,
                "}",
              ],
              [
                `magaza::stok::sat(${b});`,
                "int kalan = magaza::stok::adet;",
                "int toplam = kalan * magaza::kasa::fiyat;",
              ],
            ),
            fields: [
              { key: "kalan", label: "kalan", answer: a, format: "signed" },
              {
                key: "toplam",
                label: "toplam",
                answer: a * 10,
                format: "signed",
              },
            ],
            traps: [],
            hints: ["sat, kendi ad alanındaki adet değişkenini azaltır."],
            solution: [
              `adet ${a + b} − ${b} = ${a}. toplam ${a} × 10 = ${a * 10}.`,
            ],
          };
        },
      },
      {
        name: "nerede sorun olur",
        make: (r) =>
          concept(
            r,
            "using seçimi",
            [
              {
                p: "Ekipçe kullanılan bir başlık dosyasında std::string geçecek. Hangisi uygundur?",
                a: "Her yerde std::string yazmak",
                w: {
                  "Başlığın başına using namespace std; koymak":
                    "Başlığı ekleyen her dosyada std adları açılır.",
                  "string'i kendi ad alanında yeniden yazmak":
                    "Hazır ve denenmiş türü yeniden yazmak gereksizdir.",
                  "std::string yerine std.string yazmak":
                    "Nokta nesne üyeleri içindir; ad alanında :: kullanılır.",
                },
                h: "Bu satırı alan dosyaların yazarı durumdan haberdar mı?",
              },
              {
                p: "Yalnız tek bir .cpp dosyasında kullanılacak yardımcı fonksiyonun başka dosyalardaki adlarla çakışmaması isteniyor. Hangisi bunu sağlar?",
                a: "Fonksiyonu adsız namespace { } içine koymak",
                w: {
                  "Fonksiyonu std ad alanına eklemek":
                    "std içine kendi fonksiyonunu eklemek yasaktır; davranış tanımsız olur.",
                  "using namespace std; yazmak":
                    "Bu, fonksiyonunu gizlemez; std adlarını açar.",
                  "Fonksiyonun adını büyük harfle yazmak":
                    "Ad yine dışarıya açıktır; çakışma olasılığı sürer.",
                },
                h: "Adı olmayan bir bölgeye dışarıdan ulaşılabilir mi?",
              },
            ],
            "Kimin hangi adı göreceğini düşün.",
          ),
      },
    ]),
    generator("zor-adalani", 1, "Zor", [
      {
        name: "gölgeleme",
        make: (r) => {
          const g = int(r, 10, 40);
          const y = int(r, 1, 9);
          return outEx(
            "Yakındaki ad",
            fprog(
              ["namespace ayar {", `int sinir = ${g};`, "}"],
              [
                `int sinir = ${y};`,
                "ayar::sinir += sinir;",
                'std::cout << sinir << " " << ayar::sinir << "\\n";',
              ],
            ),
            [`${y} ${g + y}`],
            [
              "Tek başına sinir, main içindeki yerel değişkendir.",
              `ayar::sinir ayrı bir değişkendir: ${g} + ${y} = ${g + y}.`,
            ],
            ["Önünde :: olmayan ad önce bulunduğun blokta aranır."],
            [
              {
                output: [`${g + y} ${g + y}`],
                message:
                  "İki sinir aynı değişken değil; yerel olan hiç değişmedi.",
              },
            ],
          );
        },
      },
      {
        name: "çakışma",
        make: (r) => ({
          kind: "choice",
          title: "Neden derlenmiyor?",
          prompt: "Bu program neden derlenmez?",
          code: fprog(AD, [
            "using namespace kargo;",
            "using namespace fatura;",
            `std::cout << ucret(${int(r, 2, 9)}) << "\\n";`,
          ]),
          compileError: true,
          badCode: true,
          questions: [
            {
              id: "q",
              label: "Cevap",
              options: [
                "Bir programda iki ad alanı olamaz",
                "ucret iki ad alanında da eşit derecede uygun, seçim belirsiz",
                "using namespace yalnız std ile kullanılabilir",
                "Son yazılan using öncekini geçersiz kılar",
              ],
              answer:
                "ucret iki ad alanında da eşit derecede uygun, seçim belirsiz",
              why: {
                "Bir programda iki ad alanı olamaz":
                  "İstediğin kadar ad alanı yazabilirsin; tanımlar sorunsuzdur.",
                "using namespace yalnız std ile kullanılabilir":
                  "Her ad alanı açılabilir.",
                "Son yazılan using öncekini geçersiz kılar":
                  "İki satır da geçerlidir; belirsizlik tam da bu yüzden oluşur.",
              },
            },
          ],
          hints: [
            "Derleyicinin elinde kaç aday var ve aralarında fark var mı?",
          ],
          solution: [
            "ucret iki ad alanında da eşit derecede uygun, seçim belirsiz",
            "kargo::ucret ya da fatura::ucret yazılırsa derlenir.",
          ],
        }),
      },
      {
        name: "takma ad",
        make: (r) => {
          const n = int(r, 3, 20);
          return {
            kind: "fill",
            title: "Kısa takma ad",
            prompt:
              "Uzun ad alanına u takma adı verilsin. Eksik anahtar sözcüğü yaz.",
            code: fprog(
              [
                "namespace sirket::raporlama::aylik {",
                "int satir(int x) { return x + 1; }",
                "}",
                "",
                "___ u = sirket::raporlama::aylik;",
              ],
              [`std::cout << u::satir(${n}) << "\\n";`],
            ),
            accept: [["namespace"]],
            answer: ["namespace"],
            expected: [String(n + 1)],
            traps: [
              {
                blank: 0,
                values: ["using"],
                message:
                  "using ile takma ad türlere verilir. Ad alanına takma ad namespace ile verilir.",
              },
              {
                blank: 0,
                values: ["auto"],
                message:
                  "auto değişken türü çıkarır; ad alanı değişken değildir.",
              },
            ],
            hints: ["Takma ad verilen şey tür mü, ad alanı mı?"],
            solution: [
              `namespace u = ...; takma ad kurar. u::satir(${n}) = ${n + 1}.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/namespace", "Ad alanları"),
    core("SF.7", "Başlık dosyasında genel kapsamda using namespace yazma"),
  ],
};

/* ================= Ders: öncelikli kuyruk ================= */

const PQ = ["#include <iostream>", "#include <queue>"];
const PQG = [
  "#include <functional>",
  "#include <iostream>",
  "#include <queue>",
  "#include <vector>",
];
const PQ_TRACE = prog(
  [
    "std::priority_queue<int> pq;",
    "pq.push(3);",
    "pq.push(8);",
    "pq.push(5);",
    "int ilk = pq.top();",
    "pq.pop();",
    'std::cout << ilk << " " << pq.top() << " " << pq.size() << "\\n";',
  ],
  PQ,
);

const HASTA = [
  "struct Hasta {",
  "    std::string ad;",
  "    int aciliyet;",
  "    bool operator<(const Hasta& o) const { return aciliyet < o.aciliyet; }",
  "};",
];

export const oncelikliKuyruk: LessonContent = {
  id: "cpp.c16-oncelikli-kuyruk",
  topic: "cpp.C16.oncelikli-kuyruk",
  why: "Acil serviste sırayı geliş saati değil, durumun aciliyeti belirler. queue ilk geleni, stack son geleni verir; ikisi de “en önemlisi hangisi?” sorusuna yanıt vermez. std::priority_queue her zaman en öncelikli elemanı hazır tutar.",
  use: "Görev zamanlayıcılar, harita uygulamalarında en kısa yol araması, en büyük k değeri bulma ve olay sırasıyla çalışan benzetimler öncelikli kuyruk kullanır.",
  intro: [
    {
      heading: "std::priority_queue",
      paragraphs: [
        "push eleman ekler, top en büyük elemanı gösterir, pop onu siler. Eklediğin sıranın önemi yoktur. Bu tür <queue> başlığındadır.",
        "Arkadaki yapıya yığın ağacı (heap) denir. Bütün elemanları sıralı tutmaz; yalnız en büyüğün en üstte olmasını sağlar. Bu yüzden ekleme ve silme O(log n), en büyüğe bakmak O(1) sürer. Adım adım izlemede 8 ikinci sırada eklendiği hâlde ilk o çıkıyor.",
      ],
    },
    {
      heading: "En küçük önce gelsin",
      paragraphs: [
        "Varsayılan düzen en büyüğü öne alır. En küçüğü istiyorsan üç şablon argümanı yazarsın: eleman türü, elemanları tutan kapsayıcı ve karşılaştırma. std::greater<int> <functional> başlığından gelir.",
      ],
      code: prog(
        [
          "std::priority_queue<int, std::vector<int>, std::greater<int>> pq;",
          "for (int dk : {40, 15, 25}) pq.push(dk);",
          "while (!pq.empty()) {",
          '    std::cout << pq.top() << " ";',
          "    pq.pop();",
          "}",
          'std::cout << "\\n";',
        ],
        PQG,
      ),
      output: ["15 25 40 "],
    },
  ],
  details: [
    {
      heading: "Kendi türünü önceliklendirmek",
      paragraphs: [
        "priority_queue elemanları < ile karşılaştırır. Kendi türünde operator< yazarsan önceliği o belirler: “daha küçük” olan, daha az öncelikli demektir.",
        "Önceliği eşit iki elemandan hangisinin önce çıkacağına güvenemezsin. Geliş sırası da önemliyse yapıya bir sıra numarası ekle ve eşitlikte ona bak.",
      ],
      code: fprog(
        HASTA,
        [
          "std::priority_queue<Hasta> sira;",
          'sira.push({"Ali", 2});',
          'sira.push({"Ece", 9});',
          'sira.push({"Can", 5});',
          "while (!sira.empty()) {",
          "    const Hasta& h = sira.top();",
          '    std::cout << h.ad << " (" << h.aciliyet << ")\\n";',
          "    sira.pop();",
          "}",
        ],
        ["#include <iostream>", "#include <queue>", "#include <string>"],
      ),
      output: ["Ece (9)", "Can (5)", "Ali (2)"],
    },
    {
      heading: "Hangi yapı ne verir?",
      paragraphs: [
        "Yalnız en öndekine ulaşman gerekiyorsa öncelikli kuyruk yeter. Bütün elemanları sıralı dolaşmak ya da ortadan silmek istiyorsan std::multiset kullan: set gibi sıralıdır, ama eşit değerleri de tutar.",
      ],
      table: {
        head: ["İstenen", "Yapı"],
        rows: [
          ["Son eklenen önce", "std::stack"],
          ["İlk eklenen önce", "std::queue"],
          ["En öncelikli önce", "std::priority_queue"],
          ["Tekrarlı değerler, hepsi sıralı", "std::multiset"],
        ],
      },
    },
    {
      heading: "En büyük üç değeri bulmak",
      paragraphs: [
        "Bir milyon puandan en yüksek üçünü bulmak için hepsini sıralamak gerekmez. En küçüğü üstte tutan bir kuyrukta yalnız üç eleman saklarsın. Dördüncü girince en küçük çıkar; geriye hep en büyük üç kalır.",
      ],
      code: prog(
        [
          "std::priority_queue<int, std::vector<int>, std::greater<int>> enler;",
          "for (int puan : {55, 90, 72, 38, 95, 60}) {",
          "    enler.push(puan);",
          "    if (enler.size() > 3) enler.pop();",
          "}",
          'std::cout << "ilk uce giris puani: " << enler.top() << "\\n";',
        ],
        PQG,
      ),
      output: ["ilk uce giris puani: 72"],
    },
  ],
  trace: {
    code: PQ_TRACE,
    vars: ["pq.size()", "pq.top()", "ilk"],
    steps: [
      st(
        at(PQ_TRACE, "std::priority_queue<int> pq;"),
        { "pq.size()": "0" },
        [],
        "Boş kuyruk. Bu durumda top çağrılmaz.",
      ),
      st(
        at(PQ_TRACE, "pq.push(3);"),
        { "pq.size()": "1", "pq.top()": "3" },
        [],
        "Tek eleman var; en büyük de o.",
      ),
      st(
        at(PQ_TRACE, "pq.push(8);"),
        { "pq.size()": "2", "pq.top()": "8" },
        [],
        "8 daha büyük olduğu için en üste çıktı.",
      ),
      st(
        at(PQ_TRACE, "pq.push(5);"),
        { "pq.size()": "3", "pq.top()": "8" },
        [],
        "5 eklendi ama en büyük hâlâ 8.",
      ),
      st(
        at(PQ_TRACE, "int ilk = pq.top();"),
        { "pq.size()": "3", ilk: "8" },
        [],
        "En öncelikli değer okundu; kuyruk değişmedi.",
      ),
      st(
        at(PQ_TRACE, "pq.pop();"),
        { "pq.size()": "2", "pq.top()": "5", ilk: "8" },
        [],
        "8 silindi; kalanların en büyüğü 5 üste geldi.",
      ),
      st(
        at(
          PQ_TRACE,
          'std::cout << ilk << " " << pq.top() << " " << pq.size() << "\\n";',
        ),
        { "pq.size()": "2", "pq.top()": "5", ilk: "8" },
        ["8 5 2"],
        "Ekleme sırası 3, 8, 5 idi; çıkış sırasını değer belirledi.",
      ),
    ],
  },
  terms: [
    {
      tr: "Öncelikli kuyruk",
      en: "priority queue",
      meaning: "Her zaman en öncelikli elemanı önce veren yapı.",
    },
    {
      tr: "Yığın ağacı",
      en: "heap",
      meaning:
        "En büyük (ya da en küçük) elemanı kökte tutan ağaç. Bellek bölgesi olan heap ile yalnız adı ortaktır.",
    },
    {
      tr: "Çoklu küme",
      en: "std::multiset",
      meaning:
        "Elemanları sıralı tutan ve eşit değerlere izin veren kapsayıcı.",
    },
  ],
  mistakes: [
    {
      mistake: "Boş kuyrukta top() ya da pop() çağırmak",
      why: "Tanımsız davranıştır; istisna atılmaz.",
      fix: "Önce empty() ile denetle.",
    },
    {
      mistake: "std::greater yazınca en büyüğün öne geleceğini sanmak",
      why: "Kuyruk, karşılaştırmaya göre “en sonda” kalanı üste koyar. std::less en büyüğü, std::greater en küçüğü öne getirir.",
      fix: "En büyük için varsayılanı kullan, en küçük için std::greater yaz.",
    },
    {
      mistake: "Eşit öncelikli elemanların geliş sırasıyla çıkacağına güvenmek",
      why: "Bu sıra için verilmiş bir söz yoktur.",
      fix: "Elemana sıra numarası ekle ve operator< içinde eşitlikte ona bak.",
    },
  ],
  realWorld: [
    "Harita uygulamalarının yol bulma algoritması (Dijkstra), sıradaki en yakın noktayı öncelikli kuyruktan alır.",
    "Sunucularda zamanlayıcılar, süresi en önce dolacak işi en üstte tutar.",
  ],
  exercises: [
    generator("kolay-oncelik", 1, "Kolay", [
      {
        name: "üstteki",
        make: (r) => {
          const xs = Array.from({ length: 4 }, () => int(r, 1, 30));
          const s = [...xs].sort((a, b) => b - a);
          return outEx(
            "İlk çıkan",
            prog(
              [
                "std::priority_queue<int> pq;",
                `for (int x : {${xs.join(", ")}}) pq.push(x);`,
                "int once = pq.top();",
                "pq.pop();",
                'std::cout << once << " " << pq.top() << "\\n";',
              ],
              PQ,
            ),
            [`${s[0]} ${s[1]}`],
            [`En büyük ${s[0]} silinince üste ${s[1]} gelir.`],
            ["Ekleme sırasını unut; değerlere bak."],
            [
              {
                output: [`${xs[0]} ${xs[1]}`],
                message: "Bu, sıradan kuyruğun (queue) davranışıdır.",
              },
              {
                output: [`${xs[3]} ${xs[2]}`],
                message: "Bu, yığının (stack) davranışıdır.",
              },
            ],
          );
        },
      },
      {
        name: "hangi yapı",
        make: (r) =>
          concept(
            r,
            "Yapı seçimi",
            [
              {
                p: "Acil servise gelen hastalardan her zaman durumu en ağır olan çağrılacak. Hangi yapı uygun?",
                a: "std::priority_queue",
                w: {
                  "std::queue": "İlk geleni verir; aciliyete bakmaz.",
                  "std::stack": "Son geleni verir.",
                  "std::array":
                    "Boyutu sabittir ve en ağırı kendiliğinden öne almaz.",
                },
                h: "Sırayı geliş zamanı mı, başka bir ölçüt mü belirliyor?",
              },
              {
                p: "std::priority_queue<int> üzerinde top() hangi elemanı gösterir?",
                a: "En büyük değeri",
                w: {
                  "İlk ekleneni": "Bu queue'nun front() davranışıdır.",
                  "Son ekleneni": "Bu stack'in top() davranışıdır.",
                  "En küçük değeri":
                    "En küçük için karşılaştırma std::greater<int> yapılır.",
                },
                h: "Karşılaştırma yazılmadığında öncelik büyük değerde midir, küçükte mi?",
              },
              {
                p: "Hem tekrar eden puanlar saklanacak hem de hepsi küçükten büyüğe dolaşılacak. Hangi yapı uygun?",
                a: "std::multiset",
                w: {
                  "std::set": "Eşit değerleri tek eleman olarak tutar.",
                  "std::priority_queue":
                    "Yalnız en üstteki görünür; dolaşılamaz.",
                  "std::unordered_set":
                    "Sıra tutmaz ve eşit değerleri birleştirir.",
                },
                h: "İki koşulu ayrı ayrı denetle: tekrar ve sıralı dolaşma.",
              },
            ],
            "Hangi eleman önce çıkmalı?",
          ),
      },
      {
        name: "boşalt",
        make: (r) => {
          const xs = [int(r, 1, 9), int(r, 10, 19), int(r, 20, 29)];
          return {
            kind: "fill",
            title: "Kuyruğu boşalt",
            prompt: "Döngü, kuyruk boşalana kadar sürsün.",
            code: prog(
              [
                "std::priority_queue<int> pq;",
                `for (int x : {${xs.join(", ")}}) pq.push(x);`,
                "while (!pq.___()) {",
                '    std::cout << pq.top() << " ";',
                "    pq.pop();",
                "}",
                'std::cout << "\\n";',
              ],
              PQ,
            ),
            accept: [["empty"]],
            answer: ["empty"],
            expected: [`${[...xs].reverse().join(" ")} `],
            traps: [
              {
                blank: 0,
                values: ["size"],
                message:
                  "!pq.size() yalnız kuyruk boşken doğrudur; döngü hiç dönmez.",
              },
              {
                blank: 0,
                values: ["clear"],
                message:
                  "priority_queue'da clear yoktur; burada bir soru gerekiyor.",
              },
            ],
            hints: ["“Boş mu?” sorusunu soran üye fonksiyon."],
            solution: [
              "empty() kuyruk boşsa true verir; ! ile “boş değilken” olur.",
            ],
          };
        },
      },
    ]),
    generator("orta-oncelik", 1, "Orta", [
      {
        name: "en küçük önce",
        make: (r) => {
          const xs = Array.from({ length: 4 }, () => int(r, 1, 40));
          const s = [...xs].sort((a, b) => a - b);
          return outEx(
            "std::greater",
            prog(
              [
                "std::priority_queue<int, std::vector<int>, std::greater<int>> pq;",
                `for (int x : {${xs.join(", ")}}) pq.push(x);`,
                "pq.pop();",
                'std::cout << pq.top() << " " << pq.size() << "\\n";',
              ],
              PQG,
            ),
            [`${s[1]} 3`],
            [
              `std::greater ile en küçük üsttedir. ${s[0]} silindi, sıradaki ${s[1]}.`,
            ],
            ["Bu karşılaştırmayla üstte hangi uç durur?"],
            [
              {
                output: [`${s[2]} 3`],
                message:
                  "En büyüğü sildin. std::greater en küçüğü üste getirir.",
              },
            ],
          );
        },
      },
      {
        name: "tekrar eden",
        make: (r) => {
          const a = int(r, 5, 15);
          const b = int(r, 1, 4);
          return {
            kind: "predict",
            title: "Eşit değerler",
            prompt: "Program sonunda ust ve kalan kaç olur?",
            code: prog(
              [
                "std::priority_queue<int> pq;",
                `for (int x : {${a}, ${b}, ${a}}) pq.push(x);`,
                "pq.pop();",
                "int ust = pq.top();",
                "int kalan = static_cast<int>(pq.size());",
              ],
              PQ,
            ),
            fields: [
              { key: "ust", label: "ust", answer: a, format: "signed" },
              { key: "kalan", label: "kalan", answer: 2, format: "signed" },
            ],
            traps: [],
            hints: ["Öncelikli kuyruk eşit değerleri birleştirir mi?"],
            solution: [
              `İki tane ${a} var; biri silindi, öteki üstte. Eşit değerler ayrı elemanlardır.`,
            ],
          };
        },
      },
      {
        name: "k en büyük",
        make: (r) => {
          const xs = Array.from({ length: 6 }, () => int(r, 10, 99));
          const s = [...xs].sort((x, y) => y - x);
          return outEx(
            "İlk iki puan",
            prog(
              [
                "std::priority_queue<int, std::vector<int>, std::greater<int>> en;",
                `for (int p : {${xs.join(", ")}}) {`,
                "    en.push(p);",
                "    if (en.size() > 2) en.pop();",
                "}",
                'std::cout << en.top() << "\\n";',
              ],
              PQG,
            ),
            [String(s[1])],
            [
              `Kuyrukta en büyük iki değer kalır: ${s[0]} ve ${s[1]}. Üstte küçük olan durur.`,
            ],
            ["Her turdan sonra kuyrukta hangi iki değerin kaldığını yaz."],
            [
              {
                output: [String(s[0])],
                message: "Kalan iki değerden küçük olanı üsttedir.",
              },
            ],
          );
        },
      },
    ]),
    generator("zor-oncelik", 1, "Zor", [
      {
        name: "hasta sırası",
        make: (r) => {
          const [a, b, c] = pick(r, [
            [3, 8, 5],
            [6, 2, 9],
            [7, 4, 1],
            [2, 5, 9],
          ]) as [number, number, number];
          const l = [
            ["Ali", a],
            ["Ece", b],
            ["Can", c],
          ] as [string, number][];
          const s = [...l].sort((x, y) => y[1] - x[1]);
          return outEx(
            "Kim önce?",
            fprog(
              HASTA,
              [
                "std::priority_queue<Hasta> sira;",
                ...l.map(([ad, x]) => `sira.push({"${ad}", ${x}});`),
                "while (!sira.empty()) {",
                '    std::cout << sira.top().ad << " ";',
                "    sira.pop();",
                "}",
                'std::cout << "\\n";',
              ],
              ["#include <iostream>", "#include <queue>", "#include <string>"],
            ),
            [`${s.map((x) => x[0]).join(" ")} `],
            [
              `operator< aciliyete bakar; en büyük aciliyet önce çıkar: ${s.map((x) => `${x[0]} (${x[1]})`).join(", ")}.`,
            ],
            ["operator< hangi üyeyi karşılaştırıyor?"],
            [
              {
                output: [
                  `${[...s]
                    .reverse()
                    .map((x) => x[0])
                    .join(" ")} `,
                ],
                message:
                  "Üstte “en büyük” sayılan durur; aciliyeti yüksek olan önce çıkar.",
              },
            ],
          );
        },
      },
      {
        name: "işleç yaz",
        make: (r) => {
          const a = int(r, 1, 4);
          const b = int(r, 5, 9);
          return {
            kind: "fill",
            title: "Süresi az olan önce",
            prompt:
              "Süresi en kısa iş üstte olmalı. operator< içindeki karşılaştırma işlecini yaz.",
            code: fprog(
              [
                "struct Is {",
                "    int sure;",
                "    bool operator<(const Is& o) const { return sure ___ o.sure; }",
                "};",
              ],
              [
                "std::priority_queue<Is> pq;",
                `pq.push({${b}});`,
                `pq.push({${a}});`,
                `pq.push({${b + 3}});`,
                'std::cout << pq.top().sure << "\\n";',
              ],
              PQ,
            ),
            accept: [[">"]],
            answer: [">"],
            expected: [String(a)],
            traps: [
              {
                blank: 0,
                values: ["<"],
                message: "Bu, en uzun süreyi üste getirir.",
              },
              {
                blank: 0,
                values: [">=", "<="],
                message:
                  "Eşit elemanlar için true dönmemeli; bu kural bozulursa davranış tanımsızdır.",
              },
            ],
            hints: [
              "Üstte “en büyük” sayılan durur. Kısa süreli işin büyük sayılması için ne yazılmalı?",
            ],
            solution: [
              `> yazınca kısa süreli iş “daha büyük” sayılır ve üste çıkar: ${a}.`,
            ],
          };
        },
      },
      {
        name: "maliyet",
        make: (r) =>
          concept(
            r,
            "Maliyet ve sınır",
            [
              {
                p: "Bir milyon elemanlı öncelikli kuyruğa yeni eleman eklemek yaklaşık ne kadar iş ister?",
                a: "Yaklaşık 20 adım; O(log n)",
                w: {
                  "Bir milyon adım; bütün elemanlar kayar":
                    "Kayma sıralı bir vector'de olur; yığın ağacında yalnız bir dal boyunca ilerlenir.",
                  "Her zaman tek adım; O(1)":
                    "Eleman yerini bulmak için birkaç düzey yükselebilir. Sabit süreli olan top'tur.",
                  "Yaklaşık 20 milyon adım; O(n log n)":
                    "Bu, bütün kuyruğu baştan sıralamanın maliyetidir.",
                },
                h: "Ağacın kaç düzeyi var? Bir milyonu kaç kez yarılayabilirsin?",
              },
              {
                p: "std::priority_queue<int> pq; içindeki bütün elemanlar aralık tabanlı for ile yazdırılmak isteniyor. Ne olur?",
                a: "Derlenmez; begin ve end yoktur",
                w: {
                  "Büyükten küçüğe yazar":
                    "Bunun için top ve pop ile tek tek çıkarmak gerekir.",
                  "Ekleme sırasıyla yazar": "Kuyruk ekleme sırasını saklamaz.",
                  "Yalnız en üsttekini yazar":
                    "Döngü kurulamaz; derleyici begin'i bulamaz.",
                },
                h: "stack ve queue da aynı aileden. Onlarda dolaşma var mıydı?",
              },
            ],
            "Yapının hangi işlemleri açtığını düşün.",
          ),
      },
    ]),
  ],
  sources: [
    ref("container/priority_queue", "std::priority_queue"),
    ref("container/multiset", "std::multiset"),
    ref("utility/functional/greater", "std::greater"),
  ],
};

/* ================= Ders: fonksiyon nesneleri ================= */

const FN = ["#include <functional>", "#include <iostream>"];
const FNV = [
  "#include <functional>",
  "#include <iostream>",
  "#include <vector>",
];
const SAYAC = [
  "struct IkiKat {",
  "    int cagri = 0;",
  "    int operator()(int x) {",
  "        cagri++;",
  "        return x * 2;",
  "    }",
  "};",
];
const FN_TRACE = fprog(SAYAC, [
  "IkiKat f;",
  "int a = f(5);",
  "int b = f(7);",
  'std::cout << a + b << " " << f.cagri << "\\n";',
]);

export const fonksiyonNesneleri: LessonContent = {
  id: "cpp.c17-fonksiyon-nesneleri",
  topic: "cpp.C17.fonksiyon-nesneleri",
  why: "Lambda ile bir işi yerinde yazıp algoritmaya verebiliyorsun. Peki bu işi bir değişkende saklamak, bir listeye koymak ya da “düğmeye basılınca şunu yap” diye başka bir sınıfa bırakmak istersen türü ne olacak? Fonksiyon işaretçisi, fonksiyon nesnesi ve std::function bu sorunun üç yanıtıdır.",
  use: "Düğme ve olay kütüphaneleri çağrılacak işi std::function içinde saklar. Standart algoritmalara verilen std::greater gibi türler fonksiyon nesnesidir. C kütüphaneleri ise fonksiyon işaretçisi ister.",
  intro: [
    {
      heading: "Fonksiyon işaretçisi",
      paragraphs: [
        "Fonksiyonların da bellekte bir adresi vardır. int (*islem)(int, int) iki int alıp int döndüren bir fonksiyonun adresini tutar. Parantez zorunludur; yazılmazsa int* döndüren bir fonksiyon bildirmiş olursun.",
        "islem(6, 3) yazınca o anda hangi fonksiyonu gösteriyorsa o çalışır. Hiçbir şey yakalamayan bir lambda da fonksiyon işaretçisine dönüşebilir.",
      ],
      code: fprog(
        [
          "int topla(int a, int b) { return a + b; }",
          "int carp(int a, int b) { return a * b; }",
        ],
        [
          "int (*islem)(int, int) = topla;",
          'std::cout << islem(6, 3) << " ";',
          "islem = carp;",
          'std::cout << islem(6, 3) << "\\n";',
        ],
      ),
      output: ["9 18"],
    },
    {
      heading: "Fonksiyon nesnesi",
      paragraphs: [
        "Bir sınıfa operator() yazarsan nesnesi fonksiyon gibi çağrılır. Buna fonksiyon nesnesi (functor) denir. Farkı, üyelerinde bilgi saklayabilmesidir.",
        "Lambda aslında bunun kısa yazımıdır: derleyici her lambda için operator() içeren adsız bir sınıf üretir, yakalanan değişkenler de onun üyesi olur. Adım adım izlemede nesne, kaç kez çağrıldığını kendi içinde sayıyor.",
      ],
    },
  ],
  details: [
    {
      heading: "std::function: her çağrılabilir şey için tek tür",
      paragraphs: [
        "std::function<int(int)>, int alıp int döndüren ne varsa saklar: fonksiyon, lambda ya da fonksiyon nesnesi. Türleri birbirinden farklı üç işi böylece aynı vector içinde tutabilirsin.",
      ],
      code: fprog(
        ["int kare(int x) { return x * x; }", "", ...SAYAC],
        [
          "int ek = 10;",
          "std::vector<std::function<int(int)>> isler;",
          "isler.push_back(kare);",
          "isler.push_back(IkiKat{});",
          "isler.push_back([ek](int x) { return x + ek; });",
          'for (const auto& is : isler) std::cout << is(4) << " ";',
          'std::cout << "\\n";',
        ],
        FNV,
      ),
      output: ["16 8 14 "],
    },
    {
      heading: "Boş std::function",
      paragraphs: [
        "İçine bir şey konmamış std::function boştur. Boşken çağrılırsa std::bad_function_call istisnası atılır. İsteğe bağlı bir geri çağrı saklıyorsan çağırmadan önce if ile denetle.",
      ],
      code: prog(
        [
          "std::function<void()> bitince;",
          'std::cout << (bitince ? "dolu" : "bos") << "\\n";',
          'bitince = [] { std::cout << "bitti\\n"; };',
          "if (bitince) bitince();",
        ],
        FN,
      ),
      output: ["bos", "bitti"],
    },
    {
      heading: "Hangisini seçmeli?",
      paragraphs: [
        "std::function esnektir ama bir bedeli vardır: çağrı dolaylıdır ve büyük nesneler için ek bellek ayırabilir. İşi yalnız alıp hemen kullanacak bir fonksiyon yazıyorsan şablon parametresi yeterlidir; std::sort da böyle yapar.",
        "Referansla yakalayan bir lambdayı saklarken ömre dikkat et. Yakalanan değişken lambda çağrılmadan önce yok olursa davranış tanımsızdır.",
      ],
      table: {
        head: ["Durum", "Seçim"],
        rows: [
          ["İş hemen kullanılacak", "Şablon parametresi ya da auto"],
          ["İş saklanacak, türü değişebilir", "std::function"],
          ["İş kendi içinde bilgi tutacak", "Fonksiyon nesnesi ya da lambda"],
          ["C kütüphanesi istiyor", "Fonksiyon işaretçisi"],
        ],
      },
    },
  ],
  trace: {
    code: FN_TRACE,
    vars: ["f.cagri", "a", "b"],
    steps: [
      st(
        at(FN_TRACE, "IkiKat f;"),
        { "f.cagri": "0" },
        [],
        "f sıradan bir nesnedir; henüz çağrılmadı.",
      ),
      st(
        at(FN_TRACE, "int a = f(5);"),
        { "f.cagri": "1", a: "10" },
        [],
        "f(5), f.operator()(5) demektir: sayaç arttı, 10 döndü.",
      ),
      st(
        at(FN_TRACE, "int b = f(7);"),
        { "f.cagri": "2", a: "10", b: "14" },
        [],
        "Nesne önceki çağrıyı hatırlıyor: sayaç 2 oldu.",
      ),
      st(
        at(FN_TRACE, 'std::cout << a + b << " " << f.cagri << "\\n";'),
        { "f.cagri": "2", a: "10", b: "14" },
        ["24 2"],
        "Sıradan bir fonksiyon bu sayıyı ancak static ya da genel bir değişkende tutabilirdi.",
      ),
    ],
  },
  terms: [
    {
      tr: "Fonksiyon işaretçisi",
      en: "function pointer",
      meaning: "Belirli bir imzaya sahip fonksiyonun adresini tutan işaretçi.",
    },
    {
      tr: "Fonksiyon nesnesi",
      en: "function object (functor)",
      meaning: "operator() tanımladığı için fonksiyon gibi çağrılabilen nesne.",
    },
    {
      tr: "Geri çağrı",
      en: "callback",
      meaning: "Daha sonra çağrılsın diye başka bir koda verilen iş.",
    },
    {
      tr: "std::function",
      en: "std::function",
      meaning:
        "Aynı imzadaki her çağrılabilir şeyi saklayabilen standart sarmalayıcı.",
    },
  ],
  mistakes: [
    {
      mistake: "int *islem(int, int); yazıp fonksiyon işaretçisi beklemek",
      why: "Bu, int* döndüren islem adlı bir fonksiyonun bildirimidir.",
      fix: "Yıldızı adla birlikte paranteze al: int (*islem)(int, int).",
    },
    {
      mistake:
        "Fonksiyon nesnesini kopyalayan bir çağrıdan sonra asıl nesnenin sayacına bakmak",
      why: "std::function ve çoğu algoritma nesnenin kopyasını alır; sayaç kopyada artar.",
      fix: "Sayacı std::ref ile ver ya da algoritmanın döndürdüğü nesneyi kullan.",
    },
    {
      mistake: "Boş std::function'ı çağırmak",
      why: "std::bad_function_call atılır; yakalanmazsa program sonlanır.",
      fix: "Çağırmadan önce if (is) ile denetle.",
    },
  ],
  realWorld: [
    "Arayüz kütüphanelerinde “düğmeye basılınca” yapılacak iş bir geri çağrı olarak saklanır.",
    "C standart kütüphanesindeki qsort, karşılaştırmayı fonksiyon işaretçisiyle alır; std::sort ise her türden çağrılabilir şeyi kabul eder.",
  ],
  exercises: [
    generator("kolay-fnesne", 1, "Kolay", [
      {
        name: "işaretçi değişir",
        make: (r) => {
          const a = int(r, 4, 9);
          const b = int(r, 2, 3);
          return outEx(
            "Hangi fonksiyon?",
            fprog(
              [
                "int cikar(int a, int b) { return a - b; }",
                "int carp(int a, int b) { return a * b; }",
              ],
              [
                "int (*islem)(int, int) = carp;",
                `int x = islem(${a}, ${b});`,
                "islem = cikar;",
                `std::cout << x << " " << islem(${a}, ${b}) << "\\n";`,
              ],
            ),
            [`${a * b} ${a - b}`],
            [
              `Önce carp: ${a} × ${b} = ${a * b}. Sonra cikar: ${a} − ${b} = ${a - b}.`,
            ],
            ["Her çağrıdan hemen önce islem hangi fonksiyonu gösteriyor?"],
            [
              {
                output: [`${a - b} ${a - b}`],
                message: "x, islem değişmeden önce hesaplandı.",
              },
            ],
          );
        },
      },
      {
        name: "kavram",
        make: (r) =>
          concept(
            r,
            "Çağrılabilir şeyler",
            [
              {
                p: "Bir sınıfın nesnesinin f(5) biçiminde çağrılabilmesi için sınıfta ne bulunmalı?",
                a: "operator()",
                w: {
                  "operator[]": "Bu, f[5] yazımını sağlar.",
                  "main adlı bir üye fonksiyon":
                    "Üyenin adı f(5) yazımını sağlamaz.",
                  "virtual bir yıkıcı":
                    "Yıkıcının çağrı yazımıyla ilgisi yoktur.",
                },
                h: "Yazımda nesnenin adından sonra hangi işaretler geliyor?",
              },
              {
                p: "std::function<int(int)> türündeki değişken hangisini saklayamaz?",
                a: "std::string alıp std::string döndüren bir lambdayı",
                w: {
                  "int alıp int döndüren bir fonksiyonu": "İmza tam uyar.",
                  "Değişken yakalayan, int alıp int döndüren bir lambdayı":
                    "Yakalama sorun değildir; önemli olan parametre ve dönüş türüdür.",
                  "operator()(int) içeren bir nesneyi":
                    "Fonksiyon nesneleri de saklanabilir.",
                },
                h: "Açılı ayraç içindeki imzayla seçenekleri karşılaştır.",
              },
              {
                p: "Fonksiyon nesnesinin sıradan fonksiyona göre belirgin üstünlüğü nedir?",
                a: "Çağrılar arasında kendi üyelerinde bilgi tutabilmesi",
                w: {
                  "Parametre alabilmesi":
                    "Sıradan fonksiyon da parametre alır.",
                  "Değer döndürebilmesi":
                    "Sıradan fonksiyon da değer döndürür.",
                  "Hiç derlenmesine gerek olmaması":
                    "Her C++ kodu gibi derlenir.",
                },
                h: "Nesnelerin fonksiyonlarda bulunmayan neyi vardır?",
              },
            ],
            "f(5) yazımını sağlayan nedir?",
          ),
      },
      {
        name: "işleç yaz",
        make: (r) => {
          const e = int(r, 2, 9);
          const x = int(r, 1, 20);
          return {
            kind: "fill",
            title: "Çağrı işleci",
            prompt: "ekle(x) yazılabilsin diye üye fonksiyonun adını tamamla.",
            code: fprog(
              [
                "struct Ekle {",
                "    int n;",
                "    int ___(int x) const { return x + n; }",
                "};",
              ],
              [`Ekle ekle{${e}};`, `std::cout << ekle(${x}) << "\\n";`],
            ),
            accept: [["operator()", "operator ()"]],
            answer: ["operator()"],
            expected: [String(x + e)],
            traps: [
              {
                blank: 0,
                values: ["operator[]"],
                message: "Bu, ekle[x] yazımını sağlar.",
              },
              {
                blank: 0,
                values: ["operator"],
                message: "Hangi işleç olduğu eksik: ardından () gelmeli.",
              },
            ],
            hints: ["operator sözcüğü ve ardından çağrı ayraçları."],
            solution: [`ekle(${x}) = ${x} + ${e} = ${x + e}.`],
          };
        },
      },
    ]),
    generator("orta-fnesne", 1, "Orta", [
      {
        name: "sırayla uygula",
        make: (r) => {
          const e = int(r, 2, 9);
          const x = int(r, 2, 6);
          const d = (x + e) * 2;
          return outEx(
            "İşleri sırayla uygula",
            prog(
              [
                `int ek = ${e};`,
                "std::vector<std::function<int(int)>> isler{",
                "    [ek](int x) { return x + ek; },",
                "    [](int x) { return x * 2; }};",
                `int deger = ${x};`,
                "for (const auto& is : isler) deger = is(deger);",
                'std::cout << deger << "\\n";',
              ],
              FNV,
            ),
            [String(d)],
            [`Önce ${x} + ${e} = ${x + e}, sonra × 2 = ${d}.`],
            ["Bir işin sonucu, sıradaki işin girdisidir."],
            [
              {
                output: [String(x * 2 + e)],
                message: "İşler listedeki sırayla uygulanır: önce toplama.",
              },
            ],
          );
        },
      },
      {
        name: "eşik nesnesi",
        make: (r) => {
          const xs = Array.from({ length: 6 }, () => int(r, 1, 30));
          const s = int(r, 8, 20);
          const n = xs.filter((x) => x > s).length;
          return {
            kind: "predict",
            title: "Algoritmaya nesne vermek",
            prompt: "Program sonunda adet kaç olur?",
            code: fprog(
              [
                "struct Buyuk {",
                "    int sinir;",
                "    bool operator()(int x) const { return x > sinir; }",
                "};",
              ],
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                `int adet = static_cast<int>(std::count_if(v.begin(), v.end(), Buyuk{${s}}));`,
              ],
              [
                "#include <algorithm>",
                "#include <iostream>",
                "#include <vector>",
              ],
            ),
            fields: [
              { key: "adet", label: "adet", answer: n, format: "signed" },
            ],
            traps: [],
            hints: [`count_if her eleman için nesneyi çağırır: x > ${s} mi?`],
            solution: [
              `${s} değerinden büyük olanlar: ${xs.filter((x) => x > s).join(", ") || "yok"}. Adet ${n}.`,
            ],
          };
        },
      },
      {
        name: "tür yaz",
        make: (r) => {
          const a = int(r, 2, 9);
          const b = int(r, 2, 9);
          return {
            kind: "fill",
            title: "İmza",
            prompt:
              "İki int alıp int döndüren herhangi bir işi saklayan değişken için imzayı yaz.",
            code: prog(
              [
                "std::function<___> is = [](int a, int b) { return a * b; };",
                `std::cout << is(${a}, ${b}) << "\\n";`,
              ],
              FN,
            ),
            accept: [["int(int, int)", "int (int, int)", "int(int,int)"]],
            answer: ["int(int, int)"],
            expected: [String(a * b)],
            traps: [
              {
                blank: 0,
                values: ["int, int", "int,int"],
                message:
                  "Dönüş türü önce, parametreler parantez içinde yazılır.",
              },
              {
                blank: 0,
                values: ["int(int)"],
                message: "Lambda iki parametre alıyor.",
              },
            ],
            hints: [
              "Önce dönüş türü, sonra parantez içinde parametre türleri.",
            ],
            solution: [`int(int, int): ${a} × ${b} = ${a * b}.`],
          };
        },
      },
    ]),
    generator("zor-fnesne", 1, "Zor", [
      {
        name: "kopya sayaç",
        make: (r) => {
          const a = int(r, 2, 9);
          return outEx(
            "Sayaç kimde arttı?",
            fprog(
              SAYAC,
              [
                "IkiKat f;",
                "std::function<int(int)> g = f;",
                `int x = g(${a}) + g(1);`,
                'std::cout << x << " " << f.cagri << "\\n";',
              ],
              FN,
            ),
            [`${a * 2 + 2} 0`],
            [
              "g, f'nin kopyasını saklar. Çağrılar kopyanın sayacını artırır; f.cagri 0 kalır.",
            ],
            ["std::function nesnenin kendisini mi, kopyasını mı tutar?"],
            [
              {
                output: [`${a * 2 + 2} 2`],
                message: "Sayaç g içindeki kopyada 2 oldu. f hiç çağrılmadı.",
              },
            ],
          );
        },
      },
      {
        name: "yakalayan lambda",
        make: (r) => ({
          kind: "choice",
          title: "Neden derlenmiyor?",
          prompt: "Bu program neden derlenmez?",
          code: prog([
            `int ek = ${int(r, 2, 9)};`,
            "int (*f)(int) = [ek](int x) { return x + ek; };",
            'std::cout << f(1) << "\\n";',
          ]),
          compileError: true,
          badCode: true,
          questions: [
            {
              id: "q",
              label: "Cevap",
              options: [
                "Lambda bir değişken yakalıyor; fonksiyon işaretçisine dönüşemez",
                "Lambda hiçbir zaman değişkende saklanamaz",
                "ek değişkeni const olmadığı için yakalanamaz",
                "f adı C++'ta ayrılmış bir sözcüktür",
              ],
              answer:
                "Lambda bir değişken yakalıyor; fonksiyon işaretçisine dönüşemez",
              why: {
                "Lambda hiçbir zaman değişkende saklanamaz":
                  "auto ya da std::function ile saklanabilir.",
                "ek değişkeni const olmadığı için yakalanamaz":
                  "Değerle yakalama const istemez.",
                "f adı C++'ta ayrılmış bir sözcüktür": "f sıradan bir addır.",
              },
            },
          ],
          hints: [
            "İşaretçi yalnız bir adres tutar. ek'in değeri nerede saklanacak?",
          ],
          solution: [
            "Lambda bir değişken yakalıyor; fonksiyon işaretçisine dönüşemez",
            "std::function<int(int)> f ya da auto f yazılırsa derlenir.",
          ],
        }),
      },
      {
        name: "tasarım",
        make: (r) =>
          concept(
            r,
            "Doğru araç",
            [
              {
                p: "Dugme sınıfı, tıklanınca çalışacak işi üyesinde saklayacak. İşler bazen fonksiyon, bazen değişken yakalayan lambda olacak. Üyenin türü ne olmalı?",
                a: "std::function<void()>",
                w: {
                  "void (*)()": "Değişken yakalayan lambda bu türe dönüşmez.",
                  auto: "Sınıfın static olmayan üyesi auto ile bildirilemez.",
                  "std::string": "İşin adını saklar, kendisini değil.",
                },
                h: "Hangi tür iki işi de saklayabilir ve üye olarak yazılabilir?",
              },
              {
                p: "Bir fonksiyon, yerel sayaç değişkenini [&sayac] ile yakalayan lambdayı std::function olarak döndürüyor. Sorun nedir?",
                a: "Fonksiyon bitince sayac yok olur; lambda ölü bir referansı kullanır",
                w: {
                  "std::function döndürülemez":
                    "Sıradan bir değer gibi döndürülür.",
                  "Sorun yok; std::function sayac'ı yaşatır":
                    "std::function yalnız lambdayı saklar; lambda içinde ise referans vardır.",
                  "Referansla yakalama derlenmez":
                    "Derlenir; hata çalışırken ortaya çıkar.",
                },
                h: "Lambda çağrıldığında sayac hâlâ yaşıyor mu?",
              },
            ],
            "Saklanacak işin türünü ve ömrünü düşün.",
          ),
      },
    ]),
  ],
  sources: [
    ref("utility/functional/function", "std::function"),
    ref("utility/functional", "Fonksiyon nesneleri"),
    ref("language/pointer", "Fonksiyon işaretçileri"),
  ],
};
