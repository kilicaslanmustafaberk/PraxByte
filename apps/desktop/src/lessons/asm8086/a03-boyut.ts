/** A03 Veri aktarımı (devam): 8/16 bitlik aktarım ve geçersiz MOV biçimleri. Özgün Türkçe anlatım. */
import { hex2, hex4 } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
  pickDistinct,
} from "../types.ts";
import {
  choose,
  ek,
  fields,
  GENERAL,
  intel,
  mcq,
  traceText,
} from "./common.ts";

const TABLE_2_21 = intel(
  'Bölüm 2.8, Tablo 2-21 "Instruction Set Reference Data", MOV, s. 2-61 (PDF s. 84): MOV işlenen biçimleri (yazmaç–yazmaç, yazmaç–anlık, bellek–anlık, segment yazmacı–16 bitlik yazmaç/bellek ve tersi). Segment yazmacına anlık değer ve segmentten segmente biçim listede yoktur.',
);
const MOV_TEXT = intel(
  'Bölüm 2.7 "General Purpose Data Transfers", s. 2-31 (PDF s. 54): MOV kaynaktaki bayt ya da sözcüğü hedefe aktarır. s. 2-30: anlık değerler yalnız kaynak olabilir.',
);
const MOV_ENCODING = intel(
  "Bölüm 4.2, Tablo 4-12, s. 4-22 (PDF s. 261): MOV kodlamalarında tek bir w biti işlenenlerin bayt mı sözcük mü olduğunu belirler.",
);
const SEG_REGS_SRC = intel(
  'Bölüm 2.2 "Segment Registers", "Instruction Pointer", s. 2-7 (PDF s. 30): CS\'nin gösterdiği segmentten komut getirilmesi; programların IP\'ye doğrudan erişememesi.',
);

const HALVES = ["AL", "AH", "BL", "BH", "CL", "CH", "DL", "DH"] as const;
const LETTERS = ["A", "B", "C", "D"] as const;
const hexKeys = () => "hex" as const;
const full = (h: string) => `${h[0]}X`;

// ---------------------------------------------------------------------------
// A03.boyut
// ---------------------------------------------------------------------------

type SizeCase = { make: (r: () => number) => string; answer: string };
const SIZE_CASES: SizeCase[] = [
  {
    make: (r) => {
      const [a, b] = (
        r() < 0.5 ? pickDistinct(r, GENERAL, 2) : pickDistinct(r, HALVES, 2)
      ) as [string, string];
      return `MOV ${a}, ${b}`;
    },
    answer: "Geçerli",
  },
  {
    make: (r) => {
      const w = pick(r, GENERAL);
      const b = pick(r, HALVES);
      return r() < 0.5 ? `MOV ${w}, ${b}` : `MOV ${b}, ${w}`;
    },
    answer: "Geçersiz: boyutlar uyuşmuyor",
  },
  {
    make: (r) => `MOV ${pick(r, HALVES)}, ${int(r, 256, 999)}`,
    answer: "Geçersiz: sayı hedefe sığmıyor",
  },
  {
    make: (r) =>
      r() < 0.5
        ? `MOV ${pick(r, HALVES)}, ${int(r, 0, 255)}`
        : `MOV ${pick(r, GENERAL)}, ${int(r, 256, 60000)}`,
    answer: "Geçerli",
  },
];
const SIZE_WHY: Record<string, string> = {
  Geçerli:
    "Bu satırda bir sorun var: iki işlenenin boyunu ve sayının hedefe sığıp sığmadığını yeniden denetle.",
  "Geçersiz: boyutlar uyuşmuyor":
    "İki işlenenin boyu aynı: ya ikisi de 8 bit ya ikisi de 16 bit.",
  "Geçersiz: sayı hedefe sığmıyor":
    "Kaynak hedefe sığıyor ya da kaynak bir sayı değil: 8 bit 0–255, 16 bit 0–65535 tutar.",
};

