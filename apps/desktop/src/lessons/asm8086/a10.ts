/** A10 Bellek ve segmentler: bayt sırası, segment:ofset, veri tanımı. Özgün Türkçe anlatım. */
import { hex2, hex4, run } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import { choose, intel, mcq, memFields, nasm } from "./common.ts";

const STORAGE = intel(
  'Bölüm 2.3 "Storage Organization", s. 2-8–2-10 (PDF s. 31–33): bellek 8 bitlik baytlar dizisidir; sözcük her adreste durabilir, ama tek adresteki sözcük 16 bitlik tek aktarımdan yararlanamaz; sözcüğün yüksek anlamlı baytı yüksek adrestedir (Şekil 2-13: 724h adresindeki sözcük 5502h).',
);
const ODD_CLOCKS = intel(
  "Bölüm 2.8, Tablo 2-21 dipnotu (ör. MOV s. 2-61, PDF s. 84): 8086'da tek adresteki her 16 bitlik aktarım için dört saat çevrimi eklenir.",
);
const SEGMENTS = intel(
  'Bölüm 2.3 "Segmentation", s. 2-10 (PDF s. 33): segment en çok 64 KB büyüklüğündedir, 16 baytlık sınırlarda başlar; segmentler bitişik, ayrık ya da üst üste olabilir.',
);
const PHYSICAL = intel(
  'Bölüm 2.3 "Physical Address Generation", s. 2-11–2-13 (PDF s. 34–36): fiziksel adres 20 bittir (0–FFFFFh); segment dört bit sola kaydırılıp ofsete eklenir (Şekil 2-18: 1234h:0022h → 12362h); ofset 64 KB içinde başa sarar; farklı mantıksal adresler aynı fiziksel adrese gidebilir.',
);
const ADDR_SOURCES = intel(
  'Tablo 2-2 "Logical Address Sources", s. 2-13 (PDF s. 36): komut okuma CS:IP, yığın SS:SP, değişken DS, BP tabanlı erişim SS, dizi kaynağı DS:SI, dizi hedefi ES:DI; segment öneki ile başka segment seçilebilir (dizi hedefi hariç).',
);
const NASM_DATA = nasm(
  'Bölüm 3.2.1 "Dx: Declaring Initialized Data" (DB, DW; örnekte dw 0x1234 baytları 34h 12h), 3.2.2 "RESB and Friends" (başlangıç değersiz yer ayırma), 3.2.4 "EQU", 3.2.5 "TIMES".',
);
const NASM_NUM = nasm(
  'Bölüm 3.4.1 "Numeric Constants": onaltılık sayı yazımları (0FFh, 0xFF).',
);

const DATA_NOTE =
  "Bu derslerde veriler DS içinde 0200h ofsetinden başlar ve DS = 0 kabul edilir (denetleyicinin varsayımı; gerçek programda yer çeviriciye ve bölüm ayarına bağlıdır).";

const bytesOf = (w: number) => [w & 0xff, (w >> 8) & 0xff];

// ---------------------------------------------------------------------------
// A10.bellek-duzeni
// ---------------------------------------------------------------------------

