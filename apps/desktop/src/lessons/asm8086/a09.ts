/** A09 Döngüler: LOOP, JCXZ ve LOOPE/LOOPNE, döngü kalıpları. Özgün Türkçe anlatım. */
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import { choose, ek, fields, intel, mcq, traceText } from "./common.ts";

const ITER_TEXT = intel(
  'Bölüm 2.7 "Iteration Control", s. 2-45–2-46 (PDF s. 68–69): LOOP CX\'i 1 azaltır, CX 0 değilse hedefe atlar; LOOPE/LOOPZ ayrıca ZF = 1, LOOPNE/LOOPNZ ZF = 0 ister; JCXZ CX = 0 ise atlar ve döngüyü hiç çalıştırmamak için kullanılır. Hepsi kısa atlamadır.',
);
const LOOP_FORM = intel(
  "Bölüm 2.8, Tablo 2-21: LOOP, LOOPE/LOOPZ, LOOPNE/LOOPNZ s. 2-60 (PDF s. 83); JCXZ s. 2-57 (PDF s. 80). İşlenen kısa etikettir.",
);
const TRANSFER_FLAGS = intel(
  'Bölüm 2.7 "Program Transfer Instructions", s. 2-43 (PDF s. 66): program aktarım komutlarından yalnız kesmeyle ilgili olanlar bayrakları değiştirir.',
);
const COND_TEXT = intel(
  'Bölüm 2.7 "Conditional Transfers", s. 2-45 (PDF s. 68) ve Tablo 2-15, s. 2-46 (PDF s. 69): koşullu atlamalar bayraklara göre atlar; geri yöndeki atlamalar döngü kurar.',
);

const LOOP_OPS = ["LOOP", "LOOPE", "LOOPZ", "LOOPNE", "LOOPNZ", "JCXZ", "JMP"];

// ---------------------------------------------------------------------------
// A09.loop
// ---------------------------------------------------------------------------

