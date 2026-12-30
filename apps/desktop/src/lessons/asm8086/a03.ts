/** A03 Veri aktarımı. `asm8086.01-mov` kimliği 0.6C.5'ten beri korunur (öğrenci ilerlemesi). */
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
  pickDistinct,
} from "../types.ts";
import { L_BOYUT, L_GECERSIZ } from "./a03-boyut.ts";
import { ek, fields, GENERAL, intel, mcq, nasm, traceText } from "./common.ts";

/** Yazılan MOV satırını okur: [hedef, kaynak] ya da null. */
function movParts(line: string): [string, string] | null {
  const m = /^MOV ([A-Z0-9]+), ([A-Z0-9]+)$/.exec(normalizeAsm(line));
  return m ? [m[1] ?? "", m[2] ?? ""] : null;
}

// ---------------------------------------------------------------------------
// asm8086.01-mov (A03.mov-temel)
// ---------------------------------------------------------------------------

const MOV_EASY = generator("kolay-hedef-kaynak", 2, "Kolay", [
  {
    name: "hedef ve kaynak",
    make(r, first) {
      const [d, s] = (first ? ["DX", "BX"] : pickDistinct(r, GENERAL, 2)) as [
        string,
        string,
      ];
      const options = ["MOV", ...[d, s].sort()];
      return {
        kind: "choice",
        title: "Hedefi ve kaynağı bul",
        prompt: "Aşağıdaki satırda hedef ve kaynak hangisi?",
        code: [`MOV ${d}, ${s}`],
        questions: [
          {
            id: "hedef",
            label: "Hedef",
            options,
            answer: d,
            why: {
              [s]: "Hedef ve kaynağı ters okudun: NASM'de değeri alan (hedef) virgülün solundadır.",
              MOV: "MOV işlenen değil, komutun adıdır.",
            },
          },
          {
            id: "kaynak",
            label: "Kaynak",
            options,
            answer: s,
            why: {
              [d]: "Kaynak, değeri veren taraftır; virgülün sağında durur.",
              MOV: "MOV işlenen değil, komutun adıdır.",
            },
          },
        ],
        hints: [
          "MOV komutun adıdır; hedef ve kaynak virgülün iki yanındadır.",
          "Yazım MOV hedef, kaynak biçimindedir. Hangi taraf değeri alıyor?",
        ],
        solution: [
          `Hedef ${d}, kaynak ${s}.`,
          `Bu satır ${s} içindeki değeri ${d} yazmacına kopyalar. ${s} değişmez, ${d} yazmacının eski değeri silinir.`,
        ],
      };
    },
  },
  {
    name: "ne değişir",
    make(r) {
      const [d, s] = pickDistinct(r, GENERAL, 2) as [string, string];
      const [x] = GENERAL.filter((g) => g !== d && g !== s);
      return {
        kind: "choice",
        title: "Hangi yazmaç değişir?",
        prompt: `MOV ${d}, ${s} yürütüldükten sonra hangi yazmacın değeri değişmiş olabilir?`,
        code: [`MOV ${d}, ${s}`],
        questions: [
          mcq(r, "s", "Değişen", `Yalnız ${d}`, [
            {
              text: `Yalnız ${s}`,
              why: "Kaynak okunur ama değiştirilmez; MOV yalnız hedefe yazar.",
            },
            {
              text: `${d} ve ${s}`,
              why: '"Taşı" adına rağmen kaynak boşalmaz ya da sıfırlanmaz; yalnız hedef değişir.',
            },
            {
              text: `${x}`,
              why: "Satırda adı geçmeyen yazmaçlar bu komuttan etkilenmez.",
            },
          ]),
        ],
        hints: ["MOV kopyalar: kaynak yerinde kalır."],
        solution: [
          `Yalnız ${d} değişir; ${ek(s, "in")} değeri ${ek(d, "e")} kopyalanır ve ${s} aynen kalır.`,
        ],
      };
    },
  },
  {
    name: "kaynak türü",
    make(r) {
      const d = pick(r, GENERAL);
      const imm = r() < 0.5;
      const src = imm
        ? String(int(r, 2, 999))
        : pick(
            r,
            GENERAL.filter((g) => g !== d),
          );
      return {
        kind: "choice",
        title: "Kaynak ne tür?",
        prompt: `MOV ${d}, ${src} satırında kaynak hangi türdendir?`,
        code: [`MOV ${d}, ${src}`],
        questions: [
          mcq(
            r,
            "s",
            "Kaynak türü",
            imm ? "Anlık değer (komutun içine yazılmış sayı)" : "Yazmaç",
            [
              imm
                ? {
                    text: "Yazmaç",
                    why: "Yazmaç adları AX, BX, CX, DX gibidir; burada kaynak bir sayıdır.",
                  }
                : {
                    text: "Anlık değer (komutun içine yazılmış sayı)",
                    why: "Anlık değer bir sayıdır; burada kaynak bir yazmaç adıdır ve değeri o yazmaçtan okunur.",
                  },
              {
                text: "Bellek adresi",
                why: "Bellek işleneni NASM'de köşeli parantezle yazılır, örneğin [BX]. Bu satırda köşeli parantez yok.",
              },
            ],
          ),
        ],
        hints: [
          "Kaynak bir yazmaç adı mı, düz bir sayı mı, köşeli parantez mi?",
        ],
        solution: [
          imm
            ? `${src} komutun içine yazılmış bir sayıdır: anlık değer (immediate).`
            : `${src} bir yazmaçtır; değeri o yazmaçtan okunur.`,
        ],
      };
    },
  },
]);

