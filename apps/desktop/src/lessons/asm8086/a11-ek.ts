/** A11 Adresleme (2/2): XCHG, dizi erişimi, XLAT, LDS/LES. Özgün Türkçe anlatım. */
import { hex2, hex4 } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import { choose, intel, mcq, memFields, mk } from "./common.ts";

const XCHG_TEXT = intel(
  "Bölüm 2.7 \"General Purpose Data Transfers\", XCHG ve XLAT, s. 2-32 (PDF s. 55); Tablo 2-21 XCHG ve XLAT, s. 2-67 (PDF s. 90): XCHG bayt ya da sözcük işlenenleri takas eder; XLAT, AL'yi BX'in gösterdiği tablodaki AL. bayt ile değiştirir (örnek: AL = 5 ve altıncı öğe 33h ise AL = 33h).",
);
const LDS_TEXT = intel(
  "Bölüm 2.7 \"Address Object Transfers\", s. 2-32 (PDF s. 55) ve Tablo 2-21 LDS/LES, s. 2-59 (PDF s. 82): 32 bitlik işaretçinin ofset sözcüğü hedef yazmaca, segment sözcüğü DS'ye (LDS) ya da ES'ye (LES) yüklenir; kaynak bellek işleneni olmalıdır.",
);
const POINTER = intel(
  'Bölüm 2.3 "Storage Organization", s. 2-10 (PDF s. 33), Şekil 2-14: işaretçide düşük adresteki sözcük ofset, yüksek adresteki sözcük segmenttir.',
);
const INDEXED = intel(
  'Bölüm 2.8 "Indexed Addressing", s. 2-70–2-71 (PDF s. 93–94): yer değiştirme dizinin başını, indis yazmacı öğeyi seçer; öğeler aynı boyda olduğundan indis yazmacı üzerinde basit aritmetikle her öğeye ulaşılır.',
);
const DATA_NOTE =
  "Veriler DS içinde 0200h ofsetinden başlar ve DS = 0 kabul edilir (denetleyicinin varsayımı).";

// ---------------------------------------------------------------------------
// A11.xchg
// ---------------------------------------------------------------------------