const BD_EASY = generator("kolay-bayt-sirasi", 2, "Kolay", [
  {
    name: "sözcükten baytlara",
    make(r, first) {
      let w = first ? 0x5502 : int(r, 0x0101, 0xfefe);
      if ((w & 0xff) === w >> 8) w ^= 0x0001; // iki bayt farklı olsun
      const a = first ? 0x724 : int(r, 0x100, 0x7ff);
      const [lo, hi] = bytesOf(w) as [number, number];
      const askHigh = first ? true : r() < 0.5;
      const at = askHigh ? a + 1 : a;
      return {
        kind: "choice",
        title: "Hangi bayt nerede?",
        prompt: `${hex4(w)} sözcüğü ${hex4(a)} adresine yazıldı. ${hex4(at)} adresindeki bayt hangisi?`,
        code: [],
        questions: [
          mcq(r, "a", "Bayt", hex2(askHigh ? hi : lo), [
            {
              text: hex2(askHigh ? lo : hi),
              why: "8086 küçük uçludur (little-endian): düşük anlamlı bayt düşük adrese, yüksek anlamlı bayt yüksek adrese yazılır.",
            },
            {
              text: hex4(w),
              why: "Bir adreste tek bayt durur; sözcük iki adrese yayılır.",
            },
          ]),
        ],
        hints: ["Düşük bayt → düşük adres."],
        solution: [`${hex4(a)}: ${hex2(lo)}, ${hex4(a + 1)}: ${hex2(hi)}.`],
      };
    },
  },
  {
    name: "baytlardan sözcüğe",
    make(r, first) {
      const lo = first ? 0x34 : int(r, 1, 255);
      let hi = first ? 0x12 : int(r, 1, 255);
      if (hi === lo) hi = (hi % 255) + 1;
      const a = first ? 0x200 : int(r, 0x100, 0x7fe);
      const w = lo | (hi << 8);
      const sw = hi | (lo << 8);
      return {
        kind: "choice",
        title: "Bellek dökümünü oku",
        prompt: `Bellek dökümünde ${hex4(a)}: ${hex2(lo)}, ${hex4(a + 1)}: ${hex2(hi)} görünüyor. ${hex4(a)} adresindeki sözcük kaçtır?`,
        code: [],
        questions: [
          mcq(r, "a", "Sözcük", hex4(w), [
            {
              text: hex4(sw),
              why: "Dökümde baytlar adres sırasıyla görünür; sözcükte ise yüksek adresteki bayt yüksek anlamlıdır.",
            },
            { text: hex2(lo), why: "Sözcük iki bayttan oluşur." },
          ]),
        ],
        hints: ["Dökümü sağdan sola, yüksek adresten başlayarak oku."],
        solution: [
          `Yüksek bayt ${hex2(hi)}, düşük bayt ${hex2(lo)}: ${hex4(w)}.`,
        ],
      };
    },
  },
  {
    name: "tek ve çift adres",
    make(r, first) {
      const bank = [
        {
          q: "8086'da bir sözcük tek adrese yazılabilir mi?",
          a: "Evet; ama okunması ve yazılması daha yavaştır",
          w: [
            {
              text: "Hayır, işlemci hata verir",
              why: "8086 hizalama (alignment) zorunluluğu koymaz; her bayt adresi geçerlidir.",
            },
            {
              text: "Evet ve hiçbir farkı yoktur",
              why: "Tek adresteki sözcük 16 bitlik tek aktarımla okunamaz; iki aktarım gerekir.",
            },
          ],
        },
        {
          q: "0201h adresindeki bir sözcük hangi adresleri kaplar?",
          a: "0201h ve 0202h",
          w: [
            {
              text: "0200h ve 0201h",
              why: "Sözcük verilen adresten başlar ve bir sonraki adrese uzanır.",
            },
            {
              text: "Yalnız 0201h",
              why: "Bir adreste bir bayt durur; sözcük iki bayttır.",
            },
          ],
        },
        {
          q: "Hız için sözcük değişkenleri tercihen nereye konur?",
          a: "Çift adreslere",
          w: [
            {
              text: "Tek adreslere",
              why: "8086'da tek adresteki sözcük ek bir veri yolu çevrimi ister.",
            },
            {
              text: "Fark etmez",
              why: "Intel tablosu tek adresteki her sözcük aktarımı için dört saat çevrimi ekler.",
            },
          ],
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Tek ve çift adres",
        prompt: it.q,
        code: [],
        questions: [mcq(r, "a", "Yanıt", it.a, it.w)],
        hints: [
          "8086 veri yolu 16 bittir ve bir seferde çift adresten başlayan iki bayt taşır.",
        ],
        solution: [it.a],
      };
    },
  },
]);

const BD_MEDIUM = generator("orta-bellek-izle", 1, "Orta", [
  {
    name: "DW baytları",
    make(r, first) {
      const w = first ? 0x1234 : int(r, 0x0101, 0xfffe);
      const code = [`sayi dw ${hex4(w)}`];
      return {
        kind: "predict",
        title: "Sözcük bellekte nasıl durur?",
        prompt: `Değişken 0200h adresinde. İki baytı yaz (onaltılık). ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["b:0x200", "b:0x201"]),
        traps: [
          {
            values: { "b:0x200": (w >> 8) & 0xff, "b:0x201": w & 0xff },
            message: "Baytlar ters: düşük anlamlı bayt düşük adrese yazılır.",
          },
        ],
        hints: ["Düşük bayt → 0200h."],
        solution: [`0200h: ${hex2(w & 0xff)}, 0201h: ${hex2(w >> 8)}.`],
      };
    },
  },
  {
    name: "DB'den sözcüğe",
    make(r, first) {
      const a = first ? 0xcd : int(r, 1, 255);
      const b = first ? 0xab : int(r, 1, 255);
      const code = [`veri db ${hex2(a)}, ${hex2(b)}`];
      return {
        kind: "predict",
        title: "İki bayt, bir sözcük",
        prompt: `Baytlar 0200h'den başlar. 0200h adresindeki sözcük kaçtır? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["w:0x200"]),
        traps: [
          {
            values: { "w:0x200": (a << 8) | b },
            message:
              "İlk yazılan bayt düşük adrestedir ve sözcüğün düşük anlamlı baytıdır.",
          },
        ],
        hints: ["0201h'deki bayt yüksek anlamlıdır."],
        solution: [`Sözcük = ${hex2(b)} ${hex2(a)} → ${hex4((b << 8) | a)}.`],
      };
    },
  },
  {
    name: "tek adresten oku",
    make(r, first) {
      const x = first ? 0x1122 : int(r, 0x0101, 0xfefe);
      const y = first ? 0x3344 : int(r, 0x0101, 0xfefe);
      const code = [`ikili dw ${hex4(x)}, ${hex4(y)}`];
      const v = (x >> 8) | ((y & 0xff) << 8);
      return {
        kind: "predict",
        title: "Sözcükler arasından okumak",
        prompt: `İki sözcük 0200h'den başlar. Tek adres olan 0201h'deki sözcük kaçtır? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["w:0x201"]),
        traps: [
          {
            values: { "w:0x201": y },
            message:
              "İkinci sözcük 0202h'den başlar; 0201h ise birinci sözcüğün yüksek baytından başlar.",
          },
          {
            values: { "w:0x201": (y & 0xff00) | (x >> 8) },
            message: "0202h'deki bayt ikinci sözcüğün düşük baytıdır.",
          },
        ],
        hints: [
          "Önce dört baytı adres sırasıyla yaz: 0200h, 0201h, 0202h, 0203h.",
          "Sonra 0201h ve 0202h baytlarını birleştir.",
        ],
        solution: [
          `Baytlar: ${[...bytesOf(x), ...bytesOf(y)].map(hex2).join(" ")}. 0201h: ${hex2(x >> 8)}, 0202h: ${hex2(y)} → ${hex4(v)}.`,
        ],
      };
    },
  },
]);

const BD_HARD = generator("zor-bellek-yaz", 1, "Zor", [
  {
    name: "dökümden DW",
    make(r) {
      const w = int(r, 0x0101, 0xfefe);
      const [lo, hi] = bytesOf(w) as [number, number];
      return {
        kind: "write",
        title: "Dökümü üreten tanım",
        prompt: `Bellek dökümü 0200h: ${hex2(lo)}, 0201h: ${hex2(hi)} olmalı. Tek bir DW satırı yaz.`,
        init: {},
        code: [""],
        blanks: [0],
        answer: [`sayi dw ${hex4(w)}`],
        allowed: ["DW", "DB"],
        tests: [{ init: {}, expect: { "b:0x200": lo, "b:0x201": hi } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/\bDB\b/.test(t))
            return "Bu soru tek bir sözcük tanımı istiyor: DW.";
          if (t.includes(hex4((lo << 8) | hi).toUpperCase()))
            return "Baytları dökümdeki sırayla yazdın; sözcükte yüksek adresteki bayt yüksek anlamlıdır.";
          return null;
        },
        hints: [
          "DW sayıyı küçük uçlu yazar.",
          "Sözcüğün yüksek baytı 0201h'deki bayttır.",
        ],
        solution: [
          `sayi dw ${hex4(w)}`,
          "İkinci adresteki baytı üst iki haneye, ilk adresteki baytı alt iki haneye yerleştir. DW bunları belleğe düşük bayttan başlayarak yazar.",
        ],
      };
    },
  },
  {
    name: "DB ile sözcük",
    make(r) {
      const w = int(r, 0x0101, 0xfefe);
      const [lo, hi] = bytesOf(w) as [number, number];
      return {
        kind: "write",
        title: "Baytlarla sözcük kur",
        prompt: `0200h adresindeki sözcük ${hex4(w)} olmalı. Yalnız DB kullanarak tek satır yaz.`,
        init: {},
        code: [""],
        blanks: [0],
        answer: [`veri db ${hex2(lo)}, ${hex2(hi)}`],
        allowed: ["DB"],
        tests: [{ init: {}, expect: { "w:0x200": w } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t.replace(/^\w+ /, "").startsWith(`DB ${hex2(hi)}`.toUpperCase()))
            return "Önce yazılan bayt düşük adrese gider ve sözcüğün düşük anlamlı baytı olur.";
          return null;
        },
        hints: ["İki baytı virgülle yaz.", "Önce düşük anlamlı bayt."],
        solution: [`veri db ${hex2(lo)}, ${hex2(hi)}`],
      };
    },
  },
  {
    name: "dört baytlık döküm",
    make(r) {
      const x = int(r, 0x0101, 0xfefe);
      const y = int(r, 0x0101, 0xfefe);
      const b = [...bytesOf(x), ...bytesOf(y)] as number[];
      return {
        kind: "write",
        title: "İki sözcüklük döküm",
        prompt: `Döküm 0200h'den itibaren ${b.map(hex2).join(" ")} olmalı. Tek bir DW satırıyla iki sözcük tanımla.`,
        init: {},
        code: [""],
        blanks: [0],
        answer: [`ikili dw ${hex4(x)}, ${hex4(y)}`],
        allowed: ["DW", "DB"],
        tests: [
          {
            init: {},
            expect: {
              "b:0x200": b[0] as number,
              "b:0x201": b[1] as number,
              "b:0x202": b[2] as number,
              "b:0x203": b[3] as number,
            },
          },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/\bDB\b/.test(t))
            return "Bu soru iki sözcük tanımı istiyor: DW ile iki değer.";
          if (
            t.includes(
              hex4(((b[0] as number) << 8) | (b[1] as number)).toUpperCase(),
            )
          )
            return "Her sözcüğün baytlarını ters çevirmen gerekir: yüksek adresteki bayt yüksek anlamlıdır.";
          return null;
        },
        hints: [
          "Dökümü ikişer bayta böl.",
          "Her çiftte ikinci bayt yüksek anlamlıdır.",
        ],
        solution: [`ikili dw ${hex4(x)}, ${hex4(y)}`],
      };
    },
  },
]);

