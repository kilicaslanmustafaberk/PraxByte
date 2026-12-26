/**
 * C02 Değişkenler ve veri (0.7.1): değişkenler, temel türler, sabitler ve cin ile girdi.
 * Tür boyutlarıyla ilgili çıktılar Windows x64 ve MSVC içindir; derslerde bu varsayım açıkça yazılır.
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick, pickDistinct } from "../types.ts";
import { choice, core, iso, prog, ref } from "./common.ts";

/* ---------------- Ders 6: Değişkenler ---------------- */

const VAR_TRACE = prog([
  "int a = 5;",
  "int b = a + 2;",
  "a = 10;",
  "b = b * 2;",
  'std::cout << a << " " << b << "\\n";',
]);

const VALID = [
  "ogrenciSayisi",
  "toplam_puan",
  "_gecici",
  "sinif2",
  "fiyatTL",
  "yas",
];
const INVALID: Record<string, string> = {
  "2sayi": "Ad rakamla başlayamaz.",
  "ogrenci sayisi":
    "Ad boşluk içeremez; tek bir ad olarak ogrenciSayisi ya da ogrenci_sayisi yazılır.",
  return: "return bir anahtar sözcüktür (keyword); değişken adı olamaz.",
  "fiyat-tl": "- işareti çıkarma işlecidir; adın içinde kullanılamaz.",
  int: "int bir tür adı ve anahtar sözcüktür.",
  "toplam%": "% bir işleçtir; adda yalnız harf, rakam ve _ bulunabilir.",
};

