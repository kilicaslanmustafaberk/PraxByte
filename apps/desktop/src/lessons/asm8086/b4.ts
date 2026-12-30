/** Birleşik uygulama: bit işlemleri ve geniş aritmetik (A12 + A13, önceki modüllerle). */
import { hex2, hex4, toSigned } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import { choose, fields, finalValues, intel, mcq, mk } from "./common.ts";

const HEX = "0123456789ABCDEF";
const ALLOWED = [
  "MOV",
  "ADD",
  "ADC",
  "SUB",
  "SBB",
  "INC",
  "DEC",
  "CMP",
  "AND",
  "OR",
  "XOR",
  "NOT",
  "TEST",
  "SHL",
  "SAL",
  "SHR",
  "SAR",
  "ROL",
  "ROR",
  "RCL",
  "RCR",
  "CLC",
  "STC",
  "MUL",
  "IMUL",
  "DIV",
  "IDIV",
  "CBW",
  "CWD",
  "LEA",
  "XLAT",
  "JMP",
  "JE",
  "JNE",
  "JC",
  "JNC",
  "LOOP",
];
const pop = (n: number) => n.toString(2).replace(/0/g, "").length;

const B4_EASY = generator("birlesik-bg-kolay", 1, "Kolay", [
  {
    name: "16'ya böl",
    make(r, first) {
      const v = first ? 0xb7 : int(r, 0x11, 0xff);
      const code = [`MOV AL, ${hex2(v)}`, "MOV AH, 0", "MOV BL, 16", "DIV BL"];
      return {
        kind: "predict",
        title: "Dörtlüleri bölmeyle ayır",
        prompt: "Satırlardan sonra AL ve AH kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["AL", "AH"], () => "hex"),
        traps:
          v >> 4 !== (v & 15)
            ? [
                {
                  values: { AL: v & 15, AH: v >> 4 },
                  message:
                    "Bölüm AL'de (üst dörtlü), kalan AH'de (alt dörtlü).",
                },
              ]
            : [],
        hints: [
          "16'ya bölmek 4 bit sağa kaydırmaktır.",
          "Kalan, atılan dört bittir.",
        ],
        solution: [
          `${hex2(v)} ÷ 16: bölüm ${hex2(v >> 4)} (üst dörtlü), kalan ${hex2(v & 15)} (alt dörtlü). Aynı işi MOV CL, 4 / SHR AL, CL ve AND AL, 0Fh daha hızlı yapar.`,
        ],
      };
    },
  },
  {
    name: "aynı işi yapan komut",
    make(r, first) {
      const bank = [
        {
          q: "AX'in 8'e bölümünden kalan (işaretsiz) hangi tek komutla bulunur?",
          a: "AND AX, 7",
          w: ["AND AX, 8", "SHR AX, 3", "OR AX, 7"],
          why: "Kalan, son üç bittir: 7 = 0000 0111 maskesi onları bırakır.",
        },
        {
          q: "AX'i (işaretsiz) 2'ye bölüp kalanı CF'de görmenin en kısa yolu?",
          a: "SHR AX, 1",
          w: ["SAR AX, 1", "ROR AX, 1", "AND AX, 1"],
          why: "SHR bölümü AX'te, sağdan çıkan biti (kalanı) CF'de bırakır.",
        },
        {
          q: "MOV BX, 16 / MUL BX ile aynı AX'i hangisi verir (DX önemsiz)?",
          a: "MOV CL, 4 / SHL AX, CL",
          w: ["SHL AX, 4", "MOV CL, 16 / SHL AX, CL", "MOV CL, 4 / SHR AX, CL"],
          why: "16 = 2⁴: dört bit sola. 8086'da sayaç CL'de.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Kısa yol",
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
        hints: [
          "2'nin kuvvetleriyle çarpma ve bölme kaydırmaya, kalan maskelemeye dönüşür.",
        ],
        solution: [it.a],
      };
    },
  },
  {
    name: "32 bit ikiye katla",
    make(r, first) {
      const dx = first ? 0x0001 : int(r, 0, 0x7fff);
      const ax = first ? 0x8001 : int(r, 0, 0xffff);
      const code = [
        `MOV DX, ${hex4(dx)}`,
        `MOV AX, ${hex4(ax)}`,
        "SHL AX, 1",
        "RCL DX, 1",
      ];
      return {
        kind: "predict",
        title: "DX:AX × 2",
        prompt: "Satırlardan sonra DX ve AX kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["DX", "AX"], () => "hex"),
        traps:
          ax >> 15
            ? [
                {
                  values: { DX: (dx << 1) & 0xffff },
                  message:
                    "AX'ten çıkan bit (CF) RCL ile DX'in bit 0'ına girer.",
                },
              ]
            : [],
        hints: ["AX'in bit 15'i CF'ye gider.", "RCL DX, 1: DX × 2 + CF."],
        solution: [
          `CF = ${ax >> 15}; AX = ${hex4((ax << 1) & 0xffff)}, DX = ${hex4(((dx << 1) | (ax >> 15)) & 0xffff)}.`,
        ],
      };
    },
  },
]);

const B4_MEDIUM = generator("birlesik-bg-orta", 1, "Orta", [
  {
    name: "32 bit yarıya",
    make(r, first) {
      const dx = first ? 0x0003 : int(r, 1, 0xffff);
      const ax = first ? 0x0000 : int(r, 0, 0xffff);
      const code = [
        `MOV DX, ${hex4(dx)}`,
        `MOV AX, ${hex4(ax)}`,
        "SHR DX, 1",
        "RCR AX, 1",
      ];
      const nax = ((ax >> 1) | ((dx & 1) << 15)) & 0xffff;
      return {
        kind: "predict",
        title: "DX:AX ÷ 2",
        prompt: "Satırlardan sonra DX ve AX kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["DX", "AX"], () => "hex"),
        traps:
          dx & 1
            ? [
                {
                  values: { AX: ax >> 1 },
                  message:
                    "DX'ten çıkan bit CF'de; RCR onu AX'in bit 15'ine sokar.",
                },
              ]
            : [],
        hints: [
          "Sağa kaydırmada sıra tersine: önce üst sözcük.",
          "RCR AX, 1: CF bit 15'e girer.",
        ],
        solution: [`DX = ${hex4(dx >> 1)}, CF = ${dx & 1}; AX = ${hex4(nax)}.`],
      };
    },
  },
  {
    name: "SAR ile IDIV",
    make(r, first) {
      const n = first ? 7 : int(r, 1, 16000) * 2 + 1;
      const code = [
        `MOV AX, ${-n}`,
        "MOV BX, AX",
        "SAR BX, 1",
        "CWD",
        "MOV CX, 2",
        "IDIV CX",
      ];
      const v = finalValues(code, {}, ["BX", "AX"]);
      return {
        kind: "predict",
        title: "İki bölme, iki sonuç",
        prompt:
          "Satırlardan sonra BX (SAR sonucu) ve AX (IDIV bölümü) işaretli olarak ne olur?",
        code,
        fields: [
          {
            key: "BX",
            label: "BX",
            answer: toSigned(v.BX ?? 0, 16),
            format: "signed",
          },
          {
            key: "AX",
            label: "AX",
            answer: toSigned(v.AX ?? 0, 16),
            format: "signed",
          },
        ],
        traps: [
          {
            values: { BX: -((n - 1) / 2), AX: -((n - 1) / 2) },
            message:
              "SAR aşağı (−∞ yönüne), IDIV sıfıra doğru yuvarlar; tek negatif sayıda sonuçlar ayrılır.",
          },
        ],
        hints: [
          `${-n} ÷ 2 = ${(-n / 2).toFixed(1).replace(".", ",")}.`,
          "SAR: aşağı yuvarla. IDIV: kesirli kısmı at.",
        ],
        solution: [`SAR: ${-(n + 1) / 2}; IDIV: ${-(n - 1) / 2} (kalan −1).`],
      };
    },
  },
  {
    name: "basamak toplamı",
    make(r, first) {
      const n = first ? 4096 : int(r, 10, 65535);
      const code = [
        `MOV AX, ${n}`,
        "MOV BX, 0",
        "MOV CX, 10",
        "tekrar:",
        "MOV DX, 0",
        "DIV CX",
        "ADD BX, DX",
        "CMP AX, 0",
        "JNE tekrar",
      ];
      const sum = String(n)
        .split("")
        .reduce((a, c) => a + Number(c), 0);
      return {
        kind: "predict",
        title: "Bölerek basamakları topla",
        prompt: "Program bitince BX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["BX"], () => "dec"),
        traps:
          n % 10 !== sum
            ? [
                {
                  values: { BX: n % 10 },
                  message:
                    "Döngü AX sıfır olana kadar sürer; her turda bir basamak eklenir.",
                },
              ]
            : [],
        hints: [
          "Her turda kalan (DX) son basamaktır.",
          "Bölüm AX'te kalır ve döngü sürer.",
        ],
        solution: [`${String(n).split("").join(" + ")} = ${sum}.`],
      };
    },
  },
]);

const B4_HARD = generator("birlesik-bg-zor", 1, "Zor", [
  {
    name: "onaltılık yazdır",
    make(r, first) {
      const code = (v: number) => [
        "LEA BX, [rakam]",
        `MOV AL, ${hex2(v)}`,
        "MOV AH, AL",
        "",
        "",
        "XLAT",
        "MOV [metin], AL",
        "MOV AL, AH",
        "AND AL, 0Fh",
        "XLAT",
        "MOV [metin+1], AL",
        "rakam db '0123456789ABCDEF'",
        "metin db 0, 0",
      ];
      const v0 = first ? 0xb7 : int(r, 0x10, 0xfe);
      const cases = [...new Set([v0, 0xb7, 0x0f, 0xf0])];
      return {
        kind: "write",
        title: "Baytı iki karaktere çevir",
        prompt:
          "AL'deki bayt metin dizisine iki onaltılık karakter olarak yazılıyor (ör. B7h → 'B', '7'). Üst dörtlüyü XLAT'tan önce AL'nin alt dört bitine indiren iki satırı yaz.",
        init: {},
        code: code(v0),
        blanks: [3, 4],
        answer: ["MOV CL, 4", "SHR AL, CL"],
        allowed: ALLOWED,
        tests: cases.map((v) => ({
          init: {},
          code: code(v),
          expect: {
            [mk("b", 0x210)]: HEX.charCodeAt(v >> 4),
            [mk("b", 0x211)]: HEX.charCodeAt(v & 15),
          },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^(SHR|ROR|ROL|SAR) AL, [2-9]$/.test(l)))
            return "8086'da sayaç 1 ya da CL.";
          if (t.some((l) => /^(ROL|ROR) AL, CL$/.test(l)))
            return "Döndürme alt dörtlüyü üste taşır; AL 15'ten büyük kalır ve tablonun dışına çıkılır.";
          if (t.some((l) => /^SAR /.test(l)))
            return "SAR soldan işaret bitini sokar; B7h gibi değerlerde üst bitler 1 olur.";
          if (t.some((l) => /^(SHL|SAL) /.test(l)))
            return "Üst dörtlü aşağı inmeli: sağa kaydır.";
          if (t.every((l) => l === "SHR AL, 1"))
            return "Dört bit kaymalı; iki satırda bu ancak CL ile olur.";
          if (t.some((l) => /^DIV /.test(l)))
            return "DIV için AH'nin hazırlanması gerekir ve kalan AH'deki saklanan baytı ezer; kaydırma daha uygun.";
          return null;
        },
        hints: ["Dört bit sağa kaydır; soldan 0 girsin.", "Sayaç CL'de."],
        solution: [
          "MOV CL, 4",
          "SHR AL, CL",
          "8086 doğrudan yalnız bir bitlik sabit kaydırma yapar. Sayıyı CL’ye yükleyip dört bit sağa kaydırınca üst rakam alt dört bite gelir.",
        ],
      };
    },
  },
  {
    name: "32 bit ÷ 10",
    make(r, first) {
      const cases = [
        123456789,
        65535 * 10 + 9,
        0xffffffff,
        int(r, 0, 0x7fff) * 0x10000 + int(r, 0, 0xffff),
      ];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) cases.unshift(cases.pop() as (typeof cases)[number]);
      const c0 = cases[0] as number;
      const code = [
        "MOV CX, 10",
        "MOV BX, AX",
        "MOV AX, DX",
        "",
        "DIV CX",
        "MOV SI, AX",
        "",
        "DIV CX",
        "MOV BX, DX",
        "MOV DX, SI",
      ];
      return {
        kind: "write",
        title: "Büyük sayıyı 10'a böl",
        prompt:
          "DX:AX 32 bitlik işaretsiz bir sayı. Program onu iki adımda 10'a bölüyor: bölüm DX:AX'e, kalan BX'e. Tek DIV yetmez çünkü bölüm 16 bite sığmayabilir. İki boş satırı yaz: 1) ilk bölmeden önce bölüneni hazırla, 2) ikinci bölmeden önce alt sözcüğü yükle.",
        init: { DX: Math.floor(c0 / 0x10000), AX: c0 % 0x10000 },
        code,
        blanks: [3, 6],
        answer: ["MOV DX, 0", "MOV AX, BX"],
        allowed: ALLOWED,
        tests: cases.map((n) => {
          const q = Math.floor(n / 10);
          return {
            init: { DX: Math.floor(n / 0x10000), AX: n % 0x10000 },
            expect: {
              DX: Math.floor(q / 0x10000),
              AX: q % 0x10000,
              BX: n % 10,
            },
          };
        }),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^(MOV DX, 0|XOR DX, DX|SUB DX, DX)$/.test(t[1] ?? ""))
            return "İkinci bölmede DX, ilk bölmenin kalanını taşımalı; silersen o kalan kaybolur.";
          if (!/^(MOV DX, 0|XOR DX, DX|SUB DX, DX)$/.test(t[0] ?? ""))
            return "İlk bölmede bölünen yalnız üst sözcük: DX:AX = 0:üst sözcük olmalı.";
          if (t[1] !== "MOV AX, BX")
            return "Alt sözcük BX'te saklandı; ikinci bölmeden önce AX'e geri al.";
          return null;
        },
        hints: [
          "İlk bölme yalnız üst sözcüğü böler.",
          "İlk bölmenin kalanı (DX) ikinci bölünenin üst yarısıdır.",
        ],
        solution: [
          "MOV DX, 0",
          "MOV AX, BX",
          "Elle uzun bölme gibi: önce üst basamak, kalan bir sonraki adıma geçer.",
        ],
      };
    },
  },
  {
    name: "ADC ile bit say",
    make(r, first) {
      const reg = pick(r, ["AX", "DX"]);
      const cases = [0xb5b5, 0, 0xffff, int(r, 0, 0xffff)];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) cases.unshift(cases.pop() as (typeof cases)[number]);
      const c0 = cases[0] as number;
      return {
        kind: "write",
        title: "Atlamasız bit sayma",
        prompt: `${reg} yazmacındaki 1 bitlerini BL'de say. Döngü gövdesinin iki satırını yaz; atlama kullanma (eldeyi doğrudan topla).`,
        init: { [reg]: c0 },
        code: ["MOV BL, 0", "MOV CX, 16", "tekrar:", "", "", "LOOP tekrar"],
        blanks: [3, 4],
        answer: [`SHR ${reg}, 1`, "ADC BL, 0"],
        allowed: ALLOWED.filter((x) => !/^J/.test(x)),
        tests: cases.map((v) => ({
          init: { [reg]: v },
          expect: { BL: pop(v) },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^INC BL$/.test(l) || /^ADD BL, 1$/.test(l)))
            return "Bu her turda 1 ekler; yalnız çıkan bit 1 ise eklenmeli: CF'yi topla.";
          if (t.some((l) => /^ADC BL, 1$/.test(l)))
            return "ADC BL, 1 her turda 1 + CF ekler; yalnız CF eklenmeli.";
          if (
            t.some(
              (l) =>
                !l.includes(reg) && /^(SHR|SHL|ROL|ROR|SAL|RCL|RCR) /.test(l),
            )
          )
            return `Bitleri sayılacak sayı ${reg} yazmacında.`;
          if (t[0]?.startsWith("ADC"))
            return "Önce bir biti CF'ye çıkar, sonra topla.";
          return null;
        },
        hints: ["Bir biti CF'ye çıkar.", "BL'ye 0 + CF ekle."],
        solution: [
          `SHR ${reg}, 1`,
          "ADC BL, 0",
          `ROL ya da SHL da olur; SHR ${reg} yazmacını sıfırlar, ROL korur.`,
        ],
      };
    },
  },
]);

