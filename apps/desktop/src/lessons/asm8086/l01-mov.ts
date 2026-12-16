import {
  type ExerciseGenerator,
  type Lesson,
  pick,
  pickDistinct,
  REGISTERS,
  random,
  traceMov,
} from "../types.ts";

const MANUAL =
  "Intel, The 8086 Family User's Manual (Ekim 1979, belge no. 9800722-03)";
const MANUAL_URL =
  "https://bitsavers.trailing-edge.com/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf";

// Tohum 0 her zaman dersin ilk (sabit) örneğini verir; diğer tohumlar aynı beceriyi farklı verilerle sorar.

/** Kolay: hedefi ve kaynağı tanıma. */
const EASY: ExerciseGenerator = {
  id: "kolay-hedef-kaynak",
  version: 1,
  make(seed) {
    const [d, s] =
      seed === 0 ? ["DX", "BX"] : pickDistinct(random(seed), REGISTERS, 2);
    const options = ["MOV", ...[d, s].sort()] as string[];
    return {
      id: this.id,
      seed,
      kind: "choice",
      level: "Kolay",
      title: "Hedefi ve kaynağı bul",
      prompt: "Aşağıdaki satırda hedef ve kaynak hangisi?",
      code: [`MOV ${d}, ${s}`],
      questions: [
        { id: "hedef", label: "Hedef", options, answer: d as string },
        { id: "kaynak", label: "Kaynak", options, answer: s as string },
      ],
      hints: [
        "MOV komutun adıdır; hedef ve kaynak virgülün iki yanındadır.",
        "Yazım MOV hedef, kaynak biçimindedir. Hangi taraf değeri alıyor?",
      ],
      solution: [
        `Hedef ${d}, kaynak ${s}.`,
        `Bu satır ${s} içindeki değeri ${d} yazmacına kopyalar. ${s} değişmez, ${d} yazmacının eski değeri silinir.`,
      ],
    };
  },
};

/** Orta: birkaç satırdan sonra yazmaç değerlerini tahmin etme. */
const MEDIUM: ExerciseGenerator = {
  id: "orta-tahmin",
  version: 1,
  make(seed) {
    const r = random(seed);
    const [a, b, c] =
      seed === 0 ? ["AX", "BX", "CX"] : pickDistinct(r, REGISTERS, 3);
    const first = seed === 0 ? 7 : 1 + Math.floor(r() * 99);
    let second = seed === 0 ? 3 : 1 + Math.floor(r() * 99);
    if (second === first) second = (first % 99) + 1;
    const code = [
      `MOV ${a}, ${first}`,
      `MOV ${b}, ${a}`,
      `MOV ${a}, ${second}`,
      `MOV ${c}, ${b}`,
    ];
    const registers = [a, b, c] as string[];
    const end = traceMov(code, {});
    const answer = Object.fromEntries(registers.map((x) => [x, end[x] ?? 0]));
    const steps = code.map((line, i) => {
      const v = traceMov(code.slice(0, i + 1), {});
      const target = line.slice(4, 6);
      return `${i + 1}. ${line} → ${target} = ${v[target]}.`;
    });
    return {
      id: this.id,
      seed,
      kind: "predict",
      level: "Orta",
      title: "Sonucu tahmin et",
      prompt: `Dört satır sırayla yürütüldükten sonra ${registers.join(", ")} yazmaçlarında hangi sayılar olur? (Onluk yaz.)`,
      code,
      registers,
      answer,
      hints: [
        "Her satır yalnız kendi hedefini değiştirir. Satırları tek tek, sırayla izle.",
        "Bir yazmaç başka yazmaçtan kopya aldıktan sonra kaynak değişse bile kopya değişmez.",
      ],
      solution: [
        ...steps,
        `Sonuç: ${registers.map((x) => `${x} = ${answer[x]}`).join(", ")}.`,
      ],
    };
  },
};