const degiskenler: LessonContent = {
  id: "cpp.c02-degiskenler",
  topic: "cpp.C02.degiskenler",
  why: "Program hesapladığı ya da kullanıcıdan aldığı değerleri bir yerde tutmalıdır. Değişkenler bu değerlere ad verir; böylece aynı değeri tekrar kullanabilir ve değiştirebilirsin.",
  use: "Bir oyundaki puan, bir sepetteki ürün sayısı, bir formdaki yaş bilgisi: programın hatırlaması gereken her değer bir değişkende durur.",
  intro: [
    {
      heading: "Değişken nedir?",
      paragraphs: [
        "Değişken (variable), bellekte bir değeri tutan ve adı olan bir alandır. Her değişkenin bir türü (type), bir adı (name) ve o anki bir değeri (value) vardır.",
        "Değişkeni üzerinde etiket olan bir kutu gibi düşünebilirsin; ama kutuda her an yalnız bir değer bulunur. Yeni değer konunca eskisi kaybolur.",
      ],
    },
    {
      heading: "Tanımlama ve başlatma",
      paragraphs: [
        "int yas = 17; satırı yas adında, tamsayı (int) türünde bir değişken tanımlar (definition) ve ona ilk değeri olarak 17 verir. İlk değerin tanımlama anında verilmesine başlatma (initialization) denir.",
        "C++'ta başlatmanın birkaç yazımı vardır: int a = 5;, int b{5}; ve int c(5); Üçü de burada aynı sonucu verir. Süslü parantezli yazım ({} ile başlatma), değer kaybına yol açan dönüşümleri engellediği için güvenlidir; tür dönüşümleri dersinde ayrıntısını göreceğiz. int sayac{}; yazarsan sayac 0 ile başlar.",
      ],
      code: prog([
        "int yas = 17;",
        "int sinif{11};",
        "int sayac{};",
        'std::cout << yas << " " << sinif << " " << sayac << "\\n";',
      ]),
      output: ["17 11 0"],
    },
    {
      heading: "Atama",
      paragraphs: [
        "Önceden tanımlanmış bir değişkene yeni değer vermeye atama (assignment) denir: yas = 18; Tür yeniden yazılmaz; yazılırsa yeni bir değişken tanımlanmış olur.",
        "= işareti matematikteki eşitlik değildir. \"Sağdaki ifadeyi hesapla, sonucu soldaki değişkene yaz\" anlamına gelir. Bu yüzden x = x + 1; geçerlidir: x'in o anki değerine 1 eklenir ve sonuç yine x'e yazılır.",
      ],
    },
    {
      heading: "Adlandırma kuralları",
      paragraphs: [
        "Değişken adı bir harf ya da alt çizgi (_) ile başlar; devamında harf, rakam ve alt çizgi bulunabilir. Boşluk ve işleç karakterleri (-, +, % gibi) kullanılamaz. int, return gibi anahtar sözcükler (keyword) ad olamaz. Büyük-küçük harf farklıdır: puan ve Puan iki ayrı değişkendir.",
        "Adı anlamlı seç: ogrenciSayisi, x'ten daha çok şey söyler. Türkçe karakterli adlar bazı derleyicilerde çalışsa da taşınabilirlik için ASCII harfler (ç yerine c, ş yerine s) kullanmak daha güvenlidir.",
      ],
    },
    {
      heading: "Başlatılmamış değişken",
      paragraphs: [
        "int puan; satırı bir değişken tanımlar ama ona değer vermez. Böyle bir yerel değişkenin değeri belirsizdir (indeterminate); bellekte daha önce ne kaldıysa odur. C++20'de bu değeri okumak tanımsız davranıştır (undefined behavior): program her çalıştırmada farklı bir sayı yazabilir ya da beklenmedik biçimde davranabilir.",
        "Kural basit: her değişkeni tanımlarken başlat. C++ Core Guidelines bunu ES.20 kuralıyla önerir. Aşağıdaki kod derlenir ama okunan değer güvenilmezdir; MSVC /W4 ile uyarı verir.",
      ],
      code: prog([
        "int puan;",
        "puan = puan + 10;",
        'std::cout << puan << "\\n";',
      ]),
    },
  ],
  details: [
    {
      heading: "Değişken bellekte yer kaplar",
      paragraphs: [
        "Her değişken bellekte türünün gerektirdiği kadar bayt kaplar; Windows'taki yaygın derleyicilerde bir int 4 bayttır. Değişkenin bellekteki yerine adres (address) denir. Adresler ve pointer'lar orta seviyede işlenecek.",
      ],
    },
    {
      heading: "Aynı adı aynı blokta iki kez tanımlamak",
      paragraphs: [
        'Aynı blok içinde aynı adda iki değişken tanımlanamaz; derleyici "yeniden tanımlama" (redefinition) hatası verir. Değeri değiştirmek istiyorsan türü yazmadan atama yap.',
      ],
      code: prog(["int x = 3;", "int x = 5;", 'std::cout << x << "\\n";']),
      compileError: true,
    },
    {
      heading: "Bir değişken diğerine bağlı değildir",
      paragraphs: [
        "int b = a + 2; satırı çalıştığı anda a'nın değerini kullanır ve sonucu b'ye kopyalar. Sonra a değişse bile b kendiliğinden değişmez. Değişkenler formül değil, değer saklar.",
      ],
    },
  ],
  trace: {
    code: VAR_TRACE,
    vars: ["a", "b"],
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "main başladı; henüz hiçbir değişken tanımlanmadı.",
      },
      {
        line: 3,
        vars: { a: "5" },
        out: [],
        note: "a tanımlandı ve 5 ile başlatıldı.",
      },
      {
        line: 4,
        vars: { a: "5", b: "7" },
        out: [],
        note: "a + 2 hesaplandı (5 + 2 = 7) ve b'ye yazıldı.",
      },
      {
        line: 5,
        vars: { a: "10", b: "7" },
        out: [],
        note: "a'ya 10 atandı. b değişmedi: b'nin değeri hesaplandığı anda kopyalanmıştı.",
      },
      {
        line: 6,
        vars: { a: "10", b: "14" },
        out: [],
        note: "b * 2 = 7 * 2 = 14 hesaplandı ve yine b'ye yazıldı; eski değer (7) kayboldu.",
      },
      {
        line: 7,
        vars: { a: "10", b: "14" },
        out: ["10 14"],
        note: "İki değer arada boşlukla ekrana yazıldı.",
      },
      {
        line: 8,
        vars: { a: "10", b: "14" },
        out: ["10 14"],
        note: "Program bitti.",
      },
    ],
  },
  terms: [
    {
      tr: "Değişken",
      en: "variable",
      meaning: "Bellekte bir değeri tutan, adı ve türü olan alan.",
    },
    {
      tr: "Tanımlama",
      en: "definition",
      meaning: "Değişkeni türü ve adıyla oluşturma.",
    },
    {
      tr: "Başlatma",
      en: "initialization",
      meaning: "Değişkene tanımlandığı anda ilk değerini verme.",
    },
    {
      tr: "Atama",
      en: "assignment",
      meaning: "Var olan değişkene = ile yeni değer yazma.",
    },
    {
      tr: "Anahtar sözcük",
      en: "keyword",
      meaning: "Dilin ayırdığı, ad olarak kullanılamayan sözcük (int, return).",
    },
    {
      tr: "Belirsiz değer",
      en: "indeterminate value",
      meaning:
        "Başlatılmamış yerel değişkenin değeri; okunması tanımsız davranıştır.",
    },
  ],
  mistakes: [
    {
      mistake: "Değişkeni başlatmadan kullanmak",
      why: "Başlatılmamış yerel değişkenin değeri belirsizdir; okumak tanımsız davranıştır.",
      fix: "Tanımlarken bir başlangıç değeri ver: int toplam = 0; ya da int toplam{};",
    },
    {
      mistake: "= ile eşitliği karıştırmak",
      why: "= atamadır; sağdakini soldakine yazar. a = b ile b = a aynı şey değildir.",
      fix: 'Atamayı "sol taraf, sağ tarafın değerini alır" diye oku.',
    },
    {
      mistake: "Atamada türü yeniden yazmak",
      why: "int x = 5; satırı aynı blokta zaten x varsa yeniden tanımlama hatası verir.",
      fix: "Var olan değişkene yalnız x = 5; diye ata.",
    },
    {
      mistake: "Bir değişkenin diğerini takip ettiğini sanmak",
      why: "b = a + 2; o anki değeri kopyalar; a sonra değişse de b değişmez.",
      fix: "Değeri güncel istiyorsan hesabı a değiştikten sonra yeniden yap.",
    },
  ],
  realWorld: [
    "Bir kasa programında sepetteki ürün sayısı, ara toplam ve indirim ayrı değişkenlerde tutulur; her yeni ürün okutulduğunda bu değişkenler güncellenir.",
    'Güvenlik açıklarının bir kısmı başlatılmamış değişkenlerden çıkar: bellekte kalmış eski bir veri, yanlışlıkla dışarı gönderilebilir. Bu yüzden derleyici uyarıları ve "her değişkeni başlat" kuralı ciddiye alınır.',
  ],
  exercises: [
    generator("kolay-deger", 1, "Kolay", [
      {
        name: "atama zinciri",
        make: (r, first) => {
          const p = first ? 4 : int(r, 2, 15);
          const q = first ? 6 : int(r, 2, 15);
          const s = first ? 3 : int(r, 1, 9);
          const y = p + q;
          const x = y - s;
          return {
            kind: "predict",
            title: "Değerleri izle",
            prompt: "Program bittiğinde x ve y kaç olur?",
            code: prog([
              `int x = ${p};`,
              `int y = x + ${q};`,
              `x = y - ${s};`,
              'std::cout << x << " " << y << "\\n";',
            ]),
            fields: [
              { key: "x", label: "x", answer: x, format: "signed" },
              { key: "y", label: "y", answer: y, format: "signed" },
            ],
            traps: [
              {
                values: { x: p },
                message:
                  "Üçüncü satır x'e yeni bir değer atar; ilk değer kaybolur.",
              },
            ],
            hints: ["Her satırdan sonra x ve y'yi bir tabloya yaz."],
            solution: [
              `x = ${p}.`,
              `y = x + ${q} = ${y}.`,
              `x = y - ${s} = ${x}. y değişmez.`,
            ],
          };
        },
      },
      {
        name: "sayaç",
        make: (r) => {
          const s = int(r, 0, 10);
          const k = int(r, 2, 6);
          const c = (s + k + k) * 2;
          return {
            kind: "predict",
            title: "Sayacı izle",
            prompt: "Program bittiğinde c kaç olur?",
            code: prog([
              `int c = ${s};`,
              `c = c + ${k};`,
              `c = c + ${k};`,
              "c = c * 2;",
              'std::cout << c << "\\n";',
            ]),
            fields: [{ key: "c", label: "c", answer: c, format: "signed" }],
            traps: [
              {
                values: { c: s * 2 },
                message:
                  "c = c + ... satırları c'nin değerini gerçekten değiştirir; son satır güncel değeri ikiyle çarpar.",
              },
            ],
            hints: [
              "c = c + k; \"c'nin şimdiki değerine k ekle ve sonucu yine c'ye yaz\" demektir.",
            ],
            solution: [
              `c = ${s}, sonra ${s + k}, sonra ${s + 2 * k}, en sonda ${s + 2 * k} * 2 = ${c}.`,
            ],
          };
        },
      },
      {
        name: "bağımsız kopya",
        make: (r) => {
          const p = int(r, 1, 20);
          let q = int(r, 1, 20);
          if (q === p) q += 3;
          return {
            kind: "predict",
            title: "Kopya mı, bağlantı mı?",
            prompt: "Program bittiğinde a ve b kaç olur?",
            code: prog([
              `int a = ${p};`,
              "int b = a;",
              `a = ${q};`,
              'std::cout << a << " " << b << "\\n";',
            ]),
            fields: [
              { key: "a", label: "a", answer: q, format: "signed" },
              { key: "b", label: "b", answer: p, format: "signed" },
            ],
            traps: [
              {
                values: { b: q },
                message:
                  "int b = a; o anki değeri kopyalar. a sonra değişse de b eski değerde kalır.",
              },
            ],
            hints: [
              "b, a'ya bağlı bir formül değil; tanımlandığı andaki değeri saklar.",
            ],
            solution: [
              `b = a satırında b, ${p} değerini alır.`,
              `a = ${q} yalnız a'yı değiştirir. Sonuç: a = ${q}, b = ${p}.`,
            ],
          };
        },
      },
    ]),
    generator("orta-takas", 1, "Orta", [
      {
        name: "hatalı takas",
        make: (r, first) => {
          const p = first ? 3 : int(r, 1, 9);
          let q = first ? 8 : int(r, 1, 9);
          if (q === p) q = (p % 9) + 1;
          return {
            kind: "predict",
            title: "Takas denemesi",
            prompt:
              "Bir öğrenci a ile b'nin değerlerini yer değiştirmek istedi. Program bittiğinde a ve b kaç olur?",
            code: prog([
              `int a = ${p};`,
              `int b = ${q};`,
              "a = b;",
              "b = a;",
              'std::cout << a << " " << b << "\\n";',
            ]),
            fields: [
              { key: "a", label: "a", answer: q, format: "signed" },
              { key: "b", label: "b", answer: q, format: "signed" },
            ],
            traps: [
              {
                values: { a: q, b: p },
                message:
                  "a = b; satırından sonra a'nın eski değeri kayboldu; b = a; yeni a'yı (yani b'nin eski değerini) yazar.",
              },
            ],
            hints: [
              "Satırları sırayla izle: a = b; çalıştıktan sonra a'da ne var?",
            ],
            solution: [
              `a = b; ile a = ${q} olur; a'nın eski değeri (${p}) kaybolur.`,
              `b = a; b'ye yine ${q} yazar. Takas olmadı; ikisi de ${q}.`,
              "Doğrusu için geçici bir değişken gerekir: int g = a; a = b; b = g;",
            ],
          };
        },
      },
      {
        name: "doğru takas",
        make: (r) => {
          const p = int(r, 1, 30);
          let q = int(r, 1, 30);
          if (q === p) q += 7;
          return {
            kind: "predict",
            title: "Geçici değişkenle takas",
            prompt: "Program bittiğinde a, b ve g kaç olur?",
            code: prog([
              `int a = ${p};`,
              `int b = ${q};`,
              "int g = a;",
              "a = b;",
              "b = g;",
              'std::cout << a << " " << b << "\\n";',
            ]),
            fields: [
              { key: "a", label: "a", answer: q, format: "signed" },
              { key: "b", label: "b", answer: p, format: "signed" },
              { key: "g", label: "g", answer: p, format: "signed" },
            ],
            traps: [
              {
                values: { g: q },
                message: "g, a'nın eski değerini saklar ve sonra değişmez.",
              },
            ],
            hints: [
              "g'nin değeri tanımlandığı satırdan sonra hiç değişiyor mu?",
            ],
            solution: [
              `g = ${p}, a = ${q}, b = g = ${p}. Takas tamam; g eski a değerini taşımaya devam eder.`,
            ],
          };
        },
      },
      {
        name: "birikim",
        make: (r) => {
          const x0 = int(r, 5, 40);
          const x1 = int(r, 5, 40);
          const x2 = int(r, 5, 40);
          const xs = [x0, x1, x2];
          const sum = x0 + x1 + x2;
          return {
            kind: "predict",
            title: "Toplayıcı değişken",
            prompt:
              "Üç alışverişin tutarı toplanıyor. Program bittiğinde toplam ve adet kaç olur?",
            code: prog([
              "int toplam = 0;",
              "int adet = 0;",
              ...xs.flatMap((x) => [
                `toplam = toplam + ${x};`,
                "adet = adet + 1;",
              ]),
              'std::cout << toplam << " " << adet << "\\n";',
            ]),
            fields: [
              { key: "toplam", label: "toplam", answer: sum, format: "signed" },
              { key: "adet", label: "adet", answer: 3, format: "signed" },
            ],
            traps: [
              {
                values: { toplam: xs[2] },
                message:
                  "toplam = toplam + x; eski toplamı korur ve üstüne ekler; yalnız son tutarı tutmaz.",
              },
            ],
            hints: ["0'dan başlayıp her satırda yeni tutarı ekle."],
            solution: [
              `toplam: 0 → ${xs[0]} → ${x0 + x1} → ${sum}.`,
              "adet her eklemede 1 artar: 3.",
              'Bu "toplayıcı" kalıbı döngüler dersinde çok kullanılacak.',
            ],
          };
        },
      },
    ]),
    generator("zor-degisken", 1, "Zor", [
      {
        name: "başlatılmamış",
        make: (r) => {
          const k = int(r, 2, 20);
          return {
            kind: "choice",
            title: "Bu program ne yazar?",
            prompt:
              "Aşağıdaki program derlenir. Çalıştırıldığında ekrana ne yazar?",
            code: prog([
              "int puan;",
              `puan = puan + ${k};`,
              'std::cout << puan << "\\n";',
            ]),
            badCode: true,
            questions: [
              choice(
                r,
                "Sonuç",
                "Ne yazacağı belli değil: başlatılmamış değişkeni okumak tanımsız davranıştır",
                {
                  [`${k}`]:
                    "puan 0 ile başlamaz; yerel değişken başlatılmazsa değeri belirsizdir.",
                  "0": "Hiçbir şey puan'a 0 yazmadı.",
                  "Derleme hatası":
                    "Kod derlenir (en fazla uyarı alınır); sorun çalışma anındadır.",
                },
              ),
            ],
            hints: ["puan tanımlanırken bir değer aldı mı?"],
            solution: [
              "puan başlatılmadı. puan + ... ifadesi belirsiz bir değeri okur; C++20'de bu tanımsız davranıştır.",
              "Program bir bilgisayarda büyük bir sayı, başka birinde farklı bir sayı yazabilir. Düzeltme: int puan = 0;",
            ],
          };
        },
      },
      {
        name: "geçerli ad",
        make: (r) => {
          const ok = pick(r, VALID);
          const bad = pickDistinct(r, Object.keys(INVALID), 3);
          return {
            kind: "choice",
            title: "Geçerli değişken adı",
            prompt: "Hangisi geçerli bir C++ değişken adıdır?",
            code: [],
            questions: [
              choice(
                r,
                "Geçerli ad",
                ok,
                Object.fromEntries(bad.map((b) => [b, INVALID[b] as string])),
              ),
            ],
            hints: [
              "Harf ya da _ ile başla; yalnız harf, rakam ve _ kullan; anahtar sözcük olmasın.",
            ],
            solution: [
              `${ok} geçerlidir.`,
              ...bad.map((b) => `${b}: ${INVALID[b]}`),
            ],
          };
        },
      },
      {
        name: "yeniden tanımlama",
        make: (r) => {
          const p = int(r, 1, 9);
          const q = int(r, 10, 30);
          return {
            kind: "choice",
            title: "Derlenir mi?",
            prompt: "Bu program derlenir mi? Derlenmezse neden?",
            code: prog([
              `int adet = ${p};`,
              `int adet = ${q};`,
              'std::cout << adet << "\\n";',
            ]),
            badCode: true,
            compileError: true,
            questions: [
              choice(
                r,
                "Sonuç",
                "Derlenmez: adet aynı blokta ikinci kez tanımlanıyor",
                {
                  [`Derlenir ve ${q} yazar`]:
                    "int yazınca yeni bir değişken tanımlanır; aynı blokta aynı ad iki kez kullanılamaz.",
                  [`Derlenir ve ${p} yazar`]:
                    "İkinci satır bir atama değil, yeniden tanımlamadır ve derleme hatası verir.",
                  "Derlenir ama tanımsız davranıştır":
                    "Sorun çalışma anında değil, derleme anındadır.",
                },
              ),
            ],
            hints: ["İkinci satırda tür (int) yeniden yazılmış."],
            solution: [
              `İkinci satır int ile başladığı için yeni bir adet tanımlamaya çalışır. Aynı blokta buna izin yoktur.`,
              `Değeri değiştirmek için: adet = ${q};`,
            ],
          };
        },
      },
    ]),
  ],
  labLater: [
    "Başlatılmamış bir değişkeni /W4 ile derleyip uyarıyı oku; sonra başlatarak uyarıyı gider.",
  ],
  sources: [
    ref("language/initialization", "Başlatma"),
    ref(
      "language/default_initialization",
      "Varsayılan başlatma ve belirsiz değer",
    ),
    iso("[basic.indet]", "Belirsiz değerler"),
    core("ES.20", "Her nesneyi başlat"),
  ],
};

