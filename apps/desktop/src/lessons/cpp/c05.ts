/**
 * C05 Döngüler (0.7.1C): while ve do-while, for, iç içe döngüler, break ve continue, döngü kalıpları.
 * Örnek programlar ve izleme tabloları MSVC /std:c++20 ile sınanır; izlemede her turun hangi satırdan
 * geçtiği de gerçek çalışmayla karşılaştırılır (tools/egitim/cpp-izleme.mjs). Sonsuz döngü örnekleri
 * yalnız parça olarak gösterilir, çalıştırılmaz.
 */
import type { LessonContent, TraceStep } from "../types.ts";
import { generator, int, pick } from "../types.ts";
import { choice, core, ek, iso, prog, ref } from "./common.ts";

const st = (
  line: number | null,
  vars: Record<string, string>,
  out: string[],
  note: string,
): TraceStep => ({ line, vars, out, note });

/** Çıktı alıştırması gövdesi. */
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

/* ================= Ders: while ve do-while ================= */

const WHILE_TRACE = prog([
  "int stok = 3;",
  "int sevk = 0;",
  "while (stok > 0) {",
  "    stok--;",
  "    sevk++;",
  '    std::cout << "Sevk " << sevk << ", kalan " << stok << "\\n";',
  "}",
  'std::cout << "Depo bos\\n";',
]);

const W1 = ["Sevk 1, kalan 2"];
const W2 = [...W1, "Sevk 2, kalan 1"];
const W3 = [...W2, "Sevk 3, kalan 0"];

const INFINITE: { code: string; ok: boolean; why: string }[] = [
  {
    code: "int i = 0; while (i < 5) { i++; }",
    ok: true,
    why: "i her turda artar ve 5 olunca koşul yanlış olur.",
  },
  {
    code: "int i = 0; while (i < 5) { std::cout << i; }",
    ok: false,
    why: "i hiç değişmez; i < 5 hep doğru kalır.",
  },
  {
    code: "int i = 10; while (i > 0) { i++; }",
    ok: false,
    why: "i artıyor ama koşul i > 0; i sıfıra hiç yaklaşmaz. (İşaretli taşma da tanımsız davranıştır.)",
  },
  {
    code: "int i = 1; while (i != 10) { i += 2; }",
    ok: false,
    why: "i 1, 3, 5, 7, 9, 11... diye gider; 10'a hiç eşit olmaz.",
  },
  {
    code: "int i = 20; while (i > 0) { i -= 3; }",
    ok: true,
    why: "i her turda 3 azalır ve bir noktada 0 ya da altına iner.",
  },
  {
    code: "int i = 0; while (i < 5); { i++; }",
    ok: false,
    why: "while satırının sonundaki noktalı virgül boş bir gövde oluşturur; i hiç artmaz.",
  },
];

const whileDoWhile: LessonContent = {
  id: "cpp.c05-while-dowhile",
  topic: "cpp.C05.while-dowhile",
  why: "Aynı işi defalarca yazmak yerine bir kez yazıp bir koşul sağlandıkça tekrarlatmak programlamanın en güçlü araçlarından biridir. while ve do-while, kaç kez döneceği önceden bilinmeyen tekrarlar içindir.",
  use: "Depo boşalana kadar sevkiyat, kullanıcı geçerli bir değer girene kadar yeniden sorma, doğru tahmin yapılana kadar oyun, makine kapanana kadar ölçüm alma gibi işler while ve do-while ile yazılır.",
  intro: [
    {
      heading: "while: koşul doğru oldukça",
      paragraphs: [
        "while (koşul) { gövde } yapısında önce koşul denetlenir. Doğruysa gövde bir kez çalışır ve program yeniden koşula döner. Koşul yanlış olduğu anda döngü biter ve program döngüden sonraki satırla devam eder. Gövdenin her çalışmasına bir tur (iteration) denir.",
        "Koşul ilk denetimde yanlışsa gövde hiç çalışmaz.",
      ],
      code: prog([
        "int sayac = 3;",
        "while (sayac > 0) {",
        '    std::cout << sayac << "\\n";',
        "    sayac--;",
        "}",
        'std::cout << "Basla!\\n";',
      ]),
      output: ["3", "2", "1", "Basla!"],
    },
    {
      heading: "Bir döngünün dört parçası",
      paragraphs: [
        "Doğru çalışan bir döngüde dört parça vardır. Başlangıç: döngüden önce değişkene ilk değer verilir (sayac = 3). Koşul: her turdan önce sorulan soru (sayac > 0). Gövde: tekrarlanan iş (ekrana yazma). Güncelleme: koşulu sonunda yanlış yapacak değişiklik (sayac--).",
        "Güncelleme unutulursa koşul hep aynı cevabı verir ve döngü hiç bitmez; buna sonsuz döngü (infinite loop) denir.",
      ],
      table: {
        head: [
          "Tur",
          "sayac (tur başı)",
          "sayac > 0 ?",
          "Ekran",
          "sayac (tur sonu)",
        ],
        rows: [
          ["1", "3", "Evet", "3", "2"],
          ["2", "2", "Evet", "2", "1"],
          ["3", "1", "Evet", "1", "0"],
          ["–", "0", "Hayır: döngü biter", "Basla!", "0"],
        ],
      },
    },
    {
      heading: "do-while: en az bir kez",
      paragraphs: [
        "do { gövde } while (koşul); yapısında gövde önce çalışır, koşul sonra denetlenir. Bu yüzden gövde koşul baştan yanlış olsa bile en az bir kez çalışır. Satırın sonundaki noktalı virgül zorunludur.",
        'Kullanıcıdan bir değer isteyip geçersizse yeniden sormak gibi "önce yap, sonra karar ver" işleri için uygundur.',
      ],
      code: prog([
        "int x = 10;",
        "do {",
        '    std::cout << x << "\\n";',
        "    x++;",
        "} while (x < 5);",
      ]),
      output: ["10"],
    },
    {
      heading: "Girdi doğrulama döngüsü",
      paragraphs: [
        "Aşağıdaki program 0 ile 100 arasında bir not girilene kadar yeniden sorar. Klavyeden sırayla 120, -5 ve 75 girildiğini varsayalım.",
      ],
      code: prog([
        "int puan = 0;",
        "do {",
        '    std::cout << "Not gir (0-100)\\n";',
        "    std::cin >> puan;",
        "} while (puan < 0 || puan > 100);",
        'std::cout << "Kabul: " << puan << "\\n";',
      ]),
      input: ["120", "-5", "75"],
      output: [
        "Not gir (0-100)",
        "Not gir (0-100)",
        "Not gir (0-100)",
        "Kabul: 75",
      ],
    },
  ],
  details: [
    {
      heading: "Sonsuz döngünün nedenleri",
      paragraphs: [
        "1) Güncelleme yok: değişken hiç değişmez. 2) Güncelleme yanlış yönde: koşul i > 0 iken i artırılır. 3) Sınır atlanır: i += 2 ile 1'den başlayıp i != 10 sorulursa i hiçbir zaman tam 10 olmaz. 4) while satırının sonunda noktalı virgül: while (i < 5); boş bir gövdeyi sonsuza dek tekrarlar.",
        "Bu yüzden koşullarda != yerine < ya da > kullanmak daha güvenlidir. Aşağıdaki parçalar bilerek hatalıdır ve çalıştırılmaz.",
      ],
      code: [
        "int i = 0;",
        "while (i < 5) {          // HATALI: i hiç artmıyor",
        "    std::cout << i;",
        "}",
        "",
        "int k = 1;",
        "while (k != 10) {        // HATALI: k 9'dan 11'e atlar",
        "    k += 2;",
        "}",
      ],
    },
    {
      heading: "Bilinçli sonsuz döngü",
      paragraphs: [
        "Bazen döngünün nerede biteceği gövdenin ortasında belli olur. Böyle durumlarda while (true) yazılır ve döngü içeriden break ile bitirilir (break ve continue dersinde). Gömülü cihazların ana döngüsü de çoğu zaman bilinçli bir sonsuz döngüdür.",
      ],
    },
    {
      heading: "Basamak işlemleri",
      paragraphs: [
        "while, bir sayının basamaklarını tek tek ayırmak için sık kullanılır: n % 10 son basamağı verir, n /= 10 son basamağı atar. n sıfır olunca döngü biter.",
      ],
      code: prog([
        "int n = 4075;",
        "int toplam = 0;",
        "while (n > 0) {",
        "    toplam += n % 10;",
        "    n /= 10;",
        "}",
        'std::cout << toplam << "\\n";',
      ]),
      output: ["16"],
    },
  ],
  trace: {
    code: WHILE_TRACE,
    vars: ["stok", "sevk"],
    steps: [
      st(null, {}, [], "Depoda 3 kutu var; her turda bir kutu sevk edilecek."),
      st(3, { stok: "3" }, [], "Başlangıç: stok = 3."),
      st(4, { stok: "3", sevk: "0" }, [], "Başlangıç: sevk = 0."),
      st(
        5,
        { stok: "3", sevk: "0" },
        [],
        "1. tur başı: stok > 0 → 3 > 0 doğru. Gövdeye girilir.",
      ),
      st(6, { stok: "2", sevk: "0" }, [], "stok-- : 3 → 2."),
      st(7, { stok: "2", sevk: "1" }, [], "sevk++ : 0 → 1."),
      st(
        8,
        { stok: "2", sevk: "1" },
        W1,
        "Ekrana bu turun bilgisi yazılır. Gövde bitti; koşula geri dönülür.",
      ),
      st(
        5,
        { stok: "2", sevk: "1" },
        W1,
        "2. tur başı: 2 > 0 doğru. Döngü sürer.",
      ),
      st(6, { stok: "1", sevk: "1" }, W1, "stok: 2 → 1."),
      st(7, { stok: "1", sevk: "2" }, W1, "sevk: 1 → 2."),
      st(8, { stok: "1", sevk: "2" }, W2, "İkinci satır yazılır."),
      st(5, { stok: "1", sevk: "2" }, W2, "3. tur başı: 1 > 0 doğru."),
      st(6, { stok: "0", sevk: "2" }, W2, "stok: 1 → 0."),
      st(7, { stok: "0", sevk: "3" }, W2, "sevk: 2 → 3."),
      st(8, { stok: "0", sevk: "3" }, W3, "Üçüncü satır yazılır."),
      st(
        5,
        { stok: "0", sevk: "3" },
        W3,
        "Koşul yeniden denetlenir: 0 > 0 yanlış. Döngü biter; gövde bir daha çalışmaz.",
      ),
      st(
        10,
        { stok: "0", sevk: "3" },
        [...W3, "Depo bos"],
        "Döngüden sonraki satır çalışır. Gövde tam 3 kez çalıştı.",
      ),
    ],
  },
  terms: [
    {
      tr: "Döngü",
      en: "loop",
      meaning: "Bir koşul sağlandıkça tekrarlanan kod bloğu.",
    },
    {
      tr: "Tur",
      en: "iteration",
      meaning: "Döngü gövdesinin bir kez çalışması.",
    },
    {
      tr: "Döngü koşulu",
      en: "loop condition",
      meaning: "Her turdan önce (do-while'da sonra) denetlenen bool ifade.",
    },
    {
      tr: "Sonsuz döngü",
      en: "infinite loop",
      meaning: "Koşulu hiç yanlış olmayan, kendiliğinden bitmeyen döngü.",
    },
    {
      tr: "Sonda denetimli döngü",
      en: "do-while loop",
      meaning:
        "Gövdeyi önce çalıştırıp koşulu sonra soran döngü; en az bir tur döner.",
    },
  ],
  mistakes: [
    {
      mistake: "Güncellemeyi unutmak",
      why: "Koşuldaki değişken gövdede değişmezse koşul hep doğru kalır ve program takılır.",
      fix: 'Her döngüde "koşulu sonunda yanlış yapacak satır hangisi?" sorusunu cevapla.',
    },
    {
      mistake: "while satırına noktalı virgül koymak",
      why: "while (i < 5); boş bir gövdedir; asıl blok döngünün parçası olmaz.",
      fix: "while satırını doğrudan { ile bitir.",
    },
    {
      mistake: "do-while'ın sonundaki noktalı virgülü unutmak",
      why: "} while (kosul) satırı noktalı virgül olmadan derlenmez.",
      fix: "} while (kosul); yaz.",
    },
    {
      mistake: "Koşulda != ile sınır beklemek",
      why: "Adım sınırı tam tutturmazsa değişken sınırı atlar ve döngü bitmez.",
      fix: "Sınırı < ya da > ile denetle.",
    },
  ],
  realWorld: [
    "Bankamatik yazılımı, kullanıcı doğru şifreyi girene ya da hak bitene kadar şifre sormayı sürdürür.",
    "Bir depo yönetim programı, stok sıfıra inene kadar sevkiyat kaydı oluşturur.",
    "Ölçüm cihazları, kapatılana kadar belirli aralıklarla sıcaklık okuyan bir döngü çalıştırır.",
  ],
  exercises: [
    generator("kolay-while", 1, "Kolay", [
      {
        name: "geri sayım",
        make: (r, first) => {
          const n = first ? 7 : int(r, 5, 15);
          const k = first ? 3 : int(r, 2, 4);
          const vals: number[] = [];
          for (let x = n; x > 0; x -= k) vals.push(x);
          return output(
            "Adımlı geri sayım",
            prog([
              `int n = ${n};`,
              "while (n > 0) {",
              '    std::cout << n << "\\n";',
              `    n -= ${k};`,
              "}",
            ]),
            vals.map(String),
            [
              `n sırasıyla ${vals.join(", ")} değerlerini alırken koşul doğrudur ve her biri yazılır.`,
              `Son yazılan ${vals.at(-1)}; sonra n = ${(vals.at(-1) as number) - k} olur, ${(vals.at(-1) as number) - k} > 0 yanlıştır ve döngü biter.`,
            ],
            ["Her turda önce koşula bak, sonra yaz, sonra n'yi azalt."],
            [
              {
                output: [...vals, (vals.at(-1) as number) - k].map(String),
                message:
                  "Koşul her turun başında denetlenir; n sıfır ya da eksi olduğunda gövde bir daha çalışmaz.",
              },
            ],
          );
        },
      },
      {
        name: "tur sayısı",
        make: (r) => {
          const a = int(r, 0, 10);
          const b = a + int(r, 8, 30);
          const k = int(r, 2, 5);
          let x = a;
          let c = 0;
          while (x < b) {
            x += k;
            c++;
          }
          return {
            kind: "predict",
            title: "Kaç tur döner?",
            prompt: "Döngü bittiğinde sayac ve x kaç olur?",
            code: prog([
              `int x = ${a};`,
              "int sayac = 0;",
              `while (x < ${b}) {`,
              `    x += ${k};`,
              "    sayac++;",
              "}",
            ]),
            fields: [
              { key: "sayac", label: "sayac", answer: c, format: "signed" },
              { key: "x", label: "x", answer: x, format: "signed" },
            ],
            traps: [
              {
                values: { sayac: c - 1 },
                message: `Son tur da sayılır: x = ${x - k} iken ${x - k} < ${b} doğrudur ve bir tur daha döner.`,
              },
              {
                values: { x: b },
                message: `x ${k}'şer artar; tam ${b} değerine uğramayabilir. Döngü x ilk kez ${b} ya da üstüne çıktığında biter.`,
              },
            ],
            hints: ["x'in her turdan sonraki değerini sırayla yaz."],
            solution: [
              `x: ${Array.from({ length: c + 1 }, (_, i) => a + i * k).join(" → ")}.`,
              `${x} < ${b} yanlış olduğunda döngü biter. Gövde ${c} kez çalıştı.`,
            ],
          };
        },
      },
      {
        name: "sonsuz döngü",
        make: (r) => {
          const good = pick(
            r,
            INFINITE.filter((x) => x.ok),
          );
          const bad = INFINITE.filter((x) => !x.ok)
            .sort(() => r() - 0.5)
            .slice(0, 3);
          return {
            kind: "choice",
            title: "Hangisi biter?",
            prompt: "Aşağıdaki döngülerden hangisi kendiliğinden biter?",
            code: [],
            questions: [
              choice(
                r,
                "Biten döngü",
                good.code,
                Object.fromEntries(bad.map((b) => [b.code, b.why])),
              ),
            ],
            hints: [
              "Her seçenekte koşuldaki değişken koşulu yanlış yapacak yönde değişiyor mu?",
            ],
            solution: [`${good.code}: ${good.why}`],
          };
        },
      },
    ]),
    generator("orta-dowhile", 1, "Orta", [
      {
        name: "en az bir kez",
        make: (r, first) => {
          const lim = first ? 5 : int(r, 3, 8);
          const x0 = first
            ? 10
            : pick(r, [lim + int(r, 0, 5), lim - int(r, 1, 3)]);
          const vals: number[] = [];
          let x = x0;
          do {
            vals.push(x);
            x++;
          } while (x < lim);
          return output(
            "do-while kaç kez?",
            prog([
              `int x = ${x0};`,
              "do {",
              '    std::cout << x << "\\n";',
              "    x++;",
              `} while (x < ${lim});`,
            ]),
            vals.map(String),
            [
              x0 >= lim
                ? `Gövde koşuldan önce çalışır: ${x0} yazılır. Sonra x = ${x0 + 1} ve ${x0 + 1} < ${lim} yanlış; döngü biter.`
                : `x ${vals.join(", ")} değerlerini yazar; x = ${lim} olunca ${lim} < ${lim} yanlış olur.`,
              "do-while gövdesi koşul ne olursa olsun en az bir kez çalışır.",
            ],
            ["Koşul gövdeden sonra denetlenir."],
          );
        },
      },
      {
        name: "girdi doğrulama",
        make: (r) => {
          const lo = pick(r, [0, 1]);
          const hi = pick(r, [10, 100]);
          const bad = Array.from({ length: int(r, 1, 3) }, () =>
            pick(r, [lo - int(r, 1, 20), hi + int(r, 1, 50)]),
          );
          const good = int(r, lo, hi);
          const input = [...bad, good].map(String);
          return output(
            "Geçerli değer bekle",
            prog([
              "int deger = 0;",
              "do {",
              '    std::cout << "Deger gir\\n";',
              "    std::cin >> deger;",
              `} while (deger < ${lo} || deger > ${hi});`,
              'std::cout << "Kabul: " << deger << "\\n";',
            ]),
            [...input.map(() => "Deger gir"), `Kabul: ${good}`],
            [
              `${bad.join(", ")} aralık dışında olduğu için koşul doğru kalır ve yeniden sorulur.`,
              `${good} girildiğinde koşul yanlış olur. "Deger gir" toplam ${input.length} kez yazılır.`,
            ],
            ["Klavyeden girilenleri yazma; yalnız programın yazdıklarını yaz."],
            [],
            input,
          );
        },
      },
      {
        name: "basamak toplamı",
        make: (r) => {
          const n0 = int(r, 105, 98765);
          const digits = String(n0).split("").map(Number);
          const sum = digits.reduce((a, b) => a + b, 0);
          return {
            kind: "predict",
            title: "Basamakları topla",
            prompt: "Döngü bittiğinde toplam ve n kaç olur?",
            code: prog([
              `int n = ${n0};`,
              "int toplam = 0;",
              "while (n > 0) {",
              "    toplam += n % 10;",
              "    n /= 10;",
              "}",
            ]),
            fields: [
              { key: "toplam", label: "toplam", answer: sum, format: "signed" },
              { key: "n", label: "n", answer: 0, format: "signed" },
            ],
            traps: [
              {
                values: { toplam: sum - (digits[0] as number) },
                message:
                  "Son turda n tek basamaklıdır; n % 10 o basamağı da ekler. n ancak sonra 0 olur.",
              },
            ],
            hints: ["n % 10 son basamağı verir, n /= 10 onu atar."],
            solution: [
              `Eklenen basamaklar sondan başa: ${[...digits].reverse().join(" + ")} = ${sum}.`,
              "n sıfır olduğunda koşul yanlış olur.",
            ],
          };
        },
      },
    ]),
    generator("zor-while", 1, "Zor", [
      {
        name: "sayı tahmini",
        make: (r) => {
          const secret = int(r, 1, 50);
          const guesses: number[] = [];
          let lo = 1;
          let hi = 50;
          while (guesses.length < 4) {
            const g = int(r, lo, hi);
            if (g === secret) break;
            guesses.push(g);
            if (g < secret) lo = g + 1;
            else hi = g - 1;
          }
          guesses.push(secret);
          const out = guesses.map((g) =>
            g < secret ? "Daha buyuk" : g > secret ? "Daha kucuk" : "Bildin",
          );
          return output(
            "Sayı tahmin oyunu",
            prog([
              `int gizli = ${secret};`,
              "int tahmin = 0;",
              "int deneme = 0;",
              "while (tahmin != gizli) {",
              "    std::cin >> tahmin;",
              "    deneme++;",
              "    if (tahmin < gizli) {",
              '        std::cout << "Daha buyuk\\n";',
              "    } else if (tahmin > gizli) {",
              '        std::cout << "Daha kucuk\\n";',
              "    } else {",
              '        std::cout << "Bildin\\n";',
              "    }",
              "}",
              'std::cout << deneme << " denemede\\n";',
            ]),
            [...out, `${guesses.length} denemede`],
            [
              ...guesses.map((g, i) => `${i + 1}. tahmin ${g}: ${out[i]}.`),
              `tahmin == gizli olunca koşul yanlış olur; deneme = ${guesses.length}.`,
            ],
            [
              "Her girdi için önce deneme'yi artır, sonra hangi kolun çalıştığına bak.",
            ],
            [],
            guesses.map(String),
          );
        },
      },
      {
        name: "adım sayısı",
        make: (r) => {
          const n0 = pick(r, [6, 7, 12, 17, 22]);
          let n = n0;
          let k = 0;
          while (n !== 1) {
            n = n % 2 === 0 ? n / 2 : 3 * n + 1;
            k++;
          }
          return {
            kind: "predict",
            title: "Kaç adımda 1'e iner?",
            prompt:
              "Çift sayı ikiye bölünür, tek sayı 3n + 1 olur. Döngü bittiğinde adim kaç olur?",
            code: prog([
              `int n = ${n0};`,
              "int adim = 0;",
              "while (n != 1) {",
              "    if (n % 2 == 0) {",
              "        n /= 2;",
              "    } else {",
              "        n = 3 * n + 1;",
              "    }",
              "    adim++;",
              "}",
            ]),
            fields: [
              { key: "adim", label: "adim", answer: k, format: "signed" },
            ],
            traps: [
              {
                values: { adim: k + 1 },
                message:
                  "n = 1 olduğunda koşul yanlıştır; 1 için ayrıca bir adım sayılmaz.",
              },
            ],
            hints: [
              "n'nin aldığı değerleri bir satıra sırayla yaz ve 1'e kadar say.",
            ],
            solution: [
              `n ${n0} değerinden başlayıp ${k} adımda 1'e iner.`,
              "Bu dizinin her başlangıç için 1'e ulaştığı kanıtlanmamıştır (Collatz sanısı), ama küçük sayılar için denenmiş ve doğrulanmıştır.",
            ],
          };
        },
      },
      {
        name: "biter mi",
        make: (r) => {
          const start = int(r, 0, 5);
          const step = pick(r, [2, 3, 4]);
          const ends = r() < 0.5;
          const turns = int(r, 2, 5);
          const limit = ends ? start + step * turns : start + step * turns + 1;
          const answer = ends ? `${turns} tur` : "Hiç bitmez";
          const wrong: Record<string, string> = {};
          for (const n of [turns - 1, turns + 1, turns])
            if (`${n} tur` !== answer)
              wrong[`${n} tur`] = ends
                ? "Her turdan sonra i'nin değerini yaz ve koşulun yanlış olduğu anı bul."
                : `i ${start}, ${start + step}, ${start + 2 * step}... diye gider; ${limit} değerine hiç eşit olmaz.`;
          if (ends)
            wrong["Hiç bitmez"] =
              `i = ${limit} olduğunda i != ${limit} yanlıştır ve döngü biter.`;
          return {
            kind: "choice",
            title: "Döngü biter mi?",
            prompt: "Döngü gövdesi kaç tur çalışır?",
            code: [
              `int i = ${start};`,
              `while (i != ${limit}) {`,
              `    i += ${step};`,
              "}",
            ],
            questions: [choice(r, "Tur sayısı", answer, wrong)],
            hints: ["i'nin değerlerini yaz: sınıra tam olarak ulaşıyor mu?"],
            solution: ends
              ? [
                  `i: ${Array.from({ length: turns + 1 }, (_, k) => start + step * k).join(", ")}. ${limit} olunca biter; ${turns} tur.`,
                ]
              : [
                  `i ${limit} değerini atlar ve koşul hep doğru kalır.`,
                  "Gerçekte i sonunda int sınırını aşar; işaretli taşma tanımsız davranıştır. Bu yüzden sınır != yerine < ile denetlenmelidir.",
                ],
          };
        },
      },
    ]),
  ],
  labLater: [
    "Bilerek sonsuz bir döngü yazıp programı Ctrl+C ile durdurmayı dene.",
  ],
  sources: [
    ref("language/while", "while döngüsü"),
    ref("language/do", "do-while döngüsü"),
    iso("[stmt.while]", "while deyimi"),
  ],
};

