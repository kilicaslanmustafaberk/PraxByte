/**
 * C04 Karar yapıları (0.7.1B): karşılaştırma ve mantıksal işleçler, if, else if ve else.
 * Örnek programlar MSVC /std:c++20 ile sınanır (tools/egitim/cpp-dogrula.mjs).
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import { choice, core, iso, prog, ref } from "./common.ts";

/* ---------------- Ders: Karşılaştırma ve mantıksal operatörler ---------------- */

const KM_TRACE = prog([
  "int yas = 20;",
  "bool bilet = true;",
  "bool girer = yas >= 18 && bilet;",
  "bool indirim = yas < 12 || yas >= 65;",
  'std::cout << girer << " " << indirim << "\\n";',
]);

const RANGES: { name: string; v: string; lo: number; hi: number }[] = [
  { name: "sıcaklık", v: "derece", lo: 18, hi: 24 },
  { name: "sınav notu", v: "puan", lo: 50, hi: 100 },
  { name: "yaş", v: "yas", lo: 13, hi: 17 },
  { name: "stok miktarı", v: "stok", lo: 10, hi: 50 },
];

const DEMORGAN: { a: string; b: string; ctx: string }[] = [
  { a: "yagmurlu", b: "soguk", ctx: "hava durumu" },
  { a: "stokVar", b: "aktif", ctx: "ürün satışı" },
  { a: "kartGecerli", b: "sifreDogru", ctx: "bankamatik girişi" },
];

const FLOATS: { expr: string; eq: string; result: number; why: string }[] = [
  {
    expr: "0.1 + 0.2",
    eq: "0.3",
    result: 0,
    why: "0.1 ve 0.2 ikili sistemde tam gösterilemez; toplam 0.3'ten çok küçük bir farkla ayrılır.",
  },
  {
    expr: "0.1 * 3",
    eq: "0.3",
    result: 0,
    why: "0.1 tam gösterilemediği için 0.1 * 3 sonucu 0.30000000000000004 olur.",
  },
  {
    expr: "0.5 + 0.25",
    eq: "0.75",
    result: 1,
    why: "0.5 ve 0.25 ikinin kuvvetleridir; ikili sistemde tam gösterilir ve toplam tam olarak 0.75'tir.",
  },
  {
    expr: "1.5 + 2.5",
    eq: "4.0",
    result: 1,
    why: "1.5 ve 2.5 ikili sistemde tam gösterilir; toplam tam olarak 4'tür.",
  },
];

