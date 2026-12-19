/** Birleşik uygulama: aktarım ve aritmetik (MOV, ADD, SUB, NEG, INC, DEC ve bayraklar). */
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

const flagOrDec = (k: string): FieldFormat => (/F$/.test(k) ? "flag" : "dec");
const flagOrHex = (k: string): FieldFormat => (/F$/.test(k) ? "flag" : "hex");

const B1_EASY = generator("birlesik-aa-izle", 1, "Kolay", [
  {
    name: "kasa",
    make(r, first) {
      const a = first ? "AX" : pick(r, GENERAL);
      const x = first ? 120 : int(r, 50, 900);
      const y = first ? 45 : int(r, 1, 400);
      const z = first ? 30 : int(r, 1, 300);
      const code = [
        `MOV ${a}, ${x}`,
        `ADD ${a}, ${y}`,
        `SUB ${a}, ${z}`,
        `DEC ${a}`,
      ];
      return {
        kind: "predict",
        title: "Kasa hesabı",
        prompt: `Kasada ${x} lira vardı; ${y} lira satış yapıldı, ${z} lira para üstü verildi, 1 lira bahşiş kutusuna kondu. Satırlardan sonra ${a} kaç olur?`,
        code,
        fields: fields(code, {}, [a]),
        traps: [
          {
            values: { [a]: (x + y - z) & 0xffff },
            message: "Son satırı unutma: DEC de 1 çıkarır.",
          },
        ],
        hints: ["Satır satır ilerle; her satır yalnız hedefi değiştirir."],
        solution: traceText(code, {}, [a]),
      };
    },
  },
  {
    name: "kopya ve katlama",
    make(r, first) {
      const [c, d] = (first ? ["CX", "DX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const n = first ? 6 : int(r, 2, 900);
      const code = [
        `MOV ${c}, ${n}`,
        `DEC ${c}`,
        `MOV ${d}, ${c}`,
        `ADD ${d}, ${d}`,
        `INC ${c}`,
      ];
      const keys = [c, d];
      return {
        kind: "predict",
        title: "Kopya ve katlama",
        prompt: `Satırlardan sonra ${c} ve ${d} kaç olur?`,
        code,
        fields: fields(code, {}, keys),
        traps: [
          {
            values: { [d]: 2 * n },
            message: `${d}, üçüncü satırda ${ek(c, "in")} o anki değerini (${n - 1}) kopyaladı.`,
          },
          {
            values: { [c]: n - 1 },
            message: "Son satırda INC sayacı yeniden 1 artırdı.",
          },
        ],
        hints: [
          "MOV o anki değeri kopyalar; sonradan kaynak değişse de kopya değişmez.",
        ],
        solution: traceText(code, {}, keys),
      };
    },
  },
  {
    name: "bayt hesabı",
    make(r, first) {
      const x = first ? 3 : int(r, 0, 60);
      const y = first ? 5 : int(r, x + 1, 120);
      const code = [`MOV AL, ${x}`, `SUB AL, ${y}`, `MOV AH, AL`, `NEG AL`];
      const keys = ["AX", "CF"];
      return {
        kind: "predict",
        title: "Fark ve eksisi",
        prompt: "Satırlardan sonra AX (onaltılık) ve CF ne olur?",
        code,
        fields: fields(code, {}, keys, flagOrHex),
        traps: [
          {
            values: { CF: 0 },
            message: "Son satır NEG: işlenen 0 değilse CF = 1.",
          },
        ],
        hints: [
          "AH, AL'nin NEG'den önceki kopyasıdır.",
          "AX = AH:AL; iki baytı yan yana yaz.",
        ],
        solution: [
          ...traceText(code, {}, ["AL", "AH", "CF"]),
          `AH = ${hex2((x - y) & 0xff)}, AL = ${hex2((y - x) & 0xff)} → AX = ${hex4((((x - y) & 0xff) << 8) | ((y - x) & 0xff))}.`,
        ],
      };
    },
  },
]);

const B1_MEDIUM = generator("birlesik-aa-bayrak", 1, "Orta", [
  {
    name: "CF'yi kim yazdı",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const v = first ? 0xf0 : int(r, 0xc0, 0xff);
      const add = first ? 0x20 : int(r, 0x100 - v, 0x60);
      const code = [
        `MOV ${h}, ${hex2(v)}`,
        `ADD ${h}, ${hex2(add)}`,
        `MOV ${h}, 0`,
        `INC ${h}`,
        `DEC ${h}`,
      ];
      const keys = [h, "CF", "ZF"];
      return {
        kind: "predict",
        title: "Bayrağı en son kim yazdı?",
        prompt: `Satırlardan sonra ${h}, CF ve ZF ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrDec),
        traps: [
          {
            values: { CF: 0 },
            message:
              "MOV, INC ve DEC CF'ye dokunmaz; CF, ADD satırından kaldı.",
          },
        ],
        hints: [
          "Her bayrak için onu en son değiştiren satırı bul.",
          "ZF'yi en son DEC yazdı.",
        ],
        solution: [
          ...traceText(code, {}, keys),
          "CF'yi yalnız ADD yazdı (1); ZF'yi en son DEC yazdı (sonuç 0 → 1).",
        ],
      };
    },
  },
  {
    name: "işaretli mi işaretsiz mi",
    make(r, first) {
      const h = first ? "BL" : pick(r, BYTES);
      const x = first ? 0x64 : int(r, 0x41, 0x7f);
      const y = first ? 0x32 : int(r, 0x41, 0x7f);
      const code = [`MOV ${h}, ${x}`, `ADD ${h}, ${y}`];
      return {
        kind: "choice",
        title: "Sonuç doğru mu?",
        prompt: `${h} = ${x}, ardından ADD ${h}, ${y}. Sonuç ${x + y} (${hex2(x + y)}).`,
        code,
        questions: [
          mcq(r, "u", "Sayılar işaretsizse sonuç doğru mu?", "Evet (CF = 0)", [
            {
              text: "Hayır (CF = 1)",
              why: "İşaretsiz 8 bit 255'e kadar tutar; toplam bu sınırın altında.",
            },
          ]),
          mcq(r, "s", "Sayılar işaretliyse sonuç doğru mu?", "Hayır (OF = 1)", [
            {
              text: "Evet (OF = 0)",
              why: "İşaretli 8 bit en çok +127 tutar; iki pozitifin toplamı bu sınırı aştı.",
            },
          ]),
        ],
        hints: [
          "Aynı bayt iki biçimde okunur: CF işaretsiz, OF işaretli yorum içindir.",
        ],
        solution: [
          `${x} + ${y} = ${x + y}: işaretsiz sığar (CF = 0); işaretli +127'yi aşar (OF = 1), bayt ${x + y - 256} olarak okunur.`,
        ],
      };
    },
  },
  {
    name: "geri sayımda ödünç",
    make(r, first) {
      const a = first ? "CX" : pick(r, GENERAL);
      const n = first ? 2 : int(r, 1, 3);
      const code = [`MOV ${a}, ${n}`, `SUB ${a}, ${n}`, `DEC ${a}`];
      const keys = [a, "CF", "ZF", "SF"];
      return {
        kind: "predict",
        title: "Sıfırdan sonra",
        prompt: `Satırlardan sonra ${a}, CF, ZF ve SF ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrHex),
        traps: [
          {
            values: { CF: 1 },
            message:
              "SUB sonucu tam 0 olduğu için ödünç yok (CF = 0). DEC ise CF'ye dokunmaz.",
          },
        ],
        hints: [
          `${n} − ${n} = 0 ödünç ister mi?`,
          "0 − 1 = 0FFFFh, ama bunu DEC yaptı.",
        ],
        solution: traceText(code, {}, keys),
      };
    },
  },
]);

const B1_HARD = generator("birlesik-aa-yaz", 1, "Zor", [
  {
    name: "bakiye",
    make(r, first) {
      const [a, b, c, d] = (
        first ? ["AX", "BX", "CX", "DX"] : pickDistinct(r, GENERAL, 4)
      ) as [string, string, string, string];
      const i1 = {
        [a]: first ? 500 : int(r, 100, 5000),
        [b]: first ? 250 : int(r, 1, 3000),
        [c]: first ? 120 : int(r, 1, 3000),
        [d]: 0,
      };
      const i2 = { [a]: 10, [b]: 20, [c]: 5, [d]: 777 };
      const exp = (i: Record<string, number>) => ({
        [d]: ((i[a] as number) + (i[b] as number) - (i[c] as number)) & 0xffff,
        [a]: i[a] as number,
        [b]: i[b] as number,
        [c]: i[c] as number,
      });
      return {
        kind: "write",
        title: "Ay sonu bakiyesi",
        prompt: `${a} ay başı bakiyeyi, ${b} gelirleri, ${c} giderleri tutuyor. Ay sonu bakiyesini (${a} + ${b} − ${c}) ${ek(d, "e")} yaz; öteki üç yazmaç değişmemeli.`,
        init: i1,
        code: ["", "", ""],
        blanks: [0, 1, 2],
        answer: [`MOV ${d}, ${a}`, `ADD ${d}, ${b}`, `SUB ${d}, ${c}`],
        allowed: ["MOV", "ADD", "SUB"],
        tests: [
          { init: i1, expect: exp(i1) },
          { init: i2, expect: exp(i2) },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (
            t.some((l) =>
              [a, b, c].some(
                (x) => l.startsWith(`ADD ${x},`) || l.startsWith(`SUB ${x},`),
              ),
            )
          )
            return "Kaynak yazmaçlardan biri hedef olmuş; o değer bozulur.";
          if (t.includes(`SUB ${d}, ${b}`) || t.includes(`ADD ${d}, ${c}`))
            return "Gelir eklenmeli, gider çıkarılmalı.";
          return null;
        },
        hints: [
          `Önce ay başı bakiyesini ${ek(d, "e")} kopyala.`,
          "Sonra geliri ekle, gideri çıkar.",
        ],
        solution: [
          `MOV ${d}, ${a}`,
          `ADD ${d}, ${b}`,
          `SUB ${d}, ${c}`,
          `İlk satır bakiyeyi kopyalar. İkinci satır geliri bu kopyaya ekler. Üçüncü satır gideri düşer. Yalnız ${d} hedef olduğundan girdiler korunur.`,
        ],
      };
    },
  },
  {
    name: "tek eksik çift",
    make(r, first) {
      const [a, c] = (first ? ["AX", "CX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const i1 = { [a]: first ? 8 : int(r, 1, 3000), [c]: 0 };
      const i2 = { [a]: 1, [c]: 99 };
      const exp = (i: Record<string, number>) => ({
        [c]: (2 * (i[a] as number) - 1) & 0xffff,
        [a]: i[a] as number,
      });
      return {
        kind: "write",
        title: "n'inci tek sayı",
        prompt: `${a} = n. ${ek(c, "e")} n'inci tek sayıyı (2n − 1) yaz. ${a} değişmemeli; çarpma komutu kullanma.`,
        init: i1,
        code: ["", "", ""],
        blanks: [0, 1, 2],
        answer: [`MOV ${c}, ${a}`, `ADD ${c}, ${a}`, `DEC ${c}`],
        allowed: ["MOV", "ADD", "SUB", "INC", "DEC"],
        tests: [
          { init: i1, expect: exp(i1) },
          { init: i2, expect: exp(i2) },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => new RegExp(`^(ADD|SUB|INC|DEC) ${a}\\b`).test(l)))
            return `${a} değişmemeli; hesabı ${c} üzerinde kur.`;
          if (t[0]?.startsWith(`ADD ${c},`))
            return `${ek(c, "in")} başlangıç değeri hesaba karışır; önce n'yi ${ek(c, "e")} kopyala.`;
          return null;
        },
        hints: [
          "2n = n + n.",
          `Önce n'yi ${ek(c, "e")} kopyala, sonra ikiye katla, sonra 1 çıkar.`,
        ],
        solution: [
          `MOV ${c}, ${a}`,
          `ADD ${c}, ${a}`,
          `DEC ${c}`,
          `SUB ${c}, 1 de olur.`,
        ],
      };
    },
  },
  {
    name: "sonraki segment",
    make(r, first) {
      const [s1, s2] = (
        first ? ["DS", "ES"] : pickDistinct(r, ["DS", "ES", "SS"], 2)
      ) as [string, string];
      const step = first ? 0x100 : pick(r, [0x100, 0x200, 0x1000]);
      const i1 = { [s1]: first ? 0x2000 : 0x100 * int(r, 0x10, 0x80), [s2]: 0 };
      const i2 = { [s1]: 0x5a00, [s2]: 0x1111 };
      return {
        kind: "write",
        title: "Bir sonraki bölge",
        prompt: `${ek(s2, "e")} ${ek(s1, "in")} ${hex4(step)} fazlasını yükle. ${s1} değişmemeli; ara yazmaç olarak AX kullan.`,
        init: i1,
        code: ["", "", ""],
        blanks: [0, 1, 2],
        answer: [`MOV AX, ${s1}`, `ADD AX, ${hex4(step)}`, `MOV ${s2}, AX`],
        allowed: ["MOV", "ADD", "INC"],
        tests: [
          {
            init: i1,
            expect: {
              [s2]: ((i1[s1] as number) + step) & 0xffff,
              [s1]: i1[s1] as number,
            },
          },
          {
            init: i2,
            expect: { [s2]: (0x5a00 + step) & 0xffff, [s1]: 0x5a00 },
          },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^ADD (DS|ES|SS|CS),/.test(l)))
            return "Segment yazmaçları toplamaya katılmaz; değeri önce genel bir yazmaca al.";
          if (t.some((l) => /^MOV (DS|ES|SS), (DS|ES|SS|CS)$/.test(l)))
            return "Segmentten segmente doğrudan MOV yok.";
          return null;
        },
        hints: [
          "Segment yazmacı ne toplanır ne doğrudan kopyalanır: genel yazmaçtan geçir.",
          "Oku → topla → yaz.",
        ],
        solution: [`MOV AX, ${s1}`, `ADD AX, ${hex4(step)}`, `MOV ${s2}, AX`],
      };
    },
  },
]);

