/** A15 Dizi komutları: yön bayrağı ve REP, MOVS/LODS/STOS, CMPS/SCAS. Özgün Türkçe anlatım. */
import { hex2, hex4 } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import { choose, fields, intel, mcq, memFields, mk } from "./common.ts";

const STR_INTRO = intel(
  'Bölüm 2.7 "String Instructions", s. 2-40 (PDF s. 63), Tablo 2-12 ve Tablo 2-13: kaynak DS:SI, hedef ES:DI; CX tekrar sayacı; DF = 0 ise SI/DI artar, 1 ise azalır; ZF CMPS/SCAS tekrarını bitirir; dizi en çok 64 KB.',
);
const STR_PRIM = intel(
  "Bölüm 2.7, Şekil 2-33 s. 2-41 (PDF s. 64); s. 2-42–2-43 (PDF s. 65–66): SI/DI her adımda bayt için 1, sözcük için 2 değişir; REP/REPE/REPNE önekleri; MOVS ve MOVSB/MOVSW; CMPS bayrakları günceller, işlenenleri değiştirmez; SCAS AL/AX ile ES:DI öğesini karşılaştırır; LODS DS:SI öğesini AL/AX'e yükler, tekrarlanması anlamsızdır; STOS AL/AX'i ES:DI'ya yazar.",
);
const DF_TEXT = intel(
  'Bölüm 2.7 "Processor Control Instructions", CLD ve STD, s. 2-47 (PDF s. 70): yalnız DF\'yi değiştirir.',
);
const STR_TABLE = intel(
  "Bölüm 2.8, Tablo 2-21: CLD ve CMPS s. 2-53 (PDF s. 76), LODS s. 2-60 (PDF s. 83), MOVS s. 2-61 (PDF s. 84), REP s. 2-63 (PDF s. 86), REPE/REPNE s. 2-64 (PDF s. 87), SCAS s. 2-65 (PDF s. 88), STD s. 2-66 (PDF s. 89).",
);
const NASM_NOTE =
  "NASM'de dizi komutları sonekli yazılır (MOVSB, MOVSW, LODSB …); işlenenli MOVS biçimi kullanılmaz.";

const STR = [
  "MOV",
  "LEA",
  "ADD",
  "SUB",
  "INC",
  "DEC",
  "AND",
  "OR",
  "XOR",
  "NOT",
  "CMP",
  "CLD",
  "STD",
  "MOVSB",
  "MOVSW",
  "LODSB",
  "LODSW",
  "STOSB",
  "STOSW",
  "CMPSB",
  "CMPSW",
  "SCASB",
  "SCASW",
  "JMP",
  "JE",
  "JNE",
  "JZ",
  "JNZ",
  "JCXZ",
  "LOOP",
];
const NOTE = "Veriler DS:0200h'den başlar; DS = ES = 0.";
const WORDS = ["ABCD", "KEDI", "MAVI", "OKUL", "DERS"];
const db = (s: string) => `'${s}'`;
const bytes = (s: string) => [...s].map((c) => c.charCodeAt(0));

// ---------- Yön bayrağı ve REP ----------

const YON_EASY = generator("yon-kolay", 1, "Kolay", [
  {
    name: "SI ve DI ilerler",
    make(r, first) {
      const k = first ? 2 : int(r, 1, 3);
      const op = first ? "MOVSB" : pick(r, ["MOVSB", "MOVSW"]);
      const size = op === "MOVSB" ? 1 : 2;
      const code = [
        "CLD",
        "LEA SI, [kaynak]",
        "LEA DI, [hedef]",
        ...Array.from({ length: k }, () => op),
        "kaynak db 'ABCDEFGH'",
        "hedef db 0, 0, 0, 0, 0, 0, 0, 0",
      ];
      return {
        kind: "predict",
        title: "Her adımda ne kadar?",
        prompt: `${NOTE} kaynak 0200h, hedef 0208h. Satırlardan sonra SI ve DI kaç olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["SI", "DI"], () => "hex"),
        traps:
          size === 2
            ? [
                {
                  values: { SI: 0x200 + k, DI: 0x208 + k },
                  message:
                    "MOVSW sözcük kopyalar: SI ve DI her adımda 2 artar.",
                },
              ]
            : [
                {
                  values: { SI: 0x200 + 2 * k, DI: 0x208 + 2 * k },
                  message: "MOVSB bayt kopyalar: her adımda 1.",
                },
              ],
        hints: ["DF = 0: artar.", `${op}: öğe boyu ${size}.`],
        solution: [
          `SI = ${hex4(0x200 + k * size)}, DI = ${hex4(0x208 + k * size)}.`,
        ],
      };
    },
  },
  {
    name: "geriye doğru",
    make(r, first) {
      const k = first ? 2 : int(r, 1, 4);
      const code = [
        "STD",
        "LEA SI, [kaynak+7]",
        "LEA DI, [hedef+7]",
        ...Array.from({ length: k }, () => "MOVSB"),
        "kaynak db 'ABCDEFGH'",
        "hedef db 0, 0, 0, 0, 0, 0, 0, 0",
      ];
      return {
        kind: "predict",
        title: "Yön bayrağı 1",
        prompt: `${NOTE} kaynak 0200h, hedef 0208h. Satırlardan sonra SI ve DI kaç olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["SI", "DI"], () => "hex"),
        traps: [
          {
            values: { SI: 0x207 + k, DI: 0x20f + k },
            message: "STD, DF = 1 yapar: SI ve DI her adımda azalır.",
          },
        ],
        hints: ["Başlangıç: SI = 0207h, DI = 020Fh.", "DF = 1: geri."],
        solution: [
          `SI = ${hex4(0x207 - k)}, DI = ${hex4(0x20f - k)}: son ${k} bayt sondan başa kopyalandı.`,
        ],
      };
    },
  },
  {
    name: "kurallar",
    make(r, first) {
      const bank = [
        {
          q: "MOVSB kaynağı ve hedefi nereden alır?",
          a: "Kaynak DS:SI, hedef ES:DI",
          w: [
            "Kaynak ES:SI, hedef DS:DI",
            "İkisi de DS",
            "Kaynak SI, hedef BX",
          ],
          why: "Hedef dizisi her zaman ek segmentte (ES) bulunur.",
        },
        {
          q: "CLD hangi bayrağı değiştirir?",
          a: "Yalnız DF (0 yapar)",
          w: ["DF ve CF", "Bütün bayrakları", "Yalnız CF"],
          why: "CLD ve STD yalnız yön bayrağına dokunur.",
        },
        {
          q: "CX = 0 iken REP MOVSB ne yapar?",
          a: "Hiç çalışmaz; SI, DI ve bellek değişmez",
          w: ["65536 kez çalışır", "Bir kez çalışır", "Hata verir"],
          why: "REP her tekrardan önce CX'i sınar; LOOP'tan farkı budur.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Dizi komutlarının düzeni",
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
        hints: ["SI kaynak, DI hedef; CX sayaç; DF yön."],
        solution: [it.a],
      };
    },
  },
]);

