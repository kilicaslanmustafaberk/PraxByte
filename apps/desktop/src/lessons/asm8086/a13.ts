/** A13 Genişletilmiş aritmetik: ADC/SBB, MUL/IMUL, DIV/IDIV/CBW/CWD. Özgün Türkçe anlatım. */
import { hex4, toSigned } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  type PredictField,
  pick,
} from "../types.ts";
import { choose, fields, finalValues, intel, mcq, mk } from "./common.ts";

const ADD_TEXT = intel(
  'Bölüm 2.7 "Addition", ADC, s. 2-35 (PDF s. 58): ADC iki işleneni toplar, CF = 1 ise bir ekler; 16 bitten uzun sayıları toplamak için kullanılır.',
);
const SUB_TEXT = intel(
  'Bölüm 2.7 "Subtraction", SBB, s. 2-36 (PDF s. 59): SBB kaynağı çıkarır, CF = 1 ise bir daha çıkarır; uzun sayıları çıkarmak için kullanılır.',
);
const ADC_TABLE = intel(
  "Bölüm 2.8, Tablo 2-21: ADC s. 2-52 (PDF s. 75), SBB s. 2-65 (PDF s. 88).",
);
const MUL_TEXT = intel(
  "Bölüm 2.7 \"Multiplication\", s. 2-36–2-37 (PDF s. 59–60): MUL işaretsiz, IMUL işaretli çarpar; bayt kaynakta AL ile çarpılır, sonuç AX'e; sözcükte AX ile, sonuç DX:AX'e. Üst yarı anlamlıysa CF = OF = 1; AF, PF, SF, ZF tanımsız.",
);
const MUL_TABLE = intel(
  "Bölüm 2.8, Tablo 2-21: IMUL s. 2-55 (PDF s. 78), MUL s. 2-61 (PDF s. 84). 8086'da ikisi de tek işlenenlidir.",
);
const DIV_TEXT = intel(
  "Bölüm 2.7 \"Division\", s. 2-37 (PDF s. 60): DIV/IDIV bayt kaynakta AX'i böler (bölüm AL, kalan AH); sözcükte DX:AX'i böler (bölüm AX, kalan DX). Bölüm sığmazsa ya da bölen 0 ise tip 0 kesmesi oluşur. IDIV sıfıra doğru keser, kalan bölünenin işaretini alır; bayt bölümü −127…+127, sözcük bölümü −32767…+32767 aralığındadır.",
);
const CBW_TEXT = intel(
  "Bölüm 2.7, CBW ve CWD, s. 2-38 (PDF s. 61): CBW AL'nin işaretini AH'ye, CWD AX'in işaretini DX'e yayar; bayrakları etkilemez.",
);
const DIV_TABLE = intel(
  "Bölüm 2.8, Tablo 2-21: CBW s. 2-52 (PDF s. 75), CWD ve DIV s. 2-54 (PDF s. 77), IDIV s. 2-55 (PDF s. 78).",
);

const ARITH = [
  "MOV",
  "ADD",
  "ADC",
  "SUB",
  "SBB",
  "INC",
  "DEC",
  "NEG",
  "CMP",
  "AND",
  "OR",
  "XOR",
  "MUL",
  "IMUL",
  "DIV",
  "IDIV",
  "CBW",
  "CWD",
  "JMP",
  "JE",
  "JNE",
  "JZ",
  "JNZ",
  "JCXZ",
];
const s16 = (v: number) => toSigned(v & 0xffff, 16);
/** İşaretli tahmin alanları: cevap işaretli değerdir. */
function sfields(code: string[], keys: string[]): PredictField[] {
  const v = finalValues(code, {}, keys);
  return keys.map((k) => ({
    key: k,
    label: k,
    answer: toSigned(v[k] ?? 0, /^[A-D][HL]$/.test(k) ? 8 : 16),
    format: "signed",
  }));
}
const oneOperand = (t: string[]) =>
  t.some((l) => /^I?(MUL|DIV) [^,]+,/.test(l))
    ? "8086'da MUL, IMUL, DIV ve IDIV tek işlenenlidir; öbür sayı AL/AX'te (ve DX'te) beklenir."
    : null;
const constOperand = (t: string[]) =>
  t.some((l) => /^I?(MUL|DIV) \d/.test(l))
    ? "Çarpan ya da bölen sabit olamaz: önce bir yazmaca koy."
    : null;

// ---------- ADC ve SBB ----------

const ADC_EASY = generator("adc-kolay", 1, "Kolay", [
  {
    name: "ADC ile elde",
    make(r, first) {
      const a = first ? 0xfff0 : int(r, 0, 0xffff);
      const b = first ? 0x0020 : int(r, 1, 0xffff);
      const c = first ? 3 : int(r, 0, 1000);
      const d = first ? 4 : int(r, 0, 1000);
      const carry = a + b > 0xffff ? 1 : 0;
      const code = [
        `MOV AX, ${hex4(a)}`,
        `ADD AX, ${hex4(b)}`,
        `MOV DX, ${c}`,
        `ADC DX, ${d}`,
      ];
      return {
        kind: "predict",
        title: "Elde nereye gider?",
        prompt: "Satırlardan sonra DX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["DX"], () => "dec"),
        traps: carry
          ? [
              {
                values: { DX: c + d },
                message: "ADD AX taşınca CF = 1 olur; ADC bu bir'i de ekler.",
              },
            ]
          : [
              {
                values: { DX: c + d + 1 },
                message: "Bu kez ADD taşmadı: CF = 0.",
              },
            ],
        hints: [
          `${hex4(a)} + ${hex4(b)} 16 bite sığıyor mu?`,
          "ADC = hedef + kaynak + CF.",
        ],
        solution: [
          `CF = ${carry}; DX = ${c} + ${d} + ${carry} = ${c + d + carry}.`,
        ],
      };
    },
  },
  {
    name: "SBB ile ödünç",
    make(r, first) {
      const a = first ? 0x0010 : int(r, 0, 0xffff);
      const b = first ? 0x0020 : int(r, 1, 0xffff);
      const c = first ? 9 : int(r, 2, 1000);
      const d = first ? 4 : int(r, 0, c - 1);
      const borrow = a < b ? 1 : 0;
      const code = [
        `MOV AX, ${hex4(a)}`,
        `SUB AX, ${hex4(b)}`,
        `MOV DX, ${c}`,
        `SBB DX, ${d}`,
      ];
      return {
        kind: "predict",
        title: "Ödünç nereye gider?",
        prompt: "Satırlardan sonra DX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["DX"], () => "dec"),
        traps: borrow
          ? [
              {
                values: { DX: c - d },
                message: "SUB AX ödünç aldı (CF = 1); SBB bir daha çıkarır.",
              },
            ]
          : [
              {
                values: { DX: c - d - 1 },
                message: "Bu kez ödünç yok: CF = 0.",
              },
            ],
        hints: [
          `${hex4(a)} − ${hex4(b)} ödünç gerektiriyor mu?`,
          "SBB = hedef − kaynak − CF.",
        ],
        solution: [
          `CF = ${borrow}; DX = ${c} − ${d} − ${borrow} = ${c - d - borrow}.`,
        ],
      };
    },
  },
  {
    name: "neden iki komut",
    make(r, first) {
      const bank = [
        {
          q: "DX:AX ile BX:CX'i toplarken ilk komut ne olmalı?",
          a: "ADD AX, CX",
          w: ["ADC AX, CX", "ADD DX, BX", "ADC DX, BX"],
          why: "Önce alt sözcükler, eldesiz (ADD); sonra üst sözcükler ADC ile.",
        },
        {
          q: "ADC DX, BX tam olarak neyi hesaplar?",
          a: "DX + BX + CF",
          w: ["DX + BX", "DX + BX + 1", "DX + CF"],
          why: "ADC eldeyi de ekler; CF 0 ise ADD ile aynıdır.",
        },
        {
          q: "SBB DX, BX tam olarak neyi hesaplar?",
          a: "DX − BX − CF",
          w: ["DX − BX", "DX − BX + CF", "BX − DX − CF"],
          why: "SBB ödüncü (CF) de çıkarır.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Çok sözcüklü sayılar",
        prompt: it.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Yanıt",
            it.a,
            it.w.map((w) => ({ text: w, why: it.why })),
          ),
        ],
        hints: ["Elde, alt sözcükten üst sözcüğe CF ile taşınır."],
        solution: [it.a],
      };
    },
  },
]);