const SZ_EASY = generator("kolay-boyut", 1, "Kolay", [
  {
    name: "satır geçerli mi",
    make(r, first) {
      const c = first ? (SIZE_CASES[1] as SizeCase) : pick(r, SIZE_CASES);
      const line = first ? "MOV AX, BL" : c.make(r);
      const opts = [
        "Geçerli",
        "Geçersiz: boyutlar uyuşmuyor",
        "Geçersiz: sayı hedefe sığmıyor",
      ];
      return {
        kind: "choice",
        title: "Boyutlar uyuşuyor mu?",
        prompt: "Bu satır 8086 için geçerli mi?",
        code: [line],
        badCode: c.answer !== "Geçerli",
        questions: [
          mcq(
            r,
            "a",
            "Karar",
            c.answer,
            opts
              .filter((o) => o !== c.answer)
              .map((o) => ({
                text: o,
                why: SIZE_WHY[c.answer === "Geçerli" ? "Geçerli" : o] as string,
              })),
          ),
        ],
        hints: [
          "Önce hedefin boyunu bul (?X 16 bit, ?H ve ?L 8 bit), sonra kaynağınkini.",
        ],
        solution: [
          c.answer === "Geçerli"
            ? `${line}: iki işlenen aynı boyda${/, \d/.test(line) ? " ve sayı hedefe sığıyor" : ""}.`
            : `${line}: ${c.answer.replace("Geçersiz: ", "")}.`,
        ],
      };
    },
  },
  {
    name: "aktarımın boyu",
    make(r, first) {
      const dest = first ? "CL" : pick(r, [...GENERAL, ...HALVES]);
      const byte = /^[A-D][HL]$/.test(dest);
      return {
        kind: "choice",
        title: "Kaç bitlik aktarım?",
        prompt: `Hedefi ${dest} olan bir MOV satırı hakkında:`,
        code: [],
        questions: [
          mcq(r, "bit", "Aktarım kaç bit?", byte ? "8" : "16", [
            {
              text: byte ? "16" : "8",
              why: byte
                ? `${dest} 8 bitlik bir yarıdır.`
                : `${dest} 16 bitlik bir yazmaçtır.`,
            },
            {
              text: "4",
              why: "8086'da 4 bitlik MOV yoktur; bayt (8) ya da sözcük (16) aktarılır.",
            },
          ]),
          mcq(
            r,
            "max",
            "Kaynak bir sayıysa en büyük işaretsiz değer",
            byte ? "255" : "65535",
            [
              {
                text: byte ? "65535" : "255",
                why: byte
                  ? "8 bite en çok 255 sığar."
                  : "16 bite 65535'e kadar sığar.",
              },
              {
                text: byte ? "256" : "65536",
                why: "2^n değer sayısıdır; en büyük değer 2^n − 1'dir.",
              },
            ],
          ),
        ],
        hints: ["Hedefin boyu aktarımın boyunu belirler."],
        solution: [
          `${dest} ${byte ? 8 : 16} bit; en büyük işaretsiz sayı ${byte ? 255 : 65535}.`,
        ],
      };
    },
  },
  {
    name: "yarıya yazma",
    make(r, first) {
      const h = first ? "AH" : pick(r, HALVES);
      const high = h.endsWith("H");
      const opts = [
        "Bit 15–8",
        "Bit 7–0",
        "16 bitin tamamı",
        "Hiçbiri; yarılara yazılamaz",
      ];
      const ans = high ? "Bit 15–8" : "Bit 7–0";
      const why: Record<string, string> = {
        "Bit 15–8": "Bunlar üst yarının (…H) bitleridir.",
        "Bit 7–0": "Bunlar alt yarının (…L) bitleridir.",
        "16 bitin tamamı": `8 bitlik bir MOV yalnız kendi yarısını yazar; ${ek(full(h), "in")} öteki yarısı korunur.`,
        "Hiçbiri; yarılara yazılamaz":
          "Veri yazmaçlarının yarılarına doğrudan yazılabilir.",
      };
      return {
        kind: "choice",
        title: "Hangi bitler değişir?",
        prompt: `MOV ${h}, ${first ? 5 : int(r, 1, 200)} satırı ${ek(full(h), "in")} hangi bitlerini değiştirir?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Bitler",
            ans,
            opts
              .filter((o) => o !== ans)
              .map((o) => ({ text: o, why: why[o] as string })),
          ),
        ],
        hints: ["H üst, L alt yarıdır."],
        solution: [
          `${h} ${high ? "üst" : "alt"} yarıdır: yalnız ${ans.toLocaleLowerCase("tr")} değişir.`,
        ],
      };
    },
  },
]);

const SZ_MEDIUM = generator("orta-yari-izle", 1, "Orta", [
  {
    name: "yarıya yazınca",
    make(r, first) {
      const x = first ? "A" : pick(r, LETTERS);
      const v = first ? 0x1234 : int(r, 0x0101, 0xfffe);
      const part = `${x}${first ? "L" : pick(r, ["H", "L"])}`;
      const n = first ? 0 : int(r, 0, 255);
      const code = [`MOV ${x}X, ${hex4(v)}`, `MOV ${part}, ${n}`];
      const keys = [`${x}X`, `${x}H`, `${x}L`];
      return {
        kind: "predict",
        title: "Yarıya yazınca bütün ne olur?",
        prompt: `Satırlardan sonra ${keys.join(", ")} kaç olur?`,
        code,
        fields: fields(code, {}, keys, hexKeys),
        traps: [
          {
            values: { [`${x}X`]: n },
            message: `8 bitlik MOV ${ek(`${x}X`, "in")} tamamını değil, yalnız ${ek(part, "i")} yazar.`,
          },
        ],
        hints: [
          "İkinci satır yalnız bir yarıyı değiştirir.",
          "Sonra iki yarıyı yan yana yaz.",
        ],
        solution: traceText(code, {}, keys),
      };
    },
  },
  {
    name: "bütüne yazınca",
    make(r, first) {
      const x = first ? "B" : pick(r, LETTERS);
      const h = first ? 0x12 : int(r, 1, 255);
      const l = first ? 0x34 : int(r, 0, 255);
      const z = first ? 7 : int(r, 0, 255);
      const code = [
        `MOV ${x}H, ${hex2(h)}`,
        `MOV ${x}L, ${hex2(l)}`,
        `MOV ${x}X, ${z}`,
      ];
      const keys = [`${x}H`, `${x}L`];
      return {
        kind: "predict",
        title: "Küçük sayı, büyük hedef",
        prompt: `Satırlardan sonra ${keys.join(" ve ")} kaç olur?`,
        code,
        fields: fields(code, {}, keys, hexKeys),
        traps: [
          {
            values: { [`${x}H`]: h },
            message: `16 bitlik MOV ${x}X, ${z} iki yarıyı da yazar: ${z} sayısı 16 bit olarak ${hex4(z)} olur, üst yarısı 0'dır.`,
          },
        ],
        hints: [
          `Son satırdaki ${z} sayısını 16 bit (dört onaltılık rakam) olarak yaz.`,
        ],
        solution: traceText(code, {}, [`${x}X`, ...keys]),
      };
    },
  },
  {
    name: "yarıdan yarıya",
    make(r, first) {
      const [a, b] = (first ? ["A", "B"] : pickDistinct(r, LETTERS, 2)) as [
        string,
        string,
      ];
      const va = first ? 0x1234 : int(r, 0x0101, 0xfffe);
      const vb = first ? 0xabcd : int(r, 0x0101, 0xfffe);
      const src = `${a}${first ? "H" : pick(r, ["H", "L"])}`;
      const dst = `${b}${first ? "L" : pick(r, ["H", "L"])}`;
      const code = [
        `MOV ${a}X, ${hex4(va)}`,
        `MOV ${b}X, ${hex4(vb)}`,
        `MOV ${dst}, ${src}`,
      ];
      const keys = [`${a}X`, `${b}X`];
      return {
        kind: "predict",
        title: "Yarıdan yarıya kopya",
        prompt: `Satırlardan sonra ${keys.join(" ve ")} kaç olur?`,
        code,
        fields: fields(code, {}, keys, hexKeys),
        traps: [
          {
            values: { [`${b}X`]: va },
            message: `Son satır 8 bitliktir: yalnız ${ek(dst, "i")} değiştirir; ${ek(`${b}X`, "in")} öteki yarısı kalır.`,
          },
        ],
        hints: [
          `${src}, ${ek(`${a}X`, "in")} hangi iki rakamıdır?`,
          `${dst}, ${ek(`${b}X`, "in")} hangi iki rakamıdır?`,
        ],
        solution: traceText(code, {}, [`${a}X`, `${b}X`, src, dst]),
      };
    },
  },
]);

