/** A11 Adresleme (1/2): adresleme biçimleri, bellekli MOV, LEA. Özgün Türkçe anlatım. */
import { hex4 } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import { L_DIZI, L_LDS, L_XCHG, L_XLAT } from "./a11-ek.ts";
import { choose, intel, mcq, memFields, mk, nasm } from "./common.ts";

export const EA_TEXT = intel(
  'Bölüm 2.8 "Addressing Modes", s. 2-68–2-71 (PDF s. 91–94): etkin adres (EA) yer değiştirme, taban (BX ya da BP) ve indis (SI ya da DI) toplamıdır; doğrudan, yazmaç dolaylı, tabanlı, indisli ve tabanlı-indisli biçimler; BP tabanlı erişim yığın segmentini kullanır.',
);
export const MOV_TEXT = intel(
  'Bölüm 2.7 "General Purpose Data Transfers", s. 2-31 (PDF s. 54) ve Tablo 2-21 MOV, s. 2-61 (PDF s. 84): MOV bayt ya da sözcüğü kaynaktan hedefe aktarır; bellekten belleğe biçim yoktur.',
);
export const ADDR_OBJ = intel(
  'Bölüm 2.7 "Address Object Transfers", s. 2-32 (PDF s. 55) ve Tablo 2-21, s. 2-59 (PDF s. 82): LEA kaynağın değerini değil ofsetini 16 bitlik genel yazmaca yazar, bayrak değiştirmez; LDS/LES 32 bitlik işaretçiyi yükler.',
);
export const NASM_EA = nasm(
  'Bölüm 3.3 "Effective Addresses": bellek başvurusu köşeli parantez içinde yazılır (mov ax, [wordvar]); Bölüm 3.7: BYTE ve WORD boyut belirteçleri.',
);
const DATA_NOTE =
  "Veriler DS içinde 0200h ofsetinden başlar ve DS = 0 kabul edilir (denetleyicinin varsayımı).";

const ALLOWED = ["MOV", "ADD", "SUB", "INC", "DEC", "NEG", "CMP", "LEA"];

// ---------------------------------------------------------------------------
// A11.adresleme-modlari
// ---------------------------------------------------------------------------

const MODES: { op: string; mode: string }[] = [
  { op: "[sayi]", mode: "Doğrudan" },
  { op: "[BX]", mode: "Yazmaç dolaylı" },
  { op: "[SI]", mode: "Yazmaç dolaylı" },
  { op: "[BX+4]", mode: "Tabanlı" },
  { op: "[BP+2]", mode: "Tabanlı" },
  { op: "[dizi+SI]", mode: "İndisli" },
  { op: "[DI+6]", mode: "İndisli" },
  { op: "[BX+SI]", mode: "Tabanlı-indisli" },
  { op: "[BP+DI+2]", mode: "Tabanlı-indisli" },
  { op: "BX", mode: "Yazmaç" },
  { op: "5", mode: "Anlık" },
];
const MODE_WHY: Record<string, string> = {
  Doğrudan: "Doğrudan: köşeli parantezde yalnız sabit adres ya da etiket var.",
  "Yazmaç dolaylı": "Yazmaç dolaylı: köşeli parantezde yalnız bir yazmaç var.",
  Tabanlı: "Tabanlı: BX ya da BP artı sabit.",
  İndisli: "İndisli: SI ya da DI artı sabit (etiket de bir sabittir).",
  "Tabanlı-indisli":
    "Tabanlı-indisli: bir taban (BX/BP) ve bir indis (SI/DI), isteğe bağlı sabit.",
  Yazmaç: "Köşeli parantez yoksa işlenen bellekte değil, yazmaçtadır.",
  Anlık: "Köşeli parantezsiz sayı komutun içindeki sabittir (anlık).",
};