const ADC_MEDIUM = generator("adc-orta", 1, "Orta", [
  {
    name: "32 bit toplam",
    make(r, first) {
      const x = first
        ? 0x0001fffe
        : int(r, 0, 0x7fff) * 0x10000 + int(r, 0, 0xffff);
      const y = first
        ? 0x00020003
        : int(r, 0, 0x7fff) * 0x10000 + int(r, 0, 0xffff);
      const hi = (n: number) => Math.floor(n / 0x10000);
      const lo = (n: number) => n % 0x10000;
      const code = [
        `MOV DX, ${hex4(hi(x))}`,
        `MOV AX, ${hex4(lo(x))}`,
        `MOV BX, ${hex4(hi(y))}`,
        `MOV CX, ${hex4(lo(y))}`,
        "ADD AX, CX",
        "ADC DX, BX",
      ];
      const carry = lo(x) + lo(y) > 0xffff ? 1 : 0;
      return {
        kind: "predict",
        title: "İki sözcükle toplama",
        prompt: "Satırlardan sonra DX ve AX kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["DX", "AX"], () => "hex"),
        traps: carry
          ? [
              {
                values: { DX: (hi(x) + hi(y)) & 0xffff },
                message: "AX toplamı taştı; ADC o eldeyi DX'e ekler.",
              },
            ]
          : [],
        hints: ["Önce AX + CX; taşıyor mu?", "Sonra DX + BX + CF."],
        solution: [
          `AX = ${hex4((lo(x) + lo(y)) & 0xffff)}, CF = ${carry}; DX = ${hex4((hi(x) + hi(y) + carry) & 0xffff)}.`,
        ],
      };
    },
  },
  {
    name: "32 bit fark",
    make(r, first) {
      const x = first
        ? 0x00050000
        : int(r, 0x100, 0x7fff) * 0x10000 + int(r, 0, 0xffff);
      const y = first
        ? 0x00010001
        : int(r, 0, 0xff) * 0x10000 + int(r, 0, 0xffff);
      const hi = (n: number) => Math.floor(n / 0x10000);
      const lo = (n: number) => n % 0x10000;
      const code = [
        `MOV DX, ${hex4(hi(x))}`,
        `MOV AX, ${hex4(lo(x))}`,
        `SUB AX, ${hex4(lo(y))}`,
        `SBB DX, ${hex4(hi(y))}`,
      ];
      const borrow = lo(x) < lo(y) ? 1 : 0;
      return {
        kind: "predict",
        title: "İki sözcükle çıkarma",
        prompt: "Satırlardan sonra DX ve AX kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["DX", "AX"], () => "hex"),
        traps: borrow
          ? [
              {
                values: { DX: hi(x) - hi(y) },
                message: "Alt sözcük ödünç aldı; SBB o bir'i DX'ten düşer.",
              },
            ]
          : [],
        hints: ["Önce alt sözcük: ödünç var mı?", "Sonra DX − sabit − CF."],
        solution: [
          `AX = ${hex4((lo(x) - lo(y)) & 0xffff)}, CF = ${borrow}; DX = ${hex4(hi(x) - hi(y) - borrow)}.`,
        ],
      };
    },
  },
  {
    name: "araya giren komut",
    make(r, first) {
      const a = first ? 0xffff : int(r, 0x8000, 0xffff);
      const b = first ? 2 : int(r, 0x10000 - a, 0xffff);
      const mid = first ? "CMP SI, 0" : pick(r, ["CMP SI, 0", "INC SI"]);
      const code = [
        "MOV SI, 5",
        "MOV DX, 10",
        `MOV AX, ${hex4(a)}`,
        `ADD AX, ${hex4(b)}`,
        mid,
        "ADC DX, 0",
      ];
      const cmp = mid.startsWith("CMP");
      return {
        kind: "predict",
        title: "Elde yolda kayboldu mu?",
        prompt: "ADD taşıyor (CF = 1). Satırlardan sonra DX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["DX"], () => "dec"),
        traps: cmp
          ? [
              {
                values: { DX: 11 },
                message:
                  "CMP SI, 0 bayrakları yeniden kurar: 5 − 0 ödünç almaz, CF = 0 olur.",
              },
            ]
          : [
              {
                values: { DX: 10 },
                message: "INC, CF dışındaki bayrakları değiştirir; CF korunur.",
              },
            ],
        hints: [
          "Aradaki komut CF'yi değiştiriyor mu?",
          cmp
            ? "CMP bir çıkarma gibi bütün bayrakları kurar."
            : "INC ve DEC CF'ye dokunmaz.",
        ],
        solution: [
          cmp
            ? "CMP CF'yi 0 yaptı: DX = 10 + 0 + 0 = 10. Elde kayboldu."
            : "INC CF'yi korudu: DX = 10 + 0 + 1 = 11.",
        ],
      };
    },
  },
]);

