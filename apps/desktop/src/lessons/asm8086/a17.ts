/** A17 Uyumluluk, makine kodu, yönergeler ve komut süreleri. Özgün Türkçe anlatım (0.6C.10). */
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
  fields,
  h2,
  h4,
  intel,
  mcq,
  mk,
  nasm,
  traceText,
} from "./common.ts";

const ENC_TEXT = intel(
  'Bölüm 4 "Machine Instruction Encoding and Decoding", s. 4-18–4-20 (PDF s. 257–259), Şekil 4-20 ve Tablo 4-8, 4-9, 4-10: ilk baytta 6 bitlik işlem kodu, D (yön) ve W (bayt/sözcük) bitleri; ikinci baytta MOD, REG, R/M alanları; 16 bitlik anlık değerde düşük bayt önce.',
);
const ENC_TABLE = intel(
  "Bölüm 4, Tablo 4-12 (s. 4-22–4-26, PDF s. 261–265) ve Tablo 4-13 (s. 4-27 ve sonrası, PDF s. 266–274): 88/89 MOV, 00/01 ADD, 04/05 ADD AL/AX anlık, B0–B7 ve B8–BF MOV yazmaç anlık.",
);
const ISA_TEXT = intel(
  'Bölüm 2.7 "Instruction Set", s. 2-30 (PDF s. 53) ve Tablo 2-21: 8086 komutları ve işlenen biçimleri; kaydırma sayısı 1 ya da CL, IMUL tek işlenenli, PUSH yalnız yazmaç ya da bellek.',
);
const CLK_TEXT = intel(
  "Bölüm 2.8, Tablo 2-21 saat sütunu (Clocks): ADD s. 2-52 (PDF s. 75), CMP s. 2-53 (PDF s. 76), DEC s. 2-54 (PDF s. 77), INC s. 2-55 (PDF s. 78), LOOP s. 2-60 (PDF s. 83), MOV ve MUL s. 2-61 (PDF s. 84), SHL s. 2-65 (PDF s. 88), SUB ve XCHG s. 2-67 (PDF s. 90), XOR s. 2-68 (PDF s. 91); koşullu atlama 16 ya da 4 saat (s. 2-56–2-58).",
);
const CLK_NOTE = intel(
  'Bölüm 2.8 "Instruction Set Reference Information", s. 2-48 (PDF s. 71): süreler saat periyodu sayısıdır; 5 MHz\'te bir periyot 200 ns. Bellek işlenenlerinde +EA kadar ek süre vardır; tek adresli sözcük aktarımında 8086 için 4 saat eklenir.',
);
const NASM_DIR = nasm(
  "Bölüm 2.2 (MASM kullanıcıları için farklar), 3.2.4 EQU, 3.9 yerel etiketler, 8.1 BITS, 8.11 CPU, 9.1 bin biçimi ve ORG.",
);

const R16 = ["AX", "CX", "DX", "BX", "SP", "BP", "SI", "DI"] as const;
const R8 = ["AL", "CL", "DL", "BL", "AH", "CH", "DH", "BH"] as const;
/** Sorularda SP ve BP dışındaki genel yazmaçlar kullanılır. */
const SAFE16 = [0, 1, 2, 3, 6, 7];
const bits3 = (n: number) => n.toString(2).padStart(3, "0");
const hx = (b: number[]) =>
  b.map((x) => x.toString(16).toUpperCase().padStart(2, "0")).join(" ");
const modrm = (src: number, dst: number) => 0xc0 | (src << 3) | dst;

// ---------------------------------------------------------------------------
// Ders 1: Makine kodu okuma
// ---------------------------------------------------------------------------

const MC_EASY = generator("makine-kodu-kolay", 1, "Kolay", [
  {
    name: "REG kodu",
    make(r, first) {
      const i = first ? 3 : int(r, 0, 7);
      const w = first ? 1 : int(r, 0, 1);
      const reg = (w ? R16 : R8)[i] as string;
      const other = (w ? R8 : R16)[i] as string;
      const wrong = pickDistinct(
        r,
        [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => x !== i && x !== (i + 4) % 8),
        2,
      ).map((x) => ({
        text: bits3(x),
        why: `${bits3(x)} = ${(w ? R16 : R8)[x]} (W = ${w}).`,
      }));
      return {
        kind: "choice",
        title: "Yazmacın 3 bitlik kodu",
        prompt: `W = ${w} iken ${reg} yazmacının REG alanındaki kodu nedir?`,
        code: [],
        questions: [
          mcq(r, "a", "REG", bits3(i), [
            ...wrong,
            {
              text: bits3((i + 4) % 8),
              why: `Bu kod ${(w ? R16 : R8)[(i + 4) % 8]}. Aynı kod W'ye göre ${reg} ya da ${other} olur.`,
            },
          ]),
        ],
        hints: [
          "Sıra: AX CX DX BX SP BP SI DI (W = 1); AL CL DL BL AH CH DH BH (W = 0).",
          "Kod sıradaki yerin ikilik yazılışıdır (0'dan başlar).",
        ],
        solution: [
          `${reg}: ${i}. sırada → ${bits3(i)}. Aynı kod W = ${1 - w} iken ${other} demektir.`,
        ],
      };
    },
  },
  {
    name: "MOD alanı",
    make(r, first) {
      const rows = [
        { m: "11", a: "İki işlenen de yazmaç; yer değiştirme yok" },
        { m: "00", a: "Bellek işleneni, yer değiştirme yok (R/M = 110 hariç)" },
        { m: "01", a: "Bellek işleneni, 8 bitlik yer değiştirme var" },
        { m: "10", a: "Bellek işleneni, 16 bitlik yer değiştirme var" },
      ];
      const x = choose(r, first, rows);
      return {
        kind: "choice",
        title: "MOD ne söyler?",
        prompt: `İkinci baytta MOD = ${x.m}b. Bu ne demektir?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Anlam",
            x.a,
            rows
              .filter((y) => y.m !== x.m)
              .map((y) => ({ text: y.a, why: `Bu MOD = ${y.m}b.` })),
          ),
        ],
        hints: [
          "MOD = 11 yazmaç kipidir.",
          "Bellek kiplerinde MOD, ardından gelen yer değiştirme baytlarının sayısını söyler.",
        ],
        solution: rows.map((y) => `${y.m}: ${y.a}`),
      };
    },
  },
  {
    name: "kaç bayt",
    make(r, first) {
      const v = first ? 0x1234 : int(r, 0x100, 0xfff0);
      const bank = [
        {
          c: `MOV ${pick(r, ["AX", "BX", "SI"])}, ${h4(v)}`,
          n: 3,
          why: "İşlem kodu + 2 baytlık anlık değer.",
        },
        {
          c: `MOV ${pick(r, ["AL", "CL", "BH"])}, ${h2(v & 0xff)}`,
          n: 2,
          why: "İşlem kodu + 1 baytlık anlık değer.",
        },
        { c: "MOV AX, BX", n: 2, why: "İşlem kodu + MOD-REG-R/M baytı." },
        {
          c: `INC ${pick(r, ["AX", "CX", "SI"])}`,
          n: 1,
          why: "16 bitlik yazmaç INC tek bayttır (Tablo 2-21).",
        },
        {
          c: `ADD AX, ${h4(v)}`,
          n: 3,
          why: "Akümülatöre anlık: işlem kodu + 2 bayt.",
        },
      ];
      const x = first ? (bank[0] as (typeof bank)[number]) : pick(r, bank);
      return {
        kind: "choice",
        title: "Komut uzunluğu",
        prompt: `${x.c} komutu kaç bayt yer kaplar?`,
        code: [x.c],
        questions: [
          mcq(
            r,
            "a",
            "Bayt",
            String(x.n),
            [1, 2, 3, 4]
              .filter((k) => k !== x.n)
              .map((k) => ({
                text: String(k),
                why:
                  k > x.n
                    ? "Fazla bayt sayıldı."
                    : "Eksik bayt sayıldı: anlık değer ve MOD baytı da komuta dahildir.",
              })),
          ),
        ],
        hints: [
          "İşlem kodu 1 bayt.",
          "Anlık değer bayt ise 1, sözcük ise 2 bayt ekler; iki yazmaçlı biçim MOD baytı ekler.",
        ],
        solution: [`${x.n} bayt. ${x.why}`],
      };
    },
  },
]);

const MC_MEDIUM = generator("makine-kodu-orta", 2, "Orta", [
  {
    name: "anlık yükle",
    make(r, first) {
      const i = first ? 0 : (pick(r, SAFE16) as number);
      let v = first ? 0x1234 : int(r, 0x101, 0xfffe);
      if ((v & 0xff) === v >> 8) v ^= 1;
      const lo = v & 0xff;
      const hi = v >> 8;
      const ans = hx([0xb8 + i, lo, hi]);
      return {
        kind: "choice",
        title: "Komutu makine koduna çevir",
        prompt: `MOV ${R16[i]}, ${h4(v)} komutunun makine kodu nedir? (Biçim: 1011 w reg, ardından veri.)`,
        code: [`MOV ${R16[i]}, ${h4(v)}`],
        questions: [
          mcq(r, "a", "Baytlar", ans, [
            {
              text: hx([0xb8 + i, hi, lo]),
              why: "16 bitlik değerin düşük baytı önce gelir (küçük uçlu).",
            },
            {
              text: hx([0xb0 + i, lo, hi]),
              why: "W = 0 bayt yazmacıdır; sözcük yazmacı için W = 1 (B8–BF).",
            },
            {
              text: hx([0xb8 + ((i + 1) % 8), lo, hi]),
              why: `Bu REG kodu ${R16[(i + 1) % 8]}.`,
            },
          ]),
        ],
        hints: [
          "İlk bayt 1011 1 rrr: B8 + yazmaç kodu.",
          "Veri: önce düşük bayt, sonra yüksek bayt.",
        ],
        solution: [
          `B8 + ${i} (${R16[i]} = ${bits3(i)}) = ${hx([0xb8 + i])}; veri ${hx([lo])} ${hx([hi])} → ${ans}.`,
        ],
      };
    },
  },
  {
    name: "yazmaçtan yazmaca",
    make(r, first) {
      const [d, s] = first
        ? [0, 3]
        : (pickDistinct(r, SAFE16, 2) as [number, number]);
      const ans = hx([0x89, modrm(s, d)]);
      return {
        kind: "choice",
        title: "MOV yazmaç, yazmaç",
        prompt: `MOV ${R16[d]}, ${R16[s]} komutunun 89h işlem koduyla (D = 0: REG kaynak) kodlanışı nedir?`,
        code: [`MOV ${R16[d]}, ${R16[s]}`],
        questions: [
          mcq(r, "a", "Baytlar", ans, [
            {
              text: hx([0x89, modrm(d, s)]),
              why: `D = 0 iken REG kaynağı (${R16[s]}), R/M hedefi gösterir; burada yerleri ters.`,
            },
            {
              text: hx([0x89, (s << 3) | d]),
              why: "MOD = 00 bellek kipidir; iki yazmaç için MOD = 11.",
            },
            {
              text: hx([0x88, modrm(s, d)]),
              why: "88h W = 0, bayt yazmaçları içindir.",
            },
          ]),
        ],
        hints: [
          "İkinci bayt: MOD(2) REG(3) R/M(3); iki yazmaçta MOD = 11.",
          `D = 0: REG = kaynak (${R16[s]}), R/M = hedef.`,
        ],
        solution: [
          `11 ${bits3(s)} ${bits3(d)}b = ${hx([modrm(s, d)])} → ${ans}. Intel'in D = 1 biçimi (8Bh, REG = hedef) de aynı komutu kodlar; çeviriciler birini seçer.`,
        ],
      };
    },
  },
  {
    name: "ADD kodla",
    make(r, first) {
      const [d, s] = first
        ? [1, 2]
        : (pickDistinct(r, SAFE16, 2) as [number, number]);
      const ans = hx([0x01, modrm(s, d)]);
      return {
        kind: "choice",
        title: "ADD yazmaç, yazmaç",
        prompt: `ADD ${R16[d]}, ${R16[s]} komutunun 01h işlem koduyla (000000 d w, D = 0) kodlanışı nedir?`,
        code: [`ADD ${R16[d]}, ${R16[s]}`],
        questions: [
          mcq(r, "a", "Baytlar", ans, [
            {
              text: hx([0x89, modrm(s, d)]),
              why: "89h MOV komutunun işlem kodudur.",
            },
            {
              text: hx([0x03, modrm(s, d)]),
              why: `03h D = 1'dir: REG hedef olur ve bu bayt ADD ${R16[s]}, ${R16[d]} anlamına gelir.`,
            },
            {
              text: hx([0x00, modrm(s, d)]),
              why: "00h W = 0, bayt toplamasıdır.",
            },
          ]),
        ],
        hints: [
          "ADD için ilk 6 bit 000000; D = 0, W = 1 → 01h.",
          "İkinci bayt MOV komutundaki gibi kurulur.",
        ],
        solution: [
          `01h, 11 ${bits3(s)} ${bits3(d)}b = ${hx([modrm(s, d)])} → ${ans}.`,
        ],
      };
    },
  },
]);

