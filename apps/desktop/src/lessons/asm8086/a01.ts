/** A01 Sayılar ve veri: bit/bayt/sözcük, ikilik/onaltılık, işaretli/işaretsiz, mantık işlemleri. Özgün Türkçe anlatım. */
import { bin, hex2, hex4, toSigned } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  pick,
  pickDistinct,
} from "../types.ts";
import { choose, ek, intel, mcq, nasm } from "./common.ts";

const b8 = (v: number) => bin(v, 8);
const b4 = (v: number) => (v & 15).toString(2).padStart(4, "0");
const bitsFor = (v: number) => Math.max(1, v.toString(2).length);
const DATA_TYPES = intel(
  'Bölüm 2.7 "Instruction Set", Tablo 2-10 ve veri türleri açıklaması, s. 2-34 (PDF s. 57): işaretsiz bayt 0–255, sözcük 0–65.535; işaretli bayt −128…+127, sözcük −32.768…+32.767; negatifler ikiye tümleyen; toplama ve çıkarma işaretsiz komutlarla yapılır.',
);
const STORAGE = intel(
  'Bölüm 2.3 "Memory", "Storage Organization", s. 2-8 (PDF s. 31): bellek 8 bitlik baytlar dizisidir; sözcük art arda iki bayt kaplar.',
);

// ---------------------------------------------------------------------------
// A01.bit-bayt-sozcuk
// ---------------------------------------------------------------------------

const SIZE_BANK = [
  {
    q: "8086'da bir sözcük (word) kaç bittir?",
    a: "16",
    wrong: [
      { text: "8", why: "8 bit bir bayttır; sözcük iki bayttır." },
      {
        text: "32",
        why: "8086'nın sözcüğü onun veri genişliğidir: 16 bit. 32 bit sonraki işlemcilerin çift sözcüğüdür.",
      },
      { text: "4", why: "4 bit yarım bayttır (nibble)." },
    ],
  },
  {
    q: "Bir bayt kaç bittir?",
    a: "8",
    wrong: [
      { text: "4", why: "4 bit yarım bayttır (nibble)." },
      { text: "16", why: "16 bit bir sözcüktür, yani iki bayt." },
      {
        text: "10",
        why: "Bilgisayar birimleri ikinin kuvvetleriyle gider; bayt 8 bittir.",
      },
    ],
  },
  {
    q: "Bir sözcük kaç bayttır?",
    a: "2",
    wrong: [
      {
        text: "1",
        why: "Bir bayt 8 bittir; sözcük 16 bit olduğu için iki bayt eder.",
      },
      { text: "16", why: "16 sözcüğün bit sayısıdır, bayt sayısı değil." },
      { text: "4", why: "4 bayt 32 bit eder; 8086 sözcüğü 16 bittir." },
    ],
  },
  {
    q: "Yarım bayt (nibble) kaç bittir?",
    a: "4",
    wrong: [
      { text: "8", why: "8 bit bütün bayttır." },
      { text: "2", why: "Baytın yarısı 8 ÷ 2 = 4 bittir." },
      { text: "16", why: "16 bit bir sözcüktür." },
    ],
  },
];

const BB_EASY = generator("kolay-birimler", 1, "Kolay", [
  {
    name: "birim boyu",
    make(r, first) {
      const it = choose(r, first, SIZE_BANK);
      return {
        kind: "choice",
        title: "Birimlerin boyu",
        prompt: it.q,
        code: [],
        questions: [mcq(r, "a", "Yanıt", it.a, it.wrong)],
        hints: ["Bayt 8 bittir; diğerlerini bundan hesapla."],
        solution: [
          "Bit tek bir 0 ya da 1'dir. Yarım bayt 4, bayt 8 bittir. 8086'da sözcük 16 bit, yani 2 bayttır.",
        ],
      };
    },
  },
  {
    name: "sığar mı",
    make(r, first) {
      const kind = first ? 1 : int(r, 0, 2);
      const v = first
        ? 300
        : kind === 0
          ? int(r, 0, 255)
          : kind === 1
            ? int(r, 256, 65535)
            : int(r, 65536, 300000);
      const opts = ["Bayt (8 bit)", "Sözcük (16 bit)", "İkisine de sığmaz"];
      const answer = opts[kind] as string;
      const why: Record<string, string> = {
        "Bayt (8 bit)": `Bir bayt en çok 255 tutar; ${v} bundan büyük.`,
        "Sözcük (16 bit)":
          kind === 0
            ? `Sözcüğe de sığar, ama daha küçük bir birim yeter: bayt 0–255 tutar.`
            : `Bir sözcük en çok 65535 tutar; ${v} bundan büyük.`,
        "İkisine de sığmaz":
          "Sığar: değeri birimlerin en büyük değeriyle karşılaştır.",
      };
      return {
        kind: "choice",
        title: "Hangi birime sığar?",
        prompt: `${v} sayısı (işaretsiz) en küçük hangi birime sığar?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Birim",
            answer,
            opts
              .filter((o) => o !== answer)
              .map((o) => ({ text: o, why: why[o] as string })),
          ),
        ],
        hints: ["Bayt 0–255, sözcük 0–65535 aralığını tutar."],
        solution: [
          `${v} ${v <= 255 ? "≤ 255 olduğu için bayta sığar" : v <= 65535 ? "> 255 ama ≤ 65535 olduğu için sözcük gerekir" : "> 65535 olduğu için 16 bite sığmaz"}.`,
        ],
      };
    },
  },
  {
    name: "değer sayısı",
    make(r, first) {
      const n = first ? 8 : pick(r, [3, 5, 6, 8, 10, 12, 16]);
      const p = 2 ** n;
      return {
        kind: "choice",
        title: "Kaç farklı değer?",
        prompt: `${n} bitle kaç farklı değer yazılabilir?`,
        code: [],
        questions: [
          mcq(r, "a", "Yanıt", String(p), [
            {
              text: String(p - 1),
              why: `${p - 1} en büyük değerdir. 0 da bir değer olduğu için değer sayısı bir fazladır.`,
            },
            {
              text: String(p / 2),
              why: "Bir bit eksik saydın: her yeni bit değer sayısını ikiye katlar.",
            },
            {
              text: String(2 * n),
              why: "Her bit değer sayısını ikiyle çarpar; bitler toplanmaz.",
            },
          ]),
        ],
        hints: ["1 bit 2 değer, 2 bit 4 değer, 3 bit 8 değer verir."],
        solution: [
          `${n} bit → 2^${n} = ${p} farklı değer (0'dan ${ek(p - 1, "e")}).`,
        ],
      };
    },
  },
]);

const BB_MEDIUM = generator("orta-aralik", 1, "Orta", [
  {
    name: "aralık hesabı",
    make(r, first) {
      const n = first ? 8 : pick(r, [4, 6, 8, 10, 12]);
      const p = 2 ** n;
      return {
        kind: "predict",
        title: "Bitlerin aralığı",
        prompt: `${n} bitlik işaretsiz bir sayı kaç farklı değer alabilir? En büyük değeri kaçtır?`,
        code: [],
        fields: [
          { key: "sayi", label: "Değer sayısı", answer: p },
          { key: "max", label: "En büyük", answer: p - 1 },
        ],
        traps: [
          {
            values: { sayi: p - 1 },
            message:
              "0 da bir değerdir: değer sayısı en büyük değerden 1 fazladır.",
          },
          {
            values: { max: p },
            message: "Sayma 0'dan başladığı için en büyük değer 2^n − 1'dir.",
          },
        ],
        hints: [
          "n bit 2^n farklı değer verir.",
          "En küçük değer 0 ise en büyük değer kaçtır?",
        ],
        solution: [
          `Değer sayısı: 2^${n} = ${p}.`,
          `Değerler 0'dan başladığı için en büyük değer ${p} − 1 = ${p - 1}.`,
        ],
      };
    },
  },
  {
    name: "birim çevirme",
    make(r, first) {
      const fromWords = first || r() < 0.5;
      const w = first ? 6 : int(r, 2, 40);
      const prompt = fromWords
        ? `${w} sözcüklük bir veri kaç bayt ve kaç bit eder?`
        : `${2 * w} baytlık bir veri kaç sözcük ve kaç bit eder?`;
      return {
        kind: "predict",
        title: "Birimler arası çevirme",
        prompt,
        code: [],
        fields: fromWords
          ? [
              { key: "bayt", label: "Bayt", answer: 2 * w },
              { key: "bit", label: "Bit", answer: 16 * w },
            ]
          : [
              { key: "sozcuk", label: "Sözcük", answer: w },
              { key: "bit", label: "Bit", answer: 16 * w },
            ],
        traps: fromWords
          ? [
              {
                values: { bayt: w },
                message: "Bir sözcük bir bayt değil, iki bayttır.",
              },
              {
                values: { bit: 8 * w },
                message: "Bir sözcük 16 bittir; 8 bit bir bayttır.",
              },
            ]
          : [
              {
                values: { sozcuk: 4 * w },
                message:
                  "Sözcük bayttan büyüktür: bayt sayısını ikiye bölmelisin.",
              },
              {
                values: { bit: 32 * w },
                message:
                  "Bayt sayısını 8 ile çarp; sözcük sayısını değil bayt sayısını kullandın mı?",
              },
            ],
        hints: ["1 sözcük = 2 bayt = 16 bit."],
        solution: fromWords
          ? [
              `${w} sözcük × 2 = ${2 * w} bayt.`,
              `${2 * w} bayt × 8 = ${16 * w} bit.`,
            ]
          : [
              `${2 * w} bayt ÷ 2 = ${w} sözcük.`,
              `${2 * w} bayt × 8 = ${16 * w} bit.`,
            ],
      };
    },
  },
  {
    name: "en az bit",
    make(r, first) {
      const v = first ? 300 : int(r, 5, 5000);
      const n = bitsFor(v);
      return {
        kind: "predict",
        title: "Kaç bit gerekir?",
        prompt: `${v} sayısını işaretsiz yazmak için en az kaç bit gerekir?`,
        code: [],
        fields: [{ key: "bit", label: "Bit sayısı", answer: n }],
        traps: [
          {
            values: { bit: n - 1 },
            message: `${n - 1} bitle en büyük değer ${2 ** (n - 1) - 1} olur; ${v} sığmaz.`,
          },
          {
            values: { bit: n + 1 },
            message: `Sığar ama en az değil: ${n} bit ${ek(2 ** n - 1, "e")} kadar tutar.`,
          },
        ],
        hints: [
          "n bitle en büyük değer 2^n − 1'dir.",
          "2'nin kuvvetlerini say: 1, 2, 4, 8, 16, 32, 64, 128, 256, 512…",
        ],
        solution: [
          `${n - 1} bit en çok ${2 ** (n - 1) - 1}, ${n} bit en çok ${2 ** n - 1} tutar.`,
          `${v} ikinci aralığa düştüğü için ${n} bit gerekir. (İkilik yazımı: ${v.toString(2)}, ${n} basamak.)`,
        ],
      };
    },
  },
]);