/** 8 bitlik bir yarıyı başka bir yazmacın yarısına yazınca beklenen değerler. */
function halfCopy(
  i: Record<string, number>,
  x: string,
  y: string,
  hs: string,
  hd: string,
) {
  const xv = i[`${x}X`] as number;
  const yv = i[`${y}X`] as number;
  const sv = hs === "H" ? xv >> 8 : xv & 0xff;
  return {
    [`${y}X`]: hd === "H" ? (sv << 8) | (yv & 0xff) : (yv & 0xff00) | sv,
    [`${x}X`]: xv,
  };
}

const SZ_HARD = generator("zor-boyut-yaz", 1, "Zor", [
  {
    name: "boyutu düzelt",
    make(r, first) {
      const [x, y] = (first ? ["D", "C"] : pickDistinct(r, LETTERS, 2)) as [
        string,
        string,
      ];
      const hs = first ? "L" : pick(r, ["H", "L"]);
      const hd = first ? "L" : pick(r, ["H", "L"]);
      const src = `${x}${hs}`;
      const dst = `${y}${hd}`;
      const i1 = {
        [`${x}X`]: first ? 0x4142 : int(r, 0x0101, 0xfffe),
        [`${y}X`]: first ? 0x9988 : int(r, 0x0101, 0xfffe),
      };
      const i2 = { [`${x}X`]: 0x5a3c, [`${y}X`]: 0x1177 };
      return {
        kind: "write",
        title: "Hatalı satırı düzelt",
        prompt: `Bir öğrenci ${ek(src, "den")} gelen baytı ${ek(dst, "e")} almak için MOV ${y}X, ${src} yazdı; satır geçersiz. ${ek(`${y}X`, "in")} öteki yarısı korunmalı. Doğru satırı yaz.`,
        init: i1,
        code: [`; hatalı: MOV ${y}X, ${src}`, ""],
        blanks: [1],
        answer: [`MOV ${dst}, ${src}`],
        allowed: ["MOV"],
        tests: [
          { init: i1, expect: halfCopy(i1, x, y, hs, hd) },
          { init: i2, expect: halfCopy(i2, x, y, hs, hd) },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === `MOV ${y}X, ${x}X`)
            return `${y}X 16 bitin tamamıdır: öteki yarı da değişir. Yalnız ${ek(dst, "i")} hedef al.`;
          if (t.startsWith(`MOV ${src},`))
            return "Hedef ve kaynak yer değiştirmiş.";
          return null;
        },
        hints: [
          "8 bitlik bir kaynak ancak 8 bitlik bir hedefe gider.",
          `Hedef ${ek(`${y}X`, "in")} hangi yarısı olmalı?`,
        ],
        solution: [
          `MOV ${dst}, ${src}`,
          `İki işlenen de 8 bit; ${ek(`${y}X`, "in")} öteki yarısı değişmez.`,
        ],
      };
    },
  },
  {
    name: "yalnız durum baytı",
    make(r, first) {
      const x = first ? "A" : pick(r, LETTERS);
      const hi = first ? true : r() < 0.5;
      const val = first ? 7 : int(r, 1, 250);
      const part = `${x}${hi ? "H" : "L"}`;
      const keep = `${x}${hi ? "L" : "H"}`;
      const i1 = { [`${x}X`]: first ? 0x12c8 : int(r, 0x0101, 0xfffe) };
      const i2 = { [`${x}X`]: 0x3e91 };
      const exp = (i: Record<string, number>) => {
        const v = i[`${x}X`] as number;
        return {
          [`${x}X`]: hi ? (val << 8) | (v & 0xff) : (v & 0xff00) | val,
        };
      };
      return {
        kind: "write",
        title: "Ölçümü bozmadan",
        prompt: `Bir algılayıcının okuması ${x}X yazmacında: ${keep} ölçüm değerini, ${part} bir durum kodunu tutuyor. Ölçümü bozmadan durum kodunu ${val} yap.`,
        init: i1,
        code: [""],
        blanks: [0],
        answer: [`MOV ${part}, ${val}`],
        allowed: ["MOV"],
        tests: [
          { init: i1, expect: exp(i1) },
          { init: i2, expect: exp(i2) },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t.startsWith(`MOV ${x}X,`))
            return `${x}X yazmak iki yarıyı birden yazar; ${keep} içindeki ölçüm silinir.`;
          if (t.startsWith(`MOV ${keep},`))
            return `${keep} ölçümü tutuyor; durum kodu öteki yarıda.`;
          return null;
        },
        hints: [
          "Hangi yarı durum kodunu tutuyor?",
          "Yalnız o 8 biti yazan bir satır yeterli.",
        ],
        solution: [
          `MOV ${part}, ${val}`,
          `8 bitlik MOV yalnız ${ek(part, "i")} değiştirir; ${keep} korunur.`,
        ],
      };
    },
  },
  {
    name: "başka yazmacın yarısından",
    make(r, first) {
      const [x, y] = (first ? ["D", "C"] : pickDistinct(r, LETTERS, 2)) as [
        string,
        string,
      ];
      const hs = first ? "H" : pick(r, ["H", "L"]);
      const hd = first ? "L" : pick(r, ["H", "L"]);
      const src = `${x}${hs}`;
      const dst = `${y}${hd}`;
      const keep = `${y}${hd === "H" ? "L" : "H"}`;
      const i1 = {
        [`${x}X`]: first ? 0x2a07 : int(r, 0x0101, 0xfffe),
        [`${y}X`]: first ? 0x0505 : int(r, 0x0101, 0xfffe),
      };
      const i2 = { [`${x}X`]: 0x81f3, [`${y}X`]: 0x6c2d };
      return {
        kind: "write",
        title: "Bir baytı taşı",
        prompt: `${ek(`${x}X`, "in")} ${hs === "H" ? "üst" : "alt"} baytını ${ek(`${y}X`, "in")} ${hd === "H" ? "üst" : "alt"} baytına kopyala. ${keep} değişmemeli.`,
        init: i1,
        code: [""],
        blanks: [0],
        answer: [`MOV ${dst}, ${src}`],
        allowed: ["MOV"],
        tests: [
          { init: i1, expect: halfCopy(i1, x, y, hs, hd) },
          { init: i2, expect: halfCopy(i2, x, y, hs, hd) },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === `MOV ${y}X, ${x}X`)
            return `${keep} de değişti: 16 bitlik kopya iki yarıyı birden yazar.`;
          if (t === `MOV ${src}, ${dst}`)
            return "Hedef ve kaynak yer değiştirmiş.";
          return null;
        },
        hints: [
          "Üst bayt …H, alt bayt …L yarısıdır.",
          "Hedef virgülün solundadır.",
        ],
        solution: [`MOV ${dst}, ${src}`],
      };
    },
  },
]);