const MC_HARD = generator("makine-kodu-zor", 1, "Zor", [
  {
    name: "anlık yükleme çöz",
    make(r, first) {
      const i = first ? 3 : (pick(r, SAFE16) as number);
      const v = first ? 0x012c : int(r, 0x101, 0xfffe);
      const reg = R16[i] as string;
      return {
        kind: "write",
        title: "Baytları komuta çevir",
        prompt: `Bellekte şu makine kodu var: ${hx([0xb8 + i, v & 0xff, v >> 8])}. Bu komutu NASM sözdizimiyle yaz.`,
        init: {},
        code: [""],
        blanks: [0],
        answer: [`MOV ${reg}, ${h4(v)}`],
        allowed: ["MOV"],
        tests: [
          {
            init: { AX: 1, BX: 2, CX: 3, DX: 4, SI: 5, DI: 6 },
            expect: {
              [reg]: v,
              ...Object.fromEntries(
                SAFE16.filter((k) => k !== i).map((k) => [
                  R16[k] as string,
                  [1, 3, 4, 2, 0, 0, 5, 6][k] as number,
                ]),
              ),
            },
          },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          const swapped = ((v & 0xff) << 8) | (v >> 8);
          if (
            t.endsWith(h4(swapped).toUpperCase()) ||
            t.endsWith(String(swapped))
          )
            return "Sayının bayt sırası ters: ilk veri baytı düşük bayttır.";
          if (/^MOV [A-D]L|^MOV [A-D]H/.test(t))
            return "B8–BF sözcük yazmacına yükler (W = 1).";
          if (!t.startsWith(`MOV ${reg}`))
            return "İlk baytın son 3 biti yazmacı söyler: B8h'den ne kadar büyük?";
          return null;
        },
        hints: [
          "İlk bayt B8 + yazmaç kodu.",
          "Ardındaki iki bayt: düşük, yüksek.",
        ],
        solution: [
          `MOV ${reg}, ${h4(v)}`,
          `${hx([0xb8 + i])} − B8 = ${i} → ${reg}; veri ${hx([v & 0xff])} ${hx([v >> 8])} = ${h4(v)}.`,
        ],
      };
    },
  },
  {
    name: "MOV çöz",
    make(r, first) {
      const [d, s] = first
        ? [0, 3]
        : (pickDistinct(r, SAFE16, 2) as [number, number]);
      const D = R16[d] as string;
      const S = R16[s] as string;
      const v0 = first ? 0x1111 : int(r, 1, 0xfffe);
      return {
        kind: "write",
        title: "89h baytlarını çöz",
        prompt: `Makine kodu: ${hx([0x89, modrm(s, d)])}. 89h = MOV, D = 0 (REG kaynak), W = 1. Komutu yaz.`,
        init: { [S]: v0 },
        code: [""],
        blanks: [0],
        answer: [`MOV ${D}, ${S}`],
        allowed: ["MOV", "XCHG"],
        tests: [v0, 0x8001].map((v) => ({
          init: { [S]: v, [D]: 0x5a5a },
          expect: { [D]: v, [S]: v },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === `MOV ${S}, ${D}`)
            return "D = 0 iken REG alanı kaynaktır; hedef R/M alanındadır.";
          if (/^XCHG/.test(t)) return "89h MOV işlem kodudur; takas değil.";
          return "İkinci baytı ikilik yaz: 11 (MOD) rrr (REG) mmm (R/M).";
        },
        hints: [
          `${hx([modrm(s, d)])} sayısını ikilik yaz ve 2-3-3 bit olarak böl.`,
          "REG kaynak, R/M hedef.",
        ],
        solution: [
          `MOV ${D}, ${S}`,
          `${hx([modrm(s, d)])} = 11 ${bits3(s)} ${bits3(d)}b: REG ${S}, R/M ${D}.`,
        ],
      };
    },
  },
  {
    name: "ADD çöz",
    make(r, first) {
      const [d, s] = first
        ? [1, 2]
        : (pickDistinct(r, SAFE16, 2) as [number, number]);
      const D = R16[d] as string;
      const S = R16[s] as string;
      const a0 = first ? 10 : int(r, 1, 1000);
      const b0 = first ? 5 : int(r, 1, 1000);
      return {
        kind: "write",
        title: "01h baytlarını çöz",
        prompt: `Makine kodu: ${hx([0x01, modrm(s, d)])}. 01h = ADD, D = 0, W = 1. Komutu yaz.`,
        init: { [D]: a0, [S]: b0 },
        code: [""],
        blanks: [0],
        answer: [`ADD ${D}, ${S}`],
        allowed: ["ADD", "MOV", "SUB", "ADC"],
        tests: [
          [a0, b0],
          [100, 7],
          [65535, 2],
        ].map(([a, b]) => ({
          init: { [D]: a as number, [S]: b as number, CF: 0 },
          expect: {
            [D]: ((a as number) + (b as number)) & 0xffff,
            [S]: b as number,
          },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === `ADD ${S}, ${D}`)
            return "D = 0: REG alanı kaynak, R/M alanı hedeftir.";
          if (/^MOV/.test(t))
            return "MOV komutunun işlem kodu 88h/89h'dir; 00h/01h toplamadır.";
          return null;
        },
        hints: [
          "01h = ADD, sözcük, D = 0.",
          "İkinci baytı 2-3-3 bit olarak böl.",
        ],
        solution: [`ADD ${D}, ${S}`],
      };
    },
  },
]);

export const L_MAKINE: LessonContent = {
  id: "asm8086.a17-makine",
  topic: "asm8086.A17.makine-kodu",
  why: "Çeviricinin ürettiği şey baytlardır. Hata ayıklayıcıda bellek dökümü okumak, bir programın ne yaptığını baytlarından anlamak ya da kodun kaç bayt tuttuğunu hesaplamak için komutların nasıl kodlandığını bilmek gerekir.",
  use: "Hata ayıklayıcıda bellek dökümü okuma, ters mühendislik (reverse engineering), önyükleme sektörü gibi sınırlı yer sorunları, çevirici ve öykünücü yazma.",
  intro: [
    {
      heading: "Komutun biçimi",
      paragraphs: [
        "8086 komutları 1–6 bayttır. Çoğunda ilk bayt 6 bitlik işlem kodu (opcode), D (direction) ve W (word) bitlerinden oluşur. W = 1 sözcük, W = 0 bayt işlemidir. D = 1 ise ikinci bayttaki REG alanı hedef, D = 0 ise kaynaktır.",
        "İkinci bayt MOD(2) REG(3) R/M(3) biçimindedir. MOD = 11 iken R/M de bir yazmaçtır. Ardından varsa yer değiştirme (displacement) ve anlık değer gelir; 16 bitlik değerlerde düşük bayt önce yazılır.",
      ],
      table: {
        head: ["Kod", "W = 1", "W = 0"],
        rows: R16.map((x, i) => [bits3(i), x, R8[i] as string]),
      },
    },
    {
      heading: "Örnekler",
      paragraphs: [
        "MOV yazmaç, anlık değer kısa bir biçim kullanır: 1011 W rrr ve ardından veri. MOV BX, 012Ch → BB 2C 01 (B8 + 3, düşük bayt 2C, yüksek bayt 01).",
        "MOV AX, BX → 89 D8: 89h = 100010 0 1 (D = 0, W = 1); D8h = 11 011 000 (MOD yazmaç, REG = BX kaynak, R/M = AX hedef). ADD AX, BX aynı ikinci baytı 01h ile kullanır: 01 D8.",
      ],
      code: [
        "MOV BX, 012Ch   ; BB 2C 01",
        "MOV AX, BX      ; 89 D8",
        "ADD AX, BX      ; 01 D8",
        "ADD AL, 5       ; 04 05",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "B8 34 12 baytları 0100h adresinden başlıyor. Hedef, değer ve sonraki ofset nedir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV BX, 012Ch", "MOV AX, BX", "ADD AX, BX", "ADD AL, 5"],
    init: { AX: 0, BX: 0 },
    show: ["AX", "BX"],
    format: "hex",
    assumption:
      "Değerler çalıştırmanın sonucudur; her satırın makine kodu açıklamada elle çözüldü.",
    notes: [
      "Başlangıç.",
      "BB 2C 01: 1011 1 011 → MOV BX, anlık; veri 012Ch. BX = 012Ch.",
      "89 D8: MOV, D = 0, W = 1; 11 011 000 → AX ← BX. AX = 012Ch.",
      "01 D8: ADD, aynı ikinci bayt → AX ← AX + BX = 0258h.",
      "04 05: ADD AL, anlık 8 bit → AL = 58h + 5 = 5Dh, AX = 025Dh.",
    ],
    expect: { AX: 0x025d, BX: 0x012c },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "B8, AX’e 16 bit sabit yükleme kodudur. Düşük bayt 34h, yüksek bayt 12h olduğundan AX = 1234h. Üç bayt tüketilir ve sonraki ofset 0103h olur.",
      ],
    },
    {
      heading: "Bir komutun birden çok kodu",
      paragraphs: [
        "MOV AX, BX hem 89 D8 (D = 0) hem 8B C3 (D = 1) olarak kodlanabilir; ikisi de doğrudur. Hangisini seçeceği çeviriciye bağlıdır. Bu dersteki sorular D = 0 biçimini kullanır.",
        "Bellek işlenenli biçimlerde MOD ve R/M birlikte adresleme kipini (ör. [BX+SI+disp]) seçer (Tablo 4-10). Bu ders yalnız yazmaç kipini ve anlık değerleri sorar.",
      ],
    },
  ],
  terms: [
    {
      tr: "Makine kodu",
      en: "machine code",
      meaning: "İşlemcinin çalıştırdığı baytlar.",
    },
    {
      tr: "İşlem kodu",
      en: "opcode",
      meaning: "Komut türünü belirten bitler.",
    },
    {
      tr: "Yön ve genişlik bitleri",
      en: "D and W bits",
      meaning: "REG'in hedef mi kaynak mı olduğu ve bayt mı sözcük mü olduğu.",
    },
    {
      tr: "MOD-REG-R/M baytı",
      en: "ModR/M byte",
      meaning: "İşlenenleri ve adresleme kipini kodlayan ikinci bayt.",
    },
  ],
  mistakes: [
    {
      mistake: "16 bitlik değeri yüksek bayt önce okumak",
      why: "Sayı soldan sağa yazılır.",
      fix: "8086 küçük uçludur: BB 2C 01 → 012Ch.",
    },
    {
      mistake: "REG'i her zaman hedef sanmak",
      why: "Assembly'de hedef soldadır.",
      fix: "D bitine bak: D = 0 iken REG kaynaktır.",
    },
    {
      mistake: "Kodu W'ye bakmadan çözmek",
      why: "000 kodu AX de AL de olabilir.",
      fix: "Önce W: 1 sözcük, 0 bayt yazmacı.",
    },
  ],
  realWorld: [
    "Hata ayıklayıcılar (ör. DOS'taki DEBUG) bellek dökümünü bu tablolarla komutlara geri çevirir; bu işleme disassembly denir.",
  ],
  exercises: [MC_EASY, MC_MEDIUM, MC_HARD],
  sources: [ENC_TEXT, ENC_TABLE],
};

// ---------------------------------------------------------------------------
// Ders 2: 8086 sınırları ve sonraki x86 farkları
// ---------------------------------------------------------------------------

const LIM_EASY = generator("sinir-kolay", 1, "Kolay", [
  {
    name: "8086'da geçerli mi",
    make(r, first) {
      const n = first ? 4 : int(r, 2, 7);
      const valid = first
        ? "SHL AX, CL"
        : pick(r, ["SHL AX, CL", "SHL AX, 1", "PUSH BX", "IMUL BX", "PUSHF"]);
      return {
        kind: "choice",
        title: "Hangisi 8086 komutu?",
        prompt: "Hangisi 8086'da geçerlidir?",
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Komut",
            valid,
            [
              {
                text: `SHL AX, ${n}`,
                why: "1'den büyük sabit kaydırma sayısı 80186 ile geldi; 8086'da sayı 1 ya da CL.",
              },
              {
                text: `PUSH ${n * 100}`,
                why: "Sabit itmek 80186 ile geldi; 8086'da önce yazmaca yükle.",
              },
              {
                text: `IMUL AX, BX, ${n}`,
                why: "Üç işlenenli IMUL sonradan geldi; 8086'da IMUL tek işlenenli.",
              },
              {
                text: "MOV EAX, 1",
                why: "32 bitlik yazmaçlar 80386 ile geldi.",
              },
            ].slice(0, 3),
          ),
        ],
        hints: [
          "8086'da kaydırma sayısı 1 ya da CL.",
          "8086 yazmaçları 16 bitlik; PUSH yalnız yazmaç ya da bellek.",
        ],
        solution: [valid],
      };
    },
  },
  {
    name: "yazmaç var mı",
    make(r, first) {
      const ok = first ? "SI" : pick(r, ["SI", "BP", "ES", "DX", "SS"]);
      return {
        kind: "choice",
        title: "8086 yazmacı",
        prompt: "Hangisi 8086'nın bir yazmacıdır?",
        code: [],
        questions: [
          mcq(r, "a", "Yazmaç", ok, [
            {
              text: "ESI",
              why: "E ile başlayan 32 bitlik yazmaçlar 80386'dadır.",
            },
            { text: "FS", why: "FS ve GS segment yazmaçları 80386 ile geldi." },
            { text: "R8", why: "R8–R15 64 bitlik x86'dadır." },
          ]),
        ],
        hints: [
          "8086: AX BX CX DX SI DI BP SP, CS DS SS ES, IP, bayraklar.",
          "E ve R önekli adlar sonraki işlemcilerindir.",
        ],
        solution: [`${ok} 8086 yazmacıdır.`],
      };
    },
  },
  {
    name: "sonradan gelen komut",
    make(r, first) {
      const later = first
        ? "PUSHA"
        : pick(r, ["PUSHA", "ENTER", "MOVZX", "BOUND", "LEAVE"]);
      return {
        kind: "choice",
        title: "8086'da olmayan komut",
        prompt: "Hangisi 8086'da yoktur?",
        code: [],
        questions: [
          mcq(r, "a", "Komut", later, [
            { text: "PUSHF", why: "PUSHF 8086'dadır (A14)." },
            { text: "XCHG", why: "XCHG 8086'dadır (A11)." },
            { text: "LOOPNZ", why: "LOOPNZ 8086'dadır (A09)." },
          ]),
        ],
        hints: [
          "Derslerde kullandığın komutlar 8086'dadır.",
          "Yığın çerçevesi ve tüm yazmaçları itme komutları sonradan geldi.",
        ],
        solution: [`${later} sonraki x86 işlemcilerinde eklendi.`],
      };
    },
  },
]);