const COUNTERS = [
  { what: "bir banttan geçen ürünleri", unit: "ürün" },
  { what: "bir kapıdan giren ziyaretçileri", unit: "ziyaretçi" },
  { what: "bir oyunda toplanan puanları", unit: "puan" },
];
const STATES = [
  (s: number) =>
    `Bir trafik ışığı denetleyicisi ${s} farklı durum arasında geçiş yapıyor.`,
  (s: number) => `Bir çamaşır makinesinde ${s} farklı yıkama programı var.`,
  (s: number) => `Bir asansör ${s} farklı kata hizmet veriyor.`,
  (s: number) => `Bir oyunda karakterin ${s} farklı hareketi var.`,
];

const BB_HARD = generator("zor-bellek", 1, "Zor", [
  {
    name: "bellek yerleşimi",
    make(r, first) {
      const a = first ? 100 : 10 * int(r, 5, 90);
      const w = first ? 3 : int(r, 1, 6);
      const b = first ? 2 : int(r, 1, 5);
      const total = 2 * w + b;
      return {
        kind: "predict",
        title: "Bellekte kaç bayt?",
        prompt: `Bellekte ${a} numaralı adresten başlayarak art arda önce ${w} sözcük, hemen ardından ${b} bayt veri duruyor (adresler onluk). Bu veri toplam kaç bayt yer kaplar? Son baytın adresi kaçtır?`,
        code: [],
        fields: [
          { key: "toplam", label: "Toplam bayt", answer: total },
          { key: "son", label: "Son adres", answer: a + total - 1 },
        ],
        traps: [
          {
            values: { toplam: w + b },
            message: "Her sözcük bellekte iki bayt yer kaplar.",
          },
          {
            values: { toplam: total, son: a + total },
            message:
              "Başlangıç adresi de bir bayttır: son adres = başlangıç + toplam − 1.",
          },
        ],
        hints: [
          "Bellekte her adres bir bayttır.",
          "İlk bayt başlangıç adresindeyse, n. bayt hangi adrestedir?",
        ],
        solution: [
          `${w} sözcük = ${2 * w} bayt; ${b} bayt eklenince toplam ${total} bayt.`,
          `İlk bayt ${ek(a, "de")} olduğu için son bayt ${a} + ${total} − 1 = ${ek(a + total - 1, "de")}.`,
        ],
      };
    },
  },
  {
    name: "sayaç taşması",
    make(r, first) {
      const c = choose(r, first, COUNTERS);
      const word = !first && r() < 0.4;
      const max = word ? 65535 : 255;
      const unit = word ? "sözcük (16 bit)" : "bayt (8 bit)";
      return {
        kind: "choice",
        title: "Sayaç dolunca",
        prompt: `Bir aygıt ${c.what} sayıyor. Sayacı işaretsiz bir ${unit} ve her yeni ${c.unit} gelince 1 artıyor.`,
        code: [],
        questions: [
          mcq(r, "max", "Sayaç en çok kaça kadar doğru sayar?", String(max), [
            {
              text: String(max + 1),
              why: `${max + 1} farklı değer vardır ama biri 0'dır; en büyük değer ${max}.`,
            },
            {
              text: word ? "32767" : "127",
              why: "Bu işaretli sayının sınırıdır; sayaç işaretsiz.",
            },
            {
              text: word ? "255" : "65535",
              why: word
                ? "255 bir baytın sınırıdır; sayaç bir sözcük."
                : "65535 bir sözcüğün sınırıdır; sayaç bir bayt.",
            },
          ]),
          mcq(
            r,
            "next",
            `Sayaç ${max} iken bir ${c.unit} daha gelirse sayaçta ne kalır?`,
            "0",
            [
              {
                text: String(max + 1),
                why: `${max + 1} yazmak için bir bit daha gerekir; ${word ? 16 : 8} bitte yer yok.`,
              },
              {
                text: String(max),
                why: "Değer olduğu yerde kalmaz; artmaya çalışır ve taşan bit kaybolur.",
              },
              {
                text: "1",
                why: "Bütün bitler 1 iken 1 eklenince hepsi 0 olur; taşan bit sığmaz.",
              },
            ],
          ),
        ],
        hints: [
          `${word ? 16 : 8} bitin hepsi 1 olduğunda sayı kaçtır?`,
          "Bütün bitleri 1 olan sayıya 1 eklenince elle toplamayı dene.",
        ],
        solution: [
          `İşaretsiz ${unit}: en büyük değer ${max} (bütün bitler 1).`,
          `${max} + 1 = ${max + 1}, ama bu ${word ? 17 : 9} bit ister. En üstteki taşan bit kaybolur, sayaçta 0 kalır. Buna taşma ya da başa sarma denir.`,
        ],
      };
    },
  },
  {
    name: "durum kodlama",
    make(r, first) {
      const s = first ? 5 : int(r, 3, 40);
      const st = choose(r, first, STATES);
      const n = bitsFor(s - 1);
      const traps: { values: Record<string, number>; message: string }[] = [
        {
          values: { bos: 2 ** n - s + 1 },
          message:
            "Boşta kalan: toplam kod sayısı (2^n) eksi kullanılan durum sayısı.",
        },
      ];
      if (bitsFor(s) !== n)
        traps.unshift({
          values: { bit: bitsFor(s) },
          message: `Durumlar 0'dan numaralanır: ${s} durumun en büyük numarası ${ek(s - 1, "dir")}.`,
        });
      return {
        kind: "predict",
        title: "Durumları bitlerle göster",
        prompt: `${st(s)} Her birine 0'dan başlayarak bir numara vereceğiz. En az kaç bit gerekir? Bu bitlerle kaç numara boşta (kullanılmadan) kalır?`,
        code: [],
        fields: [
          { key: "bit", label: "Bit sayısı", answer: n },
          { key: "bos", label: "Boşta kalan", answer: 2 ** n - s },
        ],
        traps,
        hints: [
          `Numaralar 0'dan ${ek(s - 1, "e")} kadar gider.`,
          "n bit 2^n numara verir.",
        ],
        solution: [
          `Numaralar 0…${s - 1}. ${n} bit 2^${n} = ${2 ** n} numara verir${n > 1 ? `; ${n - 1} bit yalnız ${2 ** (n - 1)} numara verir, yetmez` : ""}.`,
          `${2 ** n} − ${s} = ${2 ** n - s} numara boşta kalır.`,
        ],
      };
    },
  },
]);

