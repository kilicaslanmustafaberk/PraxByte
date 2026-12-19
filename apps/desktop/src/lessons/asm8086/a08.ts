/** A08 Koşullar: CMP ve TEST, atlamalar, karar kalıpları. Özgün Türkçe anlatım. */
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
  choose,
  ek,
  FLAG_RULES,
  fields,
  GENERAL,
  intel,
  mcq,
  traceText,
} from "./common.ts";

const CMP_TEXT = intel(
  'Bölüm 2.7 "Subtraction", CMP, s. 2-36 (PDF s. 59): CMP kaynağı hedeften çıkarır ama sonucu yazmaz; işlenenler değişmez, bayraklar güncellenir.',
);
const TEST_TEXT = intel(
  'Bölüm 2.7 "Logical", TEST, s. 2-39 (PDF s. 62): TEST iki işlenenin mantıksal VE\'sini alır, bayrakları günceller, sonucu yazmaz.',
);
const CMP_FORM = intel(
  "Bölüm 2.8, Tablo 2-21, CMP, s. 2-53 (PDF s. 76): işlenen biçimleri ADD ile aynı; altı bayrak güncellenir.",
);
const TRANSFER = intel(
  'Bölüm 2.7 "Program Transfer Instructions", s. 2-43–2-45 (PDF s. 66–68): JMP koşulsuz atlar; koşullu atlamalar bayrakları sınar, koşul doğruysa hedefe, değilse sonraki komuta geçer; hepsi kısa (−128…+127 bayt).',
);
const JCC_TABLE = intel(
  'Tablo 2-15 "Interpretation of Conditional Transfers", s. 2-46 (PDF s. 69): her koşullu atlamanın sınadığı bayraklar; "above/below" işaretsiz, "greater/less" işaretli karşılaştırma içindir.',
);
const JCC_LIST = intel(
  'Tablo 2-14 "Program Transfer Instructions", s. 2-44 (PDF s. 67): koşulsuz, koşullu atlamalar ve eş adları (JE/JZ, JA/JNBE …).',
);

const flagOnly = (): FieldFormat => "flag";
const flagOrHex = (k: string): FieldFormat => (/F$/.test(k) ? "flag" : "hex");
const flagOrDec = (k: string): FieldFormat => (/F$/.test(k) ? "flag" : "dec");
const s8 = (v: number) => (v > 127 ? v - 256 : v);

// ---------------------------------------------------------------------------
// A08.cmp-test
// ---------------------------------------------------------------------------