export const L_BOYUT: LessonContent = {
  id: "asm8086.a03-boyut",
  topic: "asm8086.A03.boyut",
  why: "MOV bir bayt ya da bir sözcük taşır; ikisini karıştırmak ya geçersiz bir satır ya da sessizce silinen bir yarı demektir.",
  use: "Bir aygıttan gelen baytı işlemek, 16 bitlik bir sayıyı iki parçada kurmak ya da bir yazmacın yalnız bir yarısını güncellemek için.",
  intro: [
    {
      heading: "Bayt ve sözcük aktarımı",
      paragraphs: [
        "MOV ya 8 bit (bayt) ya 16 bit (sözcük) aktarır. İki işlenen aynı boyda olmalıdır: 16 bitlik bir yazmaç 16 bitlik bir yazmaçla, 8 bitlik bir yarı 8 bitlik bir yarıyla eşleşir. Komutun makine kodunda boyu tek bir bit (w) belirler; bu yüzden karışık boy olmaz.",
        "Kaynak bir sayıysa hedefe sığmalıdır: 8 bitlik hedefe 0–255 (ya da −128…127), 16 bitlik hedefe 0–65535.",
        "NASM sığmayan sayıda hata vermez, yalnız uyarır ve düşük baytı yazar: MOV AL, 300 satırından sonra AL = 44 olur (300 − 256). Uyarıyı görmezsen program yanlış değerle sürer. Bu yüzden derslerde böyle bir satır geçersiz sayılır.",
      ],
      table: {
        head: ["Satır", "Durum"],
        rows: [
          ["MOV AX, BX", "Geçerli: 16 ← 16"],
          ["MOV AL, BH", "Geçerli: 8 ← 8"],
          ["MOV AX, BL", "Geçersiz: 16 ← 8"],
          ["MOV AL, 300", "Geçersiz: 300 sekiz bite sığmaz"],
        ],
      },
    },
    {
      heading: "Yarılara yazma etkisi",
      paragraphs: [
        "8 bitlik MOV yalnız kendi yarısını yazar; öteki yarı olduğu gibi kalır. 16 bitlik MOV ise iki yarıyı birden yazar: MOV AX, 7 satırından sonra AH = 0 olur, çünkü 7 sayısı 16 bit olarak 0007h'dir.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AX = 12FFh iken AL’ye 0 yazmakla AX’e 0 yazmak aynı mı? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AX, 1234h", "MOV AL, 0FFh", "MOV AH, 0", "MOV AX, 7"],
    init: { AX: 0 },
    show: ["AX", "AH", "AL"],
    format: "hex",
    assumption: "Başlangıçta AX = 0 kabul edildi.",
    notes: [
      "Başlangıç: AX = 0, yarıları da 0.",
      "16 bitlik yazma: AH = 12h, AL = 34h.",
      "Yalnız AL yazıldı: AH 12h olarak kaldı, AX = 12FFh.",
      "Yalnız AH yazıldı: AL korundu, AX = 00FFh.",
      "16 bitlik yazma iki yarıyı birden değiştirdi: 7 = 0007h, yani AH = 0 ve AL = 7.",
    ],
    expect: { AX: 7, AH: 0, AL: 7 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Sekiz bitlik yazma AH’yi korur ve 1200h bırakır. On altı bitlik yazma iki yarıyı da sıfırlar. İki durumda da MOV, ZF’yi güncellemez.",
      ],
    },
    {
      heading: "Eksi sayılar",
      paragraphs: [
        "NASM eksi bir sayıyı ikiye tümleyen olarak yazar: MOV AL, -1 satırı AL'ye 0FFh koyar. Bu yüzden 8 bitlik bir hedefe −128…255 aralığındaki her sayı yazılabilir; yorumu (işaretli ya da işaretsiz) sonraki komutlar belirler.",
        "Bellekteki bir yere sabit yazarken boyun ayrıca belirtilmesi gerekir (byte, word); bu, bellek modülünde gelir.",
      ],
    },
  ],
  terms: [
    {
      tr: "İşlenen boyu",
      en: "operand size",
      meaning: "Bir işlenenin 8 mi 16 bit mi olduğu.",
    },
    {
      tr: "Boyut uyuşmazlığı",
      en: "size mismatch",
      meaning: "Hedef ile kaynağın farklı boyda olması.",
    },
    { tr: "Bayt aktarımı", en: "byte transfer", meaning: "8 bitlik MOV." },
    { tr: "Sözcük aktarımı", en: "word transfer", meaning: "16 bitlik MOV." },
  ],
  mistakes: [
    {
      mistake: "MOV AX, BL yazmak",
      why: 'Bayt küçük olduğu için büyük yazmaca "sığar" diye düşünülür.',
      fix: "Boylar eşleşmeli: MOV AL, BL. 16 bit isteniyorsa üst yarıyı ayrıca ayarla.",
    },
    {
      mistake:
        "MOV AX, 5 satırından sonra AH'nin eski değerinde kaldığını sanmak",
      why: "5 küçük bir sayı olduğu için yalnız AL'nin değiştiği sanılır.",
      fix: "16 bitlik hedefe yazılan sayı 16 bittir: 0005h; AH = 0 olur.",
    },
    {
      mistake: "Bir yarıyı güncellerken bütünü yazmak",
      why: "Yazmacın adı akla önce gelir.",
      fix: "Yalnız değişecek yarıyı (…H ya da …L) hedef al.",
    },
  ],
  realWorld: [
    "Eski PC'lerin metin ekranında her karakter iki bayttır: biri karakter kodu, biri renk. Programlar rengi bozmadan karakteri değiştirmek için yalnız ilgili baytı yazar.",
  ],
  exercises: [SZ_EASY, SZ_MEDIUM, SZ_HARD],
  sources: [MOV_TEXT, MOV_ENCODING, TABLE_2_21],
};