const karsilastirma: LessonContent = {
  id: "cpp.c04-karsilastirma-mantiksal",
  topic: "cpp.C04.karsilastirma-mantiksal",
  why: "Programın karar verebilmesi için önce bir soruyu sorabilmesi gerekir: bakiye yeterli mi, not geçer mi, stok bitti mi? Karşılaştırma ve mantıksal işleçler bu soruları doğru ya da yanlış cevabı olan ifadelere çevirir.",
  use: "Giriş denetimi (yaş ve bilet), indirim koşulları (tutar veya üyelik), aralık denetimi (sıcaklık 18 ile 24 arasında mı) ve sıfıra bölmeden önce güvenlik denetimi bu işleçlerle yazılır.",
  intro: [
    {
      heading: "Karşılaştırma işleçleri",
      paragraphs: [
        "C++'ta altı temel karşılaştırma işleci (comparison operator) vardır: < küçük, <= küçük veya eşit, > büyük, >= büyük veya eşit, == eşit, != eşit değil. Sonuçları bool türündedir: true (doğru) ya da false (yanlış).",
        "Eşitlik için iki eşittir (==) yazılır. Tek eşittir (=) atamadır; karıştırmak en sık yapılan hatalardandır.",
        "std::cout bir bool değeri varsayılan olarak 1 (true) ya da 0 (false) diye yazar. Karşılaştırma << ile yazdırılırken parantez içine alınmalıdır, çünkü << işleci < işlecinden önce uygulanır.",
      ],
      code: prog([
        "int a = 7;",
        "int b = 10;",
        'std::cout << (a < b) << " " << (a == b) << " " << (a != b) << "\\n";',
      ]),
      output: ["1 0 1"],
    },
    {
      heading: "bool türü ve boolalpha",
      paragraphs: [
        "Karşılaştırmanın sonucu bir bool değişkende saklanabilir. Ekranda 1 ve 0 yerine true ve false görmek istersen std::boolalpha yazdırılır; bu ayar sonraki bütün bool çıktılarında geçerli kalır.",
      ],
      code: prog([
        "int bakiye = 300;",
        "bool yeterli = bakiye >= 250;",
        'std::cout << yeterli << "\\n";',
        'std::cout << std::boolalpha << yeterli << " " << (bakiye < 100) << "\\n";',
      ]),
      output: ["1", "true false"],
    },
    {
      heading: "Mantıksal işleçler: &&, ||, !",
      paragraphs: [
        "Birden fazla koşul mantıksal işleçlerle (logical operator) birleştirilir. && (ve, AND) iki taraf da doğruysa doğrudur. || (veya, OR) taraflardan en az biri doğruysa doğrudur. ! (değil, NOT) tek bir değeri tersine çevirir.",
      ],
      table: {
        head: ["p", "q", "p && q", "p || q", "!p"],
        rows: [
          ["true", "true", "true", "true", "false"],
          ["true", "false", "false", "true", "false"],
          ["false", "true", "false", "true", "true"],
          ["false", "false", "false", "false", "true"],
        ],
      },
      code: prog([
        "int yas = 20;",
        "bool ogrenci = false;",
        'std::cout << (yas >= 18 && ogrenci) << " " << (yas >= 18 || ogrenci) << " " << !ogrenci << "\\n";',
      ]),
      output: ["0 1 1"],
    },
    {
      heading: "Aralık denetimi",
      paragraphs: [
        "Bir sayının iki sınır arasında olup olmadığı iki karşılaştırmanın && ile birleştirilmesiyle denetlenir: derece >= 18 && derece <= 24.",
        "Matematikteki gibi 18 <= derece <= 24 yazılmaz. C++ önce 18 <= derece sonucunu bulur (1 ya da 0), sonra bu sonucu 24 ile karşılaştırır; koşul hep doğru çıkar. PraxByte'taki yeni Clang bu yazımı hata sayar; bazı derleyiciler ise derler ve program yanlış çalışır.",
      ],
      code: prog([
        "int derece = 30;",
        "bool uygun = derece >= 18 && derece <= 24;",
        'std::cout << uygun << "\\n";',
      ]),
      output: ["0"],
    },
  ],
  details: [
    {
      heading: "Kısa devre değerlendirme",
      paragraphs: [
        "&& işlecinde sol taraf yanlışsa sonuç kesin olarak yanlıştır; sağ taraf hiç hesaplanmaz. || işlecinde sol taraf doğruysa sonuç kesin olarak doğrudur; sağ taraf yine hesaplanmaz. Buna kısa devre değerlendirme (short-circuit evaluation) denir.",
        "Bu kural güvenlik denetimi için kullanılır: b != 0 && a / b > 2 ifadesinde b sıfırsa bölme hiç yapılmaz. Sıra ters yazılırsa (a / b > 2 && b != 0) önce sıfıra bölme denenir; bu tanımsız davranıştır.",
      ],
      code: prog([
        "int a = 10;",
        "int b = 0;",
        "bool buyuk = b != 0 && a / b > 2;",
        'std::cout << buyuk << "\\n";',
      ]),
      output: ["0"],
    },
    {
      heading: "Öncelik: ! sonra karşılaştırma, sonra && sonra ||",
      paragraphs: [
        "! işleci karşılaştırmalardan önce, karşılaştırmalar && işlecinden önce, && ise || işlecinden önce uygulanır. Bu yüzden a || b && c ifadesi a || (b && c) olarak okunur.",
        "Kuralları ezberlemek yerine && ile || bir arada kullanılıyorsa parantez yaz: niyetin açık görünür ve okuyan kişi yanılmaz.",
      ],
    },
    {
      heading: "De Morgan kuralları",
      paragraphs: [
        "Bir koşulun tersini yazarken ! işleci içeri dağıtılır ve && ile || yer değiştirir: !(p && q) ile !p || !q aynıdır; !(p || q) ile !p && !q aynıdır.",
        'Örneğin "kart geçerli ve şifre doğru" koşulunun tersi "kart geçersiz veya şifre yanlış" olur; "kart geçersiz ve şifre yanlış" değil.',
      ],
    },
    {
      heading: "Kayan noktada eşitlik",
      paragraphs: [
        "double değerler ikili sistemde çoğu zaman yaklaşık saklanır. 0.1 + 0.2 == 0.3 karşılaştırması bu yüzden yanlış (0) çıkar.",
        "Ondalıklı sayılar karşılaştırılırken farkın çok küçük bir eşikten küçük olup olmadığına bakılır. Mutlak değer için <cmath> başlığındaki std::abs kullanılır.",
      ],
      code: prog(
        [
          "double t = 0.1 + 0.2;",
          'std::cout << (t == 0.3) << " " << (std::abs(t - 0.3) < 1e-9) << "\\n";',
        ],
        ["#include <cmath>", "#include <iostream>"],
      ),
      output: ["0 1"],
    },
  ],
  trace: {
    code: KM_TRACE,
    vars: ["yas", "bilet", "girer", "indirim"],
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "Bir sinema girişi: 18 yaş ve üstü biletli kişiler girer; 12 yaş altı ve 65 yaş üstü indirim alır.",
      },
      { line: 3, vars: { yas: "20" }, out: [], note: "yas = 20." },
      {
        line: 4,
        vars: { yas: "20", bilet: "true" },
        out: [],
        note: "bilet = true.",
      },
      {
        line: 5,
        vars: { yas: "20", bilet: "true", girer: "true" },
        out: [],
        note: "yas >= 18 → 20 >= 18 doğru; bilet de doğru. İki taraf doğru olduğu için && sonucu true.",
      },
      {
        line: 6,
        vars: { yas: "20", bilet: "true", girer: "true", indirim: "false" },
        out: [],
        note: "yas < 12 → yanlış; yas >= 65 → yanlış. İki taraf da yanlış olduğu için || sonucu false.",
      },
      {
        line: 7,
        vars: { yas: "20", bilet: "true", girer: "true", indirim: "false" },
        out: ["1 0"],
        note: "bool değerler 1 ve 0 olarak yazılır: girer = 1, indirim = 0.",
      },
    ],
  },
  terms: [
    {
      tr: "Karşılaştırma işleci",
      en: "comparison (relational) operator",
      meaning:
        "İki değeri karşılaştırıp true ya da false üreten işleç: <, <=, >, >=, ==, !=.",
    },
    {
      tr: "Mantıksal işleç",
      en: "logical operator",
      meaning:
        "bool değerleri birleştiren işleç: && (ve), || (veya), ! (değil).",
    },
    {
      tr: "Mantıksal değer",
      en: "bool, boolean",
      meaning: "Yalnız true ya da false olabilen değer.",
    },
    {
      tr: "Kısa devre değerlendirme",
      en: "short-circuit evaluation",
      meaning:
        "Sonuç sol taraftan belli olduğunda sağ tarafın hiç hesaplanmaması.",
    },
    {
      tr: "Kayan nokta",
      en: "floating point",
      meaning: "double gibi ondalıklı sayıların yaklaşık saklandığı gösterim.",
    },
  ],
  mistakes: [
    {
      mistake: "== yerine = yazmak",
      why: "x = 5 bir atamadır; x'i 5 yapar ve koşul yerine kullanılırsa 5 (sıfır olmadığı için) doğru sayılır.",
      fix: "Eşitlik için == yaz. Derleyici uyarılarını (/W4) açık tut; MSVC koşul içindeki atamayı çoğu zaman uyarıyla bildirir.",
    },
    {
      mistake: "18 <= x <= 24 biçiminde aralık yazmak",
      why: "İfade (18 <= x) <= 24 olarak hesaplanır; ilk kısmın sonucu 1 ya da 0'dır ve bu her zaman 24'ten küçüktür. Yeni Clang derlemez, bazı derleyiciler yalnız uyarır.",
      fix: "x >= 18 && x <= 24 yaz.",
    },
    {
      mistake: "Karşılaştırmayı parantezsiz yazdırmak",
      why: "std::cout << a < b; ifadesinde << önce uygulanır; derleyici akış nesnesini b ile karşılaştırmaya çalışır ve hata verir.",
      fix: "std::cout << (a < b); yaz.",
    },
    {
      mistake: "&& yerine & ya da || yerine | yazmak",
      why: "& ve | bit düzeyinde işleçlerdir ve kısa devre yapmaz; sıfıra bölme denetimi gibi korumalar çalışmaz.",
      fix: "Koşulları birleştirirken && ve || kullan.",
    },
    {
      mistake: "double değerleri == ile karşılaştırmak",
      why: "Yuvarlama farkları yüzünden matematikte eşit olan iki değer bilgisayarda eşit çıkmayabilir.",
      fix: "Farkın mutlak değerinin küçük bir eşikten küçük olduğunu denetle.",
    },
  ],
  realWorld: [
    'E-ticaret siteleri "sepet 500 TL ve üstü veya üyelik aktif" gibi kargo koşullarını || ile yazar.',
    'Bankamatik para vermeden önce "kart geçerli && şifre doğru && bakiye >= tutar" koşulunun hepsini denetler.',
    "Klima kontrol yazılımı sıcaklığın istenen aralıkta olup olmadığını iki karşılaştırmanın && ile birleşimiyle bulur.",
  ],
  exercises: [
    generator("kolay-karsilastirma", 1, "Kolay", [
      {
        name: "karşılaştırma çıktısı",
        make: (r, first) => {
          const a = first ? 7 : int(r, 1, 20);
          const b = first
            ? 10
            : pick(r, [a, a + int(r, 1, 5), a - int(r, 1, 5)]);
          const lt = a < b ? 1 : 0;
          const eq = a === b ? 1 : 0;
          return {
            kind: "output",
            title: "Karşılaştırmayı yazdır",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int a = ${a};`,
              `int b = ${b};`,
              'std::cout << (a < b) << " " << (a == b) << "\\n";',
            ]),
            expected: [`${lt} ${eq}`],
            traps: [
              {
                output: [`${lt ? "true" : "false"} ${eq ? "true" : "false"}`],
                message:
                  "std::boolalpha yazdırılmadığı için bool değerler true/false değil, 1/0 olarak yazılır.",
              },
            ],
            hints: [
              "Her karşılaştırmayı ayrı ayrı hesapla; doğru 1, yanlış 0 yazılır.",
            ],
            solution: [
              `${a} < ${b} → ${lt ? "doğru (1)" : "yanlış (0)"}.`,
              `${a} == ${b} → ${eq ? "doğru (1)" : "yanlış (0)"}.`,
            ],
          };
        },
      },
      {
        name: "aralık ifadesi",
        make: (r) => {
          const s = pick(r, RANGES);
          const right = `${s.v} >= ${s.lo} && ${s.v} <= ${s.hi}`;
          return {
            kind: "choice",
            title: "Aralığı denetle",
            prompt: `${s.name} değeri (${s.v}) ${s.lo} ile ${s.hi} arasında mı (sınırlar dahil)? Hangi ifade bunu doğru denetler?`,
            code: [],
            questions: [
              choice(r, "Doğru ifade", right, {
                [`${s.lo} <= ${s.v} <= ${s.hi}`]: `Önce ${s.lo} <= ${s.v} hesaplanır (1 ya da 0); sonra bu değer ${s.hi} ile karşılaştırılır ve sonuç hep doğru çıkar.`,
                [`${s.v} >= ${s.lo} || ${s.v} <= ${s.hi}`]:
                  "|| yalnız bir tarafın doğru olmasını ister; her sayı en az bir koşulu sağlar, sonuç hep doğru olur.",
                [`${s.v} > ${s.lo} && ${s.v} < ${s.hi}`]: `Sınırlar dahil isteniyor; > ve < ile ${s.lo} ve ${s.hi} değerleri dışarıda kalır.`,
              }),
            ],
            hints: [
              "İki ayrı karşılaştırma yaz ve ikisinin birlikte doğru olmasını iste.",
            ],
            solution: [
              `Cevap: ${right}.`,
              "İki koşul da sağlanmalı: alt sınırdan küçük değil ve üst sınırdan büyük değil.",
            ],
          };
        },
      },
      {
        name: "satış izni",
        make: (r) => {
          const stok = pick(r, [0, int(r, 1, 30)]);
          const kilitli = r() < 0.5;
          const res = stok > 0 && !kilitli;
          const answer = res ? "true" : "false";
          return {
            kind: "choice",
            title: "Satış yapılabilir mi?",
            prompt: `stok = ${stok}, kilitli = ${kilitli}. satilabilir değişkeninin değeri nedir?`,
            code: ["bool satilabilir = stok > 0 && !kilitli;"],
            questions: [
              choice(r, "satilabilir", answer, {
                [res ? "false" : "true"]: res
                  ? `stok > 0 doğru, !kilitli de doğru (kilitli false). && için iki taraf da doğru.`
                  : stok > 0
                    ? "stok > 0 doğru ama kilitli true olduğu için !kilitli yanlıştır; && için bir yanlış yeter."
                    : `stok = 0 olduğu için stok > 0 yanlıştır; && sonucu kesin olarak yanlış.`,
              }),
            ],
            hints: [
              "Önce stok > 0, sonra !kilitli değerini bul; && ikisinin de doğru olmasını ister.",
            ],
            solution: [
              `stok > 0 → ${stok > 0}. !kilitli → ${!kilitli}. Sonuç: ${answer}.`,
            ],
          };
        },
      },
    ]),
    generator("orta-mantik", 1, "Orta", [
      {
        name: "doğruluk tablosu",
        make: (r, first) => {
          const x = first ? 4 : int(r, 1, 12);
          const lim = first ? 5 : int(r, 2, 10);
          const p = x > lim;
          const q = x % 2 === 0;
          const n = (v: boolean) => (v ? 1 : 0);
          const out = `${n(p && q)}${n(p || q)}${n(!p)}`;
          return {
            kind: "output",
            title: "Üç mantıksal sonuç",
            prompt: "Program ekrana ne yazar? (Değerler arasında boşluk yok.)",
            code: prog([
              `int x = ${x};`,
              `bool p = x > ${lim};`,
              "bool q = x % 2 == 0;",
              'std::cout << (p && q) << (p || q) << !p << "\\n";',
            ]),
            expected: [out],
            traps: [],
            hints: ["Önce p ve q değerlerini bul, sonra tabloyu kullan."],
            solution: [
              `p: ${x} > ${lim} → ${p}. q: ${x} % 2 == 0 → ${q}.`,
              `p && q = ${n(p && q)}, p || q = ${n(p || q)}, !p = ${n(!p)}. Çıktı: ${out}.`,
            ],
          };
        },
      },
      {
        name: "sıfıra bölme koruması",
        make: (r) => {
          const a = int(r, 10, 40);
          const b = pick(r, [0, int(r, 1, 9)]);
          const res = b !== 0 && Math.trunc(a / b) > 2 ? 1 : 0;
          return {
            kind: "output",
            title: "Kısa devre koruması",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int a = ${a};`,
              `int b = ${b};`,
              "bool buyuk = b != 0 && a / b > 2;",
              'std::cout << buyuk << "\\n";',
            ]),
            expected: [`${res}`],
            traps: [],
            hints: [
              "Önce b != 0 değerine bak; yanlışsa sağ taraf hiç hesaplanmaz.",
            ],
            solution:
              b === 0
                ? [
                    "b != 0 yanlıştır; && sonucu kesin olarak yanlış olduğu için a / b hiç hesaplanmaz. Sıfıra bölme olmaz ve 0 yazılır.",
                  ]
                : [
                    `b != 0 doğru; sağ taraf hesaplanır: ${a} / ${b} = ${Math.trunc(a / b)} (tamsayı bölmesi). ${Math.trunc(a / b)} > 2 → ${Math.trunc(a / b) > 2}. Çıktı: ${res}.`,
                  ],
          };
        },
      },
      {
        name: "kargo koşulu",
        make: (r) => {
          const limit = pick(r, [300, 500]);
          const toplam = pick(r, [
            limit,
            limit - int(r, 1, 50),
            limit + int(r, 1, 80),
          ]);
          const uye = r() < 0.5;
          const res = toplam >= limit || uye ? 1 : 0;
          return {
            kind: "fill",
            title: "Ücretsiz kargo koşulu",
            prompt: `Sepet toplamı ${limit} TL veya üstündeyse YA DA müşteri üyeyse kargo ücretsizdir. Boşluğa koşulu yaz.`,
            code: prog([
              `int toplam = ${toplam};`,
              `bool uye = ${uye};`,
              "bool ucretsiz = ___;",
              'std::cout << ucretsiz << "\\n";',
            ]),
            accept: [
              [
                `toplam >= ${limit} || uye`,
                `uye || toplam >= ${limit}`,
                `(toplam >= ${limit}) || uye`,
                `uye || (toplam >= ${limit})`,
              ],
            ],
            answer: [`toplam >= ${limit} || uye`],
            expected: [`${res}`],
            traps: [
              {
                blank: 0,
                values: [
                  `toplam >= ${limit} && uye`,
                  `uye && toplam >= ${limit}`,
                ],
                message:
                  "&& iki koşulun birlikte sağlanmasını ister; burada biri yeterli, || kullanılmalı.",
              },
              {
                blank: 0,
                values: [
                  `toplam > ${limit} || uye`,
                  `uye || toplam > ${limit}`,
                ],
                message: `"${limit} TL veya üstü" denildi; > işareti tam ${limit} TL'yi dışarıda bırakır.`,
              },
            ],
            hints: [
              '"ya da" hangi işlece karşılık gelir? "veya üstü" hangi karşılaştırmaya?',
            ],
            solution: [
              `ucretsiz = toplam >= ${limit} || uye;`,
              `toplam = ${toplam}, uye = ${uye}: ${toplam} >= ${limit} → ${toplam >= limit}; sonuç ${res}.`,
            ],
          };
        },
      },
    ]),
    generator("zor-mantik", 1, "Zor", [
      {
        name: "kayan nokta eşitliği",
        make: (r) => {
          const f = pick(r, FLOATS);
          return {
            kind: "output",
            title: "Ondalıklı eşitlik",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `double t = ${f.expr};`,
              `std::cout << (t == ${f.eq}) << "\\n";`,
            ]),
            expected: [`${f.result}`],
            traps: [
              {
                output: [`${1 - f.result}`],
                message: f.why,
              },
            ],
            hints: [
              "Değerler ikili sistemde tam gösterilebiliyor mu? İkinin kuvvetleri (0.5, 0.25) tam gösterilir, 0.1 gösterilemez.",
            ],
            solution: [f.why, `Çıktı: ${f.result}.`],
          };
        },
      },
      {
        name: "geçme koşulu",
        make: (r) => {
          const vize = int(r, 20, 100);
          const fin = pick(r, [int(r, 30, 49), int(r, 50, 100)]);
          const ort = Math.trunc((vize * 4 + fin * 6) / 10);
          const gecti = ort >= 50 && fin >= 50 ? 1 : 0;
          return {
            kind: "output",
            title: "Dersi geçti mi?",
            prompt:
              "Ortalama vizenin %40'ı ile finalin %60'ının toplamıdır. Geçmek için ortalama en az 50 VE final en az 50 olmalı. Program ne yazar?",
            code: prog([
              `int vize = ${vize};`,
              `int finalNot = ${fin};`,
              "int ort = (vize * 4 + finalNot * 6) / 10;",
              "bool gecti = ort >= 50 && finalNot >= 50;",
              'std::cout << ort << " " << gecti << "\\n";',
            ]),
            expected: [`${ort} ${gecti}`],
            traps: [
              ...(ort >= 50 && fin < 50
                ? [
                    {
                      output: [`${ort} 1`],
                      message: `Ortalama ${ort} yeterli ama final ${fin} < 50; && iki koşulun da sağlanmasını ister.`,
                    },
                  ]
                : []),
            ],
            hints: [
              "Önce ortalamayı tamsayı bölmesiyle hesapla, sonra iki koşulu ayrı ayrı denetle.",
            ],
            solution: [
              `ort = (${vize} * 4 + ${fin} * 6) / 10 = ${vize * 4 + fin * 6} / 10 = ${ort}.`,
              `ort >= 50 → ${ort >= 50}; finalNot >= 50 → ${fin >= 50}. gecti = ${gecti}.`,
            ],
          };
        },
      },
      {
        name: "koşulun tersi",
        make: (r) => {
          const d = pick(r, DEMORGAN);
          const right = `!${d.a} || !${d.b}`;
          return {
            kind: "choice",
            title: "Koşulun tersi",
            prompt: `${d.ctx} için koşul ${d.a} && ${d.b}. Bu koşulun tersi !(${d.a} && ${d.b}) ile aynı olan ifade hangisi?`,
            code: [],
            questions: [
              choice(r, "Eşdeğer ifade", right, {
                [`!${d.a} && !${d.b}`]: `Bu ikisinin de yanlış olmasını ister; oysa birinin yanlış olması tersini sağlamaya yeter (ör. ${d.a} doğru, ${d.b} yanlış).`,
                [`${d.a} || ${d.b}`]:
                  "Bu ifade ! işlecini hiç uygulamıyor; ikisi de doğruyken sonuç doğru çıkar, oysa tersin yanlış olması gerekir.",
                [`!${d.a} && ${d.b}`]: `${d.a} doğru ve ${d.b} yanlış olduğunda bu ifade yanlış çıkar; ama ters koşul doğru olmalı.`,
              }),
            ],
            hints: [
              "De Morgan: ! içeri dağıtılır ve && ile || yer değiştirir.",
            ],
            solution: [
              `!(${d.a} && ${d.b}) = ${right}.`,
              "Dört durumu (doğru/yanlış birleşimleri) tabloyla denersen iki ifadenin hep aynı sonucu verdiğini görürsün.",
            ],
          };
        },
      },
    ]),
  ],
  labLater: [
    "Bir koşulda == yerine = yazıp /W4 ile derle; MSVC'nin uyarısını oku.",
  ],
  sources: [
    ref("language/operator_comparison", "Karşılaştırma işleçleri"),
    ref("language/operator_logical", "Mantıksal işleçler"),
    core("ES.87", "Koşullara gereksiz == ya da != ekleme (ilgili ilke)"),
  ],
};

