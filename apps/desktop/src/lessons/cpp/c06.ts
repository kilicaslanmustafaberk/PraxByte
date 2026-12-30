/**
 * C06 Diziler ve metinler (0.7.1C): diziler, çok boyutlu diziler, karakterler, std::string, getline.
 * Örnek programlar ve izleme tabloları MSVC /std:c++20 ile sınanır; izlemede her turun yolu gerçek
 * çalışmayla karşılaştırılır (tools/egitim/cpp-izleme.mjs). Sınır dışı erişim gibi tanımsız davranış
 * örnekleri yalnız parça olarak gösterilir, çalıştırılmaz.
 */
import type { LessonContent, TraceStep } from "../types.ts";
import { generator, int, pick, pickDistinct } from "../types.ts";
import { choice, core, ek, iso, prog, ref } from "./common.ts";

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
    ? `Klavyeden ${input.length > 1 ? "sırayla " : ""}${input.map((x) => `"${x}"`).join(", ")} ${input.length > 1 ? "satırları" : "satırı"} girildiğinde program ekrana ne yazar?`
    : "Program ekrana ne yazar?",
  code,
  expected,
  traps: traps.filter((t) => t.output.join("\n") !== expected.join("\n")),
  hints,
  solution,
  ...(input ? { input } : {}),
});

const STR = ["#include <iostream>", "#include <string>"];
const list = (xs: (number | string)[]) => xs.join(", ");
const avgText = (t: number, n: number) => `${Number((t / n).toPrecision(6))}`;

/* ================= Ders: Diziler ================= */

const ARR_TRACE = prog([
  "int puan[4] = {70, 85, 60, 90};",
  "int toplam = 0;",
  "for (int i = 0; i < 4; i++) {",
  "    toplam += puan[i];",
  "}",
  "double ortalama = toplam / 4.0;",
  "int ustunde = 0;",
  "for (int i = 0; i < 4; i++) {",
  "    if (puan[i] > ortalama) {",
  "        ustunde++;",
  "    }",
  "}",
  'std::cout << ortalama << " " << ustunde << "\\n";',
]);

const PUAN = [70, 85, 60, 90];

const diziler: LessonContent = {
  id: "cpp.c06-diziler",
  topic: "cpp.C06.diziler",
  why: "Bir sınıfın 30 notunu 30 ayrı değişkende tutmak hem yorucu hem de döngüyle işlenemez. Dizi, aynı türden birçok değeri tek bir adla ve sıra numarasıyla tutar; böylece bir döngü bütün değerleri sırayla dolaşabilir.",
  use: "Haftalık sıcaklıklar, bir sınıfın notları, bir mağazanın aylık satışları, oyun tahtasındaki hücreler ve sensörden gelen ölçüm serileri dizilerde tutulur.",
  intro: [
    {
      heading: "Dizi: numaralı kutular",
      paragraphs: [
        "Dizi (array), yan yana dizilmiş, aynı türden kutulardır. int puan[4]; satırı int türünden 4 kutuluk bir dizi oluşturur. Kutuların sayısı (boyut) derleme sırasında bilinen bir sabit olmalıdır ve sonradan değişmez.",
        "Her kutuya sıra numarasıyla, yani indisle (index) erişilir: puan[0], puan[1], puan[2], puan[3]. İndis 0'dan başlar; bu yüzden 4 elemanlı bir dizinin son indisi 3'tür.",
      ],
      table: {
        head: ["İndis", "0", "1", "2", "3"],
        rows: [["puan[indis]", "70", "85", "60", "90"]],
      },
      code: prog([
        "int puan[4] = {70, 85, 60, 90};",
        'std::cout << puan[0] << " " << puan[3] << "\\n";',
        "puan[2] = 65;",
        'std::cout << puan[2] << "\\n";',
      ]),
      output: ["70 90", "65"],
    },
    {
      heading: "Başlatma kuralları",
      paragraphs: [
        "Süslü parantezdeki değerler sırayla ilk kutulara yazılır. Daha az değer verilirse kalan kutular 0 olur: int a[5] = {3, 8}; dizisi 3, 8, 0, 0, 0 içerir. int a[5] = {}; bütün kutuları 0 yapar.",
        "Hiç başlatılmayan yerel bir dizinin (int a[5];) kutularında belirsiz değerler vardır; onları okumak hatadır.",
      ],
      code: prog([
        "int a[5] = {3, 8};",
        "for (int i = 0; i < 5; i++) {",
        '    std::cout << a[i] << " ";',
        "}",
        'std::cout << "\\n";',
      ]),
      output: ["3 8 0 0 0"],
    },
    {
      heading: "Döngüyle dolaşma",
      paragraphs: [
        "Dizilerin asıl gücü döngülerle ortaya çıkar. for (int i = 0; i < 4; i++) döngüsünde i sırayla 0, 1, 2, 3 olur; puan[i] her turda bir sonraki elemana erişir. Koşulun i < 4 olduğuna, i <= 4 olmadığına dikkat et.",
        "Adım adım izleme iki geçişli bir örnek gösteriyor: önce bütün notlar toplanıp ortalama bulunuyor, sonra notlar yeniden dolaşılıp ortalamanın üstündekiler sayılıyor. Değerler dizide saklandığı için ikinci geçiş mümkün oluyor.",
      ],
    },
    {
      heading: "std::array",
      paragraphs: [
        "C++ standart kütüphanesindeki std::array, C dizisinin daha güvenli bir sarmalayıcısıdır. Boyutunu kendisi bilir (size()), başka bir std::array'e tek atamayla kopyalanabilir ve aralık tabanlı for ile kolayca dolaşılır. Yeni kodlarda std::array tercih edilir.",
      ],
      code: prog(
        [
          "std::array<int, 3> stok = {12, 0, 7};",
          "int toplam = 0;",
          "for (int adet : stok) {",
          "    toplam += adet;",
          "}",
          'std::cout << stok.size() << " urun, toplam " << toplam << "\\n";',
        ],
        ["#include <array>", "#include <iostream>"],
      ),
      output: ["3 urun, toplam 19"],
    },
  ],
  details: [
    {
      heading: "Sınır dışı erişim",
      paragraphs: [
        "4 elemanlı bir dizide puan[4] ya da puan[-1] yazmak sınır dışı erişimdir (out-of-bounds access). C++ bunu denetlemez: program başka bir değişkenin belleğini okuyabilir ya da bozabilir, çökebilir ya da yanlış bir sonuçla çalışmaya devam edebilir. Bu tanımsız davranıştır (undefined behavior); sonucu hiçbir şekilde güvenilir değildir.",
        "En sık neden, döngü koşulunda < yerine <= yazmaktır. Aşağıdaki parça bilerek hatalıdır ve çalıştırılmaz.",
      ],
      code: [
        "int puan[4] = {70, 85, 60, 90};",
        "for (int i = 0; i <= 4; i++) {   // HATALI: son turda puan[4] okunur",
        "    std::cout << puan[i];",
        "}",
      ],
    },
    {
      heading: "at() ile denetimli erişim",
      paragraphs: [
        "std::array'in at() üye fonksiyonu indisi denetler: stok.at(5) geçersiz indiste std::out_of_range adlı bir istisna (exception) fırlatır ve program kontrollü biçimde durur. Köşeli parantez (stok[5]) ise C dizisi gibi denetimsizdir. İstisnalar ilerideki bir modülde işlenecek.",
      ],
    },
    {
      heading: "Boyut sabit olmalı",
      paragraphs: [
        "Standart C++'ta C dizisinin boyutu derleme sırasında bilinmelidir. Kullanıcının girdiği bir sayıyla int a[n]; yazmak bazı derleyicilerde eklenti olarak çalışsa da standart değildir; MSVC derlemez. Çalışma sırasında belirlenen boyut için std::vector kullanılır (ilerideki bir modülde).",
      ],
      code: prog([
        "int n = 5;",
        "int a[n];",
        "a[0] = 1;",
        'std::cout << a[0] << "\\n";',
      ]),
      compileError: true,
    },
    {
      heading: "Dizinin eleman sayısı",
      paragraphs: [
        "Boyutu bir constexpr sabitte tutmak, döngü sınırlarının diziyle uyumlu kalmasını sağlar: constexpr int N = 4; int puan[N]; for (int i = 0; i < N; i++). std::size(puan) de (<iterator> başlığından) C dizisinin eleman sayısını verir.",
      ],
    },
  ],
  trace: {
    code: ARR_TRACE,
    vars: ["i", "puan[i]", "toplam", "ortalama", "ustunde"],
    steps: [
      st(
        null,
        {},
        [],
        "4 öğrencinin puanı dizide. Önce ortalama, sonra ortalamanın üstündekilerin sayısı bulunacak.",
      ),
      st(
        3,
        {},
        [],
        "puan dizisi oluşur: puan[0] = 70, puan[1] = 85, puan[2] = 60, puan[3] = 90.",
      ),
      st(4, { toplam: "0" }, [], "Toplayıcı 0'dan başlar."),
      ...PUAN.flatMap((p, i) => {
        const t = PUAN.slice(0, i + 1).reduce((a, b) => a + b, 0);
        return [
          st(
            5,
            { i: `${i}`, "puan[i]": `${p}`, toplam: `${t - p}` },
            [],
            `i = ${i}, ${i} < 4 doğru. puan[${i}] = ${p}.`,
          ),
          st(
            6,
            { i: `${i}`, "puan[i]": `${p}`, toplam: `${t}` },
            [],
            `toplam = ${t - p} + ${p} = ${t}.`,
          ),
        ];
      }),
      st(
        5,
        { i: "4", toplam: "305" },
        [],
        "i = 4, 4 < 4 yanlış: döngü biter. puan[4] hiç okunmaz; okunsaydı sınır dışı erişim olurdu.",
      ),
      st(
        8,
        { toplam: "305", ortalama: "76.25" },
        [],
        "ortalama = 305 / 4.0 = 76.25 (4.0 sayesinde ondalıklı bölme).",
      ),
      st(
        9,
        { toplam: "305", ortalama: "76.25", ustunde: "0" },
        [],
        "Sayaç 0'dan başlar. İkinci geçiş başlıyor.",
      ),
      st(
        10,
        { i: "0", "puan[i]": "70", ortalama: "76.25", ustunde: "0" },
        [],
        "i = 0: puan[0] = 70.",
      ),
      st(
        11,
        { i: "0", "puan[i]": "70", ortalama: "76.25", ustunde: "0" },
        [],
        "70 > 76.25 yanlış; sayılmaz.",
      ),
      st(
        10,
        { i: "1", "puan[i]": "85", ortalama: "76.25", ustunde: "0" },
        [],
        "i = 1: puan[1] = 85.",
      ),
      st(
        11,
        { i: "1", "puan[i]": "85", ortalama: "76.25", ustunde: "0" },
        [],
        "85 > 76.25 doğru.",
      ),
      st(
        12,
        { i: "1", "puan[i]": "85", ortalama: "76.25", ustunde: "1" },
        [],
        "ustunde = 1.",
      ),
      st(
        10,
        { i: "2", "puan[i]": "60", ortalama: "76.25", ustunde: "1" },
        [],
        "i = 2: puan[2] = 60.",
      ),
      st(
        11,
        { i: "2", "puan[i]": "60", ortalama: "76.25", ustunde: "1" },
        [],
        "60 > 76.25 yanlış.",
      ),
      st(
        10,
        { i: "3", "puan[i]": "90", ortalama: "76.25", ustunde: "1" },
        [],
        "i = 3: puan[3] = 90.",
      ),
      st(
        11,
        { i: "3", "puan[i]": "90", ortalama: "76.25", ustunde: "1" },
        [],
        "90 > 76.25 doğru.",
      ),
      st(
        12,
        { i: "3", "puan[i]": "90", ortalama: "76.25", ustunde: "2" },
        [],
        "ustunde = 2.",
      ),
      st(
        10,
        { i: "4", ortalama: "76.25", ustunde: "2" },
        [],
        "i = 4: döngü biter.",
      ),
      st(
        15,
        { toplam: "305", ortalama: "76.25", ustunde: "2" },
        ["76.25 2"],
        "Ortalama 76.25; üstünde 2 öğrenci (85 ve 90).",
      ),
    ],
  },
  terms: [
    {
      tr: "Dizi",
      en: "array",
      meaning: "Aynı türden, sabit sayıda, bellekte yan yana duran elemanlar.",
    },
    {
      tr: "İndis",
      en: "index",
      meaning: "Bir elemanın dizideki sıra numarası; 0'dan başlar.",
    },
    { tr: "Eleman", en: "element", meaning: "Dizideki kutulardan biri." },
    {
      tr: "Sınır dışı erişim",
      en: "out-of-bounds access",
      meaning:
        "Geçerli indis aralığı dışındaki bir elemana erişmek; tanımsız davranıştır.",
    },
    {
      tr: "Tanımsız davranış",
      en: "undefined behavior",
      meaning:
        "Standardın sonucunu belirlemediği durum; program her şeyi yapabilir.",
    },
  ],
  mistakes: [
    {
      mistake: "Son indisi boyutla karıştırmak",
      why: "N elemanlı dizinin indisleri 0 ile N - 1 arasındadır; a[N] dizinin dışındadır.",
      fix: "Döngüde i < N kullan; son elemana a[N - 1] ile eriş.",
    },
    {
      mistake: "İlk elemanı 1. indis sanmak",
      why: "İndis 0'dan başlar; a[1] ikinci elemandır.",
      fix: '"k. eleman" için a[k - 1] yaz.',
    },
    {
      mistake: "Diziyi başlatmadan okumak",
      why: "Başlatılmamış yerel dizideki değerler belirsizdir.",
      fix: "int a[5] = {}; ile sıfırla ya da önce değer ata.",
    },
    {
      mistake: "Dizileri = ile kopyalamaya çalışmak",
      why: "C dizileri birbirine atanamaz; b = a; derlenmez.",
      fix: "Döngüyle eleman eleman kopyala ya da std::array kullan.",
    },
  ],
  realWorld: [
    "Bir okul yazılımı sınıfın notlarını dizide tutar; ortalamayı ve ortalamanın üstündekileri iki geçişte bulur.",
    "Hava durumu uygulaması haftanın 7 günlük sıcaklık tahminini 7 elemanlı bir dizide saklar.",
    "Bir oyun, oyuncunun son 10 skorunu dizide tutup en yüksek skoru gösterir.",
  ],
  exercises: [
    generator("kolay-dizi", 1, "Kolay", [
      {
        name: "indisle erişim",
        make: (r, first) => {
          const a = first
            ? [12, 7, 30, 4, 18]
            : Array.from({ length: 5 }, () => int(r, 1, 50));
          const k = first ? 2 : int(r, 1, 4);
          const i = first ? 0 : int(r, 0, 4);
          const j = first ? 4 : int(r, 0, 4);
          return {
            kind: "predict",
            title: "Hangi kutu?",
            prompt: `Program bittiğinde x ve a[${j}] kaç olur?`,
            code: prog([
              `int a[5] = {${list(a)}};`,
              `int x = a[${k}];`,
              `a[${j}] = a[${i}] + 10;`,
            ]),
            fields: [
              {
                key: "x",
                label: "x",
                answer: a[k] as number,
                format: "signed",
              },
              {
                key: `a[${j}]`,
                label: `a[${j}]`,
                answer: (a[i] as number) + 10,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { x: a[k - 1] as number },
                message: `İndis 0'dan başlar: a[${k}] dizinin ${k + 1}. elemanıdır.`,
              },
            ],
            hints: ["Elemanların altına 0, 1, 2, 3, 4 indislerini yaz."],
            solution: [
              `a[${k}] = ${a[k]}, yani x = ${a[k]}.`,
              `a[${j}] = a[${i}] + 10 = ${a[i]} + 10 = ${(a[i] as number) + 10}.`,
            ],
          };
        },
      },
      {
        name: "son indis",
        make: (r) => {
          const n = int(r, 4, 12);
          const name = pick(r, ["stok", "sicaklik", "skor", "fiyat"]);
          return {
            kind: "choice",
            title: "Son elemanın indisi",
            prompt: `int ${name}[${n}]; dizisinin son elemanına hangi indisle erişilir?`,
            code: [],
            questions: [
              choice(r, "İndis", `${n - 1}`, {
                [`${n}`]: `${n} elemanlı dizide indisler 0'dan ${ek(n - 1, "e")} kadardır; ${name}[${n}] dizinin dışındadır.`,
                [`${n + 1}`]: "Bu indis dizinin iki kutu ötesindedir.",
                "0": "0 ilk elemanın indisidir.",
              }),
            ],
            hints: ["İndisler 0'dan başlar."],
            solution: [
              `İndisler 0, 1, ..., ${n - 1}. Son eleman ${name}[${n - 1}].`,
            ],
          };
        },
      },
      {
        name: "tersten yaz",
        make: (r) => {
          const n = int(r, 3, 6);
          const a = Array.from({ length: n }, () => int(r, 1, 99));
          return output(
            "Diziyi tersten dolaş",
            prog([
              `int a[${n}] = {${list(a)}};`,
              `for (int i = ${n - 1}; i >= 0; i--) {`,
              '    std::cout << a[i] << "\\n";',
              "}",
            ]),
            [...a].reverse().map(String),
            [`i ${ek(n - 1, "den")} 0'a iner; elemanlar sondan başa yazılır.`],
            ["İlk turda i kaç? a[i] hangisi?"],
            [
              {
                output: a.map(String),
                message: "Döngü son indisten başlıyor ve geriye sayıyor.",
              },
            ],
          );
        },
      },
    ]),
    generator("orta-dizi", 1, "Orta", [
      {
        name: "toplam ve ortalama",
        make: (r) => {
          const n = int(r, 3, 6);
          const a = Array.from({ length: n }, () => int(r, 10, 100));
          const t = a.reduce((x, y) => x + y, 0);
          return output(
            "Diziye oku, topla",
            prog([
              `int satis[${n}];`,
              `for (int i = 0; i < ${n}; i++) {`,
              "    std::cin >> satis[i];",
              "}",
              "int toplam = 0;",
              `for (int i = 0; i < ${n}; i++) {`,
              "    toplam += satis[i];",
              "}",
              `std::cout << toplam << " " << static_cast<double>(toplam) / ${n} << "\\n";`,
            ]),
            [`${t} ${avgText(t, n)}`],
            [
              "İlk döngü girdileri sırayla satis[0], satis[1]... kutularına yazar.",
              `İkinci döngü toplar: ${a.join(" + ")} = ${t}; ortalama ${t} / ${n} = ${avgText(t, n)}.`,
            ],
            [
              "Ortalama ondalıklı hesaplanıyor; cout en çok 6 anlamlı basamak yazar.",
            ],
            t % n
              ? [
                  {
                    output: [`${t} ${Math.trunc(t / n)}`],
                    message: "static_cast<double> ile bölme ondalıklı yapılır.",
                  },
                ]
              : [],
            a.map(String),
          );
        },
      },
      {
        name: "en büyüğün yeri",
        make: (r) => {
          const n = int(r, 4, 7);
          const a = pickDistinct(
            r,
            Array.from({ length: 90 }, (_, k) => k + 10),
            n,
          );
          const m = Math.max(...a);
          const idx = a.indexOf(m);
          return {
            kind: "predict",
            title: "En büyük nerede?",
            prompt: "Döngü bittiğinde enIyi kaç olur?",
            code: prog([
              `int a[${n}] = {${list(a)}};`,
              "int enIyi = 0;",
              `for (int i = 1; i < ${n}; i++) {`,
              "    if (a[i] > a[enIyi]) {",
              "        enIyi = i;",
              "    }",
              "}",
            ]),
            fields: [
              { key: "enIyi", label: "enIyi", answer: idx, format: "signed" },
            ],
            traps: [
              {
                values: { enIyi: m },
                message: "enIyi en büyük değeri değil, onun indisini tutar.",
              },
              {
                values: { enIyi: idx + 1 },
                message:
                  "İndis 0'dan başlar; sıra numarası değil indis istenir.",
              },
            ],
            hints: ["enIyi, o ana kadarki en büyük elemanın indisidir."],
            solution: [`En büyük eleman ${m}; indisi ${idx}.`],
          };
        },
      },
      {
        name: "güvenli döngü",
        make: (r) => {
          const n = int(r, 4, 10);
          return {
            kind: "choice",
            title: "Sınır içinde kal",
            prompt: `int a[${n}]; dizisinin bütün elemanlarını yazdırmak için hangi döngü başlığı doğrudur?`,
            code: [],
            questions: [
              choice(r, "Döngü", `for (int i = 0; i < ${n}; i++)`, {
                [`for (int i = 0; i <= ${n}; i++)`]: `Son turda a[${n}] okunur: sınır dışı erişim, tanımsız davranış.`,
                [`for (int i = 1; i <= ${n}; i++)`]: `a[0] atlanır ve a[${n}] okunur.`,
                [`for (int i = 1; i < ${n}; i++)`]: "İlk eleman a[0] atlanır.",
              }),
            ],
            hints: ["İlk indis 0, son indis boyut - 1."],
            solution: [`i 0'dan ${ek(n - 1, "e")} kadar gitmeli: i < ${n}.`],
          };
        },
      },
    ]),
    generator("zor-dizi", 1, "Zor", [
      {
        name: "ortalamanın üstü",
        make: (r) => {
          const n = int(r, 4, 6);
          const a = Array.from({ length: n }, () => int(r, 20, 100));
          const avg = a.reduce((x, y) => x + y, 0) / n;
          const up = a.filter((x) => x > avg);
          return output(
            "Ortalamadan yüksek notlar",
            prog([
              `int notlar[${n}];`,
              "int toplam = 0;",
              `for (int i = 0; i < ${n}; i++) {`,
              "    std::cin >> notlar[i];",
              "    toplam += notlar[i];",
              "}",
              `double ortalama = static_cast<double>(toplam) / ${n};`,
              "int sayac = 0;",
              `for (int i = 0; i < ${n}; i++) {`,
              "    if (notlar[i] > ortalama) {",
              '        std::cout << notlar[i] << "\\n";',
              "        sayac++;",
              "    }",
              "}",
              'std::cout << sayac << " kisi\\n";',
            ]),
            [...up.map(String), `${up.length} kisi`],
            [
              `Ortalama ${Number(avg.toPrecision(6))}.`,
              `Ortalamadan büyük olanlar sırayla yazılır: ${up.join(", ") || "yok"}.`,
            ],
            ["Önce ortalamayı hesapla, sonra her notu onunla karşılaştır."],
            [],
            a.map(String),
          );
        },
      },
      {
        name: "ters çevir",
        make: (r) => {
          const n = int(r, 4, 7);
          const a = Array.from({ length: n }, () => int(r, 1, 50));
          return output(
            "Yerinde ters çevirme",
            prog([
              `int a[${n}] = {${list(a)}};`,
              `for (int i = 0; i < ${n} / 2; i++) {`,
              "    int gecici = a[i];",
              `    a[i] = a[${n - 1} - i];`,
              `    a[${n - 1} - i] = gecici;`,
              "}",
              `for (int i = 0; i < ${n}; i++) {`,
              "    std::cout << a[i];",
              `    if (i < ${n - 1}) {`,
              '        std::cout << " ";',
              "    }",
              "}",
              'std::cout << "\\n";',
            ]),
            [[...a].reverse().join(" ")],
            [
              `${n} / 2 = ${Math.floor(n / 2)} tur: her turda baştaki ve sondaki eleman yer değiştirir.`,
              n % 2
                ? "Tek sayıda elemanda ortadaki eleman yerinde kalır."
                : "Çift sayıda elemanda bütün elemanlar yer değiştirir.",
            ],
            ["gecici değişkeni, üzerine yazılmadan önce a[i]'yi saklar."],
            [
              {
                output: [a.join(" ")],
                message:
                  "Döngü n / 2 tur döner; her çift yalnız bir kez değişir, sıra gerçekten ters çevrilir.",
              },
            ],
          );
        },
      },
      {
        name: "sola kaydır",
        make: (r) => {
          const n = int(r, 4, 6);
          const a = Array.from({ length: n }, () => int(r, 1, 9));
          const rot = [...a.slice(1), a[0] as number];
          return output(
            "Sırayı bir kaydır",
            prog([
              `int sira[${n}] = {${list(a)}};`,
              "int ilk = sira[0];",
              `for (int i = 0; i < ${n - 1}; i++) {`,
              "    sira[i] = sira[i + 1];",
              "}",
              `sira[${n - 1}] = ilk;`,
              `for (int i = 0; i < ${n}; i++) {`,
              "    std::cout << sira[i];",
              "}",
              'std::cout << "\\n";',
            ]),
            [rot.join("")],
            [
              "Her eleman bir sola kayar; en baştaki ilk değişkeninde saklanıp en sona yazılır.",
              `Döngü i < ${n - 1} ile durur; böylece sira[i + 1] hiçbir zaman sınırı aşmaz.`,
            ],
            ["Döngüden sonra son kutuya ne yazılıyor?"],
            [
              {
                output: [[...a.slice(1), a.at(-1) as number].join("")],
                message:
                  "Baştaki eleman kaybolmaz: ilk değişkeninde saklanıp sona yazılır.",
              },
            ],
          );
        },
      },
    ]),
  ],
  labLater: [
    "Sınır dışı erişimi hata ayıklayıcıyla ve adres temizleyiciyle (AddressSanitizer) gözlemle.",
  ],
  sources: [
    ref("language/array", "Dizi bildirimi"),
    ref("container/array", "std::array"),
    core("ES.27", "Yığında dizi için std::array kullan"),
  ],
};

