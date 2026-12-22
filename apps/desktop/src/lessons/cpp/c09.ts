/**
 * C09 Referans ve pointer (0.7.1C): referanslar, pointer mantığı, pointer ve diziler, const
 * doğruluğu. Bellek adresleri her çalıştırmada değişir; derslerde ve izlemelerde görülen adresler
 * temsilîdir ve "temsili" diye işaretlenir, ölçülmez. Ölçülen değerler yalnız adres içermeyen
 * ifadelerdir: *p, p - d (iki pointer arasındaki eleman farkı) ve p == nullptr gibi.
 * Tanımsız davranış gösteren parçalar main içermez ve çalıştırılmaz.
 */
import type { LessonContent, TraceStep } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import { choice, core, ek, prog, ref } from "./common.ts";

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
) => ({
  kind: "output" as const,
  title,
  prompt: "Program ekrana ne yazar?",
  code,
  expected,
  traps: traps.filter((t) => t.output.join("\n") !== expected.join("\n")),
  hints,
  solution,
});

const fprog = (
  funcs: string[],
  body: string[],
  inc = ["#include <iostream>"],
) => prog(body, [...inc, "", ...funcs]);

const at = (code: string[], text: string, nth = 0): number => {
  let seen = 0;
  for (const [i, l] of code.entries())
    if (l.trim() === text && seen++ === nth) return i;
  throw new Error(`İzleme satırı bulunamadı: ${text}`);
};

type Q = { p: string; a: string; w: Record<string, string> };

/* ================= Ders: Referanslar ================= */

const REF_TRACE = fprog(
  [
    "void takas(int& x, int& y) {",
    "    int gecici = x;",
    "    x = y;",
    "    y = gecici;",
    "}",
  ],
  [
    "int a = 3;",
    "int b = 8;",
    "takas(a, b);",
    'std::cout << a << " " << b << "\\n";',
  ],
);