const MOV_MEDIUM = generator("orta-tahmin", 2, "Orta", [
  {
    name: "zincir kopya",
    make(r, first) {
      const [a, b, c] = (
        first ? ["AX", "BX", "CX"] : pickDistinct(r, GENERAL, 3)
      ) as string[];
      const x = first ? 7 : int(r, 1, 99);
      let y = first ? 3 : int(r, 1, 99);
      if (y === x) y = (x % 99) + 1;
      const code = [
        `MOV ${a}, ${x}`,
        `MOV ${b}, ${a}`,
        `MOV ${a}, ${y}`,
        `MOV ${c}, ${b}`,
      ];
      const keys = [a, b, c] as string[];
      const f = fields(code, {}, keys);
      return {
        kind: "predict",
        title: "Sonucu tahmin et",
        prompt: `Dört satır sırayla yürütüldükten sonra ${keys.join(", ")} yazmaçlarında hangi sayılar olur? (Başlangıçta hepsi 0.)`,
        code,
        fields: f,
        traps: [
          {
            values: { [b as string]: y },
            message: `${b}, ${ek(a as string, "in")} o anki değerini kopyaladı. ${a} sonradan değişse de kopya değişmez.`,
          },
          {
            values: { [a as string]: 0 },
            message: "MOV kaynağı boşaltmaz; kaynak yazmaç değerini korur.",
          },
        ],
        hints: [
          "Her satır yalnız kendi hedefini değiştirir. Satırları tek tek, sırayla izle.",
          "Bir yazmaç başka yazmaçtan kopya aldıktan sonra kaynak değişse bile kopya değişmez.",
        ],
        solution: [
          ...traceText(code, {}, keys),
          `Sonuç: ${f.map((k) => `${k.key} = ${k.answer}`).join(", ")}.`,
        ],
      };
    },
  },
  {
    name: "yanlış takas",
    make(r) {
      const [a, b] = pickDistinct(r, GENERAL, 2) as [string, string];
      const va = int(r, 10, 90);
      const vb = int(r, 100, 900);
      const code = [`MOV ${a}, ${b}`, `MOV ${b}, ${a}`];
      const init = { [a]: va, [b]: vb };
      return {
        kind: "predict",
        title: "Değerler yer değiştirdi mi?",
        prompt: `Bir öğrenci bu iki satırla ${a} ve ${ek(b, "in")} değerlerini yer değiştirmek istiyor. Satırlardan sonra ${a} ve ${ek(b, "de")} ne olur?`,
        code,
        init,
        fields: fields(code, init, [a, b]),
        traps: [
          {
            values: { [a]: vb, [b]: va },
            message: `İlk satır ${ek(a, "in")} eski değerini sildi. İkinci satır ${ek(a, "den")} kopyalarken artık yeni değeri okur.`,
          },
        ],
        hints: [
          "İlk satırdan sonra iki yazmacın değerini yaz; ikinci satır bu yeni değerlerle çalışır.",
        ],
        solution: [
          ...traceText(code, init, [a, b]),
          `İki yazmaç da ${vb} olur; takas olmaz. Takas için üçüncü bir yazmaçta yedek gerekir (Zor soruda).`,
        ],
      };
    },
  },
  {
    name: "üzerine yazma",
    make(r) {
      const [a, b] = pickDistinct(r, GENERAL, 2) as [string, string];
      const x = int(r, 1, 50);
      const y = int(r, 51, 99);
      const code = [`MOV ${a}, ${x}`, `MOV ${a}, ${y}`, `MOV ${b}, ${a}`];
      return {
        kind: "predict",
        title: "Hangi değer kalır?",
        prompt: `Satırlardan sonra ${a} ve ${ek(b, "de")} hangi sayılar olur? (Başlangıçta hepsi 0.)`,
        code,
        fields: fields(code, {}, [a, b]),
        traps: [
          {
            values: { [b]: x },
            message:
              "Bir yazmaca yeni değer yazılınca eski değer silinir; iki değer birlikte saklanmaz.",
          },
          {
            values: { [a]: x + y },
            message:
              "MOV toplamaz; hedefteki eski değerin yerine yenisini koyar.",
          },
        ],
        hints: ["İkinci satır ilk satırın yazdığını siler mi?"],
        solution: [...traceText(code, {}, [a, b])],
      };
    },
  },
]);