const LIM_MEDIUM = generator("sinir-orta", 1, "Orta", [
  {
    name: "CL ile kaydır",
    make(r, first) {
      const n = first ? 3 : int(r, 2, 5);
      const a = first ? 5 : int(r, 1, 200);
      const code = [`MOV AX, ${a}`, `MOV CL, ${n}`, "SHL AX, CL"];
      return {
        kind: "predict",
        title: "SHL AX, n'nin 8086 karşılığı",
        prompt: `80186'daki SHL AX, ${n} yerine 8086 kodu. AX (onluk) kaç olur?`,
        code,
        fields: fields(code, {}, ["AX"]),
        traps: [
          {
            values: { AX: a * n },
            message: "Sola n bit kaydırmak 2ⁿ ile çarpar, n ile değil.",
          },
        ],
        hints: ["Her sola kaydırma 2 ile çarpar.", `${n} bit → 2^${n}.`],
        solution: [`${a} × ${2 ** n} = ${(a * 2 ** n) & 0xffff}.`],
      };
    },
  },
  {
    name: "sabiti it",
    make(r, first) {
      const v = first ? 0x1234 : int(r, 1, 0xfffe);
      const code = [`MOV DX, ${h4(v)}`, "PUSH DX", "POP CX"];
      return {
        kind: "predict",
        title: "PUSH sabit yerine",
        prompt: "Kod bittiğinde CX (onaltılık) ve SP (onaltılık) kaç olur?",
        code,
        fields: fields(code, {}, ["CX", "SP"], () => "hex"),
        traps: [],
        hints: [
          "PUSH DX yığına DX'i yazar.",
          "POP CX onu CX'e alır; SP eski yerine döner.",
        ],
        solution: traceText(code, {}, ["DX", "CX", "SP"]),
      };
    },
  },
  {
    name: "sıfırla genişlet",
    make(r, first) {
      const b = first ? 0xc8 : int(r, 0x80, 0xff);
      const code = [`MOV BL, ${h2(b)}`, "MOV AL, BL", "MOV AH, 0"];
      return {
        kind: "predict",
        title: "MOVZX yerine",
        prompt: "MOVZX AX, BL'nin 8086 karşılığı. AX (onaltılık) kaç olur?",
        code,
        fields: fields(code, { AX: 0xffff }, ["AX"], () => "hex"),
        traps: [
          {
            values: { AX: 0xff00 | b },
            message:
              "MOV AH, 0 üst baytı sıfırlar; bu işaretsiz genişletmedir (CBW işaret genişletir).",
          },
        ],
        hints: ["AL = BL.", "AH = 0."],
        solution: [`AL = ${h2(b)}, AH = 0 → AX = ${h4(b)}.`],
      };
    },
  },
]);

