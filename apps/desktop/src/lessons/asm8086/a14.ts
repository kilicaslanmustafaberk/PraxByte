/** A14 Yığın ve yordamlar (1/2): yığın, PUSH/POP, CALL/RET. Özgün Türkçe anlatım. */
import { hex4 } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import {
  CALL_TEXT,
  L_OZY,
  L_PARAM,
  SP0,
  STACK_NOTE,
  STACK_OPS,
  STACK_TEXT,
  stackFields,
  wk,
} from "./a14-ek.ts";
import { choose, fields, intel, mcq } from "./common.ts";

const PUSH_TEXT = intel(
  'Bölüm 2.7 "General Purpose Data Transfers", PUSH ve POP, s. 2-31 (PDF s. 54); PUSHF ve POPF, s. 2-33 (PDF s. 56).',
);
const PUSH_TABLE = intel(
  "Bölüm 2.8, Tablo 2-21: POP s. 2-62 (PDF s. 85), POPF, PUSH ve PUSHF s. 2-63 (PDF s. 86).",
);
const CALL_TABLE = intel(
  "Bölüm 2.8, Tablo 2-21: CALL s. 2-52 (PDF s. 75), RET s. 2-64 (PDF s. 87).",
);

const REGS = ["AX", "BX", "CX", "DX", "SI", "DI"] as const;

// ---------- Yığın ----------

const YIGIN_EASY = generator("yigin-kolay", 1, "Kolay", [
  {
    name: "SP nereye iner",
    make(r, first) {
      const n = first ? 3 : int(r, 1, 4);
      const regs = REGS.slice(0, n);
      const pops = first ? 1 : int(r, 0, n);
      const code = [
        ...regs.map((g) => `PUSH ${g}`),
        ...regs.slice(0, pops).map((_, i) => `POP ${regs[n - 1 - i]}`),
      ];
      const sp = SP0 - 2 * (n - pops);
      return {
        kind: "predict",
        title: "Yığın işaretçisi",
        prompt: `${STACK_NOTE} Satırlardan sonra SP kaç olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["SP"], () => "hex"),
        traps: [
          {
            values: { SP: SP0 + 2 * (n - pops) },
            message: "Yığın aşağı büyür: PUSH SP'yi 2 azaltır.",
          },
        ],
        hints: ["Her PUSH −2, her POP +2."],
        solution: [
          `${n} PUSH, ${pops} POP: FFFEh − ${2 * (n - pops)} = ${hex4(sp)}.`,
        ],
      };
    },
  },
  {
    name: "son giren ilk çıkar",
    make(r, first) {
      const a = first ? 1 : int(r, 1, 500);
      const b = first ? 2 : int(r, 501, 999);
      const code = [
        `MOV AX, ${a}`,
        `MOV BX, ${b}`,
        "PUSH AX",
        "PUSH BX",
        "POP AX",
        "POP BX",
      ];
      return {
        kind: "predict",
        title: "Sıraya dikkat",
        prompt: "Satırlardan sonra AX ve BX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["AX", "BX"], () => "dec"),
        traps: [
          {
            values: { AX: a, BX: b },
            message:
              "Yığın son giren ilk çıkar (LIFO) düzenindedir: ilk POP en son iteni alır.",
          },
        ],
        hints: ["En üstte hangisi var?"],
        solution: [
          `Üstte BX'in değeri (${b}) vardı: AX = ${b}, sonra BX = ${a}. İki yazmaç takas oldu.`,
        ],
      };
    },
  },
  {
    name: "8086 kuralları",
    make(r, first) {
      const bank = [
        {
          q: "Hangisi 8086'da geçerlidir?",
          a: "PUSH AX",
          w: ["PUSH AL", "PUSH 5", "POP CS"],
          why: "Yığına yalnız sözcük itilir; sabit itmek 80186 ile geldi; POP CS geçersizdir.",
        },
        {
          q: "POP BX'ten sonra yığındaki eski değer ne olur?",
          a: "Bellekte kalır; yalnız SP değişir",
          w: ["Sıfırlanır", "Silinir ve öğeler kayar", "FFFFh yazılır"],
          why: "Yığın işlemleri öğeleri taşımaz ve silmez; tepe yalnız SP ile değişir.",
        },
        {
          q: "PUSH AX tam olarak ne yapar?",
          a: "SP'yi 2 azaltır, sonra AX'i SS:SP'ye yazar",
          w: [
            "AX'i SS:SP'ye yazar, sonra SP'yi 2 artırır",
            "SP'yi 1 azaltır",
            "AX'i DS:SP'ye yazar",
          ],
          why: "Önce SP azalır, sonra yazılır; yığın SS segmentindedir.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Yığın kuralları",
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
        hints: ["Yığın SS:SP'de, sözcük sözcük, aşağı doğru."],
        solution: [it.a],
      };
    },
  },
]);

