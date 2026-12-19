/**
 * C04 Karar yapıları (0.7.1B): karşılaştırma ve mantıksal işleçler.
 * Örnek programlar MSVC /std:c++20 ile sınanır (tools/egitim/cpp-dogrula.mjs).
 */
import type { LessonContent } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import { choice, core, prog, ref } from "./common.ts";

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
        "C++'ta altı karşılaştırma işleci (comparison operator) vardır: < küçük, <= küçük veya eşit, > büyük, >= büyük veya eşit, == eşit, != eşit değil. Sonuçları bool türündedir: true (doğru) ya da false (yanlış).",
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
        "Matematikteki gibi 18 <= derece <= 24 yazmak derlenir ama yanlış çalışır: önce 18 <= derece hesaplanır (1 ya da 0), sonra bu 1 ya da 0 değeri 24 ile karşılaştırılır ve sonuç hep doğru çıkar.",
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
      why: "İfade (18 <= x) <= 24 olarak hesaplanır; ilk kısmın sonucu 1 ya da 0'dır ve bu her zaman 24'ten küçüktür.",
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

export const LESSONS: Record<string, LessonContent> = {
  [karsilastirma.id]: karsilastirma,
};
