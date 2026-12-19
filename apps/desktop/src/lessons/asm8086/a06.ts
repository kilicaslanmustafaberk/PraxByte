/** A06 Bir artırma: INC. Özgün Türkçe anlatım. */
import { hex2, hex4 } from "../sim8086.ts";
import {
  type FieldFormat,
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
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

const INC_TEXT = intel(
  'Bölüm 2.7 "Addition", INC, s. 2-35 (PDF s. 58): INC hedefe bir ekler; işlenen bayt ya da sözcüktür. AF, OF, PF, SF ve ZF güncellenir; CF etkilenmez.',
);
const INC_FORM = intel(
  "Bölüm 2.8, Tablo 2-21, INC, s. 2-55 (PDF s. 78): tek işlenen (16 bitlik yazmaç, 8 bitlik yazmaç ya da bellek); CF sütununda değişim yok.",
);

const flagOrHex = (k: string): FieldFormat => (/F$/.test(k) ? "flag" : "hex");
const WORDS = [...GENERAL, "SI", "DI"] as const;

const INC_EASY = generator("kolay-inc-anlam", 1, "Kolay", [
  {
    name: "hangi bayrak değişmez",
    make(r, first) {
      const a = first ? "CX" : pick(r, [...GENERAL, ...BYTES]);
      return {
        kind: "choice",
        title: "INC hangi bayrağa dokunmaz?",
        prompt: `INC ${a} satırı hangi durum bayrağını hiç değiştirmez?`,
        code: [`INC ${a}`],
        questions: [
          mcq(r, "a", "Bayrak", "CF", [
            {
              text: "ZF",
              why: "INC sonucu 0 olursa ZF = 1 olur; ZF güncellenir.",
            },
            {
              text: "OF",
              why: "7Fh + 1 gibi bir artırmada işaretli taşma olur; OF güncellenir.",
            },
            {
              text: "SF",
              why: "SF sonucun en üst bitidir; INC sonrasında güncellenir.",
            },
          ]),
        ],
        hints: ["INC ile ADD … , 1 arasındaki tek bayrak farkını düşün."],
        solution: [
          "INC elde bayrağını (CF) değiştirmez; öteki beş durum bayrağını günceller.",
        ],
      };
    },
  },
  {
    name: "INC mi ADD mi",
    make(r, first) {
      const bank = [
        {
          q: "Önceki toplamadan gelen elde CF'de bekliyor. Sayacı 1 artırmak gerekiyor ve CF bozulmamalı. Hangisi?",
          a: "INC",
          why: "ADD … , 1 CF'yi yeniden hesaplar; bekleyen elde kaybolur.",
        },
        {
          q: "0FFh'ye 1 eklenince taşan biri CF'de görmek istiyorsun. Hangisi?",
          a: "ADD … , 1",
          why: "INC CF'yi değiştirmez; taşma CF'ye yazılmaz.",
        },
        {
          q: "Sayaç 1 artınca sonucun 0 olup olmadığını (ZF) bilmek istiyorsun; CF önemli değil. Hangisi iş görür?",
          a: "İkisi de",
          why: "İki komut da ZF'yi günceller.",
        },
      ];
      const it = first ? (bank[0] as (typeof bank)[number]) : pick(r, bank);
      const opts = ["INC", "ADD … , 1", "İkisi de"].filter((o) => o !== it.a);
      return {
        kind: "choice",
        title: "INC mi, ADD mi?",
        prompt: it.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Seçim",
            it.a,
            opts.map((o) => ({ text: o, why: it.why })),
          ),
        ],
        hints: ["İki komut aynı sonucu yazar; fark yalnız CF'dedir."],
        solution: [`${it.a}. ${it.why}`],
      };
    },
  },
  {
    name: "geçerli mi",
    make(r, first) {
      const cases = [
        {
          line: () => `INC ${pick(r, [...GENERAL, ...BYTES])}`,
          ans: "Geçerli",
        },
        {
          line: () => `INC ${pick(r, GENERAL)}, 1`,
          ans: "Geçersiz: INC tek işlenen alır",
        },
        {
          line: () => `INC ${int(r, 1, 99)}`,
          ans: "Geçersiz: sayı artırılamaz",
        },
        {
          line: () => `INC ${pick(r, ["DS", "ES", "SS"])}`,
          ans: "Geçersiz: segment yazmacı artırılamaz",
        },
      ];
      const c = first ? (cases[1] as (typeof cases)[number]) : pick(r, cases);
      const line = first ? "INC AX, 1" : c.line();
      const why: Record<string, string> = {
        Geçerli:
          "Bu satır bir kuralı çiğniyor: işlenen sayısına ve türüne bak.",
        "Geçersiz: INC tek işlenen alır": "Bu satırda tek işlenen var.",
        "Geçersiz: sayı artırılamaz": "İşlenen bir sayı değil.",
        "Geçersiz: segment yazmacı artırılamaz":
          "Bu satırda segment yazmacı yok.",
      };
      return {
        kind: "choice",
        title: "Bu INC geçerli mi?",
        prompt: "Satır 8086'da geçerli mi?",
        code: [line],
        badCode: c.ans !== "Geçerli",
        questions: [
          mcq(
            r,
            "a",
            "Karar",
            c.ans,
            Object.keys(why)
              .filter((o) => o !== c.ans)
              .map((o) => ({ text: o, why: why[o] as string })),
          ),
        ],
        hints: [
          "INC hem kaynak hem hedef olan tek bir işlenen alır: yazmaç ya da bellek.",
        ],
        solution: [`${line}: ${c.ans}.`],
      };
    },
  },
]);

