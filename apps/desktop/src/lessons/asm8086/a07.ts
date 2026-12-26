/** A07 Bir azaltma: DEC ve sıfır geçişi; A03–A07 birleşik uygulaması. Özgün Türkçe anlatım. */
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

const DEC_TEXT = intel(
  'Bölüm 2.7 "Subtraction", DEC, s. 2-36 (PDF s. 59): DEC hedeften bir çıkarır; işlenen bayt ya da sözcüktür. AF, OF, PF, SF ve ZF güncellenir; CF etkilenmez.',
);
const DEC_FORM = intel(
  "Bölüm 2.8, Tablo 2-21, DEC, s. 2-54 (PDF s. 77): tek işlenen (16 bitlik yazmaç, 8 bitlik yazmaç ya da bellek).",
);

const flagOrHex = (k: string): FieldFormat => (/F$/.test(k) ? "flag" : "hex");
const WORDS = [...GENERAL, "SI", "DI"] as const;

const DEC_EASY = generator("kolay-dec-anlam", 1, "Kolay", [
  {
    name: "sayaç bitti mi",
    make(r, first) {
      const a = first ? "CX" : pick(r, [...GENERAL, ...BYTES]);
      const v = first ? 1 : pick(r, [1, 1, 2, int(r, 3, 50)]);
      return {
        kind: "choice",
        title: "Sayaç bitti mi?",
        prompt: `${a} = ${v}. DEC ${a} sonrası ZF kaç olur?`,
        code: [`DEC ${a}`],
        questions: [
          mcq(r, "a", "ZF", v === 1 ? "1" : "0", [
            {
              text: v === 1 ? "0" : "1",
              why: "ZF, DEC'in sonucu tam 0 olduğunda 1 olur; sonucu bulup yeniden bak.",
            },
          ]),
        ],
        hints: [`${v} − 1 = ?`],
        solution: [`${v} − 1 = ${v - 1}: ZF = ${v === 1 ? 1 : 0}.`],
      };
    },
  },
  {
    name: "sıfırın altı",
    make(r, first) {
      const w = first ? true : r() < 0.5;
      const a = w ? pick(r, GENERAL) : pick(r, BYTES);
      const reg = first ? "CX" : a;
      const top = w ? "0FFFFh" : "0FFh";
      return {
        kind: "choice",
        title: "Sıfırdan bir eksik",
        prompt: `${reg} = 0. DEC ${reg} sonrası:`,
        code: [],
        questions: [
          mcq(r, "v", reg, top, [
            { text: "0", why: "DEC 0'da durmaz; sonuç en üstten devam eder." },
            {
              text: "−1 yazılamaz, hata olur",
              why: "İşlemci hata vermez; −1 ikiye tümleyen olarak saklanır.",
            },
          ]),
          mcq(r, "cf", "CF", "Değişmez", [
            {
              text: "1 olur",
              why: "DEC elde/ödünç bayrağına (CF) dokunmaz; ödünç SUB'da CF'ye yazılır.",
            },
            {
              text: "0 olur",
              why: "DEC CF'yi ne 1 ne 0 yapar; önceki değer kalır.",
            },
          ]),
        ],
        hints: [
          "0 − 1 işlemi ikiye tümleyende −1 verir.",
          "DEC ile SUB … , 1 arasındaki tek fark CF'dedir.",
        ],
        solution: [
          `0 − 1 = −1 = ${top}. ZF = 0, SF = 1; CF önceki değerinde kalır.`,
        ],
      };
    },
  },
  {
    name: "DEC mi SUB mu",
    make(r, first) {
      const bank = [
        {
          q: "Sayaç 1 azalsın; önceki çıkarmanın ödüncü CF'de bekliyor ve korunmalı.",
          a: "DEC",
          why: "SUB … , 1 CF'yi yeniden hesaplar; bekleyen ödünç kaybolur.",
        },
        {
          q: "Sayaç 0'dan 1 azaltılırsa bunu CF'de görmek istiyorsun.",
          a: "SUB … , 1",
          why: "DEC CF'yi değiştirmez; sıfırın altına inişi CF'ye yazmaz.",
        },
        {
          q: "Sayacın 0'a indiğini ZF ile anlamak istiyorsun; CF önemli değil.",
          a: "İkisi de",
          why: "İki komut da ZF'yi günceller.",
        },
      ];
      const it = first ? (bank[0] as (typeof bank)[number]) : pick(r, bank);
      const opts = ["DEC", "SUB … , 1", "İkisi de"].filter((o) => o !== it.a);
      return {
        kind: "choice",
        title: "DEC mi, SUB mu?",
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
]);

const DEC_MEDIUM = generator("orta-dec-izle", 1, "Orta", [
  {
    name: "geri sayım",
    make(r, first) {
      const a = first ? "CX" : pick(r, WORDS);
      const k = first ? 3 : int(r, 2, 4);
      const x = first ? 3 : pick(r, [k, k, int(r, k + 1, 500)]);
      const code = [
        `MOV ${a}, ${x}`,
        ...Array.from({ length: k }, () => `DEC ${a}`),
      ];
      const keys = [a, "ZF"];
      return {
        kind: "predict",
        title: "Geri sayımı izle",
        prompt: `Satırlardan sonra ${a} ve ZF ne olur?`,
        code,
        fields: fields(code, {}, keys),
        traps: [
          {
            values: { ZF: x === k ? 0 : 1 },
            message: "ZF yalnız son DEC'in sonucuna bakar: sonuç tam 0 mı?",
          },
        ],
        hints: [
          "Her DEC satırında 1 çıkar.",
          "ZF son sonucun 0 olup olmadığını söyler.",
        ],
        solution: traceText(code, {}, keys),
      };
    },
  },
  {
    name: "sıfırın altına",
    make(r, first) {
      const h = first ? "BL" : pick(r, BYTES);
      const pre = first ? 1 : int(r, 0, 1);
      const code = [
        `MOV ${h}, ${pre}`,
        `SUB ${h}, ${pre + 1}`,
        `MOV ${h}, 0`,
        `DEC ${h}`,
      ];
      const keys = [h, "CF", "ZF", "SF"];
      return {
        kind: "predict",
        title: "Ödünç beklerken DEC",
        prompt: `Satırlardan sonra ${h}, CF, ZF ve SF ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrHex),
        traps: [
          {
            values: { CF: 0 },
            message:
              "DEC CF'yi değiştirmez; CF, SUB satırının ödüncüyle kaldı.",
          },
        ],
        hints: ["CF'yi en son hangi satır değiştirdi?", "0 − 1 = 0FFh."],
        solution: [
          ...traceText(code, {}, keys),
          "DEC sonucu 0FFh yaptı ama CF'ye dokunmadı.",
        ],
      };
    },
  },
  {
    name: "işaretli sınır",
    make(r, first) {
      const w = first ? false : r() < 0.5;
      const reg = first ? "AL" : w ? pick(r, GENERAL) : pick(r, BYTES);
      const start = first
        ? 0x80
        : w
          ? pick(r, [0x8000, 0x8001, 0x0000])
          : pick(r, [0x80, 0x81, 0x00]);
      const code = [
        `MOV ${reg}, ${w ? hex4(start) : hex2(start)}`,
        `DEC ${reg}`,
      ];
      const keys = [reg, "OF", "SF"];
      const f = fields(code, {}, keys, flagOrHex);
      const of = f.find((e) => e.key === "OF")?.answer ?? 0;
      return {
        kind: "predict",
        title: "Sınırda azaltma",
        prompt: `Satırlardan sonra ${reg}, OF ve SF ne olur?`,
        code,
        fields: f,
        traps: [
          {
            values: { OF: 1 - of },
            message:
              "OF yalnız en küçük eksi sayı (80h ya da 8000h) azaltılınca 1 olur: sonuç pozitif en büyük sayıya döner.",
          },
        ],
        hints: ["Başlangıcı işaretli yaz.", "Sonuç işaretli aralıkta mı?"],
        solution: traceText(code, {}, keys),
      };
    },
  },
]);

const DEC_HARD = generator("zor-dec-yaz", 1, "Zor", [
  {
    name: "hak düş, CF koru",
    make(r, first) {
      const h = first ? "DL" : pick(r, BYTES);
      const i1 = { [h]: first ? 3 : int(r, 1, 9), CF: 1 };
      const i2 = { [h]: 0, CF: 0 };
      return {
        kind: "write",
        title: "Bir hak düş",
        prompt: `Bir oyunda kalan can ${ek(h, "de")} tutuluyor; CF başka bir hesabın sonucunu taşıyor. Bir can düş; CF değişmemeli.`,
        init: i1,
        code: [""],
        blanks: [0],
        answer: [`DEC ${h}`],
        allowed: ["DEC", "SUB"],
        tests: [
          { init: i1, expect: { [h]: (i1[h] as number) - 1, CF: 1 } },
          { init: i2, expect: { [h]: 0xff, CF: 0 } },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t.startsWith(`SUB ${h},`))
            return "SUB CF'yi yeniden hesaplar; korunması gereken değer bozulur.";
          return null;
        },
        hints: ["SUB ile DEC aynı sonucu yazar; fark CF'de."],
        solution: [
          `DEC ${h}`,
          `Sayaç bir azalmalı. SUB ödüncü CF’ye yazardı. DEC önceki CF’yi korur, sıfıra ulaşırsan ZF’yi 1 yapar.`,
        ],
      };
    },
  },
  {
    name: "bir birim taşı",
    make(r, first) {
      const [a, b] = (first ? ["AX", "BX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const i1 = {
        [a]: first ? 10 : int(r, 1, 900),
        [b]: first ? 4 : int(r, 0, 900),
        CF: 1,
      };
      const i2 = { [a]: 1, [b]: 0xffff, CF: 0 };
      const exp = (i: Record<string, number>) => ({
        [a]: ((i[a] as number) - 1) & 0xffff,
        [b]: ((i[b] as number) + 1) & 0xffff,
        CF: i.CF as number,
      });
      return {
        kind: "write",
        title: "Depodan rafa",
        prompt: `${a} depodaki, ${b} raftaki ürün sayısını tutuyor. Bir ürünü depodan rafa taşı (iki satır). CF değişmemeli.`,
        init: i1,
        code: ["", ""],
        blanks: [0, 1],
        answer: [`DEC ${a}`, `INC ${b}`],
        allowed: ["DEC", "INC", "ADD", "SUB"],
        tests: [
          { init: i1, expect: exp(i1) },
          { init: i2, expect: exp(i2) },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => l.startsWith("ADD") || l.startsWith("SUB")))
            return "ADD ve SUB CF'yi değiştirir; CF korunmalı.";
          if (t.includes(`INC ${a}`) || t.includes(`DEC ${b}`))
            return "Yön ters: depo azalmalı, raf artmalı.";
          return null;
        },
        hints: [
          "Bir sayı 1 azalır, öteki 1 artar.",
          "CF'ye dokunmayan komutları seç.",
        ],
        solution: [`DEC ${a}`, `INC ${b}`],
      };
    },
  },
  {
    name: "işaretçiyi geri al",
    make(r, first) {
      const p = first ? "DI" : pick(r, ["SI", "DI"]);
      const step = first ? 2 : pick(r, [1, 2]);
      const i1 = { [p]: first ? 300 : int(r, 10, 2000) };
      const i2 = { [p]: 2 };
      return {
        kind: "write",
        title: "Önceki öğeye dön",
        prompt: `${p} bir ${step === 2 ? "sözcük" : "bayt"} dizisinde geziniyor. Yalnız DEC ile bir önceki öğeye geri dön.`,
        init: i1,
        code: Array.from({ length: step }, () => ""),
        blanks: Array.from({ length: step }, (_, i) => i),
        answer: Array.from({ length: step }, () => `DEC ${p}`),
        allowed: ["DEC"],
        tests: [
          { init: i1, expect: { [p]: (i1[p] as number) - step } },
          { init: i2, expect: { [p]: 2 - step } },
        ],
        diagnose(lines) {
          const n = lines
            .map((l) => normalizeAsm(l))
            .filter((l) => l === `DEC ${p}`).length;
          if (step === 2 && n === 1)
            return "Bir sözcük 2 bayttır: önceki sözcüğe dönmek için adres 2 azalmalı.";
          return null;
        },
        hints: [`Bir ${step === 2 ? "sözcük" : "bayt"} kaç bayt?`],
        solution: [...Array.from({ length: step }, () => `DEC ${p}`)],
      };
    },
  },
]);

export const L_DEC: LessonContent = {
  id: "asm8086.a07-dec",
  topic: "asm8086.A07.dec",
  why: 'Geri sayan sayaçlar programların en sık kalıbıdır: "kalan iş" 1 azalır ve 0 olunca iş biter. DEC bunu yapar, ZF ile bitişi haber verir ve CF\'yi korur.',
  use: "Kalan deneme hakkı, geri sayım, bir dizide geriye doğru gezinme.",
  intro: [
    {
      heading: "DEC hedef",
      paragraphs: [
        "DEC (decrement, bir azalt) tek işlenen alır ve ondan 1 çıkarır: DEC CX, CX = CX − 1 demektir. İşlenen kuralları INC ile aynıdır.",
        "DEC; AF, OF, PF, SF ve ZF bayraklarını günceller, CF'ye dokunmaz. Sayaç 0'a indiğinde ZF = 1 olur; bu, \"iş bitti\" demektir.",
      ],
    },
    {
      heading: "Sıfır geçişi",
      paragraphs: [
        "0 iken DEC uygulanırsa sonuç 0'da durmaz: 8 bitte 0FFh, 16 bitte 0FFFFh olur (işaretli −1). Bu durumda ZF = 0, SF = 1 olur; CF değişmez. Geri sayımı tam 0'da durdurmak programın işidir.",
      ],
      table: {
        head: ["CX önce", "DEC CX sonra", "ZF", "SF"],
        rows: [
          ["2", "1", "0", "0"],
          ["1", "0", "1", "0"],
          ["0", "0FFFFh (−1)", "0", "1"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AL = 80h ve CF = 1 iken DEC AL ile SUB AL, 1 arasındaki fark nedir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV CX, 2", "DEC CX", "DEC CX", "DEC CX"],
    init: { CX: 0, ZF: 0, SF: 0, CF: 0 },
    show: ["CX", "ZF", "SF", "CF"],
    format: "hex",
    assumption: "Başlangıçta CX ve bayraklar 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "CX = 2.",
      "CX = 1. Sonuç sıfır değil.",
      "CX = 0: ZF = 1, sayaç bitti.",
      "0 − 1: CX = 0FFFFh, ZF = 0, SF = 1. CF hâlâ 0; DEC ona dokunmadı.",
    ],
    expect: { CX: 0xffff, ZF: 0, SF: 1, CF: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "İkisinde de 7Fh kalır. −128 − 1 sığmaz, OF = 1. DEC eski CF = 1 değerini taşır. SUB için 128’den 1 çıkarmak ödünç gerektirmez, CF = 0 olur.",
      ],
    },
    {
      heading: "İşaretli sınır",
      paragraphs: [
        "En küçük eksi sayı (80h = −128 ya da 8000h = −32.768) azaltılınca sonuç işaretli aralığa sığmaz: 7Fh (+127) ya da 7FFFh olur ve OF = 1.",
        "Sayaç ve 0 denetimini tek komutta birleştiren LOOP komutu Döngüler modülünde gelecek.",
      ],
    },
  ],
  terms: [
    { tr: "Bir azaltma", en: "decrement (DEC)", meaning: "Hedef = hedef − 1." },
    {
      tr: "Geri sayım",
      en: "countdown",
      meaning: "Sayacın her adımda 1 azalması.",
    },
    {
      tr: "Sıfır geçişi",
      en: "wrap below zero",
      meaning: "0'dan 1 azaltınca en büyük değere dönülmesi.",
    },
  ],
  mistakes: [
    {
      mistake: "0 iken DEC sonucunu 0 sanmak",
      why: "Sayacın eksiye inmeyeceği düşünülür.",
      fix: "0 − 1 = 0FFh/0FFFFh; geri sayımı ZF = 1 olunca durdur.",
    },
    {
      mistake: "DEC sonrası CF'yi ödünç sanmak",
      why: "0'dan 1 çıkaran SUB, CF'yi 1 yapar; DEC'in de aynısını yapacağı düşünülür.",
      fix: "DEC, CF'ye dokunmaz; bayrakta önceki komutun değeri kalır. Ödünç bilgisi gerekiyorsa SUB CX, 1 yaz.",
    },
    {
      mistake: "DEC CX, 1 yazmak",
      why: "SUB CX, 1 biçimine benzetilir.",
      fix: "DEC tek işlenen alır ve hep 1 azaltır: DEC CX. Başka bir sayı çıkaracaksan SUB kullan.",
    },
  ],
  realWorld: [
    "Bir mikrodalga fırın kalan saniyeyi her saniye bir azaltır; sayaç 0 olunca (ZF = 1) zil çalar.",
  ],
  exercises: [DEC_EASY, DEC_MEDIUM, DEC_HARD],
  sources: [DEC_TEXT, DEC_FORM, FLAG_RULES],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_DEC.id]: L_DEC,
};