const MACHINES = [
  "CNC tezgâhının",
  "Torna tezgâhının",
  "Freze tezgâhının",
  "Pres hattının",
];

/** Zor: verilen kaynaktan hedefe kopyalayan komutu tamamlama. */
const HARD: ExerciseGenerator = {
  id: "zor-tezgah",
  version: 1,
  make(seed) {
    const r = random(seed);
    const machine = seed === 0 ? "CNC tezgâhının" : pick(r, MACHINES);
    const value = seed === 0 ? 250 : 10 * (10 + Math.floor(r() * 81));
    const [src, dest] = (
      seed === 0 ? ["AX", "CX"] : pickDistinct(r, REGISTERS, 2)
    ) as [string, string];
    return {
      id: this.id,
      seed,
      kind: "complete",
      level: "Zor",
      title: "Tezgâhın hedef üretim adedi",
      prompt: `Bir ${machine} vardiya hedefi ${value} parça. Program bu hedefi ${src} yazmacına yüklüyor. Hedef, sayaç olarak kullanılmak üzere ${dest} yazmacında da gerekli. Boş satıra hedefi ${src} yazmacından ${dest} yazmacına kopyalayan komutu yaz.`,
      code: [
        `MOV ${src}, ${value}   ; vardiya hedef üretim adedi`,
        "",
        `; şimdi ${src} = ${value} ve ${dest} = ${value} olmalı`,
      ],
      blank: 1,
      expect: { dest, src, value },
      hints: [
        "Yazım MOV hedef, kaynak. Hangi yazmaç değeri alacak, hangisi veriyor?",
        "Değeri veren yazmaç zaten ilk satırda yükleniyor; onu kaynak olarak kullan.",
      ],
      solution: [
        `MOV ${dest}, ${src}`,
        `${dest} hedef, ${src} kaynaktır. ${src} içindeki ${value} değeri ${dest} yazmacına kopyalanır; ${src} yine ${value} kalır.`,
        `Sayıyı yeniden yazmak (MOV ${dest}, ${value}) yerine ${src} yazmacından kopyalamak, hedef değiştiğinde yalnız ilk satırı düzeltmeyi yeterli kılar.`,
      ],
    };
  },
};

