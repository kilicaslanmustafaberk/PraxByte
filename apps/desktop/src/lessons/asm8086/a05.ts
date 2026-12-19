/** A05 Çıkarma: SUB ve NEG. Özgün Türkçe anlatım. */
import { hex2, hex4 } from "../sim8086.ts";
import {
  type FieldFormat,
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
  pickDistinct,
} from "../types.ts";
import {
  BYTES,
  ek,
  FLAG_RULES,
  fields,
  GENERAL,
  intel,
  mcq,
  traceText,
} from "./common.ts";

const SUB_TEXT = intel(
  'Bölüm 2.7 "Subtraction", SUB, s. 2-36 (PDF s. 59): kaynak hedeften çıkarılır, sonuç hedefe yazılır; AF, CF, OF, PF, SF ve ZF güncellenir.',
);
const NEG_TEXT = intel(
  'Bölüm 2.7 "Subtraction", NEG, s. 2-36 (PDF s. 59): hedef 0\'dan çıkarılır (ikiye tümleyen). −128 baytı ya da −32.768 sözcüğü değişmez ve OF = 1 olur. İşlenen 0 değilse CF her zaman 1, 0 ise CF = 0.',
);
const SUB_FORMS = intel(
  "Bölüm 2.8, Tablo 2-21: NEG s. 2-62 (PDF s. 85), tek işlenen (yazmaç ya da bellek); SUB s. 2-67 (PDF s. 90), işlenen biçimleri ADD ile aynı.",
);

const flagOrHex = (k: string): FieldFormat => (/F$/.test(k) ? "flag" : "hex");

// ---------------------------------------------------------------------------
// A05.sub
// ---------------------------------------------------------------------------