export const L_BELLEK: LessonContent = {
  id: "asm8086.a10-bellek-duzeni",
  topic: "asm8086.A10.bellek-duzeni",
  why: "Yazmaçlardaki değerler sonunda bellekte saklanır. Bir sözcüğün bellekte hangi sırayla durduğunu bilmeyen, bellek dökümünü yanlış okur ve baytları birbirine karıştırır.",
  use: "Hata ayıklayıcıda bellek dökümü okumak, dosya biçimlerini çözmek, ağdan gelen veriyi yorumlamak.",
  intro: [
    {
      heading: "Adres",
      paragraphs: [
        "8086 belleği art arda dizilmiş 8 bitlik baytlardır; her baytın bir adresi (address) vardır. Sözcük (word) iki bayttır ve art arda iki adresi kaplar: adresi, ilk baytın adresidir.",
      ],
    },
    {
      heading: "Bayt sırası: küçük uçlu",
      paragraphs: [
        '8086 küçük uçludur (little-endian): sözcüğün düşük anlamlı baytı düşük adrese, yüksek anlamlı baytı yüksek adrese yazılır. Bellek dökümü baytları adres sırasıyla gösterdiği için sözcük dökümde "ters" görünür.',
      ],
      table: {
        head: ["Adres", "0724h", "0725h"],
        rows: [
          ["Bayt", "02h", "55h"],
          ["Sözcük", "5502h", "(devamı)"],
        ],
      },
    },
    {
      heading: "Tek ve çift adres",
      paragraphs: [
        "8086 bir sözcüğü her adrese yazabilir; hizalama (alignment) zorunlu değildir. Ama 16 bitlik veri yolu bir seferde çift adresten başlayan iki baytı taşır; tek adresteki sözcük iki aktarım gerektirir ve daha yavaştır.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "0101h adresinde 78h, 0102h adresinde 56h var. İlk adresten okunan sözcük kaçtır? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Küçük uçlu düzende (little-endian) düşük adreste düşük bayt bulunur. 56h × 100h + 78h = 5678h. Tek adresten başlamak değeri değiştirmez, 8086 iki aktarım yapar.",
      ],
    },
    {
      heading: "Bu derslerde veri nerede?",
      paragraphs: [
        `${DATA_NOTE} Bellek alanları "bayt [0200h]" ve "sözcük [0200h]" diye gösterilir.`,
        "Bellekten yazmaca okuma ve yazmaçtan belleğe yazma (bellekli MOV) Adresleme modülünde gelecek; bu derste bellek yalnız veri tanımlarıyla doldurulur.",
      ],
    },
  ],
  terms: [
    {
      tr: "Adres",
      en: "address",
      meaning: "Bir baytın bellekteki sıra numarası.",
    },
    {
      tr: "Küçük uçlu",
      en: "little-endian",
      meaning: "Düşük anlamlı bayt düşük adreste.",
    },
    {
      tr: "Bellek dökümü",
      en: "memory dump",
      meaning: "Baytların adres sırasıyla listesi.",
    },
    {
      tr: "Hizalama",
      en: "alignment",
      meaning: "Sözcüğün çift adreste başlaması.",
    },
  ],
  mistakes: [
    {
      mistake: "Dökümdeki iki baytı yazıldığı sırayla sözcük sanmak",
      why: "Sayılar soldan sağa okunur.",
      fix: "Yüksek adresteki bayt yüksek anlamlıdır: döküm 34 12 ise sözcük 1234h.",
    },
    {
      mistake: "Tek adrese sözcük yazılamayacağını sanmak",
      why: "Bazı işlemciler hizalama ister.",
      fix: "8086 yazar; yalnız daha yavaştır.",
    },
  ],
  realWorld: [
    "Bir resim dosyasının başlığındaki genişlik bilgisi küçük uçlu saklanır; ters okuyan program 256 piksellik resmi 1 piksel sanar.",
  ],
  exercises: [BD_EASY, BD_MEDIUM, BD_HARD],
  sources: [STORAGE, ODD_CLOCKS, NASM_DATA],
};

// ---------------------------------------------------------------------------
// A10.segment-ofset
// ---------------------------------------------------------------------------

const phys = (seg: number, off: number) => ((seg << 4) + off) & 0xfffff;
const hex5 = (n: number) => {
  const d = n.toString(16).toUpperCase().padStart(5, "0");
  return `${/^[A-F]/.test(d) ? "0" : ""}${d}h`;
};

