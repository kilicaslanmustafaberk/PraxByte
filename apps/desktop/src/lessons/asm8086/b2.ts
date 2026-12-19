/** Birleşik uygulama: karar ve döngü (CMP, TEST, koşullu atlamalar, LOOP ailesi, döngü kalıpları). */
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import { choose, ek, fields, intel, mcq, traceText } from "./common.ts";

const ALLOWED = [
  "MOV",
  "ADD",
  "SUB",
  "INC",
  "DEC",
  "NEG",
  "CMP",
  "TEST",
  "JMP",
  "JE",
  "JNE",
  "JZ",
  "JNZ",
  "JA",
  "JAE",
  "JB",
  "JBE",
  "JG",
  "JGE",
  "JL",
  "JLE",
  "JC",
  "JNC",
  "JS",
  "JNS",
  "LOOP",
  "LOOPE",
  "LOOPNE",
  "LOOPZ",
  "LOOPNZ",
  "JCXZ",
];

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

const B2_EASY = generator("birlesik-kd-izle", 1, "Kolay", [
  {
    name: "döngüde karar",
    make(r, first) {
      const n = first ? 5 : int(r, 3, 9);
      const k = first ? 3 : int(r, 1, n - 1);
      const code = [
        `MOV CX, ${n}`,
        "MOV AX, 0",
        "tekrar:",
        `CMP CX, ${k}`,
        "JBE kucuk",
        "ADD AX, 10",
        "JMP devam",
        "kucuk:",
        "INC AX",
        "devam:",
        "LOOP tekrar",
      ];
      const big = n - k;
      return {
        kind: "predict",
        title: "Her turda bir karar",
        prompt: "Döngü bitince AX kaç olur?",
        code,
        fields: fields(code, {}, ["AX"]),
        traps: [
          {
            values: { AX: (big + 1) * 10 + (k - 1) },
            message: `CX = ${k} turunda JBE atlar (eşit de küçük sayılır).`,
          },
          {
            values: { AX: n * 10 },
            message:
              "JMP devam olmasa da olsa da her turda yalnız bir dal çalışır; CX küçükken INC AX dalı seçilir.",
          },
        ],
        hints: [
          `CX turlarda ${n}, ${n - 1}, …, 1 olur.`,
          `CX > ${k} ise 10, değilse 1 eklenir.`,
        ],
        solution: [
          `${big} turda CX > ${k}: ${big} × 10 = ${big * 10}; ${k} turda 1: toplam ${big * 10 + k}.`,
        ],
      };
    },
  },
  {
    name: "tekleri say",
    make(r, first) {
      const n = first ? 7 : int(r, 2, 15);
      const code = [
        `MOV CX, ${n}`,
        "MOV BX, 0",
        "say:",
        "TEST CX, 1",
        "JZ cift",
        "INC BX",
        "cift:",
        "LOOP say",
      ];
      return {
        kind: "predict",
        title: "Kaç tek sayı?",
        prompt: "Döngü bitince BX kaç olur?",
        code,
        fields: fields(code, {}, ["BX"]),
        traps: [
          {
            values: { BX: Math.floor(n / 2) },
            message:
              "JZ çift sayıda (bit 0 = 0) atlar; INC BX tek sayılarda çalışır.",
          },
        ],
        hints: [
          `CX sırayla ${n}, …, 1 değerlerini alır.`,
          "TEST CX, 1 sonrası ZF = 1 ise CX çifttir.",
        ],
        solution: [
          `1–${n} arasında ${Math.ceil(n / 2)} tek sayı var: BX = ${Math.ceil(n / 2)}.`,
        ],
      };
    },
  },
  {
    name: "hata bul",
    make(r, first) {
      const bank = [
        {
          code: [
            "MOV CX, 5",
            "tekrar:",
            "CMP AX, 0",
            "JE bitti",
            "DEC AX",
            "bitti:",
            "LOOP tekrar",
          ],
          q: 'Programcı "AX 0 olunca döngüden çık" istiyor. Hata nerede?',
          a: "bitti etiketi LOOP'tan önce; JE döngüden çıkmıyor",
          w: [
            "JE yerine JNE olmalı",
            "DEC AX yerine INC AX olmalı",
            "CMP AX, 0 gereksiz",
          ],
          why: "JE'nin hedefi döngünün içinde kalıyor; çıkmak için etiket LOOP satırından sonra olmalı.",
        },
        {
          code: [
            "MOV CX, 4",
            "tekrar:",
            "CMP AX, 3",
            "JB kucuk",
            "MOV CX, 0",
            "kucuk:",
            "INC AX",
            "LOOP tekrar",
          ],
          q: '"AX 3 ya da büyükse döngüyü bitir" niyetiyle MOV CX, 0 yazılmış. Ne olur?',
          a: "LOOP CX'i 0FFFFh yapar; döngü bitmez, uzar",
          w: ["Döngü hemen biter", "LOOP hata verir", "AX sıfırlanır"],
          why: "LOOP önce azaltır: 0 − 1 = 0FFFFh, sıfır değil. Çıkmak için döngü sonrasına JMP gerekir.",
        },
        {
          code: [
            "MOV CX, 10",
            "tekrar:",
            "CMP AX, BX",
            "JE bulundu",
            "INC AX",
            "LOOP tekrar",
            "bulundu:",
          ],
          q: "Döngü bitince AX = BX ise ne anlaşılır?",
          a: "Bulunmuş olabilir ya da son turda eşitlenmiş olabilir; ZF'ye bakmak gerekir",
          w: [
            "Kesinlikle JE ile çıkılmıştır",
            "Kesinlikle sayaç bitmiştir",
            "CX her zaman 0'dır",
          ],
          why: "Son turda INC AX ile eşitlik oluşursa LOOP biter ama CMP yapılmamıştır; hangi yoldan çıkıldığını sonucu sınayarak anla.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Karar + döngü hatası",
        prompt: it.q,
        code: it.code,
        badCode: true,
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
          "Atlamanın hedefi döngünün içinde mi dışında mı?",
          "LOOP önce azaltır.",
        ],
        solution: [it.a, it.why],
      };
    },
  },
]);