const YON_MEDIUM = generator("yon-orta", 1, "Orta", [
  {
    name: "REP sayacı",
    make(r, first) {
      const n = first ? 5 : int(r, 1, 8);
      const op = first ? "MOVSB" : pick(r, ["MOVSB", "MOVSW"]);
      const size = op === "MOVSB" ? 1 : 2;
      const code = [
        "CLD",
        "LEA SI, [kaynak]",
        "LEA DI, [hedef]",
        `MOV CX, ${n}`,
        `REP ${op}`,
        "kaynak times 16 db 1",
        "hedef times 16 db 0",
      ];
      return {
        kind: "predict",
        title: "REP kaç kez?",
        prompt: `${NOTE} kaynak 0200h, hedef 0210h. Satırlardan sonra CX, SI ve DI kaç olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["CX", "SI", "DI"], () => "hex"),
        traps: [
          {
            values: { CX: n },
            message: "REP her tekrarda CX'i 1 azaltır; bitince CX = 0.",
          },
        ],
        hints: [`${n} tekrar, her biri ${size} bayt.`],
        solution: [
          `CX = 0, SI = ${hex4(0x200 + n * size)}, DI = ${hex4(0x210 + n * size)}.`,
        ],
      };
    },
  },
  {
    name: "CX sıfırken",
    make(r, first) {
      const v = first ? 0x2a : int(r, 1, 255);
      const code = [
        "CLD",
        "LEA DI, [hedef]",
        `MOV AL, ${hex2(v)}`,
        "MOV CX, 0",
        "REP STOSB",
        "hedef db 0, 0",
      ];
      return {
        kind: "predict",
        title: "Sıfır tekrar",
        prompt: `${NOTE} hedef 0200h. STOSB, AL'deki baytı ES:DI adresine yazar ve DI'yı ilerletir (ayrıntısı sonraki derste). Satırlardan sonra DI ve hedefin ilk baytı ne olur? (onaltılık)`,
        code,
        fields: [
          ...fields(code, {}, ["DI"], () => "hex"),
          ...memFields(code, {}, [mk("b", 0x200)]),
        ],
        traps: [
          {
            values: { DI: 0x201, [mk("b", 0x200)]: v },
            message: "REP önce CX'i sınar: CX = 0 ise komut hiç çalışmaz.",
          },
        ],
        hints: ["LOOP'ta CX = 0 tuzağını hatırla; REP farklı davranır."],
        solution: ["Hiçbir şey olmaz: DI = 0200h, bayt 00h."],
      };
    },
  },
  {
    name: "ES nerede",
    make(r, first) {
      const es = first ? 1 : int(r, 1, 0x1f);
      const p = es * 16 + 0x200;
      const h5 = (n: number) =>
        `${n.toString(16).toUpperCase().padStart(5, "0")}h`;
      return {
        kind: "choice",
        title: "Hedef hangi segmentte?",
        prompt: `DS = 0, ES = ${hex4(es)}, DI = 0200h. STOSB, AL'deki baytı hedef göstergesinin (DI) gösterdiği yere yazar. Hangi fiziksel adrese yazar?`,
        code: [],
        questions: [
          mcq(r, "a", "Fiziksel adres", h5(p), [
            {
              text: h5(0x200),
              why: "Bu DS:0200h olurdu; STOS hedefi ES:DI'dır.",
            },
            { text: h5(es + 0x200), why: "Segment 16 ile çarpılır (A10)." },
            { text: h5(es * 16), why: "Ofset (DI) de eklenir." },
          ]),
        ],
        hints: ["Hedef ES:DI.", "Fiziksel = ES × 16 + DI."],
        solution: [
          `${hex4(es)} × 10h + 0200h = ${h5(p)}. Hedef dizisini kullanmadan önce ES'yi kur; bu derslerde DS = ES.`,
        ],
      };
    },
  },
]);

const YON_HARD = generator("yon-zor", 1, "Zor", [
  {
    name: "yönü kur ve kopyala",
    make(r) {
      const w = pick(r, WORDS);
      const code = [
        "LEA SI, [kaynak]",
        "LEA DI, [hedef]",
        "MOV CX, 4",
        "",
        "",
        `kaynak db ${db(w)}`,
        "hedef db 0, 0, 0, 0, 0",
      ];
      const expect: Record<string, number> = { [mk("b", 0x208)]: 0 };
      bytes(w).forEach((b, i) => {
        expect[mk("b", 0x204 + i)] = b;
      });
      return {
        kind: "write",
        title: "Dört baytı kopyala",
        prompt:
          "Önceki kod DF'yi 1 bırakmış olabilir. Önce yönü ileriye ayarla, sonra 4 baytı tek komutla kopyala. İki satır.",
        init: { DF: 1 },
        code,
        blanks: [3, 4],
        answer: ["CLD", "REP MOVSB"],
        allowed: STR,
        tests: [
          { init: { DF: 1 }, expect },
          { init: { DF: 0 }, expect },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (!t.includes("CLD"))
            return t.includes("STD")
              ? "STD geri yönü seçer; ileri için DF = 0."
              : "DF 1 kalmış olabilir: kopyadan önce yönü belirle.";
          if (t.includes("MOVSB"))
            return "Öneksiz MOVSB tek bayt kopyalar; CX kez tekrar için önek gerekir.";
          if (t.some((l) => /MOVSW/.test(l)))
            return "CX = 4 sözcük, 8 bayt kopyalar; burada bayt bayt.";
          if (t.some((l) => /STOS|LODS/.test(l)))
            return "Bellekten belleğe kopyalayan dizi komutu MOVS ailesindedir.";
          return null;
        },
        hints: ["Yön bayrağını temizle.", "Önekle tekrarla."],
        solution: [
          "CLD",
          "REP MOVSB",
          "Yönü ileriye sabitle. Her kopyada SI ve DI bir artarken CX bir azalır. Sayaç sıfırda durur.",
        ],
      };
    },
  },
  {
    name: "sayacı kur",
    make(r) {
      const n = pick(r, [2, 3, 4]);
      const code = [
        "CLD",
        "LEA SI, [kaynak]",
        "LEA DI, [hedef]",
        "",
        "REP MOVSW",
        "kaynak dw 1111h, 2222h, 3333h, 4444h",
        "hedef dw 0, 0, 0, 0, 0",
      ];
      const expect: Record<string, number> = {};
      for (let i = 0; i < 5; i++)
        expect[mk("w", 0x208 + 2 * i)] = i < n ? 0x1111 * (i + 1) : 0;
      return {
        kind: "write",
        title: `${n * 2} bayt, sözcük sözcük`,
        prompt: `kaynak dizisinin ilk ${n * 2} baytını (yani ilk ${n} sözcüğü) MOVSW ile hedefe kopyala. Sayacı kuran satırı yaz.`,
        init: {},
        code,
        blanks: [3],
        answer: [`MOV CX, ${n}`],
        allowed: STR,
        tests: [{ init: {}, expect }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === `MOV CX, ${n * 2}`)
            return "CX tekrar sayısıdır: MOVSW her tekrarda bir sözcük (2 bayt) kopyalar.";
          if (/^MOV C[LH]/.test(t))
            return "REP sayacı 16 bitlik CX'in tamamıdır.";
          if (/^MOV CX, /.test(t))
            return "CX, REP MOVSW komutunun kaç kez tekrar edeceğidir: kopyalanacak sözcük sayısı.";
          return null;
        },
        hints: ["Kaç kez tekrar?"],
        solution: [`MOV CX, ${n}`],
      };
    },
  },
  {
    name: "örtüşen kaydırma",
    make(r, first) {
      const vals = first
        ? [1, 2, 3, 4]
        : [int(r, 1, 20), int(r, 21, 40), int(r, 41, 60), int(r, 61, 80)];
      const code = [
        "LEA SI, [dizi+3]",
        "LEA DI, [dizi+4]",
        "MOV CX, 4",
        "",
        "",
        `dizi db ${vals.slice(0, 4).join(", ")}, 0`,
      ];
      const expect: Record<string, number> = {};
      [vals[0], vals[0], vals[1], vals[2], vals[3]].forEach((v, i) => {
        expect[mk("b", 0x200 + i)] = v as number;
      });
      return {
        kind: "write",
        title: "Diziyi bir sağa kaydır",
        prompt:
          "dizinin ilk 4 baytını bir bayt sağa kaydır (kaynak ve hedef örtüşüyor). SI ve DI son öğeleri gösteriyor. Yönü ayarla ve kopyala. İki satır.",
        init: {},
        code,
        blanks: [3, 4],
        answer: ["STD", "REP MOVSB"],
        allowed: STR,
        tests: [{ init: { DF: 0 }, expect }],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.includes("CLD"))
            return "İleri yönde kopya, henüz okunmamış öğelerin üstüne yazar; ayrıca SI/DI sondan başlıyor.";
          if (!t.includes("STD"))
            return "SI ve DI sonu gösteriyor: geri yön gerekir.";
          if (t.includes("MOVSB")) return "Öneksiz MOVSB tek bayt kopyalar.";
          if (t.some((l) => /MOVSW/.test(l)))
            return "Öğeler bayt; sözcük kopyası 2 baytlık adımlarla kayar.";
          return null;
        },
        hints: ["Kaynak ve hedef örtüşünce sondan başa kopyala."],
        solution: [
          "STD",
          "REP MOVSB",
          "Örtüşen bloklarda hedef kaynaktan sonraysa geriye doğru kopyalanır.",
        ],
      };
    },
  },
]);

