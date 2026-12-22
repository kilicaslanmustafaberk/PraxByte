/**
 * C14 Operatör aşırı yükleme (0.7.1D): işleç fonksiyonları ve C++20 karşılaştırmaları.
 * Bütün örnekler ve üreteç çıktıları MSVC ile derlenip çalıştırılarak sınanır.
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import type { Q } from "./common.ts";
import { at, concept, fprog, outEx, prog, ref, st } from "./common.ts";

/* ================= Ders: Operatör aşırı yükleme ================= */

const KESIR = [
  "class Kesir {",
  "public:",
  "    int pay;",
  "    int payda;",
  "",
  "    Kesir(int p, int q) : pay(p), payda(q) {",
  "    }",
  "",
  "    Kesir operator+(const Kesir& o) const {",
  "        return Kesir(pay * o.payda + o.pay * payda, payda * o.payda);",
  "    }",
  "};",
  "",
  "std::ostream& operator<<(std::ostream& os, const Kesir& k) {",
  '    os << k.pay << "/" << k.payda;',
  "    return os;",
  "}",
];

const OP_TRACE = fprog(KESIR, [
  "Kesir a(1, 2);",
  "Kesir b(1, 3);",
  "Kesir c = a + b;",
  'std::cout << c << "\\n";',
]);

const VEKTOR = [
  "class Vektor {",
  "public:",
  "    int x;",
  "    int y;",
  "",
  "    Vektor(int a, int b) : x(a), y(b) {",
  "    }",
  "",
  "    Vektor operator+(const Vektor& o) const {",
  "        return Vektor(x + o.x, y + o.y);",
  "    }",
  "};",
  "",
  "std::ostream& operator<<(std::ostream& os, const Vektor& v) {",
  '    os << "(" << v.x << ", " << v.y << ")";',
  "    return os;",
  "}",
];

const PARA = [
  "class Para {",
  "public:",
  "    int kurus;",
  "",
  "    Para(int k) : kurus(k) {",
  "    }",
  "",
  "    Para& operator+=(const Para& o) {",
  "        kurus += o.kurus;",
  "        return *this;",
  "    }",
  "};",
];

