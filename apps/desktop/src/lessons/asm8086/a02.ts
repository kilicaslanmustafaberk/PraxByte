/** A02 Yazmaçlar: genel yazmaçlar ve yarıları, işaretçi/indis yazmaçları, segment yazmaçları, IP ve bayraklar. Özgün Türkçe anlatım. */
import { hex2, hex4 } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  pick,
  pickDistinct,
} from "../types.ts";
import { choose, ek, intel, mcq } from "./common.ts";

const GEN_REGS = intel(
  'Bölüm 2.2 "General Registers", s. 2-6 (PDF s. 29): sekiz 16 bitlik genel yazmaç; veri yazmaçlarının (AX, BX, CX, DX) üst ve alt yarıları ayrı kullanılabilir, diğerleri yalnız 16 bit; Şekil 2-7 ve Tablo 2-1 (örtük kullanımlar).',
);
const SEG_REGS = intel(
  'Bölüm 2.2 "Segment Registers", "Instruction Pointer", "Flags", s. 2-7 (PDF s. 30): CS, DS, SS, ES\'nin görevleri; IP\'nin kod segmentindeki sonraki komutun ofsetini tutması ve programların ona doğrudan erişememesi; altı durum bayrağı ve Şekil 2-9.',
);
const FLAG_BITS = intel(
  'Bölüm 2.7 "Flag Transfers", s. 2-32–2-33 (PDF s. 55–56): LAHF\'ın SF, ZF, AF, PF, CF\'yi AH\'nin 7, 6, 4, 2, 0. bitlerine kopyalaması; Şekil 2-32 "Flag Storage Formats" (O, D, I, T, S, Z, A, P, C bit yerleri).',
);
const STORAGE = intel(
  'Bölüm 2.3 "Memory", "Storage Organization", s. 2-8 (PDF s. 31): bellek 8 bitlik baytlar dizisidir.',
);

// ---------------------------------------------------------------------------
// A02.genel-yazmaclar
// ---------------------------------------------------------------------------

const DATA = ["A", "B", "C", "D"] as const;

const IMPLICIT = [
  {
    q: "Döngülerde ve dizi işlemlerinde sayaç olarak örtük kullanılan yazmaç hangisidir?",
    a: "CX",
  },
  {
    q: "Sözcük çarpma ve bölmede sonucun bir kısmını örtük olarak tutan biriktirici yazmaç hangisidir?",
    a: "AX",
  },
  {
    q: "Tablo çevirme (translate) işleminde tablonun başlangıç adresini örtük olarak tutan yazmaç hangisidir?",
    a: "BX",
  },
  {
    q: "Sözcük çarpma ve bölmede AX'in yanında sonucun üst yarısını tutan, dolaylı G/Ç'de kapı (port) numarasını taşıyan yazmaç hangisidir?",
    a: "DX",
  },
];
const IMPLICIT_WHY: Record<string, string> = {
  AX: "AX biriktiricidir (accumulator): çarpma, bölme ve G/Ç'de kullanılır.",
  BX: "BX taban (base) yazmacıdır: adres ve tablo başlangıcı tutar.",
  CX: "CX sayaçtır (count): döngüler ve dizi işlemleri onu sayar.",
  DX: "DX veri (data) yazmacıdır: çarpma/bölmede AX'in yanında ve G/Ç kapısında kullanılır.",
};

const GY_EASY = generator("kolay-yarilar", 1, "Kolay", [
  {
    name: "yarının adı",
    make(r, first) {
      const x = first ? "A" : pick(r, DATA);
      const high = first ? true : r() < 0.5;
      const ans = `${x}${high ? "H" : "L"}`;
      const other = `${x}${high ? "L" : "H"}`;
      const y = pick(
        r,
        DATA.filter((d) => d !== x),
      );
      return {
        kind: "choice",
        title: "Yarıların adları",
        prompt: `${ek(`${x}X`, "in")} ${high ? "üst (yüksek değerli 8 bit)" : "alt (düşük değerli 8 bit)"} yarısının adı nedir?`,
        code: [],
        questions: [
          mcq(r, "a", "Ad", ans, [
            {
              text: other,
              why: `H "high" (üst), L "low" (alt) demektir; ${other} öteki yarıdır.`,
            },
            {
              text: `${x}X`,
              why: `${x}X 16 bitin tamamıdır; yarısı değil.`,
            },
            {
              text: `${y}${high ? "H" : "L"}`,
              why: `${y}${high ? "H" : "L"}, ${ek(`${y}X`, "in")} yarısıdır.`,
            },
          ]),
        ],
        hints: ["Adın ilk harfi yazmacı, son harfi yarıyı söyler."],
        solution: [
          `${x}X = ${x}H (üst 8 bit, bit 15–8) + ${x}L (alt 8 bit, bit 7–0). İstenen: ${ans}.`,
        ],
      };
    },
  },
  {
    name: "parça kimin",
    make(r, first) {
      const x = first ? "C" : pick(r, DATA);
      const high = first ? false : r() < 0.5;
      const name = `${x}${high ? "H" : "L"}`;
      return {
        kind: "choice",
        title: "Bu yarı kimin?",
        prompt: `${name} yazmacı hakkında:`,
        code: [],
        questions: [
          mcq(
            r,
            "reg",
            "Ait olduğu 16 bitlik yazmaç",
            `${x}X`,
            DATA.filter((d) => d !== x).map((d) => ({
              text: `${d}X`,
              why: "Yarının ilk harfi ait olduğu yazmacın ilk harfidir.",
            })),
          ),
          mcq(
            r,
            "half",
            "Hangi yarı?",
            high ? "Üst (bit 15–8)" : "Alt (bit 7–0)",
            [
              {
                text: high ? "Alt (bit 7–0)" : "Üst (bit 15–8)",
                why: 'H "high" (üst), L "low" (alt) demektir.',
              },
            ],
          ),
        ],
        hints: ["Son harf H mi L mi?"],
        solution: [
          `${name}, ${ek(`${x}X`, "in")} ${high ? "üst" : "alt"} yarısıdır.`,
        ],
      };
    },
  },
  {
    name: "örtük kullanım",
    make(r, first) {
      const it = choose(r, first, IMPLICIT);
      return {
        kind: "choice",
        title: "Yazmaçların özel görevleri",
        prompt: it.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Yazmaç",
            it.a,
            ["AX", "BX", "CX", "DX"]
              .filter((x) => x !== it.a)
              .map((x) => ({ text: x, why: IMPLICIT_WHY[x] as string })),
          ),
        ],
        hints: ["Adların açılımını hatırla: Accumulator, Base, Count, Data."],
        solution: [IMPLICIT_WHY[it.a] as string],
      };
    },
  },
]);