const XC_EASY = generator("kolay-xchg", 1, "Kolay", [
  {
    name: "takas sonrası",
    make(r, first) {
      const a = first ? 5 : int(r, 1, 99);
      const b = first ? 9 : int(r, 100, 999);
      return {
        kind: "choice",
        title: "Takastan sonra",
        prompt: `AX = ${a}, BX = ${b}. XCHG AX, BX sonrası AX kaçtır?`,
        code: ["XCHG AX, BX"],
        questions: [
          mcq(r, "a", "AX", String(b), [
            {
              text: String(a),
              why: "XCHG iki işleneni de değiştirir: değerler yer değiştirir.",
            },
            { text: String(a + b), why: "XCHG toplama yapmaz." },
          ]),
        ],
        hints: ["XCHG: exchange (takas)."],
        solution: [`AX = ${b}, BX = ${a}.`],
      };
    },
  },
  {
    name: "geçerli mi",
    make(r, first) {
      const bank = [
        {
          l: "XCHG AX, 5",
          ok: false,
          why: "Sabitle takas olmaz; iki işlenen de yazılabilir olmalı.",
        },
        {
          l: "XCHG DS, AX",
          ok: false,
          why: "XCHG segment yazmacıyla çalışmaz.",
        },
        { l: "XCHG [a], [b]", ok: false, why: "İki bellek işleneni olamaz." },
        {
          l: "XCHG AL, [x]",
          ok: true,
          why: "Yazmaç ile bellek arasında bayt takası: geçerli.",
        },
        { l: "XCHG AX, BL", ok: false, why: "İşlenenlerin boyu aynı olmalı." },
        { l: "XCHG AL, AH", ok: true, why: "İki bayt yazmacı: geçerli." },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Geçerli mi?",
        prompt: `${it.l} 8086'da geçerli mi?`,
        code: [it.l],
        badCode: true,
        questions: [
          mcq(r, "a", "Yanıt", it.ok ? "Geçerli" : "Geçersiz", [
            { text: it.ok ? "Geçersiz" : "Geçerli", why: it.why },
          ]),
        ],
        hints: [
          "İki işlenen de yazılabilir olmalı, boyları aynı, en çok biri bellek.",
        ],
        solution: [it.why],
      };
    },
  },
  {
    name: "üç MOV",
    make(r, first) {
      const bank = [
        {
          q: "XCHG olmadan AX ile BX'i takas etmek için kaç MOV ve neye ihtiyaç var?",
          a: "3 MOV ve geçici bir yazmaç",
          w: ["2 MOV", "1 MOV", "4 MOV ve iki geçici yazmaç"],
          why: "Biri kaybolmasın diye önce bir değer geçici yazmaca alınır.",
        },
        {
          q: "MOV AX, BX ve ardından MOV BX, AX satırları ne yapar?",
          a: "İkisi de BX'in değerini alır; AX'in değeri kaybolur",
          w: ["Takas eder", "İkisi de AX'in değerini alır", "Hiçbir şey"],
          why: "İlk satır AX'i ezer; ikinci satır BX'e zaten aynı değeri yazar.",
        },
        {
          q: "XCHG bayrakları değiştirir mi?",
          a: "Hayır",
          w: ["Evet, ZF'yi", "Evet, CF'yi", "Değerler eşitse"],
          why: "XCHG bir veri aktarım komutudur; bayraklara dokunmaz.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Takas yöntemleri",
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
        hints: ["MOV hedefi ezer."],
        solution: [it.a],
      };
    },
  },
]);

const XC_MEDIUM = generator("orta-xchg", 1, "Orta", [
  {
    name: "üç takas",
    make(r, first) {
      const v = first
        ? [1, 2, 3]
        : [int(r, 1, 99), int(r, 1, 99), int(r, 1, 99)];
      const code = [
        `MOV AX, ${v[0]}`,
        `MOV BX, ${v[1]}`,
        `MOV CX, ${v[2]}`,
        "XCHG AX, BX",
        "XCHG BX, CX",
        "XCHG AX, CX",
      ];
      return {
        kind: "predict",
        title: "Takas zinciri",
        prompt: "Program bitince AX, BX, CX kaç olur?",
        code,
        fields: memFields(code, {}, ["AX", "BX", "CX"], () => "dec"),
        traps: [],
        hints: ["Her satırdan sonra üç değeri yaz."],
        solution: [
          "Satır satır: AX/BX, sonra BX/CX, sonra AX/CX takas edilir.",
        ],
      };
    },
  },
  {
    name: "bellekle takas",
    make(r, first) {
      const a = first ? 7 : int(r, 1, 9999);
      const x = first ? 40 : int(r, 1, 9999);
      const code = [`MOV AX, ${a}`, "XCHG AX, [x]", `x dw ${x}`];
      return {
        kind: "predict",
        title: "Yazmaç ↔ bellek",
        prompt: `Program bitince AX ve x (0200h) kaç olur? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["AX", "w:0x200"], () => "dec"),
        traps: [
          {
            values: { AX: x, "w:0x200": x },
            message: "XCHG iki yöne de yazar: x de AX'in eski değerini alır.",
          },
        ],
        hints: ["Takas iki taraflıdır."],
        solution: [`AX = ${x}, x = ${a}.`],
      };
    },
  },
  {
    name: "baytları çevir",
    make(r, first) {
      const v = first ? 0x1234 : int(r, 0x0101, 0xfefe);
      const code = [`MOV AX, ${hex4(v)}`, "XCHG AL, AH"];
      return {
        kind: "predict",
        title: "Yarımları takas et",
        prompt: "Program bitince AX kaç olur? (onaltılık)",
        code,
        fields: memFields(code, {}, ["AX"]),
        traps: [],
        hints: ["AH yüksek bayt, AL düşük bayt."],
        solution: [
          `AH = ${hex2(v >> 8)}, AL = ${hex2(v)} → takas: ${hex4(((v & 0xff) << 8) | (v >> 8))}.`,
        ],
      };
    },
  },
]);

const XC_HARD = generator("zor-xchg", 1, "Zor", [
  {
    name: "değişken takası",
    make(r) {
      const a = int(r, 1, 30000);
      const b = int(r, 1, 30000);
      return {
        kind: "write",
        title: "İki değişkeni takas et",
        prompt:
          "a ve b değişkenlerini takas et; AX'i yardımcı olarak kullanabilirsin. Üç satır yaz.",
        init: {},
        code: ["", "", "", `a dw ${a}`, `b dw ${b}`],
        blanks: [0, 1, 2],
        answer: ["MOV AX, [a]", "XCHG AX, [b]", "MOV [a], AX"],
        allowed: ["MOV", "XCHG"],
        tests: [{ init: {}, expect: { "w:0x200": b, "w:0x202": a } }],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /XCHG \[A\], \[B\]/.test(l)))
            return "İki bellek işleneni olamaz; biri yazmaçta olmalı.";
          return null;
        },
        hints: [
          "a'yı AX'e al.",
          "AX'i b ile takas et; şimdi AX'te b'nin eski değeri var.",
          "AX'i a'ya yaz.",
        ],
        solution: ["MOV AX, [a]", "XCHG AX, [b]", "MOV [a], AX"],
      };
    },
  },
  {
    name: "XCHG'siz takas",
    make(r, first) {
      const a0 = first ? 1 : int(r, 0, 999);
      const b0 = first ? 2 : int(r, 0, 999);
      const cases = [
        [a0, b0],
        [500, 7],
        [0, 65535],
      ] as const;
      return {
        kind: "write",
        title: "Üç MOV ile takas",
        prompt:
          "AX ile BX'i XCHG kullanmadan takas et; DX'i geçici olarak kullan. Üç satır.",
        init: { AX: a0, BX: b0 },
        code: ["", "", ""],
        blanks: [0, 1, 2],
        answer: ["MOV DX, AX", "MOV AX, BX", "MOV BX, DX"],
        allowed: ["MOV"],
        tests: cases.map(([a, b]) => ({
          init: { AX: a, BX: b },
          expect: { AX: b, BX: a },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "MOV AX, BX")
            return "İlk satır AX'i ezer; önce AX'in değerini DX'e sakla.";
          return null;
        },
        hints: ["Önce birini sakla."],
        solution: ["MOV DX, AX", "MOV AX, BX", "MOV BX, DX"],
      };
    },
  },
  {
    name: "sözcüğün baytları",
    make(r, first) {
      const v0 = first ? 0x1234 : int(r, 0x100, 0xfffe);
      const vals = [v0, 0xff00, 0x00ab];
      return {
        kind: "write",
        title: "Bayt sırasını çevir",
        prompt:
          "AX'in iki baytının yerini değiştir (ör. 1234h → 3412h). Tek satır.",
        init: { AX: v0 },
        code: [""],
        blanks: [0],
        answer: ["XCHG AL, AH"],
        allowed: ["MOV", "XCHG"],
        tests: vals.map((v) => ({
          init: { AX: v },
          expect: { AX: ((v & 0xff) << 8) | (v >> 8) },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^MOV AL, AH|^MOV AH, AL/.test(t))
            return "MOV bir yarımı ezer; tek satırda takas için XCHG.";
          return null;
        },
        hints: ["AX = AH:AL."],
        solution: ["XCHG AL, AH"],
      };
    },
  },
]);

export const L_XCHG: LessonContent = {
  id: "asm8086.a11-xchg",
  topic: "asm8086.A11.xchg",
  why: "İki değerin yerini değiştirmek sıralama gibi işlerde sürekli gerekir. MOV ile yapılırsa bir değer kaybolabilir; XCHG bunu tek komutta güvenle yapar.",
  use: "Sıralamada iki öğeyi takas etmek, bayt sırasını çevirmek, iki değişkenin yerini değiştirmek.",
  intro: [
    {
      heading: "XCHG hedef, kaynak",
      paragraphs: [
        "XCHG (exchange) iki işlenenin değerlerini takas eder; ikisi de değişir. İşlenenler yazmaç–yazmaç ya da yazmaç–bellek olabilir; boyları aynı olmalıdır. Sabit, segment yazmacı ve iki bellek işleneni olmaz. Bayraklar değişmez.",
      ],
    },
    {
      heading: "Üç MOV ile takas",
      paragraphs: [
        "XCHG olmadan takas için geçici bir yazmaç gerekir: MOV DX, AX / MOV AX, BX / MOV BX, DX. MOV AX, BX ile başlamak AX'i kaybettirir.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AX = 1234h. XCHG AL, AH iki defa yapılırsa sonuç nedir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AX, 1234h", "MOV BX, 0ABCDh", "XCHG AX, BX", "XCHG AL, AH"],
    init: { AX: 0, BX: 0 },
    show: ["AX", "BX"],
    format: "hex",
    assumption: "Başlangıçta yazmaçlar 0.",
    notes: [
      "Başlangıç.",
      "AX = 1234h.",
      "BX = 0ABCDh.",
      "Takas: AX = 0ABCDh, BX = 1234h.",
      "AL ile AH takas: AX = 0CDABh.",
    ],
    expect: { AX: 0xcdab, BX: 0x1234 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "İlk takasta düşük bayt 12h, yüksek bayt 34h olur. AX = 3412h. İkinci takas ilk değeri geri getirir. XCHG aritmetik bayrakları değiştirmez.",
      ],
    },
    {
      heading: "LOCK ile XCHG",
      paragraphs: [
        "Çok işlemcili sistemlerde XCHG, LOCK önekiyle birlikte paylaşılan bir kaynağı kilitlemek için kullanılır (İleri seviye, A19).",
      ],
    },
  ],
  terms: [
    {
      tr: "Takas",
      en: "exchange (XCHG)",
      meaning: "İki değerin yer değiştirmesi.",
    },
    {
      tr: "Geçici yazmaç",
      en: "temporary register",
      meaning: "Bir değeri kısa süre saklamak için kullanılan yazmaç.",
    },
  ],
  mistakes: [
    {
      mistake: "İki MOV ile takas etmeye çalışmak",
      why: "Her MOV bir yön gibi düşünülür.",
      fix: "Geçici yazmaç ya da XCHG kullan.",
    },
    {
      mistake: "XCHG AX, 5 yazmak",
      why: "MOV gibi sanılır.",
      fix: "XCHG iki tarafa da yazar; sabit sayıya yazılamaz. Sabiti MOV ile yükle.",
    },
  ],
  realWorld: [
    "Kabarcık sıralama (bubble sort) her adımda sırası bozuk iki komşu öğeyi XCHG ile takas eder.",
  ],
  exercises: [XC_EASY, XC_MEDIUM, XC_HARD],
  sources: [XCHG_TEXT],
};

// ---------------------------------------------------------------------------
// A11.dizi-erisimi
// ---------------------------------------------------------------------------

const dataLine = (vals: number[]) => `dizi dw ${vals.join(", ")}`;

const DZ_EASY = generator("kolay-dizi", 1, "Kolay", [
  {
    name: "öğe adresi",
    make(r, first) {
      const n = first ? 3 : int(r, 1, 9);
      const word = first ? true : r() < 0.5;
      const ans = 0x200 + n * (word ? 2 : 1);
      return {
        kind: "choice",
        title: "n. öğenin adresi",
        prompt: `${word ? "Sözcük" : "Bayt"} dizisi 0200h'de başlıyor. ${n}. öğenin (0'dan sayarak) adresi nedir?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Adres",
            hex4(ans),
            [
              {
                text: hex4(0x200 + n * (word ? 1 : 2)),
                why: word
                  ? "Sözcük dizisinde öğe başına 2 bayt."
                  : "Bayt dizisinde öğe başına 1 bayt.",
              },
              {
                text: hex4(0x200 + (n + 1) * (word ? 2 : 1)),
                why: "Öğe numarası 0'dan başlar: 0. öğe dizinin başındadır.",
              },
            ].filter(
              (o, i, all) =>
                o.text !== hex4(ans) &&
                all.findIndex((x) => x.text === o.text) === i,
            ),
          ),
        ],
        hints: ["Adres = başlangıç + n × öğe boyu."],
        solution: [`0200h + ${n} × ${word ? 2 : 1} = ${hex4(ans)}.`],
      };
    },
  },
  {
    name: "sonraki öğe",
    make(r, first) {
      const word = first ? true : r() < 0.5;
      return {
        kind: "choice",
        title: "İndisi ilerlet",
        prompt: `${word ? "Sözcük" : "Bayt"} dizisini SI ile geziyorsun. Sonraki öğeye geçmek için hangisi?`,
        code: [],
        questions: [
          mcq(r, "a", "Satır", word ? "ADD SI, 2" : "INC SI", [
            {
              text: word ? "INC SI" : "ADD SI, 2",
              why: "SI bayt uzaklığıdır; öğe boyu kadar artırılır.",
            },
            {
              text: "INC word [SI]",
              why: "Bu, öğenin değerini artırır; indisi değil.",
            },
          ]),
        ],
        hints: ["Öğe boyu kaç bayt?"],
        solution: [word ? "Sözcük: SI += 2." : "Bayt: SI += 1."],
      };
    },
  },
  {
    name: "döngü sayısı",
    make(r, first) {
      const n = first ? 5 : int(r, 2, 12);
      return {
        kind: "choice",
        title: "Kaç tur?",
        prompt: `${n} öğeli bir sözcük dizisinin her öğesini bir kez işleyen LOOP döngüsünde CX başta kaç olmalı?`,
        code: [],
        questions: [
          mcq(r, "a", "CX", String(n), [
            {
              text: String(n * 2),
              why: "CX tur sayısıdır, bayt sayısı değil.",
            },
            { text: String(n - 1), why: "LOOP gövdeyi tam CX kez çalıştırır." },
          ]),
        ],
        hints: ["Bir tur = bir öğe."],
        solution: [`CX = ${n}.`],
      };
    },
  },
]);