/* ================= Ders: Çok boyutlu diziler ================= */

const GRID_TRACE = prog([
  "int satis[2][3] = {{4, 7, 2}, {5, 1, 6}};",
  "for (int s = 0; s < 2; s++) {",
  "    int toplam = 0;",
  "    for (int g = 0; g < 3; g++) {",
  "        toplam += satis[s][g];",
  "    }",
  '    std::cout << "Sube " << s + 1 << ": " << toplam << "\\n";',
  "}",
]);

const GRID = [
  [4, 7, 2],
  [5, 1, 6],
];

const gridSteps = (): TraceStep[] => {
  const steps: TraceStep[] = [];
  const out: string[] = [];
  GRID.forEach((row, s) => {
    steps.push(
      st(
        4,
        { s: `${s}` },
        [...out],
        `Dış döngü: s = ${s} → ${s + 1}. şube (satır ${s}).`,
      ),
    );
    steps.push(
      st(
        5,
        { s: `${s}`, toplam: "0" },
        [...out],
        "Her şubenin toplamı 0'dan başlar.",
      ),
    );
    let t = 0;
    row.forEach((v, g) => {
      steps.push(
        st(
          6,
          { s: `${s}`, g: `${g}`, "satis[s][g]": `${v}`, toplam: `${t}` },
          [...out],
          `g = ${g}: satis[${s}][${g}] = ${v}.`,
        ),
      );
      t += v;
      steps.push(
        st(
          7,
          { s: `${s}`, g: `${g}`, "satis[s][g]": `${v}`, toplam: `${t}` },
          [...out],
          `toplam = ${t - v} + ${v} = ${t}.`,
        ),
      );
    });
    steps.push(
      st(
        6,
        { s: `${s}`, g: "3", toplam: `${t}` },
        [...out],
        "g = 3, 3 < 3 yanlış: iç döngü biter.",
      ),
    );
    out.push(`Sube ${s + 1}: ${t}`);
    steps.push(
      st(
        9,
        { s: `${s}`, toplam: `${t}` },
        [...out],
        `${s + 1}. şubenin toplamı yazılır.`,
      ),
    );
  });
  steps.push(
    st(4, { s: "2" }, [...out], "s = 2, 2 < 2 yanlış: dış döngü biter."),
  );
  return steps;
};