// ---------------------------------------------------------------------------
// A03.gecersiz-bicimler
// ---------------------------------------------------------------------------

const SEG = ["DS", "ES", "SS"] as const;
const REASONS = {
  ok: "Geçerli",
  imm: "Anlık değer hedef olamaz",
  segImm: "Segment yazmacına sayı yazılamaz",
  segSeg: "Segmentten segmente MOV yok",
  cs: "CS hedef olamaz",
  size: "Boyutlar uyuşmuyor",
} as const;
type Reason = keyof typeof REASONS;
const ALL_REASONS = Object.keys(REASONS) as Reason[];
const BAD_REASONS = ALL_REASONS.filter((k) => k !== "ok");
const REASON_WHY: Record<Reason, string> = {
  ok: "Bu satırda bir kural ihlali var; işlenenlerin türüne yeniden bak.",
  imm: "Hedef bir sayı değil.",
  segImm: "Bu satırda segment yazmacına doğrudan sayı yazılmıyor.",
  segSeg: "Bu satırda iki segment yazmacı karşı karşıya değil.",
  cs: "Bu satırın hedefi CS değil.",
  size: "İşlenenlerin boyu aynı; sorun başka.",
};

function invalidLine(r: () => number, kind: Reason): string {
  const g = pick(r, GENERAL);
  const s = pick(r, SEG);
  switch (kind) {
    case "imm":
      return `MOV ${int(r, 1, 500)}, ${g}`;
    case "segImm":
      return `MOV ${s}, ${hex4(0x1000 * int(r, 1, 0xb))}`;
    case "segSeg": {
      const [a, b] = pickDistinct(r, ["DS", "ES", "SS", "CS"], 2) as [
        string,
        string,
      ];
      return a === "CS" ? `MOV ${b}, CS` : `MOV ${a}, ${b}`;
    }
    case "cs":
      return `MOV CS, ${g}`;
    case "size":
      return `MOV ${s}, ${pick(r, HALVES)}`;
    default:
      return pick(r, [`MOV ${s}, ${g}`, `MOV ${g}, ${s}`, `MOV ${g}, CS`]);
  }
}

const GB_EASY = generator("kolay-kural", 1, "Kolay", [
  {
    name: "satırı sınıfla",
    make(r, first) {
      const kind: Reason = first ? "segImm" : pick(r, ALL_REASONS);
      const line = first ? "MOV DS, 1000h" : invalidLine(r, kind);
      const others = pickDistinct(
        r,
        ALL_REASONS.filter((k) => k !== kind),
        3,
      );
      return {
        kind: "choice",
        title: "Bu satır geçerli mi?",
        prompt: "Satır geçerli mi? Geçersizse nedeni ne?",
        code: [line],
        badCode: kind !== "ok",
        questions: [
          mcq(
            r,
            "a",
            "Karar",
            REASONS[kind],
            others.map((k) => ({ text: REASONS[k], why: REASON_WHY[k] })),
          ),
        ],
        hints: [
          "Önce hedefe bak: genel yazmaç mı, segment yazmacı mı, sayı mı?",
          "Sonra kaynağa bak.",
        ],
        solution: [`${line}: ${REASONS[kind]}.`],
      };
    },
  },
  {
    name: "kuralın nedeni",
    make(r, first) {
      const bank = [
        {
          q: "MOV 10, AX neden geçersizdir?",
          a: "10 bir yer değil, komutun içine yazılmış sabit bir sayıdır; içine değer konamaz",
          wrong: [
            {
              text: "10 sayısı 16 bite sığmaz",
              why: "10 her yazmaca sığar; sorun sayının hedefte olmasıdır.",
            },
            {
              text: "AX kaynak olamaz",
              why: "AX hem hedef hem kaynak olabilir.",
            },
            {
              text: "Önce AX'in sıfırlanması gerekir",
              why: "MOV için öyle bir koşul yoktur.",
            },
          ],
        },
        {
          q: "DS'ye 2000h yüklemek için neden iki satır gerekir?",
          a: "8086'da segment yazmacına doğrudan sayı yazan bir MOV biçimi yoktur; değer önce genel bir yazmaca alınır",
          wrong: [
            {
              text: "2000h sayısı DS'ye sığmaz",
              why: "DS 16 bittir; 2000h sığar.",
            },
            {
              text: "DS yalnız okunabilir, yazılamaz",
              why: "DS'ye genel bir yazmaçtan yazılabilir: MOV DS, AX.",
            },
            {
              text: "NASM'de onaltılık sayılar segmentlere yazılamaz",
              why: "Sorun sayının tabanı değil, böyle bir MOV biçiminin olmamasıdır.",
            },
          ],
        },
        {
          q: "MOV IP, AX satırı neden kabul edilmez?",
          a: "IP komutlarda işlenen olarak yazılamaz; atlama, çağrı ve dönüş komutlarıyla değişir",
          wrong: [
            {
              text: "IP 8 bitlik olduğu için AX sığmaz",
              why: "IP 16 bittir; sorun boy değil.",
            },
            {
              text: "IP'ye yalnız sayı yazılabilir",
              why: "IP'ye hiçbir MOV biçimiyle yazılamaz.",
            },
            {
              text: "IP yalnız CS'den kopyalanabilir",
              why: "Böyle bir MOV biçimi de yoktur.",
            },
          ],
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Kuralın nedeni",
        prompt: it.q,
        code: [],
        questions: [mcq(r, "a", "Yanıt", it.a, it.wrong)],
        hints: [
          "Hedefin ne olduğunu ve 8086'nın hangi MOV biçimlerini tanıdığını düşün.",
        ],
        solution: [it.a],
      };
    },
  },
  {
    name: "hangisi geçerli",
    make(r, first) {
      const good = first ? "MOV ES, AX" : invalidLine(r, "ok");
      const kinds = first
        ? (["imm", "segImm", "segSeg"] as Reason[])
        : pickDistinct(r, BAD_REASONS, 3);
      const bad = kinds.map((k) => ({ line: invalidLine(r, k), k }));
      return {
        kind: "choice",
        title: "Hangisi geçerli?",
        prompt:
          "Bu satırlardan yalnız biri 8086'da geçerli bir MOV'dur. Hangisi?",
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Geçerli satır",
            good,
            bad.map((b) => ({ text: b.line, why: `${REASONS[b.k]}.` })),
          ),
        ],
        hints: [
          "Segment yazmaçları yalnız 16 bitlik genel yazmaçlarla (ya da bellekle) değer alıp verir.",
        ],
        solution: [`${good} geçerlidir.`],
      };
    },
  },
]);

