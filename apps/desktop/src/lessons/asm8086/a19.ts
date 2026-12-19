/** A19 İşlemci denetimi. Özgün Türkçe anlatım (0.6C.10). */
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import {
  choose,
  fields,
  h2,
  intel,
  mcq,
  memFields,
  mk,
  traceText,
} from "./common.ts";

const CTRL_TEXT = intel(
  'Bölüm 2.7 "Processor Control Instructions", s. 2-47–2-48 (PDF s. 70–71), Tablo 2-16: STC, CLC, CMC, STD, CLD, STI, CLI; HLT, WAIT, ESC, LOCK; NOP. CLI yalnız INTR hattını engeller, NMI ve yazılım kesmeleri çalışır; STI sonrası bekleyen kesme bir sonraki komuttan sonra tanınır.',
);
const FLAGT_TEXT = intel(
  "Bölüm 2.7 \"Flag Transfers\", s. 2-32–2-33 (PDF s. 55–56): LAHF SF, ZF, AF, PF ve CF'yi AH'nin 7, 6, 4, 2 ve 0. bitlerine kopyalar; SAHF tersini yapar, OF, DF, IF ve TF'yi değiştirmez.",
);
const CTRL_FORM = intel(
  "Bölüm 2.8, Tablo 2-21: CLI, CMC s. 2-53 (PDF s. 76); ESC s. 2-54 (PDF s. 77); HLT s. 2-55 (PDF s. 78); LAHF s. 2-59 (PDF s. 82); LOCK s. 2-60 (PDF s. 83); WAIT s. 2-67 (PDF s. 90).",
);
const MP_TEXT = intel(
  'Bölüm 2.5 "Multiprocessing Features", s. 2-17 (PDF s. 40): LOCK öneki sonraki komut boyunca veri yolunu kilitler; XCHG ile birlikte paylaşılan kaynağı koruyan semafor kurulur. WAIT TEST ucunu bekler; ESC komutu ve işlenenini yardımcı işlemciye (ör. 8087) iletir.',
);

/** LAHF komutunun tanımlı bitleri (SF, ZF, AF, PF, CF). */
const DEFINED = 0xd5;

// ---------------------------------------------------------------------------
// Ders 1: Bayrak denetim komutları
// ---------------------------------------------------------------------------

