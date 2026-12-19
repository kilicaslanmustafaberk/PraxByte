/** A04 Toplama ve bayraklar: ADD komutu ve durum bayrakları. Özgün Türkçe anlatım. */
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
  ARITH_TABLE,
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

const ADD_TEXT = intel(
  'Bölüm 2.7 "Addition", s. 2-35 (PDF s. 58): ADD iki işlenenin toplamını hedefe yazar; AF, CF, OF, PF, SF ve ZF güncellenir.',
);
const ADD_FORMS = intel(
  "Bölüm 2.8, Tablo 2-21, ADD, s. 2-52 (PDF s. 75): işlenen biçimleri yazmaç–yazmaç, yazmaç–bellek, bellek–yazmaç, yazmaç–anlık, bellek–anlık, akümülatör–anlık; altı bayrağın tümü değişir.",
);
const FLAGS_REG = intel(
  'Bölüm 2.2 "Flags", s. 2-7 (PDF s. 30): altı durum bayrağı sonucun özelliklerini kaydeder.',
);

const flagOrHex = (k: string): FieldFormat => (/F$/.test(k) ? "flag" : "hex");

// ---------------------------------------------------------------------------
// A04.add
// ---------------------------------------------------------------------------

const ADD_EASY = generator("kolay-add-anlam", 1, "Kolay", [
  {
    name: "ne değişir",
    make(r, first) {
      const [a, b] = (first ? ["AX", "BX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      return {
        kind: "choice",
        title: "Hangisi değişir?",
        prompt: `ADD ${a}, ${b} satırından sonra:`,
        code: [`ADD ${a}, ${b}`],
        questions: [
          mcq(r, "dst", `${a} ne olur?`, `${a} + ${b}`, [
            {
              text: `${b}`,
              why: "Bu MOV'un yaptığıdır; ADD eski değeri silmez, üstüne ekler.",
            },
            { text: "Değişmez", why: `${a} hedeftir: toplam hedefe yazılır.` },
          ]),
          mcq(r, "src", `${b} ne olur?`, "Değişmez", [
            {
              text: `${a} + ${b}`,
              why: `${b} kaynaktır; toplam yalnız hedefe yazılır.`,
            },
            {
              text: "0 olur",
              why: "ADD kaynağı boşaltmaz; kaynak yalnız okunur.",
            },
          ]),
        ],
        hints: ["MOV'da olduğu gibi hedef virgülün solundadır."],
        solution: [`${a} = ${a} + ${b}; ${b} yalnız okunur, değişmez.`],
      };
    },
  },
  {
    name: "anlamı seç",
    make(r, first) {
      const [a, b] = (first ? ["CX", "DX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const n = first ? 4 : int(r, 2, 90);
      const useImm = first ? false : r() < 0.5;
      const src = useImm ? String(n) : b;
      return {
        kind: "choice",
        title: "Satırın anlamı",
        prompt: `ADD ${a}, ${src} satırını hangi cümle anlatır?`,
        code: [],
        questions: [
          mcq(r, "a", "Anlam", `${a} = ${a} + ${src}`, [
            {
              text: `${a} = ${src}`,
              why: "Bu kopyalamadır (MOV). ADD hedefin eski değerini de kullanır.",
            },
            {
              text: useImm ? `${src} = ${src} + ${a}` : `${b} = ${b} + ${a}`,
              why: "Hedef ile kaynak karıştı: sonuç virgülün solundakine yazılır.",
            },
            {
              text: `${a} = ${src} + ${src}`,
              why: `Toplamın bir parçası ${ek(a, "in")} eski değeridir.`,
            },
          ]),
        ],
        hints: ["Hedefin eski değeri toplamın içinde mi?"],
        solution: [`${a} = ${a} + ${src}.`],
      };
    },
  },
  {
    name: "geçerli mi",
    make(r, first) {
      const cases = [
        {
          line: () => `ADD ${pick(r, GENERAL)}, ${pick(r, GENERAL)}`,
          ans: "Geçerli",
        },
        {
          line: () => `ADD ${pick(r, BYTES)}, ${int(r, 1, 255)}`,
          ans: "Geçerli",
        },
        {
          line: () => `ADD ${int(r, 1, 99)}, ${pick(r, GENERAL)}`,
          ans: "Geçersiz: sayı hedef olamaz",
        },
        {
          line: () => `ADD ${pick(r, GENERAL)}, ${pick(r, BYTES)}`,
          ans: "Geçersiz: boyutlar uyuşmuyor",
        },
        {
          line: () => `ADD ${pick(r, ["DS", "ES", "SS"])}, ${pick(r, GENERAL)}`,
          ans: "Geçersiz: segment yazmacıyla toplama yok",
        },
      ];
      const c = first ? (cases[4] as (typeof cases)[number]) : pick(r, cases);
      const line = first ? "ADD DS, AX" : c.line();
      const why: Record<string, string> = {
        Geçerli:
          "Bu satırda bir kural ihlali var; işlenenlerin türüne ve boyuna bak.",
        "Geçersiz: sayı hedef olamaz": "Hedef bir sayı değil.",
        "Geçersiz: boyutlar uyuşmuyor": "İki işlenen aynı boyda.",
        "Geçersiz: segment yazmacıyla toplama yok":
          "Bu satırda segment yazmacı yok.",
      };
      const opts = Object.keys(why).filter((o) => o !== c.ans);
      return {
        kind: "choice",
        title: "Bu ADD geçerli mi?",
        prompt: "Satır 8086'da geçerli mi?",
        code: [line],
        badCode: c.ans !== "Geçerli",
        questions: [
          mcq(
            r,
            "a",
            "Karar",
            c.ans,
            opts.map((o) => ({ text: o, why: why[o] as string })),
          ),
        ],
        hints: [
          "ADD komutunun işlenen kuralları MOV'unkine benzer; ama segment yazmaçları toplamaya katılmaz.",
        ],
        solution: [`${line}: ${c.ans}.`],
      };
    },
  },
]);

const ADD_MEDIUM = generator("orta-add-izle", 1, "Orta", [
  {
    name: "toplam zinciri",
    make(r, first) {
      const [a, b] = (first ? ["AX", "BX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const x = first ? 5 : int(r, 1, 400);
      const y = first ? 7 : int(r, 1, 400);
      const z = first ? 10 : int(r, 1, 99);
      const code = [
        `MOV ${a}, ${x}`,
        `MOV ${b}, ${y}`,
        `ADD ${a}, ${b}`,
        `ADD ${a}, ${z}`,
      ];
      const keys = [a, b];
      return {
        kind: "predict",
        title: "Toplamı izle",
        prompt: `Satırlardan sonra ${a} ve ${b} kaç olur?`,
        code,
        fields: fields(code, {}, keys),
        traps: [
          {
            values: { [b]: x + y },
            message: `${b} kaynaktır; ADD ${a}, ${b} yalnız ${ek(a, "i")} değiştirir.`,
          },
          {
            values: { [a]: y + z },
            message: `ADD ${ek(a, "in")} eski değerini silmez, üstüne ekler.`,
          },
        ],
        hints: ["Her satırdan sonra değişen tek yazmacı yaz."],
        solution: traceText(code, {}, keys),
      };
    },
  },
  {
    name: "kendisiyle topla",
    make(r, first) {
      const a = first ? "DX" : pick(r, GENERAL);
      const x = first ? 6 : int(r, 2, 300);
      const twice = first ? true : r() < 0.5;
      const code = [
        `MOV ${a}, ${x}`,
        `ADD ${a}, ${a}`,
        ...(twice ? [`ADD ${a}, ${a}`] : []),
      ];
      return {
        kind: "predict",
        title: "Kendisiyle toplama",
        prompt: `Satırlardan sonra ${a} kaç olur?`,
        code,
        fields: fields(code, {}, [a]),
        traps: [
          twice
            ? {
                values: { [a]: (x * 3) & 0xffff },
                message:
                  "İkinci ADD ilk değeri değil, o anki değeri ikiye katlar.",
              }
            : {
                values: { [a]: x },
                message: "ADD hedefi değiştirir: sonuç hedefe yazılır.",
              },
        ],
        hints: [
          `ADD ${a}, ${a} satırı ${ek(a, "i")} kendisiyle toplar: değer ikiye katlanır.`,
        ],
        solution: traceText(code, {}, [a]),
      };
    },
  },
  {
    name: "sığmayan toplam",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const x = first ? 200 : int(r, 130, 250);
      const y = first ? 100 : int(r, 256 - x, 255);
      const code = [`MOV ${h}, ${x}`, `ADD ${h}, ${y}`];
      return {
        kind: "predict",
        title: "Sığmayan toplam",
        prompt: `Satırlardan sonra ${h} kaç olur? (8 bit)`,
        code,
        fields: fields(code, {}, [h]),
        traps: [
          {
            values: { [h]: x + y },
            message: `${x + y} sayısı 8 bite sığmaz; hedefte yalnız alt 8 bit kalır.`,
          },
          {
            values: { [h]: 255 },
            message: "Toplam en büyük değerde durmaz; sayaç gibi başa döner.",
          },
        ],
        hints: [
          "8 bitlik hedef 0–255 tutar.",
          "Toplamdan 256 çıkar: kalan hedefte kalır.",
        ],
        solution: [
          ...traceText(code, {}, [h]),
          `${x} + ${y} = ${x + y}; 8 bite sığmadığı için ${x + y} − 256 = ${(x + y) & 0xff} kalır. Taşan bir, elde bayrağına (CF) gider (sonraki ders).`,
        ],
      };
    },
  },
]);

const ADD_HARD = generator("zor-add-yaz", 1, "Zor", [
  {
    name: "toplamı başka yere",
    make(r, first) {
      const [a, b, c] = (
        first ? ["AX", "BX", "CX"] : pickDistinct(r, GENERAL, 3)
      ) as [string, string, string];
      const i1 = {
        [a]: first ? 120 : int(r, 1, 3000),
        [b]: first ? 35 : int(r, 1, 3000),
        [c]: 0,
      };
      const i2 = { [a]: 7, [b]: 900, [c]: 4444 };
      const exp = (i: Record<string, number>) => ({
        [c]: ((i[a] as number) + (i[b] as number)) & 0xffff,
        [a]: i[a] as number,
        [b]: i[b] as number,
      });
      return {
        kind: "write",
        title: "Toplamı ayrı yazmaca koy",
        prompt: `Bir mağaza programında ${a} sabah satışını, ${b} öğleden sonra satışını tutuyor. Gün toplamını ${ek(c, "e")} yaz; ${a} ve ${b} değişmemeli.`,
        init: i1,
        code: ["", ""],
        blanks: [0, 1],
        answer: [`MOV ${c}, ${a}`, `ADD ${c}, ${b}`],
        allowed: ["MOV", "ADD"],
        tests: [
          { init: i1, expect: exp(i1) },
          { init: i2, expect: exp(i2) },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (
            t.some(
              (l) => l.startsWith(`ADD ${a},`) || l.startsWith(`ADD ${b},`),
            )
          )
            return `ADD hedefini değiştirir: ${a} ya da ${b} hedef olursa satış değeri bozulur.`;
          if (t[0]?.startsWith(`ADD ${c},`))
            return `${ek(c, "in")} başlangıç değeri toplama karışır; önce ${ek(c, "e")} bir değer kopyala.`;
          return null;
        },
        hints: [
          `Toplamın yazılacağı yer hedef olmalı: ${c}.`,
          `${c} başlangıçta boş olmayabilir; önce içine bir satış değerini kopyala.`,
        ],
        solution: [
          `MOV ${c}, ${a}`,
          `ADD ${c}, ${b}`,
          `${a} ve ${b} yalnız kaynak olduğu için korunur.`,
        ],
      };
    },
  },
  {
    name: "katını al",
    make(r, first) {
      const k = first ? 3 : pick(r, [2, 3, 4]);
      const a = first ? "AX" : pick(r, GENERAL);
      const t = first
        ? "BX"
        : pick(
            r,
            GENERAL.filter((g) => g !== a),
          );
      const answer =
        k === 2
          ? [`ADD ${a}, ${a}`]
          : k === 4
            ? [`ADD ${a}, ${a}`, `ADD ${a}, ${a}`]
            : [`MOV ${t}, ${a}`, `ADD ${a}, ${a}`, `ADD ${a}, ${t}`];
      const i1 = { [a]: first ? 21 : int(r, 1, 900) };
      const i2 = { [a]: 1000 };
      return {
        kind: "write",
        title: `${k} katına çıkar`,
        prompt: `Çarpma komutunu henüz öğrenmedin. Yalnız MOV ve ADD ile ${ek(a, "i")} ${k} katına çıkar (${answer.length} satır).${k === 3 ? ` Yardımcı yazmaç olarak ${ek(t, "i")} kullanabilirsin.` : ""}`,
        init: i1,
        code: answer.map(() => ""),
        blanks: answer.map((_, i) => i),
        answer,
        allowed: ["MOV", "ADD"],
        tests: [
          { init: i1, expect: { [a]: ((i1[a] as number) * k) & 0xffff } },
          { init: i2, expect: { [a]: (1000 * k) & 0xffff } },
        ],
        diagnose(lines) {
          const t2 = lines.map((l) => normalizeAsm(l));
          if (t2.some((l) => new RegExp(`^ADD ${a}, \\d+$`).test(l)))
            return `Sabit bir sayı eklemek yalnız bu örneğe uyar; başka bir başlangıç değerinde tutmaz. ${ek(a, "i")} kendisiyle topla.`;
          return null;
        },
        hints: [
          "Bir sayıyı kendisiyle toplamak onu ikiye katlar. ADD komutunun iki işleneni aynı yazmaç olabilir mi?",
          k === 3
            ? "3 kat = 2 kat + 1 kat. İlk değeri bir yere sakla."
            : "4 kat = 2 katın 2 katı.",
        ],
        solution: [...answer, `Her ADD ${a}, ${a} o anki değeri ikiye katlar.`],
      };
    },
  },
  {
    name: "ters hedefi düzelt",
    make(r, first) {
      const [a, b] = (first ? ["DX", "CX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const i1 = {
        [a]: first ? 50 : int(r, 1, 3000),
        [b]: first ? 8 : int(r, 1, 3000),
      };
      const i2 = { [a]: 3, [b]: 77 };
      const exp = (i: Record<string, number>) => ({
        [a]: ((i[a] as number) + (i[b] as number)) & 0xffff,
        [b]: i[b] as number,
      });
      return {
        kind: "write",
        title: "Yanlış hedefi düzelt",
        prompt: `Bir oyunda ${a} toplam puanı, ${b} bu turun puanını tutuyor. Bir öğrenci tur puanını toplama eklemek için ADD ${b}, ${a} yazdı. Satırı düzelt: toplam ${ek(a, "de")} birikmeli, ${b} değişmemeli.`,
        init: i1,
        code: [`; hatalı: ADD ${b}, ${a}`, ""],
        blanks: [1],
        answer: [`ADD ${a}, ${b}`],
        allowed: ["ADD"],
        tests: [
          { init: i1, expect: exp(i1) },
          { init: i2, expect: exp(i2) },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === `ADD ${b}, ${a}`)
            return `Bu hâlâ ${ek(b, "i")} değiştiriyor: sonuç virgülün solundakine yazılır.`;
          return null;
        },
        hints: ["Sonucun yazılacağı yazmaç hedeftir."],
        solution: [
          `ADD ${a}, ${b}`,
          `${a} = ${a} + ${b}; ${b} kaynak olarak korunur.`,
        ],
      };
    },
  },
]);

export const L_ADD: LessonContent = {
  id: "asm8086.a04-add",
  topic: "asm8086.A04.add",
  why: "Toplama, sayaçtan adres hesabına kadar hemen her programın temel işlemidir. ADD komutunun sonucu nereye yazdığını bilmek, değerlerin yanlışlıkla bozulmasını önler.",
  use: "Puan, fiyat ya da ölçüm toplamak; bir sayının katını hesaplamak; bir adrese uzaklık eklemek.",
  intro: [
    {
      heading: "ADD hedef, kaynak",
      paragraphs: [
        "ADD (add, topla) iki işleneni toplar ve sonucu hedefe yazar: ADD AX, BX satırı AX = AX + BX demektir. Kaynak yalnız okunur, değişmez. Hedefin eski değeri toplamın bir parçasıdır; MOV gibi silinmez.",
        "İşlenen kuralları MOV'a benzer: iki işlenen aynı boyda olur, sayı (anlık değer) yalnız kaynak olabilir. Segment yazmaçları (CS, DS, SS, ES) toplamaya katılmaz.",
      ],
      table: {
        head: ["Satır", "Anlamı"],
        rows: [
          ["ADD AX, BX", "AX = AX + BX"],
          ["ADD CL, 5", "CL = CL + 5"],
          ["ADD DX, DX", "DX = DX + DX (ikiye katlar)"],
        ],
      },
    },
    {
      heading: "Sığmayan toplam",
      paragraphs: [
        "Sonuç hedefe sığmazsa hedefte yalnız alt bitler kalır: 8 bitlik AL'de 200 + 100 = 300 değil, 300 − 256 = 44 olur. Taşan bir kaybolmaz; elde bayrağına (CF) yazılır. Bayrakları sonraki derste göreceksin.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "250 + 10 işlemini 8 ve 16 bit genişlikte karşılaştır. Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AX, 5", "MOV BX, 7", "ADD AX, BX", "ADD AX, 10"],
    init: { AX: 0, BX: 0 },
    show: ["AX", "BX"],
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AX = 5.",
      "BX = 7.",
      "AX = 5 + 7 = 12. BX kaynak olduğu için 7 kaldı.",
      "AX = 12 + 10 = 22. Kaynak bir sayı da olabilir.",
    ],
    expect: { AX: 22, BX: 7 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "260 = 0104h. Sekiz bitte yalnız 04h kalır ve dışarı elde çıktığından CF = 1. On altı bitte 0104h bütünüyle sığar ve CF = 0. Genişliği toplamadan önce belirle.",
      ],
    },
    {
      heading: "İşaretli sayılar",
      paragraphs: [
        "8086'da işaretli ve işaretsiz sayılar aynı ADD komutuyla toplanır: ikiye tümleyen gösterimde bit düzeyinde toplama iki yorum için de doğru sonucu verir. Sonucun hangi yorumla sığıp sığmadığını bayraklar söyler.",
        "Bellekteki bir değere toplama da yapılabilir; bu biçimler bellek modülünde gelecek.",
      ],
    },
  ],
  terms: [
    { tr: "Toplama", en: "addition (ADD)", meaning: "Hedef = hedef + kaynak." },
    {
      tr: "Taşma (sığmama)",
      en: "wrap-around",
      meaning: "Sonuç sığmadığında hedefte alt bitlerin kalması.",
    },
    { tr: "Toplam", en: "sum", meaning: "Toplamanın sonucu; hedefe yazılır." },
  ],
  mistakes: [
    {
      mistake: "ADD AX, BX sonrası BX'in de değiştiğini sanmak",
      why: '"İki sayı toplandı" düşüncesi ikisinin de etkilendiğini düşündürür.',
      fix: "Yalnız hedef değişir; kaynak okunur.",
    },
    {
      mistake: "ADD komutunu MOV gibi düşünmek",
      why: "İkisi de aynı biçimde yazılır.",
      fix: "ADD hedefin eski değerini kullanır: önce hedefte doğru başlangıç değeri olmalı.",
    },
    {
      mistake: "Sonucun her zaman doğru olduğunu sanmak",
      why: "Hedefin boyu unutulur.",
      fix: "8 bitte 255'i, 16 bitte 65535'i aşan toplamda alt bitler kalır.",
    },
  ],
  realWorld: [
    "Bir kasa programı ürün fiyatlarını bir yazmaçta toplar; her ürün bir ADD satırıdır.",
  ],
  exercises: [ADD_EASY, ADD_MEDIUM, ADD_HARD],
  sources: [ADD_TEXT, ADD_FORMS, ARITH_TABLE],
};

// ---------------------------------------------------------------------------
// A04.bayraklar
// ---------------------------------------------------------------------------

const FLAG_DEF: Record<string, string> = {
  CF: "İşaretsiz toplamda sonuç hedefe sığmadı (en üst bitten elde çıktı)",
  OF: "İşaretli yorumda sonuç sığmadı (iki aynı işaretli sayının toplamı ters işaretli çıktı)",
  ZF: "Sonuç sıfır",
  SF: "Sonucun en üst biti 1 (işaretli yorumda eksi)",
  AF: "Alt dört bitten (yarım bayttan) elde çıktı",
  PF: "Sonucun alt 8 bitinde çift sayıda 1 var",
};
const FLAG_NAMES = Object.keys(FLAG_DEF);

const FL_EASY = generator("kolay-bayrak-anlam", 1, "Kolay", [
  {
    name: "tanımı eşleştir",
    make(r, first) {
      const f = first ? "OF" : pick(r, FLAG_NAMES);
      const others = pickDistinct(
        r,
        FLAG_NAMES.filter((x) => x !== f),
        3,
      );
      return {
        kind: "choice",
        title: "Bu bayrak ne söyler?",
        prompt: `ADD sonrası ${f} = 1 ise bu ne demektir?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Anlam",
            FLAG_DEF[f] as string,
            others.map((o) => ({
              text: FLAG_DEF[o] as string,
              why: `Bunu ${o} söyler.`,
            })),
          ),
        ],
        hints: ["CF işaretsiz, OF işaretli yorum içindir."],
        solution: [`${f}: ${FLAG_DEF[f]}.`],
      };
    },
  },
  {
    name: "durumdan bayrağa",
    make(r, first) {
      const bank = [
        {
          s: "İki pozitif sayı toplandı; işaretli yorumda sonuç sığmadı.",
          a: "OF",
          x: ["SF"],
        },
        {
          s: "250'ye 10 eklendi; 8 bitlik hedefe 260 sığmadı.",
          a: "CF",
          x: [],
        },
        {
          s: "Bir eksi sayı ile aynı büyüklükteki pozitif sayı toplandı; sonuç tam 0.",
          a: "ZF",
          x: ["CF", "PF"],
        },
        { s: "Sonucun en üst biti 1 çıktı.", a: "SF", x: ["OF"] },
        {
          s: "0Fh ile 1 toplandı; alt dört bitten elde çıktı.",
          a: "AF",
          x: [],
        },
        { s: "Sonuç 00000011b: alt 8 bitte iki tane 1 var.", a: "PF", x: [] },
      ];
      const it = choose(r, first, bank);
      const wrong = pickDistinct(
        r,
        FLAG_NAMES.filter((x) => x !== it.a),
        3,
      );
      return {
        kind: "choice",
        title: "Hangi bayrak 1 olur?",
        prompt: `${it.s} Bu durumu özellikle hangi bayrak kaydeder?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Bayrak",
            it.a,
            wrong.map((w) => ({ text: w, why: `${w}: ${FLAG_DEF[w]}.` })),
          ),
        ],
        hints: ["Önce işaretsiz mi işaretli mi düşünüldüğüne bak."],
        solution: [`${it.a}: ${FLAG_DEF[it.a]}.`],
      };
    },
  },
  {
    name: "sonuç baytından oku",
    make(r, first) {
      const v = first ? 0x80 : int(r, 0, 255);
      const ones = v
        .toString(2)
        .split("")
        .filter((c) => c === "1").length;
      const bits = v.toString(2).padStart(8, "0");
      const q = (id: string, label: string, ans: boolean, why: string) =>
        mcq(r, id, label, ans ? "1" : "0", [{ text: ans ? "0" : "1", why }]);
      return {
        kind: "choice",
        title: "Sonuçtan bayrak oku",
        prompt: `Bir 8 bitlik ADD komutunun sonucu ${bits}b (${hex2(v)}). Buna göre:`,
        code: [],
        questions: [
          q(
            "zf",
            "ZF",
            v === 0,
            "ZF yalnız sonucun bütün bitleri 0 ise 1 olur.",
          ),
          q(
            "sf",
            "SF",
            v >= 128,
            "SF, sonucun en soldaki bitinin (bit 7) aynısıdır; o bite yeniden bak.",
          ),
          q(
            "pf",
            "PF",
            ones % 2 === 0,
            "PF, 1'lerin sayısı çiftse 1, tekse 0'dır; 1'leri yeniden say.",
          ),
        ],
        hints: [
          "ZF: hepsi 0 mı? SF: en soldaki bit. PF: 1'leri say, çiftse 1.",
        ],
        solution: [
          `ZF = ${v === 0 ? 1 : 0}, SF = ${v >> 7}, PF = ${ones % 2 === 0 ? 1 : 0} (${ones} tane 1).`,
        ],
      };
    },
  },
]);

/** 8 bitlik toplama için dört durumdan birini seçen değer çifti. */
function bytePair(r: () => number, kind: number): [number, number] {
  switch (kind) {
    case 0: // CF=1, OF=0: büyük işaretsiz + negatif
      return [int(r, 0x90, 0xf0), int(r, 0x90, 0xf0)];
    case 1: // OF=1, CF=0: iki pozitif
      return [int(r, 0x41, 0x7f), int(r, 0x41, 0x7f)];
    case 2: // ZF=1, CF=1
      {
        const a = int(r, 1, 255);
        return [a, 256 - a];
      }
    default: // hiçbiri
      return [int(r, 1, 0x3f), int(r, 1, 0x3f)];
  }
}

const FL_MEDIUM = generator("orta-bayrak-izle", 1, "Orta", [
  {
    name: "8 bitlik toplama",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const [x, y] = first ? [0xf0, 0x20] : bytePair(r, int(r, 0, 3));
      const code = [`MOV ${h}, ${hex2(x)}`, `ADD ${h}, ${hex2(y)}`];
      const keys = [h, "CF", "ZF", "SF", "OF"];
      const f = fields(code, {}, keys, flagOrHex);
      const val = (k: string) => f.find((e) => e.key === k)?.answer;
      return {
        kind: "predict",
        title: "Bayrakları bul (8 bit)",
        prompt: `Satırlardan sonra ${h} ve bayraklar ne olur?`,
        code,
        fields: f,
        traps: [
          {
            values: { CF: val("OF"), OF: val("CF") },
            message:
              "CF ile OF karıştı: CF işaretsiz toplamın sığmadığını, OF işaretli toplamın sığmadığını söyler.",
          },
        ],
        hints: [
          "Önce toplamı onluk olarak bul: 255'i aştı mı? (CF)",
          "Sonra işaretli düşün: 7Fh'den büyük değerler eksidir. İki aynı işaretli sayının toplamı ters işaretli mi? (OF)",
        ],
        solution: [
          ...traceText(code, {}, keys),
          `İşaretsiz: ${x} + ${y} = ${x + y} → CF = ${x + y > 255 ? 1 : 0}.`,
        ],
      };
    },
  },
  {
    name: "16 bitlik toplama",
    make(r, first) {
      const a = first ? "BX" : pick(r, GENERAL);
      const kind = first ? 1 : int(r, 0, 3);
      const pairs: [number, number][] = [
        [int(r, 0x9000, 0xf000), int(r, 0x9000, 0xf000)],
        [int(r, 0x4001, 0x7fff), int(r, 0x4001, 0x7fff)],
        (() => {
          const v = int(r, 1, 0xffff);
          return [v, 0x10000 - v] as [number, number];
        })(),
        [int(r, 1, 0x3fff), int(r, 1, 0x3fff)],
      ];
      const [x, y] = first
        ? [0x7000, 0x2000]
        : (pairs[kind] as [number, number]);
      const code = [`MOV ${a}, ${hex4(x)}`, `ADD ${a}, ${hex4(y)}`];
      const keys = [a, "CF", "ZF", "SF", "OF"];
      return {
        kind: "predict",
        title: "Bayrakları bul (16 bit)",
        prompt: `Satırlardan sonra ${a} ve bayraklar ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrHex),
        traps: [
          {
            values: { SF: (x + y) & 0x8000 ? 0 : 1 },
            message:
              "16 bitte işaret biti bit 15'tir: sonucun ilk onaltılık rakamı 8 ya da daha büyükse SF = 1.",
          },
        ],
        hints: [
          "16 bitte sınır FFFFh (65535); işaret biti bit 15.",
          "İlk onaltılık rakamı 8–F olan sayılar işaretli yorumda eksidir.",
        ],
        solution: traceText(code, {}, keys),
      };
    },
  },
  {
    name: "AF ve PF",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const x = first ? 0x0f : int(r, 0, 255);
      const y = first ? 0x01 : int(r, 1, 255);
      const code = [`MOV ${h}, ${hex2(x)}`, `ADD ${h}, ${hex2(y)}`];
      const keys = [h, "AF", "PF"];
      const low = (x & 0xf) + (y & 0xf);
      return {
        kind: "predict",
        title: "Yarım bayt eldesi ve eşlik",
        prompt: `Satırlardan sonra ${h}, AF ve PF ne olur?`,
        code,
        fields: fields(code, {}, keys, flagOrHex),
        traps: [
          {
            values: { AF: low > 15 ? 0 : 1 },
            message:
              "AF yalnız alt onaltılık rakamlara bakar: alt rakamların toplamı 15'i (Fh) aştıysa AF = 1.",
          },
        ],
        hints: [
          `Alt onaltılık rakamları topla: ${hex2(x & 0xf)} + ${hex2(y & 0xf)}.`,
          "PF için sonucu ikilik yaz ve 1'leri say.",
        ],
        solution: [
          ...traceText(code, {}, keys),
          `Alt rakamlar: ${x & 0xf} + ${y & 0xf} = ${low} → AF = ${low > 15 ? 1 : 0}.`,
        ],
      };
    },
  },
]);

const FL_HARD = generator("zor-bayrak-uret", 1, "Zor", [
  {
    name: "sıfır ve elde",
    make(r, first) {
      const h = first ? "AL" : pick(r, BYTES);
      const v = first ? 0xc8 : int(r, 2, 254);
      return {
        kind: "write",
        title: "Sonuç sıfır, elde 1",
        prompt: `${h} = ${v} (${hex2(v)}). Tek bir ADD ${h}, … satırıyla ${ek(h, "i")} 0 yap ve CF = 1 olsun.`,
        init: { [h]: v },
        code: [""],
        blanks: [0],
        answer: [`ADD ${h}, ${256 - v}`],
        allowed: ["ADD"],
        tests: [{ init: { [h]: v }, expect: { [h]: 0, CF: 1, ZF: 1 } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (!t.startsWith(`ADD ${h},`)) return `Hedef ${h} olmalı.`;
          return null;
        },
        hints: [
          "Sonucun 0 olması için toplam tam 256 olmalı.",
          `256 − ${v} = ?`,
        ],
        solution: [
          `ADD ${h}, ${256 - v}`,
          `${v} + ${256 - v} = 256 = 1_0000_0000b: alt 8 bit 0 (ZF = 1), taşan bir CF'ye gider.`,
        ],
      };
    },
  },
  {
    name: "işaretli taşma",
    make(r, first) {
      const h = first ? "BL" : pick(r, BYTES);
      const v = first ? 100 : int(r, 20, 120);
      const ex = 128 - v + int(r, 0, 5);
      return {
        kind: "write",
        title: "İşaretli taşma oluştur",
        prompt: `${h} = ${v}. ${ek(h, "e")} pozitif bir sayı (1–127) ekleyerek OF = 1, CF = 0 olmasını sağla.`,
        init: { [h]: v },
        code: [""],
        blanks: [0],
        answer: [`ADD ${h}, ${Math.min(ex, 127)}`],
        allowed: ["ADD"],
        tests: [{ init: { [h]: v }, expect: { OF: 1, CF: 0 } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (!t.startsWith(`ADD ${h},`)) return `Hedef ${h} olmalı.`;
          const m = /, (\d+)$/.exec(t);
          if (m && Number(m[1]) > 127)
            return "Eklenen sayı 127'den büyükse işaretli yorumda eksidir; pozitif + eksi asla işaretli taşma vermez.";
          return null;
        },
        hints: [
          "İşaretli 8 bitte en büyük pozitif sayı 127.",
          `Toplam 127'yi aşmalı ama 255'i aşmamalı.`,
        ],
        solution: [
          `ADD ${h}, ${Math.min(ex, 127)} (${128 - v}–127 arası her sayı olur)`,
          `Toplam 128–255 arasında: işaretsiz sığar (CF = 0), işaretli yorumda iki pozitifin toplamı eksi çıkar (OF = 1).`,
        ],
      };
    },
  },
  {
    name: "elde var, taşma yok",
    make(r, first) {
      const a = first ? "AX" : pick(r, GENERAL);
      const v = first ? 0xf000 : 0x1000 * int(r, 9, 15);
      return {
        kind: "write",
        title: "Elde var, işaretli taşma yok",
        prompt: `${a} = ${hex4(v)}. Tek bir ADD ${a}, … satırıyla CF = 1, OF = 0 olmasını sağla.`,
        init: { [a]: v },
        code: [""],
        blanks: [0],
        answer: [`ADD ${a}, ${hex4(0x10000 - v + 0x100)}`],
        allowed: ["ADD"],
        tests: [{ init: { [a]: v }, expect: { CF: 1, OF: 0 } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (!t.startsWith(`ADD ${a},`)) return `Hedef ${a} olmalı.`;
          return null;
        },
        hints: [
          `${hex4(v)} işaretli yorumda eksidir. Eksi + pozitif toplamında işaretli taşma olmaz.`,
          `CF için toplam FFFFh'yi aşmalı: ${hex4(0x10000 - v)} ya da daha büyük bir pozitif sayı ekle.`,
        ],
        solution: [
          `ADD ${a}, ${hex4(0x10000 - v + 0x100)}`,
          `Toplam 10000h'yi aşar (CF = 1). Bir eksi ile bir pozitif toplandığı için işaretli sonuç her zaman sığar (OF = 0).`,
        ],
      };
    },
  },
]);

export const L_BAYRAK: LessonContent = {
  id: "asm8086.a04-bayraklar",
  topic: "asm8086.A04.bayraklar",
  why: "Toplamanın sonucu tek başına yetmez: sonucun sığıp sığmadığını, sıfır ya da eksi olup olmadığını bayraklar söyler. Koşullu atlamalar (ileride) bu bayraklara bakar.",
  use: "Bir toplamın sınırı aşıp aşmadığını anlamak, sıfıra inen bir sayacı yakalamak, işaretli hesapta hatayı fark etmek.",
  intro: [
    {
      heading: "Altı durum bayrağı",
      paragraphs: [
        "ADD sonrasında işlemci FLAGS yazmacındaki altı durum bayrağını (status flags) sonuca göre 1 ya da 0 yapar. MOV bayrakları değiştirmez.",
      ],
      table: {
        head: ["Bayrak", "1 olduğunda"],
        rows: FLAG_NAMES.map((f) => [`${f}`, FLAG_DEF[f] as string]),
      },
    },
    {
      heading: "CF ile OF farkı",
      paragraphs: [
        "Aynı bit dizisi işaretsiz ya da işaretli okunabilir; işlemci ikisini de aynı anda değerlendirir. CF işaretsiz okuma içindir: 0F0h + 20h = 110h, 8 bite sığmaz, CF = 1. OF işaretli okuma içindir: 70h + 20h = 90h; iki pozitif sayının (112 ve 32) toplamı işaretli yorumda −112 çıkar, OF = 1, ama işaretsiz 144 sığdığı için CF = 0.",
        "Kısa kural: iki aynı işaretli sayı toplanıp sonuç ters işaretli çıkarsa OF = 1. Bir eksi ile bir pozitif toplanırsa OF her zaman 0'dır.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "0FFh + 1 işlemini 8 bitte yap. CF, OF, ZF, SF, PF ve AF neden bu değerleri alır? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AL, 0FFh", "ADD AL, 1", "MOV AL, 7Fh", "ADD AL, 1"],
    init: { AL: 0, CF: 0, ZF: 0, SF: 0, OF: 0 },
    show: ["AL", "CF", "ZF", "SF", "OF"],
    format: "hex",
    assumption: "Başlangıçta AL ve bayraklar 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AL = 0FFh (255). MOV bayrakları değiştirmez.",
      "255 + 1 = 256 sığmaz: AL = 0, CF = 1, ZF = 1. İşaretli yorumda −1 + 1 = 0 doğru, OF = 0.",
      "AL = 7Fh (127). Bayraklar önceki ADD komutundan kaldığı gibi durur.",
      "127 + 1 = 128 = 80h: işaretsiz sığar (CF = 0); işaretli yorumda iki pozitifin toplamı −128 çıktı, OF = 1; en üst bit 1, SF = 1.",
    ],
    expect: { AL: 0x80, CF: 0, ZF: 0, SF: 1, OF: 1 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Toplam 100h. Dışarıdaki 1 nedeniyle CF = 1. Saklanan 00h için ZF = 1 ve SF = 0. İşaretli −1 + 1 = 0 sığar, OF = 0.",
        "Düşük dört bitte 0Fh + 1 = 10h, dolayısıyla AF = 1. Sonuç baytında sıfır tane 1 vardır. Sıfır çift olduğundan PF = 1.",
      ],
    },
    {
      heading: "Bir toplamanın altı bayrağını çıkar",
      paragraphs: [
        "AL = 7Fh iken 1 ekle. 01111111 + 00000001 = 10000000. Dokuzuncu bite elde gitmediği için CF = 0. İki pozitif sayıdan işaret biti 1 olan sonuç çıktığı için OF = 1. İşaret biti SF = 1, sonuç sıfır olmadığı için ZF = 0.",
        "Alt dört bitte Fh + 1 = 10h olduğu için AF = 1. Sonuç baytında yalnız bir tane 1 var. Sayı tek olduğu için PF = 0. Burada sayılan, değerin içindeki 1 bitleridir. 80h sayısının kendisi çifttir.",
      ],
    },
    {
      heading: "AF ve PF ne işe yarar?",
      paragraphs: [
        "AF (yardımcı elde) ondalık düzeltme komutları için vardır ve başka amaçla pek kullanılmaz. PF (eşlik) eski 8080/8085 işlemcileriyle uyum için vardır; iletişimde karakter denetimi için de kullanılabilir. İkisi de yalnız sonucun alt 8 bitine bakar.",
        "OF'yi bulmanın bir yolu daha: en üst bite giren elde ile en üst bitten çıkan elde farklıysa OF = 1.",
      ],
    },
  ],
  terms: [
    {
      tr: "Elde bayrağı",
      en: "carry flag (CF)",
      meaning: "İşaretsiz toplamda en üst bitten elde çıktı.",
    },
    {
      tr: "Taşma bayrağı",
      en: "overflow flag (OF)",
      meaning: "İşaretli sonuç hedefe sığmadı.",
    },
    { tr: "Sıfır bayrağı", en: "zero flag (ZF)", meaning: "Sonuç sıfır." },
    {
      tr: "İşaret bayrağı",
      en: "sign flag (SF)",
      meaning: "Sonucun en üst biti.",
    },
    {
      tr: "Yardımcı elde",
      en: "auxiliary carry (AF)",
      meaning: "Alt dört bitten elde çıktı.",
    },
    {
      tr: "Eşlik bayrağı",
      en: "parity flag (PF)",
      meaning: "Alt 8 bitteki 1'lerin sayısı çift.",
    },
  ],
  mistakes: [
    {
      mistake: "OF'yi işaretsiz taşma sanmak",
      why: 'İngilizce "overflow" genel bir taşma gibi okunur.',
      fix: "İşaretsiz taşma CF'dir; OF yalnız işaretli yorum içindir.",
    },
    {
      mistake: "MOV'un bayrakları sıfırladığını sanmak",
      why: "Yeni değer yazılınca eski durumun silindiği düşünülür.",
      fix: "MOV bayraklara dokunmaz; bayraklar son aritmetik komuttan kalır.",
    },
    {
      mistake: "PF'yi sonucun çift sayı olması sanmak",
      why: '"Eşlik" sözcüğü çift–tek sayıyı çağrıştırır.',
      fix: "PF 1'lerin sayısına bakar: 3 (00000011b) çift sayıda 1 içerir, PF = 1.",
    },
  ],
  realWorld: [
    "Bir termometre programı ölçümleri işaretli sayılarla toplar; OF = 1 ise sonuç anlamsızdır ve uyarı vermesi gerekir.",
  ],
  exercises: [FL_EASY, FL_MEDIUM, FL_HARD],
  sources: [FLAG_RULES, FLAGS_REG, ADD_TEXT, ADD_FORMS],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_ADD.id]: L_ADD,
  [L_BAYRAK.id]: L_BAYRAK,
};