const LIM_HARD = generator("sinir-zor", 1, "Zor", [
  {
    name: "kaydırmayı çevir",
    make(r, first) {
      const n = first ? 3 : int(r, 2, 6);
      const a0 = first ? 7 : int(r, 1, 300);
      return {
        kind: "write",
        title: `SHL AX, ${n} komutunu 8086'ya çevir`,
        prompt: `Bir kaynakta SHL AX, ${n} yazıyor; 8086'da yok. Aynı işi yapan iki satırı yaz.`,
        init: { AX: a0 },
        code: ["", ""],
        blanks: [0, 1],
        answer: [`MOV CL, ${n}`, "SHL AX, CL"],
        allowed: ["MOV", "SHL", "SAL", "ADD"],
        tests: [a0, 1, 0x1234].map((a) => ({
          init: { AX: a },
          expect: { AX: (a << n) & 0xffff },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^MOV C[XH]/.test(t[0] ?? "") && t[1] === "SHL AX, CL")
            return null;
          if (/^SHL AX, CL/.test(t[0] ?? ""))
            return "CL önce kaydırma sayısıyla yüklenmeli.";
          return null;
        },
        hints: [
          "8086'da 1'den büyük sayı CL ile verilir.",
          "Önce CL'ye sayıyı yükle.",
        ],
        solution: [
          `MOV CL, ${n}`,
          "SHL AX, CL",
          "Sabit sayım 8086’da yalnız 1 olabilir. Diğer sayımları CL’ye koy. Kaydırma sonrası CL’nin eski değeri artık korunmaz.",
        ],
      };
    },
  },
  {
    name: "sabiti yığına it",
    make(r, first) {
      const v = first ? 0x1234 : int(r, 1, 0xfffe);
      return {
        kind: "write",
        title: `PUSH ${h4(v)} komutunu 8086'ya çevir`,
        prompt: `PUSH ${h4(v)} 8086'da yok. DX'i kullanarak aynı işi yapan iki satırı yaz.`,
        init: {},
        code: ["", ""],
        blanks: [0, 1],
        answer: [`MOV DX, ${h4(v)}`, "PUSH DX"],
        allowed: ["MOV", "PUSH"],
        tests: [{ init: {}, expect: { SP: 0xfffc, [mk("w", 0xfffc)]: v } }],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "PUSH DX") return "DX önce değerle yüklenmeli.";
          return null;
        },
        hints: [
          "PUSH yalnız yazmaç ya da bellek alır.",
          "Değeri DX'e koy, DX'i it.",
        ],
        solution: [`MOV DX, ${h4(v)}`, "PUSH DX"],
      };
    },
  },
  {
    name: "MOVZX'i çevir",
    make(r, first) {
      const b0 = first ? 0xc8 : int(r, 0, 0xff);
      return {
        kind: "write",
        title: "MOVZX AX, BL komutunu 8086'ya çevir",
        prompt:
          "MOVZX AX, BL 8086'da yok. AX = BL (işaretsiz) olsun, BX değişmesin. Boş iki satırı yaz.",
        init: { BL: b0, AX: 0xffff },
        code: ["", ""],
        blanks: [0, 1],
        answer: ["MOV AL, BL", "MOV AH, 0"],
        allowed: ["MOV", "XOR", "AND", "SUB", "CBW"],
        tests: [b0, 0xff, 0x7f, 0].map((b) => ({
          init: { BX: 0x3300 | b, AX: 0xffff },
          expect: { AX: b, BX: 0x3300 | b },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.includes("CBW"))
            return "CBW işaret genişletir: BL 80h ya da büyükse AH = FFh olur. MOVZX sıfırla genişletir.";
          if (t.includes("MOV AX, BX"))
            return "BH de AX'e gelir; yalnız BL istendi.";
          return null;
        },
        hints: ["Önce düşük baytı kopyala.", "Üst baytı sıfırla."],
        solution: [
          "MOV AL, BL",
          "MOV AH, 0",
          "XOR AH, AH ya da önce XOR AX, AX de olur.",
        ],
      };
    },
  },
]);

