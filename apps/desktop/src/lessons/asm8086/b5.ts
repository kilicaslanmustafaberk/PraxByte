/** Birleşik uygulama: yordamlar ve dizi komutları (A14 + A15, önceki modüllerle). */
import { hex2, hex4 } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import { choose, fields, intel, mcq, memFields, mk } from "./common.ts";

const ALLOWED = [
  "MOV",
  "LEA",
  "ADD",
  "SUB",
  "INC",
  "DEC",
  "CMP",
  "AND",
  "OR",
  "XOR",
  "NOT",
  "PUSH",
  "POP",
  "CALL",
  "RET",
  "CLD",
  "STD",
  "MOVSB",
  "MOVSW",
  "LODSB",
  "STOSB",
  "STOSW",
  "CMPSB",
  "SCASB",
  "JMP",
  "JE",
  "JNE",
  "JZ",
  "JNZ",
  "JCXZ",
  "LOOP",
];
const NOTE =
  "Veriler DS:0200h'den başlar; DS = ES = SS = 0, başlangıçta SP = FFFEh.";
const WORDS = ["ABCD", "KEDI", "MAVI", "OKUL", "DERS"];
const TEXTS = ["DOS", "SELAM", "8086", "MERHABA", "OK"];
const db = (s: string) => `'${s}'`;
const bytes = (s: string) => [...s].map((c) => c.charCodeAt(0));

const STRLEN = [
  "uzunluk:",
  "CLD",
  "MOV AL, 0",
  "MOV CX, 0FFFFh",
  "REPNE SCASB",
  "NOT CX",
  "DEC CX",
  "MOV AX, CX",
  "RET",
];