const DZ_MEDIUM = generator("orta-dizi", 1, "Orta", [
  {
    name: "toplam",
    make(r, first) {
      const vals = first
        ? [3, 5, 7, 9]
        : Array.from({ length: int(r, 3, 6) }, () => int(r, 1, 200));
      const code = [
        `MOV CX, ${vals.length}`,
        "MOV SI, 0",
        "MOV AX, 0",
        "topla:",
        "ADD AX, [dizi+SI]",
        "ADD SI, 2",
        "LOOP topla",
        dataLine(vals),
      ];
      return {
        kind: "predict",
        title: "Dizi toplamı",
        prompt: `Program bitince AX ve SI kaç olur? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["AX", "SI"], () => "dec"),
        traps: [
          { values: { SI: vals.length }, message: "SI her turda 2 artar." },
        ],
        hints: ["Her turda bir öğe eklenir."],
        solution: [
          `AX = ${vals.join(" + ")} = ${vals.reduce((a, b) => a + b, 0)}; SI = ${vals.length * 2}.`,
        ],
      };
    },
  },
  {
    name: "eşikten büyükler",
    make(r, first) {
      const vals = first
        ? [4, 12, 7, 20, 9]
        : Array.from({ length: 5 }, () => int(r, 1, 30));
      const k = first ? 8 : int(r, 5, 25);
      const code = [
        "MOV CX, 5",
        "MOV BX, 0",
        "MOV DX, 0",
        "bak:",
        `CMP word [dizi+BX], ${k}`,
        "JBE gec",
        "INC DX",
        "gec:",
        "ADD BX, 2",
        "LOOP bak",
        dataLine(vals),
      ];
      const cnt = vals.filter((v) => v > k).length;
      return {
        kind: "predict",
        title: "Kaç öğe büyük?",
        prompt: `Program bitince DX kaç olur? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["DX"], () => "dec"),
        traps: [
          {
            values: { DX: vals.filter((v) => v >= k).length },
            message: `JBE eşit olanı da atlar: ${k} sayılmaz.`,
          },
        ],
        hints: [`Eşik ${k}; eşit olan sayılmaz.`],
        solution: [
          `${vals.join(", ")} içinde ${k} sayısından büyük ${cnt} öğe var.`,
        ],
      };
    },
  },
  {
    name: "bayt dizisi",
    make(r, first) {
      const vals = first
        ? [1, 2, 3, 4]
        : Array.from({ length: 4 }, () => int(r, 1, 50));
      const code = [
        "MOV SI, 2",
        "MOV AL, [b+SI]",
        "MOV BX, [b+SI]",
        `b db ${vals.join(", ")}`,
      ];
      return {
        kind: "predict",
        title: "Bayt mı sözcük mü?",
        prompt: `Program bitince AL ve BX kaç olur? (onaltılık) ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["AL", "BX"]),
        traps: [
          {
            values: { BX: vals[2] as number },
            message: "BX 16 bittir: iki bayt okur (2. ve 3. öğe).",
          },
        ],
        hints: ["AL bir bayt, BX iki bayt okur."],
        solution: [
          `AL = ${hex2(vals[2] as number)}; BX = ${hex4(((vals[3] as number) << 8) | (vals[2] as number))}.`,
        ],
      };
    },
  },
]);

const DZ_HARD = generator("zor-dizi", 1, "Zor", [
  {
    name: "toplamı yaz",
    make(r, first) {
      const sets = [
        first
          ? [1, 2, 3, 4, 5]
          : Array.from({ length: 5 }, () => int(r, 1, 99)),
        [10, 20, 30, 40, 50],
        Array.from({ length: 5 }, () => int(r, 1, 999)),
      ];
      const code = (vals: number[]) => [
        "MOV CX, 5",
        "MOV SI, 0",
        "MOV AX, 0",
        "topla:",
        "",
        "",
        "LOOP topla",
        dataLine(vals),
      ];
      return {
        kind: "write",
        title: "Diziyi topla",
        prompt:
          "5 sözcüklük dizinin toplamını AX'te hesapla. Döngü gövdesinin iki satırını yaz.",
        init: {},
        code: code(sets[0] as number[]),
        blanks: [4, 5],
        answer: ["ADD AX, [dizi+SI]", "ADD SI, 2"],
        allowed: ["MOV", "ADD", "INC", "LEA"],
        tests: sets.map((s) => ({
          init: {},
          code: code(s),
          expect: { AX: s.reduce((a, b) => a + b, 0) },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.includes("INC SI"))
            return "SI bayt uzaklığıdır; sözcük dizisinde 2 artmalı.";
          if (t.some((l) => /ADD AX, DIZI/.test(l)))
            return "Köşeli parantezsiz etiket adrestir; değer için [dizi+SI].";
          return null;
        },
        hints: ["Öğeyi ekle, indisi bir öğe ilerlet."],
        solution: [
          "ADD AX, [dizi+SI]",
          "ADD SI, 2",
          "İlk satır o anki sözcüğü toplama katar. İkinci satır iki bayt ilerler. Bir bayt ilerlemek sözcükleri üst üste bindirir.",
        ],
      };
    },
  },
  {
    name: "sıfırları say",
    make(r, first) {
      const sets = [
        first
          ? [0, 5, 0, 0]
          : Array.from({ length: 4 }, () => pick(r, [0, 0, int(r, 1, 99)])),
        [1, 2, 3, 4],
        [0, 0, 0, 0],
        [int(r, 0, 2), 0, int(r, 0, 2), 7],
      ];
      const code = (vals: number[]) => [
        "MOV CX, 4",
        "MOV BX, dizi",
        "MOV DX, 0",
        "bak:",
        "",
        "JNE gec",
        "INC DX",
        "gec:",
        "",
        "LOOP bak",
        dataLine(vals),
      ];
      return {
        kind: "write",
        title: "Kaç sıfır var?",
        prompt:
          "BX dizinin başını gösteriyor. Sıfır olan öğeleri DX'te say. Boş iki satırı yaz: karşılaştırma ve indis ilerletme.",
        init: {},
        code: code(sets[0] as number[]),
        blanks: [4, 8],
        answer: ["CMP word [BX], 0", "ADD BX, 2"],
        allowed: ["MOV", "ADD", "INC", "CMP", "TEST", "LEA"],
        tests: sets.map((s) => ({
          init: {},
          code: code(s),
          expect: { DX: s.filter((v) => v === 0).length },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "CMP [BX], 0") return "Boyut belli değil: word [BX].";
          if (t[0] === "CMP BX, 0")
            return "Bu, adresi (BX'in kendisini) karşılaştırır; öğenin değeri için [BX].";
          if (t[1] === "INC BX") return "Sözcük dizisinde BX 2 artmalı.";
          return null;
        },
        hints: [
          "Öğeyi 0 ile karşılaştır (boyut belirt).",
          "BX'i sonraki öğeye taşı.",
        ],
        solution: ["CMP word [BX], 0", "ADD BX, 2"],
      };
    },
  },
  {
    name: "diziyi doldur",
    make(r) {
      const v = int(r, 1, 999);
      const n = int(r, 3, 6);
      const expect: Record<string, number> = {};
      for (let i = 0; i < n; i++) expect[mk("w", 0x200 + 2 * i)] = v;
      expect[mk("w", 0x200 + 2 * n)] = 0x5a5a;
      return {
        kind: "write",
        title: "Her öğeye aynı değer",
        prompt: `${n} sözcüklük dizinin her öğesine ${v} yaz. Döngü gövdesinin iki satırını yaz. Diziden sonraki sınır sözcüğü değişmemeli.`,
        init: {},
        code: [
          `MOV CX, ${n}`,
          "MOV DI, 0",
          "doldur:",
          "",
          "",
          "LOOP doldur",
          `dizi times ${n} dw 0`,
          "sinir dw 5A5Ah",
        ],
        blanks: [3, 4],
        answer: [`MOV word [dizi+DI], ${v}`, "ADD DI, 2"],
        allowed: ["MOV", "ADD", "INC", "LEA"],
        tests: [{ init: {}, expect }],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^MOV \[DIZI\+DI\], \d/.test(t[0] ?? ""))
            return "Belleğe sabit yazarken boyut belirt: word.";
          if (t[1] === "INC DI")
            return "Sözcük dizisinde DI 2 artmalı; 1 artarsa öğeler üst üste yazılır.";
          return null;
        },
        hints: ["Öğeye yaz, DI'yı bir öğe ilerlet."],
        solution: [`MOV word [dizi+DI], ${v}`, "ADD DI, 2"],
      };
    },
  },
]);

export const L_DIZI: LessonContent = {
  id: "asm8086.a11-dizi-erisimi",
  topic: "asm8086.A11.dizi-erisimi",
  why: "Diziler aynı tür verinin art arda saklandığı yerlerdir. Bir öğenin adresini hesaplamak ve diziyi döngüyle gezmek, toplama, arama ve sıralama gibi işlerin temelidir.",
  use: "Not ortalaması, ölçüm listesinin toplamı, bir tablodan değer arama.",
  intro: [
    {
      heading: "İndis hesabı",
      paragraphs: [
        "n. öğenin adresi = dizinin başı + n × öğe boyu. Sözcük dizisinde öğe boyu 2'dir: 3. öğe (0'dan sayarak) başından 6 bayt ileridedir. İndis yazmacı (SI, DI) ya da taban (BX) bayt uzaklığını tutar.",
      ],
      table: {
        head: ["Öğe", "0", "1", "2", "3"],
        rows: [
          ["Bayt dizisinde uzaklık", "0", "1", "2", "3"],
          ["Sözcük dizisinde uzaklık", "0", "2", "4", "6"],
        ],
      },
    },
    {
      heading: "Döngüyle dolaşma",
      paragraphs: [
        "CX'e öğe sayısı, SI'ya 0 konur; gövdede [dizi+SI] işlenir ve SI öğe boyu kadar artırılır; LOOP ile tekrar edilir.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Dizi 0200h adresinde başlıyor. Üçüncü sözcüğün baytları 34h ve 12h. Ofseti ve değeri bul. Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV CX, 3",
      "MOV SI, 0",
      "MOV AX, 0",
      "topla:",
      "ADD AX, [dizi+SI]",
      "ADD SI, 2",
      "LOOP topla",
      "dizi dw 10, 20, 30",
    ],
    init: { AX: 0, CX: 0, SI: 0 },
    show: ["CX", "SI", "AX"],
    assumption: `${DATA_NOTE}`,
    notes: [
      "Başlangıç.",
      "3 öğe.",
      "SI = 0.",
      "AX = 0.",
      "AX += [0200h] = 10.",
      "SI = 2.",
      "CX = 2, başa.",
      "AX += [0202h] = 30.",
      "SI = 4.",
      "CX = 1, başa.",
      "AX += [0204h] = 60.",
      "SI = 6.",
      "CX = 0, bitti.",
    ],
    expect: { CX: 0, SI: 6, AX: 60 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Üçüncü öğenin indisi 2. Bayt uzaklığı 2 × 2 = 4, ofset 0204h. 0204h ve 0205h birlikte 1234h eder. sim8086 başlangıcı 0200h kabul eder. Gerçek laboratuvarda etiketin yerini derlenmiş kod belirler.",
      ],
    },
    {
      heading: "Taban mı indis mi?",
      paragraphs: [
        "[dizi+SI] indisli, [BX] ile BX'i ilerletmek yazmaç dolaylı erişimdir; ikisi de geçerlidir. İki boyutlu tablolarda satır başı BX'te, sütun SI'da tutulup [BX+SI] kullanılır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Dizi",
      en: "array",
      meaning: "Aynı boydaki öğelerin art arda dizilişi.",
    },
    { tr: "İndis", en: "index", meaning: "Öğe numarası ya da bayt uzaklığı." },
    {
      tr: "Öğe boyu",
      en: "element size",
      meaning: "Bir öğenin bayt sayısı (DB 1, DW 2).",
    },
  ],
  mistakes: [
    {
      mistake: "Sözcük dizisinde SI'yı 1 artırmak",
      why: "Öğe numarası ile uzaklık karıştırılır.",
      fix: "SI öğe boyu kadar (2) artar.",
    },
    {
      mistake: "CX'e bayt sayısını koymak",
      why: "Dizi boyu bayt olarak düşünülür.",
      fix: "CX tur (öğe) sayısıdır.",
    },
    {
      mistake: "Bayt dizisinden 16 bitlik yazmaçla okumak",
      why: "Yazmaç seçimi önemsenmez.",
      fix: "Bayt dizisinde AL, BL gibi 8 bitlik yazmaç.",
    },
  ],
  realWorld: [
    "Bir hava istasyonu saatlik sıcaklıkları 24 öğeli bir sözcük dizisinde tutar ve günlük ortalamayı bu derstekine benzer bir döngüyle hesaplar.",
  ],
  exercises: [DZ_EASY, DZ_MEDIUM, DZ_HARD],
  sources: [
    INDEXED,
    intel('Bölüm 2.7 "Iteration Control", s. 2-45 (PDF s. 68): LOOP.'),
  ],
};

// ---------------------------------------------------------------------------
// A11.xlat
// ---------------------------------------------------------------------------

const HEX = "0123456789ABCDEF";

const XL_EASY = generator("kolay-xlat", 1, "Kolay", [
  {
    name: "XLAT ne yapar",
    make(r, first) {
      const bank = [
        {
          q: "XLAT hangi bellek baytını okur?",
          a: "[BX + AL]",
          w: ["[BX]", "[AL]", "[SI + AL]"],
          why: "XLAT, BX'i tablo başı, AL'yi indis olarak kullanır.",
        },
        {
          q: "XLAT hangi yazmacı değiştirir?",
          a: "Yalnız AL",
          w: ["AL ve BX", "AX'in tamamı", "Hiçbirini"],
          why: "Okunan bayt AL'ye yazılır; BX ve AH değişmez.",
        },
        {
          q: "XLAT tablosu en çok kaç bayt olabilir?",
          a: "256",
          w: ["65.536", "16", "128"],
          why: "İndis AL'dir: 0–255.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "XLAT",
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
        hints: ["XLAT: translate (çevir)."],
        solution: [it.a],
      };
    },
  },
  {
    name: "tablodan oku",
    make(r, first) {
      const t = first
        ? [0x10, 0x20, 0x30, 0x40, 0x50, 0x33]
        : Array.from({ length: 6 }, () => int(r, 1, 255));
      const al = first ? 5 : int(r, 0, 5);
      return {
        kind: "choice",
        title: "Çeviri",
        prompt: `BX tablonun başını gösteriyor: ${t.map(hex2).join(", ")}. AL = ${al}. XLAT sonrası AL nedir?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "AL",
            hex2(t[al] as number),
            [
              ...(al > 0
                ? [
                    {
                      text: hex2(t[al - 1] as number),
                      why: "İlk öğenin indisi 0'dır.",
                    },
                  ]
                : []),
              ...(al < 5
                ? [
                    {
                      text: hex2(t[al + 1] as number),
                      why: "AL kadar ilerle; ilk öğe 0.",
                    },
                  ]
                : []),
              {
                text: hex2(al),
                why: "AL indis olarak kullanılır ve yerine tablodaki bayt gelir.",
              },
            ].filter(
              (o, i, all) =>
                o.text !== hex2(t[al] as number) &&
                all.findIndex((x) => x.text === o.text) === i,
            ),
          ),
        ],
        hints: ["Tablo öğeleri 0'dan numaralanır."],
        solution: [`AL = tablo[${al}] = ${hex2(t[al] as number)}.`],
      };
    },
  },
  {
    name: "hazırlık",
    make(r, first) {
      const bank = [
        {
          q: "XLAT'tan önce BX'e ne konmalı?",
          a: "Tablonun adresi (ör. LEA BX, [tablo])",
          w: ["Tablonun ilk değeri", "İndis", "Tablonun boyu"],
          why: "BX tablo başını göstermelidir.",
        },
        {
          q: "XLAT'tan önce AL'ye ne konmalı?",
          a: "Okunacak öğenin indisi",
          w: ["Tablonun adresi", "Tablonun boyu", "0"],
          why: "AL indis olarak kullanılır.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Hazırlık",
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
        hints: ["XLAT = AL ← [BX + AL]."],
        solution: [it.a],
      };
    },
  },
]);