const ADC_HARD = generator("adc-zor", 1, "Zor", [
  {
    name: "32 bit topla",
    make(r, first) {
      const cases = [
        [0x0000, 0xffff, 0x0000, 0x0001],
        [0x1234, 0x8000, 0x0001, 0x8000],
        [
          int(r, 0, 0x7fff),
          int(r, 0, 0xffff),
          int(r, 0, 0x7fff),
          int(r, 0, 0xffff),
        ],
      ];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) cases.unshift(cases.pop() as (typeof cases)[number]);
      const c0 = cases[0] as (typeof cases)[number];
      return {
        kind: "write",
        title: "DX:AX += BX:CX",
        prompt:
          "DX:AX ve BX:CX iki 32 bitlik sayı (önce üst sözcük). Toplamı DX:AX'e yaz. İki satır.",
        init: { DX: c0[0], AX: c0[1], BX: c0[2], CX: c0[3], CF: 1 },
        code: ["", ""],
        blanks: [0, 1],
        answer: ["ADD AX, CX", "ADC DX, BX"],
        allowed: ARITH,
        tests: cases.map(([dx, ax, bx, cx]) => {
          const s =
            ((dx as number) * 0x10000 +
              (ax as number) +
              (bx as number) * 0x10000 +
              (cx as number)) %
            0x100000000;
          return {
            init: { DX: dx, AX: ax, BX: bx, CX: cx, CF: 1 },
            expect: { DX: Math.floor(s / 0x10000), AX: s % 0x10000 },
          };
        }),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/DX/.test(t[0] ?? ""))
            return "Önce alt sözcükler (AX, CX): elde onlardan çıkar.";
          if (/^ADC /.test(t[0] ?? ""))
            return "İlk adımda önceki komuttan kalan CF katılmamalı: alt sözcükler ADD ile.";
          if (t[1] === "ADD DX, BX")
            return "AX toplamından çıkan elde CF'de; onu ekleyen komut ADC.";
          return null;
        },
        hints: ["Alt sözcükler eldesiz.", "Üst sözcükler elde ile."],
        solution: [
          "ADD AX, CX",
          "ADC DX, BX",
          "Önce düşük sözcükler toplanır. Taşan bit CF’de bekler. ADC üst iki sözcüğe bu biti de ekler.",
        ],
      };
    },
  },
  {
    name: "32 bit çıkar",
    make(r, first) {
      const cases = [
        [0x0001, 0x0000, 0x0000, 0x0001],
        [0x5000, 0x1234, 0x1000, 0x4321],
        [
          int(r, 0x8000, 0xffff),
          int(r, 0, 0xffff),
          int(r, 0, 0x7fff),
          int(r, 0, 0xffff),
        ],
      ];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) cases.unshift(cases.pop() as (typeof cases)[number]);
      const c0 = cases[0] as (typeof cases)[number];
      return {
        kind: "write",
        title: "DX:AX −= BX:CX",
        prompt:
          "DX:AX'ten BX:CX'i çıkar (32 bit, önce üst sözcük); sonuç DX:AX'te. İki satır.",
        init: { DX: c0[0], AX: c0[1], BX: c0[2], CX: c0[3], CF: 1 },
        code: ["", ""],
        blanks: [0, 1],
        answer: ["SUB AX, CX", "SBB DX, BX"],
        allowed: ARITH,
        tests: cases.map(([dx, ax, bx, cx]) => {
          const s =
            ((dx as number) * 0x10000 +
              (ax as number) -
              (bx as number) * 0x10000 -
              (cx as number) +
              0x100000000) %
            0x100000000;
          return {
            init: { DX: dx, AX: ax, BX: bx, CX: cx, CF: 1 },
            expect: { DX: Math.floor(s / 0x10000), AX: s % 0x10000 },
          };
        }),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/DX/.test(t[0] ?? ""))
            return "Önce alt sözcükler: ödünç onlardan doğar.";
          if (/^SBB /.test(t[0] ?? ""))
            return "İlk adımda önceki komuttan kalan CF katılmamalı: alt sözcükler SUB ile.";
          if (t[1] === "SUB DX, BX")
            return "Alt sözcüğün aldığı ödünç CF'de; onu da düşen komut SBB.";
          if (t.some((l) => /^ADC /.test(l)))
            return "ADC toplar; çıkarmanın elde ile biçimi SBB.";
          return null;
        },
        hints: ["SUB, sonra SBB."],
        solution: [
          "SUB AX, CX",
          "SBB DX, BX",
          "Alt sözcükte ödünç gerekirse SUB, CF’yi 1 yapar. SBB üst sözcükten hem BX’i hem ödüncü çıkarır.",
        ],
      };
    },
  },
  {
    name: "bellekte sayaç",
    make(r, first) {
      const rnd: [number, number] = [int(r, 0, 0xffff), int(r, 0, 0xfffe)];
      const vals: [number, number][] = [
        ...(first ? [] : [rnd]),
        [0xffff, 0x0012],
        [0x0005, 0x0000],
        [0xffff, 0xffff],
        ...(first ? [rnd] : []),
      ];
      const code = (lo: number, hi: number) => [
        "",
        "",
        `sayac dw ${hex4(lo)}, ${hex4(hi)}`,
      ];
      return {
        kind: "write",
        title: "32 bitlik sayacı artır",
        prompt:
          "sayac 32 bitlik bir sayı: alt sözcük [sayac], üst sözcük [sayac+2]. Sayacı 1 artır. İki satır.",
        init: {},
        code: code(...(vals[0] as [number, number])),
        blanks: [0, 1],
        answer: ["ADD word [sayac], 1", "ADC word [sayac+2], 0"],
        allowed: ARITH,
        tests: vals.map(([lo, hi]) => {
          const n = (hi * 0x10000 + lo + 1) % 0x100000000;
          return {
            init: { CF: 1 },
            code: code(lo, hi),
            expect: {
              [mk("w", 0x200)]: n % 0x10000,
              [mk("w", 0x202)]: Math.floor(n / 0x10000),
            },
          };
        }),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^INC /.test(l)))
            return "INC, CF'yi değiştirmez; elde üretmesi için ADD ..., 1 kullan.";
          if (t.some((l) => /\[SAYAC\+2\], 1$/.test(l)))
            return "Üst sözcüğe yalnız elde eklenir: ADC ..., 0.";
          if (t.some((l) => /^(ADD|ADC) \[/.test(l)))
            return "Belleğe sabit eklerken boyut belirt: word [..].";
          return null;
        },
        hints: [
          "Alt sözcüğe 1 ekle; taşarsa elde CF'de.",
          "Üst sözcüğe 0 + elde ekle.",
        ],
        solution: [
          "ADD word [sayac], 1",
          "ADC word [sayac+2], 0",
          "Küçük uçlu düzen: alt sözcük önce (A10).",
        ],
      };
    },
  },
]);