const FLAG_EASY = generator("bayrak-denetim-kolay", 1, "Kolay", [
  {
    name: "hangi komut",
    make(r, first) {
      const bank = [
        { q: "CF'yi 1 yapmak", a: "STC" },
        { q: "CF'yi 0 yapmak", a: "CLC" },
        { q: "CF'yi tersine çevirmek", a: "CMC" },
        {
          q: "Dizi komutlarının geriye (azalan adrese) gitmesini sağlamak",
          a: "STD",
        },
        { q: "Dizi komutlarının ileri gitmesini sağlamak", a: "CLD" },
        { q: "INTR hattından gelen kesmeleri engellemek", a: "CLI" },
        { q: "INTR hattından gelen kesmelere izin vermek", a: "STI" },
      ];
      const c = choose(r, first, bank);
      const why: Record<string, string> = {
        STC: "STC (set carry) CF = 1 yapar.",
        CLC: "CLC (clear carry) CF = 0 yapar.",
        CMC: "CMC (complement carry) CF'yi tersine çevirir.",
        STD: "STD DF = 1 yapar: dizi komutları geriye gider.",
        CLD: "CLD DF = 0 yapar: dizi komutları ileri gider.",
        CLI: "CLI IF = 0 yapar: INTR kesmeleri engellenir.",
        STI: "STI IF = 1 yapar: INTR kesmelerine izin verilir.",
      };
      const others = Object.keys(why).filter((k) => k !== c.a);
      const wrong = [
        others[int(r, 0, 1)],
        others[int(r, 2, 3)],
        others[int(r, 4, 5)],
      ]
        .filter((x): x is string => !!x)
        .map((k) => ({ text: k, why: why[k] as string }));
      return {
        kind: "choice",
        title: "Bayrak komutunu seç",
        prompt: `${c.q} için hangi komut kullanılır?`,
        code: [],
        questions: [mcq(r, "a", "Komut", c.a, wrong)],
        hints: [
          "ST… bayrağı 1 yapar (set), CL… 0 yapar (clear).",
          "Son harf bayrağı söyler: C elde (carry), D yön (direction), I kesme (interrupt).",
        ],
        solution: [why[c.a] as string],
      };
    },
  },
  {
    name: "CLI neyi engeller",
    make(r, first) {
      const qs = [
        {
          q: "IF = 0 iken hangisi yine de işlemciyi keser?",
          a: "NMI hattındaki istek",
          w: [
            ["INTR hattındaki istek", "IF = 0 iken INTR yok sayılır."],
            ["Hiçbiri", "NMI ve yazılım kesmeleri IF'den etkilenmez."],
            [
              "Yalnız klavye",
              "Klavye INTR üzerinden gelir; IF = 0 iken bekler.",
            ],
          ],
        },
        {
          q: "IF = 0 iken INT 60h komutu ne olur?",
          a: "Çalışır: yazılım kesmesi IF'den etkilenmez",
          w: [
            [
              "Yok sayılır",
              "IF yalnız INTR hattından gelen dış kesmeleri engeller.",
            ],
            ["IF = 1 olana kadar bekler", "Yazılım kesmesi hemen oluşur."],
            ["Hata verir", "Geçerli bir komuttur."],
          ],
        },
        {
          q: "STI komutundan hemen sonra bekleyen bir INTR isteği ne zaman tanınır?",
          a: "STI komutundan sonraki komut bittikten sonra",
          w: [
            [
              "STI biter bitmez",
              "Intel: istek STI komutundan sonraki komut çalıştıktan sonra tanınır.",
            ],
            ["Program bitince", "IF = 1 olduktan bir komut sonra tanınır."],
            ["Hiçbir zaman", "STI tam olarak buna izin verir."],
          ],
        },
      ];
      const q = choose(r, first, qs);
      return {
        kind: "choice",
        title: "Kesme izni",
        prompt: q.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Cevap",
            q.a,
            q.w.map(([t, y]) => ({ text: t as string, why: y as string })),
          ),
        ],
        hints: [
          "IF yalnız maskelenebilir dış kesmeyi (INTR) denetler.",
          "Intel, STI ile ilk kesme arasında bir komutluk gecikme tanımlar.",
        ],
        solution: [q.a],
      };
    },
  },
  {
    name: "LAHF bitleri",
    make(r, first) {
      const bits = [
        { f: "SF", b: 7 },
        { f: "ZF", b: 6 },
        { f: "AF", b: 4 },
        { f: "PF", b: 2 },
        { f: "CF", b: 0 },
      ];
      const x = choose(r, first, bits);
      const ask = first || r() < 0.7;
      if (ask)
        return {
          kind: "choice",
          title: "LAHF ve AH",
          prompt: `LAHF sonrası ${x.f} AH'nin hangi bitindedir?`,
          code: ["LAHF"],
          questions: [
            mcq(
              r,
              "a",
              "Bit",
              String(x.b),
              bits
                .filter((y) => y.b !== x.b)
                .slice(0, 3)
                .map((y) => ({
                  text: String(y.b),
                  why: `${y.b}. bit ${y.f}.`,
                })),
            ),
          ],
          hints: [
            "LAHF bayrak sözcüğünün düşük baytını AH'ye kopyalar.",
            "Bayrak sözcüğünde CF en sağda, SF en solda.",
          ],
          solution: [
            "AH: bit 7 SF, 6 ZF, 4 AF, 2 PF, 0 CF. 1, 3, 5. bitler tanımsız.",
          ],
        };
      return {
        kind: "choice",
        title: "LAHF hangi bayrakları taşır?",
        prompt: "Hangi bayrak LAHF ile AH'ye kopyalanmaz?",
        code: ["LAHF"],
        questions: [
          mcq(r, "a", "Bayrak", "OF", [
            { text: "CF", why: "CF bit 0'a kopyalanır." },
            { text: "ZF", why: "ZF bit 6'ya kopyalanır." },
            { text: "SF", why: "SF bit 7'ye kopyalanır." },
          ]),
        ],
        hints: [
          "LAHF yalnız bayrak sözcüğünün düşük baytını kopyalar.",
          "Düşük baytta 8080'den gelen beş bayrak vardır.",
        ],
        solution: [
          "OF 11. bittedir; LAHF yalnız düşük baytı (SF, ZF, AF, PF, CF) kopyalar.",
        ],
      };
    },
  },
]);

const FLAG_MEDIUM = generator("bayrak-denetim-orta", 1, "Orta", [
  {
    name: "CF zinciri",
    make(r, first) {
      const ops = first
        ? ["STC", "CMC", "CMC"]
        : [...Array(int(r, 3, 5))].map(() => pick(r, ["STC", "CLC", "CMC"]));
      const code = [...ops, "MOV AL, 0", "ADC AL, 5"];
      return {
        kind: "predict",
        title: "Elde bayrağını izle",
        prompt:
          "Kod bittiğinde AL (onluk) kaç olur? (MOV bayrakları değiştirmez.)",
        code,
        fields: fields(code, { CF: 0 }, ["AL"]),
        traps: [],
        hints: ["Her satırdan sonra CF'yi yaz.", "ADC AL, 5 = AL + 5 + CF."],
        solution: traceText(code, { CF: 0 }, ["CF", "AL"]),
      };
    },
  },
  {
    name: "LAHF ile oku",
    make(r, first) {
      const a = first ? 0x80 : int(r, 0, 0xff);
      const b = first ? 0x80 : int(r, 0, 0xff);
      const code = [
        `MOV AL, ${h2(a)}`,
        `ADD AL, ${h2(b)}`,
        "LAHF",
        `AND AH, ${h2(DEFINED)}`,
      ];
      return {
        kind: "predict",
        title: "Bayrakları AH'ye al",
        prompt:
          "LAHF komutundan sonra tanımsız bitler AND ile silindi. AL ve AH (onaltılık) kaç olur?",
        code,
        fields: fields(code, {}, ["AL", "AH"], () => "hex"),
        traps: [],
        hints: [
          "Önce toplamadan sonra SF, ZF, AF, PF, CF'yi bul.",
          "AH: bit 7 SF, 6 ZF, 4 AF, 2 PF, 0 CF.",
        ],
        solution: traceText(code, {}, [
          "AL",
          "SF",
          "ZF",
          "AF",
          "PF",
          "CF",
          "AH",
        ]),
      };
    },
  },
  {
    name: "SAHF ile kur",
    make(r, first) {
      const v = first ? 0x41 : int(r, 0, 0xff);
      const code = [`MOV AH, ${h2(v)}`, "SAHF"];
      return {
        kind: "predict",
        title: "AH'den bayraklara",
        prompt: "Kod bittiğinde SF, ZF ve CF kaç olur?",
        code,
        fields: fields(code, { OF: 0 }, ["SF", "ZF", "CF"], () => "flag"),
        traps: [],
        hints: [
          `${h2(v)} sayısını ikilik yaz.`,
          "Bit 7 SF, bit 6 ZF, bit 0 CF.",
        ],
        solution: [
          `${h2(v)} = ${v.toString(2).padStart(8, "0")}b → SF = ${(v >> 7) & 1}, ZF = ${(v >> 6) & 1}, CF = ${v & 1}.`,
        ],
      };
    },
  },
]);