const cokBoyutlu: LessonContent = {
  id: "cpp.c06-cok-boyutlu-diziler",
  topic: "cpp.C06.cok-boyutlu-diziler",
  why: "Birçok veri tablo biçimindedir: şubelerin günlük satışları, sinema salonundaki koltuklar, bir oyun tahtası. İki boyutlu dizi, satır ve sütun numarasıyla erişilen bir tablodur.",
  use: "Satranç ve mayın tarlası gibi oyun tahtaları, haftalık ders programı, piksel ızgaraları ve şube–gün satış tabloları iki boyutlu dizilerle tutulur.",
  intro: [
    {
      heading: "Satır ve sütun",
      paragraphs: [
        "int satis[2][3]; tanımı 2 satır ve 3 sütundan oluşan bir tablodur: toplam 6 eleman. İlk köşeli parantez satırı, ikincisi sütunu seçer. satis[1][2] ikinci satırın üçüncü elemanıdır. Her iki indis de 0'dan başlar.",
        "Başlatırken her satır kendi süslü parantezinde yazılır.",
      ],
      table: {
        head: ["", "Sütun 0", "Sütun 1", "Sütun 2"],
        rows: [
          ["Satır 0", "4", "7", "2"],
          ["Satır 1", "5", "1", "6"],
        ],
      },
      code: prog([
        "int satis[2][3] = {{4, 7, 2}, {5, 1, 6}};",
        'std::cout << satis[0][1] << " " << satis[1][2] << "\\n";',
      ]),
      output: ["7 6"],
    },
    {
      heading: "İç içe döngüyle dolaşma",
      paragraphs: [
        "Bütün tabloyu dolaşmak için iç içe döngü kullanılır: dış döngü satırları, iç döngü bir satırdaki sütunları gezer. Adım adım izlemede her şubenin (satırın) toplamı ayrı ayrı bulunuyor.",
      ],
      code: prog([
        "int t[2][3] = {{1, 2, 3}, {4, 5, 6}};",
        "for (int s = 0; s < 2; s++) {",
        "    for (int k = 0; k < 3; k++) {",
        '        std::cout << t[s][k] << " ";',
        "    }",
        '    std::cout << "\\n";',
        "}",
      ]),
      output: ["1 2 3 ", "4 5 6 "],
    },
    {
      heading: "Sütun toplamı",
      paragraphs: [
        "Sütun toplamı için döngülerin sırası değişir: dış döngü sütunları, iç döngü satırları dolaşır. Hangi indisin dışarıda olduğu, neyin toplandığını belirler.",
      ],
      code: prog([
        "int satis[2][3] = {{4, 7, 2}, {5, 1, 6}};",
        "for (int g = 0; g < 3; g++) {",
        "    int toplam = 0;",
        "    for (int s = 0; s < 2; s++) {",
        "        toplam += satis[s][g];",
        "    }",
        '    std::cout << "Gun " << g + 1 << ": " << toplam << "\\n";',
        "}",
      ]),
      output: ["Gun 1: 9", "Gun 2: 8", "Gun 3: 8"],
    },
  ],
  details: [
    {
      heading: "Bellekteki yerleşim",
      paragraphs: [
        "Bellek tek boyutludur; iki boyutlu dizi satır satır art arda yerleştirilir (row-major order). int t[2][3] için sıra t[0][0], t[0][1], t[0][2], t[1][0], t[1][1], t[1][2] olur. t[s][k] elemanı baştan s × 3 + k eleman ileridedir.",
        "Bu yüzden satır satır dolaşmak belleği sırayla okur ve genellikle daha hızlıdır.",
      ],
      table: {
        head: ["Bellek sırası", "0", "1", "2", "3", "4", "5"],
        rows: [
          [
            "Eleman",
            "t[0][0]",
            "t[0][1]",
            "t[0][2]",
            "t[1][0]",
            "t[1][1]",
            "t[1][2]",
          ],
        ],
      },
    },
    {
      heading: "Her indisin kendi sınırı",
      paragraphs: [
        "Satır indisi 0 ile satır sayısı - 1, sütun indisi 0 ile sütun sayısı - 1 arasında olmalıdır. t[0][3] gibi bir erişim bellekte t[1][0]'a denk gelse bile sınır dışıdır ve tanımsız davranıştır.",
      ],
    },
    {
      heading: "Daha fazla boyut",
      paragraphs: [
        "int k[2][3][4]; üç boyutlu bir dizidir (2 × 3 × 4 = 24 eleman). Boyut sayısı arttıkça kod okunmaz hale gelir; gerçek programlarda böyle veriler çoğu zaman yapılarla ve kütüphane türleriyle tutulur.",
      ],
    },
  ],
  trace: {
    code: GRID_TRACE,
    vars: ["s", "g", "satis[s][g]", "toplam"],
    steps: [
      st(
        null,
        {},
        [],
        "2 şubenin 3 günlük satışları tabloda. Her şubenin (satırın) toplamı bulunacak.",
      ),
      st(3, {}, [], "Tablo oluşur: 1. satır 4, 7, 2; 2. satır 5, 1, 6."),
      ...gridSteps(),
    ],
  },
  terms: [
    {
      tr: "İki boyutlu dizi",
      en: "two-dimensional array",
      meaning: "Satır ve sütun indisiyle erişilen tablo biçimli dizi.",
    },
    {
      tr: "Satır öncelikli yerleşim",
      en: "row-major order",
      meaning: "Tablonun bellekte satır satır art arda saklanması.",
    },
    {
      tr: "Matris",
      en: "matrix",
      meaning: "Sayılardan oluşan dikdörtgen tablo.",
    },
  ],
  mistakes: [
    {
      mistake: "Satır ve sütun indisini karıştırmak",
      why: "t[k][s] yazmak başka bir elemanı okur; tablo kare değilse sınır da aşılabilir.",
      fix: "İlk indis satır, ikinci indis sütun; anlamlı adlar (satir, sutun) kullan.",
    },
    {
      mistake: "Toplayıcıyı yanlış yerde sıfırlamak",
      why: "Satır toplamı için toplam dış döngüde sıfırlanmalı; döngülerden önce sıfırlanırsa satırlar birbirine eklenir.",
      fix: "Her satır için ayrı toplam isteniyorsa toplam = 0 satırını dış döngünün içine yaz.",
    },
    {
      mistake: "Sütun sayısını yazmayı unutmak",
      why: "int t[][] = {...}; derlenmez; yalnız ilk boyut boş bırakılabilir.",
      fix: "int t[][3] = {...}; ya da iki boyutu da yaz.",
    },
  ],
  realWorld: [
    "Sinema bilet sistemi her koltuğun dolu (1) ya da boş (0) olduğunu sıra × koltuk tablosunda tutar.",
    "Bir resim dosyası piksellerin renk değerlerini yükseklik × genişlik tablosunda saklar.",
    "Okul ders programı gün × ders saati tablosudur.",
  ],
  exercises: [
    generator("kolay-tablo", 1, "Kolay", [
      {
        name: "eleman seç",
        make: (r, first) => {
          const R = first ? 2 : int(r, 2, 3);
          const C = first ? 3 : int(r, 3, 4);
          const t = Array.from({ length: R }, () =>
            Array.from({ length: C }, () => int(r, 1, 30)),
          );
          const a = int(r, 0, R - 1);
          const b = int(r, 0, C - 1);
          const v = t[a]?.[b] as number;
          return {
            kind: "predict",
            title: "Satır ve sütun",
            prompt: `t[${a}][${b}] kaç?`,
            code: prog([
              `int t[${R}][${C}] = {${t.map((row) => `{${list(row)}}`).join(", ")}};`,
              `int x = t[${a}][${b}];`,
            ]),
            fields: [{ key: "x", label: "x", answer: v, format: "signed" }],
            traps:
              b < R && a < C
                ? [
                    {
                      values: { x: t[b]?.[a] as number },
                      message: "İlk indis satır, ikinci indis sütundur.",
                    },
                  ]
                : [],
            hints: [
              "Satırlar süslü parantez gruplarıdır; ikisi de 0'dan numaralanır.",
            ],
            solution: [
              `Satır ${a}: {${list(t[a] as number[])}}; bu satırın ${b}. indisi ${v}.`,
            ],
          };
        },
      },
      {
        name: "eleman sayısı",
        make: (r) => {
          const R = int(r, 2, 9);
          const C = int(r, 2, 12);
          const ctx = pick(r, [
            { decl: `bool koltuk[${R}][${C}];`, what: "sinema salonu" },
            { decl: `int pikseller[${R}][${C}];`, what: "küçük resim" },
            {
              decl: `double satis[${R}][${C}];`,
              what: "şube–gün satış tablosu",
            },
          ]);
          return {
            kind: "choice",
            title: "Kaç eleman?",
            prompt: `${ctx.decl} (${ctx.what}) kaç eleman içerir?`,
            code: [],
            questions: [
              choice(r, "Eleman sayısı", `${R * C}`, {
                [`${R + C}`]: "Satır ve sütun sayısı toplanmaz, çarpılır.",
                [`${(R - 1) * (C - 1)}`]:
                  "Bunlar son indislerdir, boyut değil.",
                [`${R * C - 1}`]: "Eleman sayısı tam olarak satır × sütundur.",
              }),
            ],
            hints: ["Her satırda kaç eleman var? Kaç satır var?"],
            solution: [`${R} satır × ${C} sütun = ${R * C} eleman.`],
          };
        },
      },
      {
        name: "satır yazdır",
        make: (r) => {
          const R = int(r, 2, 3);
          const C = int(r, 2, 4);
          const t = Array.from({ length: R }, () =>
            Array.from({ length: C }, () => int(r, 0, 9)),
          );
          const s = int(r, 0, R - 1);
          return output(
            "Bir satırı yazdır",
            prog([
              `int t[${R}][${C}] = {${t.map((row) => `{${list(row)}}`).join(", ")}};`,
              `for (int k = 0; k < ${C}; k++) {`,
              `    std::cout << t[${s}][k];`,
              "}",
              'std::cout << "\\n";',
            ]),
            [(t[s] as number[]).join("")],
            [`Satır ${s} sabit, sütun k 0'dan ${ek(C - 1, "e")} değişir.`],
            ["Hangi indis sabit, hangisi değişiyor?"],
            [],
          );
        },
      },
    ]),
    generator("orta-tablo", 1, "Orta", [
      {
        name: "sütun toplamları",
        make: (r) => {
          const R = int(r, 2, 3);
          const C = int(r, 2, 4);
          const t = Array.from({ length: R }, () =>
            Array.from({ length: C }, () => int(r, 1, 20)),
          );
          const sums = Array.from({ length: C }, (_, g) =>
            t.reduce((a, row) => a + (row[g] as number), 0),
          );
          return output(
            "Günlük toplam",
            prog([
              `int satis[${R}][${C}] = {${t.map((row) => `{${list(row)}}`).join(", ")}};`,
              `for (int g = 0; g < ${C}; g++) {`,
              "    int toplam = 0;",
              `    for (int s = 0; s < ${R}; s++) {`,
              "        toplam += satis[s][g];",
              "    }",
              '    std::cout << toplam << "\\n";',
              "}",
            ]),
            sums.map(String),
            [
              "Dış döngü sütunları dolaşıyor: her sütunun bütün satırlardaki değerleri toplanır.",
            ],
            ["Dış döngüde hangi indis var?"],
            [
              {
                output: t.map((row) => `${row.reduce((a, b) => a + b, 0)}`),
                message:
                  "Bunlar satır toplamları. Dış döngü g (sütun) üzerinde döndüğü için sütun toplamları yazılır.",
              },
            ],
          );
        },
      },
      {
        name: "köşegen",
        make: (r) => {
          const n = 3;
          const t = Array.from({ length: n }, () =>
            Array.from({ length: n }, () => int(r, 1, 9)),
          );
          const anti = r() < 0.5;
          const sum = t.reduce(
            (a, row, i) => a + (row[anti ? n - 1 - i : i] as number),
            0,
          );
          return {
            kind: "predict",
            title: "Köşegen toplamı",
            prompt: "Döngü bittiğinde toplam kaç olur?",
            code: prog([
              `int m[3][3] = {${t.map((row) => `{${list(row)}}`).join(", ")}};`,
              "int toplam = 0;",
              "for (int i = 0; i < 3; i++) {",
              `    toplam += m[i][${anti ? "2 - i" : "i"}];`,
              "}",
            ]),
            fields: [
              { key: "toplam", label: "toplam", answer: sum, format: "signed" },
            ],
            traps: [
              {
                values: {
                  toplam: t.reduce(
                    (a, row, i) => a + (row[anti ? i : n - 1 - i] as number),
                    0,
                  ),
                },
                message: anti
                  ? "m[i][2 - i] sağ üstten sol alta giden köşegendir."
                  : "m[i][i] sol üstten sağ alta giden köşegendir.",
              },
            ],
            hints: ["i = 0, 1, 2 için hangi elemanların toplandığını yaz."],
            solution: [
              `Toplanan elemanlar: ${t.map((_, i) => `m[${i}][${anti ? 2 - i : i}]`).join(", ")} → ${t.map((row, i) => row[anti ? 2 - i : i]).join(" + ")} = ${sum}.`,
            ],
          };
        },
      },
      {
        name: "çevir",
        make: (r) => {
          const R = 2;
          const C = int(r, 2, 4);
          const t = Array.from({ length: R }, () =>
            Array.from({ length: C }, () => int(r, 1, 9)),
          );
          return output(
            "Satırları sütun yap",
            prog([
              `int t[${R}][${C}] = {${t.map((row) => `{${list(row)}}`).join(", ")}};`,
              `for (int k = 0; k < ${C}; k++) {`,
              `    for (int s = 0; s < ${R}; s++) {`,
              "        std::cout << t[s][k];",
              "    }",
              '    std::cout << "\\n";',
              "}",
            ]),
            Array.from({ length: C }, (_, k) =>
              t.map((row) => row[k]).join(""),
            ),
            [
              "Dış döngü sütunları dolaştığı için her çıktı satırı bir sütundur: tablo çevrilmiş (transpoze) olarak yazılır.",
            ],
            ["İlk çıktı satırında hangi elemanlar var?"],
            [
              {
                output: t.map((row) => row.join("")),
                message:
                  "Dış döngü k (sütun) üzerinde; her çıktı satırı bir sütunu yazar.",
              },
            ],
          );
        },
      },
    ]),
    generator("zor-tablo", 2, "Zor", [
      {
        name: "bellek sırası",
        make: (r) => {
          const R = int(r, 2, 5);
          const C = int(r, 3, 6);
          const a = int(r, 0, R - 1);
          const b = int(r, a ? 0 : 1, C - 1);
          return {
            kind: "predict",
            title: "Bellekte kaçıncı?",
            prompt: `int t[${R}][${C}]; dizisinde t[${a}][${b}] elemanı bellekte baştan kaç eleman ileridedir? (t[0][0] için 0)`,
            code: [],
            fields: [
              {
                key: "k",
                label: "uzaklık",
                answer: a * C + b,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { k: b * R + a },
                message:
                  "Yerleşim satır satırdır: önce tam satırlar (her biri sütun sayısı kadar) geçilir.",
              },
              {
                values: { k: a * R + b },
                message: `Bir satırda ${C} eleman vardır; satır sayısıyla değil sütun sayısıyla çarp.`,
              },
            ],
            hints: ["Önünde kaç tam satır var? Her satırda kaç eleman var?"],
            solution: [`${a} tam satır × ${C} eleman + ${b} = ${a * C + b}.`],
          };
        },
      },
      {
        name: "en büyük ve yeri",
        make: (r) => {
          const R = int(r, 2, 3);
          const C = int(r, 3, 4);
          const vals = pickDistinct(
            r,
            Array.from({ length: 90 }, (_, k) => k + 10),
            R * C,
          );
          const t = Array.from({ length: R }, (_, i) =>
            vals.slice(i * C, i * C + C),
          );
          const m = Math.max(...vals);
          const pos = vals.indexOf(m);
          return output(
            "En yüksek satış",
            prog([
              `int t[${R}][${C}] = {${t.map((row) => `{${list(row)}}`).join(", ")}};`,
              "int es = 0;",
              "int ek = 0;",
              `for (int s = 0; s < ${R}; s++) {`,
              `    for (int k = 0; k < ${C}; k++) {`,
              "        if (t[s][k] > t[es][ek]) {",
              "            es = s;",
              "            ek = k;",
              "        }",
              "    }",
              "}",
              'std::cout << t[es][ek] << " " << es << " " << ek << "\\n";',
            ]),
            [`${m} ${Math.floor(pos / C)} ${pos % C}`],
            [
              `En büyük değer ${m}; satır ${Math.floor(pos / C)}, sütun ${pos % C}.`,
            ],
            [
              "es ve ek o ana kadarki en büyük elemanın satır ve sütununu tutar.",
            ],
          );
        },
      },
      {
        name: "dolu koltuk",
        make: (r) => {
          const R = int(r, 2, 4);
          const C = int(r, 4, 6);
          const t = Array.from({ length: R }, () =>
            Array.from({ length: C }, () => (r() < 0.5 ? 1 : 0)),
          );
          const counts = t.map((row) => row.filter((x) => x === 1).length);
          const best = counts.indexOf(Math.max(...counts));
          return output(
            "Salon doluluğu",
            prog([
              `int koltuk[${R}][${C}] = {${t.map((row) => `{${list(row)}}`).join(", ")}};`,
              "int enDolu = 0;",
              "int enCok = -1;",
              `for (int s = 0; s < ${R}; s++) {`,
              "    int dolu = 0;",
              `    for (int k = 0; k < ${C}; k++) {`,
              "        if (koltuk[s][k] == 1) {",
              "            dolu++;",
              "        }",
              "    }",
              '    std::cout << "Sira " << s + 1 << ": " << dolu << "\\n";',
              "    if (dolu > enCok) {",
              "        enCok = dolu;",
              "        enDolu = s;",
              "    }",
              "}",
              'std::cout << "En dolu: " << enDolu + 1 << "\\n";',
            ]),
            [
              ...counts.map((c, i) => `Sira ${i + 1}: ${c}`),
              `En dolu: ${best + 1}`,
            ],
            [
              "Her sırada 1'ler sayılır; dolu her sıra için 0'dan başlar.",
              "> kullanıldığı için eşitlikte ilk en dolu sıra kalır.",
            ],
            ["dolu değişkeni hangi döngünün içinde sıfırlanıyor?"],
          );
        },
      },
    ]),
  ],
  sources: [
    ref("language/array", "Dizi bildirimi (çok boyutlu diziler)"),
    iso("[dcl.array]", "Diziler"),
  ],
};