export const L_ADC: LessonContent = {
  id: "asm8086.a13-adc-sbb",
  topic: "asm8086.A13.adc-sbb",
  why: "8086'nın yazmaçları 16 bit: 65535'ten büyük sayılar iki sözcükle tutulur. Bunları toplamak ve çıkarmak için alt sözcükten üst sözcüğe elde taşımak gerekir.",
  use: "32 bitlik sayaçlar, dosya boyutları, saat tıkları, büyük para tutarları.",
  intro: [
    {
      heading: "Eldeyle toplama, ödünçle çıkarma",
      paragraphs: [
        "ADC (add with carry) hedef + kaynak + CF hesaplar; SBB (subtract with borrow) hedef − kaynak − CF. A04'te gördüğün gibi CF, işaretsiz toplamda taşan bit, çıkarmada ödünçtür.",
        "32 bitlik bir sayı iki yazmaçta tutulur: DX:AX yazımında DX üst, AX alt sözcüktür. Önce alt sözcükler ADD (ya da SUB) ile işlenir; çıkan elde CF'de bekler; sonra üst sözcükler ADC (ya da SBB) ile işlenir.",
      ],
      table: {
        head: ["Adım", "Toplama", "Çıkarma"],
        rows: [
          ["1. alt sözcükler", "ADD AX, CX", "SUB AX, CX"],
          ["2. üst sözcükler + CF", "ADC DX, BX", "SBB DX, BX"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "0002h:0000h çiftinden 1 çıkar. Alt ve üst sözcük nasıl değişir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV DX, 0001h", "MOV AX, 0FFFFh", "ADD AX, 1", "ADC DX, 0"],
    init: { AX: 0, DX: 0 },
    show: ["DX", "AX", "CF"],
    format: "hex",
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "Üst sözcük 0001h.",
      "Alt sözcük FFFFh: DX:AX = 0001FFFFh.",
      "AX taştı: AX = 0, CF = 1.",
      "DX = 1 + 0 + 1 = 2: DX:AX = 00020000h.",
    ],
    expect: { DX: 2, AX: 0, CF: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Alt sözcük 0000h − 1 = FFFFh, ödünç CF = 1. Üstte SBB ile 0002h − 0 − 1 = 0001h. Sonuç 0001h:FFFFh. Araya CF’yi değiştiren bir komut koyarsan ödünç kaybolur.",
      ],
    },
    {
      heading: "Elde yolda kaybolmasın",
      paragraphs: [
        "ADD ile ADC arasına CF'yi değiştiren bir komut (CMP, ADD, SUB, AND …) koyarsan elde kaybolur. MOV, INC, DEC ve LOOP CF'ye dokunmaz; bu yüzden döngülerde dizinleri INC ile ilerletmek güvenlidir.",
        "Daha uzun sayılar için zincir sürer: ADD, ADC, ADC … Her ADC bir önceki adımın eldesini alır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Elde ile toplama",
      en: "add with carry (ADC)",
      meaning: "Hedef + kaynak + CF.",
    },
    {
      tr: "Ödünç ile çıkarma",
      en: "subtract with borrow (SBB)",
      meaning: "Hedef − kaynak − CF.",
    },
    {
      tr: "Çift sözcük",
      en: "doubleword",
      meaning: "32 bit; DX:AX gibi iki sözcükte tutulur.",
    },
  ],
  mistakes: [
    {
      mistake: "Üst sözcükleri de ADD ile toplamak",
      why: "Alt sözcüğün eldesi kaybolur.",
      fix: "Alt sözcükleri ADD ile, üst sözcükleri ADC ile topla. ADC, bekleyen eldeyi de ekler.",
    },
    {
      mistake: "Önce üst sözcüğü işlemek",
      why: "Sayı soldan okunduğu için üstten başlanır; oysa elde henüz oluşmamıştır.",
      fix: "Kâğıtta toplar gibi alttan başla: önce alt sözcük, sonra üst sözcük.",
    },
    {
      mistake: "32 bitlik sayıyı INC ile artırmak",
      why: "INC, CF'yi değiştirmez; üst sözcüğe elde geçmez.",
      fix: "Alt sözcüğe ADD ile 1, ardından üst sözcüğe ADC ile 0 ekle.",
    },
  ],
  realWorld: [
    "Bilgisayar saatinin günlük tık sayacı 32 bittir; her tıkta alt sözcüğe 1, üst sözcüğe elde eklenir.",
  ],
  exercises: [ADC_EASY, ADC_MEDIUM, ADC_HARD],
  sources: [ADD_TEXT, SUB_TEXT, ADC_TABLE],
};

// ---------- MUL ve IMUL ----------

const MUL_EASY = generator("carpma-kolay", 1, "Kolay", [
  {
    name: "bayt çarpımı",
    make(r, first) {
      const x = first ? 200 : int(r, 2, 255);
      const y = first ? 3 : int(r, 2, 255);
      const code = [`MOV AL, ${x}`, `MOV BL, ${y}`, "MUL BL"];
      const p = x * y;
      return {
        kind: "predict",
        title: "AL × BL",
        prompt: "Satırlardan sonra AX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["AX"], () => "dec"),
        traps:
          p > 255
            ? [
                {
                  values: { AX: p & 0xff },
                  message:
                    "Bayt çarpımı AX'in tamamına yazılır: üst bayt AH'de.",
                },
              ]
            : [],
        hints: ["Sonuç 16 bitlik AX'e sığar (en çok 255 × 255)."],
        solution: [`${x} × ${y} = ${p}: AH = ${p >> 8}, AL = ${p & 0xff}.`],
      };
    },
  },
  {
    name: "sonucun yeri",
    make(r, first) {
      const bank = [
        {
          q: "MUL BX komutundan sonra çarpım nerededir?",
          a: "DX:AX",
          w: ["AX", "BX", "AX:BX"],
          why: "Sözcük çarpımı 32 bit olabilir: üst yarı DX, alt yarı AX.",
        },
        {
          q: "MUL BL komutundan sonra çarpım nerededir?",
          a: "AX",
          w: ["AL", "BL", "DX:AX"],
          why: "Bayt çarpımı 16 bittir: AX (AH:AL).",
        },
        {
          q: "MUL CX hangi sayıyı CX ile çarpar?",
          a: "AX",
          w: ["DX", "CX", "BX"],
          why: "Öbür çarpan örtüktür: sözcükte AX, baytta AL.",
        },
        {
          q: "Hangisi 8086'da geçerlidir?",
          a: "MUL BX",
          w: ["MUL AX, BX", "MUL 10", "IMUL AX, BX, 3"],
          why: "8086'da MUL/IMUL tek işlenenlidir ve işlenen sabit olamaz.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Çarpım nereye gider?",
        prompt: it.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Yanıt",
            it.a,
            it.w.map((w) => ({ text: w, why: it.why })),
          ),
        ],
        hints: ["Bayt: AL × kaynak → AX. Sözcük: AX × kaynak → DX:AX."],
        solution: [it.a],
      };
    },
  },
  {
    name: "CF ve OF",
    make(r, first) {
      const x = first ? 20 : int(r, 2, 120);
      const y = first ? 13 : int(r, 2, 120);
      const code = [`MOV AL, ${x}`, `MOV CL, ${y}`, "MUL CL"];
      const big = x * y > 255 ? 1 : 0;
      return {
        kind: "predict",
        title: "Üst yarı dolu mu?",
        prompt: "Satırlardan sonra AH (onluk) ve CF ne olur?",
        code,
        fields: fields(code, {}, ["AH", "CF"], (k) =>
          k === "CF" ? "flag" : "dec",
        ),
        traps: [
          {
            values: { CF: big ? 0 : 1 },
            message: "MUL'da CF = OF = 1, ancak üst yarı (AH) sıfır değilse.",
          },
        ],
        hints: [`${x} × ${y} = ${x * y}; 255'i aşıyor mu?`],
        solution: [`${x * y}: AH = ${(x * y) >> 8}, CF = ${big}.`],
      };
    },
  },
]);

const MUL_MEDIUM = generator("carpma-orta", 1, "Orta", [
  {
    name: "sözcük çarpımı",
    make(r, first) {
      const x = first ? 1000 : int(r, 300, 65535);
      const y = first ? 1000 : int(r, 300, 65535);
      const code = [`MOV AX, ${x}`, `MOV BX, ${y}`, "MUL BX"];
      const p = x * y;
      return {
        kind: "predict",
        title: "AX × BX",
        prompt: "Satırlardan sonra DX ve AX kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["DX", "AX"], () => "hex"),
        traps: [
          {
            values: { DX: 0 },
            message: "Çarpım 16 bite sığmıyor: üst yarısı DX'te.",
          },
        ],
        hints: [
          `${x} × ${y} = ${p}.`,
          "Onaltılığa çevir; üst 4 basamak DX, alt 4 basamak AX.",
        ],
        solution: [
          `${p} = ${hex4(Math.floor(p / 0x10000))}:${hex4(p % 0x10000)} → DX = ${hex4(Math.floor(p / 0x10000))}, AX = ${hex4(p % 0x10000)}.`,
        ],
      };
    },
  },
  {
    name: "IMUL ve MUL",
    make(r, first) {
      const a = first ? 4 : int(r, 1, 100);
      const b = first ? 3 : int(r, 2, 100);
      const op = first ? "IMUL" : pick(r, ["IMUL", "MUL"]);
      const code = [`MOV AL, ${-a}`, `MOV BL, ${b}`, `${op} BL`];
      const imul = -a * b;
      const mul = ((256 - a) * b) & 0xffff;
      return {
        kind: "predict",
        title: "Negatif çarpan",
        prompt: "Satırlardan sonra AX işaretli olarak kaç olur?",
        code,
        fields: sfields(code, ["AX"]),
        traps: [
          op === "IMUL"
            ? {
                values: { AX: s16(mul) },
                message:
                  "IMUL işaretli çarpar: AL'deki bayt negatif sayı olarak alınır.",
              }
            : {
                values: { AX: imul },
                message: `MUL işaretsiz çarpar: AL = ${256 - a} sayılır.`,
              },
        ],
        hints: [
          `AL = ${-a} = ${256 - a} (işaretsiz).`,
          op === "IMUL"
            ? "IMUL işareti hesaba katar."
            : "MUL baytı işaretsiz okur.",
        ],
        solution: [
          op === "IMUL"
            ? `${-a} × ${b} = ${imul}.`
            : `${256 - a} × ${b} = ${mul}; işaretli okunursa ${s16(mul)}.`,
        ],
      };
    },
  },
  {
    name: "DX bozulur",
    make(r, first) {
      const d = first ? 1234 : int(r, 1, 30000);
      const x = first ? 50 : int(r, 2, 200);
      const y = first ? 40 : int(r, 2, 200);
      const code = [`MOV DX, ${d}`, `MOV AX, ${x}`, `MOV BX, ${y}`, "MUL BX"];
      return {
        kind: "predict",
        title: "DX'teki değer ne oldu?",
        prompt: "Satırlardan sonra DX ve AX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["DX", "AX"], () => "dec"),
        traps: [
          {
            values: { DX: d },
            message:
              "Sözcük MUL, DX'e her zaman çarpımın üst yarısını yazar; sığsa bile DX = 0 olur.",
          },
        ],
        hints: ["Sözcük çarpımı DX:AX'e yazılır."],
        solution: [
          `${x} × ${y} = ${x * y} sığıyor: AX = ${x * y}, DX = 0. Eski DX (${d}) silindi.`,
        ],
      };
    },
  },
]);

const MUL_HARD = generator("carpma-zor", 1, "Zor", [
  {
    name: "alan",
    make(r, first) {
      const cases = [
        [20, 13],
        [255, 255],
        [int(r, 1, 255), int(r, 1, 255)],
      ];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) cases.unshift(cases.pop() as (typeof cases)[number]);
      const c0 = cases[0] as (typeof cases)[number];
      return {
        kind: "write",
        title: "Dikdörtgenin alanı",
        prompt:
          "BL eni, BH boyu tutuyor (bayt, işaretsiz). Alanı AX'e yaz; BX değişmesin. İki satır.",
        init: { BX: ((c0[1] as number) << 8) | (c0[0] as number), AX: 0x7777 },
        code: ["", ""],
        blanks: [0, 1],
        answer: ["MOV AL, BL", "MUL BH"],
        allowed: ARITH,
        tests: cases.map(([w, h]) => ({
          init: { BX: ((h as number) << 8) | (w as number), AX: 0x7777 },
          expect: {
            AX: (w as number) * (h as number),
            BX: ((h as number) << 8) | (w as number),
          },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          return (
            oneOperand(t) ??
            constOperand(t) ??
            (t.some((l) => /^IMUL/.test(l))
              ? "Boyutlar işaretsiz: 255 gibi değerler IMUL'da negatif sayılır."
              : null) ??
            (!t.some((l) => /^MOV AL/.test(l))
              ? "Bayt MUL öbür çarpanı AL'den alır; önce AL'yi hazırla."
              : null)
          );
        },
        hints: ["Çarpanlardan biri AL'de olmalı.", "Öbürü MUL'un işleneni."],
        solution: [
          "MOV AL, BL",
          "MUL BH",
          "Bayt çarpımının örtük girdisi AL’dir. Eni buraya kopyala. BH ile çarpınca alan AX’e sığar ve BX yalnız okunur.",
        ],
      };
    },
  },
  {
    name: "işaretli çarp",
    make(r, first) {
      const cases = [
        [-4, 3],
        [-100, -2],
        [100, 2],
        [int(r, -128, 127), int(r, -128, 127)],
      ];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) cases.unshift(cases.pop() as (typeof cases)[number]);
      const c0 = cases[0] as (typeof cases)[number];
      return {
        kind: "write",
        title: "İşaretli baytları çarp",
        prompt:
          "AL ve CL işaretli baytlar. AX = AL × CL olsun (işaretli). Tek satır.",
        init: { AX: (c0[0] as number) & 0xff, CX: (c0[1] as number) & 0xff },
        code: [""],
        blanks: [0],
        answer: ["IMUL CL"],
        allowed: ARITH,
        tests: cases.map(([a, c]) => ({
          init: { AX: (a as number) & 0xff, CX: (c as number) & 0xff },
          expect: { AX: ((a as number) * (c as number)) & 0xffff },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "MUL CL")
            return "MUL negatif baytı büyük bir pozitif sayı sanar.";
          if (t[0] === "IMUL CX" || t[0] === "MUL CX")
            return "Bayt çarpımı için işlenen bayt olmalı (CL); CX ile AX × CX yapılır.";
          return oneOperand(t);
        },
        hints: ["İşaretli çarpma komutu."],
        solution: ["IMUL CL"],
      };
    },
  },
  {
    name: "sabitle çarp",
    make(r) {
      const k = pick(r, [10, 100, 1000]);
      const cases = [7, 6553, 65535, int(r, 0, 65535)];
      return {
        kind: "write",
        title: `${k} ile çarp`,
        prompt: `AX işaretsiz bir sayı. DX:AX = AX × ${k} olsun. BX'i yardımcı olarak kullanabilirsin. İki satır.`,
        init: {},
        code: ["", ""],
        blanks: [0, 1],
        answer: [`MOV BX, ${k}`, "MUL BX"],
        allowed: ARITH,
        tests: cases.map((v) => {
          const p = v * k;
          return {
            init: { AX: v, DX: 0x5555 },
            expect: { DX: Math.floor(p / 0x10000), AX: p % 0x10000 },
          };
        }),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^MOV BL, /.test(l)))
            return "Bayt işlenenle MUL yalnız AL'yi çarpar; AX'in tamamı için sözcük yazmaç gerekir.";
          return constOperand(t) ?? oneOperand(t);
        },
        hints: ["Sabit önce bir yazmaca.", "Sözcük MUL sonucu DX:AX'e yazar."],
        solution: [`MOV BX, ${k}`, "MUL BX"],
      };
    },
  },
]);