const MACHINES = [
  "CNC tezgâhının",
  "Torna tezgâhının",
  "Freze tezgâhının",
  "Pres hattının",
];

const MOV_HARD = generator("zor-tezgah", 2, "Zor", [
  {
    name: "sayaca kopyala",
    make(r, first) {
      const machine = first ? "CNC tezgâhının" : pick(r, MACHINES);
      const value = first ? 250 : 10 * int(r, 10, 90);
      const [src, dest] = (
        first ? ["AX", "CX"] : pickDistinct(r, GENERAL, 2)
      ) as [string, string];
      const other = value === 500 ? 340 : 500;
      return {
        kind: "write",
        title: "Tezgâhın hedef üretim adedi",
        prompt: `Bir ${machine} vardiya hedefi ${value} parça. Program bu hedefi ${src} yazmacına yüklüyor. Hedef, sayaç olarak kullanılmak üzere ${dest} yazmacında da gerekli. Boş satıra hedefi ${src} yazmacından ${dest} yazmacına kopyalayan komutu yaz.`,
        code: [
          `MOV ${src}, ${value}   ; vardiya hedef üretim adedi`,
          "",
          `; şimdi ${src} = ${value} ve ${dest} = ${value} olmalı`,
        ],
        blanks: [1],
        answer: [`MOV ${dest}, ${src}`],
        allowed: ["MOV"],
        tests: [
          { init: {}, expect: { [src]: value, [dest]: value } },
          // Gizli sınama: ilk satırdaki değer değişince kopya da değişmeli (sabit sayı tutmaz).
          {
            init: {},
            code: [`MOV ${src}, ${other}`, "", ""],
            expect: { [src]: other, [dest]: other },
          },
        ],
        diagnose(lines) {
          const p = movParts(lines[0] ?? "");
          if (!p) return null;
          const [d, s] = p;
          if (d === src && s === dest)
            return "Hedef ve kaynak yer değiştirmiş. Değeri alan yazmaç virgülün solunda, değeri veren sağında olmalı.";
          if (d === dest && /^\d/.test(s))
            return "Sonuç sayısal olarak aynı olur, ama görev değeri yazmaçtan kopyalamak. Sabit sayı yazarsan hedef değiştiğinde iki satırı da düzeltmen gerekir.";
          if (d !== dest)
            return `Değer ${dest} yazmacına gelmeli; sen başka bir yazmacı hedef seçtin.`;
          return null;
        },
        hints: [
          "Yazım MOV hedef, kaynak. Hangi yazmaç değeri alacak, hangisi veriyor?",
          "Değeri veren yazmaç zaten ilk satırda yükleniyor; onu kaynak olarak kullan.",
        ],
        solution: [
          `MOV ${dest}, ${src}`,
          `${dest} hedef, ${src} kaynaktır. ${src} içindeki ${value} değeri ${dest} yazmacına kopyalanır; ${src} yine ${value} kalır.`,
          `Sayıyı yeniden yazmak (MOV ${dest}, ${value}) yerine ${src} yazmacından kopyalamak, hedef değiştiğinde yalnız ilk satırı düzeltmeyi yeterli kılar.`,
        ],
      };
    },
  },
  {
    name: "yedekle ve sıfırla",
    make(r) {
      const [a, b] = pickDistinct(r, GENERAL, 2) as [string, string];
      const v = int(r, 100, 999);
      return {
        kind: "write",
        title: "Önce yedek, sonra sıfır",
        prompt: `Bir terazinin son ölçümü ${a} yazmacında. Yeni ölçümden önce eski değer ${b} yazmacına yedeklenmeli ve ${a} sıfırlanmalı. İki boş satırı doldur.`,
        code: [
          `; ${a} = son ölçüm`,
          "",
          "",
          `; şimdi ${b} = eski ölçüm, ${a} = 0`,
        ],
        blanks: [1, 2],
        answer: [`MOV ${b}, ${a}`, `MOV ${a}, 0`],
        allowed: ["MOV"],
        init: { [a]: v },
        tests: [
          { init: { [a]: v }, expect: { [a]: 0, [b]: v } },
          { init: { [a]: v + 17, [b]: 5 }, expect: { [a]: 0, [b]: v + 17 } },
        ],
        diagnose(lines) {
          const p0 = movParts(lines[0] ?? "");
          const p1 = movParts(lines[1] ?? "");
          if (p0 && p0[0] === a && p0[1] === "0" && p1 && p1[0] === b)
            return `Sıra yanlış: ${ek(a, "i")} önce sıfırlarsan eski ölçüm silinir ve yedeklenecek bir şey kalmaz.`;
          if (p0 && p0[0] === a && p0[1] === b)
            return "Yön ters: yedek, değeri alan yazmaçtır ve virgülün soluna yazılır.";
          return null;
        },
        hints: [
          "Bir değeri silmeden önce onu başka yere kopyalamalısın.",
          "Sıfırlamak için yazmaca 0 sayısını kopyalayabilirsin.",
        ],
        solution: [
          `MOV ${b}, ${a}   ; önce yedekle`,
          `MOV ${a}, 0    ; sonra sıfırla`,
          "Sıra önemlidir: MOV hedefin eski değerini siler.",
        ],
      };
    },
  },
  {
    name: "üç yazmaçla takas",
    make(r) {
      const [a, b, t] = pickDistinct(r, GENERAL, 3) as [string, string, string];
      const va = int(r, 10, 99);
      const vb = int(r, 100, 999);
      return {
        kind: "write",
        title: "Yer değiştirme",
        prompt: `İki raftaki ürün sayıları ${a} ve ${b} yazmaçlarında. Etiketler karışmış: değerleri yer değiştir. ${t} yardımcı olarak kullanılabilir. Üç boş satırı doldur.`,
        code: [`; ${a} ve ${b} yer değiştirecek, ${t} boş`, "", "", ""],
        blanks: [1, 2, 3],
        answer: [`MOV ${t}, ${a}`, `MOV ${a}, ${b}`, `MOV ${b}, ${t}`],
        allowed: ["MOV"],
        init: { [a]: va, [b]: vb },
        tests: [
          { init: { [a]: va, [b]: vb }, expect: { [a]: vb, [b]: va } },
          { init: { [a]: 1, [b]: 2, [t]: 9 }, expect: { [a]: 2, [b]: 1 } },
        ],
        diagnose(lines) {
          const p0 = movParts(lines[0] ?? "");
          if (p0 && (p0[0] === a || p0[0] === b) && p0[1] !== t)
            return "İlk satırda yazmaçlardan birinin üzerine yazdın; onun eski değeri artık hiçbir yerde yok. Önce yedeği al.";
          return null;
        },
        hints: [
          "Önce bir değeri yardımcı yazmaca yedekle.",
          "Boşalan yazmaca diğer değeri koy, sonra yedeği geri getir.",
        ],
        solution: [
          `MOV ${t}, ${a}   ; ${ek(a, "in")} yedeği`,
          `MOV ${a}, ${b}   ; ${b} → ${a}`,
          `MOV ${b}, ${t}   ; yedek → ${b}`,
          `Başka sırayla da olur (önce ${b} yazmacını yedeklemek gibi); denetleyici sonucu karşılaştırır. Tek komutla takas yapan XCHG'yi A11'de göreceğiz.`,
        ],
      };
    },
  },
]);