const CMP_EASY = generator("kolay-cmp-anlam", 1, "Kolay", [
  {
    name: "ne değişir",
    make(r, first) {
      const [a, b] = (first ? ["AX", "BX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const op = first ? "CMP" : pick(r, ["CMP", "TEST"]);
      return {
        kind: "choice",
        title: `${op} neyi değiştirir?`,
        prompt: `${op} ${a}, ${b} satırından sonra ne değişir?`,
        code: [`${op} ${a}, ${b}`],
        questions: [
          mcq(r, "a", "Değişen", "Yalnız bayraklar", [
            {
              text: `${a} ve bayraklar`,
              why: `${op} sonucu hiçbir yere yazmaz; ${a} değişmez.`,
            },
            {
              text: "Hiçbir şey",
              why: `${op} bayrakları günceller; sonraki koşullu atlama onlara bakar.`,
            },
            {
              text: `${b} ve bayraklar`,
              why: "Kaynak hiçbir komutta değişmez; üstelik sonuç saklanmaz.",
            },
          ]),
        ],
        hints: [
          op === "CMP"
            ? "CMP, sonucu atılan bir SUB gibidir."
            : "TEST, sonucu atılan bir VE (AND) işlemidir.",
        ],
        solution: [`${op} yalnız bayrakları ayarlar; iki işlenen de değişmez.`],
      };
    },
  },
  {
    name: "bayraktan ilişkiye",
    make(r, first) {
      const bank = [
        { f: "ZF = 1", a: "Eşit" },
        { f: "ZF = 0 ve CF = 1", a: "Hedef küçük" },
        { f: "ZF = 0 ve CF = 0", a: "Hedef büyük" },
      ];
      const it = choose(r, first, bank);
      const why: Record<string, string> = {
        Eşit: "Fark 0 olsaydı ZF = 1 olurdu.",
        "Hedef küçük":
          "Hedef kaynaktan küçük olsaydı ödünç gerekirdi (CF = 1).",
        "Hedef büyük":
          "Hedef büyük olsaydı fark 0 olmaz ve ödünç gerekmezdi (ZF = 0, CF = 0).",
      };
      return {
        kind: "choice",
        title: "Bayraklar ne söylüyor?",
        prompt: `İki işaretsiz sayı CMP ile karşılaştırıldı; sonra ${it.f}. Hedef ile kaynak arasındaki ilişki nedir?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "İlişki",
            it.a,
            Object.keys(why)
              .filter((k) => k !== it.a)
              .map((k) => ({ text: k, why: why[k] as string })),
          ),
        ],
        hints: ["CMP hedef − kaynak hesaplar: ZF fark 0 mı, CF ödünç var mı?"],
        solution: [`${it.f}: ${it.a.toLocaleLowerCase("tr")}.`],
      };
    },
  },
  {
    name: "tek mi çift mi",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const zf = first ? 1 : int(r, 0, 1);
      return {
        kind: "choice",
        title: "TEST ile tek–çift",
        prompt: `TEST ${h}, 1 sonrası ZF = ${zf}. ${h} tek mi çift mi?`,
        code: [`TEST ${h}, 1`],
        questions: [
          mcq(r, "a", "Sayı", zf ? "Çift" : "Tek", [
            {
              text: zf ? "Tek" : "Çift",
              why: "TEST bit 0'ı 1 ile VE'ler: bit 0 sıfırsa sonuç 0 olur (ZF = 1). Bit 0, sayının tek mi çift mi olduğunu gösterir.",
            },
          ]),
        ],
        hints: ["Tek sayıların bit 0'ı 1'dir.", "VE sonucu 0 ise ZF = 1."],
        solution: [
          zf
            ? "ZF = 1: bit 0 sıfır, sayı çift."
            : "ZF = 0: bit 0 bir, sayı tek.",
        ],
      };
    },
  },
]);

const CMP_MEDIUM = generator("orta-cmp-izle", 1, "Orta", [
  {
    name: "CMP bayrakları",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const x = first ? 3 : int(r, 0, 255);
      const y = first ? 7 : pick(r, [x, int(r, 0, 255), int(r, 0, 255)]);
      const code = [`MOV ${h}, ${x}`, `CMP ${h}, ${y}`];
      const keys = [h, "ZF", "CF"];
      return {
        kind: "predict",
        title: "Karşılaştırmayı izle",
        prompt: `Satırlardan sonra ${h}, ZF ve CF ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrDec),
        traps: [
          {
            values: { [h]: (x - y) & 0xff },
            message: "CMP farkı hesaplar ama hedefe yazmaz; hedef değişmez.",
          },
        ],
        hints: [
          "Hedef aynı kalır.",
          "ZF: eşit mi? CF: hedef < kaynak (işaretsiz) mı?",
        ],
        solution: traceText(code, {}, keys),
      };
    },
  },
  {
    name: "TEST maskesi",
    make(r, first) {
      const h = first ? "BL" : pick(r, BYTES);
      const v = first ? 0b1010_0101 : int(r, 0, 255);
      const m = first ? 0b0000_1010 : pick(r, [0x01, 0x80, 0x0f, 0xf0, 0x0a]);
      const code = [
        `MOV ${h}, ${v.toString(2).padStart(8, "0")}b`,
        `TEST ${h}, ${m.toString(2).padStart(8, "0")}b`,
      ];
      const keys = [h, "ZF", "SF"];
      return {
        kind: "predict",
        title: "Seçili bitleri sına",
        prompt: `Satırlardan sonra ${h} (onaltılık), ZF ve SF ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrHex),
        traps: [
          {
            values: { [h]: v & m },
            message: "TEST VE sonucunu yazmaz; hedef değişmez.",
          },
        ],
        hints: [
          "Maskede 1 olan bitlere bak: o bitlerden biri hedefte de 1 mi?",
          "SF, VE sonucunun bit 7'sidir.",
        ],
        solution: [
          ...traceText(code, {}, keys),
          `VE sonucu ${(v & m).toString(2).padStart(8, "0")}b: ${v & m ? "0 değil, ZF = 0" : "0, ZF = 1"}.`,
        ],
      };
    },
  },
  {
    name: "işaretli karşılaştırma",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const x = first ? 0xfe : int(r, 0, 255);
      const y = first ? 0x05 : int(r, 0, 255);
      const code = [`MOV ${h}, ${hex2(x)}`, `CMP ${h}, ${hex2(y)}`];
      const keys = ["CF", "SF", "OF"];
      return {
        kind: "predict",
        title: "Aynı baytlar, iki yorum",
        prompt: `Satırlardan sonra CF, SF ve OF ne olur? (İşaretsiz: ${x} ile ${y}; işaretli: ${s8(x)} ile ${s8(y)}.)`,
        code,
        fields: fields(code, {}, keys, flagOnly),
        hints: [
          "CF işaretsiz ödünçtür: hedef < kaynak mı?",
          "OF: işaretli fark −128…127 dışına taştı mı?",
        ],
        solution: [
          ...traceText(code, {}, keys),
          `İşaretsiz ${x} ${x < y ? "<" : "≥"} ${y}; işaretli ${s8(x)} ${s8(x) < s8(y) ? "<" : "≥"} ${s8(y)}. İşaretli "küçük" durumu SF ≠ OF ile anlaşılır.`,
        ],
      };
    },
  },
]);

const CMP_HARD = generator("zor-cmp-yaz", 1, "Zor", [
  {
    name: "eşit mi",
    make(r, first) {
      const [a, b] = (first ? ["AX", "BX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const v = first ? 300 : int(r, 0, 5000);
      const i1 = { [a]: v, [b]: v };
      const i2 = { [a]: 10, [b]: 20 };
      return {
        kind: "write",
        title: "Eşitliği bayrağa yaz",
        prompt: `${a} ile ${ek(b, "in")} eşit olup olmadığını bayraklara yansıt (eşitse ZF = 1). İki yazmaç da değişmemeli.`,
        init: i1,
        code: [""],
        blanks: [0],
        answer: [`CMP ${a}, ${b}`],
        allowed: ["CMP", "SUB", "TEST"],
        tests: [
          { init: i1, expect: { ZF: 1, [a]: v, [b]: v } },
          { init: i2, expect: { ZF: 0, [a]: 10, [b]: 20 } },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t.startsWith("SUB"))
            return "SUB doğru bayrakları verir ama hedefi değiştirir; değiştirmeyen kardeşini kullan.";
          if (t.startsWith("TEST"))
            return "TEST bitlerin VE'sine bakar, eşitliğe değil: 1 ile 3 eşit değildir ama ortak biti vardır.";
          return null;
        },
        hints: [
          "Fark 0 ise eşittir.",
          "Farkı hesaplayıp sonucu atan komut hangisi?",
        ],
        solution: [
          `CMP ${a}, ${b}`,
          `Fark sıfırsa ZF = 1 olur. CMP farkı hedefe yazmadığı için iki giriş de korunur.`,
        ],
      };
    },
  },
  {
    name: "tek mi",
    make(r, first) {
      const h = first ? "CL" : pick(r, BYTES);
      const i1 = { [h]: first ? 7 : int(r, 0, 255) };
      const i2 = { [h]: 8 };
      const zf = (v: number) => ((v & 1) === 0 ? 1 : 0);
      return {
        kind: "write",
        title: "Tek–çift sına",
        prompt: `${ek(h, "in")} çift olup olmadığını bayrağa yansıt (çiftse ZF = 1). ${h} değişmemeli.`,
        init: i1,
        code: [""],
        blanks: [0],
        answer: [`TEST ${h}, 1`],
        allowed: ["TEST", "CMP", "SUB"],
        tests: [
          {
            init: i1,
            expect: { ZF: zf(i1[h] as number), [h]: i1[h] as number },
          },
          { init: i2, expect: { ZF: 1, [h]: 8 } },
          // Başka bit maskeleri (ör. 2, 3) bu değerlerde yanlış sonuç verir.
          { init: { [h]: 5 }, expect: { ZF: 0, [h]: 5 } },
          { init: { [h]: 6 }, expect: { ZF: 1, [h]: 6 } },
          { init: { [h]: 1 }, expect: { ZF: 0, [h]: 1 } },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^TEST \S+, (?!1$|01H$|0X1$|1B$)/.test(t))
            return "Maske hangi bitleri sınadığını belirler. Tek–çift yalnız en sağdaki bite (bit 0) bağlıdır; maskede yalnız o bit 1 olmalı.";
          if (t.startsWith("CMP"))
            return "CMP sayının değerini karşılaştırır; tek–çift ise yalnız bit 0'a bağlıdır.";
          return null;
        },
        hints: [
          "Hangi bit tek–çifti belirler?",
          "Yalnız o biti sınayan maskeyle TEST yap.",
        ],
        solution: [
          `TEST ${h}, 1`,
          "Bit 0 sıfırsa VE sonucu 0, ZF = 1: sayı çift.",
        ],
      };
    },
  },
  {
    name: "sıfır mı",
    make(r, first) {
      const a = first ? "DX" : pick(r, GENERAL);
      const i1 = { [a]: first ? 0 : int(r, 1, 65535) };
      const i2 = { [a]: 0 };
      return {
        kind: "write",
        title: "Sayı yazmadan sıfır denetimi",
        prompt: `${ek(a, "in")} sıfır olup olmadığını bayrağa yansıt (sıfırsa ZF = 1). ${a} değişmemeli ve satırda sayı olmamalı.`,
        init: i1,
        code: [""],
        blanks: [0],
        answer: [`TEST ${a}, ${a}`],
        allowed: ["TEST", "CMP"],
        tests: [
          {
            init: i1,
            expect: { ZF: i1[a] === 0 ? 1 : 0, [a]: i1[a] as number },
          },
          { init: i2, expect: { ZF: 1, [a]: 0 } },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/\d/.test(t.replace(/^[A-Z]+ /, "").replace(/[A-D]X/g, "")))
            return "Satırda sayı olmasın: yazmacı kendisiyle sına.";
          return null;
        },
        hints: [
          "Bir sayıyı kendisiyle VE'lemek onu değiştirmez.",
          "Sonuç 0 ise sayı da 0'dır.",
        ],
        solution: [
          `TEST ${a}, ${a}`,
          `${a} VE ${a} = ${a}: sonuç 0 ise ZF = 1.`,
        ],
      };
    },
  },
]);

export const L_CMP: LessonContent = {
  id: "asm8086.a08-cmp-test",
  topic: "asm8086.A08.cmp-test",
  why: "Karar vermek için önce sorulur: eşit mi, büyük mü, bu bit 1 mi? CMP ve TEST bu soruları sorar ve cevabı bayraklara yazar; değerlere dokunmaz.",
  use: "Şifre denetimi, sınır kontrolü, bir durum bitinin açık olup olmadığını sınamak.",
  intro: [
    {
      heading: "CMP hedef, kaynak",
      paragraphs: [
        "CMP (compare, karşılaştır) hedef − kaynak hesaplar, bayrakları SUB gibi ayarlar ve sonucu atar. İki işlenen de değişmez. İşaretsiz sayılarda: eşitse ZF = 1; hedef küçükse CF = 1; hedef büyükse ZF = 0 ve CF = 0.",
      ],
      table: {
        head: ["CMP AL, BL (işaretsiz)", "ZF", "CF"],
        rows: [
          ["AL = BL", "1", "0"],
          ["AL < BL", "0", "1"],
          ["AL > BL", "0", "0"],
        ],
      },
    },
    {
      heading: "TEST hedef, kaynak",
      paragraphs: [
        "TEST iki işlenenin bit bit VE'sini (AND) alır, bayrakları ayarlar ve sonucu atar. Maskede 1 olan bitlerden en az biri hedefte de 1 ise sonuç 0 olmaz (ZF = 0). TEST AL, 1 bit 0'ı sınar: ZF = 1 ise sayı çifttir. TEST sonrası CF ve OF her zaman 0'dır.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AL = 6. CMP AL, 2 ve TEST AL, 2 ayrı ayrı uygulanırsa ne değişir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AX, 5", "CMP AX, 5", "CMP AX, 7", "TEST AX, 1"],
    init: { AX: 0, ZF: 0, CF: 0 },
    show: ["AX", "ZF", "CF"],
    format: "dec",
    assumption: "Başlangıçta AX ve bayraklar 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AX = 5.",
      "5 − 5 = 0: ZF = 1 (eşit). AX değişmedi.",
      "5 − 7: ödünç gerekir, CF = 1 (5 küçük). AX yine 5.",
      "5 VE 1 = 1: sonuç 0 değil, ZF = 0 (sayı tek). TEST CF'yi 0 yapar.",
    ],
    expect: { AX: 5, ZF: 0, CF: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "CMP farkı 4 bulur. TEST için 0110 VE 0010 = 0010. İki sonuç da sıfırdan farklı, ZF = 0 ve AL = 6 kalır. TEST sonrasında AF tanımsızdır.",
      ],
    },
    {
      heading: "İşaretli karşılaştırma",
      paragraphs: [
        "İşaretli sayılarda \"küçük\" kararı CF'den değil, SF ile OF'den çıkar: SF ≠ OF ise hedef işaretli olarak küçüktür. Bunu doğrudan sınayan atlamalar (JL, JG …) sonraki derste gelir.",
        "Mantıksal VE komutunun kendisi (AND) Bit işlemleri modülünde gelecek; TEST onun sonucu saklamayan biçimidir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Karşılaştırma",
      en: "compare (CMP)",
      meaning: "Hedef − kaynak; sonuç saklanmaz, bayraklar ayarlanır.",
    },
    {
      tr: "Bit sınama",
      en: "test (TEST)",
      meaning: "Hedef VE kaynak; sonuç saklanmaz, bayraklar ayarlanır.",
    },
    {
      tr: "Maske",
      en: "mask",
      meaning: "Hangi bitlerin sınanacağını 1'lerle gösteren sayı.",
    },
  ],
  mistakes: [
    {
      mistake: "CMP sonrası hedefin fark olduğunu sanmak",
      why: "CMP bir çıkarma yapar.",
      fix: "CMP sonucu atar; işlenenler değişmez.",
    },
    {
      mistake: "TEST'i eşitlik sınaması sanmak",
      why: 'Adı "sına" anlamına gelir.',
      fix: "TEST ortak 1 biti arar; eşitlik için CMP kullanılır.",
    },
    {
      mistake: "İşaretli karşılaştırmada CF'ye bakmak",
      why: "İşaretsiz kural akılda kalır.",
      fix: "CF işaretsiz ilişki içindir; işaretli ilişki SF ve OF'den çıkar.",
    },
  ],
  realWorld: [
    "Bir asansör programı istenen katı bulunduğu katla CMP ile karşılaştırır; sonuç yukarı mı aşağı mı gideceğini belirler.",
  ],
  exercises: [CMP_EASY, CMP_MEDIUM, CMP_HARD],
  sources: [CMP_TEXT, TEST_TEXT, CMP_FORM, FLAG_RULES],
};

// ---------------------------------------------------------------------------
// A08.atlamalar
// ---------------------------------------------------------------------------

type Rel = "eq" | "ne" | "gt" | "ge" | "lt" | "le";
const UNS: Record<Rel, string> = {
  eq: "JE",
  ne: "JNE",
  gt: "JA",
  ge: "JAE",
  lt: "JB",
  le: "JBE",
};
const SGN: Record<Rel, string> = {
  eq: "JE",
  ne: "JNE",
  gt: "JG",
  ge: "JGE",
  lt: "JL",
  le: "JLE",
};
const REL_TR: Record<Rel, string> = {
  eq: "eşitse",
  ne: "eşit değilse",
  gt: "büyükse",
  ge: "büyük ya da eşitse",
  lt: "küçükse",
  le: "küçük ya da eşitse",
};
const holds = (rel: Rel, a: number, b: number) =>
  ({ eq: a === b, ne: a !== b, gt: a > b, ge: a >= b, lt: a < b, le: a <= b })[
    rel
  ];

const JMP_EASY = generator("kolay-atlama-sec", 1, "Kolay", [
  {
    name: "işaretli mi işaretsiz mi",
    make(r, first) {
      const rel: Rel = first
        ? "gt"
        : pick(r, ["gt", "ge", "lt", "le"] as Rel[]);
      const signed = first ? true : r() < 0.5;
      const ans = signed ? SGN[rel] : UNS[rel];
      const other = signed ? UNS[rel] : SGN[rel];
      const what = signed
        ? "işaretli sıcaklık değerleri (eksi olabilir)"
        : "işaretsiz adet değerleri";
      return {
        kind: "choice",
        title: "Doğru atlama",
        prompt: `CMP AX, BX ile ${what} karşılaştırıldı. AX ${REL_TR[rel]} atlamak için hangisi?`,
        code: [],
        questions: [
          mcq(r, "a", "Komut", ans, [
            {
              text: other,
              why: signed
                ? '"Above/below" (A/B) atlamaları işaretsiz karşılaştırma içindir.'
                : '"Greater/less" (G/L) atlamaları işaretli karşılaştırma içindir.',
            },
            {
              text: "JMP",
              why: "JMP koşulsuzdur; karşılaştırmanın sonucuna bakmaz.",
            },
            {
              text:
                rel === "gt" || rel === "ge"
                  ? signed
                    ? SGN.lt
                    : UNS.lt
                  : signed
                    ? SGN.gt
                    : UNS.gt,
              why: "Yön ters: bu, öteki ilişki için atlar.",
            },
          ]),
        ],
        hints: ["A/B: above/below (işaretsiz). G/L: greater/less (işaretli)."],
        solution: [
          `${ans}: ${signed ? "işaretli" : "işaretsiz"} ve "${REL_TR[rel]}".`,
        ],
      };
    },
  },
  {
    name: "atlar mı",
    make(r, first) {
      const bank = [
        { j: "JZ", f: { ZF: 1 }, t: true },
        { j: "JNZ", f: { ZF: 1 }, t: false },
        { j: "JC", f: { CF: 0 }, t: false },
        { j: "JNC", f: { CF: 0 }, t: true },
        { j: "JS", f: { SF: 1 }, t: true },
        { j: "JO", f: { OF: 0 }, t: false },
        { j: "JA", f: { CF: 0, ZF: 1 }, t: false },
        { j: "JBE", f: { CF: 0, ZF: 1 }, t: true },
      ];
      const it = choose(r, first, bank);
      const fl = Object.entries(it.f)
        .map(([k, v]) => `${k} = ${v}`)
        .join(", ");
      return {
        kind: "choice",
        title: "Atlar mı?",
        prompt: `Bayraklar: ${fl}. ${it.j} hedef satırı atlar mı?`,
        code: [`${it.j} hedef`, "MOV AX, 1", "hedef:"],
        questions: [
          mcq(
            r,
            "a",
            "Sonuç",
            it.t ? "Atlar" : "Atlamaz, sonraki satıra geçer",
            [
              {
                text: it.t ? "Atlamaz, sonraki satıra geçer" : "Atlar",
                why: "Atlamanın adındaki harfler sınadığı koşulu söyler (Z sıfır, C elde, S işaret, O taşma, N değil; A: CF = 0 ve ZF = 0, BE: CF = 1 ya da ZF = 1).",
              },
            ],
          ),
        ],
        hints: ['N harfi "değilse" demektir.'],
        solution: [`${it.j}, ${fl} iken ${it.t ? "atlar" : "atlamaz"}.`],
      };
    },
  },
  {
    name: "JMP ile koşullu",
    make(r, first) {
      const bank = [
        {
          q: "Hangi atlama bayraklara hiç bakmaz?",
          a: "JMP",
          w: ["JE", "JA", "JNZ"],
          why: "Bu bir koşullu atlamadır; bayrak durumuna göre atlar ya da atlamaz.",
        },
        {
          q: "Koşullu atlamanın koşulu yanlışsa ne olur?",
          a: "Sonraki satıra geçilir",
          w: [
            "Program durur",
            "Hedefe yine atlanır",
            "Bir önceki satıra dönülür",
          ],
          why: "Koşul yanlışsa atlama yapılmaz; sıradaki komut yürütülür.",
        },
        {
          q: "Koşullu atlamalar bayrakları değiştirir mi?",
          a: "Hayır, yalnız okur",
          w: [
            "Evet, ZF'yi sıfırlar",
            "Evet, hepsini sıfırlar",
            "Yalnız atlarsa değiştirir",
          ],
          why: "Intel'e göre program aktarım komutlarından yalnız kesmeyle ilgili olanlar bayrak değiştirir.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Atlamanın kuralları",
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
        hints: ["Atlama yalnız IP'yi (sıradaki komutun yerini) değiştirir."],
        solution: [it.a],
      };
    },
  },
]);

const JMP_MEDIUM = generator("orta-atlama-izle", 1, "Orta", [
  {
    name: "dal izle",
    make(r, first) {
      const rel: Rel = first
        ? "gt"
        : pick(r, ["gt", "lt", "eq", "ge"] as Rel[]);
      const x = first ? 5 : int(r, 0, 20);
      const y = first ? 3 : pick(r, [x, int(r, 0, 20)]);
      const code = [
        `MOV AX, ${x}`,
        `MOV BX, ${y}`,
        "CMP AX, BX",
        `${UNS[rel]} evet`,
        "MOV CX, 1",
        "JMP son",
        "evet:",
        "MOV CX, 2",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Hangi dal?",
        prompt: "Program bitince CX kaç olur?",
        code,
        fields: fields(code, {}, ["CX"]),
        traps: [
          {
            values: { CX: holds(rel, x, y) ? 1 : 2 },
            message: `${UNS[rel]} AX ${REL_TR[rel]} atlar; koşulu AX ile BX için yeniden değerlendir.`,
          },
        ],
        hints: [
          "Önce CMP'den sonraki bayrakları düşün.",
          "Atlarsa evet: etiketine, atlamazsa sonraki satıra.",
        ],
        solution: traceText(code, {}, ["AX", "BX", "CX"]),
      };
    },
  },
  {
    name: "işaretli fark",
    make(r, first) {
      const signed = first ? true : r() < 0.5;
      const x = first ? 0xff : int(r, 0x80, 0xff);
      const y = first ? 0x01 : int(r, 1, 0x7f);
      const j = signed ? "JG" : "JA";
      const code = [
        `MOV AL, ${hex2(x)}`,
        `CMP AL, ${hex2(y)}`,
        `${j} buyuk`,
        "MOV BL, 0",
        "JMP son",
        "buyuk:",
        "MOV BL, 1",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Aynı baytlar, farklı atlama",
        prompt: "Program bitince BL kaç olur?",
        code,
        fields: fields(code, {}, ["BL"]),
        traps: [
          {
            values: { BL: signed ? 1 : 0 },
            message: signed
              ? `JG işaretli karşılaştırır: ${hex2(x)} işaretli olarak ${s8(x)}, yani eksidir.`
              : `JA işaretsiz karşılaştırır: ${hex2(x)} işaretsiz olarak ${x}.`,
          },
        ],
        hints: [
          `${hex2(x)} işaretsiz ${x}, işaretli ${s8(x)}.`,
          `${j} hangi yorumu kullanır?`,
        ],
        solution: [
          ...traceText(code, {}, ["AL", "BL"]),
          `${j}: ${signed ? `${s8(x)} > ${y}?` : `${x} > ${y}?`}`,
        ],
      };
    },
  },
  {
    name: "bayrak sonrası atlama",
    make(r, first) {
      const h = first ? "CL" : pick(r, BYTES);
      const v = first ? 1 : int(r, 0, 3);
      const op = first ? "DEC" : pick(r, ["DEC", "TEST"]);
      const line = op === "DEC" ? `DEC ${h}` : `TEST ${h}, ${h}`;
      const code = [
        `MOV ${h}, ${v}`,
        `MOV DL, 5`,
        line,
        "JZ bitti",
        "MOV DL, 9",
        "bitti:",
      ];
      const zf = op === "DEC" ? (v === 1 ? 1 : 0) : v === 0 ? 1 : 0;
      return {
        kind: "predict",
        title: "Atlama son bayrağa bakar",
        prompt: "Program bitince DL kaç olur?",
        code,
        fields: fields(code, {}, ["DL"]),
        traps: [
          {
            values: { DL: zf ? 9 : 5 },
            message: `JZ, ${op} satırının ayarladığı ZF'ye bakar: sonuç 0 muydu?`,
          },
        ],
        hints: [
          `${line} sonrası sonuç 0 mı?`,
          "ZF = 1 ise JZ atlar ve MOV DL, 9 satırı atlanır.",
        ],
        solution: traceText(code, {}, [h, "DL"]),
      };
    },
  },
]);