const L_BIT: LessonContent = {
  id: "asm8086.a01-bit-bayt-sozcuk",
  topic: "asm8086.A01.bit-bayt-sozcuk",
  why: "Yazmaçlar, bellek ve bütün veriler bitlerden oluşur. Bir değerin hangi birime sığdığını bilmeden doğru yazmacı ya da veri boyutunu seçemezsin.",
  use: "8086 yazmaçları 16 bittir. AX, BX, CX ve DX iki parça olarak da kullanılır; her parça 8 bittir (AX’in parçaları AH ve AL’dir). Bellekte her adres bir bayttır. Taşma (overflow) hatalarının çoğu birimin sınırını unutmaktan doğar.",
  intro: [
    {
      heading: "Bit, bayt, sözcük",
      paragraphs: [
        "Bit (binary digit) bilgisayardaki en küçük bilgidir: yalnız 0 ya da 1 olabilir. Sekiz bit bir bayt (byte) eder. 8086'da sözcük (word) 16 bittir, yani iki bayt. Dört bite yarım bayt (nibble) denir.",
        "8086'nın belleği art arda dizilmiş baytlardan oluşur; her baytın bir adresi vardır. Bir sözcük bellekte art arda iki bayt kaplar.",
      ],
      table: {
        head: ["Birim", "Bit", "Farklı değer", "İşaretsiz aralık"],
        rows: [
          ["Bit", "1", "2", "0–1"],
          ["Yarım bayt (nibble)", "4", "16", "0–15"],
          ["Bayt (byte)", "8", "256", "0–255"],
          ["Sözcük (word)", "16", "65.536", "0–65.535"],
        ],
      },
    },
    {
      heading: "n bitle kaç değer?",
      paragraphs: [
        "Her bit iki durum taşıdığı için her yeni bit farklı değer sayısını ikiye katlar: n bit 2^n farklı değer verir. Değerler 0'dan başladığı için en büyük işaretsiz değer 2^n − 1'dir. Örneğin 8 bit: 256 değer, en büyüğü 255.",
        "Bir değer birimin en büyük değerini aşarsa sığmaz. Bu durumda taşan bit kaybolur; buna taşma denir.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "0 ile 255 arasında 256 olasılık varsa neden 256 tek bayta sığmaz? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Sekiz bit 2⁸ desen verir. İlk desen 0 için ayrılır. Son desen 11111111, yani 255 olur. 256 için dokuzuncu bit gerekir.",
      ],
    },
    {
      heading: "Neden 8 ve 16?",
      paragraphs: [
        "8086 bir 16 bitlik işlemcidir: yazmaçları ve aritmetik birimi bir seferde 16 bitlik sözcüklerle çalışır, ama bayt bayt da işlem yapabilir. Belleğe bir seferde bir sözcük ya da bir bayt okuyup yazabilir.",
        "Bellek bayt bayt adreslendiği için bir sözcüğün iki baytı iki ayrı adreste durur. Hangi baytın önce geldiği (bayt sırası, little-endian) yazmaçlar modülünde anlatılır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Bit",
      en: "binary digit",
      meaning: "0 ya da 1 olabilen en küçük bilgi.",
    },
    {
      tr: "Bayt",
      en: "byte",
      meaning: "8 bit. Bellekte her adres bir bayttır.",
    },
    { tr: "Sözcük", en: "word", meaning: "8086'da 16 bit, yani iki bayt." },
    { tr: "Yarım bayt", en: "nibble", meaning: "4 bit; bir onaltılık rakam." },
    {
      tr: "Taşma",
      en: "overflow / wrap-around",
      meaning: "Sonucun birime sığmaması; taşan bit kaybolur.",
    },
  ],
  mistakes: [
    {
      mistake: "8 bitle en büyük değeri 256 sanmak",
      why: "2^8 = 256 değer sayısıdır; 0 da bu değerlerden biridir.",
      fix: "En büyük işaretsiz değer 2^n − 1'dir: 8 bit için 255.",
    },
    {
      mistake: "Sözcüğü bir bayt sanmak ya da her bilgisayarda aynı boy sanmak",
      why: '"Sözcük" işlemcinin doğal veri genişliğidir; işlemciden işlemciye değişir.',
      fix: "8086'da sözcük 16 bittir (2 bayt).",
    },
    {
      mistake: "Bit sayısını toplayarak değer sayısı bulmak",
      why: "Bitler çarpımla büyür: her bit değer sayısını ikiye katlar.",
      fix: "n bit → 2^n değer.",
    },
  ],
  realWorld: [
    "Eski oyunlarda puanın ya da para miktarının 255 ya da 65.535'te takılı kalması veya birden sıfıra dönmesi, sayacın bir bayta ya da sözcüğe sığmamasından kaynaklanır.",
    "Bir resimdeki her renk kanalının 0–255 arasında olması, kanalın bir bayt ile tutulmasındandır.",
  ],
  exercises: [BB_EASY, BB_MEDIUM, BB_HARD],
  sources: [STORAGE, DATA_TYPES],
};

// ---------------------------------------------------------------------------
// A01.ikilik-onaltilik
// ---------------------------------------------------------------------------

const HEX_DIGITS = "0123456789ABCDEF";

const IO_EASY = generator("kolay-tanima", 1, "Kolay", [
  {
    name: "onaltılık rakam",
    make(r, first) {
      const d = first ? 13 : int(r, 10, 15);
      const ch = HEX_DIGITS[d] as string;
      const pos = d - 9;
      return {
        kind: "choice",
        title: "Harfli rakamlar",
        prompt: `Onaltılık ${ch} rakamının onluk değeri kaçtır?`,
        code: [],
        questions: [
          mcq(r, "a", "Değer", String(d), [
            {
              text: String(d - 1),
              why: "Harfleri A = 10'dan başlayarak say: A=10, B=11, C=12…",
            },
            {
              text: String(d + 1),
              why: "Bir fazla saydın: A = 10'dur, 11 değil.",
            },
            {
              text: String(pos),
              why: "Harfin alfabedeki sırası değil, 9'dan sonraki yeri önemlidir: A = 10.",
            },
          ]),
        ],
        hints: ["0–9 rakamlarından sonra A gelir."],
        solution: [`A=10, B=11, C=12, D=13, E=14, F=15. Yani ${ch} = ${d}.`],
      };
    },
  },
  {
    name: "dört bit grubu",
    make(r, first) {
      const d = first ? 0xb : int(r, 1, 14);
      const rev = Number.parseInt([...b4(d)].reverse().join(""), 2);
      const cands = [
        {
          v: rev,
          why: "Bitleri ters sırada yazdın: en soldaki bit 8 değerindedir.",
        },
        {
          v: d + 1,
          why: "Bir fazlasını yazdın; bit değerlerini (8, 4, 2, 1) yeniden topla.",
        },
        {
          v: d - 1,
          why: "Bir eksiğini yazdın; bit değerlerini (8, 4, 2, 1) yeniden topla.",
        },
        { v: d ^ 8, why: "En soldaki bit (8 değerli) yanlış." },
      ];
      const seen = new Set([d]);
      const wrong: { text: string; why: string }[] = [];
      for (const c of cands) {
        if (seen.has(c.v) || wrong.length === 3) continue;
        seen.add(c.v);
        wrong.push({ text: b4(c.v), why: c.why });
      }
      return {
        kind: "choice",
        title: "Bir rakam, dört bit",
        prompt: `Onaltılık ${HEX_DIGITS[d]} rakamı (onluk ${d}) ikilikte hangi dört bittir?`,
        code: [],
        questions: [mcq(r, "a", "Bitler", b4(d), wrong)],
        hints: ["Dört bitin değerleri soldan sağa 8, 4, 2, 1'dir."],
        solution: [
          `${d} = ${[8, 4, 2, 1].filter((p) => d & p).join(" + ")} → ${b4(d)}.`,
        ],
      };
    },
  },
  {
    name: "NASM yazımı",
    make(r, first) {
      const v = first ? 0xfa : int(r, 0xa0, 0xff);
      const h = v.toString(16).toUpperCase();
      return {
        kind: "choice",
        title: "NASM'de onaltılık sayı",
        prompt: `NASM'de onaltılık ${h} sayısı (onluk ${v}) nasıl yazılır?`,
        code: [],
        questions: [
          mcq(r, "a", "Yazım", `0${h}h`, [
            {
              text: `${h}h`,
              why: `Harfle başladığı için NASM ${h}h'yi bir ad (etiket) sanar. Başına 0 eklenir.`,
            },
            {
              text: h,
              why: "Önek ya da sonek yoksa NASM sayıyı onluk okur; harf içeren bu yazım bir ad olur.",
            },
            {
              text: `0${h}d`,
              why: "d soneki onluk demektir; onaltılık için h soneki ya da 0x öneki kullanılır.",
            },
          ]),
        ],
        hints: ["NASM'de sayı her zaman bir rakamla başlamalıdır."],
        solution: [
          `NASM onaltılık sayıyı 0x${h} ya da 0${h}h biçiminde kabul eder. h soneki kullanılırken sayı harfle başlıyorsa başa 0 eklenir.`,
        ],
      };
    },
  },
]);

const IO_MEDIUM = generator("orta-donusum", 1, "Orta", [
  {
    name: "ikilikten onluğa",
    make(r, first) {
      const v = first ? 0b10110101 : int(r, 17, 254);
      const rev = Number.parseInt(
        [...v.toString(2).padStart(8, "0")].reverse().join(""),
        2,
      );
      return {
        kind: "predict",
        title: "İkilikten onluğa",
        prompt: `İkilik ${b8(v)} baytının onluk değeri kaçtır?`,
        code: [],
        fields: [{ key: "on", label: "Onluk", answer: v }],
        traps: [
          {
            values: { on: rev },
            message:
              "Bit değerlerini sağdan başlat: en sağdaki bit 1, sonra 2, 4, 8… en soldaki 128.",
          },
        ],
        hints: [
          "Bit değerleri soldan sağa: 128, 64, 32, 16, 8, 4, 2, 1.",
          "Yalnız 1 olan bitlerin değerlerini topla.",
        ],
        solution: [
          `1 olan bitler: ${[128, 64, 32, 16, 8, 4, 2, 1].filter((p) => v & p).join(" + ")} = ${v}.`,
        ],
      };
    },
  },
  {
    name: "onluktan onaltılığa",
    make(r, first) {
      const v = first ? 200 : int(r, 26, 255);
      const hi = v >> 4;
      const lo = v & 15;
      const traps = [
        {
          values: { hex: Number.parseInt(String(v), 16) },
          message:
            "Onluk rakamları olduğu gibi onaltılık okudun; önce 16'ya bölmek gerekir.",
        },
      ];
      if (hi !== lo)
        traps.push({
          values: { hex: lo * 16 + hi },
          message:
            "Rakamların yerini değiştirdin: bölüm soldaki, kalan sağdaki rakamdır.",
        });
      return {
        kind: "predict",
        title: "Onluktan onaltılığa",
        prompt: `Onluk ${v} sayısını onaltılık yaz.`,
        code: [],
        fields: [{ key: "hex", label: "Onaltılık", answer: v, format: "hex" }],
        traps,
        hints: [
          "16'ya böl: bölüm soldaki rakam, kalan sağdaki rakam olur.",
          "10–15 arası rakamlar A–F harfleriyle yazılır.",
        ],
        solution: [
          `${v} ÷ 16 = ${hi}, kalan ${lo}.`,
          `${hi} → ${HEX_DIGITS[hi]}, ${lo} → ${HEX_DIGITS[lo]}. Sonuç ${HEX_DIGITS[hi]}${HEX_DIGITS[lo]} (NASM'de ${hex2(v)} ya da 0x${HEX_DIGITS[hi]}${HEX_DIGITS[lo]}).`,
        ],
      };
    },
  },
  {
    name: "onaltılıktan ikiliğe",
    make(r, first) {
      const v = first ? 0x3c : int(r, 0x11, 0xfe);
      const hi = v >> 4;
      const lo = v & 15;
      const traps = [];
      if (hi !== lo)
        traps.push({
          values: { b: lo * 16 + hi },
          message:
            "Dörtlü grupların yerini değiştirdin: soldaki rakam soldaki dört bittir.",
        });
      return {
        kind: "predict",
        title: "Onaltılıktan ikiliğe",
        prompt: `Onaltılık ${hex2(v)} baytını ikilik yaz (8 bit).`,
        code: [],
        fields: [{ key: "b", label: "İkilik", answer: v, format: "bin" }],
        traps,
        hints: [
          "Her onaltılık rakam tam dört bittir.",
          "Rakamları ayrı ayrı dört bite çevirip yan yana koy.",
        ],
        solution: [
          `${HEX_DIGITS[hi]} → ${b4(hi)}, ${HEX_DIGITS[lo]} → ${b4(lo)}.`,
          `Yan yana: ${b8(v)}.`,
        ],
      };
    },
  },
]);

const IO_HARD = generator("zor-sozcuk", 1, "Zor", [
  {
    name: "sözcüğü çöz",
    make(r, first) {
      const v = first ? 0x12f4 : int(r, 0x0101, 0xfffe);
      const hi = v >> 8;
      const lo = v & 0xff;
      const traps = [];
      if (hi !== lo)
        traps.push({
          values: { ust: lo, alt: hi },
          message: "Üst bayt soldaki iki rakamdır (değeri büyük olan kısım).",
        });
      return {
        kind: "predict",
        title: "Bir sözcüğün baytları",
        prompt: `Onaltılık ${hex4(v)} sözcüğünün üst baytı ve alt baytı nedir? Sözcüğün onluk değeri kaçtır?`,
        code: [],
        fields: [
          { key: "ust", label: "Üst bayt", answer: hi, format: "hex" },
          { key: "alt", label: "Alt bayt", answer: lo, format: "hex" },
          { key: "on", label: "Onluk", answer: v },
        ],
        traps,
        hints: [
          "Dört onaltılık rakam iki bayttır: her bayt iki rakam.",
          "Onluk değer = üst bayt × 256 + alt bayt.",
        ],
        solution: [
          `Üst bayt ${hex2(hi)} (${hi}), alt bayt ${hex2(lo)} (${lo}).`,
          `${hi} × 256 + ${lo} = ${v}.`,
        ],
      };
    },
  },
  {
    name: "farklı olanı bul",
    make(r, first) {
      const v = first ? 200 : int(r, 0x21, 0xfe);
      const hi = v >> 4;
      const lo = v & 15;
      const fakes = [hi !== lo ? lo * 16 + hi : null, v ^ 1, v ^ 0x10].filter(
        (x): x is number => x !== null && x !== v,
      );
      const fake = first ? (fakes[0] as number) : pick(r, fakes);
      const forms = (x: number) => [
        String(x),
        hex2(x),
        `0x${x.toString(16).toUpperCase()}`,
        `${b8(x).replace(" ", "_")}b`,
      ];
      const same = pickDistinct(r, forms(v), 3);
      const odd = pick(r, forms(fake));
      return {
        kind: "choice",
        title: "Hangisi farklı?",
        prompt:
          "Aşağıdaki NASM sayı yazımlarından üçü aynı değeri gösteriyor. Farklı olan hangisi?",
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Farklı olan",
            odd,
            same.map((f) => ({
              text: f,
              why: `Bu yazım da ${v} değerine eşittir; çevirip karşılaştır.`,
            })),
          ),
        ],
        hints: [
          "Hepsini aynı tabana (örneğin onluğa) çevir.",
          "h ve 0x onaltılık, b ikilik demektir; eki olmayan sayı onluktur.",
        ],
        solution: [
          `${same.join(", ")} hepsi ${v} eder.`,
          `${odd} ise ${fake} eder.`,
        ],
      };
    },
  },
  {
    name: "ayar baytı",
    make(r, first) {
      const set = first
        ? [0, 3, 7]
        : pickDistinct(r, [0, 1, 2, 3, 4, 5, 6, 7], int(r, 2, 4)).sort(
            (a, b) => a - b,
          );
      const v = set.reduce((a, k) => a | (1 << k), 0);
      const fromOne = set.reduce((a, k) => a | (k > 0 ? 1 << (k - 1) : 0), 0);
      const fromLeft = set.reduce((a, k) => a | (1 << (7 - k)), 0);
      const traps = [];
      if (fromOne !== v)
        traps.push({
          values: { hex: fromOne },
          message: "Bit numaraları 0'dan başlar: bit 0 en sağdaki bittir.",
        });
      if (fromLeft !== v)
        traps.push({
          values: { hex: fromLeft },
          message: "Bitler sağdan numaralanır: bit 0 en sağda, bit 7 en solda.",
        });
      return {
        kind: "predict",
        title: "Ayar baytını kur",
        prompt: `Bir aygıtın ayar baytında bitler sağdan 0'dan başlayarak numaralanır. Bit ${set.join(", ")} açık (1), diğerleri kapalı (0). Bu bayt onaltılık ve onluk kaçtır?`,
        code: [],
        fields: [
          { key: "hex", label: "Onaltılık", answer: v, format: "hex" },
          { key: "on", label: "Onluk", answer: v },
        ],
        traps,
        hints: [
          "Bit k'nin değeri 2^k'dir: bit 0 = 1, bit 3 = 8, bit 7 = 128.",
          "Önce sekiz biti yaz, sonra dörtlü gruplara ayır.",
        ],
        solution: [
          `Bitler: ${b8(v)}.`,
          `Değer: ${set.map((k) => 2 ** k).join(" + ")} = ${v} = ${hex2(v)}.`,
        ],
      };
    },
  },
]);