export const L_MOV: LessonContent = {
  id: "asm8086.01-mov",
  topic: "asm8086.A03.mov-temel",
  why: "Programların neredeyse her satırında bir değer bir yerden başka bir yere kopyalanır. MOV, bunu yapan temel komuttur.",
  use: "Sayaç hazırlamak, bir sonucu saklamak, bir değeri yedeklemek; sonraki bütün derslerde.",
  intro: [
    {
      heading: "MOV: değeri kopyala",
      paragraphs: [
        "MOV (move, taşı) komutu kaynaktaki değeri hedefe kopyalar. Yazımı MOV hedef, kaynak biçimindedir: virgülün solu hedef (destination), sağı kaynak (source).",
        'Adı "taşı" olsa da kaynak boşalmaz. MOV CX, AX satırından sonra AX\'teki değer aynen yerinde durur, CX de aynı değeri alır. Hedefteki eski değer ise silinir.',
      ],
      table: {
        head: ["Yazım", "Anlamı"],
        rows: [
          ["MOV CX, AX", "AX'teki değeri CX'e kopyala"],
          ["MOV AX, 10", "10 sayısını AX'e yaz"],
        ],
      },
    },
    {
      heading: "Kaynak ne olabilir?",
      paragraphs: [
        "Bu derste iki tür kaynak kullanıyoruz: bir yazmaç (AX gibi) ya da komutun içine yazılmış bir sayı. Komutun içindeki sayıya anlık değer (immediate) denir. Anlık değer yalnız kaynak olabilir; MOV 10, AX geçersizdir.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AX = 9 ve BX = 4. MOV BX, AX ardından MOV AX, BX takas yapar mı? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "İlk kopyada BX’in eski 4 değeri kaybolur. İkinci satır AX’e yine 9 yazar. İki yazmaç da 9 olur. MOV bayrakları değiştirmez.",
      ],
    },
    {
      heading: "Sıra neden önemli?",
      paragraphs: [
        "MOV hedefin eski değerini sildiği için satırların sırası sonucu değiştirir. İki yazmacın değerini yer değiştirmek isteyen MOV AX, BX ve ardından MOV BX, AX yazarsa, ilk satır AX'in eski değerini sildiği için iki yazmaç da BX'in değerini alır. Yer değiştirmek için üçüncü bir yazmaçta yedek gerekir.",
      ],
    },
    {
      heading: "Diğer dillerle karşılaştırma (isteğe bağlı)",
      paragraphs: [
        "Birçok programlama dilinde x = y yazımı, y'nin değerini x'e kopyalar. MOV x, y de aynı sırayı kullanır: değeri alan solda. AT&T sözdiziminde bu sıra terstir (A00'da gördük).",
      ],
    },
  ],
  terms: [
    {
      tr: "Hedef",
      en: "destination",
      meaning: "Değeri alan işlenen; virgülün solu.",
    },
    {
      tr: "Kaynak",
      en: "source",
      meaning: "Değeri veren işlenen; virgülün sağı.",
    },
    {
      tr: "Anlık değer",
      en: "immediate",
      meaning: "Komutun içine doğrudan yazılmış sayı.",
    },
  ],
  mistakes: [
    {
      mistake: "Hedef ve kaynağı ters yazmak",
      why: "Konuşma dilinde \"AX'ten CX'e\" diye düşünülür, önce kaynak söylenir.",
      fix: "Kural: MOV hedef, kaynak. Değeri alan her zaman soldadır.",
    },
    {
      mistake: "MOV'un kaynağı boşalttığını sanmak",
      why: 'Komutun adı "taşı" anlamına gelir.',
      fix: "MOV kopyalar; kaynak değerini korur.",
    },
    {
      mistake: "İki MOV ile takas yapmaya çalışmak",
      why: "İlk satırın hedefin eski değerini sildiği gözden kaçar.",
      fix: "Önce değerlerden birini üçüncü bir yazmaca yedekle.",
    },
  ],
  realWorld: [
    'Bir ölçüm cihazında okunan değer önce bir yazmaca alınır, sonra hesap için başka bir yazmaca kopyalanır, böylece özgün ölçüm kaybolmaz. Bu "yedekle, sonra işle" kalıbı gömülü yazılımda çok sık görülür.',
  ],
  demo: {
    code: ["MOV AX, 10", "MOV CX, AX"],
    init: { AX: 0, CX: 0 },
    show: ["AX", "CX"],
    assumption:
      "Başlangıç değerleri varsayımdır: anlatımı kolaylaştırmak için AX = 0 ve CX = 0 kabul edildi. Gerçek bir programda yazmaçlar önceki işlemlerden kalan değerleri taşıyabilir.",
    notes: [
      "Başlangıç. Henüz hiçbir satır yürütülmedi.",
      "Hedef AX, kaynak 10 (anlık değer). 10 sayısı AX'e yazılır. CX bu satırda yer almadığı için değişmez.",
      "Hedef CX, kaynak AX. AX'teki 10 değeri CX'e kopyalanır. AX hâlâ 10'dur: kaynak değişmez.",
    ],
    expect: { AX: 10, CX: 10 },
  },
  exercises: [MOV_EASY, MOV_MEDIUM, MOV_HARD],
  sources: [
    intel(
      'Bölüm 2.7 Instruction Set, s. 2-30 (PDF s. 53): anlık değerin yalnız kaynak olabilmesi. "General Purpose Data Transfers", s. 2-31 (PDF s. 54): MOV hedef, kaynak; kaynaktaki bayt veya sözcüğün hedefe aktarılması.',
    ),
    nasm(
      'Bölüm 3.1 "Layout of a NASM Source Line" ve 3.4.1 "Numeric Constants": satır düzeni ve sayı yazımı.',
    ),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_MOV.id]: L_MOV,
  [L_BOYUT.id]: L_BOYUT,
  [L_GECERSIZ.id]: L_GECERSIZ,
};