/* ================= Ders: Karakterler ================= */

const CHAR_TRACE = prog(
  [
    "char sifre[5] = {'T', 'r', '2', '0', '!'};",
    "int buyuk = 0;",
    "int rakam = 0;",
    "for (int i = 0; i < 5; i++) {",
    "    char c = sifre[i];",
    "    if (std::isupper(static_cast<unsigned char>(c))) {",
    "        buyuk++;",
    "    } else if (std::isdigit(static_cast<unsigned char>(c))) {",
    "        rakam++;",
    "    }",
    "}",
    'std::cout << buyuk << " buyuk, " << rakam << " rakam\\n";',
  ],
  ["#include <cctype>", "#include <iostream>"],
);

const SIFRE = ["T", "r", "2", "0", "!"];

const charSteps = (): TraceStep[] => {
  const steps: TraceStep[] = [];
  let b = 0;
  let d = 0;
  SIFRE.forEach((c, i) => {
    const base = { i: `${i}`, buyuk: `${b}`, rakam: `${d}` };
    steps.push(st(7, base, [], `i = ${i}, ${i} < 5 doğru.`));
    steps.push(
      st(8, { ...base, c: `'${c}'` }, [], `c = sifre[${i}] = '${c}'.`),
    );
    const up = /[A-Z]/.test(c);
    const dig = /[0-9]/.test(c);
    steps.push(
      st(
        9,
        { ...base, c: `'${c}'` },
        [],
        up ? `'${c}' büyük harf: isupper doğru.` : `'${c}' büyük harf değil.`,
      ),
    );
    if (up) {
      b++;
      steps.push(
        st(10, { ...base, c: `'${c}'`, buyuk: `${b}` }, [], "buyuk bir artar."),
      );
      return;
    }
    steps.push(
      st(
        11,
        { ...base, c: `'${c}'` },
        [],
        dig
          ? `'${c}' rakam: isdigit doğru.`
          : `'${c}' rakam da değil; iki kol da atlanır.`,
      ),
    );
    if (dig) {
      d++;
      steps.push(
        st(12, { ...base, c: `'${c}'`, rakam: `${d}` }, [], "rakam bir artar."),
      );
    }
  });
  steps.push(
    st(7, { i: "5", buyuk: `${b}`, rakam: `${d}` }, [], "i = 5: döngü biter."),
  );
  steps.push(
    st(
      15,
      { buyuk: `${b}`, rakam: `${d}` },
      [`${b} buyuk, ${d} rakam`],
      "Sonuç yazılır.",
    ),
  );
  return steps;
};

const ESCAPES: { code: string; out: string; why: string }[] = [
  {
    code: '"C:\\\\dosya"',
    out: "C:\\dosya",
    why: "\\\\ tek bir ters eğik çizgi yazar.",
  },
  {
    code: '"Ali \\"Usta\\""',
    out: 'Ali "Usta"',
    why: '\\" metnin içine çift tırnak koyar.',
  },
  {
    code: '"It\\\'s"',
    out: "It's",
    why: "\\' tek tırnak yazar (metinde \\ olmadan da yazılabilir).",
  },
];