const LOOP_EASY = generator("kolay-loop-anlam", 1, "Kolay", [
  {
    name: "kaç kez",
    make(r, first) {
      const n = first ? 4 : int(r, 1, 20);
      return {
        kind: "choice",
        title: "Gövde kaç kez çalışır?",
        prompt: `CX = ${n} ile başlayan bu döngüde ADD AX, 1 satırı kaç kez çalışır?`,
        code: [`MOV CX, ${n}`, "tekrar:", "ADD AX, 1", "LOOP tekrar"],
        questions: [
          mcq(
            r,
            "a",
            "Tekrar",
            String(n),
            [
              {
                text: String(n + 1),
                why: "LOOP önce CX'i azaltır; CX 0 olunca atlamaz. Son turdan sonra fazladan tur yok.",
              },
              ...(n > 1
                ? [
                    {
                      text: String(n - 1),
                      why: "İlk tur LOOP'tan önce çalışır; ardından LOOP her turda bir azaltır.",
                    },
                  ]
                : []),
              { text: "1", why: "LOOP geri atladıkça gövde yeniden çalışır." },
            ].filter(
              (o, i, all) =>
                o.text !== String(n) &&
                all.findIndex((x) => x.text === o.text) === i,
            ),
          ),
        ],
        hints: ["Her LOOP CX'i 1 azaltır; CX 0 olunca döngü biter."],
        solution: [
          `Gövde ${n} kez çalışır: CX ${n}, ${n > 1 ? `${n - 1}, …, ` : ""}0'a iner.`,
        ],
      };
    },
  },
  {
    name: "LOOP ne yapar",
    make(r, first) {
      const bank = [
        {
          q: "LOOP tekrar satırı hangi sırayla ne yapar?",
          a: "Önce CX'i 1 azaltır, CX 0 değilse tekrar'a atlar",
          w: [
            {
              text: "Önce CX 0 mı diye bakar, sonra azaltır",
              why: "Sıra tersi: azaltma önce yapılır; sınama yeni değere bakar.",
            },
            {
              text: "AX'i 1 azaltır, AX 0 değilse atlar",
              why: "LOOP'un sayacı her zaman CX'tir.",
            },
            {
              text: "ZF = 0 ise atlar",
              why: "Yalın LOOP bayraklara bakmaz; yalnız CX'e bakar.",
            },
          ],
        },
        {
          q: "LOOP bayrakları değiştirir mi?",
          a: "Hayır; CX'i azaltır ama hiçbir bayrağa dokunmaz",
          w: [
            {
              text: "Evet, CX 0 olunca ZF = 1 olur",
              why: "DEC CX ZF'yi ayarlardı; LOOP ise program aktarım komutudur ve bayraklara dokunmaz.",
            },
            {
              text: "Evet, CF'yi sıfırlar",
              why: "Program aktarım komutlarından yalnız kesmeyle ilgili olanlar bayrak değiştirir.",
            },
            {
              text: "Yalnız atlarsa değiştirir",
              why: "Atlasa da atlamasa da bayraklar değişmez.",
            },
          ],
        },
        {
          q: "Döngü gövdesinde CX'i değiştirmek neden tehlikelidir?",
          a: "LOOP sayacı CX'tir; tur sayısı bozulur",
          w: [
            {
              text: "CX salt okunurdur",
              why: "CX yazılabilir; sorun tur sayısının değişmesidir.",
            },
            {
              text: "CX değişince program durur",
              why: "Program durmaz; döngü beklenenden az ya da çok döner.",
            },
            {
              text: "Hiçbir etkisi olmaz",
              why: "LOOP her turda CX'in o anki değerine bakar.",
            },
          ],
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "LOOP'un kuralları",
        prompt: it.q,
        code: [],
        questions: [mcq(r, "a", "Yanıt", it.a, it.w)],
        hints: ["LOOP = CX'i azalt + sıfır değilse atla."],
        solution: [it.a],
      };
    },
  },
  {
    name: "CX = 0 tuzağı",
    make(r, first) {
      const body = first
        ? "INC BX"
        : pick(r, ["INC BX", "ADD AX, 2", "DEC DX"]);
      return {
        kind: "choice",
        title: "Sıfırla başlayan sayaç",
        prompt: `CX = 0 iken bu döngüye girilirse ${body} satırı kaç kez çalışır?`,
        code: ["tekrar:", body, "LOOP tekrar"],
        questions: [
          mcq(r, "a", "Tekrar", "65.536", [
            {
              text: "0",
              why: "Gövde LOOP'tan önce çalışır; ardından LOOP CX'i 0'dan 0FFFFh'ye indirir ve atlar.",
            },
            {
              text: "1",
              why: "İlk LOOP CX'i 0FFFFh yapar; CX 0 olmadığı için döngü sürer.",
            },
            {
              text: "Sonsuz",
              why: "CX her turda azalır; 65.536 turdan sonra 0 olur ve döngü biter.",
            },
          ]),
        ],
        hints: ["0 − 1 = 0FFFFh (16 bit)."],
        solution: [
          "İlk LOOP CX'i 0FFFFh yapar; döngü 65.536 kez döner. Bunu önlemek için JCXZ kullanılır (sonraki ders).",
        ],
      };
    },
  },
]);

const LOOP_MEDIUM = generator("orta-loop-izle", 1, "Orta", [
  {
    name: "sabit ekle",
    make(r, first) {
      const n = first ? 3 : int(r, 2, 9);
      const k = first ? 2 : int(r, 1, 50);
      const code = [
        `MOV CX, ${n}`,
        "MOV AX, 0",
        "tekrar:",
        `ADD AX, ${k}`,
        "LOOP tekrar",
      ];
      return {
        kind: "predict",
        title: "Tekrarlı toplama",
        prompt: "Döngü bitince AX ve CX kaç olur?",
        code,
        fields: fields(code, {}, ["AX", "CX"]),
        traps: [
          {
            values: { AX: k * (n + 1) },
            message:
              "Gövde CX'in başlangıç değeri kadar çalışır, bir fazla değil.",
          },
          {
            values: { CX: 1 },
            message: "Son LOOP CX'i 0 yapar ve atlamaz; CX 0 kalır.",
          },
        ],
        hints: [`Gövde ${n} kez çalışır.`],
        solution: [`AX = ${n} × ${k} = ${n * k}; CX = 0.`],
      };
    },
  },
  {
    name: "sayacı topla",
    make(r, first) {
      const n = first ? 4 : int(r, 2, 12);
      const code = [
        `MOV CX, ${n}`,
        "MOV AX, 0",
        "tekrar:",
        "ADD AX, CX",
        "LOOP tekrar",
      ];
      return {
        kind: "predict",
        title: "Sayaç da bir veri",
        prompt: "Döngü bitince AX kaç olur?",
        code,
        fields: fields(code, {}, ["AX"]),
        traps: [
          {
            values: { AX: (n * (n - 1)) / 2 },
            message: `İlk turda CX = ${n}; LOOP azaltmayı gövdeden sonra yapar.`,
          },
        ],
        hints: [`Turlarda CX sırayla ${n}, ${n - 1}, …, 1 olur.`],
        solution: [`AX = ${n} + ${n - 1} + … + 1 = ${(n * (n + 1)) / 2}.`],
      };
    },
  },
  {
    name: "gövde CX'i bozarsa",
    make(r, first) {
      const n = first ? 6 : pick(r, [4, 6, 8, 10]);
      const code = [
        `MOV CX, ${n}`,
        "MOV BX, 0",
        "tekrar:",
        "INC BX",
        "DEC CX",
        "LOOP tekrar",
      ];
      return {
        kind: "predict",
        title: "Bozulan sayaç",
        prompt: "Gövdede yanlışlıkla DEC CX var. Döngü bitince BX kaç olur?",
        code,
        fields: fields(code, {}, ["BX"]),
        traps: [
          {
            values: { BX: n },
            message:
              "Her turda CX iki kez azalıyor: biri gövdedeki DEC, biri LOOP.",
          },
        ],
        hints: ["Her turda CX kaç azalıyor?"],
        solution: [
          ...traceText(code, {}, ["CX", "BX"]).slice(-3),
          `CX her turda 2 azalır: ${n / 2} tur, BX = ${n / 2}.`,
        ],
      };
    },
  },
]);

const LOOP_HARD = generator("zor-loop-yaz", 1, "Zor", [
  {
    name: "LOOP satırı",
    make(r, first) {
      const n = first ? 5 : int(r, 2, 9);
      return {
        kind: "write",
        title: "Döngüyü kapat",
        prompt: `AX = ${n} × BX olsun: gövde ${n} kez çalışmalı. Boş satıra döngüyü kapatan komutu yaz.`,
        init: { BX: 7 },
        code: [`MOV CX, ${n}`, "MOV AX, 0", "tekrar:", "ADD AX, BX", ""],
        blanks: [4],
        answer: ["LOOP tekrar"],
        allowed: LOOP_OPS,
        tests: [7, 100, 0].map((b) => ({
          init: { BX: b },
          expect: { AX: (n * b) & 0xffff },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t.startsWith("JMP"))
            return "JMP her zaman geri atlar; döngü hiç bitmez. Sayacı azaltıp sınayan komut gerekir.";
          return null;
        },
        hints: ["CX sayacını azaltıp sıfır değilse geri atlayan komut."],
        solution: [
          "LOOP tekrar",
          "CX her tur sonunda bir azalır. Sıfır olana kadar aynı terimi toplarsın. LOOP son toplamanın bayraklarını korur.",
        ],
      };
    },
  },
  {
    name: "1'den n'ye toplam",
    make(r, first) {
      const ns = [3, 5, 10, int(r, 2, 30)];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) ns.unshift(ns.pop() as (typeof ns)[number]);
      return {
        kind: "write",
        title: "1 + 2 + … + n",
        prompt:
          "CX = n (en az 1). AX = 1 + 2 + … + n olsun. Gövdeyi ve döngü komutunu yaz.",
        init: { CX: ns[0] as number },
        code: ["MOV AX, 0", "topla:", "", ""],
        blanks: [2, 3],
        answer: ["ADD AX, CX", "LOOP topla"],
        allowed: ["ADD", "INC", "MOV", ...LOOP_OPS],
        tests: ns.map((n) => ({
          init: { CX: n },
          expect: { AX: (n * (n + 1)) / 2 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^ADD AX, \d+$/.test(l)))
            return "Eklenecek değer her turda değişmeli; o değeri zaten tutan bir yazmaç var.";
          if (t[1]?.startsWith("JMP")) return "JMP ile döngü hiç bitmez.";
          return null;
        },
        hints: [
          "Turlarda CX sırayla n, n − 1, …, 1 olur.",
          "Bu değerleri AX'e ekle.",
        ],
        solution: [
          "ADD AX, CX",
          "LOOP topla",
          "Toplama sırası ters (n'den 1'e) ama sonuç aynı.",
        ],
      };
    },
  },
  {
    name: "ikinin kuvveti",
    make(r, first) {
      const n0 = first ? 4 : int(r, 1, 15);
      const ns = [...new Set([n0, 1, 4, 10, 15])];
      return {
        kind: "write",
        title: "2 üzeri n",
        prompt:
          "CX = n (1–15). AX = 2ⁿ olsun; çarpma komutu kullanma. Gövdeyi ve döngü komutunu yaz.",
        init: { CX: n0 },
        code: ["MOV AX, 1", "iki:", "", ""],
        blanks: [2, 3],
        answer: ["ADD AX, AX", "LOOP iki"],
        allowed: ["ADD", "INC", "MOV", ...LOOP_OPS],
        tests: ns.map((n) => ({ init: { CX: n }, expect: { AX: 2 ** n } })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "ADD AX, 2")
            return "Her tur 2 eklemek 2n verir; 2ⁿ için değer her turda ikiye katlanmalı.";
          return null;
        },
        hints: [
          "2ⁿ = 2 × 2 × … × 2.",
          "Bir değeri ikiye katlamak: kendisiyle topla.",
        ],
        solution: ["ADD AX, AX", "LOOP iki"],
      };
    },
  },
]);

export const L_LOOP: LessonContent = {
  id: "asm8086.a09-loop",
  topic: "asm8086.A09.loop",
  why: "Bir işi belirli sayıda tekrarlamak programların temel işidir. LOOP, sayacı azaltma ve sınamayı tek komutta birleştirir.",
  use: "Bir işi n kez yapmak, tekrarlı toplama, bir dizinin her öğesini işlemek (dizi erişimi ileride).",
  intro: [
    {
      heading: "LOOP etiket",
      paragraphs: [
        "LOOP önce CX'i 1 azaltır; CX 0 değilse etikete atlar, 0 ise sonraki satıra geçer. Sayaç her zaman CX'tir. LOOP, program aktarım komutu olduğu için bayraklara dokunmaz.",
        "Sayaçlı döngü kalıbı: CX'e tur sayısını koy, gövdenin başına etiket yaz, gövdenin sonuna LOOP etiket yaz. Gövde, CX'in başlangıç değeri kadar çalışır.",
      ],
      table: {
        head: ["Satır", "Görevi"],
        rows: [
          ["MOV CX, 3", "Tur sayısı"],
          ["tekrar:", "Gövdenin başı"],
          ["ADD AX, 2", "Gövde"],
          ["LOOP tekrar", "CX − 1; 0 değilse başa dön"],
        ],
      },
    },
    {
      heading: "Dikkat: CX = 0",
      paragraphs: [
        "CX 0 iken döngüye girilirse gövde bir kez çalışır, LOOP CX'i 0FFFFh yapar ve döngü 65.536 kez döner. Gövdede CX'i değiştirmek de tur sayısını bozar.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "CX = 3 ve AX = 1. Gövdede AX iki katına çıkıyor. Sonda LOOP var. Her tur sonunda AX ve CX nedir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV CX, 3", "MOV AX, 0", "tekrar:", "ADD AX, 2", "LOOP tekrar"],
    init: { CX: 0, AX: 0 },
    show: ["CX", "AX"],
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "CX = 3: gövde 3 kez çalışacak.",
      "AX = 0.",
      "1. tur: AX = 2.",
      "LOOP: CX = 2, sıfır değil, başa döner.",
      "2. tur: AX = 4.",
      "LOOP: CX = 1, başa döner.",
      "3. tur: AX = 6.",
      "LOOP: CX = 0, atlamaz; döngü bitti.",
    ],
    expect: { CX: 0, AX: 6 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Önce gövde, sonra sayaç. Birinci tur (2, 2), ikinci (4, 1), üçüncü (8, 0). Son LOOP geri dönmez. LOOP bayrakları değiştirmez.",
      ],
    },
    {
      heading: "LOOP ile DEC CX + JNZ",
      paragraphs: [
        "LOOP etiket, DEC CX ve JNZ etiket çiftiyle aynı akışı verir; fark, LOOP'un bayraklara dokunmamasıdır. Bu yüzden döngü sonunda bayraklar gövdedeki son aritmetik komuttan kalır.",
        "LOOP kısa bir atlamadır: gövde çok uzunsa (127 bayttan fazla) çevirici hata verir; o zaman DEC CX ile koşullu atlama ve JMP birlikte kullanılır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Döngü",
      en: "loop",
      meaning: "Bir satır grubunun tekrar tekrar çalışması.",
    },
    { tr: "Gövde", en: "loop body", meaning: "Döngüde tekrarlanan satırlar." },
    { tr: "Tur", en: "iteration", meaning: "Gövdenin bir kez çalışması." },
    {
      tr: "Sayaç",
      en: "counter",
      meaning: "Kalan tur sayısını tutan yazmaç (LOOP için CX).",
    },
  ],
  mistakes: [
    {
      mistake: "Gövdenin CX + 1 kez çalıştığını sanmak",
      why: "Sınamanın önce yapıldığı düşünülür.",
      fix: "Azalt-sına-atla sırası: gövde tam CX kez çalışır.",
    },
    {
      mistake: "Gövdede CX'i başka iş için kullanmak",
      why: "CX de bir genel yazmaçtır.",
      fix: "LOOP döngüsünde CX'i yalnız sayaç olarak kullan; gerekirse başka yazmaç seç.",
    },
    {
      mistake: "CX = 0 ile döngüye girmek",
      why: '"0 tur" beklenir.',
      fix: "Döngüden önce JCXZ ile sına (sonraki ders).",
    },
  ],
  realWorld: [
    "Bir yazıcı sürücüsü sayfadaki her satırı bir döngüyle gönderir; satır sayısı sayaca konur.",
  ],
  exercises: [LOOP_EASY, LOOP_MEDIUM, LOOP_HARD],
  sources: [ITER_TEXT, LOOP_FORM, TRANSFER_FLAGS],
};

// ---------------------------------------------------------------------------
// A09.jcxz-loopx
// ---------------------------------------------------------------------------

const JX_EASY = generator("kolay-jcxz-loopx", 1, "Kolay", [
  {
    name: "JCXZ ne için",
    make(r, first) {
      const bank = [
        {
          q: "Döngüden hemen önce JCXZ son satırı neden konur?",
          a: "CX 0 ise döngüyü hiç çalıştırmamak için",
          w: [
            {
              text: "Döngüyü hızlandırmak için",
              why: "JCXZ döngünün içinde değil, önünde bir kez sınar.",
            },
            {
              text: "CX'i sıfırlamak için",
              why: "JCXZ CX'i değiştirmez; yalnız sınar.",
            },
            {
              text: "ZF'yi ayarlamak için",
              why: "JCXZ bayraklara dokunmaz ve onlara bakmaz.",
            },
          ],
        },
        {
          q: "JCXZ hangi koşulda atlar?",
          a: "CX = 0 ise (bayraklara bakmadan)",
          w: [
            { text: "ZF = 1 ise", why: "Bu JZ'dir. JCXZ doğrudan CX'e bakar." },
            { text: "CX 0 değilse", why: "Adındaki Z (zero): CX sıfırsa." },
            {
              text: "CX'i azalttıktan sonra 0 ise",
              why: "JCXZ CX'i azaltmaz.",
            },
          ],
        },
        {
          q: "LOOPNE ara satırı ne zaman ara etiketine atlar?",
          a: "CX azaltıldıktan sonra 0 değilse ve ZF = 0 ise",
          w: [
            {
              text: "Yalnız ZF = 0 ise",
              why: "LOOPNE önce CX'i azaltır; CX 0 olursa ZF ne olursa olsun durur.",
            },
            {
              text: "CX 0 değilse ve ZF = 1 ise",
              why: "Bu LOOPE'dur (eşitken sür).",
            },
            { text: "CX 0 ise", why: "CX 0 olunca tüm LOOP biçimleri durur." },
          ],
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Koşullu döngü komutları",
        prompt: it.q,
        code: [],
        questions: [mcq(r, "a", "Yanıt", it.a, it.w)],
        hints: ["E: eşit (ZF = 1), NE: eşit değil (ZF = 0), CXZ: CX sıfır."],
        solution: [it.a],
      };
    },
  },
  {
    name: "atlar mı",
    make(r, first) {
      const op = first
        ? "LOOPE"
        : pick(r, ["LOOP", "LOOPE", "LOOPNE", "LOOPZ", "LOOPNZ"]);
      const cx = first ? 3 : int(r, 1, 4);
      const zf = first ? 0 : int(r, 0, 1);
      const after = cx - 1;
      const needZ =
        op === "LOOPE" || op === "LOOPZ" ? 1 : op === "LOOP" ? null : 0;
      const jumps = after !== 0 && (needZ === null || zf === needZ);
      return {
        kind: "choice",
        title: "Döngü sürer mi?",
        prompt: `${op} satırından hemen önce CX = ${cx}, ZF = ${zf}. Geri atlar mı?`,
        code: [],
        questions: [
          mcq(r, "a", "Sonuç", jumps ? "Atlar" : "Atlamaz", [
            {
              text: jumps ? "Atlamaz" : "Atlar",
              why: "Önce CX'i 1 azalt; yeni CX 0 ise hiçbir döngü komutu atlamaz. Sonra varsa ZF koşuluna bak (E: ZF = 1, NE: ZF = 0; yalın LOOP ZF'ye bakmaz).",
            },
          ]),
        ],
        hints: ["Önce CX − 1."],
        solution: [
          `CX ${cx} → ${after}. ${after === 0 ? "CX 0: atlamaz." : needZ === null ? "LOOP ZF'ye bakmaz: atlar." : `ZF = ${zf}, gereken ${needZ}: ${jumps ? "atlar" : "atlamaz"}.`}`,
        ],
      };
    },
  },
  {
    name: "hangi komut",
    make(r, first) {
      const bank = [
        {
          q: "Aranan değeri bulunca (karşılaştırma eşit çıkınca) ya da sayaç bitince duran döngü",
          a: "LOOPNE",
          why: "Eşit değilken sürmesi gerekir: ZF = 0.",
        },
        {
          q: "Değerler eşit oldukça süren, ilk farkta ya da sayaç bitince duran döngü",
          a: "LOOPE",
          why: "Eşitken sürmesi gerekir: ZF = 1.",
        },
        {
          q: "Bayraklara bakmadan tam CX kez dönen döngü",
          a: "LOOP",
          why: "Yalnız sayaca bakar.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Doğru döngü komutu",
        prompt: `${it.q} için döngü sonuna hangisi yazılır?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Komut",
            it.a,
            ["LOOP", "LOOPE", "LOOPNE", "JCXZ"]
              .filter((x) => x !== it.a)
              .map((x) => ({
                text: x,
                why:
                  x === "JCXZ"
                    ? "JCXZ döngüyü kapatmaz; CX = 0 ise ileri atlamak içindir."
                    : it.why,
              })),
          ),
        ],
        hints: ["Döngü hangi durumda SÜRMELİ?"],
        solution: [`${it.a}: ${it.why}`],
      };
    },
  },
]);

const JX_MEDIUM = generator("orta-jcxz-loopx", 1, "Orta", [
  {
    name: "korumalı döngü",
    make(r, first) {
      const n = first ? 0 : pick(r, [0, int(r, 1, 6)]);
      const code = [
        `MOV CX, ${n}`,
        "MOV AX, 10",
        "JCXZ son",
        "tekrar:",
        "ADD AX, 5",
        "LOOP tekrar",
        "son:",
      ];
      return {
        kind: "predict",
        title: "JCXZ korumalı döngü",
        prompt: "Program bitince AX kaç olur?",
        code,
        fields: fields(code, {}, ["AX"]),
        traps: [
          {
            values: { AX: n === 0 ? 15 : 10 },
            message:
              n === 0
                ? "CX = 0: JCXZ döngünün tamamını atlar; gövde hiç çalışmaz."
                : "CX 0 değil: JCXZ atlamaz, döngü CX kez döner.",
          },
        ],
        hints: ["JCXZ atlar mı?"],
        solution: [
          `CX = ${n}: ${n === 0 ? "JCXZ son'a atlar, AX = 10." : `döngü ${n} kez döner, AX = 10 + ${n} × 5 = ${10 + 5 * n}.`}`,
        ],
      };
    },
  },
  {
    name: "arama",
    make(r, first) {
      const limit = first ? 5 : int(r, 2, 8);
      const target = first ? 2 : int(r, 1, 10);
      const code = [
        `MOV CX, ${limit}`,
        "MOV AX, 0",
        "ara:",
        "INC AX",
        `CMP AX, ${target}`,
        "LOOPNE ara",
      ];
      return {
        kind: "predict",
        title: "Bulana ya da sayaç bitene kadar",
        prompt: "Döngü bitince AX, CX ve ZF ne olur?",
        code,
        fields: fields(code, {}, ["AX", "CX", "ZF"]),
        traps: [
          {
            values: { CX: 0 },
            message:
              "LOOPNE, karşılaştırma eşit çıkınca (ZF = 1) sayaç bitmeden durur.",
          },
        ],
        hints: [
          "Her turda AX 1 artar.",
          `AX ${target} olduğunda ZF = 1 olur; sayaç ondan önce biter mi?`,
        ],
        solution: [
          ...traceText(code, {}, ["AX", "CX", "ZF"]).slice(-3),
          target <= limit
            ? `AX ${target} olunca bulundu (ZF = 1).`
            : "Sayaç bitti, değer bulunamadı (ZF = 0).",
        ],
      };
    },
  },
  {
    name: "eşitken sür",
    make(r, first) {
      const n = first ? 6 : int(r, 3, 8);
      const step = first ? 2 : pick(r, [2, 4]);
      const breakAt = first ? 3 : int(r, 1, n);
      const code = [
        `MOV CX, ${n}`,
        "MOV AL, 0",
        "MOV BL, 0",
        "kontrol:",
        `ADD AL, ${step}`,
        "INC BL",
        `CMP BL, ${breakAt}`,
        "JNE devam",
        "INC AL",
        "devam:",
        "TEST AL, 1",
        "LOOPE kontrol",
      ];
      return {
        kind: "predict",
        title: "Çift kaldıkça sür",
        prompt: "Döngü bitince BL ve CX kaç olur?",
        code,
        fields: fields(code, {}, ["BL", "CX"]),
        traps: [
          {
            values: { BL: n, CX: 0 },
            message:
              "LOOPE, TEST sonucu 0 olmadığında (sayı tek, ZF = 0) sayaç bitmeden durur.",
          },
        ],
        hints: [
          `AL her turda ${step} artar ve çift kalır; ${breakAt}. turda bir de 1 eklenir.`,
          "LOOPE ZF = 1 (çift) iken sürer.",
        ],
        solution: [
          ...traceText(code, {}, ["AL", "BL", "CX"]).slice(-2),
          breakAt < n
            ? `${breakAt}. turda AL tek oldu: döngü durdu.`
            : "Son turda AL tek oldu ama sayaç da bitti.",
        ],
      };
    },
  },
]);

const JX_HARD = generator("zor-jcxz-loopx", 1, "Zor", [
  {
    name: "koruma ekle",
    make(r, first) {
      const c0 = first ? 0 : int(r, 0, 9);
      const k = first ? 5 : int(r, 2, 9);
      return {
        kind: "write",
        title: "Boş listeye koruma",
        prompt:
          "CX işlenecek öğe sayısı; 0 olabilir. CX = 0 iken döngü hiç çalışmamalı. Boş satıra korumayı yaz.",
        init: { CX: c0 },
        code: [
          "MOV AX, 0",
          "",
          "tekrar:",
          `ADD AX, ${k}`,
          "LOOP tekrar",
          "son:",
        ],
        blanks: [1],
        answer: ["JCXZ son"],
        allowed: ["JCXZ", "JZ", "JE", "JNZ", "JMP", "CMP"],
        tests: [...new Set([c0, 0, 3, 1])].map((c) => ({
          init: { CX: c },
          expect: { AX: k * c },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^J(Z|E) /.test(t))
            return "JZ/JE ZF'ye bakar; ZF burada CX hakkında bilgi taşımıyor. Doğrudan CX'i sınayan atlama var.";
          if (t.startsWith("JMP")) return "JMP döngüyü her zaman atlar.";
          if (t === "" || t.startsWith("CMP"))
            return "CX = 0 iken LOOP CX'i önce 0FFFFh yapar ve döngü 65.536 kez döner. Döngüden önce CX = 0 ise atla.";
          return null;
        },
        hints: [
          "CX = 0 iken son etiketine atlamalısın.",
          "Bayraklara değil, doğrudan CX'e bakan atlama.",
        ],
        solution: [
          "JCXZ son",
          "Önce CX sıfır mı diye bak. Sıfırsa gövdeyi atla. Aksi halde CX değişmeden ilk tura girer.",
        ],
      };
    },
  },
  {
    name: "aramayı kapat",
    make(r, first) {
      const cases: [number, number][] = [
        [10, 4],
        [3, 7],
        [5, 1],
      ];
      if (!first) cases.unshift([int(r, 1, 12), int(r, 1, 12)]);
      const [c0, b0] = cases[0] as [number, number];
      return {
        kind: "write",
        title: "Bulunca dur",
        prompt:
          "AX 1'den başlayarak artıyor; BX'e eşit olunca ya da CX tur bitince döngü durmalı. Boş satıra döngü komutunu yaz.",
        init: { CX: c0, BX: b0 },
        code: ["MOV AX, 0", "ara:", "INC AX", "CMP AX, BX", ""],
        blanks: [4],
        answer: ["LOOPNE ara"],
        allowed: LOOP_OPS,
        tests: cases.map(([c, b]) => ({
          init: { CX: c, BX: b },
          expect: { AX: Math.min(c, b) },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^LOOP(E|Z) /.test(t))
            return "LOOPE eşitken sürer; burada eşit OLMADIKÇA sürmeli.";
          if (/^LOOP /.test(t))
            return "Yalın LOOP karşılaştırmaya bakmaz; değer bulunsa da sürer.";
          return null;
        },
        hints: ["Döngü hangi durumda sürmeli: eşitken mi, eşit değilken mi?"],
        solution: ["LOOPNE ara"],
      };
    },
  },
  {
    name: "korumalı toplam",
    make(r, first) {
      const cases: [number, number][] = [
        [0, 7],
        [4, 3],
        [1, 100],
      ];
      const c0 = first ? 4 : int(r, 0, 9);
      const b0 = first ? 3 : int(r, 1, 50);
      cases.unshift([c0, b0]);
      return {
        kind: "write",
        title: "Korumalı çarpım",
        prompt:
          "AX = CX × BX olsun; CX 0 olabilir. Boş iki satıra korumayı ve döngü komutunu yaz.",
        init: { CX: c0, BX: b0 },
        code: ["MOV AX, 0", "", "tekrar:", "ADD AX, BX", "", "son:"],
        blanks: [1, 4],
        answer: ["JCXZ son", "LOOP tekrar"],
        allowed: LOOP_OPS,
        tests: cases.map(([c, b]) => ({
          init: { CX: c, BX: b },
          expect: { AX: (c * b) & 0xffff },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] !== "JCXZ SON" && !(t[0] ?? "").startsWith("JCXZ"))
            return "CX = 0 iken döngü 65.536 kez döner; döngüden önce CX'i sına.";
          if (!(t[1] ?? "").startsWith("LOOP"))
            return "Döngüyü sayaçla kapatan komut gerekir.";
          return null;
        },
        hints: ["Önce koruma, sonda döngü komutu."],
        solution: ["JCXZ son", "LOOP tekrar"],
      };
    },
  },
]);

export const L_JCXZ: LessonContent = {
  id: "asm8086.a09-jcxz-loopx",
  topic: "asm8086.A09.jcxz-loopx",
  why: "Gerçek döngüler bazen hiç çalışmamalı (boş liste), bazen de sayaç bitmeden durmalı (aranan bulundu). JCXZ ve LOOPE/LOOPNE bu iki durumu çözer.",
  use: "Boş bir listeyi atlamak, bir değeri aramak, iki dizinin eşit kalan kısmını saymak.",
  intro: [
    {
      heading: "JCXZ etiket",
      paragraphs: [
        "JCXZ (jump if CX zero) CX 0 ise atlar. Bayraklara bakmaz, CX'i değiştirmez. Döngünün hemen önüne JCXZ son konarak CX = 0 iken 65.536 turluk kaza önlenir.",
      ],
    },
    {
      heading: "LOOPE ve LOOPNE",
      paragraphs: [
        'LOOPE (LOOPZ ile aynı) CX\'i azaltır; CX 0 değilse VE ZF = 1 ise atlar: "eşit oldukça sür". LOOPNE (LOOPNZ) CX 0 değilse VE ZF = 0 ise atlar: "eşit olmadıkça sür", yani bulunca dur. Döngü bitince ZF\'ye bakarak neden durduğu anlaşılır.',
      ],
      table: {
        head: ["Komut", "Atlama koşulu (CX azaltıldıktan sonra)"],
        rows: [
          ["LOOP", "CX ≠ 0"],
          ["LOOPE / LOOPZ", "CX ≠ 0 ve ZF = 1"],
          ["LOOPNE / LOOPNZ", "CX ≠ 0 ve ZF = 0"],
          ["JCXZ", "CX = 0 (azaltma yok)"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "CX = 4. Aranan değer ikinci karşılaştırmada bulundu. Her CMP sonrasında LOOPNE varsa çıkışta CX nedir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV CX, 5",
      "MOV AX, 0",
      "ara:",
      "INC AX",
      "CMP AX, 2",
      "LOOPNE ara",
    ],
    init: { CX: 0, AX: 0, ZF: 0 },
    show: ["CX", "AX", "ZF"],
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "En çok 5 tur.",
      "AX = 0.",
      "1. tur: AX = 1.",
      "1 ≠ 2: ZF = 0.",
      "LOOPNE: CX = 4, ZF = 0, başa döner.",
      "2. tur: AX = 2.",
      "2 = 2: ZF = 1.",
      "LOOPNE: CX = 3 ama ZF = 1, atlamaz. Aranan bulundu; sayaç bitmeden durdu.",
    ],
    expect: { CX: 3, AX: 2, ZF: 1 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "İlk eşitsizlikte ZF = 0, CX 3 olur ve dönülür. İkinci karşılaştırmada ZF = 1. LOOPNE önce CX’i 2’ye indirir, sonra eşitlik yüzünden durur. JCXZ sayacı azaltmadan sınar.",
      ],
    },
    {
      heading: "Neden durdu?",
      paragraphs: [
        "LOOPNE döngüsünden sonra ZF = 1 ise aranan bulunmuştur; ZF = 0 ise sayaç bitmiştir. LOOP komutları bayraklara dokunmadığı için ZF, gövdedeki son karşılaştırmadan kalır.",
        "Bu komutlar en çok dizi komutlarıyla (ileride, Dizi komutları modülü) ve bellekteki dizilerle birlikte kullanılır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Boş döngü koruması",
      en: "zero-count guard",
      meaning: "Sayaç 0 iken döngüyü atlamak.",
    },
    {
      tr: "Koşullu döngü",
      en: "conditional loop",
      meaning: "Sayaç ve bir bayrak koşulu birlikte sınanır.",
    },
  ],
  mistakes: [
    {
      mistake: "JCXZ yerine JZ yazmak",
      why: 'İkisi de "sıfırsa atla" gibi okunur.',
      fix: "JZ ZF'ye, JCXZ doğrudan CX'e bakar.",
    },
    {
      mistake: "Arama döngüsünde LOOPE kullanmak",
      why: '"Eşit olunca dur" ile "eşitken sür" karıştırılır.',
      fix: "Bulunca durmak için LOOPNE.",
    },
    {
      mistake: "Döngü sonrası CX'e bakarak bulunup bulunmadığına karar vermek",
      why: "Son turda bulunursa CX de 0 olabilir.",
      fix: "ZF'ye bak: aranan bulunduysa CMP onu 1 yapmıştır. LOOP komutları bayrakları değiştirmez.",
    },
  ],
  realWorld: [
    "Bir klavye sürücüsü tampondaki tuşları işler; tampon boşsa (sayaç 0) döngüye hiç girilmez.",
  ],
  exercises: [JX_EASY, JX_MEDIUM, JX_HARD],
  sources: [ITER_TEXT, LOOP_FORM, TRANSFER_FLAGS],
};

// ---------------------------------------------------------------------------
// A09.dongu-kaliplari
// ---------------------------------------------------------------------------

const DK_EASY = generator("kolay-dongu-kalip", 1, "Kolay", [
  {
    name: "en az bir kez",
    make(r, first) {
      const bank = [
        {
          q: "Koşulu döngünün SONUNDA sınanan döngü için hangisi doğrudur?",
          a: "Gövde en az bir kez çalışır",
          w: [
            {
              text: "Gövde hiç çalışmayabilir",
              why: "Sınama gövdeden sonra geldiği için ilk tur her zaman çalışır.",
            },
            {
              text: "Gövde her zaman sonsuza dek döner",
              why: "Koşul yanlış olunca döngüden çıkılır.",
            },
            {
              text: "Sayaç olarak CX gerekir",
              why: "Koşul herhangi bir karşılaştırma olabilir.",
            },
          ],
        },
        {
          q: "Koşulu döngünün BAŞINDA sınanan döngü için hangisi doğrudur?",
          a: "Koşul baştan yanlışsa gövde hiç çalışmaz",
          w: [
            {
              text: "Gövde en az bir kez çalışır",
              why: "İlk sınama gövdeden önce yapılır; yanlışsa döngü atlanır.",
            },
            {
              text: "Geri atlama gerekmez",
              why: "Gövdeden sonra başa (sınamaya) dönen bir JMP gerekir.",
            },
            {
              text: "Yalnız LOOP ile kurulabilir",
              why: "CMP, koşullu atlama ve JMP ile kurulur.",
            },
          ],
        },
        {
          q: "Başta sınanan döngüde gövdenin sonundaki JMP nereye gider?",
          a: "Koşulu sınayan satıra (döngü başına)",
          w: [
            {
              text: "Döngü sonuna",
              why: "Döngü sonuna giden, koşul yanlışken atlayan koşullu atlamadır.",
            },
            {
              text: "Gövdenin ilk satırına",
              why: "Koşul her turda yeniden sınanmalı; sınamanın üstünden geçilmez.",
            },
            { text: "Programın başına", why: "Yalnız döngü tekrarlanır." },
          ],
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Döngü kalıpları",
        prompt: it.q,
        code: [],
        questions: [mcq(r, "a", "Yanıt", it.a, it.w)],
        hints: ["Sınama gövdeden önce mi sonra mı?"],
        solution: [it.a],
      };
    },
  },
  {
    name: "sonsuz döngü",
    make(r, first) {
      const v = first ? "AX" : pick(r, ["AX", "BX", "DX"]);
      return {
        kind: "choice",
        title: "Neden bitmiyor?",
        prompt: "Bu döngü neden hiç bitmez?",
        code: ["bas:", `CMP ${v}, 10`, "JAE son", "INC CX", "JMP bas", "son:"],
        questions: [
          mcq(r, "a", "Neden", `Gövde ${v}'i hiç değiştirmiyor`, [
            {
              text: "JMP yanlış etikete gidiyor",
              why: "JMP doğru yere, sınamaya dönüyor; sorun koşulun hiç değişmemesi.",
            },
            {
              text: "JAE yerine JA olmalı",
              why: `Hangi atlama seçilirse seçilsin ${v} değişmedikçe sonuç aynıdır.`,
            },
            {
              text: "CX sayaç olmalı ama LOOP yok",
              why: "Bu bir koşul döngüsü; sorun koşuldaki değerin sabit kalması.",
            },
          ]),
        ],
        hints: ["Koşulda hangi yazmaç var? Gövde onu değiştiriyor mu?"],
        solution: [
          `Koşul ${ek(v, "e")} bağlı ama gövde yalnız CX'i artırıyor: ${v} < 10 ise döngü sonsuza kadar döner.`,
        ],
      };
    },
  },
  {
    name: "kalıbı seç",
    make(r, first) {
      const bank = [
        {
          s: "Dosyadan satır oku, satır kalmayınca dur (dosya boş olabilir).",
          a: "Başta sınanan döngü",
        },
        {
          s: "Kullanıcıdan bir tuş iste; geçersizse yeniden iste.",
          a: "Sonda sınanan döngü",
        },
        { s: "Bir ışığı tam 8 kez yakıp söndür.", a: "Sayaçlı döngü (LOOP)" },
      ];
      const it = choose(r, first, bank);
      const all = [
        "Başta sınanan döngü",
        "Sonda sınanan döngü",
        "Sayaçlı döngü (LOOP)",
      ];
      const why: Record<string, string> = {
        "Başta sınanan döngü":
          "Tur sayısı baştan belli değil ve hiç çalışmama durumu var mı? Ona bak.",
        "Sonda sınanan döngü": "İş en az bir kez yapılmalı mı? Ona bak.",
        "Sayaçlı döngü (LOOP)": "Tur sayısı baştan belli mi? Ona bak.",
      };
      return {
        kind: "choice",
        title: "Hangi döngü?",
        prompt: it.s,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Kalıp",
            it.a,
            all
              .filter((x) => x !== it.a)
              .map((x) => ({ text: x, why: why[it.a] as string })),
          ),
        ],
        hints: ["Tur sayısı belli mi? En az bir kez mi?"],
        solution: [it.a],
      };
    },
  },
]);