export const L_B1: LessonContent = {
  id: "asm8086.birlesik-aktarim-aritmetik",
  topic: "asm8086.birlesik.aktarim-aritmetik",
  why: "Gerçek programlarda komutlar tek başına değil, birlikte kullanılır. Bu uygulamalar MOV, ADD, SUB, NEG, INC ve DEC'i bayraklarla birlikte bir arada sınar.",
  use: "Kasa ve bakiye hesabı, sayaçlar, segment yazmaçlarını hesaplanan değerlerle yükleme.",
  intro: [
    {
      heading: "Hangi komut neyi değiştirir?",
      paragraphs: [
        "Bir satır dizisinde bayrağın değerini bulmak için, o bayrağı en son değiştiren satırı bulmak gerekir. MOV hiçbir bayrağa dokunmaz; INC ve DEC CF'ye dokunmaz.",
      ],
      table: {
        head: ["Komut", "Ne yapar", "CF", "ZF, SF, OF, AF, PF"],
        rows: [
          ["MOV h, k", "h = k", "dokunmaz", "dokunmaz"],
          ["ADD h, k", "h = h + k", "elde", "günceller"],
          ["SUB h, k", "h = h − k", "ödünç", "günceller"],
          ["NEG h", "h = 0 − h", "h ≠ 0 ise 1", "günceller"],
          ["INC h", "h = h + 1", "dokunmaz", "günceller"],
          ["DEC h", "h = h − 1", "dokunmaz", "günceller"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AL = 0FEh. Önce 2 ekle, ardından bir azalt. Son CF ve ZF hangi satırdan gelir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AX, 10", "SUB AX, 10", "DEC AX", "INC AX", "ADD AX, 0FFFFh"],
    init: { AX: 0, CF: 0, ZF: 0 },
    show: ["AX", "CF", "ZF"],
    format: "hex",
    assumption: "Başlangıçta AX ve bayraklar 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AX = 10 (000Ah).",
      "10 − 10 = 0: ZF = 1, ödünç yok (CF = 0).",
      "0 − 1 = 0FFFFh: ZF = 0. DEC CF'ye dokunmadı.",
      "0FFFFh + 1 = 0: ZF = 1. INC CF'ye dokunmadı, CF hâlâ 0.",
      "0 + 0FFFFh = 0FFFFh: sığar, CF = 0, ZF = 0.",
    ],
    expect: { AX: 0xffff, CF: 0, ZF: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Toplam 100h, AL = 00h, CF = 1 ve ZF = 1. DEC sonucu 0FFh yapar ve ZF’yi 0’a indirir. CF’ye dokunmadığından son CF hâlâ toplamanın eldesidir.",
      ],
    },
    {
      heading: "Çalışma önerisi",
      paragraphs: [
        "Her satırdan sonra değişen yazmacı ve bayrakları bir tabloya yaz. Dokunulmayan bayrak bir önceki satırdan aynen kopyalanır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Birleşik uygulama",
      en: "combined exercise",
      meaning: "Birden çok modülün konusunu birlikte kullanan alıştırma.",
    },
    {
      tr: "Ara yazmaç",
      en: "intermediate register",
      meaning:
        "Doğrudan yapılamayan aktarımı geçirmek için kullanılan genel yazmaç.",
    },
  ],
  mistakes: [
    {
      mistake: "Bayrağı yalnız son satıra bakarak bulmak",
      why: "Son satırın her bayrağı değiştirdiği sanılır.",
      fix: "Her bayrak için onu en son değiştiren satırı bul.",
    },
    {
      mistake: "Kaynak yazmacı yanlışlıkla hedef yapmak",
      why: "Hesap kısa yazılmak istenir.",
      fix: "Korunması gereken değerler yalnız kaynak olmalı; sonucu ayrı bir yazmaçta kur.",
    },
  ],
  realWorld: [
    "Bir muhasebe programı her işlemde bakiyeyi günceller; yanlış yazmacın hedef olması bir hesabı sessizce bozar.",
  ],
  exercises: [B1_EASY, B1_MEDIUM, B1_HARD],
  sources: [
    FLAG_RULES,
    intel(
      "Bölüm 2.8, Tablo 2-21 (MOV s. 2-61, ADD s. 2-52, SUB s. 2-67, NEG s. 2-62, INC s. 2-55, DEC s. 2-54): işlenen biçimleri ve bayrak etkileri.",
    ),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_B1.id]: L_B1,
};