const SEG_TASKS = [
  {
    t: "ES'ye DS'deki değeri ver.",
    a: "MOV AX, DS ; MOV ES, AX",
    wrong: [
      { text: "MOV ES, DS", why: "Segmentten segmente doğrudan MOV yoktur." },
      {
        text: "MOV AX, ES ; MOV DS, AX",
        why: "Bu, ES'nin değerini DS'ye verir: yön ters.",
      },
      {
        text: "MOV ES, AX ; MOV AX, DS",
        why: "Sıra ters: ES, AX henüz DS'nin değerini almadan yazılıyor.",
      },
    ],
  },
  {
    t: "DS'ye 1234h yükle.",
    a: "MOV AX, 1234h ; MOV DS, AX",
    wrong: [
      {
        text: "MOV DS, 1234h",
        why: "Segment yazmacına doğrudan sayı yazılamaz.",
      },
      {
        text: "MOV DS, AX ; MOV AX, 1234h",
        why: "Sıra ters: DS, AX'in eski değerini alır.",
      },
      {
        text: "MOV AX, DS ; MOV DS, 1234h",
        why: "İkinci satır yine geçersiz: segmente sayı yazılamaz.",
      },
    ],
  },
  {
    t: "SS'deki değeri BX'e al.",
    a: "MOV BX, SS",
    wrong: [
      { text: "MOV SS, BX", why: "Bu ters yöndür: BX'i SS'ye yazar." },
      {
        text: "MOV BL, SS",
        why: "Segment yazmaçları 16 bittir; 8 bitlik bir hedefe kopyalanamaz.",
      },
      {
        text: "MOV BX, SS ; MOV SS, 0",
        why: "İkinci satır geçersiz ve gereksiz: segmente sayı yazılamaz.",
      },
    ],
  },
];

