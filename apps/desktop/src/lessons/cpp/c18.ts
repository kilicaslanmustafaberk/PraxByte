/**
 * C18 Şablonlar (0.7.1D): fonksiyon şablonları, sınıf şablonları ve C++20 concepts.
 * Bütün örnekler MSVC ile derlenip çalıştırılır; derlenmemesi gereken örnekler (tür çıkarımı
 * çatışması, concept'i sağlamayan tür) compileError olarak sınanır.
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import type { Q } from "./common.ts";
import { at, concept, fprog, outEx, ref, st } from "./common.ts";

const STR = ["#include <iostream>", "#include <string>"];
const VEC = ["#include <iostream>", "#include <string>", "#include <vector>"];
const CON = [
  "#include <concepts>",
  "#include <iostream>",
  "#include <string>",
  "#include <vector>",
];
const fmt = (x: number) => `${Number(x.toPrecision(6))}`;

/* ================= Ders: Fonksiyon şablonları ================= */

const EN_BUYUK = [
  "template <typename T>",
  "T enBuyuk(T a, T b) {",
  "    return a > b ? a : b;",
  "}",
];
const FT_TRACE = fprog(
  EN_BUYUK,
  [
    "int x = enBuyuk(3, 7);",
    "double y = enBuyuk(2.5, 1.5);",
    'std::string s = enBuyuk<std::string>("elma", "armut");',
    'std::cout << x << " " << y << " " << s << "\\n";',
  ],
  STR,
);