export const L_CARPMA: LessonContent = {
  id: "asm8086.a13-carpma",
  topic: "asm8086.A13.carpma",
  why: "Kaydırma yalnız 2'nin kuvvetleriyle çarpar. Herhangi iki sayıyı çarpmak için 8086'nın MUL ve IMUL komutları vardır; sonuç iki kat genişlikte oluşur.",
  use: "Alan, fiyat × adet, dizi öğesinin adresi (indis × öğe boyu), birim dönüşümleri.",
  intro: [
    {
      heading: "Tek işlenen, örtük çarpan",
      paragraphs: [
        "MUL (multiply) işaretsiz, IMUL (integer multiply) işaretli çarpar. 8086'da tek işlenenleri vardır: öbür çarpan her zaman akümülatördedir (bayt işlemde AL, sözcükte AX). İşlenen yazmaç ya da bellek olabilir, sabit olamaz.",
        "Sonuç iki kat geniştir: bayt × bayt → AX; sözcük × sözcük → DX:AX. Sözcük çarpımında DX her zaman yeniden yazılır.",
      ],
      table: {
        head: ["Komut", "Çarpılan", "Sonuç"],
        rows: [
          ["MUL BL", "AL × BL", "AX"],
          ["MUL BX", "AX × BX", "DX:AX"],
          ["IMUL CL", "AL × CL (işaretli)", "AX"],
          ["MUL byte [x]", "AL × [x]", "AX"],
        ],
      },
    },
    {
      heading: "Bayraklar",
      paragraphs: [
        "Üst yarı (AH ya da DX) anlamlıysa CF = OF = 1 olur: MUL'da üst yarı sıfır değilse, IMUL'da üst yarı alt yarının işaretle genişletilmiş hâli değilse. AF, PF, SF ve ZF tanımsızdır; çarpımdan sonra ZF'ye güvenme.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AL = 200 ve BL = 3. MUL BL sonrası 600 hangi yazmaçlara dağılır? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, 1000",
      "MOV BX, 1000",
      "MUL BX",
      "MOV AL, -4",
      "MOV CL, 3",
      "IMUL CL",
    ],
    init: { AX: 0, BX: 0, CX: 0, DX: 0 },
    show: ["DX", "AX", "CF"],
    format: "hex",
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AX = 03E8h (1000).",
      "BX = 1000.",
      "1 000 000 = 000F4240h: DX = 000Fh, AX = 4240h, CF = 1.",
      "AL = FCh (−4).",
      "CL = 3.",
      "−12 = FFF4h: AX'e yazıldı; AH alt yarının işaretle genişletilmiş hâli, CF = 0. DX değişmedi.",
    ],
    expect: { DX: 0x000f, AX: 0xfff4, CF: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "200 × 3 = 600 = 2 × 256 + 88. AX = 0258h, AH = 02h ve AL = 58h. Üst bayt sıfır olmadığı için CF = OF = 1. ZF’ye güvenme. Sözcük çarpımında aynı ayrım DX:AX üzerinde yapılır.",
      ],
    },
    {
      heading: "Neden 8086'da tek işlenen?",
      paragraphs: [
        "IMUL AX, BX, 3 gibi çok işlenenli biçimler sonraki işlemcilerde geldi; 8086'da yoktur ve CPU 8086 ile derlenmez.",
        "Çarpma kaydırmadan çok daha yavaştır: Tablo 2-21'de sözcük MUL yazmaçla 118–133 saat vuruşu sürerken SHL yazmaç, 1 yalnız 2 vuruştur. Bu yüzden 2'nin kuvvetleri için kaydırma tercih edilir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Biriktirici",
      en: "accumulator",
      meaning: "Çarpma ve bölmede örtük kullanılan AL/AX.",
    },
    {
      tr: "Örtük işlenen",
      en: "implicit operand",
      meaning: "Komutta yazılmayan ama kullanılan yazmaç.",
    },
    {
      tr: "İşaretli genişletme",
      en: "sign extension",
      meaning: "İşaret bitinin üst yarıya kopyalanması.",
    },
  ],
  mistakes: [
    {
      mistake: "MUL AX, BX yazmak",
      why: "ADD ve SUB iki işlenen aldığı için aynısı beklenir; 8086'da MUL tek işlenen alır.",
      fix: "Çarpanlardan birini AX'e koy, ötekini komuta yaz: MUL BX. Sonuç DX:AX'te oluşur.",
    },
    {
      mistake: "MUL 10 yazmak",
      why: "ADD AX, 10 yazılabildiği için sanılır; MUL sabit işlenen kabul etmez.",
      fix: "Sabiti önce yazmaca al: MOV BX, 10, sonra MUL BX.",
    },
    {
      mistake: "MUL'dan sonra DX'teki değeri kullanmak",
      why: "Komutta DX yazmadığı için değişmediği sanılır; sözcük çarpımı DX'e de yazar.",
      fix: "DX'te gereken bir değer varsa çarpımdan önce başka yazmaca ya da yığına sakla.",
    },
    {
      mistake: "Negatif sayıyı MUL ile çarpmak",
      why: "MUL baytı işaretsiz okur: −1 yerine 255 ile çarpar.",
      fix: "İşaretli sayılarda IMUL kullan.",
    },
  ],
  realWorld: [
    "Bir dizinin i. kaydının adresi i × kayıt boyu ile hesaplanır; kayıt boyu 2'nin kuvveti değilse MUL gerekir.",
  ],
  exercises: [MUL_EASY, MUL_MEDIUM, MUL_HARD],
  sources: [MUL_TEXT, MUL_TABLE],
};