export const L_YON: LessonContent = {
  id: "asm8086.a15-yon-ve-rep",
  topic: "asm8086.A15.yon-ve-rep",
  why: "Bellek blokları üzerinde çalışmak çok sıktır: kopyalama, doldurma, arama. 8086 bunun için tek komutla öğe işleyip göstergeleri kendiliğinden ilerleten dizi komutları ve onları donanımda tekrarlayan REP önekini sunar.",
  use: "Ekran belleğini temizleme, tampon kopyalama, metin arama.",
  intro: [
    {
      heading: "Ortak düzen",
      paragraphs: [
        "Dizi komutunda bellek kaynağı varsa varsayılan konumu DS:SI, bellek hedefi varsa konumu ES:DI’dır (hedef her zaman ES segmentinde). Her adımdan sonra SI ve/veya DI öğe boyu kadar (bayt 1, sözcük 2) değişir.",
        "Yönü DF (direction flag) belirler: DF = 0 ise artar, DF = 1 ise azalır. CLD (clear direction) DF = 0, STD (set direction) DF = 1 yapar; başka bayrağa dokunmazlar. Önceki kodun DF'yi ne bıraktığı bilinmiyorsa önce CLD yazılır.",
        "REP öneki komutu CX kez tekrarlar: her tekrardan önce CX = 0 mı diye bakar, değilse komutu yapar ve CX'i 1 azaltır. CX = 0 ile başlarsa hiç çalışmaz (LOOP'tan farkı).",
      ],
      table: {
        head: ["Yazmaç / bayrak", "Görevi"],
        rows: [
          ["DS:SI", "kaynak öğe"],
          ["ES:DI", "hedef öğe"],
          ["CX", "REP sayacı"],
          ["DF", "0 ileri (CLD), 1 geri (STD)"],
          ["AL/AX", "LODS, STOS, SCAS'ın değeri"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "SI = 0200h, DI = 0300h, CX = 3. CLD ardından REP MOVSW hangi adreslerde biter? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "CLD",
      "LEA SI, [kaynak]",
      "LEA DI, [hedef]",
      "MOV CX, 3",
      "REP MOVSB",
      "kaynak db 'ABC'",
      "hedef db 0, 0, 0",
    ],
    init: { SI: 0, DI: 0, CX: 0 },
    show: ["SI", "DI", "CX", "b:0x203", "b:0x205"],
    format: "hex",
    assumption: NOTE,
    notes: [
      "Başlangıç.",
      "DF = 0: ileri.",
      "SI = 0200h (kaynak).",
      "DI = 0203h (hedef).",
      "CX = 3.",
      "REP MOVSB: 3 bayt kopyalandı; SI = 0203h, DI = 0206h, CX = 0. Tek satır, üç tekrar.",
    ],
    expect: { SI: 0x203, DI: 0x206, CX: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "CLD yön bayrağını sıfırlar. Her sözcükte iki indis de 2 artar. Üç öğede 6 bayt taşınır. SI = 0206h, DI = 0306h, CX = 0. İlk CX sıfır olsaydı aktarım yapılmazdı.",
      ],
    },
    {
      heading: "Neden önek?",
      paragraphs: [
        "REP MOVSB ile aynı işi bir LOOP döngüsü de yapar, ama önekli biçim donanımda tekrarlanır ve çok daha hızlıdır: Tablo 2-21'e göre tek MOVS 18 saat vuruşu, REP MOVS ise 9 + tekrar başına 17 saat vuruşudur. Tekrar sırasında bir kesme gelirse işlem kaldığı yerden sürer.",
        NASM_NOTE,
      ],
    },
  ],
  terms: [
    {
      tr: "Dizi komutu",
      en: "string instruction (primitive)",
      meaning: "Bir bayt/sözcük işleyip SI/DI'yı ilerleten komut.",
    },
    {
      tr: "Yön bayrağı",
      en: "direction flag (DF)",
      meaning: "SI/DI'nın artıp azalacağını seçer.",
    },
    {
      tr: "Tekrar öneki",
      en: "repeat prefix (REP)",
      meaning: "Komutu CX kez tekrarlatan önek.",
    },
  ],
  mistakes: [
    {
      mistake: "DF'yi ayarlamadan dizi komutu kullanmak",
      why: "Önceki kod DF = 1 bırakmış olabilir.",
      fix: "Dizi komutundan önce CLD yaz: DF = 0 olur ve adresler ileri doğru artar.",
    },
    {
      mistake: "MOVSW ile bayt sayısını CX'e yazmak",
      why: "Uzunluk bayt olarak hesaplanmıştır; CX ise tekrar sayısıdır.",
      fix: "MOVSW her tekrarda 2 bayt taşır. CX'e sözcük sayısını, yani bayt sayısının yarısını yaz.",
    },
    {
      mistake: "ES'yi kurmamak",
      why: "Hedef ES:DI'dadır, DS:DI değil.",
      fix: "Gerekirse MOV AX, DS / MOV ES, AX.",
    },
  ],
  realWorld: [
    "Metin modunda ekranı silmek için ES ekran belleğine ayarlanır ve REP STOSW ile 2000 sözcük boşluk yazılır.",
  ],
  exercises: [YON_EASY, YON_MEDIUM, YON_HARD],
  sources: [STR_INTRO, STR_PRIM, DF_TEXT, STR_TABLE],
};

// ---------- MOVS, LODS, STOS ----------

const MOVS_EASY = generator("movs-kolay", 1, "Kolay", [
  {
    name: "blok kopyası",
    make(r, first) {
      const w = first ? "KEDI" : pick(r, WORDS);
      const n = first ? 2 : int(r, 1, 4);
      const code = [
        "CLD",
        "LEA SI, [kaynak]",
        "LEA DI, [hedef]",
        `MOV CX, ${n}`,
        "REP MOVSB",
        `kaynak db ${db(w)}`,
        "hedef db '----'",
      ];
      const keys = [
        mk("b", 0x204 + n - 1),
        ...(n < 4 ? [mk("b", 0x204 + n)] : []),
      ];
      return {
        kind: "predict",
        title: "Ne kopyalandı?",
        prompt: `${NOTE} kaynak 0200h, hedef 0204h. Satırlardan sonra hedefin baytları ne olur? (onaltılık, ASCII)`,
        code,
        fields: memFields(code, {}, keys),
        traps:
          n < 4
            ? [
                {
                  values: { [mk("b", 0x204 + n)]: w.charCodeAt(n) },
                  message: `CX = ${n}: yalnız ${n} bayt kopyalanır; sonrası '-' (2Dh) kalır.`,
                },
              ]
            : [],
        hints: [`${n} bayt kopyalanır.`, "'-' = 2Dh."],
        solution: [`Hedef: '${w.slice(0, n)}${"-".repeat(4 - n)}'.`],
      };
    },
  },
  {
    name: "STOS ile doldur",
    make(r, first) {
      const v = first ? 0x20 : int(r, 0x21, 0x7e);
      const n = first ? 3 : int(r, 1, 4);
      const code = [
        "CLD",
        "LEA DI, [satir]",
        `MOV AL, ${hex2(v)}`,
        `MOV CX, ${n}`,
        "REP STOSB",
        "satir db 'xxxxx'",
      ];
      return {
        kind: "predict",
        title: "Aynı değerle doldur",
        prompt: `${NOTE} satir 0200h. Satırlardan sonra DI (onaltılık) ve iki bayt ne olur?`,
        code,
        fields: [
          ...fields(code, {}, ["DI"], () => "hex"),
          ...memFields(code, {}, [mk("b", 0x200 + n - 1), mk("b", 0x200 + n)]),
        ],
        traps: [
          {
            values: { DI: 0x200 + n - 1 },
            message: "DI son yazılan baytın bir sonrasını gösterir.",
          },
        ],
        hints: ["STOSB AL'yi ES:DI'ya yazar ve DI'yı ilerletir.", "'x' = 78h."],
        solution: [
          `İlk ${n} bayt ${hex2(v)}; sonraki 'x' (78h); DI = ${hex4(0x200 + n)}.`,
        ],
      };
    },
  },
  {
    name: "LODS",
    make(r, first) {
      const w = first ? "ABCD" : pick(r, WORDS);
      const k = first ? 2 : int(r, 1, 4);
      const code = [
        "CLD",
        "LEA SI, [metin]",
        ...Array.from({ length: k }, () => "LODSB"),
        `metin db ${db(w)}`,
      ];
      return {
        kind: "predict",
        title: "Birer birer oku",
        prompt: `${NOTE} metin 0200h. Satırlardan sonra AL ve SI kaç olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["AL", "SI"], () => "hex"),
        traps:
          k > 1
            ? [
                {
                  values: { AL: w.charCodeAt(0) },
                  message: "Her LODSB AL'nin üstüne yazar; son okunan kalır.",
                },
              ]
            : [],
        hints: ["LODSB: AL = DS:[SI], SI + 1."],
        solution: [
          `${k}. karakter '${w[k - 1]}' = ${hex2(w.charCodeAt(k - 1))}; SI = ${hex4(0x200 + k)}.`,
        ],
      };
    },
  },
]);

const MOVS_MEDIUM = generator("movs-orta", 1, "Orta", [
  {
    name: "oku, değiştir, yaz",
    make(r, first) {
      const w = first ? "kedi" : pick(r, ["kedi", "mavi", "okul", "ders"]);
      const op = first
        ? "AND AL, 0DFh"
        : pick(r, ["AND AL, 0DFh", "ADD AL, 1", "XOR AL, 20h"]);
      const f = (c: number) =>
        op.startsWith("AND")
          ? c & 0xdf
          : op.startsWith("ADD")
            ? (c + 1) & 0xff
            : c ^ 0x20;
      const code = [
        "CLD",
        "LEA SI, [kaynak]",
        "LEA DI, [hedef]",
        "MOV CX, 4",
        "don:",
        "LODSB",
        op,
        "STOSB",
        "LOOP don",
        `kaynak db ${db(w)}`,
        "hedef db 0, 0, 0, 0",
      ];
      return {
        kind: "predict",
        title: "LODS + STOS döngüsü",
        prompt: `${NOTE} kaynak 0200h, hedef 0204h. Program bitince hedefin ilk ve son baytı ne olur? (onaltılık)`,
        code,
        fields: memFields(code, {}, [mk("b", 0x204), mk("b", 0x207)]),
        traps: [
          {
            values: {
              [mk("b", 0x204)]: w.charCodeAt(0),
              [mk("b", 0x207)]: w.charCodeAt(3),
            },
            message:
              "LODSB ile STOSB arasındaki komut her karakteri değiştirir.",
          },
        ],
        hints: [
          `'${w[0]}' = ${hex2(w.charCodeAt(0))}, '${w[3]}' = ${hex2(w.charCodeAt(3))}.`,
        ],
        solution: [
          `${hex2(w.charCodeAt(0))} → ${hex2(f(w.charCodeAt(0)))}, ${hex2(w.charCodeAt(3))} → ${hex2(f(w.charCodeAt(3)))}.`,
        ],
      };
    },
  },
  {
    name: "sözcük kopyası",
    make(r, first) {
      const a = first ? 0x1234 : int(r, 1, 0xffff);
      const b = first ? 0xabcd : int(r, 1, 0xffff);
      const code = [
        "CLD",
        "LEA SI, [kaynak]",
        "LEA DI, [hedef]",
        "MOV CX, 2",
        "REP MOVSW",
        `kaynak dw ${hex4(a)}, ${hex4(b)}`,
        "hedef dw 0, 0, 0",
      ];
      return {
        kind: "predict",
        title: "MOVSW",
        prompt: `${NOTE} kaynak 0200h, hedef 0204h. Satırlardan sonra hedefin ikinci sözcüğü ve DI ne olur? (onaltılık)`,
        code,
        fields: [
          ...memFields(code, {}, [mk("w", 0x206)]),
          ...fields(code, {}, ["DI"], () => "hex"),
        ],
        traps: [
          {
            values: { DI: 0x206 },
            message: "MOVSW her tekrarda DI'yı 2 artırır: 2 tekrar, 4 bayt.",
          },
        ],
        hints: ["İki sözcük = 4 bayt."],
        solution: [`[0206h] = ${hex4(b)}, DI = 0208h.`],
      };
    },
  },
  {
    name: "hangi komut",
    make(r, first) {
      const bank = [
        {
          q: "REP LODSB neden pek kullanılmaz?",
          a: "Her tekrar AL'nin üstüne yazar; yalnız son öğe kalır",
          w: ["8086'da geçersizdir", "SI ilerlemez", "Bayrakları bozar"],
          why: "LODS yazmaca yükler; tekrarlanınca önceki değerler kaybolur.",
        },
        {
          q: "Bir diziyi tek değerle doldurmanın en kısa yolu?",
          a: "AL'ye değeri koy, REP STOSB",
          w: ["REP LODSB", "REP MOVSB", "REP SCASB"],
          why: "STOS AL/AX'i ES:DI'ya yazar ve DI'yı ilerletir.",
        },
        {
          q: "STOSB, AL'yi nereye yazar?",
          a: "ES:DI",
          w: ["DS:SI", "DS:DI", "ES:SI"],
          why: "Hedef her zaman ES:DI.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Doğru dizi komutu",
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
        hints: ["MOVS: bellek → bellek. LODS: bellek → AL. STOS: AL → bellek."],
        solution: [it.a],
      };
    },
  },
]);

const MOVS_HARD = generator("movs-zor", 1, "Zor", [
  {
    name: "tamponu sıfırla",
    make(r) {
      const n = pick(r, [3, 5, 7]);
      const code = [
        "CLD",
        "LEA DI, [tampon]",
        `MOV CX, ${n}`,
        "",
        "",
        "tampon db 'abcdefgh'",
      ];
      const expect: Record<string, number> = {};
      for (let i = 0; i < 8; i++)
        expect[mk("b", 0x200 + i)] = i < n ? 0 : 0x61 + i;
      return {
        kind: "write",
        title: "İlk baytları sıfırla",
        prompt: `tampon dizisinin ilk ${n} baytını 0 yap; sonrası değişmesin. İki satır.`,
        init: { AX: 0x4141 },
        code,
        blanks: [3, 4],
        answer: ["MOV AL, 0", "REP STOSB"],
        allowed: STR,
        tests: [{ init: { AX: 0x4141, SI: 0x203 }, expect }],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /STOSW/.test(l)))
            return "STOSW her tekrarda 2 bayt yazar; CX bayt sayısı.";
          if (t.some((l) => /MOVSB|LODSB/.test(l)))
            return "Sabit değerle doldurmak: AL'yi ES:DI'ya yazan komut.";
          if (
            !t.some((l) =>
              /^(MOV AL, 0|XOR AL, AL|SUB AL, AL|AND AL, 0)$/.test(l),
            )
          )
            return "Yazılacak değer AL'de olmalı; AL şu an 41h.";
          if (t.includes("STOSB")) return "Öneksiz STOSB tek bayt yazar.";
          return null;
        },
        hints: ["Değeri AL'ye koy.", "Önekle tekrarla."],
        solution: ["MOV AL, 0", "REP STOSB"],
      };
    },
  },
  {
    name: "büyük harfe çevir",
    make(r) {
      const w = pick(r, ["kedi", "mavi", "okul", "ders"]);
      const code = (s: string) => [
        "CLD",
        "LEA SI, [metin]",
        "LEA DI, [metin]",
        "MOV CX, 4",
        "don:",
        "",
        "AND AL, 0DFh",
        "",
        "LOOP don",
        `metin db ${db(s)}`,
      ];
      const cases = [w, "aBcD", "ZzZz"];
      return {
        kind: "write",
        title: "Yerinde büyüt",
        prompt:
          "metin dizisini yerinde büyük harfe çevir: SI ve DI aynı diziyi gösteriyor. Döngüde AND komutundan önceki ve sonraki satırı yaz.",
        init: {},
        code: code(w),
        blanks: [5, 7],
        answer: ["LODSB", "STOSB"],
        allowed: STR,
        tests: cases.map((s) => {
          const expect: Record<string, number> = {};
          bytes(s).forEach((b, i) => {
            expect[mk("b", 0x200 + i)] = b & 0xdf;
          });
          return { init: {}, code: code(s), expect };
        }),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "STOSB") return "Önce oku (LODSB), sonra yaz (STOSB).";
          if (t.some((l) => /MOVSB/.test(l)))
            return "MOVSB değeri AL'den geçirmez; AND uygulanamaz.";
          if (t.some((l) => /W$/.test(l)))
            return "Metin bayt dizisi: B sonekli komutlar.";
          if (!t.includes("STOSB"))
            return "AND ile değişen AL belleğe geri yazılmazsa metin değişmez.";
          return null;
        },
        hints: ["Karakteri AL'ye al.", "Değişen AL'yi geri yaz."],
        solution: ["LODSB", "STOSB"],
      };
    },
  },
  {
    name: "göstergeleri kur",
    make(r) {
      const w = pick(r, WORDS);
      const code = [
        "",
        "",
        "MOV CX, 4",
        "CLD",
        "REP MOVSB",
        `kaynak db ${db(w)}`,
        "hedef db 0, 0, 0, 0",
      ];
      const expect: Record<string, number> = {};
      bytes(w).forEach((b, i) => {
        expect[mk("b", 0x200 + i)] = b;
        expect[mk("b", 0x204 + i)] = b;
      });
      return {
        kind: "write",
        title: "Kaynak ve hedefi göster",
        prompt:
          "kaynak dizisi hedefe kopyalanacak. SI ve DI'yı hazırlayan iki satırı yaz.",
        init: {},
        code,
        blanks: [0, 1],
        answer: ["LEA SI, [kaynak]", "LEA DI, [hedef]"],
        allowed: STR,
        tests: [{ init: {}, expect }],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^LEA SI, \[HEDEF\]/.test(l)))
            return "SI kaynağı, DI hedefi gösterir; yönler ters.";
          if (t.some((l) => /^MOV (SI|DI), \[/.test(l)))
            return "MOV [..] değeri okur; adres için LEA (ya da köşeli parantezsiz etiket).";
          if (
            !t.some((l) => /^(LEA|MOV) SI/.test(l)) ||
            !t.some((l) => /^(LEA|MOV) DI/.test(l))
          )
            return "İki gösterge de kurulmalı: SI kaynağı, DI hedefi.";
          return null;
        },
        hints: ["SI = kaynağın adresi.", "DI = hedefin adresi."],
        solution: ["LEA SI, [kaynak]", "LEA DI, [hedef]"],
      };
    },
  },
]);

export const L_MOVS: LessonContent = {
  id: "asm8086.a15-movs-lods-stos",
  topic: "asm8086.A15.movs-lods-stos",
  why: "Bellek bloklarını kopyalamak ve doldurmak programların en sık işlerindendir; MOVS, LODS ve STOS bunu tek komut ya da kısa bir döngüyle yapar.",
  use: "Tampon kopyalama, diziyi sıfırlama, metni karakter karakter dönüştürme.",
  intro: [
    {
      heading: "Üç taşıma komutu",
      paragraphs: [
        "MOVSB/MOVSW: DS:SI'daki öğeyi ES:DI'ya kopyalar; SI ve DI ilerler. REP ile bir bellek bloğu tek satırda kopyalanır (seçtiğin iki bellek adresi arasında doğrudan kopyalayan komut budur).",
        "LODSB/LODSW: DS:SI'daki öğeyi AL/AX'e yükler; SI ilerler. STOSB/STOSW: AL/AX'i ES:DI'ya yazar; DI ilerler. LODS + işlem + STOS, bir diziyi dönüştüren döngünün iskeletidir. REP STOS diziyi tek değerle doldurur; REP LODS ise anlamsızdır (her tekrar AL'yi ezer).",
      ],
      table: {
        head: ["Komut", "Kaynak", "Hedef", "İlerleyen"],
        rows: [
          ["MOVSB", "DS:[SI]", "ES:[DI]", "SI, DI"],
          ["LODSB", "DS:[SI]", "AL", "SI"],
          ["STOSB", "AL", "ES:[DI]", "DI"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "DF = 0 iken LODSB ardından STOSB uygulanıyor. Kaynak bayt 61h. AL ve indisler nasıl değişir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "CLD",
      "LEA SI, [kaynak]",
      "LEA DI, [hedef]",
      "MOV CX, 2",
      "don:",
      "LODSB",
      "AND AL, 0DFh",
      "STOSB",
      "LOOP don",
      "kaynak db 'ok'",
      "hedef db 0, 0",
    ],
    init: { AX: 0, SI: 0, DI: 0, CX: 0 },
    show: ["AL", "SI", "DI", "b:0x202", "b:0x203"],
    format: "hex",
    assumption: NOTE,
    notes: [
      "Başlangıç.",
      "DF = 0.",
      "SI = 0200h.",
      "DI = 0202h.",
      "CX = 2.",
      "AL = 'o' (6Fh), SI = 0201h.",
      "AL = 'O' (4Fh).",
      "[0202h] = 4Fh, DI = 0203h.",
      "CX = 1, başa.",
      "AL = 'k' (6Bh), SI = 0202h.",
      "AL = 'K' (4Bh).",
      "[0203h] = 4Bh, DI = 0204h.",
      "CX = 0: bitti, hedef 'OK'.",
    ],
    expect: { AL: 0x4b, SI: 0x202, DI: 0x204 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "LODSB kaynaktan AL’ye 61h alır ve SI’yı 1 artırır. STOSB aynı değeri ES:DI konumuna yazar ve DI’yı 1 artırır. STOSB, SI’yı ikinci kez ilerletmez.",
      ],
    },
    {
      heading: "Yazım",
      paragraphs: [
        "MOVSB/MOVSW, LODSB/LODSW, STOSB/STOSW: B bayt, W sözcük demektir; bayt ve sözcük biçiminin tek farkı öğe boyudur.",
        "MOVSB ile MOVSW arasındaki fark yalnız öğe boyudur; sözcük kopyası, aynı uzunlukta bayt kopyasından yaklaşık iki kat az tekrar ister.",
      ],
    },
  ],
  terms: [
    {
      tr: "Blok kopyası",
      en: "block move",
      meaning: "Bir bellek bölgesini başka yere kopyalama.",
    },
    {
      tr: "Yükle / sakla",
      en: "load / store",
      meaning: "Bellekten yazmaca / yazmaçtan belleğe.",
    },
  ],
  mistakes: [
    {
      mistake: "SI ile DI'yı karıştırmak",
      why: "Kopya ters yöne gider.",
      fix: "SI kaynağı, DI hedefi gösterir. İngilizce adları hatırlatır: source ve destination.",
    },
    {
      mistake: "STOSB öncesi AL'yi hazırlamamak",
      why: "AL'de ne varsa o yazılır.",
      fix: "Yazılacak değeri önce AL'ye koy: MOV AL, 0 ve ardından REP STOSB.",
    },
    {
      mistake: "REP LODSB ile dizi okumaya çalışmak",
      why: "Her tekrar AL'nin üzerine yazar; yalnız son öğe kalır.",
      fix: "LODSB'yi REP olmadan bir döngüye koy ve her öğeyi okuduktan hemen sonra işle.",
    },
  ],
  realWorld: [
    "Oyunlar ekran görüntüsünü önce bir tamponda hazırlayıp REP MOVSW ile ekran belleğine kopyalardı (titreşimsiz çizim).",
  ],
  exercises: [MOVS_EASY, MOVS_MEDIUM, MOVS_HARD],
  sources: [STR_PRIM, STR_INTRO, STR_TABLE],
};

// ---------- CMPS ve SCAS ----------

const CMPS_EASY = generator("cmps-kolay", 1, "Kolay", [
  {
    name: "tek karşılaştırma",
    make(r, first) {
      const a = first ? "A" : pick(r, ["A", "K", "M"]);
      const b = first ? "A" : pick(r, ["A", "K", "Z"]);
      const code = [
        "CLD",
        "LEA SI, [x]",
        "LEA DI, [y]",
        "CMPSB",
        `x db '${a}'`,
        `y db '${b}'`,
      ];
      return {
        kind: "predict",
        title: "CMPSB ne değiştirir?",
        prompt: `${NOTE} x 0200h, y 0201h. Satırlardan sonra ZF, SI (onaltılık) ve x dizisinin baytı ne olur?`,
        code,
        fields: [
          ...fields(code, {}, ["ZF", "SI"], (k) =>
            k === "ZF" ? "flag" : "hex",
          ),
          ...memFields(code, {}, [mk("b", 0x200)]),
        ],
        traps: [
          {
            values: {
              [mk("b", 0x200)]: (a.charCodeAt(0) - b.charCodeAt(0)) & 0xff,
            },
            message:
              "CMPS yalnız bayrakları değiştirir; işlenenler aynen kalır.",
          },
        ],
        hints: [
          "CMPSB, CMP gibi çıkarır ama sonucu yazmaz.",
          "SI ve DI yine de ilerler.",
        ],
        solution: [
          `'${a}' ${a === b ? "=" : "≠"} '${b}': ZF = ${a === b ? 1 : 0}; SI = 0201h; x değişmez (${hex2(a.charCodeAt(0))}).`,
        ],
      };
    },
  },
  {
    name: "karakter ara",
    make(r, first) {
      const w = first ? "KEDI" : pick(r, WORDS);
      const i = first ? 2 : int(r, 0, 3);
      const ch = w[i] as string;
      const pos = w.indexOf(ch);
      const code = [
        "CLD",
        "LEA DI, [metin]",
        `MOV AL, '${ch}'`,
        "MOV CX, 4",
        "REPNE SCASB",
        `metin db ${db(w)}`,
      ];
      return {
        kind: "predict",
        title: "REPNE SCASB",
        prompt: `${NOTE} metin 0200h. Satırlardan sonra DI ve CX kaç olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["DI", "CX"], () => "hex"),
        traps: [
          {
            values: { DI: 0x200 + pos },
            message:
              "SCASB karşılaştırdığı öğeden sonra da DI'yı ilerletir: DI eşleşmenin bir sonrasını gösterir.",
          },
        ],
        hints: [
          `'${ch}' ${pos + 1}. sırada.`,
          "Her karşılaştırma: DI + 1, CX − 1.",
        ],
        solution: [
          `${pos + 1} karşılaştırma: DI = ${hex4(0x201 + pos)}, CX = ${hex4(3 - pos)}; ZF = 1 (bulundu).`,
        ],
      };
    },
  },
  {
    name: "koşullu tekrar",
    make(r, first) {
      const bank = [
        {
          q: "REPE CMPSB ne zaman durur?",
          a: "CX = 0 olunca ya da öğeler farklı çıkınca (ZF = 0)",
          w: ["Yalnız CX = 0 olunca", "İlk eşit öğede", "Yalnız ZF = 1 olunca"],
          why: "REPE 'eşit oldukça' tekrar eder.",
        },
        {
          q: "REPNE SCASB ne zaman durur?",
          a: "CX = 0 olunca ya da AL ile eşit öğe bulununca (ZF = 1)",
          w: ["İlk farklı öğede", "Yalnız CX = 0 olunca", "AL değişince"],
          why: "REPNE 'eşit olmadıkça' tekrar eder.",
        },
        {
          q: "CMPSB işlenenleri değiştirir mi?",
          a: "Hayır; yalnız bayraklar, SI ve DI değişir",
          w: [
            "Kaynak öğeyi farkla değiştirir",
            "Hedef öğeyi farkla değiştirir",
            "AL'yi değiştirir",
          ],
          why: "CMPS bir CMP gibidir.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "REPE ve REPNE",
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
        hints: ["E: eşit (ZF = 1) oldukça; NE: eşit olmadıkça."],
        solution: [it.a],
      };
    },
  },
]);

const CMPS_MEDIUM = generator("cmps-orta", 1, "Orta", [
  {
    name: "neden bitti",
    make(r, first) {
      const w = first ? "MAVI" : pick(r, WORDS);
      const ch = first ? "Z" : pick(r, [...w.split(""), "Z", "Q"]);
      const code = [
        "CLD",
        "LEA DI, [metin]",
        `MOV AL, '${ch}'`,
        "MOV CX, 4",
        "REPNE SCASB",
        `metin db ${db(w)}`,
      ];
      const pos = w.indexOf(ch);
      return {
        kind: "predict",
        title: "Bulundu mu?",
        prompt: "Satırlardan sonra CX (onluk) ve ZF ne olur?",
        code,
        fields: fields(code, {}, ["CX", "ZF"], (k) =>
          k === "ZF" ? "flag" : "dec",
        ),
        traps: [
          {
            values: { ZF: pos < 0 ? 1 : 0 },
            message:
              "ZF son karşılaştırmanın sonucudur: 1 ise bulundu, 0 ise dizi bitti ve bulunamadı.",
          },
        ],
        hints: [
          "Çıkışta ZF'ye bak: CX = 0 tek başına 'bulunamadı' demek değildir.",
        ],
        solution: [
          pos < 0
            ? `'${ch}' yok: 4 karşılaştırma, CX = 0, ZF = 0.`
            : `'${ch}' ${pos + 1}. sırada: CX = ${3 - pos}, ZF = 1.`,
        ],
      };
    },
  },
  {
    name: "iki diziyi karşılaştır",
    make(r, first) {
      const w = first ? "OKUL" : pick(r, WORDS);
      const k = first ? 2 : int(r, 0, 4);
      const v =
        k < 4 ? w.slice(0, k) + (w[k] === "X" ? "Y" : "X") + w.slice(k + 1) : w;
      const code = [
        "CLD",
        "LEA SI, [a]",
        "LEA DI, [b]",
        "MOV CX, 4",
        "REPE CMPSB",
        `a db ${db(w)}`,
        `b db ${db(v)}`,
      ];
      return {
        kind: "predict",
        title: "Eşit mi?",
        prompt: "Satırlardan sonra CX (onluk) ve ZF ne olur?",
        code,
        fields: fields(code, {}, ["CX", "ZF"], (k2) =>
          k2 === "ZF" ? "flag" : "dec",
        ),
        traps:
          k < 4
            ? [
                {
                  values: { CX: 4 - k },
                  message:
                    "Farklı öğenin karşılaştırması da sayılır: CX onda da 1 azalır.",
                },
              ]
            : [
                {
                  values: { ZF: 0 },
                  message:
                    "Bütün öğeler eşit: son karşılaştırma ZF = 1 bıraktı.",
                },
              ],
        hints: [
          "REPE farklılıkta durur.",
          "Durduğu karşılaştırma da CX'i azaltır.",
        ],
        solution: [
          k < 4
            ? `${k + 1}. öğede fark: CX = ${3 - k}, ZF = 0.`
            : "Diziler eşit: CX = 0, ZF = 1.",
        ],
      };
    },
  },
  {
    name: "uzunluk",
    make(r, first) {
      const s = first
        ? "MERHABA"
        : pick(r, ["DOS", "MERHABA", "8086", "ASSEMBLY", "OK"]);
      const code = [
        "CLD",
        "LEA DI, [metin]",
        "MOV AL, 0",
        "MOV CX, 0FFFFh",
        "REPNE SCASB",
        "NOT CX",
        "DEC CX",
        `metin db '${s}', 0`,
      ];
      return {
        kind: "predict",
        title: "Sıfırla biten metnin boyu",
        prompt: "Satırlardan sonra CX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["CX"], () => "dec"),
        traps: [
          {
            values: { CX: s.length + 1 },
            message: "SCAS sondaki 0'ı da sayar; DEC CX onu çıkarır.",
          },
        ],
        hints: [
          "Taranan bayt sayısı = boy + 1 (sondaki 0).",
          "CX = FFFFh − taranan; NOT CX = taranan.",
        ],
        solution: [
          `${s.length + 1} bayt tarandı; NOT CX = ${s.length + 1}; DEC → ${s.length}.`,
        ],
      };
    },
  },
]);

const CMPS_HARD = generator("cmps-zor", 1, "Zor", [
  {
    name: "karakter var mı",
    make(r) {
      const ch = pick(r, ["A", "E", "I"]);
      const code = (s: string) => [
        "CLD",
        "LEA DI, [metin]",
        `MOV AL, '${ch}'`,
        "MOV CX, 4",
        "",
        "",
        "MOV BX, 1",
        "JMP son",
        "yok:",
        "MOV BX, 0",
        "son:",
        `metin db ${db(s)}`,
      ];
      const cases = [`${ch}BCD`, `XYZ${ch}`, "QQQQ", `Q${ch}Q${ch}`];
      return {
        kind: "write",
        title: "Arama sonucu",
        prompt: `metin içinde '${ch}' varsa BX = 1, yoksa BX = 0 olsun. Aramayı yapan ve sonuca göre yok etiketine giden iki satırı yaz.`,
        init: {},
        code: code(cases[0] as string),
        blanks: [4, 5],
        answer: ["REPNE SCASB", "JNE yok"],
        allowed: STR,
        tests: cases.map((s) => ({
          init: {},
          code: code(s),
          expect: { BX: s.includes(ch) ? 1 : 0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^JCXZ/.test(l)))
            return "Son öğede bulunsa da CX = 0 olur; sonucu ZF söyler.";
          if (t.some((l) => /^REPE /.test(l)))
            return "REPE eşit oldukça sürer; aramada eşit bulana kadar (REPNE) sürmeli.";
          if (t.some((l) => /CMPSB/.test(l)))
            return "AL'deki değeri aramak SCAS'ın işi.";
          if (t.some((l) => /^J(E|Z) YOK/.test(l)))
            return "ZF = 1 bulundu demek; yok etiketine bulunamayınca gidilmeli.";
          if (t.includes("SCASB"))
            return "Öneksiz SCASB yalnız ilk öğeye bakar.";
          return null;
        },
        hints: [
          "AL'yi dizide ara (eşit bulana kadar).",
          "Bulunamadıysa ZF = 0.",
        ],
        solution: [
          "REPNE SCASB",
          "JNE yok",
          "JNZ de olur. CX'e bakmak yetmez: eşleşme son öğedeyse CX de 0 olur.",
        ],
      };
    },
  },
  {
    name: "diziler eşit mi",
    make(r) {
      const w = pick(r, WORDS);
      const code = (b: string) => [
        "CLD",
        "LEA SI, [a]",
        "LEA DI, [b]",
        "MOV CX, 4",
        "",
        "",
        "MOV AX, 1",
        "JMP son",
        "farkli:",
        "MOV AX, 0",
        "son:",
        `a db ${db(w)}`,
        `b db ${db(b)}`,
      ];
      const variants = [w, `X${w.slice(1)}`, `${w.slice(0, 3)}X`];
      return {
        kind: "write",
        title: "Parola karşılaştırma",
        prompt:
          "a ile b dizileri tamamen aynıysa AX = 1, değilse AX = 0 olsun. Karşılaştırmayı yapan ve farklıysa farkli etiketine giden iki satırı yaz.",
        init: {},
        code: code(w),
        blanks: [4, 5],
        answer: ["REPE CMPSB", "JNE farkli"],
        allowed: STR,
        tests: variants.map((b) => ({
          init: {},
          code: code(b),
          expect: { AX: b === w ? 1 : 0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^REPNE /.test(l)))
            return "REPNE ilk eşit öğede durur; eşitlik denetimi eşit oldukça sürmeli.";
          if (t.some((l) => /^JCXZ/.test(l)))
            return "Fark son öğede olsa da CX = 0 olur; ZF'ye bak.";
          if (t.includes("CMPSB"))
            return "Öneksiz CMPSB yalnız ilk öğeyi karşılaştırır.";
          if (t.some((l) => /SCAS/.test(l)))
            return "SCAS AL ile dizi arar; iki diziyi karşılaştıran CMPS komutudur.";
          if (t.some((l) => /^J(E|Z) /.test(l)))
            return "Eşitse ZF = 1 kalır; farkli etiketine ZF = 0 iken gidilmeli.";
          return null;
        },
        hints: [
          "Eşit oldukça karşılaştır.",
          "Son karşılaştırma farklıysa ZF = 0.",
        ],
        solution: ["REPE CMPSB", "JNE farkli"],
      };
    },
  },
  {
    name: "kaçıncı sırada",
    make(r) {
      const w = pick(r, ["MERHABA", "ASSEMBLY", "BILGISAYAR"]);
      const chs = [...new Set(w.split(""))];
      const code = (ch: string) => [
        "CLD",
        "LEA DI, [metin]",
        "MOV BX, DI",
        `MOV AL, '${ch}'`,
        `MOV CX, ${w.length}`,
        "REPNE SCASB",
        "",
        "",
        "",
        `metin db '${w}'`,
      ];
      const picks = [chs[0], chs[chs.length - 1], pick(r, chs)] as string[];
      return {
        kind: "write",
        title: "Bulunan karakterin sırası",
        prompt:
          "Aranan karakter metinde kesin var. Bulunduktan sonra AX = karakterin 0'dan başlayan sırası olsun (ilk geçtiği yer). BX metnin başını tutuyor. Üç satır.",
        init: {},
        code: code(picks[0] as string),
        blanks: [6, 7, 8],
        answer: ["MOV AX, DI", "SUB AX, BX", "DEC AX"],
        allowed: STR,
        tests: picks.map((ch) => ({
          init: {},
          code: code(ch),
          expect: { AX: w.indexOf(ch) },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^MOV AX, CX/.test(l)))
            return "CX kalan öğe sayısıdır; sırayı DI ile başlangıcın farkı verir.";
          if (!t.some((l) => /^DEC AX$/.test(l) || /^SUB AX, 1$/.test(l)))
            return "DI eşleşmenin bir sonrasını gösterir; farktan 1 çıkar.";
          return null;
        },
        hints: ["Sıra = (DI − başlangıç) − 1."],
        solution: ["MOV AX, DI", "SUB AX, BX", "DEC AX"],
      };
    },
  },
]);

export const L_CMPS: LessonContent = {
  id: "asm8086.a15-cmps-scas",
  topic: "asm8086.A15.cmps-scas",
  why: "İki metni karşılaştırmak ve bir metinde karakter aramak çok yaygındır: parola denetimi, komut ayrıştırma, metin sonu bulma. CMPS ve SCAS bunu koşullu tekrarla tek satırda yapar.",
  use: "Parola/komut karşılaştırma, karakter arama, sıfırla biten metnin uzunluğu.",
  intro: [
    {
      heading: "Karşılaştıran iki komut",
      paragraphs: [
        "CMPSB/CMPSW, DS:SI'daki öğeyi ES:DI'daki öğeyle CMP gibi karşılaştırır (kaynak − hedef): yalnız bayraklar değişir, öğeler değişmez; SI ve DI ilerler. SCASB/SCASW, AL/AX'i ES:DI'daki öğeyle karşılaştırır; DI ilerler.",
        "Bu komutlar koşullu öneklerle kullanılır. REPE (= REPZ) CX ≠ 0 ve ZF = 1 (eşit) oldukça; REPNE (= REPNZ) CX ≠ 0 ve ZF = 0 (eşit değil) oldukça tekrar eder. Çıkışta neden bittiğini ZF söyler; CX = 0 tek başına yetmez, çünkü son öğede de eşleşme olmuş olabilir.",
      ],
      table: {
        head: ["Kalıp", "Sürdükçe", "Çıkışta ZF = 1", "Çıkışta ZF = 0"],
        rows: [
          ["REPE CMPSB", "eşit", "diziler eşit", "fark bulundu"],
          ["REPNE SCASB", "eşit değil", "AL bulundu", "AL yok"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "İleri yönde üç bayt aranıyor. Eşleşme son baytta gerçekleşirse CX sıfır olur. Bu başarısızlık mı? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "CLD",
      "LEA DI, [metin]",
      "MOV AL, 'C'",
      "MOV CX, 4",
      "REPNE SCASB",
      "metin db 'ABCD'",
    ],
    init: { AX: 0, DI: 0, CX: 0 },
    show: ["DI", "CX", "ZF"],
    format: "hex",
    assumption: NOTE,
    notes: [
      "Başlangıç.",
      "DF = 0.",
      "DI = 0200h.",
      "Aranan 'C'.",
      "CX = 4.",
      "A, B, C karşılaştırıldı; C'de eşit: ZF = 1. DI = 0203h (eşleşmenin bir sonrası), CX = 1.",
    ],
    expect: { DI: 0x203, CX: 1, ZF: 1 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Üç karşılaştırma da yapıldı, CX = 0. Son karşılaştırma eşitse ZF = 1. DI bulunan baytın bir sonrasını gösterir. Başlangıç CX = 0 ise karşılaştırma yapılmaz ve eski ZF yanıltabilir. Önce boş diziyi ayır.",
      ],
    },
    {
      heading: "Sıralama karşılaştırması",
      paragraphs: [
        "CMPS kaynak − hedef çıkarmasının bayraklarını kurar; bu yüzden ardından JA/JB gibi atlamalarla sıralama da yapılabilir. Intel kılavuzunun bu konudaki örneği yönü karıştırmaya açık olduğundan burada yalnız eşitlik (ZF) kullanıldı.",
        "Sıfırla biten metnin boyunu bulma kalıbı (CX = FFFFh, AL = 0, REPNE SCASB, NOT CX, DEC CX) C dilinin strlen fonksiyonunun 8086'daki klasik karşılığıdır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Koşullu tekrar",
      en: "REPE / REPNE",
      meaning: "CX ve ZF'ye göre tekrarlatan önekler.",
    },
    { tr: "Tarama", en: "scan (SCAS)", meaning: "AL/AX'i dizide aramak." },
  ],
  mistakes: [
    {
      mistake: "Aramada sonucu CX = 0 ile anlamak",
      why: "Son öğe eşleşse de CX = 0 olur.",
      fix: "ZF'ye bak: REPNE SCASB'den sonra ZF = 1 ise aranan bulunmuştur.",
    },
    {
      mistake: "Bulunan öğeyi DI'da sanmak",
      why: "Arama eşleşmede durur, ama DI o adımda zaten ilerlemiştir.",
      fix: "Bayt aramada öğenin adresi DI − 1'dir; sözcük aramada DI − 2.",
    },
    {
      mistake: "REPE ile REPNE'yi karıştırmak",
      why: "İkisi de tekrar önekidir ve adları tek harfle ayrılır.",
      fix: "REPE eşit oldukça sürer: iki diziyi karşılaştırır. REPNE eşit olmadıkça sürer: değer arar.",
    },
  ],
  realWorld: [
    "Komut satırı yorumlayıcıları yazılan komutu bilinen komut adlarıyla REPE CMPSB kalıbıyla karşılaştırırdı.",
  ],
  exercises: [CMPS_EASY, CMPS_MEDIUM, CMPS_HARD],
  sources: [STR_PRIM, STR_INTRO, STR_TABLE],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_YON.id]: L_YON,
  [L_MOVS.id]: L_MOVS,
  [L_CMPS.id]: L_CMPS,
};