const JMP_HARD = generator("zor-atlama-yaz", 1, "Zor", [
  {
    name: "işaretsiz koşul",
    make(r, first) {
      const rel: Rel = first
        ? "ge"
        : pick(r, ["gt", "ge", "lt", "le", "ne"] as Rel[]);
      const pairs: [number, number][] = [
        [10, 3],
        [3, 10],
        [7, 7],
        [0xff00, 5],
      ];
      return {
        kind: "write",
        title: "Doğru atlamayı yaz (işaretsiz)",
        prompt: `Bir sayaç programı: AX ${REL_TR[rel]} (BX'e göre, işaretsiz) tamam etiketine atla; değilse DX = 1 olur. Boş satıra atlama komutunu yaz.`,
        init: { AX: 10, BX: 3 },
        code: ["MOV DX, 0", "CMP AX, BX", "", "MOV DX, 1", "tamam:"],
        blanks: [2],
        answer: [`${UNS[rel]} tamam`],
        allowed: [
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
          "JZ",
          "JNZ",
          "JC",
          "JNC",
          "JNA",
          "JNB",
          "JNAE",
          "JNBE",
        ],
        tests: pairs.map(([a, b]) => ({
          init: { AX: a, BX: b },
          expect: { DX: holds(rel, a, b) ? 0 : 1 },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^J(G|GE|L|LE) /.test(t))
            return "Bu işaretli karşılaştırma atlamasıdır; 0FF00h gibi büyük işaretsiz değerlerde yanlış karar verir.";
          return null;
        },
        hints: [
          "İşaretsiz: A (above) ya da B (below).",
          "E harfi eşitliği de katar.",
        ],
        solution: [`${UNS[rel]} tamam`],
      };
    },
  },
  {
    name: "işaretli koşul",
    make(r, first) {
      const rel: Rel = first
        ? "lt"
        : pick(r, ["gt", "ge", "lt", "le"] as Rel[]);
      const pairs: [number, number][] = [
        [0xfffb, 3],
        [3, 0xfffb],
        [7, 7],
        [100, 20],
      ];
      const sv = (v: number) => (v > 0x7fff ? v - 0x10000 : v);
      return {
        kind: "write",
        title: "Doğru atlamayı yaz (işaretli)",
        prompt: `Bir termometre programı: sıcaklık AX ${REL_TR[rel]} (BX'teki eşiğe göre, işaretli) uyari etiketine atla; değilse CX = 0 kalır, atlarsa CX = 1 olur.`,
        init: { AX: 0xfffb, BX: 3 },
        code: [
          "MOV CX, 0",
          "CMP AX, BX",
          "",
          "JMP son",
          "uyari:",
          "MOV CX, 1",
          "son:",
        ],
        blanks: [2],
        answer: [`${SGN[rel]} uyari`],
        allowed: [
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
          "JZ",
          "JNZ",
          "JNG",
          "JNL",
          "JNGE",
          "JNLE",
        ],
        tests: pairs.map(([a, b]) => ({
          init: { AX: a, BX: b },
          expect: { CX: holds(rel, sv(a), sv(b)) ? 1 : 0 },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^J(A|AE|B|BE) /.test(t))
            return "Bu işaretsiz karşılaştırma atlamasıdır; −5 (0FFFBh) işaretsiz olarak çok büyük görünür.";
          return null;
        },
        hints: [
          "Sıcaklık eksi olabilir: işaretli atlama gerekir.",
          "İşaretli: G (greater) ya da L (less).",
        ],
        solution: [`${SGN[rel]} uyari`],
      };
    },
  },
  {
    name: "eşitlik",
    make(r, first) {
      const neq = first ? false : r() < 0.5;
      const v = first ? 1234 : int(r, 1, 9999);
      return {
        kind: "write",
        title: "Şifre denetimi",
        prompt: `Girilen kod AX'te, doğru kod ${v}. ${neq ? "Kod yanlışsa hata etiketine atla" : "Kod doğruysa acik etiketine atla"}. Boş satırları doldur (karşılaştırma ve atlama).`,
        init: { AX: v },
        code: [
          "MOV BL, 0",
          "",
          "",
          neq ? "MOV BL, 1" : "JMP son",
          neq ? "JMP son" : "acik:",
          neq ? "hata:" : "MOV BL, 1",
          "son:",
        ],
        blanks: [1, 2],
        answer: [`CMP AX, ${v}`, neq ? "JNE hata" : "JE acik"],
        allowed: [
          "CMP",
          "TEST",
          "SUB",
          "JE",
          "JNE",
          "JZ",
          "JNZ",
          "JA",
          "JB",
          "JG",
          "JL",
        ],
        tests: [
          { init: { AX: v }, expect: { BL: 1 } },
          { init: { AX: v + 1 }, expect: { BL: 0 } },
          { init: { AX: 0 }, expect: { BL: 0 } },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0]?.startsWith("TEST"))
            return "TEST ortak bitlere bakar; eşitlik için fark gerekir.";
          if (t[0]?.startsWith("SUB"))
            return "SUB AX'i değiştirir; karşılaştırma için sonucu atan komutu kullan.";
          if (/^J(NE|NZ) /.test(t[1] ?? "") && !neq)
            return "Ters koşul: kod doğruysa, yani eşitse atlamalısın.";
          if (/^J(E|Z) /.test(t[1] ?? "") && neq)
            return "Ters koşul: kod yanlışsa, yani eşit değilse atlamalısın.";
          return null;
        },
        hints: [
          "Önce karşılaştır, sonra bayrağa göre atla.",
          neq ? "Eşit değilse atla." : "Eşitse atla.",
        ],
        solution: [
          `CMP AX, ${v}`,
          neq ? "JNE hata" : "JE acik",
          "Kod doğruysa BL = 1, yanlışsa BL = 0.",
        ],
      };
    },
  },
]);

