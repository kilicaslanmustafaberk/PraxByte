/** Birleşik uygulama: bellek ve adresleme (segment:ofset, dizi erişimi, XLAT, döngü). */
import { hex2, hex4 } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import { choose, intel, mcq, memFields, mk } from "./common.ts";

const HEX = "0123456789ABCDEF";
const hex5 = (n: number) => {
  const d = n.toString(16).toUpperCase().padStart(5, "0");
  return `${/^[A-F]/.test(d) ? "0" : ""}${d}h`;
};
const ALLOWED = [
  "MOV",
  "ADD",
  "SUB",
  "INC",
  "DEC",
  "CMP",
  "LEA",
  "XCHG",
  "XLAT",
  "JMP",
  "JE",
  "JNE",
  "JA",
  "JAE",
  "JB",
  "JBE",
  "JG",
  "JGE",
  "JL",
  "JLE",
  "LOOP",
];

const B3_EASY = generator("birlesik-ba-kolay", 1, "Kolay", [
  {
    name: "öğenin fiziksel adresi",
    make(r, first) {
      const ds = first ? 0x1000 : int(r, 0x0100, 0xe000);
      const i = first ? 3 : int(r, 0, 9);
      const off = 0x200 + i * 2;
      const p = (ds << 4) + off;
      return {
        kind: "choice",
        title: "Öğe bellekte nerede?",
        prompt: `DS = ${hex4(ds)}. Sözcük dizisi DS:0200h'de başlıyor. ${i}. öğe (0'dan sayarak) hangi fiziksel adrestedir?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Fiziksel adres",
            hex5(p),
            [
              {
                text: hex5((ds << 4) + 0x200 + i),
                why: "Sözcük dizisinde öğe başına 2 bayt.",
              },
              {
                text: hex5((ds + off) & 0xfffff),
                why: "Segment 16 ile çarpılmadan ofsete eklenmez.",
              },
              {
                text: hex5(off),
                why: "Fiziksel adres için segment de eklenir.",
              },
            ].filter(
              (o, k, a) =>
                o.text !== hex5(p) &&
                a.findIndex((x) => x.text === o.text) === k,
            ),
          ),
        ],
        hints: ["Önce ofset: 0200h + 2i.", "Sonra DS × 16 + ofset."],
        solution: [
          `Ofset ${hex4(off)}; ${hex4(ds)} × 10h + ${hex4(off)} = ${hex5(p)}.`,
        ],
      };
    },
  },
  {
    name: "çevir ve yaz",
    make(r, first) {
      const d = first ? 12 : int(r, 0, 15);
      const i = first ? 1 : int(r, 0, 3);
      const code = [
        "LEA BX, [rakam]",
        `MOV AL, ${d}`,
        "XLAT",
        `MOV [metin+${i}], AL`,
        "rakam db '0123456789ABCDEF'",
        "metin db '....'",
      ];
      return {
        kind: "predict",
        title: "Çevir ve diziye yaz",
        prompt:
          "Program bitince metin dizisinin değişen baytı kaç olur? (onaltılık, ASCII) Veriler DS:0200h'den başlar, DS = 0; metin 0210h'de.",
        code,
        fields: memFields(code, {}, [mk("b", 0x210 + i)]),
        traps: [
          {
            values: { [mk("b", 0x210 + i)]: d },
            message: "XLAT AL'ye indisi değil tablodaki karakteri yazar.",
          },
        ],
        hints: ["rakam 16 bayt: metin 0200h + 16 = 0210h'de.", "'A' = 41h."],
        solution: [
          `'${HEX[d]}' = ${hex2(HEX.charCodeAt(d))}, ${hex4(0x210 + i)} adresine yazıldı.`,
        ],
      };
    },
  },
  {
    name: "DS değişince",
    make(r, first) {
      const bank = [
        {
          q: "MOV AX, 2000h / MOV DS, AX satırlarından sonra MOV BX, [0010h] hangi fiziksel adresten okur?",
          a: "20010h",
          w: ["00010h", "02010h", "20000h"],
          why: "Fiziksel = DS × 16 + ofset = 20000h + 0010h.",
        },
        {
          q: "DS'yi 1 artırınca [0200h] ile okunan bayt nereye kayar?",
          a: "16 bayt ileri",
          w: ["1 bayt ileri", "64 KB ileri", "Değişmez"],
          why: "Segmentteki 1, fiziksel adreste 16 bayttır.",
        },
        {
          q: "DS = 0 iken [0210h] ile DS = 1 iken [0200h] aynı baytı mı gösterir?",
          a: "Evet, ikisi de 00210h",
          w: ["Hayır", "Yalnız sözcük okunursa", "Yalnız BX ile"],
          why: "0 × 16 + 210h = 1 × 16 + 200h = 210h.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Segment ve değişken",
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
        hints: ["Fiziksel = segment × 16 + ofset."],
        solution: [it.a],
      };
    },
  },
]);

const B3_MEDIUM = generator("birlesik-ba-orta", 1, "Orta", [
  {
    name: "en büyük öğe",
    make(r, first) {
      const vals = first
        ? [12, 40, 7, 33, 25]
        : Array.from({ length: 5 }, () => int(r, 1, 999));
      const code = [
        "MOV SI, 0",
        "MOV CX, 5",
        "MOV AX, 0",
        "bak:",
        "CMP AX, [dizi+SI]",
        "JAE gec",
        "MOV AX, [dizi+SI]",
        "gec:",
        "ADD SI, 2",
        "LOOP bak",
        `dizi dw ${vals.join(", ")}`,
      ];
      return {
        kind: "predict",
        title: "En büyüğü bul",
        prompt:
          "Program bitince AX kaç olur? Veriler DS:0200h'den başlar, DS = 0.",
        code,
        fields: memFields(code, {}, ["AX"], () => "dec"),
        traps: [
          {
            values: { AX: vals[4] as number },
            message:
              "AX yalnız daha büyük bir öğe görünce değişir; son öğe değil, en büyük öğe kalır.",
          },
        ],
        hints: [
          "AX şimdiye kadarki en büyük değer.",
          "JAE: AX zaten büyük ya da eşitse değiştirme.",
        ],
        solution: [`En büyük: ${Math.max(...vals)}.`],
      };
    },
  },
  {
    name: "rakamları metne çevir",
    make(r, first) {
      const ds = first
        ? [1, 10, 15]
        : [int(r, 0, 15), int(r, 0, 15), int(r, 0, 15)];
      const code = [
        "LEA BX, [rakam]",
        "MOV SI, 0",
        "MOV CX, 3",
        "cevir:",
        "MOV AL, [sayi+SI]",
        "XLAT",
        "MOV [metin+SI], AL",
        "INC SI",
        "LOOP cevir",
        "rakam db '0123456789ABCDEF'",
        `sayi db ${ds.join(", ")}`,
        "metin db 0, 0, 0",
      ];
      return {
        kind: "predict",
        title: "Döngüde çeviri",
        prompt:
          "Program bitince metin baytları ne olur? (onaltılık, ASCII) rakam 0200h, sayi 0210h, metin 0213h'dedir.",
        code,
        fields: memFields(code, {}, [
          mk("b", 0x213),
          mk("b", 0x214),
          mk("b", 0x215),
        ]),
        traps: [
          {
            values: {
              [mk("b", 0x213)]: ds[0] as number,
              [mk("b", 0x214)]: ds[1] as number,
              [mk("b", 0x215)]: ds[2] as number,
            },
            message: "XLAT her sayıyı tablodaki karaktere çevirir.",
          },
        ],
        hints: ["Bayt dizisi: SI 1'er artar."],
        solution: [
          ds
            .map((d) => `${d} → '${HEX[d]}' (${hex2(HEX.charCodeAt(d))})`)
            .join(", "),
        ],
      };
    },
  },
  {
    name: "segmentle aynı bayt",
    make(r, first) {
      const v = first ? 0xbeef : int(r, 0x0101, 0xfefe);
      const k = first ? 1 : int(r, 1, 3);
      const code = [
        `MOV word [${hex4(0x200 + 16 * k)}], ${hex4(v)}`,
        `MOV AX, ${k}`,
        "MOV DS, AX",
        "MOV BX, [0200h]",
      ];
      return {
        kind: "predict",
        title: "İki yoldan aynı bayt",
        prompt: "DS başta 0. Program bitince BX kaç olur? (onaltılık)",
        code,
        fields: memFields(code, {}, ["BX"]),
        traps: [
          {
            values: { BX: 0 },
            message: `DS = ${k} iken [0200h] fiziksel ${hex5(16 * k + 0x200)} adresidir; yazılan sözcük de oradadır.`,
          },
        ],
        hints: ["Her iki erişimin fiziksel adresini hesapla."],
        solution: [
          `0 × 16 + ${hex4(0x200 + 16 * k)} = ${k} × 16 + 0200h = ${hex5(0x200 + 16 * k)}: BX = ${hex4(v)}.`,
        ],
      };
    },
  },
]);

const B3_HARD = generator("birlesik-ba-zor", 1, "Zor", [
  {
    name: "baytları topla",
    make(r, first) {
      const sets = [
        [1, 2, 3, 4],
        [50, 60, 70, 20],
        Array.from({ length: 4 }, () => int(r, 0, 60)),
      ];
      // Gösterilen örnek (ilk sınama) tohuma göre değişir.
      if (!first) sets.unshift(sets.splice(2, 1)[0] as number[]);
      const code = (v: number[]) => [
        "MOV SI, 0",
        "MOV CX, 4",
        "MOV AL, 0",
        "topla:",
        "",
        "",
        "LOOP topla",
        `veri db ${v.join(", ")}`,
      ];
      return {
        kind: "write",
        title: "Bayt dizisini topla",
        prompt:
          "4 baytlık dizinin toplamını AL'de hesapla (toplam 255'i aşmaz). Döngü gövdesinin iki satırını yaz.",
        init: {},
        code: code(sets[0] as number[]),
        blanks: [4, 5],
        answer: ["ADD AL, [veri+SI]", "INC SI"],
        allowed: ALLOWED,
        tests: sets.map((s) => ({
          init: {},
          code: code(s),
          expect: { AX: s.reduce((a, b) => a + b, 0) },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.includes("ADD SI, 2"))
            return "Bayt dizisinde öğe 1 bayttır; SI 1 artmalı.";
          if (t.some((l) => /^ADD AX, \[/.test(l)))
            return "AX ile iki bayt birden okunur; bayt dizisi için AL.";
          return null;
        },
        hints: ["Bayt ekle, indisi 1 ilerlet."],
        solution: [
          "ADD AL, [veri+SI]",
          "INC SI",
          "Önce mevcut baytı ekle. Ardından SI bir artar ve sıradaki baytı gösterir. Tekrar sayısını LOOP yönetir.",
        ],
      };
    },
  },
  {
    name: "onaltılık metin",
    make(r, first) {
      const sets = [
        [0, 9, 10, 15],
        [3, 12, 7, 1],
        Array.from({ length: 4 }, () => int(r, 0, 15)),
      ];
      // Gösterilen örnek (ilk sınama) tohuma göre değişir.
      if (!first) sets.unshift(sets.splice(2, 1)[0] as number[]);
      const code = (v: number[]) => [
        "LEA BX, [rakam]",
        "MOV SI, 0",
        "MOV CX, 4",
        "cevir:",
        "",
        "",
        "",
        "INC SI",
        "LOOP cevir",
        "rakam db '0123456789ABCDEF'",
        `sayi db ${v.join(", ")}`,
        "metin db 0, 0, 0, 0",
        "son db 0EEh",
      ];
      return {
        kind: "write",
        title: "Sayıları karaktere çevir",
        prompt:
          "sayi dizisindeki 4 değeri (0–15) onaltılık rakam karakterlerine çevirip aynı sırayla metin dizisine yaz. Gövdenin üç satırını yaz.",
        init: {},
        code: code(sets[0] as number[]),
        blanks: [4, 5, 6],
        answer: ["MOV AL, [sayi+SI]", "XLAT", "MOV [metin+SI], AL"],
        allowed: ALLOWED,
        tests: sets.map((s) => {
          const expect: Record<string, number> = {};
          s.forEach((d, k) => {
            expect[mk("b", 0x214 + k)] = HEX.charCodeAt(d);
            expect[mk("b", 0x218)] = 0xee;
          });
          return { init: {}, code: code(s), expect };
        }),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "XLAT") return "XLAT'tan önce indis AL'ye yüklenmeli.";
          if (t.some((l) => /^MOV \[METIN\+SI\], AX/.test(l)))
            return "metin bayt dizisi: AL yaz.";
          if (t.some((l) => /MOV AL, SAYI/.test(l)))
            return "Değer için köşeli parantez: [sayi+SI].";
          return null;
        },
        hints: ["Sayıyı AL'ye al.", "Çevir.", "Sonucu metne yaz."],
        solution: ["MOV AL, [sayi+SI]", "XLAT", "MOV [metin+SI], AL"],
      };
    },
  },
  {
    name: "en büyüğü yaz",
    make(r, first) {
      const sets = [
        [5, 9, 2, 7],
        [100, 3, 50, 99],
        Array.from({ length: 4 }, () => int(r, 1, 30000)),
        [1, 1, 1, 1],
        [40000, 5, 7, 100],
      ];
      // Gösterilen örnek (ilk sınama) tohuma göre değişir.
      if (!first) sets.unshift(sets.splice(2, 1)[0] as number[]);
      const code = (v: number[]) => [
        "MOV SI, 0",
        "MOV CX, 4",
        "MOV AX, 0",
        "bak:",
        "CMP AX, [dizi+SI]",
        "",
        "",
        "gec:",
        "ADD SI, 2",
        "LOOP bak",
        `dizi dw ${v.join(", ")}`,
      ];
      return {
        kind: "write",
        title: "En büyüğü seç",
        prompt:
          "AX, işaretsiz sözcük dizisinin en büyük öğesi olsun. Boş iki satırı yaz: karar ve güncelleme.",
        init: {},
        code: code(sets[0] as number[]),
        blanks: [5, 6],
        answer: ["JAE gec", "MOV AX, [dizi+SI]"],
        allowed: ALLOWED,
        tests: sets.map((s) => ({
          init: {},
          code: code(s),
          expect: { AX: Math.max(...s) },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^JB /.test(t[0] ?? ""))
            return "Bu, AX küçükken güncellemeyi atlar; tersi gerekir.";
          if (/^J(G|GE|L|LE) /.test(t[0] ?? ""))
            return "Değerler işaretsiz; A/B ailesi.";
          if (t[1] && !/^MOV AX, \[DIZI\+SI\]/.test(t[1]))
            return "Daha büyük öğe bulunca AX'e o öğeyi koy.";
          return null;
        },
        hints: [
          "AX zaten büyük ya da eşitse güncellemeyi atla.",
          pick(r, [
            "Değilse AX'e öğeyi koy.",
            "Aksi halde öğeyi AX'e kopyala.",
          ]),
        ],
        solution: ["JAE gec", "MOV AX, [dizi+SI]"],
      };
    },
  },
]);

export const L_B3: LessonContent = {
  id: "asm8086.birlesik-bellek-adresleme",
  topic: "asm8086.birlesik.bellek-adresleme",
  why: "Gerçek programlar veriyi bellekte dizi ve tablolar halinde tutar, segment yazmaçlarıyla yerini belirler ve döngülerle işler. Bu uygulamalar A10 ve A11'i A08–A09 karar ve döngüleriyle birleştirir.",
  use: "Dizi toplamı, en büyük değeri bulma, sayıları metne çevirme, segmentli adres hesabı.",
  intro: [
    {
      heading: "Parçalar bir arada",
      paragraphs: [
        "Bir dizi işlemi dört parçadan oluşur: tablonun ya da dizinin adresi (LEA ya da etiket), indis (SI, öğe boyu kadar artar), işlem (MOV, ADD, CMP, XLAT) ve döngü (LOOP). Fiziksel yer DS × 16 + ofsettir.",
      ],
      table: {
        head: ["Parça", "Örnek"],
        rows: [
          ["Tablo adresi", "LEA BX, [rakam]"],
          ["İndis", "MOV SI, 0 … INC SI"],
          ["Öğeyi oku", "MOV AL, [sayi+SI]"],
          ["İşle", "XLAT"],
          ["Yaz", "MOV [metin+SI], AL"],
          ["Tekrarla", "LOOP cevir"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Üç sözcük 7, 9 ve 4. SI her turda bir artırılırsa toplama neden yanlış olur? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "LEA BX, [rakam]",
      "MOV SI, 0",
      "MOV CX, 2",
      "cevir:",
      "MOV AL, [sayi+SI]",
      "XLAT",
      "MOV [metin+SI], AL",
      "INC SI",
      "LOOP cevir",
      "rakam db '0123456789ABCDEF'",
      "sayi db 11, 3",
      "metin db 0, 0",
    ],
    init: { AX: 0, BX: 0, CX: 0, SI: 0 },
    show: ["SI", "AL", "b:0x212", "b:0x213"],
    format: "hex",
    assumption:
      "Veriler DS:0200h'den başlar, DS = 0: rakam 0200h, sayi 0210h, metin 0212h.",
    notes: [
      "Başlangıç.",
      "BX = 0200h.",
      "SI = 0.",
      "2 öğe.",
      "AL = 11 (0Bh).",
      "AL = 'B' (42h).",
      "metin[0] = 42h.",
      "SI = 1.",
      "CX = 1, başa.",
      "AL = 3.",
      "AL = '3' (33h).",
      "metin[1] = 33h.",
      "SI = 2.",
      "CX = 0, bitti: metin 'B3'.",
    ],
    expect: { SI: 2, AL: 0x33, "b:0x212": 0x42, "b:0x213": 0x33 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "İlk baytlar 07 00 09 00 04 00. SI = 1 ikinci okumayı 00 09 çiftinden başlatır, 0900h gelir. İkişer ilerleyerek 0, 2 ve 4 ofsetlerinde oku. Ara toplamlar 7, 16 ve 20 olur.",
      ],
    },
    {
      heading: "Çalışma önerisi",
      paragraphs: [
        "Önce verilerin adreslerini çıkar (her tanımın bayt sayısını topla), sonra her tur için SI'yı ve okunan/yazılan adresi bir tabloya yaz.",
      ],
    },
  ],
  terms: [
    {
      tr: "Birleşik uygulama",
      en: "combined exercise",
      meaning: "Birden çok modülün konusunu birlikte kullanan alıştırma.",
    },
  ],
  mistakes: [
    {
      mistake: "Bayt ve sözcük dizilerinde aynı adımı kullanmak",
      why: "Hep ADD SI, 2 yazılır.",
      fix: "Adım öğenin boyudur: bayt dizisinde INC SI, sözcük dizisinde ADD SI, 2 yaz.",
    },
    {
      mistake: "Verilerin adreslerini tahmin etmek",
      why: "Her değişken 0200h'de sanılır.",
      fix: "Önceki tanımların bayt sayılarını topla.",
    },
  ],
  realWorld: [
    "Bir saat programı, ikili saat değerlerini XLAT ile karakterlere çevirip ekran belleğine yazar.",
  ],
  exercises: [B3_EASY, B3_MEDIUM, B3_HARD],
  sources: [
    intel(
      'Bölüm 2.3 "Physical Address Generation", s. 2-11–2-13 (PDF s. 34–36) ve Bölüm 2.8 "Indexed Addressing", s. 2-70–2-71 (PDF s. 93–94).',
    ),
    intel(
      'Bölüm 2.7, XLAT ve LEA, s. 2-32 (PDF s. 55); "Iteration Control", s. 2-45 (PDF s. 68).',
    ),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_B3.id]: L_B3,
};