const INC_MEDIUM = generator("orta-inc-izle", 1, "Orta", [
  {
    name: "sayaç",
    make(r, first) {
      const a = first ? "CX" : pick(r, WORDS);
      const x = first ? 7 : int(r, 0, 3000);
      const k = first ? 3 : int(r, 2, 4);
      const code = [
        `MOV ${a}, ${x}`,
        ...Array.from({ length: k }, () => `INC ${a}`),
      ];
      return {
        kind: "predict",
        title: "Sayacı izle",
        prompt: `Satırlardan sonra ${a} kaç olur?`,
        code,
        fields: fields(code, {}, [a]),
        traps: [
          {
            values: { [a]: x + 1 },
            message: "Her INC satırı ayrı ayrı 1 ekler.",
          },
        ],
        hints: ["Her INC satırında 1 ekle."],
        solution: traceText(code, {}, [a]),
      };
    },
  },
  {
    name: "CF bekler",
    make(r, first) {
      const [p, q] = first
        ? ["AL", "BL"]
        : (pick(r, [
            ["AL", "BL"],
            ["CL", "DL"],
            ["AH", "BH"],
          ]) as [string, string]);
      const v = first ? 0xff : int(r, 0xf0, 0xff);
      const add = first ? 1 : int(r, 0x100 - v, 0x20);
      const code = [
        `MOV ${p}, ${hex2(v)}`,
        `ADD ${p}, ${add}`,
        `MOV ${q}, 0FFh`,
        `INC ${q}`,
      ];
      const keys = [q, "CF", "ZF"];
      return {
        kind: "predict",
        title: "Bekleyen elde",
        prompt: `Satırlardan sonra ${q}, CF ve ZF ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrHex),
        traps: [
          {
            values: { CF: 0 },
            message:
              "INC CF'yi değiştirmez: CF, önceki ADD satırından kaldığı gibi durur.",
          },
        ],
        hints: [
          "CF'yi en son hangi satır değiştirdi?",
          "INC 0FFh → 0: ZF = 1.",
        ],
        solution: [
          ...traceText(code, {}, keys),
          "INC sonucu 0 yaptı ama CF'ye dokunmadı; CF, ADD satırından 1 kaldı.",
        ],
      };
    },
  },
  {
    name: "işaretli sınır",
    make(r, first) {
      const w = first ? false : r() < 0.5;
      const a = w ? pick(r, GENERAL) : pick(r, BYTES);
      const v = w
        ? pick(r, [0x7fff, 0x7ffe, 0xffff])
        : pick(r, [0x7f, 0x7e, 0xff]);
      const start = first ? 0x7f : v;
      const reg = first ? "AL" : a;
      const code = [
        `MOV ${reg}, ${w ? hex4(start) : hex2(start)}`,
        `INC ${reg}`,
      ];
      const keys = [reg, "OF", "SF", "ZF"];
      const f = fields(code, {}, keys, flagOrHex);
      const of = f.find((e) => e.key === "OF")?.answer ?? 0;
      return {
        kind: "predict",
        title: "Sınırda artırma",
        prompt: `Satırlardan sonra ${reg}, OF, SF ve ZF ne olur?`,
        code,
        fields: f,
        traps: [
          {
            values: { OF: 1 - of },
            message:
              "OF yalnız en büyük pozitif sayı (7Fh ya da 7FFFh) artırılınca 1 olur; −1'in artırılması 0 verir ve işaretli olarak doğrudur.",
          },
        ],
        hints: [
          "Başlangıç değerini işaretli yaz.",
          "Sonuç işaretli aralıkta mı?",
        ],
        solution: traceText(code, {}, keys),
      };
    },
  },
]);

const INC_HARD = generator("zor-inc-yaz", 1, "Zor", [
  {
    name: "CF'yi koru",
    make(r, first) {
      const a = first ? "BX" : pick(r, WORDS);
      const i1 = { [a]: first ? 41 : int(r, 0, 60000), CF: 1 };
      const i2 = { [a]: 0xffff, CF: 0 };
      return {
        kind: "write",
        title: "Eldeyi bozmadan say",
        prompt: `Bir toplamanın eldesi CF'de bekliyor ve sonra kullanılacak. ${a} sayacını 1 artır; CF değişmemeli.`,
        init: i1,
        code: [""],
        blanks: [0],
        answer: [`INC ${a}`],
        allowed: ["INC", "ADD"],
        tests: [
          {
            init: i1,
            expect: { [a]: ((i1[a] as number) + 1) & 0xffff, CF: 1 },
          },
          { init: i2, expect: { [a]: 0, CF: 0 } },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t.startsWith(`ADD ${a},`))
            return "ADD CF'yi yeniden hesaplar; bekleyen elde kaybolur.";
          return null;
        },
        hints: ["ADD ile INC aynı sonucu yazar; fark CF'de."],
        solution: [`INC ${a}`, "INC CF'ye dokunmaz; bekleyen elde korunur."],
      };
    },
  },
  {
    name: "iki işaretçi",
    make(r, first) {
      const byteStep = first ? "SI" : pick(r, ["SI", "DI"]);
      const wordStep = byteStep === "SI" ? "DI" : "SI";
      const i1 = {
        SI: first ? 100 : int(r, 0, 2000),
        DI: first ? 200 : int(r, 0, 2000),
      };
      const i2 = { SI: 7, DI: 9 };
      const exp = (i: Record<string, number>) => ({
        [byteStep]: (i[byteStep] as number) + 1,
        [wordStep]: (i[wordStep] as number) + 2,
      });
      return {
        kind: "write",
        title: "Sonraki öğeye geç",
        prompt: `${byteStep} bir bayt dizisinde, ${wordStep} bir sözcük dizisinde geziniyor. İkisini de bir sonraki öğeye ilerlet (yalnız INC, üç satır).`,
        init: i1,
        code: ["", "", ""],
        blanks: [0, 1, 2],
        answer: [`INC ${byteStep}`, `INC ${wordStep}`, `INC ${wordStep}`],
        allowed: ["INC"],
        tests: [
          { init: i1, expect: exp(i1) },
          { init: i2, expect: exp(i2) },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          const n = (x: string) => t.filter((l) => l === `INC ${x}`).length;
          if (n(wordStep) === 1)
            return "Bir sözcük 2 bayttır: sonraki sözcüğe geçmek için adres 2 artmalı.";
          if (n(byteStep) === 2)
            return "Bayt dizisinde sonraki öğe 1 bayt ileridedir.";
          return null;
        },
        hints: ["Bellek bayt bayt numaralanır.", "Bir sözcük kaç bayt?"],
        solution: [
          `INC ${byteStep}`,
          `INC ${wordStep}`,
          `INC ${wordStep}`,
          "Bayt dizisinde adım 1, sözcük dizisinde 2.",
        ],
      };
    },
  },
  {
    name: "sayaç düzelt",
    make(r, first) {
      const h = first ? "DL" : pick(r, BYTES);
      const k = first ? 2 : int(r, 2, 3);
      const i1 = { [h]: first ? 10 : int(r, 0, 200) };
      const i2 = { [h]: 0xfe };
      return {
        kind: "write",
        title: "Kaçan ziyaretçiler",
        prompt: `Kapıdaki sayaç ${ek(h, "de")} tutuluyor. Algılayıcı ${k} ziyaretçiyi kaçırmış. Sayacı yalnız INC ile ${k} artır.`,
        init: i1,
        code: Array.from({ length: k }, () => ""),
        blanks: Array.from({ length: k }, (_, i) => i),
        answer: Array.from({ length: k }, () => `INC ${h}`),
        allowed: ["INC"],
        tests: [
          { init: i1, expect: { [h]: ((i1[h] as number) + k) & 0xff } },
          { init: i2, expect: { [h]: (0xfe + k) & 0xff } },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^INC [A-D]X$/.test(l)))
            return `Sayaç 8 bitlik ${h}; 16 bitlik yazmacı artırmak öteki yarıyı da etkileyebilir.`;
          return null;
        },
        hints: ["Her INC 1 ekler."],
        solution: [
          ...Array.from({ length: k }, () => `INC ${h}`),
          `Sayaç 0FFh'yi geçerse 0'dan devam eder (8 bit).`,
        ],
      };
    },
  },
]);