const FLAG_HARD = generator("bayrak-denetim-zor", 1, "Zor", [
  {
    name: "sağdan 1 sok",
    make(r, first) {
      const a0 = first ? 0x15 : int(r, 0, 0x7f);
      const as = [...new Set([a0, 0, 0x7f, 0x40])];
      return {
        kind: "write",
        title: "Döndürmeyle bit ekle",
        prompt:
          "AL'yi bir bit sola döndürürken en sağa 1 girsin (AL = AL × 2 + 1). İlk satırı yaz; CF'nin başlangıç değeri bilinmiyor.",
        init: { AL: a0, CF: 0 },
        code: ["", "RCL AL, 1"],
        blanks: [0],
        answer: ["STC"],
        allowed: ["STC", "CLC", "CMC", "STI", "STD"],
        tests: as.flatMap((a) =>
          [0, 1].map((cf) => ({
            init: { AL: a, CF: cf },
            expect: { AL: (a * 2 + 1) & 0xff },
          })),
        ),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === "CMC")
            return "CMC CF'yi tersine çevirir; başlangıç değeri bilinmediği için sonuç belirsiz kalır.";
          if (t === "CLC")
            return "RCL CF'yi en sağa sokar; en sağa 1 girmesi için CF 1 olmalı.";
          if (t === "STD" || t === "STI")
            return "Bu komut başka bir bayrağı kurar; RCL elde bayrağını kullanır.";
          return null;
        },
        hints: [
          "RCL AL, 1: CF en sağa girer, en soldaki bit CF'ye çıkar.",
          "CF'yi her durumda 1 yapan komut.",
        ],
        solution: [
          "STC",
          "STC CF = 1 yapar; RCL bu 1'i AL'nin en sağına sokar.",
        ],
      };
    },
  },
  {
    name: "bayrakları AH ile kur",
    make(r, first) {
      const want = first
        ? { SF: 0, ZF: 1, CF: 1 }
        : { SF: int(r, 0, 1), ZF: int(r, 0, 1), CF: int(r, 0, 1) };
      const v = (want.SF << 7) | (want.ZF << 6) | want.CF;
      return {
        kind: "write",
        title: "Üç bayrağı tek seferde kur",
        prompt: `SF = ${want.SF}, ZF = ${want.ZF}, CF = ${want.CF}, AF = 0, PF = 0 olsun. AH ve SAHF kullanan iki satırı yaz.`,
        init: {
          SF: 1 - want.SF,
          ZF: 1 - want.ZF,
          CF: 1 - want.CF,
          AF: 1,
          PF: 1,
        },
        code: ["", ""],
        blanks: [0, 1],
        answer: [`MOV AH, ${h2(v)}`, "SAHF"],
        allowed: ["MOV", "SAHF", "LAHF", "OR", "AND", "XOR"],
        tests: [0, 1].map((x) => ({
          init: { SF: x, ZF: x, CF: x, AF: 1, PF: 1, AX: 0x1234 },
          expect: { SF: want.SF, ZF: want.ZF, CF: want.CF, AF: 0, PF: 0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "SAHF")
            return "SAHF AH'nin o anki değerini bayraklara yazar; önce AH hazırlanmalı.";
          if (t[1] === "LAHF")
            return "LAHF ters yöndedir: bayrakları AH'ye kopyalar.";
          if (/^MOV AL/.test(t[0] ?? "")) return "SAHF AH'yi okur.";
          return "Bit sırasını kontrol et: bit 7 SF, 6 ZF, 4 AF, 2 PF, 0 CF.";
        },
        hints: [
          "Bit 7 SF, bit 6 ZF, bit 4 AF, bit 2 PF, bit 0 CF.",
          "Bitleri onaltılık sayıya çevir ve AH'ye yükle.",
        ],
        solution: [`MOV AH, ${h2(v)}`, "SAHF"],
      };
    },
  },
  {
    name: "kesmesiz bölüm",
    make(r, first) {
      const off = first ? 0x200 : pick(r, [0x200, 0x202, 0x204]);
      const v0 = first ? 9 : int(r, 0, 1000);
      const code = [
        "",
        "PUSHF",
        "POP DX",
        `INC WORD [0${off.toString(16).toUpperCase()}h]`,
        "",
      ];
      return {
        kind: "write",
        title: "Kritik bölüm",
        prompt:
          "Sayaç artırılırken kesme gelmesin (IF = 0), iş bitince kesmeler yeniden açılsın. Boş ilk ve son satırı yaz. DX, bölümün içindeki bayrakları gösterir.",
        init: { IF: 1, [mk("w", off)]: v0 },
        code,
        blanks: [0, 4],
        answer: ["CLI", "STI"],
        allowed: ["CLI", "STI", "CLC", "STC", "CLD", "STD", "NOP"],
        tests: [v0, 65535].map((v) => ({
          init: { IF: 1, [mk("w", off)]: v },
          expect: { DX: 0xf002, IF: 1, [mk("w", off)]: (v + 1) & 0xffff },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "STI" && t[1] === "CLI")
            return "Sıra ters: önce kesmeleri kapat, iş bitince aç.";
          if (t[0] === "CLC" || t[0] === "CLD")
            return "Kesmeleri IF denetler; bu komut başka bir bayrağı siler.";
          return null;
        },
        hints: ["Bölümün başında IF = 0.", "Bölümün sonunda IF = 1."],
        solution: [
          "CLI",
          "STI",
          "Not: kesmeler zaten kapalıyken çağrılan bir yordamda STI yerine baştaki PUSHF ve sondaki POPF eski IF'yi geri getirir.",
        ],
      };
    },
  },
]);

export const L_BAYRAK: LessonContent = {
  id: "asm8086.a19-bayrak",
  topic: "asm8086.A19.bayrak-denetimi",
  why: "Bazı komutlar bayrağı girdi olarak kullanır (ADC, RCL, dizi komutları) ve bazı işler kesilmeden bitmelidir. Bayrağı doğrudan kuran komutlar olmadan bu durumlar ancak dolaylı hilelerle yönetilirdi.",
  use: "Çok baytlı toplamaya başlamadan CF'yi sıfırlamak, dizi kopyalamada yön seçmek, kesme yordamında ve paylaşılan sayaçta kesmeleri kısa süre kapatmak, bayrakları saklayıp geri yüklemek.",
  intro: [
    {
      heading: "Yedi bayrak komutu",
      paragraphs: [
        "ST… bayrağı 1 yapar (set), CL… 0 yapar (clear). CMC (complement carry) CF'yi tersine çevirir. Her biri yalnız adındaki bayrağı değiştirir.",
        "CLI kesmeleri tamamen kapatmaz: yalnız INTR hattından gelen maskelenebilir kesmeleri engeller. NMI ve INT komutları çalışmaya devam eder. STI sonrası bekleyen kesme bir komut sonra tanınır.",
      ],
      table: {
        head: ["Komut", "Bayrak", "Sonuç"],
        rows: [
          ["STC / CLC / CMC", "CF", "1 / 0 / tersi"],
          ["STD / CLD", "DF", "1 (geri) / 0 (ileri)"],
          ["STI / CLI", "IF", "1 (INTR açık) / 0 (INTR kapalı)"],
        ],
      },
    },
    {
      heading: "LAHF ve SAHF",
      paragraphs: [
        "LAHF (load AH from flags) SF, ZF, AF, PF ve CF'yi AH'nin 7, 6, 4, 2 ve 0. bitlerine kopyalar. SAHF (store AH into flags) tersini yapar; OF, DF, IF ve TF'ye dokunmaz.",
        "Bu iki komut 8080 uyumluluğu için vardır. Bütün bayrakları saklamak için PUSHF ve POPF kullanılır.",
      ],
      code: [
        "LAHF           ; AH = SF ZF - AF - PF - CF",
        "AND AH, 0D5h   ; tanımsız 1, 3, 5. bitleri sil",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "LAHF ardından AH’de hiçbir değişiklik yapmadan SAHF uygularsan OF saklanmış olur mu? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "STC",
      "CMC",
      "STD",
      "CLD",
      "MOV AL, 80h",
      "ADD AL, 80h",
      "LAHF",
      "AND AH, 0D5h",
    ],
    init: { CF: 0, DF: 0, AX: 0 },
    show: ["CF", "DF", "AL", "AH"],
    format: "hex",
    assumption: "Başlangıçta bayraklar ve AX 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "STC: CF = 1.",
      "CMC: CF tersine döndü, 0.",
      "STD: DF = 1, dizi komutları geriye gider.",
      "CLD: DF = 0.",
      "AL = 80h.",
      "80h + 80h = 100h: AL = 00h, CF = 1, ZF = 1, SF = 0, PF = 1 (sıfırda bir sayısı çift), AF = 0.",
      "LAHF: AH = bayrakların düşük baytı.",
      "AND AH, 0D5h: tanımsız bitler silindi. AH = 0100 0101b = 45h (ZF, PF, CF). AND, CF'yi de 0 yapar; AH'deki kopya değişmez.",
    ],
    expect: { CF: 0, DF: 0, AL: 0, AH: 0x45 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "LAHF yalnız SF, ZF, AF, PF ve CF’yi kopyalar. OF bu kopyada yoktur. Arada OF değişmişse SAHF eski OF’yi geri getiremez.",
      ],
    },
    {
      heading: "TF için komut yok",
      paragraphs: [
        "Tuzak bayrağını (TF) değiştiren bir komut yoktur; PUSHF, yığındaki sözcüğe OR 0100h ya da AND FEFFh ve POPF kullanılır (A16). OF için de doğrudan komut yoktur; POPF ya da bir aritmetik işlemle değişir.",
        "LAHF komutunun 1, 3 ve 5. bitleri Intel'de tanımsızdır. Bu uygulamanın denetleyicisi bit 1'i 1, öteki ikisini 0 verir; sorularda bu bitler AND 0D5h ile silinir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Eldeyi tersle",
      en: "complement carry (CMC)",
      meaning: "CF'yi 0 ise 1, 1 ise 0 yapar.",
    },
    {
      tr: "Kesme izni",
      en: "interrupt enable (STI/CLI)",
      meaning: "INTR hattından gelen kesmeleri açar ya da kapatır.",
    },
    {
      tr: "Kritik bölüm",
      en: "critical section",
      meaning: "Kesilmeden bitmesi gereken kısa kod parçası.",
    },
    {
      tr: "AH'ye bayrak yükle",
      en: "load AH from flags (LAHF)",
      meaning: "Beş durum bayrağını AH'ye kopyalar.",
    },
  ],
  mistakes: [
    {
      mistake: "CLI komutunun bütün kesmeleri kapattığını sanmak",
      why: 'Adı "kesmeleri sil" gibi okunur.',
      fix: "CLI yalnız INTR hattını engeller; NMI ve INT çalışır.",
    },
    {
      mistake: "RCL komutundan önce CF'yi hazırlamamak",
      why: "CF önceki işlemden kalır.",
      fix: "RCL/RCR ya da ADC zincirinin başında STC ya da CLC kullan.",
    },
    {
      mistake: "LAHF komutunun OF'yi de taşıdığını sanmak",
      why: '"Bayrakları al" adı yanıltır.',
      fix: "LAHF yalnız düşük baytı alır; OF için PUSHF kullan.",
    },
  ],
  realWorld: [
    "Bir zamanlayıcı kesmesinin de güncellediği 32 bitlik sayacı okurken iki sözcük arasında kesme gelirse yarısı eski yarısı yeni değer okunur; okuma CLI ve STI arasında yapılır.",
  ],
  exercises: [FLAG_EASY, FLAG_MEDIUM, FLAG_HARD],
  sources: [CTRL_TEXT, FLAGT_TEXT, CTRL_FORM],
};

// ---------------------------------------------------------------------------
// Ders 2: HLT, WAIT, LOCK ve ESC
// ---------------------------------------------------------------------------

const SYNC_EASY = generator("dis-esz-kolay", 1, "Kolay", [
  {
    name: "HLT komutundan çıkış",
    make(r, first) {
      const qs = [
        {
          q: "HLT ile durmuş bir 8086 hangisiyle yeniden çalışmaya başlamaz?",
          a: "Klavyede bir tuşa basılması, IF = 0 iken",
          w: [
            ["RESET sinyali", "RESET işlemciyi her durumda yeniden başlatır."],
            ["NMI isteği", "NMI IF'den bağımsızdır; durma halini bitirir."],
            [
              "INTR isteği, IF = 1 iken",
              "Kesmelere izin varsa INTR durma halini bitirir.",
            ],
          ],
        },
        {
          q: "HLT ne zaman sonsuz bir yazılım döngüsüne tercih edilir?",
          a: "Programın bir kesme beklemesi gerektiğinde",
          w: [
            [
              "Program bitince işletim sistemine dönmek için",
              "HLT işletim sistemine dönmez; işlemciyi durdurur.",
            ],
            [
              "Bir yazmacı sıfırlamak için",
              "HLT hiçbir yazmacı ve bayrağı değiştirmez.",
            ],
            ["Bir alt yordamdan dönmek için", "Bunun için RET kullanılır."],
          ],
        },
      ];
      const q = choose(r, first, qs);
      return {
        kind: "choice",
        title: "Durma hali",
        prompt: q.q,
        code: ["HLT"],
        questions: [
          mcq(
            r,
            "a",
            "Cevap",
            q.a,
            q.w.map(([t, y]) => ({ text: t as string, why: y as string })),
          ),
        ],
        hints: [
          "HLT komutundan çıkış yolları: RESET, NMI, izinli INTR.",
          "IF = 0 iken INTR yok sayılır.",
        ],
        solution: [q.a],
      };
    },
  },
  {
    name: "WAIT ve ESC",
    make(r, first) {
      const qs = [
        {
          q: "WAIT komutu işlemciyi ne zamana kadar bekletir?",
          a: "TEST ucu etkin olana kadar",
          w: [
            ["Bir kesme gelene kadar", "Bu HLT'nin davranışıdır."],
            ["CX sıfır olana kadar", "Bu LOOP'tur."],
            ["Sabit bir süre", "WAIT süreye değil, TEST ucuna bakar."],
          ],
        },
        {
          q: "ESC komutunun amacı nedir?",
          a: "Bir komutu ve bellek işlenenini yardımcı işlemciye (ör. 8087) iletmek",
          w: [
            ["Programı sonlandırmak", "ESC tuşuyla ilgisi yoktur."],
            ["Kesmeleri kapatmak", "Bu CLI'dir."],
            ["Bir dizi komutunu durdurmak", "Dizi komutları CX ile durur."],
          ],
        },
        {
          q: "8087 kayan nokta işlemi bitmeden sonucu okumamak için 8086 hangi komutu kullanır?",
          a: "WAIT",
          w: [
            ["HLT", "HLT kesme bekler; 8087'nin bitişini değil."],
            ["LOCK", "LOCK veri yolunu kilitler."],
            ["NOP", "NOP hiçbir şey beklemez."],
          ],
        },
      ];
      const q = choose(r, first, qs);
      return {
        kind: "choice",
        title: "Yardımcı işlemci arayüzü",
        prompt: q.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Cevap",
            q.a,
            q.w.map(([t, y]) => ({ text: t as string, why: y as string })),
          ),
        ],
        hints: [
          "8087 komutları ESC ile kodlanır.",
          "8087 meşgulken TEST ucu etkin değildir.",
        ],
        solution: [
          q.a,
          "8087 komutları bu müfredatın dışındadır; burada yalnız arayüz tanıtılır.",
        ],
      };
    },
  },
  {
    name: "LOCK",
    make(r, first) {
      const qs = [
        {
          q: "LOCK öneki ne yapar?",
          a: "Sonraki komut süresince veri yolunu kilitler",
          w: [
            ["Kesmeleri kapatır", "Intel: LOCK kesmeleri etkilemez."],
            ["Bir yazmacı salt okunur yapar", "Yazmaçlarla ilgisi yoktur."],
            ["Programı durdurur", "Bu HLT'dir."],
          ],
        },
        {
          q: "LOCK en çok hangi komutla birlikte semafor kurmak için kullanılır?",
          a: "XCHG",
          w: [
            ["MOV", "MOV yalnız yazar; eski değeri aynı anda okumaz."],
            ["CMP", "CMP belleği değiştirmez."],
            ["NOP", "NOP hiçbir şey yapmaz."],
          ],
        },
        {
          q: "LOCK neden gereklidir?",
          a: "Başka bir işlemci oku–yaz arasına girip aynı belleği değiştirmesin diye",
          w: [
            ["Komut daha hızlı çalışsın diye", "Kilitlemek hızlandırmaz."],
            [
              "Tek işlemcili sistemde kesmeler kaybolmasın diye",
              "Tek işlemcide kesmeye karşı CLI kullanılır.",
            ],
            [
              "Bellek okunamaz hale gelsin diye",
              "Kilit yalnız o komut süresincedir.",
            ],
          ],
        },
      ];
      const q = choose(r, first, qs);
      return {
        kind: "choice",
        title: "Veri yolu kilidi",
        prompt: q.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Cevap",
            q.a,
            q.w.map(([t, y]) => ({ text: t as string, why: y as string })),
          ),
        ],
        hints: [
          "Çok işlemcili sistemlerde bellek paylaşılır.",
          "Oku ve yaz tek adımda olmalı.",
        ],
        solution: [q.a],
      };
    },
  },
]);