const karakterler: LessonContent = {
  id: "cpp.c06-karakterler",
  topic: "cpp.C06.karakterler",
  why: "Metinlerle çalışmanın temeli tek tek karakterlerdir. Bir parolanın büyük harf içerip içermediğini denetlemek, bir harfi büyütmek ya da '7' karakterini 7 sayısına çevirmek için char türünün aslında bir sayı kodu olduğunu bilmek gerekir.",
  use: "Parola kurallarını denetlemek, kullanıcı girdisini büyük harfe çevirmek, plaka ya da kimlik numarası gibi kodlarda harf–rakam ayrımı yapmak ve basit şifreleme karakter işlemleriyle yapılır.",
  intro: [
    {
      heading: "char bir sayı kodudur",
      paragraphs: [
        "char türü tek bir karakter tutar ve tek tırnakla yazılır: 'A', 'z', '7', '!'. Bellekte aslında bir sayıdır; hangi karakterin hangi sayıyla gösterileceğini ASCII tablosu belirler: 'A' = 65, 'a' = 97, '0' = 48.",
        "Harfler ve rakamlar tabloda sıralıdır: 'B' = 'A' + 1, '9' = '0' + 9. Bu sayede karakterlerle aritmetik yapılabilir.",
      ],
      code: prog([
        "char harf = 'A';",
        'std::cout << harf << " " << static_cast<int>(harf) << "\\n";',
        "char sonraki = harf + 2;",
        'std::cout << sonraki << "\\n";',
      ]),
      output: ["A 65", "C"],
    },
    {
      heading: "Rakam karakteri ve sayı",
      paragraphs: [
        "'7' karakteri ile 7 sayısı farklıdır: '7' karakterinin kodu 55'tir. Bir rakam karakterini sayıya çevirmek için '0' çıkarılır: '7' - '0' = 55 - 48 = 7.",
      ],
      code: prog([
        "char c = '7';",
        "int deger = c - '0';",
        'std::cout << deger * 2 << "\\n";',
      ]),
      output: ["14"],
    },
    {
      heading: "<cctype> fonksiyonları",
      paragraphs: [
        "<cctype> başlığı karakter sınayan ve dönüştüren fonksiyonlar içerir: std::isupper (büyük harf mi), std::islower, std::isdigit (rakam mı), std::isalpha (harf mi), std::isspace (boşluk mu); std::toupper ve std::tolower dönüştürür.",
        "Bu fonksiyonlara char'ı static_cast<unsigned char>(c) ile vermek güvenli yoldur. toupper sonucu int döndürür; char'a geri koymak için static_cast<char> kullanılır.",
      ],
      code: prog(
        [
          "char c = 'k';",
          "char b = static_cast<char>(std::toupper(static_cast<unsigned char>(c)));",
          'std::cout << b << "\\n";',
        ],
        ["#include <cctype>", "#include <iostream>"],
      ),
      output: ["K"],
    },
    {
      heading: "Kaçış dizileri",
      paragraphs: [
        "Bazı karakterler doğrudan yazılamaz; ters eğik çizgiyle başlayan kaçış dizileri (escape sequence) kullanılır: \\n yeni satır, \\t sekme, \\\\ ters eğik çizgi, \\' tek tırnak, \\\" çift tırnak.",
      ],
      code: prog([
        'std::cout << "Dosya: C:\\\\notlar\\n";',
        'std::cout << "Ona \\"merhaba\\" de\\n";',
      ]),
      output: ["Dosya: C:\\notlar", 'Ona "merhaba" de'],
    },
  ],
  details: [
    {
      heading: "Neden unsigned char'a çevrilir?",
      paragraphs: [
        "char bazı derleyicilerde işaretlidir; ASCII dışındaki bir bayt (ör. UTF-8'deki Türkçe harflerin parçaları) negatif bir değer olabilir. <cctype> fonksiyonlarına EOF dışında negatif bir değer vermek tanımsız davranıştır. static_cast<unsigned char> değeri 0–255 aralığına taşır.",
      ],
    },
    {
      heading: "Türkçe karakterler ve kodlama sınırı",
      paragraphs: [
        "ASCII yalnız İngilizce harfleri kapsar. ç, ğ, ı, ö, ş, ü gibi harfler UTF-8 kodlamasında 2 bayt kaplar ve tek bir char'a sığmaz. Bu yüzden 'ğ' gibi bir karakter sabiti beklendiği gibi çalışmaz ve std::toupper Türkçe harfleri doğru büyütmez (i → İ dönüşümünü de bilmez).",
        'Bu derste programların çıktıları bilerek ASCII tutuldu ("Carsamba" gibi). Türkçe metin işlemek için kodlamayı bilen kütüphaneler gerekir.',
      ],
      code: [
        "char h = 'ğ';   // HATALI: 'ğ' UTF-8'de 2 bayttır, tek char'a sığmaz",
      ],
    },
    {
      heading: "char ile sayı yazdırma",
      paragraphs: [
        "std::cout bir char'ı karakter olarak yazar. Kodunu görmek için static_cast<int>(c) yazılır. Tersine bir int'i karakter olarak yazdırmak için static_cast<char>(65) kullanılır.",
      ],
    },
  ],
  trace: {
    code: CHAR_TRACE,
    vars: ["i", "c", "buyuk", "rakam"],
    steps: [
      st(
        null,
        {},
        [],
        "Bir parolanın büyük harf ve rakam sayısı bulunacak: T, r, 2, 0, !",
      ),
      st(4, {}, [], "Karakter dizisi oluşur."),
      st(5, { buyuk: "0" }, [], "buyuk = 0."),
      st(6, { buyuk: "0", rakam: "0" }, [], "rakam = 0."),
      ...charSteps(),
    ],
  },
  terms: [
    {
      tr: "Karakter",
      en: "character",
      meaning: "Harf, rakam, noktalama ya da boşluk gibi tek bir simge.",
    },
    {
      tr: "Karakter kodu",
      en: "character code",
      meaning: "Bir karakteri gösteren sayı (ör. ASCII'de 'A' = 65).",
    },
    {
      tr: "Kaçış dizisi",
      en: "escape sequence",
      meaning: "\\n gibi, ters eğik çizgiyle başlayan özel karakter yazımı.",
    },
    {
      tr: "Karakter kodlaması",
      en: "character encoding",
      meaning:
        "Karakterlerin baytlara nasıl çevrileceğini belirleyen kural (ASCII, UTF-8).",
    },
  ],
  mistakes: [
    {
      mistake: "Karakter yerine çift tırnak kullanmak",
      why: '"A" bir metindir (string), \'A\' tek bir karakterdir; char c = "A"; derlenmez.',
      fix: "Tek karakter için tek tırnak kullan.",
    },
    {
      mistake: "'7' karakterini 7 sayısı sanmak",
      why: "'7' karakterinin kodu 55'tir; '7' * 2 = 110 olur.",
      fix: "Rakamı sayıya çevirmek için c - '0' yaz.",
    },
    {
      mistake: "toupper sonucunu yazdırıp sayı görmek",
      why: "std::toupper int döndürür; cout onu sayı olarak yazar (ör. 75).",
      fix: "Sonucu static_cast<char> ile char'a çevir.",
    },
    {
      mistake: "Türkçe harfleri tek char sanmak",
      why: "UTF-8'de ç, ğ, ş gibi harfler birden fazla bayttır.",
      fix: "Karakter işlemlerini ASCII ile sınırla ya da kodlamayı bilen bir kütüphane kullan.",
    },
  ],
  realWorld: [
    "Kayıt formları parolada en az bir büyük harf ve bir rakam olup olmadığını karakter sınamalarıyla denetler.",
    "Araç plakası doğrulayan bir program harf ve rakam bölümlerini isalpha ve isdigit ile ayırır.",
    'Kullanıcı adlarını küçük harfe çeviren bir sistem, "Ali" ve "ali" girişlerini aynı hesap olarak tanır.',
  ],
  exercises: [
    generator("kolay-karakter", 1, "Kolay", [
      {
        name: "karakter kodu",
        make: (r, first) => {
          const base = first ? "A" : pick(r, ["A", "a", "0"]);
          const k = first ? 3 : int(r, 1, base === "0" ? 9 : 20);
          const code = (base.codePointAt(0) as number) + k;
          return {
            kind: "predict",
            title: "Kod hesapla",
            prompt: `'A' = 65, 'a' = 97, '0' = 48. kod değişkeni kaç olur?`,
            code: prog([`char c = '${base}' + ${k};`, "int kod = c;"]),
            fields: [
              { key: "kod", label: "kod", answer: code, format: "signed" },
            ],
            traps: [
              {
                values: { kod: k },
                message: `'${base}' karakterinin kodu 0 değil, ${ek(base.codePointAt(0) as number, "dir")}.`,
              },
            ],
            hints: ["Karakterler tabloda sıralıdır."],
            solution: [
              `${base.codePointAt(0)} + ${k} = ${code}; c = '${String.fromCodePoint(code)}'.`,
            ],
          };
        },
      },
      {
        name: "harf ilerlet",
        make: (r) => {
          const start = int(r, 0, 20);
          const n = int(r, 3, 5);
          const upper = r() < 0.5;
          const base = upper ? 65 : 97;
          const letters = Array.from({ length: n }, (_, i) =>
            String.fromCodePoint(base + start + i),
          );
          return output(
            "Harf sırası",
            prog([
              `char h = '${letters[0]}';`,
              `for (int i = 0; i < ${n}; i++) {`,
              "    std::cout << h;",
              "    h++;",
              "}",
              'std::cout << "\\n";',
            ]),
            [letters.join("")],
            [
              "h++ karakter kodunu bir artırır; alfabede bir sonraki harfe geçilir.",
            ],
            ["Her turda önce yazılır, sonra artırılır."],
            [
              {
                output: [letters.map((c) => c.codePointAt(0)).join("")],
                message:
                  "h bir char olduğu için cout onu karakter olarak yazar, kod olarak değil.",
              },
            ],
          );
        },
      },
      {
        name: "kaçış dizisi",
        make: (r) => {
          const e = pick(r, ESCAPES);
          const wrong = Object.fromEntries(
            ESCAPES.filter((x) => x.code !== e.code).map((x) => [
              x.code,
              `Bu metin ekrana ${x.out} yazar.`,
            ]),
          );
          wrong['"C:\\dosya"'] =
            "\\d standart bir kaçış dizisi değildir; derleyici uyarı verir ve ters eğik çizgi ekrana yazılmaz.";
          return {
            kind: "choice",
            title: "Kaçış dizisi",
            prompt: `Ekrana tam olarak ${e.out} yazdırmak için std::cout << ___; boşluğuna hangisi yazılmalı?`,
            code: [],
            questions: [choice(r, "Metin", e.code, wrong)],
            hints: [
              "Ters eğik çizgi ve tırnak işaretleri metnin içinde kaçış dizisi ister.",
            ],
            solution: [`${e.code}: ${e.why}`],
          };
        },
      },
    ]),
    generator("orta-karakter", 1, "Orta", [
      {
        name: "büyük harfe çevir",
        make: (r) => {
          const words = [
            "kalem",
            "masa",
            "ders",
            "kitap",
            "Plaka34",
            "anahtar",
            "Not9",
          ];
          const w = pick(r, words);
          return output(
            "toupper ile çevir",
            prog(
              [
                `char kelime[${w.length}] = {${[...w].map((c) => `'${c}'`).join(", ")}};`,
                `for (int i = 0; i < ${w.length}; i++) {`,
                "    char b = static_cast<char>(std::toupper(static_cast<unsigned char>(kelime[i])));",
                "    std::cout << b;",
                "}",
                'std::cout << "\\n";',
              ],
              ["#include <cctype>", "#include <iostream>"],
            ),
            [w.toUpperCase()],
            [
              "toupper küçük harfleri büyütür; büyük harfler ve rakamlar olduğu gibi kalır.",
            ],
            ["Rakamlar ne olur?"],
          );
        },
      },
      {
        name: "rakamdan sayı",
        make: (r) => {
          const digits = Array.from({ length: int(r, 3, 4) }, (_, i) =>
            i === 0 ? int(r, 1, 9) : int(r, 0, 9),
          );
          const val = Number(digits.join(""));
          return {
            kind: "predict",
            title: "Karakterlerden sayı kur",
            prompt: "Döngü bittiğinde sayi kaç olur?",
            code: prog([
              `char kod[${digits.length}] = {${digits.map((d) => `'${d}'`).join(", ")}};`,
              "int sayi = 0;",
              `for (int i = 0; i < ${digits.length}; i++) {`,
              "    sayi = sayi * 10 + (kod[i] - '0');",
              "}",
            ]),
            fields: [
              { key: "sayi", label: "sayi", answer: val, format: "signed" },
            ],
            traps: [
              {
                values: { sayi: digits.reduce((a, b) => a + b, 0) },
                message:
                  "Rakamlar toplanmıyor: her turda önceki değer 10 ile çarpılıp yeni rakam ekleniyor.",
              },
            ],
            hints: ["Her turda sayi = sayi × 10 + rakam."],
            solution: [
              `sayi: ${digits.map((_, i) => Number(digits.slice(0, i + 1).join(""))).join(" → ")}.`,
              "kod[i] - '0' karakteri rakam değerine çevirir.",
            ],
          };
        },
      },
      {
        name: "sınıflandır",
        make: (r) => {
          const pool = ["A", "b", "7", "?", "Z", "q", "3", "-", "M", "0", "x"];
          const cs = pickDistinct(r, pool, int(r, 5, 7));
          const h = cs.filter((c) => /[A-Za-z]/.test(c)).length;
          const d = cs.filter((c) => /[0-9]/.test(c)).length;
          return output(
            "Harf, rakam, diğer",
            prog(
              [
                `char kod[${cs.length}] = {${cs.map((c) => `'${c}'`).join(", ")}};`,
                "int harf = 0;",
                "int rakam = 0;",
                "int diger = 0;",
                `for (int i = 0; i < ${cs.length}; i++) {`,
                "    unsigned char c = static_cast<unsigned char>(kod[i]);",
                "    if (std::isalpha(c)) {",
                "        harf++;",
                "    } else if (std::isdigit(c)) {",
                "        rakam++;",
                "    } else {",
                "        diger++;",
                "    }",
                "}",
                'std::cout << harf << " " << rakam << " " << diger << "\\n";',
              ],
              ["#include <cctype>", "#include <iostream>"],
            ),
            [`${h} ${d} ${cs.length - h - d}`],
            [
              `Harfler: ${cs.filter((c) => /[A-Za-z]/.test(c)).join(" ") || "yok"}; rakamlar: ${cs.filter((c) => /[0-9]/.test(c)).join(" ") || "yok"}.`,
            ],
            ["isalpha büyük ve küçük harfi birlikte sayar."],
          );
        },
      },
    ]),
    generator("zor-karakter", 1, "Zor", [
      {
        name: "kaydırmalı şifre",
        make: (r) => {
          const w = pick(r, [
            "kod",
            "yazilim",
            "dizi",
            "zebra",
            "oyun",
            "veri",
          ]);
          const k = int(r, 1, 5);
          const enc = [...w]
            .map((c) =>
              String.fromCodePoint(
                (((c.codePointAt(0) as number) - 97 + k) % 26) + 97,
              ),
            )
            .join("");
          return output(
            "Sezar şifresi",
            prog([
              `char metin[${w.length}] = {${[...w].map((c) => `'${c}'`).join(", ")}};`,
              `int kaydir = ${k};`,
              `for (int i = 0; i < ${w.length}; i++) {`,
              "    char c = static_cast<char>('a' + (metin[i] - 'a' + kaydir) % 26);",
              "    std::cout << c;",
              "}",
              'std::cout << "\\n";',
            ]),
            [enc],
            [
              `Her harf alfabede ${k} ileri kayar. metin[i] - 'a' harfin sırasını (0–25) verir.`,
              "% 26 sayesinde z'den sonra yeniden a'ya dönülür.",
            ],
            [
              "Önce harfin alfabedeki sırasını bul, kaydır, 26'ya göre kalanı al.",
            ],
            w.includes("z") ||
              enc !==
                [...w]
                  .map((c) =>
                    String.fromCodePoint((c.codePointAt(0) as number) + k),
                  )
                  .join("")
              ? [
                  {
                    output: [
                      [...w]
                        .map((c) =>
                          String.fromCodePoint(
                            (c.codePointAt(0) as number) + k,
                          ),
                        )
                        .join(""),
                    ],
                    message:
                      "% 26 alfabenin sonunu aşan harfleri başa döndürür.",
                  },
                ]
              : [],
          );
        },
      },
      {
        name: "tersten aynı mı",
        make: (r) => {
          const w = pick(r, [
            "kayak",
            "radar",
            "kitap",
            "ses",
            "kalem",
            "anna",
            "kek",
            "masa",
          ]);
          const pal = w === [...w].reverse().join("");
          return output(
            "Palindrom denetimi",
            prog([
              `char k[${w.length}] = {${[...w].map((c) => `'${c}'`).join(", ")}};`,
              "int ayni = 1;",
              `for (int i = 0; i < ${w.length} / 2; i++) {`,
              `    if (k[i] != k[${w.length - 1} - i]) {`,
              "        ayni = 0;",
              "    }",
              "}",
              'std::cout << (ayni == 1 ? "tersten de ayni" : "farkli") << "\\n";',
            ]),
            [pal ? "tersten de ayni" : "farkli"],
            [
              `Baştan ve sondan eşleşen çiftler karşılaştırılır: ${Array.from({ length: Math.floor(w.length / 2) }, (_, i) => `${w[i]}–${w[w.length - 1 - i]}`).join(", ")}.`,
            ],
            ["Ortadaki harf (tek uzunlukta) kendisiyle karşılaştırılmaz."],
          );
        },
      },
      {
        name: "kodlama sınırı",
        make: (r) => {
          const q = pick<{ p: string; a: string; w: Record<string, string> }>(
            r,
            [
              {
                p: 'Bir program std::toupper ile kullanıcı adını büyütüyor. "şule" girildiğinde ne olur?',
                a: "ş harfi büyümez; yalnız ASCII harfler büyür",
                w: {
                  "Bütün harfler doğru büyür: ŞULE":
                    "std::toupper ASCII dışındaki UTF-8 baytlarını harf olarak tanımaz.",
                  "Program derlenmez":
                    "Kod derlenir; sorun çalışma sırasında ortaya çıkar.",
                  "Bütün harfler küçük kalır":
                    "u, l, e ASCII harfleridir ve büyür.",
                },
              },
              {
                p: "char h = 'ç'; satırıyla ilgili hangisi doğrudur?",
                a: "ç UTF-8'de 2 bayttır, tek bir char'a sığmaz",
                w: {
                  "ç ASCII'de 135 koduyla bulunur":
                    "ASCII yalnız 0–127 aralığıdır ve Türkçe harf içermez.",
                  "char her dildeki harfi tutar":
                    "char tek bayttır; birçok harf birden fazla bayt gerektirir.",
                  "Hiçbir sorun yoktur":
                    "Derleyici uyarı ya da hata verir; değer beklenen karakter olmaz.",
                },
              },
              {
                p: 'UTF-8 olarak kaydedilmiş "ağaç" metninin baytlarını isalpha ile (unsigned char\'a çevirerek, varsayılan "C" yerel ayarında) sayan program kaç harf bulur?',
                a: "2: yalnız iki a sayılır",
                w: {
                  "4": "ğ ve ç UTF-8'de ikişer bayttır; bu baytların hiçbiri ASCII harfi değildir.",
                  "6": "Metin 6 bayttır ama ğ ve ç baytları harf sayılmaz.",
                  "0": "a harfleri ASCII'dir ve sayılır.",
                },
              },
            ],
          );
          return {
            kind: "choice",
            title: "Türkçe karakterler",
            prompt: q.p,
            code: [],
            questions: [choice(r, "Cevap", q.a, q.w)],
            hints: ["ASCII hangi harfleri kapsar?"],
            solution: [
              `${q.a}.`,
              "char tek bayttır; Türkçe harfler UTF-8'de 2 bayt kaplar.",
            ],
          };
        },
      },
    ]),
  ],
  sources: [
    ref("language/character_literal", "Karakter sabitleri"),
    ref("string/byte", "<cctype> karakter fonksiyonları"),
    ref("language/escape", "Kaçış dizileri"),
  ],
};