/** Assembly 8086 · Ders 1. Açıklamalar özgün Türkçedir; olgular Intel belgesinden doğrulandı. */
export const L01_MOV: Lesson = {
  id: "asm8086.01-mov",
  course: { id: "asm8086", title: "Assembly 8086" },
  title: "İşlemci, yazmaçlar ve ilk MOV komutu",
  summary:
    "İşlemcinin komutları nasıl yürüttüğünü, yazmaçların ne olduğunu ve MOV ile bir değerin nasıl kopyalandığını öğren.",
  intro: [
    {
      heading: "İşlemci",
      paragraphs: [
        "İşlemci (processor, CPU), bilgisayarın programdaki komutları sırayla okuyup yerine getiren parçasıdır. Bu derste Intel 8086'nın komutlarını inceliyoruz.",
      ],
    },
    {
      heading: "Komut",
      paragraphs: [
        "Komut (instruction), işlemciye tek bir iş yaptıran emirdir. Assembly dilinde her satır genellikle bir komuttur. Örneğin MOV AX, 10 tek bir komuttur.",
      ],
    },
    {
      heading: "Yazmaç",
      paragraphs: [
        "Yazmaç (register), işlemcinin içindeki küçük ve çok hızlı saklama alanıdır. 8086'nın AX, BX, CX ve DX adlı genel amaçlı yazmaçları 16 bitliktir; her biri, işaretsiz yorumlandığında, 0 ile 65.535 arasında bir sayı tutabilir.",
      ],
    },
    {
      heading: "MOV: değeri kopyala",
      paragraphs: [
        "MOV (move, taşı) komutu kaynaktaki değeri hedefe kopyalar. Yazımı MOV hedef, kaynak biçimindedir: virgülün solu hedef (destination), sağı kaynak (source).",
        'Adı "taşı" olsa da kaynak boşalmaz. MOV CX, AX satırından sonra AX\'teki değer aynen yerinde durur, CX de aynı değeri alır. Hedefteki eski değer ise silinir.',
      ],
    },
  ],
  details: [
    {
      heading: "Yazmaçların yarıları",
      paragraphs: [
        "AX, BX, CX ve DX'in üst ve alt 8 bitlik yarıları ayrı yazmaç gibi kullanılabilir: AX için AH (high, üst) ve AL (low, alt); benzer biçimde BH/BL, CH/CL, DH/DL.",
      ],
    },
    {
      heading: "Bazı yazmaçların özel görevleri",
      paragraphs: [
        "Her genel yazmaç MOV ile serbestçe kullanılabilir. Bazı komutlar ise belirli yazmaçları kendiliğinden kullanır: örneğin CX, döngü ve dizi (string) komutlarında sayaç olarak çalışır. Bunları sonraki derslerde göreceğiz.",
      ],
    },
    {
      heading: "Anlık değer",
      paragraphs: [
        "MOV AX, 10 satırındaki 10 gibi doğrudan komutun içine yazılan sayıya anlık değer (immediate) denir. Anlık değer yalnız kaynak olabilir; MOV 10, AX gibi bir satır geçersizdir.",
        "Bu derste sayılar onluk (decimal) yazılır. Yazmaç değerleri hem onluk hem onaltılık (hexadecimal) gösterilir: 10 = 000Ah.",
      ],
    },
    {
      heading: "8086 ve sonraki x86 işlemciler",
      paragraphs: [
        "Bu ders yalnız 8086'yı anlatır. Daha sonraki x86 işlemcilerde görülen EAX (32 bit) veya RAX (64 bit) gibi geniş yazmaçlar 8086'da yoktur.",
      ],
    },
  ],
  demo: {
    code: ["MOV AX, 10", "MOV CX, AX"],
    registers: ["AX", "CX"],
    assumption:
      "Başlangıç değerleri varsayımdır: anlatımı kolaylaştırmak için AX = 0 ve CX = 0 kabul edildi. Gerçek bir programda yazmaçlar önceki işlemlerden kalan değerleri taşıyabilir.",
    steps: [
      {
        line: null,
        text: "Başlangıç. Henüz hiçbir satır yürütülmedi.",
        values: { AX: 0, CX: 0 },
      },
      {
        line: 0,
        text: "Hedef AX, kaynak 10 (anlık değer). 10 sayısı AX'e yazılır. CX bu satırda yer almadığı için değişmez.",
        values: { AX: 10, CX: 0 },
      },
      {
        line: 1,
        text: "Hedef CX, kaynak AX. AX'teki 10 değeri CX'e kopyalanır. AX hâlâ 10'dur: kaynak değişmez.",
        values: { AX: 10, CX: 10 },
      },
    ],
  },
  exercises: [EASY, MEDIUM, HARD],
  sources: [
    {
      title: MANUAL,
      where:
        'Bölüm 2.2 Processor Architecture, "General Registers" ve Tablo 2-1 "Implicit Use of General Registers", s. 2-6 (PDF s. 29): 16 bitlik genel yazmaçlar, ayrı kullanılabilen 8 bitlik yarılar, CX\'in döngü ve dizi komutlarındaki görevi.',
      url: MANUAL_URL,
    },
    {
      title: MANUAL,
      where:
        'Bölüm 2.7 Instruction Set, s. 2-30 (PDF s. 53): anlık değerin yalnız kaynak olabilmesi. "General Purpose Data Transfers", s. 2-31 (PDF s. 54): MOV hedef, kaynak; kaynaktaki bayt veya sözcüğün hedefe aktarılması.',
      url: MANUAL_URL,
    },
  ],
};