// ---------- DIV, IDIV, CBW, CWD ----------

const DIV_EASY = generator("bolme-kolay", 1, "Kolay", [
  {
    name: "bayt bölme",
    make(r, first) {
      const d = first ? 5 : int(r, 2, 50);
      const q = first ? 3 : int(r, 1, 255);
      const m = first ? 2 : int(r, 0, d - 1);
      const n = q * d + m;
      const code = [`MOV AX, ${n}`, `MOV BL, ${d}`, "DIV BL"];
      return {
        kind: "predict",
        title: "AX ÷ BL",
        prompt: "Satırlardan sonra AL ve AH kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["AL", "AH"], () => "dec"),
        traps:
          q !== m
            ? [
                {
                  values: { AL: m, AH: q },
                  message: "Bölüm AL'ye, kalan AH'ye yazılır.",
                },
              ]
            : [],
        hints: [`${n} = ${d} × ? + ?`],
        solution: [`${n} ÷ ${d} = ${q}, kalan ${m}: AL = ${q}, AH = ${m}.`],
      };
    },
  },
  {
    name: "sözcük bölme",
    make(r, first) {
      const d = first ? 7 : int(r, 2, 1000);
      const n = first ? 1000 : int(r, d, 65535);
      const code = ["MOV DX, 0", `MOV AX, ${n}`, `MOV BX, ${d}`, "DIV BX"];
      const q = Math.floor(n / d);
      const m = n % d;
      return {
        kind: "predict",
        title: "DX:AX ÷ BX",
        prompt: "Satırlardan sonra AX ve DX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["AX", "DX"], () => "dec"),
        traps:
          q !== m
            ? [
                {
                  values: { AX: m, DX: q },
                  message: "Bölüm AX'e, kalan DX'e yazılır.",
                },
              ]
            : [],
        hints: ["Bölünen DX:AX; DX = 0 olduğu için AX'in kendisi."],
        solution: [`${n} ÷ ${d} = ${q}, kalan ${m}.`],
      };
    },
  },
  {
    name: "bölme hatası",
    make(r, first) {
      const bank = [
        {
          q: "AX = 1000, BL = 2 iken DIV BL ne olur?",
          a: "Bölme hatası: bölüm 500, AL'ye sığmaz (tip 0 kesmesi)",
          w: ["AL = 500", "AL = 244 (500 − 256)", "AX = 500"],
          why: "Bayt bölmede bölüm AL'ye, en çok 255 sığar.",
        },
        {
          q: "BL = 0 iken DIV BL ne olur?",
          a: "Bölme hatası (tip 0 kesmesi)",
          w: ["AL = 0", "AL = 255", "Hiçbir şey olmaz"],
          why: "Sıfıra bölme her zaman bölme hatasıdır.",
        },
        {
          q: "DIV BX'ten önce DX neden hazırlanmalı?",
          a: "DX, bölünenin üst yarısıdır",
          w: [
            "Kalan oraya yazılacağı için silinmeli",
            "DIV DX'i bölen olarak kullanır",
            "Gerek yoktur",
          ],
          why: "Sözcük bölmede bölünen DX:AX'tir; DX'te kalan eski değer bölüneni büyütür.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Ne zaman bölünemez?",
        prompt: it.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Yanıt",
            it.a,
            it.w.map((w) => ({ text: w, why: it.why })),
          ),
        ],
        hints: ["Bölüm hedef yazmaca sığmalı ve bölen sıfır olmamalı."],
        solution: [it.a],
      };
    },
  },
]);