const YIGIN_MEDIUM = generator("yigin-orta", 1, "Orta", [
  {
    name: "yığını çiz",
    make(r, first) {
      const a = first ? 0x1234 : int(r, 1, 0xffff);
      const b = first ? 0xabcd : int(r, 1, 0xffff);
      const code = [
        `MOV AX, ${hex4(a)}`,
        `MOV BX, ${hex4(b)}`,
        "PUSH AX",
        "PUSH BX",
      ];
      return {
        kind: "predict",
        title: "Yığında ne var?",
        prompt: `${STACK_NOTE} Satırlardan sonra yığındaki iki sözcük ve SP ne olur? (onaltılık)`,
        code,
        fields: [
          ...stackFields(code, [wk(0xfffc), wk(0xfffa)]),
          ...fields(code, {}, ["SP"], () => "hex"),
        ],
        traps:
          a !== b
            ? [
                {
                  values: { [wk(0xfffc)]: b, [wk(0xfffa)]: a },
                  message:
                    "İlk PUSH daha yüksek adrese (FFFCh) yazar; ikincisi onun altına.",
                },
              ]
            : [],
        hints: [
          "İlk PUSH: SP = FFFCh, AX oraya.",
          "Her PUSH önce SP'yi 2 azaltır, sonra değeri SP'nin gösterdiği yere yazar.",
        ],
        solution: [
          `SS:FFFCh = ${hex4(a)}, SS:FFFAh = ${hex4(b)}, SP = FFFAh (tepe BX'in değeri).`,
        ],
      };
    },
  },
  {
    name: "POP silmez",
    make(r, first) {
      const a = first ? 0x0042 : int(r, 1, 0xffff);
      const code = [`MOV AX, ${hex4(a)}`, "PUSH AX", "POP BX"];
      return {
        kind: "predict",
        title: "Çekilen değer silindi mi?",
        prompt: `${STACK_NOTE} Satırlardan sonra SS:FFFCh adresindeki sözcük ve SP ne olur? (onaltılık)`,
        code,
        fields: [
          ...stackFields(code, [wk(0xfffc)]),
          ...fields(code, {}, ["SP"], () => "hex"),
        ],
        traps: [
          {
            values: { [wk(0xfffc)]: 0 },
            message:
              "POP değeri silmez; yalnız SP yukarı çıkar. Değer, üstüne yeni bir PUSH yazılana kadar kalır.",
          },
        ],
        hints: ["POP okur ve SP'yi artırır; belleğe yazmaz."],
        solution: [`SS:FFFCh = ${hex4(a)} (silinmedi), SP = FFFEh.`],
      };
    },
  },
  {
    name: "PUSHF ve POPF",
    make(r, first) {
      const x = first ? 200 : int(r, 150, 250);
      const y = first ? 100 : int(r, 256 - x, 200);
      const code = [
        `MOV AL, ${x}`,
        `ADD AL, ${y}`,
        "PUSHF",
        "CMP AL, AL",
        "POPF",
      ];
      const zf = ((x + y) & 0xff) === 0 ? 1 : 0;
      return {
        kind: "predict",
        title: "Bayrakları sakla, geri al",
        prompt: "Satırlardan sonra CF ve ZF ne olur?",
        code,
        fields: fields(code, {}, ["CF", "ZF"], () => "flag"),
        traps: [
          {
            values: { CF: 0, ZF: 1 },
            message:
              "POPF, PUSHF'in sakladığı bayrakları geri yükler; CMP'nin bayrakları gider.",
          },
        ],
        hints: [
          `ADD: ${x} + ${y} taşıyor mu?`,
          "POPF bayrakları yığındaki eski haline döndürür.",
        ],
        solution: [
          `ADD sonrası CF = 1, ZF = ${zf}; PUSHF sakladı, CMP değiştirdi (CF = 0, ZF = 1), POPF geri yükledi: CF = 1, ZF = ${zf}.`,
        ],
      };
    },
  },
]);