const B2_MEDIUM = generator("birlesik-kd-orta", 1, "Orta", [
  {
    name: "çıkararak bölme",
    make(r, first) {
      const b = first ? 7 : int(r, 2, 12);
      const a = first ? 30 : int(r, 0, 120);
      const code = [
        `MOV AX, ${a}`,
        "MOV BX, 0",
        "bol:",
        `CMP AX, ${b}`,
        "JB bitti",
        `SUB AX, ${b}`,
        "INC BX",
        "JMP bol",
        "bitti:",
      ];
      return {
        kind: "predict",
        title: "Çıkara çıkara böl",
        prompt: "Program bitince BX (bölüm) ve AX (kalan) kaç olur?",
        code,
        fields: fields(code, {}, ["BX", "AX"]),
        traps: [
          {
            values: { BX: Math.floor(a / b) + 1 },
            message: `AX < ${b} olunca döngüden çıkılır; bir kez daha çıkarılmaz.`,
          },
        ],
        hints: [`AX'ten ${b} çıkarılabildikçe çıkar ve say.`],
        solution: [
          `${a} = ${Math.floor(a / b)} × ${b} + ${a % b}: BX = ${Math.floor(a / b)}, AX = ${a % b}.`,
        ],
      };
    },
  },
  {
    name: "çiftleri topla",
    make(r, first) {
      const n = first ? 6 : int(r, 2, 14);
      const code = [
        `MOV CX, ${n}`,
        "MOV AX, 0",
        "topla:",
        "TEST CX, 1",
        "JNZ atla",
        "ADD AX, CX",
        "atla:",
        "LOOP topla",
      ];
      let s = 0;
      for (let i = 2; i <= n; i += 2) s += i;
      return {
        kind: "predict",
        title: "Yalnız çiftler",
        prompt: "Döngü bitince AX kaç olur?",
        code,
        fields: fields(code, {}, ["AX"]),
        traps: [
          {
            values: { AX: (n * (n + 1)) / 2 - s },
            message:
              "JNZ tek sayılarda atlar; ADD yalnız çift sayılarda çalışır.",
          },
        ],
        hints: ["Tek sayılarda TEST sonucu 0 değildir (ZF = 0)."],
        solution: [`2 + 4 + … ≤ ${n} = ${s}.`],
      };
    },
  },
  {
    name: "bulunca dur",
    make(r, first) {
      const step = first ? 3 : int(r, 2, 9);
      const target = first
        ? 12
        : pick(r, [step * int(r, 1, 5), step * int(r, 1, 5) + 1]);
      const n = first ? 6 : int(r, 3, 8);
      const code = [
        `MOV CX, ${n}`,
        "MOV AX, 0",
        "ara:",
        `ADD AX, ${step}`,
        `CMP AX, ${target}`,
        "LOOPNE ara",
        "JE bulundu",
        "MOV DX, 0",
        "JMP son",
        "bulundu:",
        "MOV DX, 1",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Bulundu mu?",
        prompt: "Program bitince AX ve DX (1: bulundu, 0: bulunmadı) kaç olur?",
        code,
        fields: fields(code, {}, ["AX", "DX"]),
        traps: [],
        hints: [
          `AX her turda ${step} artar; ${target} değerine tam olarak denk geliyor mu ve ${n} tur yetiyor mu?`,
          "LOOPNE bayraklara dokunmaz: JE, son CMP'nin sonucuna bakar.",
        ],
        solution: traceText(code, {}, ["AX", "CX", "DX"]).slice(-4),
      };
    },
  },
]);