const DK_MEDIUM = generator("orta-dongu-izle", 1, "Orta", [
  {
    name: "başta sınanan",
    make(r, first) {
      const start = first ? 3 : int(r, 1, 40);
      const lim = first ? 20 : int(r, 10, 200);
      const code = [
        `MOV AX, ${start}`,
        "MOV CX, 0",
        "bas:",
        `CMP AX, ${lim}`,
        "JAE son",
        "ADD AX, AX",
        "INC CX",
        "JMP bas",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Sınır aşılana kadar katla",
        prompt: "Program bitince AX ve CX (tur sayısı) kaç olur?",
        code,
        fields: fields(code, {}, ["AX", "CX"]),
        traps: [],
        hints: [
          `AX, ${lim} sınırına ulaşana ya da onu geçene kadar ikiye katlanır.`,
        ],
        solution: traceText(code, {}, ["AX", "CX"]).filter(
          (_, i, a) => i % 5 === 0 || i === a.length - 1,
        ),
      };
    },
  },
  {
    name: "sonda sınanan",
    make(r, first) {
      const start = first ? 50 : pick(r, [int(r, 30, 90), int(r, 1, 9)]);
      const code = [
        `MOV AX, ${start}`,
        "MOV BX, 0",
        "tekrar:",
        "ADD AX, 10",
        "INC BX",
        "CMP AX, 25",
        "JB tekrar",
      ];
      return {
        kind: "predict",
        title: "En az bir kez",
        prompt: "Program bitince AX ve BX kaç olur?",
        code,
        fields: fields(code, {}, ["AX", "BX"]),
        traps: [
          {
            values: { BX: 0, AX: start },
            message: "Sınama gövdeden sonra: gövde en az bir kez çalışır.",
          },
        ],
        hints: ["İlk tur sınamadan önce yapılır."],
        solution: traceText(code, {}, ["AX", "BX"]),
      };
    },
  },
  {
    name: "yukarı sayan",
    make(r, first) {
      const n = first ? 4 : int(r, 2, 9);
      const code = [
        "MOV BX, 0",
        "MOV AX, 0",
        "bas:",
        `CMP BX, ${n}`,
        "JAE son",
        "ADD AX, BX",
        "INC BX",
        "JMP bas",
        "son:",
      ];
      return {
        kind: "predict",
        title: "0'dan n'ye",
        prompt: "Program bitince AX ve BX kaç olur?",
        code,
        fields: fields(code, {}, ["AX", "BX"]),
        traps: [
          {
            values: { AX: (n * (n + 1)) / 2 },
            message: `BX = ${n} olunca sınama döngüden çıkar; ${n} eklenmez.`,
          },
        ],
        hints: [`BX sırayla 0, 1, …, ${n - 1} değerleriyle gövdeye girer.`],
        solution: [
          `AX = 0 + 1 + … + ${n - 1} = ${(n * (n - 1)) / 2}; BX = ${n}.`,
        ],
      };
    },
  },
]);