const DIV_MEDIUM = generator("bolme-orta", 1, "Orta", [
  {
    name: "IDIV ve kalan",
    make(r, first) {
      const n = first ? 17 : int(r, 3, 127);
      const d = first ? 5 : int(r, 2, 12);
      const code = [`MOV AL, ${-n}`, "CBW", `MOV BL, ${d}`, "IDIV BL"];
      const q = -Math.floor(n / d);
      const m = -(n % d);
      const fq = Math.floor(-n / d);
      return {
        kind: "predict",
        title: "Negatifi böl",
        prompt:
          "Satırlardan sonra AL (bölüm) ve AH (kalan) işaretli olarak ne olur?",
        code,
        fields: sfields(code, ["AL", "AH"]),
        traps:
          fq !== q
            ? [
                {
                  values: { AL: fq, AH: -n - fq * d },
                  message:
                    "IDIV sıfıra doğru keser (−3,4 → −3); kalan bölünenin işaretini alır.",
                },
              ]
            : [],
        hints: [
          `${-n} ÷ ${d} = ${(-n / d).toFixed(2).replace(".", ",")}.`,
          "Kesirli kısım atılır (sıfıra doğru).",
        ],
        solution: [`Bölüm ${q}, kalan ${m}: ${q} × ${d} + (${m}) = ${-n}.`],
      };
    },
  },
  {
    name: "CBW unutulursa",
    make(r, first) {
      const n = first ? 20 : int(r, 10, 100);
      const d = first ? 4 : int(r, 3, 9);
      const code = ["MOV AH, 0", `MOV AL, ${-n}`, `MOV BL, ${d}`, "IDIV BL"];
      const wrongQ = Math.trunc(-n / d);
      return {
        kind: "predict",
        title: "AH sıfır kaldı",
        prompt: "Satırlardan sonra AL (bölüm) işaretli olarak kaç olur?",
        code,
        fields: sfields(code, ["AL"]),
        traps: [
          {
            values: { AL: wrongQ },
            message: `AH = 0 olduğu için bölünen AX = ${256 - n} (pozitif) sayılır. CBW olsaydı ${-n} olurdu.`,
          },
        ],
        hints: [
          `AX = 00h:${(256 - n).toString(16).toUpperCase().padStart(2, "0")}h = ${256 - n}.`,
          "Bayt IDIV bölüneni AX'in tamamından alır.",
        ],
        solution: [
          `AX = ${256 - n}; ${256 - n} ÷ ${d} = ${Math.trunc((256 - n) / d)}. Doğrusu: CBW ile AX = ${-n}, bölüm ${wrongQ}.`,
        ],
      };
    },
  },
  {
    name: "CWD",
    make(r, first) {
      const n = first ? 1000 : int(r, 1, 30000);
      const neg = first ? true : pick(r, [true, true, false]);
      const v = neg ? -n : n;
      const d = first ? 7 : int(r, 2, 300);
      const code = [`MOV AX, ${v}`, "CWD", `MOV BX, ${d}`, "IDIV BX"];
      const q = Math.trunc(v / d);
      return {
        kind: "predict",
        title: "Sözcüğü genişlet ve böl",
        prompt:
          "Satırlardan sonra AX (bölüm) ve DX (kalan) işaretli olarak ne olur?",
        code,
        fields: sfields(code, ["AX", "DX"]),
        traps:
          neg && Math.floor(v / d) !== q
            ? [
                {
                  values: {
                    AX: Math.floor(v / d),
                    DX: v - Math.floor(v / d) * d,
                  },
                  message:
                    "IDIV sıfıra doğru keser; kalanın işareti bölünenle aynıdır.",
                },
              ]
            : [],
        hints: [
          neg ? "CWD: AX negatif, DX = FFFFh." : "CWD: AX pozitif, DX = 0.",
          "Bölümü sıfıra doğru kes.",
        ],
        solution: [`${v} ÷ ${d}: bölüm ${q}, kalan ${v - q * d}.`],
      };
    },
  },
]);

const DIV_HARD = generator("bolme-zor", 1, "Zor", [
  {
    name: "güvenli ortalama",
    make(r, first) {
      const cases = [
        [100, 4],
        [65535, 1],
        [7, 0],
        [int(r, 0, 65535), int(r, 1, 300)],
      ];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) cases.unshift(cases.pop() as (typeof cases)[number]);
      const c0 = cases[0] as (typeof cases)[number];
      return {
        kind: "write",
        title: "Sıfıra bölme olmasın",
        prompt:
          "AX toplam, CX adet (işaretsiz); DX'te rastgele bir değer olabilir. AX = toplam ÷ adet olsun; adet 0 ise AX = 0. İlk iki satırı yaz: 1) CX = 0 ise sifir'a atla, 2) bölüneni hazırla.",
        init: { AX: c0[0] as number, CX: c0[1] as number, DX: 0x1234 },
        code: ["", "", "DIV CX", "JMP son", "sifir:", "MOV AX, 0", "son:"],
        blanks: [0, 1],
        answer: ["JCXZ sifir", "MOV DX, 0"],
        allowed: ARITH,
        tests: cases.map(([s, c]) => ({
          init: { AX: s, CX: c, DX: 0x1234 },
          expect: { AX: c ? Math.floor((s as number) / (c as number)) : 0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (!t.some((l) => /^(JCXZ|JZ|JE) SIFIR$/.test(l)))
            return "Bölmeden önce CX = 0 durumunu ayır; tek komutla sınayan atlama A09'da vardı.";
          if (!t.some((l) => /^(MOV DX, 0|XOR DX, DX|SUB DX, DX)$/.test(l)))
            return "DX bölünenin üst yarısı: içindeki eski değer bölümü taşırır. Önce sıfırla.";
          return null;
        },
        hints: [
          "JCXZ, CX = 0 ise atlar.",
          "Sözcük DIV bölüneni DX:AX'ten alır.",
        ],
        solution: [
          "JCXZ sifir",
          "MOV DX, 0",
          "XOR DX, DX da olur. JCXZ bayraklara değil CX'e baktığı için iki satırın sırası değişebilir.",
        ],
      };
    },
  },
  {
    name: "işaretli böl",
    make(r, first) {
      const cases = [
        [-1000, 7],
        [1000, -7],
        [-5, 2],
        [int(r, -32000, 32000), pick(r, [3, -9, 100, -250])],
      ];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) cases.unshift(cases.pop() as (typeof cases)[number]);
      const c0 = cases[0] as (typeof cases)[number];
      return {
        kind: "write",
        title: "AX ÷ BX (işaretli)",
        prompt:
          "AX ve BX işaretli sözcükler. AX = AX ÷ BX (bölüm), DX = kalan olsun. İki satır.",
        init: {
          AX: (c0[0] as number) & 0xffff,
          BX: (c0[1] as number) & 0xffff,
          DX: 0x4321,
        },
        code: ["", ""],
        blanks: [0, 1],
        answer: ["CWD", "IDIV BX"],
        allowed: ARITH,
        tests: cases.map(([a, b]) => {
          const q = Math.trunc((a as number) / (b as number));
          return {
            init: {
              AX: (a as number) & 0xffff,
              BX: (b as number) & 0xffff,
              DX: 0x4321,
            },
            expect: {
              AX: q & 0xffff,
              DX: ((a as number) - q * (b as number)) & 0xffff,
            },
          };
        }),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^DIV /.test(l))) return "Sayılar işaretli: IDIV.";
          if (t.some((l) => /^(MOV DX, 0|XOR DX, DX)$/.test(l)))
            return "Negatif bölünende DX = FFFFh olmalı; işareti DX'e yayan komut CWD.";
          if (t.includes("CBW"))
            return "CBW AL'yi AX'e genişletir; AX'i DX:AX'e genişleten CWD.";
          return (
            oneOperand(t) ??
            (t.includes("CWD")
              ? null
              : "Önce DX'i hazırla: AX'in işaretini DX'e yayan komut CWD.")
          );
        },
        hints: ["Önce AX'in işaretini DX'e yay.", "Sonra işaretli böl."],
        solution: ["CWD", "IDIV BX"],
      };
    },
  },
  {
    name: "son basamak",
    make(r, first) {
      const cases = [1234, 9, 65535, int(r, 0, 65535)];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) cases.unshift(cases.pop() as (typeof cases)[number]);
      const c0 = cases[0] as number;
      return {
        kind: "write",
        title: "Onluk basamaklara ayır",
        prompt:
          "AX işaretsiz bir sayı. AX = sayı ÷ 10, DX = son onluk basamak olsun. DX'te rastgele değer olabilir. Üç satır.",
        init: { AX: c0, DX: 0x0bad },
        code: ["", "", ""],
        blanks: [0, 1, 2],
        answer: ["MOV DX, 0", "MOV BX, 10", "DIV BX"],
        allowed: ARITH,
        tests: cases.map((v) => ({
          init: { AX: v, DX: 0x0bad },
          expect: { AX: Math.floor(v / 10), DX: v % 10 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          const c = constOperand(t) ?? oneOperand(t);
          if (c) return c;
          if (t.some((l) => /^MOV BL, 10$/.test(l)))
            return "Bayt bölmede bölüm AL'ye sığmalı; 65535 ÷ 10 sığmaz. Sözcük bölen kullan.";
          if (!t.some((l) => /^(MOV DX, 0|XOR DX, DX|SUB DX, DX)$/.test(l)))
            return "DX bölünenin üst yarısı; önce sıfırla.";
          return null;
        },
        hints: ["Bölen 10 bir yazmaçta.", "Kalan, son basamaktır."],
        solution: [
          "MOV DX, 0",
          "MOV BX, 10",
          "DIV BX",
          "Bu adım döngüde tekrarlanınca sayı basamaklarına ayrılır.",
        ],
      };
    },
  },
]);