const B2_HARD = generator("birlesik-kd-yaz", 1, "Zor", [
  {
    name: "bölme yaz",
    make(r, first) {
      const cases: [number, number][] = [
        [30, 7],
        [40000, 9000],
        [6, 3],
        [2, 5],
        [int(r, 0, 500), int(r, 1, 20)],
      ];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) cases.unshift(cases.pop() as (typeof cases)[number]);
      const c0 = cases[0] as [number, number];
      return {
        kind: "write",
        title: "Bölüm ve kalan",
        prompt:
          "AX'i BX'e (işaretsiz, BX en az 1) böl: bölüm DX'te, kalan AX'te kalsın. Bölme komutu kullanma. Boş iki satırı doldur: döngüden çıkış ve çıkarma.",
        init: { AX: c0[0], BX: c0[1] },
        code: [
          "MOV DX, 0",
          "bol:",
          "CMP AX, BX",
          "",
          "",
          "INC DX",
          "JMP bol",
          "bitti:",
        ],
        blanks: [3, 4],
        answer: ["JB bitti", "SUB AX, BX"],
        allowed: ALLOWED,
        tests: cases.map(([a, b]) => ({
          init: { AX: a, BX: b },
          expect: { DX: Math.floor(a / b), AX: a % b },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^JBE /.test(t[0] ?? ""))
            return "AX = BX iken bir kez daha çıkarılabilir (kalan 0 olur); çıkış yalnız AX < BX iken olmalı.";
          if (/^J(L|LE) /.test(t[0] ?? ""))
            return "Değerler işaretsiz; A/B ailesini kullan.";
          if (/^J(AE|A|NB) /.test(t[0] ?? ""))
            return "Bu, çıkarılabilirken çıkar; çıkış koşulu tersi olmalı.";
          if (t[1] && !t[1].startsWith("SUB AX"))
            return "Kalan AX'te oluşmalı: her turda AX'ten bölen çıkarılmalı.";
          return null;
        },
        hints: [
          "AX bölenden küçükse çık.",
          "Değilse AX'ten böleni çıkar ve DX'i artır.",
        ],
        solution: [
          "JB bitti",
          "SUB AX, BX",
          "Kalan bölenden küçükse CF = 1 olur ve çıkılır. Eşitlikte bir çıkarma daha gerekir. Her çıkarma bölümü bir artırmaya karşılık gelir.",
        ],
      };
    },
  },
  {
    name: "ortak bölen",
    make(r, first) {
      const cases: [number, number][] = [
        [12, 18],
        [35, 14],
        [7, 7],
        [int(r, 1, 60), int(r, 1, 60)],
      ];
      // Gösterilen örnek tohuma göre değişir; ilk tohum sabit örneği gösterir.
      if (!first) cases.unshift(cases.pop() as (typeof cases)[number]);
      const c0 = cases[0] as [number, number];
      return {
        kind: "write",
        title: "Çıkararak en büyük ortak bölen",
        prompt:
          "AX ile BX (ikisi de en az 1) eşit olana kadar büyükten küçüğü çıkar; sonunda AX en büyük ortak bölen olur. Boş iki satıra atlamaları yaz.",
        init: { AX: c0[0], BX: c0[1] },
        code: [
          "dongu:",
          "CMP AX, BX",
          "",
          "",
          "SUB AX, BX",
          "JMP dongu",
          "bkucuk:",
          "SUB BX, AX",
          "JMP dongu",
          "bitti:",
        ],
        blanks: [2, 3],
        answer: ["JE bitti", "JB bkucuk"],
        allowed: ALLOWED,
        tests: cases.map(([a, b]) => ({
          init: { AX: a, BX: b },
          expect: { AX: gcd(a, b) },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (!/^J(E|Z) /.test(t[0] ?? "") && !/^J(E|Z) /.test(t[1] ?? ""))
            return "Eşit olunca döngüden çıkılmalı; yoksa SUB sonucu 0 olur ve döngü bitmez.";
          if (/^JA /.test(t[1] ?? ""))
            return "bkucuk dalı BX'ten AX'i çıkarır: bu dal AX küçükken seçilmeli.";
          return null;
        },
        hints: [
          "Önce eşitliği sına ve çık.",
          "AX küçükse BX'ten AX çıkarılan dala atla.",
        ],
        solution: [
          "JE bitti",
          "JB bkucuk",
          "Örnek: 12, 18 → 12, 6 → 6, 6: sonuç 6.",
        ],
      };
    },
  },
  {
    name: "aralıkta say",
    make(r) {
      const lo = int(r, 2, 6);
      const hi = lo + int(r, 3, 8);
      const cnt = (n: number) => {
        let c = 0;
        for (let i = 1; i <= n; i++) if (i >= lo && i <= hi) c++;
        return c;
      };
      const ns = [hi + 3, lo, 1, hi];
      return {
        kind: "write",
        title: "Aralıktakileri say",
        prompt: `CX = n (en az 1). 1–n arasındaki sayılardan ${lo} ile ${hi} arasında (ikisi dahil) olanları BX'te say. Boş iki satıra alt ve üst sınır atlamalarını yaz.`,
        init: { CX: ns[0] as number },
        code: [
          "MOV BX, 0",
          "say:",
          `CMP CX, ${lo}`,
          "",
          `CMP CX, ${hi}`,
          "",
          "INC BX",
          "disarida:",
          "LOOP say",
        ],
        blanks: [3, 5],
        answer: ["JB disarida", "JA disarida"],
        allowed: ALLOWED,
        tests: ns.map((n) => ({ init: { CX: n }, expect: { BX: cnt(n) } })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^JBE /.test(t[0] ?? ""))
            return `${lo} aralığa dahil; yalnız ${ek(String(lo), "den")} küçükse atlanmalı.`;
          if (/^JAE /.test(t[1] ?? ""))
            return `${hi} aralığa dahil; yalnız ${ek(String(hi), "den")} büyükse atlanmalı.`;
          if (/^J(L|G|LE|GE) /.test(t.join(" ")))
            return "Sayaç işaretsiz bir değer; A/B ailesi yeterli.";
          return null;
        },
        hints: [
          "Aralık dışındaysa INC BX satırını atla.",
          'Sınırlar dahil: alt sınır için "küçükse", üst sınır için "büyükse" atla.',
        ],
        solution: ["JB disarida", "JA disarida"],
      };
    },
  },
]);

export const L_B2: LessonContent = {
  id: "asm8086.birlesik-karar-dongu",
  topic: "asm8086.birlesik.karar-dongu",
  why: "Gerçek döngülerin içinde kararlar, kararların içinde döngüler vardır. Bu uygulamalar karşılaştırma, atlama ve döngü kalıplarını bir arada kullanır.",
  use: "Çıkararak bölme, belirli koşula uyan değerleri sayma, arama, en büyük ortak bölen.",
  intro: [
    {
      heading: "Döngü içinde karar",
      paragraphs: [
        "Döngü gövdesine bir karar kalıbı yerleştirilir: karşılaştır, atla, dalları JMP ile birleştir, döngü komutuyla kapat. Atlama hedeflerinin döngünün içinde mi dışında mı olduğuna dikkat et: içerideki etikete atlamak turu bitirir, dışarıdakine atlamak döngüden çıkar.",
      ],
      table: {
        head: ["Satır", "Görevi"],
        rows: [
          ["MOV CX, 5", "Tur sayısı"],
          ["tekrar:", "Döngü başı"],
          ["TEST CX, 1", "Karar sorusu"],
          ["JZ cift", "Çiftse INC'i atla (içeride kalır)"],
          ["INC BX", "Tek sayı sayacı"],
          ["cift:", "Turun sonu"],
          ["LOOP tekrar", "Sonraki tur"],
        ],
      },
    },
    {
      heading: "Döngüden erken çıkmak",
      paragraphs: [
        "LOOP döngüsünden erken çıkmak için CX'i 0 yapmak işe yaramaz: LOOP önce azaltır. Bunun yerine döngü sonrasındaki bir etikete koşullu atlama ya da LOOPE/LOOPNE kullanılır.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "23 parçayı beşerli kutulara ayır. Bölme kullanmadan kalan ve dolu kutu sayısını nasıl izlersin? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, 20",
      "MOV BX, 0",
      "bol:",
      "CMP AX, 6",
      "JB bitti",
      "SUB AX, 6",
      "INC BX",
      "JMP bol",
      "bitti:",
    ],
    init: { AX: 0, BX: 0 },
    show: ["AX", "BX"],
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AX = 20.",
      "BX = 0 (bölüm).",
      "20 ≥ 6.",
      "JB atlamaz.",
      "AX = 14.",
      "BX = 1.",
      "Başa dön.",
      "14 ≥ 6.",
      "JB atlamaz.",
      "AX = 8.",
      "BX = 2.",
      "Başa dön.",
      "8 ≥ 6.",
      "JB atlamaz.",
      "AX = 2.",
      "BX = 3.",
      "Başa dön.",
      "2 < 6: CF = 1.",
      "JB bitti'ye atlar: 20 = 3 × 6 + 2.",
    ],
    expect: { AX: 2, BX: 3 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Kalan 23, sayaç 0. Her çıkarmadan sonra çiftler (18,1), (13,2), (8,3), (3,4) olur. 3 < 5 olduğunda çık. Kontrol 4 × 5 + 3 = 23. Kutu boyu sıfır olursa kalan azalmaz.",
      ],
    },
    {
      heading: "Çalışma önerisi",
      paragraphs: [
        "Her turda CX'i, karar sorusunun cevabını ve değişen yazmaçları bir tabloya yaz. Döngünün kaç tur döndüğünü ve hangi dalın kaç kez seçildiğini ayrı say.",
      ],
    },
  ],
  terms: [
    {
      tr: "Birleşik uygulama",
      en: "combined exercise",
      meaning: "Birden çok modülün konusunu birlikte kullanan alıştırma.",
    },
    {
      tr: "Erken çıkış",
      en: "early exit",
      meaning: "Döngüden sayaç bitmeden çıkmak.",
    },
    {
      tr: "İç içe yapı",
      en: "nesting",
      meaning: "Bir kalıbın başka bir kalıbın gövdesinde kullanılması.",
    },
  ],
  mistakes: [
    {
      mistake: "Döngüden çıkmak için CX'i 0 yapmak",
      why: "LOOP'un CX = 0 iken durduğu bilinir.",
      fix: "LOOP önce azaltır; döngü dışındaki etikete atla.",
    },
    {
      mistake: "Çıkış etiketini döngünün içine koymak",
      why: "Etiket yeri dikkatsizce seçilir.",
      fix: "Çıkış etiketi döngü komutundan sonra olmalı.",
    },
    {
      mistake: "Döngü sonunda hangi yoldan çıkıldığını sayaca bakarak anlamak",
      why: "Son turda bulunursa sayaç da biter.",
      fix: "Son karşılaştırmanın bayrağına ya da sonucuna bak.",
    },
  ],
  realWorld: [
    "Eski hesap makinesi yongaları bölmeyi tam bu dersteki gibi, çıkarıp sayarak yapardı.",
  ],
  exercises: [B2_EASY, B2_MEDIUM, B2_HARD],
  sources: [
    intel(
      'Bölüm 2.7 "Conditional Transfers" ve "Iteration Control", s. 2-45–2-46 (PDF s. 68–69), Tablo 2-15: koşullu atlamalar ve LOOP ailesi.',
    ),
    intel(
      'Bölüm 2.7 "Subtraction" (CMP) s. 2-36 (PDF s. 59) ve "Logical" (TEST) s. 2-39 (PDF s. 62).',
    ),
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_B2.id]: L_B2,
};