const B5_EASY = generator("birlesik-yd-kolay", 1, "Kolay", [
  {
    name: "doldurma yordamı",
    make(r, first) {
      const v = first ? 0x2a : int(r, 0x21, 0x7e);
      const n = first ? 2 : int(r, 1, 3);
      const code = [
        "LEA DI, [alan]",
        `MOV AL, ${hex2(v)}`,
        `MOV CX, ${n}`,
        "CALL doldur",
        "INC DI",
        "CALL doldur",
        "JMP son",
        "doldur:",
        "CLD",
        "REP STOSB",
        "RET",
        "son:",
        "alan db 0, 0, 0, 0, 0, 0, 0, 0",
      ];
      const keys = [mk("b", 0x200 + n), mk("b", 0x201 + n)];
      return {
        kind: "predict",
        title: "Yordamı iki kez çağır",
        prompt: `${NOTE} alan 0200h. Program bitince iki bayt ve CX ne olur? (onaltılık)`,
        code,
        fields: [
          ...memFields(code, {}, keys),
          ...fields(code, {}, ["CX"], () => "hex"),
        ],
        traps: [
          {
            values: { [mk("b", 0x201 + n)]: v },
            message:
              "İlk çağrının REP'i CX'i 0 yaptı; ikinci çağrıda CX = 0 olduğu için REP hiç çalışmaz.",
          },
        ],
        hints: ["REP bittiğinde CX = 0'dır.", "Yordam CX'i yeniden kurmuyor."],
        solution: [
          `İlk çağrı ${n} bayt yazar ve CX = 0 bırakır; ikinci çağrı hiçbir şey yazmaz. [${hex4(0x200 + n)}] = 00h (atlandı), [${hex4(0x201 + n)}] = 00h, CX = 0000h.`,
        ],
      };
    },
  },
  {
    name: "SI nerede kaldı",
    make(r, first) {
      const w = first ? "KEDI" : pick(r, WORDS);
      const k = first ? 2 : int(r, 1, 3);
      const code = [
        "CLD",
        "LEA SI, [metin]",
        ...Array.from({ length: k }, () => "CALL oku"),
        "JMP son",
        "oku:",
        "LODSB",
        "RET",
        "son:",
        `metin db ${db(w)}`,
      ];
      return {
        kind: "predict",
        title: "Yordam göstergeyi ilerletir",
        prompt: `${NOTE} metin 0200h. Program bitince AL ve SI ne olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["AL", "SI"], () => "hex"),
        traps:
          k > 1
            ? [
                {
                  values: { SI: 0x201 },
                  message:
                    "Her çağrıdaki LODSB SI'yı 1 artırır; yordam SI'yı korumuyor.",
                },
              ]
            : [],
        hints: ["Her CALL bir LODSB çalıştırır."],
        solution: [
          `${k} çağrı: AL = '${w[k - 1]}' = ${hex2(w.charCodeAt(k - 1))}, SI = ${hex4(0x200 + k)}.`,
        ],
      };
    },
  },
  {
    name: "neyi korumalı",
    make(r, first) {
      const bank = [
        {
          q: "REP MOVSB kullanan bir yordam hangi yazmaçları değiştirir?",
          a: "SI, DI ve CX",
          w: ["Yalnız CX", "Yalnız SI ve DI", "AX ve BX"],
          why: "MOVS SI ve DI'yı ilerletir, REP CX'i sıfıra indirir.",
        },
        {
          q: "Dizi komutu kullanan yordam neden başta CLD yazar?",
          a: "Çağıranın DF'yi hangi değerde bıraktığını bilemez",
          w: [
            "CLD yığını temizler",
            "CALL DF'yi 1 yapar",
            "REP CLD olmadan çalışmaz",
          ],
          why: "DF çağrılar arasında korunur; yordam yönü kendisi belirlemeli.",
        },
        {
          q: "Yordam REP STOSB öncesi CX'i PUSH ile saklarsa ne zaman geri almalı?",
          a: "RET'ten önce, POP CX ile",
          w: [
            "RET'ten sonra",
            "Hiç gerekmez, REP CX'i geri koyar",
            "CALL'dan önce",
          ],
          why: "RET yığının tepesindeki sözcüğü dönüş adresi sanar; önce saklanan değer çıkarılmalı.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Yordam ve dizi komutu",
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
        hints: ["Dizi komutları SI, DI, CX ve DF'ye dayanır."],
        solution: [it.a],
      };
    },
  },
]);

const B5_MEDIUM = generator("birlesik-yd-orta", 1, "Orta", [
  {
    name: "uzunluk yordamı",
    make(r, first) {
      const s = first ? "SELAM" : pick(r, TEXTS);
      const code = [
        "LEA DI, [metin]",
        "CALL uzunluk",
        "JMP son",
        ...STRLEN,
        "son:",
        `metin db '${s}', 0`,
      ];
      return {
        kind: "predict",
        title: "Metnin boyunu döndür",
        prompt: `${NOTE} Program bitince AX (onluk) ve SP (onaltılık) ne olur?`,
        code,
        fields: fields(code, {}, ["AX", "SP"], (k) =>
          k === "SP" ? "hex" : "dec",
        ),
        traps: [
          {
            values: { AX: s.length + 1 },
            message: "Sondaki 0 da tarandı; DEC CX onu çıkarır.",
          },
        ],
        hints: [
          "Yordam sonucu AX'te döndürür.",
          "RET dönüş adresini çıkarır: SP başa döner.",
        ],
        solution: [`AX = ${s.length}, SP = FFFEh.`],
      };
    },
  },
  {
    name: "karakter say",
    make(r, first) {
      const s = first
        ? "ABACA"
        : pick(r, ["ABACA", "MERHABA", "KAYAK", "ANKARA", "XYZ"]);
      const ch = first ? "A" : pick(r, ["A", "K"]);
      const code = [
        "CLD",
        "LEA DI, [metin]",
        `MOV CX, ${s.length}`,
        `MOV AL, '${ch}'`,
        "MOV BX, 0",
        "ara:",
        "JCXZ bitti",
        "REPNE SCASB",
        "JNE bitti",
        "INC BX",
        "JMP ara",
        "bitti:",
        `metin db '${s}'`,
      ];
      const count = [...s].filter((c) => c === ch).length;
      return {
        kind: "predict",
        title: "Arama döngüsü",
        prompt: "Program bitince BX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["BX"], () => "dec"),
        traps:
          count > 1
            ? [
                {
                  values: { BX: 1 },
                  message:
                    "REPNE SCASB ilk eşleşmede durur, ama döngü kaldığı yerden aramayı sürdürür.",
                },
              ]
            : [],
        hints: [
          "Her bulunuşta BX + 1; DI ve CX kaldığı yerden devam eder.",
          "JCXZ dizi bitince döngüden çıkar.",
        ],
        solution: [`'${s}' içinde ${count} tane '${ch}': BX = ${count}.`],
      };
    },
  },
  {
    name: "yığından adres",
    make(r, first) {
      const w = first ? "OKUL" : pick(r, WORDS);
      const i = first ? 2 : int(r, 0, 3);
      const code = [
        "LEA AX, [metin]",
        `ADD AX, ${i}`,
        "PUSH AX",
        "CALL getir",
        "JMP son",
        "getir:",
        "PUSH BP",
        "MOV BP, SP",
        "MOV SI, [BP+4]",
        "LODSB",
        "POP BP",
        "RET 2",
        "son:",
        `metin db ${db(w)}`,
      ];
      return {
        kind: "predict",
        title: "Parametre bir adres",
        prompt: `${NOTE} metin 0200h. Program bitince AL ve SI ne olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["AL", "SI"], () => "hex"),
        traps: [
          {
            values: { SI: 0x200 + i },
            message: "LODSB okuduktan sonra SI'yı 1 artırır.",
          },
        ],
        hints: [
          "[BP+4] itilen parametredir: metnin adresi + sıra.",
          "LODSB: AL = [SI], SI + 1.",
        ],
        solution: [
          `SI = ${hex4(0x200 + i)} olur, '${w[i]}' okunur: AL = ${hex2(w.charCodeAt(i))}, SI = ${hex4(0x201 + i)}.`,
        ],
      };
    },
  },
]);