const fonksiyonSablonu: LessonContent = {
  id: "cpp.c18-fonksiyon-sablonu",
  topic: "cpp.C18.fonksiyon-sablonu",
  why: "İki int'ten büyüğünü bulan fonksiyonu yazdıktan sonra aynısını double, string ve tarih için de isteriz. Gövde her seferinde aynıdır; yalnız tür değişir. Aşırı yükleme ile dört kopya yazmak tekrar ve hata kaynağıdır. Fonksiyon şablonu (function template), türü bir parametre yapar; derleyici her tür için gereken sürümü kendisi üretir.",
  use: "Standart kütüphanedeki std::max, std::sort ve std::swap birer şablondur. İstatistik fonksiyonları (ortalama, en büyük), takas, arama ve dönüştürme yardımcıları her türle çalışsın diye şablon olarak yazılır.",
  intro: [
    {
      heading: "template yazımı",
      paragraphs: [
        "template <typename T> satırı, ardından gelen fonksiyonda T'nin bir tür parametresi olduğunu söyler. T enBuyuk(T a, T b) gövdesinde T, sanki gerçek bir türmüş gibi kullanılır. typename yerine class da yazılabilir; anlamı aynıdır.",
      ],
    },
    {
      heading: "Tür çıkarımı",
      paragraphs: [
        "enBuyuk(3, 7) çağrısında derleyici argümanlara bakarak T = int olduğunu çıkarır (template argument deduction) ve enBuyuk<int> sürümünü üretir (instantiation). enBuyuk(2.5, 1.5) için ayrıca enBuyuk<double> üretilir. Adım adım izlemede aynı şablondan üç farklı fonksiyon oluşuyor.",
      ],
    },
    {
      heading: "Açık tür belirtme",
      paragraphs: [
        'Tür, açılı parantezle açıkça da verilebilir: enBuyuk<std::string>("elma", "armut"). Bu örnekte gereklidir: tırnak içindeki metinler std::string değil karakter dizisidir; T çıkarımı onlar için metin karşılaştırması yapmazdı. Argümanların türleri çatıştığında da (enBuyuk(3, 7.5): int mi double mı?) açık tür belirtmek gerekir.',
      ],
      code: fprog(
        EN_BUYUK,
        ["double d = enBuyuk<double>(3, 7.5);", 'std::cout << d << "\\n";'],
        STR,
      ),
      output: ["7.5"],
    },
  ],
  details: [
    {
      heading: "Çatışan tür çıkarımı",
      paragraphs: [
        "Aşağıdaki çağrıda 3 için T = int, 7.5 için T = double çıkar; T tek bir tür olmak zorunda olduğundan program derlenmez.",
      ],
      code: fprog(EN_BUYUK, ['std::cout << enBuyuk(3, 7.5) << "\\n";'], STR),
      compileError: true,
    },
    {
      heading: "Şablon hataları",
      paragraphs: [
        "Şablon, kullanıldığı türün gövdedeki her işlemi desteklemesini bekler. > işleci olmayan bir türle enBuyuk çağrılırsa hata, şablonun içindeki satırda ve çoğu zaman uzun bir iletiyle bildirilir. C++20 concepts (bu modülün son dersi) bu iletileri kısaltır ve hatayı çağrı yerine taşır.",
      ],
      code: fprog(
        [...EN_BUYUK, "", "struct Nokta {", "    int x;", "    int y;", "};"],
        [
          "Nokta a{1, 2};",
          "Nokta b{3, 4};",
          "Nokta c = enBuyuk(a, b);",
          'std::cout << c.x << "\\n";',
        ],
        STR,
      ),
      compileError: true,
    },
    {
      heading: "Şablon mu, sıradan fonksiyon mu?",
      paragraphs: [
        "Aynı adla hem şablon hem sıradan fonksiyon varsa ve argümanlar sıradan fonksiyona tam uyuyorsa sıradan fonksiyon seçilir.",
      ],
      code: fprog(
        [
          "template <typename T>",
          "void yaz(T x) {",
          '    std::cout << "sablon " << x << "\\n";',
          "}",
          "",
          "void yaz(int x) {",
          '    std::cout << "int " << x << "\\n";',
          "}",
        ],
        ["yaz(5);", "yaz(2.5);", "yaz<int>(7);"],
        STR,
      ),
      output: ["int 5", "sablon 2.5", "sablon 7"],
    },
  ],
  trace: {
    code: FT_TRACE,
    vars: ["x", "y", "s"],
    steps: [
      st(
        null,
        {},
        [],
        "enBuyuk bir şablon: henüz hiçbir türe bağlı değil. Derleyici her çağrıda gereken sürümü üretir.",
      ),
      st(
        at(FT_TRACE, "int x = enBuyuk(3, 7);"),
        { x: "7" },
        [],
        "Argümanlar int: T = int çıkarıldı, enBuyuk<int> üretildi. 3 > 7 yanlış, 7 döner.",
      ),
      st(
        at(FT_TRACE, "double y = enBuyuk(2.5, 1.5);"),
        { x: "7", y: "2.5" },
        [],
        "Argümanlar double: ayrı bir sürüm, enBuyuk<double>.",
      ),
      st(
        at(FT_TRACE, 'std::string s = enBuyuk<std::string>("elma", "armut");'),
        { x: "7", y: "2.5", s: '"elma"' },
        [],
        'Tür açıkça verildi: metinler std::string olarak alfabetik karşılaştırıldı; "elma" > "armut".',
      ),
      st(
        at(FT_TRACE, 'std::cout << x << " " << y << " " << s << "\\n";'),
        { x: "7", y: "2.5", s: '"elma"' },
        ["7 2.5 elma"],
        "Tek bir şablondan üç ayrı fonksiyon üretildi.",
      ),
    ],
  },
  terms: [
    {
      tr: "Şablon",
      en: "template",
      meaning: "Türü parametre olan fonksiyon ya da sınıf kalıbı.",
    },
    {
      tr: "Tür parametresi",
      en: "type parameter",
      meaning: "template <typename T> içindeki T.",
    },
    {
      tr: "Tür çıkarımı",
      en: "template argument deduction",
      meaning: "Derleyicinin T'yi argümanlardan bulması.",
    },
    {
      tr: "Örnekleme",
      en: "instantiation",
      meaning: "Şablondan belirli bir tür için gerçek fonksiyonun üretilmesi.",
    },
  ],
  mistakes: [
    {
      mistake: "Farklı türde argümanlarla çağırmak: enBuyuk(3, 7.5)",
      why: "T hem int hem double olamaz; derlenmez.",
      fix: "enBuyuk<double>(3, 7.5) ya da 3.0 yaz.",
    },
    {
      mistake: "Metin sabitlerini şablona doğrudan vermek",
      why: '"elma" bir karakter dizisidir; T const char* olur ve > metni değil adresleri karşılaştırır.',
      fix: "enBuyuk<std::string>(...) ya da std::string nesneleri kullan.",
    },
    {
      mistake: "Şablonun her türle çalışacağını sanmak",
      why: "Gövdedeki işlemleri (>, +) desteklemeyen türlerde derleme hatası olur.",
      fix: "Gerekli işlemleri belgele; C++20'de concept ile kısıtla.",
    },
  ],
  realWorld: [
    "Standart kütüphanedeki std::max, std::min, std::swap ve std::sort fonksiyon şablonudur.",
    "Ölçüm yazılımları sıcaklık (double) ve sayaç (int) verileri için aynı istatistik şablonlarını kullanır.",
  ],
  exercises: [
    generator("kolay-fsablon", 1, "Kolay", [
      {
        name: "üç tür",
        make: (r, first) => {
          const a = first ? 4 : int(r, -9, 20);
          const b = first ? 9 : int(r, -9, 20);
          const c = first ? 1.5 : int(r, 1, 9) + 0.5;
          const d = first ? 0.5 : int(r, 1, 9) + 0.25;
          return outEx(
            "enBuyuk",
            fprog(
              EN_BUYUK,
              [
                `std::cout << enBuyuk(${a}, ${b}) << " " << enBuyuk(${c}, ${d}) << "\\n";`,
              ],
              STR,
            ),
            [`${Math.max(a, b)} ${fmt(Math.max(c, d))}`],
            [
              "İlk çağrıda T = int, ikincide T = double çıkarıldı; iki ayrı sürüm üretildi.",
            ],
            ["Her çağrının argüman türüne bak."],
          );
        },
      },
      {
        name: "çıkarım",
        make: (r) =>
          concept(
            r,
            "Tür çıkarımı",
            [
              {
                p: "template <typename T> T enBuyuk(T a, T b); için enBuyuk(2, 9) çağrısında T nedir?",
                a: "int",
                w: {
                  double: "Argümanlar tamsayı sabiti.",
                  auto: "T somut bir türe bağlanır.",
                  Belirlenemez: "İki argüman da int.",
                },
              },
              {
                p: "enBuyuk(2, 9.5) çağrısı?",
                a: "Derlenmez: T için int ve double çatışıyor",
                w: {
                  "T = double olur": "Çıkarım dönüşüm yapmaz.",
                  "T = int olur, 9.5 kesilir":
                    "Çıkarım çatışması derleme hatasıdır.",
                  "Çalışırken hata": "Derleme hatasıdır.",
                },
              },
              {
                p: "template <typename T> yerine template <class T> yazılırsa?",
                a: "Anlam aynıdır",
                w: {
                  "T yalnız sınıf olabilir": "int de olabilir.",
                  Derlenmez: "Derlenir.",
                  "T yalnız temel tür olabilir": "Her tür olabilir.",
                },
              },
            ],
            "Çıkarım argümanlara bakar ve dönüşüm yapmaz.",
          ),
      },
      {
        name: "typename yaz",
        make: (r) => {
          const a = int(r, 1, 9);
          const b = int(r, 1, 9);
          return {
            kind: "fill",
            title: "Şablon başlığı",
            prompt: "T'yi bir tür parametresi olarak tanımla.",
            code: fprog(
              [
                "template <___ T>",
                "T topla(T a, T b) {",
                "    return a + b;",
                "}",
              ],
              [
                `std::cout << topla(${a}, ${b}) << " " << topla(${a}.5, 1.0) << "\\n";`,
              ],
              STR,
            ),
            accept: [["typename", "class"]],
            answer: ["typename"],
            expected: [`${a + b} ${fmt(a + 1.5)}`],
            traps: [
              {
                blank: 0,
                values: ["T"],
                message:
                  "Önce türün parametre olduğunu söyleyen anahtar sözcük gelir: typename T.",
              },
            ],
            hints: ["typename ya da class."],
            solution: [`typename: topla<int> ve topla<double> üretilir.`],
          };
        },
      },
    ]),
    generator("orta-fsablon", 1, "Orta", [
      {
        name: "dizi toplamı",
        make: (r) => {
          const xs = Array.from({ length: 4 }, () => int(r, 1, 20));
          const ys = [int(r, 1, 9) + 0.5, int(r, 1, 9) + 0.25];
          return {
            kind: "predict",
            title: "Her türle toplam",
            prompt: "Program sonunda a ve b kaç olur?",
            code: fprog(
              [
                "template <typename T>",
                "T topla(const T d[], int n) {",
                "    T s = T();",
                "    for (int i = 0; i < n; i++) {",
                "        s += d[i];",
                "    }",
                "    return s;",
                "}",
              ],
              [
                `int adet[4] = {${xs.join(", ")}};`,
                `double fiyat[2] = {${ys.join(", ")}};`,
                "int a = topla(adet, 4);",
                "double b = topla(fiyat, 2);",
              ],
              STR,
            ),
            fields: [
              {
                key: "a",
                label: "a",
                answer: xs.reduce((s, x) => s + x, 0),
                format: "signed",
              },
              {
                key: "b",
                label: "b",
                answer: (ys[0] as number) + (ys[1] as number),
                format: "real",
              },
            ],
            traps: [],
            hints: ["T() int için 0, double için 0.0'dır."],
            solution: [`a = ${xs.join(" + ")}; b = ${ys.join(" + ")}.`],
          };
        },
      },
      {
        name: "iki tür parametresi",
        make: (r) => {
          const a = int(r, 2, 9);
          const b = int(r, 1, 9) + 0.5;
          return outEx(
            "Farklı türler",
            fprog(
              [
                "template <typename A, typename B>",
                "double carp(A a, B b) {",
                "    return a * b;",
                "}",
              ],
              [
                `std::cout << carp(${a}, ${b}) << " " << carp(${a}, ${a}) << "\\n";`,
              ],
              STR,
            ),
            [`${fmt(a * b)} ${a * a}`],
            [
              "A ve B ayrı ayrı çıkarılır: ilk çağrıda A = int, B = double; çatışma yoktur.",
            ],
            ["İki ayrı tür parametresi."],
          );
        },
      },
      {
        name: "şablon mu sıradan mı",
        make: (r) => {
          const calls = [pick(r, ["5", "2.5", "'x'"]), pick(r, ["7", "1.5"])];
          const out = calls.map((c) =>
            /^\d+$/.test(c) ? `int ${c}` : `sablon ${c.replace(/'/g, "")}`,
          );
          return outEx(
            "Hangi yaz?",
            fprog(
              [
                "template <typename T>",
                "void yaz(T x) {",
                '    std::cout << "sablon " << x << "\\n";',
                "}",
                "",
                "void yaz(int x) {",
                '    std::cout << "int " << x << "\\n";',
                "}",
              ],
              calls.map((c) => `yaz(${c});`),
              STR,
            ),
            out,
            [
              "Argüman tam olarak int ise sıradan fonksiyon seçilir; diğer türler için şablon kendi sürümünü üretir (char için de, çünkü şablon tam eşleşme verir).",
            ],
            ["Tam eşleşme önce sıradan fonksiyonda aranır."],
          );
        },
      },
    ]),
    generator("zor-fsablon", 1, "Zor", [
      {
        name: "örnekleme",
        make: (r) => {
          const q: Q[] = [
            {
              p: "enBuyuk(1, 2), enBuyuk(3, 4) ve enBuyuk(1.5, 2.5) çağrıları için derleyici kaç sürüm üretir?",
              a: "2: enBuyuk<int> ve enBuyuk<double>",
              w: {
                "3": "Aynı tür için tek sürüm üretilir.",
                "1": "int ve double ayrı sürümlerdir.",
                "0; şablon çalışırken yorumlanır":
                  "Sürümler derleme sırasında üretilir.",
              },
            },
            {
              p: "Şablon hataları neden çoğu zaman uzun ve şablonun içinde görünür?",
              a: "Tür, gövdedeki bir işlemi desteklemediği an derleyici orada hata verir ve örnekleme zincirini anlatır",
              w: {
                "Şablonlar hatalı yazılır":
                  "Hata türün eksik işleminden kaynaklanır.",
                "Derleyici yavaştır": "İleti uzunluğu hızla ilgili değildir.",
                "Şablon hataları çalışırken çıkar": "Derleme sırasında çıkar.",
              },
            },
            {
              p: 'enBuyuk("elma", "armut") (açık tür olmadan) neden yanlış sonuç verebilir?',
              a: "T const char* olur; > metinleri değil adresleri karşılaştırır",
              w: {
                Derlenmez: "Derlenir.",
                'Her zaman "elma" döner': "Sonuç adreslere bağlıdır.",
                "T std::string olur":
                  "Tırnak içindeki metin std::string değildir.",
              },
            },
          ];
          return concept(
            r,
            "Şablonların işleyişi",
            q,
            "Şablon derleme sırasında türe göre çoğaltılır.",
          );
        },
      },
      {
        name: "istatistik",
        make: (r) => {
          const xs = Array.from({ length: 5 }, () => int(r, 1, 50));
          const ys = [int(r, 1, 9) + 0.5, int(r, 1, 9) + 0.5, int(r, 1, 9)];
          const lo = (a: number[]) => Math.min(...a);
          const hi = (a: number[]) => Math.max(...a);
          return outEx(
            "Aralık genişliği",
            fprog(
              [
                "template <typename T>",
                "T genislik(const std::vector<T>& v) {",
                "    T enK = v[0];",
                "    T enB = v[0];",
                "    for (const T& x : v) {",
                "        if (x < enK) {",
                "            enK = x;",
                "        }",
                "        if (x > enB) {",
                "            enB = x;",
                "        }",
                "    }",
                "    return enB - enK;",
                "}",
              ],
              [
                `std::vector<int> adet = {${xs.join(", ")}};`,
                `std::vector<double> sicaklik = {${ys.join(", ")}};`,
                'std::cout << genislik(adet) << " " << genislik(sicaklik) << "\\n";',
              ],
              VEC,
            ),
            [`${hi(xs) - lo(xs)} ${fmt(hi(ys) - lo(ys))}`],
            [
              "T, std::vector<T>'den çıkarıldı: ilk çağrıda int, ikincide double. Fonksiyon bir kez yazıldı.",
            ],
            ["En büyük eksi en küçük."],
          );
        },
      },
      {
        name: "takas",
        make: (r) => {
          const a = pick(r, ["Ece", "Mert", "Ada"]);
          const b = pick(r, ["Can", "Elif", "Bora"]);
          const x = int(r, 1, 9);
          const y = int(r, 10, 20);
          return outEx(
            "Referansla şablon",
            fprog(
              [
                "template <typename T>",
                "void takas(T& a, T& b) {",
                "    T gecici = a;",
                "    a = b;",
                "    b = gecici;",
                "}",
              ],
              [
                `int x = ${x};`,
                `int y = ${y};`,
                `std::string s = "${a}";`,
                `std::string t = "${b}";`,
                "takas(x, y);",
                "takas(s, t);",
                'std::cout << x << " " << y << " " << s << " " << t << "\\n";',
              ],
              STR,
            ),
            [`${y} ${x} ${b} ${a}`],
            [
              "Parametreler referans olduğu için asıl değişkenler değişti; şablon int ve std::string için ayrı ayrı örneklendi.",
            ],
            ["T& referanstır."],
          );
        },
      },
    ]),
  ],
  sources: [ref("language/function_template", "Fonksiyon şablonları")],
};