export const L_JMP: LessonContent = {
  id: "asm8086.a08-atlamalar",
  topic: "asm8086.A08.atlamalar",
  why: "Program her zaman yukarıdan aşağı akmaz: duruma göre bazı satırlar atlanır. Atlamalar bunu yapar; yanlış atlama seçmek eksi sayıları büyük sanmak gibi sessiz hatalara yol açar.",
  use: "Hata durumunda başka bir yere gitmek, bir sınırı aşan değeri yakalamak, menüde seçime göre dallanmak.",
  intro: [
    {
      heading: "Etiket ve JMP",
      paragraphs: [
        "Etiket (label), bir satıra verilen addır: son: gibi iki nokta üst üsteyle yazılır ve kod üretmez. JMP son, programın son etiketinden devam etmesini sağlar; koşul aramaz. Atlama yalnız IP'yi (sıradaki komutun yerini) değiştirir, bayraklara dokunmaz.",
        "Koşullu atlama (Jcc) önce bayraklara bakar: koşul doğruysa hedefe atlar, değilse sonraki satıra geçer. Koşullu atlamalar kısadır: hedef −128…+127 bayt uzaklıkta olmalıdır.",
      ],
    },
    {
      heading: "Hangi atlama?",
      paragraphs: [
        "CMP sonrası kullanılacak atlama, sayıların işaretsiz mi işaretli mi olduğuna bağlıdır. Above/below (A/B) işaretsiz, greater/less (G/L) işaretli içindir. Eşitlik ikisinde de aynıdır.",
      ],
      table: {
        head: ["CMP sonrası", "İşaretsiz", "İşaretli", "Bakılan bayraklar"],
        rows: [
          ["eşitse", "JE (JZ)", "JE (JZ)", "ZF = 1"],
          ["eşit değilse", "JNE (JNZ)", "JNE (JNZ)", "ZF = 0"],
          ["büyükse", "JA", "JG", "A: CF = 0 ve ZF = 0; G: ZF = 0 ve SF = OF"],
          ["büyük ya da eşitse", "JAE", "JGE", "A: CF = 0; G: SF = OF"],
          ["küçükse", "JB", "JL", "B: CF = 1; L: SF ≠ OF"],
          [
            "küçük ya da eşitse",
            "JBE",
            "JLE",
            "B: CF = 1 ya da ZF = 1; L: SF ≠ OF ya da ZF = 1",
          ],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AL = 0FFh. CMP AL, 1 sonrasında JA ve JG koşullarını ayrı değerlendir. Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AL, 0FEh",
      "CMP AL, 1",
      "JA buyuk",
      "MOV BL, 0",
      "buyuk:",
      "JG isaretli_buyuk",
      "MOV CL, 0",
      "isaretli_buyuk:",
    ],
    init: { AL: 0, BL: 9, CL: 9 },
    show: ["AL", "BL", "CL"],
    format: "hex",
    assumption: "Başlangıçta AL = 0, BL = CL = 9 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AL = 0FEh: işaretsiz 254, işaretli −2.",
      "CMP: 254 − 1. CF = 0, ZF = 0; işaretli −2 − 1 = −3, SF = 1, OF = 0.",
      "JA: işaretsiz 254 > 1, atlar. MOV BL, 0 satırı atlandı (BL 9 kaldı).",
      "JG: işaretli −2 > 1 değil (SF ≠ OF), atlamaz.",
      "Sonraki satır yürütüldü: CL = 0.",
    ],
    expect: { AL: 0xfe, BL: 9, CL: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Fark 0FEh. İşaretsiz 255 > 1 için CF = 0 ve ZF = 0, JA atlar. İşaretli −1 < 1 olduğundan JG atlamaz. SF = 1 ve OF = 0 eşit değildir.",
      ],
    },
    {
      heading: "Eş adlar",
      paragraphs: [
        "Birçok atlamanın iki adı vardır: JE ile JZ, JA ile JNBE, JL ile JNGE aynı komuttur. Hangisinin yazılacağı okunabilirliğe göre seçilir: CMP sonrası JE, DEC sonrası JZ.",
        "Atlamalardan başka JC/JNC (CF), JS/JNS (SF), JO/JNO (OF) ve JP/JNP (PF) tek bayrağa bakar.",
      ],
    },
  ],
  terms: [
    { tr: "Etiket", en: "label", meaning: "Satıra verilen ad; atlama hedefi." },
    {
      tr: "Koşulsuz atlama",
      en: "unconditional jump (JMP)",
      meaning: "Her zaman hedefe gider.",
    },
    {
      tr: "Koşullu atlama",
      en: "conditional jump (Jcc)",
      meaning: "Bayraklara göre atlar ya da sonraki satıra geçer.",
    },
    {
      tr: "Üstünde / altında",
      en: "above / below",
      meaning: "İşaretsiz büyük / küçük.",
    },
    {
      tr: "Büyük / küçük",
      en: "greater / less",
      meaning: "İşaretli büyük / küçük.",
    },
  ],
  mistakes: [
    {
      mistake: "Eksi olabilecek değerlerde JA/JB kullanmak",
      why: '"Above" büyük gibi okunur.',
      fix: "İşaretli değerlerde JG/JL ailesini kullan.",
    },
    {
      mistake: "Atlamanın bayrakları sıfırladığını sanmak",
      why: "Atlama bir karar gibi düşünülür.",
      fix: "Atlamalar bayrakları yalnız okur.",
    },
    {
      mistake: "Etiket satırını komut sanmak",
      why: "Ayrı satırda durur.",
      fix: "Etiket yalnız bir addır; yürütülecek bir şey içermez.",
    },
  ],
  realWorld: [
    "Bir termostat sıcaklığı eşikle karşılaştırır; −5 derece işaretsiz atlamayla 65531 gibi görünür ve kalorifer hiç açılmaz. Doğru atlama JL'dir.",
  ],
  exercises: [JMP_EASY, JMP_MEDIUM, JMP_HARD],
  sources: [TRANSFER, JCC_TABLE, JCC_LIST],
};