const GY_MEDIUM = generator("orta-yari-hesap", 1, "Orta", [
  {
    name: "sözcükten yarılara",
    make(r, first) {
      const x = first ? "A" : pick(r, DATA);
      const v = first ? 0x12f4 : int(r, 0x0101, 0xfffe);
      const hi = v >> 8;
      const lo = v & 0xff;
      return {
        kind: "predict",
        title: "Yarıları oku",
        prompt: `${x}X = ${hex4(v)}. ${x}H ve ${x}L kaç olur?`,
        code: [],
        fields: [
          { key: `${x}H`, label: `${x}H`, answer: hi, format: "hex" },
          { key: `${x}L`, label: `${x}L`, answer: lo, format: "hex" },
        ],
        traps: [
          {
            values: { [`${x}H`]: lo, [`${x}L`]: hi },
            message: "H üst yarıdır: dört onaltılık rakamdan soldaki ikisi.",
          },
        ],
        hints: ["Dört onaltılık rakam iki bayttır."],
        solution: [`${hex4(v)} → ${x}H = ${hex2(hi)}, ${x}L = ${hex2(lo)}.`],
      };
    },
  },
  {
    name: "yarılardan sözcüğe",
    make(r, first) {
      const x = first ? "B" : pick(r, DATA);
      const hi = first ? 0x0a : int(r, 0, 255);
      const lo = first ? 0x30 : int(r, 0, 255);
      const v = (hi << 8) | lo;
      return {
        kind: "predict",
        title: "Yarılardan sözcüğe",
        prompt: `${x}H = ${hex2(hi)} ve ${x}L = ${hex2(lo)}. ${x}X kaçtır?`,
        code: [],
        fields: [{ key: `${x}X`, label: `${x}X`, answer: v, format: "hex" }],
        traps: [
          {
            values: { [`${x}X`]: (lo << 8) | hi },
            message: "Üst yarı (H) solda, alt yarı (L) sağda yazılır.",
          },
          {
            values: { [`${x}X`]: hi + lo },
            message: "Yarılar toplanmaz, yan yana yazılır: X = H × 256 + L.",
          },
        ],
        hints: ["Önce H'nin iki rakamını, sonra L'nin iki rakamını yaz."],
        solution: [`${x}X = ${x}H × 256 + ${x}L = ${hex4(v)} (onluk ${v}).`],
      };
    },
  },
  {
    name: "yarıya yazınca",
    make(r, first) {
      const x = first ? "A" : pick(r, DATA);
      const v = first ? 0x1234 : int(r, 0x0101, 0xfffe);
      const high = first ? true : r() < 0.5;
      const n = first ? 0x5a : int(r, 0, 255);
      const res = high ? (n << 8) | (v & 0xff) : (v & 0xff00) | n;
      const part = `${x}${high ? "H" : "L"}`;
      const keep = `${x}${high ? "L" : "H"}`;
      return {
        kind: "predict",
        title: "Bir yarı değişince",
        prompt: `${x}X = ${hex4(v)}. Sonra ${ek(part, "e")} ${hex2(n)} yazılıyor. ${x}X ve ${keep} ne olur?`,
        code: [],
        fields: [
          { key: `${x}X`, label: `${x}X`, answer: res, format: "hex" },
          {
            key: keep,
            label: keep,
            answer: high ? v & 0xff : v >> 8,
            format: "hex",
          },
        ],
        traps: [
          {
            values: { [`${x}X`]: n },
            message: `${ek(part, "e")} yazmak ${ek(`${x}X`, "in")} tamamını silmez; ${keep} olduğu gibi kalır.`,
          },
          {
            values: {
              [`${x}X`]: high ? (v & 0xff00) | n : (n << 8) | (v & 0xff),
            },
            message:
              "Yarıları karıştırdın: H üst (soldaki) bayttır, L alt (sağdaki) bayttır.",
          },
        ],
        hints: [
          `${x}X, ${x}H ve ${x}L aynı 16 bittir; ${part} yalnız kendi 8 bitini değiştirir.`,
        ],
        solution: [
          `${part} ${high ? "üst" : "alt"} bayttır. Yalnız o bayt ${hex2(n)} olur.`,
          `${x}X = ${hex4(res)}; ${keep} değişmez.`,
        ],
      };
    },
  },
]);

const PLACES = [
  {
    q: "Bir döngüde kaç tur atıldığını sayan sayı",
    a: "Yazmaç",
    why: "Sık ve hızlı erişilen tek bir değerdir; yazmaçta tutmak en uygunudur.",
  },
  {
    q: "1000 öğrencinin sınav notları",
    a: "Bellek",
    why: "8086'da yalnız birkaç yazmaç vardır; büyük veri bellekte tutulur.",
  },
  {
    q: "Ekrana yazılacak 200 karakterlik bir metin",
    a: "Bellek",
    why: "Yazmaçlar en çok 2 bayt tutar; uzun veri bellekte durur.",
  },
  {
    q: "İki sayının toplamı hesaplanırken ara sonuç",
    a: "Yazmaç",
    why: "Hesaplama işlemci içinde yapılır; ara sonuç yazmaçta en hızlıdır.",
  },
];

const GY_HARD = generator("zor-yazmac-izle", 1, "Zor", [
  {
    name: "ardışık değişimler",
    make(r, first) {
      const x = first ? "D" : pick(r, DATA);
      const v0 = first ? 0x1234 : int(r, 0x0101, 0xfffe);
      const steps: { part: "H" | "L" | "X"; v: number }[] = first
        ? [
            { part: "L", v: 0xff },
            { part: "H", v: 0x00 },
          ]
        : pickDistinct(r, ["H", "L", "X"] as const, int(r, 2, 3)).map((p) => ({
            part: p,
            v: p === "X" ? int(r, 0x0100, 0xfffe) : int(r, 0, 255),
          }));
      let v = v0;
      for (const s of steps)
        v =
          s.part === "X"
            ? s.v
            : s.part === "H"
              ? (s.v << 8) | (v & 0xff)
              : (v & 0xff00) | s.v;
      const say = (s: { part: string; v: number }) =>
        `${ek(`${x}${s.part}`, "e")} ${s.part === "X" ? hex4(s.v) : hex2(s.v)}`;
      return {
        kind: "predict",
        title: "Değişimleri izle",
        prompt: `${x}X = ${hex4(v0)}. Sırayla ${steps.map(say).join(", sonra ")} yazılıyor. En sonda ${x}X, ${x}H ve ${x}L ne olur?`,
        code: [],
        fields: [
          { key: `${x}X`, label: `${x}X`, answer: v, format: "hex" },
          { key: `${x}H`, label: `${x}H`, answer: v >> 8, format: "hex" },
          { key: `${x}L`, label: `${x}L`, answer: v & 0xff, format: "hex" },
        ],
        traps: [
          {
            values: { [`${x}H`]: v & 0xff, [`${x}L`]: v >> 8 },
            message: "H üst bayttır (soldaki iki rakam).",
          },
        ],
        hints: [
          "Her adımdan sonra dört rakamı yeniden yaz.",
          `${x}H ve ${x}L her zaman ${ek(`${x}X`, "in")} iki yarısıdır.`,
        ],
        solution: [
          `Başlangıç ${hex4(v0)}.`,
          ...steps.reduce<{ v: number; out: string[] }>(
            (acc, s) => {
              const nv =
                s.part === "X"
                  ? s.v
                  : s.part === "H"
                    ? (s.v << 8) | (acc.v & 0xff)
                    : (acc.v & 0xff00) | s.v;
              acc.out.push(`${say(s)} → ${x}X = ${hex4(nv)}.`);
              return { v: nv, out: acc.out };
            },
            { v: v0, out: [] },
          ).out,
        ],
      };
    },
  },
  {
    name: "yazmaç mı bellek mi",
    make(r, first) {
      const [p, q] = (
        first ? [PLACES[0], PLACES[1]] : pickDistinct(r, PLACES, 2)
      ) as [(typeof PLACES)[number], (typeof PLACES)[number]];
      const why = (it: (typeof PLACES)[number]) =>
        it.a === "Yazmaç"
          ? "Az ve sık kullanılan değerler yazmaçta durur; bu değer öyle."
          : "Büyük veri yazmaçlara sığmaz; bu değer bellekte tutulur.";
      return {
        kind: "choice",
        title: "Nerede tutulmalı?",
        prompt:
          "8086'nın yalnız birkaç 16 bitlik yazmacı vardır; bellek ise çok büyüktür ama işlemcinin dışındadır. Her veri için en uygun yeri seç.",
        code: [],
        questions: [p, q].map((it, i) =>
          mcq(r, `q${i}`, it.q, it.a, [
            { text: it.a === "Yazmaç" ? "Bellek" : "Yazmaç", why: why(it) },
          ]),
        ),
        hints: ["Kaç bayt? Ne sıklıkla kullanılıyor?"],
        solution: [p, q].map((it) => `${it.q}: ${it.a}. ${it.why}`),
      };
    },
  },
  {
    name: "yarıda taşma",
    make(r, first) {
      const x = first ? "A" : pick(r, DATA);
      const hi = first ? 0x12 : int(r, 0, 254);
      const lo = first ? 0xff : int(r, 0xf0, 0xff);
      const add = first ? 1 : int(r, 0x10 - (lo & 0x0f), 0x20);
      const nlo = (lo + add) & 0xff;
      return {
        kind: "predict",
        title: "Alt yarı taşarsa",
        prompt: `${x}X = ${hex4((hi << 8) | lo)}. 8 bitlik bir toplama ${ek(`${x}L`, "e")} ${add} ekliyor. Sonra ${x}L, ${x}H ve ${x}X ne olur?`,
        code: [],
        fields: [
          { key: `${x}L`, label: `${x}L`, answer: nlo, format: "hex" },
          { key: `${x}H`, label: `${x}H`, answer: hi, format: "hex" },
          {
            key: `${x}X`,
            label: `${x}X`,
            answer: (hi << 8) | nlo,
            format: "hex",
          },
        ],
        traps: [
          {
            values: { [`${x}H`]: hi + 1 },
            message: `8 bitlik işlem yalnız ${ek(`${x}L`, "i")} değiştirir; taşan bit ${ek(`${x}H`, "e")} geçmez. (Taşma bir bayrakta işaretlenir; bayraklar ilerideki modülde.)`,
          },
        ],
        hints: [
          `${x}L 8 bittir: en çok 0FFh tutar.`,
          "Taşan bit nereye gider? 8 bitlik bir işlem 16 bitin tamamına dokunur mu?",
        ],
        solution: [
          `${hex2(lo)} + ${add} = ${lo + add} (${(lo + add).toString(16).toUpperCase()}h), ama ${x}L yalnız 8 bit tutar: ${hex2(nlo)} kalır.`,
          `${x}H değişmez (${hex2(hi)}); ${x}X = ${hex4((hi << 8) | nlo)}.`,
        ],
      };
    },
  },
]);