const SYNC_MEDIUM = generator("dis-esz-orta", 1, "Orta", [
  {
    name: "HLT sonrası",
    make(r, first) {
      const a = first ? 5 : int(r, 1, 50);
      const b = first ? 3 : int(r, 1, 50);
      const code = [`MOV AX, ${a}`, `ADD AX, ${b}`, "HLT", "MOV AX, 0"];
      return {
        kind: "predict",
        title: "Durdurulan program",
        prompt:
          "Bu eğitim modelinde HLT programı bitirir (gerçek işlemci kesme bekler; burada kesme yok). AX (onluk) kaç olur?",
        code,
        fields: fields(code, {}, ["AX"]),
        traps: [
          {
            values: { AX: 0 },
            message:
              "HLT komutundan sonraki satır çalışmaz: işlemci durdu ve kesme gelmedi.",
          },
        ],
        hints: [
          "HLT komutuna kadar olan satırları izle.",
          "Kesme gelmezse durmuş işlemci devam etmez.",
        ],
        solution: [`${a} + ${b} = ${a + b}; MOV AX, 0 çalışmaz.`],
      };
    },
  },
  {
    name: "semafor al",
    make(r, first) {
      const busy = first ? 0 : int(r, 0, 1);
      const off = first ? 0x200 : pick(r, [0x200, 0x201, 0x210]);
      const addr = `0${off.toString(16).toUpperCase()}h`;
      const code = ["MOV AL, 1", `XCHG AL, [${addr}]`];
      const init = { [mk("b", off)]: busy };
      return {
        kind: "predict",
        title: "Sınar ve kur",
        prompt: `Bayt [${addr}] bir kilit: 0 boş, 1 dolu. Başlangıçta ${busy}. Kod bittiğinde AL ve bayt [${addr}] kaç olur?`,
        code,
        init,
        fields: memFields(code, init, ["AL", mk("b", off)], () => "dec"),
        traps: [],
        hints: [
          "XCHG iki değeri takas eder.",
          "AL kilidin eski değerini, bellek 1'i alır.",
        ],
        solution: [
          `AL = ${busy} (eski değer): ${busy === 0 ? "kilit boştu, artık bizim" : "kilit doluydu, beklemeliyiz"}. [${addr}] = 1.`,
          "Çok işlemcili sistemde LOCK XCHG yazılır; bu denetleyici LOCK önekini çalıştırmaz.",
        ],
      };
    },
  },
  {
    name: "NOP etkisi",
    make(r, first) {
      const a = first ? 0x7f : int(r, 0, 0xff);
      const code = [`MOV AL, ${h2(a)}`, "ADD AL, 1", "NOP", "NOP"];
      return {
        kind: "predict",
        title: "Hiçbir şey yapmayan komut",
        prompt: "Kod bittiğinde AL (onaltılık), ZF ve CF kaç olur?",
        code,
        fields: fields(code, {}, ["AL", "ZF", "CF"], (k) =>
          k === "AL" ? "hex" : "flag",
        ),
        traps: [],
        hints: [
          "NOP yazmaç ve bayrak değiştirmez.",
          "Bayraklar toplamadan kalır.",
        ],
        solution: traceText(code, {}, ["AL", "ZF", "CF"]),
      };
    },
  },
]);