export const L_BOLME: LessonContent = {
  id: "asm8086.a13-bolme",
  topic: "asm8086.A13.bolme",
  why: "Bölme hem bölüm hem kalan verir: ortalama, birim dönüşümü ve sayıyı onluk basamaklara ayırma bununla yapılır. Bölüneni yanlış hazırlamak ya da sıfıra bölmek programı durdurur.",
  use: "Ortalama, saniyeyi dakikaya çevirme, sayıyı ekrana yazdırmak için basamaklarına ayırma.",
  intro: [
    {
      heading: "Bölünen iki kat geniş",
      paragraphs: [
        "DIV (divide) işaretsiz, IDIV (integer divide) işaretli böler; tek işlenen bölendir. Bayt bölende bölünen AX'tir: bölüm AL'ye, kalan AH'ye. Sözcük bölende bölünen DX:AX'tir: bölüm AX'e, kalan DX'e.",
        "Yalnız AX’teki 16 bitlik sayıyı sözcük bölenle böleceksen önce DX’i hazırla. İşaretsiz sayı için DX = 0 yap. DX:AX zaten 32 bitlik bölüneni taşıyorsa üst yarıyı silme. AX’teki işaretli sayı için CWD (convert word to doubleword) AX'in işaretini DX'e yayar. Bayt IDIV öncesi CBW (convert byte to word) AL'nin işaretini AH'ye yayar. İkisi de bayrağa dokunmaz.",
      ],
      table: {
        head: ["Bölen", "Bölünen", "Bölüm", "Kalan", "Hazırlık"],
        rows: [
          ["bayt (DIV BL)", "AX", "AL", "AH", "MOV AH, 0 ya da CBW"],
          ["sözcük (DIV BX)", "DX:AX", "AX", "DX", "MOV DX, 0 ya da CWD"],
        ],
      },
    },
    {
      heading: "Bölme hatası",
      paragraphs: [
        "Bölen sıfırsa ya da bölüm hedefe sığmazsa (bayt DIV'de 255'ten büyük) işlemci bölmeyi yapmaz, tip 0 kesmesi (divide error interrupt) oluşturur: normal akış kesilir. Kesmeler ileride işlenecek; şimdilik kural: bölmeden önce bölenin sıfır olmadığını ve bölümün sığacağını güvenceye al.",
        "IDIV sonucu sıfıra doğru keser (−17 ÷ 5 = −3, kalan −2). 8086 belgesine göre bayt IDIV'de bölüm −127…+127, sözcükte −32767…+32767 aralığında olmalı; −128 ya da −32768 de bölme hatası verir.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AX = 0258h ve BL = 7. DIV BL sonrası AX kaçtır? Bölen BX olsaydı ne değişirdi? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, 17",
      "MOV BL, 5",
      "DIV BL",
      "MOV AL, -17",
      "CBW",
      "IDIV BL",
    ],
    init: { AX: 0, BX: 0 },
    show: ["AX", "AL", "AH"],
    format: "hex",
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AX = 17.",
      "BL = 5.",
      "17 ÷ 5: AL = 3 (bölüm), AH = 2 (kalan).",
      "AL = EFh (−17); AH hâlâ 02h: AX = 02EFh, bölünen yanlış olurdu.",
      "CBW: AL negatif, AH = FFh; AX = FFEFh = −17.",
      "−17 ÷ 5: AL = FDh (−3), AH = FEh (−2).",
    ],
    expect: { AX: 0xfefd },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "600 = 7 × 85 + 5. Bayt bölenle AL = 55h bölüm, AH = 05h kalan, AX = 0555h. Aynı 600 sayısını DX:AX = 0000h:0258h ve BX = 7 ile bölersen AX = 0055h, DX = 0005h. DIV ve IDIV sonrasında altı durum bayrağı tanımsızdır.",
      ],
    },
    {
      heading: "SAR ile fark",
      paragraphs: [
        "A12'de SAR'ın −5'i 2'ye bölünce −3 verdiğini gördün; IDIV −5 ÷ 2 = −2 verir. SAR aşağı, IDIV sıfıra doğru yuvarlar. Intel kılavuzu bu farkı SAR açıklamasında belirtir.",
        "Bölme en yavaş komutlardandır: Tablo 2-21'de sözcük DIV yazmaçla 144–162 saat vuruşudur.",
      ],
    },
  ],
  terms: [
    { tr: "Bölünen", en: "dividend", meaning: "Bölünen sayı: AX ya da DX:AX." },
    { tr: "Bölen", en: "divisor", meaning: "Komutun işleneni." },
    {
      tr: "Bölüm / kalan",
      en: "quotient / remainder",
      meaning: "AL/AH ya da AX/DX.",
    },
    {
      tr: "Bölme hatası",
      en: "divide error (type 0 interrupt)",
      meaning: "Sıfıra bölme ya da sığmayan bölümde oluşan kesme.",
    },
  ],
  mistakes: [
    {
      mistake: "DIV BX'ten önce DX'i sıfırlamamak",
      why: "DX'teki eski değer bölüneni büyütür; çoğu zaman bölme hatası.",
      fix: "MOV DX, 0 (işaretli için CWD).",
    },
    {
      mistake: "İşaretli bölmede DX = 0 yapmak",
      why: "İşaretsiz bölmedeki hazırlık alışkanlıkla yinelenir; negatif bölünen büyük bir pozitif olur.",
      fix: "IDIV'den önce CWD yaz. CWD, AX'in işaretini DX'e yayar.",
    },
    {
      mistake: "Bölüm ile kalanın yerini karıştırmak",
      why: "Bölüm alt yarıda (AL/AX), kalan üst yarıda (AH/DX).",
      fix: "Kısa bir örnekle denetle: 17 / 5 bayt bölmesinde AL = 3 (bölüm), AH = 2 (kalan) olur.",
    },
    {
      mistake: "Bölenin sıfır olabileceğini unutmak",
      why: "Denemelerde bölen hep dolu verilir. Sıfıra bölmede işlemci INT 0 üretir ve programın akışı kesilir.",
      fix: "Bölmeden önce sına: CMP BX, 0 ve JE ile bölmeyi atla.",
    },
  ],
  realWorld: [
    "Bir sayıyı ekrana yazdırmak için sayı tekrar tekrar 10'a bölünür; her kalan bir basamaktır (sağdan sola).",
  ],
  exercises: [DIV_EASY, DIV_MEDIUM, DIV_HARD],
  sources: [DIV_TEXT, CBW_TEXT, DIV_TABLE],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_ADC.id]: L_ADC,
  [L_CARPMA.id]: L_CARPMA,
  [L_BOLME.id]: L_BOLME,
};