/* ================= Ders: Sınıf şablonları ================= */

const DEPO = [
  "template <typename T>",
  "class Depo {",
  "public:",
  "    std::vector<T> ogeler;",
  "",
  "    void ekle(const T& x) {",
  "        ogeler.push_back(x);",
  "    }",
  "",
  "    T toplam() const {",
  "        T s = T();",
  "        for (const T& x : ogeler) {",
  "            s += x;",
  "        }",
  "        return s;",
  "    }",
  "};",
];

const CT_TRACE = fprog(
  DEPO,
  [
    "Depo<int> adet;",
    "adet.ekle(3);",
    "adet.ekle(4);",
    "Depo<double> agirlik;",
    "agirlik.ekle(1.5);",
    "agirlik.ekle(2.25);",
    'std::cout << adet.toplam() << " " << agirlik.toplam() << "\\n";',
  ],
  VEC,
);

const sinifSablonu: LessonContent = {
  id: "cpp.c18-sinif-sablonu",
  topic: "cpp.C18.sinif-sablonu",
  why: 'std::vector<int> ve std::vector<std::string> aynı sınıfın iki ayrı kullanımıdır: vector bir sınıf şablonudur. Kendi kapsayıcılarımızı ya da "bir değer ve birimi", "iki değerden oluşan çift" gibi yapıları da her tür için ayrı ayrı yazmak yerine bir kez, türü parametre yaparak yazabiliriz.',
  use: "Standart kapsayıcılar (vector, map, set), std::optional, std::pair ve akıllı pointer'lar sınıf şablonudur. Depo, ölçüm tamponu ve önbellek gibi her türle çalışacak yapılar da şablon olarak yazılır.",
  intro: [
    {
      heading: "Sınıf şablonu",
      paragraphs: [
        "template <typename T> class Depo { ... }; satırından sonra Depo tek başına bir tür değildir; Depo<int> ve Depo<double> türdür. Her biri için derleyici ayrı bir sınıf üretir. Üye fonksiyonlar sınıfın içinde tanımlandığında başka bir şey yazmak gerekmez.",
        "Adım adım izleme aynı şablondan iki farklı depo kullanıyor.",
      ],
    },
    {
      heading: "Şablon parametreleri",
      paragraphs: [
        "Şablon parametresi tür olmak zorunda değildir: template <typename T, int N> class Tampon, derleme sırasında bilinen bir tamsayı da alır. std::array<int, 5> bu biçimdedir. Tampon<int, 3> ile Tampon<int, 4> farklı türlerdir.",
      ],
      code: fprog(
        [
          "template <typename T, int N>",
          "class Tampon {",
          "public:",
          "    T veri[N] = {};",
          "",
          "    int boyut() const {",
          "        return N;",
          "    }",
          "};",
        ],
        [
          "Tampon<int, 3> a;",
          "Tampon<double, 8> b;",
          "a.veri[2] = 7;",
          'std::cout << a.boyut() << " " << b.boyut() << " " << a.veri[2] << "\\n";',
        ],
        STR,
      ),
      output: ["3 8 7"],
    },
  ],
  details: [
    {
      heading: "CTAD (C++17)",
      paragraphs: [
        "Sınıf şablonu argüman çıkarımı (class template argument deduction, CTAD) ile kurucuya verilen değerlerden tür çıkarılabilir: std::vector v = {1, 2, 3}; yazınca std::vector<int> olur; std::pair p(3, 2.5); std::pair<int, double> olur.",
      ],
      code: fprog(
        [
          "template <typename T>",
          "class Kutu {",
          "public:",
          "    T deger;",
          "",
          "    Kutu(T d) : deger(d) {",
          "    }",
          "};",
        ],
        [
          "Kutu a(5);",
          "Kutu b(2.5);",
          "std::vector v = {4, 5, 6};",
          'std::cout << a.deger + 1 << " " << b.deger * 2 << " " << v.size() << "\\n";',
        ],
        VEC,
      ),
      output: ["6 5 3"],
    },
    {
      heading: "Her örnekleme ayrı bir türdür",
      paragraphs: [
        "Depo<int> ile Depo<double> birbirine atanamaz; ortak hiçbir şeyleri yoktur. Aşağıdaki program derlenmez.",
      ],
      code: fprog(
        DEPO,
        [
          "Depo<int> a;",
          "Depo<double> b;",
          "b = a;",
          'std::cout << "olmaz\\n";',
        ],
        VEC,
      ),
      compileError: true,
    },
  ],
  trace: {
    code: CT_TRACE,
    vars: ["adet.toplam()", "agirlik.toplam()", "adet.ogeler.size()"],
    steps: [
      st(
        at(CT_TRACE, "Depo<int> adet;"),
        { "adet.toplam()": "0", "adet.ogeler.size()": "0" },
        [],
        "Depo<int>: T = int olan sınıf üretildi. ogeler bir std::vector<int>.",
      ),
      st(
        at(CT_TRACE, "adet.ekle(3);"),
        { "adet.toplam()": "3", "adet.ogeler.size()": "1" },
        [],
        "3 eklendi.",
      ),
      st(
        at(CT_TRACE, "adet.ekle(4);"),
        { "adet.toplam()": "7", "adet.ogeler.size()": "2" },
        [],
        "toplam() 3 + 4 = 7.",
      ),
      st(
        at(CT_TRACE, "Depo<double> agirlik;"),
        { "agirlik.toplam()": "0" },
        [],
        "Aynı şablondan ikinci, bağımsız bir sınıf: Depo<double>.",
      ),
      st(
        at(CT_TRACE, "agirlik.ekle(2.25);"),
        { "agirlik.toplam()": "3.75", "adet.toplam()": "7" },
        [],
        "double toplam: 1.5 + 2.25. adet hiç etkilenmedi.",
      ),
      st(
        at(
          CT_TRACE,
          'std::cout << adet.toplam() << " " << agirlik.toplam() << "\\n";',
        ),
        {},
        ["7 3.75"],
        "Kod bir kez yazıldı, iki türle kullanıldı.",
      ),
    ],
  },
  terms: [
    {
      tr: "Sınıf şablonu",
      en: "class template",
      meaning: "Türü parametre olan sınıf kalıbı.",
    },
    {
      tr: "Tür olmayan şablon parametresi",
      en: "non-type template parameter",
      meaning: "Şablona verilen derleme zamanı değeri (ör. int N).",
    },
    {
      tr: "Sınıf şablonu argüman çıkarımı",
      en: "CTAD",
      meaning: "Şablon argümanlarının kurucu argümanlarından çıkarılması.",
    },
  ],
  mistakes: [
    {
      mistake: "Şablon adını tür sanmak: Depo d;",
      why: "Kurucudan çıkarım yapılamıyorsa tür argümanı gerekir.",
      fix: "Depo<int> d; yaz.",
    },
    {
      mistake: "Depo<int> ile Depo<double>'ı aynı tür sanmak",
      why: "Her örnekleme ayrı bir sınıftır; atanamaz, aynı static üyeyi paylaşmaz.",
      fix: "Gerekiyorsa dönüştüren bir fonksiyon yaz.",
    },
    {
      mistake: "Tür olmayan parametreye çalışma zamanı değeri vermek",
      why: "Tampon<int, n> için n derleme sırasında bilinmelidir.",
      fix: "Sabit kullan ya da boyutu değişecekse std::vector seç.",
    },
  ],
  realWorld: [
    "Depo yazılımlarında Depo<Urun>, Depo<Yedek_Parca> gibi aynı kurallarla çalışan stok tutucular tek bir şablondan üretilir.",
    "Gömülü sistemlerde sabit boyutlu ölçüm tamponları Tampon<float, 64> gibi tür olmayan parametrelerle tanımlanır; dinamik bellek gerekmez.",
  ],
  exercises: [
    generator("kolay-ssablon", 1, "Kolay", [
      {
        name: "kutu",
        make: (r, first) => {
          const a = first ? 5 : int(r, 1, 50);
          const b = first ? "kalem" : pick(r, ["defter", "silgi", "cetvel"]);
          return outEx(
            "Kutu<T>",
            fprog(
              [
                "template <typename T>",
                "class Kutu {",
                "public:",
                "    T deger;",
                "",
                "    T al() const {",
                "        return deger;",
                "    }",
                "};",
              ],
              [
                `Kutu<int> a{${a}};`,
                `Kutu<std::string> b{"${b}"};`,
                'std::cout << a.al() * 2 << " " << b.al() + "!" << "\\n";',
              ],
              STR,
            ),
            [`${a * 2} ${b}!`],
            [
              "Kutu<int>'te deger int, Kutu<std::string>'te string'dir; + metni birleştirir.",
            ],
            ["Her kutunun T'si farklı."],
          );
        },
      },
      {
        name: "ayrı türler",
        make: (r) =>
          concept(
            r,
            "Örnekleme",
            [
              {
                p: "Depo<int> ve Depo<double> için hangisi doğrudur?",
                a: "İki ayrı sınıftır",
                w: {
                  "Aynı sınıftır": "Her tür için ayrı sınıf üretilir.",
                  "Depo<double> Depo<int>'ten türetilir":
                    "Aralarında kalıtım yoktur.",
                  "Yalnız biri kullanılabilir":
                    "İkisi birlikte kullanılabilir.",
                },
              },
              {
                p: "std::vector neden bir sınıf şablonudur?",
                a: "Eleman türü şablon parametresidir: std::vector<int>, std::vector<std::string>",
                w: {
                  "Çünkü büyüyebilir": "Büyümek şablon olmayı gerektirmez.",
                  Değildir: "std::vector<T> bir şablondur.",
                  "Çünkü iterator'ı vardır":
                    "Iterator şablon olmayı gerektirmez.",
                },
              },
              {
                p: "template <typename T, int N> class Tampon için Tampon<int, 3> ile Tampon<int, 4>?",
                a: "Farklı türlerdir",
                w: {
                  "Aynı türdür": "N de türün parçasıdır.",
                  "Tampon<int, 4> derlenmez": "Derlenir.",
                  "N çalışırken değiştirilebilir":
                    "N derleme zamanı sabitidir.",
                },
              },
            ],
            "Her farklı argüman, ayrı bir tür.",
          ),
      },
      {
        name: "tür argümanı",
        make: (r) => {
          const v = int(r, 1, 9) + 0.5;
          return {
            kind: "fill",
            title: "Doğru tür",
            prompt: "Kesirli değeri kaybetmeden saklayacak türü yaz.",
            code: fprog(
              [
                "template <typename T>",
                "class Kutu {",
                "public:",
                "    T deger;",
                "};",
              ],
              [`Kutu<___> k{${v}};`, 'std::cout << k.deger * 2 << "\\n";'],
              STR,
            ),
            accept: [["double", "float", "long double"]],
            answer: ["double"],
            expected: [fmt(v * 2)],
            traps: [
              {
                blank: 0,
                values: ["int"],
                message:
                  "int kesirli kısmı tutamaz; {} ile daraltıcı dönüşüm de derlenmez.",
              },
            ],
            hints: ["Ondalıklı sayı türü."],
            solution: [`Kutu<double>: ${v} × 2 = ${fmt(v * 2)}.`],
          };
        },
      },
    ]),
    generator("orta-ssablon", 1, "Orta", [
      {
        name: "yığın şablonu",
        make: (r) => {
          const ops = Array.from({ length: 6 }, () =>
            r() < 0.65 ? int(r, 1, 9) : 0,
          );
          const s: number[] = [];
          for (const o of ops) {
            if (o) s.push(o);
            else if (s.length) s.pop();
          }
          return {
            kind: "predict",
            title: "Yigin<T>",
            prompt: "Program sonunda boyut ve ust kaç olur?",
            code: fprog(
              [
                "template <typename T>",
                "class Yigin {",
                "public:",
                "    std::vector<T> v;",
                "",
                "    void koy(const T& x) {",
                "        v.push_back(x);",
                "    }",
                "",
                "    void al() {",
                "        if (!v.empty()) {",
                "            v.pop_back();",
                "        }",
                "    }",
                "",
                "    T ust(const T& yoksa) const {",
                "        return v.empty() ? yoksa : v.back();",
                "    }",
                "};",
              ],
              [
                "Yigin<int> y;",
                ...ops.map((o) => (o ? `y.koy(${o});` : "y.al();")),
                "int boyut = static_cast<int>(y.v.size());",
                "int ust = y.ust(-1);",
              ],
              VEC,
            ),
            fields: [
              {
                key: "boyut",
                label: "boyut",
                answer: s.length,
                format: "signed",
              },
              {
                key: "ust",
                label: "ust",
                answer: s.length ? (s[s.length - 1] as number) : -1,
                format: "signed",
              },
            ],
            traps: [],
            hints: ["al() boş yığında bir şey yapmaz."],
            solution: [`Kalan: [${s.join(", ")}].`],
          };
        },
      },
      {
        name: "tampon boyutu",
        make: (r) => {
          const n = int(r, 2, 6);
          const k = int(r, 1, 9);
          return outEx(
            "Tür olmayan parametre",
            fprog(
              [
                "template <typename T, int N>",
                "class Tampon {",
                "public:",
                "    T veri[N] = {};",
                "",
                "    T toplam() const {",
                "        T s = T();",
                "        for (int i = 0; i < N; i++) {",
                "            s += veri[i];",
                "        }",
                "        return s;",
                "    }",
                "};",
              ],
              [
                `Tampon<int, ${n}> t;`,
                `for (int i = 0; i < ${n}; i++) {`,
                `    t.veri[i] = i * ${k};`,
                "}",
                'std::cout << sizeof(t.veri) / sizeof(t.veri[0]) << " " << t.toplam() << "\\n";',
              ],
              STR,
            ),
            [`${n} ${(k * n * (n - 1)) / 2}`],
            [
              `N = ${n} derleme sırasında bilindiği için dizi boyutu olarak kullanılabildi. Toplam 0 + ${k} + ... = ${(k * n * (n - 1)) / 2}.`,
            ],
            ["veri[i] = i × k."],
          );
        },
      },
      {
        name: "CTAD",
        make: (r) => {
          const a = int(r, 1, 9);
          const c = pick(r, ["A", "Z", "k"]);
          const d = int(r, 1, 9) + 0.5;
          return outEx(
            "Çıkarılan türler",
            fprog(
              [],
              [
                `std::pair p(${a}, '${c}');`,
                `std::pair q(${d}, std::string("kg"));`,
                'std::cout << p.first + 1 << p.second << " " << q.first * 2 << q.second << "\\n";',
              ],
              [
                "#include <iostream>",
                "#include <string>",
                "#include <utility>",
              ],
            ),
            [`${a + 1}${c} ${fmt(d * 2)}kg`],
            [
              "p: std::pair<int, char>, q: std::pair<double, std::string>; türler kurucu argümanlarından çıkarıldı (CTAD).",
            ],
            ["first ve second ayrı türler."],
          );
        },
      },
    ]),
    generator("zor-ssablon", 1, "Zor", [
      {
        name: "static sayaç",
        make: (r) => {
          const a = int(r, 1, 4);
          const b = int(r, 1, 4);
          return outEx(
            "Her türün kendi static üyesi",
            fprog(
              [
                "template <typename T>",
                "class Sayac {",
                "public:",
                "    inline static int adet = 0;",
                "",
                "    Sayac() {",
                "        adet++;",
                "    }",
                "};",
              ],
              [
                ...Array.from({ length: a }, (_, i) => `Sayac<int> i${i};`),
                ...Array.from({ length: b }, (_, i) => `Sayac<double> d${i};`),
                'std::cout << Sayac<int>::adet << " " << Sayac<double>::adet << "\\n";',
              ],
              STR,
            ),
            [`${a} ${b}`],
            [
              "Sayac<int> ve Sayac<double> ayrı sınıflardır; her birinin kendi static adet üyesi vardır.",
            ],
            ["Static üye sınıfa aittir; burada iki sınıf var."],
            [
              {
                output: [`${a + b} ${a + b}`],
                message: "Örneklemeler static üyeyi paylaşmaz.",
              },
            ],
          );
        },
      },
      {
        name: "şablon üye",
        make: (r) => {
          const xs = [int(r, 1, 9), int(r, 1, 9)];
          const w = pick(r, ["ay", "yil", "gun"]);
          return outEx(
            "Etiketli değer",
            fprog(
              [
                "template <typename T>",
                "class Etiketli {",
                "public:",
                "    std::string etiket;",
                "    T deger;",
                "",
                "    std::string yazi() const {",
                '        return etiket + "=" + std::to_string(deger);',
                "    }",
                "};",
              ],
              [
                `Etiketli<int> a{"${w}", ${xs[0]}};`,
                `Etiketli<int> b{"adet", ${xs[1]}};`,
                'std::cout << a.yazi() << " " << b.yazi() << "\\n";',
              ],
              STR,
            ),
            [`${w}=${xs[0]} adet=${xs[1]}`],
            [
              "std::to_string, int değeri metne çevirir; şablon T = int için örneklendi.",
            ],
            ["etiket=deger biçimi."],
          );
        },
      },
      {
        name: "tasarım",
        make: (r) => {
          const q: Q[] = [
            {
              p: "Bir kütüphane sistemi Kitap, Dergi ve DVD için aynı ödünç kurallarıyla çalışan bir koleksiyon istiyor; türler arasında is-a ilişkisi yok. Uygun yol?",
              a: "Koleksiyon<T> sınıf şablonu",
              w: {
                "Üç ayrı kopya sınıf": "Tekrar ve tutarsızlık.",
                "Hepsini void* ile tutmak": "Tür güvenliği kaybolur.",
                "Kitap'tan Dergi'yi türetmek": "Dergi bir kitap değildir.",
              },
            },
            {
              p: "Kalıtım ile şablon arasındaki temel fark?",
              a: "Kalıtımda tür çalışırken (sanal çağrı), şablonda derleme sırasında seçilir",
              w: {
                "Fark yoktur":
                  "Biri çalışma zamanı, diğeri derleme zamanı çok biçimliliğidir.",
                "Şablonlar yavaştır":
                  "Tür derleme sırasında bilindiği için sanal çağrı maliyeti de yoktur.",
                "Kalıtım yalnız int ile çalışır": "Böyle bir kısıt yok.",
              },
            },
          ];
          return concept(
            r,
            "Ne zaman şablon?",
            q,
            "Aynı kod, farklı türler: şablon.",
          );
        },
      },
    ]),
  ],
  sources: [ref("language/class_template", "Sınıf şablonları")],
};