export const L_SINIR: LessonContent = {
  id: "asm8086.a17-sinir",
  topic: "asm8086.A17.8086-sinirlari",
  why: "İnternetteki assembly örneklerinin çoğu 80386 ve sonrası içindir. 8086'da olmayan bir yazmaç ya da biçim kullanan kod çeviricide reddedilir ya da yanlış işlemciye göre derlenir. Farkları tanıyan öğrenci bir örneği 8086'ya çevirebilir.",
  use: "Eski kaynak kodu okumak ve taşımak, gömülü 8086/8088 uyumlu sistemler, emülatörlerde doğru işlemciyi seçmek.",
  intro: [
    {
      heading: "8086'da olmayanlar",
      paragraphs: [
        "Yazmaçlar 16 bitliktir: EAX, ESI gibi 32 bitlik adlar (80386), FS ve GS (80386), R8–R15 ve RAX (64 bit) yoktur.",
        "Bazı biçimler sonradan geldi: 1'den büyük sabit kaydırma sayısı (SHL AX, 4), sabit itme (PUSH 5), sabitle çarpan IMUL (IMUL AX, BX, 3), PUSHA/POPA, ENTER/LEAVE, BOUND (80186); MOVZX/MOVSX ve iki yazmacı çarpan IMUL AX, BX (80386).",
      ],
      table: {
        head: ["Sonraki x86", "8086 karşılığı"],
        rows: [
          ["SHL AX, 4", "MOV CL, 4 / SHL AX, CL"],
          ["PUSH 1234h", "MOV DX, 1234h / PUSH DX"],
          ["MOVZX AX, BL", "MOV AL, BL / MOV AH, 0"],
          ["PUSHA", "PUSH AX, PUSH CX, … ayrı ayrı"],
          ["IMUL AX, BX, 3", "MOV AX, 3 / IMUL BX (DX de değişir)"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "8086 için MOVZX AX, BL yerine hangi iki aktarma kullanılabilir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, 5",
      "MOV CL, 3",
      "SHL AX, CL",
      "MOV DX, 1234h",
      "PUSH DX",
      "MOV BL, 0C8h",
      "MOV AL, BL",
      "MOV AH, 0",
    ],
    init: { AX: 0, CX: 0, DX: 0, BX: 0 },
    show: ["AX", "CL", "DX", "SP"],
    format: "hex",
    assumption: "SP başlangıçta FFFEh.",
    notes: [
      "Başlangıç.",
      "AX = 5.",
      "CL = 3: kaydırma sayısı.",
      "SHL AX, CL: 5 × 8 = 40 = 28h (SHL AX, 3 yerine).",
      "DX = 1234h.",
      "PUSH DX: yığına 1234h (PUSH 1234h yerine); SP = FFFCh.",
      "BL = C8h.",
      "AL = BL.",
      "AH = 0: AX = 00C8h (MOVZX AX, BL yerine).",
    ],
    expect: { AX: 0xc8, CL: 3, DX: 0x1234, SP: 0xfffc },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Önce MOV AL, BL ile alt baytı kopyala. MOV AH, 0 ile üst baytı temizle. BL = 0FFh ise AX = 00FFh olur. Bu sıfırla genişletmedir. İki MOV da bayrakları korur.",
      ],
    },
    {
      heading: "CPU 8086 yönergesi",
      paragraphs: [
        "NASM'de CPU 8086 yazmak çeviriciye yalnız 8086 komutlarına izin vermesini söyler (A17 Yönergeler). Bu uygulamanın denetleyicisi de sonraki işlemcilere ait biçimleri ayrı bir iletiyle bildirir.",
        "Sonraki işlemciler 8086 kodunu çalıştırabilir; tersi doğru değildir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Geriye uyumluluk",
      en: "backward compatibility",
      meaning: "Yeni işlemcinin eski işlemcinin kodunu çalıştırabilmesi.",
    },
    {
      tr: "Sıfırla genişletme",
      en: "zero extension (MOVZX)",
      meaning: "Küçük değeri üst bitleri 0 yaparak büyütme.",
    },
    {
      tr: "Anlık kaydırma sayısı",
      en: "immediate shift count",
      meaning: "Komuta yazılmış sabit sayı; 8086'da yalnız 1.",
    },
  ],
  mistakes: [
    {
      mistake: "SHL AX, 4 yazmak",
      why: "Modern örneklerde görülür.",
      fix: "MOV CL, 4 ve SHL AX, CL.",
    },
    {
      mistake: "MOVZX yerine CBW kullanmak",
      why: "İkisi de genişletir.",
      fix: "CBW işaret genişletir; sıfırla genişletmek için AH = 0.",
    },
    {
      mistake: "32 bitlik yazmaç adı kullanmak",
      why: "Örnek 32 bit için yazılmış.",
      fix: "8086'da yalnız 16 bitlik yazmaçlar var; 32 bitlik sayı için iki yazmaç (DX:AX).",
    },
  ],
  realWorld: [
    "PC'ler bugün de açılışta 8086 uyumlu gerçek kipte (real mode) başlar; önyükleyiciler bu yüzden 16 bitlik kodla başlar.",
  ],
  exercises: [LIM_EASY, LIM_MEDIUM, LIM_HARD],
  sources: [ISA_TEXT],
};

// ---------------------------------------------------------------------------
// Ders 3: Çevirici yönergeleri
// ---------------------------------------------------------------------------

const DIR_EASY = generator("yonerge-kolay", 1, "Kolay", [
  {
    name: "komut mu yönerge mi",
    make(r, first) {
      const bank = [
        { t: "BITS 16", a: "Yönerge" },
        { t: "CPU 8086", a: "Yönerge" },
        { t: "ORG 100h", a: "Yönerge" },
        { t: "BOY EQU 8", a: "Yönerge" },
        { t: "MOV AX, 8", a: "İşlemci komutu" },
        { t: "LOOP tekrar", a: "İşlemci komutu" },
      ];
      const x = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Satırın türü",
        prompt: `"${x.t}" satırı bir işlemci komutu mu, çevirici yönergesi mi?`,
        code: [],
        questions: [
          mcq(r, "a", "Tür", x.a, [
            {
              text: x.a === "Yönerge" ? "İşlemci komutu" : "Yönerge",
              why:
                x.a === "Yönerge"
                  ? "Bu satır makine kodu üretmez; çeviriciye bilgi verir."
                  : "Bu satır makine koduna çevrilir ve işlemcide çalışır.",
            },
            { text: "Yorum", why: "Yorum ; ile başlar." },
            { text: "Etiket", why: "Etiket ad ve iki noktadır (ör. tekrar:)." },
          ]),
        ],
        hints: [
          "Çeviriciye verilen talimatlar makine kodu üretmez; işlemci onları hiç görmez.",
          "Komut makine koduna dönüşür.",
        ],
        solution: [`${x.a}.`],
      };
    },
  },
  {
    name: "yönergenin işi",
    make(r, first) {
      const bank = [
        { d: "BITS 16", a: "Çevirici 16 bitlik kod üretir" },
        { d: "CPU 8086", a: "Çevirici yalnız 8086 komutlarına izin verir" },
        { d: "ORG 100h", a: "Etiket adresleri 100h'den başlayarak hesaplanır" },
        {
          d: "SAYI EQU 5",
          a: "SAYI adı 5 yerine geçer; bellekte yer ayrılmaz",
        },
      ];
      const x = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Yönerge ne yapar?",
        prompt: `${x.d} ne yapar?`,
        code: [x.d],
        questions: [
          mcq(
            r,
            "a",
            "İşi",
            x.a,
            bank
              .filter((y) => y.d !== x.d)
              .map((y) => ({ text: y.a, why: `Bu ${y.d} yönergesinin işi.` })),
          ),
        ],
        hints: [
          "BITS kod genişliği, CPU işlemci, ORG başlangıç adresi, EQU sabit.",
          "Hiçbiri işlemcide çalışmaz.",
        ],
        solution: bank.map((y) => `${y.d}: ${y.a}`),
      };
    },
  },
  {
    name: "ORG kodu taşır mı",
    make(r, first) {
      const o = first ? "100h" : pick(r, ["100h", "7C00h", "0"]);
      return {
        kind: "choice",
        title: "ORG yönergesinin anlamı",
        prompt: `ORG ${o} yazmak programı belleğe ${o} adresine yükler mi?`,
        code: [`ORG ${o}`],
        questions: [
          mcq(
            r,
            "a",
            "Cevap",
            "Hayır; yalnız çeviriciye programın orada çalışacağını söyler",
            [
              {
                text: "Evet, işlemci kodu oraya kopyalar",
                why: "ORG işlemciye ulaşmaz; makine kodu üretmez.",
              },
              {
                text: "Evet, dosyanın başına o kadar boşluk eklenir",
                why: "NASM bin biçiminde ORG dosyaya boşluk eklemez; yalnız adres hesabını değiştirir.",
              },
              {
                text: "ORG yalnız veri tanımlarını etkiler",
                why: "Bütün etiket adresleri ORG değerine göre hesaplanır.",
              },
            ],
          ),
        ],
        hints: [
          "Programı belleğe yükleyen işletim sistemi ya da önyükleyicidir.",
          "Çevirici etiketlerin adresini hesaplarken bir başlangıç değerine ihtiyaç duyar.",
        ],
        solution: [
          "ORG çeviriciye başlangıç ofsetini söyler; yükleme yerini değiştirmez. DOS .COM programları 100h'de çalışır, önyükleme sektörü 7C00h'de.",
        ],
      };
    },
  },
]);

const DIR_MEDIUM = generator("yonerge-orta", 1, "Orta", [
  {
    name: "EQU zinciri",
    make(r, first) {
      const a = first ? 16 : int(r, 1, 200);
      const b = first ? 6 : int(r, 1, 50);
      const code = [
        `BAS EQU ${a}`,
        `UZUN EQU ${b}`,
        "SON EQU BAS+UZUN",
        "MOV AX, SON",
        "MOV BX, UZUN",
      ];
      return {
        kind: "predict",
        title: "Türetilmiş sabit",
        prompt: "AX ve BX (onluk) kaç olur?",
        code,
        fields: fields(code, {}, ["AX", "BX"]),
        traps: [],
        hints: [
          "EQU satırları çalışmaz; çevirici adları değerleriyle değiştirir.",
          "SON = BAS + UZUN.",
        ],
        solution: [`SON = ${a} + ${b} = ${a + b}; AX = ${a + b}, BX = ${b}.`],
      };
    },
  },
  {
    name: "yerel etiketler",
    make(r, first) {
      const n = first ? 3 : int(r, 2, 5);
      const m = first ? 2 : int(r, 2, 5);
      const code = [
        "ilk:",
        `MOV CX, ${n}`,
        ".tekrar:",
        "INC AX",
        "LOOP .tekrar",
        "ikinci:",
        `MOV CX, ${m}`,
        ".tekrar:",
        "ADD BX, 2",
        "LOOP .tekrar",
      ];
      return {
        kind: "predict",
        title: "Aynı adlı iki yerel etiket",
        prompt: "AX ve BX (onluk) kaç olur?",
        code,
        fields: fields(code, { AX: 0, BX: 0 }, ["AX", "BX"]),
        traps: [
          {
            values: { BX: 2 * n },
            message:
              "Her .tekrar en yakın üstteki normal etikete aittir: ilk.tekrar ve ikinci.tekrar ayrı yerlerdir.",
          },
        ],
        hints: [
          "Nokta ile başlayan etiket yereldir.",
          "İlk döngü AX'i, ikinci döngü BX'i değiştirir.",
        ],
        solution: [`AX = ${n}, BX = ${m} × 2 = ${2 * m}.`],
      };
    },
  },
  {
    name: "EQU ve DB farkı",
    make(r, first) {
      const k = first ? 7 : int(r, 2, 40);
      const code = [
        `SAYI EQU ${k}`,
        "MOV AX, SAYI",
        "MOV BX, deger",
        `deger db ${k}`,
      ];
      return {
        kind: "predict",
        title: "Ad mı, adres mi?",
        prompt:
          "deger etiketi veri alanında DS:0200h'dedir. AX ve BX (onaltılık) kaç olur?",
        code,
        fields: fields(code, {}, ["AX", "BX"], () => "hex"),
        traps: [
          {
            values: { BX: k },
            message:
              "MOV BX, deger etiketin adresini (ofsetini) yükler; içeriği için [deger] gerekir.",
          },
        ],
        hints: [
          "EQU adı bir sayıdır.",
          "Veri etiketi köşeli ayraçsız yazılınca adresi verir.",
        ],
        solution: [
          `AX = ${h4(k)} (EQU değeri), BX = 0200h (deger etiketinin adresi).`,
        ],
      };
    },
  },
]);