const L_GENEL: LessonContent = {
  id: "asm8086.a02-genel-yazmaclar",
  topic: "asm8086.A02.genel-yazmaclar",
  why: "Assembly programı neredeyse her satırda yazmaçlarla çalışır. Hangi yazmacın ne kadar veri tuttuğunu ve yarılarının nasıl ilişkili olduğunu bilmeden bir satırın sonucunu kestiremezsin.",
  use: "AX, BX, CX ve DX hesapların, sayaçların ve adreslerin tutulduğu yerdir. Pek çok komut belirli bir yazmacı kendiliğinden kullanır (örtük kullanım).",
  intro: [
    {
      heading: "Yazmaç nedir?",
      paragraphs: [
        "Yazmaç (register), işlemcinin içindeki çok hızlı, küçük bir saklama yeridir. Bellek (RAM) işlemcinin dışındadır; çok daha büyüktür ama erişimi daha yavaştır. İşlemci hesapları yazmaçlarda yapar; veriler gerektiğinde bellekten yazmaca, sonuçlar yazmaçtan belleğe taşınır.",
        "8086'da sekiz adet 16 bitlik genel yazmaç vardır. Bunların ilk dördü veri yazmaçlarıdır: AX, BX, CX, DX.",
      ],
    },
    {
      heading: "Üst ve alt yarılar",
      paragraphs: [
        "Veri yazmaçlarının her biri iki 8 bitlik yazmaç gibi de kullanılabilir: AX'in üst yarısı AH (high), alt yarısı AL (low). AH ile AL ayrı kutular değildir; AX'in parçalarıdır. AL değişirse AX de değişir; AH aynı kalır.",
      ],
      table: {
        head: ["16 bit", "Üst 8 bit (15–8)", "Alt 8 bit (7–0)", "Adı"],
        rows: [
          ["AX", "AH", "AL", "Biriktirici (accumulator)"],
          ["BX", "BH", "BL", "Taban (base)"],
          ["CX", "CH", "CL", "Sayaç (count)"],
          ["DX", "DH", "DL", "Veri (data)"],
        ],
      },
    },
    {
      heading: "Örtük kullanımlar",
      paragraphs: [
        "Veri yazmaçları hesaplarda serbestçe kullanılır, ama bazı komutlar belirli yazmaçları kendiliğinden (örtük, implicit) kullanır. Bu sayede komutlar kısa kodlanır.",
      ],
      table: {
        head: ["Yazmaç", "Örtük kullanıldığı yer (Intel Tablo 2-1)"],
        rows: [
          ["AX", "Sözcük çarpma ve bölme, sözcük G/Ç"],
          ["AL", "Bayt çarpma, bölme ve G/Ç, tablo çevirme, ondalık aritmetik"],
          ["AH", "Bayt çarpma ve bölme"],
          ["BX", "Tablo çevirme"],
          ["CX", "Dizi işlemleri, döngüler"],
          ["CL", "Değişken sayılı kaydırma ve döndürme"],
          ["DX", "Sözcük çarpma ve bölme, dolaylı G/Ç"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AX = 34FEh. AL’ye 02h, ardından AH’ye 01h yazılırsa AX kaç olur? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "AX iki bağımsız baytı birlikte gösterir. Önce AH = 34h korunur, AX = 3402h olur. Sonra AL = 02h korunur, AX = 0102h olur. Onluk kontrolü 1 × 256 + 2 = 258.",
      ],
    },
    {
      heading: "Neden AX, BX… ?",
      paragraphs: [
        'Adlar görevlerden gelir: A accumulator (biriktirici), B base (taban), C count (sayaç), D data (veri). X "extended" (genişletilmiş) diye okunur. AX içinde iki ayrı bayta AH ve AL adlarıyla erişebilirsin.',
        "Örtük kullanım dışındaki işlemlerde dört yazmaç da birbirinin yerine kullanılabilir. Bu derslerde bir yazmacın görevine uygun kullanılması iyi alışkanlık olarak önerilir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Yazmaç",
      en: "register",
      meaning: "İşlemci içindeki hızlı, küçük saklama yeri.",
    },
    {
      tr: "Biriktirici",
      en: "accumulator",
      meaning: "AX; hesap sonuçlarının sık tutulduğu yazmaç.",
    },
    {
      tr: "Üst yarı",
      en: "high byte",
      meaning: "16 bitin soldaki 8 biti (AH).",
    },
    {
      tr: "Alt yarı",
      en: "low byte",
      meaning: "16 bitin sağdaki 8 biti (AL).",
    },
    {
      tr: "Örtük kullanım",
      en: "implicit use",
      meaning: "Komutun yazılmadan da kullandığı yazmaç.",
    },
    {
      tr: "Bellek",
      en: "memory, RAM",
      meaning: "İşlemci dışındaki büyük, adreslenebilir saklama alanı.",
    },
  ],
  mistakes: [
    {
      mistake: "AH ve AL'yi AX'ten bağımsız yazmaçlar sanmak",
      why: "Üç ayrı ad üç ayrı kutu gibi görünür.",
      fix: "AH ve AL, AX'in iki yarısıdır; birini değiştirmek AX'i de değiştirir.",
    },
    {
      mistake: "AL taşınca AH'nin 1 artacağını sanmak",
      why: "Kâğıt üstünde toplamadaki elde alışkanlığı.",
      fix: "8 bitlik işlem yalnız AL'yi değiştirir; taşma bayrakla bildirilir, AH'ye geçmez.",
    },
    {
      mistake: "H ile L'yi karıştırmak",
      why: "Harfler kısaltmadır, alışana kadar ters okunabilir.",
      fix: "H high (üst, soldaki bayt), L low (alt, sağdaki bayt).",
    },
  ],
  realWorld: [
    "Bugünkü 64 bitlik x86 işlemcilerde RAX yazmacının en alt 16 biti hâlâ AX, onun yarıları hâlâ AH ve AL'dir. 1978'deki bu düzen, uyumluluk için bugün de korunur.",
  ],
  exercises: [GY_EASY, GY_MEDIUM, GY_HARD],
  sources: [GEN_REGS, STORAGE],
};

// ---------------------------------------------------------------------------
// A02.isaretci-indis
// ---------------------------------------------------------------------------

const PI = ["SP", "BP", "SI", "DI"] as const;
const PI_JOB: Record<(typeof PI)[number], string> = {
  SP: "yığının tepesini gösterir (stack pointer)",
  BP: "yığındaki verilere sabit bir noktadan erişmek için taban olur (base pointer)",
  SI: "dizi işlemlerinde kaynak verinin yerini gösterir (source index)",
  DI: "dizi işlemlerinde hedef yerini gösterir (destination index)",
};
const PI_Q = [
  { q: "Yığının (stack) tepesini gösteren yazmaç hangisidir?", a: "SP" },
  {
    q: "Yığının tepesi değişse de yığındaki verilere sabit bir noktadan erişmek için kullanılan yazmaç hangisidir?",
    a: "BP",
  },
  {
    q: "Dizi işlemlerinde kaynak verinin yerini gösteren yazmaç hangisidir?",
    a: "SI",
  },
  { q: "Dizi işlemlerinde hedef yerini gösteren yazmaç hangisidir?", a: "DI" },
];

const GROUPS = [
  { reg: "SI", g: "İşaretçi ve indis" },
  { reg: "BP", g: "İşaretçi ve indis" },
  { reg: "CX", g: "Veri" },
  { reg: "DL", g: "Veri" },
  { reg: "SS", g: "Segment" },
  { reg: "ES", g: "Segment" },
];
const GROUP_WHY: Record<string, string> = {
  "İşaretçi ve indis":
    "İşaretçi ve indis grubu SP, BP, SI ve DI'dır; yarıları yoktur.",
  Veri: "Veri grubu AX, BX, CX, DX ve onların 8 bitlik yarılarıdır.",
  Segment:
    "Segment yazmaçları CS, DS, SS, ES'dir; bellek bölgelerinin başını gösterir.",
  Bayrak: "Bayraklar tek tek bitlerdir; FLAGS yazmacının içindedir.",
};

const PI_EASY = generator("kolay-gorevler", 1, "Kolay", [
  {
    name: "görev eşle",
    make(r, first) {
      const it = choose(r, first, PI_Q);
      return {
        kind: "choice",
        title: "Hangi yazmaç?",
        prompt: it.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Yazmaç",
            it.a,
            PI.filter((x) => x !== it.a).map((x) => ({
              text: x,
              why: `${x} ${PI_JOB[x]}.`,
            })),
          ),
        ],
        hints: [
          "Adların açılımı: Stack Pointer, Base Pointer, Source Index, Destination Index.",
        ],
        solution: [`${it.a} ${PI_JOB[it.a as (typeof PI)[number]]}.`],
      };
    },
  },
  {
    name: "8 bitlik ad",
    make(r, first) {
      const ok = first
        ? "BL"
        : pick(r, ["AL", "AH", "BL", "BH", "CL", "CH", "DL", "DH"]);
      const bad = pickDistinct(
        r,
        ["SL", "SPL", "DIH", "BPL", "SIL", "DXL"].filter((x) => x !== ok),
        3,
      );
      return {
        kind: "choice",
        title: "Geçerli 8 bitlik ad",
        prompt: "Hangisi 8086'da geçerli bir 8 bitlik yazmaç adıdır?",
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Ad",
            ok,
            bad.map((b) => ({
              text: b,
              why:
                b === "DXL"
                  ? "Böyle bir ad yok; DX'in yarıları DH ve DL'dir."
                  : `8086'da SP, BP, SI ve DI yalnız 16 bit kullanılır; ${b} gibi yarıları yoktur. (SPL, SIL gibi adlar çok sonraki 64 bitlik işlemcilerde geldi.)`,
            })),
          ),
        ],
        hints: ["Yalnız veri yazmaçlarının (AX, BX, CX, DX) yarıları vardır."],
        solution: [
          `${ok}. 8 bitlik adlar yalnız AH, AL, BH, BL, CH, CL, DH, DL'dir.`,
        ],
      };
    },
  },
  {
    name: "grup",
    make(r, first) {
      const it = choose(r, first, GROUPS);
      return {
        kind: "choice",
        title: "Yazmaç grupları",
        prompt: `${it.reg} hangi gruptadır?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Grup",
            it.g,
            ["İşaretçi ve indis", "Veri", "Segment", "Bayrak"]
              .filter((g) => g !== it.g)
              .map((g) => ({ text: g, why: GROUP_WHY[g] as string })),
          ),
        ],
        hints: [
          "Veri: ?X ve yarıları. İşaretçi/indis: SP, BP, SI, DI. Segment: ?S.",
        ],
        solution: [GROUP_WHY[it.g] as string],
      };
    },
  },
]);

const PI_MEDIUM = generator("orta-ilerleme", 1, "Orta", [
  {
    name: "indis ilerlemesi",
    make(r, first) {
      const reg = first ? "SI" : pick(r, ["SI", "DI"]);
      const start = first ? 0x200 : 0x100 * int(r, 2, 9) + 0x10 * int(r, 0, 15);
      const word = !first && r() < 0.5;
      const n = first ? 5 : int(r, 2, 9);
      const step = word ? 2 : 1;
      return {
        kind: "predict",
        title: "İndis nereye gelir?",
        prompt: `${reg} bir ${word ? "sözcük" : "bayt"} dizisinin başını gösteriyor: ${reg} = ${hex4(start)}. Her adımda bir öğe işleniyor ve ${reg} bir sonraki öğeye ilerletiliyor. ${n} öğe işlendikten sonra ${reg} kaç olur?`,
        code: [],
        fields: [
          { key: reg, label: reg, answer: start + n * step, format: "hex" },
        ],
        traps: word
          ? [
              {
                values: { [reg]: start + n },
                message:
                  "Sözcük dizisinde her öğe 2 bayttır; indis her adımda 2 ilerler.",
              },
            ]
          : [
              {
                values: { [reg]: start + n - 1 },
                message:
                  "Son işlenen öğeyi değil, sıradaki öğeyi gösterir: bir fazla ilerlemiş olur.",
              },
            ],
        hints: [
          "Bellekte her adres bir bayttır.",
          `Her adımda ${reg} bir öğenin boyu kadar ilerler.`,
        ],
        solution: [
          `Öğe boyu ${step} bayt; ${n} öğe → ${n * step} bayt.`,
          `${hex4(start)} + ${n * step} = ${hex4(start + n * step)}.`,
        ],
      };
    },
  },
  {
    name: "yığın tepesi",
    make(r, first) {
      const sp = first ? 0xfffe : 0x100 * int(r, 0x10, 0xff) - 2 * int(r, 0, 8);
      const n = first ? 3 : int(r, 1, 6);
      return {
        kind: "predict",
        title: "Yığın büyüyor",
        prompt: `SP = ${hex4(sp)}. 8086'da yığına her sözcük konduğunda SP 2 azalır. Yığına ${n} sözcük konduktan sonra SP kaç olur?`,
        code: [],
        fields: [{ key: "SP", label: "SP", answer: sp - 2 * n, format: "hex" }],
        traps: [
          {
            values: { SP: sp + 2 * n },
            message:
              "8086'da yığın aşağı doğru (küçük adreslere) büyür: SP azalır.",
          },
          {
            values: { SP: sp - n },
            message: "Her sözcük 2 bayttır; SP her seferinde 2 azalır.",
          },
        ],
        hints: ["Onaltılık çıkarma yaparken 2 × sözcük sayısı kadar geri git."],
        solution: [
          `${n} sözcük × 2 = ${2 * n} bayt. ${hex4(sp)} − ${2 * n} = ${hex4(sp - 2 * n)}.`,
        ],
      };
    },
  },
  {
    name: "kaynak ve hedef",
    make(r, first) {
      const si = first ? 0x300 : 0x100 * int(r, 2, 6);
      const di = first ? 0x400 : si + 0x100 * int(r, 1, 3);
      const n = first ? 8 : int(r, 3, 12);
      return {
        kind: "predict",
        title: "Kopyalama bitince",
        prompt: `${hex4(si)} adresinden başlayan ${n} baytlık veri, ${hex4(di)} adresinden başlayan yere bayt bayt kopyalanıyor. Başta SI = ${hex4(si)}, DI = ${hex4(di)}; her bayttan sonra ikisi de 1 artıyor. Kopyalama bitince SI ve DI kaç olur?`,
        code: [],
        fields: [
          { key: "SI", label: "SI", answer: si + n, format: "hex" },
          { key: "DI", label: "DI", answer: di + n, format: "hex" },
        ],
        traps: [
          {
            values: { SI: si + n - 1, DI: di + n - 1 },
            message:
              "Son bayttan sonra da artırıldıkları için son kopyalanan baytın bir ötesini gösterirler.",
          },
          {
            values: { SI: di + n, DI: si + n },
            message:
              "SI kaynak (source), DI hedef (destination) yerini gösterir.",
          },
        ],
        hints: ["İki yazmaç da aynı sayıda adım ilerler."],
        solution: [
          `${n} adımda ikisi de ${n} artar.`,
          `SI = ${hex4(si + n)}, DI = ${hex4(di + n)}.`,
        ],
      };
    },
  },
]);