const opAsiri: LessonContent = {
  id: "cpp.c14-operator-asiri-yukleme",
  topic: "cpp.C14.operator-asiri-yukleme",
  why: "Kesir, para tutarı ya da konum gibi kendi türlerimizi tanımladığımızda a.topla(b) yazmak yerine a + b yazabilmek kodu matematikteki gibi okunur yapar. Operatör aşırı yükleme (operator overloading), +, ==, << gibi işleçlerin kendi sınıflarımız için ne yapacağını tanımlamamızı sağlar.",
  use: "Para ve kesir hesapları, iki boyutlu konum ve hız vektörleri, tarih ve saat türleri ve nesneleri std::cout ile yazdırmak için kullanılır. Standart kütüphanedeki std::string'in + ile birleştirilmesi de aşırı yüklenmiş bir işleçtir.",
  intro: [
    {
      heading: "İşleç fonksiyonu",
      paragraphs: [
        "İşleç, adı operator ile başlayan sıradan bir fonksiyondur. Kesir operator+(const Kesir& o) const tanımlandıktan sonra a + b ifadesi derleyici tarafından a.operator+(b) çağrısına çevrilir. Sol işlenen nesnenin kendisi, sağ işlenen parametredir.",
        "operator+ işlenenleri değiştirmemelidir: yeni bir Kesir döndürür ve const üye fonksiyondur. Adım adım izleme 1/2 + 1/3 toplamını gösteriyor.",
      ],
    },
    {
      heading: "<< ile yazdırma",
      paragraphs: [
        "std::cout << c yazabilmek için std::ostream& operator<<(std::ostream& os, const Kesir& k) tanımlanır. Sol işlenen std::cout olduğu için bu fonksiyon Kesir'in üyesi olamaz; sınıfın dışında, üye olmayan bir fonksiyon olarak yazılır. os'u döndürmesi std::cout << a << \" \" << b gibi zincirlemeyi mümkün kılar.",
      ],
      code: fprog(VEKTOR, [
        "Vektor konum(3, 4);",
        "Vektor hiz(1, -2);",
        'std::cout << konum + hiz << " " << konum << "\\n";',
      ]),
      output: ["(4, 2) (3, 4)"],
    },
  ],
  details: [
    {
      heading: "Üye ve üye olmayan işleçler",
      paragraphs: [
        "Üye işleçte sol işlenen her zaman sınıfın nesnesidir. v * 2 için üye operator*(int) yeterlidir; ama 2 * v için sol işlenen int olduğundan üye olmayan operator*(int, const Vektor&) gerekir.",
      ],
      code: fprog(
        [
          ...VEKTOR,
          "",
          "Vektor operator*(int k, const Vektor& v) {",
          "    return Vektor(k * v.x, k * v.y);",
          "}",
        ],
        ["Vektor v(2, 5);", 'std::cout << 3 * v << "\\n";'],
      ),
      output: ["(6, 15)"],
    },
    {
      heading: "Beklenen anlamı koruma",
      paragraphs: [
        "İşleç, okuyanın beklediği şeyi yapmalıdır. + işlenenlerini değiştirmez ve yeni değer döndürür; += sol işleneni değiştirir ve ona referans (*this) döndürür; == ile != birbirinin tersi olmalıdır. + işlecinin çıkarma yapması ya da yazdırması derlenir ama kodu okuyan herkesi yanıltır.",
      ],
      code: fprog(PARA, [
        "Para cuzdan(1500);",
        "Para harclik(250);",
        "cuzdan += harclik;",
        "cuzdan += harclik;",
        'std::cout << cuzdan.kurus << " " << harclik.kurus << "\\n";',
      ]),
      output: ["2000 250"],
    },
    {
      heading: "Tanımlanmamış işleç",
      paragraphs: [
        "Bir işleç tanımlanmadıysa derleyici onu kendiliğinden üretmez: Kesir için operator- yazılmadığından a - b derlenmez.",
      ],
      code: fprog(KESIR, [
        "Kesir a(1, 2);",
        "Kesir b(1, 3);",
        'std::cout << a - b << "\\n";',
      ]),
      compileError: true,
    },
  ],
  trace: {
    code: OP_TRACE,
    vars: ["a.pay", "a.payda", "b.pay", "b.payda", "c.pay", "c.payda"],
    steps: [
      st(
        null,
        {},
        [],
        "Kesir sınıfında operator+ üye fonksiyon, operator<< ise sınıf dışında üye olmayan fonksiyon olarak tanımlı.",
      ),
      st(
        at(OP_TRACE, "Kesir a(1, 2);"),
        { "a.pay": "1", "a.payda": "2" },
        [],
        "a = 1/2.",
      ),
      st(
        at(OP_TRACE, "Kesir b(1, 3);"),
        { "a.pay": "1", "a.payda": "2", "b.pay": "1", "b.payda": "3" },
        [],
        "b = 1/3.",
      ),
      st(
        null,
        { "a.pay": "1", "a.payda": "2", "b.pay": "1", "b.payda": "3" },
        [],
        "a + b, a.operator+(b) çağrısına dönüşür. Fonksiyon içinde pay = 1 × 3 + 1 × 2 = 5, payda = 2 × 3 = 6 hesaplanır ve yeni bir Kesir döner.",
      ),
      st(
        at(OP_TRACE, "Kesir c = a + b;"),
        {
          "a.pay": "1",
          "a.payda": "2",
          "b.pay": "1",
          "b.payda": "3",
          "c.pay": "5",
          "c.payda": "6",
        },
        [],
        "c = 5/6. a ve b değişmedi; operator+ const olduğu için değiştiremezdi de.",
      ),
      st(
        at(OP_TRACE, 'std::cout << c << "\\n";'),
        { "c.pay": "5", "c.payda": "6" },
        ["5/6"],
        'std::cout << c, operator<<(std::cout, c) çağrısıdır; dönen std::cout ile "\\n" yazdırılır.',
      ),
    ],
  },
  terms: [
    {
      tr: "Operatör aşırı yükleme",
      en: "operator overloading",
      meaning:
        "Bir işlecin kullanıcı tanımlı türler için ne yapacağını tanımlamak.",
    },
    {
      tr: "İşleç fonksiyonu",
      en: "operator function",
      meaning: "Adı operator ile başlayan ve bir işleci uygulayan fonksiyon.",
    },
    {
      tr: "Üye olmayan fonksiyon",
      en: "non-member function",
      meaning:
        "Sınıfın dışında tanımlanan ve iki işleneni de parametre olarak alan fonksiyon.",
    },
    {
      tr: "Çıkış akışı",
      en: "output stream (std::ostream)",
      meaning: "std::cout'un türü; << ile yazdırmanın hedefi.",
    },
  ],
  mistakes: [
    {
      mistake: "operator+ içinde sol işleneni değiştirmek",
      why: "c = a + b sonrasında a'nın da değişmesi beklenmez; hata uzun süre fark edilmeyebilir.",
      fix: "operator+'yı const yap ve yeni nesne döndür; değiştiren sürüm için operator+= yaz.",
    },
    {
      mistake: "operator<<'yu üye olarak yazmaya çalışmak",
      why: "Üye işleçte sol işlenen sınıfın nesnesidir; oysa std::cout << k ifadesinde sol işlenen std::cout'tur.",
      fix: "operator<<'yu sınıfın dışında, (std::ostream&, const T&) parametreleriyle yaz.",
    },
    {
      mistake:
        "operator<< içinde os yerine std::cout kullanmak ve os'u döndürmemek",
      why: "Başka akışlara (ör. dosya) yazdırma bozulur, zincirleme çalışmaz.",
      fix: "os'a yaz ve return os; ile bitir.",
    },
    {
      mistake: "operator+='da referans döndürmemek",
      why: "(a += b) += c zinciri geçici bir kopyayı değiştirir, a beklenenden az artar.",
      fix: "T& operator+=(...) { ...; return *this; }",
    },
  ],
  realWorld: [
    "Finans yazılımlarında para tutarları kayan noktalı sayı yerine kuruş tutan bir sınıfla temsil edilir ve +, += işleçleriyle hesaplanır.",
    "Oyun ve simülasyon motorlarında konum, hız ve kuvvet vektörleri + ve * işleçleriyle toplanır ve ölçeklenir.",
  ],
  exercises: [
    generator("kolay-operator", 1, "Kolay", [
      {
        name: "vektör toplama",
        make: (r, first) => {
          const a = first ? [3, 4] : [int(r, -9, 9), int(r, -9, 9)];
          const b = first ? [1, -2] : [int(r, -9, 9), int(r, -9, 9)];
          const s = [
            (a[0] as number) + (b[0] as number),
            (a[1] as number) + (b[1] as number),
          ];
          return outEx(
            "İki vektörün toplamı",
            fprog(VEKTOR, [
              `Vektor p(${a[0]}, ${a[1]});`,
              `Vektor q(${b[0]}, ${b[1]});`,
              "Vektor t = p + q;",
              'std::cout << t << " " << p << "\\n";',
            ]),
            [`(${s[0]}, ${s[1]}) (${a[0]}, ${a[1]})`],
            [
              "p + q, p.operator+(q) çağrısıdır ve yeni bir Vektor döndürür; p değişmez. << işleci vektörü parantez içinde yazar.",
            ],
            ["x'ler ve y'ler ayrı ayrı toplanır."],
            [
              {
                output: [`(${s[0]}, ${s[1]}) (${s[0]}, ${s[1]})`],
                message: "operator+ const; p değişmez.",
              },
            ],
          );
        },
      },
      {
        name: "çağrı karşılığı",
        make: (r) =>
          concept(
            r,
            "Derleyici ne yapar?",
            [
              {
                p: "Kesir'de üye Kesir operator+(const Kesir& o) const var. a + b ifadesi neye dönüşür?",
                a: "a.operator+(b)",
                w: {
                  "b.operator+(a)": "Sol işlenen nesnenin kendisidir.",
                  "operator+(a, b)": "Bu, üye olmayan sürümün çağrısıdır.",
                  "a.topla(b)": "Fonksiyonun adı operator+.",
                },
              },
              {
                p: "std::cout << k ifadesi (k bir Kesir) hangi fonksiyonu çağırır?",
                a: "operator<<(std::cout, k)",
                w: {
                  "k.operator<<(std::cout)":
                    "Sol işlenen std::cout'tur; Kesir'in üyesi olamaz.",
                  "std::cout.yaz(k)": "Böyle bir fonksiyon yoktur.",
                  "Hiçbirini; derlenmez": "operator<< tanımlıysa derlenir.",
                },
              },
              {
                p: "Kesir için operator- tanımlanmadıysa a - b ne olur?",
                a: "Derlenmez",
                w: {
                  "Derleyici + işlecinden üretir":
                    "İşleçler kendiliğinden üretilmez.",
                  "Sıfır döner": "Derleme hatası olur.",
                  "a ve b'nin adresleri çıkarılır":
                    "Nesneler üzerinde çıkarma tanımlı değildir.",
                },
              },
            ],
            "İşleç, adı operator ile başlayan bir fonksiyondur.",
          ),
      },
      {
        name: "işleç adı",
        make: (r) => {
          const a = int(r, 100, 900);
          const b = int(r, 10, 90);
          return {
            kind: "fill",
            title: "Toplamayı tanımla",
            prompt: "Para sınıfına iki tutarı toplayan + işlecini ekle.",
            code: fprog(
              [
                "class Para {",
                "public:",
                "    int kurus;",
                "",
                "    Para(int k) : kurus(k) {",
                "    }",
                "",
                "    Para ___(const Para& o) const {",
                "        return Para(kurus + o.kurus);",
                "    }",
                "};",
              ],
              [
                `Para a(${a});`,
                `Para b(${b});`,
                'std::cout << (a + b).kurus << "\\n";',
              ],
            ),
            accept: [["operator+", "operator +"]],
            answer: ["operator+"],
            expected: [`${a + b}`],
            traps: [
              {
                blank: 0,
                values: ["+"],
                message:
                  "İşleç fonksiyonunun adı operator anahtar sözcüğüyle başlar.",
              },
            ],
            hints: ["operator ve işleç simgesi."],
            solution: [`operator+ → ${a} + ${b} = ${a + b}.`],
          };
        },
      },
    ]),
    generator("orta-operator", 1, "Orta", [
      {
        name: "+= zinciri",
        make: (r) => {
          const a = int(r, 1, 50) * 10;
          const b = int(r, 1, 20) * 10;
          const c = int(r, 1, 20) * 10;
          return {
            kind: "predict",
            title: "Referans döndüren +=",
            prompt: "Program sonunda cuzdan.kurus kaç olur?",
            code: fprog(PARA, [
              `Para cuzdan(${a});`,
              `Para x(${b});`,
              `Para y(${c});`,
              "(cuzdan += x) += y;",
            ]),
            fields: [
              {
                key: "cuzdan.kurus",
                label: "cuzdan.kurus",
                answer: a + b + c,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { "cuzdan.kurus": a + b },
                message:
                  "operator+= *this'e referans döndürdüğü için ikinci += de cuzdan'ı değiştirir.",
              },
            ],
            hints: ["cuzdan += x ifadesinin sonucu cuzdan'ın kendisidir."],
            solution: [`${a} + ${b} + ${c} = ${a + b + c}.`],
          };
        },
      },
      {
        name: "sayı soldayken",
        make: (r) => {
          const k = int(r, 2, 5);
          const v = [int(r, -5, 9), int(r, 1, 9)];
          return outEx(
            "Üye olmayan çarpma",
            fprog(
              [
                ...VEKTOR,
                "",
                "Vektor operator*(int k, const Vektor& v) {",
                "    return Vektor(k * v.x, k * v.y);",
                "}",
              ],
              [
                `Vektor v(${v[0]}, ${v[1]});`,
                `Vektor w = ${k} * v + v;`,
                'std::cout << w << "\\n";',
              ],
            ),
            [`(${(k + 1) * (v[0] as number)}, ${(k + 1) * (v[1] as number)})`],
            [
              `Önce ${k} * v (üye olmayan operator*), sonra sonuç + v (üye operator+). Sonuç ${k + 1} katı.`,
            ],
            ["* işleci + işlecinden önce uygulanır."],
          );
        },
      },
      {
        name: "kesir eşitliği",
        make: (r) => {
          const p = int(r, 1, 5);
          const q = int(r, p + 1, 9);
          const k = int(r, 2, 4);
          const eq = r() < 0.5;
          const p2 = eq ? p * k : p * k + 1;
          return outEx(
            "Çapraz çarpımla ==",
            fprog(
              [
                "class Kesir {",
                "public:",
                "    int pay;",
                "    int payda;",
                "",
                "    Kesir(int a, int b) : pay(a), payda(b) {",
                "    }",
                "",
                "    bool operator==(const Kesir& o) const {",
                "        return pay * o.payda == o.pay * payda;",
                "    }",
                "};",
              ],
              [
                `Kesir a(${p}, ${q});`,
                `Kesir b(${p2}, ${q * k});`,
                'std::cout << (a == b) << " " << (a != b) << "\\n";',
              ],
            ),
            [eq ? "1 0" : "0 1"],
            [
              `${p} × ${q * k} ${eq ? "=" : "≠"} ${p2} × ${q}. C++20'de == tanımlıysa a != b ifadesi !(a == b) olarak kendiliğinden yazılır.`,
            ],
            ["bool değerler 1 ve 0 olarak yazdırılır."],
          );
        },
      },
    ]),
    generator("zor-operator", 1, "Zor", [
      {
        name: "sadeleştirilmiş toplam",
        make: (r) => {
          const fr = pick(r, [
            [1, 6, 1, 3],
            [1, 4, 1, 4],
            [2, 9, 1, 6],
            [3, 10, 1, 15],
            [1, 12, 3, 4],
            [5, 8, 1, 8],
          ]) as number[];
          const [a, b, c, d] = fr as [number, number, number, number];
          const g = (x: number, y: number): number =>
            y === 0 ? x : g(y, x % y);
          const p = a * d + c * b;
          const q = b * d;
          const e = g(p, q);
          return {
            kind: "predict",
            title: "Kesir toplamını sadeleştir",
            prompt: "Program sonunda t.pay ve t.payda kaç olur?",
            code: fprog(
              [
                "int ebob(int a, int b) {",
                "    while (b != 0) {",
                "        int k = a % b;",
                "        a = b;",
                "        b = k;",
                "    }",
                "    return a;",
                "}",
                "",
                "class Kesir {",
                "public:",
                "    int pay;",
                "    int payda;",
                "",
                "    Kesir(int p, int q) {",
                "        int e = ebob(p, q);",
                "        pay = p / e;",
                "        payda = q / e;",
                "    }",
                "",
                "    Kesir operator+(const Kesir& o) const {",
                "        return Kesir(pay * o.payda + o.pay * payda, payda * o.payda);",
                "    }",
                "};",
              ],
              [
                `Kesir x(${a}, ${b});`,
                `Kesir y(${c}, ${d});`,
                "Kesir t = x + y;",
              ],
            ),
            fields: [
              { key: "t.pay", label: "t.pay", answer: p / e, format: "signed" },
              {
                key: "t.payda",
                label: "t.payda",
                answer: q / e,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { "t.pay": p, "t.payda": q },
                message: "Kurucu, ebob ile böldüğü için sonuç sadeleşir.",
              },
            ],
            hints: ["Önce pay ve paydayı bul, sonra ebob'a böl."],
            solution: [
              `${a}/${b} + ${c}/${d} = ${p}/${q}; ebob ${e} → ${p / e}/${q / e}.`,
            ],
          };
        },
      },
      {
        name: "saat yazdırma",
        make: (r) => {
          const s = int(r, 0, 23);
          const d = int(r, 0, 59);
          const ek2 = int(r, 1, 130);
          const tot = (s * 60 + d + ek2) % (24 * 60);
          const f = (x: number) => (x < 10 ? `0${x}` : `${x}`);
          return outEx(
            "Saat türü",
            fprog(
              [
                "class Saat {",
                "public:",
                "    int dakika;",
                "",
                "    Saat(int s, int d) : dakika(s * 60 + d) {",
                "    }",
                "",
                "    Saat& operator+=(int d) {",
                "        dakika = (dakika + d) % (24 * 60);",
                "        return *this;",
                "    }",
                "};",
                "",
                "void ikiHane(std::ostream& os, int x) {",
                "    if (x < 10) {",
                '        os << "0";',
                "    }",
                "    os << x;",
                "}",
                "",
                "std::ostream& operator<<(std::ostream& os, const Saat& s) {",
                "    ikiHane(os, s.dakika / 60);",
                '    os << ":";',
                "    ikiHane(os, s.dakika % 60);",
                "    return os;",
                "}",
              ],
              [
                `Saat t(${s}, ${d});`,
                'std::cout << t << " -> ";',
                `t += ${ek2};`,
                'std::cout << t << "\\n";',
              ],
            ),
            [`${f(s)}:${f(d)} -> ${f(Math.floor(tot / 60))}:${f(tot % 60)}`],
            [
              `Saat dakika olarak saklanır. ${ek2} dakika eklenir, 24 saati aşarsa % ile başa döner. << iki haneli yazar.`,
            ],
            ["Toplam dakikayı 60'a böl."],
          );
        },
      },
      {
        name: "anlam",
        make: (r) => {
          const q: Q[] = [
            {
              p: "Bir ekip Vektor için operator+'yı, sol işlenene ekleyip *this'i döndürecek şekilde yazdı. c = a + b sonrasında ne beklenmedik olur?",
              a: "a da değişir; + işlecinin beklenen anlamı bozulur",
              w: {
                "Hiçbir şey; sonuç aynı": "c doğru olsa da a sessizce değişir.",
                Derlenmez: "Derlenir; sorun anlamdadır.",
                "b değişir": "b parametredir ve değiştirilmez.",
              },
            },
            {
              p: "operator<< neden std::ostream& döndürür?",
              a: "std::cout << a << b zincirinin devam edebilmesi için",
              w: {
                "Hızlı olsun diye": "Amaç zincirlemedir.",
                "Zorunlu değil; void de aynı işi görür":
                  "void dönerse zincir derlenmez.",
                "Akışı kapatmak için": "Akış kapatılmaz.",
              },
            },
            {
              p: "Hangisi operatör aşırı yüklemenin iyi bir kullanımıdır?",
              a: "Para sınıfında iki tutarı toplayan +",
              w: {
                "Dosya sınıfında dosyayı silen -":
                  "Silme bir çıkarma değildir; okuyanı yanıltır.",
                "Ogrenci sınıfında ekrana yazan *":
                  "Yazdırma için << kullanılır.",
                "Liste sınıfında sıralayan ==": "== karşılaştırma bekler.",
              },
            },
          ];
          return concept(
            r,
            "Beklenen anlam",
            q,
            "İşleç, okuyanın beklediğini yapmalı.",
          );
        },
      },
    ]),
  ],
  sources: [ref("language/operators", "Operatör aşırı yükleme")],
};