/* ---------------- Ders 7: Temel veri türleri ---------------- */

const SIZE_CODE = prog([
  'std::cout << "int: " << sizeof(int) << "\\n";',
  'std::cout << "long: " << sizeof(long) << "\\n";',
  'std::cout << "long long: " << sizeof(long long) << "\\n";',
  'std::cout << "double: " << sizeof(double) << "\\n";',
  'std::cout << "char: " << sizeof(char) << "\\n";',
  'std::cout << "bool: " << sizeof(bool) << "\\n";',
]);

const TYPE_TRACE = prog([
  "int adet = 3;",
  "double fiyat = 12.5;",
  "char harf = 'A';",
  "bool indirim = true;",
  'std::cout << adet * fiyat << " " << harf << " " << indirim << "\\n";',
]);

const SCEN: { what: string; type: string; why: string }[] = [
  {
    what: "bir sınıftaki öğrenci sayısı",
    type: "int",
    why: "Öğrenci sayısı kesirli olmaz; tamsayıdır.",
  },
  {
    what: "bir binanın kat numarası (bodrum katlar eksi)",
    type: "int",
    why: "Kat numarası tamsayıdır ve eksi olabilir; int işaretlidir.",
  },
  {
    what: "bir kişinin metre cinsinden boyu (ör. 1,74)",
    type: "double",
    why: "Ondalıklı bir değerdir.",
  },
  {
    what: "havanın derece cinsinden sıcaklığı (ör. -3,5)",
    type: "double",
    why: "Ondalıklı ve eksi olabilen bir değerdir.",
  },
  {
    what: "bir derslik bloğunun harfi (ör. B)",
    type: "char",
    why: "Tek bir karakterdir.",
  },
  {
    what: "bir kapının açık olup olmadığı",
    type: "bool",
    why: "Yalnız iki durum vardır: doğru ya da yanlış.",
  },
  {
    what: "bir öğrencinin ödevi teslim edip etmediği",
    type: "bool",
    why: "Evet/hayır bilgisidir.",
  },
  {
    what: "bir ürünün kuruşlu fiyatı (ör. 24,90)",
    type: "double",
    why: "Ondalıklı bir değerdir. (Gerçek para programlarında kuruş cinsinden tamsayı kullanmak daha güvenlidir.)",
  },
];

const TYPE_WHY: Record<string, string> = {
  int: "int yalnız tamsayı tutar; ondalık kısım atılır.",
  double:
    "double ondalıklı sayılar içindir; sayılabilir tamsayılar için int daha uygundur.",
  char: "char tek bir karakter tutar.",
  bool: "bool yalnız true ya da false tutar.",
};