const B5_HARD = generator("birlesik-yd-zor", 1, "Zor", [
  {
    name: "kopyala yordamı",
    make(r) {
      const n = pick(r, [2, 3, 4]);
      const w = pick(r, WORDS);
      const code = (s: string) => [
        "LEA SI, [kaynak]",
        "LEA DI, [hedef]",
        `MOV CX, ${n}`,
        "CALL kopyala",
        "JMP son",
        "kopyala:",
        "",
        "",
        "",
        "son:",
        `kaynak db ${db(s)}`,
        "hedef db '----'",
      ];
      const mkTest = (s: string) => {
        const expect: Record<string, number> = { SP: 0xfffe };
        bytes(s).forEach((b, i) => {
          expect[mk("b", 0x204 + i)] = i < n ? b : 0x2d;
        });
        return { init: { DF: 1 }, code: code(s), expect };
      };
      return {
        kind: "write",
        title: "Kopyalama yordamı",
        prompt: `Çağıran SI, DI ve CX'i kuruyor. kopyala yordamını yaz: yönü ileri al, CX bayt kopyala, geri dön. DF başta 1 olabilir. Üç satır.`,
        init: { DF: 1 },
        code: code(w),
        blanks: [6, 7, 8],
        answer: ["CLD", "REP MOVSB", "RET"],
        allowed: ALLOWED,
        tests: [mkTest(w), mkTest("WXYZ")],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (!t.includes("RET"))
            return "Yordam sonunda dönüş yoksa akış son etiketine düşer, dönüş adresi yığında kalır.";
          if (t.includes("STD"))
            return "STD geri yönü seçer; ileri kopya için DF = 0 olmalı.";
          if (t.some((l) => /MOVSW/.test(l)))
            return "CX bayt sayısı; MOVSW her tekrarda 2 bayt kopyalar.";
          if (!t.includes("CLD"))
            return "DF = 1 kalırsa kopya geriye doğru gider: yönü yordam kurmalı.";
          if (t.includes("MOVSB")) return "Öneksiz MOVSB tek bayt kopyalar.";
          if (
            t.indexOf("RET") < t.length - 1 &&
            t.slice(t.indexOf("RET") + 1).some((l) => l !== "")
          )
            return "RET'ten sonraki satırlar hiç çalışmaz.";
          return null;
        },
        hints: ["Yön, tekrar, dönüş."],
        solution: [
          "CLD",
          "REP MOVSB",
          "RET",
          "Önce yönü belirle, sonra CX kadar baytı taşı. REP bittiğinde dönüş adresi hâlâ yığının tepesindedir. RET çağırana döner.",
        ],
      };
    },
  },
  {
    name: "CX ve DI'yı koru",
    make(r) {
      const n = pick(r, [2, 3, 4]);
      const code = [
        "CALL temizle",
        "JMP son",
        "temizle:",
        "",
        "",
        "CLD",
        "MOV AL, 0",
        `MOV CX, ${n}`,
        "REP STOSB",
        "",
        "",
        "RET",
        "son:",
        "alan db 'abcdefgh'",
      ];
      const expect = (cx: number, di: number): Record<string, number> => {
        const e: Record<string, number> = { CX: cx, DI: di, SP: 0xfffe };
        for (let i = 0; i < 8; i++)
          e[mk("b", 0x200 + i)] =
            di - 0x200 <= i && i < di - 0x200 + n ? 0 : 0x61 + i;
        return e;
      };
      return {
        kind: "write",
        title: "Çağıranın yazmaçlarını koru",
        prompt:
          "temizle yordamı DI'nın gösterdiği yerden başlayarak birkaç baytı sıfırlıyor, ama çağıranın CX ve DI değerlerini bozmamalı. Baştaki iki ve sondaki iki satırı yaz.",
        init: { CX: 7, DI: 0x201 },
        code,
        blanks: [3, 4, 9, 10],
        answer: ["PUSH CX", "PUSH DI", "POP DI", "POP CX"],
        allowed: ALLOWED,
        tests: [
          { init: { CX: 7, DI: 0x201, DF: 1 }, expect: expect(7, 0x201) },
          { init: { CX: 0x1234, DI: 0x203 }, expect: expect(0x1234, 0x203) },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0]?.startsWith("POP") || t[1]?.startsWith("POP"))
            return "Önce sakla (PUSH), RET'ten önce geri al (POP).";
          if (t[2] === "POP CX" && t[3] === "POP DI")
            return "Son itilen ilk çıkar: ters sırada geri al.";
          if (!t.includes("PUSH CX") || !t.includes("PUSH DI"))
            return "REP STOSB hem CX'i hem DI'yı değiştirir: ikisi de saklanmalı.";
          return null;
        },
        hints: [
          "Hangi yazmaçları REP STOSB değiştirir?",
          "POP sırası PUSH sırasının tersi.",
        ],
        solution: ["PUSH CX", "PUSH DI", "POP DI", "POP CX"],
      };
    },
  },
  {
    name: "eşit mi yordamı",
    make(r) {
      const w = pick(r, WORDS);
      const code = (b: string) => [
        "LEA AX, [ilk]",
        "PUSH AX",
        "LEA AX, [ikinci]",
        "PUSH AX",
        "CALL esit",
        "JMP son",
        "esit:",
        "PUSH BP",
        "MOV BP, SP",
        "MOV SI, [BP+6]",
        "MOV DI, [BP+4]",
        "MOV CX, 4",
        "CLD",
        "",
        "MOV AX, 0",
        "JNE cik",
        "MOV AX, 1",
        "cik:",
        "POP BP",
        "",
        "son:",
        `ilk db ${db(w)}`,
        `ikinci db ${db(b)}`,
      ];
      const variants = [w, `${w.slice(0, 3)}X`, `Q${w.slice(1)}`];
      return {
        kind: "write",
        title: "Karşılaştırma yordamı",
        prompt:
          "esit yordamı yığından iki adres alıyor ve diziler aynıysa AX = 1, değilse AX = 0 döndürüyor. Karşılaştırma satırını ve parametreleri de atan dönüş satırını yaz.",
        init: {},
        code: code(w),
        blanks: [13, 19],
        answer: ["REPE CMPSB", "RET 4"],
        allowed: ALLOWED,
        tests: variants.map((b) => ({
          init: {},
          code: code(b),
          expect: { AX: b === w ? 1 : 0, SP: 0xfffe },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[1] === "RET")
            return "İki parametre yığında kaldı: RET'e atılacak bayt sayısını ver.";
          if (/^RET \d+$/.test(t[1] ?? "") && t[1] !== "RET 4")
            return "RET'in sayısı bayt cinsindendir: itilen iki sözcüğü kapsamalı.";
          if (/^REPNE /.test(t[0] ?? ""))
            return "REPNE ilk eşit öğede durur; eşitlik denetimi eşit oldukça sürmeli.";
          if (t[0] === "CMPSB")
            return "Öneksiz CMPSB yalnız ilk öğeyi karşılaştırır.";
          if (/SCAS/.test(t[0] ?? ""))
            return "İki diziyi karşılaştıran CMPS komutudur.";
          return null;
        },
        hints: [
          "Eşit oldukça karşılaştır.",
          "MOV bayrakları değiştirmez; JNE karşılaştırmanın sonucuna bakar.",
          "İki sözcük parametre = 4 bayt.",
        ],
        solution: [
          "REPE CMPSB",
          "RET 4",
          "MOV AX, 0 bayrakları bozmaz; bu yüzden JNE hâlâ CMPSB sonucuna bakar.",
        ],
      };
    },
  },
]);