export const L_B4: LessonContent = {
  id: "asm8086.birlesik-bit-genis",
  topic: "asm8086.birlesik.bit-genis",
  why: "Kaydırma, döndürme, elde ve bölme gerçek programlarda birlikte kullanılır: bir sayıyı ekrana yazdırmak, 16 bitten büyük sayılarla çalışmak, bitleri saymak. Bu uygulamalar A12 ve A13'ü önceki modüllerle birleştirir.",
  use: "Onaltılık ve onluk yazdırma, 32 bitlik bölme, bit sayma.",
  intro: [
    {
      heading: "Aynı işin iki yolu",
      paragraphs: [
        "2'nin kuvvetleriyle çarpma ve bölme kaydırmaya, kalan maskelemeye dönüşür: ×16 = 4 bit sola, ÷16 = 4 bit sağa, 16'ya bölümden kalan = AND 0Fh. Kaydırma hem kısa hem çok hızlıdır; MUL/DIV ise her sayıyla çalışır.",
        "16 bitten büyük sayılarda bitler CF üzerinden bir sözcükten öbürüne aktarılır: sola kaydırmada SHL alt, RCL üst; sağa kaydırmada SHR üst, RCR alt. Bölmede kalan bir sonraki DIV'in DX'ine geçer.",
      ],
      table: {
        head: ["İş", "Kaydırma ile", "MUL/DIV ile"],
        rows: [
          [
            "AL'nin üst dörtlüsü",
            "MOV CL, 4 / SHR AL, CL",
            "MOV AH, 0 / MOV BL, 16 / DIV BL",
          ],
          ["DX:AX × 2", "SHL AX, 1 / RCL DX, 1", "—"],
          ["DX:AX ÷ 2", "SHR DX, 1 / RCR AX, 1", "—"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "123 sayısının basamaklarını sağdan sola nasıl ayırırsın? Her turda DX neden yeniden hazırlanır? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, 4096",
      "MOV BX, 0",
      "MOV CX, 10",
      "tekrar:",
      "MOV DX, 0",
      "DIV CX",
      "ADD BX, DX",
      "CMP AX, 0",
      "JNE tekrar",
    ],
    init: { AX: 0, BX: 0, CX: 0, DX: 0 },
    show: ["AX", "DX", "BX"],
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AX = 4096.",
      "Toplam BX = 0.",
      "Bölen 10.",
      "DX = 0: bölünen DX:AX = 4096.",
      "4096 ÷ 10: AX = 409, DX = 6.",
      "BX = 6.",
      "AX sıfır değil.",
      "Başa dön.",
      "DX = 0.",
      "409 ÷ 10: AX = 40, DX = 9.",
      "BX = 15.",
      "Sürüyor.",
      "Başa dön.",
      "DX = 0.",
      "40 ÷ 10: AX = 4, DX = 0.",
      "BX = 15.",
      "Sürüyor.",
      "Başa dön.",
      "DX = 0.",
      "4 ÷ 10: AX = 0, DX = 4.",
      "BX = 19.",
      "AX = 0: ZF = 1.",
      "Atlamaz; bitti. 4 + 0 + 9 + 6 = 19.",
    ],
    expect: { AX: 0, BX: 19 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Bölen sözcük olarak 10. DX’i sıfırlayıp 123’ü böl, AX = 12 ve DX = 3. Kalanı sakla. DX’i temizle ve 12’yi böl, bölüm 1 ve kalan 2. Son turda 1 bölünür, bölüm 0 ve kalan 1. Eski kalan DX’te kalsaydı yeni bölünen 65536 katları kadar büyürdü.",
      ],
    },
    {
      heading: "Çalışma önerisi",
      paragraphs: [
        "Her satırdan sonra CF'yi de not et: bu uygulamalardaki hataların çoğu, CF'nin bir komut tarafından beklenmedik biçimde değiştirilmesinden ya da hiç taşınmamasından çıkar.",
      ],
    },
  ],
  terms: [
    {
      tr: "Uzun bölme",
      en: "long division",
      meaning:
        "Büyük sayıyı parça parça bölme; her adımın kalanı bir sonrakine geçer.",
    },
  ],
  mistakes: [
    {
      mistake: "İkinci bölmeden önce DX'i sıfırlamak",
      why: "İlk bölmenin kalanı kaybolur.",
      fix: "DX'e dokunma; yalnız AX'i yükle.",
    },
    {
      mistake: "32 bit sağa kaydırmada alt sözcükten başlamak",
      why: "Üst sözcüğün çıkan biti alt sözcüğe girmeli.",
      fix: "Önce üst sözcüğe SHR, sonra alt sözcüğe RCR uygula. Çıkan bit CF üzerinden alta geçer.",
    },
  ],
  realWorld: [
    "DOS'ta bir sayıyı ekrana yazmak için sayı 10'a bölünerek basamaklarına ayrılır, her basamağa 30h eklenip karakter yapılır.",
  ],
  exercises: [B4_EASY, B4_MEDIUM, B4_HARD],
  sources: [
    intel(
      'Bölüm 2.7 "Shifts" ve "Rotates", s. 2-39–2-40 (PDF s. 62–63); "Division", s. 2-37 (PDF s. 60).',
    ),
    intel(
      'Bölüm 2.7 "Addition" (ADC), s. 2-35 (PDF s. 58); XLAT s. 2-32 (PDF s. 55).',
    ),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_B4.id]: L_B4,
};