const referanslar: LessonContent = {
  id: "cpp.c09-referanslar",
  topic: "cpp.C09.referanslar",
  why: "Fonksiyonlar parametrelerin kopyasıyla çalışır; çağıranın değişkenini değiştiremez ve büyük nesneleri kopyalamak zaman alır. Referans, var olan bir değişkene ikinci bir ad verir: fonksiyon kopya yerine asıl değişkenle çalışabilir.",
  use: "İki değeri takas eden, bir hesabın bakiyesini güncelleyen ya da büyük bir metni kopyalamadan okuyan fonksiyonlar referans parametre kullanır.",
  intro: [
    {
      heading: "Referans tanımı",
      paragraphs: [
        "int& r = a; satırı yeni bir değişken oluşturmaz; a'ya ikinci bir ad (takma ad) verir. Bundan sonra r'ye yapılan her şey doğrudan a'ya yapılır: r = 10 yazmak a'yı 10 yapar.",
        "Referans tanımlanırken bir değişkene bağlanmak zorundadır ve sonradan başka bir değişkene bağlanamaz. r = b yazmak r'yi b'ye bağlamaz; b'nin değerini a'ya kopyalar.",
      ],
      code: prog([
        "int a = 5;",
        "int& r = a;",
        "r = 10;",
        'std::cout << a << "\\n";',
      ]),
      output: ["10"],
    },
    {
      heading: "Referansla aktarım",
      paragraphs: [
        "Parametre türünün sonuna & eklenirse (int& x) fonksiyon çağıranın değişkenini kopyalamadan alır. Fonksiyonun içinde x'i değiştirmek çağıranın değişkenini değiştirir. Değerle aktarımda (int x) ise fonksiyon yalnız kendi kopyasını değiştirir.",
        "Adım adım izleme, takas fonksiyonunun referanslar sayesinde main'deki a ve b'yi nasıl değiştirdiğini gösteriyor.",
      ],
      code: fprog(
        [
          "void kopyaArtir(int x) {",
          "    x++;",
          "}",
          "",
          "void asilArtir(int& x) {",
          "    x++;",
          "}",
        ],
        [
          "int n = 1;",
          "kopyaArtir(n);",
          'std::cout << n << "\\n";',
          "asilArtir(n);",
          'std::cout << n << "\\n";',
        ],
      ),
      output: ["1", "2"],
    },
    {
      heading: "const referans",
      paragraphs: [
        "const std::string& metin gibi bir parametre, metni kopyalamadan okur ama değiştirmeye izin vermez. Büyük nesneleri yalnız okumak için en uygun yoldur: hem hızlıdır hem de fonksiyonun nesneyi bozmayacağını güvence altına alır.",
      ],
      code: fprog(
        [
          "std::size_t harfSay(const std::string& metin) {",
          "    return metin.size();",
          "}",
        ],
        ['std::string ad = "Istanbul";', 'std::cout << harfSay(ad) << "\\n";'],
        ["#include <iostream>", "#include <string>"],
      ),
      output: ["8"],
    },
  ],
  details: [
    {
      heading: "Referans başlatılmak zorunda",
      paragraphs: ["Bağlanacağı değişken verilmeyen referans derlenmez."],
      code: prog(["int& r;", 'std::cout << "olmaz\\n";']),
      compileError: true,
    },
    {
      heading: "Sallanan referans",
      paragraphs: [
        "Fonksiyonun yerel değişkenine referans döndürmek ciddi bir hatadır: fonksiyon bitince yerel değişken yok olur ve referans artık var olmayan bir nesneyi gösterir (sallanan referans, dangling reference). Bu referansı kullanmak tanımsız davranıştır; program bazen doğru görünür, bazen çöker. MSVC bu durumda C4172 uyarısı verir. Aşağıdaki parça bilerek hatalıdır ve çalıştırılmaz.",
      ],
      code: [
        "int& yanlis() {",
        "    int yerel = 42;",
        "    return yerel;        // HATALI: yerel fonksiyonla birlikte yok olur",
        "}",
      ],
    },
    {
      heading: "Ne zaman hangisi?",
      paragraphs: ["Kısa bir kural seti çoğu durumu çözer."],
      table: {
        head: ["Amaç", "Parametre biçimi", "Örnek"],
        rows: [
          ["Küçük değeri okumak", "Değerle", "int x, double fiyat"],
          ["Büyük nesneyi okumak", "const referans", "const std::string& ad"],
          ["Çağıranın değişkenini değiştirmek", "Referans", "int& sayac"],
        ],
      },
    },
  ],
  trace: {
    code: REF_TRACE,
    vars: ["a", "b", "x", "y", "gecici"],
    steps: [
      st(
        null,
        {},
        [],
        "main iki değişken oluşturup takas fonksiyonunu çağıracak.",
      ),
      st(at(REF_TRACE, "int a = 3;"), { a: "3" }, [], "a = 3."),
      st(at(REF_TRACE, "int b = 8;"), { a: "3", b: "8" }, [], "b = 8."),
      st(
        null,
        { a: "3", b: "8" },
        [],
        "takas(a, b) çağrılır. x artık a'nın, y de b'nin ikinci adıdır; hiçbir değer kopyalanmaz.",
      ),
      st(
        at(REF_TRACE, "int gecici = x;"),
        { x: "3", y: "8", gecici: "3" },
        [],
        "gecici, x'in (yani a'nın) değerini saklar: 3.",
      ),
      st(
        at(REF_TRACE, "x = y;"),
        { x: "8", y: "8", gecici: "3" },
        [],
        "x'e yazmak a'ya yazmaktır: a şimdi 8.",
      ),
      st(
        at(REF_TRACE, "y = gecici;"),
        { x: "8", y: "3", gecici: "3" },
        [],
        "y'ye yazmak b'ye yazmaktır: b şimdi 3. Fonksiyon biter.",
      ),
      st(
        at(REF_TRACE, 'std::cout << a << " " << b << "\\n";'),
        { a: "8", b: "3" },
        ["8 3"],
        "main'deki değişkenler gerçekten yer değiştirdi. Parametreler int x, int y olsaydı yalnız kopyalar değişir, ekranda 3 8 görülürdü.",
      ),
    ],
  },
  terms: [
    {
      tr: "Referans",
      en: "reference",
      meaning: "Var olan bir nesnenin ikinci adı.",
    },
    {
      tr: "Referansla aktarım",
      en: "pass by reference",
      meaning: "Fonksiyonun çağıranın değişkenini kopyalamadan alması.",
    },
    {
      tr: "Değerle aktarım",
      en: "pass by value",
      meaning: "Fonksiyonun değişkenin kopyasıyla çalışması.",
    },
    {
      tr: "Sallanan referans",
      en: "dangling reference",
      meaning: "Yok olmuş bir nesneye bağlı kalan referans.",
    },
  ],
  mistakes: [
    {
      mistake: "& işaretini unutmak",
      why: "void artir(int x) yalnız kopyayı değiştirir; çağıranın değişkeni aynı kalır.",
      fix: "Değişkeni değiştirmesi gereken parametreyi int& olarak yaz.",
    },
    {
      mistake: "Referansı yeniden bağlamaya çalışmak",
      why: "r = b, r'yi b'ye bağlamaz; b'nin değerini r'nin bağlı olduğu değişkene kopyalar.",
      fix: "Başka bir nesne gerekiyorsa yeni bir referans tanımla.",
    },
    {
      mistake: "Yerel değişkene referans döndürmek",
      why: "Fonksiyon bitince yerel değişken yok olur; referans sallanır.",
      fix: "Değeri değerle döndür (int, std::string).",
    },
    {
      mistake: "Yalnız okunan büyük nesneyi değerle almak",
      why: "Her çağrıda bütün nesne kopyalanır.",
      fix: "const referans kullan: const std::string& ad.",
    },
  ],
  realWorld: [
    "Oyunlarda oyuncunun canını azaltan fonksiyon oyuncu nesnesini referansla alır; kopya üzerinde can azaltmak işe yaramaz.",
    "Uzun bir belgeyi işleyen fonksiyonlar metni const referansla alarak milyonlarca karakteri kopyalamaktan kaçınır.",
  ],
  exercises: [
    generator("kolay-referans", 1, "Kolay", [
      {
        name: "takma ad",
        make: (r, first) => {
          const a = first ? 5 : int(r, 1, 30);
          const k = first ? 3 : int(r, 2, 9);
          const m = int(r, 2, 3);
          return {
            kind: "predict",
            title: "Referans üzerinden değişim",
            prompt: "Program sonunda a kaç olur?",
            code: prog([
              `int a = ${a};`,
              "int& r = a;",
              `r += ${k};`,
              `r *= ${m};`,
            ]),
            fields: [
              { key: "a", label: "a", answer: (a + k) * m, format: "signed" },
            ],
            traps: [
              {
                values: { a },
                message:
                  "r, a'nın ikinci adıdır; r'ye yapılan her işlem a'ya yapılır.",
              },
            ],
            hints: ["r ile a aynı değişkendir."],
            solution: [
              `r ile a aynı yeri gösterir: (${a} + ${k}) × ${m} = ${(a + k) * m}.`,
            ],
          };
        },
      },
      {
        name: "değer mi referans mı",
        make: (r) => {
          const n = int(r, 1, 20);
          const k = int(r, 2, 9);
          const byRef = r() < 0.5;
          return output(
            "Çağıranın değişkeni değişir mi?",
            fprog(
              [`void ekle(int${byRef ? "&" : ""} x) {`, `    x += ${k};`, "}"],
              [
                `int puan = ${n};`,
                "ekle(puan);",
                "ekle(puan);",
                'std::cout << puan << "\\n";',
              ],
            ),
            [`${byRef ? n + 2 * k : n}`],
            [
              byRef
                ? `x, puan'ın ikinci adıdır; iki çağrı puanı ${2 * k} artırır: ${n + 2 * k}.`
                : `x bir kopyadır; puan değişmez: ${n}.`,
            ],
            ["Parametre türünde & var mı?"],
            [
              {
                output: [`${byRef ? n : n + 2 * k}`],
                message: byRef
                  ? "int& parametre çağıranın değişkenini değiştirir."
                  : "int x değerle aktarımdır; yalnız kopya değişir.",
              },
            ],
          );
        },
      },
      {
        name: "kavram",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "int& r; satırı neden derlenmez?",
              a: "Referans tanımlanırken bir nesneye bağlanmak zorundadır",
              w: {
                "int& geçersiz bir türdür":
                  "int& geçerlidir; eksik olan bağlanacak nesnedir.",
                "r adı ayrılmış bir sözcüktür": "r sıradan bir addır.",
                "Referanslar yalnız fonksiyon parametresi olabilir":
                  "Yerel referans da tanımlanabilir, ama başlatılmalıdır.",
              },
            },
            {
              p: "int a = 1, b = 2; int& r = a; r = b; satırlarından sonra a kaçtır?",
              a: "2: r = b, b'nin değerini a'ya kopyalar",
              w: {
                "1: r artık b'yi gösterir": "Referans yeniden bağlanamaz.",
                Derlenmez: "Geçerli bir atamadır.",
                Tanımsız: "Davranış tamamen tanımlıdır.",
              },
            },
            {
              p: "Bir fonksiyon büyük bir std::string'i yalnız okuyacak. En uygun parametre hangisi?",
              a: "const std::string& metin",
              w: {
                "std::string metin": "Çalışır ama her çağrıda kopyalar.",
                "std::string& metin":
                  "Değiştirmeye izin verir ve sabit metinlerle çağrılamaz.",
                "int metin": "Tür yanlış.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Referans kuralları",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Referans bir nesnenin ikinci adıdır."],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("orta-referans", 1, "Orta", [
      {
        name: "parametreyi düzelt",
        make: (r) => {
          const n = int(r, 2, 40);
          const m = int(r, 2, 4);
          return {
            kind: "fill",
            title: "Çağıranı değiştir",
            prompt: `katla fonksiyonu çağıranın değişkenini ${m} katına çıkarmalı. Parametre türünü yaz.`,
            code: fprog(
              ["void katla(___ x) {", `    x *= ${m};`, "}"],
              [
                `int stok = ${n};`,
                "katla(stok);",
                'std::cout << stok << "\\n";',
              ],
            ),
            accept: [["int&", "int &"]],
            answer: ["int&"],
            expected: [`${n * m}`],
            traps: [
              {
                blank: 0,
                values: ["int"],
                message: `int x bir kopyadır; stok ${n} olarak kalır.`,
              },
            ],
            hints: ["Türün sonuna bir işaret gerekiyor."],
            solution: [
              `int& ile x, stok'un ikinci adı olur: ${n} × ${m} = ${n * m}.`,
            ],
          };
        },
      },
      {
        name: "dizi elemanına referans",
        make: (r) => {
          const xs = Array.from({ length: 4 }, () => int(r, 1, 50));
          const j = int(r, 0, 3);
          const k = int(r, 2, 20);
          return {
            kind: "predict",
            title: "Elemanın ikinci adı",
            prompt: `Program sonunda d[${j}] kaç olur?`,
            code: prog([
              `int d[4] = {${xs.join(", ")}};`,
              `int& secili = d[${j}];`,
              `secili -= ${k};`,
              "secili = secili * 2;",
            ]),
            fields: [
              {
                key: `d[${j}]`,
                label: `d[${j}]`,
                answer: ((xs[j] as number) - k) * 2,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { [`d[${j}]`]: xs[j] as number },
                message:
                  "secili, d[j] elemanının ikinci adıdır; değişiklik diziye yansır.",
              },
            ],
            hints: ["secili ile d[j] aynı elemandır."],
            solution: [
              `(${xs[j]} − ${k}) × 2 = ${((xs[j] as number) - k) * 2}.`,
            ],
          };
        },
      },
      {
        name: "en küçük ve en büyük",
        make: (r) => {
          const xs = Array.from({ length: 5 }, () => int(r, -20, 60));
          return output(
            "İki sonuç döndürmek",
            fprog(
              [
                "void sinirlar(const int d[], int n, int& kucuk, int& buyuk) {",
                "    kucuk = d[0];",
                "    buyuk = d[0];",
                "    for (int i = 1; i < n; i++) {",
                "        if (d[i] < kucuk) {",
                "            kucuk = d[i];",
                "        }",
                "        if (d[i] > buyuk) {",
                "            buyuk = d[i];",
                "        }",
                "    }",
                "}",
              ],
              [
                `int d[5] = {${xs.join(", ")}};`,
                "int en = 0;",
                "int eb = 0;",
                "sinirlar(d, 5, en, eb);",
                'std::cout << en << " " << eb << "\\n";',
              ],
            ),
            [`${Math.min(...xs)} ${Math.max(...xs)}`],
            [
              "Bir fonksiyon return ile tek değer döndürür. İki referans parametre, iki sonucu çağıranın değişkenlerine yazmayı sağlar.",
            ],
            ["kucuk ve buyuk, en ve eb'nin ikinci adlarıdır."],
            [
              {
                output: ["0 0"],
                message: "Parametreler referans olduğu için en ve eb değişir.",
              },
            ],
          );
        },
      },
    ]),
    generator("zor-referans", 1, "Zor", [
      {
        name: "aynı değişken iki kez",
        make: (r) => {
          const x = int(r, 1, 9);
          const y = int(r, 1, 9);
          const same = r() < 0.5;
          let a = x;
          let b = y;
          if (same) {
            a = a + a;
            a = a + a;
          } else {
            a = a + b;
            b = b + a;
          }
          return {
            kind: "predict",
            title: "İki referans, bir değişken",
            prompt: "Program sonunda x kaç olur?",
            code: fprog(
              [
                "void karistir(int& p, int& q) {",
                "    p += q;",
                "    q += p;",
                "}",
              ],
              [
                `int x = ${x};`,
                `int y = ${y};`,
                `karistir(x, ${same ? "x" : "y"});`,
                "y = y + 0;",
              ],
            ),
            fields: [{ key: "x", label: "x", answer: a, format: "signed" }],
            traps: [
              {
                values: { x: x + (same ? x : y) },
                message: same
                  ? "p ve q aynı değişkenin (x) adlarıdır; ikinci satır da x'i değiştirir."
                  : "x yalnız p += q satırında değişir.",
              },
            ],
            hints: [
              same ? "p ve q aynı değişkene bağlı." : "p x'e, q y'ye bağlı.",
            ],
            solution: [
              same
                ? `p ve q ikisi de x: önce x = ${x} + ${x} = ${2 * x}, sonra x = ${2 * x} + ${2 * x} = ${a}.`
                : `x = ${x} + ${y} = ${a}; sonra yalnız y değişir.`,
            ],
          };
        },
      },
      {
        name: "sallanan referans",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "int& f() { int t = 5; return t; } fonksiyonunun dönüşünü kullanmanın sonucu nedir?",
              a: "Tanımsız davranış: t fonksiyon bitince yok olur",
              w: {
                "Her zaman 5": "Bazen 5 görülebilir ama buna güvenilemez.",
                "Derleme hatası":
                  "MSVC yalnız C4172 uyarısı verir; program derlenir.",
                "Her zaman 0": "Değer belirsizdir.",
              },
            },
            {
              p: "Sallanan referanstan kaçınmanın en basit yolu nedir?",
              a: "Yerel değişkeni değerle döndürmek (int f())",
              w: {
                "Referansı const yapmak":
                  "const referans da yok olmuş nesneye bağlı kalır.",
                "Değişkene daha uzun bir ad vermek":
                  "Ad yaşam süresini etkilemez.",
                "Uyarıları kapatmak": "Hata kalır, yalnız görünmez olur.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Yaşam süresi",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Yerel değişken ne zaman yok olur?"],
            solution: [q.a],
          };
        },
      },
      {
        name: "hesap güncelle",
        make: (r) => {
          const b = int(r, 10, 99) * 10;
          const ops = Array.from(
            { length: 3 },
            () => (r() < 0.5 ? -1 : 1) * int(r, 1, 9) * 10,
          );
          let bal = b;
          let red = 0;
          for (const o of ops) {
            if (bal + o >= 0) bal += o;
            else red++;
          }
          return output(
            "Bakiye ve reddedilen işlem",
            fprog(
              [
                "bool uygula(int& bakiye, int tutar) {",
                "    if (bakiye + tutar < 0) {",
                "        return false;",
                "    }",
                "    bakiye += tutar;",
                "    return true;",
                "}",
              ],
              [
                `int bakiye = ${b};`,
                "int red = 0;",
                `int islem[3] = {${ops.join(", ")}};`,
                "for (int i = 0; i < 3; i++) {",
                "    if (!uygula(bakiye, islem[i])) {",
                "        red++;",
                "    }",
                "}",
                'std::cout << bakiye << " " << red << "\\n";',
              ],
            ),
            [`${bal} ${red}`],
            [
              "Fonksiyon sonucu iki yoldan verir: bakiyeyi referansla günceller, işlemin kabul edilip edilmediğini bool olarak döndürür.",
              `Son bakiye ${bal}, reddedilen ${red}.`,
            ],
            ["Bakiye eksiye düşecekse işlem uygulanmaz."],
          );
        },
      },
    ]),
  ],
  sources: [ref("language/reference", "Referans bildirimleri")],
};

/* ================= Ders: Pointer mantığı ================= */

const PTR_TRACE = prog([
  "int puan = 40;",
  "int* p = &puan;",
  "*p = 55;",
  "*p += 5;",
  'std::cout << puan << " " << *p << "\\n";',
  "p = nullptr;",
  "if (p == nullptr) {",
  '    std::cout << "p bos\\n";',
  "}",
]);

const pointerMantigi: LessonContent = {
  id: "cpp.c09-pointer-mantigi",
  topic: "cpp.C09.pointer-mantigi",
  why: 'Bellekteki her nesnenin bir adresi vardır. Pointer bu adresi tutan bir değişkendir: hangi nesneyle çalışılacağını çalışma sırasında değiştirmeyi, "henüz nesne yok" durumunu göstermeyi ve dizilerde gezinmeyi sağlar. C++\'ta bellek yönetiminin ve birçok kütüphanenin temelidir.',
  use: 'Bir listede bulunan elemanı göstermek, "bulunamadı" durumunu nullptr ile bildirmek, işletim sistemi ve donanımla konuşan kodlarda belleğe doğrudan erişmek pointer ile yapılır.',
  intro: [
    {
      heading: "Adres",
      paragraphs: [
        "Bellek, numaralanmış kutulardan oluşan uzun bir sıra gibi düşünülebilir. Her değişken bu kutulardan birinde (ya da art arda birkaçında) durur; kutunun numarası değişkenin adresidir. &puan ifadesi puan değişkeninin adresini verir.",
        "Adresler program her çalıştırıldığında değişebilir. Bu derste gösterilen 0x0019FF3C gibi adresler temsilîdir: yalnız fikri anlatmak içindir, gerçek çalıştırmada başka sayılar görülür.",
      ],
      table: {
        head: ["Adres (temsili)", "Değişken", "Değer"],
        rows: [
          ["0x0019FF3C", "puan", "40"],
          ["0x0019FF30", "p", "0x0019FF3C"],
        ],
      },
    },
    {
      heading: "Pointer tanımı, & ve *",
      paragraphs: [
        "int* p = &puan; satırı, int türünde bir nesnenin adresini tutan p adlı bir pointer tanımlar ve ona puan'ın adresini verir. Artık p, puan'ı gösterir (işaret eder).",
        '* işleci bir pointer\'ın önüne konunca gösterilen nesneye ulaşır (dereference): *p = 55 yazmak puan\'ı 55 yapar. Kısaca: & "adresini al", * "adresteki nesneye git" demektir.',
        "Dikkat: * iki yerde iki anlamda kullanılır. Tanımda (int* p) türün parçasıdır; ifadede (*p) adresteki nesneye gider.",
      ],
      code: prog([
        "int puan = 40;",
        "int* p = &puan;",
        "*p = 55;",
        'std::cout << puan << "\\n";',
      ]),
      output: ["55"],
    },
    {
      heading: "nullptr",
      paragraphs: [
        'nullptr hiçbir nesneyi göstermeyen pointer değeridir. "Henüz bir nesne yok" ya da "aranan bulunamadı" anlamında kullanılır. nullptr olan bir pointer\'a * ile gitmek tanımsız davranıştır ve çoğu zaman programı çökertir; bu yüzden kullanmadan önce if (p != nullptr) denetimi yapılır.',
        "Adım adım izleme, bir pointer üzerinden değişkenin nasıl değiştiğini ve nullptr denetimini gösteriyor. Pointer'ın kendi değeri (adres) temsilî gösterilir ve ölçülmez.",
      ],
    },
  ],
  details: [
    {
      heading: "Pointer ile referans farkı",
      paragraphs: [
        "İkisi de başka bir nesneye ulaşmayı sağlar ama kuralları farklıdır.",
      ],
      table: {
        head: ["Özellik", "Referans (int& r)", "Pointer (int* p)"],
        rows: [
          ["Başlatma", "Zorunlu", "İsteğe bağlı (ama başlatılmalı)"],
          ["Boş olabilir mi?", "Hayır", "Evet: nullptr"],
          ["Başka nesneye geçebilir mi?", "Hayır", "Evet: p = &baska"],
          ["Nesneye erişim", "r", "*p"],
          [
            "Önerilen kullanım",
            "Parametreler, takma adlar",
            "Boş olabilen ya da değişen bağlantılar",
          ],
        ],
      },
    },
    {
      heading: "Pointer'ı değiştirmek ve gösterilen nesneyi değiştirmek",
      paragraphs: [
        "p = &b; pointer'ın kendisini değiştirir: artık b'yi gösterir, a etkilenmez. *p = 7; ise gösterilen nesneyi değiştirir. Bu iki işlemi karıştırmak en sık pointer hatasıdır.",
      ],
      code: prog([
        "int a = 1;",
        "int b = 2;",
        "int* p = &a;",
        "*p = 10;",
        "p = &b;",
        "*p = 20;",
        'std::cout << a << " " << b << "\\n";',
      ]),
      output: ["10 20"],
    },
    {
      heading: "Başlatılmamış pointer",
      paragraphs: [
        "int* p; tanımından sonra p rastgele bir adres tutar. *p = 5 yazmak belleğin bilinmeyen bir yerine yazar: tanımsız davranıştır. Pointer her zaman bir nesnenin adresiyle ya da nullptr ile başlatılmalıdır. Aşağıdaki parça bilerek hatalıdır ve çalıştırılmaz.",
      ],
      code: [
        "int* p;          // HATALI: rastgele adres",
        "*p = 5;          // tanımsız davranış",
      ],
    },
  ],
  trace: {
    code: PTR_TRACE,
    vars: ["puan", "p", "*p", "!p"],
    steps: [
      st(
        null,
        {},
        [],
        "Bir değişken ve onu gösteren bir pointer kullanılacak. Adresler temsilîdir.",
      ),
      st(at(PTR_TRACE, "int puan = 40;"), { puan: "40" }, [], "puan = 40."),
      st(
        at(PTR_TRACE, "int* p = &puan;"),
        { puan: "40", p: "0x0019FF3C (temsili)", "*p": "40" },
        [],
        "p, puan'ın adresini tutar. *p, puan'ın kendisidir: 40.",
      ),
      st(
        at(PTR_TRACE, "*p = 55;"),
        { puan: "55", p: "0x0019FF3C (temsili)", "*p": "55" },
        [],
        "*p'ye yazmak puan'a yazmaktır.",
      ),
      st(
        at(PTR_TRACE, "*p += 5;"),
        { puan: "60", p: "0x0019FF3C (temsili)", "*p": "60" },
        [],
        "puan 60 oldu; p'nin tuttuğu adres değişmedi.",
      ),
      st(
        at(PTR_TRACE, 'std::cout << puan << " " << *p << "\\n";'),
        { puan: "60", "*p": "60" },
        ["60 60"],
        "puan ve *p aynı nesnedir.",
      ),
      st(
        at(PTR_TRACE, "p = nullptr;"),
        { puan: "60", p: "nullptr (temsili gösterim)", "!p": "true" },
        ["60 60"],
        "p artık hiçbir nesneyi göstermiyor; !p (p boş mu?) doğru. puan aynen duruyor; yalnız pointer değişti.",
      ),
      st(
        at(PTR_TRACE, "if (p == nullptr) {"),
        { "!p": "true" },
        ["60 60"],
        "Kullanmadan önce denetim: p boş.",
      ),
      st(
        at(PTR_TRACE, 'std::cout << "p bos\\n";'),
        { "!p": "true" },
        ["60 60", "p bos"],
        "Boş pointer'a * ile gidilmedi; program güvenle bitti.",
      ),
    ],
  },
  terms: [
    { tr: "Adres", en: "address", meaning: "Bir nesnenin bellekteki konumu." },
    {
      tr: "Pointer (işaretçi)",
      en: "pointer",
      meaning: "Bir nesnenin adresini tutan değişken.",
    },
    {
      tr: "Adres alma işleci",
      en: "address-of operator (&)",
      meaning: "Bir nesnenin adresini veren işleç.",
    },
    {
      tr: "Adresteki nesneye erişim",
      en: "dereference (*)",
      meaning: "Pointer'ın gösterdiği nesneye ulaşma.",
    },
    {
      tr: "Boş pointer",
      en: "null pointer (nullptr)",
      meaning: "Hiçbir nesneyi göstermeyen pointer değeri.",
    },
  ],
  mistakes: [
    {
      mistake: "Başlatılmamış pointer kullanmak",
      why: "int* p; rastgele bir adres tutar; *p tanımsız davranıştır.",
      fix: "int* p = nullptr; ya da int* p = &x; diye başlat.",
    },
    {
      mistake: "nullptr denetimi yapmadan * kullanmak",
      why: "Boş pointer'a gitmek programı çökertebilir.",
      fix: "if (p != nullptr) ile denetle.",
    },
    {
      mistake: "p = 5 ile *p = 5'i karıştırmak",
      why: "p = ... pointer'ı değiştirir; *p = ... gösterilen nesneyi değiştirir. int* p'ye 5 atamak derlenmez bile.",
      fix: "Nesneyi değiştirmek için *p kullan.",
    },
    {
      mistake: "Adresin sabit olduğunu sanmak",
      why: "Adresler her çalıştırmada değişebilir.",
      fix: "Adresleri hesaplamaya ya da kayda dayanak yapma; yalnız pointer'lar arası ilişkiye güven.",
    },
  ],
  realWorld: [
    "Arama fonksiyonları bulunan nesnenin adresini, bulunamazsa nullptr döndürür.",
    "Bağlı listeler ve ağaçlar gibi veri yapıları birbirini pointer'larla gösteren düğümlerden oluşur.",
    "Gömülü sistemlerde donanım yazmaçlarına belirli adreslerdeki pointer'larla erişilir.",
  ],
  exercises: [
    generator("kolay-pointer", 1, "Kolay", [
      {
        name: "pointer ile yaz",
        make: (r, first) => {
          const a = first ? 40 : int(r, 1, 50);
          const k = first ? 15 : int(r, 2, 20);
          return {
            kind: "predict",
            title: "*p ile değiştirme",
            prompt: "Program sonunda x kaç olur?",
            code: prog([
              `int x = ${a};`,
              "int* p = &x;",
              `*p = *p + ${k};`,
              "*p = *p * 2;",
            ]),
            fields: [
              { key: "x", label: "x", answer: (a + k) * 2, format: "signed" },
            ],
            traps: [
              {
                values: { x: a },
                message: "*p, x'in kendisidir; *p'ye yazmak x'i değiştirir.",
              },
            ],
            hints: ["*p yerine x yazıp oku."],
            solution: [`(${a} + ${k}) × 2 = ${(a + k) * 2}.`],
          };
        },
      },
      {
        name: "işleçlerin anlamı",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "int x = 7; int* p = &x; tanımlarından sonra &x ne verir?",
              a: "x'in adresini",
              w: {
                "7 değerini": "Değeri x ya da *p verir.",
                "p'nin adresini": "p'nin adresi &p'dir.",
                "x'in iki katını": "& burada adres alma işlecidir.",
              },
            },
            {
              p: "int x = 7; int* p = &x; tanımlarından sonra *p ne verir?",
              a: "x'in kendisini (7)",
              w: {
                "x'in adresini":
                  "Adres p'nin kendisidir; *p adresteki nesnedir.",
                "p ile 7'nin çarpımını":
                  "* burada çarpma değil, adresteki nesneye erişimdir.",
                nullptr: "p, x'i gösteriyor.",
              },
            },
            {
              p: "nullptr ne anlama gelir?",
              a: "Hiçbir nesneyi göstermeyen pointer değeri",
              w: {
                "0 değerini tutan int":
                  "nullptr bir sayı değil, pointer değeridir.",
                "Silinmiş değişken":
                  "Değişkenle ilgisi yoktur; pointer'ın boş olduğunu belirtir.",
                "Rastgele bir adres": "Tam tersi: kesin olarak boş.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "& ve *",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["& adresini al, * adrese git."],
            solution: [q.a],
          };
        },
      },
      {
        name: "boş mu",
        make: (r) => {
          const empty = r() < 0.5;
          const v = int(r, 1, 99);
          return output(
            "nullptr denetimi",
            prog([
              `int stok = ${v};`,
              `bool kayitVar = ${!empty};`,
              "int* p = kayitVar ? &stok : nullptr;",
              "if (p != nullptr) {",
              '    std::cout << "Stok: " << *p << "\\n";',
              "} else {",
              '    std::cout << "Kayit yok\\n";',
              "}",
            ]),
            [empty ? "Kayit yok" : `Stok: ${v}`],
            [
              empty
                ? "p boş; denetim sayesinde * kullanılmadan else koluna gidilir."
                : `p, stok'u gösteriyor: *p = ${v}.`,
            ],
            ["p neyle başlatıldı?"],
          );
        },
      },
    ]),
    generator("orta-pointer", 1, "Orta", [
      {
        name: "adresi ver",
        make: (r) => {
          const v = int(r, 1, 90);
          const k = int(r, 2, 9);
          return {
            kind: "fill",
            title: "Pointer'ı başlat",
            prompt: "p, sicaklik değişkenini göstermeli. Boşluğu doldur.",
            code: prog([
              `int sicaklik = ${v};`,
              "int* p = ___;",
              `*p -= ${k};`,
              'std::cout << sicaklik << "\\n";',
            ]),
            accept: [["&sicaklik"]],
            answer: ["&sicaklik"],
            expected: [`${v - k}`],
            traps: [
              {
                blank: 0,
                values: ["sicaklik"],
                message:
                  "Pointer bir adres tutar; int değeri pointer'a atanamaz.",
              },
              {
                blank: 0,
                values: ["*sicaklik"],
                message:
                  "* adresten nesneye gider; adres almak için & gerekir.",
              },
            ],
            hints: ["Adres alma işleci."],
            solution: [`&sicaklik: ${v} − ${k} = ${v - k}.`],
          };
        },
      },
      {
        name: "pointer yer değiştirir",
        make: (r) => {
          const a = int(r, 1, 20);
          const b = int(r, 21, 40);
          const k1 = int(r, 2, 9);
          const k2 = int(r, 2, 9);
          return {
            kind: "predict",
            title: "Önce a, sonra b",
            prompt: "Program sonunda a ve b kaç olur?",
            code: prog([
              `int a = ${a};`,
              `int b = ${b};`,
              "int* p = &a;",
              `*p += ${k1};`,
              "p = &b;",
              `*p += ${k2};`,
            ]),
            fields: [
              { key: "a", label: "a", answer: a + k1, format: "signed" },
              { key: "b", label: "b", answer: b + k2, format: "signed" },
            ],
            traps: [
              {
                values: { a: a + k1 + k2, b },
                message:
                  "p = &b; satırından sonra p, b'yi gösterir; a artık etkilenmez.",
              },
            ],
            hints: ["p = &b pointer'ın kendisini değiştirir."],
            solution: [
              `a = ${a} + ${k1} = ${a + k1}; p b'ye geçer; b = ${b} + ${k2} = ${b + k2}.`,
            ],
          };
        },
      },
      {
        name: "iki pointer bir nesne",
        make: (r) => {
          const v = int(r, 1, 30);
          const k = int(r, 2, 9);
          return output(
            "Aynı nesne, iki yol",
            prog([
              `int n = ${v};`,
              "int* p = &n;",
              "int* q = p;",
              `*q = *q + ${k};`,
              'std::cout << n << " " << *p << " " << (p == q ? "ayni" : "farkli") << "\\n";',
            ]),
            [`${v + k} ${v + k} ayni`],
            [
              "q = p adresi kopyalar; iki pointer da n'i gösterir. *q ile yapılan değişiklik *p ve n'de de görülür.",
            ],
            ["q = p ne kopyalar: adresi mi, nesneyi mi?"],
            [{ output: [`${v} ${v} ayni`], message: "*q, n'in kendisidir." }],
          );
        },
      },
    ]),
    generator("zor-pointer", 1, "Zor", [
      {
        name: "pointer ile takas",
        make: (r) => {
          const a = int(r, 1, 50);
          const b = int(r, 51, 99);
          const fixed = r() < 0.5;
          return output(
            "Takas pointer ile",
            fprog(
              [
                "void takas(int* x, int* y) {",
                ...(fixed
                  ? ["    int t = *x;", "    *x = *y;", "    *y = t;"]
                  : ["    int* t = x;", "    x = y;", "    y = t;"]),
                "}",
              ],
              [
                `int a = ${a};`,
                `int b = ${b};`,
                "takas(&a, &b);",
                'std::cout << a << " " << b << "\\n";',
              ],
            ),
            [fixed ? `${b} ${a}` : `${a} ${b}`],
            [
              fixed
                ? "*x ve *y gösterilen nesnelerdir; a ve b gerçekten yer değiştirir."
                : "Fonksiyon yalnız kendi pointer kopyalarını (x ve y) değiştirir; gösterilen a ve b'ye dokunulmaz.",
            ],
            ["Değişen pointer'lar mı, gösterilen nesneler mi?"],
            [
              {
                output: [fixed ? `${a} ${b}` : `${b} ${a}`],
                message: fixed
                  ? "*x = *y nesneleri değiştirir."
                  : "x = y yalnız yerel pointer kopyasını değiştirir.",
              },
            ],
          );
        },
      },
      {
        name: "bul ya da nullptr",
        make: (r) => {
          const xs = Array.from({ length: 5 }, () => int(r, 10, 60));
          const hit = r() < 0.6;
          const target = hit ? (pick(r, xs) as number) : 99;
          const idx = xs.indexOf(target);
          return output(
            "Arama sonucu pointer",
            fprog(
              [
                "int* bul(int d[], int n, int aranan) {",
                "    for (int i = 0; i < n; i++) {",
                "        if (d[i] == aranan) {",
                "            return &d[i];",
                "        }",
                "    }",
                "    return nullptr;",
                "}",
              ],
              [
                `int d[5] = {${xs.join(", ")}};`,
                `int* p = bul(d, 5, ${target});`,
                "if (p != nullptr) {",
                "    *p = 0;",
                '    std::cout << "bulundu ";',
                "} else {",
                '    std::cout << "yok ";',
                "}",
                'std::cout << d[0] << d[1] << d[2] << d[3] << d[4] << "\\n";',
              ],
            ),
            [
              `${idx >= 0 ? "bulundu" : "yok"} ${xs.map((x, i) => (i === idx ? 0 : x)).join("")}`,
            ],
            [
              idx >= 0
                ? `İlk ${target} elemanının adresi döner; *p = 0 o elemanı sıfırlar.`
                : "Aranan yok; fonksiyon nullptr döndürür ve dizi değişmez.",
            ],
            ["Fonksiyon ilk eşleşmede döner."],
          );
        },
      },
      {
        name: "pointer mı referans mı",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: 'Bir fonksiyon "bulunamadı" durumunu da bildirmeli. Dönüş türü olarak hangisi uygundur?',
              a: "Pointer (bulunamazsa nullptr)",
              w: {
                Referans: 'Referans boş olamaz; "yok" durumunu gösteremez.',
                void: "Hiçbir şey döndürmez.",
                "bool&": "Sonucu değil, başka bir değişkeni gösterir.",
              },
            },
            {
              p: "Fonksiyon parametresi her zaman geçerli bir nesne alacak ve onu değiştirecek. Hangisi daha uygundur?",
              a: "Referans (int& x)",
              w: {
                "Pointer (int* x)":
                  "Çalışır ama nullptr denetimi gerekir; referans bu durumu daha açık ifade eder.",
                "Değerle (int x)": "Çağıranın değişkeni değişmez.",
                "const int& x": "const, değiştirmeyi engeller.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Doğru aracı seç",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Boş olabilmesi gerekiyor mu?"],
            solution: [q.a],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/pointer", "Pointer bildirimleri"),
    ref("language/nullptr", "nullptr"),
  ],
};

/* ================= Ders: Pointer ve diziler ================= */

const ARR_TRACE = prog([
  "int d[4] = {7, 2, 9, 4};",
  "int* p = d;",
  "int* son = d + 4;",
  "int enBuyuk = *p;",
  "while (p != son) {",
  "    if (*p > enBuyuk) {",
  "        enBuyuk = *p;",
  "    }",
  "    p++;",
  "}",
  'std::cout << enBuyuk << "\\n";',
]);

const arrSteps = (): TraceStep[] => {
  const c = ARR_TRACE;
  const d = [7, 2, 9, 4];
  const steps: TraceStep[] = [
    st(
      null,
      {},
      [],
      "Dizide indeks yerine pointer ile gezinilecek. Ölçülen değer p - d: p'nin dizinin başından kaç eleman ileride olduğu.",
    ),
    st(
      at(c, "int* p = d;"),
      { "p-d": "0", "*p": "7" },
      [],
      "Dizi adı ilk elemanın adresine dönüşür: p, d[0]'ı gösterir.",
    ),
    st(
      at(c, "int* son = d + 4;"),
      { "p-d": "0", "son-d": "4" },
      [],
      "son, son elemanın bir ötesini gösterir. Bu adres karşılaştırmada kullanılabilir ama * ile okunamaz.",
    ),
    st(
      at(c, "int enBuyuk = *p;"),
      { "p-d": "0", enBuyuk: "7" },
      [],
      "Başlangıç: ilk eleman.",
    ),
  ];
  let m = 7;
  d.forEach((x, i) => {
    steps.push(
      st(
        at(c, "while (p != son) {"),
        { "p-d": `${i}`, "*p": `${x}`, enBuyuk: `${m}` },
        [],
        `p ≠ son: tur sürer, *p = ${x}.`,
      ),
    );
    if (x > m) {
      steps.push(
        st(
          at(c, "if (*p > enBuyuk) {"),
          { "*p": `${x}`, enBuyuk: `${m}` },
          [],
          `${x} > ${m}: yeni en büyük.`,
        ),
      );
      m = x;
      steps.push(
        st(
          at(c, "enBuyuk = *p;"),
          { "*p": `${x}`, enBuyuk: `${m}` },
          [],
          `enBuyuk = ${m}.`,
        ),
      );
    } else {
      steps.push(
        st(
          at(c, "if (*p > enBuyuk) {"),
          { "*p": `${x}`, enBuyuk: `${m}` },
          [],
          `${x} > ${m} yanlış.`,
        ),
      );
    }
    steps.push(
      st(
        at(c, "p++;"),
        { "p-d": `${i + 1}`, enBuyuk: `${m}` },
        [],
        i === 3
          ? "p, son ile aynı yeri gösterir."
          : `p bir sonraki elemana geçer: adres bir int boyu (4 bayt) ilerler.`,
      ),
    );
  });
  steps.push(
    st(
      null,
      { "p-d": "4", enBuyuk: `${m}` },
      [],
      "p == son: döngü biter. *p burada okunmaz; dizinin dışıdır.",
    ),
  );
  steps.push(
    st(
      at(c, 'std::cout << enBuyuk << "\\n";'),
      { enBuyuk: `${m}` },
      [`${m}`],
      "En büyük eleman 9.",
    ),
  );
  return steps;
};

const pointerDizi: LessonContent = {
  id: "cpp.c09-pointer-dizi",
  topic: "cpp.C09.pointer-dizi",
  why: "Diziler bellekte art arda duran elemanlardır; pointer ise bir adresi tutar. İkisi birlikte, bir diziyi indeks kullanmadan gezmeyi ve fonksiyonlara dizi vermenin gerçekte nasıl çalıştığını anlamayı sağlar. Sınır dışı erişim hatalarının nedenini de buradan görürüz.",
  use: "C kütüphaneleri, ağ paketleri ve dosya tamponları üzerinde çalışan kodlar veriyi pointer ve uzunluk çiftiyle gezer. std::vector ve diğer kapsayıcıların yineleyicileri (iterator) de aynı fikre dayanır.",
  intro: [
    {
      heading: "Diziden pointer'a dönüşüm",
      paragraphs: [
        "Bir dizi adı çoğu ifadede ilk elemanın adresine dönüşür: int* p = d; ile p, d[0]'ı gösterir. Bir diziyi fonksiyona verdiğinde de aslında bu adres gider; bu yüzden fonksiyon dizinin uzunluğunu bilemez ve uzunluk ayrıca verilir.",
      ],
      table: {
        head: ["Adres (temsili)", "Eleman", "Değer"],
        rows: [
          ["0x1000", "d[0]", "7"],
          ["0x1004", "d[1]", "2"],
          ["0x1008", "d[2]", "9"],
          ["0x100C", "d[3]", "4"],
        ],
      },
    },
    {
      heading: "Pointer aritmetiği",
      paragraphs: [
        "p + 1, bir sonraki elemanın adresidir. Adres bir bayt değil, bir eleman boyu ilerler: int 4 bayt ise temsilî 0x1000'den 0x1004'e geçer. *(p + i) ile p[i] aynı şeydir; d[i] yazmak da aslında *(d + i) demektir.",
        "Aynı dizideki iki pointer'ın farkı (son - p) aralarındaki eleman sayısını verir. p++ pointer'ı bir eleman ileri taşır.",
      ],
      code: prog([
        "int d[4] = {7, 2, 9, 4};",
        "int* p = d;",
        'std::cout << *(p + 2) << " " << p[3] << "\\n";',
        "p++;",
        'std::cout << *p << "\\n";',
      ]),
      output: ["9 4", "2"],
    },
    {
      heading: "Sınırlar ve tanımsız davranış",
      paragraphs: [
        "Dizinin son elemanının bir ötesini gösteren pointer (d + 4) hesaplanabilir ve karşılaştırmada kullanılabilir, ama * ile okunamaz. Daha ilerisini hesaplamak ya da sınır dışını okumak tanımsız davranıştır: program yanlış değer okuyabilir, başka bir değişkeni bozabilir ya da çökebilir.",
        "Adım adım izleme, diziyi pointer ile gezip en büyüğü buluyor ve döngünün sınırda nasıl durduğunu gösteriyor.",
      ],
    },
  ],
  details: [
    {
      heading: "Fonksiyona dizi vermek",
      paragraphs: [
        "void yaz(const int d[], int n) ile void yaz(const int* d, int n) aynı anlamdadır. Fonksiyonun içinde sizeof(d), dizinin değil pointer'ın boyutunu verir (x64 Windows'ta 8 bayt, 32 bitlik WebAssembly ortamında 4 bayt). Uzunluk bu yüzden ayrı bir parametredir.",
      ],
      code: fprog(
        [
          "int topla(const int* d, int n) {",
          "    int t = 0;",
          "    for (int i = 0; i < n; i++) {",
          "        t += d[i];",
          "    }",
          "    return t;",
          "}",
        ],
        ["int d[3] = {4, 5, 6};", 'std::cout << topla(d, 3) << "\\n";'],
      ),
      output: ["15"],
    },
    {
      heading: "Sınır dışı örneği",
      paragraphs: [
        "Aşağıdaki döngü <= yüzünden d[4]'ü okur: dizinin dışındadır. Bu parça bilerek hatalıdır ve çalıştırılmaz.",
      ],
      code: [
        "int d[4] = {7, 2, 9, 4};",
        "for (int* p = d; p <= d + 4; p++) {   // HATALI: < olmalı",
        "    std::cout << *p;",
        "}",
      ],
    },
  ],
  trace: {
    code: ARR_TRACE,
    vars: ["p-d", "son-d", "*p", "enBuyuk"],
    steps: arrSteps(),
  },
  terms: [
    {
      tr: "Diziden pointer'a dönüşüm",
      en: "array-to-pointer conversion",
      meaning: "Dizi adının ilk elemanın adresine dönüşmesi.",
    },
    {
      tr: "Pointer aritmetiği",
      en: "pointer arithmetic",
      meaning: "Pointer'a tamsayı ekleyip çıkarma; eleman boyu kadar ilerler.",
    },
    {
      tr: "Sonun bir ötesi",
      en: "one past the end",
      meaning:
        "Son elemandan hemen sonraki adres; karşılaştırılabilir ama okunamaz.",
    },
    {
      tr: "Sınır dışı erişim",
      en: "out-of-bounds access",
      meaning: "Dizinin dışındaki belleği okuma ya da yazma.",
    },
  ],
  mistakes: [
    {
      mistake: "p + 1'in bir bayt ilerlediğini sanmak",
      why: "Pointer aritmetiği eleman boyuyla çalışır.",
      fix: 'p + 1\'i "bir sonraki eleman" diye oku.',
    },
    {
      mistake: "Döngü sınırında <= kullanmak",
      why: "p <= d + n son turda dizinin dışını okur.",
      fix: "p < d + n ya da p != son kullan.",
    },
    {
      mistake: "Fonksiyonda sizeof ile dizi uzunluğu bulmak",
      why: "Parametre olarak gelen dizi bir pointer'dır; sizeof pointer boyutunu verir.",
      fix: "Uzunluğu ayrı parametre olarak ver.",
    },
    {
      mistake: "Farklı dizilerdeki pointer'ları çıkarmak",
      why: "Fark yalnız aynı dizideki pointer'lar için anlamlıdır; aksi tanımsızdır.",
      fix: "Yalnız aynı dizinin elemanlarını karşılaştır.",
    },
  ],
  realWorld: [
    "Ağ kartından gelen paket bir bayt dizisidir; sürücüler başlıkları pointer aritmetiğiyle okur.",
    "Görüntü işleme kodu bir resmin piksellerini tek bir uzun dizi olarak tutar ve satır başlarına pointer ile atlar.",
    "Güvenlik açıklarının önemli bir kısmı sınır dışı yazmadan doğar; bu yüzden modern C++ std::span ve kapsayıcıları önerir.",
  ],
  exercises: [
    generator("kolay-pdizi", 1, "Kolay", [
      {
        name: "kaydırılmış okuma",
        make: (r, first) => {
          const xs = Array.from({ length: 5 }, () => int(r, 1, 99));
          const k = first ? 2 : int(r, 0, 4);
          return {
            kind: "predict",
            title: "*(d + k)",
            prompt: `*(d + ${k}) hangi değeri verir?`,
            code: prog([`int d[5] = {${xs.join(", ")}};`]),
            fields: [
              {
                key: `*(d+${k})`,
                label: `*(d + ${k})`,
                answer: xs[k] as number,
                format: "signed",
              },
            ],
            traps:
              k > 0
                ? [
                    {
                      values: { [`*(d+${k})`]: (xs[0] as number) + k },
                      message:
                        "Önce adres ilerler, sonra o adresteki eleman okunur; ilk elemana k eklenmez.",
                    },
                  ]
                : [],
            hints: ["*(d + k), d[k] ile aynıdır."],
            solution: [`*(d + ${k}) = d[${k}] = ${xs[k]}.`],
          };
        },
      },
      {
        name: "pointer ile yazdır",
        make: (r) => {
          const n = int(r, 3, 5);
          const xs = Array.from({ length: n }, () => int(r, 1, 9));
          return output(
            "Pointer ile gezinti",
            prog([
              `int d[${n}] = {${xs.join(", ")}};`,
              `for (int* p = d; p != d + ${n}; p++) {`,
              '    std::cout << *p << " ";',
              "}",
              'std::cout << "\\n";',
            ]),
            [`${xs.join(" ")} `],
            [
              `p ilk elemandan başlar, her turda bir ilerler ve d + ${n} (sonun bir ötesi) ile karşılaşınca durur.`,
            ],
            ["p++ bir sonraki elemana geçer."],
          );
        },
      },
      {
        name: "kavram",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "int d[3]; int* p = d; satırından sonra p neyi gösterir?",
              a: "d[0]'ı",
              w: {
                "Dizinin tamamının bir kopyasını":
                  "Kopya yapılmaz; yalnız adres alınır.",
                "d[3]'ü": "d[3] dizinin dışıdır.",
                "Hiçbir şeyi": "Dizi adı ilk elemanın adresine dönüşür.",
              },
            },
            {
              p: "int 4 bayt ve p temsilî 0x1000 adresindeki bir int'i gösteriyorsa p + 1 hangi adrestir?",
              a: "0x1004 (temsili)",
              w: {
                "0x1001": "Pointer aritmetiği eleman boyuyla ilerler.",
                "0x1008": "Bu p + 2'dir.",
                "0x1000": "p + 1 bir eleman ileridir.",
              },
            },
            {
              p: "d[i] ifadesi neye eşittir?",
              a: "*(d + i)",
              w: {
                "*d + i": "Önce d[0] okunur, sonra i eklenir; farklıdır.",
                "&d + i": "& adres alır; eleman okumaz.",
                "d * i": "Çarpma anlamsızdır.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Dizi ve pointer",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Dizi adı ilk elemanın adresidir."],
            solution: [q.a],
          };
        },
      },
    ]),
    generator("orta-pdizi", 1, "Orta", [
      {
        name: "uzaklık",
        make: (r) => {
          const a = int(r, 1, 3);
          const b = int(r, 1, 3);
          return {
            kind: "predict",
            title: "p - d",
            prompt: "Program sonunda p - d kaç olur?",
            code: prog([
              "int d[8] = {0};",
              "int* p = d;",
              `p += ${a};`,
              "p++;",
              `p = p + ${b};`,
              "p--;",
            ]),
            fields: [
              { key: "p-d", label: "p - d", answer: a + b, format: "signed" },
            ],
            traps: [
              {
                values: { "p-d": (a + b) * 4 },
                message: "Pointer farkı bayt değil eleman sayısıdır.",
              },
            ],
            hints: ["Her adımda p kaç eleman ileride?"],
            solution: [`0 → ${a} → ${a + 1} → ${a + 1 + b} → ${a + b}.`],
          };
        },
      },
      {
        name: "indeksi yaz",
        make: (r) => {
          const xs = Array.from({ length: 5 }, () => int(r, 10, 99));
          const k = int(r, 1, 4);
          return {
            kind: "fill",
            title: "Pointer ile eleman",
            prompt: `d[${k}] elemanını pointer aritmetiğiyle yazdır.`,
            code: prog([
              `int d[5] = {${xs.join(", ")}};`,
              'std::cout << *(d + ___) << "\\n";',
            ]),
            accept: [[`${k}`]],
            answer: [`${k}`],
            expected: [`${xs[k]}`],
            traps: [
              {
                blank: 0,
                values: [`${k + 1}`],
                message: "İndeks 0'dan başlar; d + 0 ilk elemandır.",
              },
            ],
            hints: ["*(d + i) = d[i]"],
            solution: [`*(d + ${k}) = ${xs[k]}.`],
          };
        },
      },
      {
        name: "tersten",
        make: (r) => {
          const n = int(r, 3, 5);
          const xs = Array.from({ length: n }, () => int(r, 1, 9));
          return output(
            "Sondan başa",
            prog([
              `int d[${n}] = {${xs.join(", ")}};`,
              `int* p = d + ${n};`,
              "while (p != d) {",
              "    p--;",
              "    std::cout << *p;",
              "}",
              'std::cout << "\\n";',
            ]),
            [[...xs].reverse().join("")],
            [
              `p sonun bir ötesinden başlar; okumadan önce bir geri gider. Böylece hiçbir zaman dizinin dışı okunmaz.`,
            ],
            ["p-- satırı yazdırmadan önce mi sonra mı?"],
            [{ output: [xs.join("")], message: "Döngü sondan başlar." }],
          );
        },
      },
    ]),
    generator("zor-pdizi", 1, "Zor", [
      {
        name: "en küçüğün yeri",
        make: (r) => {
          const xs = Array.from({ length: 6 }, () => int(r, 1, 50));
          const mi = xs.indexOf(Math.min(...xs));
          return output(
            "Pointer farkı ile konum",
            fprog(
              [
                "const int* enKucuk(const int* bas, const int* son) {",
                "    const int* en = bas;",
                "    for (const int* p = bas; p != son; p++) {",
                "        if (*p < *en) {",
                "            en = p;",
                "        }",
                "    }",
                "    return en;",
                "}",
              ],
              [
                `int d[6] = {${xs.join(", ")}};`,
                "const int* e = enKucuk(d, d + 6);",
                'std::cout << *e << " " << (e - d) << "\\n";',
              ],
            ),
            [`${xs[mi]} ${mi}`],
            [
              `Fonksiyon en küçük elemanın adresini döndürür; e - d onun indeksidir: ${mi}. Eşitlikte ilk bulunan korunur.`,
            ],
            ["e - d kaç eleman ileride olduğunu verir."],
          );
        },
      },
      {
        name: "sınır hatası",
        make: (r) => {
          const n = int(r, 3, 8);
          const q = pick<Q>(r, [
            {
              p: `int d[${n}]; için hangi ifade tanımsız davranıştır?`,
              a: `*(d + ${n})`,
              w: {
                [`d + ${n}`]:
                  "Sonun bir ötesini hesaplamak serbesttir; okumak yasaktır.",
                [`*(d + ${n - 1})`]: "Son elemandır; geçerlidir.",
                [`d + ${n} == d + ${n}`]: "Karşılaştırma geçerlidir.",
              },
            },
            {
              p: `for (int* p = d; p <= d + ${n}; p++) döngüsünde (d, ${n} elemanlı) sorun nedir?`,
              a: `Son turda p = d + ${n} okunur: dizinin dışı`,
              w: {
                "Sorun yok": "<= bir tur fazla döner.",
                "İlk eleman atlanır": "p, d'den başlar; atlanmaz.",
                Derlenmez: "Derlenir; hata çalışma sırasında ortaya çıkar.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Sınırda",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["Sonun bir ötesi hesaplanabilir ama okunamaz."],
            solution: [q.a],
          };
        },
      },
      {
        name: "iki uçtan",
        make: (r) => {
          const n = pick(r, [4, 5, 6]);
          const xs = Array.from({ length: n }, () => int(r, 1, 9));
          const ys = [...xs].reverse();
          return output(
            "Yerinde ters çevirme",
            prog([
              `int d[${n}] = {${xs.join(", ")}};`,
              "int* bas = d;",
              `int* son = d + ${n} - 1;`,
              "while (bas < son) {",
              "    int t = *bas;",
              "    *bas = *son;",
              "    *son = t;",
              "    bas++;",
              "    son--;",
              "}",
              `for (int i = 0; i < ${n}; i++) {`,
              "    std::cout << d[i];",
              "}",
              'std::cout << "\\n";',
            ]),
            [ys.join("")],
            [
              `İki pointer uçlardan ortaya yürür ve gösterdikleri elemanları takas eder; bas < son olmadığında durur (${Math.floor(n / 2)} takas).`,
            ],
            ["Her turda uçtaki iki eleman yer değiştirir."],
            [
              {
                output: [xs.join("")],
                message: "*bas ve *son gerçek elemanlardır; dizi değişir.",
              },
            ],
          );
        },
      },
    ]),
  ],
  sources: [
    ref(
      "language/operator_arithmetic",
      "Aritmetik işleçler (pointer aritmetiği)",
    ),
  ],
};

/* ================= Ders: const doğruluğu ================= */

const CONST_TRACE = fprog(
  [
    "int toplam(const int* d, int n) {",
    "    int t = 0;",
    "    for (int i = 0; i < n; i++) {",
    "        t += d[i];",
    "    }",
    "    return t;",
    "}",
  ],
  [
    "const int adet = 3;",
    "int notlar[adet] = {70, 85, 60};",
    "int sonuc = toplam(notlar, adet);",
    'std::cout << sonuc << "\\n";',
  ],
);

const constSteps = (): TraceStep[] => {
  const c = CONST_TRACE;
  const xs = [70, 85, 60];
  const steps: TraceStep[] = [
    st(
      null,
      {},
      [],
      "toplam fonksiyonu diziyi const int* olarak alır: okuyabilir, değiştiremez.",
    ),
    st(
      at(c, "const int adet = 3;"),
      { adet: "3" },
      [],
      "adet değiştirilemez bir sabittir; dizi boyutu olarak kullanılabilir.",
    ),
    st(
      at(c, "int notlar[adet] = {70, 85, 60};"),
      { adet: "3", "notlar[0]": "70" },
      [],
      "Üç notluk dizi.",
    ),
    st(
      null,
      {},
      [],
      "toplam(notlar, adet) çağrılır. d, notlar[0]'ın adresini alır; d[i] = 0 gibi bir yazma derlenmezdi.",
    ),
    st(at(c, "int t = 0;"), { t: "0" }, [], "Yerel toplam."),
  ];
  let t = 0;
  xs.forEach((x, i) => {
    steps.push(
      st(
        at(c, "for (int i = 0; i < n; i++) {"),
        { i: `${i}`, t: `${t}` },
        [],
        `i = ${i} < 3.`,
      ),
    );
    t += x;
    steps.push(
      st(
        at(c, "t += d[i];"),
        { i: `${i}`, "d[i]": `${x}`, t: `${t}` },
        [],
        `d[${i}] yalnız okunur: t = ${t}.`,
      ),
    );
  });
  steps.push(st(null, { t: `${t}` }, [], "i = 3: döngü biter."));
  steps.push(
    st(
      at(c, "return t;"),
      { t: `${t}` },
      [],
      "Toplam döner; dizi hiç değişmedi.",
    ),
  );
  steps.push(
    st(
      at(c, "int sonuc = toplam(notlar, adet);"),
      { sonuc: `${t}` },
      [],
      "Sonuç main'e geldi.",
    ),
  );
  steps.push(
    st(
      at(c, 'std::cout << sonuc << "\\n";'),
      { sonuc: `${t}` },
      [`${t}`],
      "70 + 85 + 60 = 215.",
    ),
  );
  return steps;
};

const constDogrulugu: LessonContent = {
  id: "cpp.c09-const-dogrulugu",
  topic: "cpp.C09.const-dogrulugu",
  why: 'Referans ve pointer, bir nesneyi başka bir yerden değiştirmeyi sağlar; bu güçlüdür ama tehlikelidir. const, "bu nesne buradan değiştirilmeyecek" sözünü derleyiciye verir. Derleyici bu sözü denetler, yanlışlıkla yapılan yazmaları derleme sırasında yakalar ve kodu okuyana niyeti gösterir.',
  use: "Bir raporu yazdıran fonksiyonun verileri bozmadığını güvenceye almak, sabit oranları (KDV oranı gibi) korumak ve büyük nesneleri const referansla güvenle paylaşmak const ile yapılır.",
  intro: [
    {
      heading: "const nesne",
      paragraphs: [
        "const int kdv = 20; tanımından sonra kdv'ye yeni değer atanamaz; denemek derleme hatasıdır. const nesne tanımlanırken başlatılmak zorundadır.",
      ],
      code: prog([
        "const int kdv = 20;",
        "kdv = 18;",
        'std::cout << kdv << "\\n";',
      ]),
      compileError: true,
    },
    {
      heading: "const'a pointer ve const pointer",
      paragraphs: [
        "const'un yeri önemlidir. Kural: const, solundakine bağlanır; solunda bir şey yoksa sağındakine.",
        "const int* p (ya da int const* p): p'nin gösterdiği int değiştirilemez; ama p başka bir nesneyi gösterebilir. int* const p: p'nin kendisi değiştirilemez (hep aynı nesneyi gösterir); ama gösterilen int değiştirilebilir. const int* const p: ikisi de değiştirilemez.",
      ],
      table: {
        head: ["Tanım", "*p = 5", "p = &baska"],
        rows: [
          ["int* p", "Olur", "Olur"],
          ["const int* p", "Derlenmez", "Olur"],
          ["int* const p", "Olur", "Derlenmez"],
          ["const int* const p", "Derlenmez", "Derlenmez"],
        ],
      },
    },
    {
      heading: "const referans parametre",
      paragraphs: [
        "Yalnız okuyan fonksiyonlar parametrelerini const referans ya da const'a pointer olarak almalıdır. C++ Core Guidelines (Con.3) bunu varsayılan yapmayı önerir: değiştirme gereği yoksa const kullan.",
        "Adım adım izleme, diziyi const int* ile alan ve yalnız okuyan bir toplam fonksiyonunu gösteriyor.",
      ],
    },
  ],
  details: [
    {
      heading: "Derleyici sözü denetler",
      paragraphs: [
        "const'a pointer üzerinden yazmaya çalışmak derlenmez: MSVC C3892 (const değişkene atama yapılamaz) gibi bir hata verir.",
      ],
      code: fprog(
        ["void sifirla(const int* d) {", "    d[0] = 0;", "}"],
        ["int a[2] = {1, 2};", "sifirla(a);", 'std::cout << a[0] << "\\n";'],
      ),
      compileError: true,
    },
    {
      heading: "const olmayan nesne, const yol",
      paragraphs: [
        "const int* p = &x; tanımında x'in kendisi const değildir; yalnız p üzerinden değiştirilemez. x doğrudan değiştirilirse *p yeni değeri gösterir.",
      ],
      code: prog([
        "int x = 5;",
        "const int* p = &x;",
        "x = 9;",
        'std::cout << *p << "\\n";',
      ]),
      output: ["9"],
    },
    {
      heading: "Ters yön yasak",
      paragraphs: [
        "const bir nesnenin adresi const olmayan bir pointer'a verilemez: const int k = 1; int* p = &k; derlenmez. Aksi hâlde p üzerinden const nesne değiştirilebilirdi.",
      ],
      code: prog([
        "const int k = 1;",
        "int* p = &k;",
        'std::cout << *p << "\\n";',
      ]),
      compileError: true,
    },
  ],
  trace: {
    code: CONST_TRACE,
    vars: ["adet", "notlar[0]", "i", "d[i]", "t", "sonuc"],
    steps: constSteps(),
  },
  terms: [
    {
      tr: "const doğruluğu",
      en: "const correctness",
      meaning:
        "Değiştirilmemesi gereken her şeyi const ile işaretleme alışkanlığı.",
    },
    {
      tr: "const'a pointer",
      en: "pointer to const",
      meaning: "Gösterdiği nesneyi değiştiremeyen pointer (const int*).",
    },
    {
      tr: "const pointer",
      en: "const pointer",
      meaning: "Başka nesneye yöneltilemeyen pointer (int* const).",
    },
    {
      tr: "const referans",
      en: "reference to const",
      meaning: "Bağlı olduğu nesneyi değiştiremeyen referans.",
    },
  ],
  mistakes: [
    {
      mistake: "const int* ile int* const'u karıştırmak",
      why: "Biri gösterilen nesneyi, öteki pointer'ın kendisini kilitler.",
      fix: 'Sağdan sola oku: int* const p = "p, const bir pointer, int gösterir".',
    },
    {
      mistake: "Okuyan fonksiyonda const unutmak",
      why: "Fonksiyon const nesnelerle çağrılamaz ve yanlışlıkla yazma yakalanmaz.",
      fix: "Yalnız okunan parametreleri const yap (Con.3).",
    },
    {
      mistake: "const'u const_cast ile kaldırmak",
      why: "Gerçekten const olan bir nesneyi değiştirmek tanımsız davranıştır.",
      fix: "Tasarımı düzelt; değişmesi gereken nesneyi const yapma.",
    },
  ],
  realWorld: [
    "Kütüphane fonksiyonlarının çoğu (ör. std::string::size) const'tur; const nesnelerle de çağrılabilir.",
    "Finans yazılımında oranlar ve kurallar const tanımlanır; yanlışlıkla değiştirilmeleri derleme sırasında yakalanır.",
  ],
  exercises: [
    generator("kolay-const", 1, "Kolay", [
      {
        name: "hangisi derlenmez",
        make: (r, first) => {
          const v = first ? 5 : int(r, 1, 50);
          const q = pick<Q>(r, [
            {
              p: `const int x = ${v}; tanımından sonra hangi satır derlenmez?`,
              a: "x = x + 1;",
              w: {
                "int y = x + 1;": "x yalnız okunuyor; geçerli.",
                "std::cout << x;": "Okumak serbesttir.",
                "const int z = x;": "Kopyalamak serbesttir.",
              },
            },
            {
              p: `int a = ${v}; const int* p = &a; tanımlarından sonra hangi satır derlenmez?`,
              a: "*p = 0;",
              w: {
                "a = 0;": "a'nın kendisi const değildir.",
                "p = nullptr;": "const int* başka adrese yöneltilebilir.",
                "int b = *p;": "Okumak serbesttir.",
              },
            },
            {
              p: `int a = ${v}, b = 1; int* const p = &a; tanımlarından sonra hangi satır derlenmez?`,
              a: "p = &b;",
              w: {
                "*p = 0;": "Gösterilen int const değildir.",
                "a = 2;": "a const değildir.",
                "int c = *p;": "Okumak serbesttir.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "const kuralı",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Satır", q.a, q.w)],
            hints: ["const neyin solunda ya da sağında?"],
            solution: [q.a],
          };
        },
      },
      {
        name: "const ekle",
        make: (r) => {
          const xs = Array.from({ length: 4 }, () => int(r, 1, 30));
          return {
            kind: "fill",
            title: "Yalnız okuyan parametre",
            prompt:
              "yazdir fonksiyonu diziyi yalnız okuyor. Parametrenin gösterdiği elemanların değiştirilemeyeceğini belirt.",
            code: fprog(
              [
                "void yazdir(___ int* d, int n) {",
                "    for (int i = 0; i < n; i++) {",
                '        std::cout << d[i] << " ";',
                "    }",
                '    std::cout << "\\n";',
                "}",
              ],
              [`int d[4] = {${xs.join(", ")}};`, "yazdir(d, 4);"],
            ),
            accept: [["const"]],
            answer: ["const"],
            expected: [`${xs.join(" ")} `],
            traps: [],
            hints: ["Gösterilen int değişmesin."],
            solution: [
              "const int* d: fonksiyon elemanları okuyabilir, değiştiremez.",
            ],
          };
        },
      },
      {
        name: "const yol, değişen nesne",
        make: (r) => {
          const a = int(r, 1, 40);
          const b = int(r, 41, 90);
          return output(
            "const pointer ne görür?",
            prog([
              `int x = ${a};`,
              "const int* p = &x;",
              `x = ${b};`,
              'std::cout << *p << "\\n";',
            ]),
            [`${b}`],
            [
              "x'in kendisi const değil; yalnız p üzerinden değiştirilemez. x değişince *p yeni değeri gösterir.",
            ],
            ["p, x'in kopyasını mı tutar, adresini mi?"],
            [{ output: [`${a}`], message: "p adres tutar; kopya değil." }],
          );
        },
      },
    ]),
    generator("orta-const", 1, "Orta", [
      {
        name: "int* const",
        make: (r) => {
          const a = int(r, 1, 30);
          const k = int(r, 2, 9);
          return {
            kind: "predict",
            title: "Kilitli pointer, serbest nesne",
            prompt: "Program sonunda a kaç olur?",
            code: prog([
              `int a = ${a};`,
              "int* const p = &a;",
              `*p = *p * ${k};`,
              "*p -= 1;",
            ]),
            fields: [
              { key: "a", label: "a", answer: a * k - 1, format: "signed" },
            ],
            traps: [
              {
                values: { a },
                message:
                  "int* const yalnız pointer'ı kilitler; gösterilen int değiştirilebilir.",
              },
            ],
            hints: ["const, * işaretinin sağında: pointer kilitli."],
            solution: [`${a} × ${k} − 1 = ${a * k - 1}.`],
          };
        },
      },
      {
        name: "tanımı oku",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "const int* p tanımını en iyi anlatan hangisi?",
              a: "p, değiştirilemeyen bir int'i gösterir; p başka yere yöneltilebilir",
              w: {
                "p'nin kendisi değiştirilemez": "Bu int* const p'dir.",
                "Hiçbir şey değiştirilemez": "Bu const int* const p'dir.",
                "p yalnız const nesneleri gösterebilir":
                  "const olmayan bir int'in adresi de verilebilir.",
              },
            },
            {
              p: "int* const p tanımını en iyi anlatan hangisi?",
              a: "p hep aynı nesneyi gösterir; o nesne değiştirilebilir",
              w: {
                "Gösterilen int değiştirilemez": "Bu const int* p'dir.",
                "p nullptr olamaz":
                  "const pointer nullptr ile de başlatılabilir.",
                "p ve nesne sabittir": "Bu const int* const p'dir.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "Sağdan sola oku",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Anlam", q.a, q.w)],
            hints: ["const, solundakini kilitler."],
            solution: [q.a],
          };
        },
      },
      {
        name: "const referans",
        make: (r) => {
          const w = pick(r, ["kalem", "defter", "bilgisayar", "masa"]);
          const n = int(r, 2, 5);
          return output(
            "Okuyan fonksiyon",
            fprog(
              [
                "int sesliSay(const std::string& s) {",
                "    int n = 0;",
                "    for (char c : s) {",
                "        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {",
                "            n++;",
                "        }",
                "    }",
                "    return n;",
                "}",
              ],
              [
                `std::string urun = "${w}";`,
                `int toplam = sesliSay(urun) * ${n};`,
                'std::cout << urun << " " << toplam << "\\n";',
              ],
              ["#include <iostream>", "#include <string>"],
            ),
            [`${w} ${[...w].filter((c) => "aeiou".includes(c)).length * n}`],
            [
              `const std::string& metni kopyalamadan alır ve değiştirmeyeceğini söyler. ${w} içinde ${[...w].filter((c) => "aeiou".includes(c)).length} sesli harf var.`,
            ],
            ["Fonksiyon metni değiştiriyor mu?"],
          );
        },
      },
    ]),
    generator("zor-const", 1, "Zor", [
      {
        name: "parametre seç",
        make: (r) => {
          const xs = Array.from({ length: 4 }, () => int(r, 40, 100));
          const avg = xs.reduce((a, b) => a + b, 0) / 4;
          return {
            kind: "fill",
            title: "Doğru parametre",
            prompt:
              "ortalama fonksiyonu diziyi değiştirmeden okumalı. Parametreyi tamamla.",
            code: fprog(
              [
                "double ortalama(___ d, int n) {",
                "    int t = 0;",
                "    for (int i = 0; i < n; i++) {",
                "        t += d[i];",
                "    }",
                "    return static_cast<double>(t) / n;",
                "}",
              ],
              [
                `int d[4] = {${xs.join(", ")}};`,
                'std::cout << ortalama(d, 4) << "\\n";',
              ],
            ),
            accept: [
              ["const int*", "const int *", "int const*", "const int* const"],
            ],
            answer: ["const int*"],
            expected: [`${Number(avg.toPrecision(6))}`],
            traps: [
              {
                blank: 0,
                values: ["int* const"],
                message:
                  "Bu pointer'ı kilitler, elemanları değil; fonksiyon elemanları yine değiştirebilir.",
              },
              {
                blank: 0,
                values: ["int*"],
                message:
                  "Çalışır ama okuma amacını göstermez ve const dizilerle çağrılamaz.",
              },
            ],
            hints: ["Gösterilen int'ler değişmemeli."],
            solution: [`const int* d: ortalama ${Number(avg.toPrecision(6))}.`],
          };
        },
      },
      {
        name: "ters yön",
        make: (r) => {
          const q = pick<Q>(r, [
            {
              p: "const int k = 1; int* p = &k; neden derlenmez?",
              a: "p üzerinden const nesne değiştirilebilirdi; derleyici buna izin vermez",
              w: {
                "k başlatılmamış": "k = 1 ile başlatılmış.",
                "Pointer'lar const nesneleri gösteremez":
                  "const int* p = &k; geçerlidir.",
                "&k geçersiz bir ifade":
                  "Adres alınabilir; sorun hedef pointer türündedir.",
              },
            },
            {
              p: "int x = 3; const int* p = &x; satırları derlenir mi?",
              a: "Evet: const olmayan nesneye const yoldan bakmak serbesttir",
              w: {
                "Hayır: x const değil":
                  "Daha kısıtlı bir yoldan bakmak her zaman serbesttir.",
                "Hayır: & ve const birlikte kullanılamaz":
                  "Birlikte kullanılabilir.",
                "Yalnız uyarı verir": "Tamamen geçerlidir.",
              },
            },
          ]);
          return {
            kind: "choice",
            title: "const dönüşümleri",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["const eklemek serbest, kaldırmak değil."],
            solution: [q.a],
          };
        },
      },
      {
        name: "const yol ve doğrudan değişim",
        make: (r) => {
          const a = int(r, 1, 20);
          const k = int(r, 2, 9);
          return {
            kind: "predict",
            title: "İki yoldan bakış",
            prompt: "Program sonunda okunan kaç olur?",
            code: fprog(
              ["void artir(int& x, int k) {", "    x += k;", "}"],
              [
                `int stok = ${a};`,
                "const int& bak = stok;",
                `artir(stok, ${k});`,
                `artir(stok, ${k});`,
                "int okunan = bak;",
              ],
            ),
            fields: [
              {
                key: "okunan",
                label: "okunan",
                answer: a + 2 * k,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { okunan: a },
                message:
                  "bak bir kopya değil; stok'a const yoldan bakar ve son değeri görür.",
              },
            ],
            hints: ["const referans, nesnenin donmuş bir kopyası değildir."],
            solution: [
              `stok iki kez ${ek(k, "e")} artar: ${a + 2 * k}; bak aynı nesneyi gösterir.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/cv", "cv (const ve volatile) niteleyicileri"),
    core("Con.3", "Varsayılan olarak pointer ve referansı const'a ver"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [referanslar.id]: referanslar,
  [pointerMantigi.id]: pointerMantigi,
  [pointerDizi.id]: pointerDizi,
  [constDogrulugu.id]: constDogrulugu,
};