export const L_B5: LessonContent = {
  id: "asm8086.birlesik-yordam-dizi",
  topic: "asm8086.birlesik.yordam-dizi",
  why: "Dizi komutları çoğu zaman yordamların içinde yaşar: kopyala, doldur, karşılaştır, uzunluk bul. Bu uygulamalar A14 (yığın, CALL/RET, parametre) ile A15'i (dizi komutları) birleştirir.",
  use: "Kendi küçük metin kitaplığını yazmak: uzunluk, kopya, karşılaştırma, arama.",
  intro: [
    {
      heading: "Dizi yordamlarının sözleşmesi",
      paragraphs: [
        "Bir yordamın girişte hangi yazmaçta ne beklediği, neyi döndürdüğü ve neyi bozduğu baştan belli olmalıdır. Dizi yordamlarında genellikle SI kaynak, DI hedef, CX uzunluk olur; sonuç AX'te döner.",
        "Dizi komutları SI, DI ve CX'i değiştirir; çağıran bunlara güveniyorsa yordam PUSH/POP ile korur. DF çağrılar arasında taşındığı için yordam yönü kendisi kurar (CLD). Parametre yığından geliyorsa BP çerçevesiyle okunur ve RET n ile atılır.",
      ],
      table: {
        head: ["Yordam", "Giriş", "Çıkış", "Bozduğu"],
        rows: [
          ["uzunluk", "DI = metin", "AX = boy", "AL, CX, DI"],
          ["kopyala", "SI, DI, CX", "—", "SI, DI, CX"],
          ["esit", "yığında iki adres", "AX = 1/0", "SI, DI, CX"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Bir kopyalama yordamı CX’i korumalı. CLD ve REP MOVSB öncesine ve sonrasına hangi işlemleri koyarsın? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "LEA DI, [metin]",
      "CALL uzunluk",
      "JMP son",
      ...STRLEN,
      "son:",
      "metin db 'DOS', 0",
    ],
    init: { AX: 0, CX: 0, DI: 0 },
    show: ["AX", "CX", "DI", "SP"],
    format: "hex",
    assumption: NOTE,
    notes: [
      "Başlangıç.",
      "DI = 0200h: metin.",
      "CALL: dönüş adresi yığına, SP = FFFCh.",
      "DF = 0.",
      "Aranan 0.",
      "CX = FFFFh (sınırsız gibi).",
      "D, O, S ve 0 tarandı: 4 karşılaştırma, CX = FFFBh, DI = 0204h.",
      "NOT CX = 4 (taranan bayt sayısı).",
      "Sondaki 0 çıkarıldı: CX = 3.",
      "AX = 3: sonuç.",
      "RET: dönüş, SP = FFFEh.",
      "son etiketine atla: bitti.",
    ],
    expect: { AX: 3, CX: 3, DI: 0x204, SP: 0xfffe },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Girişte PUSH CX ile sayıyı sakla. REP tamamlandığında CX = 0 olur. POP CX eski sayıyı geri getirir. Artık yığının tepesinde dönüş adresi kaldığı için RET güvenle döner. SI ve DI ilerlemiş, DF sıfırlanmıştır.",
      ],
    },
    {
      heading: "Neden JCXZ?",
      paragraphs: [
        "Karakter sayma döngüsünde REPNE SCASB'yi tekrar çağırmadan önce CX'e bakılır: CX = 0 ise dizi bitmiştir. Bu bakış olmazsa REPNE hiç çalışmaz ama ZF önceki aramadan kalır; JNE yanlış yöne gidebilir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Yordam sözleşmesi",
      en: "calling convention",
      meaning: "Giriş, çıkış ve korunacak yazmaçlar üzerine anlaşma.",
    },
    {
      tr: "Metin kitaplığı",
      en: "string library",
      meaning: "Uzunluk, kopya, karşılaştırma gibi hazır yordamlar.",
    },
  ],
  mistakes: [
    {
      mistake: "REP sonrası CX'in yeniden kurulduğunu sanmak",
      why: "REP CX'i 0 bırakır.",
      fix: "Her çağrıda CX'i kur ya da koru.",
    },
    {
      mistake: "Yordamda CLD'yi unutmak",
      why: "Çağıran DF = 1 bırakmış olabilir.",
      fix: "Dizi komutundan önce CLD.",
    },
    {
      mistake: "Sonucu yazan MOV'un bayrakları bozduğunu sanmak",
      why: "MOV bayrak değiştirmez.",
      fix: "MOV, karşılaştırma ile atlama arasında güvenle kullanılabilir.",
    },
  ],
  realWorld: [
    "C dilinin strlen, memcpy, memset ve memcmp fonksiyonlarının 8086 sürümleri tam olarak bu kalıplarla yazılırdı.",
  ],
  exercises: [B5_EASY, B5_MEDIUM, B5_HARD],
  sources: [
    intel(
      'Bölüm 2.7 "String Instructions", s. 2-40–2-43 (PDF s. 63–66); CLD s. 2-47 (PDF s. 70).',
    ),
    intel(
      'Bölüm 2.7 CALL ve RET, s. 2-43–2-45 (PDF s. 66–68); "Based Addressing" (BP → SS), s. 2-70 (PDF s. 93).',
    ),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_B5.id]: L_B5,
};