const PI_CONCEPT = [
  {
    q: "SP'yi genel bir sayaç olarak kullanmak neden sorun çıkarır?",
    a: "SP yığının tepesini gösterir; değiştirilirse yığındaki verilerin yeri kaybolur",
    wrong: [
      {
        text: "SP 8 bitlik olduğu için büyük sayıları tutamaz",
        why: "SP 16 bittir; sorun boyu değil görevidir.",
      },
      {
        text: "SP'ye hiçbir komut değer yazamaz",
        why: "SP'ye değer yazılabilir; ama yığını bozmamak için dikkat gerekir.",
      },
      {
        text: "SP yalnız çarpmada kullanılır",
        why: "Çarpmada AX ve DX kullanılır; SP yığın içindir.",
      },
    ],
  },
  {
    q: "SI ve DI toplama gibi hesaplarda kullanılabilir mi?",
    a: "Evet; işaretçi ve indis yazmaçları çoğu aritmetik ve mantık işlemine katılabilir",
    wrong: [
      {
        text: "Hayır; yalnız dizi komutları onları kullanabilir",
        why: "Intel'e göre işaretçi ve indis yazmaçları çoğu aritmetik ve mantık işlemine katılabilir.",
      },
      {
        text: "Evet, ama yalnız 8 bitlik yarılarıyla",
        why: "SI ve DI'nın 8 bitlik yarıları yoktur; hep 16 bit kullanılır.",
      },
      {
        text: "Hayır; çünkü içlerinde adres vardır",
        why: "Adres de bir sayıdır; üzerinde hesap yapılabilir.",
      },
    ],
  },
  {
    q: "BP'nin SP'den farkı nedir?",
    a: "SP yığının değişen tepesidir; BP yığında sabit bir başvuru noktası olarak kullanılır",
    wrong: [
      {
        text: "BP yığının tepesini, SP tabanını gösterir",
        why: "Tersi: tepeyi SP gösterir.",
      },
      {
        text: "İkisi aynı yazmacın iki adıdır",
        why: "Ayrı iki 16 bitlik yazmaçtır.",
      },
      {
        text: "BP yalnız 8 bitlik verilerle çalışır",
        why: "BP 16 bittir ve yarıları yoktur.",
      },
    ],
  },
];