const SYNC_HARD = generator("dis-esz-zor", 1, "Zor", [
  {
    name: "kilidi dene",
    make(r, first) {
      const off = first ? 0x200 : pick(r, [0x200, 0x201, 0x210]);
      const addr = `0${off.toString(16).toUpperCase()}h`;
      return {
        kind: "write",
        title: "Semafor al",
        prompt: `Bayt [${addr}] bir kilit (0 boş, 1 dolu). AL'ye 1 kondu. Tek satırla kilidi 1 yap ve eski değerini AL'de bırak: okuma ve yazma aynı komutta olmalı.`,
        init: { [mk("b", off)]: 0 },
        code: ["MOV AL, 1", ""],
        blanks: [1],
        answer: [`XCHG AL, [${addr}]`],
        allowed: ["MOV", "XCHG", "CMP", "OR", "ADD"],
        tests: [0, 1].map((v) => ({
          init: { [mk("b", off)]: v, AL: 7 },
          expect: { AL: v, [mk("b", off)]: 1 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^MOV BYTE \[/.test(l) || /^MOV \[/.test(l)))
            return "Ayrı okuyup ayrı yazmak, arada başka bir işlemcinin girmesine izin verir. Okuma ve yazma tek takas komutunda olmalı.";
          if (/^XCHG/.test(t[0] ?? ""))
            return "Takastan önce AL'ye kilidin dolu değeri (1) konmalı.";
          return null;
        },
        hints: [
          "Hazır satır AL’ye 1 yükledi. Eski kilit değerinin hangi yazmaca gelmesi gerektiğini düşün.",
          "O yazmacı kilitle takas et: eski değer yazmaca gelir.",
        ],
        solution: [
          `XCHG AL, [${addr}]`,
          "AL zaten 1. Takas belleğe 1 yazar. AL’ye 0 geldiyse kilit boştu, 1 geldiyse doluydu.",
          "Gerçek çok işlemcili sistemde LOCK XCHG yazılır.",
        ],
      };
    },
  },
  {
    name: "kilidi bırak",
    make(r, first) {
      const off = first ? 0x200 : pick(r, [0x200, 0x201, 0x210]);
      const addr = `0${off.toString(16).toUpperCase()}h`;
      const v0 = first ? 5 : int(r, 1, 100);
      return {
        kind: "write",
        title: "Kritik bölümden çık",
        prompt: `Kilit [${addr}] baytı. İş bitti: kilidi boşalt. Tek satır yaz.`,
        init: { [mk("b", off)]: 1, AX: v0 },
        code: ["INC AX", ""],
        blanks: [1],
        answer: [`MOV BYTE [${addr}], 0`],
        allowed: ["MOV", "AND", "XOR", "SUB", "DEC"],
        tests: [v0, 0].map((a) => ({
          init: { [mk("b", off)]: 1, AX: a },
          expect: { [mk("b", off)]: 0, AX: (a + 1) & 0xffff },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^MOV \[/.test(t))
            return "Belleğe sabit yazarken boyutu (BYTE) belirt.";
          if (/^MOV AL, 0/.test(t))
            return "Kilit bellekte; yazmaçtaki kopya değil, bellek sıfırlanmalı.";
          return null;
        },
        hints: ["Kilit boşken 0 değerini alır.", "Bayt boyutunu belirt."],
        solution: [`MOV BYTE [${addr}], 0`],
      };
    },
  },
  {
    name: "işi bitince dur",
    make(r, first) {
      const a0 = first ? 6 : int(r, 2, 30);
      return {
        kind: "write",
        title: "Programı durdur",
        prompt:
          "AX'in iki katı hesaplandıktan sonra işlemci dursun; altındaki satır çalışmasın. Boş satırı yaz.",
        init: { AX: a0 },
        code: ["SHL AX, 1", "", "MOV AX, 0FFFFh"],
        blanks: [1],
        answer: ["HLT"],
        allowed: ["HLT", "NOP", "WAIT", "CLI"],
        tests: [a0, 100].map((a) => ({
          init: { AX: a },
          expect: { AX: a * 2 },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === "NOP")
            return "NOP hiçbir şey yapmaz; sonraki satır çalışır.";
          if (t === "CLI")
            return "CLI yalnız INTR kesmelerini kapatır; işlemci çalışmaya devam eder.";
          return null;
        },
        hints: [
          "İşlemciyi durma haline geçiren komut.",
          'Adı İngilizce "halt".',
        ],
        solution: [
          "HLT",
          "Gerçek işlemcide HLT bir kesme ya da RESET bekler; bu modelde program biter.",
        ],
      };
    },
  },
]);

export const L_ESZAMAN: LessonContent = {
  id: "asm8086.a19-eszaman",
  topic: "asm8086.A19.hlt-wait-lock",
  why: "İşlemci tek başına çalışmaz: kesme bekler, yardımcı işlemciyle (8087) eşzamanlanır, başka işlemcilerle belleği paylaşır. HLT, WAIT, ESC ve LOCK bu ilişkileri yönetir.",
  use: "Kesme gelene kadar boşta bekleyen gömülü program, 8087 ile kayan nokta hesabı, çok işlemcili sistemde paylaşılan kuyruk ve sayaç.",
  intro: [
    {
      heading: "HLT ve NOP",
      paragraphs: [
        "HLT (halt) işlemciyi durma haline geçirir. Çıkış yolları: RESET, NMI ya da IF = 1 iken INTR. Bayrakları değiştirmez. Programın bir kesme beklemesi gerektiğinde sonsuz döngüye göre daha uygundur.",
        "NOP (no operation) hiçbir şey yapmaz, bayrakları da değiştirmez; yalnız bir bayt yer kaplar ve kısa süre geçirir.",
      ],
    },
    {
      heading: "WAIT, ESC ve LOCK",
      paragraphs: [
        "WAIT işlemciyi TEST ucu etkin olana kadar bekletir. 8087 bir işlemi bitirince bu ucu etkinleştirir; böylece 8086 sonucu okumadan önce bekler.",
        "ESC (escape) bir komutu yardımcı işlemciye iletir. İşlenen bellekteyse 8086 onu okur ve atar; yardımcı işlemci veri yolundan yakalar.",
        "LOCK bir önektir: sonraki komut süresince veri yolunu kilitler; başka işlemci o arada belleğe erişemez. Kesmeleri etkilemez. LOCK XCHG ile sına ve kur (test-and-set) yapılır.",
      ],
      code: [
        "MOV AL, 1",
        "bekle:",
        "LOCK XCHG AL, [kilit]   ; eski değer AL'ye, 1 belleğe, tek adımda",
        "TEST AL, AL",
        "JNZ bekle               ; doluydu: yeniden dene",
        "...                     ; kritik bölüm",
        "MOV BYTE [kilit], 0     ; kilidi bırak",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "HLT sonrasındaki satır gerçek işlemcide hiçbir zaman yürütülmez demek doğru mu? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AL, 1",
      "XCHG AL, [0200h]",
      "MOV BL, AL",
      "NOP",
      "MOV BYTE [0200h], 0",
      "HLT",
      "MOV BL, 0FFh",
    ],
    init: { AX: 0, BX: 0, [mk("b", 0x200)]: 0 },
    show: ["AL", "BL", mk("b", 0x200)],
    format: "dec",
    assumption:
      "Bayt [0200h] kilit, başlangıçta 0 (boş). LOCK öneki bu denetleyicide çalıştırılmadığı için yazılmadı; tek işlemcide takas yine bölünmezdir.",
    notes: [
      "Başlangıç.",
      "AL = 1.",
      "XCHG: AL = 0 (kilit boştu), [0200h] = 1 (artık dolu).",
      "BL = 0: kilidi aldık.",
      "NOP: hiçbir şey değişmez.",
      "Kilit bırakıldı: [0200h] = 0.",
      "HLT: işlemci durdu; bu modelde program biter.",
    ],
    expect: { AL: 0, BL: 0, [mk("b", 0x200)]: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "HLT komut yürütmeyi durdurur. Örneğin IF = 1 iken kabul edilen bir dış kesme işlemciyi uyandırabilir. Yordam IRET ile dönerse sonraki komuta geçilebilir. Ders modelinde HLT çalışmanın sonudur.",
      ],
    },
    {
      heading: "Denetleyicinin sınırı",
      paragraphs: [
        "Bu uygulamada dış donanım, 8087 ve ikinci işlemci yoktur. WAIT, ESC ve LOCK yazıldığında denetleyici bunu bir iletiyle bildirir ve çalıştırmaz. HLT programı bitirir; gerçek işlemci ise bir kesme ya da RESET bekler.",
        "8087 kayan nokta komutları (FADD, FLD vb.) bu müfredatın dışındadır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Durdur",
      en: "halt (HLT)",
      meaning: "İşlemciyi kesme ya da RESET gelene dek durdurur.",
    },
    {
      tr: "Bekle",
      en: "wait (WAIT)",
      meaning: "TEST ucu etkin olana dek bekler.",
    },
    {
      tr: "Kaçış",
      en: "escape (ESC)",
      meaning: "Komutu yardımcı işlemciye iletir.",
    },
    {
      tr: "Veri yolu kilidi",
      en: "bus lock (LOCK)",
      meaning:
        "Sonraki komut süresince başka işlemcinin belleğe erişimini engeller.",
    },
    {
      tr: "Semafor",
      en: "semaphore",
      meaning: "Paylaşılan kaynağın boş ya da dolu olduğunu gösteren değişken.",
    },
  ],
  mistakes: [
    {
      mistake: "HLT komutunu programı bitiren komut sanmak",
      why: "Eğitim ortamlarında program HLT'de durur.",
      fix: "Gerçek sistemde HLT kesme bekler; DOS programı INT 21h ile, gömülü program sonsuz döngü ya da HLT ile biter.",
    },
    {
      mistake: "Kilidi önce okuyup sonra ayrı bir MOV ile yazmak",
      why: "İki adım yeterli görünür.",
      fix: "Arada başka işlemci girebilir; LOCK XCHG ile tek adımda yap.",
    },
    {
      mistake: "LOCK önekinin kesmeleri kapattığını sanmak",
      why: 'İkisi de "korur".',
      fix: "LOCK yalnız veri yolunu kilitler; kesmeler için CLI.",
    },
  ],
  realWorld: [
    "Çok çekirdekli bugünkü işlemcilerde de kilitler aynı fikirle kurulur: XCHG ya da LOCK önekli komutlar (ör. LOCK CMPXCHG) bölünmez oku–yaz yapar.",
  ],
  exercises: [SYNC_EASY, SYNC_MEDIUM, SYNC_HARD],
  sources: [CTRL_TEXT, MP_TEXT, CTRL_FORM],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_BAYRAK.id]: L_BAYRAK,
  [L_ESZAMAN.id]: L_ESZAMAN,
};