const GB_MEDIUM = generator("orta-segment", 1, "Orta", [
  {
    name: "segment izleme",
    make(r, first) {
      const v = first ? 0x2000 : 0x100 * int(r, 0x10, 0xff);
      const w = first ? 0x3000 : 0x100 * int(r, 0x10, 0xff);
      const [g1, g2] = (first ? ["AX", "BX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const code = [
        `MOV ${g1}, ${hex4(v)}`,
        `MOV DS, ${g1}`,
        `MOV ${g1}, ${hex4(w)}`,
        `MOV ES, ${g1}`,
        `MOV ${g2}, DS`,
      ];
      const keys = ["DS", "ES", g1, g2];
      return {
        kind: "predict",
        title: "Segmentleri izle",
        prompt: `Satırlardan sonra ${keys.join(", ")} kaç olur?`,
        code,
        fields: fields(code, {}, keys, hexKeys),
        traps: [
          {
            values: { DS: w },
            message: `DS, ikinci satırda ${ek(g1, "in")} o anki değerini kopyaladı; ${g1} sonra değişse de DS değişmez.`,
          },
        ],
        hints: ["Her satırdan sonra değişen tek yazmacı yaz."],
        solution: traceText(code, {}, keys),
      };
    },
  },
  {
    name: "hatalı satırı bul",
    make(r, first) {
      const kind: Reason = first ? "segImm" : pick(r, BAD_REASONS);
      const bad = first ? "MOV ES, 0B800h" : invalidLine(r, kind);
      const goods = first
        ? ["MOV AX, 10", "MOV BX, AX", "MOV DS, BX"]
        : [
            `MOV ${pick(r, GENERAL)}, ${int(r, 1, 900)}`,
            invalidLine(r, "ok"),
            `MOV ${pick(r, HALVES)}, ${int(r, 0, 255)}`,
          ];
      const pos = first ? 3 : int(r, 0, 3);
      const code = [...goods];
      code.splice(pos, 0, bad);
      const lines = code.map((_, i) => `${i + 1}. satır`);
      const others = pickDistinct(
        r,
        BAD_REASONS.filter((k) => k !== kind),
        3,
      );
      return {
        kind: "choice",
        title: "Hatalı satırı bul",
        prompt: "Bu programda bir satır 8086'da geçersiz. Hangisi ve neden?",
        code,
        badCode: true,
        questions: [
          mcq(
            r,
            "line",
            "Hatalı satır",
            lines[pos] as string,
            lines
              .filter((_, i) => i !== pos)
              .map((l) => ({
                text: l,
                why: "Bu satır geçerli bir MOV biçimidir.",
              })),
          ),
          mcq(
            r,
            "why",
            "Neden",
            REASONS[kind],
            others.map((k) => ({ text: REASONS[k], why: REASON_WHY[k] })),
          ),
        ],
        hints: [
          "Her satırda hedefin ve kaynağın türünü yaz: genel yazmaç, yarı, segment, sayı.",
        ],
        solution: [`${pos + 1}. satır (${bad}): ${REASONS[kind]}.`],
      };
    },
  },
  {
    name: "doğru satır çifti",
    make(r, first) {
      const it = choose(r, first, SEG_TASKS);
      return {
        kind: "choice",
        title: "Doğru yol hangisi?",
        prompt: `Görev: ${it.t} Hangi satırlar bunu doğru yapar? (Satırlar ; ile ayrıldı.)`,
        code: [],
        questions: [mcq(r, "a", "Satırlar", it.a, it.wrong)],
        hints: [
          "Segment yazmacı yalnız genel bir yazmaçla değer alıp verir.",
          "Satır sırasına dikkat et.",
        ],
        solution: [it.a],
      };
    },
  },
]);

const GB_HARD = generator("zor-segment-yaz", 1, "Zor", [
  {
    name: "segmente sabit yükle",
    make(r, first) {
      const s = first ? "DS" : pick(r, SEG);
      const v = first
        ? 0x2000
        : 0x1000 * int(r, 1, 0xb) + 0x100 * int(r, 0, 15);
      return {
        kind: "write",
        title: "Segmente sayı yükle",
        prompt: `${ek(s, "e")} ${hex4(v)} yükle. Segment yazmacına doğrudan sayı yazılamaz; iki satır kullan.`,
        code: ["", ""],
        blanks: [0, 1],
        answer: [`MOV AX, ${hex4(v)}`, `MOV ${s}, AX`],
        allowed: ["MOV"],
        tests: [
          { init: {}, expect: { [s]: v } },
          { init: { AX: 0x1111, BX: 0x2222, [s]: 0x0ff0 }, expect: { [s]: v } },
        ],
        diagnose(lines) {
          if (
            lines.some((l) =>
              new RegExp(`^MOV ${s}, [0-9]`).test(normalizeAsm(l)),
            )
          )
            return "Segment yazmacına doğrudan sayı yazılamaz; sayıyı önce genel bir yazmaca al.";
          return null;
        },
        hints: [
          "Önce sayıyı genel bir yazmaca yükle.",
          "Sonra o yazmacı segment yazmacına kopyala.",
        ],
        solution: [
          `MOV AX, ${hex4(v)}`,
          `MOV ${s}, AX`,
          "AX yerine BX, CX ya da DX de kullanılabilir.",
        ],
      };
    },
  },
  {
    name: "segmentten segmente",
    make(r, first) {
      const [a, b] = (first ? ["DS", "ES"] : pickDistinct(r, SEG, 2)) as [
        string,
        string,
      ];
      const va = first ? 0x1000 : 0x100 * int(r, 0x10, 0xff);
      const i1 = { [a]: va, [b]: 0 };
      const i2 = { [a]: 0x4321, [b]: 0x0101 };
      return {
        kind: "write",
        title: "Segmentten segmente",
        prompt: `${ek(b, "e")} ${ek(a, "in")} değerini ver. Segmentten segmente doğrudan MOV yoktur.`,
        init: i1,
        code: ["", ""],
        blanks: [0, 1],
        answer: [`MOV AX, ${a}`, `MOV ${b}, AX`],
        allowed: ["MOV"],
        tests: [
          { init: i1, expect: { [b]: va, [a]: va } },
          { init: i2, expect: { [b]: 0x4321, [a]: 0x4321 } },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0]?.startsWith(`MOV ${b},`))
            return "Sıra ters: hedef segment, ara yazmaç değeri almadan yazılıyor.";
          if (t[0]?.startsWith(`MOV ${a},`))
            return `Yön ters: ${ek(a, "in")} değeri korunmalı, ${b} değişmeli.`;
          return null;
        },
        hints: [
          "Ara durak olarak genel bir yazmaç kullan.",
          `Önce ${ek(a, "i")} genel bir yazmaca oku.`,
        ],
        solution: [`MOV AX, ${a}`, `MOV ${b}, AX`],
      };
    },
  },
  {
    name: "korunan yazmaçla düzelt",
    make(r, first) {
      const keep = first ? "AX" : pick(r, GENERAL);
      const via = first
        ? "BX"
        : pick(
            r,
            GENERAL.filter((g) => g !== keep),
          );
      const s = first ? "ES" : pick(r, SEG);
      const v = first ? 0xb800 : 0x1000 * int(r, 1, 0xf);
      const k1 = first ? 1234 : int(r, 1, 60000);
      const i1 = { [keep]: k1 };
      const i2 = { [keep]: 4321 };
      return {
        kind: "write",
        title: "Hatayı düzelt, değeri koru",
        prompt: `Bir öğrenci MOV ${s}, ${hex4(v)} yazdı; satır geçersiz. ${ek(s, "i")} iki satırda yükle. ${keep} önemli bir değer tutuyor, değişmemeli; ara yazmaç olarak ${ek(via, "i")} kullan.`,
        init: i1,
        code: [`; hatalı: MOV ${s}, ${hex4(v)}`, "", ""],
        blanks: [1, 2],
        answer: [`MOV ${via}, ${hex4(v)}`, `MOV ${s}, ${via}`],
        allowed: ["MOV"],
        tests: [
          { init: i1, expect: { [s]: v, [keep]: k1 } },
          { init: i2, expect: { [s]: v, [keep]: 4321 } },
        ],
        diagnose(lines) {
          if (lines.some((l) => normalizeAsm(l).startsWith(`MOV ${keep},`)))
            return `${keep} korunmalıydı; ara yazmaç olarak ${ek(via, "i")} kullan.`;
          return null;
        },
        hints: [
          `Sayıyı önce ${ek(via, "e")} yükle.`,
          `Sonra ${ek(via, "i")} ${ek(s, "e")} kopyala.`,
        ],
        solution: [
          `MOV ${via}, ${hex4(v)}`,
          `MOV ${s}, ${via}`,
          `${keep} hiç hedef olmadığı için korunur.`,
        ],
      };
    },
  },
]);