const YIGIN_HARD = generator("yigin-zor", 1, "Zor", [
  {
    name: "iki yazmacı koru",
    make(r) {
      const [p, q] = pick(r, [
        ["AX", "BX"],
        ["CX", "DX"],
        ["SI", "DI"],
      ] as const);
      return {
        kind: "write",
        title: "Sakla ve geri al",
        prompt: `Ortadaki iki satır ${p} ve ${q} yazmaçlarını bozuyor. Önce ikisini yığına sakla, sonra geri al; ${p} ve ${q} eski değerlerine, SP de FFFEh değerine dönsün.`,
        init: {},
        code: ["", "", `MOV ${p}, 0`, `MOV ${q}, 0`, "", ""],
        blanks: [0, 1, 4, 5],
        answer: [`PUSH ${p}`, `PUSH ${q}`, `POP ${q}`, `POP ${p}`],
        allowed: ["PUSH", "POP"],
        tests: (
          [
            [11, 22],
            [0xffff, 1],
            [int(r, 0, 0xffff), int(r, 0, 0xffff)],
          ] as [number, number][]
        ).map(([a, b]) => ({
          init: { [p]: a, [q]: b },
          expect: { [p]: a, [q]: b, SP: SP0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[2] === `POP ${p}` && t[3] === `POP ${q}`)
            return "Ters sırada geri al: son itilen ilk çıkar.";
          if (
            t.filter((l) => l.startsWith("PUSH")).length !==
            t.filter((l) => l.startsWith("POP")).length
          )
            return "Her PUSH'un bir POP'u olmalı; yoksa yığın dengesiz kalır.";
          return null;
        },
        hints: ["PUSH, PUSH … POP, POP.", "Çekme sırası itme sırasının tersi."],
        solution: [`PUSH ${p}`, `PUSH ${q}`, `POP ${q}`, `POP ${p}`],
      };
    },
  },
  {
    name: "yığınla takas",
    make(r) {
      const [p, q] = pick(r, [
        ["AX", "BX"],
        ["CX", "DX"],
        ["SI", "BX"],
      ] as const);
      return {
        kind: "write",
        title: "MOV'suz takas",
        prompt: `${p} ile ${q} değerlerini yalnız PUSH ve POP kullanarak takas et. Dört satır.`,
        init: {},
        code: ["", "", "", ""],
        blanks: [0, 1, 2, 3],
        answer: [`PUSH ${p}`, `PUSH ${q}`, `POP ${p}`, `POP ${q}`],
        allowed: ["PUSH", "POP"],
        tests: (
          [
            [1, 2],
            [0xabcd, 0],
            [int(r, 0, 0xffff), int(r, 0, 0xffff)],
          ] as [number, number][]
        ).map(([a, b]) => ({
          init: { [p]: a, [q]: b },
          expect: { [p]: b, [q]: a, SP: SP0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[2] === `POP ${q}` && t[3] === `POP ${p}`)
            return "Bu sıra değerleri yerine geri koyar; takas için ilk POP öbür yazmaca gitmeli.";
          return null;
        },
        hints: ["İkisini it.", "Son itilen, ilk çekilen yazmaca gider."],
        solution: [`PUSH ${p}`, `PUSH ${q}`, `POP ${p}`, `POP ${q}`],
      };
    },
  },
  {
    name: "bayrakları koru",
    make(r, first) {
      const cases: [number, number, number][] = [
        first
          ? [10, 20, 1]
          : [int(r, 0, 0xffff), int(r, 0, 0xffff), int(r, 0, 1)],
        [0xffff, 1, 0],
        [10, 20, 1],
      ];
      const c0 = cases[0] as [number, number, number];
      return {
        kind: "write",
        title: "CF bozulmasın",
        prompt:
          "ADD AX, BX toplamı yapsın ama bayraklar (özellikle CF) satırlardan önceki haliyle kalsın. Boş iki satırı yaz.",
        init: { AX: c0[0], BX: c0[1], CF: c0[2] },
        code: ["", "ADD AX, BX", ""],
        blanks: [0, 2],
        answer: ["PUSHF", "POPF"],
        allowed: ["PUSH", "POP", "PUSHF", "POPF"],
        tests: cases.map(([a, b, cf]) => ({
          init: { AX: a, BX: b, CF: cf },
          expect: {
            AX: ((a as number) + (b as number)) & 0xffff,
            BX: b,
            CF: cf,
            SP: SP0,
          },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^PUSH (AX|BX)/.test(l) || /^POP (AX|BX)/.test(l)))
            return "Saklanacak olan yazmaçlar değil, bayraklar.";
          if (t[0] === "POPF")
            return "Önce sakla (PUSHF), sonra geri al (POPF).";
          return null;
        },
        hints: ["Bayrak yazmacını yığına itip geri çeken komutlar."],
        solution: ["PUSHF", "POPF"],
      };
    },
  },
]);

export const L_YIGIN: LessonContent = {
  id: "asm8086.a14-yigin",
  topic: "asm8086.A14.yigin",
  why: "Yazmaçlar azdır; geçici değerleri saklamak, yordamlara değer geçirmek ve dönüş adresini tutmak için yığın (stack) kullanılır.",
  use: "Yazmaçları bir işlemden önce saklayıp sonra geri almak, bayrakları korumak, yordam çağırmak.",
  intro: [
    {
      heading: "Aşağı doğru büyüyen yığın",
      paragraphs: [
        "Yığın bellekte bir alandır; SS segmentindedir ve tepesini SP (stack pointer) gösterir. Yığın aşağı doğru büyür: PUSH önce SP'yi 2 azaltır, sonra sözcüğü SS:SP'ye yazar. POP önce SS:SP'deki sözcüğü okur, sonra SP'yi 2 artırır.",
        "Son giren ilk çıkar (LIFO, last in first out): iki değer ittiysen ilk POP sonuncuyu alır. 8086'da yığına yalnız 16 bitlik değer itilir: PUSH AL ve PUSH 5 yoktur (sabit itmek 80186 ile geldi).",
      ],
      table: {
        head: ["Komut", "SP", "Ne olur"],
        rows: [
          ["PUSH AX", "SP − 2", "AX → SS:SP"],
          ["POP BX", "SP + 2", "SS:SP → BX (bellek silinmez)"],
          ["PUSHF", "SP − 2", "bayrak yazmacı → SS:SP"],
          ["POPF", "SP + 2", "SS:SP → bayrak yazmacı"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "SP = 0100h, AX = 1234h, BX = 5678h. PUSH AX, PUSH BX ve POP CX sonrası tepe nerede? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, 1111h",
      "MOV BX, 2222h",
      "PUSH AX",
      "PUSH BX",
      "POP AX",
      "POP BX",
    ],
    init: { AX: 0, BX: 0 },
    show: ["SP", "AX", "BX", "w:0xfffc", "w:0xfffa"],
    format: "hex",
    assumption: STACK_NOTE,
    notes: [
      "Başlangıç: yığın boş, SP = FFFEh.",
      "AX = 1111h.",
      "BX = 2222h.",
      "SP = FFFCh; 1111h oraya yazıldı.",
      "SP = FFFAh; 2222h oraya yazıldı. Tepe 2222h.",
      "AX = tepedeki 2222h; SP = FFFCh. FFFAh'deki değer silinmedi.",
      "BX = 1111h; SP = FFFEh. Yazmaçlar takas oldu.",
    ],
    expect: { AX: 0x2222, BX: 0x1111, SP: SP0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Önce SP = 00FEh olur. SS:00FEh konumunda 34h, sonraki baytta 12h vardır. İkinci itmede SP = 00FCh ve tepede 5678h bulunur. POP CX önce 5678h okur, sonra SP = 00FEh olur. Tepede yine 1234h vardır. POP bellek hücrelerini silmez.",
      ],
    },
    {
      heading: "Yığının sınırı",
      paragraphs: [
        "Bir yığın en çok 64 KB (bir segment) olabilir. Daha fazla itilirse SP sıfırın altına sarar ve yığının başı ezilir; Intel kılavuzu da bunu belirtir. Bu yüzden her PUSH'un bir POP'u olmalı (yığın dengesi).",
        "PUSHF/POPF, bir yordamın çağıranın bayraklarını bozmadan çalışmasını sağlar. 8086'da PUSHF'in ittiği sözcükte kullanılmayan bitler de bulunur; bayrakların bit yerleri İleri seviyede.",
      ],
    },
  ],
  terms: [
    {
      tr: "Yığın",
      en: "stack",
      meaning: "Son giren ilk çıkar düzeninde çalışan bellek alanı.",
    },
    {
      tr: "Yığın işaretçisi",
      en: "stack pointer (SP)",
      meaning: "Yığının tepesinin ofseti.",
    },
    {
      tr: "Tepe",
      en: "top of stack (TOS)",
      meaning: "SP'nin gösterdiği, en son itilen sözcük.",
    },
    {
      tr: "Son giren ilk çıkar",
      en: "LIFO",
      meaning: "En son itilen ilk çekilir.",
    },
  ],
  mistakes: [
    {
      mistake: "POP'ları itme sırasıyla yazmak",
      why: "PUSH sırası kopyalanır; yazmaçların değerleri yer değiştirir.",
      fix: "Son itilen ilk çekilir. PUSH AX, PUSH BX yazdıysan önce POP BX, sonra POP AX yaz.",
    },
    {
      mistake: "PUSH ile POP sayısını eşitlememek",
      why: "SP kayar; dönüş adresleri yanlış okunur.",
      fix: "Her PUSH'a karşılık bir POP yaz ve bunu yordamın bütün çıkış yollarında denetle.",
    },
    {
      mistake: "PUSH 5 ya da PUSH AL yazmak",
      why: "Sonraki işlemcilerde sabit itmek mümkündür; 8086'da PUSH yalnız sözcük yazmaç ya da bellek alır.",
      fix: "Değeri önce sözcük yazmaca koy: MOV AX, 5, sonra PUSH AX.",
    },
  ],
  realWorld: [
    "Her yordam çağrısı dönüş adresini yığına yazar; hata ayıklayıcıların gösterdiği 'çağrı yığını' (call stack) budur.",
  ],
  exercises: [YIGIN_EASY, YIGIN_MEDIUM, YIGIN_HARD],
  sources: [STACK_TEXT, PUSH_TEXT, PUSH_TABLE],
};

// ---------- CALL ve RET ----------

const CALL_EASY = generator("call-kolay", 1, "Kolay", [
  {
    name: "çağrı içinde SP",
    make(r, first) {
      const n = first ? 0 : int(r, 0, 2);
      const code = [
        ...Array.from({ length: n }, () => "PUSH AX"),
        "CALL f",
        "JMP son",
        "f:",
        "MOV BX, SP",
        "RET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Yordamın içinde SP",
        prompt: `${STACK_NOTE} Satırlardan sonra BX (yordam içindeki SP) ve SP ne olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["BX", "SP"], () => "hex"),
        traps: [
          {
            values: { BX: SP0 - 2 * n },
            message: "CALL dönüş adresini yığına iter: SP 2 azalır.",
          },
        ],
        hints: ["CALL = dönüş adresini PUSH + atla.", "RET = POP ile dön."],
        solution: [
          `Yordamda SP = ${hex4(SP0 - 2 * n - 2)} (dönüş adresi itildi); RET sonrası SP = ${hex4(SP0 - 2 * n)}.`,
        ],
      };
    },
  },
  {
    name: "akış",
    make(r, first) {
      const a = first ? 3 : int(r, 1, 50);
      const k = first ? 10 : int(r, 2, 40);
      const code = [
        `MOV AX, ${a}`,
        "CALL ikikat",
        `ADD AX, ${k}`,
        "JMP son",
        "ikikat:",
        "SHL AX, 1",
        "RET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Çağır ve dön",
        prompt: "Satırlardan sonra AX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["AX"], () => "dec"),
        traps: [
          {
            values: { AX: a * 2 },
            message: "RET, CALL'dan sonraki satıra döner; ADD de çalışır.",
          },
          {
            values: { AX: (a + k) * 2 },
            message: "CALL önce çalışır: yordam ADD satırından önce çalışır.",
          },
        ],
        hints: [
          "CALL yordama gider, RET, CALL satırının altındaki satıra döner.",
        ],
        solution: [`${a} × 2 = ${a * 2}; dönüşte + ${k} = ${a * 2 + k}.`],
      };
    },
  },
  {
    name: "yakın ve uzak",
    make(r, first) {
      const bank = [
        {
          q: "Yakın (aynı segmentte) CALL yığına ne yazar?",
          a: "Yalnız IP: sonraki komutun ofseti (2 bayt)",
          w: ["CS ve IP (4 bayt)", "Bayrakları", "Yordamın adresini"],
          why: "Yakın çağrıda segment değişmez; yalnız dönüş ofseti itilir.",
        },
        {
          q: "Uzak (başka segmentte) CALL yığına ne yazar?",
          a: "Önce CS, sonra IP (4 bayt)",
          w: ["Yalnız IP", "Önce IP, sonra CS", "CS, IP ve bayraklar"],
          why: "Uzak çağrı segmenti de değiştirir; dönüş için eski CS ve IP gerekir, IP en üste gelir.",
        },
        {
          q: "RET 4 ne yapar?",
          a: "Dönüş adresini çeker, sonra SP'ye 4 ekler",
          w: [
            "4 satır geri döner",
            "4 kez döner",
            "SP'ye 4 ekler, sonra dönüş adresini çeker",
          ],
          why: "Sayı, CALL'dan önce itilmiş parametreleri atmak için SP'ye eklenir.",
        },
        {
          q: "CALL komutunun ittiği dönüş adresi neyi gösterir?",
          a: "CALL'dan sonraki komutu",
          w: [
            "CALL komutunun kendisini",
            "Yordamın ilk komutunu",
            "Programın başını",
          ],
          why: "İşlemci IP'yi itmeden önce sonraki komuta ilerletir.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Çağrı türleri",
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
        hints: ["CALL dönüş bilgisini iter, RET çeker."],
        solution: [it.a],
      };
    },
  },
]);

const CALL_MEDIUM = generator("call-orta", 1, "Orta", [
  {
    name: "iki kez çağır",
    make(r, first) {
      const a = first ? 5 : int(r, 1, 30);
      const k = first ? 3 : int(r, 1, 9);
      const code = [
        `MOV AX, ${a}`,
        "CALL arttir",
        "CALL arttir",
        "SHL AX, 1",
        "JMP son",
        "arttir:",
        `ADD AX, ${k}`,
        "RET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Aynı yordam iki kez",
        prompt: "Satırlardan sonra AX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["AX"], () => "dec"),
        traps: [
          {
            values: { AX: (a + k) * 2 },
            message: "Her CALL yordamı bir kez çalıştırır; iki CALL, iki kez.",
          },
        ],
        hints: ["Her CALL sonrası RET bir alt satıra döner."],
        solution: [
          `${a} + ${k} + ${k} = ${a + 2 * k}; × 2 = ${(a + 2 * k) * 2}.`,
        ],
      };
    },
  },
  {
    name: "iç içe çağrı",
    make(r, first) {
      const d = first ? 2 : int(r, 2, 4);
      const names = ["a", "b", "c", "d"].slice(0, d);
      const code = [
        `CALL ${names[0]}`,
        "JMP son",
        ...names.flatMap((nm, i) =>
          i < d - 1
            ? [`${nm}:`, `CALL ${names[i + 1]}`, "RET"]
            : [`${nm}:`, "MOV BX, SP", "RET"],
        ),
        "son:",
      ];
      return {
        kind: "predict",
        title: "Yordam yordamı çağırırsa",
        prompt: `${STACK_NOTE} Satırlardan sonra BX (en içteki yordamda SP) ve SP ne olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["BX", "SP"], () => "hex"),
        traps: [
          {
            values: { BX: SP0 - 2 * (d - 1) },
            message:
              "Her CALL bir dönüş adresi daha iter; iç içe her düzey 2 bayt.",
          },
        ],
        hints: [`${d} CALL iç içe: yığında ${d} dönüş adresi.`],
        solution: [
          `BX = FFFEh − ${2 * d} = ${hex4(SP0 - 2 * d)}; her RET birini çeker, sonunda SP = FFFEh.`,
        ],
      };
    },
  },
  {
    name: "RET n",
    make(r, first) {
      const n = first ? 2 : int(r, 1, 3);
      const pop = first ? 4 : pick(r, [0, 2 * n]);
      const code = [
        ...Array.from({ length: n }, () => "PUSH AX"),
        "CALL f",
        "MOV BX, SP",
        "JMP son",
        "f:",
        pop ? `RET ${pop}` : "RET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Dönerken temizle",
        prompt: `${STACK_NOTE} Satırlardan sonra BX (dönüşten hemen sonra SP) kaç olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["BX"], () => "hex"),
        traps: pop
          ? [
              {
                values: { BX: SP0 - 2 * n },
                message: `RET ${pop}, dönüş adresinden sonra SP'ye ${pop} daha ekler.`,
              },
            ]
          : [
              {
                values: { BX: SP0 },
                message:
                  "Sayısız RET yalnız dönüş adresini çeker; itilenler yığında kalır.",
              },
            ],
        hints: [
          `${n} PUSH: −${2 * n}. CALL: −2. RET: +2${pop ? ` ve +${pop}` : ""}.`,
        ],
        solution: [`BX = ${hex4(SP0 - 2 * n + pop)}.`],
      };
    },
  },
]);

const CALL_HARD = generator("call-zor", 1, "Zor", [
  {
    name: "çağır ve dön",
    make(r, first) {
      const code = (n: number) => [
        `MOV AX, ${n}`,
        "",
        "ADD AX, 1",
        "JMP son",
        "kare:",
        "MUL AX",
        "",
        "son:",
      ];
      const cases = [5, 12, 255, int(r, 0, 255)];
      const shown = first ? 7 : (cases.pop() as number);
      cases.unshift(shown);
      return {
        kind: "write",
        title: "Kare yordamı",
        prompt:
          "kare yordamı AX'in karesini alıyor. 1) Ana programda yordamı çağır, 2) yordamın sonunda geri dön. Sonra ana program 1 ekleyecek.",
        init: {},
        code: code(shown),
        blanks: [1, 6],
        answer: ["CALL kare", "RET"],
        allowed: STACK_OPS,
        tests: cases.map((n) => ({
          init: {},
          code: code(n),
          expect: { AX: n * n + 1, SP: SP0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^J/.test(t[0] ?? ""))
            return "Atlama dönüş adresini saklamaz; yordamdan geri gelebilmek için CALL.";
          if (!t.includes("RET"))
            return "Yordamın sonunda dönüş yok: akış alttaki satırlara düşer ve dönüş adresi yığında kalır.";
          if (/^J/.test(t[1] ?? ""))
            return "Yordam, çağrıldığı yere RET ile döner; sabit bir etikete atlamak her çağrıda aynı yere gider.";
          return null;
        },
        hints: [
          "Çağırma komutu dönüş adresini saklar.",
          "Dönüş komutu onu yığından alır.",
        ],
        solution: [
          "CALL kare",
          "RET",
          "CALL sonraki komutun yerini saklar. Kare hesaplanınca RET bu konumu geri alır. JMP tek başına dönüş bilgisi bırakmaz.",
        ],
      };
    },
  },
  {
    name: "CX'i koruyan yordam",
    make(r, first) {
      const code = (b: number) => [
        "MOV CX, 77",
        `MOV BX, ${b}`,
        "CALL dortkat",
        "JMP son",
        "dortkat:",
        "",
        "MOV AX, 0",
        "MOV CX, 4",
        "tekrar:",
        "ADD AX, BX",
        "LOOP tekrar",
        "",
        "RET",
        "son:",
      ];
      const cases = [3, 100, int(r, 0, 16000)];
      const shown = first ? 3 : (cases.pop() as number);
      cases.unshift(shown);
      return {
        kind: "write",
        title: "Çağıranın sayacı bozulmasın",
        prompt:
          "dortkat yordamı döngü için CX kullanıyor; çağıranın CX değeri (77) dönüşte aynen kalmalı. Yordamın başına ve sonuna birer satır yaz.",
        init: {},
        code: code(shown),
        blanks: [5, 11],
        answer: ["PUSH CX", "POP CX"],
        allowed: STACK_OPS,
        tests: cases.map((b) => ({
          init: {},
          code: code(b),
          expect: { AX: b * 4, CX: 77, SP: SP0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "POP CX")
            return "Önce sakla (PUSH), sonra geri al (POP).";
          if (t[0] === "PUSH CX" && t[1] !== "POP CX")
            return "Her PUSH'a bir POP: RET'ten önce CX'i geri al; yoksa RET dönüş adresi yerine CX'i çeker.";
          if (t.some((l) => /^(PUSH|POP) (AX|BX)/.test(l)))
            return "Korunması gereken yazmaç CX.";
          return null;
        },
        hints: ["Yordamın başında sakla, RET'ten önce geri al."],
        solution: [
          "PUSH CX",
          "POP CX",
          "Yazmaç koruma: yordam kullandığı yazmaçları saklayıp geri verir.",
        ],
      };
    },
  },
  {
    name: "parametreleri at",
    make(r) {
      const n = pick(r, [1, 2, 3]);
      const code = [
        ...Array.from({ length: n }, () => "PUSH AX"),
        "CALL f",
        "JMP son",
        "f:",
        "",
        "son:",
      ];
      return {
        kind: "write",
        title: "Yığın dengede kalsın",
        prompt: `Çağıran, CALL'dan önce ${n} sözcük itti (yordama verilen değerler; okumayı sonraki derste göreceksin). Yordam dönerken bunları da yığından atsın: dönüşten sonra SP = FFFEh olsun. Tek satır.`,
        init: {},
        code,
        blanks: [n + 3],
        answer: [`RET ${2 * n}`],
        allowed: STACK_OPS,
        tests: [{ init: {}, expect: { SP: SP0 } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === "RET")
            return `${n} sözcük (${2 * n} bayt) yığında kaldı; RET'e atılacak bayt sayısını ver.`;
          if (/^RET \d+$/.test(t) && t !== `RET ${2 * n}` && t !== `RET ${n}`)
            return "RET'in sayısı bayt cinsindendir ve itilen bütün sözcükleri kapsamalı; her sözcük 2 bayt.";
          if (t === `RET ${n}`)
            return "Sayı bayt cinsindendir: her sözcük 2 bayt.";
          return null;
        },
        hints: [
          "Her sözcük 2 bayt.",
          "RET'in isteğe bağlı sayısı SP'ye eklenir.",
        ],
        solution: [`RET ${2 * n}`],
      };
    },
  },
]);

export const L_CALL: LessonContent = {
  id: "asm8086.a14-call-ret",
  topic: "asm8086.A14.call-ret",
  why: "Aynı işi programın farklı yerlerinde yapmak için kodu bir kez yazıp yordam (procedure) olarak çağırırız. CALL dönüş adresini yığına saklar, RET onu geri alır.",
  use: "Tekrar eden hesaplar, ekrana yazdırma, tuş okuma; büyük programı küçük parçalara bölme.",
  intro: [
    {
      heading: "CALL = dönüş adresini it + atla",
      paragraphs: [
        "CALL etiket, sonraki komutun adresini (dönüş adresi) yığına iter ve yordama atlar. Yordam RET ile biter: RET yığının tepesindeki adresi çeker ve oraya döner. JMP ise dönüş adresi saklamaz.",
        "Yakın (near) çağrıda yordam aynı kod segmentindedir: yalnız IP itilir (2 bayt). Uzak (far) çağrıda segment de değişir: önce CS, sonra IP itilir (4 bayt) ve dönüş uzak RET ile olur. Uzak çağrıların ayrıntısı segmentli programlarla gelecek; buradaki alıştırmalar yakın çağrıdır.",
      ],
      table: {
        head: ["Komut", "Yığına / yığından", "SP"],
        rows: [
          ["CALL f (yakın)", "IP itilir", "− 2"],
          ["CALL f (uzak)", "CS, sonra IP itilir", "− 4"],
          ["RET", "IP çekilir", "+ 2"],
          ["RET 4", "IP çekilir, sonra 4 bayt atılır", "+ 6"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "0100h ofsetinde üç baytlık yakın CALL var. SP = FFFEh. Yordam AX’i saklayıp geri yükledikten sonra RET yapıyor. Dönüş nereye olur? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, 3",
      "CALL ikikat",
      "ADD AX, 10",
      "JMP son",
      "ikikat:",
      "SHL AX, 1",
      "RET",
      "son:",
    ],
    init: { AX: 0 },
    show: ["AX", "SP"],
    format: "hex",
    assumption: STACK_NOTE,
    notes: [
      "Başlangıç.",
      "AX = 3.",
      "CALL: dönüş adresi (ADD satırı) itildi, SP = FFFCh; yordama atlandı.",
      "AX = 6.",
      "RET: dönüş adresi çekildi, SP = FFFEh; ADD satırına dönüldü.",
      "AX = 6 + 10 = 16 (10h).",
      "Yordamı atla, bitir.",
    ],
    expect: { AX: 16, SP: SP0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Sonraki komut 0103h. CALL bunu FFFCh konumuna iter. PUSH AX ile SP = FFFAh, POP AX ile FFFCh olur. RET dönüş ofsetini alır ve SP = FFFEh olur. sim8086 ders modelinde yığındaki dönüş değeri komut sırasını temsil eder.",
      ],
    },
    {
      heading: "Denetleyici hakkında not",
      paragraphs: [
        "Gerçek işlemcide dönüş adresi sonraki komutun bayt ofsetidir. Bu uygulamanın denetleyicisi komutları bayt olarak yerleştirmez; yığına yazılan dönüş değeri gerçek bir ofset değildir. Bu yüzden alıştırmalar o sayının kendisini değil, SP'yi ve yığının düzenini sorar.",
        "NASM'de yordam, adı etiket olan bir kod parçasıdır; ayrı bir 'PROC' yazımı yoktur. Programın ana akışı yordamın üstünden JMP ile atlar ya da yordamlar ana programdan sonra yerleştirilir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Yordam",
      en: "procedure / subroutine",
      meaning: "CALL ile çağrılan, RET ile dönen kod parçası.",
    },
    {
      tr: "Dönüş adresi",
      en: "return address",
      meaning: "CALL'dan sonraki komutun adresi.",
    },
    {
      tr: "Yakın / uzak çağrı",
      en: "near / far call",
      meaning: "Aynı segmentte (IP) / başka segmentte (CS:IP).",
    },
  ],
  mistakes: [
    {
      mistake: "Yordama JMP ile gitmek",
      why: "Dönüş adresi saklanmaz; RET yanlış değeri çeker.",
      fix: "CALL ile git. CALL dönüş adresini yığına koyar, RET onu oradan alır.",
    },
    {
      mistake: "Yordamda PUSH edip POP etmeden RET",
      why: "RET dönüş adresi yerine itilen değeri çeker.",
      fix: "Yığını RET'ten önce dengele.",
    },
    {
      mistake: "RET n'de sözcük sayısı yazmak",
      why: "n bayt cinsindendir.",
      fix: "Her parametre bir sözcük, yani 2 bayttır. İki parametre için RET 4 yaz.",
    },
  ],
  realWorld: [
    "DOS ve BIOS'un sunduğu hizmetler de yordamdır; ancak onlara CALL ile değil, kesme komutuyla (INT) ulaşılır.",
  ],
  exercises: [CALL_EASY, CALL_MEDIUM, CALL_HARD],
  sources: [CALL_TEXT, CALL_TABLE, STACK_TEXT],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_YIGIN.id]: L_YIGIN,
  [L_CALL.id]: L_CALL,
  [L_PARAM.id]: L_PARAM,
  [L_OZY.id]: L_OZY,
};