const DK_HARD = generator("zor-dongu-yaz", 1, "Zor", [
  {
    name: "çıkış koşulu",
    make(r, first) {
      const cases: [number, number][] = [
        [5, 32],
        [12, 32],
        [40, 32],
        [0, 1],
        [31, 32],
      ];
      const a0 = first ? 5 : int(r, 0, 60);
      const b0 = first ? 32 : int(r, 1, 60);
      cases.unshift([a0, b0]);
      return {
        kind: "write",
        title: "Başta sınanan döngü",
        prompt:
          "AX < BX (işaretsiz) olduğu sürece AX'e 10 ekle. Boş satıra döngüden çıkan atlamayı yaz.",
        init: { AX: a0, BX: b0 },
        code: ["bas:", "CMP AX, BX", "", "ADD AX, 10", "JMP bas", "son:"],
        blanks: [2],
        answer: ["JAE son"],
        allowed: [
          "JA",
          "JAE",
          "JB",
          "JBE",
          "JE",
          "JNE",
          "JG",
          "JGE",
          "JL",
          "JLE",
          "JNB",
          "JNC",
          "JC",
        ],
        tests: cases.map(([a, b]) => {
          let x = a;
          while (x < b) x += 10;
          return { init: { AX: a, BX: b }, expect: { AX: x } };
        }),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^JB /.test(t))
            return "Bu, koşul doğruyken (AX < BX) döngüden çıkar; çıkış koşulu bunun tersidir.";
          if (/^JA /.test(t))
            return "AX = BX olduğunda da çıkılmalı: eşitliği de kapsayan atlama gerekir.";
          return null;
        },
        hints: ["Döngü AX < BX iken sürer; çıkış koşulu bunun tersi: AX ≥ BX."],
        solution: ["JAE son"],
      };
    },
  },
  {
    name: "sonda sınama",
    make(r, first) {
      const cases: [number, number][] = [
        [3, 50],
        [60, 50],
        [1, 2],
        [49, 50],
      ];
      const a0 = first ? 3 : int(r, 1, 40);
      const b0 = first ? 50 : int(r, 2, 200);
      cases.unshift([a0, b0]);
      return {
        kind: "write",
        title: "Sonda sınanan döngü",
        prompt:
          "AX'i ikiye katla; AX hâlâ BX'ten küçükse (işaretsiz) yeniden katla. En az bir kez katlanmalı. Boş satıra geri atlamayı yaz.",
        init: { AX: a0, BX: b0 },
        code: ["tekrar:", "ADD AX, AX", "CMP AX, BX", ""],
        blanks: [3],
        answer: ["JB tekrar"],
        allowed: [
          "JA",
          "JAE",
          "JB",
          "JBE",
          "JE",
          "JNE",
          "JG",
          "JGE",
          "JL",
          "JLE",
          "JC",
          "JNAE",
        ],
        tests: cases.map(([a, b]) => {
          let x = a * 2;
          while (x < b) x *= 2;
          return { init: { AX: a, BX: b }, expect: { AX: x } };
        }),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^JAE /.test(t))
            return "Geri atlama, döngünün SÜRMESİ gereken durumda yapılır: AX < BX.";
          if (/^J(L|G) /.test(t)) return "Sayılar işaretsiz: A/B ailesi.";
          return null;
        },
        hints: [
          "Sonda sınanan döngüde koşullu atlama geriye, başa gider.",
          "Hangi durumda yeniden katlanmalı?",
        ],
        solution: ["JB tekrar"],
      };
    },
  },
  {
    name: "DX sayaçlı",
    make(r, first) {
      const cases: [number, number][] = [
        [3, 7],
        [1, 50],
        [5, 0],
      ];
      const d0 = first ? 3 : int(r, 1, 9);
      const b0 = first ? 7 : int(r, 0, 60);
      cases.unshift([d0, b0]);
      return {
        kind: "write",
        title: "LOOP'suz sayaçlı döngü",
        prompt:
          "CX başka iş için kullanılıyor. AX = DX × BX olsun (DX en az 1); sayaç olarak DX'i kullan. Boş iki satırı yaz.",
        init: { DX: d0, BX: b0, CX: 1234 },
        code: ["MOV AX, 0", "tekrar:", "ADD AX, BX", "", ""],
        blanks: [3, 4],
        answer: ["DEC DX", "JNZ tekrar"],
        allowed: ["DEC", "SUB", "JNZ", "JNE", "JZ", "JE", "LOOP", "JMP", "CMP"],
        tests: cases.map(([d, b]) => ({
          init: { DX: d, BX: b, CX: 1234 },
          expect: { AX: (d * b) & 0xffff, CX: 1234 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => l.startsWith("LOOP")))
            return "LOOP her zaman CX'i sayar; burada sayaç DX olmalı ve CX korunmalı.";
          if (/^J(Z|E) /.test(t[1] ?? ""))
            return "Geri atlama döngü SÜRERKEN yapılır: DX henüz 0 değilken.";
          return null;
        },
        hints: [
          "LOOP'un iki işini ayrı yap: azalt, sıfır değilse geri atla.",
          "DEC ZF'yi ayarlar.",
        ],
        solution: ["DEC DX", "JNZ tekrar"],
      };
    },
  },
]);