const SUB_EASY = generator("kolay-sub-anlam", 1, "Kolay", [
  {
    name: "sıra önemli",
    make(r, first) {
      const [a, b] = (first ? ["AX", "BX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      return {
        kind: "choice",
        title: "Hangisinden hangisi?",
        prompt: `SUB ${a}, ${b} satırını hangi cümle anlatır?`,
        code: [`SUB ${a}, ${b}`],
        questions: [
          mcq(r, "a", "Anlam", `${a} = ${a} − ${b}`, [
            {
              text: `${a} = ${b} − ${a}`,
              why: "Çıkarmada sıra önemlidir: kaynak hedeften çıkarılır, tersi değil.",
            },
            {
              text: `${b} = ${b} − ${a}`,
              why: "Sonuç virgülün solundakine (hedefe) yazılır.",
            },
            {
              text: `${a} = ${a} + ${b}`,
              why: "Bu toplamadır (ADD); SUB çıkarır.",
            },
          ]),
        ],
        hints: ["Hedef − kaynak; sonuç hedefe."],
        solution: [`${a} = ${a} − ${b}; ${b} değişmez.`],
      };
    },
  },
  {
    name: "ödünç var mı",
    make(r, first) {
      const a = first ? 3 : int(r, 0, 200);
      const b = first ? 8 : int(r, 0, 200);
      const borrow = a < b;
      return {
        kind: "choice",
        title: "Ödünç var mı?",
        prompt: `AL = ${a}, BL = ${b}. SUB AL, BL sonrası CF kaç olur?`,
        code: [],
        questions: [
          mcq(r, "a", "CF", borrow ? "1" : "0", [
            {
              text: borrow ? "0" : "1",
              why: "Çıkarmada CF ödünç (borrow) bayrağıdır: işaretsiz olarak hedef kaynaktan küçükse 1 olur.",
            },
          ]),
        ],
        hints: ["İşaretsiz düşün: hedef, kaynaktan küçük mü?"],
        solution: [
          `${a} ${borrow ? "<" : "≥"} ${b}: ${borrow ? "ödünç gerekir, CF = 1" : "ödünç gerekmez, CF = 0"}.`,
        ],
      };
    },
  },
  {
    name: "eksi sonuç",
    make(r, first) {
      const a = first ? 5 : int(r, 0, 60);
      const b = first ? 7 : int(r, a + 1, a + 60);
      const res = (a - b) & 0xff;
      return {
        kind: "choice",
        title: "Eksi sonuç nasıl görünür?",
        prompt: `AL = ${a}. SUB AL, ${b} sonrası AL'deki bayt ${hex2(res)} olur. Bu bayt:`,
        code: [],
        questions: [
          mcq(r, "u", "İşaretsiz okunursa", String(res), [
            {
              text: String(a - b),
              why: "İşaretsiz okumada eksi sayı yoktur; bayt 0–255 arasında okunur.",
            },
            {
              text: "0",
              why: "Sonuç eksiye geçince 0'da durmaz; sayaç gibi en üstten devam eder.",
            },
          ]),
          mcq(r, "s", "İşaretli okunursa", String(a - b), [
            {
              text: String(res),
              why: `İşaretli okumada en üst biti 1 olan bayt eksidir: ${res} − 256.`,
            },
            { text: String(b - a), why: "Çıkarma sırası: hedef − kaynak." },
          ]),
        ],
        hints: [
          "Aynı bayt iki biçimde okunabilir.",
          "İşaretli okuma: 127'den büyükse 256 çıkar.",
        ],
        solution: [
          `${a} − ${b} = ${a - b}; 8 bitte ${res} (${hex2(res)}) olarak saklanır. İşaretsiz ${res}, işaretli ${a - b}.`,
        ],
      };
    },
  },
]);

const SUB_MEDIUM = generator("orta-sub-izle", 1, "Orta", [
  {
    name: "çıkarma zinciri",
    make(r, first) {
      const [a, b] = (first ? ["CX", "DX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const x = first ? 100 : int(r, 300, 3000);
      const y = first ? 30 : int(r, 1, 250);
      const z = first ? 20 : int(r, 1, 50);
      const code = [
        `MOV ${a}, ${x}`,
        `MOV ${b}, ${y}`,
        `SUB ${a}, ${b}`,
        `SUB ${a}, ${z}`,
      ];
      return {
        kind: "predict",
        title: "Çıkarmayı izle",
        prompt: `Satırlardan sonra ${a} ve ${b} kaç olur?`,
        code,
        fields: fields(code, {}, [a, b]),
        traps: [
          {
            values: { [b]: x - y },
            message: `${b} kaynaktır; SUB yalnız hedefi değiştirir.`,
          },
          {
            values: { [a]: (y - x) & 0xffff },
            message: "Çıkarma sırası ters: kaynak hedeften çıkarılır.",
          },
        ],
        hints: ["Her satırdan sonra değişen tek yazmacı yaz."],
        solution: traceText(code, {}, [a, b]),
      };
    },
  },
  {
    name: "ödünçlü çıkarma",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const x = first ? 3 : int(r, 0, 255);
      const y = first ? 5 : int(r, 0, 255);
      const code = [`MOV ${h}, ${x}`, `SUB ${h}, ${y}`];
      const keys = [h, "CF", "ZF", "SF"];
      return {
        kind: "predict",
        title: "Bayraklarla çıkarma",
        prompt: `Satırlardan sonra ${h} ve bayraklar ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrHex),
        traps: [
          {
            values: { [h]: 0 },
            message:
              "Sonuç eksiye geçince 0'da durmaz; 8 bitte 256 eklenmiş hâli kalır.",
          },
          {
            values: { CF: x < y ? 0 : 1 },
            message: "CF ödünçtür: hedef (işaretsiz) kaynaktan küçükse 1.",
          },
        ],
        hints: [
          "Önce onluk çıkar; sonuç eksiyse 256 ekle.",
          "CF: hedef < kaynak mı? ZF: sonuç 0 mı? SF: en üst bit.",
        ],
        solution: [
          ...traceText(code, {}, keys),
          `${x} − ${y}: ${x < y ? "ödünç gerekir" : "ödünç gerekmez"}.`,
        ],
      };
    },
  },
  {
    name: "işaretli taşma",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const kind = first ? 0 : int(r, 0, 2);
      // 0: eksi − pozitif taşar; 1: pozitif − eksi taşar; 2: taşmaz
      const [x, y] =
        kind === 0
          ? [first ? 0x80 : int(r, 0x80, 0xa0), first ? 1 : int(r, 0x61, 0x7f)]
          : kind === 1
            ? [int(r, 0x40, 0x7f), int(r, 0x80, 0xc0)]
            : [int(r, 0x10, 0x70), int(r, 0x10, 0x70)];
      const code = [`MOV ${h}, ${hex2(x)}`, `SUB ${h}, ${hex2(y)}`];
      const keys = [h, "OF", "SF", "CF"];
      return {
        kind: "predict",
        title: "Çıkarmada işaretli taşma",
        prompt: `Satırlardan sonra ${h}, OF, SF ve CF ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrHex),
        traps: [
          {
            values: { OF: kind === 2 ? 1 : 0 },
            message:
              "Çıkarmada OF, ters işaretli iki sayının farkı hedefe sığmazsa 1 olur; aynı işaretlilerin farkı her zaman sığar.",
          },
        ],
        hints: [
          "Değerleri işaretli yaz (80h–FFh eksidir).",
          "İşaretli farkı hesapla: −128…127 aralığında mı?",
        ],
        solution: traceText(code, {}, keys),
      };
    },
  },
]);

const SUB_HARD = generator("zor-sub-yaz", 1, "Zor", [
  {
    name: "farkı ayrı yazmaca",
    make(r, first) {
      const [a, b, c] = (
        first ? ["AX", "BX", "DX"] : pickDistinct(r, GENERAL, 3)
      ) as [string, string, string];
      const i1 = {
        [a]: first ? 500 : int(r, 1000, 9000),
        [b]: first ? 120 : int(r, 1, 999),
        [c]: 0,
      };
      const i2 = { [a]: 7000, [b]: 6999, [c]: 1234 };
      const exp = (i: Record<string, number>) => ({
        [c]: ((i[a] as number) - (i[b] as number)) & 0xffff,
        [a]: i[a] as number,
        [b]: i[b] as number,
      });
      return {
        kind: "write",
        title: "Kalan stok",
        prompt: `Bir depoda ${a} başlangıç stoğunu, ${b} satılan adedi tutuyor. Kalan stoğu ${ek(c, "e")} yaz; ${a} ve ${b} değişmemeli.`,
        init: i1,
        code: ["", ""],
        blanks: [0, 1],
        answer: [`MOV ${c}, ${a}`, `SUB ${c}, ${b}`],
        allowed: ["MOV", "SUB"],
        tests: [
          { init: i1, expect: exp(i1) },
          { init: i2, expect: exp(i2) },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.includes(`MOV ${c}, ${b}`) || t.includes(`SUB ${c}, ${a}`))
            return "Çıkarma sırası ters: satılan adet başlangıç stoğundan çıkarılmalı.";
          if (
            t.some(
              (l) => l.startsWith(`SUB ${a},`) || l.startsWith(`SUB ${b},`),
            )
          )
            return `SUB hedefini değiştirir: ${a} ya da ${b} hedef olursa değeri bozulur.`;
          return null;
        },
        hints: [
          `Sonuç ${ek(c, "de")} olmalı: önce ${ek(c, "e")} bir başlangıç değeri koy.`,
          "Hedef − kaynak: hangisi hangisinden çıkarılmalı?",
        ],
        solution: [
          `MOV ${c}, ${a}`,
          `SUB ${c}, ${b}`,
          `Önce stoğu ${c} içine kopyala. Satışı bu kopyadan çıkar. İki kaynak da yalnız okunduğu için korunur.`,
        ],
      };
    },
  },
  {
    name: "kendinden çıkar",
    make(r, first) {
      const a = first ? "BX" : pick(r, GENERAL);
      const i1 = { [a]: first ? 4321 : int(r, 1, 65535) };
      const i2 = { [a]: 7 };
      return {
        kind: "write",
        title: "Sayı yazmadan sıfırla",
        prompt: `Yalnız SUB kullanarak, içinde ne olursa olsun ${ek(a, "i")} 0 yap (tek satır, sayı yazmadan).`,
        init: i1,
        code: [""],
        blanks: [0],
        answer: [`SUB ${a}, ${a}`],
        allowed: ["SUB"],
        tests: [
          { init: i1, expect: { [a]: 0, ZF: 1, CF: 0 } },
          { init: i2, expect: { [a]: 0, ZF: 1, CF: 0 } },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (new RegExp(`^SUB ${a}, \\d+$`).test(t))
            return "Sabit bir sayı yalnız bu örnekte tutar; başka başlangıç değerinde sonuç 0 olmaz.";
          return null;
        },
        hints: ["Bir sayıyı kendisinden çıkarınca ne kalır?"],
        solution: [
          `SUB ${a}, ${a}`,
          "x − x = 0: her başlangıç değerinde sonuç 0, ZF = 1, CF = 0.",
        ],
      };
    },
  },
  {
    name: "istenen sonuç",
    make(r, first) {
      const h = first ? "CL" : pick(r, BYTES);
      const v = first ? 10 : int(r, 0, 200);
      const target = first ? 0xff : int(r, 0xf0, 0xff);
      const k = (v - target) & 0xff;
      const need = v + (256 - target); // ödünçlü çıkarma için kaynak > v
      return {
        kind: "write",
        title: "Sonucu önceden kur",
        prompt: `${h} = ${v}. Tek bir SUB ${h}, … satırıyla ${ek(h, "i")} ${hex2(target)} yap.`,
        init: { [h]: v },
        code: [""],
        blanks: [0],
        answer: [`SUB ${h}, ${k}`],
        allowed: ["SUB"],
        tests: [{ init: { [h]: v }, expect: { [h]: target, CF: 1 } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (!t.startsWith(`SUB ${h},`)) return `Hedef ${h} olmalı.`;
          return null;
        },
        hints: [
          `${hex2(target)} işaretli yorumda ${target - 256}. ${v} − ? = ${target - 256}`,
          `Çıkarılacak sayı ${ek(v, "den")} büyük olmalı; bu yüzden ödünç doğar (CF = 1).`,
        ],
        solution: [
          `SUB ${h}, ${k}`,
          `${v} − ${need} = ${v - need}; 8 bitte ${hex2(target)}. Hedef kaynaktan küçük olduğu için CF = 1.`,
        ],
      };
    },
  },
]);

export const L_SUB: LessonContent = {
  id: "asm8086.a05-sub",
  topic: "asm8086.A05.sub",
  why: "Çıkarma hem hesap hem karşılaştırma içindir: iki sayının farkı, ödünç ve sıfır bayraklarıyla birlikte, hangisinin büyük olduğunu da söyler.",
  use: "Stoktan satışı düşmek, kalan süreyi hesaplamak, iki ölçüm arasındaki farkı bulmak.",
  intro: [
    {
      heading: "SUB hedef, kaynak",
      paragraphs: [
        "SUB (subtract, çıkar) kaynağı hedeften çıkarır ve sonucu hedefe yazar: SUB AX, BX satırı AX = AX − BX demektir. Toplamadan farklı olarak sıra önemlidir. İşlenen kuralları ADD ile aynıdır.",
        "Sonuç eksiye geçerse hedef 0'da durmaz; en üstten devam eder: 8 bitte 5 − 7 = −2, bayt olarak 0FEh (254) saklanır.",
      ],
    },
    {
      heading: "Çıkarmada bayraklar",
      paragraphs: [
        "CF çıkarmada ödünç (borrow) bayrağıdır: işaretsiz olarak hedef kaynaktan küçükse 1 olur. ZF iki sayı eşitse (fark 0) 1 olur. SF farkın en üst bitidir. OF, işaretli farkın hedefe sığmadığını söyler: yalnız ters işaretli iki sayının farkında olabilir.",
      ],
      table: {
        head: ["Satır (8 bit)", "Sonuç", "CF", "ZF", "OF"],
        rows: [
          ["9 − 4", "5", "0", "0", "0"],
          ["5 − 5", "0", "0", "1", "0"],
          ["5 − 7", "0FEh (−2)", "1", "0", "0"],
          ["80h − 1 (−128 − 1)", "7Fh (+127)", "0", "0", "1"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "8 bitte 03h − 05h sonucunu iki yorumla kontrol et. Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AL, 9", "SUB AL, 4", "SUB AL, 5", "SUB AL, 1"],
    init: { AL: 0, CF: 0, ZF: 0, SF: 0 },
    show: ["AL", "CF", "ZF", "SF"],
    format: "hex",
    assumption: "Başlangıçta AL ve bayraklar 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AL = 9. MOV bayrakları değiştirmez.",
      "9 − 4 = 5. Ödünç yok, sonuç sıfır değil.",
      "5 − 5 = 0: ZF = 1.",
      "0 − 1: ödünç gerekir, CF = 1. Bayt 0FFh olur; en üst bit 1, SF = 1 (işaretli −1).",
    ],
    expect: { AL: 0xff, CF: 1, ZF: 0, SF: 1 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "3 küçüktür 5, ödünç gerekir ve CF = 1. −2 için 256 − 2 = 254, yani 0FEh saklanır. −2 işaretli aralığa sığdığı için OF = 0.",
      ],
    },
    {
      heading: "Karşılaştırma ilişkisi",
      paragraphs: [
        "İşaretsiz sayılarda SUB sonrası CF = 1 ise hedef kaynaktan küçüktü; ZF = 1 ise eşitti. Sonucu saklamadan yalnız bu bayrakları ayarlayan karşılaştırma komutu (CMP) Koşullar modülünde gelecek.",
      ],
    },
  ],
  terms: [
    {
      tr: "Çıkarma",
      en: "subtraction (SUB)",
      meaning: "Hedef = hedef − kaynak.",
    },
    {
      tr: "Ödünç",
      en: "borrow",
      meaning:
        "Hedef kaynaktan küçükken çıkarmanın üst basamaktan alması; CF = 1.",
    },
    { tr: "Fark", en: "difference", meaning: "Çıkarmanın sonucu." },
  ],
  mistakes: [
    {
      mistake: "SUB AX, BX satırını BX − AX sanmak",
      why: 'Sözlü anlatımda "AX ile BX\'in farkı" sırasız söylenir.',
      fix: "Her zaman hedef − kaynak.",
    },
    {
      mistake: "Eksi sonucu 0 sanmak",
      why: "Yazmaçlarda eksi sayı yokmuş gibi düşünülür.",
      fix: "Bayt en üstten devam eder: 0 − 1 = 0FFh.",
    },
    {
      mistake: "Çıkarmada CF'yi elde sanmak",
      why: "Toplamada CF eldedir.",
      fix: "Çıkarmada CF ödünçtür: hedef < kaynak (işaretsiz) ise 1.",
    },
  ],
  realWorld: [
    'Bir otopark sayacı boş yer sayısından her girişte bir düşer; sonuç 0 olunca (ZF = 1) "dolu" yazar.',
  ],
  exercises: [SUB_EASY, SUB_MEDIUM, SUB_HARD],
  sources: [SUB_TEXT, FLAG_RULES, SUB_FORMS],
};

// ---------------------------------------------------------------------------
// A05.neg
// ---------------------------------------------------------------------------

const NEG_EASY = generator("kolay-neg-anlam", 1, "Kolay", [
  {
    name: "ne yapar",
    make(r, first) {
      const a = first ? "AX" : pick(r, [...GENERAL, ...BYTES]);
      return {
        kind: "choice",
        title: "NEG ne yapar?",
        prompt: `NEG ${a} satırı ne yapar?`,
        code: [`NEG ${a}`],
        questions: [
          mcq(r, "a", "Anlam", `${a} = 0 − ${a} (işaretini çevirir)`, [
            {
              text: `${a} = ${a} − 0`,
              why: "Bu hiçbir şeyi değiştirmezdi; NEG 0'dan çıkarır.",
            },
            {
              text: `${ek(a, "in")} yalnız bitlerini ters çevirir`,
              why: "Yalnız bitleri çevirmek bire tümleyendir (NOT); NEG ayrıca 1 ekler (ikiye tümleyen).",
            },
            {
              text: `${ek(a, "in")} mutlak değerini alır`,
              why: "NEG eksiyi artıya, artıyı eksiye çevirir; her zaman pozitif yapmaz.",
            },
          ]),
        ],
        hints: ["NEG tek işlenen alır: hem kaynak hem hedeftir."],
        solution: [
          `NEG ${a}: ${a} = 0 − ${a}. Bu, sayının ikiye tümleyenidir.`,
        ],
      };
    },
  },
  {
    name: "NEG sonrası CF",
    make(r, first) {
      const v = first ? 0 : pick(r, [0, int(r, 1, 255), int(r, 1, 255)]);
      return {
        kind: "choice",
        title: "NEG ve CF",
        prompt: `AL = ${v}. NEG AL sonrası CF kaç olur?`,
        code: [],
        questions: [
          mcq(r, "a", "CF", v === 0 ? "0" : "1", [
            {
              text: v === 0 ? "1" : "0",
              why: "NEG, 0 − x hesaplar: x sıfır değilse ödünç gerekir (CF = 1); yalnız x = 0 iken ödünç yoktur.",
            },
          ]),
        ],
        hints: ["0'dan bir sayı çıkarınca ödünç gerekir mi?"],
        solution: [
          v === 0
            ? "0 − 0 = 0: ödünç yok, CF = 0."
            : `0 − ${v}: ödünç gerekir, CF = 1.`,
        ],
      };
    },
  },
  {
    name: "özel durum",
    make(r, first) {
      const w = first ? false : r() < 0.5;
      const reg = w ? pick(r, GENERAL) : pick(r, BYTES);
      const v = w ? "8000h" : "80h";
      const n = w ? "−32.768" : "−128";
      return {
        kind: "choice",
        title: "En küçük sayının eksisi",
        prompt: `${reg} = ${v} (işaretli ${n}). NEG ${reg} sonrası ne olur?`,
        code: [],
        questions: [
          mcq(r, "v", `${reg}`, `${v} (değişmez)`, [
            {
              text: w ? "7FFFh" : "7Fh",
              why: `+${n.slice(1)} ${w ? "16" : "8"} bite sığmaz; en büyük pozitif sayı ${w ? "+32.767" : "+127"}.`,
            },
            { text: "0", why: "NEG sıfır yapmaz; işareti çevirmeye çalışır." },
          ]),
          mcq(r, "of", "OF", "1", [
            {
              text: "0",
              why: "İşaretli sonuç (+128 ya da +32.768) hedefe sığmadı; bu bir işaretli taşmadır.",
            },
          ]),
        ],
        hints: ["İşaretli 8 bitte en büyük sayı +127."],
        solution: [
          `${n} sayısının eksisi sığmaz: ${reg} ${v} olarak kalır ve OF = 1 olur.`,
        ],
      };
    },
  },
]);

const NEG_MEDIUM = generator("orta-neg-izle", 1, "Orta", [
  {
    name: "8 bit NEG",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const v = first ? 5 : int(r, 1, 255);
      const code = [`MOV ${h}, ${v}`, `NEG ${h}`];
      const keys = [h, "CF", "SF"];
      return {
        kind: "predict",
        title: "Baytın eksisi",
        prompt: `Satırlardan sonra ${h}, CF ve SF ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrHex),
        traps: [
          {
            values: { [h]: ~v & 0xff },
            message:
              "Yalnız bitleri çevirdin (bire tümleyen). NEG bir de 1 ekler.",
          },
        ],
        hints: ["0 − x = 256 − x (8 bitte).", "Ya da: bitleri çevir, 1 ekle."],
        solution: [
          ...traceText(code, {}, keys),
          `256 − ${v} = ${(256 - v) & 0xff} = ${hex2((256 - v) & 0xff)}.`,
        ],
      };
    },
  },
  {
    name: "16 bit NEG",
    make(r, first) {
      const a = first ? "DX" : pick(r, GENERAL);
      const v = first
        ? 0x0100
        : pick(r, [0, int(r, 1, 0xffff), int(r, 1, 0xffff)]);
      const code = [`MOV ${a}, ${hex4(v)}`, `NEG ${a}`];
      const keys = [a, "CF", "ZF"];
      return {
        kind: "predict",
        title: "Sözcüğün eksisi",
        prompt: `Satırlardan sonra ${a}, CF ve ZF ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrHex),
        traps: [
          {
            values: { [a]: ~v & 0xffff },
            message:
              "Yalnız bitleri çevirdin. İkiye tümleyen için 1 de eklenir.",
          },
          {
            values: { CF: v === 0 ? 1 : 0 },
            message: "NEG sonrası CF yalnız işlenen 0 iken 0'dır.",
          },
        ],
        hints: ["0 − x = 10000h − x (16 bitte)."],
        solution: traceText(code, {}, keys),
      };
    },
  },
  {
    name: "NEG ile çıkarma",
    make(r, first) {
      const [a, b] = (first ? ["AX", "BX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const x = first ? 30 : int(r, 1, 500);
      const y = first ? 100 : int(r, 1, 500);
      const code = [
        `MOV ${a}, ${x}`,
        `MOV ${b}, ${y}`,
        `NEG ${a}`,
        `ADD ${a}, ${b}`,
      ];
      return {
        kind: "predict",
        title: "Eksiyle toplamak",
        prompt: `Satırlardan sonra ${a} kaç olur? (Onluk, işaretsiz)`,
        code,
        fields: fields(code, {}, [a]),
        traps: [
          {
            values: { [a]: (x + y) & 0xffff },
            message: `NEG ${ek(a, "in")} işaretini çevirdi; ardından toplama aslında çıkarmadır.`,
          },
          {
            values: { [a]: (x - y) & 0xffff },
            message: "Sıra: −x + y = y − x.",
          },
        ],
        hints: [`NEG sonrası ${a} = −${x}.`, `−${x} + ${y} = ?`],
        solution: [
          ...traceText(code, {}, [a]),
          `−${x} + ${y} = ${y - x}${y < x ? ` → 16 bitte ${(y - x) & 0xffff}` : ""}.`,
        ],
      };
    },
  },
]);

const NEG_HARD = generator("zor-neg-yaz", 1, "Zor", [
  {
    name: "SUB olmadan çıkar",
    make(r, first) {
      const [a, b] = (first ? ["AX", "BX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const i1 = {
        [a]: first ? 40 : int(r, 1, 3000),
        [b]: first ? 100 : int(r, 1, 3000),
      };
      const i2 = { [a]: 900, [b]: 5 };
      const exp = (i: Record<string, number>) => ({
        [a]: ((i[b] as number) - (i[a] as number)) & 0xffff,
        [b]: i[b] as number,
      });
      return {
        kind: "write",
        title: "SUB olmadan çıkar",
        prompt: `SUB kullanmadan, yalnız NEG ve ADD ile ${a} = ${b} − ${a} hesapla. ${b} değişmemeli.`,
        init: i1,
        code: ["", ""],
        blanks: [0, 1],
        answer: [`NEG ${a}`, `ADD ${a}, ${b}`],
        allowed: ["NEG", "ADD"],
        tests: [
          { init: i1, expect: exp(i1) },
          { init: i2, expect: exp(i2) },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0]?.startsWith("ADD"))
            return `Sıra önemli: önce ${ek(a, "in")} işaretini çevir, sonra topla.`;
          if (t.includes(`NEG ${b}`))
            return `${b} değişmemeli; işareti çevrilecek olan ${a}.`;
          return null;
        },
        hints: [`${b} − ${a} = ${b} + (−${a}).`, `−${a} için NEG kullan.`],
        solution: [
          `NEG ${a}`,
          `ADD ${a}, ${b}`,
          `${a} önce −${a} olur, sonra ${b} eklenir.`,
        ],
      };
    },
  },
  {
    name: "eksisini başka yere",
    make(r, first) {
      const [a, c] = (first ? ["DX", "CX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const i1 = { [a]: first ? 250 : int(r, 1, 65535), [c]: 0 };
      const i2 = { [a]: 1, [c]: 999 };
      const exp = (i: Record<string, number>) => ({
        [c]: (0x10000 - (i[a] as number)) & 0xffff,
        [a]: i[a] as number,
      });
      return {
        kind: "write",
        title: "Eksisini ayrı tut",
        prompt: `Bir hesapta ${a} bir alacağı tutuyor. Aynı tutarın eksisini (borç olarak) ${ek(c, "e")} yaz; ${a} değişmemeli.`,
        init: i1,
        code: ["", ""],
        blanks: [0, 1],
        answer: [`MOV ${c}, ${a}`, `NEG ${c}`],
        allowed: ["MOV", "NEG"],
        tests: [
          { init: i1, expect: exp(i1) },
          { init: i2, expect: exp(i2) },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.includes(`NEG ${a}`))
            return `NEG işlenenini değiştirir: ${a} korunmalı.`;
          if (t[0] === `NEG ${c}`)
            return `Önce ${ek(c, "e")} değeri kopyala; yoksa ${ek(c, "in")} eski değerinin eksisi alınır.`;
          return null;
        },
        hints: [
          "NEG kendi işlenenini değiştirir.",
          "Önce kopyala, sonra kopyanın işaretini çevir.",
        ],
        solution: [`MOV ${c}, ${a}`, `NEG ${c}`],
      };
    },
  },
  {
    name: "işaret çevir ve ekle",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const k = first ? 10 : int(r, 1, 60);
      const i1 = { [h]: first ? 3 : int(r, 1, 100) };
      const i2 = { [h]: 0xf6 };
      const exp = (i: Record<string, number>) => ({
        [h]: (k - (i[h] as number)) & 0xff,
      });
      return {
        kind: "write",
        title: "Ölçümü düzelt",
        prompt: `Bir algılayıcı ters bağlanmış: ${h} içindeki işaretli ölçümün işareti yanlış ve ${k} eksik. ${ek(h, "i")} önce ters çevirip sonra ${ek(k, "i")} ekle.`,
        init: i1,
        code: ["", ""],
        blanks: [0, 1],
        answer: [`NEG ${h}`, `ADD ${h}, ${k}`],
        allowed: ["NEG", "ADD"],
        tests: [
          { init: i1, expect: exp(i1) },
          { init: i2, expect: exp(i2) },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0]?.startsWith("ADD"))
            return "Sıra yanlış: önce eklersen eklenen sayının da işareti çevrilir.";
          return null;
        },
        hints: [
          "İki adım: işaret çevir, sonra ekle.",
          "Adımların sırası sonucu değiştirir mi?",
        ],
        solution: [`NEG ${h}`, `ADD ${h}, ${k}`, `Sonuç ${k} − (eski ${h}).`],
      };
    },
  },
]);