const XL_MEDIUM = generator("orta-xlat", 1, "Orta", [
  {
    name: "onaltılık rakam",
    make(r, first) {
      const d = first ? 11 : int(r, 0, 15);
      const code = [
        "LEA BX, [rakam]",
        `MOV AL, ${d}`,
        "XLAT",
        "rakam db '0123456789ABCDEF'",
      ];
      return {
        kind: "predict",
        title: "Sayıdan karaktere",
        prompt: `Program bitince AL kaç olur? (onaltılık, ASCII kodu) ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["AL"]),
        traps: [{ values: { AL: d } }]
          .filter((t) => t.values.AL !== HEX.charCodeAt(d))
          .map((t) => ({
            ...t,
            message:
              "XLAT AL'ye tablodaki baytı, yani karakterin ASCII kodunu yazar.",
          })),
        hints: ["'0' = 30h, 'A' = 41h."],
        solution: [`tablo[${d}] = '${HEX[d]}' = ${hex2(HEX.charCodeAt(d))}.`],
      };
    },
  },
  {
    name: "kare tablosu",
    make(r, first) {
      const n = first ? 4 : int(r, 0, 9);
      const code = [
        "MOV BX, kare",
        `MOV AL, ${n}`,
        "XLAT",
        "MOV AH, 7",
        `kare db ${Array.from({ length: 10 }, (_, i) => i * i).join(", ")}`,
      ];
      return {
        kind: "predict",
        title: "Hazır sonuç tablosu",
        prompt: `Program bitince AL ve AH kaç olur? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["AL", "AH"], () => "dec"),
        traps: [],
        hints: ["Tablo i × i değerlerini tutuyor."],
        solution: [`AL = ${n * n}, AH = 7.`],
      };
    },
  },
  {
    name: "iki kez çevir",
    make(r, first) {
      const t = first ? [2, 0, 3, 1] : [...[0, 1, 2, 3]].sort(() => r() - 0.5);
      const a = first ? 1 : int(r, 0, 3);
      const code = [
        "MOV BX, sira",
        `MOV AL, ${a}`,
        "XLAT",
        "XLAT",
        `sira db ${t.join(", ")}`,
      ];
      return {
        kind: "predict",
        title: "Zincirleme çeviri",
        prompt: `Program bitince AL kaç olur? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["AL"], () => "dec"),
        traps: [{ values: { AL: t[a] as number } }]
          .filter((x) => x.values.AL !== t[t[a] as number])
          .map((x) => ({
            ...x,
            message: "İkinci XLAT, birincinin sonucunu indis olarak kullanır.",
          })),
        hints: ["Birinci XLAT'ın sonucu ikincinin indisidir."],
        solution: [`${a} → ${t[a]} → ${t[t[a] as number]}.`],
      };
    },
  },
]);

const XL_HARD = generator("zor-xlat", 1, "Zor", [
  {
    name: "tabloyu kur ve çevir",
    make(r, first) {
      const d0 = first ? 10 : int(r, 0, 15);
      const cases = [...new Set([d0, 0, 9, 10, 15])];
      return {
        kind: "write",
        title: "Rakamı karaktere çevir",
        prompt:
          "AL'de 0–15 arası bir sayı var. AL'yi onaltılık rakamın karakterine çevir: önce BX'e tablonun adresini yükle, sonra çevir. İki satır.",
        init: { AL: d0 },
        code: ["", "", "rakam db '0123456789ABCDEF'"],
        blanks: [0, 1],
        answer: ["LEA BX, [rakam]", "XLAT"],
        allowed: ["LEA", "MOV", "XLAT", "XLATB"],
        tests: cases.map((d) => ({
          init: { AL: d },
          expect: { AL: HEX.charCodeAt(d) },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^MOV BX, \[RAKAM\]/.test(t[0] ?? ""))
            return "Bu, tablonun ilk baytlarını okur; BX'e adres gerekir.";
          return null;
        },
        hints: ["BX = tablo adresi.", "XLAT işlenen almaz."],
        solution: ["LEA BX, [rakam]", "XLAT"],
      };
    },
  },
  {
    name: "indisi hazırla",
    make(r, first) {
      const d0 = first ? 3 : int(r, 0, 6);
      const cases = [...new Set([d0, 1, 3, 6])];
      const t = first
        ? [0, 10, 20, 35, 50, 70, 90]
        : [0, 1, 2, 3, 4, 5, 6].map((i) => 5 * i * int(r, 2, 6));
      return {
        kind: "write",
        title: "İndis DL'de",
        prompt:
          "Bir kargo programı: DL'de bölge numarası (0–6) var, BX ücret tablosunu gösteriyor. Ücreti AL'ye çevir. İki satır.",
        init: { DL: d0, BX: 0x200 },
        code: ["", "", `ucret db ${t.join(", ")}`],
        blanks: [0, 1],
        answer: ["MOV AL, DL", "XLAT"],
        allowed: ["MOV", "XLAT", "XLATB", "LEA"],
        tests: cases.map((d) => ({
          init: { DL: d, BX: 0x200, AL: 99 },
          expect: { AL: t[d] as number },
        })),
        diagnose(lines) {
          const t2 = lines.map((l) => normalizeAsm(l));
          if (t2[0] === "XLAT")
            return "XLAT indisi AL'den alır; önce DL'yi AL'ye kopyala.";
          return null;
        },
        hints: ["XLAT indisi her zaman AL'den alır."],
        solution: ["MOV AL, DL", "XLAT"],
      };
    },
  },
  {
    name: "sonucu sakla",
    make(r, first) {
      const t = [0x41, 0x42, 0x43, 0x44, 0x46];
      const a0 = first ? 2 : int(r, 0, 4);
      const cases = [...new Set([a0, 0, 2, 4])];
      return {
        kind: "write",
        title: "Notu harfe çevir ve sakla",
        prompt:
          "AL'de not grubu (0–4), BX harf tablosunu gösteriyor. Harfi XLAT ile bul ve harf değişkenine yaz. İki satır.",
        init: { AL: a0, BX: 0x200 },
        code: ["", "", "notlar db 'ABCDF'", "harf db 0", "sonraki db 0"],
        blanks: [0, 1],
        answer: ["XLAT", "MOV [harf], AL"],
        allowed: ["MOV", "XLAT", "XLATB", "LEA"],
        tests: cases.map((a) => ({
          init: { AX: 0x7700 | a, BX: 0x200 },
          expect: { "b:0x205": t[a] as number, "b:0x206": 0 },
        })),
        diagnose(lines) {
          const t2 = lines.map((l) => normalizeAsm(l));
          if (t2[1] === "MOV HARF, AL")
            return "Belleğe yazmak için köşeli parantez: [harf].";
          if (t2[1] === "MOV [HARF], AX")
            return "harf bir bayt; AX iki bayt yazar ve sonraki baytı bozar.";
          return null;
        },
        hints: ["Önce çevir, sonra AL'yi belleğe yaz."],
        solution: ["XLAT", "MOV [harf], AL"],
      };
    },
  },
]);

export const L_XLAT: LessonContent = {
  id: "asm8086.a11-xlat",
  topic: "asm8086.A11.xlat",
  why: "Bazı dönüşümleri hesaplamak yerine hazır bir tablodan okumak daha hızlı ve basittir. XLAT, bir baytı tablodaki karşılığıyla tek komutta değiştirir.",
  use: "Sayıyı onaltılık karaktere çevirmek, karakter kodlarını dönüştürmek, hazır sonuç tablolarından okumak.",
  intro: [
    {
      heading: "XLAT",
      paragraphs: [
        "XLAT (translate) işlenen almaz: AL ← [BX + AL]. BX tablonun başını, AL indisi gösterir; okunan bayt AL'ye yazılır. Tablo en çok 256 bayttır; ilk öğenin indisi 0'dır. Yalnız AL değişir.",
      ],
      table: {
        head: ["Adım", "Satır"],
        rows: [
          ["Tablo adresi", "LEA BX, [rakam]"],
          ["İndis", "MOV AL, 11"],
          ["Çeviri", "XLAT → AL = 'B' (42h)"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "BX = 0300h, AL = 2 ve tablonun baytları 41h, 42h, 43h. XLAT ne okur? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "LEA BX, [rakam]",
      "MOV AL, 12",
      "XLAT",
      "rakam db '0123456789ABCDEF'",
    ],
    init: { AX: 0, BX: 0 },
    show: ["BX", "AL"],
    format: "hex",
    assumption: DATA_NOTE,
    notes: [
      "Başlangıç.",
      "BX = 0200h (tablo).",
      "AL = 12 (0Ch).",
      "AL = [0200h + 0Ch] = 'C' = 43h.",
    ],
    expect: { BX: 0x200, AL: 0x43 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Önce eski AL ile 0300h + 2 = 0302h hesaplanır. Üçüncü bayt AL’ye gelir. AL artık 43h olduğundan sonraki XLAT için indis yeniden hazırlanmalıdır.",
      ],
    },
    {
      heading: "Neden [BX+AL] yazılamaz?",
      paragraphs: [
        "8086 adreslerinde AL kullanılamaz; XLAT bu özel toplamı tek başına yapan komuttur. NASM'de XLATB yazımı da kabul edilir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Çeviri tablosu",
      en: "translation table",
      meaning: "Her indis için bir karşılık baytı tutan tablo.",
    },
  ],
  mistakes: [
    {
      mistake: "BX'e tablonun değerini yüklemek",
      why: "MOV BX, [tablo] yazılır.",
      fix: "LEA BX, [tablo] ya da MOV BX, tablo.",
    },
    {
      mistake: "İndisi AL dışında bir yazmaçta bırakmak",
      why: "XLAT'ın işlenen almadığı unutulur.",
      fix: "İndis her zaman AL'de.",
    },
  ],
  realWorld: [
    "Eski terminal yazılımları ASCII ile EBCDIC karakter kodları arasında XLAT ve 256 baytlık bir tabloyla çeviri yapardı.",
  ],
  exercises: [XL_EASY, XL_MEDIUM, XL_HARD],
  sources: [XCHG_TEXT],
};

// ---------------------------------------------------------------------------
// A11.lds-les
// ---------------------------------------------------------------------------

const LD_EASY = generator("kolay-lds-les", 1, "Kolay", [
  {
    name: "işaretçi düzeni",
    make(r, first) {
      const off = first ? 0x0065 : int(r, 0x10, 0xff00);
      const seg = first ? 0x3b4c : int(r, 0x1000, 0xf000);
      const askSeg = first ? true : r() < 0.5;
      return {
        kind: "choice",
        title: "Uzak işaretçi",
        prompt: `isaretci dw ${hex4(off)}, ${hex4(seg)} tanımında hangi sözcük ${askSeg ? "segment" : "ofset"}tir?`,
        code: [],
        questions: [
          mcq(r, "a", "Sözcük", hex4(askSeg ? seg : off), [
            {
              text: hex4(askSeg ? off : seg),
              why: "Düşük adresteki sözcük ofset, yüksek adresteki segmenttir (Intel Şekil 2-14).",
            },
          ]),
        ],
        hints: ["Önce ofset, sonra segment."],
        solution: [`Ofset ${hex4(off)}, segment ${hex4(seg)}.`],
      };
    },
  },
  {
    name: "ne değişir",
    make(r, first) {
      const op = first ? "LDS" : pick(r, ["LDS", "LES"]);
      const reg = first ? "SI" : pick(r, ["SI", "DI", "BX"]);
      const sreg = op === "LDS" ? "DS" : "ES";
      return {
        kind: "choice",
        title: "Hangi yazmaçlar değişir?",
        prompt: `${op} ${reg}, [isaretci] hangi yazmaçları değiştirir?`,
        code: [],
        questions: [
          mcq(r, "a", "Yazmaçlar", `${reg} ve ${sreg}`, [
            {
              text: `Yalnız ${reg}`,
              why: `${op} segment sözcüğünü ${sreg}'ye yükler.`,
            },
            {
              text: `${reg} ve ${op === "LDS" ? "ES" : "DS"}`,
              why: `${op}: load pointer using ${sreg}.`,
            },
            {
              text: `${sreg} ve SS`,
              why: "Ofset hedef yazmaca gider; SS değişmez.",
            },
          ]),
        ],
        hints: ["LDS → DS, LES → ES."],
        solution: [
          `Ofset hedef yazmaca (${reg}), segment ${sreg} yazmacına yüklenir.`,
        ],
      };
    },
  },
  {
    name: "kurallar",
    make(r, first) {
      const bank = [
        {
          q: "LDS SI, BX geçerli mi?",
          a: "Hayır; kaynak bellek işleneni olmalı",
          w: ["Evet", "Yalnız BX çiftse"],
          why: "İşaretçi 32 bittir ve bellekten okunur.",
        },
        {
          q: "LDS ile DS değiştikten sonra [x] gibi bir değişkene erişmek neden dikkat ister?",
          a: "Değişkenler artık yeni segmentten okunur",
          w: ["Erişim yasaklanır", "Hiçbir fark olmaz"],
          why: "Varsayılan veri segmenti DS'dir.",
        },
        {
          q: "LES DI, [p] hangi işe hazırlık için kullanışlıdır?",
          a: "Başka segmentteki hedef dizisine yazmaya (ES:DI)",
          w: ["Yığına itmeye", "Kesme çağırmaya"],
          why: "Dizi komutlarının hedefi ES:DI'dır.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "LDS ve LES",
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
        hints: ["Uzak işaretçi = segment + ofset."],
        solution: [it.a],
      };
    },
  },
]);