export const L_DONGU: LessonContent = {
  id: "asm8086.a09-dongu-kaliplari",
  topic: "asm8086.A09.dongu-kaliplari",
  why: 'Her döngü sayaçlı değildir: "sınır aşılana kadar", "geçerli tuş gelene kadar" gibi döngüler karşılaştırma ve atlamalarla kurulur. Doğru kalıp, döngünün hiç çalışmaması ya da en az bir kez çalışması gibi durumları doğru ele alır.',
  use: "Bir değer sınırı aşana kadar işlem yapmak, kullanıcıdan geçerli giriş beklemek, CX meşgulken başka yazmaçla saymak.",
  intro: [
    {
      heading: "Başta sınanan döngü",
      paragraphs: [
        "Önce koşul sınanır; koşul yanlışsa döngüden çıkılır. Gövdenin sonunda JMP ile sınamaya dönülür. Koşul baştan yanlışsa gövde hiç çalışmaz.",
      ],
      table: {
        head: ["Satır", "Görevi"],
        rows: [
          ["bas:", "Döngü başı"],
          ["CMP AX, 30", "Koşulu sor"],
          ["JAE son", "Koşul yanlışsa (AX ≥ 30) çık"],
          ["ADD AX, AX", "Gövde"],
          ["JMP bas", "Sınamaya dön"],
          ["son:", "Döngü sonu"],
        ],
      },
    },
    {
      heading: "Sonda sınanan ve sayaçlı döngü",
      paragraphs: [
        "Sonda sınanan döngüde önce gövde çalışır, sonra koşul sınanır; koşul doğruysa geri atlanır. Gövde en az bir kez çalışır.",
        "Sayaçlı döngü LOOP ile ya da başka bir yazmaçla (DEC sayaç + JNZ) kurulur. Gövde, döngü koşulunu etkileyen değeri değiştirmezse döngü hiç bitmez.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AX = 30, sınır da 30. AX sınırdan küçükken çalışan döngüde sınama başta ve sonda yapılırsa ne değişir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, 10",
      "bas:",
      "CMP AX, 30",
      "JAE son",
      "ADD AX, AX",
      "JMP bas",
      "son:",
    ],
    init: { AX: 0, CF: 0 },
    show: ["AX", "CF"],
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AX = 10.",
      "10 − 30: ödünç var, CF = 1 (AX küçük).",
      "JAE: CF = 1, çıkmaz.",
      "Gövde: AX = 20.",
      "JMP: sınamaya döner.",
      "20 − 30: CF = 1.",
      "JAE: çıkmaz.",
      "Gövde: AX = 40.",
      "JMP: sınamaya döner.",
      "40 − 30: CF = 0 (AX ≥ 30).",
      "JAE: çıkar. Döngü bitti.",
    ],
    expect: { AX: 40, CF: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Başta CMP ve işaretsiz JAE ile eşitliği görür, gövdeye girmezsin. Sonda sınarsan gövde bir kez çalışmıştır. Sıfır tekrar mümkünse önce koşulu denetle.",
      ],
    },
    {
      heading: "İsteğe bağlı: yüksek seviyeli dillerdeki karşılığı",
      paragraphs: [
        "Birçok yüksek seviyeli dilde başta sınanan döngü while, sonda sınanan döngü do … while, sayaçlı döngü for biçiminde yazılır. Derleyiciler bunları bu dersteki karşılaştırma ve atlama dizilerine çevirir. Bu bilgi dersin geri kalanı için gerekli değildir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Başta sınanan döngü",
      en: "pre-test loop (while)",
      meaning: "Koşul gövdeden önce sınanır.",
    },
    {
      tr: "Sonda sınanan döngü",
      en: "post-test loop (do–while)",
      meaning: "Koşul gövdeden sonra sınanır; en az bir tur.",
    },
    {
      tr: "Sonsuz döngü",
      en: "infinite loop",
      meaning: "Çıkış koşulu hiç gerçekleşmeyen döngü.",
    },
  ],
  mistakes: [
    {
      mistake: "Çıkış atlamasını döngü koşuluyla aynı yazmak",
      why: '"AX < 30 iken" doğrudan JB\'ye çevrilir.',
      fix: "Başta sınanan döngüde çıkış, koşulun tersiyle yapılır (JAE).",
    },
    {
      mistake: "Koşuldaki değeri gövdede değiştirmemek",
      why: "Gövde başka işe odaklanır.",
      fix: "Her tur koşulu sonuca biraz yaklaştırmalı.",
    },
    {
      mistake:
        "En az bir kez çalışması gereken işi başta sınanan döngüyle yazmak",
      why: "Kalıplar karıştırılır.",
      fix: "En az bir tur gerekiyorsa sınamayı sona koy.",
    },
  ],
  realWorld: [
    'Bir oyun, oyuncu "çık" diyene kadar döner: her turda en az bir kare çizildiği için sonda sınanan döngüdür.',
  ],
  exercises: [DK_EASY, DK_MEDIUM, DK_HARD],
  sources: [COND_TEXT, ITER_TEXT, TRANSFER_FLAGS],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_LOOP.id]: L_LOOP,
  [L_JCXZ.id]: L_JCXZ,
  [L_DONGU.id]: L_DONGU,
};