/* ---------------- Ders: if, else if ve else ---------------- */

const IF_TRACE = prog([
  "int puan = 72;",
  "char harf = 'F';",
  "if (puan >= 85) {",
  "    harf = 'A';",
  "} else if (puan >= 70) {",
  "    harf = 'B';",
  "} else if (puan >= 50) {",
  "    harf = 'C';",
  "}",
  'std::cout << puan << " -> " << harf << "\\n";',
]);

const letter = (p: number) =>
  p >= 85 ? "A" : p >= 70 ? "B" : p >= 50 ? "C" : "F";

const EQ_VARS: { v: string; n: number; ctx: string }[] = [
  { v: "kat", n: 3, ctx: "Asansör 3. katta mı?" },
  { v: "kod", n: 1234, ctx: "Girilen kod 1234 mü?" },
  { v: "adet", n: 0, ctx: "Stokta ürün kalmadı mı?" },
];

const LEAP = [1900, 2000, 2023, 2024, 2100, 1996, 2400, 2025];
const isLeap = (y: number) =>
  y % 400 === 0 ? 1 : y % 100 === 0 ? 0 : y % 4 === 0 ? 1 : 0;

const ifElse: LessonContent = {
  id: "cpp.c04-if-else",
  topic: "cpp.C04.if-else",
  why: "Şimdiye kadar yazdığın programlar her seferinde aynı satırları çalıştırdı. if deyimi programa seçim yapma gücü verir: bakiye yetiyorsa para ver, yetmiyorsa uyar.",
  use: "Not harfi hesaplama, bankamatikte bakiye denetimi, otopark ücret dilimleri, şifre denetimi ve hatalı girdiyi yakalama gibi neredeyse her programda kullanılır.",
  intro: [
    {
      heading: "if: koşul doğruysa çalıştır",
      paragraphs: [
        "if (koşul) { ... } yazımında koşul doğruysa süslü parantez içindeki deyimler çalışır, yanlışsa atlanır ve program bloktan sonraki satırdan devam eder.",
        "Koşul parantez içine yazılır ve sonucu bool olan bir ifadedir: karşılaştırma ya da mantıksal işleçlerle kurulur.",
      ],
      code: prog([
        "int bakiye = 300;",
        "int tutar = 200;",
        "if (tutar <= bakiye) {",
        "    bakiye -= tutar;",
        '    std::cout << "Para verildi\\n";',
        "}",
        'std::cout << "Kalan: " << bakiye << "\\n";',
      ]),
      output: ["Para verildi", "Kalan: 100"],
    },
    {
      heading: "else: koşul yanlışsa",
      paragraphs: [
        "else bloğu, if koşulu yanlış olduğunda çalışır. İki bloktan her zaman yalnız biri çalışır; ikisi birden ya da hiçbiri çalışmaz.",
      ],
      code: prog([
        "int sayi = 7;",
        "if (sayi % 2 == 0) {",
        '    std::cout << "cift\\n";',
        "} else {",
        '    std::cout << "tek\\n";',
        "}",
      ]),
      output: ["tek"],
    },
    {
      heading: "else if zinciri",
      paragraphs: [
        "İkiden fazla durum varsa else if ile zincir kurulur. Koşullar yukarıdan aşağı sırayla denenir; doğru çıkan ilk koşulun bloğu çalışır ve zincirin geri kalanı atlanır.",
        "Bu yüzden sıra önemlidir: harf notunda önce en yüksek sınır (85) denenmelidir. Sonda koşulsuz bir else varsa, hiçbir koşul doğru çıkmadığında o çalışır.",
      ],
      code: prog([
        "int puan = 64;",
        "if (puan >= 85) {",
        '    std::cout << "A\\n";',
        "} else if (puan >= 70) {",
        '    std::cout << "B\\n";',
        "} else if (puan >= 50) {",
        '    std::cout << "C\\n";',
        "} else {",
        '    std::cout << "F\\n";',
        "}",
      ]),
      output: ["C"],
    },
  ],
  details: [
    {
      heading: "İç içe if",
      paragraphs: [
        "Bir if bloğunun içine başka bir if yazılabilir. Dıştaki koşul doğru olmadan içteki hiç denenmez. Örneğin araç kullanma izni için önce yaş, sonra ehliyet denetlenir.",
        "Çok derin iç içe yapı okumayı zorlaştırır. İki koşul aynı sonuca götürüyorsa && ile birleştirmek çoğu zaman daha okunurdur.",
      ],
      code: prog([
        "int yas = 19;",
        "bool ehliyet = false;",
        "if (yas >= 18) {",
        "    if (ehliyet) {",
        '        std::cout << "Surebilir\\n";',
        "    } else {",
        '        std::cout << "Ehliyet gerekli\\n";',
        "    }",
        "} else {",
        '    std::cout << "Yas kucuk\\n";',
        "}",
      ]),
      output: ["Ehliyet gerekli"],
    },
    {
      heading: "= ile == karışıklığı",
      paragraphs: [
        "if (x = 5) yazıldığında x'e 5 atanır ve koşulun değeri 5 olur; sıfır olmayan değer doğru sayıldığı için blok her zaman çalışır. Derleme hatası vermez, bu yüzden tehlikelidir.",
        "MSVC /W4 ile bu durumu çoğu zaman uyarıyla bildirir. Uyarıları okumak ve kaldırmak iyi bir alışkanlıktır.",
      ],
    },
    {
      heading: "Süslü parantezleri her zaman yaz",
      paragraphs: [
        "Blokta tek deyim varsa süslü parantez yazılmayabilir; ama sonradan ikinci bir satır eklendiğinde o satır if'e bağlı olmaz ve her zaman çalışır. Bu derslerde her if ve else için süslü parantez kullanılır.",
        "Ayrıca if (koşul); biçiminde koşuldan sonra noktalı virgül koymak boş bir deyim oluşturur; ardından gelen blok koşuldan bağımsız çalışır.",
      ],
    },
  ],
  trace: {
    code: IF_TRACE,
    vars: ["puan", "harf"],
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "Puan 72 olan öğrencinin harf notu bulunacak. harf, hiçbir koşul tutmazsa F kalacak şekilde başlatılıyor.",
      },
      { line: 3, vars: { puan: "72" }, out: [], note: "puan = 72." },
      {
        line: 4,
        vars: { puan: "72", harf: "'F'" },
        out: [],
        note: "harf = 'F' (varsayılan değer).",
      },
      {
        line: 5,
        vars: { puan: "72", harf: "'F'" },
        out: [],
        note: "puan >= 85 → 72 >= 85 yanlış. A bloğu atlanır, sıradaki else if denenir.",
      },
      {
        line: 7,
        vars: { puan: "72", harf: "'F'" },
        out: [],
        note: "puan >= 70 → 72 >= 70 doğru. Bu bloğa girilir.",
      },
      {
        line: 8,
        vars: { puan: "72", harf: "'B'" },
        out: [],
        note: "harf = 'B'. Bir koşul doğru çıktığı için zincirin geri kalanı (puan >= 50) hiç denenmez.",
      },
      {
        line: 12,
        vars: { puan: "72", harf: "'B'" },
        out: ["72 -> B"],
        note: "Zincirden sonraki satır çalışır ve sonuç yazılır.",
      },
    ],
  },
  terms: [
    {
      tr: "Koşul deyimi",
      en: "if statement",
      meaning: "Koşul doğruysa bir bloğu çalıştıran deyim.",
    },
    {
      tr: "Değilse kolu",
      en: "else branch",
      meaning: "if koşulu yanlış olduğunda çalışan blok.",
    },
    {
      tr: "Blok",
      en: "block, compound statement",
      meaning: "Süslü parantez içindeki deyim grubu.",
    },
    {
      tr: "İç içe koşul",
      en: "nested if",
      meaning: "Bir if bloğunun içinde yer alan başka bir if.",
    },
  ],
  mistakes: [
    {
      mistake: "Koşulda = yazmak",
      why: "Atama yapılır ve koşul atanan değere göre değerlendirilir; sıfır olmayan değer hep doğrudur.",
      fix: "Eşitlik için == kullan ve /W4 uyarılarını oku.",
    },
    {
      mistake: "else if zincirinde yanlış sıra",
      why: "puan >= 50 önce denenirse 90 puan da bu koşula uyar; zincir orada durur ve A hiç verilmez.",
      fix: "Sınırları en kısıtlayıcıdan en genişe doğru sırala (85, 70, 50).",
    },
    {
      mistake: "Koşuldan sonra noktalı virgül",
      why: "if (x > 0); boş bir deyimdir; sonraki blok koşula bağlı olmaz ve hep çalışır.",
      fix: "if satırının sonuna noktalı virgül koyma; doğrudan { aç.",
    },
    {
      mistake: "Süslü parantezsiz çok satırlı blok",
      why: "Parantez yoksa yalnız ilk deyim if'e bağlıdır; ikinci satır her durumda çalışır.",
      fix: "Tek satır olsa bile { } yaz.",
    },
  ],
  realWorld: [
    "Sınav sistemleri puanı else if zinciriyle harf notuna çevirir.",
    "Bankamatik, istenen tutar bakiyeden büyükse parayı vermez ve uyarı gösterir.",
    "Otopark makineleri kalış süresine göre farklı ücret dilimlerini else if ile seçer.",
  ],
  exercises: [
    generator("kolay-if", 1, "Kolay", [
      {
        name: "tek mi çift mi",
        make: (r, first) => {
          const n = first ? 7 : int(r, 1, 99);
          const ans = n % 2 === 0 ? "cift" : "tek";
          return {
            kind: "output",
            title: "Tek mi, çift mi?",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int sayi = ${n};`,
              "if (sayi % 2 == 0) {",
              '    std::cout << "cift\\n";',
              "} else {",
              '    std::cout << "tek\\n";',
              "}",
            ]),
            expected: [ans],
            traps: [
              {
                output: [ans === "tek" ? "cift" : "tek"],
                message: `${n} % 2 = ${n % 2}; koşul ${n % 2 === 0 ? "doğrudur" : "yanlıştır"}.`,
              },
            ],
            hints: ["Önce sayi % 2 değerini hesapla."],
            solution: [
              `${n} % 2 = ${n % 2}. Koşul ${n % 2 === 0 ? "doğru, if bloğu" : "yanlış, else bloğu"} çalışır: ${ans}.`,
            ],
          };
        },
      },
      {
        name: "eşitlik denetimi",
        make: (r) => {
          const e = pick(r, EQ_VARS);
          const right = `if (${e.v} == ${e.n})`;
          return {
            kind: "choice",
            title: "Doğru koşul",
            prompt: `${e.ctx} Bu soruyu doğru soran satır hangisi?`,
            code: [],
            questions: [
              choice(r, "Doğru satır", right, {
                [`if (${e.v} = ${e.n})`]: `Tek eşittir atamadır: ${e.v} değişkenine ${e.n} yazılır ve koşul bu değere göre değerlendirilir.`,
                [`if (${e.v} != ${e.n})`]:
                  "!= eşit değil demektir; sorunun tersini sorar.",
                [`if (${e.v} == ${e.n});`]:
                  "Sondaki noktalı virgül boş bir deyimdir; sonraki blok koşula bağlı olmaz.",
              }),
            ],
            hints: [
              "Eşitlik iki eşittirle sorulur ve if satırı noktalı virgülle bitmez.",
            ],
            solution: [`Cevap: ${right}.`],
          };
        },
      },
      {
        name: "bankamatik",
        make: (r) => {
          const bakiye = int(r, 2, 10) * 100;
          const tutar = pick(r, [
            bakiye,
            bakiye - 100,
            bakiye + 100 * int(r, 1, 3),
          ]);
          const ok = tutar <= bakiye;
          const out = ok
            ? ["Verildi", `Kalan: ${bakiye - tutar}`]
            : ["Yetersiz bakiye", `Kalan: ${bakiye}`];
          return {
            kind: "output",
            title: "Para çekme",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int bakiye = ${bakiye};`,
              `int tutar = ${tutar};`,
              "if (tutar <= bakiye) {",
              "    bakiye -= tutar;",
              '    std::cout << "Verildi\\n";',
              "} else {",
              '    std::cout << "Yetersiz bakiye\\n";',
              "}",
              'std::cout << "Kalan: " << bakiye << "\\n";',
            ]),
            expected: out,
            traps: ok
              ? [
                  {
                    output: ["Verildi", `Kalan: ${bakiye}`],
                    message:
                      "if bloğundaki bakiye -= tutar; satırı bakiyeyi azaltır; son satır yeni değeri yazar.",
                  },
                ]
              : [],
            hints: [`${tutar} <= ${bakiye} doğru mu?`],
            solution: [
              `${tutar} <= ${bakiye} → ${ok}. ${ok ? `bakiye ${bakiye} - ${tutar} = ${bakiye - tutar} olur.` : "else bloğu çalışır, bakiye değişmez."}`,
              "Son satır zincirin dışında olduğu için her durumda çalışır.",
            ],
          };
        },
      },
    ]),
    generator("orta-zincir", 1, "Orta", [
      {
        name: "harf notu",
        make: (r, first) => {
          const p = first ? 64 : pick(r, [85, 70, 50, 49, int(r, 0, 100)]);
          const l = letter(p);
          return {
            kind: "output",
            title: "Harf notu",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int puan = ${p};`,
              "if (puan >= 85) {",
              '    std::cout << "A\\n";',
              "} else if (puan >= 70) {",
              '    std::cout << "B\\n";',
              "} else if (puan >= 50) {",
              '    std::cout << "C\\n";',
              "} else {",
              '    std::cout << "F\\n";',
              "}",
            ]),
            expected: [l],
            traps: [],
            hints: ["Koşulları yukarıdan aşağı dene; doğru çıkan ilkinde dur."],
            solution: [
              `puan = ${p}. İlk doğru koşul: ${l === "F" ? "hiçbiri, else çalışır" : `puan >= ${l === "A" ? 85 : l === "B" ? 70 : 50}`}. Çıktı: ${l}.`,
            ],
          };
        },
      },
      {
        name: "yanlış sıralı zincir",
        make: (r) => {
          const p = int(r, 70, 100);
          return {
            kind: "output",
            title: "Sırası bozuk zincir",
            prompt: "Zincirin sırası yanlış yazılmış. Program ekrana ne yazar?",
            code: prog([
              `int puan = ${p};`,
              "if (puan >= 50) {",
              '    std::cout << "C\\n";',
              "} else if (puan >= 70) {",
              '    std::cout << "B\\n";',
              "} else if (puan >= 85) {",
              '    std::cout << "A\\n";',
              "}",
            ]),
            expected: ["C"],
            traps: [
              {
                output: [letter(p)],
                message: `Amaçlanan not ${letter(p)} olabilir ama program yazıldığı gibi çalışır: ${p} >= 50 ilk koşul olarak doğrudur ve zincir orada durur.`,
              },
            ],
            hints: ["İlk koşulu dene: doğruysa diğerleri hiç denenmez."],
            solution: [
              `${p} >= 50 doğrudur; "C" yazılır ve zincirin geri kalanı atlanır.`,
              "Düzeltme: sınırları büyükten küçüğe sırala (85, 70, 50).",
            ],
          };
        },
      },
      {
        name: "otopark dilimi",
        make: (r) => {
          const saat = int(r, 1, 6);
          const ucret = saat <= 1 ? 20 : saat <= 3 ? 20 + (saat - 1) * 10 : 50;
          return {
            kind: "output",
            title: "Otopark ücreti",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int saat = ${saat};`,
              "int ucret = 0;",
              "if (saat <= 1) {",
              "    ucret = 20;",
              "} else if (saat <= 3) {",
              "    ucret = 20 + (saat - 1) * 10;",
              "} else {",
              "    ucret = 50;",
              "}",
              'std::cout << ucret << " TL\\n";',
            ]),
            expected: [`${ucret} TL`],
            traps: [],
            hints: ["Hangi koşul ilk doğru çıkıyor?"],
            solution: [
              saat <= 1
                ? "saat <= 1 doğru; ucret = 20."
                : saat <= 3
                  ? `saat <= 1 yanlış, saat <= 3 doğru; ucret = 20 + (${saat} - 1) * 10 = ${ucret}.`
                  : "İlk iki koşul yanlış; else çalışır ve günlük sabit ücret 50 uygulanır.",
            ],
          };
        },
      },
    ]),
    generator("zor-kosul", 1, "Zor", [
      {
        name: "iç içe izin",
        make: (r) => {
          const yas = pick(r, [16, 17, 18, 25]);
          const ehliyet = r() < 0.5;
          const ans =
            yas >= 18
              ? ehliyet
                ? "Surebilir"
                : "Ehliyet gerekli"
              : "Yas kucuk";
          return {
            kind: "output",
            title: "Araç kullanma izni",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int yas = ${yas};`,
              `bool ehliyet = ${ehliyet};`,
              "if (yas >= 18) {",
              "    if (ehliyet) {",
              '        std::cout << "Surebilir\\n";',
              "    } else {",
              '        std::cout << "Ehliyet gerekli\\n";',
              "    }",
              "} else {",
              '    std::cout << "Yas kucuk\\n";',
              "}",
            ]),
            expected: [ans],
            traps: [],
            hints: [
              "Önce dıştaki koşulu dene; yanlışsa içteki if hiç çalışmaz.",
            ],
            solution: [
              `yas >= 18 → ${yas >= 18}.`,
              yas >= 18
                ? `İçteki koşul ehliyet = ${ehliyet}; çıktı: ${ans}.`
                : "Dıştaki else çalışır; ehliyet hiç denetlenmez.",
            ],
          };
        },
      },
      {
        name: "artık yıl",
        make: (r) => {
          const y = pick(r, LEAP);
          const res = isLeap(y);
          return {
            kind: "output",
            title: "Artık yıl mı?",
            prompt: "Program ekrana ne yazar? (1 artık yıl, 0 değil.)",
            code: prog([
              `int yil = ${y};`,
              "int artik = 0;",
              "if (yil % 400 == 0) {",
              "    artik = 1;",
              "} else if (yil % 100 == 0) {",
              "    artik = 0;",
              "} else if (yil % 4 == 0) {",
              "    artik = 1;",
              "}",
              'std::cout << artik << "\\n";',
            ]),
            expected: [`${res}`],
            traps:
              (y % 4 === 0 ? 1 : 0) !== res
                ? [
                    {
                      output: [`${y % 4 === 0 ? 1 : 0}`],
                      message: `${y} 4'e bölünür ama 100'e de bölünüp 400'e bölünmediği için zincirin ikinci kolu çalışır.`,
                    },
                  ]
                : [],
            hints: ["Koşulları sırayla dene: 400, sonra 100, sonra 4."],
            solution: [
              `${y} % 400 = ${y % 400}, ${y} % 100 = ${y % 100}, ${y} % 4 = ${y % 4}. Çıktı: ${res}.`,
            ],
          };
        },
      },
      {
        name: "kademeli indirim",
        make: (r) => {
          const toplam = pick(r, [
            int(r, 100, 499),
            int(r, 500, 999),
            int(r, 1000, 2000),
          ]);
          const ind =
            toplam >= 1000
              ? Math.trunc(toplam / 5)
              : toplam >= 500
                ? Math.trunc(toplam / 10)
                : 0;
          return {
            kind: "output",
            title: "Market indirimi",
            prompt:
              "1000 TL ve üstüne %20, 500 TL ve üstüne %10 indirim var. Program ekrana ne yazar?",
            code: prog([
              `int toplam = ${toplam};`,
              "int indirim = 0;",
              "if (toplam >= 1000) {",
              "    indirim = toplam / 5;",
              "} else if (toplam >= 500) {",
              "    indirim = toplam / 10;",
              "}",
              'std::cout << toplam - indirim << "\\n";',
            ]),
            expected: [`${toplam - ind}`],
            traps: [],
            hints: [
              "%20 için toplam / 5, %10 için toplam / 10 hesaplanıyor (tamsayı bölmesi).",
            ],
            solution: [
              `toplam = ${toplam}; indirim = ${ind}; ödenecek ${toplam} - ${ind} = ${toplam - ind}.`,
            ],
          };
        },
      },
    ]),
  ],
  labLater: ["if (x = 5) yazıp /W4 ile derle; uyarı iletisini bul ve düzelt."],
  sources: [ref("language/if", "if deyimi"), iso("[stmt.if]", "if deyimi")],
};