const L_TABAN: LessonContent = {
  id: "asm8086.a01-ikilik-onaltilik",
  topic: "asm8086.A01.ikilik-onaltilik",
  why: "İşlemci yalnız ikilik çalışır; hata ayıklayıcılar ve belgeler değerleri çoğunlukla onaltılık gösterir. İki taban arasında rahatça geçemeyen biri yazmaç içeriklerini okuyamaz.",
  use: "Bellek dökümleri, makine kodu (B8 0A 00 gibi), adresler ve bit maskeleri hep onaltılık yazılır. Assembly kodunda sayının tabanını sen seçersin.",
  intro: [
    {
      heading: "Basamak değeri",
      paragraphs: [
        "Onluk sistemde her basamak 10'un bir kuvvetidir. İkilik (binary) sistemde rakamlar yalnız 0 ve 1'dir; her basamak 2'nin kuvvetidir. Bir ikilik sayının değeri, 1 olan basamakların değerlerinin toplamıdır.",
      ],
      table: {
        head: ["Bit", "7", "6", "5", "4", "3", "2", "1", "0"],
        rows: [["Değer", "128", "64", "32", "16", "8", "4", "2", "1"]],
      },
    },
    {
      heading: "Onaltılık: dört bitin kısa yazımı",
      paragraphs: [
        "Onaltılık (hexadecimal) sistemde 16 rakam vardır: 0–9 ve A=10, B=11, C=12, D=13, E=14, F=15. Her onaltılık rakam tam dört bite karşılık gelir. Bu yüzden ikilik bir sayıyı sağdan dörtlü gruplara ayırıp her grubu bir rakama çevirerek onaltılığa geçilir. Bir bayt iki, bir sözcük dört onaltılık rakamdır.",
        "Örnek: 1100 1000 → C 8 → onaltılık C8 = 12 × 16 + 8 = 200.",
      ],
    },
    {
      heading: "NASM'de sayı yazımı",
      paragraphs: [
        "NASM'de eki olmayan sayı onluktur. Onaltılık için 0x öneki ya da h soneki kullanılır: 0xC8 ya da 0C8h. h soneki kullanılırken sayı harfle başlıyorsa başa 0 eklenir; yoksa NASM onu bir ad (etiket) sanır. İkilik için 0b öneki ya da b soneki: 0b11001000 ya da 11001000b. Uzun sayılarda alt çizgi ayırıcı kullanılabilir: 1100_1000b.",
      ],
      table: {
        head: ["Taban", "NASM yazımı (200)"],
        rows: [
          ["Onluk", "200"],
          ["Onaltılık", "0xC8, 0C8h"],
          ["İkilik", "0b11001000, 1100_1000b"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "10110110 ikilik sayısını hem onaltılık hem onluk yaz. İki yoldan kontrol et. Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Sağdan dörder bit ayır. 1011 = 11 = B ve 0110 = 6. NASM yazımı 0B6h olur. 11 × 16 + 6 = 182. Açık bitleri toplarsan 128 + 32 + 16 + 4 + 2 yine 182 verir.",
      ],
    },
    {
      heading: "Onluktan ikiliğe bölerek geçme",
      paragraphs: [
        "Sayıyı art arda 2'ye bölüp kalanları sondan başa yazarsan ikilik yazımı bulursun. 13 → 6 kalan 1, 3 kalan 0, 1 kalan 1, 0 kalan 1 → 1101. Aynı yöntem 16'ya bölerek onaltılık için de çalışır.",
      ],
    },
    {
      heading: "Başka çeviricilerde",
      paragraphs: [
        "Sayı ekleri çeviriciye göre değişir. MASM ve TASM onaltılık için h sonekini kullanır, 0x önekini kabul etmez; AT&T sözdiziminde (GNU as) 0x kullanılır. NASM ikisini de kabul eder. NASM ayrıca sekizlik (octal) için q ya da o sonekini tanır (17q = 15); bu derslerde sekizlik kullanılmaz.",
      ],
    },
  ],
  terms: [
    {
      tr: "İkilik",
      en: "binary",
      meaning: "Yalnız 0 ve 1 rakamlarıyla yazılan 2 tabanlı sistem.",
    },
    {
      tr: "Onaltılık",
      en: "hexadecimal, hex",
      meaning: "0–9 ve A–F rakamlarıyla yazılan 16 tabanlı sistem.",
    },
    {
      tr: "Onluk",
      en: "decimal",
      meaning: "Günlük hayatta kullandığımız 10 tabanlı sistem.",
    },
    {
      tr: "Basamak değeri",
      en: "place value",
      meaning: "Bir rakamın bulunduğu yere göre çarpanı.",
    },
    {
      tr: "Sonek / önek",
      en: "suffix / prefix",
      meaning: "Sayının tabanını gösteren ek: 0C8h'deki h, 0xC8'deki 0x.",
    },
  ],
  mistakes: [
    {
      mistake: "FAh yazmak",
      why: "Harfle başlayan sözcükler NASM'de addır.",
      fix: "Başa 0 ekle: 0FAh. Ya da 0xFA yaz.",
    },
    {
      mistake: "Bitleri soldan 1, 2, 4 diye değerlendirmek",
      why: "Kâğıtta soldan okuruz ama basamak değeri sağdan büyür.",
      fix: "En sağdaki bit 1, en soldaki (8 bitte) 128 değerindedir.",
    },
    {
      mistake: "Eki unutmak (mov ax, 10 yazıp onaltılık 10 = 16 sanmak)",
      why: "NASM eksiz sayıyı onluk okur.",
      fix: "Onaltılık istiyorsan 10h ya da 0x10 yaz.",
    },
  ],
  realWorld: [
    "Web sayfalarındaki renk kodları (#FF8800 gibi) üç onaltılık bayttır: kırmızı, yeşil, mavi.",
    "Ağ kartlarının donanım adresleri (00:1A:2B:…) ve bellek dökümleri onaltılık yazılır, çünkü her iki rakam tam bir bayttır.",
  ],
  exercises: [IO_EASY, IO_MEDIUM, IO_HARD],
  sources: [
    nasm(
      'Bölüm 3.4.1 "Numeric Constants": onaltılık (0x, h, 0h), ikilik (0b, b), sekizlik (q, o), onluk (d) yazımları ve alt çizgi ayırıcısı.',
    ),
    DATA_TYPES,
  ],
};

// ---------------------------------------------------------------------------
// A01.isaretli-isaretsiz
// ---------------------------------------------------------------------------

const CONCEPTS = [
  {
    q: "İşlemci bir baytın işaretli mi işaretsiz mi olduğunu nereden bilir?",
    a: "Bilmez; programcı hangi komutu kullanacağını seçerek yorumu belirler",
    wrong: [
      {
        text: "Baytın yanında ayrı bir işaret etiketi saklanır",
        why: "Bayt yalnız 8 bittir; yanında ek bir etiket yoktur.",
      },
      {
        text: "Değer 127'den büyükse işaretsiz sayılır",
        why: "Aynı bitler iki yorumla da okunabilir; büyüklük yorumu belirlemez.",
      },
      {
        text: "NASM her sayıyı işaretli olarak saklar",
        why: "Çevirici yalnız bitleri yazar; yorumu çalışırken kullanılan komutlar yapar.",
      },
    ],
  },
  {
    q: "İşaretli ve işaretsiz sayıları toplamak için ayrı toplama komutları gerekir mi?",
    a: "Hayır; aynı toplama işlemi iki yorumda da doğru bitleri verir",
    wrong: [
      {
        text: "Evet; işaretli sayılar için ayrı bir toplama komutu vardır",
        why: "İkiye tümleyenin üstünlüğü budur: toplama ve çıkarma aynı komutla yapılır. Ayrı komutlar çarpma ve bölmede gerekir.",
      },
      {
        text: "Hayır; çünkü işlemci yalnız işaretsiz sayılarla çalışır",
        why: "İşlemci işaretli sayılarla da çalışır (işaretli çarpma, işaretli karşılaştırma gibi). Toplamada ayrı komut gerekmemesinin nedeni ikiye tümleyendir.",
      },
      {
        text: "Evet; yoksa negatif sayılar toplanamaz",
        why: "İkiye tümleyende negatif sayı da sıradan bir bit dizisidir; aynı toplama doğru sonucu verir.",
      },
    ],
  },
  {
    q: "İkiye tümleyende sıfırın kaç farklı yazımı vardır?",
    a: "Bir tane: bütün bitler 0",
    wrong: [
      {
        text: "İki tane: +0 ve −0",
        why: "Bu, işaret ve büyüklük yönteminde olur. İkiye tümleyende 0'ın tersi yine 0'dır.",
      },
      {
        text: "Hiç yok; sıfır işaretsiz yazılır",
        why: "Sıfır iki yorumda da aynı bitlerle (hepsi 0) yazılır.",
      },
      {
        text: "Bir tane: bütün bitler 1",
        why: "Bütün bitleri 1 olan bayt işaretli yorumda −1'dir.",
      },
    ],
  },
];

const IS_EASY = generator("kolay-isaret", 1, "Kolay", [
  {
    name: "işaret biti",
    make(r, first) {
      const v = first ? 0x89 : int(r, 0x01, 0xfe);
      const neg = v >= 0x80;
      return {
        kind: "choice",
        title: "İşaret biti",
        prompt: `${hex2(v)} (ikilik ${b8(v)}) baytını işaretli okuyacağız.`,
        code: [],
        questions: [
          mcq(r, "bit", "En üst bit (bit 7)", neg ? "1" : "0", [
            {
              text: neg ? "0" : "1",
              why: "En üst bit, ikilik yazımda en soldaki bittir.",
            },
          ]),
          mcq(
            r,
            "isaret",
            "İşaretli değer",
            neg ? "Negatif" : "Pozitif ya da sıfır",
            [
              {
                text: neg ? "Pozitif ya da sıfır" : "Negatif",
                why: "İşaretli yorumda en üst bit 1 ise sayı negatif, 0 ise pozitif ya da sıfırdır.",
              },
            ],
          ),
        ],
        hints: ["Onaltılık ilk rakam 8 ya da daha büyükse en üst bit 1'dir."],
        solution: [
          `${b8(v)}: en soldaki bit ${neg ? 1 : 0}, bu yüzden işaretli değer ${neg ? "negatif" : "pozitif ya da sıfır"} (${toSigned(v, 8)}).`,
        ],
      };
    },
  },
  {
    name: "aralık",
    make(r, first) {
      const word = !first && r() < 0.35;
      const lo = word ? -32768 : -128;
      const hi = word ? 32767 : 127;
      const out = first
        ? 130
        : r() < 0.5
          ? int(r, hi + 1, word ? 60000 : 255)
          : int(r, word ? -60000 : -255, lo - 1);
      const inside = new Set<number>();
      const fixed = first ? [-128, 127, -1] : [];
      for (const x of fixed) inside.add(x);
      while (inside.size < 3)
        inside.add(pick(r, [lo, hi, -1, 0, int(r, lo, hi)]));
      return {
        kind: "choice",
        title: "Hangisi sığmaz?",
        prompt: `Hangisi işaretli bir ${word ? "sözcüğe (16 bit)" : "bayta (8 bit)"} sığmaz?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Sığmayan",
            String(out),
            [...inside].map((x) => ({
              text: String(x),
              why: `${x}, ${lo}…+${hi} aralığında; sığar.`,
            })),
          ),
        ],
        hints: [
          `İşaretli ${word ? "sözcük" : "bayt"} aralığı negatif tarafta bir fazladır.`,
        ],
        solution: [
          `İşaretli ${word ? "sözcük" : "bayt"} ${lo}…+${hi} tutar. ${out} bu aralığın dışında.`,
        ],
      };
    },
  },
  {
    name: "yorumu kim seçer",
    make(r, first) {
      const c = choose(r, first, CONCEPTS);
      return {
        kind: "choice",
        title: "Bitler ve yorum",
        prompt: c.q,
        code: [],
        questions: [mcq(r, "a", "Yanıt", c.a, c.wrong)],
        hints: ["Bellekte ve yazmaçta yalnız bitler durur."],
        solution: [c.a],
      };
    },
  },
]);

const IS_MEDIUM = generator("orta-yorum", 1, "Orta", [
  {
    name: "baytın iki yorumu",
    make(r, first) {
      const v = first
        ? 0x89
        : r() < 0.75
          ? int(r, 0x80, 0xff)
          : int(r, 0x01, 0x7f);
      const s = toSigned(v, 8);
      return {
        kind: "predict",
        title: "Aynı bitler, iki yorum",
        prompt: `${hex2(v)} (ikilik ${b8(v)}) baytı işaretsiz ve işaretli okununca kaç olur?`,
        code: [],
        fields: [
          { key: "u", label: "İşaretsiz", answer: v },
          { key: "s", label: "İşaretli", answer: s, format: "signed" },
        ],
        traps:
          v >= 0x80
            ? [
                {
                  values: { s: -(v & 0x7f) },
                  message:
                    "İşaret bitini atıp kalanın önüne eksi koymak ikiye tümleyen değildir: negatif değer = işaretsiz değer − 256.",
                },
                {
                  values: { s: v },
                  message:
                    "En üst bit 1 olduğu için işaretli değer negatif olmalı.",
                },
              ]
            : [],
        hints: [
          "İşaretsiz değer bitlerin toplamıdır.",
          "En üst bit 1 ise işaretli değer = işaretsiz değer − 256.",
        ],
        solution: [
          `İşaretsiz: ${v}.`,
          v >= 0x80
            ? `En üst bit 1 → negatif: ${v} − 256 = ${s}.`
            : `En üst bit 0 → işaretli değer de ${v}.`,
        ],
      };
    },
  },
  {
    name: "negatifi yaz",
    make(r, first) {
      const n = first ? 5 : int(r, 1, 128);
      const v = (256 - n) & 0xff;
      const traps = [
        {
          values: { h: ~n & 0xff },
          message: "Bitleri ters çevirdin ama 1 eklemeyi unuttun.",
        },
      ];
      if (n < 128)
        traps.push({
          values: { h: 0x80 | n },
          message:
            "İşaret bitini 1 yapıp sayıyı olduğu gibi bırakmak ikiye tümleyen değildir.",
        });
      return {
        kind: "predict",
        title: "Negatif sayıyı yaz",
        prompt: `−${n} sayısı işaretli bir baytta (ikiye tümleyen) hangi onaltılık değerle saklanır?`,
        code: [],
        fields: [{ key: "h", label: "Bayt", answer: v, format: "hex" }],
        traps,
        hints: [
          `+${ek(n, "in")} bitlerini yaz, hepsini ters çevir, 1 ekle.`,
          `Kısa yol: 256 − ${n}.`,
        ],
        solution: [
          `+${n} = ${b8(n)}. Ters çevir: ${b8(~n & 0xff)}. 1 ekle: ${b8(v)}.`,
          `Yani −${n} = ${hex2(v)} (256 − ${n} = ${v}).`,
        ],
      };
    },
  },
  {
    name: "sözcüğün iki yorumu",
    make(r, first) {
      const v = first
        ? 0xfffe
        : r() < 0.75
          ? int(r, 0x8000, 0xffff)
          : int(r, 0x0100, 0x7fff);
      const s = toSigned(v, 16);
      return {
        kind: "predict",
        title: "16 bitte iki yorum",
        prompt: `${hex4(v)} sözcüğü işaretsiz ve işaretli okununca kaç olur?`,
        code: [],
        fields: [
          { key: "u", label: "İşaretsiz", answer: v },
          { key: "s", label: "İşaretli", answer: s, format: "signed" },
        ],
        traps:
          v >= 0x8000
            ? [
                {
                  values: { s: v - 256 },
                  message:
                    "Sözcükte 256 değil 65536 çıkarılır: işaretli = işaretsiz − 65536.",
                },
                {
                  values: { s: -(v & 0x7fff) },
                  message:
                    "İşaret bitini atıp eksi koymak ikiye tümleyen değildir.",
                },
              ]
            : [],
        hints: [
          "Önce işaretsiz değeri bul: dört onaltılık rakam.",
          "En üst bit 1 ise işaretli = işaretsiz − 65536.",
        ],
        solution: [
          `İşaretsiz: ${v}.`,
          v >= 0x8000
            ? `İlk rakam 8 ya da büyük → en üst bit 1 → ${v} − 65536 = ${s}.`
            : `En üst bit 0 → işaretli değer de ${v}.`,
        ],
      };
    },
  },
]);

const SENSORS = [
  {
    signed: "bir sıcaklık algılayıcısı (−40…+85 °C)",
    unsigned: "bir uzaklık algılayıcısı (0…250 cm)",
  },
  {
    signed: "bir hesabın günlük para değişimi (eksi olabilir)",
    unsigned: "bir depodaki ürün adedi",
  },
  {
    signed: "bir uçağın dakikalık yükseklik değişimi (alçalırken eksi)",
    unsigned: "bir otoparktaki boş yer sayısı",
  },
];

const IS_HARD = generator("zor-tumleyen", 1, "Zor", [
  {
    name: "adım adım tümleyen",
    make(r, first) {
      const n = first ? 6 : int(r, 1, 127);
      const inv = ~n & 0xff;
      const res = (inv + 1) & 0xff;
      return {
        kind: "predict",
        title: "İkiye tümleyeni adım adım bul",
        prompt: `−${n} sayısının bayt olarak bitlerini üç adımda bul: +${ek(n, "in")} bitleri, ters çevrilmiş hali, 1 eklenmiş hali.`,
        code: [],
        fields: [
          { key: "p", label: `+${n}`, answer: n, format: "bin" },
          { key: "t", label: "Ters", answer: inv, format: "bin" },
          { key: "s", label: "Sonuç", answer: res, format: "bin" },
        ],
        traps: [
          {
            values: { s: inv },
            message: "Ters çevirdikten sonra 1 eklemeyi unuttun.",
          },
          {
            values: { t: n },
            message: "Ters çevirmede her 0 bir 1, her 1 bir 0 olur.",
          },
        ],
        hints: [
          "Sekiz bitin hepsini yaz (soldaki sıfırlar dahil).",
          "1 eklerken sağdan başla; 1 + 1 = 10 olur, elde bir sonraki bite geçer.",
        ],
        solution: [
          `+${n} = ${b8(n)}.`,
          `Ters: ${b8(inv)}.`,
          `+1: ${b8(res)} = ${hex2(res)} (256 − ${n} = ${res}).`,
        ],
      };
    },
  },
  {
    name: "işaretli genişletme",
    make(r, first) {
      const v = first
        ? 0xfb
        : r() < 0.8
          ? int(r, 0x80, 0xff)
          : int(r, 0x01, 0x7f);
      const s = toSigned(v, 8);
      const w = s & 0xffff;
      return {
        kind: "predict",
        title: "Bayttan sözcüğe",
        prompt: `İşaretli ${hex2(v)} baytını (değeri ${s}) aynı değeri koruyarak 16 bitlik işaretli bir sözcüğe genişlet.`,
        code: [],
        fields: [{ key: "w", label: "Sözcük", answer: w, format: "hex" }],
        traps:
          v >= 0x80
            ? [
                {
                  values: { w: v },
                  message:
                    "Üst baytı 0 ile doldurursan en üst bit 0 olur ve sayı pozitifleşir. İşaretli genişletmede üst bayt işaret bitiyle doldurulur.",
                },
              ]
            : [],
        hints: [
          "Yeni eklenen sekiz bitin hepsi, baytın en üst bitinin kopyası olur.",
          "Sonucu işaretli okuyup değerin korunduğunu denetle.",
        ],
        solution: [
          `En üst bit ${v >= 0x80 ? 1 : 0}. Üst bayt ${v >= 0x80 ? "0FFh" : "00h"} olur.`,
          `Sözcük: ${hex4(w)}; işaretli değeri yine ${s}. Buna işaretli genişletme (sign extension) denir.`,
        ],
      };
    },
  },
  {
    name: "doğru yorumu seç",
    make(r, first) {
      const sc = choose(r, first, SENSORS);
      // 0C0h'de işaretli değer (−64) ile işaret-büyüklük okuması (−64) çakışır; atlanır.
      const raw = first ? 0xf6 : int(r, 0x81, 0xfa);
      const v = raw === 0xc0 ? 0xc1 : raw;
      const s = toSigned(v, 8);
      const sm = -(v & 0x7f);
      const opts = (answer: number) =>
        [v, s, sm, v & 0x7f]
          .filter((x) => x !== answer)
          .map((x) => ({
            text: String(x),
            why:
              x === v
                ? "Bu işaretsiz okumadır; bu değer eksi olabildiği için işaretli okunmalı."
                : x === s
                  ? "Bu işaretli okumadır; bu değer hiç eksi olamadığı için işaretsiz okunmalı."
                  : x === sm
                    ? "İşaret bitini atıp eksi koymak ikiye tümleyen değildir."
                    : "En üst bit de değere katılır; onu atmamalısın.",
          }));
      return {
        kind: "choice",
        title: "Aynı bayt, iki kaynak",
        prompt: `İki kaynak da değerini tek bir baytla gönderiyor ve ikisinden de ${hex2(v)} geldi. Birinci kaynak ${sc.signed}, ikinci kaynak ${sc.unsigned}.`,
        code: [],
        questions: [
          mcq(r, "s", "Birinci kaynağın değeri", String(s), opts(s)),
          mcq(r, "u", "İkinci kaynağın değeri", String(v), opts(v)),
        ],
        hints: [
          "Değer eksi olabiliyorsa işaretli, olamıyorsa işaretsiz okunur.",
        ],
        solution: [
          `${hex2(v)} işaretsiz ${v}, işaretli ${s}.`,
          "Eksi olabilen ölçüm işaretli, eksi olamayan ölçüm işaretsiz okunur. Bitler aynıdır; anlamı programcı belirler.",
        ],
      };
    },
  },
]);

const L_ISARET: LessonContent = {
  id: "asm8086.a01-isaretli-isaretsiz",
  topic: "asm8086.A01.isaretli-isaretsiz",
  why: "İşlemci yalnız bit dizileriyle çalışır. Bir baytın 246 mı yoksa −10 mu olduğuna sen karar verirsin; yanlış yorum sessizce yanlış sonuç demektir.",
  use: "Karşılaştırma ve atlama komutlarının işaretli ve işaretsiz biçimleri, işaretli çarpma ve bölme komutları, bayrakların anlamı bu konuya dayanır.",
  intro: [
    {
      heading: "İşaretsiz sayı",
      paragraphs: [
        "İşaretsiz (unsigned) yorumda bütün bitler büyüklüğe katılır. Bayt 0–255, sözcük 0–65.535 tutar.",
      ],
    },
    {
      heading: "İkiye tümleyen",
      paragraphs: [
        "İşaretli (signed) yorumda 8086 ikiye tümleyen (two's complement) kullanır. En üst bit işaret bitidir: 0 ise sayı pozitif ya da sıfır, 1 ise negatiftir. Bayt −128…+127, sözcük −32.768…+32.767 tutar.",
        "Önce genişliği seç. 8 bitte +5 = 00000101. Bitleri ters çevirince 11111010, 1 ekleyince 11111011 elde edilir. Bu desen işaretsiz 251, işaretli 251 − 256 = −5 demektir. Kontrol için 5 ekle. Dokuzuncu biti atınca sekiz sıfır kalır. Aynı yöntemi 16 bitte uygularken 16 bitin tamamını ters çevir.",
      ],
    },
    {
      heading: "Aynı bitler, iki yorum",
      paragraphs: [
        "Bellekte ya da yazmaçta yalnız bitler durur. Aynı bayt işaretsiz okunursa bir sayı, işaretli okunursa başka bir sayıdır. Hangi yorumun geçerli olduğunu işlemci bilmez; programcı kullandığı komutlarla seçer.",
      ],
      table: {
        head: ["Onaltılık", "Bitler", "İşaretsiz", "İşaretli"],
        rows: [
          ["07h", "0000 0111", "7", "+7"],
          ["89h", "1000 1001", "137", "−119"],
          ["0C5h", "1100 0101", "197", "−59"],
          ["0FFh", "1111 1111", "255", "−1"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "0F6h baytını işaretli ve işaretsiz oku. Hangi adımda yorum değişir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "15 × 16 + 6 = 246. Üst bit 1 olduğu için işaretli yorumda 256 çıkar ve −10 bul. Kontrol için 11110110 bitlerini ters çevir, 00001001 üzerine 1 ekle. Büyüklük 10 çıkar.",
      ],
    },
    {
      heading: "Neden ikiye tümleyen?",
      paragraphs: [
        "İkiye tümleyende toplama ve çıkarma işaretli ve işaretsiz sayılar için aynı devreyle yapılır; 8086'da da aynı ADD ve SUB komutları kullanılır. Sıfırın tek bir yazımı vardır. İşaretli çarpma, bölme ve karşılaştırma için ise ayrı komutlar gerekir; bunlar ilerideki modüllerde gelir.",
        "İşaretli bir baytı aynı değerle sözcüğe genişletirken üst bayt işaret bitiyle doldurulur (işaretli genişletme, sign extension): 0FBh (−5) → 0FFFBh. İşaretsiz genişletmede üst bayt 0 olur.",
      ],
    },
  ],
  terms: [
    {
      tr: "İşaretsiz",
      en: "unsigned",
      meaning: "Bütün bitlerin büyüklüğe katıldığı yorum; eksi yoktur.",
    },
    {
      tr: "İşaretli",
      en: "signed",
      meaning: "En üst bitin işareti gösterdiği yorum.",
    },
    {
      tr: "İkiye tümleyen",
      en: "two's complement",
      meaning: "Negatif sayıların yazımı: bitleri ters çevir, 1 ekle.",
    },
    {
      tr: "Bire tümleyen",
      en: "one's complement",
      meaning: "Bitleri yalnız ters çevirmek (1 eklemeden).",
    },
    {
      tr: "İşaret biti",
      en: "sign bit",
      meaning: "En üst bit: baytta bit 7, sözcükte bit 15.",
    },
    {
      tr: "İşaretli genişletme",
      en: "sign extension",
      meaning: "Sayıyı büyütürken yeni bitleri işaret bitiyle doldurmak.",
    },
  ],
  mistakes: [
    {
      mistake: "89h'yi −9 sanmak",
      why: "İşaret biti ayrı tutulup kalan bitler büyüklük gibi okunuyor (işaret-büyüklük yöntemi).",
      fix: "İkiye tümleyende negatif değer = işaretsiz değer − 256: 137 − 256 = −119.",
    },
    {
      mistake: "Ters çevirip 1 eklemeyi unutmak",
      why: "Bire tümleyen ile ikiye tümleyen karıştırılıyor.",
      fix: "−n için: bitleri ters çevir, sonra 1 ekle.",
    },
    {
      mistake: "İşaretli baytı genişletirken üst baytı 0 yapmak",
      why: "Değer korunacak sanılır, ama işaret biti değişir.",
      fix: "Negatif sayılarda üst bayt 0FFh olur.",
    },
  ],
  realWorld: [
    "Bir termometre algılayıcısının gönderdiği 0F6h baytı sıcaklık için −10 °C demektir; aynı bayt bir uzaklık algılayıcısından gelirse 246 cm'dir. Sürücü yazılımlarındaki pek çok hata bu iki yorumun karıştırılmasından doğar.",
  ],
  exercises: [IS_EASY, IS_MEDIUM, IS_HARD],
  sources: [DATA_TYPES],
};

// ---------------------------------------------------------------------------
// A01.mantik-temeli
// ---------------------------------------------------------------------------

type Op = "VE" | "VEYA" | "ÖZEL VEYA";
const OPS: Op[] = ["VE", "VEYA", "ÖZEL VEYA"];
const EN: Record<Op | "DEĞİL", string> = {
  VE: "AND",
  VEYA: "OR",
  "ÖZEL VEYA": "XOR",
  DEĞİL: "NOT",
};
const apply = (op: Op, a: number, b: number) =>
  op === "VE" ? a & b : op === "VEYA" ? a | b : a ^ b;
const RULE: Record<Op | "DEĞİL", string> = {
  VE: "VE yalnız iki bit de 1 ise 1 verir.",
  VEYA: "VEYA bitlerden en az biri 1 ise 1 verir.",
  "ÖZEL VEYA": "ÖZEL VEYA bitler farklıysa 1, aynıysa 0 verir.",
  DEĞİL: "DEĞİL biti tersine çevirir.",
};

const PURPOSES = [
  {
    q: "Bir baytın belirli bitlerini 0 yapmak (temizlemek), diğerlerini korumak",
    a: "VE (AND)",
  },
  {
    q: "Bir baytın belirli bitlerini 1 yapmak, diğerlerini korumak",
    a: "VEYA (OR)",
  },
  {
    q: "Bir baytın belirli bitlerini tersine çevirmek, diğerlerini korumak",
    a: "ÖZEL VEYA (XOR)",
  },
  {
    q: "Bir baytın bütün bitlerini tersine çevirmek (tek işlenen)",
    a: "DEĞİL (NOT)",
  },
];
const PURPOSE_WHY: Record<string, string> = {
  "VE (AND)":
    "VE, maskede 0 olan bitleri 0 yapar, 1 olanları korur; bit yakmaz ya da çevirmez.",
  "VEYA (OR)":
    "VEYA, maskede 1 olan bitleri 1 yapar; bit temizlemez ya da çevirmez.",
  "ÖZEL VEYA (XOR)":
    "ÖZEL VEYA, maskede 1 olan bitleri tersine çevirir; sabit 0 ya da 1 yapmaz.",
  "DEĞİL (NOT)": "DEĞİL maske almaz; bütün bitleri birden çevirir.",
};

const MT_EASY = generator("kolay-tablo", 1, "Kolay", [
  {
    name: "doğruluk tablosu",
    make(r, first) {
      const qs = first
        ? [
            { op: "VE" as const, a: 1, b: 0 },
            { op: "VEYA" as const, a: 1, b: 0 },
            { op: "ÖZEL VEYA" as const, a: 1, b: 1 },
          ]
        : pickDistinct(r, [...OPS, "DEĞİL" as const], 3).map((op) => ({
            op,
            a: int(r, 0, 1),
            b: int(r, 0, 1),
          }));
      return {
        kind: "choice",
        title: "Tek bitte mantık",
        prompt: "Her işlemin sonucunu seç.",
        code: [],
        questions: qs.map((q, i) => {
          const res = q.op === "DEĞİL" ? 1 - q.a : apply(q.op, q.a, q.b);
          return mcq(
            r,
            `q${i}`,
            q.op === "DEĞİL" ? `DEĞİL ${q.a}` : `${q.a} ${q.op} ${q.b}`,
            String(res),
            [{ text: String(1 - res), why: RULE[q.op] }],
          );
        }),
        hints: [
          "VE: ikisi de 1. VEYA: en az biri 1. ÖZEL VEYA: farklı. DEĞİL: tersi.",
        ],
        solution: qs.map((q) =>
          q.op === "DEĞİL"
            ? `DEĞİL ${q.a} = ${1 - q.a}.`
            : `${q.a} ${q.op} ${q.b} = ${apply(q.op, q.a, q.b)}. ${RULE[q.op]}`,
        ),
      };
    },
  },
  {
    name: "hangi işlem",
    make(r, first) {
      const p = choose(r, first, PURPOSES);
      return {
        kind: "choice",
        title: "İşe uygun işlem",
        prompt: `Amaç: ${p.q}. Hangi işlem kullanılır?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "İşlem",
            p.a,
            PURPOSES.filter((x) => x.a !== p.a).map((x) => ({
              text: x.a,
              why: PURPOSE_WHY[x.a] as string,
            })),
          ),
        ],
        hints: ["Maskede 1 olan bit için her işlemin ne yaptığını düşün."],
        solution: [`${p.a}. ${PURPOSE_WHY[p.a]}`],
      };
    },
  },
  {
    name: "kendisiyle işlem",
    make(r, first) {
      const op = first ? "ÖZEL VEYA" : pick(r, OPS);
      const answer = op === "ÖZEL VEYA" ? "0" : "Sayının kendisi";
      const all = [
        "Sayının kendisi",
        "0",
        "Bütün bitleri 1",
        "Bitleri ters çevrilmiş hali",
      ];
      const why: Record<string, string> = {
        "Sayının kendisi":
          "ÖZEL VEYA'da iki bit hep aynı olduğu için hiçbir bit 1 kalmaz.",
        "0": `${op} işleminde aynı iki bitin sonucu yine o bittir.`,
        "Bütün bitleri 1":
          "Sonuç sayının bitlerine bağlıdır; hepsini 1 yapan bir durum yok.",
        "Bitleri ters çevrilmiş hali":
          "Ters çevirmek DEĞİL işlemidir; burada iki işlenen aynı.",
      };
      return {
        kind: "choice",
        title: "Bir sayı kendisiyle",
        prompt: `Bir baytı kendisiyle ${op} (${EN[op]}) işlemine sokarsan sonuç ne olur?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Sonuç",
            answer,
            all
              .filter((x) => x !== answer)
              .map((x) => ({ text: x, why: why[x] as string })),
          ),
        ],
        hints: ["Her bitte iki girdi aynıdır: 0 ile 0 ya da 1 ile 1."],
        solution: [
          op === "ÖZEL VEYA"
            ? "Her bitte iki girdi aynı olduğu için ÖZEL VEYA hep 0 verir: sonuç 0. Assembly'de bir yazmacı sıfırlamanın bilinen yollarından biri budur."
            : `0 ${op} 0 = 0 ve 1 ${op} 1 = 1. Sonuç sayının kendisidir.`,
        ],
      };
    },
  },
]);

const MASKS = [
  {
    goal: "yalnız alt dört biti (bit 0–3) korumak, diğerlerini 0 yapmak",
    op: "VE",
    m: 0x0f,
    inv: true,
  },
  {
    goal: "yalnız üst dört biti (bit 4–7) korumak, diğerlerini 0 yapmak",
    op: "VE",
    m: 0xf0,
    inv: true,
  },
  {
    goal: "bit 0'ı 0 yapmak, diğerlerini korumak",
    op: "VE",
    m: 0xfe,
    inv: true,
  },
  {
    goal: "bit 7'yi 1 yapmak, diğerlerini korumak",
    op: "VEYA",
    m: 0x80,
    inv: false,
  },
  {
    goal: "bit 0 ve bit 1'i 1 yapmak, diğerlerini korumak",
    op: "VEYA",
    m: 0x03,
    inv: false,
  },
  {
    goal: "alt dört biti ters çevirmek, diğerlerini korumak",
    op: "ÖZEL VEYA",
    m: 0x0f,
    inv: false,
  },
] as const;

const MT_MEDIUM = generator("orta-bitler", 1, "Orta", [
  {
    name: "işlem sonucu",
    make(r, first) {
      const op: Op = first ? "VE" : pick(r, OPS);
      const a = first ? 0b11001010 : int(r, 1, 254);
      const b = first ? 0b10011100 : int(r, 1, 254);
      const res = apply(op, a, b);
      const traps = OPS.filter((o) => o !== op && apply(o, a, b) !== res).map(
        (o) => ({
          values: { s: apply(o, a, b) },
          message: `Bu ${o} sonucudur. ${RULE[op]}`,
        }),
      );
      return {
        kind: "predict",
        title: `Bit bit ${op}`,
        prompt: `${b8(a)} ${op} (${EN[op]}) ${b8(b)} = ?`,
        code: [],
        fields: [{ key: "s", label: "Sonuç", answer: res, format: "bin" }],
        traps,
        hints: ["Sayıları alt alta yaz; her sütunu ayrı hesapla.", RULE[op]],
        solution: [`  ${b8(a)}`, `  ${b8(b)}  (${op})`, `= ${b8(res)}`],
      };
    },
  },
  {
    name: "maskeyi bul",
    make(r, first) {
      const m = choose(r, first, MASKS);
      return {
        kind: "predict",
        title: "Maskeyi bul",
        prompt: `Bir baytta ${m.goal} istiyoruz. ${m.op} (${EN[m.op]}) işleminde kullanılacak maske (ikinci işlenen) nedir?`,
        code: [],
        fields: [{ key: "m", label: "Maske", answer: m.m, format: "hex" }],
        traps: [
          {
            values: { m: ~m.m & 0xff },
            message: m.inv
              ? "Tersini buldun: VE'de korumak istediğin bitler maskede 1, temizlemek istediklerin 0 olmalı."
              : `Tersini buldun: ${m.op} işleminde değiştirmek istediğin bitler maskede 1 olmalı.`,
          },
        ],
        hints: [
          "Önce maskenin sekiz bitini yaz, sonra onaltılığa çevir.",
          m.op === "VE"
            ? "VE'de maskedeki 0, sonucu 0 yapar; 1 ise biti olduğu gibi bırakır."
            : m.op === "VEYA"
              ? "VEYA'da maskedeki 1, sonucu 1 yapar; 0 ise biti olduğu gibi bırakır."
              : "ÖZEL VEYA'da maskedeki 1 biti çevirir; 0 ise olduğu gibi bırakır.",
        ],
        solution: [`Maske: ${b8(m.m)} = ${hex2(m.m)}.`],
      };
    },
  },
  {
    name: "iki adım",
    make(r, first) {
      const a = first ? 0b10101100 : int(r, 1, 254);
      const b = first ? 0b11110000 : int(r, 1, 254);
      const op: Op = first ? "VE" : pick(r, OPS);
      const na = ~a & 0xff;
      const res = apply(op, na, b);
      // Doğru cevapla çakışan tuzaklar üreteçte kendiliğinden atılır.
      const traps = [
        {
          values: { s: apply(op, a, b) },
          message: "Önce DEĞİL ile A'yı ters çevirmeyi atladın.",
        },
        {
          values: { s: ~apply(op, a, b) & 0xff },
          message: "DEĞİL yalnız A'ya uygulanır, sonucun tamamına değil.",
        },
      ];
      return {
        kind: "predict",
        title: "İki adımlı işlem",
        prompt: `A = ${b8(a)}, B = ${b8(b)}. Önce A'yı DEĞİL (NOT) ile ters çevir, sonra çıkan sonucu B ile ${op} (${EN[op]}) işlemine sok.`,
        code: [],
        fields: [
          { key: "n", label: "DEĞİL A", answer: na, format: "bin" },
          { key: "s", label: "Sonuç", answer: res, format: "bin" },
        ],
        traps: traps.map((t) => ({ ...t, values: { n: na, ...t.values } })),
        hints: [
          "Adımları sırayla yap; ilk adımın sonucunu yaz, sonra ikinci adımı uygula.",
        ],
        solution: [
          `DEĞİL A = ${b8(na)}.`,
          `${b8(na)} ${op} ${b8(b)} = ${b8(res)}.`,
        ],
      };
    },
  },
]);