const SO_EASY = generator("kolay-fiziksel-adres", 1, "Kolay", [
  {
    name: "fiziksel adres",
    make(r, first) {
      const seg = first ? 0x1234 : int(r, 0x0100, 0xf000);
      const off = first ? 0x0022 : int(r, 0, 0xffff);
      const p = phys(seg, off);
      const wrong = [
        {
          text: hex5((seg + off) & 0xfffff),
          why: "Segment ve ofset doğrudan toplanmaz: segment önce 16 ile çarpılır (dört bit sola kaydırılır).",
        },
        {
          text: hex5(((off << 4) + seg) & 0xfffff),
          why: "16 ile çarpılan ofset değil segmenttir.",
        },
        {
          text: hex5((seg * 10 + off) & 0xfffff),
          why: "Çarpan onluk 10 değil 16'dır (onaltılıkta 10h).",
        },
      ].filter(
        (w, i, a) =>
          w.text !== hex5(p) && a.findIndex((x) => x.text === w.text) === i,
      );
      return {
        kind: "choice",
        title: "Fiziksel adresi hesapla",
        prompt: `${hex4(seg)}:${hex4(off)} mantıksal adresi hangi fiziksel adrese gider?`,
        code: [],
        questions: [mcq(r, "a", "Fiziksel adres", hex5(p), wrong)],
        hints: [
          "Fiziksel = segment × 16 + ofset.",
          "Onaltılıkta 16 ile çarpmak sağa bir 0 eklemektir.",
        ],
        solution: [
          `${hex4(seg)} × 10h = ${hex5(seg << 4)}; + ${hex4(off)} = ${hex5(p)}.`,
        ],
      };
    },
  },
  {
    name: "varsayılan segment",
    make(r, first) {
      const bank = [
        { q: "İşlemci sıradaki komutu okurken", a: "CS (IP ile)" },
        { q: "PUSH ve POP yığına erişirken", a: "SS (SP ile)" },
        {
          q: "Bir değişkene adresle erişilirken (BP kullanılmıyorsa)",
          a: "DS",
        },
        { q: "BP taban yazmacı olarak kullanılırken", a: "SS" },
      ];
      const it = choose(r, first, bank);
      const all = ["CS (IP ile)", "SS (SP ile)", "DS", "SS", "ES"].filter(
        (x) => x !== it.a && !(it.a.startsWith("SS") && x.startsWith("SS")),
      );
      return {
        kind: "choice",
        title: "Hangi segment?",
        prompt: `${it.q} varsayılan segment hangisidir?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Segment",
            it.a,
            all.slice(0, 3).map((x) => ({
              text: x,
              why: "Intel Tablo 2-2: komut CS, yığın SS, değişken DS, BP tabanlı erişim SS kullanır.",
            })),
          ),
        ],
        hints: ["Her segment yazmacının bir görevi var: kod, yığın, veri, ek."],
        solution: [`${it.a}.`],
      };
    },
  },
  {
    name: "segment kuralları",
    make(r, first) {
      const bank = [
        {
          q: "Bir segment en çok kaç bayttır?",
          a: "64 KB (65.536 bayt)",
          w: ["1 MB", "16 bayt", "256 bayt"],
          why: "Ofset 16 bittir: 0–FFFFh.",
        },
        {
          q: "Segmentler bellekte nerede başlayabilir?",
          a: "16'nın katı olan her adreste",
          w: ["Yalnız 64 KB sınırlarında", "Her adreste", "Yalnız 0 adresinde"],
          why: "Segment değeri 16 ile çarpıldığı için başlangıç 16'nın katıdır.",
        },
        {
          q: "İki segment üst üste binebilir mi?",
          a: "Evet; aynı bayta farklı segment:ofset çiftleriyle ulaşılabilir",
          w: [
            "Hayır, işlemci engeller",
            "Yalnız CS ile DS",
            "Yalnız aynı uzunluktaysa",
          ],
          why: "Intel'e göre segmentler bitişik, ayrık ya da üst üste olabilir.",
        },
        {
          q: "8086 kaç baytlık belleği adresleyebilir?",
          a: "1 MB (20 bitlik adres)",
          w: ["64 KB", "16 MB", "4 GB"],
          why: "Fiziksel adres 20 bittir: 0–FFFFFh.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Segmentasyon",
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
        hints: ["Segment 16 bit, ofset 16 bit, fiziksel adres 20 bit."],
        solution: [it.a],
      };
    },
  },
]);

const SO_MEDIUM = generator("orta-segment-hesap", 1, "Orta", [
  {
    name: "ofseti bul",
    make(r, first) {
      const seg = first ? 0x2000 : int(r, 0x0100, 0xe000);
      const off = first ? 0x0150 : int(r, 0, 0xffff);
      const p = phys(seg, off);
      return {
        kind: "predict",
        title: "Ofseti bul",
        prompt: `Fiziksel adres ${hex5(p)}, segment ${hex4(seg)}. Ofset kaçtır? (onaltılık)`,
        code: [],
        fields: [{ key: "OFSET", label: "Ofset", answer: off, format: "hex" }],
        traps: [
          {
            values: { OFSET: (p - seg) & 0xffff },
            message:
              "Önce segmenti 16 ile çarp (sağa 0 ekle), sonra fiziksel adresten çıkar.",
          },
        ],
        hints: [`${hex4(seg)} × 10h = ${hex5(seg << 4)}.`],
        solution: [`${hex5(p)} − ${hex5(seg << 4)} = ${hex4(off)}.`],
      };
    },
  },
  {
    name: "segmenti bul",
    make(r, first) {
      const seg = first ? 0x0b80 : int(r, 0x0100, 0xe000);
      const off = first ? 0x0000 : int(r, 0, 0xf) * 0x10 * int(r, 0, 1);
      const p = phys(seg, off);
      return {
        kind: "predict",
        title: "Segmenti bul",
        prompt: `Fiziksel adres ${hex5(p)}, ofset ${hex4(off)}. Segment kaçtır? (onaltılık)`,
        code: [],
        fields: [
          { key: "SEGMENT", label: "Segment", answer: seg, format: "hex" },
        ],
        traps: [
          {
            values: { SEGMENT: (p - off) & 0xffff },
            message: "Farkı 16'ya bölmeyi unutma (onaltılıkta sağdaki 0'ı at).",
          },
        ],
        hints: ["Fiziksel − ofset = segment × 16."],
        solution: [
          `${hex5(p)} − ${hex4(off)} = ${hex5(seg << 4)}; ÷ 10h = ${hex4(seg)}.`,
        ],
      };
    },
  },
  {
    name: "aynı bayt, başka çift",
    make(r, first) {
      const s1 = first ? 0x02b0 : int(r, 0x0100, 0xe000);
      const o1 = first ? 0x0013 : int(r, 0x0200, 0xf000);
      const d = first ? 0x10 : int(r, 1, 0x1f);
      const s2 = s1 + d;
      const o2 = o1 - d * 16;
      return {
        kind: "predict",
        title: "Üst üste segmentler",
        prompt: `${hex4(s1)}:${hex4(o1)} ile aynı fiziksel bayta ${hex4(s2)} segmentinden ulaşmak için ofset kaç olmalı? (onaltılık)`,
        code: [],
        fields: [{ key: "OFSET", label: "Ofset", answer: o2, format: "hex" }],
        traps: [
          {
            values: { OFSET: o1 - d },
            message:
              "Segment 1 artınca başlangıç 16 bayt ilerler; ofset 16 azalmalı.",
          },
        ],
        hints: [
          `Segment ${d} arttı: başlangıç ${d} × 16 = ${d * 16} bayt ilerledi.`,
        ],
        solution: [
          `Fiziksel ${hex5(phys(s1, o1))}; ${hex5(s2 << 4)} çıkarılınca ${hex4(o2)}.`,
        ],
      };
    },
  },
]);

const SO_HARD = generator("zor-segment-yaz", 1, "Zor", [
  {
    name: "DS kur",
    make(r) {
      const seg = int(r, 0x0100, 0xe000);
      const p = phys(seg, 0x200);
      return {
        kind: "write",
        title: "Veri segmentini ayarla",
        prompt: `DS:0200h, ${hex5(p)} fiziksel adresine denk gelmeli. DS'ye doğru değeri yükle (segment yazmacına anlık değer doğrudan yazılamaz).`,
        init: {},
        code: ["", ""],
        blanks: [0, 1],
        answer: [`MOV AX, ${hex4(seg)}`, "MOV DS, AX"],
        allowed: ["MOV", "ADD", "SUB", "INC", "DEC"],
        tests: [
          { init: {}, expect: { DS: seg } },
          { init: { AX: 5, DS: 9 }, expect: { DS: seg } },
        ],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^MOV DS, \d/.test(l) || /^MOV DS, 0/.test(l)))
            return "Segment yazmacına anlık değer doğrudan yüklenemez; genel bir yazmaç üzerinden geçir.";
          if (
            t.some(
              (l) =>
                l.includes(hex4(phys(seg, 0)).toUpperCase()) ||
                l.includes(hex4(p).toUpperCase()),
            )
          )
            return "DS'ye fiziksel adres değil, segment değeri (fiziksel − ofset, ÷ 16) yazılır.";
          return null;
        },
        hints: [
          `Segment × 16 = ${hex5(p)} − 0200h.`,
          "Önce AX'e, sonra AX'ten DS'ye.",
        ],
        solution: [
          `MOV AX, ${hex4(seg)}`,
          "MOV DS, AX",
          "Fiziksel adresten ofseti çıkar, kalan tabanı 16’ya böl. DS doğrudan sabit alamadığı için AX üzerinden aktar.",
        ],
      };
    },
  },
  {
    name: "paragraf ilerlet",
    make(r) {
      const n = pick(r, [1, 2, 0x10]);
      const vals = [0x1000, 0x2fff, int(r, 0x100, 0xe000)];
      return {
        kind: "write",
        title: "Segmenti kaydır",
        prompt: `DS'nin gösterdiği segment başlangıcını ${n * 16} bayt ileri taşı (DS'nin önceki değeri ne olursa olsun). Boş üç satırı yaz.`,
        init: { DS: vals[0] as number },
        code: ["", "", ""],
        blanks: [0, 1, 2],
        answer: ["MOV AX, DS", `ADD AX, ${n}`, "MOV DS, AX"],
        allowed: ["MOV", "ADD", "INC"],
        tests: vals.map((v) => ({
          init: { DS: v },
          expect: { DS: (v + n) & 0xffff },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^(ADD|INC) DS/.test(l)))
            return "Segment yazmacıyla aritmetik yapılamaz; değeri genel bir yazmaca al, orada değiştir, geri yaz.";
          if (t.some((l) => l === `ADD AX, ${n * 16}`))
            return `Segmentteki 1, ${n === 1 ? "16 bayt" : "16 bayt (bir paragraf)"} demektir; ${n * 16} bayt için segmente ${n} eklenir.`;
          return null;
        },
        hints: [
          "Segment 1 artarsa başlangıç 16 bayt ilerler.",
          "DS → AX, AX'i artır, AX → DS.",
        ],
        solution: ["MOV AX, DS", `ADD AX, ${n}`, "MOV DS, AX"],
      };
    },
  },
  {
    name: "ES'yi DS'ye eşitle",
    make(r, first) {
      const vals = [
        first ? 0x1234 : int(r, 0x100, 0xf000),
        0xb800,
        int(r, 0x100, 0xf000),
      ];
      return {
        kind: "write",
        title: "Aynı segment",
        prompt: "ES, DS ile aynı segmenti göstermeli. Boş iki satırı yaz.",
        init: { DS: vals[0] as number },
        code: ["", ""],
        blanks: [0, 1],
        answer: ["MOV AX, DS", "MOV ES, AX"],
        allowed: ["MOV"],
        tests: vals.map((v) => ({ init: { DS: v, ES: 7 }, expect: { ES: v } })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^MOV ES, DS/.test(l)))
            return "Segment yazmacından segment yazmacına doğrudan MOV yoktur.";
          return null;
        },
        hints: ["Genel bir yazmaçtan geçir."],
        solution: ["MOV AX, DS", "MOV ES, AX"],
      };
    },
  },
]);