/* ================= Ders: string ile metin ================= */

const STR_TRACE = prog(
  [
    'std::string ad = "ece";',
    'std::string soyad = "kaya";',
    'std::string kullanici = ad + "." + soyad;',
    "std::size_t uzunluk = kullanici.size();",
    "char ilk = kullanici[0];",
    "char son = kullanici[uzunluk - 1];",
    'std::cout << kullanici << " " << uzunluk << " " << ilk << son << "\\n";',
  ],
  STR,
);

const stringTemel: LessonContent = {
  id: "cpp.c06-string-temel",
  topic: "cpp.C06.string-temel",
  why: "Ad, adres, e-posta ve ürün adı gibi metinler programların en çok işlediği verilerdendir. std::string, uzunluğu değişebilen metinleri güvenle tutar; birleştirme, karşılaştırma ve arama işlemlerini hazır sunar.",
  use: "Kullanıcı adı üretmek, e-posta adresinde @ aramak, ürün adlarını alfabetik sıralamak, dosya uzantısını ayırmak ve kısa mesajın karakter sayısını denetlemek std::string ile yapılır.",
  intro: [
    {
      heading: "std::string",
      paragraphs: [
        'std::string (<string> başlığı) bir karakter dizisini tutan bir türdür. Değeri çift tırnakla yazılır: std::string sehir = "Izmir";. Karakter dizisinden farkı, uzunluğunu kendisi bilmesi ve gerektiğinde büyüyebilmesidir.',
        'Boş metin "" ile gösterilir. Başlatılmadan tanımlanan std::string otomatik olarak boştur.',
      ],
      code: prog(
        [
          'std::string sehir = "Izmir";',
          "std::string bos;",
          'std::cout << sehir << " [" << bos << "]\\n";',
        ],
        STR,
      ),
      output: ["Izmir []"],
    },
    {
      heading: "Birleştirme",
      paragraphs: [
        '+ işleci iki metni uç uca ekler; += var olan metnin sonuna ekler. Bir string ile tek karakter ya da metin sabiti de birleştirilebilir. Ancak iki metin sabiti doğrudan toplanamaz: "a" + "b" derlenmez, çünkü ikisi de std::string değildir.',
      ],
      code: prog(
        [
          'std::string selam = "Merhaba";',
          'selam += ", ";',
          "selam = selam + \"Deniz\" + '!';",
          'std::cout << selam << "\\n";',
        ],
        STR,
      ),
      output: ["Merhaba, Deniz!"],
    },
    {
      heading: "size ve indis",
      paragraphs: [
        's.size() metindeki char sayısını, yani bayt sayısını verir. İngilizce harflerde bu, harf sayısıyla aynıdır; UTF-8\'de ikişer bayt tutan ğ ve ç yüzünden "ağaç" için 6 çıkar. Karakterlere dizi gibi indisle erişilir: s[0] ilk, s[s.size() - 1] son karakterdir. Döngüde indis için std::size_t kullanmak, size() ile karşılaştırırken işaret uyarısını önler.',
      ],
      code: prog(
        [
          'std::string kod = "TR34";',
          "for (std::size_t i = 0; i < kod.size(); i++) {",
          '    std::cout << i << ":" << kod[i] << " ";',
          "}",
          'std::cout << "\\n";',
        ],
        STR,
      ),
      output: ["0:T 1:R 2:3 3:4 "],
    },
    {
      heading: "Karşılaştırma",
      paragraphs: [
        '==, !=, <, > işleçleri metinleri karakter karakter karşılaştırır (sözlük sırası). İlk farklı karakterin kodu küçük olan metin "küçüktür". Büyük harflerin kodu küçük harflerden küçük olduğu için "Zeytin" < "armut" doğrudur.',
      ],
      code: prog(
        [
          'std::string a = "elma";',
          'std::string b = "erik";',
          'std::cout << (a < b) << " " << (a == "elma") << "\\n";',
        ],
        STR,
      ),
      output: ["1 1"],
    },
  ],
  details: [
    {
      heading: "Alt metin ve arama",
      paragraphs: [
        's.substr(baslangic, uzunluk) metnin bir parçasını kopyalar. s.find("x") aranan metnin ilk konumunu verir; bulunamazsa std::string::npos adlı özel değeri döndürür. Bu yüzden sonuç her zaman npos ile karşılaştırılmalıdır.',
      ],
      code: prog(
        [
          'std::string eposta = "deniz@okul.edu";',
          'std::size_t at = eposta.find("@");',
          "if (at != std::string::npos) {",
          '    std::cout << eposta.substr(0, at) << " | " << eposta.substr(at + 1) << "\\n";',
          "}",
        ],
        STR,
      ),
      output: ["deniz | okul.edu"],
    },
    {
      heading: "Sınırlar",
      paragraphs: [
        "s[i] indisi denetlemez; i > s.size() ise tanımsız davranıştır. i tam s.size() ise metnin sonunu gösteren '\\0' karakteri okunur; bu, metnin bir harfi değildir. s.at(i) denetler ve geçersiz indiste istisna fırlatır. Boş bir metinde s[s.size() - 1] yazmak, size() 0 olduğu için çok büyük bir indise dönüşür; önce s.empty() denetlenmelidir.",
      ],
    },
    {
      heading: "std::string bir sınıftır",
      paragraphs: [
        "size(), find(), substr() gibi nokta ile çağrılan işlemler üye fonksiyonlardır (member function). std::string'in kendisi bir sınıftır; sınıflar Sınıflar ve nesneler modülünde işlenecek.",
      ],
    },
  ],
  trace: {
    code: STR_TRACE,
    vars: ["ad", "soyad", "kullanici", "uzunluk", "ilk", "son"],
    steps: [
      st(
        null,
        {},
        [],
        "Ad ve soyaddan kullanıcı adı üretilecek; uzunluğu, ilk ve son harfi bulunacak.",
      ),
      st(4, { ad: '"ece"' }, [], "ad metni oluşur (3 karakter)."),
      st(
        5,
        { ad: '"ece"', soyad: '"kaya"' },
        [],
        "soyad metni oluşur (4 karakter).",
      ),
      st(
        6,
        { ad: '"ece"', soyad: '"kaya"', kullanici: '"ece.kaya"' },
        [],
        'ad + "." + soyad: üç parça uç uca eklenir.',
      ),
      st(
        7,
        { kullanici: '"ece.kaya"', uzunluk: "8" },
        [],
        "size(): 3 + 1 + 4 = 8 karakter.",
      ),
      st(
        8,
        { kullanici: '"ece.kaya"', uzunluk: "8", ilk: "'e'" },
        [],
        "kullanici[0] ilk karakter: 'e'.",
      ),
      st(
        9,
        { kullanici: '"ece.kaya"', uzunluk: "8", ilk: "'e'", son: "'a'" },
        [],
        "Son indis uzunluk - 1 = 7: kullanici[7] = 'a'.",
      ),
      st(
        10,
        { kullanici: '"ece.kaya"', uzunluk: "8", ilk: "'e'", son: "'a'" },
        ["ece.kaya 8 ea"],
        'Sonuç yazılır; ilk ve son arasına boşluk konmadığı için "ea" görünür.',
      ),
    ],
  },
  terms: [
    {
      tr: "Metin",
      en: "string",
      meaning: "Karakterlerden oluşan dizi; C++'ta std::string türü.",
    },
    {
      tr: "Birleştirme",
      en: "concatenation",
      meaning: "İki metni uç uca ekleme.",
    },
    {
      tr: "Alt metin",
      en: "substring",
      meaning: "Bir metnin içinden alınan parça.",
    },
    {
      tr: "Sözlük sırası",
      en: "lexicographical order",
      meaning:
        "Metinlerin karakter karakter, kod değerine göre karşılaştırılması.",
    },
    {
      tr: "Bulunamadı değeri",
      en: "npos",
      meaning: "find'ın aranan bulunamadığında döndürdüğü özel değer.",
    },
  ],
  mistakes: [
    {
      mistake: "İki metin sabitini + ile toplamak",
      why: '"Ali" + " Can" iki karakter dizisi sabitidir; std::string değildir ve derlenmez.',
      fix: 'En az birini std::string yap: std::string("Ali") + " Can".',
    },
    {
      mistake: "find sonucunu -1 ya da 0 ile denetlemek",
      why: "find bulunamayınca npos döndürür; 0 ise metnin başında bulunduğu anlamına gelir.",
      fix: "if (p != std::string::npos) yaz.",
    },
    {
      mistake: "Döngüde int ile size() karşılaştırmak",
      why: "size() işaretsiz bir tür döndürür; int ile karşılaştırma uyarı verir ve negatif değerlerde yanlış sonuç doğurur.",
      fix: "Döngü değişkenini std::size_t yap.",
    },
    {
      mistake: "Büyük–küçük harfe duyarlılığı unutmak",
      why: '"Ankara" == "ankara" yanlıştır; karşılaştırma kodlara göredir.',
      fix: "Karşılaştırmadan önce iki metni de aynı harf biçimine çevir.",
    },
  ],
  realWorld: [
    "E-posta istemcileri adresi @ işaretinden bölerek kullanıcı adını ve alan adını ayırır.",
    "Bir kayıt formu, yalnız İngilizce harf ve rakam içeren kullanıcı adının uzunluğunu size() ile denetler.",
    "Dosya yöneticisi dosya adındaki son noktayı arayıp uzantıyı (ör. .pdf) ayırır.",
  ],
  exercises: [
    generator("kolay-metin", 1, "Kolay", [
      {
        name: "birleştir",
        make: (r, first) => {
          const ad = first
            ? "Deniz"
            : pick(r, ["Ali", "Zeynep", "Mert", "Ece", "Can"]);
          const soy = first
            ? "Kaya"
            : pick(r, ["Demir", "Yilmaz", "Sahin", "Aydin"]);
          const sep = first ? " " : pick(r, [" ", ".", "_"]);
          const full = ad + sep + soy;
          return output(
            "Ad ve soyad",
            prog(
              [
                `std::string ad = "${ad}";`,
                `std::string soyad = "${soy}";`,
                `std::string tam = ad + "${sep}" + soyad;`,
                'std::cout << tam << " " << tam.size() << "\\n";',
              ],
              STR,
            ),
            [`${full} ${full.length}`],
            [
              `"${ad}" (${ad.length}) + "${sep}" (1) + "${soy}" (${soy.length}) = ${full.length} karakter.`,
            ],
            ["Ayırıcı karakter de uzunluğa dahildir."],
            [
              {
                output: [`${full} ${ad.length + soy.length}`],
                message:
                  "Aradaki ayırıcı da bir karakterdir ve size() onu sayar.",
              },
            ],
          );
        },
      },
      {
        name: "uzunluk",
        make: (r) => {
          const w = pick(r, [
            "Antalya",
            "Eskisehir",
            "Van",
            "Kars",
            "Trabzon",
            "Mersin",
          ]);
          const add = pick(r, ["!", "34", " TR"]);
          return {
            kind: "predict",
            title: "Kaç karakter?",
            prompt: "Program bittiğinde n kaç olur?",
            code: prog(
              [
                `std::string s = "${w}";`,
                `s += "${add}";`,
                "std::size_t n = s.size();",
              ],
              STR,
            ),
            fields: [
              {
                key: "n",
                label: "n",
                answer: w.length + add.length,
                format: "signed",
              },
            ],
            traps: [
              {
                values: { n: w.length },
                message: "+= metni değiştirir; eklenen karakterler de sayılır.",
              },
            ],
            hints: ["Boşluk da bir karakterdir."],
            solution: [
              `"${w}" ${w.length} karakter, "${add}" ${add.length} karakter: toplam ${w.length + add.length}.`,
            ],
          };
        },
      },
      {
        name: "indis",
        make: (r) => {
          const w = pick(r, ["PraxByte", "Kod2026", "Ankara", "Merhaba"]);
          const k = int(r, 0, w.length - 1);
          return {
            kind: "choice",
            title: "Hangi karakter?",
            prompt: `std::string s = "${w}"; için s[${k}] hangisidir?`,
            code: [],
            questions: [
              choice(r, "Karakter", `'${w[k]}'`, {
                ...(k > 0 && w[k - 1] !== w[k]
                  ? {
                      [`'${w[k - 1]}'`]:
                        "İndis 0'dan başlar; bu bir önceki karakter.",
                    }
                  : {}),
                ...(k + 1 < w.length && w[k + 1] !== w[k]
                  ? { [`'${w[k + 1]}'`]: "Bu bir sonraki karakter." }
                  : {}),
                ...(w.at(-1) !== w[k]
                  ? {
                      [`'${w.at(-1)}'`]: `Bu son karakter, s[${w.length - 1}].`,
                    }
                  : {}),
                ...(w[0] !== w[k]
                  ? { [`'${w[0]}'`]: "Bu ilk karakter, s[0]." }
                  : {}),
              }),
            ],
            hints: ["Karakterlerin altına 0'dan başlayarak indis yaz."],
            solution: [
              `${[...w].map((c, i) => `${i}:${c}`).join(" ")} → s[${k}] = '${w[k]}'.`,
            ],
          };
        },
      },
    ]),
    generator("orta-metin", 1, "Orta", [
      {
        name: "sözlük sırası",
        make: (r) => {
          const pairs: [string, string][] = [
            ["elma", "erik"],
            ["Zeytin", "armut"],
            ["kalem", "kale"],
            ["ali", "Ali"],
            ["10", "9"],
            ["masa", "masal"],
          ];
          const [a, b] = pick(r, pairs);
          const lt = a < b;
          return {
            kind: "choice",
            title: "Hangisi önce gelir?",
            prompt: `std::string a = "${a}", b = "${b}"; için (a < b) ifadesinin değeri nedir?`,
            code: [],
            questions: [
              choice(r, "Sonuç", lt ? "true" : "false", {
                [lt ? "false" : "true"]:
                  "Karşılaştırma ilk farklı karakterin koduna göre yapılır; büyük harfler ve rakamlar küçük harflerden önce gelir; biri diğerinin başıysa kısa olan küçüktür.",
                Derlenmez: "std::string'ler < ile karşılaştırılabilir.",
              }),
            ],
            hints: [
              "Karakterleri soldan sağa karşılaştır; ilk farklı karaktere bak.",
            ],
            solution: [
              lt ? `"${a}" < "${b}" doğrudur.` : `"${a}" < "${b}" yanlıştır.`,
              "Büyük harfler (65–90) küçük harflerden (97–122), rakamlar (48–57) harflerden önce gelir. \"10\" < \"9\" doğrudur, çünkü '1' < '9'.",
            ],
          };
        },
      },
      {
        name: "alt metin",
        make: (r) => {
          const f = pick(r, [
            "rapor.pdf",
            "foto.jpeg",
            "notlar.txt",
            "sunum.pptx",
            "veri.csv",
          ]);
          const dot = f.indexOf(".");
          return output(
            "Dosya adını böl",
            prog(
              [
                `std::string dosya = "${f}";`,
                'std::size_t nokta = dosya.find(".");',
                'std::cout << dosya.substr(0, nokta) << "\\n";',
                'std::cout << dosya.substr(nokta + 1) << "\\n";',
                'std::cout << nokta << "\\n";',
              ],
              STR,
            ),
            [f.slice(0, dot), f.slice(dot + 1), `${dot}`],
            [
              `"." ${dot} numaralı indiste bulunur.`,
              `substr(0, ${dot}) ilk ${dot} karakteri, substr(${dot + 1}) noktadan sonrasını verir.`,
            ],
            [
              "substr(baslangic, uzunluk): ikinci sayı bitiş indisi değil, uzunluktur.",
            ],
            [
              {
                output: [f.slice(0, dot + 1), f.slice(dot + 1), `${dot}`],
                message: `substr(0, ${dot}) ${dot} karakter alır; nokta dahil edilmez.`,
              },
            ],
          );
        },
      },
      {
        name: "arama",
        make: (r) => {
          const text = pick(r, [
            "ankara-istanbul-izmir",
            "kalem;silgi;defter",
            "05:30:45",
            "ad=deniz",
          ]);
          const sepPool = ["-", ";", ":", "=", "@"];
          const sep = pick(r, sepPool);
          const p = text.indexOf(sep);
          return output(
            "find ve npos",
            prog(
              [
                `std::string s = "${text}";`,
                `std::size_t p = s.find("${sep}");`,
                "if (p == std::string::npos) {",
                '    std::cout << "Bulunamadi\\n";',
                "} else {",
                '    std::cout << "Konum " << p << "\\n";',
                "}",
              ],
              STR,
            ),
            [p === -1 ? "Bulunamadi" : `Konum ${p}`],
            [
              p === -1
                ? `"${sep}" metinde yok; find npos döndürür.`
                : `İlk "${sep}" ${ek(p, "de")} indisindedir (0'dan sayılır).`,
            ],
            ["find yalnız ilk eşleşmeyi verir."],
          );
        },
      },
    ]),
    generator("zor-metin", 1, "Zor", [
      {
        name: "sesli harf say",
        make: (r) => {
          const w = pick(r, [
            "programlama",
            "bilgisayar",
            "derleyici",
            "algoritma",
            "degisken",
            "kutuphane",
          ]);
          const n = [...w].filter((c) => "aeiou".includes(c)).length;
          return output(
            "Sesli harfler",
            prog(
              [
                `std::string kelime = "${w}";`,
                'std::string sesliler = "aeiou";',
                "int sayac = 0;",
                "for (std::size_t i = 0; i < kelime.size(); i++) {",
                "    if (sesliler.find(kelime[i]) != std::string::npos) {",
                "        sayac++;",
                "    }",
                "}",
                'std::cout << sayac << "\\n";',
              ],
              STR,
            ),
            [`${n}`],
            [
              `Sesliler: ${[...w].filter((c) => "aeiou".includes(c)).join(", ")} → ${n}.`,
              "sesliler.find(c) karakter seslilerde varsa onun konumunu, yoksa npos verir.",
            ],
            ["Her karakterin seslilerde olup olmadığını denetle."],
          );
        },
      },
      {
        name: "tersine çevir",
        make: (r) => {
          const w = pick(r, ["merhaba", "kod", "C++20", "deniz", "PraxByte"]);
          const rev = [...w].reverse().join("");
          return output(
            "Metni ters çevir",
            prog(
              [
                `std::string s = "${w}";`,
                'std::string ters = "";',
                "for (std::size_t i = s.size(); i > 0; i--) {",
                "    ters += s[i - 1];",
                "}",
                'std::cout << ters << "\\n";',
              ],
              STR,
            ),
            [rev],
            [
              "i size()'dan 1'e iner; s[i - 1] sondan başa karakterleri verir.",
              "Koşul i > 0 olduğu için işaretsiz i hiçbir zaman 0'ın altına inmez.",
            ],
            ["Neden s[i] değil s[i - 1]?"],
          );
        },
      },
      {
        name: "parola kuralı",
        make: (r) => {
          const pw = pick(r, [
            "deniz2026",
            "Kalem",
            "Guvenli9",
            "abc",
            "Sifre12345",
            "PRAX7",
          ]);
          const longOk = pw.length >= 8;
          const up = /[A-Z]/.test(pw);
          const dig = /[0-9]/.test(pw);
          const out = [
            longOk ? "uzunluk tamam" : "en az 8 karakter olmali",
            up ? "buyuk harf var" : "buyuk harf yok",
            dig ? "rakam var" : "rakam yok",
          ];
          return output(
            "Parola denetimi",
            prog(
              [
                `std::string parola = "${pw}";`,
                "bool buyuk = false;",
                "bool rakam = false;",
                "for (std::size_t i = 0; i < parola.size(); i++) {",
                "    unsigned char c = static_cast<unsigned char>(parola[i]);",
                "    if (std::isupper(c)) {",
                "        buyuk = true;",
                "    }",
                "    if (std::isdigit(c)) {",
                "        rakam = true;",
                "    }",
                "}",
                'std::cout << (parola.size() >= 8 ? "uzunluk tamam" : "en az 8 karakter olmali") << "\\n";',
                'std::cout << (buyuk ? "buyuk harf var" : "buyuk harf yok") << "\\n";',
                'std::cout << (rakam ? "rakam var" : "rakam yok") << "\\n";',
              ],
              ["#include <cctype>", "#include <iostream>", "#include <string>"],
            ),
            out,
            [
              `"${pw}" ${pw.length} karakter; büyük harf ${up ? "var" : "yok"}, rakam ${dig ? "var" : "yok"}.`,
            ],
            ["Üç kuralı ayrı ayrı denetle."],
          );
        },
      },
    ]),
  ],
  sources: [
    ref("string/basic_string", "std::basic_string (std::string)"),
    ref("string/basic_string/find", "std::string::find"),
    ref("string/basic_string/substr", "std::string::substr"),
  ],
};