const DEVICES = [
  {
    name: "Bir yazıcının durum baytı",
    bits: ["kâğıt var", "mürekkep az", "kapak açık", "iş bekliyor", "hata"],
  },
  {
    name: "Bir oyun kumandasının tuş baytı",
    bits: ["yukarı", "aşağı", "sol", "sağ", "ateş"],
  },
  {
    name: "Bir ev alarmının algılayıcı baytı",
    bits: [
      "ön kapı",
      "arka kapı",
      "salon penceresi",
      "mutfak penceresi",
      "hareket",
    ],
  },
];

const MT_HARD = generator("zor-ayar-bayti", 1, "Zor", [
  {
    name: "biti sorgula",
    make(r, first) {
      const d = choose(r, first, DEVICES);
      const k = first ? 2 : int(r, 0, d.bits.length - 1);
      const st = first ? 0b00010101 : int(r, 0, 31);
      const on = (st >> k) & 1;
      const m = 1 << k;
      const mk = (v: number) => `${b8(v).replace(" ", "_")}b`;
      return {
        kind: "choice",
        title: "Tek bir biti oku",
        prompt: `${d.name}: ${d.bits.map((b, i) => `bit ${i} = ${b}`).join(", ")}. Okunan bayt ${b8(st)}.`,
        code: [],
        questions: [
          mcq(
            r,
            "op",
            `"${d.bits[k]}" bitini okumak için hangi işlem ve maske?`,
            `VE ${mk(m)}`,
            [
              {
                text: `VEYA ${mk(m)}`,
                why: "VEYA biti okumaz, 1 yapar; durumu değiştirirsin.",
              },
              {
                text: `ÖZEL VEYA ${mk(m)}`,
                why: "ÖZEL VEYA biti tersine çevirir; okumak için değil, değiştirmek için kullanılır.",
              },
              {
                text: `VE ${mk(~m & 0xff)}`,
                why: "Bu maske sorulan bit dışındaki her şeyi tutar; sorulan bit hep 0 çıkar.",
              },
            ],
          ),
          mcq(
            r,
            "on",
            `"${d.bits[k]}" açık mı?`,
            on ? "Evet (sonuç 0 değil)" : "Hayır (sonuç 0)",
            [
              {
                text: on ? "Hayır (sonuç 0)" : "Evet (sonuç 0 değil)",
                why: `Bit ${k} sağdan ${k + 1}. bittir (bit 0 en sağda); onu yeniden oku.`,
              },
            ],
          ),
        ],
        hints: [
          "Bir biti okumak için diğer bitleri 0 yapıp yalnız onu bırakırsın.",
          "Bit numaraları sağdan 0'dan başlar.",
        ],
        solution: [
          `${b8(st)} VE ${b8(m)} = ${b8(st & m)}.`,
          `Sonuç ${st & m ? "0 değil: bit açık" : "0: bit kapalı"}.`,
        ],
      };
    },
  },
  {
    name: "ayarla, temizle, çevir",
    make(r, first) {
      const s0 = first ? 0b01100100 : int(r, 0, 255);
      const [i, j, k] = (
        first ? [0, 6, 3] : pickDistinct(r, [0, 1, 2, 3, 4, 5, 6, 7], 3)
      ) as [number, number, number];
      const s1 = s0 | (1 << i);
      const s2 = s1 & ~(1 << j) & 0xff;
      const s3 = s2 ^ (1 << k);
      const traps = [];
      if (s2 !== s3)
        traps.push({
          values: { s: s2 },
          message: "Son adımı (çevirme) uygulamadın mı?",
        });
      const flipJ = s1 ^ (1 << j);
      const alt = flipJ ^ (1 << k);
      if (alt !== s3)
        traps.push({
          values: { s: alt },
          message:
            "Temizlemek biti 0 yapar; çevirmek gibi davranmaz. Bit zaten 0 ise 0 kalır.",
        });
      return {
        kind: "predict",
        title: "Üç adımda ayar",
        prompt: `Bayt ${b8(s0)}. Sırayla: bit ${ek(i, "i")} 1 yap (VEYA), bit ${ek(j, "i")} 0 yap (VE), bit ${ek(k, "i")} ters çevir (ÖZEL VEYA). Son durum nedir?`,
        code: [],
        fields: [{ key: "s", label: "Son durum", answer: s3, format: "bin" }],
        traps,
        hints: [
          "Her adımdan sonra baytı yeniden yaz.",
          "Bit numarası sağdan sayılır: bit 0 en sağdaki.",
        ],
        solution: [
          `VEYA ${b8(1 << i)} → ${b8(s1)}.`,
          `VE ${b8(~(1 << j) & 0xff)} → ${b8(s2)}.`,
          `ÖZEL VEYA ${b8(1 << k)} → ${b8(s3)}.`,
        ],
      };
    },
  },
  {
    name: "iki kez ÖZEL VEYA",
    make(r, first) {
      const a = first ? 0x48 : int(r, 0x20, 0x7e);
      const key = first ? 0x2a : int(r, 1, 255);
      const enc = a ^ key;
      const traps = [];
      if ((a | key) !== enc)
        traps.push({
          values: { e: a | key },
          message:
            "Bu VEYA sonucudur; ÖZEL VEYA'da iki bit de 1 ise sonuç 0'dır.",
        });
      return {
        kind: "predict",
        title: "Gizle ve geri aç",
        prompt: `${hex2(a)} baytını ${hex2(key)} anahtarıyla ÖZEL VEYA'la (gizle). Sonra çıkan baytı yine aynı anahtarla ÖZEL VEYA'la (geri aç).`,
        code: [],
        fields: [
          { key: "e", label: "Gizli", answer: enc, format: "hex" },
          { key: "d", label: "Geri açılmış", answer: a, format: "hex" },
        ],
        traps,
        hints: [
          "Önce iki baytı ikiliğe çevir ve alt alta yaz.",
          "Bir biti aynı bitle iki kez ÖZEL VEYA'lamak onu ne yapar?",
        ],
        solution: [
          `${b8(a)} ÖZEL VEYA ${b8(key)} = ${b8(enc)} = ${hex2(enc)}.`,
          `${b8(enc)} ÖZEL VEYA ${b8(key)} = ${b8(a)} = ${hex2(a)}: başa döndük, çünkü (A ⊕ K) ⊕ K = A.`,
        ],
      };
    },
  },
]);