const DIR_HARD = generator("yonerge-zor", 1, "Zor", [
  {
    name: "sabit tanımla",
    make(r, first) {
      const n = first ? 5 : int(r, 2, 12);
      return {
        kind: "write",
        title: "Sihirli sayıya ad ver",
        prompt: `Döngü sayısı ${n} kodda iki yerde kullanılıyor. İlk satırda ADET adını ${n} değerine bağlayan yönergeyi yaz (bellekte yer ayırmadan).`,
        init: {},
        code: ["", "MOV CX, ADET", "MOV DX, ADET", ".d:", "INC AX", "LOOP .d"],
        blanks: [0],
        answer: [`ADET EQU ${n}`],
        allowed: ["EQU", "DB", "DW"],
        tests: [{ init: { AX: 0 }, expect: { AX: n, DX: n } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^ADET D[BW]/.test(t))
            return "DB/DW bellekte yer ayırır; ADET o zaman adres olur. Sabit için EQU kullan.";
          if (/^ADET:/.test(t)) return "Etiket bir adrestir, değer değil.";
          return null;
        },
        hints: ["Yer ayırmadan ad veren yönerge.", "Biçim: AD EQU değer."],
        solution: [
          `ADET EQU ${n}`,
          "İlk satırda ismi bir sabite bağla. Çevirici her kullanımda bu değeri yerleştirir. Sayaç için ayrıca bellek ayırmaz.",
        ],
      };
    },
  },
  {
    name: "yerel etikete dön",
    make(r, first) {
      const n = first ? 4 : int(r, 2, 6);
      const k = first ? 3 : int(r, 2, 9);
      return {
        kind: "write",
        title: "Yordamın kendi döngüsü",
        prompt: `İki yordamın da .dongu adlı bir etiketi var. ikinci yordamdaki döngüyü kapatan satırı yaz (CX = ${n} tur, her turda BX'e ${k} eklenir).`,
        init: { BX: 0 },
        code: [
          "birinci:",
          "MOV CX, 2",
          ".dongu:",
          "INC AX",
          "LOOP .dongu",
          "ikinci:",
          `MOV CX, ${n}`,
          ".dongu:",
          `ADD BX, ${k}`,
          "",
        ],
        blanks: [9],
        answer: ["LOOP .dongu"],
        allowed: ["LOOP", "JMP", "JNZ", "DEC"],
        tests: [
          { init: { AX: 0, BX: 0 }, expect: { AX: 2, BX: n * k, CX: 0 } },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === "LOOP DONGU")
            return "Yerel etiket nokta ile yazılır: .dongu.";
          if (t === "LOOP BIRINCI.DONGU")
            return "Bu birinci yordamın döngüsüne atlar.";
          return null;
        },
        hints: [
          "Döngü komutu ve yerel etiket.",
          "Nokta ile başlayan ad en yakın üstteki normal etikete bağlanır.",
        ],
        solution: [
          "LOOP .dongu",
          "Bu .dongu ikinci.dongu olarak çözülür; birinci yordamdakiyle karışmaz.",
        ],
      };
    },
  },
  {
    name: "türetilmiş sabit",
    make(r, first) {
      const a = first ? 0x20 : int(r, 1, 100);
      const b = first ? 10 : int(r, 1, 50);
      return {
        kind: "write",
        title: "Sabitten sabit",
        prompt: `BAS ve UZUN tanımlı. SON adını BAS ile UZUN'un toplamına bağlayan satırı yaz.`,
        init: {},
        code: [`BAS EQU ${a}`, `UZUN EQU ${b}`, "", "MOV AX, SON"],
        blanks: [2],
        answer: ["SON EQU BAS+UZUN"],
        allowed: ["EQU"],
        tests: [{ init: {}, expect: { AX: a + b } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (new RegExp(`^SON EQU ${a + b}$`).test(t))
            return "Sonuç doğru ama BAS ya da UZUN değişince SON eski kalır. Adlarla yaz.";
          return null;
        },
        hints: ["EQU'nun sağına bir ifade yazılabilir.", "BAS+UZUN."],
        solution: [
          "SON EQU BAS+UZUN",
          "Bir değer değişince ondan türeyen sabitler kendiliğinden güncellenir.",
        ],
      };
    },
  },
]);

export const L_YONERGE: LessonContent = {
  id: "asm8086.a17-yonerge",
  topic: "asm8086.A17.yonergeler",
  why: "Gerçek bir 8086 programı yalnız komutlardan oluşmaz: hangi işlemci için, hangi adreste çalışacağı ve sabitlerin adları çeviriciye söylenir. Bu satırları tanımayan öğrenci örnek programların ilk satırlarında takılır.",
  use: "DOS .COM programları (ORG 100h), önyükleme sektörü (ORG 7C00h, BITS 16), okunur kod için adlandırılmış sabitler, büyük programlarda yerel etiketler.",
  intro: [
    {
      heading: "Yönerge (directive) nedir?",
      paragraphs: [
        "Yönerge çeviriciye (assembler) verilen bir talimattır; makine koduna dönüşmez. İşlemci onu hiç görmez.",
        "BITS 16: 16 bitlik kod üret. CPU 8086: yalnız 8086 komutlarına izin ver. ORG 100h: etiket adreslerini 100h'den başlayarak hesapla. AD EQU değer: adı değere bağla; bellekte yer ayrılmaz.",
      ],
      code: [
        "BITS 16",
        "CPU 8086",
        "ORG 100h",
        "ADET EQU 5",
        "",
        "    MOV CX, ADET",
        ".dongu:",
        "    ...",
        "    LOOP .dongu",
      ],
    },
    {
      heading: "Yordamlar ve yerel etiketler",
      paragraphs: [
        "NASM'de yordam yalnız bir etikettir; MASM'deki PROC/ENDP benzeri bir yönerge kullanılmaz (NASM belgesi, MASM kullanıcıları için farklar). Nokta ile başlayan etiket (.dongu) yereldir: en yakın üstteki normal etikete bağlanır. Böylece her yordam kendi .dongu etiketini kullanabilir.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "N EQU 3 ve ardından N adet DW varsa toplam kaç bayt ayrılır? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "BAS EQU 16",
      "UZUN EQU 4",
      "SON EQU BAS+UZUN",
      "MOV AX, SON",
      "ilk:",
      "MOV CX, UZUN",
      ".d:",
      "INC BX",
      "LOOP .d",
    ],
    init: { AX: 0, BX: 0, CX: 0 },
    show: ["AX", "BX", "CX"],
    format: "dec",
    assumption:
      "EQU satırları çalışmaz; adım gösterimi yalnız komutları sayar.",
    notes: [
      "Başlangıç.",
      "MOV AX, SON: SON = 16 + 4 = 20.",
      "CX = UZUN = 4.",
      "INC BX: 1.",
      "LOOP .d (ilk.d): CX = 3.",
      "INC BX: 2.",
      "LOOP: CX = 2.",
      "INC BX: 3.",
      "LOOP: CX = 1.",
      "INC BX: 4.",
      "LOOP: CX = 0, döngü biter.",
    ],
    expect: { AX: 20, BX: 4, CX: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "EQU sabit tanımlar, bellekte hücre ayırmaz. Üç DW öğesi 3 × 2 = 6 bayt kaplar. N etiketini bellekte okunacak bir değişken sanma.",
      ],
    },
    {
      heading: "Bu uygulamada desteklenen yönergeler",
      paragraphs: [
        "Denetleyici BITS, CPU, ORG, EQU, DB, DW, TIMES ve yerel etiketleri tanır. Sabitlerde dört işlem, kalan (%), kaydırma ve parantez kullanabilirsin. $ yalnız veri satırlarının ardında çalışır; komutların arasında kullanılamaz. SECTION satırı kabul edilir ama bir şey değiştirmez.",
        "Bu uygulamada veriler her zaman DS:0200h'den başlar; ORG etiket adreslerini değiştirmez (eğitim modeli).",
      ],
    },
  ],
  terms: [
    {
      tr: "Yönerge",
      en: "directive (pseudo-instruction)",
      meaning: "Çeviriciye verilen, makine kodu üretmeyen talimat.",
    },
    {
      tr: "Başlangıç adresi",
      en: "origin (ORG)",
      meaning:
        "Çeviricinin etiket adreslerini hesaplarken kullandığı başlangıç ofseti.",
    },
    {
      tr: "Sabit tanımı",
      en: "equate (EQU)",
      meaning: "Bir adı sabit değere bağlar.",
    },
    {
      tr: "Yerel etiket",
      en: "local label",
      meaning: "Nokta ile başlayan, bir üst etikete bağlı etiket.",
    },
    {
      tr: "Bulunulan adres",
      en: "current position ($)",
      meaning:
        "NASM’de $ işareti, yazıldığı satırın adresidir. $ - metin, metnin bayt sayısını verir.",
    },
  ],
  mistakes: [
    {
      mistake: "Sabit için DB kullanmak",
      why: "İkisi de değer yazıyor gibi görünür.",
      fix: "DB bellekte yer ayırır ve ad adres olur; sabit için EQU.",
    },
    {
      mistake: "ORG yönergesinin kodu taşıdığını sanmak",
      why: 'Adı "başlangıç" gibi okunur.',
      fix: "ORG yalnız adres hesabını değiştirir; yüklemeyi işletim sistemi yapar.",
    },
    {
      mistake: "Yerel etiketi noktasız yazmak",
      why: "Ad aynı görünür.",
      fix: ".dongu ile dongu farklı adlardır.",
    },
  ],
  realWorld: [
    "DOS .COM programları ORG 100h ile başlar; çünkü DOS ilk 100h baytı programın kendi bilgileri (PSP) için ayırır.",
  ],
  exercises: [DIR_EASY, DIR_MEDIUM, DIR_HARD],
  sources: [NASM_DIR],
};

// ---------------------------------------------------------------------------
// Ders 4: Komut süreleri ve basit iyileştirme
// ---------------------------------------------------------------------------

/** Tablo 2-21'den doğrulanmış saat değerleri. */
const CLK: Record<string, number> = {
  "MOV reg, reg": 2,
  "MOV reg, imm": 4,
  "ADD reg, reg": 3,
  "ADD reg, imm": 4,
  "SUB reg, reg": 3,
  "XOR reg, reg": 3,
  "CMP reg, imm": 4,
  "INC reg16": 2,
  "DEC reg16": 2,
  "SHL reg, 1": 2,
  "XCHG AX, reg16": 3,
};