/* ================= Ders: getline ================= */

const GL_TRACE = prog(
  [
    "std::string satir;",
    "int sayac = 0;",
    "while (std::getline(std::cin, satir)) {",
    '    if (satir == "bitti") {',
    "        break;",
    "    }",
    "    sayac++;",
    '    std::cout << sayac << ": " << satir << "\\n";',
    "}",
    'std::cout << sayac << " gorev\\n";',
  ],
  STR,
);

const getline: LessonContent = {
  id: "cpp.c06-getline",
  topic: "cpp.C06.getline",
  why: '>> işleci boşlukta durur; "Ali Can" girildiğinde yalnız "Ali" okunur. Ad soyad, adres ya da bir cümle gibi boşluk içeren girdileri okumak için satırın tamamını alan std::getline gerekir.',
  use: 'Ad soyad, adres ve not gibi serbest metin alanlarını okumak, bir dosyayı satır satır işlemek ve kullanıcı "bitti" yazana kadar görev listesi almak getline ile yapılır.',
  intro: [
    {
      heading: ">> boşlukta durur",
      paragraphs: [
        'std::cin >> ad; satırı boşluk, sekme ya da satır sonu görene kadar okur. Klavyeden "Ali Can" girilirse ad değişkenine yalnız "Ali" yazılır; "Can" girdi akışında bekler ve sonraki okumada karşımıza çıkar.',
      ],
      code: prog(
        [
          "std::string ad;",
          "std::cin >> ad;",
          'std::cout << "[" << ad << "]\\n";',
        ],
        STR,
      ),
      input: ["Ali Can"],
      output: ["[Ali]"],
    },
    {
      heading: "getline satırın tamamını okur",
      paragraphs: [
        "std::getline(std::cin, metin) satır sonuna (Enter) kadar her şeyi, boşluklar dahil, metin değişkenine yazar. Satır sonu karakterinin kendisi atılır, metne eklenmez.",
      ],
      code: prog(
        [
          "std::string ad;",
          "std::getline(std::cin, ad);",
          'std::cout << "[" << ad << "] " << ad.size() << "\\n";',
        ],
        STR,
      ),
      input: ["Ali Can"],
      output: ["[Ali Can] 7"],
    },
    {
      heading: ">> sonrası kalan satır sonu",
      paragraphs: [
        "Önce >> ile bir sayı, sonra getline ile bir satır okunursa beklenmedik bir şey olur: >> sayıyı alır ama kullanıcının bastığı Enter'ı (\\n) akışta bırakır. getline hemen bu \\n'yi görür ve boş bir satır okur.",
      ],
      code: prog(
        [
          "int yas = 0;",
          "std::string ad;",
          "std::cin >> yas;",
          "std::getline(std::cin, ad);",
          'std::cout << yas << " [" << ad << "]\\n";',
        ],
        STR,
      ),
      input: ["21", "Ali Can"],
      output: ["21 []"],
    },
    {
      heading: "std::ws ile çözüm",
      paragraphs: [
        "std::cin >> std::ws baştaki boşlukları ve satır sonlarını atlar. getline'a akış olarak std::cin >> std::ws verilirse kalan \\n atılır ve gerçek satır okunur.",
      ],
      code: prog(
        [
          "int yas = 0;",
          "std::string ad;",
          "std::cin >> yas;",
          "std::getline(std::cin >> std::ws, ad);",
          'std::cout << yas << " [" << ad << "]\\n";',
        ],
        STR,
      ),
      input: ["21", "Ali Can"],
      output: ["21 [Ali Can]"],
    },
  ],
  details: [
    {
      heading: "Satır satır işleme",
      paragraphs: [
        'while (std::getline(std::cin, satir)) döngüsü girdi bitene kadar her satırı okur. getline okuma başarısız olduğunda (girdinin sonu) yanlış sayılır ve döngü biter. Adım adım izleme, "bitti" yazılınca break ile çıkan bir görev listesi gösteriyor.',
      ],
    },
    {
      heading: "std::ws baştaki boşlukları da siler",
      paragraphs: [
        "std::cin >> std::ws satırın başındaki boşlukları da atar. Satır başındaki girintinin önemli olduğu durumlarda (ör. bir şiirin biçimi) bunun yerine std::cin.ignore() ile yalnız kalan satır sonu atlanabilir.",
      ],
    },
    {
      heading: "Satırdan sayı okumak",
      paragraphs: [
        "getline her zaman metin okur. Satırda bir sayı varsa std::stoi(satir) ile int'e çevrilebilir; satır sayıyla başlamıyorsa std::stoi istisna fırlatır. \"42 TL\" gibi bir satırda ise baştaki 42'yi alır, kalanı sessizce atlar.",
      ],
      code: prog(
        [
          'std::string satir = "42";',
          "int n = std::stoi(satir);",
          'std::cout << n + 8 << "\\n";',
        ],
        STR,
      ),
      output: ["50"],
    },
  ],
  trace: {
    code: GL_TRACE,
    input: ["Ekmek al", "Fatura ode", "bitti"],
    vars: ["satir.size()", "sayac"],
    steps: [
      st(
        null,
        {},
        [],
        'Klavyeden sırayla "Ekmek al", "Fatura ode" ve "bitti" satırları girilecek. Boşluklu satırlar getline ile bütün olarak okunur.',
      ),
      st(4, { "satir.size()": "0" }, [], "satir boş başlar (0 karakter)."),
      st(5, { "satir.size()": "0", sayac: "0" }, [], "sayac = 0."),
      st(
        6,
        { "satir.size()": "8", sayac: "0" },
        [],
        'getline "Ekmek al" satırını okur: boşluk dahil 8 karakter. Okuma başarılı → döngüye girilir.',
      ),
      st(7, { "satir.size()": "8", sayac: "0" }, [], 'satir "bitti" değil.'),
      st(10, { "satir.size()": "8", sayac: "1" }, [], "sayac = 1."),
      st(
        11,
        { "satir.size()": "8", sayac: "1" },
        ["1: Ekmek al"],
        "Görev numarasıyla yazılır.",
      ),
      st(
        6,
        { "satir.size()": "10", sayac: "1" },
        ["1: Ekmek al"],
        '"Fatura ode" okunur: 10 karakter.',
      ),
      st(
        7,
        { "satir.size()": "10", sayac: "1" },
        ["1: Ekmek al"],
        '"bitti" değil.',
      ),
      st(
        10,
        { "satir.size()": "10", sayac: "2" },
        ["1: Ekmek al"],
        "sayac = 2.",
      ),
      st(
        11,
        { "satir.size()": "10", sayac: "2" },
        ["1: Ekmek al", "2: Fatura ode"],
        "İkinci görev yazılır.",
      ),
      st(
        6,
        { "satir.size()": "5", sayac: "2" },
        ["1: Ekmek al", "2: Fatura ode"],
        '"bitti" okunur: 5 karakter.',
      ),
      st(
        7,
        { "satir.size()": "5", sayac: "2" },
        ["1: Ekmek al", "2: Fatura ode"],
        'satir == "bitti" doğru.',
      ),
      st(
        8,
        { "satir.size()": "5", sayac: "2" },
        ["1: Ekmek al", "2: Fatura ode"],
        'break: döngü biter; "bitti" görev sayılmaz.',
      ),
      st(
        13,
        { sayac: "2" },
        ["1: Ekmek al", "2: Fatura ode", "2 gorev"],
        "Toplam görev sayısı yazılır.",
      ),
    ],
  },
  terms: [
    {
      tr: "Satır okuma",
      en: "getline",
      meaning:
        "Girdiden satır sonuna kadar bütün karakterleri okuyan fonksiyon.",
    },
    {
      tr: "Giriş akışı",
      en: "input stream",
      meaning:
        "Klavyeden ya da dosyadan gelen karakterlerin sırayla okunduğu kaynak (std::cin).",
    },
    {
      tr: "Boşluk atlayıcı",
      en: "std::ws",
      meaning:
        "Akıştaki baştaki boşluk ve satır sonlarını atlayan düzenleyici.",
    },
    {
      tr: "Satır sonu",
      en: "newline",
      meaning: "Enter tuşuyla girilen, \\n ile gösterilen karakter.",
    },
  ],
  mistakes: [
    {
      mistake: ">> ile boşluklu metin okumak",
      why: ">> ilk boşlukta durur; ad soyadın yalnız adı okunur.",
      fix: "Boşluk içerebilecek girdiler için std::getline kullan.",
    },
    {
      mistake: ">> sonrasında doğrudan getline",
      why: ">> satır sonunu akışta bırakır; getline boş satır okur.",
      fix: "std::getline(std::cin >> std::ws, metin) yaz.",
    },
    {
      mistake: "getline'a char dizisi vermek",
      why: "std::getline std::string ister; char dizisiyle derlenmez.",
      fix: "Hedef değişkeni std::string yap.",
    },
  ],
  realWorld: [
    "Kargo uygulaması alıcı adresini, boşluklarıyla birlikte, tek satır olarak getline ile alır.",
    "Komut satırı araçları kullanıcının yazdığı komutu satır olarak okuyup sonra parçalara ayırır.",
    "Günlük (log) dosyası okuyan programlar dosyayı satır satır getline ile işler.",
  ],
  exercises: [
    generator("kolay-satir", 1, "Kolay", [
      {
        name: ">> mı getline mı",
        make: (r, first) => {
          const line = first
            ? "Ali Can"
            : pick(r, [
                "Ayse Nur Demir",
                "Mehmet Ali",
                "Kirmizi Kalem",
                "Yeni Mahalle 5",
              ]);
          const useGl = first ? false : r() < 0.5;
          const res = useGl ? line : (line.split(" ")[0] as string);
          return output(
            "Ne okunur?",
            prog(
              [
                "std::string metin;",
                useGl ? "std::getline(std::cin, metin);" : "std::cin >> metin;",
                'std::cout << "[" << metin << "] " << metin.size() << "\\n";',
              ],
              STR,
            ),
            [`[${res}] ${res.length}`],
            [
              useGl
                ? "getline satırın tamamını, boşluklar dahil okur."
                : ">> ilk boşlukta durur; yalnız ilk sözcük okunur.",
            ],
            ["Okuma işlemi hangisi?"],
            [
              {
                output: [
                  `[${useGl ? line.split(" ")[0] : line}] ${(useGl ? (line.split(" ")[0] as string) : line).length}`,
                ],
                message: useGl
                  ? "getline boşlukta durmaz."
                  : ">> boşlukta durur; satırın kalanı akışta bekler.",
              },
            ],
            [line],
          );
        },
      },
      {
        name: "satır uzunluğu",
        make: (r) => {
          const line = pick(r, [
            "Merhaba dunya",
            "C++ ogreniyorum",
            "Bugun hava guzel",
            "3 elma 2 armut",
          ]);
          return {
            kind: "predict",
            title: "Kaç karakter?",
            prompt: `Klavyeden "${line}" satırı girildiğinde n kaç olur?`,
            input: [line],
            code: prog(
              [
                "std::string s;",
                "std::getline(std::cin, s);",
                "std::size_t n = s.size();",
              ],
              STR,
            ),
            fields: [
              { key: "n", label: "n", answer: line.length, format: "signed" },
            ],
            traps: [
              {
                values: { n: line.replaceAll(" ", "").length },
                message: "Boşluklar da karakterdir ve sayılır.",
              },
            ],
            hints: ["Satır sonu (Enter) sayılmaz; boşluklar sayılır."],
            solution: [
              `"${line}" ${line.length} karakter (boşluklar dahil, satır sonu hariç).`,
            ],
          };
        },
      },
      {
        name: "hangi okuma",
        make: (r) => {
          const ctx = pick(r, [
            {
              what: 'kullanıcının tam adresi (ör. "Ataturk Cad. No 12")',
              a: "std::getline(std::cin, adres);",
            },
            { what: "yaşı (ör. 27)", a: "std::cin >> yas;" },
            {
              what: 'bir film adı (ör. "Yuzuklerin Efendisi")',
              a: "std::getline(std::cin, film);",
            },
            { what: "posta kodu (ör. 35000)", a: "std::cin >> postaKodu;" },
          ]);
          const gl = ctx.a.startsWith("std::getline");
          return {
            kind: "choice",
            title: "Doğru okuma",
            prompt: `Programın ${ctx.what} okuması gerekiyor. Hangisi uygundur?`,
            code: [],
            questions: [
              choice(
                r,
                "Okuma",
                gl ? "getline ile satırın tamamı" : ">> ile tek değer",
                {
                  [gl ? ">> ile tek değer" : "getline ile satırın tamamı"]: gl
                    ? "Değer boşluk içeriyor; >> ilk sözcükte durur."
                    : "Tek bir sayı için >> yeterlidir ve doğrudan sayı türüne okur; getline metin okur.",
                  "İkisi de olmaz": "İkisinden biri bu iş için uygundur.",
                },
              ),
            ],
            hints: ["Değer boşluk içerebilir mi?"],
            solution: [`${ctx.a}`],
          };
        },
      },
    ]),
    generator("orta-satir", 1, "Orta", [
      {
        name: "kalan satır sonu",
        make: (r) => {
          const n = int(r, 1, 99);
          const line = pick(r, ["Ankara Cad", "Gul Sokak 3", "Deniz Yildiz"]);
          const fix = r() < 0.5;
          return output(
            "Boş satır nereden geldi?",
            prog(
              [
                "int adet = 0;",
                "std::string not_;",
                "std::cin >> adet;",
                fix
                  ? "std::getline(std::cin >> std::ws, not_);"
                  : "std::getline(std::cin, not_);",
                'std::cout << adet << " [" << not_ << "]\\n";',
              ],
              STR,
            ),
            [`${n} [${fix ? line : ""}]`],
            [
              fix
                ? "std::ws kalan satır sonunu atlar; getline ikinci satırı okur."
                : ">> sayıyı okur ama Enter'ı akışta bırakır; getline bu boş satırı okur.",
            ],
            [">> Enter'ı (\\n) okur mu?"],
            [
              {
                output: [`${n} [${fix ? "" : line}]`],
                message: fix
                  ? "std::ws satır sonunu atladığı için gerçek satır okunur."
                  : "getline >> sonrası kalan \\n'yi görür ve hemen durur.",
              },
            ],
            [`${n}`, line],
          );
        },
      },
      {
        name: "std::ws ekle",
        make: (r) => {
          const n = int(r, 18, 70);
          const line = pick(r, ["Ayse Yilmaz", "Can Demir", "Elif Su Kaya"]);
          return {
            kind: "fill",
            title: "Hatayı düzelt",
            prompt: `Klavyeden ${n} ve "${line}" giriliyor. Ad soyadın boş okunmaması için boşluğa getline'ın ilk argümanını yaz.`,
            input: [`${n}`, line],
            code: prog(
              [
                "int yas = 0;",
                "std::string ad;",
                "std::cin >> yas;",
                "std::getline(___, ad);",
                'std::cout << ad << " (" << yas << ")\\n";',
              ],
              STR,
            ),
            accept: [["std::cin >> std::ws", "std::cin>>std::ws"]],
            answer: ["std::cin >> std::ws"],
            expected: [`${line} (${n})`],
            traps: [
              {
                blank: 0,
                values: ["std::cin"],
                message: ">> sonrası kalan satır sonu yüzünden ad boş okunur.",
              },
            ],
            hints: [
              "Baştaki boşlukları ve satır sonlarını atlayan düzenleyici hangisiydi?",
            ],
            solution: [
              "std::cin >> std::ws kalan \\n'yi atlar, sonra getline gerçek satırı okur.",
            ],
          };
        },
      },
      {
        name: "sözcük say",
        make: (r) => {
          const line = pick(r, [
            "bugun hava cok guzel",
            "C++ ile kod yaz",
            "bir iki uc",
            "merhaba",
          ]);
          const words = line.split(" ").length;
          return output(
            "Sözcükleri say",
            prog(
              [
                "std::string satir;",
                "std::getline(std::cin, satir);",
                "int bosluk = 0;",
                "for (std::size_t i = 0; i < satir.size(); i++) {",
                "    if (satir[i] == ' ') {",
                "        bosluk++;",
                "    }",
                "}",
                'std::cout << bosluk + 1 << " sozcuk\\n";',
              ],
              STR,
            ),
            [`${words} sozcuk`],
            [
              `Satırda ${words - 1} boşluk var; sözcükler arasında tek boşluk olduğu varsayımıyla sözcük sayısı boşluk + 1 = ${words}.`,
            ],
            ["Boşlukları say."],
            [],
            [line],
          );
        },
      },
    ]),
    generator("zor-satir", 1, "Zor", [
      {
        name: "bitti gelene kadar",
        make: (r) => {
          const items = pickDistinct(
            r,
            [
              "Ekmek al",
              "Su faturasi",
              "Spor salonu",
              "Kitap oku",
              "Annemi ara",
              "Odev yap",
            ],
            int(r, 1, 4),
          );
          const outs = items.map((x, i) => `${i + 1}. ${x}`);
          return output(
            "Görev listesi",
            prog(
              [
                "std::string satir;",
                "int sayac = 0;",
                "while (std::getline(std::cin, satir)) {",
                '    if (satir == "bitti") {',
                "        break;",
                "    }",
                "    sayac++;",
                '    std::cout << sayac << ". " << satir << "\\n";',
                "}",
                'std::cout << sayac << " gorev\\n";',
              ],
              STR,
            ),
            [...outs, `${items.length} gorev`],
            [
              "Her satır boşluklarıyla birlikte okunur ve numaralanır.",
              '"bitti" gelince break çalışır; o satır görev sayılmaz.',
            ],
            ['"bitti" satırı sayılır mı?'],
            [
              {
                output: [
                  ...outs,
                  `${items.length + 1}. bitti`,
                  `${items.length + 1} gorev`,
                ],
                message: "break, sayac artmadan ve yazdırmadan önce çalışır.",
              },
            ],
            [...items, "bitti"],
          );
        },
      },
      {
        name: "en uzun satır",
        make: (r) => {
          const lines = pickDistinct(
            r,
            [
              "Ali",
              "Mavi deniz",
              "Kirmizi elma",
              "Yaz",
              "Uzun bir cumle",
              "Kod",
            ],
            3,
          );
          let best = lines[0] as string;
          for (const l of lines) if (l.length > best.length) best = l;
          return output(
            "En uzun satır",
            prog(
              [
                "std::string satir;",
                "std::string enUzun;",
                "for (int i = 0; i < 3; i++) {",
                "    std::getline(std::cin, satir);",
                "    if (satir.size() > enUzun.size()) {",
                "        enUzun = satir;",
                "    }",
                "}",
                'std::cout << enUzun << " (" << enUzun.size() << ")\\n";',
              ],
              STR,
            ),
            [`${best} (${best.length})`],
            [
              `Uzunluklar: ${lines.map((l) => `${l.length}`).join(", ")}. En uzunu "${best}".`,
            ],
            ["enUzun boş başlar; boş olmayan ilk satır ondan uzundur."],
            [],
            lines,
          );
        },
      },
      {
        name: "satırdan sayı",
        make: (r) => {
          const xs = Array.from({ length: int(r, 2, 4) }, () => int(r, 1, 200));
          return output(
            "Fiyatları topla",
            prog(
              [
                "std::string satir;",
                "int toplam = 0;",
                "while (std::getline(std::cin, satir)) {",
                "    if (satir.empty()) {",
                "        break;",
                "    }",
                "    toplam += std::stoi(satir);",
                "}",
                'std::cout << toplam << " TL\\n";',
              ],
              STR,
            ),
            [`${xs.reduce((a, b) => a + b, 0)} TL`],
            [
              `Her satır metin olarak okunur ve std::stoi ile sayıya çevrilir: ${xs.join(" + ")} = ${xs.reduce((a, b) => a + b, 0)}.`,
              "Boş satır gelince break ile çıkılır.",
            ],
            ["getline metin okur; toplama için sayıya çevirmek gerekir."],
            [
              {
                output: [`${xs.join("")} TL`],
                message:
                  "Metinler birleştirilmiyor; std::stoi her satırı sayıya çevirip toplar.",
              },
            ],
            [...xs.map(String), ""],
          );
        },
      },
    ]),
  ],
  sources: [
    ref("string/basic_string/getline", "std::getline"),
    ref("io/manip/ws", "std::ws"),
    ref("string/basic_string/stol", "std::stoi"),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [diziler.id]: diziler,
  [cokBoyutlu.id]: cokBoyutlu,
  [karakterler.id]: karakterler,
  [stringTemel.id]: stringTemel,
  [getline.id]: getline,
};