const LD_MEDIUM = generator("orta-lds-les", 1, "Orta", [
  {
    name: "LDS izle",
    make(r, first) {
      const off = first ? 0x0010 : int(r, 0x10, 0xff00);
      const seg = first ? 0x2000 : int(r, 0x1000, 0xf000);
      const code = ["LDS SI, [uzak]", `uzak dw ${hex4(off)}, ${hex4(seg)}`];
      return {
        kind: "predict",
        title: "İşaretçiyi yükle",
        prompt: `Program bitince SI ve DS kaç olur? (onaltılık) ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["SI", "DS"]),
        traps: [
          {
            values: { SI: seg, DS: off },
            message: "Düşük adresteki sözcük ofsettir ve hedef yazmaca gider.",
          },
        ],
        hints: ["Ofset → SI, segment → DS."],
        solution: [`SI = ${hex4(off)}, DS = ${hex4(seg)}.`],
      };
    },
  },
  {
    name: "LES izle",
    make(r, first) {
      const off = first ? 0x0100 : int(r, 0x10, 0xff00);
      const seg = first ? 0xb800 : int(r, 0x1000, 0xf000);
      const code = [
        "MOV DI, 5",
        "LES DI, [hedef]",
        `hedef dw ${hex4(off)}, ${hex4(seg)}`,
      ];
      return {
        kind: "predict",
        title: "Ekran işaretçisi",
        prompt: `Program bitince DI, ES ve DS kaç olur? (onaltılık) ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["DI", "ES", "DS"]),
        traps: [
          {
            values: { DI: off, ES: 0, DS: seg },
            message: "LES segmenti ES'ye yükler; DS değişmez.",
          },
        ],
        hints: ["LES: ofset DI'ya, segment ES'ye."],
        solution: [`DI = ${hex4(off)}, ES = ${hex4(seg)}, DS = 0000h.`],
      };
    },
  },
  {
    name: "dökümden işaretçi",
    make(r, first) {
      const off = first ? 0x1234 : int(r, 0x0101, 0xfefe);
      const seg = first ? 0x5678 : int(r, 0x1010, 0xefef);
      const bytes = [off & 0xff, off >> 8, seg & 0xff, seg >> 8];
      return {
        kind: "predict",
        title: "Dökümü oku",
        prompt: `Bellek dökümü: ${bytes.map(hex2).join(" ")}. Bu dört bayt bir uzak işaretçi. Segment ve ofset kaçtır? (onaltılık)`,
        code: [],
        fields: [
          { key: "SEG", label: "Segment", answer: seg, format: "hex" },
          { key: "OFS", label: "Ofset", answer: off, format: "hex" },
        ],
        traps: [
          {
            values: { SEG: off, OFS: seg },
            message: "İlk sözcük (düşük adres) ofsettir.",
          },
        ],
        hints: [
          "İkişer bayt ayır; her sözcükte ikinci bayt yüksek anlamlıdır.",
          "İlk sözcük ofset.",
        ],
        solution: [`Ofset ${hex4(off)}, segment ${hex4(seg)}.`],
      };
    },
  },
]);