export const L_NEG: LessonContent = {
  id: "asm8086.a05-neg",
  topic: "asm8086.A05.neg",
  why: "Bir sayının eksisini almak (işaret değiştirmek) borç–alacak, yön değiştirme ve çıkarmayı toplamaya çevirme için gerekir.",
  use: "Ters yönde hareketi göstermek, bir ölçümün işaretini düzeltmek, b − a hesabını −a + b olarak yapmak.",
  intro: [
    {
      heading: "NEG hedef",
      paragraphs: [
        "NEG (negate, eksisini al) tek işlenen alır ve onu 0'dan çıkarır: NEG AX, AX = 0 − AX demektir. Sonuç sayının ikiye tümleyenidir: 5 → −5 (0FBh), −5 → 5.",
        "Elle bulmanın yolu: bitleri ters çevir, 1 ekle. 00000101b → 11111010b → 11111011b (0FBh).",
      ],
    },
    {
      heading: "NEG ve bayraklar",
      paragraphs: [
        "NEG bir çıkarma olduğu için altı bayrağı da günceller. CF, işlenen 0 değilse her zaman 1'dir; işlenen 0 ise CF = 0 olur.",
        "Özel durum: −128 (80h) baytının ya da −32.768 (8000h) sözcüğünün eksisi hedefe sığmaz. Değer değişmeden kalır ve OF = 1 olur.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Sekiz bitte 80h değerinin negatifi neden yine 80h olur? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AL, 5", "NEG AL", "NEG AL", "MOV AL, 80h", "NEG AL"],
    init: { AL: 0, CF: 0, SF: 0, OF: 0 },
    show: ["AL", "CF", "SF", "OF"],
    format: "hex",
    assumption: "Başlangıçta AL ve bayraklar 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AL = 5.",
      "0 − 5 = −5 = 0FBh. İşlenen 0 değil, CF = 1; en üst bit 1, SF = 1.",
      "0 − (−5) = 5. CF yine 1, SF = 0.",
      "AL = 80h (−128). MOV bayrakları değiştirmez.",
      "+128 sekiz bite sığmaz: AL 80h olarak kalır, OF = 1.",
    ],
    expect: { AL: 0x80, CF: 1, SF: 1, OF: 1 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "10000000 ters çevrilince 01111111 olur. Bir ekleyince 10000000 geri gelir. +128 işaretli bayta sığmadığı için OF = 1. Sıfırdan sıfır olmayan değer çıkarıldığı için CF = 1.",
      ],
    },
    {
      heading: "Neden 0'dan çıkarma?",
      paragraphs: [
        "İkiye tümleyen gösterimde x + (−x) = 0 olmalıdır (taşan bit atılınca). 0 − x işlemi tam bu sayıyı verir; işlemci ayrıca bir işaret biti tutmaz.",
        "Yalnız bitleri ters çeviren komut (NOT) Bit işlemleri modülünde gelecek; NEG ile karıştırılmamalı.",
      ],
    },
  ],
  terms: [
    { tr: "Eksisini alma", en: "negate (NEG)", meaning: "Hedef = 0 − hedef." },
    {
      tr: "İkiye tümleyen",
      en: "two's complement",
      meaning: "Bitleri ters çevirip 1 ekleyerek bulunan eksi gösterim.",
    },
    {
      tr: "Bire tümleyen",
      en: "one's complement",
      meaning: "Yalnız bitleri ters çevirmek.",
    },
  ],
  mistakes: [
    {
      mistake: "NEG'i yalnız bit çevirme sanmak",
      why: "Bire ve ikiye tümleyen karıştırılır.",
      fix: "NEG bitleri çevirir ve 1 ekler: 5 → 0FBh, 0FAh değil.",
    },
    {
      mistake: "NEG'in mutlak değer verdiğini sanmak",
      why: '"Eksisini al" sözü pozitif yapmak gibi duyulur.',
      fix: "Pozitif sayı eksi olur, eksi sayı pozitif olur.",
    },
    {
      mistake: "NEG sonrası CF'yi 0 beklemek",
      why: "Toplamada CF çoğu zaman 0'dır.",
      fix: "0 − x hesabında x ≠ 0 ise her zaman ödünç vardır: CF = 1.",
    },
  ],
  realWorld: [
    "Bir oyunda karakter duvara çarpınca hız yön değiştirir: hızı tutan yazmaca NEG uygulanır.",
  ],
  exercises: [NEG_EASY, NEG_MEDIUM, NEG_HARD],
  sources: [NEG_TEXT, FLAG_RULES, SUB_FORMS],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_SUB.id]: L_SUB,
  [L_NEG.id]: L_NEG,
};