const L_MANTIK: LessonContent = {
  id: "asm8086.a01-mantik-temeli",
  topic: "asm8086.A01.mantik-temeli",
  why: "Assembly'de tek tek bitleri okumak, açmak, kapatmak ve çevirmek çok sık yapılır. Bunun aracı mantık işlemleridir; komutlarını öğrenmeden önce hesaplamayı bilmen gerekir.",
  use: "Aygıt durum baytları, bayrak yazmacı, renk ve izin bitleri, basit veri gizleme ve bir yazmacı sıfırlama hep bu işlemlerle yapılır. 8086'nın AND, OR, XOR ve NOT komutları mantık modülünde gelir.",
  intro: [
    {
      heading: "Dört temel işlem",
      paragraphs: [
        "Mantık işlemleri sayıları bir bütün olarak değil, bit bit işler: her bit kendi karşısındaki bitle hesaplanır, elde (carry) yoktur.",
      ],
      table: {
        head: ["A", "B", "A VE B", "A VEYA B", "A ÖZEL VEYA B", "DEĞİL A"],
        rows: [
          ["0", "0", "0", "0", "0", "1"],
          ["0", "1", "0", "1", "1", "1"],
          ["1", "0", "0", "1", "1", "0"],
          ["1", "1", "1", "1", "0", "0"],
        ],
      },
    },
    {
      heading: "Maske ile bit seçmek",
      paragraphs: [
        "İkinci işlenen genellikle bir maskedir (mask): hangi bitlere dokunulacağını gösterir. VE ile maskede 0 olan bitler temizlenir (0 olur), VEYA ile maskede 1 olan bitler açılır (1 olur), ÖZEL VEYA ile maskede 1 olan bitler ters çevrilir. Maskede karşılığı olmayan bitler değişmez.",
        "Örnek: 1011 0110 VE 0000 1111 = 0000 0110. Üst dört bit temizlendi, alt dört bit korundu.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Bitler sağdan 0 ile numaralanıyor. 00101010 içindeki 3. biti diğerlerini bozmadan nasıl temizlersin? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "3 numaralı bitin ağırlığı 8. O konuma 0, diğerlerine 1 koy. 00101010 VE 11110111 = 00100010. Sayı 42’den 34’e iner.",
      ],
    },
    {
      heading: "Kullanışlı kurallar",
      paragraphs: [
        "A ÖZEL VEYA A = 0: bir sayı kendisiyle ÖZEL VEYA'lanınca sıfır olur. (A ÖZEL VEYA K) ÖZEL VEYA K = A: aynı anahtarla iki kez ÖZEL VEYA başa döndürür. DEĞİL işlemi bire tümleyendir; ikiye tümleyen için ardından 1 eklenir.",
        "Basit ÖZEL VEYA gizlemesi gerçek bir şifreleme değildir; anahtar kısa ve tekrarlıysa kolayca çözülür. Yalnız ilkeyi göstermek için kullanılır.",
      ],
    },
  ],
  terms: [
    { tr: "VE", en: "AND", meaning: "İki bit de 1 ise 1." },
    { tr: "VEYA", en: "OR (inclusive or)", meaning: "En az bir bit 1 ise 1." },
    {
      tr: "ÖZEL VEYA",
      en: "XOR (exclusive or)",
      meaning: "Bitler farklıysa 1.",
    },
    { tr: "DEĞİL", en: "NOT", meaning: "Biti ters çevirir (bire tümleyen)." },
    {
      tr: "Maske",
      en: "mask",
      meaning: "Hangi bitlere dokunulacağını gösteren ikinci işlenen.",
    },
    {
      tr: "Bit numarası",
      en: "bit position",
      meaning: "Sağdan 0'dan başlayan sıra: bit 0 en sağdaki.",
    },
  ],
  mistakes: [
    {
      mistake: "Mantık işleminde elde taşımak",
      why: "Toplama alışkanlığıyla sütunlar arasında elde aktarılıyor.",
      fix: "Mantık işlemlerinde her bit bağımsızdır; elde yoktur.",
    },
    {
      mistake: "VEYA ile ÖZEL VEYA'yı karıştırmak",
      why: 'İkisi de "veya" diye okunur.',
      fix: "Fark yalnız 1 ile 1'de: VEYA 1, ÖZEL VEYA 0 verir.",
    },
    {
      mistake: "VE maskesini ters kurmak",
      why: '"Temizlenecek bitleri 1 yap" diye düşünülür.',
      fix: "VE'de korunacak bitler maskede 1, temizlenecekler 0'dır.",
    },
  ],
  realWorld: [
    "Bir oyun kumandası tuş durumlarını tek baytta gönderir; oyun hangi tuşa basıldığını VE maskesiyle okur.",
    "Dosya izinleri (okuma, yazma, çalıştırma) ve ağ maskeleri (255.255.255.0) aynı VE mantığıyla çalışır.",
  ],
  exercises: [MT_EASY, MT_MEDIUM, MT_HARD],
  sources: [
    intel(
      'Bölüm 2.7 "Instruction Set", "Logical", s. 2-38 (PDF s. 61): NOT bitleri ters çevirir (bire tümleyen); AND, OR ve XOR\'un bit düzeyinde tanımları; TEST\'in sonucu saklamayan VE olması.',
    ),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_BIT.id]: L_BIT,
  [L_TABAN.id]: L_TABAN,
  [L_ISARET.id]: L_ISARET,
  [L_MANTIK.id]: L_MANTIK,
};