const veriTurleri: LessonContent = {
  id: "cpp.c02-veri-turleri",
  topic: "cpp.C02.veri-turleri",
  why: "Her değer aynı biçimde saklanmaz: tamsayı, ondalıklı sayı, karakter ve doğru/yanlış bilgisi farklı türlerle tutulur. Doğru türü seçmek, sonucun doğruluğunu ve hangi değerlerin sığabileceğini belirler.",
  use: "Ödeme sistemleri tutarları, oyunlar konumları, sensör yazılımları ölçümleri tutarken türü bilinçli seçer. Yanlış tür seçimi yuvarlama hatasına ya da taşmaya yol açabilir.",
  intro: [
    {
      heading: "Tür neden gerekir?",
      paragraphs: [
        "Tür (type), bir değerin bellekte nasıl saklanacağını, hangi aralıkta olabileceğini ve onunla hangi işlemlerin yapılabileceğini belirler. C++'ta her değişkenin türü tanımlanırken yazılır ve sonra değişmez.",
      ],
    },
    {
      heading: "Temel türler",
      paragraphs: [
        "Başlangıçta en çok kullanacağın türler aşağıdadır. Boyut sütunu Windows x64 ve MSVC içindir; standart yalnız en küçük sınırları belirler.",
      ],
      table: {
        head: [
          "Tür",
          "Ne tutar",
          "Örnek",
          "Standardın güvencesi",
          "Windows x64 (MSVC)",
        ],
        rows: [
          ["int", "Tamsayı", "42, -7", "En az 16 bit", "4 bayt (32 bit)"],
          [
            "long long",
            "Büyük tamsayı",
            "8000000000",
            "En az 64 bit",
            "8 bayt",
          ],
          [
            "double",
            "Ondalıklı sayı",
            "3.14, -0.5",
            "float kadar duyarlı ya da daha fazla",
            "8 bayt, yaklaşık 15-16 anlamlı basamak",
          ],
          [
            "float",
            "Daha az duyarlı ondalıklı",
            "2.5f",
            "–",
            "4 bayt, yaklaşık 6-7 anlamlı basamak",
          ],
          ["char", "Tek karakter", "'A', '7'", "Tam 1 bayt", "1 bayt"],
          ["bool", "Doğru/yanlış", "true, false", "–", "1 bayt"],
        ],
      },
    },
    {
      heading: "Boyut platforma bağlıdır",
      paragraphs: [
        'sizeof işleci bir türün kaç bayt yer kapladığını verir. Aşağıdaki çıktı Windows x64 üzerinde MSVC ile alındı. 64 bit Linux\'ta GCC ya da Clang ile long genellikle 8 bayttır; bu yüzden "long her yerde aynıdır" varsayımı yanlıştır.',
        "Kesin genişlik gerektiğinde <cstdint> başlığındaki std::int32_t, std::int64_t gibi türler kullanılır.",
        "Ortam farkı: WebAssembly (32 bitlik wasm32 hedefi) kullanan ortamlarda bu tablodaki değerler aynı kalır; ancak pointer ve std::size_t 8 değil 4 bayttır. Boyutu ezberlemek yerine sizeof ile ölç.",
      ],
      code: SIZE_CODE,
      output: [
        "int: 4",
        "long: 4",
        "long long: 8",
        "double: 8",
        "char: 1",
        "bool: 1",
      ],
    },
    {
      heading: "Değer aralığı ve taşma",
      paragraphs: [
        "Her tamsayı türünün bir en küçük ve en büyük değeri vardır. <limits> başlığındaki std::numeric_limits bu sınırları verir. 32 bitlik bir int -2147483648 ile 2147483647 arasındaki değerleri tutar.",
        "İşaretli bir tamsayının (int gibi) sınırı aşması, yani taşma (overflow), tanımsız davranıştır: sonucun ne olacağı belli değildir ve derleyici taşma olmayacağını varsayarak kodu dönüştürebilir. Büyük değerler için long long kullan.",
      ],
      code: prog(
        [
          'std::cout << std::numeric_limits<int>::min() << "\\n";',
          'std::cout << std::numeric_limits<int>::max() << "\\n";',
        ],
        ["#include <iostream>", "#include <limits>"],
      ),
      output: ["-2147483648", "2147483647"],
    },
    {
      heading: "İşaretli ve işaretsiz",
      paragraphs: [
        "unsigned int gibi işaretsiz (unsigned) türler eksi değer tutmaz; aynı bit sayısıyla daha büyük artı değerlere ulaşır (32 bitte 0 ile 4294967295 arası).",
        "İşaretsiz türlerde sınır aşılırsa sonuç tanımlıdır: değer başa sarar (modüler aritmetik). 32 bitlik unsigned int'te 0 - 1 sonucu 4294967295 olur. Bu tanımlı ama çoğu zaman istenmeyen bir sonuçtur; C++ Core Guidelines aritmetik için işaretli türleri önerir (ES.102).",
      ],
      code: prog([
        "unsigned int u = 0;",
        "u = u - 1;",
        'std::cout << u << "\\n";',
      ]),
      output: ["4294967295"],
    },
  ],
  details: [
    {
      heading: "bool ve char aslında sayıdır",
      paragraphs: [
        "bool değeri ekrana varsayılan olarak 1 (true) ya da 0 (false) diye yazılır; std::boolalpha gönderilirse true ve false yazılır. Bir sayıyı bool'a çevirirken 0 false, diğer her değer true olur.",
        "char bir karakteri onun sayı koduyla saklar. Yaygın kodlamada (ASCII) 'A' 65, 'a' 97, '0' ise 48'dir. Bu yüzden 'A' + 1 işlemi 66 sonucunu verir.",
      ],
      code: prog([
        "bool acik = true;",
        "char harf = 'A';",
        'std::cout << acik << " " << std::boolalpha << acik << "\\n";',
        'std::cout << harf << " " << harf + 1 << "\\n";',
      ]),
      output: ["1 true", "A 66"],
    },
    {
      heading: "Ondalıklı sayılar tam saklanmaz",
      paragraphs: [
        "double ikilik tabanda saklanır; 0.1 gibi birçok ondalık sayı tam gösterilemez, en yakın değer saklanır. Bu yüzden 0.1 + 0.2 == 0.3 karşılaştırması false (0) çıkar. Ondalıklı sayıları == ile karşılaştırma; aradaki farkın çok küçük olup olmadığına bak (karar yapıları dersinde).",
      ],
      code: prog([
        'std::cout << (0.1 + 0.2 == 0.3) << "\\n";',
        'std::cout << 0.1 + 0.2 << "\\n";',
      ]),
      output: ["0", "0.3"],
    },
    {
      heading: "C++20 ve ikiye tümleyen",
      paragraphs: [
        "C++20 ile işaretli tamsayıların ikiye tümleyen (two's complement) biçimde saklanması standart hâline geldi; eski standartlar başka gösterimlere de izin veriyordu. Bu değişiklik taşmayı tanımlı yapmadı: int taşması C++20'de de tanımsız davranıştır.",
      ],
    },
    {
      heading: "char'ın işareti ve diğer ayrıntılar",
      paragraphs: [
        "Düz char türünün işaretli mi işaretsiz mi olduğu derleyiciye bağlıdır (MSVC'de işaretli). Sayı tutmak için char yerine int kullan.",
        "bool'un ve double'ın boyutunu standart sabitlemez; yaygın sistemlerde bool 1, double 8 bayttır. Taşınabilir kod bu değerlere güvenmez, gerekiyorsa sizeof ile sorar.",
      ],
    },
  ],
  trace: {
    code: TYPE_TRACE,
    vars: ["adet", "fiyat", "harf", "indirim"],
    assumption: "Varsayım: bool ekrana varsayılan biçimde (1/0) yazılır.",
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "Dört farklı türde değişken tanımlanacak.",
      },
      {
        line: 3,
        vars: { adet: "3" },
        out: [],
        note: "adet bir tamsayı (int).",
      },
      {
        line: 4,
        vars: { adet: "3", fiyat: "12.5" },
        out: [],
        note: "fiyat ondalıklı (double). Ondalık ayırıcı noktadır.",
      },
      {
        line: 5,
        vars: { adet: "3", fiyat: "12.5", harf: "'A'" },
        out: [],
        note: "harf tek bir karakter (char); tek tırnakla yazılır.",
      },
      {
        line: 6,
        vars: { adet: "3", fiyat: "12.5", harf: "'A'", indirim: "true" },
        out: [],
        note: "indirim bir doğru/yanlış değeri (bool).",
      },
      {
        line: 7,
        vars: { adet: "3", fiyat: "12.5", harf: "'A'", indirim: "true" },
        out: ["37.5 A 1"],
        note: "adet * fiyat: int ile double çarpılınca sonuç double olur (37.5). char harf olarak, bool ise 1 olarak yazılır.",
      },
      {
        line: 8,
        vars: { adet: "3", fiyat: "12.5", harf: "'A'", indirim: "true" },
        out: ["37.5 A 1"],
        note: "Program bitti.",
      },
    ],
  },
  terms: [
    {
      tr: "Tür",
      en: "type",
      meaning:
        "Değerin nasıl saklandığını, aralığını ve işlemlerini belirleyen özellik.",
    },
    {
      tr: "Tamsayı",
      en: "integer",
      meaning: "Kesirli kısmı olmayan sayı; int, long long.",
    },
    {
      tr: "Kayan noktalı sayı",
      en: "floating-point number",
      meaning: "Ondalıklı sayı; double, float.",
    },
    {
      tr: "İşaretsiz",
      en: "unsigned",
      meaning: "Eksi değer tutmayan tamsayı türü.",
    },
    {
      tr: "Taşma",
      en: "overflow",
      meaning:
        "Değerin türün aralığını aşması; işaretlide tanımsız davranıştır.",
    },
    {
      tr: "Uygulamaya bağlı",
      en: "implementation-defined",
      meaning:
        "Standardın derleyiciye bıraktığı ve derleyicinin belgelediği davranış (ör. long'un boyutu).",
    },
  ],
  mistakes: [
    {
      mistake: "int'in her yerde 4 bayt olduğunu varsaymak",
      why: "Standart yalnız en az 16 bit diye güvence verir; long ise Windows'ta 4, 64 bit Linux'ta genellikle 8 bayttır.",
      fix: "Kesin genişlik gerekiyorsa std::int32_t ya da std::int64_t kullan; boyutu sizeof ile sor.",
    },
    {
      mistake: "Büyük sonucu int'te tutmak",
      why: "int taşması tanımsız davranıştır; 2 milyarı aşan nüfus, milisaniye gibi değerler int'e sığmaz.",
      fix: "Büyük tamsayılar için long long kullan.",
    },
    {
      mistake: "İşaretsiz türle eksiye inmeye çalışmak",
      why: "unsigned değer 0'ın altına inince başa sarar ve çok büyük bir sayı olur.",
      fix: "Eksi olabilecek değerler için int kullan.",
    },
    {
      mistake: "Ondalıklı sayıları == ile karşılaştırmak",
      why: "0.1 gibi değerler tam saklanmaz; küçük farklar eşitliği bozar.",
      fix: "Farkın mutlak değerinin çok küçük bir eşiğin altında olup olmadığına bak.",
    },
  ],
  realWorld: [
    "Bankacılık yazılımları tutarları çoğu zaman double yerine kuruş cinsinden tamsayı olarak tutar; böylece 0.1 + 0.2 gibi yuvarlama farkları birikmez.",
    "1996'da Ariane 5 roketinin ilk uçuşu, 64 bitlik bir ondalıklı değerin 16 bitlik işaretli tamsayıya dönüştürülürken sığmaması sonucu yaşanan bir yazılım hatası nedeniyle başarısız oldu. Tür ve aralık seçimi gerçek sistemlerde kritiktir.",
  ],
  exercises: [
    generator("kolay-tur-secimi", 1, "Kolay", [
      {
        name: "tamsayı mı",
        make: (r) => {
          const s = pick(
            r,
            SCEN.filter((x) => x.type === "int"),
          );
          return typeQuestion(r, s);
        },
      },
      {
        name: "ondalıklı mı",
        make: (r) =>
          typeQuestion(
            r,
            pick(
              r,
              SCEN.filter((x) => x.type === "double"),
            ),
          ),
      },
      {
        name: "karakter ya da doğru/yanlış",
        make: (r) =>
          typeQuestion(
            r,
            pick(
              r,
              SCEN.filter((x) => x.type === "char" || x.type === "bool"),
            ),
          ),
      },
    ]),
    generator("orta-deger", 1, "Orta", [
      {
        name: "işaretsiz sarma",
        make: (r, first) => {
          const k = first ? 2 : int(r, 0, 9);
          const m = first ? 5 : int(r, k + 1, k + 12);
          const v = (65535 - k + m) % 65536;
          return {
            kind: "predict",
            title: "İşaretsiz türde sınır",
            prompt:
              "Varsayım: unsigned short 16 bittir (0–65535), Windows ve yaygın derleyicilerde olduğu gibi. Program bittiğinde s kaç olur?",
            code: prog([
              `unsigned short s = ${65535 - k};`,
              `s = s + ${m};`,
              'std::cout << s << "\\n";',
            ]),
            fields: [{ key: "s", label: "s", answer: v, format: "signed" }],
            traps: [
              {
                values: { s: 65535 - k + m },
                message:
                  "unsigned short 65535'ten büyük değer tutamaz; sonuç 65536'ya göre başa sarar.",
              },
            ],
            hints: ["65535'ten sonra 0 gelir."],
            solution: [
              `${65535 - k} + ${m} = ${65535 - k + m}. Bu değer 16 bite sığmaz.`,
              `İşaretsiz türe dönüşümde değer 65536'ya bölümünden kalan olur: ${65535 - k + m} - 65536 = ${v}.`,
              "İşaretsiz türlerde bu sarma tanımlıdır; işaretli int'te taşma ise tanımsız davranıştır.",
            ],
          };
        },
      },
      {
        name: "bool aritmetiği",
        make: (r) => {
          const pool = [
            ["true", 1],
            ["false", 0],
            ["0", 0],
            ["7", 1],
            ["-2", 1],
          ] as const;
          const v0 = pick(r, pool);
          const v1 = pick(r, pool);
          const v2 = pick(r, pool);
          const vals = [v0, v1, v2];
          const t = vals.reduce((s, v) => s + v[1], 0);
          return {
            kind: "predict",
            title: "bool sayıya dönüşünce",
            prompt: "Program bittiğinde t kaç olur?",
            code: prog([
              `bool x = ${v0[0]};`,
              `bool y = ${v1[0]};`,
              `bool z = ${v2[0]};`,
              "int t = x + y + z;",
              'std::cout << t << "\\n";',
            ]),
            fields: [{ key: "t", label: "t", answer: t, format: "signed" }],
            traps: [],
            hints: [
              "Bir sayı bool'a çevrilirken 0 false, diğer her değer true olur. Toplamada true 1, false 0 sayılır.",
            ],
            solution: [
              ...vals.map(
                (v, i) =>
                  `${"xyz"[i]} = ${v[0]} → ${v[1] ? "true (1)" : "false (0)"}`,
              ),
              `t = ${vals.map((v) => v[1]).join(" + ")} = ${t}.`,
            ],
          };
        },
      },
      {
        name: "karakter kodu",
        make: (r) => {
          const k = int(r, 0, 20);
          const ch = String.fromCharCode(65 + k);
          return {
            kind: "predict",
            title: "Karakterin sayı kodu",
            prompt:
              "Varsayım: ASCII kodlaması ('A' = 65, 'a' = 97). Program bittiğinde kod ve fark kaç olur?",
            code: prog([
              `char c = 'A' + ${k};`,
              "int kod = c;",
              "int fark = 'a' - 'A';",
              `std::cout << c << " " << kod << " " << fark << "\\n";`,
            ]),
            fields: [
              { key: "kod", label: "kod", answer: 65 + k, format: "signed" },
              { key: "fark", label: "fark", answer: 32, format: "signed" },
            ],
            traps: [
              {
                values: { kod: k },
                message: "'A' karakterinin kodu 0 değil 65'tir.",
              },
            ],
            hints: ["char aslında sayı koduyla saklanır. 'A' = 65."],
            solution: [
              `c = 'A' + ${k} = ${65 + k}, yani '${ch}'. kod = ${65 + k}.`,
              "fark = 97 - 65 = 32: küçük ve büyük harf kodları arasında 32 fark vardır.",
            ],
          };
        },
      },
    ]),
    generator("zor-tanimli-mi", 1, "Zor", [
      {
        name: "işaretli taşma",
        make: (r) => ({
          kind: "choice",
          title: "Taşma",
          prompt:
            "Varsayım: int 32 bittir. Bu programın sonucu için hangisi doğrudur?",
          code: prog([
            "int x = 2147483647;",
            "x = x + 1;",
            'std::cout << x << "\\n";',
          ]),
          badCode: true,
          questions: [
            choice(
              r,
              "Doğru ifade",
              "Tanımsız davranıştır; sonuca güvenilemez",
              {
                "Her zaman -2147483648 yazar":
                  "Birçok sistemde böyle görünebilir ama standart bunu güvenceye almaz; işaretli taşma tanımsızdır.",
                "0 yazar": "Hiçbir kural sonucu 0 yapmaz.",
                "Derleme hatası verir":
                  "Kod derlenir; sorun çalışma anındadır.",
              },
            ),
          ],
          hints: [
            "İşaretli ve işaretsiz türlerin taşma kurallarını karşılaştır.",
          ],
          solution: [
            "int'in en büyük değerine 1 eklemek işaretli taşmadır ve C++20'de de tanımsız davranıştır.",
            'Bazı derleyiciler bu durumu "asla olmaz" kabul edip kodu buna göre dönüştürür. Büyük değerler için long long kullan.',
          ],
        }),
      },
      {
        name: "işaretsiz sarma",
        make: (r) => ({
          kind: "choice",
          title: "İşaretsiz çıkarma",
          prompt:
            "Varsayım: unsigned int 32 bittir. Programın çıktısı için hangisi doğrudur?",
          code: prog([
            "unsigned int u = 0;",
            "u = u - 1;",
            'std::cout << u << "\\n";',
          ]),
          questions: [
            choice(
              r,
              "Doğru ifade",
              "4294967295 yazar; işaretsiz sarma tanımlıdır",
              {
                "-1 yazar": "İşaretsiz tür eksi değer tutamaz.",
                "Tanımsız davranıştır":
                  "İşaretsiz türlerde sarma standartta tanımlıdır.",
                "0 yazar": "0 - 1 işlemi değeri değiştirir; başa sarar.",
              },
            ),
          ],
          hints: [
            "İşaretsiz türler 2 üzeri bit sayısına göre modüler çalışır.",
          ],
          solution: [
            "0 - 1 işaretsiz aritmetikte 2³² - 1 = 4294967295 olur. Bu tanımlı ama genellikle istenmeyen bir sonuçtur.",
          ],
        }),
      },
      {
        name: "boyut",
        make: (r) => ({
          kind: "choice",
          title: "long kaç bayt?",
          prompt: "sizeof(long) için hangisi doğrudur?",
          code: [],
          questions: [
            choice(
              r,
              "Doğru ifade",
              "Platforma bağlıdır: Windows x64'te 4, 64 bit Linux'ta genellikle 8",
              {
                "Her zaman 8": "Windows x64'te MSVC ile 4'tür.",
                "Her zaman 4":
                  "64 bit Linux'ta GCC ve Clang ile genellikle 8'dir.",
                "Her zaman int ile aynıdır":
                  "Standart yalnız long'un int'ten küçük olmamasını ve en az 32 bit olmasını ister; eşitlik güvence değildir.",
              },
            ),
          ],
          hints: [
            "Standart en küçük sınırı verir; kesin boyutu derleyici ve sistem belirler.",
          ],
          solution: [
            "long en az 32 bittir ve int'ten küçük olamaz; ötesi uygulamaya bağlıdır. Kesin genişlik için std::int64_t gibi türleri kullan.",
          ],
        }),
      },
    ]),
  ],
  labLater: [
    "Kendi bilgisayarında sizeof ile bütün temel türlerin boyutunu yazdır ve tabloyla karşılaştır.",
    "std::numeric_limits ile int, long long ve double sınırlarını yazdır.",
  ],
  sources: [
    ref("language/types", "Temel türler"),
    ref("types/numeric_limits", "std::numeric_limits"),
    iso("[basic.fundamental]", "Temel türler"),
    core("ES.102", "Aritmetik için işaretli türler kullan"),
  ],
};