const AM_EASY = generator("kolay-adresleme-tani", 1, "Kolay", [
  {
    name: "biçimi tanı",
    make(r, first) {
      const it = choose(r, first, MODES);
      const others = [...new Set(MODES.map((m) => m.mode))].filter(
        (m) => m !== it.mode,
      );
      const picked = others.sort(() => r() - 0.5).slice(0, 3);
      return {
        kind: "choice",
        title: "Hangi adresleme biçimi?",
        prompt: `MOV AX, ${it.op} satırındaki kaynak işlenen hangi biçimde?`,
        code: [`MOV AX, ${it.op}`],
        badCode: true,
        questions: [
          mcq(
            r,
            "a",
            "Biçim",
            it.mode,
            picked.map((m) => ({ text: m, why: MODE_WHY[it.mode] as string })),
          ),
        ],
        hints: ["Köşeli parantez var mı? İçinde hangi yazmaçlar var?"],
        solution: [MODE_WHY[it.mode] as string],
      };
    },
  },
  {
    name: "geçerli mi",
    make(r, first) {
      const bank = [
        {
          op: "[CX]",
          ok: false,
          why: "8086'da adreste yalnız BX, BP, SI, DI kullanılabilir.",
        },
        {
          op: "[AX+2]",
          ok: false,
          why: "AX adres yazmacı değildir; yalnız BX, BP, SI, DI.",
        },
        {
          op: "[BX+BP]",
          ok: false,
          why: "En çok bir taban yazmacı (BX ya da BP) olabilir.",
        },
        {
          op: "[SI+DI]",
          ok: false,
          why: "En çok bir indis yazmacı (SI ya da DI) olabilir.",
        },
        {
          op: "[BX+SI+8]",
          ok: true,
          why: "Bir taban, bir indis ve bir sabit: geçerli.",
        },
        { op: "[BP+DI]", ok: true, why: "Bir taban ve bir indis: geçerli." },
        { op: "[DI-2]", ok: true, why: "İndis artı (eksi) sabit: geçerli." },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Geçerli adres mi?",
        prompt: `MOV AX, ${it.op} 8086'da geçerli mi?`,
        code: [`MOV AX, ${it.op}`],
        badCode: true,
        questions: [
          mcq(r, "a", "Yanıt", it.ok ? "Geçerli" : "Geçersiz", [
            { text: it.ok ? "Geçersiz" : "Geçerli", why: it.why },
          ]),
        ],
        hints: [
          "Adres: en çok bir taban (BX/BP) + en çok bir indis (SI/DI) + sabit.",
        ],
        solution: [it.why],
      };
    },
  },
  {
    name: "hangi segment",
    make(r, first) {
      const bank = [
        { op: "[BX+SI]", seg: "DS" },
        { op: "[BP+SI]", seg: "SS" },
        { op: "[BP]", seg: "SS" },
        { op: "[DI+4]", seg: "DS" },
        { op: "[sayi]", seg: "DS" },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Varsayılan segment",
        prompt: `MOV AX, ${it.op} hangi segmentten okur?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Segment",
            it.seg,
            ["DS", "SS", "CS", "ES"]
              .filter((s) => s !== it.seg)
              .map((s) => ({
                text: s,
                why: "Adreste BP varsa varsayılan SS, yoksa DS'dir (Intel Tablo 2-2).",
              })),
          ),
        ],
        hints: ["BP yığın içindir."],
        solution: [`${it.op}: ${it.seg}.`],
      };
    },
  },
]);

const AM_MEDIUM = generator("orta-etkin-adres", 1, "Orta", [
  {
    name: "EA hesapla",
    make(r, first) {
      const bx = first ? 0x0200 : int(r, 0x100, 0x900);
      const si = first ? 0x0006 : int(r, 0, 0x40);
      const d = first ? 4 : int(r, 0, 30);
      const ea = bx + si + d;
      return {
        kind: "predict",
        title: "Etkin adres",
        prompt: `BX = ${hex4(bx)}, SI = ${hex4(si)}. [BX+SI+${d}] işleneninin etkin adresi (ofseti) kaçtır? (onaltılık)`,
        code: [],
        fields: [
          { key: "EA", label: "Etkin adres", answer: ea, format: "hex" },
        ],
        traps: [
          {
            values: { EA: bx + si + Number.parseInt(String(d), 16) },
            message: `${d} onluk bir sayıdır; onaltılık sanma.`,
          },
        ],
        hints: ["EA = taban + indis + sabit.", `${d} = ${hex4(d)}.`],
        solution: [`${hex4(bx)} + ${hex4(si)} + ${hex4(d)} = ${hex4(ea)}.`],
      };
    },
  },
  {
    name: "diziden oku",
    make(r, first) {
      const vals = first
        ? [10, 20, 30, 40, 50]
        : Array.from({ length: 5 }, () => int(r, 1, 999));
      const i = first ? 3 : int(r, 0, 4);
      const code = [
        `MOV SI, ${i * 2}`,
        "MOV AX, [dizi+SI]",
        `dizi dw ${vals.join(", ")}`,
      ];
      return {
        kind: "predict",
        title: "İndisli okuma",
        prompt: `Program bitince AX kaç olur? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["AX"], () => "dec"),
        traps:
          i * 2 < 5 && i > 0
            ? [
                {
                  values: { AX: vals[i * 2] as number },
                  message:
                    "SI bayt cinsinden uzaklıktır; sözcük dizisinde her öğe 2 bayt.",
                },
              ]
            : [],
        hints: ["SI = bayt uzaklığı.", "Öğe numarası = SI ÷ 2."],
        solution: [
          `SI = ${i * 2} bayt → ${i}. öğe (0'dan sayarak): ${vals[i]}.`,
        ],
      };
    },
  },
  {
    name: "yapıdan oku",
    make(r, first) {
      const a = first ? 7 : int(r, 1, 99);
      const b = first ? 300 : int(r, 100, 9000);
      const c = first ? 2 : int(r, 1, 9);
      const field = first ? 2 : pick(r, [0, 2, 4]);
      const code = [
        "MOV BX, kayit",
        `MOV AX, [BX+${field}]`,
        `kayit dw ${a}, ${b}, ${c}`,
      ];
      const v = [a, b, c][field / 2] as number;
      return {
        kind: "predict",
        title: "Kayıttan alan",
        prompt: `kayit üç sözcüklük bir kayıttır (no, maaş, bölüm). Program bitince AX kaç olur? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["AX"], () => "dec"),
        traps:
          field > 0 && field < 3
            ? [
                {
                  values: { AX: [a, b, c][field] as number },
                  message: "Sabit bayt uzaklığıdır: +2 ikinci sözcüktür.",
                },
              ]
            : [],
        hints: [
          "MOV BX, kayit BX'e kaydın adresini koyar.",
          "Her alan 2 bayt.",
        ],
        solution: [`BX + ${field} → ${field / 2 + 1}. alan: ${v}.`],
      };
    },
  },
]);

const AM_HARD = generator("zor-adresleme-yaz", 1, "Zor", [
  {
    name: "taban + indis",
    make(r, first) {
      const vs = first
        ? [11, 22, 33, 44, 55, 66]
        : Array.from({ length: 6 }, () => int(r, 1, 999));
      const data = [`tablo dw ${vs.join(", ")}`];
      const s0 = first ? 4 : 2 * int(r, 0, 5);
      const cases = [
        [0x200, s0],
        [0x202, 6],
        [0x200, 0],
        [0x204, 2],
      ] as const;
      const val = (o: number) => vs[(o - 0x200) / 2] as number;
      return {
        kind: "write",
        title: "Taban ve indisle oku",
        prompt:
          "BX bir tablonun başını, SI bayt uzaklığını gösteriyor. O sözcüğü AX'e oku. Tek satır yaz.",
        init: { BX: 0x200, SI: s0 },
        code: ["", ...data],
        blanks: [0],
        answer: ["MOV AX, [BX+SI]"],
        allowed: ALLOWED,
        tests: cases.map(([bx, si]) => ({
          init: { BX: bx, SI: si },
          expect: { AX: val(bx + si) },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/MOV AX, (BX|SI)$/.test(t) || /MOV AX, BX\+SI/.test(t))
            return "Köşeli parantez olmadan yazmacın kendisi kopyalanır; bellekteki değer için [ ] gerekir.";
          if (/\[(BX|SI)\]/.test(t))
            return "Adres iki yazmacın toplamı: ikisini de köşeli paranteze yaz.";
          if (/TABLO/.test(t))
            return "Tablonun başını BX gösteriyor; BX başka bir tabloyu da gösterebilir. Etiket yerine BX kullan.";
          return null;
        },
        hints: ["Adres = BX + SI.", "Bellekteki değer için köşeli parantez."],
        solution: ["MOV AX, [BX+SI]"],
      };
    },
  },
  {
    name: "alan oku",
    make(r, first) {
      const k1 = first ? [4500, 3] : [int(r, 30, 99) * 100, int(r, 1, 9)];
      const k2 = first ? [5200, 7] : [int(r, 30, 99) * 100, int(r, 10, 20)];
      const field = pick(r, [2, 4]);
      const name = field === 2 ? "maaş" : "bölüm";
      return {
        kind: "write",
        title: "Kayıttan alan oku",
        prompt: `BX bir kaydın başını gösteriyor (no, maaş, bölüm; her biri sözcük). ${name} alanını DX'e oku. Tek satır.`,
        init: { BX: 0x200 },
        code: [
          "",
          `kayit1 dw 1, ${k1[0]}, ${k1[1]}`,
          `kayit2 dw 2, ${k2[0]}, ${k2[1]}`,
        ],
        blanks: [0],
        answer: [`MOV DX, [BX+${field}]`],
        allowed: ALLOWED,
        tests: [0x200, 0x206].map((bx, n) => ({
          init: { BX: bx },
          expect: {
            DX: (n === 0 ? k1 : k2)[field / 2 - 1] as number,
          },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === `MOV DX, [BX+${field / 2}]`)
            return "Uzaklık bayt cinsindendir: her alan 2 bayt.";
          if (/MOV DX, \[(KAYIT1|KAYIT2)/.test(t))
            return "Hangi kaydın okunacağını BX belirler; etiket yerine BX kullan.";
          if (/^MOV DX, \[BX\+\d+\]$/.test(t))
            return "Alanların bayt uzaklıkları: no 0, maaş 2, bölüm 4.";
          return null;
        },
        hints: ["Alanın kaydın başından bayt uzaklığı nedir?"],
        solution: [`MOV DX, [BX+${field}]`],
      };
    },
  },
  {
    name: "doğrudan",
    make(r) {
      const v = int(r, 1, 30000);
      return {
        kind: "write",
        title: "Değişkeni oku",
        prompt: "sayac değişkenini CX'e oku. Tek satır.",
        init: {},
        code: ["", "bos dw 0", `sayac dw ${v}`],
        blanks: [0],
        answer: ["MOV CX, [sayac]"],
        allowed: ALLOWED,
        tests: [{ init: {}, expect: { CX: v } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === "MOV CX, SAYAC")
            return "Köşeli parantezsiz etiket adresin kendisidir (0202h); değer için [sayac] yaz.";
          return null;
        },
        hints: ["NASM'de bellekteki değer köşeli parantezle okunur."],
        solution: ["MOV CX, [sayac]"],
      };
    },
  },
]);

export const L_ADRES: LessonContent = {
  id: "asm8086.a11-adresleme-modlari",
  topic: "asm8086.A11.adresleme-modlari",
  why: "Belleğe erişmek için adresi bir şekilde vermek gerekir. 8086 adresi sabit, yazmaç ya da bunların toplamı olarak kurmanın beş yolunu sunar; diziler ve kayıtlar bu yollarla gezilir.",
  use: "Değişken okumak, dizinin n. öğesine ulaşmak, bir kaydın alanını okumak, yığındaki parametreye erişmek.",
  intro: [
    {
      heading: "İşlenen nerede?",
      paragraphs: [
        "İşlenen bir yazmaçta (MOV AX, BX), komutun içinde (anlık, MOV AX, 5) ya da bellekte olabilir. NASM'de bellek işleneni köşeli parantezle yazılır: MOV AX, [sayi] bellekteki sözcüğü AX'e kopyalar. Köşeli parantez olmadan etiket adresin kendisidir: MOV AX, sayi AX'e 0200h koyar.",
        "Bellek işleneninin ofsetine etkin adres (effective address, EA) denir: EA = yer değiştirme (sabit ya da etiket) + taban (BX ya da BP) + indis (SI ya da DI). Üç parçadan her biri olabilir de olmayabilir de.",
      ],
      table: {
        head: ["Biçim", "Örnek", "Etkin adres"],
        rows: [
          ["Doğrudan", "[sayi]", "sabit"],
          ["Yazmaç dolaylı", "[BX], [SI]", "yazmaç"],
          ["Tabanlı", "[BX+4], [BP+2]", "BX/BP + sabit"],
          ["İndisli", "[dizi+SI], [DI+6]", "SI/DI + sabit"],
          ["Tabanlı-indisli", "[BX+SI], [BP+DI+2]", "taban + indis + sabit"],
        ],
      },
    },
    {
      heading: "Kurallar",
      paragraphs: [
        "Adreste yalnız BX, BP, SI, DI kullanılabilir; en çok bir taban ve en çok bir indis. [CX], [BX+BP], [SI+DI] geçersizdir. BP içeren adresler varsayılan olarak SS'den, diğerleri DS'den okunur.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "BP = 0100h, SI = 4. [BP+SI+2] hangi segmentte, hangi ofsettedir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV BX, dizi",
      "MOV SI, 4",
      "MOV AX, [BX]",
      "MOV CX, [BX+SI]",
      "MOV DX, [BX+SI+2]",
      "dizi dw 100, 200, 300, 400",
    ],
    init: { AX: 0, BX: 0, CX: 0, DX: 0, SI: 0 },
    show: ["BX", "SI", "AX", "CX", "DX"],
    assumption: `${DATA_NOTE} Başlangıçta yazmaçlar 0.`,
    notes: [
      "Başlangıç. dizi 0200h'de: 100, 200, 300, 400.",
      "BX = 0200h (dizinin adresi; köşeli parantez yok).",
      "SI = 4 bayt (iki sözcük ilerisi).",
      "AX = [0200h] = 100 (yazmaç dolaylı).",
      "CX = [0204h] = 300 (tabanlı-indisli).",
      "DX = [0206h] = 400 (tabanlı-indisli + sabit).",
    ],
    expect: { BX: 0x200, SI: 4, AX: 100, CX: 300, DX: 400 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "BP bulunan bu adresleme varsayılan olarak SS kullanır. 0100h + 4 + 2 = 0106h. BP yerine aynı değerde BX kullanırsan varsayılan segment DS olur.",
      ],
    },
    {
      heading: "Segment öneki",
      paragraphs: [
        "Varsayılan segment önekle değiştirilebilir: MOV AX, [ES:BX] ES'den okur. NASM'de önek köşeli parantezin içine yazılır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Etkin adres",
      en: "effective address (EA)",
      meaning: "Bellek işleneninin segment içindeki ofseti.",
    },
    {
      tr: "Yer değiştirme",
      en: "displacement",
      meaning: "Adresteki sabit kısım (etiket ya da sayı).",
    },
    { tr: "Taban yazmacı", en: "base register", meaning: "BX ya da BP." },
    { tr: "İndis yazmacı", en: "index register", meaning: "SI ya da DI." },
  ],
  mistakes: [
    {
      mistake: "Köşeli parantezi unutmak",
      why: "MASM gibi bazı çeviricilerde etiket değeri ifade eder.",
      fix: "NASM'de değer için [etiket], adres için etiket.",
    },
    {
      mistake: "Adreste CX ya da AX kullanmak",
      why: "Her yazmaç adres tutabilir sanılır.",
      fix: "8086'da yalnız BX, BP, SI, DI.",
    },
    {
      mistake: "Sözcük dizisinde indisi 1'er artırmak",
      why: "Öğe numarası ile bayt uzaklığı karıştırılır.",
      fix: "Uzaklık = öğe numarası × 2.",
    },
  ],
  realWorld: [
    "Bir personel programı BX'i kayıt başına koyup [BX+2] ile maaş alanını okur; BX'i bir sonraki kayda taşıyınca aynı satır başka bir kişiyi okur.",
  ],
  exercises: [AM_EASY, AM_MEDIUM, AM_HARD],
  sources: [EA_TEXT, NASM_EA],
};

// ---------------------------------------------------------------------------
// A11.bellek-mov
// ---------------------------------------------------------------------------

const BM_EASY = generator("kolay-bellek-mov", 1, "Kolay", [
  {
    name: "geçerli mi",
    make(r, first) {
      const bank = [
        {
          l: "MOV [a], [b]",
          ok: false,
          why: "Bellekten belleğe MOV yoktur; bir yazmaçtan geçir.",
        },
        {
          l: "MOV [a], 5",
          ok: false,
          why: "Boyut belli değil: word [a] ya da byte [a] yaz.",
        },
        { l: "MOV word [a], 5", ok: true, why: "Boyut belirtilmiş: geçerli." },
        {
          l: "MOV [a], AX",
          ok: true,
          why: "Yazmaçtan belleğe: boyut AX'ten bellidir.",
        },
        {
          l: "MOV DS, [a]",
          ok: true,
          why: "Bellekten segment yazmacına MOV vardır.",
        },
        { l: "MOV AL, [a]", ok: true, why: "Bellekten bir bayt okunur." },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Geçerli mi?",
        prompt: `${it.l} satırı 8086'da geçerli mi? (a ve b sözcük değişkenleri)`,
        code: [it.l],
        badCode: true,
        questions: [
          mcq(r, "a", "Yanıt", it.ok ? "Geçerli" : "Geçersiz", [
            { text: it.ok ? "Geçersiz" : "Geçerli", why: it.why },
          ]),
        ],
        hints: ["İki bellek işleneni olamaz.", "Sabit yazarken boyut belirt."],
        solution: [it.why],
      };
    },
  },
  {
    name: "kaç bayt",
    make(r, first) {
      const bank = [
        { l: "MOV AL, [x]", n: "1" },
        { l: "MOV AX, [x]", n: "2" },
        { l: "MOV byte [x], 0", n: "1" },
        { l: "MOV word [x], 0", n: "2" },
        { l: "MOV [x], BH", n: "1" },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Kaç bayt aktarılır?",
        prompt: `${it.l} kaç bayt aktarır?`,
        code: [it.l],
        badCode: true,
        questions: [
          mcq(
            r,
            "a",
            "Bayt",
            it.n,
            ["1", "2", "4"]
              .filter((x) => x !== it.n)
              .map((x) => ({
                text: x,
                why: "Boyutu yazmaç (AL/BH 1, AX 2) ya da byte/word belirteci belirler; değişkenin tanımı değil.",
              })),
          ),
        ],
        hints: ["Bellekteki değişken sözcük olsa da AL ile bir bayt okunur."],
        solution: [`${it.n} bayt.`],
      };
    },
  },
  {
    name: "kopyalama",
    make(r, first) {
      const bank = [
        {
          q: "a değişkenini b'ye kopyalamak için en az kaç komut gerekir?",
          a: "2 (önce yazmaca, sonra belleğe)",
          w: ["1", "3", "4"],
          why: "Bellekten belleğe MOV olmadığı için bir yazmaçtan geçilir.",
        },
        {
          q: "MOV AX, [a] sonrası a değişkenine ne olur?",
          a: "Değişmez",
          w: ["0 olur", "AX'in eski değerini alır", "Silinir"],
          why: "MOV kopyalar; kaynak değişmez.",
        },
        {
          q: "MOV [a], AX sonrası AX'e ne olur?",
          a: "Değişmez",
          w: ["0 olur", "a'nın eski değerini alır", "Yarısı silinir"],
          why: "Kaynak (AX) hiçbir zaman değişmez.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Bellekle aktarım",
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
        hints: ["MOV yalnız hedefi değiştirir."],
        solution: [it.a],
      };
    },
  },
]);

const BM_MEDIUM = generator("orta-bellek-mov", 1, "Orta", [
  {
    name: "yaz ve dök",
    make(r, first) {
      const v = first ? 0x1234 : int(r, 0x0101, 0xfefe);
      const code = [`MOV AX, ${hex4(v)}`, "MOV [x], AX", "x dw 0"];
      return {
        kind: "predict",
        title: "Belleğe yaz",
        prompt: `Program bitince 0200h ve 0201h baytları ne olur? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["b:0x200", "b:0x201"]),
        traps: [
          {
            values: { "b:0x200": v >> 8, "b:0x201": v & 0xff },
            message: "MOV da küçük uçlu yazar: düşük bayt düşük adrese.",
          },
        ],
        hints: ["AL'deki bayt 0200h'ye, AH'deki 0201h'ye."],
        solution: [
          `0200h: ${(v & 0xff).toString(16).toUpperCase()}h, 0201h: ${(v >> 8).toString(16).toUpperCase()}h.`,
        ],
      };
    },
  },
  {
    name: "bayt yaz",
    make(r, first) {
      const v = first ? 0x1234 : int(r, 0x0101, 0xfefe);
      const b = first ? 0 : int(r, 0, 255);
      const hi = first ? true : r() < 0.5;
      const code = [
        `MOV byte [x${hi ? "+1" : ""}], ${b}`,
        "MOV AX, [x]",
        `x dw ${hex4(v)}`,
      ];
      return {
        kind: "predict",
        title: "Sözcüğün yarısını değiştir",
        prompt: `Program bitince AX kaç olur? (onaltılık) ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["AX"]),
        traps: [
          {
            values: { AX: hi ? (v & 0xff00) | b : (b << 8) | (v & 0xff) },
            message: hi
              ? "x+1, sözcüğün yüksek baytıdır."
              : "x, sözcüğün düşük baytıdır.",
          },
        ],
        hints: [
          "byte yalnız bir bayt yazar.",
          "x: düşük bayt, x+1: yüksek bayt.",
        ],
        solution: [
          `Yeni sözcük ${hex4(hi ? (b << 8) | (v & 0xff) : (v & 0xff00) | b)}.`,
        ],
      };
    },
  },
  {
    name: "kopyala",
    make(r, first) {
      const a = first ? 500 : int(r, 1, 9999);
      const b = first ? 7 : int(r, 1, 9999);
      const code = [
        "MOV AX, [a]",
        "MOV [b], AX",
        "MOV word [a], 0",
        `a dw ${a}`,
        `b dw ${b}`,
      ];
      return {
        kind: "predict",
        title: "Kopyala ve sıfırla",
        prompt: `Program bitince a (0200h) ve b (0202h) kaç olur? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["w:0x200", "w:0x202"], () => "dec"),
        traps: [
          {
            values: { "w:0x200": 0, "w:0x202": 0 },
            message:
              "b'ye a'nın değeri kopyalandı; sonra a'yı sıfırlamak b'yi etkilemez.",
          },
        ],
        hints: ["Her satırda yalnız hedef değişir."],
        solution: [`a = 0, b = ${a}.`],
      };
    },
  },
]);

const BM_HARD = generator("zor-bellek-mov", 1, "Zor", [
  {
    name: "değişken kopyala",
    make(r) {
      const v = int(r, 1, 60000);
      return {
        kind: "write",
        title: "Değişkeni kopyala",
        prompt: "kaynak değişkenini hedef değişkenine kopyala. İki satır yaz.",
        init: {},
        code: ["", "", `kaynak dw ${v}`, "hedef dw 0"],
        blanks: [0, 1],
        answer: ["MOV AX, [kaynak]", "MOV [hedef], AX"],
        allowed: ALLOWED,
        tests: [{ init: {}, expect: { "w:0x202": v, "w:0x200": v } }],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /MOV \[HEDEF\], \[KAYNAK\]/.test(l)))
            return "Bellekten belleğe MOV yok: önce bir yazmaca al.";
          if (t.some((l) => /, KAYNAK$/.test(l)))
            return "Köşeli parantez olmadan kaynak'ın adresi alınır; değer için [kaynak].";
          return null;
        },
        hints: ["Önce yazmaca oku, sonra belleğe yaz."],
        solution: ["MOV AX, [kaynak]", "MOV [hedef], AX"],
      };
    },
  },
  {
    name: "sayaç artır",
    make(r) {
      const v = int(r, 0, 60000);
      return {
        kind: "write",
        title: "Bellekteki sayaç",
        prompt:
          "sayac değişkenini 1 artır. Hiçbir yazmaç değişmemeli. Tek satır yaz.",
        init: { AX: 77 },
        code: ["", `sayac dw ${v}`],
        blanks: [0],
        answer: ["INC word [sayac]"],
        allowed: ALLOWED,
        tests: [
          { init: { AX: 77 }, expect: { "w:0x200": (v + 1) & 0xffff, AX: 77 } },
          {
            init: { AX: 5 },
            code: ["", "sayac dw 00FFh"],
            expect: { "w:0x200": 0x100, AX: 5 },
          },
        ],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === "INC [SAYAC]")
            return "Boyut belli değil: word ya da byte belirt.";
          if (/^INC BYTE/.test(t))
            return "sayac bir sözcük: byte yalnız düşük baytı artırır ve elde yüksek bayta geçmez.";
          return null;
        },
        hints: [
          "INC bellekle de çalışır.",
          "Belleğe sabit boyutsuz işlem için boyut belirteci gerekir.",
        ],
        solution: ["INC word [sayac]"],
      };
    },
  },
  {
    name: "öğeye yaz",
    make(r) {
      const v = int(r, 1, 999);
      const cases = [
        [0x200, 0],
        [0x200, 4],
        [0x202, 2],
      ] as const;
      return {
        kind: "write",
        title: "Dizi öğesine sabit yaz",
        prompt: `BX dizi başını, SI bayt uzaklığını gösteriyor. O sözcüğe ${v} yaz. Tek satır.`,
        init: { BX: 0x200, SI: 0 },
        code: ["", "dizi times 4 dw 0"],
        blanks: [0],
        answer: [`MOV word [BX+SI], ${v}`],
        allowed: ALLOWED,
        tests: cases.map(([bx, si]) => ({
          init: { BX: bx, SI: si },
          expect: { [mk("w", bx + si)]: v },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^MOV \[BX\+SI\], \d/.test(t))
            return "Belleğe sabit yazarken boyut belirt: word.";
          if (/^MOV BYTE/.test(t) && v > 255) return `${v} bir bayta sığmaz.`;
          return null;
        },
        hints: ["Adres BX+SI, boyut word."],
        solution: [`MOV word [BX+SI], ${v}`],
      };
    },
  },
]);

export const L_BMOV: LessonContent = {
  id: "asm8086.a11-bellek-mov",
  topic: "asm8086.A11.bellek-mov",
  why: "Program verisini bellekte tutar ama işlemi yazmaçlarda yapar. Bellek ile yazmaç arasında doğru aktarım yapmak ve 8086'nın koyduğu kısıtları bilmek her programın temelidir.",
  use: "Değişkeni okumak ve güncellemek, sonuçları belleğe yazmak, dizileri doldurmak.",
  intro: [
    {
      heading: "Bellek ↔ yazmaç",
      paragraphs: [
        "MOV AX, [x] bellekten okur, MOV [x], AX belleğe yazar. Sözcük okuma ve yazmada bayt sırası küçük uçludur: AL düşük adrese, AH yüksek adrese gider. ADD, SUB, INC, DEC, NEG, CMP de bellek işleneniyle çalışır.",
      ],
    },
    {
      heading: "Kısıtlar",
      paragraphs: [
        "İki bellek işleneni aynı komutta olamaz: MOV [a], [b] yoktur; önce bir yazmaca alınır. Belleğe sabit yazarken ya da tek işlenenli komutta (INC, DEC, NEG) boyut belli değilse byte ya da word yazılır (A03 boyut dersi): MOV word [x], 5. Boyutu yazmazsan bazı çeviriciler hata verir; bu uygulamadaki NASM ise uyarmadan bir bayt yazar ve hatayı ancak bellekte görürsün.",
      ],
      table: {
        head: ["Satır", "Geçerli mi", "Neden"],
        rows: [
          ["MOV AX, [x]", "Evet", "bellek → yazmaç"],
          ["MOV [x], AL", "Evet", "yazmaç → bellek (1 bayt)"],
          ["MOV [a], [b]", "Hayır", "iki bellek işleneni"],
          [
            "MOV [x], 5",
            "Yazma",
            "boyut belli değil; çevirici sormadan bayt sayabilir",
          ],
          ["MOV word [x], 5", "Evet", "boyut belirtilmiş"],
          ["INC word [x]", "Evet", "bellekte artırma"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "İki sözcük için MOV [hedef], [kaynak] satırını düzelt. AX boşta. Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, [a]",
      "ADD AX, 5",
      "MOV [b], AX",
      "MOV byte [a], 0",
      "a dw 0102h",
      "b dw 0",
    ],
    init: { AX: 0 },
    show: ["AX", "w:0x200", "w:0x202"],
    format: "hex",
    assumption: `${DATA_NOTE} a 0200h'de (0102h), b 0202h'de (0).`,
    notes: [
      "Başlangıç.",
      "AX = [a] = 0102h.",
      "AX = 0107h.",
      "[b] = 0107h; AX değişmedi.",
      "a'nın düşük baytı 0 oldu: a = 0100h.",
    ],
    expect: { AX: 0x107, "w:0x200": 0x100, "w:0x202": 0x107 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "MOV AX, [kaynak] ile iki baytı oku. MOV [hedef], AX ile yaz. AX genişliği belirler. Kaynak ve bayraklar korunur, AX’in eski değeri kaybolur.",
      ],
    },
    {
      heading: "Neden bellekten belleğe yok?",
      paragraphs: [
        "8086 komut kodunda yalnız bir bellek işleneni tanımlanabilir. Blok kopyalamak için dizi komutları (MOVS, Dizi komutları modülü) vardır.",
      ],
    },
  ],
  terms: [
    {
      tr: "Bellek işleneni",
      en: "memory operand",
      meaning: "Köşeli parantezle yazılan, bellekteki değer.",
    },
    {
      tr: "Boyut belirteci",
      en: "size specifier",
      meaning: "byte ya da word: işlemin kaç bayt olduğunu söyler.",
    },
  ],
  mistakes: [
    {
      mistake: "MOV [a], [b] yazmak",
      why: "Yazmaçlar arası MOV gibi görünür.",
      fix: "MOV AX, [b] / MOV [a], AX.",
    },
    {
      mistake: "Belleğe sabit yazarken boyutu unutmak",
      why: "Değişken sözcük tanımlıdır, çevirici bilir sanılır.",
      fix: "NASM'de word ya da byte yaz.",
    },
    {
      mistake: "AL ile sözcük değişkeni okuyunca tüm değeri aldığını sanmak",
      why: "Değişken DW ile tanımlı.",
      fix: "AL yalnız düşük baytı okur.",
    },
  ],
  realWorld: [
    "Bir oyun skoru bellekte tutar; her puanda ADD word [skor], 10 gibi tek komutla günceller.",
  ],
  exercises: [BM_EASY, BM_MEDIUM, BM_HARD],
  sources: [MOV_TEXT, EA_TEXT, NASM_EA],
};

// ---------------------------------------------------------------------------
// A11.lea-xchg-xlat (LEA)
// ---------------------------------------------------------------------------

const LEA_EASY = generator("kolay-lea", 1, "Kolay", [
  {
    name: "LEA ile MOV",
    make(r, first) {
      const v = first ? 25 : int(r, 2, 999);
      const lea = first ? true : r() < 0.5;
      return {
        kind: "choice",
        title: "Adres mi değer mi?",
        prompt: `sayi dw ${v} değişkeni 0200h'de. ${lea ? "LEA BX, [sayi]" : "MOV BX, [sayi]"} sonrası BX kaçtır?`,
        code: [],
        questions: [
          mcq(r, "a", "BX", lea ? "0200h" : String(v), [
            {
              text: lea ? String(v) : "0200h",
              why: "LEA adresi (ofseti), MOV [..] o adresteki değeri yükler.",
            },
            { text: "0", why: "Her iki komut da BX'e bir değer yazar." },
          ]),
        ],
        hints: ["LEA: load effective address."],
        solution: [
          lea ? "LEA adresi yükler: 0200h." : `MOV değeri yükler: ${v}.`,
        ],
      };
    },
  },
  {
    name: "LEA kuralları",
    make(r, first) {
      const bank = [
        {
          q: "LEA bayrakları değiştirir mi?",
          a: "Hayır",
          w: ["Evet, toplama yaptığı için", "Yalnız ZF'yi"],
          why: "Intel: LEA hiçbir bayrağı etkilemez.",
        },
        {
          q: "LEA belleği okur mu?",
          a: "Hayır, yalnız adresi hesaplar",
          w: ["Evet, bir sözcük okur", "Evet, bir bayt okur"],
          why: "LEA adres hesabının sonucunu yazmaca koyar; bellek erişimi yapmaz.",
        },
        {
          q: "LEA'nın hedefi ne olabilir?",
          a: "16 bitlik genel yazmaç",
          w: ["Bellek", "Segment yazmacı", "8 bitlik yazmaç"],
          why: "Intel: hedef 16 bitlik genel yazmaç, kaynak bellek işleneni olmalıdır.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "LEA",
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
        hints: ["LEA bir adres hesaplayıcısıdır."],
        solution: [it.a],
      };
    },
  },
  {
    name: "eşdeğer satır",
    make(r, first) {
      const bank = [
        {
          q: "LEA BX, [tablo] ile aynı sonucu veren satır hangisi?",
          a: "MOV BX, tablo",
          w: ["MOV BX, [tablo]", "MOV [BX], tablo"],
          why: "Köşeli parantezsiz etiket adresin kendisidir; [tablo] değerdir.",
        },
        {
          q: "LEA SI, [BX+4] ile aynı sonucu veren hangisi? (bayraklar önemsiz)",
          a: "MOV SI, BX ve ADD SI, 4",
          w: ["MOV SI, [BX+4]", "MOV SI, 4"],
          why: "LEA adres toplamını yazar; [BX+4] ise o adresteki değeri okur.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Eşdeğer",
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
        hints: ["LEA köşeli parantezin içini hesaplar, okumaz."],
        solution: [it.a],
      };
    },
  },
]);

const LEA_MEDIUM = generator("orta-lea", 1, "Orta", [
  {
    name: "LEA ve MOV yan yana",
    make(r, first) {
      const vals = first
        ? [5, 6, 7]
        : [int(r, 1, 99), int(r, 1, 99), int(r, 1, 99)];
      const k = first ? 2 : pick(r, [0, 2, 4]);
      const code = [
        `LEA BX, [dizi+${k}]`,
        "MOV AX, [BX]",
        `dizi dw ${vals.join(", ")}`,
      ];
      return {
        kind: "predict",
        title: "Adres, sonra değer",
        prompt: `Program bitince BX (onaltılık) ve AX kaç olur? ${DATA_NOTE}`,
        code,
        fields: memFields(code, {}, ["BX", "AX"], (k2) =>
          k2 === "BX" ? "hex" : "dec",
        ),
        traps: [
          {
            values: { BX: vals[k / 2] as number },
            message: "LEA değeri değil adresi yükler.",
          },
        ],
        hints: [`dizi+${k} = ${hex4(0x200 + k)}.`],
        solution: [`BX = ${hex4(0x200 + k)}, AX = ${vals[k / 2]}.`],
      };
    },
  },
  {
    name: "LEA ile toplama",
    make(r, first) {
      const bx = first ? 10 : int(r, 1, 500);
      const si = first ? 20 : int(r, 1, 500);
      const d = first ? 3 : int(r, 1, 50);
      const code = [`MOV BX, ${bx}`, `MOV SI, ${si}`, `LEA AX, [BX+SI+${d}]`];
      return {
        kind: "predict",
        title: "Adres hesabıyla toplama",
        prompt: "Program bitince AX kaç olur?",
        code,
        fields: memFields(code, {}, ["AX"], () => "dec"),
        traps: [
          {
            values: { AX: 0 },
            message:
              "LEA belleği okumaz; köşeli parantezin içindeki toplamı yazar.",
          },
        ],
        hints: ["LEA köşeli parantezin içini hesaplar."],
        solution: [`${bx} + ${si} + ${d} = ${bx + si + d}.`],
      };
    },
  },
  {
    name: "bayraklar",
    make(r, first) {
      const v = first ? 0xffff : int(r, 0xff00, 0xffff);
      const code = [
        "MOV AX, 1",
        "CMP AX, 2",
        `MOV BX, ${hex4(v)}`,
        "LEA BX, [BX+1]",
      ];
      return {
        kind: "predict",
        title: "LEA bayrağa dokunur mu?",
        prompt: "Program bitince BX (onaltılık), CF ve ZF ne olur?",
        code,
        fields: memFields(code, {}, ["BX", "CF", "ZF"], (k2) =>
          /F$/.test(k2) ? "flag" : "hex",
        ),
        traps: [
          {
            values: v === 0xffff ? { CF: 1, ZF: 1 } : { CF: 0, ZF: 0 },
            message:
              "LEA bir toplama gibi görünür ama hiçbir bayrağı değiştirmez; bayraklar CMP'den kalır.",
          },
        ],
        hints: [
          "Bayraklar en son CMP'den kalır.",
          "LEA hiçbir bayrağı değiştirmez.",
        ],
        solution: [
          `BX = ${hex4((v + 1) & 0xffff)}; CF = 1, ZF = 0 (CMP 1, 2'den kalan).`,
        ],
      };
    },
  },
]);

const LEA_HARD = generator("zor-lea", 1, "Zor", [
  {
    name: "tablo adresi",
    make(r) {
      const i = int(r, 0, 3);
      return {
        kind: "write",
        title: "Öğenin adresini yükle",
        prompt: `SI'ya tablo dizisinin ${i}. sözcüğünün (0'dan sayarak) adresini LEA ile yükle. Tek satır.`,
        init: {},
        code: ["", "bos db 0", "tablo dw 1, 2, 3, 4"],
        blanks: [0],
        answer: [`LEA SI, [tablo+${i * 2}]`],
        allowed: ["LEA", "MOV", "ADD"],
        tests: [{ init: {}, expect: { SI: 0x201 + i * 2 } }],
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^MOV SI, \[/.test(t))
            return "MOV [..] değeri okur; adres için LEA.";
          if (t === `LEA SI, [TABLO+${i}]` && i > 0)
            return "Uzaklık bayt cinsindendir: sözcük başına 2.";
          if (t === "LEA SI, [TABLO]" && i > 0)
            return `[tablo] 0. öğedir; ${i}. öğe ${i * 2} bayt ileridedir.`;
          return null;
        },
        hints: ["Uzaklık = öğe × 2."],
        solution: [
          `LEA SI, [tablo+${i * 2}]`,
          "tablo 0201h'de başlar (önünde bir bayt var).",
        ],
      };
    },
  },
  {
    name: "üç parçalı toplam",
    make(r) {
      const d = int(r, 1, 20);
      const cases = [
        [1, 2],
        [100, 250],
        [0, 0],
      ] as const;
      return {
        kind: "write",
        title: "Tek komutta üç toplam",
        prompt: `DI = BX + SI + ${d} olsun; bayraklar ve BX, SI değişmesin. Tek satır.`,
        init: { BX: 1, SI: 2 },
        code: [""],
        blanks: [0],
        answer: [`LEA DI, [BX+SI+${d}]`],
        allowed: ["LEA", "MOV", "ADD"],
        tests: cases.map(([bx, si]) => ({
          init: { BX: bx, SI: si, CF: 1 },
          expect: { DI: bx + si + d, BX: bx, SI: si, CF: 1 },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^MOV DI, \[/.test(t))
            return "Bu, o adresteki değeri okur; toplamın kendisi için LEA.";
          if (/^ADD/.test(t))
            return "ADD bayrakları değiştirir ve tek komutta üç toplam yapamaz.";
          return null;
        },
        hints: ["Adres hesabı bir toplama makinesidir."],
        solution: [`LEA DI, [BX+SI+${d}]`],
      };
    },
  },
  {
    name: "adres + oku",
    make(r) {
      const vals = [int(r, 1, 999), int(r, 1, 999), int(r, 1, 999)];
      return {
        kind: "write",
        title: "Adresi al, değeri oku",
        prompt:
          "BX'e veri dizisinin adresini LEA ile yükle, sonra ikinci sözcüğü (veri+2) AX'e oku. İki satır.",
        init: {},
        code: ["", "", `veri dw ${vals.join(", ")}`],
        blanks: [0, 1],
        answer: ["LEA BX, [veri]", "MOV AX, [BX+2]"],
        allowed: ["LEA", "MOV", "ADD"],
        tests: [{ init: {}, expect: { BX: 0x200, AX: vals[1] as number } }],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[1] === "MOV AX, [BX+1]")
            return "Sözcük dizisinde ikinci öğe 2 bayt ileridedir.";
          if (/^MOV BX, \[/.test(t[0] ?? ""))
            return "Bu, değeri okur; adres için LEA.";
          return null;
        },
        hints: ["Önce adres (LEA), sonra tabanlı okuma."],
        solution: ["LEA BX, [veri]", "MOV AX, [BX+2]"],
      };
    },
  },
]);

export const L_LEA: LessonContent = {
  id: "asm8086.a11-lea",
  topic: "asm8086.A11.lea-xchg-xlat",
  why: "Bir değişkenin değeri ile adresi farklı şeylerdir. LEA adresi yazmaca yükler; böylece BX, SI, DI gibi yazmaçlar bir tabloyu ya da diziyi göstermeye hazırlanır.",
  use: "Tablo ya da dizi başını yazmaca yüklemek, adres hesabını bayrak bozmadan yapmak.",
  intro: [
    {
      heading: "LEA hedef, [adres]",
      paragraphs: [
        "LEA (load effective address) köşeli parantezin içindeki etkin adresi hesaplar ve hedef yazmaca yazar; belleği okumaz, bayrakları değiştirmez. Hedef 16 bitlik genel yazmaç, kaynak bir bellek işleneni olmalıdır.",
        "MOV BX, [tablo] tablodaki değeri, LEA BX, [tablo] tablonun adresini yükler. Basit etiketlerde LEA BX, [tablo] ile MOV BX, tablo aynı sonucu verir; LEA, yazmaçlı adreslerde ([BX+SI+4]) asıl farkını gösterir.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "BX = 0200h, SI = 2. 0202h adresindeki sözcük 9876h. LEA ile MOV arasındaki fark nedir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "LEA BX, [tablo]",
      "MOV AX, [tablo]",
      "MOV SI, 2",
      "LEA DI, [BX+SI+1]",
      "tablo dw 1234h, 5678h",
    ],
    init: { AX: 0, BX: 0, SI: 0, DI: 0 },
    show: ["BX", "AX", "SI", "DI"],
    format: "hex",
    assumption: `${DATA_NOTE} tablo 0200h'de.`,
    notes: [
      "Başlangıç.",
      "BX = 0200h (adres).",
      "AX = 1234h (değer).",
      "SI = 2.",
      "DI = 0200h + 2 + 1 = 0203h; bellek okunmadı.",
    ],
    expect: { BX: 0x200, AX: 0x1234, SI: 2, DI: 0x203 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "LEA AX, [BX+SI] toplamı hesaplar ve AX = 0202h olur. MOV AX, [BX+SI] aynı ofsette belleği okur ve AX = 9876h olur. İkisi de bayrakları korur.",
      ],
    },
    {
      heading: "XCHG, XLAT, LDS ve LES",
      paragraphs: [
        "Bu konudaki öteki adres ve aktarım komutları ayrı derslerdedir: XCHG (takas), XLAT (tablodan çeviri, dizi erişiminden sonra) ve LDS/LES (uzak işaretçi).",
      ],
    },
  ],
  terms: [
    {
      tr: "Etkin adres yükleme",
      en: "load effective address (LEA)",
      meaning: "Adres hesabının sonucunu yazmaca yazmak.",
    },
  ],
  mistakes: [
    {
      mistake: "LEA'nın belleği okuduğunu sanmak",
      why: "Köşeli parantez okuma çağrıştırır.",
      fix: "LEA yalnız adresi (ofseti) hesaplar ve yazmaca koyar. O adresteki değeri okumak için MOV kullan.",
    },
    {
      mistake: "LEA ile segment yazmacı yüklemeye çalışmak",
      why: "Adres segmentle ilgili sanılır.",
      fix: "Hedef 16 bitlik genel yazmaçtır.",
    },
  ],
  realWorld: [
    "Bir yazı tipi çizici, karakterin şekil verisinin adresini LEA SI, [yazitipi+BX] gibi bir satırla hesaplar ve oradan okumaya başlar.",
  ],
  exercises: [LEA_EASY, LEA_MEDIUM, LEA_HARD],
  sources: [ADDR_OBJ, EA_TEXT],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_ADRES.id]: L_ADRES,
  [L_BMOV.id]: L_BMOV,
  [L_LEA.id]: L_LEA,
  [L_XCHG.id]: L_XCHG,
  [L_DIZI.id]: L_DIZI,
  [L_XLAT.id]: L_XLAT,
  [L_LDS.id]: L_LDS,
};