/* ================= Ders: for döngüsü ================= */

const FOR_TRACE = prog([
  "int n = 4;",
  "long long fakt = 1;",
  "for (int i = 1; i <= n; i++) {",
  "    fakt *= i;",
  "}",
  'std::cout << n << "! = " << fakt << "\\n";',
]);

const OFF_BY_ONE: { code: string; why: string }[] = [
  {
    code: "for (int i = 1; i < N; i++)",
    why: "i < N son değeri (N) dışarıda bırakır; ekrana yazılan son sayı bir eksik kalır.",
  },
  {
    code: "for (int i = 0; i <= N; i++)",
    why: "0'dan başlar ve son değer olarak N de yazılır; baştaki 0 fazladır.",
  },
  {
    code: "for (int i = 0; i < N; i++)",
    why: "0'dan başlar ve N değerine ulaşmadan durur; sayı adedi doğru ama her değer bir eksiktir.",
  },
  {
    code: "for (int i = 1; i <= N; i--)",
    why: "i azalır; i <= N hep doğru kalır ve döngü bitmez.",
  },
];

const forDongusu: LessonContent = {
  id: "cpp.c05-for-dongusu",
  topic: "cpp.C05.for-dongusu",
  why: "Kaç tur döneceği baştan belli olan tekrarlar çok yaygındır: 1'den 10'a kadar, 12 ay boyunca, 5 öğrenci için. for döngüsü başlangıç, koşul ve güncellemeyi tek satırda toplayarak bu tür döngüleri daha az hatayla yazar.",
  use: "Çarpım tablosu, faktöriyel, belirli sayıda ölçümün ortalaması, aylık taksit tabloları ve dizilerin elemanlarını dolaşmak for ile yazılır.",
  intro: [
    {
      heading: "for satırının üç bölümü",
      paragraphs: [
        "for (başlangıç; koşul; güncelleme) { gövde } yazımında başlangıç bir kez, döngüye girmeden çalışır. Koşul her turdan önce denetlenir. Güncelleme her turun sonunda, gövdeden sonra çalışır.",
        "for (int i = 1; i <= 3; i++) şöyle okunur: i'yi 1 yap; i 3'ten küçük ya da eşit oldukça gövdeyi çalıştır; her turdan sonra i'yi 1 artır.",
      ],
      code: prog([
        "for (int i = 1; i <= 3; i++) {",
        '    std::cout << "Tur " << i << "\\n";',
        "}",
      ]),
      output: ["Tur 1", "Tur 2", "Tur 3"],
      izleme: {
        vars: ["i"],
        steps: [
          { line: null, vars: {}, out: [], note: "Program başlamadan önce." },
          {
            line: 3,
            vars: { i: "1" },
            out: [],
            note: "Başlangıç bir kez çalışır: i = 1. Koşul: 1 <= 3 doğru → 1. tur.",
          },
          {
            line: 4,
            vars: { i: "1" },
            out: ["Tur 1"],
            note: "Gövde çalışır ve i'nin değerini yazar.",
          },
          {
            line: 3,
            vars: { i: "2" },
            out: ["Tur 1"],
            note: "Güncelleme: i++ → 2. Koşul: 2 <= 3 doğru → 2. tur.",
          },
          {
            line: 4,
            vars: { i: "2" },
            out: ["Tur 1", "Tur 2"],
            note: "Gövde ikinci kez çalışır.",
          },
          {
            line: 3,
            vars: { i: "3" },
            out: ["Tur 1", "Tur 2"],
            note: "Güncelleme: i++ → 3. Koşul: 3 <= 3 doğru → 3. tur (son tur).",
          },
          {
            line: 4,
            vars: { i: "3" },
            out: ["Tur 1", "Tur 2", "Tur 3"],
            note: "Gövde üçüncü kez çalışır.",
          },
          {
            line: 3,
            vars: { i: "4" },
            out: ["Tur 1", "Tur 2", "Tur 3"],
            note: "Güncelleme: i++ → 4. Koşul: 4 <= 3 yanlış: döngü biter ve program sonraki satıra geçer.",
          },
        ],
      },
    },
    {
      heading: "for ile while aynı işi yapar",
      paragraphs: [
        "Her for döngüsü bir while döngüsüne çevrilebilir. for, dört parçayı (başlangıç, koşul, gövde, güncelleme) tek yerde gösterdiği için sayaçlı döngülerde daha okunurdur.",
      ],
      table: {
        head: ["Parça", "for", "while"],
        rows: [
          ["Başlangıç", "int i = 1;", "int i = 1; (döngüden önce)"],
          ["Koşul", "i <= 3;", "while (i <= 3)"],
          ["Gövde", "{ ... }", "{ ... }"],
          ["Güncelleme", "i++", "i++; (gövdenin sonunda)"],
        ],
      },
    },
    {
      heading: "Sayaçlı döngü: çarpım tablosu",
      paragraphs: [
        "Sayaç değişkeni (i) gövdede kullanılabilir. Aşağıdaki program 7'nin çarpım tablosunun ilk 5 satırını yazar.",
      ],
      code: prog([
        "int sayi = 7;",
        "for (int i = 1; i <= 5; i++) {",
        '    std::cout << sayi << " x " << i << " = " << sayi * i << "\\n";',
        "}",
      ]),
      output: [
        "7 x 1 = 7",
        "7 x 2 = 14",
        "7 x 3 = 21",
        "7 x 4 = 28",
        "7 x 5 = 35",
      ],
    },
    {
      heading: "Geriye ve atlayarak saymak",
      paragraphs: [
        "Güncelleme yalnız i++ olmak zorunda değildir: i-- geriye sayar, i += 2 ikişer atlar. Koşulun güncellemeyle uyumlu olması gerekir: geriye sayarken koşul i >= 1 gibi olmalıdır.",
      ],
      code: prog([
        "for (int i = 10; i >= 1; i -= 3) {",
        '    std::cout << i << "\\n";',
        "}",
      ]),
      output: ["10", "7", "4", "1"],
    },
  ],
  details: [
    {
      heading: "Bir eksik / bir fazla hatası",
      paragraphs: [
        "Döngü hatalarının en yaygını sınırın bir eksik ya da bir fazla olmasıdır (off-by-one error). 1'den 10'a kadar saymak için i = 1 ve i <= 10 ya da i = 0 ve i < 10 (değer olarak i + 1) kullanılır; i = 1 ve i < 10 yazılırsa 10 dışarıda kalır.",
        "Emin olmak için küçük bir sınırla (ör. 3) tabloyu elle doldur: ilk ve son turda i kaç?",
      ],
    },
    {
      heading: "Sayaç değişkeninin kapsamı",
      paragraphs: [
        'for satırında tanımlanan i yalnız döngünün içinde vardır. Döngüden sonra i kullanılırsa derleyici "tanımlanmamış ad" hatası verir. Değere döngüden sonra da ihtiyaç varsa değişken döngüden önce tanımlanır.',
      ],
    },
    {
      heading: "Aralık tabanlı for (giriş)",
      paragraphs: [
        "C++11'den beri bir değer listesinin her elemanını sırayla dolaşan kısa bir yazım vardır: for (int x : liste). Sayaç, koşul ve güncelleme yazılmaz; döngü listenin sonunda kendiliğinden biter. Diziler dersinde daha çok kullanılacak.",
      ],
      code: prog(
        [
          "int toplam = 0;",
          "for (int fiyat : {120, 45, 80}) {",
          "    toplam += fiyat;",
          "}",
          'std::cout << toplam << "\\n";',
        ],
        ["#include <initializer_list>", "#include <iostream>"],
      ),
      output: ["245"],
    },
    {
      heading: "Büyük sonuçlar için tür seçimi",
      paragraphs: [
        "Faktöriyel gibi hızlı büyüyen değerler int sınırını kolayca aşar: 13! = 6 227 020 800, 32 bitlik int'e sığmaz ve işaretli taşma tanımsız davranıştır. Bu yüzden izlemede fakt long long tanımlandı; o da 20!'den sonra yetmez.",
      ],
    },
  ],
  trace: {
    code: FOR_TRACE,
    vars: ["n", "fakt", "i"],
    steps: [
      st(null, {}, [], "4! = 1 × 2 × 3 × 4 hesaplanacak."),
      st(3, { n: "4" }, [], "n = 4."),
      st(4, { n: "4", fakt: "1" }, [], "fakt = 1 (çarpmanın etkisiz elemanı)."),
      st(
        5,
        { n: "4", fakt: "1", i: "1" },
        [],
        "Başlangıç: i = 1. Koşul: 1 <= 4 doğru → 1. tur.",
      ),
      st(6, { n: "4", fakt: "1", i: "1" }, [], "fakt *= i → 1 × 1 = 1."),
      st(
        5,
        { n: "4", fakt: "1", i: "2" },
        [],
        "Güncelleme: i++ → 2. Koşul: 2 <= 4 doğru → 2. tur.",
      ),
      st(6, { n: "4", fakt: "2", i: "2" }, [], "fakt = 1 × 2 = 2."),
      st(5, { n: "4", fakt: "2", i: "3" }, [], "i → 3. 3 <= 4 doğru → 3. tur."),
      st(6, { n: "4", fakt: "6", i: "3" }, [], "fakt = 2 × 3 = 6."),
      st(
        5,
        { n: "4", fakt: "6", i: "4" },
        [],
        "i → 4. 4 <= 4 doğru → 4. tur (son tur).",
      ),
      st(6, { n: "4", fakt: "24", i: "4" }, [], "fakt = 6 × 4 = 24."),
      st(
        5,
        { n: "4", fakt: "24", i: "5" },
        [],
        "i → 5. 5 <= 4 yanlış: döngü biter. i bundan sonra kullanılamaz.",
      ),
      st(
        8,
        { n: "4", fakt: "24" },
        ["4! = 24"],
        "Döngüden sonraki satır sonucu yazar. Gövde 4 kez çalıştı.",
      ),
    ],
  },
  terms: [
    {
      tr: "Sayaçlı döngü",
      en: "counting loop",
      meaning: "Bir sayacın başlangıçtan sınıra kadar değiştiği döngü.",
    },
    {
      tr: "Güncelleme ifadesi",
      en: "increment / iteration expression",
      meaning: "for satırında her turdan sonra çalışan ifade (ör. i++).",
    },
    {
      tr: "Bir eksik/fazla hatası",
      en: "off-by-one error",
      meaning: "Döngünün bir tur eksik ya da fazla dönmesi.",
    },
    {
      tr: "Aralık tabanlı for",
      en: "range-based for",
      meaning: "Bir listenin her elemanını sırayla dolaşan for yazımı.",
    },
  ],
  mistakes: [
    {
      mistake: "< ile <= karıştırmak",
      why: "i < 10 ile 10 hiç işlenmez; i <= 10 ile işlenir. Fark tek bir turdur ve kolay gözden kaçar.",
      fix: "İlk ve son turda i'nin değerini yazıp denetle.",
    },
    {
      mistake: "for satırına noktalı virgül koymak",
      why: "for (...); boş bir gövdeyi döndürür; asıl blok döngüden sonra bir kez çalışır.",
      fix: "for satırını doğrudan { ile bitir.",
    },
    {
      mistake: "Güncelleme yönünü ters yazmak",
      why: "Geriye sayarken i++ yazılırsa koşul hep doğru kalabilir.",
      fix: "Koşul ve güncellemenin aynı yöne baktığını denetle.",
    },
    {
      mistake: "Döngü içinde sayacı da değiştirmek",
      why: "Gövdede i'yi değiştirmek tur sayısını öngörülemez yapar.",
      fix: "Sayacı yalnız for satırındaki güncellemeyle değiştir.",
    },
  ],
  realWorld: [
    "Kredi hesaplayıcıları 12 ya da 24 ay için for döngüsüyle taksit tablosu üretir.",
    "Bir okul yazılımı sınıftaki her öğrenci için not ortalamasını for ile hesaplar.",
    "Fabrika raporu, vardiyadaki 8 saatin her biri için üretim miktarını for ile toplar.",
  ],
  exercises: [
    generator("kolay-for", 1, "Kolay", [
      {
        name: "çarpım tablosu",
        make: (r, first) => {
          const n = first ? 7 : int(r, 2, 12);
          const k = first ? 5 : int(r, 3, 6);
          const s = first ? 1 : int(r, 1, 3);
          const rows: string[] = [];
          for (let i = s; i <= k; i++) rows.push(`${n} x ${i} = ${n * i}`);
          return output(
            "Çarpım tablosu",
            prog([
              `int sayi = ${n};`,
              `for (int i = ${s}; i <= ${k}; i++) {`,
              '    std::cout << sayi << " x " << i << " = " << sayi * i << "\\n";',
              "}",
            ]),
            rows,
            [
              `i ${ek(s, "den")} ${ek(k, "e")} kadar (${k} dahil) ${rows.length} değer alır.`,
            ],
            ["İlk turda ve son turda i kaç?"],
            [
              {
                output: rows.slice(0, -1),
                message: `Koşul i <= ${k}; ${k} de dahildir.`,
              },
            ],
          );
        },
      },
      {
        name: "tur sayısı",
        make: (r) => {
          const a = int(r, 0, 5);
          const b = a + int(r, 6, 25);
          const sstep = int(r, 2, 4);
          const eq = r() < 0.5;
          let c = 0;
          for (let i = a; eq ? i <= b : i < b; i += sstep) c++;
          return {
            kind: "predict",
            title: "Gövde kaç kez çalışır?",
            prompt: "Döngü bittiğinde sayac kaç olur?",
            code: prog([
              "int sayac = 0;",
              `for (int i = ${a}; i ${eq ? "<=" : "<"} ${b}; i += ${sstep}) {`,
              "    sayac++;",
              "}",
            ]),
            fields: [
              { key: "sayac", label: "sayac", answer: c, format: "signed" },
            ],
            traps: [
              {
                values: { sayac: c + 1 },
                message:
                  "Koşulun yanlış olduğu son denetimde gövde çalışmaz; o denetim tur sayılmaz.",
              },
              {
                values: { sayac: Math.trunc((b - a) / sstep) },
                message:
                  "Formül yerine i'nin aldığı değerleri tek tek yaz; ilk değer de bir turdur.",
              },
            ],
            hints: ["i'nin aldığı değerleri yaz ve koşulu sağlayanları say."],
            solution: [
              `i: ${Array.from({ length: c }, (_, k) => a + k * sstep).join(", ")} → ${c} tur.`,
              `Sonraki değer ${a + c * sstep}, koşulu sağlamaz.`,
            ],
          };
        },
      },
      {
        name: "çiftlerin toplamı",
        make: (r) => {
          const n = int(r, 5, 20);
          const odd = r() < 0.5;
          let t = 0;
          for (let i = odd ? 1 : 2; i <= n; i += 2) t += i;
          return output(
            "Atlayarak topla",
            prog([
              "int toplam = 0;",
              `for (int i = ${odd ? 1 : 2}; i <= ${n}; i += 2) {`,
              "    toplam += i;",
              "}",
              'std::cout << toplam << "\\n";',
            ]),
            [`${t}`],
            [
              `Toplanan sayılar: ${Array.from({ length: Math.floor((n - (odd ? 1 : 2)) / 2) + 1 }, (_, k) => (odd ? 1 : 2) + 2 * k).join(" + ")} = ${t}.`,
            ],
            ["i ikişer artıyor; hangi sayılar toplama giriyor?"],
          );
        },
      },
    ]),
    generator("orta-for", 1, "Orta", [
      {
        name: "doğru sınır",
        make: (r) => {
          const N = pick(r, [5, 8, 10, 12]);
          const right = `for (int i = 1; i <= ${N}; i++)`;
          const wrong = Object.fromEntries(
            [...OFF_BY_ONE]
              .sort(() => r() - 0.5)
              .slice(0, 3)
              .map((o) => [
                o.code.replaceAll("N", `${N}`),
                o.why.replaceAll("N", `${N}`),
              ]),
          );
          return {
            kind: "choice",
            title: "1'den N'ye kadar",
            prompt: `Gövdede std::cout << i; yazılıyor. Ekrana 1'den ${ek(N, "e")} kadar (ikisi dahil) sayıları yazan for satırı hangisi?`,
            code: [],
            questions: [choice(r, "Doğru satır", right, wrong)],
            hints: ["İlk turda ve son turda i'nin değerini bul."],
            solution: [`${right}: i 1'den başlar ve ${N} de koşulu sağlar.`],
          };
        },
      },
      {
        name: "geri sayım",
        make: (r) => {
          const a = int(r, 8, 20);
          const k = int(r, 2, 4);
          const lo = int(r, 0, 3);
          const vals: number[] = [];
          for (let i = a; i >= lo; i -= k) vals.push(i);
          return output(
            "Geriye say",
            prog([
              `for (int i = ${a}; i >= ${lo}; i -= ${k}) {`,
              '    std::cout << i << "\\n";',
              "}",
            ]),
            vals.map(String),
            [
              `i ${vals.join(", ")} değerlerini alır; ${(vals.at(-1) as number) - k} >= ${lo} yanlış olunca döngü biter.`,
            ],
            [
              "Her turdan sonra i ne kadar azalıyor? Koşulun yanlış olduğu ilk değere kadar yaz.",
            ],
          );
        },
      },
      {
        name: "for satırını tamamla",
        make: (r) => {
          const ctx = pick(r, [
            { v: "ay", n: 12, what: "12 ayın her biri için" },
            { v: "gun", n: 7, what: "haftanın her günü için" },
            { v: "kat", n: 5, what: "binanın 5 katının her biri için" },
          ]);
          const total = (ctx.n * (ctx.n + 1)) / 2;
          return {
            kind: "fill",
            title: "Döngü başlığı",
            prompt: `${ctx.what} döngü 1'den ${ek(ctx.n, "e")} kadar dönmeli. Boşluğa for parantezinin içini yaz (sayaç adı ${ctx.v}).`,
            code: prog([
              "int toplam = 0;",
              "for (___) {",
              `    toplam += ${ctx.v};`,
              "}",
              'std::cout << toplam << "\\n";',
            ]),
            accept: [
              [
                `int ${ctx.v} = 1; ${ctx.v} <= ${ctx.n}; ${ctx.v}++`,
                `int ${ctx.v} = 1; ${ctx.v} <= ${ctx.n}; ++${ctx.v}`,
                `int ${ctx.v} = 1; ${ctx.v} < ${ctx.n + 1}; ${ctx.v}++`,
                `int ${ctx.v} = 1; ${ctx.v} <= ${ctx.n}; ${ctx.v} += 1`,
              ],
            ],
            answer: [`int ${ctx.v} = 1; ${ctx.v} <= ${ctx.n}; ${ctx.v}++`],
            expected: [`${total}`],
            traps: [
              {
                blank: 0,
                values: [`int ${ctx.v} = 1; ${ctx.v} < ${ctx.n}; ${ctx.v}++`],
                message: `< ${ctx.n} ile ${ctx.n} işlenmez; bir tur eksik kalır.`,
              },
              {
                blank: 0,
                values: [`int ${ctx.v} = 0; ${ctx.v} < ${ctx.n}; ${ctx.v}++`],
                message: `0'dan ${ek(ctx.n - 1, "e")} kadar sayar; tur sayısı doğru ama değerler bir eksik.`,
              },
              {
                blank: 0,
                values: [`int ${ctx.v} = 1, ${ctx.v} <= ${ctx.n}, ${ctx.v}++`],
                message:
                  "for parantezindeki üç bölüm virgülle değil noktalı virgülle ayrılır.",
              },
            ],
            hints: ["başlangıç; koşul; güncelleme"],
            solution: [
              `for (int ${ctx.v} = 1; ${ctx.v} <= ${ctx.n}; ${ctx.v}++) toplam'a 1'den ${ek(ctx.n, "e")} kadar her sayıyı ekler: ${total}.`,
            ],
          };
        },
      },
    ]),
    generator("zor-for", 1, "Zor", [
      {
        name: "fibonacci",
        make: (r) => {
          const n = int(r, 5, 12);
          const f = [0, 1];
          while (f.length < n)
            f.push((f.at(-1) as number) + (f.at(-2) as number));
          return output(
            "Fibonacci terimleri",
            prog([
              "int a = 0;",
              "int b = 1;",
              `for (int i = 1; i <= ${n}; i++) {`,
              '    std::cout << a << "\\n";',
              "    int sonraki = a + b;",
              "    a = b;",
              "    b = sonraki;",
              "}",
            ]),
            f.slice(0, n).map(String),
            [
              "Her turda a yazılır; sonra (a, b) çifti (b, a + b) olur.",
              `İlk ${n} terim: ${f.slice(0, n).join(", ")}.`,
            ],
            ["a ve b'nin her turdan sonraki değerlerini bir tabloya yaz."],
            [
              {
                output: f.slice(1, n + 1).map(String),
                message:
                  "İlk turda a = 0 yazılır; güncelleme yazdırmadan sonra yapılır.",
              },
            ],
          );
        },
      },
      {
        name: "asal mı",
        make: (r) => {
          const n = pick(r, [2, 9, 15, 17, 21, 23, 25, 29, 49, 51, 53, 91, 97]);
          let asal = n >= 2;
          for (let d = 2; d * d <= n; d++) if (n % d === 0) asal = false;
          return output(
            "Asal sayı denetimi",
            prog([
              `int n = ${n};`,
              "bool asal = n >= 2;",
              "for (int d = 2; d * d <= n; d++) {",
              "    if (n % d == 0) {",
              "        asal = false;",
              "    }",
              "}",
              'std::cout << n << (asal ? " asal" : " asal degil") << "\\n";',
            ]),
            [`${n}${asal ? " asal" : " asal degil"}`],
            [
              `d, 2'den √${n} civarına kadar denenir (d * d <= n).`,
              asal
                ? `Hiçbir d ${ek(n, "i")} tam bölmez; asal true kalır.`
                : `${n} bir d'ye tam bölünür (ör. ${Array.from({ length: n }, (_, k) => k + 2).find((d) => n % d === 0)}); asal false olur.`,
            ],
            [
              "Bir bölen yeterli: bulunduğunda asal false olur ve bir daha true olmaz.",
            ],
          );
        },
      },
      {
        name: "üs alma",
        make: (r) => {
          const b = int(r, 2, 5);
          const e = int(r, 2, 6);
          return {
            kind: "predict",
            title: "Kuvvet hesapla",
            prompt: "Döngü bittiğinde sonuc kaç olur?",
            code: prog([
              `int taban = ${b};`,
              `int us = ${e};`,
              "int sonuc = 1;",
              "for (int i = 0; i < us; i++) {",
              "    sonuc *= taban;",
              "}",
            ]),
            fields: [
              {
                key: "sonuc",
                label: "sonuc",
                answer: b ** e,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { sonuc: b ** (e - 1) },
                message: `i = 0'dan başlayıp i < ${e} ile ${e} tur döner; bir çarpma eksik.`,
              },
              {
                values: { sonuc: b * e },
                message:
                  "Döngü tabanı üsle çarpmaz; tabanı üs kadar kez kendisiyle çarpar.",
              },
            ],
            hints: ["sonuc her turda tabanla çarpılıyor; kaç tur var?"],
            solution: [
              `${e} tur: sonuc = ${Array(e).fill(b).join(" × ")} = ${b ** e}.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/for", "for döngüsü"),
    ref("language/range-for", "Aralık tabanlı for"),
    core("ES.86", "Sayacı döngü gövdesinde değiştirmekten kaçın (ilgili ilke)"),
  ],
};

/* ================= Ders: İç içe döngüler ================= */

const NEST_TRACE = prog(
  [
    "for (int satir = 1; satir <= 3; satir++) {",
    '    std::string yildizlar = "";',
    "    for (int sutun = 1; sutun <= satir; sutun++) {",
    '        yildizlar += "*";',
    "    }",
    '    std::cout << yildizlar << "\\n";',
    "}",
  ],
  ["#include <iostream>", "#include <string>"],
);

const icIce: LessonContent = {
  id: "cpp.c05-ic-ice-donguler",
  topic: "cpp.C05.ic-ice-donguler",
  why: "Tablolar, ızgaralar ve desenler iki boyutludur: satırlar ve sütunlar. Bir döngünün içine başka bir döngü yazmak, her satır için bütün sütunları dolaşmanın yoludur.",
  use: "Çarpım tablosunun tamamı, sinema salonunun koltuk düzeni, takvim görünümü, matris işlemleri ve ekrana çizilen desenler iç içe döngülerle yazılır.",
  intro: [
    {
      heading: "Dış ve iç döngü",
      paragraphs: [
        "İç içe döngüde (nested loop) dış döngünün her turu için iç döngü baştan sona tamamen çalışır. Dış döngü 3 tur, iç döngü 4 tur dönerse iç gövde toplam 3 × 4 = 12 kez çalışır.",
        "Genellikle dış döngü satırları, iç döngü bir satırdaki sütunları dolaşır. Satır bitince yeni satıra geçmek için iç döngüden sonra \\n yazılır.",
      ],
      code: prog([
        "for (int satir = 1; satir <= 3; satir++) {",
        "    for (int sutun = 1; sutun <= 4; sutun++) {",
        '        std::cout << "#";',
        "    }",
        '    std::cout << "\\n";',
        "}",
      ]),
      output: ["####", "####", "####"],
    },
    {
      heading: "İç döngü dış döngüye bağlı olabilir",
      paragraphs: [
        "İç döngünün sınırı dış döngünün sayacına bağlıysa her satırın uzunluğu farklı olur. sutun <= satir koşuluyla 1., 2., 3. satırlar 1, 2, 3 yıldız içerir: bir üçgen.",
      ],
      code: prog([
        "for (int satir = 1; satir <= 4; satir++) {",
        "    for (int sutun = 1; sutun <= satir; sutun++) {",
        '        std::cout << "*";',
        "    }",
        '    std::cout << "\\n";',
        "}",
      ]),
      output: ["*", "**", "***", "****"],
    },
    {
      heading: "Çarpım tablosu",
      paragraphs: [
        "Sayaçlar gövdede birlikte kullanılabilir. Sayılar arasına boşluk koyup satır sonuna koymamak için iç döngüde küçük bir if kullanıldı.",
      ],
      code: prog([
        "for (int i = 1; i <= 3; i++) {",
        "    for (int j = 1; j <= 3; j++) {",
        "        std::cout << i * j;",
        "        if (j < 3) {",
        '            std::cout << " ";',
        "        }",
        "    }",
        '    std::cout << "\\n";',
        "}",
      ]),
      output: ["1 2 3", "2 4 6", "3 6 9"],
    },
  ],
  details: [
    {
      heading: "Toplam tekrar sayısı",
      paragraphs: [
        "İç sınır sabitse toplam tekrar dış × iç kadardır. İç sınır dış sayaca bağlıysa (sutun <= satir) toplam 1 + 2 + ... + n = n × (n + 1) / 2 olur.",
        "Tekrar sayısı hızla büyür: 1000 × 1000'lik bir ızgara bir milyon tur demektir. İç içe döngü yazarken bu sayıyı tahmin etmek, programın neden yavaşladığını anlamanı sağlar.",
      ],
    },
    {
      heading: "Piramit: boşluk ve yıldız",
      paragraphs: [
        "Ortalanmış bir piramit için her satırda önce boşluk, sonra yıldız yazılır. n satırlık piramidin satir. satırında n - satir boşluk ve 2 × satir - 1 yıldız vardır. Aşağıda boşluklar görünsün diye nokta kullanıldı.",
      ],
      code: prog([
        "int n = 3;",
        "for (int satir = 1; satir <= n; satir++) {",
        "    for (int b = 1; b <= n - satir; b++) {",
        '        std::cout << ".";',
        "    }",
        "    for (int y = 1; y <= 2 * satir - 1; y++) {",
        '        std::cout << "*";',
        "    }",
        '    std::cout << "\\n";',
        "}",
      ]),
      output: ["..*", ".***", "*****"],
    },
    {
      heading: "Sayaç adlarını karıştırmamak",
      paragraphs: [
        "İç döngüde yanlışlıkla dış sayacı artırmak (for (int j = 1; j <= 3; i++)) iç döngüyü sonsuz yapabilir. Anlamlı adlar (satir, sutun) bu hatayı azaltır.",
      ],
    },
  ],
  trace: {
    code: NEST_TRACE,
    vars: ["satir", "sutun", "yildizlar"],
    steps: [
      st(
        null,
        {},
        [],
        "3 satırlık yıldız üçgeni çizilecek. Her satırın yıldızları önce yildizlar adlı metinde biriktirilir, satır bitince tek seferde yazılır.",
      ),
      st(
        4,
        { satir: "1" },
        [],
        "Dış döngü: satir = 1, 1 <= 3 doğru → 1. satır.",
      ),
      st(
        5,
        { satir: "1", yildizlar: '""' },
        [],
        "Her satırın başında boş bir metin oluşturulur.",
      ),
      st(
        6,
        { satir: "1", sutun: "1", yildizlar: '""' },
        [],
        "İç döngü baştan başlar: sutun = 1, 1 <= 1 doğru.",
      ),
      st(
        7,
        { satir: "1", sutun: "1", yildizlar: "*" },
        [],
        "Metnin sonuna bir yıldız eklenir.",
      ),
      st(
        6,
        { satir: "1", sutun: "2", yildizlar: "*" },
        [],
        "sutun → 2. 2 <= 1 yanlış: iç döngü biter (1 tur).",
      ),
      st(
        9,
        { satir: "1", yildizlar: "*" },
        ["*"],
        "Satırın yıldızları ve satır sonu ekrana yazılır.",
      ),
      st(4, { satir: "2" }, ["*"], "satir → 2. 2 <= 3 doğru → 2. satır."),
      st(
        5,
        { satir: "2", yildizlar: '""' },
        ["*"],
        "Yeni satır için yildizlar yeniden boş başlar.",
      ),
      st(
        6,
        { satir: "2", sutun: "1", yildizlar: '""' },
        ["*"],
        "İç döngü baştan başlar: sutun = 1, 1 <= 2 doğru.",
      ),
      st(
        7,
        { satir: "2", sutun: "1", yildizlar: "*" },
        ["*"],
        "Metnin sonuna bir yıldız eklenir.",
      ),
      st(
        6,
        { satir: "2", sutun: "2", yildizlar: "*" },
        ["*"],
        "sutun → 2. 2 <= 2 doğru.",
      ),
      st(
        7,
        { satir: "2", sutun: "2", yildizlar: "**" },
        ["*"],
        "Metnin sonuna bir yıldız eklenir.",
      ),
      st(
        6,
        { satir: "2", sutun: "3", yildizlar: "**" },
        ["*"],
        "sutun → 3. 3 <= 2 yanlış: iç döngü biter (2 tur).",
      ),
      st(
        9,
        { satir: "2", yildizlar: "**" },
        ["*", "**"],
        "Satırın yıldızları ve satır sonu ekrana yazılır.",
      ),
      st(4, { satir: "3" }, ["*", "**"], "satir → 3. 3 <= 3 doğru → 3. satır."),
      st(
        5,
        { satir: "3", yildizlar: '""' },
        ["*", "**"],
        "Yeni satır için yildizlar yeniden boş başlar.",
      ),
      st(
        6,
        { satir: "3", sutun: "1", yildizlar: '""' },
        ["*", "**"],
        "İç döngü baştan başlar: sutun = 1, 1 <= 3 doğru.",
      ),
      st(
        7,
        { satir: "3", sutun: "1", yildizlar: "*" },
        ["*", "**"],
        "Metnin sonuna bir yıldız eklenir.",
      ),
      st(
        6,
        { satir: "3", sutun: "2", yildizlar: "*" },
        ["*", "**"],
        "sutun → 2. 2 <= 3 doğru.",
      ),
      st(
        7,
        { satir: "3", sutun: "2", yildizlar: "**" },
        ["*", "**"],
        "Metnin sonuna bir yıldız eklenir.",
      ),
      st(
        6,
        { satir: "3", sutun: "3", yildizlar: "**" },
        ["*", "**"],
        "sutun → 3. 3 <= 3 doğru.",
      ),
      st(
        7,
        { satir: "3", sutun: "3", yildizlar: "***" },
        ["*", "**"],
        "Metnin sonuna bir yıldız eklenir.",
      ),
      st(
        6,
        { satir: "3", sutun: "4", yildizlar: "***" },
        ["*", "**"],
        "sutun → 4. 4 <= 3 yanlış: iç döngü biter (3 tur).",
      ),
      st(
        9,
        { satir: "3", yildizlar: "***" },
        ["*", "**", "***"],
        "Satırın yıldızları ve satır sonu ekrana yazılır.",
      ),
      st(
        4,
        { satir: "4" },
        ["*", "**", "***"],
        "satir → 4. 4 <= 3 yanlış: dış döngü biter. İç gövde toplam 1 + 2 + 3 = 6 kez çalıştı.",
      ),
    ],
  },
  terms: [
    {
      tr: "İç içe döngü",
      en: "nested loop",
      meaning: "Gövdesinde başka bir döngü bulunan döngü.",
    },
    {
      tr: "Dış döngü",
      en: "outer loop",
      meaning: "İç döngüyü kapsayan döngü; genellikle satırları dolaşır.",
    },
    {
      tr: "İç döngü",
      en: "inner loop",
      meaning: "Dış döngünün her turunda baştan çalışan döngü.",
    },
  ],
  mistakes: [
    {
      mistake: "Satır sonunu iç döngüye koymak",
      why: "\\n iç döngüdeyse her yıldızdan sonra yeni satıra geçilir; desen tek sütun olur.",
      fix: "Satır sonunu iç döngü bittikten sonra, dış döngünün içinde yaz.",
    },
    {
      mistake: "İç döngüde dış sayacı güncellemek",
      why: "for (int j = 1; j <= 3; i++) iç döngüde j hiç değişmez; döngü bitmez.",
      fix: "Her döngünün kendi sayacını güncellediğini denetle.",
    },
    {
      mistake: "İç sayacı dışarıda tanımlayıp sıfırlamamak",
      why: "İç sayaç dış döngüden önce bir kez başlatılırsa ikinci satırda kaldığı yerden devam eder; iç döngü hiç dönmez.",
      fix: "İç sayacı iç for satırında tanımla; her satırda baştan başlar.",
    },
  ],
  realWorld: [
    "Sinema bilet sistemi salonun her sırası (dış) ve her koltuğu (iç) için doluluk bilgisini dolaşır.",
    "Görüntü işleme programları bir resmin her satırındaki her pikseli iç içe döngüyle işler.",
    "Takvim uygulamaları ayı haftalar (dış) ve günler (iç) olarak ekrana çizer.",
  ],
  exercises: [
    generator("kolay-ic-ice", 1, "Kolay", [
      {
        name: "toplam tekrar",
        make: (r, first) => {
          const a = first ? 3 : int(r, 2, 6);
          const b = first ? 4 : int(r, 2, 7);
          return {
            kind: "predict",
            title: "İç gövde kaç kez çalışır?",
            prompt: "Döngüler bittiğinde sayac kaç olur?",
            code: prog([
              "int sayac = 0;",
              `for (int i = 0; i < ${a}; i++) {`,
              `    for (int j = 0; j < ${b}; j++) {`,
              "        sayac++;",
              "    }",
              "}",
            ]),
            fields: [
              { key: "sayac", label: "sayac", answer: a * b, format: "signed" },
            ],
            traps: [
              {
                values: { sayac: a + b },
                message:
                  "İç döngü dış döngünün her turunda baştan çalışır; turlar toplanmaz, çarpılır.",
              },
            ],
            hints: ["Dış döngünün her turunda iç döngü kaç kez döner?"],
            solution: [`Dış ${a} tur × iç ${b} tur = ${a * b}.`],
          };
        },
      },
      {
        name: "dikdörtgen",
        make: (r) => {
          const a = int(r, 2, 4);
          const b = int(r, 2, 6);
          const ch = pick(r, ["#", "*", "+"]);
          return output(
            "Dikdörtgen çiz",
            prog([
              `for (int satir = 1; satir <= ${a}; satir++) {`,
              `    for (int sutun = 1; sutun <= ${b}; sutun++) {`,
              `        std::cout << "${ch}";`,
              "    }",
              '    std::cout << "\\n";',
              "}",
            ]),
            Array(a).fill(ch.repeat(b)),
            [`${a} satır, her satırda ${b} karakter.`],
            [
              "Dış döngü satır sayısını, iç döngü bir satırdaki karakter sayısını belirler.",
            ],
            [
              {
                output: Array(b).fill(ch.repeat(a)),
                message:
                  "Satır sayısını dış döngü (satir) belirler; satırlar ile sütunlar yer değiştirmiş.",
              },
            ],
          );
        },
      },
      {
        name: "küçük çarpım tablosu",
        make: (r) => {
          const n = int(r, 2, 4);
          const m = int(r, 2, 5);
          const rows = Array.from({ length: n }, (_, i) =>
            Array.from({ length: m }, (_, j) => (i + 1) * (j + 1)).join(" "),
          );
          return output(
            "Çarpım tablosu",
            prog([
              `for (int i = 1; i <= ${n}; i++) {`,
              `    for (int j = 1; j <= ${m}; j++) {`,
              "        std::cout << i * j;",
              `        if (j < ${m}) {`,
              '            std::cout << " ";',
              "        }",
              "    }",
              '    std::cout << "\\n";',
              "}",
            ]),
            rows,
            [
              `${n} satır, her satırda ${m} sayı: i. satır i × 1, i × 2, ... değerlerini içerir.`,
            ],
            ["Satır numarası i, sütun numarası j."],
          );
        },
      },
    ]),
    generator("orta-ic-ice", 1, "Orta", [
      {
        name: "ters üçgen",
        make: (r) => {
          const n = int(r, 3, 6);
          const ch = pick(r, ["*", "#"]);
          return output(
            "Ters üçgen",
            prog([
              `for (int satir = ${n}; satir >= 1; satir--) {`,
              "    for (int sutun = 1; sutun <= satir; sutun++) {",
              `        std::cout << "${ch}";`,
              "    }",
              '    std::cout << "\\n";',
              "}",
            ]),
            Array.from({ length: n }, (_, i) => ch.repeat(n - i)),
            [
              `satir ${ek(n, "den")} 1'e iner; her satırda satir kadar karakter yazılır.`,
            ],
            ["İlk satırda satir kaç?"],
            [
              {
                output: Array.from({ length: n }, (_, i) => ch.repeat(i + 1)),
                message: "Dış döngü geriye sayıyor; ilk satır en uzunudur.",
              },
            ],
          );
        },
      },
      {
        name: "sayı üçgeni",
        make: (r) => {
          const n = int(r, 3, 6);
          const useRow = r() < 0.5;
          return output(
            "Sayı üçgeni",
            prog([
              `for (int satir = 1; satir <= ${n}; satir++) {`,
              "    for (int sutun = 1; sutun <= satir; sutun++) {",
              `        std::cout << ${useRow ? "satir" : "sutun"};`,
              "    }",
              '    std::cout << "\\n";',
              "}",
            ]),
            Array.from({ length: n }, (_, i) =>
              useRow
                ? String(i + 1).repeat(i + 1)
                : Array.from({ length: i + 1 }, (_, j) => j + 1).join(""),
            ),
            [
              useRow
                ? "Her satırda satır numarası satir kez yazılır."
                : "Her satırda 1'den satir'a kadar sütun numaraları yazılır.",
            ],
            ["İç gövdede hangi sayaç yazdırılıyor?"],
            [
              {
                output: Array.from({ length: n }, (_, i) =>
                  !useRow
                    ? String(i + 1).repeat(i + 1)
                    : Array.from({ length: i + 1 }, (_, j) => j + 1).join(""),
                ),
                message: `Yazdırılan ${useRow ? "satir" : "sutun"}; diğer sayaçla karıştırma.`,
              },
            ],
          );
        },
      },
      {
        name: "bağımlı tekrar",
        make: (r) => {
          const n = int(r, 3, 9);
          return {
            kind: "predict",
            title: "Üçgen kaç tur?",
            prompt: "Döngüler bittiğinde sayac kaç olur?",
            code: prog([
              "int sayac = 0;",
              `for (int i = 1; i <= ${n}; i++) {`,
              "    for (int j = 1; j <= i; j++) {",
              "        sayac++;",
              "    }",
              "}",
            ]),
            fields: [
              {
                key: "sayac",
                label: "sayac",
                answer: (n * (n + 1)) / 2,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { sayac: n * n },
                message:
                  "İç döngü her seferinde aynı sayıda dönmez; i kaçsa o kadar döner.",
              },
            ],
            hints: ["i = 1'de 1, i = 2'de 2... tur."],
            solution: [`1 + 2 + ... + ${n} = ${(n * (n + 1)) / 2}.`],
          };
        },
      },
    ]),
    generator("zor-ic-ice", 1, "Zor", [
      {
        name: "piramit",
        make: (r) => {
          const n = int(r, 2, 5);
          return output(
            "Noktalı piramit",
            prog([
              `int n = ${n};`,
              "for (int satir = 1; satir <= n; satir++) {",
              "    for (int b = 1; b <= n - satir; b++) {",
              '        std::cout << ".";',
              "    }",
              "    for (int y = 1; y <= 2 * satir - 1; y++) {",
              '        std::cout << "*";',
              "    }",
              '    std::cout << "\\n";',
              "}",
            ]),
            Array.from(
              { length: n },
              (_, i) => ".".repeat(n - i - 1) + "*".repeat(2 * i + 1),
            ),
            [
              `satir. satırda ${n} - satir nokta ve 2 × satir - 1 yıldız vardır.`,
            ],
            [
              "Her satır için önce nokta sayısını, sonra yıldız sayısını hesapla.",
            ],
          );
        },
      },
      {
        name: "toplamı k olan çiftler",
        make: (r) => {
          const n = int(r, 3, 6);
          const k = int(r, 3, 2 * n - 1);
          const pairs: string[] = [];
          for (let i = 1; i <= n; i++)
            for (let j = i; j <= n; j++)
              if (i + j === k) pairs.push(`${i}+${j}`);
          return output(
            "İki zarın toplamı",
            prog([
              `for (int i = 1; i <= ${n}; i++) {`,
              `    for (int j = i; j <= ${n}; j++) {`,
              `        if (i + j == ${k}) {`,
              '            std::cout << i << "+" << j << "\\n";',
              "        }",
              "    }",
              "}",
            ]),
            pairs,
            [
              "İç döngü j = i'den başladığı için her çift bir kez (küçük sayı önde) yazılır.",
              `Toplamı ${k} olan çiftler: ${pairs.join(", ")}.`,
            ],
            ["i = 1 için j'nin hangi değeri toplamı tutturur? Sonra i = 2..."],
          );
        },
      },
      {
        name: "tekrar karşılaştırma",
        make: (r) => {
          const n = pick(r, [10, 20, 100]);
          const right = `${n * n}`;
          return {
            kind: "choice",
            title: "İş yükü",
            prompt: `Dış ve iç döngü 1'den ${ek(n, "e")} kadar dönüyor (iç sınır sabit). İç gövde toplam kaç kez çalışır?`,
            code: [
              `for (int i = 1; i <= ${n}; i++)`,
              `    for (int j = 1; j <= ${n}; j++)`,
              "        islem();",
            ],
            questions: [
              choice(r, "Tekrar sayısı", right, {
                [`${2 * n}`]:
                  "Turlar toplanmaz: dış döngünün her turunda iç döngü baştan sona çalışır.",
                [`${(n * (n + 1)) / 2}`]:
                  "Bu, iç sınır i'ye bağlı olsaydı (j <= i) geçerli olurdu.",
                [`${n}`]: "Bu yalnız dış döngünün tur sayısıdır.",
              }),
            ],
            hints: ["Dış tur sayısı × iç tur sayısı"],
            solution: [`${n} × ${n} = ${n * n}.`],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/for", "for döngüsü"),
    iso("[stmt.for]", "for deyimi"),
  ],
};

/* ================= Ders: break ve continue ================= */

const BC_TRACE = prog([
  "int toplam = 0;",
  "int sayi = 0;",
  "while (true) {",
  "    std::cin >> sayi;",
  "    if (sayi == 0) {",
  "        break;",
  "    }",
  "    if (sayi < 0) {",
  "        continue;",
  "    }",
  "    toplam += sayi;",
  "}",
  'std::cout << "Toplam: " << toplam << "\\n";',
]);

const breakContinue: LessonContent = {
  id: "cpp.c05-break-continue",
  topic: "cpp.C05.break-continue",
  why: "Bazen döngünün bitip bitmeyeceği ya da bir turun atlanması gerektiği gövdenin ortasında anlaşılır: aranan bulundu, geçersiz bir değer geldi. break ve continue bu kararları döngünün içinden vermeyi sağlar.",
  use: 'Listede aranan ürün bulununca aramayı durdurmak, hatalı ölçümleri atlamak, kullanıcı "çıkış" seçince menüden ayrılmak ve 0 girilene kadar veri okumak break ve continue ile yazılır.',
  intro: [
    {
      heading: "break: döngüden çık",
      paragraphs: [
        "break çalıştığı anda içinde bulunduğu döngü hemen biter; program döngüden sonraki satırla devam eder. Gövdenin kalan satırları ve güncelleme çalışmaz.",
      ],
      code: prog([
        "for (int i = 1; i <= 10; i++) {",
        "    if (i == 4) {",
        "        break;",
        "    }",
        '    std::cout << i << "\\n";',
        "}",
        'std::cout << "Bitti\\n";',
      ]),
      output: ["1", "2", "3", "Bitti"],
    },
    {
      heading: "continue: bu turu atla",
      paragraphs: [
        "continue gövdenin kalanını atlar ve bir sonraki tura geçer. for döngüsünde önce güncelleme (i++) çalışır, sonra koşul denetlenir. while döngüsünde doğrudan koşula dönülür.",
      ],
      code: prog([
        "for (int i = 1; i <= 6; i++) {",
        "    if (i % 3 == 0) {",
        "        continue;",
        "    }",
        '    std::cout << i << "\\n";',
        "}",
      ]),
      output: ["1", "2", "4", "5"],
    },
    {
      heading: "Gözcü değerle okuma",
      paragraphs: [
        'Kaç değer geleceği bilinmiyorsa özel bir değer (ör. 0) "veri bitti" anlamına gelir; buna gözcü değer (sentinel) denir. while (true) ile okunur, gözcü gelince break ile çıkılır. Adım adım izleme bu programı 5, -3, 8, 0 girdileriyle gösterir.',
      ],
    },
  ],
  details: [
    {
      heading: "İç içe döngüde break",
      paragraphs: [
        "break yalnız içinde bulunduğu en içteki döngüyü bitirir; dış döngü sürer. İki döngüden birden çıkmak için bir bayrak değişkeni (flag) kullanılır: iç döngüde bulundu = true yapılıp break edilir, dış döngü de bulundu değerine bakıp çıkar.",
      ],
      code: prog([
        "bool bulundu = false;",
        "for (int i = 1; i <= 5 && !bulundu; i++) {",
        "    for (int j = 1; j <= 5; j++) {",
        "        if (i * j == 12) {",
        '            std::cout << i << " x " << j << "\\n";',
        "            bulundu = true;",
        "            break;",
        "        }",
        "    }",
        "}",
      ]),
      output: ["3 x 4"],
    },
    {
      heading: "while içinde continue tuzağı",
      paragraphs: [
        "while döngüsünde güncelleme gövdenin sonundaysa ve continue ondan önce çalışırsa güncelleme atlanır; döngü sonsuza dek aynı değerde kalabilir. Bu yüzden while içinde continue kullanırken güncellemeyi continue'dan önce yap. Aşağıdaki parça bilerek hatalıdır ve çalıştırılmaz.",
      ],
      code: [
        "int i = 0;",
        "while (i < 10) {",
        "    if (i % 2 == 0) {",
        "        continue;      // HATALI: i++ hiç çalışmaz, i 0'da kalır",
        "    }",
        "    i++;",
        "}",
      ],
    },
    {
      heading: "break ve continue ne zaman?",
      paragraphs: [
        'Çok sayıda break ve continue döngünün akışını izlemeyi zorlaştırır. Koşul döngü başında rahatça yazılabiliyorsa onu tercih et; break\'i "aranan bulundu" gibi açık durumlar için sakla.',
      ],
    },
  ],
  trace: {
    code: BC_TRACE,
    input: ["5", "-3", "8", "0"],
    vars: ["toplam", "sayi"],
    steps: [
      st(
        null,
        {},
        [],
        "Klavyeden 5, -3, 8, 0 girilecek. Negatifler atlanacak, 0 gelince okuma bitecek.",
      ),
      st(3, { toplam: "0" }, [], "toplam = 0."),
      st(4, { toplam: "0", sayi: "0" }, [], "sayi = 0."),
      st(
        5,
        { toplam: "0", sayi: "0" },
        [],
        "while (true): koşul hep doğru; döngü yalnız break ile biter.",
      ),
      st(6, { toplam: "0", sayi: "5" }, [], "1. tur: 5 okunur."),
      st(7, { toplam: "0", sayi: "5" }, [], "5 == 0 yanlış; break çalışmaz."),
      st(
        10,
        { toplam: "0", sayi: "5" },
        [],
        "5 < 0 yanlış; continue çalışmaz.",
      ),
      st(
        13,
        { toplam: "5", sayi: "5" },
        [],
        "toplam = 0 + 5 = 5. Tur biter, while satırına dönülür.",
      ),
      st(5, { toplam: "5", sayi: "5" }, [], "2. tur."),
      st(6, { toplam: "5", sayi: "-3" }, [], "-3 okunur."),
      st(7, { toplam: "5", sayi: "-3" }, [], "-3 == 0 yanlış."),
      st(10, { toplam: "5", sayi: "-3" }, [], "-3 < 0 doğru."),
      st(
        11,
        { toplam: "5", sayi: "-3" },
        [],
        "continue: toplama satırı atlanır, doğrudan bir sonraki tura geçilir.",
      ),
      st(5, { toplam: "5", sayi: "-3" }, [], "3. tur. toplam değişmedi."),
      st(6, { toplam: "5", sayi: "8" }, [], "8 okunur."),
      st(7, { toplam: "5", sayi: "8" }, [], "8 == 0 yanlış."),
      st(10, { toplam: "5", sayi: "8" }, [], "8 < 0 yanlış."),
      st(13, { toplam: "13", sayi: "8" }, [], "toplam = 5 + 8 = 13."),
      st(5, { toplam: "13", sayi: "8" }, [], "4. tur."),
      st(6, { toplam: "13", sayi: "0" }, [], "0 okunur: gözcü değer."),
      st(7, { toplam: "13", sayi: "0" }, [], "0 == 0 doğru."),
      st(8, { toplam: "13", sayi: "0" }, [], "break: döngü hemen biter."),
      st(
        15,
        { toplam: "13", sayi: "0" },
        ["Toplam: 13"],
        "Döngüden sonraki satır. -3 atlandığı için toplam 5 + 8 = 13.",
      ),
    ],
  },
  terms: [
    {
      tr: "Döngüden çıkma",
      en: "break statement",
      meaning:
        "İçinde bulunulan en içteki döngüyü (ya da switch'i) hemen bitiren deyim.",
    },
    {
      tr: "Turu atlama",
      en: "continue statement",
      meaning: "Gövdenin kalanını atlayıp bir sonraki tura geçiren deyim.",
    },
    {
      tr: "Gözcü değer",
      en: "sentinel value",
      meaning: "Veri girişinin bittiğini belirten özel değer.",
    },
    {
      tr: "Bayrak değişkeni",
      en: "flag",
      meaning: "Bir durumun gerçekleşip gerçekleşmediğini tutan bool değişken.",
    },
  ],
  mistakes: [
    {
      mistake: "break'in bütün döngülerden çıktığını sanmak",
      why: "break yalnız en içteki döngüyü bitirir; dış döngü sürer.",
      fix: "Dıştan da çıkmak için bir bayrak değişkeni kullan.",
    },
    {
      mistake: "while içinde güncellemeden önce continue",
      why: "Güncelleme atlanır ve döngü aynı değerde sonsuza dek döner.",
      fix: "Güncellemeyi continue'dan önce yap ya da for döngüsü kullan.",
    },
    {
      mistake: "break ile continue'yu karıştırmak",
      why: "continue döngüyü bitirmez, yalnız o turu atlar.",
      fix: '"Artık hiç dönme" için break, "bunu geç, devam et" için continue.',
    },
  ],
  realWorld: [
    "Bir arama motoru ilk eşleşmeyi bulunca taramayı break ile durdurabilir.",
    "Sensör verisini işleyen bir program, okunamayan (hatalı) ölçümleri continue ile atlar.",
    "Kasa yazılımı, kasiyer 0 yazana kadar ürün fiyatı okur; 0 gelince fişi kapatır.",
  ],
  exercises: [
    generator("kolay-break", 1, "Kolay", [
      {
        name: "break noktası",
        make: (r, first) => {
          const n = first ? 10 : int(r, 6, 12);
          const k = first ? 4 : int(r, 2, n);
          return output(
            "break nerede durdurur?",
            prog([
              `for (int i = 1; i <= ${n}; i++) {`,
              `    if (i == ${k}) {`,
              "        break;",
              "    }",
              '    std::cout << i << "\\n";',
              "}",
              'std::cout << "Bitti\\n";',
            ]),
            [...Array.from({ length: k - 1 }, (_, i) => `${i + 1}`), "Bitti"],
            [`i = ${k} olduğunda break çalışır; ${k} yazılmadan döngü biter.`],
            ["break'ten sonraki satırlar o turda çalışmaz."],
            [
              {
                output: [
                  ...Array.from({ length: k }, (_, i) => `${i + 1}`),
                  "Bitti",
                ],
                message: `break, ${ek(k, "i")} yazan satırdan önce çalışır.`,
              },
            ],
          );
        },
      },
      {
        name: "katları atla",
        make: (r) => {
          const n = int(r, 6, 12);
          const k = int(r, 2, 4);
          const vals = Array.from({ length: n }, (_, i) => i + 1).filter(
            (i) => i % k !== 0,
          );
          return output(
            "continue ile atla",
            prog([
              `for (int i = 1; i <= ${n}; i++) {`,
              `    if (i % ${k} == 0) {`,
              "        continue;",
              "    }",
              '    std::cout << i << "\\n";',
              "}",
            ]),
            vals.map(String),
            [`${ek(k, "in")} katları atlanır, diğerleri yazılır.`],
            ["continue yalnız o turu atlar; döngü sürer."],
            [
              {
                output: vals.filter((v) => v < k).map(String),
                message:
                  "continue döngüyü bitirmez; bu break olsaydı böyle olurdu.",
              },
            ],
          );
        },
      },
      {
        name: "hangisi",
        make: (r) => {
          const ask = pick(r, [
            {
              q: "Aranan ürün bulunduğunda taramayı tamamen durdurmak",
              a: "break",
            },
            {
              q: "Okunamayan bir ölçümü atlayıp sonraki ölçümle devam etmek",
              a: "continue",
            },
            {
              q: 'Kullanıcı menüde "Çıkış" seçince menü döngüsünden ayrılmak',
              a: "break",
            },
            {
              q: "Negatif fiyatları toplama katmadan diğerlerini toplamak",
              a: "continue",
            },
          ]);
          const other = ask.a === "break" ? "continue" : "break";
          return {
            kind: "choice",
            title: "break mi continue mu?",
            prompt: `${ask.q} için döngü içinde hangisi kullanılır?`,
            code: [],
            questions: [
              choice(r, "Deyim", ask.a, {
                [other]:
                  other === "continue"
                    ? "continue döngüyü bitirmez; yalnız o turun kalanını atlar."
                    : "break döngüyü tamamen bitirir; kalan veriler hiç işlenmez.",
                return:
                  "return yalnız döngüden değil, bütün fonksiyondan (main'den) çıkar.",
              }),
            ],
            hints: ["İş tamamen mi bitiyor, yoksa yalnız bu tur mu atlanıyor?"],
            solution: [`Cevap: ${ask.a}.`],
          };
        },
      },
    ]),
    generator("orta-break", 1, "Orta", [
      {
        name: "iç döngüde break",
        make: (r) => {
          const n = int(r, 2, 4);
          const m = int(r, 3, 5);
          const lim = int(r, 2, m);
          const out: string[] = [];
          for (let i = 1; i <= n; i++)
            for (let j = 1; j <= m; j++) {
              if (j === lim) break;
              out.push(`${i}-${j}`);
            }
          return output(
            "break hangi döngüyü bitirir?",
            prog([
              `for (int i = 1; i <= ${n}; i++) {`,
              `    for (int j = 1; j <= ${m}; j++) {`,
              `        if (j == ${lim}) {`,
              "            break;",
              "        }",
              '        std::cout << i << "-" << j << "\\n";',
              "    }",
              "}",
            ]),
            out,
            [
              `break yalnız iç döngüyü bitirir; her i için j 1'den ${ek(lim - 1, "e")} kadar yazılır.`,
            ],
            ["Dış döngü break'ten etkilenir mi?"],
            [
              {
                output: out.slice(0, lim - 1),
                message:
                  "break yalnız en içteki döngüden çıkar; dış döngü sonraki i ile devam eder.",
              },
            ],
          );
        },
      },
      {
        name: "ilk bölen",
        make: (r) => {
          const n = pick(r, [15, 21, 35, 49, 77, 91, 143, 221]);
          let d = 2;
          for (; d <= n; d++) if (n % d === 0) break;
          return {
            kind: "predict",
            title: "Erken çıkış",
            prompt: "Döngü bittiğinde bolen kaç olur?",
            code: prog([
              `int n = ${n};`,
              "int bolen = 0;",
              "for (int d = 2; d <= n; d++) {",
              "    if (n % d == 0) {",
              "        bolen = d;",
              "        break;",
              "    }",
              "}",
            ]),
            fields: [
              { key: "bolen", label: "bolen", answer: d, format: "signed" },
            ],
            traps: [
              {
                values: { bolen: n },
                message:
                  "break ilk bölen bulununca döngüyü durdurur; son bölen değil, ilk bölen kalır.",
              },
            ],
            hints: ["2'den başlayarak n'i tam bölen ilk sayıyı bul."],
            solution: [
              `${n} = ${d} × ${n / d}. İlk bölen ${d}; break sonrası daha fazla d denenmez.`,
            ],
          };
        },
      },
      {
        name: "bankamatik",
        make: (r) => {
          const bakiye0 = int(r, 3, 8) * 100;
          const reqs: number[] = [];
          const out: string[] = [];
          let b = bakiye0;
          for (let k = 0; k < 4; k++) {
            const t = int(r, 1, 4) * 100;
            reqs.push(t);
            if (t > b) {
              out.push("Yetersiz bakiye");
              break;
            }
            b -= t;
            out.push(`Kalan ${b}`);
          }
          // Döngünün bir break ile bitmesi için son girdi her zaman bakiyeyi aşar.
          if (out.at(-1) !== "Yetersiz bakiye") {
            reqs.push(b + 100);
            out.push("Yetersiz bakiye");
          }
          return output(
            "Para çekme döngüsü",
            prog([
              `int bakiye = ${bakiye0};`,
              "int tutar = 0;",
              "while (true) {",
              "    std::cin >> tutar;",
              "    if (tutar > bakiye) {",
              '        std::cout << "Yetersiz bakiye\\n";',
              "        break;",
              "    }",
              "    bakiye -= tutar;",
              '    std::cout << "Kalan " << bakiye << "\\n";',
              "}",
            ]),
            out,
            [
              `Her çekimde bakiye azalır; bakiyeden büyük bir tutar gelince "Yetersiz bakiye" yazılır ve break döngüyü bitirir.`,
            ],
            ["Her girdi için önce tutar > bakiye koşuluna bak."],
            [],
            reqs.map(String),
          );
        },
      },
    ]),
    generator("zor-break", 1, "Zor", [
      {
        name: "bayrakla çıkış",
        make: (r) => {
          const target = pick(r, [6, 8, 10, 12, 15, 16, 20]);
          let res = "";
          outer: for (let i = 1; i <= 5; i++)
            for (let j = 1; j <= 5; j++)
              if (i * j === target) {
                res = `${i} x ${j}`;
                break outer;
              }
          return output(
            "İki döngüden çık",
            prog([
              "bool bulundu = false;",
              "for (int i = 1; i <= 5 && !bulundu; i++) {",
              "    for (int j = 1; j <= 5; j++) {",
              `        if (i * j == ${target}) {`,
              '            std::cout << i << " x " << j << "\\n";',
              "            bulundu = true;",
              "            break;",
              "        }",
              "    }",
              "}",
            ]),
            [res],
            [
              `İlk eşleşme ${res}. break iç döngüyü bitirir; dış döngünün koşulundaki !bulundu yanlış olduğu için dış döngü de durur.`,
            ],
            ["İlk bulunan çiftten sonra başka bir şey yazılır mı?"],
            [],
          );
        },
      },
      {
        name: "asal sayılar",
        make: (r) => {
          const n = int(r, 10, 30);
          const ps: number[] = [];
          for (let k = 2; k <= n; k++) {
            let ok = true;
            for (let d = 2; d * d <= k; d++)
              if (k % d === 0) {
                ok = false;
                break;
              }
            if (ok) ps.push(k);
          }
          return output(
            "Asalları listele",
            prog([
              `for (int k = 2; k <= ${n}; k++) {`,
              "    bool asal = true;",
              "    for (int d = 2; d * d <= k; d++) {",
              "        if (k % d == 0) {",
              "            asal = false;",
              "            break;",
              "        }",
              "    }",
              "    if (asal) {",
              '        std::cout << k << "\\n";',
              "    }",
              "}",
            ]),
            ps.map(String),
            [
              `2 ile ${n} arasındaki asallar: ${ps.join(", ")}.`,
              "Bir bölen bulununca iç döngü break ile durur; dış döngü sonraki k ile sürer.",
            ],
            ["Her k için bir bölen var mı?"],
          );
        },
      },
      {
        name: "while ve continue",
        make: (r) => {
          const n = int(r, 8, 20);
          const k = int(r, 2, 4);
          let i = 0;
          let t = 0;
          while (i < n) {
            i++;
            if (i % k === 0) continue;
            t += i;
          }
          return {
            kind: "predict",
            title: "Güncelleme continue'dan önce",
            prompt: "Döngü bittiğinde toplam ve i kaç olur?",
            code: prog([
              "int i = 0;",
              "int toplam = 0;",
              `while (i < ${n}) {`,
              "    i++;",
              `    if (i % ${k} == 0) {`,
              "        continue;",
              "    }",
              "    toplam += i;",
              "}",
            ]),
            fields: [
              { key: "toplam", label: "toplam", answer: t, format: "signed" },
              { key: "i", label: "i", answer: n, format: "signed" },
            ],
            traps: [
              {
                values: { toplam: (n * (n + 1)) / 2 },
                message: `${ek(k, "in")} katları continue ile atlanır; toplama eklenmez.`,
              },
            ],
            hints: [
              "i++ continue'dan önce olduğu için döngü biter. Hangi sayılar toplama girer?",
            ],
            solution: [
              `1'den ${ek(n, "e")} kadar ${ek(k, "in")} katı olmayan sayılar toplanır: ${t}. i sonunda ${n}.`,
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/break", "break deyimi"),
    ref("language/continue", "continue deyimi"),
    core(
      "ES.77",
      "Döngülerde break ve continue kullanımını en aza indir (ilgili ilke)",
    ),
  ],
};

/* ================= Ders: Döngü kalıpları ================= */

const PAT_TRACE = prog([
  "const int adet = 4;",
  "int olcum = 0;",
  "std::cin >> olcum;",
  "int enBuyuk = olcum;",
  "int enKucuk = olcum;",
  "int toplam = olcum;",
  "for (int i = 2; i <= adet; i++) {",
  "    std::cin >> olcum;",
  "    toplam += olcum;",
  "    if (olcum > enBuyuk) {",
  "        enBuyuk = olcum;",
  "    }",
  "    if (olcum < enKucuk) {",
  "        enKucuk = olcum;",
  "    }",
  "}",
  'std::cout << enKucuk << " " << enBuyuk << " " << toplam / static_cast<double>(adet) << "\\n";',
]);

const pv = (o: string, eb: string, ek: string, t: string, i?: string) => ({
  adet: "4",
  olcum: o,
  enBuyuk: eb,
  enKucuk: ek,
  toplam: t,
  ...(i ? { i } : {}),
});

const kaliplar: LessonContent = {
  id: "cpp.c05-dongu-kaliplari",
  topic: "cpp.C05.dongu-kaliplari",
  why: "Döngülerle çözülen problemlerin çoğu birkaç kalıba benzer: saymak, toplamak, en büyüğü ya da en küçüğü bulmak ve aramak. Bu kalıpları tanımak, yeni bir problemi sıfırdan düşünmek yerine bilinen bir çözüme bağlamanı sağlar.",
  use: "Not ortalaması, geçen öğrenci sayısı, günün en yüksek sıcaklığı, stok altına düşen ilk ürün ve aylık elektrik tüketimi toplamı bu kalıplarla hesaplanır.",
  intro: [
    {
      heading: "Sayaç kalıbı",
      paragraphs: [
        "Sayaç (counter), bir koşulu sağlayan değerlerin kaç tane olduğunu tutar. Döngüden önce 0'dan başlatılır; koşul sağlandığında 1 artırılır.",
      ],
      code: prog(
        [
          "int gecen = 0;",
          "for (int puan : {45, 72, 50, 38, 91}) {",
          "    if (puan >= 50) {",
          "        gecen++;",
          "    }",
          "}",
          'std::cout << gecen << " ogrenci gecti\\n";',
        ],
        ["#include <initializer_list>", "#include <iostream>"],
      ),
      output: ["3 ogrenci gecti"],
    },
    {
      heading: "Toplayıcı kalıbı",
      paragraphs: [
        "Toplayıcı (accumulator), değerlerin toplamını biriktirir. Toplama için 0'dan, çarpım için 1'den başlatılır. Ortalama, toplamın adede bölünmesiyle bulunur; ondalıklı sonuç için bölmeden önce double'a çevir.",
      ],
      code: prog(
        [
          "int toplam = 0;",
          "int adet = 0;",
          "for (int kwh : {12, 15, 9, 14}) {",
          "    toplam += kwh;",
          "    adet++;",
          "}",
          'std::cout << toplam << " kWh, ortalama " << static_cast<double>(toplam) / adet << "\\n";',
        ],
        ["#include <initializer_list>", "#include <iostream>"],
      ),
      output: ["50 kWh, ortalama 12.5"],
    },
    {
      heading: "En büyük ve en küçük",
      paragraphs: [
        "En büyüğü bulmak için o ana kadar görülen en büyük değer bir değişkende tutulur; her yeni değer onunla karşılaştırılır ve daha büyükse yerine yazılır.",
        "Başlangıç değeri önemlidir: enBuyuk = 0 ile başlarsan bütün değerler negatifken yanlış olarak 0 bulursun. En güvenli yol, ilk değeri okuyup hem en büyük hem en küçük başlangıcı yapmaktır. Adım adım izleme 4 sıcaklık ölçümüyle bunu gösterir.",
      ],
    },
    {
      heading: "Arama ve erken çıkış",
      paragraphs: [
        'Arama kalıbında aranan koşulu sağlayan ilk değer bulununca döngü break ile bitirilir. Bulunup bulunmadığı bir bayrakla ya da "bulunamadı" anlamına gelen bir değerle (ör. -1) tutulur.',
      ],
      code: prog(
        [
          "int sira = -1;",
          "int i = 0;",
          "for (int stok : {14, 9, 3, 7}) {",
          "    i++;",
          "    if (stok < 5) {",
          "        sira = i;",
          "        break;",
          "    }",
          "}",
          'std::cout << "Kritik urun sirasi: " << sira << "\\n";',
        ],
        ["#include <initializer_list>", "#include <iostream>"],
      ),
      output: ["Kritik urun sirasi: 3"],
    },
  ],
  details: [
    {
      heading: "Kalıpları birleştirmek",
      paragraphs: [
        "Bir döngüde birden fazla kalıp birlikte kullanılabilir: aynı turda hem toplam biriktirilir hem en büyük güncellenir hem de koşulu sağlayanlar sayılır. Her biri için döngüden önce doğru başlangıç değeri verilmelidir.",
      ],
    },
    {
      heading: "Ortalamanın üstündekiler",
      paragraphs: [
        '"Ortalamanın üstünde kaç öğrenci var?" sorusu iki geçiş ister: önce bütün notlarla ortalama bulunur, sonra notlar ikinci kez dolaşılıp ortalamadan büyükler sayılır. Değerleri iki kez dolaşabilmek için bir yerde saklamak gerekir; bu, bir sonraki modüldeki dizilerin (array) başlıca kullanım nedenidir.',
      ],
    },
    {
      heading: "Boş veri",
      paragraphs: [
        "Hiç değer okunmazsa adet 0 kalır ve ortalama için sıfıra bölme olur. Tamsayıda bu tanımsız davranıştır. Ortalamayı hesaplamadan önce adet > 0 olduğunu denetle.",
      ],
    },
  ],
  trace: {
    code: PAT_TRACE,
    input: ["12", "-3", "7", "20"],
    vars: ["adet", "olcum", "enBuyuk", "enKucuk", "toplam", "i"],
    steps: [
      st(
        null,
        {},
        [],
        "4 sıcaklık ölçümü okunacak: 12, -3, 7, 20. En küçük, en büyük ve ortalama bulunacak.",
      ),
      st(3, { adet: "4" }, [], "adet = 4 (değişmez)."),
      st(4, { adet: "4", olcum: "0" }, [], "olcum = 0."),
      st(5, { adet: "4", olcum: "12" }, [], "İlk ölçüm okunur: 12."),
      st(
        6,
        { adet: "4", olcum: "12", enBuyuk: "12" },
        [],
        "enBuyuk ilk ölçümle başlar (0 ile değil).",
      ),
      st(
        7,
        { adet: "4", olcum: "12", enBuyuk: "12", enKucuk: "12" },
        [],
        "enKucuk da ilk ölçümle başlar.",
      ),
      st(8, pv("12", "12", "12", "12"), [], "toplam = 12."),
      st(
        9,
        pv("12", "12", "12", "12", "2"),
        [],
        "i = 2, 2 <= 4 doğru → 2. ölçüm.",
      ),
      st(10, pv("-3", "12", "12", "12", "2"), [], "-3 okunur."),
      st(11, pv("-3", "12", "12", "9", "2"), [], "toplam = 12 + (-3) = 9."),
      st(
        12,
        pv("-3", "12", "12", "9", "2"),
        [],
        "-3 > 12 yanlış; enBuyuk değişmez.",
      ),
      st(15, pv("-3", "12", "12", "9", "2"), [], "-3 < 12 doğru."),
      st(16, pv("-3", "12", "-3", "9", "2"), [], "enKucuk = -3."),
      st(
        9,
        pv("-3", "12", "-3", "9", "3"),
        [],
        "i = 3, 3 <= 4 doğru → 3. ölçüm.",
      ),
      st(10, pv("7", "12", "-3", "9", "3"), [], "7 okunur."),
      st(11, pv("7", "12", "-3", "16", "3"), [], "toplam = 9 + 7 = 16."),
      st(12, pv("7", "12", "-3", "16", "3"), [], "7 > 12 yanlış."),
      st(
        15,
        pv("7", "12", "-3", "16", "3"),
        [],
        "7 < -3 yanlış. Bu turda en büyük ve en küçük değişmedi.",
      ),
      st(
        9,
        pv("7", "12", "-3", "16", "4"),
        [],
        "i = 4, 4 <= 4 doğru → son ölçüm.",
      ),
      st(10, pv("20", "12", "-3", "16", "4"), [], "20 okunur."),
      st(11, pv("20", "12", "-3", "36", "4"), [], "toplam = 16 + 20 = 36."),
      st(12, pv("20", "12", "-3", "36", "4"), [], "20 > 12 doğru."),
      st(13, pv("20", "20", "-3", "36", "4"), [], "enBuyuk = 20."),
      st(15, pv("20", "20", "-3", "36", "4"), [], "20 < -3 yanlış."),
      st(
        9,
        pv("20", "20", "-3", "36", "5"),
        [],
        "i = 5, 5 <= 4 yanlış: döngü biter.",
      ),
      st(
        19,
        pv("20", "20", "-3", "36"),
        ["-3 20 9"],
        "Ortalama 36 / 4.0 = 9. Çıktı: en küçük, en büyük, ortalama.",
      ),
    ],
  },
  terms: [
    {
      tr: "Sayaç",
      en: "counter",
      meaning: "Koşulu sağlayan değerlerin sayısını tutan değişken.",
    },
    {
      tr: "Toplayıcı",
      en: "accumulator",
      meaning: "Değerlerin toplamını (ya da çarpımını) biriktiren değişken.",
    },
    {
      tr: "Doğrusal arama",
      en: "linear search",
      meaning: "Değerleri baştan sona sırayla inceleyerek arama.",
    },
    {
      tr: "Erken çıkış",
      en: "early exit",
      meaning: "Sonuç bulununca döngüyü break ile bitirme.",
    },
  ],
  mistakes: [
    {
      mistake: "En büyüğü 0 ile başlatmak",
      why: "Bütün değerler negatifse hiçbiri 0'dan büyük olmaz ve sonuç listede olmayan 0 olur.",
      fix: "İlk değeri okuyup başlangıç yap.",
    },
    {
      mistake: "Toplayıcıyı döngü içinde başlatmak",
      why: "int toplam = 0; gövdedeyse her turda sıfırlanır; sonunda yalnız son değer kalır (ve döngüden sonra erişilemez).",
      fix: "Toplayıcıyı döngüden önce tanımla.",
    },
    {
      mistake: "Ortalamada tamsayı bölmesi",
      why: "toplam / adet iki int olduğunda kesir atılır.",
      fix: "static_cast<double>(toplam) / adet yaz.",
    },
    {
      mistake: "Aramada break'i unutmak",
      why: "İlk eşleşmeden sonra döngü sürer ve sonuç son eşleşmeyle değişebilir.",
      fix: '"İlk" isteniyorsa bulunduğu anda break ile çık.',
    },
  ],
  realWorld: [
    "Meteoroloji istasyonları günün en düşük ve en yüksek sıcaklığını bu kalıpla günceller.",
    "Elektrik dağıtım şirketi aylık tüketimi günlük ölçümleri toplayarak hesaplar.",
    "Stok yazılımı kritik seviyenin altına düşen ilk ürünü arama kalıbıyla bulur.",
  ],
  exercises: [
    generator("kolay-kalip", 1, "Kolay", [
      {
        name: "geçenleri say",
        make: (r, first) => {
          const xs = first
            ? [45, 72, 50, 38, 91]
            : Array.from({ length: int(r, 4, 6) }, () => int(r, 20, 100));
          const lim = first ? 50 : pick(r, [50, 60, 70]);
          const c = xs.filter((x) => x >= lim).length;
          return output(
            "Sayaç",
            prog([
              `int adet = ${xs.length};`,
              "int gecen = 0;",
              "int puan = 0;",
              "for (int i = 1; i <= adet; i++) {",
              "    std::cin >> puan;",
              `    if (puan >= ${lim}) {`,
              "        gecen++;",
              "    }",
              "}",
              'std::cout << gecen << "\\n";',
            ]),
            [`${c}`],
            [
              `${lim} ve üstü olanlar: ${xs.filter((x) => x >= lim).join(", ") || "yok"} → ${c}.`,
            ],
            [`Her puanı ${lim} ile karşılaştır; >= eşitliği de kapsar.`],
            [
              {
                output: [`${xs.filter((x) => x > lim).length}`],
                message: `>= ${lim} ile tam ${lim} de sayılır.`,
              },
            ],
            xs.map(String),
          );
        },
      },
      {
        name: "tüketim toplamı",
        make: (r) => {
          const xs = Array.from({ length: int(r, 3, 6) }, () => int(r, 5, 30));
          const t = xs.reduce((a, b) => a + b, 0);
          const avg = Number((t / xs.length).toPrecision(6));
          return output(
            "Toplayıcı ve ortalama",
            prog([
              `int gun = ${xs.length};`,
              "int toplam = 0;",
              "int kwh = 0;",
              "for (int i = 1; i <= gun; i++) {",
              "    std::cin >> kwh;",
              "    toplam += kwh;",
              "}",
              'std::cout << toplam << " " << static_cast<double>(toplam) / gun << "\\n";',
            ]),
            [`${t} ${avg}`],
            [
              `toplam = ${xs.join(" + ")} = ${t}; ortalama ${t} / ${xs.length} = ${avg}.`,
            ],
            [
              "Ortalama ondalıklı hesaplanıyor; cout en çok 6 anlamlı basamak yazar.",
            ],
            t % xs.length !== 0
              ? [
                  {
                    output: [`${t} ${Math.trunc(t / xs.length)}`],
                    message:
                      "static_cast<double> sayesinde bölme ondalıklı yapılır; kesir atılmaz.",
                  },
                ]
              : [],
            xs.map(String),
          );
        },
      },
      {
        name: "başlangıç değeri",
        make: (r) => {
          const ctx = pick(r, [
            {
              name: "kış gecesindeki sıcaklık ölçümleri",
              sample: "-8, -3, -12",
            },
            {
              name: "bir hesabın aylık kâr/zarar değerleri",
              sample: "-500, -120, -60",
            },
            {
              name: "deniz seviyesinin altındaki dalış derinlikleri",
              sample: "-15, -22, -9",
            },
          ]);
          const right = "İlk okunan değerle";
          return {
            kind: "choice",
            title: "En büyüğün başlangıcı",
            prompt: `${ctx.name} (ör. ${ctx.sample}) arasından en büyüğü bulunacak. enBuyuk değişkeni ne ile başlatılmalı?`,
            code: [],
            questions: [
              choice(r, "Başlangıç", right, {
                "0 ile":
                  "Bütün değerler negatifse hiçbiri 0'dan büyük olmaz; sonuç listede olmayan 0 çıkar.",
                "Hiç başlatmadan":
                  "Başlatılmamış değişkeni okumak tanımsız davranıştır.",
                "-1 ile":
                  "Değerlerin hepsi -1'den küçük olabilir; yine listede olmayan bir sonuç çıkar.",
              }),
            ],
            hints: ["Örnekteki değerlerle her seçeneği dene."],
            solution: [
              "İlk değerle başlamak her zaman doğrudur: enBuyuk listede gerçekten bulunan bir değerden başlar.",
            ],
          };
        },
      },
    ]),
    generator("orta-kalip", 1, "Orta", [
      {
        name: "en büyük ve en küçük",
        make: (r) => {
          const xs = Array.from({ length: int(r, 3, 6) }, () =>
            int(r, -20, 40),
          );
          return output(
            "Sıcaklık ölçümleri",
            prog([
              `int adet = ${xs.length};`,
              "int olcum = 0;",
              "std::cin >> olcum;",
              "int enBuyuk = olcum;",
              "int enKucuk = olcum;",
              "for (int i = 2; i <= adet; i++) {",
              "    std::cin >> olcum;",
              "    if (olcum > enBuyuk) {",
              "        enBuyuk = olcum;",
              "    }",
              "    if (olcum < enKucuk) {",
              "        enKucuk = olcum;",
              "    }",
              "}",
              'std::cout << enKucuk << " " << enBuyuk << "\\n";',
            ]),
            [`${Math.min(...xs)} ${Math.max(...xs)}`],
            [
              `Ölçümler: ${xs.join(", ")}. En küçük ${Math.min(...xs)}, en büyük ${Math.max(...xs)}.`,
            ],
            ["Her ölçümden sonra en büyük ve en küçük değerleri güncelle."],
            [],
            xs.map(String),
          );
        },
      },
      {
        name: "ilk kritik stok",
        make: (r) => {
          const xs = Array.from({ length: int(r, 4, 6) }, () => int(r, 0, 30));
          const lim = int(r, 4, 10);
          const idx = xs.findIndex((x) => x < lim);
          return output(
            "Doğrusal arama",
            prog([
              `int adet = ${xs.length};`,
              "int stok = 0;",
              "int sira = -1;",
              "for (int i = 1; i <= adet; i++) {",
              "    std::cin >> stok;",
              `    if (stok < ${lim}) {`,
              "        sira = i;",
              "        break;",
              "    }",
              "}",
              "if (sira == -1) {",
              '    std::cout << "Yok\\n";',
              "} else {",
              '    std::cout << sira << "\\n";',
              "}",
            ]),
            [idx === -1 ? "Yok" : `${idx + 1}`],
            [
              idx === -1
                ? `Hiçbir stok ${ek(lim, "den")} küçük değil; sira -1 kalır ve "Yok" yazılır.`
                : `${idx + 1}. değer (${xs[idx]}) ${ek(lim, "den")} küçük olan ilk değerdir; break aramayı durdurur.`,
            ],
            ["Sıra 1'den başlıyor. İlk eşleşmede dur."],
            [],
            xs.map(String),
          );
        },
      },
      {
        name: "üretim hedefi",
        make: (r) => {
          const hedef = int(r, 3, 9) * 100;
          const xs: number[] = [];
          let t = 0;
          while (t < hedef) {
            const v = int(r, 6, 20) * 10;
            xs.push(v);
            t += v;
          }
          return {
            kind: "predict",
            title: "Hedefe kaç günde?",
            prompt: `Fabrikanın günlük üretimi klavyeden sırayla ${xs.join(", ")} olarak giriliyor. Döngü bittiğinde gun ve toplam kaç olur?`,
            input: xs.map(String),
            code: prog([
              `int hedef = ${hedef};`,
              "int toplam = 0;",
              "int gun = 0;",
              "int miktar = 0;",
              "while (toplam < hedef) {",
              "    std::cin >> miktar;",
              "    toplam += miktar;",
              "    gun++;",
              "}",
            ]),
            fields: [
              { key: "gun", label: "gun", answer: xs.length, format: "signed" },
              { key: "toplam", label: "toplam", answer: t, format: "signed" },
            ],
            traps: [
              {
                values: { gun: xs.length - 1 },
                message:
                  "Hedefi geçiren gün de sayılır; toplam hedefe ulaştıktan sonra döngü biter.",
              },
            ],
            hints: [
              "Ara toplamları sırayla yaz: hangi günde hedefe ulaşılıyor?",
            ],
            solution: [
              `Ara toplamlar: ${xs.map((_, i) => xs.slice(0, i + 1).reduce((a, b) => a + b, 0)).join(", ")}.`,
              `${xs.length}. günde toplam ${t} ≥ ${hedef} olur ve döngü biter; kalan girdiler okunmaz.`,
            ],
          };
        },
      },
    ]),
    generator("zor-kalip", 1, "Zor", [
      {
        name: "en büyük ve sırası",
        make: (r) => {
          const xs = Array.from({ length: int(r, 4, 6) }, () => int(r, 10, 99));
          const m = Math.max(...xs);
          const idx = xs.indexOf(m) + 1;
          return output(
            "En yüksek satış günü",
            prog([
              `int adet = ${xs.length};`,
              "int satis = 0;",
              "std::cin >> satis;",
              "int enBuyuk = satis;",
              "int enIyiGun = 1;",
              "for (int gun = 2; gun <= adet; gun++) {",
              "    std::cin >> satis;",
              "    if (satis > enBuyuk) {",
              "        enBuyuk = satis;",
              "        enIyiGun = gun;",
              "    }",
              "}",
              'std::cout << enIyiGun << ". gun: " << enBuyuk << "\\n";',
            ]),
            [`${idx}. gun: ${m}`],
            [
              `En büyük satış ${m}, ilk kez ${idx}. günde görülür.`,
              "> kullanıldığı için eşit bir değer sonradan gelirse gün değişmez; ilk en büyük gün kalır.",
            ],
            ["En büyük değer güncellendiğinde gün de güncellenir."],
            [],
            xs.map(String),
          );
        },
      },
      {
        name: "sınırlı tahmin",
        make: (r) => {
          const secret = int(r, 1, 20);
          const hak = 3;
          const win = r() < 0.5;
          const gs: number[] = [];
          const misses = win ? int(r, 0, hak - 1) : hak;
          while (gs.length < misses) {
            const g = int(r, 1, 20);
            if (g !== secret) gs.push(g);
          }
          if (win) gs.push(secret);
          const out: string[] = gs.map((g) =>
            g === secret ? "Bildin" : "Yanlis",
          );
          out.push(win ? `${gs.length}. denemede bildin` : "Hakkin bitti");
          return output(
            "Üç hak",
            prog([
              `int gizli = ${secret};`,
              "int tahmin = 0;",
              "bool bildi = false;",
              "int deneme = 0;",
              `for (deneme = 1; deneme <= ${hak}; deneme++) {`,
              "    std::cin >> tahmin;",
              "    if (tahmin == gizli) {",
              '        std::cout << "Bildin\\n";',
              "        bildi = true;",
              "        break;",
              "    }",
              '    std::cout << "Yanlis\\n";',
              "}",
              "if (bildi) {",
              '    std::cout << deneme << ". denemede bildin\\n";',
              "} else {",
              '    std::cout << "Hakkin bitti\\n";',
              "}",
            ]),
            out,
            [
              win
                ? `${gs.length}. tahmin doğru; break, deneme++ çalışmadan döngüyü bitirir, deneme = ${gs.length} kalır.`
                : `${hak} tahminin hiçbiri doğru değil; döngü deneme = ${hak + 1} olunca biter ve bildi false kalır.`,
            ],
            ["break çalışınca for satırındaki deneme++ çalışmaz."],
            [],
            gs.map(String),
          );
        },
      },
      {
        name: "en uzun artış",
        make: (r) => {
          const xs = Array.from({ length: int(r, 5, 8) }, () => int(r, 1, 30));
          let best = 1;
          let cur = 1;
          for (let i = 1; i < xs.length; i++) {
            cur = (xs[i] as number) > (xs[i - 1] as number) ? cur + 1 : 1;
            if (cur > best) best = cur;
          }
          return output(
            "Art arda artış",
            prog([
              `int adet = ${xs.length};`,
              "int onceki = 0;",
              "std::cin >> onceki;",
              "int seri = 1;",
              "int enUzun = 1;",
              "for (int i = 2; i <= adet; i++) {",
              "    int deger = 0;",
              "    std::cin >> deger;",
              "    if (deger > onceki) {",
              "        seri++;",
              "    } else {",
              "        seri = 1;",
              "    }",
              "    if (seri > enUzun) {",
              "        enUzun = seri;",
              "    }",
              "    onceki = deger;",
              "}",
              'std::cout << enUzun << "\\n";',
            ]),
            [`${best}`],
            [
              `Değerler: ${xs.join(", ")}.`,
              `Her değer bir öncekinden büyükse seri uzar, değilse 1'e döner. En uzun seri ${best}.`,
            ],
            ["seri değişkenini her değerden sonra yaz."],
            [],
            xs.map(String),
          );
        },
      },
    ]),
  ],
  sources: [
    ref("language/while", "while döngüsü"),
    ref("language/range-for", "Aralık tabanlı for"),
    core("ES.71", "Seçenek varsa aralık tabanlı for'u tercih et (ilgili ilke)"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [whileDoWhile.id]: whileDoWhile,
  [forDongusu.id]: forDongusu,
  [icIce.id]: icIce,
  [breakContinue.id]: breakContinue,
  [kaliplar.id]: kaliplar,
};