const PI_HARD = generator("zor-planla", 1, "Zor", [
  {
    name: "yazmaçları planla",
    make(r, first) {
      const task = first
        ? "bir metni"
        : pick(r, ["bir metni", "bir ölçüm dizisini", "bir resim satırını"]);
      const opts = ["CX", "SI", "DI", "SP", "BX"];
      const why: Record<string, string> = {
        CX: "CX sayaçtır; adres tutması için değil, kaç kez yapılacağını saymak için uygundur.",
        SI: "SI kaynak (source) yerini gösterir.",
        DI: "DI hedef (destination) yerini gösterir.",
        SP: "SP yığının tepesidir; başka işe kullanılırsa yığın bozulur.",
        BX: "BX taban yazmacıdır; dizi komutları kaynak ve hedef için SI ve DI'yı kullanır.",
      };
      const ask = (id: string, label: string, ans: string) =>
        mcq(
          r,
          id,
          label,
          ans,
          pickDistinct(
            r,
            opts.filter((o) => o !== ans),
            3,
          ).map((o) => ({ text: o, why: why[o] as string })),
        );
      return {
        kind: "choice",
        title: "Görevlere yazmaç seç",
        prompt: `${task.charAt(0).toUpperCase()}${task.slice(1)} bellekte bir yerden başka bir yere kopyalayan bir program yazacaksın. 8086'nın dizi komutlarının beklediği yazmaçları seç.`,
        code: [],
        questions: [
          ask("n", "Kopyalanacak bayt sayısı", "CX"),
          ask("src", "Kaynağın adresi", "SI"),
          ask("dst", "Hedefin adresi", "DI"),
        ],
        hints: [
          "Önce sayacı (count) ayır. İki indis yazmacından biri kaynak (source), diğeri hedef (destination) içindir.",
        ],
        solution: [
          "Sayı CX'te (sayaç), kaynak adresi SI'da, hedef adresi DI'da durur. Dizi komutları bunları örtük kullanır (Tablo 2-1).",
        ],
      };
    },
  },
  {
    name: "kavramlar",
    make(r, first) {
      const c = choose(r, first, PI_CONCEPT);
      return {
        kind: "choice",
        title: "Görevleri karşılaştır",
        prompt: c.q,
        code: [],
        questions: [mcq(r, "a", "Yanıt", c.a, c.wrong)],
        hints: ["Her yazmacın adındaki görevi düşün."],
        solution: [c.a],
      };
    },
  },
  {
    name: "yığın izleme",
    make(r, first) {
      const sp0 = first ? 0x0100 : 0x0100 * int(r, 1, 15);
      const ops = first
        ? ["koy", "koy", "al", "koy"]
        : Array.from({ length: int(r, 4, 6) }, (_, i) =>
            i < 2 || r() < 0.6 ? "koy" : "al",
          );
      let sp = sp0;
      let depth = 0;
      const valid: string[] = [];
      for (const o of ops) {
        if (o === "al" && depth === 0) continue;
        valid.push(o);
        sp += o === "koy" ? -2 : 2;
        depth += o === "koy" ? 1 : -1;
      }
      const say = valid
        .map((o) =>
          o === "koy" ? "bir sözcük konuyor" : "bir sözcük alınıyor",
        )
        .join(", ");
      return {
        kind: "predict",
        title: "Yığını izle",
        prompt: `Yığın boş ve SP = ${hex4(sp0)}. Sırayla: ${say}. Konduğunda SP 2 azalır, alındığında 2 artar. Sonunda SP kaç olur, yığında kaç sözcük vardır?`,
        code: [],
        fields: [
          { key: "SP", label: "SP", answer: sp, format: "hex" },
          { key: "n", label: "Sözcük sayısı", answer: depth },
        ],
        traps: [
          {
            values: { SP: sp0 + 2 * depth },
            message: "Yığın aşağı doğru büyür: koymak SP'yi azaltır.",
          },
        ],
        hints: [
          "Her adımdan sonra SP'yi yaz.",
          "Sözcük sayısı = konan − alınan.",
        ],
        solution: [
          `${valid.filter((o) => o === "koy").length} konma, ${valid.filter((o) => o === "al").length} alma → ${depth} sözcük.`,
          `SP = ${hex4(sp0)} − 2 × ${depth} = ${hex4(sp)}.`,
        ],
      };
    },
  },
]);