/* ================= Ders: Concepts ================= */

const SAYISAL = [
  "template <typename T>",
  "concept Sayisal = std::integral<T> || std::floating_point<T>;",
  "",
  "template <Sayisal T>",
  "T ortalama(T a, T b) {",
  "    return (a + b) / 2;",
  "}",
];
const CC_TRACE = fprog(
  SAYISAL,
  [
    "int i = ortalama(3, 8);",
    "double d = ortalama(3.0, 8.0);",
    'std::cout << i << " " << d << "\\n";',
  ],
  CON,
);

const concepts: LessonContent = {
  id: "cpp.c18-concepts",
  topic: "cpp.C18.concepts",
  why: 'Bir şablon her türle çağrılabilir; ama gövdesi yalnız bazı türlerde anlamlıdır. ortalama("a", "b") yazıldığında hata şablonun içinde, uzun ve anlaşılmaz bir iletiyle çıkar. C++20 concepts, şablonun hangi türleri kabul ettiğini açıkça yazmayı sağlar: kural bozulursa derleyici hatayı çağrı yerinde ve kısa bir iletiyle verir.',
  use: "Standart kütüphane algoritmalarının ranges sürümleri concept'lerle kısıtlıdır. İstatistik, birim dönüştürme ve sayısal hesap şablonları yalnız sayı türleriyle; çizim ve hesap şablonları yalnız gerekli üye fonksiyonları olan türlerle çalışsın diye concept kullanır.",
  intro: [
    {
      heading: "concept",
      paragraphs: [
        "concept, bir tür hakkında derleme sırasında doğru ya da yanlış olan bir kuraldır. template <typename T> concept Sayisal = std::integral<T> || std::floating_point<T>; Sayisal'ı \"tamsayı ya da kayan noktalı sayı türü\" olarak tanımlar. std::integral ve std::floating_point <concepts> başlığındaki standart concept'lerdir.",
      ],
    },
    {
      heading: "Kısıtlı şablon",
      paragraphs: [
        "template <Sayisal T> yazınca T yalnız Sayisal'ı sağlayan türler olabilir. Aynı kısıt requires ile de yazılabilir: template <typename T> requires Sayisal<T>. Adım adım izlemede ortalama int ve double ile çağrılıyor; tamsayı bölmesine dikkat.",
      ],
      code: fprog(
        SAYISAL,
        ['std::cout << ortalama(std::string("a"), std::string("b")) << "\\n";'],
        CON,
      ),
      compileError: true,
    },
    {
      heading: "Kısaltılmış şablon",
      paragraphs: [
        "C++20'de parametre türü olarak concept auto yazılabilir: void yaz(std::integral auto x) ile template <std::integral T> void yaz(T x) aynıdır. Kısa fonksiyonlarda okunurluğu artırır.",
      ],
      code: fprog(
        ["auto kare(std::integral auto x) {", "    return x * x;", "}"],
        ['std::cout << kare(7) << " " << kare(3L) << "\\n";'],
        CON,
      ),
      output: ["49 9"],
    },
  ],
  details: [
    {
      heading: "Standart concept'ler",
      paragraphs: ["<concepts> başlığında sık kullanılanlar:"],
      table: {
        head: ["Concept", "Anlamı", "Sağlayan örnek türler"],
        rows: [
          ["std::integral<T>", "Tamsayı türü", "int, long, char, bool"],
          ["std::floating_point<T>", "Kayan noktalı tür", "float, double"],
          ["std::same_as<T, U>", "T ile U aynı tür", "same_as<int, int>"],
          [
            "std::totally_ordered<T>",
            "<, >, <=, >= ve == anlamlı",
            "int, double, std::string",
          ],
        ],
      },
    },
    {
      heading: "requires ifadesi ile kendi concept'in",
      paragraphs: [
        'requires (T t) { t.alan(); } ifadesi "t.alan() yazılabilir olmalı" der. Böylece sınıflardan belirli üye fonksiyonları beklenebilir; kalıtım gerekmez.',
      ],
      code: fprog(
        [
          "template <typename T>",
          "concept AlaniVar = requires(const T& t) {",
          "    t.alan();",
          "};",
          "",
          "struct Kare {",
          "    double k;",
          "",
          "    double alan() const {",
          "        return k * k;",
          "    }",
          "};",
          "",
          "template <AlaniVar T>",
          "double toplamAlan(const std::vector<T>& v) {",
          "    double s = 0;",
          "    for (const T& x : v) {",
          "        s += x.alan();",
          "    }",
          "    return s;",
          "}",
        ],
        [
          "std::vector<Kare> v = {{1.0}, {2.0}};",
          'std::cout << toplamAlan(v) << "\\n";',
        ],
        CON,
      ),
      output: ["5"],
    },
  ],
  trace: {
    code: CC_TRACE,
    vars: ["i", "d"],
    steps: [
      st(
        null,
        {},
        [],
        "Sayisal, tamsayı ve kayan noktalı türleri kabul eden bir concept. ortalama yalnız bu türlerle çağrılabilir.",
      ),
      st(
        at(CC_TRACE, "int i = ortalama(3, 8);"),
        { i: "5" },
        [],
        "T = int: std::integral<int> doğru, kısıt sağlandı. (3 + 8) / 2 tamsayı bölmesiyle 5.",
      ),
      st(
        at(CC_TRACE, "double d = ortalama(3.0, 8.0);"),
        { i: "5", d: "5.5" },
        [],
        "T = double: std::floating_point<double> doğru. 11.0 / 2 = 5.5.",
      ),
      st(
        at(CC_TRACE, 'std::cout << i << " " << d << "\\n";'),
        { i: "5", d: "5.5" },
        ["5 5.5"],
        'std::string ile çağrılsaydı hata şablonun içinde değil, bu çağrı satırında "kısıt sağlanmadı" diye bildirilirdi.',
      ),
    ],
  },
  terms: [
    {
      tr: "Kavram",
      en: "concept",
      meaning:
        "Bir tür hakkında derleme zamanında doğrulanan adlandırılmış kural.",
    },
    {
      tr: "Kısıt",
      en: "constraint",
      meaning: "Şablon parametresine konan koşul.",
    },
    {
      tr: "requires ifadesi",
      en: "requires expression",
      meaning:
        "Bir türle hangi ifadelerin yazılabilmesi gerektiğini tanımlayan yapı.",
    },
    {
      tr: "Kısaltılmış şablon",
      en: "abbreviated function template",
      meaning:
        "Parametre türü yerine concept auto yazılarak tanımlanan şablon.",
    },
  ],
  mistakes: [
    {
      mistake: "char ve bool'un std::integral olmadığını sanmak",
      why: "İkisi de tamsayı türüdür; std::integral<char> ve std::integral<bool> doğrudur.",
      fix: "Yalnız belirli türler isteniyorsa daha dar bir concept yaz (ör. std::same_as).",
    },
    {
      mistake: "concept'in çalışma sırasında denetlendiğini sanmak",
      why: "Kısıtlar derleme sırasında denetlenir; çalışan programa maliyeti yoktur.",
      fix: "Çalışma zamanı denetimi gerekiyorsa if ya da istisna kullan.",
    },
    {
      mistake:
        "Kısıtı sağlayan türün gövdedeki her işlemi de desteklediğini varsaymak",
      why: "Concept yalnız yazdığın kuralı denetler; gövde başka işlemler kullanıyorsa yine şablon hatası çıkabilir.",
      fix: "Concept'i gövdenin gerçekten kullandığı işlemlere göre yaz.",
    },
  ],
  realWorld: [
    "Standart kütüphanedeki std::ranges::sort, aralığın rastgele erişimli ve öğelerinin sıralanabilir olmasını concept'lerle ister.",
    "Ölçüm ve istatistik kütüphaneleri hesap şablonlarını yalnız sayısal türlerle kullanılabilecek biçimde kısıtlar.",
  ],
  exercises: [
    generator("kolay-concept", 1, "Kolay", [
      {
        name: "ortalama",
        make: (r, first) => {
          const a = first ? 4 : int(r, 1, 20);
          const b = first ? 7 : int(r, 1, 20);
          return outEx(
            "int ve double",
            fprog(
              SAYISAL,
              [
                `std::cout << ortalama(${a}, ${b}) << " " << ortalama(${a}.0, ${b}.0) << "\\n";`,
              ],
              CON,
            ),
            [`${Math.trunc((a + b) / 2)} ${fmt((a + b) / 2)}`],
            [
              "int sürümünde tamsayı bölmesi kesir atar; double sürümünde atmaz.",
            ],
            ["Tamsayı bölmesi."],
          );
        },
      },
      {
        name: "kısıt nedir",
        make: (r) =>
          concept(
            r,
            "Concepts",
            [
              {
                p: 'template <Sayisal T> T ortalama(T, T); için ortalama(std::string("a"), std::string("b")) ne olur?',
                a: "Derleme hatası: kısıt sağlanmadı, çağrı yerinde bildirilir",
                w: {
                  "Çalışır, metinleri birleştirir": "string Sayisal değildir.",
                  "Çalışırken istisna": "Kısıtlar derlemede denetlenir.",
                  "Şablonun içinde uzun bir hata":
                    "Concept hatayı çağrı yerine taşır.",
                },
              },
              {
                p: "Concept'ler ne zaman denetlenir?",
                a: "Derleme sırasında",
                w: {
                  "Program açılırken": "Derlemede.",
                  "Her çağrıda çalışırken": "Çalışma zamanı maliyeti yoktur.",
                  "Hiç denetlenmez; yalnız açıklamadır": "Derleyici denetler.",
                },
              },
              {
                p: "void f(std::integral auto x) neye eşdeğerdir?",
                a: "template <std::integral T> void f(T x)",
                w: {
                  "void f(int x)": "Her tamsayı türüyle ayrı sürüm üretilir.",
                  "void f(auto x)": "Kısıt kaybolurdu.",
                  Derlenmez: "C++20'de geçerlidir.",
                },
              },
            ],
            "Concept = derleme zamanı kuralı.",
          ),
      },
      {
        name: "integral yaz",
        make: (r) => {
          const a = int(r, 2, 9);
          return {
            kind: "fill",
            title: "Yalnız tamsayılar",
            prompt: "T'yi tamsayı türleriyle sınırla.",
            code: fprog(
              [
                "template <typename T>",
                "    requires std::___<T>",
                "T ciftMi(T x) {",
                "    return x % 2 == 0;",
                "}",
              ],
              [
                `std::cout << ciftMi(${a}) << " " << ciftMi(${a + 1}) << "\\n";`,
              ],
              CON,
            ),
            accept: [["integral", "signed_integral"]],
            answer: ["integral"],
            expected: [`${a % 2 === 0 ? 1 : 0} ${(a + 1) % 2 === 0 ? 1 : 0}`],
            traps: [
              {
                blank: 0,
                values: ["floating_point"],
                message:
                  "% kayan noktalı sayılarda tanımlı değildir; tamsayı gerekir.",
              },
            ],
            hints: ["<concepts>'teki tamsayı concept'i."],
            solution: ["std::integral: % yalnız tamsayılarda anlamlıdır."],
          };
        },
      },
    ]),
    generator("orta-concept", 1, "Orta", [
      {
        name: "concept ile aşırı yükleme",
        make: (r) => {
          const args = [
            pick(r, ["7", "2.5", "'c'", "10", "0.75"]),
            pick(r, ["3", "1.25", "true"]),
          ];
          const kind = (s: string) =>
            /^\d+$/.test(s) || s.startsWith("'") || s === "true"
              ? "tam"
              : "ondalik";
          return outEx(
            "Hangi sürüm?",
            fprog(
              [
                "void tur(std::integral auto) {",
                '    std::cout << "tam\\n";',
                "}",
                "",
                "void tur(std::floating_point auto) {",
                '    std::cout << "ondalik\\n";',
                "}",
              ],
              args.map((a) => `tur(${a});`),
              CON,
            ),
            args.map(kind),
            [
              "Argümanın türü hangi concept'i sağlıyorsa o sürüm seçilir. char ve bool da tamsayı türüdür.",
            ],
            ["Argümanın türüne bak. char ve bool da tamsayı türü sayılır."],
          );
        },
      },
      {
        name: "kısaltılmış toplam",
        make: (r) => {
          const xs = Array.from({ length: 4 }, () => int(r, 1, 20));
          return {
            kind: "predict",
            title: "auto parametre",
            prompt: "Program sonunda t ve n kaç olur?",
            code: fprog(
              [
                "auto topla(const std::vector<int>& v, std::integral auto baslangic) {",
                "    auto s = baslangic;",
                "    for (int x : v) {",
                "        s += x;",
                "    }",
                "    return s;",
                "}",
              ],
              [
                `std::vector<int> v = {${xs.join(", ")}};`,
                "int t = topla(v, 100);",
                "int n = topla(v, 0);",
              ],
              CON,
            ),
            fields: [
              {
                key: "t",
                label: "t",
                answer: 100 + xs.reduce((a, b) => a + b, 0),
                format: "signed",
              },
              {
                key: "n",
                label: "n",
                answer: xs.reduce((a, b) => a + b, 0),
                format: "signed",
              },
            ],
            traps: [],
            hints: ["Başlangıç değerine eklenir."],
            solution: [`Toplam ${xs.join(" + ")}; t'de 100 eklenir.`],
          };
        },
      },
      {
        name: "hangi tür sağlar",
        make: (r) =>
          concept(
            r,
            "Standart concept'ler",
            [
              {
                p: "Hangisi std::integral'ı sağlamaz?",
                a: "double",
                w: {
                  char: "char bir tamsayı türüdür.",
                  bool: "bool da tamsayı türü sayılır.",
                  long: "long tamsayıdır.",
                },
              },
              {
                p: "Hangisi std::floating_point'i sağlar?",
                a: "float",
                w: {
                  int: "int tamsayıdır.",
                  char: "char tamsayıdır.",
                  "std::string": "Sayı türü değildir.",
                },
              },
              {
                p: "std::totally_ordered<std::string> doğru mudur?",
                h: "İki string arasında hangi karşılaştırmaları yazabiliyorsun?",
                a: "Evet; string'ler <, > ve == ile karşılaştırılabilir",
                w: {
                  "Hayır, yalnız sayılar sıralanır":
                    "string sözlük sırasıyla sıralanır.",
                  "Yalnız C++23'te": "C++20'de doğrudur.",
                  Derlenmez: "Derlenir.",
                },
              },
            ],
            "char ve bool da tamsayıdır.",
          ),
      },
    ]),
    generator("zor-concept", 1, "Zor", [
      {
        name: "requires ifadesi",
        make: (r) => {
          const k = int(r, 1, 5);
          const y = int(r, 1, 4);
          return outEx(
            "Üye fonksiyon bekleyen concept",
            fprog(
              [
                "template <typename T>",
                "concept AlaniVar = requires(const T& t) {",
                "    t.alan();",
                "};",
                "",
                "struct Kare {",
                "    int k;",
                "",
                "    int alan() const {",
                "        return k * k;",
                "    }",
                "};",
                "",
                "struct Dikdortgen {",
                "    int a;",
                "    int b;",
                "",
                "    int alan() const {",
                "        return a * b;",
                "    }",
                "};",
                "",
                "int alanAl(const AlaniVar auto& s) {",
                "    return s.alan();",
                "}",
              ],
              [
                `std::cout << alanAl(Kare{${k}}) + alanAl(Dikdortgen{${k}, ${y}}) << "\\n";`,
              ],
              CON,
            ),
            [`${k * k + k * y}`],
            [
              "Kare ve Dikdortgen ortak bir tabandan türemiyor; ikisinin de alan() fonksiyonu olduğu için AlaniVar'ı sağlıyorlar.",
            ],
            ["Kalıtım yok; yalnız alan() olması yeterli."],
          );
        },
      },
      {
        name: "istatistik",
        make: (r) => {
          const xs = Array.from({ length: 5 }, () => int(r, 1, 30));
          const ys = [int(r, 1, 9) + 0.5, int(r, 1, 9) + 0.5];
          const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
          return outEx(
            "Kısıtlı ortalama",
            fprog(
              [
                "template <typename T>",
                "concept Sayisal = std::integral<T> || std::floating_point<T>;",
                "",
                "template <Sayisal T>",
                "double ortalama(const std::vector<T>& v) {",
                "    double s = 0;",
                "    for (const T& x : v) {",
                "        s += x;",
                "    }",
                "    return s / static_cast<double>(v.size());",
                "}",
              ],
              [
                `std::vector<int> a = {${xs.join(", ")}};`,
                `std::vector<double> b = {${ys.join(", ")}};`,
                'std::cout << ortalama(a) << " " << ortalama(b) << "\\n";',
              ],
              CON,
            ),
            [`${fmt(avg(xs))} ${fmt(avg(ys))}`],
            [
              "Toplam double'da biriktirildiği için int vektörünün ortalaması da kesirli çıkar.",
            ],
            ["s double."],
          );
        },
      },
      {
        name: "concept tasarımı",
        make: (r) => {
          const q: Q[] = [
            {
              p: "Concept, sanal fonksiyonlu bir arayüzden (soyut sınıf) nasıl farklıdır?",
              a: "Derleme sırasında denetlenir ve kalıtım gerektirmez",
              w: {
                "Aynı şeydir":
                  "Arayüz çalışma zamanı, concept derleme zamanı mekanizmasıdır.",
                "Concept çalışırken sanal çağrı yapar": "Sanal çağrı yoktur.",
                "Concept yalnız temel türlerle çalışır":
                  "Sınıflarla da çalışır.",
              },
            },
            {
              p: "template <typename T> requires std::integral<T> && (sizeof(T) >= 4) için short (2 bayt) ile çağrı?",
              a: "Derlenmez: ikinci koşul sağlanmıyor",
              w: {
                Derlenir: "sizeof(short) genellikle 2'dir.",
                "Çalışırken hata": "Derleme sırasında denetlenir.",
                "short int'e dönüştürülür": "Şablon çıkarımı dönüşüm yapmaz.",
              },
            },
          ];
          return concept(
            r,
            "Kısıt tasarımı",
            q,
            "Kısıtlar derlemede, birleşik koşullarla denetlenir.",
          );
        },
      },
    ]),
  ],
  sources: [ref("language/constraints", "Kısıtlar ve concept'ler")],
};

export const LESSONS: Record<string, LessonContent> = {
  [fonksiyonSablonu.id]: fonksiyonSablonu,
  [sinifSablonu.id]: sinifSablonu,
  [concepts.id]: concepts,
};