const PERF_EASY = generator("sure-kolay", 1, "Kolay", [
  {
    name: "hangisi hızlı",
    make(r, first) {
      const pairs = [
        { a: "XOR AX, AX", ca: 3, b: "MOV AX, 0", cb: 4 },
        { a: "INC CX", ca: 2, b: "ADD CX, 1", cb: 4 },
        { a: "SHL AX, 1", ca: 2, b: "MOV BX, 2 + MUL BX", cb: 4 + 118 },
        {
          a: "XCHG AX, BX",
          ca: 3,
          b: "MOV CX, AX + MOV AX, BX + MOV BX, CX",
          cb: 6,
        },
        { a: "DEC SI", ca: 2, b: "SUB SI, 1", cb: 4 },
      ];
      const p = choose(r, first, pairs);
      return {
        kind: "choice",
        title: "Daha az saat",
        prompt: `Yalnız ana işlem sonucunu karşılaştır. Bayraklar ve geçici yazmaçlar farklı olabilir. İki seçenek (Tablo 2-21'e göre): "${p.a}" ve "${p.b}". Hangisi daha az saat sürer?`,
        code: [],
        questions: [
          mcq(r, "a", "Daha hızlı", p.a, [
            { text: p.b, why: `${p.b}: ${p.cb} saat; ${p.a}: ${p.ca} saat.` },
            {
              text: "İkisi eşit",
              why: "Tablo 2-21'deki saat sayıları farklı.",
            },
          ]),
        ],
        hints: [
          "Derste verilen saat tablosuna bak.",
          "Anlık değer içeren biçimler genellikle daha uzundur.",
        ],
        solution: [
          `${p.a}: ${p.ca} saat; ${p.b}: ${p.cb}${p.b.includes("MUL") ? " ve üstü (MUL 16 bit 118–133)" : ""} saat.`,
        ],
      };
    },
  },
  {
    name: "atlama süresi",
    make(r, first) {
      const qs = [
        {
          q: "Koşullu atlama (ör. JNZ) atlarsa kaç saat sürer?",
          a: "16",
          w: [
            ["4", "4 saat atlamadığında."],
            ["2", "Bu MOV yazmaç, yazmaç."],
            ["17", "Bu atlayan LOOP."],
          ],
        },
        {
          q: "LOOP son turda (CX = 0, atlamaz) kaç saat sürer?",
          a: "5",
          w: [
            ["17", "17 saat atladığında."],
            ["4", "Bu atlamayan koşullu atlama."],
            ["0", "Her komut süre alır."],
          ],
        },
        {
          q: "MUL BL (8 bit) yaklaşık kaç saat sürer?",
          a: "70–77",
          w: [
            ["3", "Bu ADD yazmaç, yazmaç."],
            ["118–133", "Bu 16 bitlik MUL."],
            ["8+4/bit", "Bu SHL yazmaç, CL."],
          ],
        },
      ];
      const q = choose(r, first, qs);
      return {
        kind: "choice",
        title: "Tablo 2-21'den süre",
        prompt: q.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Saat",
            q.a,
            q.w.map(([t, y]) => ({ text: t as string, why: y as string })),
          ),
        ],
        hints: [
          "Atlamalar atlayınca daha uzun sürer: komut kuyruğu boşalır.",
          "Çarpma ve bölme en uzun komutlardır.",
        ],
        solution: [q.a],
      };
    },
  },
  {
    name: "neden hızlı",
    make(r, first) {
      const qs = [
        {
          q: "XOR AX, AX neden MOV AX, 0'dan kısadır?",
          a: "Anlık değer baytı taşımaz: 2 bayt, 3 saat; MOV AX, 0 3 bayt, 4 saat",
          w: [
            [
              "XOR bayrakları değiştirmez",
              "XOR bayrakları değiştirir (CF = OF = 0, ZF = 1); MOV değiştirmez. Bayraklar gerekiyorsa bu fark önemlidir.",
            ],
            ["İkisi aynı makine kodudur", "Farklı komutlardır."],
            ["MOV belleğe yazar", "İkisi de yazmaca yazar."],
          ],
        },
        {
          q: "Bir sayıyı 2 ile çarpmak için MUL yerine SHL neden tercih edilir?",
          a: "SHL yazmaç, 1 2 saat; MUL 70 saatten fazla",
          w: [
            ["SHL taşmayı önler", "Taşma ikisinde de olabilir; fark süredir."],
            ["MUL 8086'da yok", "MUL 8086'dadır."],
            ["SHL işaretli sayıyı da böler", "Soru çarpma ile ilgili."],
          ],
        },
      ];
      const q = choose(r, first, qs);
      return {
        kind: "choice",
        title: "Hızın nedeni",
        prompt: q.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Neden",
            q.a,
            q.w.map(([t, y]) => ({ text: t as string, why: y as string })),
          ),
        ],
        hints: [
          "Komutun bayt sayısı ve saat sayısı Tablo 2-21'de.",
          "Kısa komut, kısa süre demek değildir ama çoğu zaman öyledir.",
        ],
        solution: [q.a],
      };
    },
  },
]);

const PERF_MEDIUM = generator("sure-orta", 1, "Orta", [
  {
    name: "düz kod süresi",
    make(r, first) {
      const keys = Object.keys(CLK);
      const pickKeys = first
        ? ["MOV reg, imm", "ADD reg, reg", "INC reg16"]
        : (pickDistinct(r, keys, int(r, 3, 4)) as string[]);
      const sum = pickKeys.reduce((s, k) => s + (CLK[k] as number), 0);
      return {
        kind: "choice",
        title: "Toplam saat",
        prompt: `Şu biçimler sırayla çalışıyor: ${pickKeys.join("; ")}. Tablo 2-21'e göre toplam kaç saat? (${pickKeys.map((k) => `${k} = ${CLK[k]}`).join(", ")})`,
        code: [],
        questions: [
          mcq(r, "a", "Saat", String(sum), [
            { text: String(sum + 2), why: "Bir değer fazla sayıldı." },
            { text: String(sum - 1), why: "Bir değer eksik sayıldı." },
            {
              text: String(pickKeys.length),
              why: "Bu komut sayısı, saat değil.",
            },
          ]),
        ],
        hints: ["Değerleri topla.", "Saat değerleri soruda verildi."],
        solution: [`${pickKeys.map((k) => CLK[k]).join(" + ")} = ${sum}.`],
      };
    },
  },
  {
    name: "döngü süresi",
    make(r, first) {
      const n = first ? 5 : int(r, 2, 20);
      const body = 2;
      const total = n * body + (n - 1) * 17 + 5;
      return {
        kind: "choice",
        title: "LOOP ile döngü",
        prompt: `Döngü gövdesi tek bir INC AX (2 saat). LOOP atlayınca 17, son turda 5 saat. CX = ${n} iken döngü (gövde + LOOP) toplam kaç saat?`,
        code: [".d:", "INC AX", "LOOP .d"],
        questions: [
          mcq(r, "a", "Saat", String(total), [
            {
              text: String(n * (body + 17)),
              why: "Son turda LOOP atlamaz: 17 değil 5 saat.",
            },
            {
              text: String(n * (body + 5)),
              why: "Son tur dışında LOOP atlar: 17 saat.",
            },
            {
              text: String(n * body),
              why: "LOOP komutunun süresi de sayılmalı.",
            },
          ]),
        ],
        hints: [
          `Gövde ${n} kez çalışır.`,
          `LOOP ${n - 1} kez atlar, 1 kez atlamaz.`,
        ],
        solution: [`${n} × 2 + ${n - 1} × 17 + 5 = ${total}.`],
      };
    },
  },
  {
    name: "CL ile mi tek tek mi",
    make(r, first) {
      const n = first ? 3 : int(r, 2, 6);
      const cl = 4 + 8 + 4 * n;
      const ones = 2 * n;
      return {
        kind: "choice",
        title: "Kaydırmayı hızlandır",
        prompt: `AX'i ${n} bit sola kaydırmak için iki yol: (a) MOV CL, ${n} (4 saat) + SHL AX, CL (8 + 4 × ${n}); (b) ${n} kez SHL AX, 1 (her biri 2 saat). Hangisi kaç saat?`,
        code: [],
        questions: [
          mcq(r, "a", "Sonuç", `(b) daha hızlı: ${ones} saat; (a) ${cl} saat`, [
            {
              text: `(a) daha hızlı: ${cl} saat; (b) ${ones} saat`,
              why: "Saatleri yeniden topla.",
            },
            { text: "İkisi eşit", why: `(a) ${cl}, (b) ${ones} saat.` },
          ]),
        ],
        hints: ["(a): 4 + 8 + 4n.", "(b): 2n."],
        solution: [
          `(a) ${cl}, (b) ${ones}. Kaydırma sayısı küçükken tek tek kaydırmak daha hızlı; CL biçimi kodu kısa tutar ve sayı değişkense gereklidir.`,
        ],
      };
    },
  },
]);