const LD_HARD = generator("zor-lds-les", 1, "Zor", [
  {
    name: "LES yaz",
    make(r) {
      const off = int(r, 0x10, 0xff00);
      const seg = int(r, 0x1000, 0xf000);
      return {
        kind: "write",
        title: "Hedefi hazırla",
        prompt: "ES:DI, ekran işaretçisindeki adresi göstermeli. Tek satır.",
        init: {},
        code: ["", `ekran dw ${hex4(off)}, ${hex4(seg)}`],
        blanks: [0],
        answer: ["LES DI, [ekran]"],
        allowed: ["LES", "LDS", "MOV", "LEA"],
        tests: [{ init: {}, expect: { DI: off, ES: seg } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^LDS/.test(t)) return "LDS, DS'yi değiştirir; hedef ES olmalı.";
          if (/^LEA/.test(t))
            return "LEA işaretçinin kendi adresini verir; içindeki adresi yüklemez.";
          return null;
        },
        hints: [
          "İşaretçinin ikinci sözcüğünü ek segmente yükleyen komutu düşün.",
        ],
        solution: ["LES DI, [ekran]"],
      };
    },
  },
  {
    name: "LDS yaz",
    make(r) {
      const off = int(r, 0x10, 0xff00);
      const seg = int(r, 0x1000, 0xf000);
      return {
        kind: "write",
        title: "Kaynağı hazırla",
        prompt: "DS:SI, kaynak işaretçisindeki adresi göstermeli. Tek satır.",
        init: {},
        code: ["", `kaynak dw ${hex4(off)}, ${hex4(seg)}`],
        blanks: [0],
        answer: ["LDS SI, [kaynak]"],
        allowed: ["LES", "LDS", "MOV", "LEA"],
        tests: [{ init: {}, expect: { SI: off, DS: seg } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^LES/.test(t)) return "LES, ES'yi değiştirir; hedef DS olmalı.";
          if (/^MOV SI, \[KAYNAK\]/.test(t))
            return "MOV yalnız ofseti alır; segment de yüklenmeli.";
          return null;
        },
        hints: [
          "İşaretçinin ikinci sözcüğünü veri segmentine yükleyen komutu düşün.",
        ],
        solution: ["LDS SI, [kaynak]"],
      };
    },
  },
  {
    name: "işaretçi tanımla",
    make(r) {
      const off = int(r, 0x10, 0xff00);
      const seg = int(r, 0x1000, 0xf000);
      return {
        kind: "write",
        title: "İşaretçiyi tanımla",
        prompt: `${hex4(seg)}:${hex4(off)} adresini gösteren bir uzak işaretçi tanımla, ardından ES:DI'ya yükle.`,
        init: {},
        code: ["LES DI, [isaretci]", ""],
        blanks: [1],
        answer: [`isaretci dw ${hex4(off)}, ${hex4(seg)}`],
        allowed: ["DW", "DB"],
        tests: [{ init: {}, expect: { DI: off, ES: seg } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t.includes(`${hex4(seg)}, ${hex4(off)}`.toUpperCase()))
            return "Sıra ters: önce ofset, sonra segment.";
          return null;
        },
        hints: ["dw ofset, segment."],
        solution: [`isaretci dw ${hex4(off)}, ${hex4(seg)}`],
      };
    },
  },
]);