/* ---------------- Ders: switch-case ---------------- */

const SW_TRACE = prog([
  "int secim = 2;",
  "int fiyat = 0;",
  "switch (secim) {",
  "    case 1:",
  "        fiyat = 15;",
  "        break;",
  "    case 2:",
  "        fiyat = 20;",
  "        break;",
  "    case 3:",
  "        fiyat = 25;",
  "        break;",
  "    default:",
  "        fiyat = 0;",
  "        break;",
  "}",
  'std::cout << "Fiyat: " << fiyat << " TL\\n";',
]);

const DAYS = [
  "Pazartesi",
  "Sali",
  "Carsamba",
  "Persembe",
  "Cuma",
  "Cumartesi",
  "Pazar",
];

const MENUS: { ctx: string; v: string; items: [number, string][] }[] = [
  {
    ctx: "Çay ocağı otomatı",
    v: "secim",
    items: [
      [1, "Cay"],
      [2, "Kahve"],
      [3, "Su"],
    ],
  },
  {
    ctx: "Asansör paneli",
    v: "kat",
    items: [
      [0, "Zemin kat"],
      [1, "Birinci kat"],
      [2, "Ikinci kat"],
    ],
  },
  {
    ctx: "Otopark ödeme makinesi",
    v: "islem",
    items: [
      [1, "Nakit"],
      [2, "Kart"],
      [3, "Iptal"],
    ],
  },
];

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const switchCase: LessonContent = {
  id: "cpp.c04-switch-case",
  topic: "cpp.C04.switch-case",
  why: "Bir değişkenin birkaç sabit değerinden hangisine eşit olduğuna göre iş seçmek çok sık gerekir: menü seçimi, gün numarası, komut harfi. switch bu durumu uzun bir else if zincirinden daha düzenli yazar.",
  use: "Otomat ve kiosk menüleri, hesap makinesinde işlem seçimi (+, -, *, /), oyunlarda tuş komutları ve durum makineleri switch ile yazılır.",
  intro: [
    {
      heading: "switch nasıl çalışır?",
      paragraphs: [
        "switch (ifade) satırında parantez içindeki değer bir kez hesaplanır. Program, bu değere eşit olan case etiketine atlar ve oradan aşağı doğru çalışmaya başlar.",
        "break deyimi switch bloğundan çıkarır. Hiçbir case eşleşmezse varsa default etiketine atlanır; default yoksa blok tümüyle atlanır.",
        "case değerleri derleme sırasında bilinen sabitler olmalıdır (ör. 1, 'A'). İfade tamsayı, karakter, bool ya da enum türünden olmalıdır; double ve std::string ile switch yazılamaz.",
      ],
      code: prog([
        "int gun = 3;",
        "switch (gun) {",
        "    case 1:",
        '        std::cout << "Pazartesi\\n";',
        "        break;",
        "    case 2:",
        '        std::cout << "Sali\\n";',
        "        break;",
        "    case 3:",
        '        std::cout << "Carsamba\\n";',
        "        break;",
        "    default:",
        '        std::cout << "Bilinmeyen gun\\n";',
        "        break;",
        "}",
      ]),
      output: ["Carsamba"],
    },
    {
      heading: "break unutulursa: düşme",
      paragraphs: [
        "break olmayan bir case, bir sonraki case'in satırlarına geçer ve onları da çalıştırır. Buna düşme (fallthrough) denir. Etiketler yalnız giriş noktasıdır; kendi başlarına bir şeyi durdurmazlar.",
        'Aşağıdaki örnekte case 1\'de break yok. secim = 1 olduğunda hem "Cay" hem "Kahve" yazılır.',
      ],
      code: prog([
        "int secim = 1;",
        "switch (secim) {",
        "    case 1:",
        '        std::cout << "Cay\\n";',
        "    case 2:",
        '        std::cout << "Kahve\\n";',
        "        break;",
        "    default:",
        '        std::cout << "Su\\n";',
        "}",
      ]),
      output: ["Cay", "Kahve"],
    },
    {
      heading: "Birden çok değere aynı iş",
      paragraphs: [
        "Aynı işi yapması gereken değerler art arda case etiketi olarak yazılır. Etiketlerin arasında deyim olmadığı için bu bir hata değil, bilinçli bir gruplamadır.",
      ],
      code: prog([
        "int gun = 7;",
        "switch (gun) {",
        "    case 6:",
        "    case 7:",
        '        std::cout << "Hafta sonu\\n";',
        "        break;",
        "    default:",
        '        std::cout << "Hafta ici\\n";',
        "        break;",
        "}",
      ]),
      output: ["Hafta sonu"],
    },
  ],
  details: [
    {
      heading: "[[fallthrough]]: bilinçli düşme",
      paragraphs: [
        "Bazen düşme istenir: örneğin üst seviyedeki bir üye alt seviyelerin bütün ödüllerini de alır. C++17'den beri bu niyet [[fallthrough]]; ile açıkça yazılır. Hem okuyan kişiye hem derleyiciye \"break'i unutmadım\" der; bazı derleyiciler işaretsiz düşmeyi uyarıyla bildirir.",
      ],
      code: prog([
        "int seviye = 2;",
        "int puan = 0;",
        "switch (seviye) {",
        "    case 3:",
        "        puan += 30;",
        "        [[fallthrough]];",
        "    case 2:",
        "        puan += 20;",
        "        [[fallthrough]];",
        "    case 1:",
        "        puan += 10;",
        "        break;",
        "    default:",
        "        break;",
        "}",
        'std::cout << puan << "\\n";',
      ]),
      output: ["30"],
    },
    {
      heading: "switch mi, if mi?",
      paragraphs: [
        'switch yalnız eşitlik sorar: "secim 2 mi?" Aralık ("puan 85 ile 100 arasında mı?"), birden çok değişken ya da ondalıklı sayı gerektiren kararlar if ile yazılır.',
        "Bir değişkenin birkaç sabit değeri arasında seçim yapılıyorsa switch daha okunurdur ve her değerin ayrı ele alındığı açıkça görünür.",
      ],
      table: {
        head: ["Durum", "Uygun yapı"],
        rows: [
          ["Menü seçimi 1, 2, 3", "switch"],
          ["İşlem karakteri '+', '-', '*'", "switch"],
          ["Puan 85 ve üstü, 70 ve üstü...", "if / else if"],
          ["Sıcaklık 18,5 ile 24 arası", "if"],
        ],
      },
    },
    {
      heading: "case içinde değişken tanımlamak",
      paragraphs: [
        "Bir case altında yeni değişken tanımlanacaksa o case'in satırları süslü parantez içine alınmalıdır: case 1: { int x = 5; ... break; }. Aksi hâlde sonraki case'e atlanırken değişkenin başlatılması atlanmış olur ve derleyici hata verir.",
      ],
    },
  ],
  trace: {
    code: SW_TRACE,
    vars: ["secim", "fiyat"],
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "Bir içecek otomatında 2 numaralı seçimin fiyatı bulunacak.",
      },
      { line: 3, vars: { secim: "2" }, out: [], note: "secim = 2." },
      {
        line: 4,
        vars: { secim: "2", fiyat: "0" },
        out: [],
        note: "fiyat = 0.",
      },
      {
        line: 5,
        vars: { secim: "2", fiyat: "0" },
        out: [],
        note: "switch (secim): değer 2. Program doğrudan case 2 etiketine atlar; case 1 satırları hiç çalışmaz.",
      },
      {
        line: 9,
        vars: { secim: "2", fiyat: "0" },
        out: [],
        note: "case 2 eşleşti; çalışma bu etiketten başlar.",
      },
      {
        line: 10,
        vars: { secim: "2", fiyat: "20" },
        out: [],
        note: "fiyat = 20.",
      },
      {
        line: 11,
        vars: { secim: "2", fiyat: "20" },
        out: [],
        note: "break: switch bloğundan çıkılır. case 3 ve default çalışmaz.",
      },
      {
        line: 19,
        vars: { secim: "2", fiyat: "20" },
        out: ["Fiyat: 20 TL"],
        note: "switch'ten sonraki satır çalışır.",
      },
    ],
  },
  terms: [
    {
      tr: "Seçim deyimi",
      en: "switch statement",
      meaning:
        "Bir değeri sabit case etiketleriyle karşılaştırıp eşleşen etikete atlayan deyim.",
    },
    {
      tr: "Durum etiketi",
      en: "case label",
      meaning:
        "switch içinde bir giriş noktası; değeri derleme sırasında bilinmelidir.",
    },
    {
      tr: "Varsayılan etiket",
      en: "default label",
      meaning: "Hiçbir case eşleşmediğinde atlanan etiket.",
    },
    {
      tr: "Düşme",
      en: "fallthrough",
      meaning: "break olmadığı için çalışmanın sonraki case'e geçmesi.",
    },
  ],
  mistakes: [
    {
      mistake: "break'i unutmak",
      why: "Etiketler yalnız giriş noktasıdır; break yoksa alttaki case'lerin satırları da çalışır.",
      fix: "Her case'i break ile bitir; bilinçli düşmeyi [[fallthrough]]; ile işaretle.",
    },
    {
      mistake: "double ya da string ile switch yazmak",
      why: "switch ifadesi tamsayı, karakter, bool ya da enum türünden olmalıdır; aksi hâlde derleme hatası oluşur.",
      fix: "Ondalıklı ve metin karşılaştırmaları için if / else if kullan.",
    },
    {
      mistake: "case ile aralık yazmaya çalışmak",
      why: "case 50..100 ya da case puan >= 50 geçerli değildir; case yalnız tek bir sabit değeri karşılar.",
      fix: "Aralık kararlarını if ile yaz.",
    },
    {
      mistake: "default'u unutmak",
      why: "Beklenmeyen bir değer geldiğinde hiçbir şey olmaz ve hata fark edilmez.",
      fix: "Geçersiz değerler için default ekleyip bir uyarı yazdır.",
    },
  ],
  realWorld: [
    "İçecek ve bilet otomatları, seçilen düğme numarasına göre ürünü switch ile belirler.",
    "Hesap makinesi uygulamaları kullanıcının girdiği işlem karakterine ('+', '-', '*', '/') göre işlemi switch ile seçer.",
    "Trafik ışığı denetleyicisi gibi durum makineleri, o anki duruma göre bir sonraki durumu switch ile hesaplar.",
  ],
  exercises: [
    generator("kolay-switch", 1, "Kolay", [
      {
        name: "gün adı",
        make: (r, first) => {
          const g = first ? 3 : int(r, 0, 8);
          const ans = g >= 1 && g <= 7 ? (DAYS[g - 1] as string) : "Gecersiz";
          return {
            kind: "output",
            title: "Gün numarasından ad",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int gun = ${g};`,
              "switch (gun) {",
              ...DAYS.flatMap((d, i) => [
                `    case ${i + 1}:`,
                `        std::cout << "${d}\\n";`,
                "        break;",
              ]),
              "    default:",
              '        std::cout << "Gecersiz\\n";',
              "        break;",
              "}",
            ]),
            expected: [ans],
            traps: [],
            hints: [`gun = ${g}; bu değere eşit bir case var mı?`],
            solution: [
              g >= 1 && g <= 7
                ? `case ${g} eşleşir, "${ans}" yazılır ve break ile çıkılır.`
                : `${g} için case yok; default çalışır ve "Gecersiz" yazılır.`,
            ],
          };
        },
      },
      {
        name: "uygun tür",
        make: (r) => {
          const bad = pick(r, [
            "double sicaklik",
            "std::string komut",
            "float oran",
          ]);
          const good = [
            "int secim",
            "char harf",
            "long kod",
            "unsigned kat",
            "short puan",
          ];
          const wrong = Object.fromEntries(
            [good[int(r, 0, 1)], good[int(r, 2, 4)], "bool acik"].map((g) => [
              g as string,
              "Bu tür tamsayı ailesindendir (bool ve char dahil); switch ifadesi olarak kullanılabilir.",
            ]),
          );
          return {
            kind: "choice",
            title: "switch'e uygun olmayan tür",
            prompt:
              "Aşağıdaki değişkenlerden hangisi switch (...) parantezi içinde kullanılamaz?",
            code: [],
            questions: [choice(r, "Kullanılamayan", bad, wrong)],
            hints: [
              "switch yalnız tam sayı gibi sayılabilir değerlerle çalışır.",
            ],
            solution: [
              `${bad} kullanılamaz: switch ifadesi tamsayı, karakter, bool ya da enum türünden olmalıdır.`,
              "Ondalıklı sayı ya da metinle karar vermek için if / else if kullanılır.",
            ],
          };
        },
      },
      {
        name: "not mesajı",
        make: (r) => {
          const h = pick(r, ["A", "B", "C", "D", "F", "X"]);
          const msg: Record<string, string> = {
            A: "Pekiyi",
            B: "Iyi",
            C: "Orta",
            D: "Gecer",
            F: "Basarisiz",
          };
          const ans = msg[h] ?? "Gecersiz not";
          return {
            kind: "output",
            title: "Harf notunun anlamı",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `char harf = '${h}';`,
              "switch (harf) {",
              ...Object.entries(msg).flatMap(([k, v]) => [
                `    case '${k}':`,
                `        std::cout << "${v}\\n";`,
                "        break;",
              ]),
              "    default:",
              '        std::cout << "Gecersiz not\\n";',
              "        break;",
              "}",
            ]),
            expected: [ans],
            traps: [],
            hints: ["case etiketleri tek tırnaklı karakter sabitleridir."],
            solution: [
              msg[h]
                ? `harf = '${h}'; case '${h}' eşleşir: ${ans}.`
                : `'${h}' için case yok; default çalışır.`,
            ],
          };
        },
      },
    ]),
    generator("orta-dusme", 1, "Orta", [
      {
        name: "break unutulmuş",
        make: (r, first) => {
          const s = first ? 1 : int(r, 1, 4);
          const out =
            s === 1
              ? ["A", "B"]
              : s === 2
                ? ["B"]
                : s === 3
                  ? ["C", "D"]
                  : ["D"];
          const own = ["A", "B", "C", "D"][s - 1] as string;
          return {
            kind: "output",
            title: "Eksik break",
            prompt: "Bazı case'lerde break yok. Program ekrana ne yazar?",
            code: prog([
              `int secim = ${s};`,
              "switch (secim) {",
              "    case 1:",
              '        std::cout << "A\\n";',
              "        [[fallthrough]];",
              "    case 2:",
              '        std::cout << "B\\n";',
              "        break;",
              "    case 3:",
              '        std::cout << "C\\n";',
              "        [[fallthrough]];",
              "    default:",
              '        std::cout << "D\\n";',
              "}",
            ]),
            expected: out,
            traps:
              out.length > 1
                ? [
                    {
                      output: [own],
                      message:
                        "Bu case'te break yok; çalışma bir sonraki etiketin satırlarına geçer.",
                    },
                  ]
                : [],
            hints: [
              "Eşleşen etiketten başla ve ilk break'e ya da switch'in sonuna kadar her satırı çalıştır.",
            ],
            solution: [
              `secim = ${s}: ${out.join(", ")} yazılır.`,
              "[[fallthrough]]; düşmenin bilinçli olduğunu belirtir; davranışı değiştirmez.",
            ],
          };
        },
      },
      {
        name: "hesap makinesi",
        make: (r) => {
          const op = pick(r, ["+", "-", "*", "/", "%"]);
          const a = int(r, 10, 60);
          const b = int(r, 2, 9);
          const res =
            op === "+"
              ? `${a + b}`
              : op === "-"
                ? `${a - b}`
                : op === "*"
                  ? `${a * b}`
                  : op === "/"
                    ? `${Math.trunc(a / b)}`
                    : "Bilinmeyen islem";
          return {
            kind: "output",
            title: "İşlem seçimi",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `char islem = '${op}';`,
              `int a = ${a};`,
              `int b = ${b};`,
              "switch (islem) {",
              "    case '+':",
              '        std::cout << a + b << "\\n";',
              "        break;",
              "    case '-':",
              '        std::cout << a - b << "\\n";',
              "        break;",
              "    case '*':",
              '        std::cout << a * b << "\\n";',
              "        break;",
              "    case '/':",
              '        std::cout << a / b << "\\n";',
              "        break;",
              "    default:",
              '        std::cout << "Bilinmeyen islem\\n";',
              "        break;",
              "}",
            ]),
            expected: [res],
            traps:
              op === "/" && a % b !== 0
                ? [
                    {
                      output: [`${(a / b).toFixed(2)}`],
                      message:
                        "a ve b int olduğu için a / b tamsayı bölmesidir; kesir atılır.",
                    },
                  ]
                : [],
            hints: ["islem karakteri hangi case ile eşleşiyor?"],
            solution: [
              op === "%"
                ? "'%' için case yok; default çalışır."
                : `case '${op}' eşleşir: ${a} ${op} ${b} = ${res}${op === "/" ? " (tamsayı bölmesi)" : ""}.`,
            ],
          };
        },
      },
      {
        name: "default etiketi",
        make: (r) => {
          const m = pick(r, MENUS);
          const vals = m.items.map(([n]) => n);
          const v = int(r, Math.max(...vals) + 1, Math.max(...vals) + 5);
          return {
            kind: "fill",
            title: "Geçersiz seçimi yakala",
            prompt: `${m.ctx}: tanımsız bir değer gelirse ekrana "Hatali" yazılmalı. Boşluğa uygun etiketi yaz.`,
            code: prog([
              `int ${m.v} = ${v};`,
              `switch (${m.v}) {`,
              ...m.items.flatMap(([n, s]) => [
                `    case ${n}:`,
                `        std::cout << "${s}\\n";`,
                "        break;",
              ]),
              "    ___:",
              '        std::cout << "Hatali\\n";',
              "        break;",
              "}",
            ]),
            accept: [["default"]],
            answer: ["default"],
            expected: ["Hatali"],
            traps: [
              {
                blank: 0,
                values: ["else", "case else"],
                message:
                  "switch içinde else yoktur; eşleşmeyen değerler için default etiketi kullanılır.",
              },
              {
                blank: 0,
                values: ["case default", "case _"],
                message:
                  "default kendi başına bir etikettir; önüne case yazılmaz.",
              },
            ],
            hints: ["Hiçbir case eşleşmediğinde atlanan etiketin adı nedir?"],
            solution: [
              `default: ${m.v} = ${v} hiçbir case ile eşleşmediği için program default etiketine atlar ve "Hatali" yazar.`,
            ],
          };
        },
      },
    ]),
    generator("zor-switch", 1, "Zor", [
      {
        name: "ayın gün sayısı",
        make: (r) => {
          const ay = int(r, 0, 13);
          const d = ay >= 1 && ay <= 12 ? (MONTH_DAYS[ay - 1] as number) : 0;
          return {
            kind: "output",
            title: "Ay kaç gün?",
            prompt: "Artık olmayan bir yıl için program ekrana ne yazar?",
            code: prog([
              `int ay = ${ay};`,
              "int gunSayisi = 0;",
              "switch (ay) {",
              "    case 1: case 3: case 5: case 7: case 8: case 10: case 12:",
              "        gunSayisi = 31;",
              "        break;",
              "    case 4: case 6: case 9: case 11:",
              "        gunSayisi = 30;",
              "        break;",
              "    case 2:",
              "        gunSayisi = 28;",
              "        break;",
              "    default:",
              "        gunSayisi = 0;",
              "        break;",
              "}",
              'std::cout << gunSayisi << "\\n";',
            ]),
            expected: [`${d}`],
            traps: [],
            hints: ["Aynı satırdaki case etiketleri aynı işe gider."],
            solution: [
              d
                ? `ay = ${ay}, ${d} gün grubundaki etiketlerden biridir. Çıktı: ${d}.`
                : `${ay} geçerli bir ay değil; default çalışır ve 0 yazılır.`,
            ],
          };
        },
      },
      {
        name: "switch mi if mi",
        make: (r) => {
          const ifCase = pick(r, [
            "Puan 85 ve üstüyse A, 70 ve üstüyse B ver",
            "Sıcaklık 18,5 derecenin altındaysa ısıtıcıyı aç",
            "Sepet tutarı 500 TL'yi geçerse kargo ücretsiz olsun",
          ]);
          const wrong = Object.fromEntries(
            [
              "Menüde 1, 2, 3 numaralı seçenekler var",
              "Kullanıcı '+', '-', '*' işlemlerinden birini girdi",
              "Asansörde 0 ile 5 arasındaki kat düğmelerinden birine basıldı",
              "Haftanın gün numarasına (1–7) göre ad yazılacak",
            ]
              .sort(() => r() - 0.5)
              .slice(0, 3)
              .map((s) => [
                s,
                "Bu durumda bir değişkenin birkaç sabit değeri karşılaştırılıyor; switch'e uygundur.",
              ]),
          );
          return {
            kind: "choice",
            title: "Hangisi switch ile yazılamaz?",
            prompt:
              "Aşağıdaki durumlardan hangisi switch ile değil, if ile yazılmalıdır?",
            code: [],
            questions: [choice(r, "if gerektiren durum", ifCase, wrong)],
            hints: [
              "switch yalnız eşitliği sorar; aralık ya da ondalıklı karşılaştırmayı soramaz.",
            ],
            solution: [
              `"${ifCase}": bir aralık ya da ondalıklı karşılaştırma gerekiyor. case yalnız tek bir sabit değeri karşıladığı için if kullanılır.`,
            ],
          };
        },
      },
      {
        name: "kademeli ödül",
        make: (r) => {
          const lvl = int(r, 0, 4);
          const pts = [30, 20, 10];
          const p = lvl === 3 ? 60 : lvl === 2 ? 30 : lvl === 1 ? 10 : 0;
          return {
            kind: "output",
            title: "Üyelik ödülü",
            prompt:
              "Üst seviye üye alt seviyelerin puanını da alır. Program ekrana ne yazar?",
            code: prog([
              `int seviye = ${lvl};`,
              "int puan = 0;",
              "switch (seviye) {",
              "    case 3:",
              `        puan += ${pts[0]};`,
              "        [[fallthrough]];",
              "    case 2:",
              `        puan += ${pts[1]};`,
              "        [[fallthrough]];",
              "    case 1:",
              `        puan += ${pts[2]};`,
              "        break;",
              "    default:",
              "        break;",
              "}",
              'std::cout << puan << "\\n";',
            ]),
            expected: [`${p}`],
            traps:
              lvl >= 2
                ? [
                    {
                      output: [`${lvl === 3 ? 30 : 20}`],
                      message:
                        "[[fallthrough]] olan case'ten sonra alttaki case'lerin satırları da çalışır; puanlar birikir.",
                    },
                  ]
                : [],
            hints: [
              "Eşleşen etiketten başlayıp ilk break'e kadar bütün += satırlarını topla.",
            ],
            solution: [
              lvl >= 1 && lvl <= 3
                ? `seviye = ${lvl}: ${[30, 20, 10].slice(3 - lvl).join(" + ")} = ${p}.`
                : `seviye = ${lvl} için case yok; default çalışır, puan 0 kalır.`,
            ],
          };
        },
      },
    ]),
  ],
  labLater: [
    "Bir case'teki break'i silip /W4 ile derle; işaretsiz düşmenin uyarı verip vermediğini gözle.",
  ],
  sources: [
    ref("language/switch", "switch deyimi"),
    ref("language/attributes/fallthrough", "[[fallthrough]] özniteliği"),
    iso("[stmt.switch]", "switch deyimi"),
  ],
};

/* ---------------- Ders: Koşul işleci ?: ---------------- */

const TER_HEAD = ["#include <iostream>", "#include <string>"];
const TER_TRACE = prog(
  [
    "int a = 7;",
    "int b = 12;",
    "int buyuk = (a > b) ? a : b;",
    'std::string durum = (buyuk % 2 == 0) ? "cift" : "tek";',
    'std::cout << buyuk << " " << durum << "\\n";',
  ],
  TER_HEAD,
);

const kosulIfadesi: LessonContent = {
  id: "cpp.c04-kosul-ifadesi",
  topic: "cpp.C04.kosul-ifadesi",
  why: "Bir değişkene iki değerden birini koşula göre vermek çok sık yapılır: büyük olanı al, uygunsa 0 TL değilse 40 TL kargo. ?: işleci bunu tek bir ifadede yazar.",
  use: 'Kargo ve indirim hesapları, iki sayının büyüğü ya da küçüğü, ekranda "Var/Yok" gibi kısa durum yazıları ?: ile yazılır.',
  intro: [
    {
      heading: "?: yazımı",
      paragraphs: [
        "koşul ? değer1 : değer2 ifadesi şöyle okunur: koşul doğruysa sonuç değer1, yanlışsa değer2. C++'taki tek üç işlenenli işleç olduğu için üçlü işleç (ternary operator) diye de anılır.",
        "if bir deyimdir: işleri seçer. ?: ise bir ifadedir: bir değer üretir. Bu yüzden atamanın sağ tarafında ya da cout içinde doğrudan kullanılabilir.",
      ],
      code: prog([
        "int a = 7;",
        "int b = 12;",
        "int buyuk = (a > b) ? a : b;",
        'std::cout << buyuk << "\\n";',
      ]),
      output: ["12"],
    },
    {
      heading: "if ile karşılaştırma",
      paragraphs: [
        "Aşağıdaki iki program aynı işi yapar. Koşula göre yalnız bir değer seçiliyorsa ?: daha kısadır; birden çok iş yapılıyorsa if daha okunurdur.",
      ],
      code: prog([
        "int toplam = 420;",
        "int kargo1;",
        "if (toplam >= 500) {",
        "    kargo1 = 0;",
        "} else {",
        "    kargo1 = 40;",
        "}",
        "int kargo2 = (toplam >= 500) ? 0 : 40;",
        'std::cout << kargo1 << " " << kargo2 << "\\n";',
      ]),
      output: ["40 40"],
    },
    {
      heading: "cout içinde kullanmak",
      paragraphs: [
        '?: işlecinin önceliği << işlecinden düşüktür. cout içinde kullanırken bütün ifadeyi parantez içine al: std::cout << (stok > 0 ? "Var" : "Yok");',
      ],
      code: prog([
        "int stok = 0;",
        'std::cout << "Stok: " << (stok > 0 ? "Var" : "Yok") << "\\n";',
      ]),
      output: ["Stok: Yok"],
    },
  ],
  details: [
    {
      heading: "Tür uyumu",
      paragraphs: [
        "İki seçeneğin türü ortak bir türe çevrilebilmelidir. int ile double karşılaşırsa sonuç double olur: (kosul ? 7 : 2.5) ifadesinin türü double'dır ve koşul doğru olsa bile değer 7.0'dır.",
        "Aşağıdaki auto, değişkenin türünü sağdaki ifadeden derleyicinin belirlemesi demektir; burada tür double olur. auto'nun ayrıntısı C20 modülündedir.",
        "Ortak türü olmayan seçenekler (ör. bir sayı ve bir metin) derleme hatası verir.",
      ],
      code: prog([
        "bool kosul = true;",
        "auto deger = kosul ? 7 : 2.5;",
        'std::cout << deger / 2 << "\\n";',
      ]),
      output: ["3.5"],
    },
    {
      heading: "İç içe ?: ve okunurluk",
      paragraphs: [
        "?: iç içe yazılabilir: (x > 0) ? 1 : (x < 0) ? -1 : 0 bir sayının işaretini verir. İç içe ifade sağdan gruplanır; okunması zorlaşırsa if / else if tercih edilmelidir.",
      ],
      code: prog([
        "int x = -8;",
        "int isaret = (x > 0) ? 1 : (x < 0) ? -1 : 0;",
        'std::cout << isaret << "\\n";',
      ]),
      output: ["-1"],
    },
    {
      heading: "Yalnız seçilen taraf hesaplanır",
      paragraphs: [
        "Koşul doğruysa yalnız değer1, yanlışsa yalnız değer2 hesaplanır. Bu yüzden (b != 0) ? a / b : 0 ifadesi b sıfırken bölme yapmaz; && işlecindeki kısa devreye benzer bir korumadır.",
      ],
    },
  ],
  trace: {
    code: TER_TRACE,
    vars: ["a", "b", "buyuk", "durum"],
    steps: [
      {
        line: null,
        vars: {},
        out: [],
        note: "İki sayının büyüğü bulunacak ve tek mi çift mi olduğu yazılacak.",
      },
      { line: 4, vars: { a: "7" }, out: [], note: "a = 7." },
      { line: 5, vars: { a: "7", b: "12" }, out: [], note: "b = 12." },
      {
        line: 6,
        vars: { a: "7", b: "12", buyuk: "12" },
        out: [],
        note: "a > b → 7 > 12 yanlış; bu yüzden : işaretinden sonraki değer (b) seçilir. buyuk = 12.",
      },
      {
        line: 7,
        vars: { a: "7", b: "12", buyuk: "12", durum: '"cift"' },
        out: [],
        note: '12 % 2 == 0 doğru; ? işaretinden sonraki değer seçilir: durum = "cift".',
      },
      {
        line: 8,
        vars: { a: "7", b: "12", buyuk: "12", durum: '"cift"' },
        out: ["12 cift"],
        note: "Sonuç yazılır.",
      },
    ],
  },
  terms: [
    {
      tr: "Koşul işleci",
      en: "conditional operator, ternary operator",
      meaning:
        "koşul ? a : b biçiminde, koşula göre iki değerden birini veren işleç.",
    },
    {
      tr: "İfade",
      en: "expression",
      meaning: "Bir değer üreten kod parçası (ör. a + b, x > 0 ? 1 : 0).",
    },
    {
      tr: "Deyim",
      en: "statement",
      meaning:
        "Bir iş yapan, noktalı virgülle ya da blokla biten kod birimi (ör. if, return).",
    },
    {
      tr: "Ortak tür",
      en: "common type",
      meaning:
        "İki seçeneğin birlikte çevrilebildiği tür; ?: sonucunun türüdür.",
    },
  ],
  mistakes: [
    {
      mistake: "cout içinde parantez unutmak",
      why: '<< işleci ?: işlecinden önce uygulanır; std::cout << x > 0 ? "A" : "B" beklenen biçimde çalışmaz ve derleme hatası verebilir.',
      fix: "Bütün ?: ifadesini parantez içine al.",
    },
    {
      mistake: "Uyumsuz türler",
      why: "bir taraf int, diğer taraf metin olursa ortak tür bulunamaz ve derleme hatası oluşur.",
      fix: "İki seçeneği aynı türde yaz (ör. ikisi de metin).",
    },
    {
      mistake: "Sonucun türünü gözden kaçırmak",
      why: "int ile double karışınca sonuç double olur; tamsayı bölmesi beklenirken ondalıklı sonuç çıkabilir.",
      fix: "İki seçeneği bilinçli olarak aynı türde seç.",
    },
    {
      mistake: "İş yapmak için ?: kullanmak",
      why: "?: değer seçmek içindir; iki tarafa uzun işler yazmak okunurluğu bozar.",
      fix: "Birden fazla iş yapılacaksa if / else kullan.",
    },
  ],
  realWorld: [
    'E-ticaret sepetinde kargo ücreti "tutar ≥ 500 ise 0, değilse 40" kuralıyla tek satırda hesaplanır.',
    'Bir stok ekranında her ürün için "Var" ya da "Yok" yazısı ?: ile seçilir.',
    "Oyunlarda can değeri sınırda tutulur: can = (can > 100) ? 100 : can.",
  ],
  exercises: [
    generator("kolay-kosul", 1, "Kolay", [
      {
        name: "büyük olan",
        make: (r, first) => {
          const a = first ? 7 : int(r, 1, 50);
          const b = first ? 12 : int(r, 1, 50);
          const op = pick(r, [">", "<"]);
          const res = op === ">" ? Math.max(a, b) : Math.min(a, b);
          return {
            kind: "output",
            title: "İki değerden biri",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int a = ${a};`,
              `int b = ${b};`,
              `int sonuc = (a ${op} b) ? a : b;`,
              'std::cout << sonuc << "\\n";',
            ]),
            expected: [`${res}`],
            traps:
              a !== b
                ? [
                    {
                      output: [`${res === a ? b : a}`],
                      message:
                        "Koşul doğruysa ? işaretinden sonraki değer (a), yanlışsa : işaretinden sonraki değer (b) seçilir.",
                    },
                  ]
                : [],
            hints: [`Önce a ${op} b koşulunu hesapla.`],
            solution: [
              `${a} ${op} ${b} → ${op === ">" ? a > b : a < b}. Seçilen: ${res}.`,
            ],
          };
        },
      },
      {
        name: "eşdeğer if",
        make: (r) => {
          const v = pick(r, ["sicaklik", "bakiye", "puan"]);
          const n = int(r, 10, 90);
          const right = `if (${v} > ${n}) { x = 1; } else { x = -1; }`;
          return {
            kind: "choice",
            title: "Aynı işi yapan if",
            prompt: `x = (${v} > ${n}) ? 1 : -1; satırıyla aynı işi yapan hangisidir?`,
            code: [],
            questions: [
              choice(r, "Eşdeğer", right, {
                [`if (${v} > ${n}) { x = -1; } else { x = 1; }`]:
                  "Değerler yer değiştirmiş: koşul doğruyken ? işaretinden hemen sonraki değer (1) seçilmelidir.",
                [`if (${v} < ${n}) { x = 1; } else { x = -1; }`]: `Karşılaştırmanın yönü ters: ${v} = ${n + 5} için x 1 olmalıyken bu kod -1 verir.`,
                [`if (${v} > ${n}) { x = 1; }`]:
                  "else kolu eksik: koşul yanlışken x'e -1 verilmez.",
              }),
            ],
            hints: [
              "? işaretinden sonraki değer koşul doğruysa, : işaretinden sonraki değer yanlışsa seçilir.",
            ],
            solution: [`Cevap: ${right}`],
          };
        },
      },
      {
        name: "tek mi çift mi",
        make: (r) => {
          const n = int(r, 1, 99);
          const ans = n % 2 === 0 ? "cift" : "tek";
          return {
            kind: "output",
            title: "Metin seçmek",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int sayi = ${n};`,
              'std::cout << sayi << " " << (sayi % 2 == 0 ? "cift" : "tek") << "\\n";',
            ]),
            expected: [`${n} ${ans}`],
            traps: [],
            hints: [`${n} % 2 kaç?`],
            solution: [
              `${n} % 2 = ${n % 2}; koşul ${n % 2 === 0 ? "doğru" : "yanlış"}, "${ans}" seçilir.`,
            ],
          };
        },
      },
    ]),
    generator("orta-kosul", 1, "Orta", [
      {
        name: "işaret",
        make: (r) => {
          const x = pick(r, [0, int(r, 1, 50), -int(r, 1, 50)]);
          const s = x > 0 ? 1 : x < 0 ? -1 : 0;
          return {
            kind: "output",
            title: "İç içe ?:",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int x = ${x};`,
              "int isaret = (x > 0) ? 1 : (x < 0) ? -1 : 0;",
              'std::cout << isaret << "\\n";',
            ]),
            expected: [`${s}`],
            traps: [],
            hints: ["Önce x > 0'a bak; yanlışsa sağdaki ikinci ?: hesaplanır."],
            solution: [
              `x = ${x}. x > 0 → ${x > 0}${x > 0 ? "" : `; x < 0 → ${x < 0}`}. Sonuç: ${s}.`,
            ],
          };
        },
      },
      {
        name: "ortak tür",
        make: (r) => {
          const k = r() < 0.5;
          const a = pick(r, [5, 7, 9]);
          const b = pick(r, [1.5, 2.5]);
          const v = k ? a : b;
          const out = Number((v / 2).toPrecision(6));
          return {
            kind: "output",
            title: "Sonucun türü",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `bool kosul = ${k};`,
              `auto deger = kosul ? ${a} : ${b};`,
              'std::cout << deger / 2 << "\\n";',
            ]),
            expected: [`${out}`],
            traps: k
              ? [
                  {
                    output: [`${Math.trunc(a / 2)}`],
                    message: `İkinci seçenek double (${b}) olduğu için ifadenin türü double'dır; ${a} de ${a}.0 olur ve bölme ondalıklı yapılır.`,
                  },
                ]
              : [],
            hints: ["?: ifadesinin türü iki seçeneğin ortak türüdür."],
            solution: [
              `Ortak tür double. kosul = ${k}: deger = ${v}; ${v} / 2 = ${out}.`,
            ],
          };
        },
      },
      {
        name: "kargo ücreti",
        make: (r) => {
          const lim = pick(r, [300, 500, 750]);
          const fee = pick(r, [30, 40, 50]);
          const t = pick(r, [lim, lim - int(r, 1, 60), lim + int(r, 1, 90)]);
          return {
            kind: "fill",
            title: "Kargo ücretini seç",
            prompt: `Sepet ${lim} TL ve üstündeyse kargo 0 TL, değilse ${fee} TL. Boşluğa ?: ile yazılmış ifadeyi yaz.`,
            code: prog([
              `int toplam = ${t};`,
              "int kargo = ___;",
              'std::cout << kargo << "\\n";',
            ]),
            accept: [
              [
                `toplam >= ${lim} ? 0 : ${fee}`,
                `(toplam >= ${lim}) ? 0 : ${fee}`,
                `toplam < ${lim} ? ${fee} : 0`,
                `(toplam < ${lim}) ? ${fee} : 0`,
              ],
            ],
            answer: [`toplam >= ${lim} ? 0 : ${fee}`],
            expected: [`${t >= lim ? 0 : fee}`],
            traps: [
              {
                blank: 0,
                values: [
                  `toplam >= ${lim} ? ${fee} : 0`,
                  `(toplam >= ${lim}) ? ${fee} : 0`,
                ],
                message:
                  "Değerler yer değiştirmiş: koşul doğruyken (tutar yeterliyken) kargo 0 olmalı.",
              },
              {
                blank: 0,
                values: [
                  `toplam > ${lim} ? 0 : ${fee}`,
                  `(toplam > ${lim}) ? 0 : ${fee}`,
                ],
                message: `"${lim} TL ve üstü" denildi; > tam ${lim} TL'yi dışarıda bırakır.`,
              },
            ],
            hints: ["koşul ? doğruysa : yanlışsa"],
            solution: [
              `kargo = toplam >= ${lim} ? 0 : ${fee}; toplam = ${t} için sonuç ${t >= lim ? 0 : fee}.`,
            ],
          };
        },
      },
    ]),
    generator("zor-kosul", 1, "Zor", [
      {
        name: "üçün en küçüğü",
        make: (r) => {
          const [a, b, c] = [int(r, 1, 60), int(r, 1, 60), int(r, 1, 60)];
          const m = Math.min(a, b, c);
          return {
            kind: "output",
            title: "Üç sayının en küçüğü",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int a = ${a};`,
              `int b = ${b};`,
              `int c = ${c};`,
              "int enKucuk = (a < b) ? ((a < c) ? a : c) : ((b < c) ? b : c);",
              'std::cout << enKucuk << "\\n";',
            ]),
            expected: [`${m}`],
            traps: [],
            hints: [
              "Önce dıştaki a < b koşulunu, sonra seçilen taraftaki iç koşulu hesapla.",
            ],
            solution: [
              `a < b → ${a < b}. ${a < b ? `a < c → ${a < c}` : `b < c → ${b < c}`}. Sonuç: ${m}.`,
            ],
          };
        },
      },
      {
        name: "üye indirimi",
        make: (r) => {
          const uye = r() < 0.5;
          const t = pick(r, [int(r, 2, 9) * 100, int(r, 10, 20) * 100]);
          const ind = uye ? (t >= 1000 ? 20 : 10) : t >= 1000 ? 5 : 0;
          const pay = t - Math.trunc((t * ind) / 100);
          return {
            kind: "output",
            title: "Kademeli indirim",
            prompt: "Program ekrana ne yazar?",
            code: prog([
              `int toplam = ${t};`,
              `bool uye = ${uye};`,
              "int indirim = uye ? (toplam >= 1000 ? 20 : 10) : (toplam >= 1000 ? 5 : 0);",
              'std::cout << indirim << " " << toplam - toplam * indirim / 100 << "\\n";',
            ]),
            expected: [`${ind} ${pay}`],
            traps: [],
            hints: ["Önce uye değerine göre hangi parantezin seçildiğine bak."],
            solution: [
              `uye = ${uye} → ${uye ? "ilk" : "ikinci"} parantez. toplam >= 1000 → ${t >= 1000}. indirim = %${ind}.`,
              `Ödenecek: ${t} - ${t} * ${ind} / 100 = ${pay}.`,
            ],
          };
        },
      },
      {
        name: "derlenmeyen satır",
        make: (r) => {
          const bad = pick(r, [
            'int x = (n > 0) ? 5 : "bes";',
            'auto y = hazir ? 1 : std::string("hayir");',
          ]);
          const ok = [
            "double d = (n > 0) ? 1 : 0.5;",
            'const char* s = hazir ? "evet" : "hayir";',
            "int z = (n > 0) ? n : -n;",
            "char c = hazir ? 'E' : 'H';",
          ];
          const wrong = Object.fromEntries(
            ok
              .sort(() => r() - 0.5)
              .slice(0, 3)
              .map((s) => [
                s,
                "İki seçeneğin ortak bir türü var; satır derlenir.",
              ]),
          );
          return {
            kind: "choice",
            title: "Hangi satır derlenmez?",
            prompt:
              "n bir int, hazir bir bool değişkendir. Aşağıdaki satırlardan hangisi derleme hatası verir?",
            code: [],
            questions: [choice(r, "Derlenmeyen satır", bad, wrong)],
            hints: ["İki seçenek ortak bir türe çevrilebiliyor mu?"],
            solution: [
              `${bad} derlenmez: bir taraf sayı, diğer taraf metin; ortak tür yoktur.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/operator_other", "Koşul işleci"),
    iso("[expr.cond]", "Koşul işleci"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [karsilastirma.id]: karsilastirma,
  [switchCase.id]: switchCase,
  [kosulIfadesi.id]: kosulIfadesi,
  [ifElse.id]: ifElse,
};