// ---------------------------------------------------------------------------
// A08.karar-kaliplari
// ---------------------------------------------------------------------------

const KK_EASY = generator("kolay-karar-kalip", 1, "Kolay", [
  {
    name: "ters koşul",
    make(r, first) {
      const rel: Rel = first
        ? "gt"
        : pick(r, ["eq", "ne", "gt", "ge", "lt", "le"] as Rel[]);
      const inv: Record<Rel, Rel> = {
        eq: "ne",
        ne: "eq",
        gt: "le",
        ge: "lt",
        lt: "ge",
        le: "gt",
      };
      const ans = UNS[inv[rel]];
      return {
        kind: "choice",
        title: "Bloğun üstünden atla",
        prompt: `"AX ${REL_TR[rel]} (işaretsiz, BX'e göre) şu bloğu çalıştır" kararı tek dallı yazılıyor: CMP AX, BX; ardından bloğun üstünden atlayan koşullu atlama. Hangisi?`,
        code: ["CMP AX, BX", "??? atla", "; blok", "atla:"],
        badCode: true,
        questions: [
          mcq(r, "a", "Atlama", ans, [
            {
              text: UNS[rel],
              why: "Bu, koşul doğruyken bloğu atlar; tam tersi istenir. Atlama, bloğu çalıştırmama koşulunda yapılır.",
            },
            { text: "JMP", why: "JMP her zaman atlar; blok hiç çalışmaz." },
            {
              text: SGN[inv[rel]] === ans ? "JA" : SGN[inv[rel]],
              why:
                SGN[inv[rel]] === ans
                  ? "Bu, yalnız AX büyükse atlar; koşulun tersini yeniden kur."
                  : "G/L atlamaları işaretli karşılaştırma içindir; sayılar işaretsiz.",
            },
          ]),
        ],
        hints: [
          "Atlama bloğu çalıştırmamak içindir.",
          `"${REL_TR[rel]}" koşulunun tersi nedir?`,
        ],
        solution: [`${ans} atla: koşul doğru değilse blok atlanır.`],
      };
    },
  },
  {
    name: "neden JMP son",
    make(r, first) {
      const bank = [
        {
          q: "İki dallı kararda (eğer … değilse …) ilk bloğun sonundaki JMP son satırı silinirse ne olur?",
          a: "Koşul yanlışken ilk bloktan sonra ikinci blok da çalışır",
          w: [
            "Hiçbir şey değişmez",
            "Program durur",
            "İkinci blok hiç çalışmaz",
          ],
          why: "Satırlar sırayla yürütülür; atlama yoksa akış bir sonraki bloğa düşer.",
        },
        {
          q: "Koşullu atlamanın hedefi neden genellikle ikinci bloğun başındadır?",
          a: "Koşul doğruysa ilk blok atlanıp ikinci bloğa gidilir",
          w: [
            "Atlamalar yalnız ileri gidebildiği için",
            "İkinci blok her zaman çalışmalı",
            "Etiketler yalnız orada olabilir",
          ],
          why: "Bir dal atlanarak ötekine geçilir; atlamalar geri de gidebilir.",
        },
        {
          q: "Tek dallı kararda (yalnız eğer …) kaç atlama gerekir?",
          a: "Bir koşullu atlama",
          w: ["İki koşullu atlama", "Bir JMP", "Hiç"],
          why: "Yalnız bloğu atlamak için tek bir koşullu atlama yeter.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Kalıbın parçaları",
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
        hints: ["Yürütme, atlama yoksa bir sonraki satıra geçer."],
        solution: [it.a],
      };
    },
  },
  {
    name: "kalıbı tanı",
    make(r, first) {
      const two = first ? true : r() < 0.5;
      const code = two
        ? [
            "CMP AX, 0",
            "JL eksi",
            "MOV BX, 1",
            "JMP son",
            "eksi:",
            "MOV BX, -1",
            "son:",
          ]
        : ["CMP AX, 100", "JBE tamam", "MOV AX, 100", "tamam:"];
      return {
        kind: "choice",
        title: "Bu hangi kalıp?",
        prompt: "Kod hangi karar yapısıdır?",
        code,
        questions: [
          mcq(
            r,
            "a",
            "Kalıp",
            two ? "İki dallı: eğer … değilse …" : "Tek dallı: yalnız eğer …",
            [
              {
                text: two
                  ? "Tek dallı: yalnız eğer …"
                  : "İki dallı: eğer … değilse …",
                why: two
                  ? "Her iki durumda da ayrı bir blok çalışıyor ve JMP son ile ikinci blok atlanıyor."
                  : "Koşul tutmazsa çalışan ayrı bir blok yok; yalnız bir blok atlanıyor.",
              },
              {
                text: "Döngü",
                why: "Geriye doğru atlama yok; kod bir kez akar.",
              },
            ],
          ),
        ],
        hints: ["Geri atlama var mı? Kaç blok var?"],
        solution: [
          two
            ? "AX < 0 ise BX = −1, değilse BX = 1: iki dallı."
            : "AX > 100 ise AX = 100: tek dallı (üst sınır).",
        ],
      };
    },
  },
]);

const KK_MEDIUM = generator("orta-karar-izle", 1, "Orta", [
  {
    name: "iki dal",
    make(r, first) {
      const v = first
        ? 0xfff6
        : pick(r, [int(r, 1, 300), int(r, 0xff00, 0xffff), 0]);
      const code = [
        "CMP AX, 0",
        "JL eksi",
        "MOV BX, 1",
        "JMP son",
        "eksi:",
        "MOV BX, 0FFFFh",
        "son:",
      ];
      return {
        kind: "predict",
        title: "İşaret kararı",
        prompt: `AX = ${hex4(v)} iken program bitince BX kaç olur? (onaltılık)`,
        init: { AX: v },
        code,
        fields: fields(code, { AX: v }, ["BX"], () => "hex"),
        traps: [
          {
            values: { BX: v > 0x7fff ? 1 : 0xffff },
            message:
              "JL işaretli karşılaştırır: ilk onaltılık rakamı 8–F olan sözcükler eksidir.",
          },
        ],
        hints: [`${hex4(v)} işaretli olarak eksi mi?`],
        solution: traceText(code, { AX: v }, ["BX"]),
      };
    },
  },
  {
    name: "unutulan JMP",
    make(r, first) {
      const x = first ? 3 : int(r, 0, 9);
      const y = first ? 5 : int(r, 0, 9);
      const code = [
        `MOV AL, ${x}`,
        `CMP AL, ${y}`,
        "JB kucuk",
        "MOV DL, 1",
        "kucuk:",
        "MOV DL, 2",
      ];
      return {
        kind: "predict",
        title: "Eksik JMP",
        prompt:
          "Programcı JMP son satırını unutmuş. Program bitince DL kaç olur?",
        code,
        fields: fields(code, {}, ["DL"]),
        traps: [
          {
            values: { DL: 1 },
            message:
              "MOV DL, 1 satırından sonra akış kucuk: satırına düşer ve DL yeniden yazılır.",
          },
        ],
        hints: ["Atlama olmasa da olsa da son satıra varılıyor mu?"],
        solution: [
          ...traceText(code, {}, ["DL"]),
          "Her iki durumda son satır çalışır: DL = 2. Bu yüzden ilk dalın sonunda JMP gerekir.",
        ],
      };
    },
  },
  {
    name: "sınırla",
    make(r, first) {
      const lo = first ? 10 : int(r, 5, 40);
      const hi = first ? 50 : int(r, 60, 200);
      const v = first
        ? 75
        : pick(r, [int(r, 0, lo - 1), int(r, lo, hi), int(r, hi + 1, 255)]);
      const code = [
        `CMP AL, ${lo}`,
        "JAE altuygun",
        `MOV AL, ${lo}`,
        "altuygun:",
        `CMP AL, ${hi}`,
        "JBE bitti",
        `MOV AL, ${hi}`,
        "bitti:",
      ];
      return {
        kind: "predict",
        title: "Değeri aralığa sığdır",
        prompt: `AL = ${v} iken program bitince AL kaç olur?`,
        init: { AL: v },
        code,
        fields: fields(code, { AL: v }, ["AL"]),
        traps: [
          {
            values: { AL: v === lo ? hi : lo },
            message:
              "İki karar ayrı ayrı uygulanır: önce alt sınır, sonra üst sınır.",
          },
        ],
        hints: [`Alt sınır ${lo}, üst sınır ${hi}.`],
        solution: [
          ...traceText(code, { AL: v }, ["AL"]),
          `Sonuç ${Math.min(Math.max(v, lo), hi)}.`,
        ],
      };
    },
  },
]);

const KK_HARD = generator("zor-karar-yaz", 1, "Zor", [
  {
    name: "mutlak değer",
    make(r, first) {
      const a = first ? "AX" : pick(r, GENERAL);
      const vals = [0xfffb, 7, 0, 0x8001];
      return {
        kind: "write",
        title: "Mutlak değer",
        prompt: `${ek(a, "in")} mutlak değerini al: eksiyse işaretini çevir. Boş satıra bloğu atlayan koşullu atlamayı yaz.`,
        init: { [a]: 0xfffb },
        code: [`CMP ${a}, 0`, "", `NEG ${a}`, "pozitif:"],
        blanks: [1],
        answer: ["JGE pozitif"],
        allowed: [
          "JGE",
          "JG",
          "JL",
          "JLE",
          "JNS",
          "JS",
          "JAE",
          "JA",
          "JB",
          "JE",
          "JNE",
          "JZ",
          "JNZ",
          "JNL",
        ],
        tests: vals.map((v) => ({
          init: { [a]: v },
          expect: { [a]: v > 0x7fff ? (0x10000 - v) & 0xffff : v },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^J(L|S|LE) /.test(t))
            return "Bu, eksiyken atlar: NEG tam da eksi sayılarda çalışmalı. Atlama koşulunu ters çevir.";
          if (/^J(A|AE|B) /.test(t))
            return "İşaret sorusu işaretli bir karşılaştırmadır.";
          return null;
        },
        hints: [
          "NEG yalnız eksi sayılarda çalışmalı.",
          "Pozitif ya da sıfırsa NEG satırını atla.",
        ],
        solution: [
          "JGE pozitif",
          "JNS pozitif da olur: CMP x, 0 sonrası SF, x'in işaretidir.",
        ],
      };
    },
  },
  {
    name: "büyük olanı seç",
    make(r, first) {
      const signed = first ? false : r() < 0.5;
      const j = signed ? "JGE" : "JAE";
      const a0 = first ? 9 : int(r, 0, 500);
      const b0 = first ? 4 : int(r, 0, 500);
      const pairs: [number, number][] = [
        [a0, b0],
        [9, 4],
        [4, 9],
        [6, 6],
        [0xfff0, 3],
      ];
      const sv = (v: number) => (v > 0x7fff ? v - 0x10000 : v);
      const max = (a: number, b: number) =>
        signed ? (sv(a) >= sv(b) ? a : b) : Math.max(a, b);
      return {
        kind: "write",
        title: `Büyük olanı seç (${signed ? "işaretli" : "işaretsiz"})`,
        prompt: `CX = AX ve BX'ten büyük olanı (${signed ? "işaretli" : "işaretsiz"}). İlk satır CX'e AX'i koyar; boş iki satırı doldur.`,
        init: { AX: a0, BX: b0 },
        code: ["MOV CX, AX", "CMP AX, BX", "", "", "son:"],
        blanks: [2, 3],
        answer: [`${j} son`, "MOV CX, BX"],
        allowed: [
          "MOV",
          "JA",
          "JAE",
          "JB",
          "JBE",
          "JG",
          "JGE",
          "JL",
          "JLE",
          "JE",
          "JNE",
          "JMP",
        ],
        tests: pairs.map(([a, b]) => ({
          init: { AX: a, BX: b },
          expect: { CX: max(a, b) },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (signed && /^J(A|AE|B|BE) /.test(t[0] ?? ""))
            return "İşaretli seçimde 0FFF0h eksidir; işaretli atlama kullan.";
          if (!signed && /^J(G|GE|L|LE) /.test(t[0] ?? ""))
            return "İşaretsiz seçimde 0FFF0h çok büyüktür; işaretsiz atlama kullan.";
          if (t[1] && !t[1].startsWith("MOV CX,"))
            return "İkinci satır, AX küçükse CX'i düzeltmeli.";
          return null;
        },
        hints: [
          "AX zaten büyükse (ya da eşitse) iş bitti: son'a atla.",
          "Değilse CX'e BX'i koy.",
        ],
        solution: [`${j} son`, "MOV CX, BX"],
      };
    },
  },
  {
    name: "tek mi çift mi",
    make(r, first) {
      const h = first ? "AL" : pick(r, ["AL", "CL", "DL"]);
      const vals = [4, 7, 0, 255];
      return {
        kind: "write",
        title: "İki dallı karar",
        prompt: `${h} tekse BL = 1, çiftse BL = 0 olsun. Boş iki satırı doldur: tek sayıya atlayan koşullu atlama ve çift dalının sonundaki atlama.`,
        init: { [h]: 4 },
        code: [
          `TEST ${h}, 1`,
          "",
          "MOV BL, 0",
          "",
          "tek:",
          "MOV BL, 1",
          "son:",
        ],
        blanks: [1, 3],
        answer: ["JNZ tek", "JMP son"],
        allowed: ["JZ", "JNZ", "JE", "JNE", "JMP", "JC", "JNC"],
        tests: vals.map((v) => ({ init: { [h]: v }, expect: { BL: v & 1 } })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[1] !== "JMP son" && /^JMP/.test(t[1] ?? "") === false)
            return "Çift dalı bitince tek dalının üstünden atlanmalı; yoksa BL yine 1 olur.";
          if (/^J(Z|E) /.test(t[0] ?? ""))
            return "TEST sonucu 0 değilse (ZF = 0) sayı tektir; atlama koşulunu ters çevir.";
          return null;
        },
        hints: [
          "Tek sayıda TEST sonucu 0 olmaz: ZF = 0.",
          "Çift dal bitince tek dalı atlamalısın.",
        ],
        solution: ["JNZ tek", "JMP son"],
      };
    },
  },
]);

export const L_KARAR: LessonContent = {
  id: "asm8086.a08-karar-kaliplari",
  topic: "asm8086.A08.karar-kaliplari",
  why: "Karşılaştırma ve atlama tek başına bir karar değildir; doğru sırayla dizilmeleri gerekir. Tek dallı ve iki dallı kalıplar, her programda tekrar eden bu dizilişlerdir.",
  use: "Bir değeri sınırlamak, mutlak değer almak, iki değerden büyüğünü seçmek, menüde bir seçeneği işlemek.",
  intro: [
    {
      heading: "Tek dallı karar",
      paragraphs: [
        '"Koşul doğruysa bloğu çalıştır" kararı: karşılaştır, koşulun TERSİNDE bloğun üstünden atla. Örnek: AL 100\'den büyükse 100 yap → CMP AL, 100 / JBE tamam / MOV AL, 100 / tamam:.',
      ],
    },
    {
      heading: "İki dallı karar",
      paragraphs: [
        "\"Doğruysa A, değilse B\" kararı: karşılaştır, koşula göre B'ye atla; A bloğunun sonunda JMP son ile B'nin üstünden atla. JMP unutulursa A'dan sonra B de çalışır.",
      ],
      table: {
        head: ["Satır", "Görevi"],
        rows: [
          ["CMP AX, 0", "Soruyu sor"],
          ["JL eksi", "Koşul doğruysa ikinci dala git"],
          ["MOV BX, 1", "Birinci dal (koşul yanlış)"],
          ["JMP son", "İkinci dalı atla"],
          ["eksi:", "İkinci dal başı"],
          ["MOV BX, -1", "İkinci dal (koşul doğru)"],
          ["son:", "Kararın sonu"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "İşaretli 8000h ile 1 karşılaştırıldığında yalnız SF yeter mi? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, 7",
      "MOV BX, 4",
      "MOV CX, AX",
      "CMP AX, BX",
      "JAE son",
      "MOV CX, BX",
      "son:",
    ],
    init: { AX: 0, BX: 0, CX: 0 },
    show: ["AX", "BX", "CX"],
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AX = 7.",
      "BX = 4.",
      "Önce CX'e AX konur: büyük olanın AX olduğu varsayılır.",
      "7 − 4: CF = 0 (AX küçük değil).",
      "JAE: AX ≥ BX, son'a atlar. MOV CX, BX atlandı; CX = 7 kaldı.",
    ],
    expect: { AX: 7, BX: 4, CX: 7 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "−32768 − 1 taşar. Saklanan fark 7FFFh, SF = 0 ve OF = 1. JL koşulu SF ≠ OF sayesinde ilk sayının küçük olduğunu doğru bulur.",
      ],
    },
    {
      heading: "İsteğe bağlı: yüksek seviyeli dillerdeki karşılığı",
      paragraphs: [
        "Pek çok yüksek seviyeli dilde tek dallı karar if (koşul) { … }, iki dallı karar if (koşul) { … } else { … } biçiminde yazılır. Derleyiciler bunları bu derste gördüğün karşılaştırma + koşullu atlama + JMP dizisine çevirir. Bu bilgi dersin geri kalanı için gerekli değildir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Tek dallı karar",
      en: "if",
      meaning: "Koşul doğruysa bir blok çalışır.",
    },
    {
      tr: "İki dallı karar",
      en: "if–else",
      meaning: "Koşula göre iki bloktan biri çalışır.",
    },
    {
      tr: "Ters koşul",
      en: "inverted condition",
      meaning: "Bloğu atlamak için koşulun tersiyle atlama.",
    },
  ],
  mistakes: [
    {
      mistake: "Bloğu atlarken koşulun kendisiyle atlamak",
      why: "Cümledeki koşul doğrudan atlamaya çevrilir.",
      fix: "Tek dallı kalıpta atlama, bloğu çalıştırmama koşulunda yapılır.",
    },
    {
      mistake: "İlk dalın sonundaki JMP'yi unutmak",
      why: "Dallar ayrı kutular gibi düşünülür.",
      fix: "Satırlar sırayla akar; ikinci dalın üstünden atlamak gerekir.",
    },
    {
      mistake: "Karar kalıbında yanlış atlama ailesi",
      why: "İşaretli/işaretsiz ayrımı unutulur.",
      fix: "Değer eksi olabiliyorsa G/L, olamıyorsa A/B ailesini kullan.",
    },
  ],
  realWorld: [
    "Bir ses düzeyi düğmesi değeri 0–100 aralığında tutar: iki tek dallı karar alt ve üst sınırı uygular.",
  ],
  exercises: [KK_EASY, KK_MEDIUM, KK_HARD],
  sources: [TRANSFER, JCC_TABLE, CMP_TEXT],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_CMP.id]: L_CMP,
  [L_JMP.id]: L_JMP,
  [L_KARAR.id]: L_KARAR,
};