export const L_LDS: LessonContent = {
  id: "asm8086.a11-lds-les",
  topic: "asm8086.A11.lds-les",
  why: "Başka bir segmentteki veriye ulaşmak için hem segment hem ofset gerekir. LDS ve LES ikisini tek komutta yükler; dizi komutları (A15) bu hazırlığı ister.",
  use: "Ekran belleğine ya da başka segmentteki bir tampona erişim, uzak işaretçi tablolarını kullanmak.",
  intro: [
    {
      heading: "Uzak işaretçi",
      paragraphs: [
        "Uzak işaretçi (far pointer) 32 bittir: düşük adresteki sözcük ofset, yüksek adresteki sözcük segment. NASM'de: isaretci dw ofset, segment.",
      ],
    },
    {
      heading: "LDS ve LES",
      paragraphs: [
        "LDS hedef, [işaretçi]: ofset hedef yazmaca (16 bitlik genel yazmaç), segment DS'ye. LES aynısını ES ile yapar. Kaynak bellek işleneni olmalıdır; bayraklar değişmez. Yaygın kullanım: LDS SI, [..] dizi kaynağı, LES DI, [..] dizi hedefi için.",
      ],
      table: {
        head: ["Satır", "Hedef yazmaç", "Segment"],
        rows: [
          ["LDS SI, [p]", "SI = ofset", "DS = segment"],
          ["LES DI, [p]", "DI = ofset", "ES = segment"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Bir uzak işaretçinin dört baytı 34h, 12h, 78h, 56h. LES DI sonrasında ES ve DI nedir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["LES DI, [ekran]", "MOV AX, ES", "ekran dw 00A0h, 0B800h"],
    init: { AX: 0, DI: 0, ES: 0 },
    show: ["DI", "ES", "AX"],
    format: "hex",
    assumption: DATA_NOTE,
    notes: [
      "Başlangıç.",
      "DI = 00A0h, ES = 0B800h: ES:DI ekranın ikinci satırını gösterir.",
      "AX = ES (kontrol için).",
    ],
    expect: { DI: 0xa0, ES: 0xb800, AX: 0xb800 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "İlk iki bayt düşükten yükseğe 1234h ofsetini verir. Son iki bayt 5678h segmentini verir. Sonuç ES:DI = 5678h:1234h. İşaretçinin bulunduğu yer ile gösterdiği yer farklı olabilir.",
      ],
    },
    {
      heading: "Dikkat",
      paragraphs: [
        "LDS DS'yi değiştirdiği için, sonraki [değişken] erişimleri yeni segmentten yapılır. Eski DS gerekiyorsa önce saklanmalıdır (yığın, A14).",
      ],
    },
  ],
  terms: [
    {
      tr: "Uzak işaretçi",
      en: "far pointer",
      meaning: "Segment ve ofsetten oluşan 32 bitlik adres.",
    },
  ],
  mistakes: [
    {
      mistake: "İşaretçide segmenti önce yazmak",
      why: "segment:ofset gösterimi.",
      fix: "Bellekte önce ofset, sonra segment.",
    },
    {
      mistake: "LDS sonrası değişkenlere eski segmentten erişileceğini sanmak",
      why: "DS'nin değiştiği unutulur.",
      fix: "Gerekirse DS'yi sakla ve geri yükle.",
    },
  ],
  realWorld: [
    "DOS kesme vektör tablosu her kesme için bir uzak işaretçi tutar; programlar bu işaretçileri LDS/LES ile okur.",
  ],
  exercises: [LD_EASY, LD_MEDIUM, LD_HARD],
  sources: [LDS_TEXT, POINTER],
};