export const L_SEGMENT: LessonContent = {
  id: "asm8086.a10-segment-ofset",
  topic: "asm8086.A10.segment-ofset",
  why: "8086'nın yazmaçları 16 bitlik ama belleği 1 MB büyüklüğündedir. İkisi segment:ofset ile birleştirilir; bu hesabı bilmeyen, programın gerçekte hangi bayta eriştiğini bilemez.",
  use: "Ekran belleğine (ör. B800h segmenti) yazmak, büyük veriyi parçalara bölmek, bellek haritası okumak.",
  intro: [
    {
      heading: "Segment ve ofset",
      paragraphs: [
        "Segment (segment) belleğin en çok 64 KB büyüklüğünde bir bölümüdür. Başlangıcı bir segment yazmacında (CS, DS, SS, ES) tutulur; segment içindeki uzaklık ofsettir (offset). İkisi birlikte mantıksal adrestir (logical address) ve segment:ofset diye yazılır.",
      ],
    },
    {
      heading: "Fiziksel adres",
      paragraphs: [
        "İşlemci 20 bitlik fiziksel adresi (physical address) şöyle üretir: segment dört bit sola kaydırılır (× 16, onaltılıkta sağa bir 0) ve ofset eklenir. 1234h:0022h → 12340h + 0022h = 12362h.",
        "Segmentler 16'nın katı olan adreslerde başlar ve üst üste binebilir; bu yüzden aynı bayta birden çok segment:ofset ile ulaşılabilir.",
      ],
      table: {
        head: ["Erişim", "Varsayılan segment", "Ofset"],
        rows: [
          ["Komut okuma", "CS", "IP"],
          ["Yığın (PUSH, POP)", "SS", "SP"],
          ["Değişken", "DS", "Hesaplanan adres"],
          ["BP tabanlı erişim", "SS", "Hesaplanan adres"],
          ["Dizi kaynağı / hedefi", "DS / ES", "SI / DI"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Fiziksel adres 24690h ve ofset 0090h ise segment nedir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AX, 0B80h", "MOV DS, AX", "MOV BX, DS", "INC BX", "MOV ES, BX"],
    init: { AX: 0, BX: 0, DS: 0, ES: 0 },
    show: ["AX", "BX", "DS", "ES"],
    format: "hex",
    assumption: "Başlangıçta yazmaçlar 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AX = 0B80h.",
      "DS = 0B80h: veri segmenti 0B800h fiziksel adresinde başlıyor.",
      "BX = DS.",
      "BX = 0B81h.",
      "ES = 0B81h: ek segment 0B810h'de, yani DS'den 16 bayt ileride başlıyor. ES:0000h ile DS:0010h aynı bayttır.",
    ],
    expect: { AX: 0x0b80, BX: 0x0b81, DS: 0x0b80, ES: 0x0b81 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Önce ofseti çıkar. 24690h − 0090h = 24600h. Tabanı 10h değerine böl ve 2460h bul. Kontrol 2460h × 10h + 0090h = 24690h.",
      ],
    },
    {
      heading: "Aynı sözcüğü iki adresten oku",
      paragraphs: [
        "1234h:0022h için taban 12340h, toplam 12362h. Segmenti bir artırırsan taban 10h artar. Ofsetten 10h çıkar. 1235h:0012h de 12350h + 12h = 12362h verir.",
        "Burada 34h ve sonraki adreste 12h varsa düşük bayt önce gelir. Sözcük 12h × 100h + 34h = 1234h olur. Bayt sırasını yalnız veriyi birleştirirken uygula. Adres hesabında segment ile ofseti ters çevirme.",
      ],
    },
    {
      heading: "Başa sarma",
      paragraphs: [
        "Ofset 16 bittir; FFFFh'yi aşan ofset segmentin başına sarar (modulo 64 KB). Segment öneki (segment override) ile değişken başka bir segmentten okunabilir; bu, Adresleme modülünde gelecek.",
      ],
    },
  ],
  terms: [
    {
      tr: "Segment",
      en: "segment",
      meaning:
        "En çok 64 KB büyüklüğünde, 16 bayt sınırında başlayan bellek bölümü.",
    },
    {
      tr: "Ofset",
      en: "offset",
      meaning: "Segment başından uzaklık (0–FFFFh).",
    },
    {
      tr: "Mantıksal adres",
      en: "logical address",
      meaning: "segment:ofset çifti.",
    },
    {
      tr: "Fiziksel adres",
      en: "physical address",
      meaning: "20 bitlik gerçek bellek adresi: segment × 16 + ofset.",
    },
    {
      tr: "Paragraf",
      en: "paragraph",
      meaning: "16 bayt; segment değerindeki 1'lik adım.",
    },
  ],
  mistakes: [
    {
      mistake: "Segment ile ofseti doğrudan toplamak",
      why: "İki sayı gibi görünürler.",
      fix: "Önce segmenti 16 ile çarp.",
    },
    {
      mistake: "Segment yazmacına anlık değer yazmak",
      why: "MOV DS, 1234h doğal görünür.",
      fix: "Genel yazmaç üzerinden yükle (A03).",
    },
    {
      mistake: "Her baytın tek bir adresi olduğunu sanmak",
      why: "Fiziksel adres tektir.",
      fix: "Mantıksal adres birden çok olabilir.",
    },
  ],
  realWorld: [
    "DOS döneminde renkli metin ekranı B800h segmentinden başlardı; programlar ES'yi B800h yapıp karakterleri doğrudan oraya yazardı.",
  ],
  exercises: [SO_EASY, SO_MEDIUM, SO_HARD],
  sources: [SEGMENTS, PHYSICAL, ADDR_SOURCES],
};

// ---------------------------------------------------------------------------
// A10.veri-tanimi
// ---------------------------------------------------------------------------

const VT_EASY = generator("kolay-veri-tanimi", 1, "Kolay", [
  {
    name: "kaç bayt",
    make(r, first) {
      const n = first ? 5 : int(r, 2, 20);
      const k = first ? "dw" : pick(r, ["db", "dw"]);
      const ans = n * (k === "dw" ? 2 : 1);
      return {
        kind: "choice",
        title: "Kaç bayt yer kaplar?",
        prompt: `dizi times ${n} ${k} 0 satırı kaç bayt kaplar?`,
        code: [`dizi times ${n} ${k} 0`],
        questions: [
          mcq(
            r,
            "a",
            "Bayt",
            String(ans),
            [
              {
                text: String(k === "dw" ? n : n * 2),
                why:
                  k === "dw"
                    ? "DW her öğe için iki bayt ayırır."
                    : "DB her öğe için bir bayt ayırır.",
              },
              { text: "1", why: "TIMES satırı verilen sayı kadar tekrarlar." },
              ...(n !== 0
                ? [
                    {
                      text: "0",
                      why: "0, öğelerin başlangıç değeridir; yer yine ayrılır.",
                    },
                  ]
                : []),
            ].filter(
              (o, i, a) =>
                o.text !== String(ans) &&
                a.findIndex((x) => x.text === o.text) === i,
            ),
          ),
        ],
        hints: ["DB: 1 bayt, DW: 2 bayt.", "TIMES n: n kez."],
        solution: [`${n} × ${k === "dw" ? 2 : 1} = ${ans} bayt.`],
      };
    },
  },
  {
    name: "etiket ne tutar",
    make(r, first) {
      const v = first ? 7 : int(r, 2, 99);
      const bank = [
        {
          q: `sayi dw ${v} satırında sayi adı neyi gösterir?`,
          a: "Değişkenin bellekteki adresini (ofsetini)",
          w: [
            {
              text: `${v} değerini`,
              why: "Etiket bir adın verildiği yerdir; değer o adresteki bayttır.",
            },
            {
              text: "Bir yazmacı",
              why: "Değişken bellektedir; yazmaç değildir.",
            },
          ],
        },
        {
          q: "resb 10 ile times 10 db 0 arasındaki fark nedir?",
          a: "RESB yalnız yer ayırır, başlangıç değeri vermez",
          w: [
            { text: "RESB 10 bit ayırır", why: "RESB bayt ayırır." },
            {
              text: "Hiç fark yoktur",
              why: "TIMES ile DB değeri de belirler; RESB değersiz (başlatılmamış) yer içindir.",
            },
          ],
        },
        {
          q: "BOY equ 4 satırı bellekte kaç bayt kaplar?",
          a: "Hiç; BOY yalnız bir sabit addır",
          w: [
            {
              text: "4",
              why: "EQU yer ayırmaz; çevirici BOY gördüğü yere 4 yazar.",
            },
            { text: "2", why: "EQU bir veri tanımı değildir." },
          ],
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Tanım ve ad",
        prompt: it.q,
        code: [],
        questions: [mcq(r, "a", "Yanıt", it.a, it.w)],
        hints: [
          "DB/DW yer ayırır ve değer koyar; RESB yalnız yer ayırır; EQU yalnız ad verir.",
        ],
        solution: [it.a],
      };
    },
  },
  {
    name: "metin",
    make(r, first) {
      const s = first ? "OK" : pick(r, ["AB", "HI", "PC", "86"]);
      return {
        kind: "choice",
        title: "Metin tanımı",
        prompt: `mesaj db '${s}', 0 satırı kaç bayt kaplar?`,
        code: [`mesaj db '${s}', 0`],
        questions: [
          mcq(r, "a", "Bayt", "3", [
            {
              text: "2",
              why: "Sondaki 0 da ayrı bir bayttır (metin sonu işareti olarak sık kullanılır).",
            },
            {
              text: "4",
              why: "Tırnaklı metindeki her karakter bir bayttır; 2 karakter + 0.",
            },
            { text: "6", why: "DB ile karakter başına bir bayt ayrılır." },
          ]),
        ],
        hints: ["Her karakter bir bayttır (ASCII kodu)."],
        solution: [`'${s}' iki bayt, 0 bir bayt: toplam 3.`],
      };
    },
  },
]);

const VT_MEDIUM = generator("orta-veri-yerlesim", 1, "Orta", [
  {
    name: "etiket adresi",
    make(r, first) {
      const n = first ? 3 : int(r, 1, 6);
      const k = first ? "db" : pick(r, ["db", "dw"]);
      const code = ["a db 1", "b dw 1234h", `c times ${n} ${k} 0`, "d dw 5"];
      const off = run(code, {}).labels.d ?? 0;
      return {
        kind: "predict",
        title: "Değişken nerede?",
        prompt: `Veriler 0200h'den art arda yerleşir. d değişkeninin adresi (ofseti) kaçtır? (onaltılık)`,
        code,
        fields: [{ key: "d", label: "d adresi", answer: off, format: "hex" }],
        traps: [
          {
            values: { d: off - 1 },
            message: "b bir sözcüktür, iki bayt kaplar.",
          },
        ],
        hints: ["a: 1 bayt, b: 2 bayt, c: ?, sonra d."],
        solution: [
          `a 0200h (1 bayt), b 0201h (2 bayt), c 0203h (${n * (k === "dw" ? 2 : 1)} bayt), d ${hex4(off)}.`,
        ],
      };
    },
  },
  {
    name: "dizinin öğesi",
    make(r, first) {
      const vals = first
        ? [10, 20, 30, 40]
        : [int(r, 1, 999), int(r, 1, 999), int(r, 1, 999), int(r, 1, 999)];
      const i = first ? 2 : int(r, 0, 3);
      const code = [`dizi dw ${vals.join(", ")}`];
      const key = `w:0x${(0x200 + i * 2).toString(16)}`;
      return {
        kind: "predict",
        title: "Sözcük dizisi",
        prompt: `Dizi 0200h'de başlar. ${hex4(0x200 + i * 2)} adresindeki sözcük kaçtır? (onaltılık)`,
        code,
        fields: memFields(code, {}, [key]),
        traps:
          i > 0 && 2 * i < vals.length
            ? [
                {
                  values: { [key]: vals[2 * i] as number },
                  message:
                    "Adres farkı öğe numarası değildir: sözcük dizisinde her öğe 2 bayttır.",
                },
              ]
            : [],
        hints: ["Öğe numarası 0'dan başlar.", "Adres farkını 2'ye böl."],
        solution: [
          `(${hex4(0x200 + i * 2)} − 0200h) ÷ 2 = ${i}: ${i}. öğe ${vals[i]} = ${hex4(vals[i] ?? 0)}.`,
        ],
      };
    },
  },
  {
    name: "metin baytları",
    make(r, first) {
      const s = first ? "Hi" : pick(r, ["AZ", "ok", "Ab", "09"]);
      const code = [`mesaj db '${s}', 0`];
      return {
        kind: "predict",
        title: "Metin bellekte",
        prompt:
          "Baytlar 0200h'den başlar. Üç baytı yaz (onaltılık, ASCII kodları).",
        code,
        fields: memFields(code, {}, ["b:0x200", "b:0x201", "b:0x202"]),
        traps: [
          {
            values: { "b:0x200": s.charCodeAt(1), "b:0x201": s.charCodeAt(0) },
            message:
              "DB ile metin karakter sırasıyla yazılır; bayt sırası kuralı sözcükler içindir.",
          },
        ],
        hints: ["ASCII: 'A' = 41h, 'a' = 61h, '0' = 30h.", "Son bayt 0."],
        solution: [
          `${[...s].map((c) => `'${c}' = ${hex2(c.charCodeAt(0))}`).join(", ")}, 00h.`,
        ],
      };
    },
  },
]);

const VT_HARD = generator("zor-veri-yaz", 1, "Zor", [
  {
    name: "TIMES dizisi",
    make(r) {
      const n = int(r, 3, 8);
      const v = int(r, 1, 500);
      const expect: Record<string, number> = {};
      for (let i = 0; i < n; i++)
        expect[`w:0x${(0x200 + 2 * i).toString(16)}`] = v;
      expect[`w:0x${(0x200 + 2 * n).toString(16)}`] = 0x0909;
      return {
        kind: "write",
        title: "Aynı değerli dizi",
        prompt: `${n} sözcüklük, her öğesi ${v} olan bir dizi tanımla (tek satır). Ardından gelen satır sınır işaretidir; dokunma.`,
        init: {},
        code: ["", "sinir dw 0909h"],
        blanks: [0],
        answer: [`dizi times ${n} dw ${v}`],
        allowed: ["TIMES", "DW", "DB"],
        tests: [{ init: {}, expect }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/\bDB\b/.test(t)) return "Öğeler sözcük olmalı: DW.";
          if (/TIMES/.test(t) && !t.includes(`TIMES ${n} `))
            return `Tekrar sayısı öğe sayısıdır (${n}); bayt sayısı değil.`;
          return null;
        },
        hints: ["times sayı dw değer.", "Tekrar sayısı öğe sayısıdır."],
        solution: [`dizi times ${n} dw ${v}`],
      };
    },
  },
  {
    name: "metin + son",
    make(r) {
      const s = pick(r, ["EVET", "HATA", "TAMAM", "8086"]);
      const expect: Record<string, number> = {};
      [...s].forEach((c, i) => {
        expect[`b:0x${(0x200 + i).toString(16)}`] = c.charCodeAt(0);
      });
      expect[`b:0x${(0x200 + s.length).toString(16)}`] = 0;
      expect[`b:0x${(0x201 + s.length).toString(16)}`] = 0xee;
      return {
        kind: "write",
        title: "Sıfırla biten metin",
        prompt: `'${s}' metnini ve ardından bir 0 baytını tanımla (tek satır). Sonraki satıra dokunma.`,
        init: {},
        code: ["", "isaret db 0EEh"],
        blanks: [0],
        answer: [`mesaj db '${s}', 0`],
        allowed: ["DB", "DW", "TIMES"],
        tests: [{ init: {}, expect }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/\bDW\b/.test(t))
            return "Metin karakterleri bayt olarak tanımlanır: DB.";
          if (!/, *0$/.test(t)) return "Metnin ardından bir 0 baytı gerekir.";
          return null;
        },
        hints: ["db 'metin', 0"],
        solution: [`mesaj db '${s}', 0`],
      };
    },
  },
  {
    name: "karışık yerleşim",
    make(r) {
      const b = int(r, 1, 255);
      const w = int(r, 256, 60000);
      return {
        kind: "write",
        title: "Bayt ve sözcük",
        prompt: `0200h'de değeri ${b} olan bir bayt, hemen ardından (0201h'de) değeri ${w} olan bir sözcük tanımla. Boş iki satırı doldur.`,
        init: {},
        code: ["", ""],
        blanks: [0, 1],
        answer: [`adet db ${b}`, `tutar dw ${w}`],
        allowed: ["DB", "DW", "TIMES"],
        tests: [{ init: {}, expect: { "b:0x200": b, "w:0x201": w } }],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/\bDW\b/.test(t[0] ?? ""))
            return "İlk değişken bir bayt: DW iki bayt kaplar ve sözcük 0202h'ye kayar.";
          if (/\bDB\b/.test(t[1] ?? ""))
            return `${w} bir bayta sığmaz (en çok 255).`;
          return null;
        },
        hints: ["Önce bayt (DB), sonra sözcük (DW)."],
        solution: [
          `adet db ${b}`,
          `tutar dw ${w}`,
          "Sözcük tek adreste (0201h) başlar; 8086'da geçerlidir ama yavaştır.",
        ],
      };
    },
  },
]);