export const L_INC: LessonContent = {
  id: "asm8086.a06-inc",
  topic: "asm8086.A06.inc",
  why: "Sayaçlar ve işaretçiler çoğu zaman birer birer ilerler. INC bunu kısa yazar ve elde bayrağını (CF) bozmaz; bu, çok baytlı hesaplarda önemlidir.",
  use: "Ziyaretçi saymak, bir dizide sonraki öğeye geçmek, döngü sayacını artırmak.",
  intro: [
    {
      heading: "INC hedef",
      paragraphs: [
        "INC (increment, bir artır) tek işlenen alır ve ona 1 ekler: INC CX, CX = CX + 1 demektir. İşlenen 8 ya da 16 bitlik bir yazmaç (ya da bellek) olabilir; sayı ya da segment yazmacı olamaz.",
        "INC; AF, OF, PF, SF ve ZF bayraklarını ADD gibi günceller, ama CF'ye dokunmaz. CF, kendisini en son değiştiren komuttan kaldığı gibi durur.",
      ],
      table: {
        head: ["Satır (AL = 0FFh, CF = 0)", "AL", "ZF", "CF"],
        rows: [
          ["INC AL", "0", "1", "0 (dokunulmadı)"],
          ["ADD AL, 1", "0", "1", "1"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AL = 0FFh ve CF = 0 iken INC AL sonrasında hangi bilgiyi ZF’den, hangisini CF’den okuyabilirsin? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AL, 0FEh", "INC AL", "INC AL", "MOV AL, 0FFh", "ADD AL, 1"],
    init: { AL: 0, CF: 0, ZF: 0 },
    show: ["AL", "CF", "ZF"],
    format: "hex",
    assumption: "Başlangıçta AL ve bayraklar 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AL = 0FEh.",
      "AL = 0FFh.",
      "0FFh + 1: AL = 0, ZF = 1. INC CF'ye dokunmadı, CF hâlâ 0.",
      "AL = 0FFh. MOV bayrakları değiştirmez.",
      "Aynı toplama ADD ile: AL = 0, ZF = 1 ve bu kez CF = 1.",
    ],
    expect: { AL: 0, CF: 1, ZF: 1 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "255 + 1 alt baytta 00h bırakır, ZF = 1. INC elde bayrağına yazmaz, CF = 0 kalır. Başlangıç CF = 1 olsaydı yine aynı 00h elde edilir ama CF = 1 kalırdı.",
      ],
    },
    {
      heading: "Neden CF'ye dokunmaz?",
      paragraphs: [
        "Çok baytlı sayılar (ör. 32 bit) parça parça toplanırken her parçanın eldesi CF'de bir sonraki toplamaya taşınır. Bu sırada bir sayaç ya da işaretçi artırılırsa CF bozulmamalıdır; INC bu yüzden CF'yi korur. Bu teknik Geniş aritmetik modülünde gelecek.",
        "INC 7Fh (ya da 7FFFh) artırılınca işaretli taşma olur: OF = 1.",
      ],
    },
  ],
  terms: [
    { tr: "Bir artırma", en: "increment (INC)", meaning: "Hedef = hedef + 1." },
    { tr: "Sayaç", en: "counter", meaning: "Sayılan şeyi tutan yazmaç." },
    {
      tr: "İşaretçi",
      en: "pointer",
      meaning: "Bellekteki bir yerin adresini tutan yazmaç.",
    },
  ],
  mistakes: [
    {
      mistake: "INC AX, 1 yazmak",
      why: "ADD AX, 1 biçimine benzetilir.",
      fix: "INC tek işlenen alır: INC AX.",
    },
    {
      mistake: "INC sonrası CF'nin taşmayı gösterdiğini sanmak",
      why: "ADD ile aynı sanılır.",
      fix: "INC CF'yi değiştirmez; taşmayı görmek için ZF'ye bak ya da ADD kullan.",
    },
    {
      mistake: "Sözcük dizisinde işaretçiyi 1 artırmak",
      why: '"Sonraki öğe" bir adım gibi düşünülür.',
      fix: "Bir sözcük 2 bayttır; sözcük dizisinde adres 2 artar.",
    },
  ],
  realWorld: [
    "Bir turnike her geçişte sayacı bir artırır; günün sonunda sayaç ziyaretçi sayısını verir.",
  ],
  exercises: [INC_EASY, INC_MEDIUM, INC_HARD],
  sources: [INC_TEXT, INC_FORM, FLAG_RULES],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_INC.id]: L_INC,
};