const PERF_HARD = generator("sure-zor", 1, "Zor", [
  {
    name: "MUL'suz çarp",
    make(r, first) {
      const k = first ? 3 : int(r, 2, 4);
      const a0 = first ? 7 : int(r, 1, 500);
      return {
        kind: "write",
        title: `AX × ${2 ** k}, MUL olmadan`,
        prompt: `AX'i ${2 ** k} ile çarp. MUL kullanma (16 bitlik MUL 118–133 saat). Boş satırları yaz; DX değişmesin.`,
        init: { AX: a0 },
        code: Array(k).fill(""),
        blanks: [...Array(k).keys()],
        answer: Array(k).fill("SHL AX, 1"),
        allowed: ["SHL", "SAL", "ADD", "MOV"],
        tests: [a0, 1, 0x0fff].map((a) => ({
          init: { AX: a, DX: 0x4321 },
          expect: { AX: (a << k) & 0xffff, DX: 0x4321 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^SHL AX, [2-9]/.test(l)))
            return "8086'da sabit kaydırma sayısı yalnız 1.";
          return null;
        },
        hints: ["Her sola kaydırma 2 ile çarpar.", `${2 ** k} = 2^${k}.`],
        solution: [
          ...Array(k).fill("SHL AX, 1"),
          `${k} × 2 = ${2 * k} saat. ADD AX, AX (3 saat) de 2 ile çarpar.`,
        ],
      };
    },
  },
  {
    name: "kısa sıfırla",
    make(r, first) {
      const reg = first ? "AX" : pick(r, ["AX", "BX", "CX", "DX", "SI"]);
      const v0 = first ? 0x1234 : int(r, 1, 0xffff);
      return {
        kind: "write",
        title: `${reg} yazmacını MOV olmadan sıfırla`,
        prompt: `${reg} = 0 olsun. MOV ${reg}, 0 (3 bayt, 4 saat) yerine 2 baytlık, 3 saatlik bir komut yaz.`,
        init: { [reg]: v0 },
        code: [""],
        blanks: [0],
        answer: [`XOR ${reg}, ${reg}`],
        allowed: ["XOR", "SUB"],
        tests: [v0, 0xffff, 1].map((v) => ({
          init: { [reg]: v },
          expect: { [reg]: 0, ZF: 1 },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (new RegExp(`^AND ${reg}, 0`).test(t))
            return "AND ile anlık 0 da sıfırlar ama anlık değer baytı taşır; yazmaç, yazmaç biçimi daha kısadır.";
          return null;
        },
        hints: [
          "Bir sayının kendisiyle bir mantık işlemi 0 verir.",
          "Yazmaç, yazmaç biçimi anlık değer taşımaz.",
        ],
        solution: [
          `XOR ${reg}, ${reg}`,
          `SUB ${reg}, ${reg} de aynı süre ve uzunluktadır. İkisi de bayrakları değiştirir; MOV değiştirmez.`,
        ],
      };
    },
  },
  {
    name: "on ile çarp",
    make(r, first) {
      const a0 = first ? 12 : int(r, 1, 600);
      return {
        kind: "write",
        title: "AX × 10, MUL olmadan",
        prompt:
          "AX'i 10 ile çarp (AX × 10 = AX × 8 + AX × 2). MUL kullanma; BX'i ara değer için kullanabilirsin. Boş satırları yaz.",
        init: { AX: a0 },
        code: ["", "", "", "", ""],
        blanks: [0, 1, 2, 3, 4],
        answer: [
          "SHL AX, 1",
          "MOV BX, AX",
          "SHL AX, 1",
          "SHL AX, 1",
          "ADD AX, BX",
        ],
        allowed: ["SHL", "SAL", "ADD", "MOV", "NOP"],
        tests: [a0, 1, 6553].map((a) => ({
          init: { AX: a },
          expect: { AX: (a * 10) & 0xffff },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (!t.some((l) => /^MOV BX, AX/.test(l)))
            return "AX × 2'yi bir yere saklamadan AX × 8'e devam edersen onu kaybedersin.";
          return null;
        },
        hints: [
          "Önce AX × 2 bul ve sakla.",
          "Sonra iki kez daha kaydırıp (× 8) saklananı ekle.",
        ],
        solution: [
          "SHL AX, 1",
          "MOV BX, AX",
          "SHL AX, 1",
          "SHL AX, 1",
          "ADD AX, BX",
          "2 + 2 + 2 + 2 + 3 = 11 saat; MUL BX 118–133 saat. Bunun bedeli: kod uzar ve BX değişir.",
        ],
      };
    },
  },
]);

export const L_SURE: LessonContent = {
  id: "asm8086.a17-sure",
  topic: "asm8086.A17.performans",
  why: "Aynı sonucu veren komutların süreleri çok farklı olabilir: 16 bitlik MUL en az 118 saat, SHL yazmaç, 1 ise 2 saat sürer. Sık çalışan bir döngüde doğru komut seçimi programı birkaç kat hızlandırır.",
  use: "Sık çalışan döngüler, kesme yordamları, eski oyunlar ve gömülü sistemlerde zamanlama.",
  intro: [
    {
      heading: "Saat periyodu",
      paragraphs: [
        "Tablo 2-21 her komut biçimi için saat periyodu (clock) sayısını verir. 5 MHz'te bir periyot 200 ns'dir. Bellek işlenenli biçimlere adres hesabı (EA) için ek süre eklenir; bu ders yalnız yazmaç ve anlık değer biçimlerini karşılaştırır.",
      ],
      table: {
        head: ["Biçim", "Saat", "Bayt"],
        rows: [
          ["MOV yazmaç, yazmaç", "2", "2"],
          ["MOV yazmaç, anlık", "4", "2–3"],
          ["ADD/SUB/CMP/XOR yazmaç, yazmaç", "3", "2"],
          ["ADD/SUB/CMP yazmaç, anlık", "4", "2–4 (AL ile 2)"],
          ["INC/DEC yazmaç16", "2", "1"],
          ["SHL yazmaç, 1", "2", "2"],
          ["SHL yazmaç, CL", "8 + 4/bit", "2"],
          ["MUL yazmaç8 / yazmaç16", "70–77 / 118–133", "2"],
          ["Koşullu atlama", "16 atlarsa, 4 atlamazsa", "2"],
          ["LOOP", "17 atlarsa, 5 atlamazsa", "2"],
          ["XCHG AX, yazmaç16", "3", "1"],
        ],
      },
    },
    {
      heading: "Basit iyileştirmeler",
      paragraphs: [
        "Sıfırlama: XOR AX, AX (3 saat, 2 bayt) MOV AX, 0'dan (4 saat, 3 bayt) kısadır ama bayrakları değiştirir.",
        "Küçük artış: INC CX (2 saat, 1 bayt) ADD CX, 1'den (4 saat) kısadır.",
        "2'nin kuvvetiyle çarpma: SHL ile; 10 gibi sayılar kaydırma ve toplamayla. Döngüde DEC CX + JNZ (2 + 16) yerine LOOP (17) bir saat kazandırır.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "CF sonraki ADC için gerekli. AX’i sıfırlamak için XOR AX, AX seçmek güvenli mi? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, 12",
      "SHL AX, 1",
      "MOV BX, AX",
      "SHL AX, 1",
      "SHL AX, 1",
      "ADD AX, BX",
      "XOR CX, CX",
    ],
    init: { AX: 0, BX: 0, CX: 5 },
    show: ["AX", "BX", "CX"],
    format: "dec",
    assumption:
      "Saat değerleri Tablo 2-21'den; çalıştırma süresini bu uygulama ölçmez.",
    notes: [
      "Başlangıç.",
      "AX = 12 (MOV yazmaç, anlık: 4 saat).",
      "AX × 2 = 24 (2 saat).",
      "BX = 24 (2 saat).",
      "AX = 48 (2 saat).",
      "AX = 96 (2 saat).",
      "AX = 96 + 24 = 120 = 12 × 10 (3 saat). MUL ile en az 118 saat sürerdi.",
      "XOR CX, CX: CX = 0 (3 saat).",
    ],
    expect: { AX: 120, BX: 24, CX: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "XOR sonucu sıfırlar ama CF’yi de temizler. Bekleyen elde 1 ise ADC bir eksik toplar. MOV AX, 0 elde bilgisini korur. Önce davranışı, sonra süreyi karşılaştır.",
      ],
    },
    {
      heading: "Saat sayısı her şey değildir",
      paragraphs: [
        "8086'da komut önceden okuma kuyruğu (prefetch queue) ve bellek erişimi yüzünden gerçek süre tablodan farklı olabilir; 8088'de 8 bitlik veri yolu sözcük aktarımlarını yavaşlatır. Tablo bir üst sınır değil, karşılaştırma ölçüsüdür.",
        "Modern işlemcilerde süreler tamamen farklıdır; bu değerler yalnız 8086 içindir. Bu uygulama süre ölçmez; sorular tablodaki değerlerle hesaplanır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Saat periyodu",
      en: "clock period (clock cycle)",
      meaning: "İşlemcinin bir saat vuruşu; komut süresinin birimi.",
    },
    {
      tr: "Etkin adres süresi",
      en: "effective address time (EA)",
      meaning: "Bellek işleneninin adresini hesaplamak için eklenen süre.",
    },
    {
      tr: "Önceden okuma kuyruğu",
      en: "prefetch queue",
      meaning: "Komut baytlarını önceden okuyan 6 baytlık kuyruk (8086).",
    },
  ],
  mistakes: [
    {
      mistake: "Her yerde XOR AX, AX kullanmak",
      why: "Daha hızlı olduğu öğrenilir.",
      fix: "XOR bayrakları değiştirir; bayraklar sonra kullanılacaksa MOV AX, 0 gerekir.",
    },
    {
      mistake: "Kısa kodun her zaman hızlı olduğunu sanmak",
      why: "Bayt sayısı ile süre karıştırılır.",
      fix: "SHL AX, CL kısa ama 8 + 4n saat; birkaç SHL AX, 1 daha hızlı olabilir.",
    },
    {
      mistake: "Modern işlemci sürelerini 8086'ya uygulamak",
      why: "Güncel kaynaklar okunur.",
      fix: "8086 için yalnız Tablo 2-21.",
    },
  ],
  realWorld: [
    "1980'lerin PC oyunları ekran güncellemesini saat sayısı hesaplayarak yazardı; MUL yerine kaydırma ve tablo kullanmak yaygındı.",
  ],
  exercises: [PERF_EASY, PERF_MEDIUM, PERF_HARD],
  sources: [CLK_TEXT, CLK_NOTE],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_MAKINE.id]: L_MAKINE,
  [L_SINIR.id]: L_SINIR,
  [L_YONERGE.id]: L_YONERGE,
  [L_SURE.id]: L_SURE,
};