export const L_VERI: LessonContent = {
  id: "asm8086.a10-veri-tanimi",
  topic: "asm8086.A10.veri-tanimi",
  why: "Programın verisi (sayaçlar, tablolar, metinler) bellekte tanımlanır. Tanımın kaç bayt kapladığını ve nereye yerleştiğini bilmek, sonraki modüllerde bu verilere adresle erişmenin temelidir.",
  use: "Değişken, dizi, metin ve sabit tanımlamak; tabloların bellekteki yerini hesaplamak.",
  intro: [
    {
      heading: "DB, DW, TIMES, RESB, EQU",
      paragraphs: [
        "Bunlar çevirici yönergeleridir (directive): işlemci komutu değildir, çeviriciye belleğe ne konacağını söyler. Satır başındaki ad (etiket), verinin adresini gösterir.",
      ],
      table: {
        head: ["Satır", "Ne yapar", "Bayt"],
        rows: [
          ["adet db 5", "Bir bayt, değeri 5", "1"],
          ["sayi dw 1234h", "Bir sözcük (34h 12h)", "2"],
          ["dizi dw 1, 2, 3", "Üç sözcük", "6"],
          ["tablo times 8 db 0", "Sekiz bayt, hepsi 0", "8"],
          ["mesaj db 'Hi', 0", "Karakterler ve 0", "3"],
          ["tampon resb 16", "16 bayt, değer verilmez", "16"],
          ["BOY equ 4", "Sabit ad; yer ayırmaz", "0"],
        ],
      },
    },
    {
      heading: "Yerleşim",
      paragraphs: [
        "Tanımlar yazıldıkları sırayla art arda yerleşir; aralarında boşluk bırakılmaz. Bir değişkenin adresi, öncekilerin bayt sayıları toplanarak bulunur.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "0200h ofsetinde bir DB, ardından üç DW var. Sonraki boş ofseti bul. Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "DB bir bayt, üç sözcük altı bayt yer kaplar. İlk sözcük 0201h adresinde başlar. Son bayt 0206h, ilk boş yer 0207h olur. Araya hizalama yönergesi konmadığını varsaydık.",
      ],
    },
    {
      heading: "Bu derslerde",
      paragraphs: [
        DATA_NOTE,
        "Değişkene adıyla erişmek (MOV AX, [sayi]) Adresleme modülünde gelecek.",
      ],
    },
  ],
  terms: [
    {
      tr: "Yönerge",
      en: "directive",
      meaning: "Çeviriciye verilen, işlemcinin yürütmediği talimat.",
    },
    { tr: "Değişken", en: "variable", meaning: "Adı olan bellek yeri." },
    { tr: "Dizi", en: "array", meaning: "Aynı boyda art arda öğeler." },
    {
      tr: "Başlatılmamış veri",
      en: "uninitialized data",
      meaning: "RESB ile ayrılan, değeri belirtilmeyen yer.",
    },
  ],
  mistakes: [
    {
      mistake: "Etiketin değeri tuttuğunu sanmak",
      why: "Yüksek seviyeli dillerde ad değeri temsil eder.",
      fix: "Etiket adrestir; değer o adresteki baytlardır.",
    },
    {
      mistake: "DW dizisinde öğe adresini 1'er artırmak",
      why: "Öğe sayısı ile bayt sayısı karıştırılır.",
      fix: "Sözcük dizisinde adım 2'dir.",
    },
    {
      mistake: "EQU'nun yer ayırdığını sanmak",
      why: "Satır bir tanım gibi görünür.",
      fix: "EQU yalnız sabit ad verir.",
    },
  ],
  realWorld: [
    "Bir oyunun yüksek skor tablosu bellekte TIMES ile ayrılmış bir sözcük dizisidir.",
  ],
  exercises: [VT_EASY, VT_MEDIUM, VT_HARD],
  sources: [NASM_DATA, NASM_NUM, STORAGE],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_BELLEK.id]: L_BELLEK,
  [L_SEGMENT.id]: L_SEGMENT,
  [L_VERI.id]: L_VERI,
};