function typeQuestion(
  r: () => number,
  s: { what: string; type: string; why: string },
) {
  return {
    kind: "choice" as const,
    title: "Uygun türü seç",
    prompt: `Şu bilgiyi tutacak değişken için en uygun tür hangisi: ${s.what}?`,
    code: [],
    questions: [
      choice(
        r,
        "Tür",
        s.type,
        Object.fromEntries(
          Object.keys(TYPE_WHY)
            .filter((t) => t !== s.type)
            .map((t) => [t, `${TYPE_WHY[t]} ${s.why}`]),
        ),
      ),
    ],
    hints: [
      "Değer kesirli olabilir mi, tek karakter mi, yoksa yalnız evet/hayır mı?",
    ],
    solution: [`${s.type}: ${s.why}`],
  };
}

/* ---------------- Ders 8: Sabitler ---------------- */

const CONST_TRACE = prog([
  "constexpr int SAAT_UCRETI = 150;",
  "constexpr int GUN_SAATI = 8;",
  "int gun = 5;",
  "int ucret = SAAT_UCRETI * GUN_SAATI * gun;",
  'std::cout << "Ücret: " << ucret << "\\n";',
]);

const sabitler: LessonContent = {
  id: "cpp.c02-sabitler",
  topic: "cpp.C02.sabitler",
  why: "Bazı değerler program boyunca değişmemelidir: KDV oranı, bir günün saat sayısı, sınıf kapasitesi. Bunları sabit olarak tanımlamak hem yanlışlıkla değiştirilmelerini önler hem de kodu okunur kılar.",
  use: "Gerçek programlarda vergi oranları, birim dönüşüm katsayıları, dizi boyutları ve sınırlar sabit olarak bir yerde tanımlanır; değişmeleri gerektiğinde tek bir satır düzeltilir.",
  intro: [
    {
      heading: "Sabit değerler (literal)",
      paragraphs: [
        "Koda doğrudan yazılan değerlere sabit değer ya da kısaca literal denir. Her birinin türü yazılışından anlaşılır.",
      ],
      table: {
        head: ["Yazım", "Tür", "Not"],
        rows: [
          ["42", "int", "Tamsayı"],
          ["3.14", "double", "Nokta ile yazılan ondalıklı sayı"],
          ["2.5f", "float", "Sonundaki f float yapar"],
          ["'A'", "char", "Tek tırnak, tek karakter"],
          ['"Merhaba"', "dize sabiti", "Çift tırnak"],
          ["true, false", "bool", "Doğru, yanlış"],
          ["10u", "unsigned int", "Sonundaki u işaretsiz yapar"],
          ["1'000'000", "int", "C++14'ten beri ' basamak ayırıcısıdır"],
        ],
      },
    },
    {
      heading: "const",
      paragraphs: [
        "const (constant, sabit) ile tanımlanan değişkene ilk değeri verildikten sonra yeni değer atanamaz; atamaya çalışmak derleme hatasıdır. Bu yüzden const bir değişken tanımlanırken başlatılmak zorundadır.",
        "const değer çalışma zamanında belirlenebilir: örneğin kullanıcının girdiği bir sayıdan hesaplanıp bir daha değişmeyecek bir değer const olabilir.",
      ],
      code: prog([
        "const double KDV_ORANI = 0.20;",
        "KDV_ORANI = 0.18;",
        'std::cout << KDV_ORANI << "\\n";',
      ]),
      compileError: true,
    },
    {
      heading: "constexpr",
      paragraphs: [
        "constexpr (constant expression, sabit ifade) ile tanımlanan değerin derleme zamanında bilinmesi gerekir. constexpr int GUN_SAATI = 24; gibi kesin bilinen sabitler için en uygun seçenektir; derleyici bu değeri hesaplamalarda doğrudan kullanabilir.",
        "Kısa kural: değeri program yazılırken biliniyorsa constexpr, çalışırken belirleniyor ama sonra değişmeyecekse const. C++ Core Guidelines Con.5 bu ayrımı önerir.",
      ],
    },
    {
      heading: "Sihirli sayılardan kaçın",
      paragraphs: [
        "fiyat * 1.20 yazan bir satırı okuyan kişi 1.20'nin ne olduğunu bilemez. Anlamı yazılmamış böyle sayılara sihirli sayı (magic number) denir.",
        "Aynı sayıyı adlandırılmış bir sabitle yazmak (constexpr double KDV_CARPANI = 1.20;) kodu açıklar; oran değişirse yalnız tek satır düzeltilir.",
      ],
      code: prog([
        "constexpr double KDV_CARPANI = 1.20;",
        "double fiyat = 50.0;",
        'std::cout << fiyat * KDV_CARPANI << "\\n";',
      ]),
      output: ["60"],
    },
  ],
  details: [
    {
      heading: "constexpr çalışma zamanı değeriyle başlatılamaz",
      paragraphs: [
        "constexpr bir değişken, değeri derleme sırasında hesaplanamayan bir şeyle başlatılamaz. Aşağıdaki örnekte n sıradan bir değişken olduğu için constexpr satırı derleme hatası verir; const yazılsaydı derlenirdi.",
      ],
      code: prog([
        "int n = 3;",
        "constexpr int IKI_KAT = n * 2;",
        'std::cout << IKI_KAT << "\\n";',
      ]),
      compileError: true,
    },
    {
      heading: "Adlandırma alışkanlıkları",
      paragraphs: [
        "Sabitler için iki yaygın yazım vardır: TAMAMI_BUYUK_HARF (KDV_ORANI) ya da başına k konmuş deve yazımı (kKdvOrani). Önemli olan, projede tek bir alışkanlığın tutarlı biçimde kullanılmasıdır. Bu derslerde büyük harf kullanıyoruz.",
      ],
    },
    {
      heading: "Eski yöntem: #define",
      paragraphs: [
        "Eski C ve C++ kodlarında #define KDV 0.20 gibi ön işlemci makroları görebilirsin. Makronun türü yoktur, kapsam kurallarına uymaz ve hata iletilerini karıştırır. Modern C++'ta sabit için const ya da constexpr kullanılır (Core Guidelines ES.31).",
      ],
    },
    {
      heading: "Tamsayı sabitinin türü",
      paragraphs: [
        "Bir tamsayı sabiti int'e sığmıyorsa derleyici ona sığabileceği daha büyük bir tür seçer: 3000000000 yazınca Windows'ta long long olur. Yine de büyük değerleri tutan değişkeni açıkça long long tanımla.",
      ],
    },
  ],
  trace: {
    code: CONST_TRACE,
    vars: ["SAAT_UCRETI", "GUN_SAATI", "gun", "ucret"],
    steps: [
      { line: null, vars: {}, out: [], note: "Program başladı." },
      {
        line: 3,
        vars: { SAAT_UCRETI: "150" },
        out: [],
        note: "SAAT_UCRETI bir constexpr sabittir; değeri derleme sırasında bilinir ve değiştirilemez.",
      },
      {
        line: 4,
        vars: { SAAT_UCRETI: "150", GUN_SAATI: "8" },
        out: [],
        note: "İkinci sabit.",
      },
      {
        line: 5,
        vars: { SAAT_UCRETI: "150", GUN_SAATI: "8", gun: "5" },
        out: [],
        note: "gun sıradan bir değişkendir; değişebilir.",
      },
      {
        line: 6,
        vars: { SAAT_UCRETI: "150", GUN_SAATI: "8", gun: "5", ucret: "6000" },
        out: [],
        note: "150 * 8 * 5 = 6000. Sabit adları, hesabın neyi çarptığını açıkça gösterir.",
      },
      {
        line: 7,
        vars: { SAAT_UCRETI: "150", GUN_SAATI: "8", gun: "5", ucret: "6000" },
        out: ["Ücret: 6000"],
        note: "Sonuç yazıldı.",
      },
      {
        line: 8,
        vars: { SAAT_UCRETI: "150", GUN_SAATI: "8", gun: "5", ucret: "6000" },
        out: ["Ücret: 6000"],
        note: "Program bitti.",
      },
    ],
  },
  terms: [
    {
      tr: "Sabit değer",
      en: "literal",
      meaning: "Koda doğrudan yazılan değer (42, 3.14, 'A').",
    },
    {
      tr: "Sabit",
      en: "constant",
      meaning: "Başlatıldıktan sonra değeri değişmeyen ad (const, constexpr).",
    },
    {
      tr: "Sabit ifade",
      en: "constant expression",
      meaning: "Değeri derleme zamanında hesaplanabilen ifade.",
    },
    {
      tr: "Sihirli sayı",
      en: "magic number",
      meaning: "Anlamı yazılmamış, koda gömülü sayı.",
    },
    {
      tr: "Makro",
      en: "macro",
      meaning: "#define ile tanımlanan ön işlemci yerine koyması; türü yoktur.",
    },
  ],
  mistakes: [
    {
      mistake: "const değişkeni başlatmadan tanımlamak",
      why: "const değişkene sonradan değer atanamaz; ilk değer tanımlarken verilmelidir.",
      fix: "const int LIMIT = 100; biçiminde tanımla.",
    },
    {
      mistake: "constexpr'ı çalışma zamanı değeriyle başlatmak",
      why: "constexpr değerinin derleme sırasında bilinmesi gerekir.",
      fix: "Değer çalışırken belirleniyorsa const kullan.",
    },
    {
      mistake: "Aynı sayıyı koda birçok yere yazmak",
      why: "Değer değişince bir yerin unutulması kolaydır ve sayının anlamı görünmez.",
      fix: "Sayıyı bir kez adlandırılmış sabit olarak tanımla ve her yerde adını kullan.",
    },
    {
      mistake: "Basamakları nokta ile ayırmak",
      why: "C++'ta nokta ondalık ayırıcıdır; 1.000.000 geçerli bir sayı değildir.",
      fix: "Basamak ayırmak için ' kullan: 1'000'000 (C++14 ve sonrası).",
    },
  ],
  realWorld: [
    "Vergi oranı değiştiğinde iyi yazılmış bir fatura programında tek bir sabit güncellenir. Oranın yüzlerce yere sayı olarak gömüldüğü programlarda ise bazı yerler unutulur ve yanlış fatura kesilir.",
    "Gömülü sistemlerde (ör. bir çamaşır makinesinin denetleyicisi) zaman aşımı süreleri ve pin numaraları constexpr sabitler olarak tanımlanır; derleyici bunları doğrudan makine koduna yerleştirir.",
  ],
  exercises: [
    generator("kolay-sabit-hatasi", 1, "Kolay", [
      {
        name: "const atama",
        make: (r, first) => {
          const p = first ? 40 : int(r, 10, 60);
          const q = first ? 25 : int(r, 1, 9);
          return {
            kind: "choice",
            title: "Hangi satır derlenmez?",
            prompt: "Bu programda bir satır derleme hatası verir. Hangisi?",
            code: prog([
              `const int KAPASITE = ${p};`,
              `int dolu = ${q};`,
              "dolu = dolu + 1;",
              "KAPASITE = KAPASITE + 5;",
              'std::cout << KAPASITE - dolu << "\\n";',
            ]),
            badCode: true,
            compileError: true,
            questions: [
              choice(r, "Hatalı satır", "7. satır", {
                "4. satır":
                  "const bir değişkeni başlatarak tanımlamak geçerlidir.",
                "6. satır": "dolu sıradan bir değişkendir; değeri değişebilir.",
                "8. satır": "Sabitin değerini okumak serbesttir.",
              }),
            ],
            hints: ["Değeri değiştirilmeye çalışılan sabit var mı?"],
            solution: [
              "7. satır KAPASITE'ye yeni değer atamaya çalışır. KAPASITE const olduğu için bu derleme hatasıdır.",
            ],
          };
        },
      },
      {
        name: "başlatılmamış const",
        make: (r) => {
          const p = int(r, 10, 99);
          return {
            kind: "choice",
            title: "Hangi satır derlenmez?",
            prompt: "Bu programda bir satır derleme hatası verir. Hangisi?",
            code: prog([
              `int adet = ${p};`,
              "const int LIMIT;",
              'std::cout << adet << "\\n";',
            ]),
            badCode: true,
            compileError: true,
            questions: [
              choice(r, "Hatalı satır", "5. satır", {
                "4. satır": "Sıradan bir değişkenin başlatılması geçerlidir.",
                "6. satır": "adet'i yazdırmak geçerlidir.",
                "Hata yok":
                  "const bir değişken tanımlanırken başlatılmak zorundadır.",
              }),
            ],
            hints: ["const değişkene sonradan değer verilebilir mi?"],
            solution: [
              "const int LIMIT; başlangıç değeri vermez. const değişkene sonradan atama yapılamayacağı için başlatma zorunludur.",
            ],
          };
        },
      },
      {
        name: "constexpr ve değişken",
        make: (r) => {
          const p = int(r, 2, 9);
          return {
            kind: "choice",
            title: "Hangi satır derlenmez?",
            prompt: "Bu programda bir satır derleme hatası verir. Hangisi?",
            code: prog([
              `constexpr int TABAN = ${p};`,
              "int katsayi = 3;",
              "constexpr int SONUC = TABAN * katsayi;",
              'std::cout << SONUC << "\\n";',
            ]),
            badCode: true,
            compileError: true,
            questions: [
              choice(r, "Hatalı satır", "6. satır", {
                "4. satır":
                  "TABAN sabit bir sayıyla başlatıldığı için geçerlidir.",
                "5. satır": "Sıradan değişken tanımıdır.",
                "7. satır":
                  "SONUC doğru tanımlansaydı bu satır sorun çıkarmazdı.",
              }),
            ],
            hints: [
              "constexpr bir değerin derleme sırasında bilinmesi gerekir. katsayi öyle mi?",
            ],
            solution: [
              "katsayi sıradan bir değişkendir; derleyici onun değerini sabit ifade olarak kullanamaz. Ya katsayi'yi constexpr yap ya da SONUC'u const tanımla.",
            ],
          };
        },
      },
    ]),
    generator("orta-sabitli-hesap", 1, "Orta", [
      {
        name: "KDV",
        make: (r, first) => {
          const fiyat = first ? 200 : int(r, 2, 40) * 5;
          const kdv = (fiyat * 20) / 100;
          return {
            kind: "predict",
            title: "Sabitle hesap",
            prompt: "Program bittiğinde kdv ve toplam kaç olur?",
            code: prog([
              "constexpr int KDV_YUZDE = 20;",
              `int fiyat = ${fiyat};`,
              "int kdv = fiyat * KDV_YUZDE / 100;",
              "int toplam = fiyat + kdv;",
              'std::cout << kdv << " " << toplam << "\\n";',
            ]),
            fields: [
              { key: "kdv", label: "kdv", answer: kdv, format: "signed" },
              {
                key: "toplam",
                label: "toplam",
                answer: fiyat + kdv,
                format: "signed",
              },
            ],
            traps: [],
            hints: ["Önce fiyat * 20 hesaplanır, sonra 100'e bölünür."],
            solution: [
              `kdv = ${fiyat} * 20 / 100 = ${fiyat * 20} / 100 = ${kdv}.`,
              `toplam = ${fiyat} + ${kdv} = ${fiyat + kdv}.`,
            ],
          };
        },
      },
      {
        name: "daire alanı",
        make: (r) => {
          const rr = int(r, 1, 9);
          const alan = Math.round(3.14 * rr * rr * 100) / 100;
          return {
            kind: "predict",
            title: "Ondalıklı sabit",
            prompt:
              "Program bittiğinde alan kaç olur? (Ondalık ayırıcı olarak nokta ya da virgül yazabilirsin.)",
            code: prog([
              "constexpr double PI = 3.14;",
              `double yaricap = ${rr};`,
              "double alan = PI * yaricap * yaricap;",
              'std::cout << alan << "\\n";',
            ]),
            fields: [
              { key: "alan", label: "alan", answer: alan, format: "real" },
            ],
            traps: [],
            hints: ["alan = 3.14 * r * r."],
            solution: [
              `alan = 3.14 * ${rr} * ${rr} = ${alan}.`,
              "Gerçek programlarda π için C++20'de <numbers> başlığındaki std::numbers::pi kullanılabilir.",
            ],
          };
        },
      },
      {
        name: "birim çevirme",
        make: (r) => {
          const h = int(r, 1, 9);
          const m = int(r, 0, 59);
          return {
            kind: "predict",
            title: "Saati dakikaya çevir",
            prompt: "Program bittiğinde dk kaç olur?",
            code: prog([
              "constexpr int SAATTEKI_DAKIKA = 60;",
              `int saat = ${h};`,
              `int dakika = ${m};`,
              "int dk = saat * SAATTEKI_DAKIKA + dakika;",
              'std::cout << dk << "\\n";',
            ]),
            fields: [
              { key: "dk", label: "dk", answer: h * 60 + m, format: "signed" },
            ],
            traps: [
              {
                values: { dk: h * 60 },
                message: "dakika değişkeni de toplama eklenir.",
              },
            ],
            hints: ["Önce çarpma, sonra toplama."],
            solution: [
              `dk = ${h} * 60 + ${m} = ${h * 60} + ${m} = ${h * 60 + m}.`,
            ],
          };
        },
      },
    ]),
    generator("zor-sabit-tamamla", 1, "Zor", [
      {
        name: "sabit tanımı",
        make: (r, first) => {
          const n = first ? 30 : int(r, 20, 45);
          const d = first ? 26 : int(r, 1, n);
          return {
            kind: "fill",
            title: "Sihirli sayıyı sabite çevir",
            prompt: `Sınıf kapasitesi ${n} ve program boyunca değişmeyecek. Derleme zamanında bilinen bu değeri değiştirilemez bir ad olarak tanımlayan sözcüğü yaz.`,
            code: prog([
              `___ int KAPASITE = ${n};`,
              `int dolu = ${d};`,
              'std::cout << "Boş yer: " << KAPASITE - dolu << "\\n";',
            ]),
            accept: [["constexpr", "const"]],
            answer: ["constexpr"],
            expected: [`Boş yer: ${n - d}`],
            traps: [
              {
                blank: 0,
                values: ["#define"],
                message:
                  "#define bir ön işlemci makrosudur ve bu satır yapısında kullanılamaz; modern C++'ta sabit için constexpr ya da const kullanılır.",
              },
              {
                blank: 0,
                values: ["static", "auto"],
                message:
                  "Bu sözcük değeri sabit yapmaz; değiştirilemez ad için constexpr ya da const gerekir.",
              },
            ],
            hints: ["Değer derleme zamanında biliniyor ve değişmeyecek."],
            solution: [
              "constexpr en uygun seçimdir: değer derleme zamanında bilinir. const da doğru çalışır ve kabul edilir.",
            ],
          };
        },
      },
      {
        name: "sabiti kullan",
        make: (r) => {
          const n = int(r, 50, 120);
          const d = int(r, 1, n);
          return {
            kind: "fill",
            title: "Sabitin adını kullan",
            prompt: `Otopark kapasitesi KAPASITE adıyla tanımlı. Boş yer sayısını hesaplarken sayıyı tekrar yazmak yerine ne yazılmalı?`,
            code: prog([
              `constexpr int KAPASITE = ${n};`,
              `int dolu = ${d};`,
              "int bos = ___ - dolu;",
              'std::cout << bos << "\\n";',
            ]),
            accept: [["KAPASITE"]],
            answer: ["KAPASITE"],
            expected: [`${n - d}`],
            traps: [
              {
                blank: 0,
                values: [`${n}`],
                message:
                  "Sonuç doğru çıkar ama bu bir sihirli sayıdır; kapasite değişince bu satır unutulabilir. Sabitin adını kullan.",
              },
              {
                blank: 0,
                values: ["kapasite", "Kapasite"],
                message:
                  "C++ büyük-küçük harfe duyarlıdır; sabitin adı KAPASITE.",
              },
            ],
            hints: ["Değeri değil, değere verilen adı yaz."],
            solution: [
              "Boşluğa KAPASITE gelir. Böylece kapasite değişirse yalnız tanım satırı güncellenir.",
            ],
          };
        },
      },
      {
        name: "basamak ayırıcı",
        make: (r) => {
          const millions = int(r, 2, 99);
          const v = millions * 1_000_000;
          const sep = `${millions}'000'000`;
          return {
            kind: "fill",
            title: "Büyük sayıyı okunur yaz",
            prompt: `${millions} milyonu basamak ayırıcısıyla ya da ayırıcısız doğru biçimde yaz.`,
            code: prog([
              `constexpr long long NUFUS = ___;`,
              'std::cout << NUFUS << "\\n";',
            ]),
            accept: [[sep, `${v}`]],
            answer: [sep],
            expected: [`${v}`],
            traps: [
              {
                blank: 0,
                values: [`${millions}.000.000`],
                message:
                  "Nokta C++'ta ondalık ayırıcıdır; basamak ayırmak için ' kullanılır.",
              },
              {
                blank: 0,
                values: [`${millions},000,000`, `${millions} 000 000`],
                message:
                  "Virgül ve boşluk sayının içinde kullanılamaz; basamak ayırıcı ' işaretidir.",
              },
            ],
            hints: ["C++14'ten beri basamaklar tek tırnakla ayrılabilir."],
            solution: [
              `${sep} yazılır (ya da ayırıcısız ${v}). Ekranda ayırıcı görünmez: ${v}.`,
            ],
          };
        },
      },
    ]),
  ],
  labLater: [
    "Bir sabitin değerini değiştirmeye çalışan satırı derleyip hata iletisini oku.",
  ],
  sources: [
    ref("language/constexpr", "constexpr belirteci"),
    ref("language/cv", "const ve volatile"),
    ref("language/integer_literal", "Tamsayı sabitleri"),
    core(
      "Con.5",
      "Derleme zamanında hesaplanabilen değerler için constexpr kullan",
    ),
    core("ES.31", "Sabitler için makro kullanma"),
  ],
};