const L_ISARETCI: LessonContent = {
  id: "asm8086.a02-isaretci-indis",
  topic: "asm8086.A02.isaretci-indis",
  why: "Bellekteki dizilerle ve yığınla çalışmak için adresleri tutan yazmaçları tanımak gerekir. Yanlış yazmaç seçmek yığını bozabilir ya da dizi komutlarını yanlış yere yönlendirebilir.",
  use: "SP ve BP yordam çağrılarında ve yerel değişkenlerde, SI ve DI metin ve dizi işlemlerinde kullanılır.",
  intro: [
    {
      heading: "İşaretçi ve indis grubu",
      paragraphs: [
        "Genel yazmaçların ikinci dördü SP, BP, SI ve DI'dır. Genellikle bellekteki bir yerin adresini (ofsetini) tutarlar. Bu yazmaçlar her zaman 16 bit kullanılır; AH/AL gibi yarıları yoktur.",
        "Yığın (stack), verilerin üst üste konup en son konanın ilk alındığı bir bellek bölgesidir. 8086'da yığın küçük adreslere doğru büyür: bir sözcük konunca SP 2 azalır.",
      ],
      table: {
        head: ["Yazmaç", "Açılımı", "Genel görevi"],
        rows: [
          ["SP", "Stack Pointer", "Yığının tepesi"],
          ["BP", "Base Pointer", "Yığında sabit başvuru noktası"],
          ["SI", "Source Index", "Dizi işlemlerinde kaynak"],
          ["DI", "Destination Index", "Dizi işlemlerinde hedef"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Bir dizinin ilk baytının ofseti 0100h. SI iki bayt ilerlerse hangi konumu seçer? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Ofset segment başlangıcına göre uzaklıktır. 0100h + 2 = 0102h. SI bir bayt dizisinde üçüncü, sözcük dizisinde ikinci öğeye gelmiştir.",
      ],
    },
    {
      heading: "Hesaplarda da kullanılırlar",
      paragraphs: [
        "SI, DI ve BP çoğu toplama, çıkarma ve mantık işlemine katılabilir. SP de katılabilir, ama yığının tepesi olduğu için onu değiştirmek dikkat ister. Dizi komutları SI, DI ve CX'i, yığın komutları SP'yi kendiliğinden kullanır (Tablo 2-1).",
      ],
    },
  ],
  terms: [
    {
      tr: "Yığın",
      en: "stack",
      meaning: "Son konanın ilk alındığı bellek bölgesi.",
    },
    {
      tr: "Yığın işaretçisi",
      en: "stack pointer, SP",
      meaning: "Yığının tepesinin ofseti.",
    },
    {
      tr: "Taban işaretçisi",
      en: "base pointer, BP",
      meaning: "Yığında sabit bir başvuru noktası.",
    },
    {
      tr: "Kaynak indisi",
      en: "source index, SI",
      meaning: "Dizi işlemlerinde okunacak yerin ofseti.",
    },
    {
      tr: "Hedef indisi",
      en: "destination index, DI",
      meaning: "Dizi işlemlerinde yazılacak yerin ofseti.",
    },
    {
      tr: "Ofset",
      en: "offset",
      meaning: "Bir segmentin başından bayt cinsinden uzaklık.",
    },
  ],
  mistakes: [
    {
      mistake: "SIL, SPL gibi 8 bitlik adlar yazmak",
      why: "Bugünkü 64 bitlik işlemcilerde bu adlar vardır.",
      fix: "8086'da yalnız veri yazmaçlarının 8 bitlik yarıları vardır.",
    },
    {
      mistake: "Yığına konunca SP'nin arttığını sanmak",
      why: '"Üst üste koymak" yukarı doğru büyüme gibi düşünülür.',
      fix: "8086'da yığın küçük adreslere doğru büyür; SP azalır.",
    },
    {
      mistake: "SI ile DI'nın görevini karıştırmak",
      why: "İkisi de indis yazmacıdır.",
      fix: "S source (kaynak), D destination (hedef).",
    },
  ],
  realWorld: [
    'Bir program çöktüğünde hata ayıklayıcıların gösterdiği "çağrı yığını" (call stack), SP ve BP yazmaçlarının izlenmesiyle çıkarılır.',
  ],
  exercises: [PI_EASY, PI_MEDIUM, PI_HARD],
  sources: [GEN_REGS],
};

// ---------------------------------------------------------------------------
// A02.segment-ip-flags
// ---------------------------------------------------------------------------

const SEGS = [
  { q: "Komutlar hangi segmentten getirilir?", a: "CS" },
  { q: "Yığın işlemleri hangi segmentte yapılır?", a: "SS" },
  { q: "Program değişkenleri genellikle hangi segmentte durur?", a: "DS" },
  {
    q: "Ek veri alanı için kullanılan, dizi komutlarında hedefin bulunduğu segment hangisidir?",
    a: "ES",
  },
];
const SEG_WHY: Record<string, string> = {
  CS: "CS kod segmentidir (code segment): komutlar oradan getirilir.",
  SS: "SS yığın segmentidir (stack segment).",
  DS: "DS veri segmentidir (data segment): değişkenler genellikle oradadır.",
  ES: "ES ek segmenttir (extra segment): ek veri alanı.",
};

type Flag = { n: string; bit: number; kind: "Durum" | "Denetim"; tr: string };
const FLAGS: Flag[] = [
  { n: "CF", bit: 0, kind: "Durum", tr: "elde (carry)" },
  { n: "PF", bit: 2, kind: "Durum", tr: "eşlik (parity)" },
  { n: "AF", bit: 4, kind: "Durum", tr: "yardımcı elde (auxiliary carry)" },
  { n: "ZF", bit: 6, kind: "Durum", tr: "sıfır (zero)" },
  { n: "SF", bit: 7, kind: "Durum", tr: "işaret (sign)" },
  { n: "TF", bit: 8, kind: "Denetim", tr: "adım (trap)" },
  { n: "IF", bit: 9, kind: "Denetim", tr: "kesme izni (interrupt-enable)" },
  { n: "DF", bit: 10, kind: "Denetim", tr: "yön (direction)" },
  { n: "OF", bit: 11, kind: "Durum", tr: "taşma (overflow)" },
];
const STATUS = FLAGS.filter((f) => f.kind === "Durum");

const SG_EASY = generator("kolay-segment", 1, "Kolay", [
  {
    name: "segment görevi",
    make(r, first) {
      const it = choose(r, first, SEGS);
      return {
        kind: "choice",
        title: "Segment yazmaçları",
        prompt: it.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Segment yazmacı",
            it.a,
            ["CS", "DS", "SS", "ES"]
              .filter((x) => x !== it.a)
              .map((x) => ({ text: x, why: SEG_WHY[x] as string })),
          ),
        ],
        hints: ["İlk harf: Code, Data, Stack, Extra."],
        solution: [SEG_WHY[it.a] as string],
      };
    },
  },
  {
    name: "IP",
    make(r, first) {
      const bank = [
        {
          q: "Bir program IP'ye doğrudan bir değer yazabilir mi?",
          a: "Hayır; IP komutların (atlama, çağrı, dönüş) etkisiyle değişir",
          wrong: [
            {
              text: "Evet; IP de genel bir yazmaçtır",
              why: "IP genel yazmaçlardan değildir; Intel'e göre programlar ona doğrudan erişemez.",
            },
            {
              text: "Evet, ama yalnız 8 bitlik yarısına",
              why: "IP'nin yarıları yoktur ve doğrudan yazılamaz.",
            },
            {
              text: "Hayır; IP hiç değişmez",
              why: "IP her komut getirildikçe ilerler; atlamalar da onu değiştirir.",
            },
          ],
        },
        {
          q: "IP tam olarak neyi tutar?",
          a: "Sonraki komutun kod segmentinin başından uzaklığını (ofset)",
          wrong: [
            {
              text: "Sonraki komutun bellekteki tam (fiziksel) adresini",
              why: "IP yalnız ofsettir; tam adres CS ile birlikte bulunur.",
            },
            {
              text: "Şu an yürütülen komutun kendisini",
              why: "IP komutu değil, yerini (ofset) tutar.",
            },
            {
              text: "Yığının tepesinin adresini",
              why: "Yığının tepesi SP'dedir.",
            },
          ],
        },
        {
          q: "IP ile hangi segment yazmacı birlikte kullanılır?",
          a: "CS",
          wrong: [
            {
              text: "DS",
              why: "DS veri içindir; komutlar kod segmentinden (CS) getirilir.",
            },
            {
              text: "SS",
              why: "SS yığın içindir ve SP ile birlikte kullanılır.",
            },
            { text: "ES", why: "ES ek veri segmentidir." },
          ],
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Komut göstergesi (IP)",
        prompt: it.q,
        code: [],
        questions: [mcq(r, "a", "Yanıt", it.a, it.wrong)],
        hints: ["IP sıradaki komutun yerini gösterir."],
        solution: [it.a],
      };
    },
  },
  {
    name: "bayrak türü",
    make(r, first) {
      const f = first ? (FLAGS[3] as Flag) : pick(r, FLAGS);
      const names = pickDistinct(
        r,
        FLAGS.filter((x) => x.n !== f.n),
        3,
      );
      return {
        kind: "choice",
        title: "Bayrakları tanı",
        prompt: `${f.n} bayrağı hakkında:`,
        code: [],
        questions: [
          mcq(
            r,
            "name",
            "Adı",
            f.tr,
            names.map((x) => ({
              text: x.tr,
              why: `${x.tr} bayrağının kısaltması ${x.n}'dir.`,
            })),
          ),
          mcq(r, "kind", "Türü", f.kind, [
            {
              text: f.kind === "Durum" ? "Denetim" : "Durum",
              why:
                f.kind === "Durum"
                  ? "Durum bayrakları bir işlemin sonucunu anlatır; bu bayrak da öyle."
                  : "Denetim bayrakları işlemcinin davranışını ayarlar; bu bayrak da öyle.",
            },
          ]),
        ],
        hints: [
          "Sonucu anlatan bayraklar durum, işlemciyi yöneten bayraklar denetim bayrağıdır.",
        ],
        solution: [
          `${f.n}: ${f.tr}; ${f.kind.toLocaleLowerCase("tr")} bayrağı.`,
        ],
      };
    },
  },
]);

const SG_MEDIUM = generator("orta-bayrak-bitleri", 1, "Orta", [
  {
    name: "bayraklardan sayıya",
    make(r, first) {
      const on = first
        ? ([FLAGS[0], FLAGS[3]] as Flag[])
        : pickDistinct(r, FLAGS, int(r, 2, 4));
      const v = on.reduce((a, f) => a | (1 << f.bit), 0);
      return {
        kind: "predict",
        title: "FLAGS yazmacını kur",
        prompt: `FLAGS yazmacında bit yerleri: ${FLAGS.map((f) => `${f.n} = bit ${f.bit}`).join(", ")}. Yalnız ${on.map((f) => f.n).join(", ")} 1, diğer bütün bitler 0 olsun. FLAGS kaç olur?`,
        code: [],
        fields: [{ key: "F", label: "FLAGS", answer: v, format: "hex" }],
        traps: [
          {
            values: { F: on.reduce((a, f) => a | (1 << (15 - f.bit)), 0) },
            message: "Bitler sağdan numaralanır: bit 0 en sağdaki bittir.",
          },
        ],
        hints: [
          "Bit k'nin değeri 2^k'dir.",
          "16 biti yaz, dörtlü gruplara ayırıp onaltılığa çevir.",
        ],
        solution: [
          `${on.map((f) => `${f.n}: 2^${f.bit} = ${2 ** f.bit}`).join("; ")}.`,
          `Toplam ${v} = ${hex4(v)}.`,
        ],
      };
    },
  },
  {
    name: "sayıdan bayraklara",
    make(r, first) {
      const on = first
        ? ([STATUS[1], STATUS[4]] as Flag[])
        : pickDistinct(r, STATUS, int(r, 1, 4));
      const v = on.reduce((a, f) => a | (1 << f.bit), 0);
      const ask = first
        ? STATUS.slice(0, 5)
        : pickDistinct(r, STATUS, 4).sort((a, b) => a.bit - b.bit);
      return {
        kind: "predict",
        title: "FLAGS değerini çöz",
        prompt: `Durum bayraklarının yerleri: ${STATUS.map((f) => `${f.n} = bit ${f.bit}`).join(", ")}. FLAGS = ${hex4(v)} iken aşağıdaki bayraklar kaçtır (0/1)?`,
        code: [],
        fields: ask.map((f) => ({
          key: f.n,
          label: f.n,
          answer: (v >> f.bit) & 1,
          format: "flag" as const,
        })),
        hints: ["Önce FLAGS'ı 16 bit ikilik yaz.", "Bit 0 en sağdadır."],
        solution: [
          `${hex4(v)} = ${v
            .toString(2)
            .padStart(16, "0")
            .replace(/(\d{4})(?=\d)/g, "$1 ")}.`,
          ask
            .map((f) => `${f.n} (bit ${f.bit}) = ${(v >> f.bit) & 1}`)
            .join(", "),
        ],
      };
    },
  },
  {
    name: "segment ve ofset sınırı",
    make(r, first) {
      const bank = [
        {
          t: "Bir segment en çok kaç KB olabilir? Bir ofset 16 bit olduğuna göre bir segment içindeki en büyük ofset nedir?",
          f: [
            { key: "kb", label: "Segment (KB)", answer: 64 },
            {
              key: "ofs",
              label: "En büyük ofset",
              answer: 0xffff,
              format: "hex" as const,
            },
          ],
          s: [
            "16 bitlik ofset 2^16 = 65.536 farklı değer alır: 64 KB.",
            "En büyük ofset 2^16 − 1 = 0FFFFh.",
          ],
          tr: {
            values: { kb: 65 },
            message: "1 KB = 1024 bayttır: 65.536 ÷ 1024 = 64.",
          },
        },
        {
          t: "8086 aynı anda kaç segmente doğrudan erişebilir? Her biri en çok kaç KB'dir?",
          f: [
            { key: "n", label: "Segment sayısı", answer: 4 },
            { key: "kb", label: "Segment (KB)", answer: 64 },
          ],
          s: [
            "Dört segment yazmacı (CS, DS, SS, ES) dört segment gösterir.",
            "Her segment en çok 64 KB'dir.",
          ],
          tr: {
            values: { n: 6 },
            message: "Segment yazmaçları dört tanedir: CS, DS, SS, ES.",
          },
        },
        {
          t: "8086'nın belleği kaç KB'dir (1 MB)? Bu bellek üst üste binmeyen kaç tane 64 KB'lik parçaya bölünür?",
          f: [
            { key: "kb", label: "Bellek (KB)", answer: 1024 },
            { key: "n", label: "Parça sayısı", answer: 16 },
          ],
          s: ["1 MB = 1024 KB.", "1024 ÷ 64 = 16."],
          tr: {
            values: { n: 4 },
            message:
              "Aynı anda 4 segmente erişilir, ama bellek 16 tane 64 KB'lik parçaya bölünebilir.",
          },
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "predict",
        title: "Segment boyutları",
        prompt: it.t,
        code: [],
        fields: it.f,
        traps: [it.tr],
        hints: ["16 bitlik ofset 2^16 bayta ulaşır.", "1 KB = 1024 bayt."],
        solution: it.s,
      };
    },
  },
]);

const PAIRS = [
  { q: "Sıradaki komutun yeri", a: "CS:IP" },
  { q: "Yığının tepesi", a: "SS:SP" },
  { q: "Dizi komutlarında hedef", a: "ES:DI" },
  { q: "Bir değişkenin varsayılan yeri", a: "DS:ofset" },
];
const PAIR_WHY: Record<string, string> = {
  "CS:IP": "CS:IP sıradaki komutu gösterir.",
  "SS:SP": "SS:SP yığının tepesini gösterir.",
  "ES:DI": "ES:DI dizi komutlarının hedefidir.",
  "DS:ofset": "Değişkenler varsayılan olarak DS segmentinde aranır.",
};

const SG_HARD = generator("zor-yer-yorum", 1, "Zor", [
  {
    name: "segment:ofset çiftleri",
    make(r, first) {
      const qs = first ? PAIRS.slice(0, 3) : pickDistinct(r, PAIRS, 3);
      return {
        kind: "choice",
        title: "Hangi çift?",
        prompt:
          "8086'da bellekteki bir yer, bir segment yazmacı ile bir ofset birlikte verilerek gösterilir (segment:ofset). Her yer için doğru çifti seç.",
        code: [],
        questions: qs.map((p, i) =>
          mcq(
            r,
            `q${i}`,
            p.q,
            p.a,
            PAIRS.filter((x) => x.a !== p.a).map((x) => ({
              text: x.a,
              why: PAIR_WHY[x.a] as string,
            })),
          ),
        ),
        hints: [
          "Komut → kod, yığın → yığın segmenti, değişken → veri segmenti.",
        ],
        solution: qs.map((p) => `${p.q}: ${p.a}.`),
      };
    },
  },
  {
    name: "durumu yorumla",
    make(r, first) {
      const scen = [
        {
          t: "Bir toplamanın sonucu tam olarak 0 çıktı ve sonuç sığdı (elde yok).",
          v: { CF: 0, ZF: 1, SF: 0 },
        },
        {
          t: "Bir çıkarmanın sonucu negatif çıktı (işaretli yorumda en üst bit 1) ve işaretsiz yorumda borç alındı.",
          v: { CF: 1, ZF: 0, SF: 1 },
        },
        {
          t: "Bir toplamanın sonucu 0 değil, en üst biti 0 ve elde yok.",
          v: { CF: 0, ZF: 0, SF: 0 },
        },
        {
          t: "İki büyük işaretsiz sayının toplamı 16 bite sığmadı; kalan sonuç 0 değil ve en üst biti 1.",
          v: { CF: 1, ZF: 0, SF: 1 },
        },
      ];
      const it = choose(r, first, scen);
      return {
        kind: "predict",
        title: "Bayraklar ne söyler?",
        prompt: `${it.t} Bu durumda CF (elde), ZF (sıfır) ve SF (işaret) bayrakları kaç olur?`,
        code: [],
        fields: (["CF", "ZF", "SF"] as const).map((k) => ({
          key: k,
          label: k,
          answer: it.v[k],
          format: "flag" as const,
        })),
        traps: [
          {
            values: { ZF: 1 - it.v.ZF },
            message:
              'ZF sonuç sıfır olduğunda 1 olur (bayrak "evet, sıfır" der).',
          },
        ],
        hints: [
          'Bayrak 1 ise durum "var" demektir: elde var, sonuç sıfır, sonuç negatif.',
        ],
        solution: [
          `CF = ${it.v.CF}, ZF = ${it.v.ZF}, SF = ${it.v.SF}. Bayrakları hesaplayan komutlar ilerideki modülde ayrıntılı gelir.`,
        ],
      };
    },
  },
  {
    name: "yabancıyı bul",
    make(r, first) {
      const sets = [
        {
          q: "Hangisi segment yazmacı değildir?",
          same: ["CS", "DS", "SS", "ES"],
          odd: "SI",
          why: 'SI bir indis yazmacıdır; S harfi "source"tan gelir.',
        },
        {
          q: "Hangisi bir durum bayrağı değildir?",
          same: ["CF", "ZF", "SF", "OF", "PF", "AF"],
          odd: "DF",
          why: "DF yön bayrağıdır; işlemcinin davranışını ayarlayan bir denetim bayrağıdır.",
        },
        {
          q: "Hangisinin 8 bitlik yarıları vardır?",
          same: ["SP", "BP", "SI", "DI", "IP"],
          odd: "DX",
          why: "Yalnız veri yazmaçlarının (AX, BX, CX, DX) yarıları vardır.",
          invert: true,
        },
        {
          q: "Hangisi programın doğrudan değer yazabildiği bir yazmaç değildir?",
          same: ["AX", "BX", "SI", "DI", "BP"],
          odd: "IP",
          why: "IP'ye doğrudan yazılamaz; atlama ve çağrı komutlarıyla değişir.",
        },
      ];
      const s = choose(r, first, sets);
      const pickSame = pickDistinct(r, s.same, 3);
      return {
        kind: "choice",
        title: "Farklı olanı bul",
        prompt: s.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Yanıt",
            s.odd,
            pickSame.map((x) => ({
              text: x,
              why:
                "invert" in s
                  ? `${x} yalnız 16 bit kullanılır; yarısı yoktur.`
                  : `${x} bu gruptandır.`,
            })),
          ),
        ],
        hints: ["Önce her seçeneğin hangi gruptan olduğunu yaz."],
        solution: [`${s.odd}. ${s.why}`],
      };
    },
  },
]);