export const L_GECERSIZ: LessonContent = {
  id: "asm8086.a03-gecersiz-bicimler",
  topic: "asm8086.A03.gecersiz-bicimler",
  why: "Her hedef–kaynak çifti bir MOV değildir. 8086 yalnız belirli biçimleri tanır; ötekiler çeviricide hata verir. Kuralları bilen biri hatayı yazmadan önce görür.",
  use: "Segment yazmaçlarını yüklemek (örneğin veri segmentini ya da ekran belleğini göstermek) DOS programlarının ilk satırlarındandır.",
  intro: [
    {
      heading: "Geçerli MOV biçimleri",
      paragraphs: [
        "Intel'in MOV tablosu şu biçimleri listeler (bellekli biçimler bellek modülünde gelecek):",
      ],
      table: {
        head: ["Hedef", "Kaynak", "Örnek"],
        rows: [
          ["Genel yazmaç", "Genel yazmaç", "MOV AX, BX"],
          ["Genel yazmaç", "Anlık değer", "MOV CX, 10"],
          ["Segment yazmacı", "16 bitlik genel yazmaç", "MOV DS, AX"],
          ["16 bitlik genel yazmaç", "Segment yazmacı", "MOV AX, ES"],
        ],
      },
    },
    {
      heading: "Geçersiz biçimler",
      paragraphs: [
        "Anlık değer hedef olamaz (MOV 10, AX). Segment yazmacına doğrudan sayı yazılamaz (MOV DS, 1000h). Segmentten segmente doğrudan MOV yoktur (MOV ES, DS). Bu iki durumda değer genel bir yazmaçtan geçirilir: MOV AX, 1000h ve ardından MOV DS, AX.",
        "CS hedef olarak kullanılmaz: CS değişirse işlemci sonraki komutu başka bir segmentten getirir. CS segmentler arası (uzak) atlama, çağrı ve dönüş komutlarıyla değişir. IP ise hiçbir komutta işlenen olarak yazılamaz.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "MOV AX, BL neden reddedilir? AH korunacaksa hangi hedef seçilmeli? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AX, 1000h", "MOV DS, AX", "MOV BX, DS"],
    init: { AX: 0, BX: 0, DS: 0 },
    show: ["AX", "DS", "BX"],
    format: "hex",
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "Sayı önce genel bir yazmaca (AX) yüklenir.",
      "Segment yazmacı genel yazmaçtan değer alır: DS = 1000h.",
      "Segment yazmacı 16 bitlik genel bir yazmaca kopyalanabilir: BX = 1000h.",
    ],
    expect: { AX: 0x1000, DS: 0x1000, BX: 0x1000 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "AX 16, BL 8 bittir. MOV boyut genişletmez. MOV AL, BL iki baytı eşler. AH’nin eski değeri kalır. Amaç sıfırla genişletmekse ayrıca AH’ye 0 yazılır.",
      ],
    },
    {
      heading: "Neden böyle?",
      paragraphs: [
        "Her MOV biçimi işlemcide ayrı bir makine kodudur. 8086'nın komut tablosunda segment yazmacına sabit yükleyen ya da iki segment yazmacını doğrudan bağlayan bir biçim yoktur; bu işler iki satırla yapılır.",
        "Bu uygulamanın denetleyicisi geçersiz bir satır gördüğünde nedenini kendi sözcükleriyle söyler; gerçek bir çeviricinin hata iletileri farklıdır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Biçim",
      en: "form / encoding",
      meaning: "Bir komutun işlenen türleriyle birlikte tanımlı yazımı.",
    },
    {
      tr: "Segment yazmacı",
      en: "segment register",
      meaning: "CS, DS, SS, ES.",
    },
    {
      tr: "Ara yazmaç",
      en: "intermediate register",
      meaning: "Değeri geçirmek için kullanılan genel yazmaç.",
    },
  ],
  mistakes: [
    {
      mistake: "MOV DS, 1000h yazmak",
      why: "Genel yazmaçlarda MOV AX, 1000h geçerli olduğu için segmentlerde de olduğu sanılır.",
      fix: "MOV AX, 1000h ve ardından MOV DS, AX.",
    },
    {
      mistake: "MOV ES, DS yazmak",
      why: "İkisi de 16 bit olduğu için kopyalanabilir sanılır.",
      fix: "MOV AX, DS ve ardından MOV ES, AX.",
    },
    {
      mistake: "Ara yazmaç olarak önemli bir değer tutan yazmacı kullanmak",
      why: "AX alışkanlıkla seçilir.",
      fix: "O anda boş olan bir yazmaç seç ya da değeri önce yedekle.",
    },
  ],
  realWorld: [
    "DOS dönemi programlarında ekrana doğrudan yazmak için ES'ye renkli metin ekranının segmenti (B800h) yüklenirdi: MOV AX, 0B800h ve MOV ES, AX.",
  ],
  exercises: [GB_EASY, GB_MEDIUM, GB_HARD],
  sources: [TABLE_2_21, MOV_TEXT, SEG_REGS_SRC],
};