/* ================= Ders: Karşılaştırma ve <=> ================= */

const TARIH = [
  "struct Tarih {",
  "    int yil;",
  "    int ay;",
  "    int gun;",
  "",
  "    auto operator<=>(const Tarih&) const = default;",
  "};",
];
const CMP_INC = ["#include <compare>", "#include <iostream>"];
const CMP_TRACE = fprog(
  TARIH,
  [
    "Tarih a{2026, 3, 15};",
    "Tarih b{2026, 11, 2};",
    "bool once = a < b;",
    "bool ayni = a == b;",
    'std::cout << once << " " << ayni << "\\n";',
  ],
  CMP_INC,
);

const uzayGemisi: LessonContent = {
  id: "cpp.c14-karsilastirma-uzay-gemisi",
  topic: "cpp.C14.karsilastirma-uzay-gemisi",
  why: "Tarihleri, sürüm numaralarını ya da öğrenci kayıtlarını sıralamak için <, <=, >, >=, == ve != işleçlerinin hepsi gerekir. Altısını tek tek yazmak uzun ve hataya açıktır. C++20'deki üç yönlü karşılaştırma işleci <=> (uzay gemisi işleci, spaceship operator) ve = default ile bunların hepsi tek satırda elde edilir.",
  use: "Kayıtları tarihe göre sıralamak, sürüm numaralarını karşılaştırmak (1.4.2 < 1.10.0), anahtar olarak kullanılacak türleri tanımlamak ve testlerde iki nesnenin eşitliğini denetlemek için kullanılır.",
  intro: [
    {
      heading: "== ve !=",
      paragraphs: [
        "bool operator==(const T&) const tanımlandığında C++20'de a != b ifadesi derleyici tarafından !(a == b) olarak kendiliğinden yazılır; != için ayrı fonksiyon gerekmez. bool operator==(const T&) const = default; yazılırsa derleyici üyeleri sırayla karşılaştıran eşitliği kendisi üretir.",
      ],
    },
    {
      heading: "<=> işleci",
      paragraphs: [
        "a <=> b tek bir karşılaştırmayla üç durumu birden söyler: sonuç 0'dan küçükse a < b, 0'a eşitse eşit, 0'dan büyükse a > b. auto operator<=>(const Tarih&) const = default; satırı, üyeleri bildirim sırasıyla (önce yil, sonra ay, sonra gun) karşılaştıran sıralamayı üretir. = default olan <=> aynı zamanda varsayılan == işlecini de bildirir; böylece altı işlecin hepsi kullanılabilir.",
        "Adım adım izleme iki tarihi karşılaştırıyor. bool değerler std::cout ile 1 ve 0 olarak yazdırılır.",
      ],
    },
  ],
  details: [
    {
      heading: "Sonucu doğrudan kullanmak",
      paragraphs: [
        "<=> sonucu 0 ile karşılaştırılır. int'ler için sonuç türü std::strong_ordering'dir. auto, bu uzun tür adını yazmak yerine türü derleyicinin belirlemesini sağlar.",
      ],
      code: prog(
        [
          "int a = 7;",
          "int b = 12;",
          "auto s = a <=> b;",
          'std::cout << (s < 0) << (s == 0) << (s > 0) << "\\n";',
        ],
        CMP_INC,
      ),
      output: ["100"],
    },
    {
      heading: "strong ve partial sıralama",
      paragraphs: [
        'Bütün değerlerin birbiriyle karşılaştırılabildiği türlerde (int, char, std::string) sıralama güçlüdür (std::strong_ordering). double\'da NaN (sayı olmayan değer) hiçbir sayıdan küçük, büyük ya da ona eşit değildir; bu yüzden double içeren türlerin <=> sonucu std::partial_ordering olur ve dördüncü bir sonuç, "sırasız" (unordered) çıkabilir.',
      ],
      table: {
        head: ["Üye türleri", "Varsayılan <=> sonucu", "Anlamı"],
        rows: [
          [
            "int, char, std::string",
            "std::strong_ordering",
            "Her iki değer karşılaştırılabilir; eşitler ayırt edilemez.",
          ],
          [
            "double, float",
            "std::partial_ordering",
            "NaN yüzünden bazı değerler karşılaştırılamaz.",
          ],
        ],
      },
    },
    {
      heading: "Kendi <=> işlecin",
      paragraphs: [
        "Yalnız bir alana göre sıralamak istersen <=> işlecini kendin yazarsın: return maas <=> o.maas;. Bu durumda == kendiliğinden üretilmez; a == b derlenmez. Eşitlik de gerekiyorsa onu ayrıca tanımla.",
      ],
      code: fprog(
        [
          "struct Calisan {",
          "    int no;",
          "    int maas;",
          "",
          "    std::strong_ordering operator<=>(const Calisan& o) const {",
          "        return maas <=> o.maas;",
          "    }",
          "};",
        ],
        [
          "Calisan a{1, 30000};",
          "Calisan b{2, 30000};",
          'std::cout << (a == b) << "\\n";',
        ],
        CMP_INC,
      ),
      compileError: true,
    },
  ],
  trace: {
    code: CMP_TRACE,
    vars: ["a.ay", "b.ay", "once", "ayni"],
    steps: [
      st(
        null,
        {},
        [],
        "Tarih'te <=> = default ile tanımlı; üyeler yil, ay, gun sırasıyla karşılaştırılır.",
      ),
      st(
        at(CMP_TRACE, "Tarih a{2026, 3, 15};"),
        { "a.ay": "3" },
        [],
        "a = 15.03.2026.",
      ),
      st(
        at(CMP_TRACE, "Tarih b{2026, 11, 2};"),
        { "a.ay": "3", "b.ay": "11" },
        [],
        "b = 02.11.2026.",
      ),
      st(
        at(CMP_TRACE, "bool once = a < b;"),
        { "a.ay": "3", "b.ay": "11", once: "true" },
        [],
        "yil'lar eşit, karar ay'da verilir: 3 < 11. gun'e hiç bakılmaz (15 > 2 olsa da).",
      ),
      st(
        at(CMP_TRACE, "bool ayni = a == b;"),
        { once: "true", ayni: "false" },
        [],
        "== de = default <=> sayesinde var; ay farklı olduğu için false.",
      ),
      st(
        at(CMP_TRACE, 'std::cout << once << " " << ayni << "\\n";'),
        { once: "true", ayni: "false" },
        ["1 0"],
        "bool değerler 1 ve 0 olarak yazdırılır.",
      ),
    ],
  },
  terms: [
    {
      tr: "Üç yönlü karşılaştırma",
      en: "three-way comparison (<=>)",
      meaning:
        "Küçük, eşit ve büyük durumlarını tek işlemde veren karşılaştırma.",
    },
    {
      tr: "Varsayılan karşılaştırma",
      en: "defaulted comparison",
      meaning:
        "= default ile derleyicinin üyeleri sırayla karşılaştırarak ürettiği işleç.",
    },
    {
      tr: "Güçlü sıralama",
      en: "std::strong_ordering",
      meaning: "Her iki değerin karşılaştırılabildiği sıralama.",
    },
    {
      tr: "Kısmi sıralama",
      en: "std::partial_ordering",
      meaning: "Bazı değerlerin (ör. NaN) karşılaştırılamadığı sıralama.",
    },
    {
      tr: "Sözlük sırası",
      en: "lexicographical order",
      meaning: "İlk farklı üyenin sonucu belirlediği sıralama.",
    },
  ],
  mistakes: [
    {
      mistake: "Üyelerin bildirim sırasını önemsememek",
      why: "Varsayılan <=> üyeleri bildirim sırasıyla karşılaştırır; gun önce bildirilirse tarihler yanlış sıralanır.",
      fix: "En önemli alanı en önce bildir (yil, ay, gun).",
    },
    {
      mistake: "Kendi <=> işlecini yazınca == işlecinin de geldiğini sanmak",
      why: "Yalnız = default olan <=> eşitliği de bildirir.",
      fix: "Kendi <=>'n varsa bool operator==(...) const'u da tanımla (gerekirse = default).",
    },
    {
      mistake: "<=> sonucunu -1, 0, 1 sanmak",
      why: "Sonuç bir sayı değil, sıralama türüdür; yalnız 0 ile karşılaştırılabilir.",
      fix: "(a <=> b) < 0 biçiminde kullan.",
    },
    {
      mistake: "#include <compare> eklememek",
      why: "Sıralama türleri (std::strong_ordering) bu başlıkta tanımlıdır.",
      fix: "<=> kullanan dosyalarda #include <compare> ekle.",
    },
  ],
  realWorld: [
    "Paket yöneticileri sürüm numaralarını (ana, ara, yama) sırasıyla karşılaştırarak güncellemeleri bulur.",
    "Öğrenci bilgi sistemleri kayıtları sınıf, soyadı ve numaraya göre sıralar; bu tür çok alanlı sıralama varsayılan <=> ile tek satırda yazılır.",
  ],
  exercises: [
    generator("kolay-karsilastirma", 1, "Kolay", [
      {
        name: "sürüm karşılaştırma",
        make: (r, first) => {
          const v1 = first
            ? [1, 4, 2]
            : [int(r, 1, 3), int(r, 0, 12), int(r, 0, 9)];
          const v2 = first
            ? [1, 10, 0]
            : r() < 0.3
              ? [...v1]
              : [v1[0] as number, int(r, 0, 12), int(r, 0, 9)];
          const cmp =
            v1[0] !== v2[0]
              ? (v1[0] as number) - (v2[0] as number)
              : v1[1] !== v2[1]
                ? (v1[1] as number) - (v2[1] as number)
                : (v1[2] as number) - (v2[2] as number);
          return outEx(
            "Sürüm numaraları",
            fprog(
              [
                "struct Surum {",
                "    int ana;",
                "    int ara;",
                "    int yama;",
                "",
                "    auto operator<=>(const Surum&) const = default;",
                "};",
              ],
              [
                `Surum a{${v1.join(", ")}};`,
                `Surum b{${v2.join(", ")}};`,
                'std::cout << (a < b) << (a == b) << (a > b) << "\\n";',
              ],
              CMP_INC,
            ),
            [`${cmp < 0 ? 1 : 0}${cmp === 0 ? 1 : 0}${cmp > 0 ? 1 : 0}`],
            [
              `Önce ana, eşitse ara, o da eşitse yama karşılaştırılır. ${v1.join(".")} ${cmp < 0 ? "<" : cmp > 0 ? ">" : "="} ${v2.join(".")}.`,
            ],
            ["İlk farklı üye kararı verir."],
          );
        },
      },
      {
        name: "!= nereden",
        make: (r) =>
          concept(
            r,
            "C++20 kuralları",
            [
              {
                p: "Yalnız bool operator==(const T&) const tanımlı. C++20'de a != b?",
                a: "Derlenir; !(a == b) olarak yazılır",
                w: {
                  "Derlenmez; != ayrıca yazılmalı": "C++20 öncesinde öyleydi.",
                  "Her zaman false döner": "== sonucunun tersini verir.",
                  "a < b'ye dönüşür": "!= eşitlikle ilgilidir.",
                },
              },
              {
                p: "auto operator<=>(const T&) const = default; yazıldı. Hangi işleçler kullanılabilir?",
                a: "<, <=, >, >=, == ve !=",
                w: {
                  "Yalnız <=>":
                    "Dört sıralama işleci <=>'den yazılır; = default == da bildirir.",
                  "Yalnız < ve >": "<= ve >= de gelir.",
                  "Yalnız == ve !=": "Sıralama işleçleri de gelir.",
                },
              },
              {
                p: "Varsayılan <=> üyeleri hangi sırayla karşılaştırır?",
                a: "Sınıftaki bildirim sırasıyla",
                w: {
                  "Alfabetik ad sırasıyla": "Üye adları önemli değil.",
                  Rastgele: "Sıra kesindir.",
                  "Son üyeden başlayarak": "İlk bildirilen üyeden başlar.",
                },
              },
            ],
            "= default <=> hepsini verir.",
          ),
      },
      {
        name: "= default yaz",
        make: (r) => {
          const a = int(r, 1, 99);
          const b = int(r, 1, 99);
          return {
            kind: "fill",
            title: "Sıralamayı derleyiciye bırak",
            prompt:
              "Ogrenci için derleyicinin ürettiği üç yönlü karşılaştırmayı iste.",
            code: fprog(
              [
                "struct Ogrenci {",
                "    int sinif;",
                "    int no;",
                "",
                "    auto operator<=>(const Ogrenci&) const ___;",
                "};",
              ],
              [
                `Ogrenci x{9, ${a}};`,
                `Ogrenci y{9, ${b}};`,
                'std::cout << (x < y) << (x == y) << "\\n";',
              ],
              CMP_INC,
            ),
            accept: [["= default", "=default"]],
            answer: ["= default"],
            expected: [`${a < b ? 1 : 0}${a === b ? 1 : 0}`],
            traps: [
              {
                blank: 0,
                values: ["= 0"],
                message:
                  "= 0 saf sanal fonksiyon içindir; burada = default gerekir.",
              },
            ],
            hints: ["Derleyicinin üretmesi için kullanılan sözcük."],
            solution: [
              `= default: sinif eşit, no karşılaştırılır (${a} ve ${b}).`,
            ],
          };
        },
      },
    ]),
    generator("orta-karsilastirma", 1, "Orta", [
      {
        name: "üye sırası",
        make: (r) => {
          const f = [int(r, 10, 99), int(r, 10, 99)];
          const s = [int(r, 1, 50), int(r, 1, 50)];
          if (f[0] === f[1]) f[1] = (f[1] as number) + 1;
          if (s[0] === s[1]) s[1] = (s[1] as number) + 1;
          const fiyatOnce = r() < 0.5;
          const ab = fiyatOnce
            ? (f[0] as number) < (f[1] as number)
            : (s[0] as number) < (s[1] as number);
          const mem = fiyatOnce
            ? ["    int fiyat;", "    int stok;"]
            : ["    int stok;", "    int fiyat;"];
          const init = (i: number) =>
            fiyatOnce ? `${f[i]}, ${s[i]}` : `${s[i]}, ${f[i]}`;
          return outEx(
            "Hangi üye önce?",
            fprog(
              [
                "struct Urun {",
                ...mem,
                "",
                "    auto operator<=>(const Urun&) const = default;",
                "};",
              ],
              [
                `Urun a{${init(0)}};`,
                `Urun b{${init(1)}};`,
                'std::cout << (a < b) << "\\n";',
              ],
              CMP_INC,
            ),
            [ab ? "1" : "0"],
            [
              `İlk bildirilen üye ${fiyatOnce ? "fiyat" : "stok"}; değerleri farklı olduğu için karar onunla verilir.`,
            ],
            ["Bildirim sırasına bak."],
          );
        },
      },
      {
        name: "en erken tarih",
        make: (r) => {
          const ds = [0, 1, 2].map(() => [
            int(r, 2024, 2026),
            int(r, 1, 12),
            int(r, 1, 28),
          ]) as [number, number, number][];
          let best = 0;
          const key = (d: [number, number, number]) =>
            d[0] * 10000 + d[1] * 100 + d[2];
          for (let i = 1; i < 3; i++)
            if (
              key(ds[i] as [number, number, number]) <
              key(ds[best] as [number, number, number])
            )
              best = i;
          return {
            kind: "predict",
            title: "En eski kayıt",
            prompt: "Program sonunda enEski kaç olur?",
            code: fprog(
              TARIH,
              [
                `Tarih kayit[3] = {{${ds.map((d) => d.join(", ")).join("}, {")}}};`,
                "int enEski = 0;",
                "for (int i = 1; i < 3; i++) {",
                "    if (kayit[i] < kayit[enEski]) {",
                "        enEski = i;",
                "    }",
                "}",
              ],
              CMP_INC,
            ),
            fields: [
              {
                key: "enEski",
                label: "enEski",
                answer: best,
                format: "signed",
              },
            ],
            traps: [],
            hints: ["Önce yıl, sonra ay, sonra gün."],
            solution: [
              `Tarihler: ${ds.map((d) => `${d[2]}.${d[1]}.${d[0]}`).join(", ")}. En eskisi ${best}. indisteki.`,
            ],
          };
        },
      },
      {
        name: "sıralama türü",
        make: (r) =>
          concept(
            r,
            "strong mı partial mı?",
            [
              {
                p: "struct Olcum { double deger; auto operator<=>(const Olcum&) const = default; }; için <=> sonucunun türü?",
                a: "std::partial_ordering",
                w: {
                  "std::strong_ordering":
                    "double NaN içerebildiği için sıralama kısmidir.",
                  int: "<=> bir sıralama türü döndürür.",
                  bool: "<=> üç durum bildirir.",
                },
              },
              {
                p: "Neden double karşılaştırması partial_ordering verir?",
                a: "NaN hiçbir değerden küçük, büyük ya da ona eşit değildir",
                w: {
                  "double yavaş olduğu için": "Hızla ilgisi yoktur.",
                  "Ondalıklar yuvarlandığı için":
                    "Yuvarlama sıralamayı kısmi yapmaz.",
                  "double negatif olabildiği için": "int de negatif olabilir.",
                },
              },
              {
                p: "int ve std::string üyeli bir struct'ta varsayılan <=> sonucu?",
                a: "std::strong_ordering",
                w: {
                  "std::partial_ordering": "Bütün üyeler güçlü sıralanır.",
                  "std::string karşılaştırılamaz":
                    "string'ler sözlük sırasıyla karşılaştırılır.",
                  "std::weak_ordering": "int ve string güçlü sıralama verir.",
                },
              },
            ],
            "NaN'ı hatırla.",
          ),
      },
    ]),
    generator("zor-karsilastirma", 1, "Zor", [
      {
        name: "tek alana göre",
        make: (r) => {
          const m = [int(r, 20, 60) * 1000, int(r, 20, 60) * 1000];
          const n = [int(r, 1, 9), int(r, 10, 19)];
          return outEx(
            "Maaşa göre sırala",
            fprog(
              [
                "struct Calisan {",
                "    int no;",
                "    int maas;",
                "",
                "    std::strong_ordering operator<=>(const Calisan& o) const {",
                "        return maas <=> o.maas;",
                "    }",
                "",
                "    bool operator==(const Calisan& o) const {",
                "        return maas == o.maas;",
                "    }",
                "};",
              ],
              [
                `Calisan a{${n[0]}, ${m[0]}};`,
                `Calisan b{${n[1]}, ${m[1]}};`,
                'std::cout << (a < b) << (a == b) << (a >= b) << "\\n";',
              ],
              CMP_INC,
            ),
            [
              `${(m[0] as number) < (m[1] as number) ? 1 : 0}${m[0] === m[1] ? 1 : 0}${(m[0] as number) >= (m[1] as number) ? 1 : 0}`,
            ],
            [
              `Kendi <=> işlecimiz yalnız maaşı karşılaştırır; no hiç kullanılmaz. ${m[0]} ile ${m[1]} karşılaştırılır.`,
            ],
            ["no önce bildirilse de karar maaşla verilir."],
          );
        },
      },
      {
        name: "<=> sonucu",
        make: (r) => {
          const a = int(r, -9, 9);
          const b = r() < 0.3 ? a : int(r, -9, 9);
          return outEx(
            "Sonucu 0 ile karşılaştır",
            prog(
              [
                `int a = ${a};`,
                `int b = ${b};`,
                "auto s = a <=> b;",
                "if (s < 0) {",
                '    std::cout << "kucuk\\n";',
                "} else if (s > 0) {",
                '    std::cout << "buyuk\\n";',
                "} else {",
                '    std::cout << "esit\\n";',
                "}",
              ],
              CMP_INC,
            ),
            [a < b ? "kucuk" : a > b ? "buyuk" : "esit"],
            [
              `${a} <=> ${b}: ${a < b ? "sonuç 0'dan küçük" : a > b ? "sonuç 0'dan büyük" : "sonuç 0'a eşit"}.`,
            ],
            ["s bir sayı değil; yalnız 0 ile karşılaştırılır."],
          );
        },
      },
      {
        name: "== kuralı",
        make: (r) =>
          concept(
            r,
            "Eşitlik nereden gelir?",
            [
              {
                p: "Calisan'da yalnız elle yazılmış std::strong_ordering operator<=>(...) const var. a == b?",
                a: "Derlenmez; == ayrıca tanımlanmalı",
                w: {
                  "Derlenir; <=> sonucundan bulunur":
                    "Yalnız = default <=> eşitliği bildirir.",
                  "Her zaman true": "Derlenmez.",
                  "Adresleri karşılaştırır":
                    "Nesneler için böyle bir varsayılan yoktur.",
                },
              },
              {
                p: "Neden derleyici elle yazılan <=>'den == üretmez?",
                a: "Eşitlik çoğu zaman sıralamadan daha hızlı ve farklı denetlenebilir; dil bunu programcıya bırakır",
                w: {
                  "Bir hata; C++23'te düzeltildi":
                    "Bilinçli bir tasarım kararıdır.",
                  "== hiçbir zaman kendiliğinden gelmez":
                    "= default <=> ile gelir.",
                  "<=> eşitliği bilemez":
                    "Bilir ama dil == için ayrı tanım ister.",
                },
              },
            ],
            "Yalnız = default <=> == bildirir.",
          ),
      },
    ]),
  ],
  sources: [ref("language/default_comparisons", "Varsayılan karşılaştırmalar")],
};

export const LESSONS: Record<string, LessonContent> = {
  [opAsiri.id]: opAsiri,
  [uzayGemisi.id]: uzayGemisi,
};