const L_SEGMENT: LessonContent = {
  id: "asm8086.a02-segment-ip-flags",
  topic: "asm8086.A02.segment-ip-flags",
  why: "Her komut belleğin bir yerinden getirilir, her veri bir segmentte durur ve her karar bayraklara bakılarak verilir. Bu üç yapıyı tanımadan atlama, yığın ve bellek konularını anlamak zordur.",
  use: "Segment yazmaçları programın kod, veri ve yığın bölgelerini gösterir. IP programın nerede olduğunu, bayraklar son işlemin sonucunu söyler.",
  intro: [
    {
      heading: "Segment yazmaçları",
      paragraphs: [
        "8086'nın belleği 1 MB'dir ama yazmaçları 16 bittir (en çok 64 KB gösterebilir). Bu yüzden bellek, her biri en çok 64 KB olan mantıksal parçalara, segmentlere bölünür. Dört segment yazmacı aynı anda erişilebilen dört segmentin başını gösterir.",
        "Bellekte bir yer segment:ofset çiftiyle gösterilir: hangi segment ve onun başından kaç bayt uzakta. Tam adresin nasıl hesaplandığı bellek modülünde gelir.",
      ],
      table: {
        head: ["Yazmaç", "Açılımı", "Görevi"],
        rows: [
          ["CS", "Code Segment", "Komutlar buradan getirilir"],
          ["DS", "Data Segment", "Değişkenler genellikle burada"],
          ["SS", "Stack Segment", "Yığın burada"],
          ["ES", "Extra Segment", "Ek veri alanı"],
        ],
      },
    },
    {
      heading: "IP",
      paragraphs: [
        "IP (instruction pointer) sıradaki komutun kod segmentinin başından uzaklığını tutar; CS:IP sıradaki komutu gösterir. Programlar IP'ye doğrudan değer yazamaz; IP komutlar getirildikçe ilerler, atlama ve çağrı komutlarıyla değişir.",
      ],
    },
    {
      heading: "FLAGS yazmacı",
      paragraphs: [
        "FLAGS 16 bitlik bir yazmaçtır; bitlerinden dokuzu bayrak (flag) olarak kullanılır. Altı durum bayrağı son aritmetik ya da mantık işleminin sonucunu anlatır. Üç denetim bayrağı işlemcinin davranışını ayarlar.",
      ],
      table: {
        head: ["Bit", "Bayrak", "Anlamı", "Tür"],
        rows: FLAGS.map((f) => [String(f.bit), f.n, f.tr, f.kind]),
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Komutun, yığın tepesinin ve son hesabın sıfır olup olmadığının bilgisini nerede ararsın? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Komut için CS ile IP’yi birlikte oku. Yığın tepesi için SS ve SP gerekir. Sıfır sonucunu FLAGS içindeki ZF gösterir. Önce son komutun ZF’yi gerçekten güncellediğinden emin ol.",
      ],
    },
    {
      heading: "Neden segment?",
      paragraphs: [
        "1 MB'yi adreslemek için 20 bit gerekir. 8086 bunu 16 bitlik iki değerle (segment ve ofset) çözer. Segment yazmaçlarının nasıl yükleneceği ve dikkatli kullanılması gerektiği ilerideki modüllerde anlatılır; Intel de segment yazmaçlarının disiplinli kullanılmasını önerir.",
        "Bitleri kullanılmayan FLAGS yerleri (1, 3, 5, 12–15) bu derslerde 0 kabul edilir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Segment",
      en: "segment",
      meaning: "En çok 64 KB'lik mantıksal bellek bölgesi.",
    },
    {
      tr: "Ofset",
      en: "offset",
      meaning: "Segmentin başından bayt cinsinden uzaklık.",
    },
    {
      tr: "Komut göstergesi",
      en: "instruction pointer, IP",
      meaning: "Sıradaki komutun CS içindeki ofseti.",
    },
    {
      tr: "Bayrak",
      en: "flag",
      meaning: "Bir durumu 0/1 ile gösteren tek bit.",
    },
    {
      tr: "Durum bayrağı",
      en: "status flag",
      meaning: "Son işlemin sonucunu anlatan bayrak (CF, ZF…).",
    },
    {
      tr: "Denetim bayrağı",
      en: "control flag",
      meaning: "İşlemcinin davranışını ayarlayan bayrak (DF, IF, TF).",
    },
  ],
  mistakes: [
    {
      mistake: "IP'ye MOV ile değer yazmaya çalışmak",
      why: "IP de bir yazmaç olduğu için genel yazmaç gibi sanılır.",
      fix: "IP yalnız atlama, çağrı ve dönüş komutlarıyla değişir.",
    },
    {
      mistake: "IP'nin tam adres tuttuğunu sanmak",
      why: '"Gösterge" adı tam adres çağrıştırır.',
      fix: "IP bir ofsettir; tam yer CS:IP ile bulunur.",
    },
    {
      mistake: 'ZF = 1\'i "sonuç 1" diye okumak',
      why: "Bayrağın değeri ile sonucun değeri karıştırılır.",
      fix: 'ZF = 1, "sonuç sıfırdı" demektir.',
    },
  ],
  realWorld: [
    'DOS dönemi programlarında "segment:ofset" yazımı (ör. B800:0000, metin ekranının belleği) her yerde görülür. Hata ayıklayıcılar her adımda bayrakları ayrı ayrı gösterir.',
  ],
  exercises: [SG_EASY, SG_MEDIUM, SG_HARD],
  sources: [SEG_REGS, FLAG_BITS, GEN_REGS],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_GENEL.id]: L_GENEL,
  [L_ISARETCI.id]: L_ISARETCI,
  [L_SEGMENT.id]: L_SEGMENT,
};