/* ---------------- Ders 9: cin ile kullanıcı girdisi ---------------- */

const CIN_TRACE = prog([
  "int saat = 0;",
  "int dakika = 0;",
  'std::cout << "Saat ve dakika gir:\\n";',
  "std::cin >> saat >> dakika;",
  "int toplam = saat * 60 + dakika;",
  'std::cout << "Toplam " << toplam << " dakika\\n";',
]);

const cinGirdi: LessonContent = {
  id: "cpp.c02-cin",
  topic: "cpp.C02.cin-girdi",
  why: "Yalnız sabit değerlerle çalışan program her seferinde aynı sonucu verir. Kullanıcıdan veri almak, aynı programın farklı girdilerle farklı problemleri çözmesini sağlar.",
  use: "Hesap makineleri, komut satırı araçları ve sınav otomasyonları klavyeden ya da başka bir programın çıktısından veri okur. Programlama yarışmalarında girdi hemen her zaman std::cin ile okunur.",
  intro: [
    {
      heading: "Klavyeden veri almak",
      paragraphs: [
        "std::cin (character input), <iostream> başlığından gelen giriş akışıdır. >> işleci (extraction operator, çıkarma işleci) akıştan bir değer okur ve sağındaki değişkene yazar: std::cin >> yas;",
        "Program bu satıra gelince durur ve kullanıcının bir değer yazıp Enter'a basmasını bekler. Okumadan önce kullanıcıya ne yazacağını söyleyen bir istem (prompt) yazmak iyi bir alışkanlıktır.",
      ],
      code: prog([
        "int yas = 0;",
        'std::cout << "Yaşını yaz:\\n";',
        "std::cin >> yas;",
        'std::cout << "Gelecek yıl " << yas + 1 << " yaşında olacaksın.\\n";',
      ]),
      input: ["16"],
      output: ["Yaşını yaz:", "Gelecek yıl 17 yaşında olacaksın."],
    },
    {
      heading: "Ekranda görünen ile programın yazdığı",
      paragraphs: [
        'Gerçek bir konsolda senin yazdığın 16 ve Enter da ekranda görünür. Derslerdeki "Ekran çıktısı" kutuları ise yalnız programın kendi yazdıklarını gösterir; klavyeden girilenler ayrı kutuda verilir. Çıktı tahmini sorularında da yalnız programın yazdıklarını yazarsın.',
      ],
    },
    {
      heading: "Birden çok değer",
      paragraphs: [
        "Birden çok değer tek satırda okunabilir: std::cin >> a >> b; Değerler soldan sağa, yazıldıkları sırayla değişkenlere gider.",
        '>> okumaya başlamadan önce boşlukları, sekmeleri ve satır sonlarını atlar. Bu yüzden kullanıcı "3 8" yazsa da, 3 yazıp Enter\'a basıp sonra 8 yazsa da sonuç aynıdır.',
      ],
    },
    {
      heading: "Türün önemi",
      paragraphs: [
        "Okunan metin değişkenin türüne göre yorumlanır. int'e okurken 7.5 yazılırsa yalnız 7 okunur; .5 kısmı akışta kalır ve bir sonraki okumaya gider. Aşağıdaki örnekte b, kalan .5'i 0.5 olarak okur; kullanıcının yazdığı 2 ise hiç okunmaz.",
      ],
      code: prog([
        "int a = 0;",
        "double b = 0;",
        "std::cin >> a >> b;",
        'std::cout << a << " " << b << "\\n";',
      ]),
      input: ["7.5 2"],
      output: ["7 0.5"],
    },
  ],
  details: [
    {
      heading: "Sayı beklerken harf girilirse",
      paragraphs: [
        "int beklenirken abc yazılırsa okuma başarısız olur. C++11'den beri bu durumda değişkene 0 yazılır ve std::cin hata durumuna (fail state) geçer. Hata durumundaki akıştan yapılan sonraki okumalar hiçbir şey yapmaz; değişkenler eski değerinde kalır.",
        "Bu yüzden girdinin başarıyla okunup okunmadığı denetlenmelidir. Bunu karar yapıları dersinde if (std::cin >> sayi) biçimiyle göreceğiz.",
      ],
      code: prog([
        "int a = 5;",
        "int b = 9;",
        "std::cin >> a;",
        "std::cin >> b;",
        'std::cout << a << " " << b << "\\n";',
      ]),
      input: ["abc 4"],
      output: ["0 9"],
    },
    {
      heading: "Karakter okumak",
      paragraphs: [
        "char değişkene >> ile okunduğunda boşluklar atlanır ve ilk boşluk olmayan karakter okunur. Boşluk içeren bir metni ya da bir satırın tamamını okumak için std::string ve std::getline gerekir; bunlar Diziler ve metinler modülünde işlenecek.",
      ],
      code: prog([
        "char ilk = ' ';",
        "char ikinci = ' ';",
        "std::cin >> ilk >> ikinci;",
        'std::cout << ilk << ikinci << "\\n";',
      ]),
      input: ["  x   y"],
      output: ["xy"],
    },
    {
      heading: "Girdi satır satır gelir",
      paragraphs: [
        "Konsolda yazılanlar programa Enter'a basıldığında topluca gönderilir. Kullanıcı tek satırda fazladan değer yazarsa fazlası akışta bekler ve bir sonraki >> onu okur.",
      ],
    },
  ],
  trace: {
    code: CIN_TRACE,
    input: ["12 30"],
    vars: ["saat", "dakika", "toplam"],
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "Program başladı. Kullanıcı 12 30 yazıp Enter'a basacak.",
      },
      {
        line: 3,
        vars: { saat: "0" },
        out: [],
        note: "saat 0 ile başlatıldı (okumadan önce de güvenli bir değeri olsun).",
      },
      {
        line: 4,
        vars: { saat: "0", dakika: "0" },
        out: [],
        note: "dakika da 0 ile başlatıldı.",
      },
      {
        line: 5,
        vars: { saat: "0", dakika: "0" },
        out: ["Saat ve dakika gir:"],
        note: "İstem yazıldı; kullanıcı ne gireceğini biliyor.",
      },
      {
        line: 6,
        vars: { saat: "12", dakika: "30" },
        out: ["Saat ve dakika gir:"],
        note: "Program burada bekledi. 12 saat'e, aradaki boşluk atlandıktan sonra 30 dakika'ya okundu.",
      },
      {
        line: 7,
        vars: { saat: "12", dakika: "30", toplam: "750" },
        out: ["Saat ve dakika gir:"],
        note: "toplam = 12 * 60 + 30 = 750.",
      },
      {
        line: 8,
        vars: { saat: "12", dakika: "30", toplam: "750" },
        out: ["Saat ve dakika gir:", "Toplam 750 dakika"],
        note: "Sonuç yazıldı.",
      },
      {
        line: 9,
        vars: { saat: "12", dakika: "30", toplam: "750" },
        out: ["Saat ve dakika gir:", "Toplam 750 dakika"],
        note: "Program bitti.",
      },
    ],
  },
  terms: [
    {
      tr: "Giriş akışı",
      en: "input stream",
      meaning: "Verinin okunduğu kaynak; std::cin klavyeden okur.",
    },
    {
      tr: "Çıkarma işleci",
      en: "extraction operator",
      meaning: ">> işleci; akıştan bir değer okuyup değişkene yazar.",
    },
    {
      tr: "İstem",
      en: "prompt",
      meaning: "Kullanıcıya ne girmesi gerektiğini söyleyen ileti.",
    },
    {
      tr: "Boşluk karakterleri",
      en: "whitespace",
      meaning: "Boşluk, sekme ve satır sonu; >> okumadan önce bunları atlar.",
    },
    {
      tr: "Hata durumu",
      en: "fail state",
      meaning:
        "Başarısız okumadan sonra akışın girdiği, sonraki okumaları durduran durum.",
    },
  ],
  mistakes: [
    {
      mistake: "std::cin ile << kullanmak",
      why: "<< çıktı işlecidir; std::cin ile kullanılamaz ve derleme hatası verir.",
      fix: "Okurken ok değişkene doğru bakar: std::cin >> x;",
    },
    {
      mistake: "Değeri okumadan önce kullanmak",
      why: "Program satırları sırayla çalışır; okuma satırından önceki hesap, değişkenin eski değerini kullanır.",
      fix: "Önce oku, sonra hesapla.",
    },
    {
      mistake: "Girdinin her zaman doğru geleceğini varsaymak",
      why: "Kullanıcı harf ya da ondalıklı sayı girebilir; okuma başarısız olur ya da yarım kalır.",
      fix: "İleride okumayı if ile denetleyeceğiz; şimdilik istemde ne beklendiğini açıkça yaz.",
    },
    {
      mistake: "İstem yazmamak",
      why: "Program bekler ama kullanıcı ne yazacağını bilmez; program donmuş sanılır.",
      fix: "Her okumadan önce kısa bir istem yaz.",
    },
  ],
  realWorld: [
    "Programlama yarışmalarında ve otomatik değerlendirme sistemlerinde girdi bir dosyadan programın standart girdisine aktarılır; program std::cin ile okur, std::cout ile cevaplar. Fazladan bir istem metni bile cevabı yanlış saydırabilir.",
    "Kasiyer ekranları, bilet makineleri ve terminal uygulamaları kullanıcıdan sayı alırken hatalı girdiyi yakalayıp yeniden sorar; denetimsiz okuma, yanlış tutarla işlem yapılmasına yol açabilir.",
  ],
  exercises: [
    generator("kolay-girdi", 1, "Kolay", [
      {
        name: "iki sayı",
        make: (r, first) => {
          const a = first ? 7 : int(r, 1, 50);
          const b = first ? 5 : int(r, 1, 50);
          return {
            kind: "output",
            title: "Girdiyle çıktı",
            prompt:
              "Kullanıcı aşağıdaki girdiyi veriyor. Program ekrana ne yazar? (Yalnız programın yazdıklarını yaz.)",
            code: prog([
              "int a = 0;",
              "int b = 0;",
              "std::cin >> a >> b;",
              'std::cout << a + b << " " << a * b << "\\n";',
            ]),
            input: [`${a} ${b}`],
            expected: [`${a + b} ${a * b}`],
            traps: [],
            hints: ["İlk sayı a'ya, ikinci sayı b'ye okunur."],
            solution: [
              `a = ${a}, b = ${b}. a + b = ${a + b}, a * b = ${a * b}.`,
            ],
          };
        },
      },
      {
        name: "satırlara bölünmüş girdi",
        make: (r) => {
          const a = int(r, 1, 30);
          const b = int(r, 1, 30);
          const c = int(r, 1, 30);
          return {
            kind: "output",
            title: "Satır sonu fark eder mi?",
            prompt:
              "Kullanıcı sayıları ayrı satırlarda yazıyor. Program ne yazar?",
            code: prog([
              "int x = 0;",
              "int y = 0;",
              "int z = 0;",
              "std::cin >> x >> y >> z;",
              'std::cout << x + y + z << "\\n";',
            ]),
            input: [`${a}`, `${b}`, `${c}`],
            expected: [`${a + b + c}`],
            traps: [
              {
                output: [`${a}`],
                message:
                  ">> satır sonlarını da boşluk gibi atlar; üç değer üç satırdan da okunur.",
              },
            ],
            hints: ["Enter, >> için bir boşluk gibidir."],
            solution: [`x = ${a}, y = ${b}, z = ${c}; toplam ${a + b + c}.`],
          };
        },
      },
      {
        name: "istem ve sonuç",
        make: (r) => {
          const n = int(r, 2, 12);
          return {
            kind: "output",
            title: "İstem de çıktıdır",
            prompt: "Program ekrana ne yazar? (Klavyeden girilenler hariç.)",
            code: prog([
              "int adet = 0;",
              'std::cout << "Kaç kalem?\\n";',
              "std::cin >> adet;",
              'std::cout << adet * 2 << " TL\\n";',
            ]),
            input: [`${n}`],
            expected: ["Kaç kalem?", `${n * 2} TL`],
            traps: [
              {
                output: [`${n * 2} TL`],
                message: "İstem metni de programın yazdığı bir çıktıdır.",
              },
            ],
            hints: ["Programın yazdığı her şey, istem dahil, çıktıdır."],
            solution: [
              "Önce istem yazılır: Kaç kalem?",
              `Sonra okunan ${n} ikiyle çarpılıp yazılır: ${n * 2} TL.`,
            ],
          };
        },
      },
    ]),
    generator("orta-girdi-turu", 1, "Orta", [
      {
        name: "int'e ondalık",
        make: (r, first) => {
          const a = first ? 7 : int(r, 1, 20);
          const f = first ? 5 : int(r, 1, 9);
          const z = int(r, 1, 9);
          return {
            kind: "predict",
            title: "Tür neyi okur?",
            prompt:
              "Kullanıcı aşağıdakini yazıyor. Okumadan sonra a ve b kaç olur?",
            code: prog([
              "int a = 0;",
              "double b = 0;",
              "std::cin >> a >> b;",
              'std::cout << a << " " << b << "\\n";',
            ]),
            input: [`${a}.${f} ${z}`],
            fields: [
              { key: "a", label: "a", answer: a, format: "signed" },
              { key: "b", label: "b", answer: f / 10, format: "real" },
            ],
            traps: [
              {
                values: { b: z },
                message: `a yalnız tam kısmı (${a}) okudu; .${f} akışta kaldı ve b'ye o okundu. Sonraki sayı (${z}) hiç okunmadı.`,
              },
            ],
            hints: [
              "int okurken nokta bir rakam değildir; okuma noktada durur.",
            ],
            solution: [
              `a, ${a}.${f} metninden yalnız ${a} kısmını okur.`,
              `Akışta kalan .${f}, double olan b'ye 0.${f} olarak okunur.`,
              `${z} ise okunmadan bekler.`,
            ],
          };
        },
      },
      {
        name: "okuma sırası",
        make: (r) => {
          const p = int(r, 1, 20);
          let q = int(r, 1, 20);
          if (q === p) q += 5;
          return {
            kind: "output",
            title: "Hangi değer nereye?",
            prompt: "Kullanıcı aşağıdakini yazıyor. Program ne yazar?",
            code: prog([
              "int a = 0;",
              "int b = 0;",
              "std::cin >> b >> a;",
              'std::cout << a - b << "\\n";',
            ]),
            input: [`${p} ${q}`],
            expected: [`${q - p}`],
            traps: [
              {
                output: [`${p - q}`],
                message:
                  "Okuma sırası >> zincirindeki sıradır: ilk sayı b'ye, ikincisi a'ya gider.",
              },
            ],
            hints: [
              "std::cin >> b >> a; satırında ilk okunan değişken hangisi?",
            ],
            solution: [`b = ${p}, a = ${q}. a - b = ${q} - ${p} = ${q - p}.`],
          };
        },
      },
      {
        name: "karakter",
        make: (r) => {
          const [x, y] = pickDistinct(r, ["a", "k", "m", "p", "s", "z"], 2) as [
            string,
            string,
          ];
          const sp = " ".repeat(int(r, 1, 3));
          return {
            kind: "output",
            title: "Karakter okuma",
            prompt:
              "Kullanıcı başta ve arada boşluklarla iki harf yazıyor. Program ne yazar?",
            code: prog([
              "char c1 = '-';",
              "char c2 = '-';",
              "std::cin >> c1 >> c2;",
              'std::cout << c2 << c1 << "\\n";',
            ]),
            input: [`${sp}${x}${sp}${y}`],
            expected: [`${y}${x}`],
            traps: [
              {
                output: [`${x}${y}`],
                message: "Yazdırma sırası c2, sonra c1.",
              },
            ],
            hints: [">> karakter okurken de boşlukları atlar."],
            solution: [
              `c1 = '${x}', c2 = '${y}' (boşluklar atlandı). Çıktı önce c2 sonra c1: ${y}${x}.`,
            ],
          };
        },
      },
    ]),
    generator("zor-girdi", 1, "Zor", [
      {
        name: "okumadan önce hesap",
        make: (r, first) => {
          const a = first ? 4 : int(r, 2, 20);
          const b = first ? 6 : int(r, 2, 20);
          return {
            kind: "output",
            title: "Sıra hatası",
            prompt: "Kullanıcı aşağıdaki sayıları giriyor. Program ne yazar?",
            code: prog([
              "int a = 0;",
              "int b = 0;",
              "int toplam = a + b;",
              "std::cin >> a >> b;",
              'std::cout << toplam << "\\n";',
            ]),
            input: [`${a} ${b}`],
            expected: ["0"],
            traps: [
              {
                output: [`${a + b}`],
                message:
                  "toplam, okumadan önce hesaplandı; o anda a ve b sıfırdı. toplam sonradan kendiliğinden güncellenmez.",
              },
            ],
            hints: [
              "toplam hangi satırda hesaplanıyor, a ve b hangi satırda okunuyor?",
            ],
            solution: [
              "toplam = a + b satırı okumadan önce çalışır; o anda a = 0, b = 0, toplam = 0.",
              "Okuma a ve b'yi değiştirir ama toplam'ı değiştirmez. Bu bir mantık hatasıdır: hesabı okumadan sonra yap.",
            ],
          };
        },
      },
      {
        name: "harf girilirse",
        make: (r) => {
          const a = int(r, 2, 9);
          const b = int(r, 10, 30);
          const w = pick(r, ["abc", "on", "x7"]);
          const z = int(r, 1, 9);
          return {
            kind: "output",
            title: "Hatalı girdi",
            prompt:
              "Kullanıcı sayı yerine harf yazıyor. Program ne yazar? (C++11 ve sonrası kuralları.)",
            code: prog([
              `int a = ${a};`,
              `int b = ${b};`,
              "std::cin >> a;",
              "std::cin >> b;",
              'std::cout << a << " " << b << "\\n";',
            ]),
            input: [`${w} ${z}`],
            expected: [`0 ${b}`],
            traps: [
              {
                output: [`${a} ${z}`],
                message:
                  "Başarısız okumada değişkene 0 yazılır; a eski değerinde kalmaz.",
              },
              {
                output: [`0 ${z}`],
                message:
                  "İlk okuma başarısız olunca std::cin hata durumuna geçer; sonraki okuma hiçbir şey yapmaz ve b eski değerinde kalır.",
              },
            ],
            hints: ["Başarısız ilk okumadan sonra akış hata durumundadır."],
            solution: [
              `a'ya ${w} okunamaz: a = 0 olur ve std::cin hata durumuna geçer.`,
              `Hata durumundaki akıştan b'ye okuma yapılmaz; b = ${b} kalır. ${z} hiç okunmaz.`,
            ],
          };
        },
      },
      {
        name: "ters ok",
        make: (r) => ({
          kind: "choice",
          title: "Derleme hatası",
          prompt: "Bu program derlenmiyor. Neden?",
          code: prog([
            "int yas = 0;",
            "std::cin << yas;",
            'std::cout << yas << "\\n";',
          ]),
          badCode: true,
          compileError: true,
          questions: [
            choice(r, "Neden", "std::cin ile >> kullanılmalı", {
              "yas başlatılmamış": "yas 0 ile başlatılmış.",
              "std::cin yerine std::cout yazılmalı":
                "Klavyeden okumak için std::cin doğrudur; yanlış olan işleç.",
              "<iostream> std::cin'i içermez":
                "std::cin de <iostream> başlığındadır.",
            }),
          ],
          hints: ["Okurken veri akıştan değişkene doğru akar."],
          solution: [
            "std::cin << yas; geçersizdir; giriş akışında çıktı işleci yoktur. Doğrusu: std::cin >> yas;",
          ],
        }),
      },
    ]),
  ],
  labLater: [
    "Kullanıcıdan iki sayı alıp toplam, fark, çarpım ve bölümü yazdıran programı derleyip farklı girdilerle dene.",
    "Sayı yerine harf girerek std::cin'in hata durumunu gözlemle.",
  ],
  sources: [
    ref("io/cin", "std::cin"),
    ref("io/basic_istream/operator_gtgt", "Biçimli girdi (operator>>)"),
    iso("[istream.formatted]", "Biçimli girdi fonksiyonları"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [degiskenler.id]: degiskenler,
  [veriTurleri.id]: veriTurleri,
  [sabitler.id]: sabitler,
  [cinGirdi.id]: cinGirdi,
};
