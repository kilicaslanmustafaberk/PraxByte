/** A12 Bit işlemleri: AND/OR/XOR/NOT, kaydırma, döndürme. Özgün Türkçe anlatım. */
import { bin, hex2, hex4 } from "../sim8086.ts";
import {
  type FieldFormat,
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pick,
} from "../types.ts";
import { choose, fields, intel, mcq, nasm } from "./common.ts";

const LOGIC = intel(
  'Bölüm 2.7 "Logical", s. 2-38–2-39 (PDF s. 61–62): AND, OR ve XOR bit bit çalışır; mantık komutları CF ve OF\'yi her zaman temizler, AF tanımsız kalır, SF/ZF/PF sonuca göre kurulur; NOT bayrakları etkilemez.',
);
const LOGIC_TABLE = intel(
  "Bölüm 2.8, Tablo 2-21: AND s. 2-52 (PDF s. 75), NOT ve OR s. 2-62 (PDF s. 85), XOR s. 2-68 (PDF s. 91).",
);
const SHIFT = intel(
  'Bölüm 2.7 "Shifts", s. 2-39 (PDF s. 62): sayaç sabit 1 ya da CL olur; CF son dışarı çıkan bittir; çok bitli kaydırmada OF tanımsız, tek bitlikte işaret biti değişirse OF = 1; SAR işaret bitini korur (−5 → −3 örneği).',
);
const SHIFT_TABLE = intel(
  "Bölüm 2.8, Tablo 2-21: SAL/SHL ve SAR s. 2-65 (PDF s. 88), SHR s. 2-66 (PDF s. 89).",
);
const ROT = intel(
  "Bölüm 2.7 \"Rotates\", s. 2-39–2-40 (PDF s. 62–63): dışarı çıkan bit kaybolmaz, öbür uca girer; döndürmeler yalnız CF ve OF'yi değiştirir; RCL ve RCR, CF'yi işlenenin bir parçası gibi kullanır.",
);
const ROT_TABLE = intel(
  "Bölüm 2.8, Tablo 2-21: RCL ve RCR s. 2-63 (PDF s. 86), ROL ve ROR s. 2-64 (PDF s. 87).",
);
const CF_CTRL = intel(
  'Bölüm 2.7 "Processor Control Instructions", s. 2-47 (PDF s. 70): CLC, CMC ve STC yalnız CF\'yi değiştirir ve RCL/RCR ile birlikte kullanışlıdır. Tablo 2-21: CLC ve CMC s. 2-53 (PDF s. 76), STC s. 2-66 (PDF s. 89).',
);
const NASM_NUM = nasm(
  "Bölüm 3.4.1 Numeric Constants: ikilik sabit b sonekiyle yazılır (ör. 11110000b), onaltılık h sonekiyle (ör. 0F0h).",
);

const fmt =
  (main: FieldFormat) =>
  (k: string): FieldFormat =>
    /F$/.test(k) ? "flag" : main;
const b8 = (n: number) => bin(n, 8);
const toS = (x: number) => (x & 0x80 ? x - 256 : x);
const pop = (n: number) => n.toString(2).replace(/0/g, "").length;
const BASE = [
  "MOV",
  "ADD",
  "SUB",
  "INC",
  "DEC",
  "CMP",
  "AND",
  "OR",
  "XOR",
  "NOT",
  "TEST",
];
const SHIFTS = [...BASE, "SHL", "SAL", "SHR", "SAR"];
const ROTS = [
  ...SHIFTS,
  "ROL",
  "ROR",
  "RCL",
  "RCR",
  "CLC",
  "STC",
  "CMC",
  "JC",
  "JNC",
  "JZ",
  "JNZ",
  "JMP",
  "LOOP",
];
const no8086Count = (t: string[]) =>
  t.some((l) => /^(SHL|SAL|SHR|SAR|ROL|ROR|RCL|RCR) [^,]+, ([2-9]|1\d)/.test(l))
    ? "8086'da sayaç yalnız 1 ya da CL olabilir: önce MOV CL, n yaz."
    : null;

// ---------- Mantık ----------

const MANTIK_EASY = generator("mantik-kolay", 1, "Kolay", [
  {
    name: "VE ile maske",
    make(r, first) {
      const v = first ? 0xb6 : int(r, 1, 255);
      const m = first ? 0x0f : pick(r, [0x0f, 0xf0, 0x3c, 0x81, 0x7e]);
      const code = [`MOV AL, ${hex2(v)}`, `AND AL, ${hex2(m)}`];
      return {
        kind: "predict",
        title: "Maskeyle bit seç",
        prompt: "Satırlardan sonra AL kaç olur? (ikilik)",
        code,
        fields: fields(code, {}, ["AL"], () => "bin"),
        traps:
          (v | m) !== (v & m)
            ? [
                {
                  values: { AL: v | m },
                  message:
                    "Bu VEYA sonucu. VE'de sonuç bit, iki bit de 1 ise 1 olur.",
                },
              ]
            : [],
        hints: [
          `${b8(v)} ile ${b8(m)} bitlerini alt alta yaz.`,
          "Maskede 0 olan bitler temizlenir.",
        ],
        solution: [`${b8(v)} VE ${b8(m)} = ${b8(v & m)}.`],
      };
    },
  },
  {
    name: "doğru komut",
    make(r, first) {
      const k = first ? 3 : int(r, 0, 7);
      const m = hex2(1 << k);
      const nm = hex2(0xff ^ (1 << k));
      const bank = [
        {
          q: `AL'nin ${k}. bitini 1 yap, diğerleri değişmesin.`,
          a: `OR AL, ${m}`,
          w: [`AND AL, ${m}`, `XOR AL, ${nm}`, `AND AL, ${nm}`],
        },
        {
          q: `AL'nin ${k}. bitini 0 yap, diğerleri değişmesin.`,
          a: `AND AL, ${nm}`,
          w: [`AND AL, ${m}`, `OR AL, ${nm}`, `XOR AL, ${m}`],
        },
        {
          q: `AL'nin ${k}. bitini tersine çevir, diğerleri değişmesin.`,
          a: `XOR AL, ${m}`,
          w: [`OR AL, ${m}`, `AND AL, ${nm}`, `NOT AL`],
        },
      ];
      const it = choose(r, first, bank);
      const why: Record<string, string> = {
        [`OR AL, ${m}`]: "VEYA maskede 1 olan biti her zaman 1 yapar.",
        [`AND AL, ${m}`]:
          "Bu maske yalnız o biti bırakır, diğer bitleri temizler.",
        [`AND AL, ${nm}`]: "VE maskede 0 olan biti her zaman 0 yapar.",
        [`XOR AL, ${m}`]: "ÖZEL VEYA biti terse çevirir; 0 ise 1 yapar.",
        [`XOR AL, ${nm}`]: "Bu maske diğer bütün bitleri terse çevirir.",
        [`OR AL, ${nm}`]: "Bu, diğer bitlerin hepsini 1 yapar.",
        "NOT AL": "NOT bütün bitleri terse çevirir.",
      };
      return {
        kind: "choice",
        title: "Hangi komut?",
        prompt: `${it.q} (Bit numaraları sağdan, 0'dan başlar.)`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Komut",
            it.a,
            it.w.map((w) => ({ text: w, why: why[w] ?? "" })),
          ),
        ],
        hints: [
          "Kurmak: VEYA; temizlemek: VE ve tersi maske; çevirmek: ÖZEL VEYA.",
        ],
        solution: [`${it.a}: maske ${b8(1 << k)}.`],
      };
    },
  },
  {
    name: "mantık ve bayraklar",
    make(r, first) {
      const x = first ? 200 : int(r, 130, 250);
      const y = first ? 100 : int(r, 256 - x + 1, 200);
      const m = first ? 0x0f : pick(r, [0x0f, 0x80, 0x01, 0xf0]);
      const code = [`MOV AL, ${x}`, `ADD AL, ${y}`, `AND AL, ${hex2(m)}`];
      return {
        kind: "predict",
        title: "Elde ne oldu?",
        prompt: `ADD işleminde elde (CF = 1) oluşuyor. AND komutundan sonra CF ve ZF ne olur?`,
        code,
        fields: fields(code, {}, ["CF", "ZF"], () => "flag"),
        traps: [
          {
            values: { CF: 1 },
            message: "AND, OR ve XOR, CF ve OF'yi her zaman temizler.",
          },
        ],
        hints: [
          "Mantık komutları elde üretmez.",
          `ADD sonucu ${(x + y) & 0xff}; maskeyle VE'si 0 mı?`,
        ],
        solution: [
          `CF = 0 (mantık komutu temizler). AL = ${hex2((x + y) & 0xff & m)}, ZF = ${((x + y) & 0xff & m) === 0 ? 1 : 0}.`,
        ],
      };
    },
  },
]);

const MANTIK_MEDIUM = generator("mantik-orta", 1, "Orta", [
  {
    name: "temizle, kur, çevir",
    make(r, first) {
      const v = first ? 0x5a : int(r, 0, 255);
      const a = first ? 0xf0 : pick(r, [0xf0, 0x0f, 0xcc, 0x3f]);
      const o = first ? 0x03 : pick(r, [0x01, 0x03, 0x80, 0x18]);
      const x = first ? 0x81 : pick(r, [0x81, 0xff, 0x0c, 0x40]);
      const code = [
        `MOV AL, ${hex2(v)}`,
        `AND AL, ${hex2(a)}`,
        `OR AL, ${hex2(o)}`,
        `XOR AL, ${hex2(x)}`,
      ];
      const s1 = v & a;
      const s2 = s1 | o;
      const s3 = s2 ^ x;
      return {
        kind: "predict",
        title: "Üç maske arka arkaya",
        prompt: "Satırlardan sonra AL kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["AL"], () => "hex"),
        traps:
          s2 !== s3
            ? [
                {
                  values: { AL: s2 },
                  message:
                    "Son satır da çalışır: XOR maskedeki bitleri çevirir.",
                },
              ]
            : [],
        hints: ["Her satırı ikilik yazıp sırayla uygula."],
        solution: [
          `${b8(v)} → VE → ${b8(s1)} → VEYA → ${b8(s2)} → ÖZEL VEYA → ${b8(s3)} = ${hex2(s3)}.`,
        ],
      };
    },
  },
  {
    name: "NOT ve bayraklar",
    make(r, first) {
      const v = first ? 0x3c : int(r, 1, 254);
      const code = ["MOV AL, 0", "CMP AL, 0", `MOV AL, ${hex2(v)}`, "NOT AL"];
      return {
        kind: "predict",
        title: "NOT bayrağa dokunur mu?",
        prompt: "Satırlardan sonra AL (onaltılık) ve ZF ne olur?",
        code,
        fields: fields(code, {}, ["AL", "ZF"], fmt("hex")),
        traps: [
          {
            values: { ZF: 0 },
            message: "NOT bayrakları değiştirmez; ZF, CMP'den kalır.",
          },
        ],
        hints: [
          "CMP AL, 0 iken AL = 0: ZF = 1.",
          "MOV ve NOT bayrağa dokunmaz.",
        ],
        solution: [
          `AL = NOT ${hex2(v)} = ${hex2(0xff ^ v)}; ZF = 1 (CMP'den).`,
        ],
      };
    },
  },
  {
    name: "XOR iki kez",
    make(r, first) {
      const v = first ? 0x1234 : int(r, 1, 0xffff);
      const k = first ? 0x00ff : int(r, 1, 0xffff);
      const code = [
        `MOV AX, ${hex4(v)}`,
        `XOR AX, ${hex4(k)}`,
        `XOR AX, ${hex4(k)}`,
      ];
      return {
        kind: "predict",
        title: "Aynı anahtarla iki kez",
        prompt: "Satırlardan sonra AX kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["AX"], () => "hex"),
        traps: [
          {
            values: { AX: v ^ k },
            message: "İkinci XOR, birincinin çevirdiği bitleri geri çevirir.",
          },
        ],
        hints: ["Bir biti iki kez çevirirsen ne olur?"],
        solution: [
          `İkinci XOR ilkini geri alır: AX = ${hex4(v)}. (Basit şifrelemenin temeli budur.)`,
        ],
      };
    },
  },
]);

const MANTIK_HARD = generator("mantik-zor", 1, "Zor", [
  {
    name: "bit temizle",
    make(r, first) {
      const k = first ? 7 : int(r, 0, 7);
      return {
        kind: "write",
        title: "Bir biti kapat",
        prompt: `AL'nin ${k}. bitini 0 yap; diğer bitler aynen kalsın. Tek satır yaz.`,
        init: { AL: 0xff },
        code: [""],
        blanks: [0],
        answer: [`AND AL, ${hex2(0xff ^ (1 << k))}`],
        allowed: BASE,
        tests: [0xff, 0x00, 1 << k, 0x5a, 0xa5].map((v) => ({
          init: { AL: v },
          expect: { AL: v & (0xff ^ (1 << k)), AH: 0 },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^OR /.test(t))
            return "VEYA biti kurar; kapatmak için VE gerekir.";
          if (/^XOR /.test(t))
            return "ÖZEL VEYA biti çevirir: zaten 0 olan biti 1 yapar.";
          if (t === `AND AL, ${hex2(1 << k)}`.toUpperCase())
            return "Bu maske yalnız o biti bırakır; diğer bitleri korumak için maskede onlar 1 olmalı.";
          if (/^(ADD|SUB) /.test(t))
            return "Bit zaten 0 ise çıkarma ödünç alır ve komşu bitleri bozar; tek biti VE ile kapat.";
          return null;
        },
        hints: ["Maskede kapatılacak bit 0, diğerleri 1."],
        solution: [
          `AND AL, ${hex2(0xff ^ (1 << k))}`,
          `Maske ${b8(0xff ^ (1 << k))}.`,
        ],
      };
    },
  },
  {
    name: "bitleri kur",
    make(r, first) {
      const m = first ? 0x05 : pick(r, [0x05, 0x30, 0x81, 0x0c, 0x42]);
      return {
        kind: "write",
        title: "İzin bitlerini aç",
        prompt: `BL'de ${b8(m)} maskesindeki bitleri 1 yap; diğer bitler aynen kalsın. Tek satır yaz.`,
        init: { BL: 0 },
        code: [""],
        blanks: [0],
        answer: [`OR BL, ${hex2(m)}`],
        allowed: BASE,
        tests: [0x00, 0xff, 0x5a, m, 0xff ^ m].map((v) => ({
          init: { BL: v },
          expect: { BL: v | m },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^MOV BL/.test(t))
            return "MOV diğer bitleri de değiştirir; yalnız maskedeki bitleri kur.";
          if (/^XOR /.test(t)) return "ÖZEL VEYA zaten 1 olan biti 0 yapar.";
          if (/^ADD /.test(t))
            return "Toplama, bit zaten 1 ise elde üretir ve komşu bitleri bozar.";
          return null;
        },
        hints: ["Bit kurmak: VEYA."],
        solution: [`OR BL, ${hex2(m)}`],
      };
    },
  },
  {
    name: "büyük harf",
    make(r, first) {
      const reg = first ? "AL" : pick(r, ["AL", "DL", "BL"]);
      return {
        kind: "write",
        title: "Harfi büyüt",
        prompt: `${reg} bir İngilizce harfin ASCII kodu. Küçük harfse büyük harfe çevir, büyükse değişmesin. Tek satır yaz. ('a' = 61h, 'A' = 41h)`,
        init: { [reg]: 0x61 },
        code: [""],
        blanks: [0],
        answer: [`AND ${reg}, 0DFh`],
        allowed: BASE,
        tests: [0x61, 0x7a, 0x41, 0x5a, 0x6d].map((v) => ({
          init: { [reg]: v },
          expect: { [reg]: v & 0xdf },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^SUB /.test(t))
            return "Çıkarma zaten büyük olan harfi de bozar. Küçük ile büyük harf yalnız 5. bitte ayrılır.";
          if (/^XOR /.test(t))
            return "ÖZEL VEYA büyük harfi küçüğe çevirir; 5. biti yalnız temizle.";
          if (/^OR /.test(t)) return "VEYA 5. biti kurar: bu küçük harf yapar.";
          return null;
        },
        hints: [
          "61h ile 41h'yi ikilik yaz: hangi bit farklı?",
          "O biti temizle.",
        ],
        solution: [
          `AND ${reg}, 0DFh`,
          "5. bit (20h) küçük harflerde 1, büyüklerde 0. 0DFh = 1101 1111 o biti temizler.",
        ],
      };
    },
  },
]);

export const L_MANTIK: LessonContent = {
  id: "asm8086.a12-mantik",
  topic: "asm8086.A12.mantik",
  why: "Donanım durum baytları, izin bitleri ve bayraklar tek tek bitlerden oluşur. Bir biti değiştirirken komşularını bozmamak için maske kullanılır.",
  use: "Aygıt kaydında tek bir biti açıp kapatmak, harfi büyütmek, bir yazmacı sıfırlamak, basit şifreleme.",
  intro: [
    {
      heading: "Dört komut, üç maske kuralı",
      paragraphs: [
        "A01'de kağıt üstünde gördüğün VE, VEYA, ÖZEL VEYA ve DEĞİL işlemlerinin komutları AND, OR, XOR ve NOT'tur. İlk üçü iki işlenen alır (MOV gibi: hedef, kaynak) ve sonucu hedefe yazar; NOT tek işlenenlidir.",
        "Kural: AND maskede 0 olan biti temizler, OR maskede 1 olan biti kurar, XOR maskede 1 olan biti çevirir. Maskenin öbür bitleri hedefe dokunmaz.",
      ],
      table: {
        head: ["Amaç", "Komut", "Örnek (bit 3)"],
        rows: [
          ["Biti 1 yap (kur, set)", "OR", "OR AL, 08h"],
          ["Biti 0 yap (temizle, clear)", "AND", "AND AL, 0F7h"],
          ["Biti çevir (toggle)", "XOR", "XOR AL, 08h"],
          ["Bütün bitleri çevir", "NOT", "NOT AL"],
        ],
      },
    },
    {
      heading: "Bayraklar",
      paragraphs: [
        "AND, OR ve XOR, CF ve OF'yi her zaman 0 yapar; ZF, SF ve PF sonuca göre kurulur (AF tanımsız kalır). NOT hiçbir bayrağa dokunmaz. TEST (A08) AND gibi hesaplar ama sonucu yazmaz.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AL = 0B6h. Yalnız alt dört biti nasıl alırsın? Sonucun sıfır olmadığını hangi bayrak gösterir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AL, 5Ah",
      "AND AL, 0F0h",
      "OR AL, 03h",
      "XOR AL, 81h",
      "NOT AL",
    ],
    init: { AX: 0 },
    show: ["AL", "CF", "ZF"],
    format: "bin",
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AL = 0101 1010.",
      "VE: alt dört bit temizlendi.",
      "VEYA: alt iki bit kuruldu.",
      "ÖZEL VEYA: bit 7 ve bit 0 çevrildi.",
      "NOT: bütün bitler çevrildi; bayraklar aynı kaldı.",
    ],
    expect: { AL: 0x2d },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "10110110 VE 00001111 = 00000110. AND ile AL = 6 ve ZF = 0 olur. TEST aynı maskeyle AL’yi değiştirmeden sınar. Her ikisinde AF tanımsızdır.",
      ],
    },
    {
      heading: "XOR AX, AX ile sıfırlama",
      paragraphs: [
        "Bir sayı kendisiyle ÖZEL VEYA yapılınca her bit 0 olur. Bu yüzden programlarda MOV AX, 0 yerine sık sık XOR AX, AX görürsün; fark: XOR bayrakları da değiştirir (ZF = 1, CF = 0).",
        "Sabitleri ikilik de yazabilirsin: NASM'de 11110000b, 0F0h ile aynıdır. Harfle başlayan onaltılık sabitin başına 0 konur (0F0h).",
      ],
    },
  ],
  terms: [
    {
      tr: "Maske",
      en: "mask",
      meaning: "Hangi bitlere dokunulacağını gösteren sabit.",
    },
    { tr: "Biti kurmak", en: "set", meaning: "Biti 1 yapmak." },
    { tr: "Biti temizlemek", en: "clear", meaning: "Biti 0 yapmak." },
    {
      tr: "Çevirmek",
      en: "toggle / complement",
      meaning: "0'ı 1, 1'i 0 yapmak.",
    },
  ],
  mistakes: [
    {
      mistake:
        "Biti kapatmak için AND komutuna yalnız o bitin maskesini vermek",
      why: "AND AL, 08h bit 3 dışındaki her şeyi siler.",
      fix: "Tersi maske: AND AL, 0F7h.",
    },
    {
      mistake: "NOT'tan sonra ZF'ye güvenmek",
      why: "NOT bayrak değiştirmez.",
      fix: "Sınamak için ardından TEST ya da CMP kullan.",
    },
    {
      mistake: "Biti kurmak için ADD kullanmak",
      why: "Bit zaten 1 ise elde komşu biti bozar.",
      fix: "OR kullan: bit 0 ise 1 olur, zaten 1 ise değişmez; komşu bitler korunur.",
    },
  ],
  realWorld: [
    "Eski PC'lerde klavye ve ekran denetleyicilerinin durum baytlarında her bit ayrı bir anlam taşır; yazılım tek biti OR/AND ile değiştirir.",
    "Dosya izinleri (okuma, yazma, çalıştırma) bugün de bit bit saklanır.",
  ],
  exercises: [MANTIK_EASY, MANTIK_MEDIUM, MANTIK_HARD],
  sources: [LOGIC, LOGIC_TABLE, NASM_NUM],
};

// ---------- Kaydırma ----------

const KAYDIRMA_EASY = generator("kaydirma-kolay", 1, "Kolay", [
  {
    name: "SHL ile çarpma",
    make(r, first) {
      const v = first ? 150 : int(r, 1, 255);
      const code = [`MOV AL, ${v}`, "SHL AL, 1"];
      const cf = v >> 7;
      return {
        kind: "predict",
        title: "Sola bir kaydır",
        prompt: "Satırlardan sonra AL (onluk) ve CF ne olur?",
        code,
        fields: fields(code, {}, ["AL", "CF"], fmt("dec")),
        traps: cf
          ? [
              {
                values: { CF: 0 },
                message: "Soldan dışarı çıkan bit CF'ye girer.",
              },
            ]
          : [],
        hints: [
          "Sola bir kaydırmak 2 ile çarpmaktır.",
          "8 bite sığmayan kısım (bit 7) CF'ye gider.",
        ],
        solution: [
          `${v} × 2 = ${v * 2}${cf ? `; 8 bite sığmaz: AL = ${(v * 2) & 0xff}, CF = 1` : `, CF = 0`}.`,
        ],
      };
    },
  },
  {
    name: "SHR ile bölme",
    make(r, first) {
      const v = first ? 37 : int(r, 1, 60000);
      const code = [`MOV AX, ${v}`, "SHR AX, 1"];
      return {
        kind: "predict",
        title: "Sağa bir kaydır",
        prompt: "Satırlardan sonra AX (onluk) ve CF ne olur?",
        code,
        fields: fields(code, {}, ["AX", "CF"], fmt("dec")),
        traps:
          v & 1
            ? [
                {
                  values: { AX: (v + 1) >> 1 },
                  message:
                    "SHR aşağı yuvarlar: kalan bit atılır ve CF'ye girer.",
                },
              ]
            : [],
        hints: [
          "Sağa bir kaydırmak 2'ye bölmektir.",
          "Sağdan çıkan bit (bit 0) CF'ye gider.",
        ],
        solution: [`${v} / 2 = ${v >> 1}, kalan ${v & 1} → CF = ${v & 1}.`],
      };
    },
  },
  {
    name: "8086'da sayaç",
    make(r, first) {
      const bank = [
        {
          q: "Hangisi 8086'da geçerli bir komuttur?",
          a: "SHL AX, CL",
          w: ["SHL AX, 3", "SHL AX, BL", "SHL AX, CX"],
          why: "8086'da sayaç yalnız 1 sabiti ya da CL olabilir.",
        },
        {
          q: "AX'i 4 bit sola kaydırmak için 8086'da ne yazılır?",
          a: "MOV CL, 4 / SHL AX, CL",
          w: ["SHL AX, 4", "MOV CX, 4 / SHL AX, CX", "SHL AX, 1 / SHL AX, 3"],
          why: "Sabit sayaç yalnız 1; birden fazla bit için CL.",
        },
        {
          q: "SHL AL, CL komutundan sonra CL ne olur?",
          a: "Değişmez",
          w: ["0 olur", "1 azalır", "AL'ye kopyalanır"],
          why: "CL yalnız sayaçtır; komut onu değiştirmez.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Kaydırma sayacı",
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
        hints: ["Sabit 1'den büyük sayaç 80186 ile geldi."],
        solution: [it.a],
      };
    },
  },
]);

const KAYDIRMA_MEDIUM = generator("kaydirma-orta", 1, "Orta", [
  {
    name: "CL ile kaydırma",
    make(r, first) {
      const v = first ? 0x00b3 : int(r, 1, 0xffff);
      const n = first ? 4 : int(r, 2, 8);
      const dir = first ? "SHL" : pick(r, ["SHL", "SHR"]);
      const code = [`MOV AX, ${hex4(v)}`, `MOV CL, ${n}`, `${dir} AX, CL`];
      const ans = dir === "SHL" ? (v << n) & 0xffff : v >> n;
      const wrong = dir === "SHL" ? v >> n : (v << n) & 0xffff;
      return {
        kind: "predict",
        title: "Birden çok bit",
        prompt: "Satırlardan sonra AX kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["AX"], () => "hex"),
        traps:
          wrong !== ans
            ? [
                {
                  values: { AX: wrong },
                  message: `${dir === "SHL" ? "SHL sola" : "SHR sağa"} kaydırır.`,
                },
              ]
            : [],
        hints: [`Her bit ${n} basamak kayar; her onaltılık basamak 4 bittir.`],
        solution: [
          `${hex4(v)} ${dir === "SHL" ? "<<" : ">>"} ${n} = ${hex4(ans)}.`,
        ],
      };
    },
  },
  {
    name: "SAR ve SHR",
    make(r, first) {
      const s = first ? -5 : -int(r, 1, 120);
      const op = first ? "SAR" : pick(r, ["SAR", "SHR"]);
      const v = s & 0xff;
      const code = [`MOV AL, ${s}`, `${op} AL, 1`];
      const sar = (v >> 1) | 0x80;
      const shr = v >> 1;
      const ans = op === "SAR" ? sar : shr;
      return {
        kind: "predict",
        title: "Negatif sayıyı sağa kaydır",
        prompt: "Satırlardan sonra AL işaretli olarak kaç olur?",
        code,
        fields: [
          { key: "AL", label: "AL", answer: toS(ans), format: "signed" },
        ],
        traps: [
          {
            values: { AL: toS(op === "SAR" ? shr : sar) },
            message:
              op === "SAR"
                ? "SAR soldan işaret bitini kopyalar; sayı negatif kalır."
                : "SHR soldan 0 sokar: işaret biti 0 olur, sayı pozitifleşir.",
          },
        ],
        hints: [
          `${s} = ${b8(v)}.`,
          op === "SAR"
            ? "Soldan giren bit, eski bit 7."
            : "Soldan giren bit 0.",
        ],
        solution: [
          `${b8(v)} → ${b8(ans)} = ${toS(ans)}.${op === "SAR" ? " SAR aşağıya (−∞ yönüne) yuvarlar: −5 → −3." : " SHR işaretsiz bölmedir."}`,
        ],
      };
    },
  },
  {
    name: "kaydır ve topla",
    make(r, first) {
      const v = first ? 25 : int(r, 1, 6000);
      const code = [
        `MOV AX, ${v}`,
        "MOV BX, AX",
        "SHL AX, 1",
        "SHL AX, 1",
        "ADD AX, BX",
        "SHL AX, 1",
      ];
      return {
        kind: "predict",
        title: "Çarpmayı parçala",
        prompt: "Satırlardan sonra AX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["AX"], () => "dec"),
        traps: [
          {
            values: { AX: v * 8 },
            message: "ADD AX, BX satırı aradaki değere ilk sayıyı ekler.",
          },
        ],
        hints: ["Her satırdan sonra AX'i yaz: ×2, ×2, +1 kez, ×2."],
        solution: [
          `${v} → ${v * 2} → ${v * 4} → ${v * 5} → ${v * 10}: (4 + 1) × 2 = 10 ile çarptı.`,
        ],
      };
    },
  },
]);

const KAYDIRMA_HARD = generator("kaydirma-zor", 1, "Zor", [
  {
    name: "dörtle çarp",
    make(r, first) {
      const reg = first ? "AX" : pick(r, ["AX", "BX", "DX"]);
      return {
        kind: "write",
        title: "4 ile çarp",
        prompt: `${reg} işaretsiz bir sayı (en çok 16383). Kaydırma ile 4 ile çarp. İki satır yaz; CX dışında başka yazmaç değişmesin.`,
        init: { [reg]: 7 },
        code: ["", ""],
        blanks: [0, 1],
        answer: [`SHL ${reg}, 1`, `SHL ${reg}, 1`],
        allowed: SHIFTS,
        tests: [7, 0, 1000, 16383].map((v) => ({
          init: { BX: 55, [reg]: v },
          expect: { [reg]: v * 4, ...(reg === "BX" ? { AX: 0 } : { BX: 55 }) },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          return (
            no8086Count(t) ??
            (t.some((l) => /^SHR /.test(l))
              ? "SHR böler; çarpmak için sola kaydır."
              : null)
          );
        },
        hints: ["4 = 2 × 2.", "Ya iki kez 1 bit, ya MOV CL, 2 ve CL ile."],
        solution: [
          `SHL ${reg}, 1`,
          `SHL ${reg}, 1`,
          `Ya da: MOV CL, 2 / SHL ${reg}, CL.`,
        ],
      };
    },
  },
  {
    name: "işaretli yarıya böl",
    make(r, first) {
      const reg = first ? "AX" : pick(r, ["AX", "DX"]);
      const v0 = first ? -5 : -int(r, 3, 999);
      return {
        kind: "write",
        title: "İşaretli sayıyı ikiye böl",
        prompt: `${reg} işaretli bir sayı. Onu kaydırmayla 2'ye böl (negatifte aşağı yuvarlanır: −5 → −3). Tek satır yaz.`,
        init: { [reg]: v0 & 0xffff },
        code: [""],
        blanks: [0],
        answer: [`SAR ${reg}, 1`],
        allowed: SHIFTS,
        tests: [...new Set([v0, -5, 40, -1000, 7, -32768])].map((v) => ({
          init: { [reg]: v & 0xffff },
          expect: { [reg]: (v >> 1) & 0xffff },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^SHR /.test(t))
            return "SHR soldan 0 sokar; negatif sayı pozitifleşir. İşareti koruyan kaydırma gerekir.";
          if (/^(SHL|SAL) /.test(t)) return "Sola kaydırma çarpar.";
          return no8086Count([t]);
        },
        hints: ["İşaret bitini koruyan sağa kaydırma hangisi?"],
        solution: [`SAR ${reg}, 1`],
      };
    },
  },
  {
    name: "üst dörtlü",
    make(r, first) {
      const reg = first ? "AL" : pick(r, ["AL", "BL", "DL"]);
      return {
        kind: "write",
        title: "Üst dört biti al",
        prompt: `${reg} yazmacının üst dört bitini (üst dörtlü, high nibble) alt dört bite indir; üst dört bit 0 olsun. Örnek: 0B7h → 0Bh. İki satır yaz.`,
        init: { [reg]: 0xb7 },
        code: ["", ""],
        blanks: [0, 1],
        answer: ["MOV CL, 4", `SHR ${reg}, CL`],
        allowed: SHIFTS,
        tests: [0xb7, 0x00, 0xff, 0x5a, 0x80].map((v) => ({
          init: { [reg]: v },
          expect: { [reg]: v >> 4 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          const c = no8086Count(t);
          if (c) return c;
          if (t.some((l) => /^AND /.test(l)))
            return "AND üst dörtlüyü yerinde bırakır; aşağı indirmek için sağa kaydır.";
          if (t.some((l) => /^SAR /.test(l)))
            return "SAR soldan işaret bitini sokar; üst bitler 0 olmalı.";
          if (t.some((l) => /^(SHL|SAL) /.test(l)))
            return "Üst bitler sağa (aşağı) inmeli.";
          return null;
        },
        hints: ["Dört bit sağa kaydır.", "8086'da 4 bit için CL gerekir."],
        solution: ["MOV CL, 4", `SHR ${reg}, CL`],
      };
    },
  },
]);

export const L_KAYDIRMA: LessonContent = {
  id: "asm8086.a12-kaydirma",
  topic: "asm8086.A12.kaydirma",
  why: "Bitleri sola ya da sağa kaydırmak 2'nin kuvvetleriyle çarpmanın ve bölmenin en hızlı yoludur; ayrıca bir baytın parçalarını ayırmaya yarar.",
  use: "Hızlı çarpma/bölme, dörtlüleri ayırma, bitleri tek tek CF'ye çıkarıp sınama.",
  intro: [
    {
      heading: "Üç kaydırma",
      paragraphs: [
        "SHL (shift left) bitleri sola kaydırır, sağdan 0 girer: 2 ile çarpar. SAL aynı komuttur. SHR (shift right) sağa kaydırır, soldan 0 girer: işaretsiz 2'ye böler. SAR (shift arithmetic right) sağa kaydırır ama soldan eski işaret bitini sokar: işaretli 2'ye böler.",
        "Dışarı çıkan son bit CF'ye girer. ZF, SF ve PF sonuca göre kurulur.",
      ],
      table: {
        head: ["Komut", "Giren bit", "Anlamı (1 bit)"],
        rows: [
          ["SHL / SAL", "sağdan 0", "× 2"],
          ["SHR", "soldan 0", "işaretsiz ÷ 2"],
          ["SAR", "soldan işaret biti", "işaretli ÷ 2 (aşağı yuvarlar)"],
        ],
      },
    },
    {
      heading: "Sayaç: 1 ya da CL",
      paragraphs: [
        "8086'da ikinci işlenen yalnız sabit 1 ya da CL olabilir. 4 bit kaydırmak için MOV CL, 4 ve SHL AX, CL yazılır. SHL AX, 4 biçimi 80186 ile geldi; 8086 için derlenince hata verir.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "0FDh baytını sağa bir bit kaydır. SHR ve SAR neden farklı sonuç verir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AL, 0B5h",
      "SHL AL, 1",
      "SHR AL, 1",
      "MOV AL, 0B5h",
      "SAR AL, 1",
    ],
    init: { AX: 0 },
    show: ["AL", "CF"],
    format: "bin",
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AL = 1011 0101.",
      "SHL: bit 7 (1) CF'ye; sağdan 0.",
      "SHR: bit 0 (0) CF'ye; soldan 0. Kaybolan bit geri gelmedi.",
      "AL yeniden 1011 0101.",
      "SAR: soldan işaret biti (1) girdi; bit 0 (1) CF'ye.",
    ],
    expect: { AL: 0xda, CF: 1 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "11111101 sağa kayarken bit 0 her ikisinde CF = 1 yapar. SHR soldan 0 alır, 7Eh kalır. SAR işaret bitini kopyalar, 0FEh yani −2 kalır. −3 bölü 2 için IDIV sıfıra doğru kesip −1 verir.",
      ],
    },
    {
      heading: "OF ve yuvarlama",
      paragraphs: [
        "Tek bitlik kaydırmada işaret biti değişirse OF = 1, değişmezse 0 olur. CL ile birden çok bit kaydırınca OF tanımsızdır; ona güvenme.",
        "SAR negatif sayıyı aşağı (−∞ yönüne) yuvarlar: −5 → −3. İşaretli bölme komutu (A13) ise sıfıra doğru yuvarlar: −5 / 2 = −2. Bu fark Intel kılavuzunda da belirtilir.",
        "Sabit dışı sayılarla çarpma da parçalanabilir: x × 10 = (x × 4 + x) × 2.",
      ],
    },
  ],
  terms: [
    {
      tr: "Kaydırma",
      en: "shift",
      meaning:
        "Bitleri bir yöne taşımak; dışarı çıkan bit kaybolur (son çıkan CF'de).",
    },
    {
      tr: "Mantıksal kaydırma",
      en: "logical shift",
      meaning: "Boşalan yere 0 girer (SHL, SHR).",
    },
    {
      tr: "Aritmetik kaydırma",
      en: "arithmetic shift",
      meaning: "İşareti koruyan kaydırma (SAR).",
    },
    {
      tr: "Yarım bayt",
      en: "nibble",
      meaning: "Dört bit; bir onaltılık rakam. Bu derste kısaca dörtlü denir.",
    },
  ],
  mistakes: [
    {
      mistake: "SHL AX, 4 yazmak",
      why: "8086'da sabit sayaç yalnız 1.",
      fix: "MOV CL, 4 / SHL AX, CL.",
    },
    {
      mistake: "Negatif sayıyı SHR ile bölmek",
      why: "Soldan 0 girer; sayı büyük bir pozitife döner.",
      fix: "SAR kullan. SAR soldan işaret bitini yineler, sayı negatif kalır.",
    },
    {
      mistake: "Taşmayı unutmak",
      why: "SHL sonucu sığmazsa üst bitler kaybolur.",
      fix: "CF'yi sına ya da değeri sınırla.",
    },
  ],
  realWorld: [
    "Eski oyunlarda ekran satırının adresi y × 320 gibi değerlerle, kaydırma ve toplamayla hesaplanırdı: y × 256 + y × 64.",
  ],
  exercises: [KAYDIRMA_EASY, KAYDIRMA_MEDIUM, KAYDIRMA_HARD],
  sources: [SHIFT, SHIFT_TABLE],
};

// ---------- Döndürme ----------

const DONDURME_EASY = generator("dondurme-kolay", 1, "Kolay", [
  {
    name: "ROL ve ROR",
    make(r, first) {
      const v = first ? 0x81 : int(r, 1, 254);
      const op = first ? "ROL" : pick(r, ["ROL", "ROR"]);
      const code = [`MOV AL, ${hex2(v)}`, `${op} AL, 1`];
      const ans =
        op === "ROL" ? ((v << 1) | (v >> 7)) & 0xff : (v >> 1) | ((v & 1) << 7);
      const shift = op === "ROL" ? (v << 1) & 0xff : v >> 1;
      return {
        kind: "predict",
        title: "Bir bit döndür",
        prompt: "Satırlardan sonra AL (ikilik) ve CF ne olur?",
        code,
        fields: fields(code, {}, ["AL", "CF"], fmt("bin")),
        traps:
          shift !== ans
            ? [
                {
                  values: { AL: shift },
                  message:
                    "Döndürmede çıkan bit kaybolmaz; öbür uçtan geri girer.",
                },
              ]
            : [],
        hints: [
          `${b8(v)}`,
          op === "ROL"
            ? "Bit 7 hem bit 0'a hem CF'ye gider."
            : "Bit 0 hem bit 7'ye hem CF'ye gider.",
        ],
        solution: [
          `${b8(v)} → ${b8(ans)}, CF = ${op === "ROL" ? v >> 7 : v & 1}.`,
        ],
      };
    },
  },
  {
    name: "CF komutları",
    make(r, first) {
      const bank = [
        {
          q: "CF = 1 iken CMC'den sonra CF ne olur?",
          a: "0",
          w: ["1", "Tanımsız", "Değişmez"],
          why: "CMC, CF'yi tersine çevirir.",
        },
        {
          q: "Hangi komut CF'yi 1 yapar ve başka bayrağa dokunmaz?",
          a: "STC",
          w: ["CLC", "CMC", "OR AL, 1"],
          why: "STC = set carry; OR ise CF'yi 0 yapar ve ZF/SF/PF'yi değiştirir.",
        },
        {
          q: "ROL AL, 1 hangi bayrakları değiştirir?",
          a: "Yalnız CF ve OF",
          w: ["CF, ZF, SF", "Hiçbirini", "Bütün aritmetik bayrakları"],
          why: "Döndürmeler yalnız CF ve OF'yi değiştirir.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Elde bayrağını yönet",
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
        hints: ["CLC: temizle, STC: kur, CMC: çevir."],
        solution: [it.a],
      };
    },
  },
  {
    name: "RCL ve RCR",
    make(r, first) {
      const v = first ? 0x41 : int(r, 1, 254);
      const c = first ? 1 : int(r, 0, 1);
      const op = first ? "RCL" : pick(r, ["RCL", "RCR"]);
      const code = [`MOV AL, ${hex2(v)}`, c ? "STC" : "CLC", `${op} AL, 1`];
      const ans = op === "RCL" ? ((v << 1) | c) & 0xff : (v >> 1) | (c << 7);
      const rot =
        op === "RCL" ? ((v << 1) | (v >> 7)) & 0xff : (v >> 1) | ((v & 1) << 7);
      return {
        kind: "predict",
        title: "Elde üzerinden döndür",
        prompt: "Satırlardan sonra AL (ikilik) ve CF ne olur?",
        code,
        fields: fields(code, {}, ["AL", "CF"], fmt("bin")),
        traps:
          rot !== ans
            ? [
                {
                  values: { AL: rot },
                  message:
                    "RCL/RCR'de boşalan uca eski CF girer, çıkan bit değil.",
                },
              ]
            : [],
        hints: [
          `Başta CF = ${c}.`,
          op === "RCL"
            ? "Eski CF bit 0'a, bit 7 CF'ye."
            : "Eski CF bit 7'ye, bit 0 CF'ye.",
        ],
        solution: [
          `${b8(v)}, CF ${c} → ${b8(ans)}, CF = ${op === "RCL" ? v >> 7 : v & 1}.`,
        ],
      };
    },
  },
]);

const DONDURME_MEDIUM = generator("dondurme-orta", 1, "Orta", [
  {
    name: "dörtlü takası",
    make(r, first) {
      const v = first ? 0x3c : int(r, 0x11, 0xfe);
      const code = [`MOV AL, ${hex2(v)}`, "MOV CL, 4", "ROL AL, CL"];
      const ans = ((v << 4) | (v >> 4)) & 0xff;
      return {
        kind: "predict",
        title: "Dört bit döndür",
        prompt: "Satırlardan sonra AL kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["AL"], () => "hex"),
        traps:
          ((v << 4) & 0xff) !== ans
            ? [
                {
                  values: { AL: (v << 4) & 0xff },
                  message: "Kaydırma değil döndürme: üst dörtlü alta geçer.",
                },
              ]
            : [],
        hints: [
          "8 bitte 4 bit döndürmek iki onaltılık basamağın yerini değiştirir.",
        ],
        solution: [`${hex2(v)} → ${hex2(ans)}.`],
      };
    },
  },
  {
    name: "bayraklar kalır",
    make(r, first) {
      const v = first ? 0x02 : int(r, 1, 254);
      const op = first ? "ROR" : pick(r, ["ROL", "ROR"]);
      const code = [
        "MOV AL, 0",
        "CMP AL, 0",
        `MOV AL, ${hex2(v)}`,
        `${op} AL, 1`,
      ];
      return {
        kind: "predict",
        title: "ZF'ye ne oldu?",
        prompt: "Satırlardan sonra AL (onaltılık) ve ZF ne olur?",
        code,
        fields: fields(code, {}, ["AL", "ZF"], fmt("hex")),
        traps: [
          {
            values: { ZF: 0 },
            message:
              "Döndürmeler yalnız CF ve OF'yi değiştirir; ZF CMP'den kalır.",
          },
        ],
        hints: ["CMP AL, 0 iken AL = 0: ZF = 1."],
        solution: [
          `ZF = 1 (CMP'den kaldı); AL = ${hex2(op === "ROL" ? ((v << 1) | (v >> 7)) & 0xff : (v >> 1) | ((v & 1) << 7))}.`,
        ],
      };
    },
  },
  {
    name: "biti CF'ye çıkar",
    make(r, first) {
      const v = first ? 0x24 : int(r, 1, 254);
      const k = first ? 2 : int(r, 1, 6);
      const code = [`MOV AL, ${hex2(v)}`, `MOV CL, ${k + 1}`, "ROR AL, CL"];
      const ans = ((v >> (k + 1)) | (v << (8 - k - 1))) & 0xff;
      return {
        kind: "predict",
        title: "Hangi bit CF'de?",
        prompt: "Satırlardan sonra CF ve AL (onaltılık) ne olur?",
        code,
        fields: fields(code, {}, ["CF", "AL"], fmt("hex")),
        traps:
          ((v >> (k + 1)) & 1) !== ((v >> k) & 1)
            ? [
                {
                  values: { CF: (v >> (k + 1)) & 1 },
                  message: `CF son çıkan bittir: ${k + 1} kez döndürünce bit ${k}.`,
                },
              ]
            : [],
        hints: [
          "Her adımda bit 0 CF'ye çıkar.",
          `Son adımda çıkan bit, başlangıçtaki bit ${k}.`,
        ],
        solution: [`CF = bit ${k} = ${(v >> k) & 1}; AL = ${hex2(ans)}.`],
      };
    },
  },
]);

const DONDURME_HARD = generator("dondurme-zor", 1, "Zor", [
  {
    name: "birleri say",
    make(r, first) {
      const sets = [first ? 0xb5 : int(r, 1, 254), 0x00, 0xff, 0xb5];
      return {
        kind: "write",
        title: "Kaç bit 1?",
        prompt:
          "AL'deki 1 bitlerini BL'de say; döngü bitince AL eski değerinde olsun. Döngü gövdesinin ilk iki satırını yaz.",
        init: { AL: sets[0] as number },
        code: [
          "MOV BL, 0",
          "MOV CX, 8",
          "say:",
          "",
          "",
          "INC BL",
          "atla:",
          "LOOP say",
        ],
        blanks: [3, 4],
        answer: ["ROL AL, 1", "JNC atla"],
        allowed: ROTS,
        tests: sets.map((v) => ({
          init: { AL: v },
          expect: { BL: pop(v), AL: v },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^(SHL|SHR|SAL|SAR) /.test(l)))
            return "Kaydırma AL'yi bozar; döngü sonunda eski değer dönmeli. 8 kez döndürmek aynı yere getirir.";
          if (t.some((l) => /^JC /.test(l)))
            return "Bit 1 ise INC BL çalışmalı; atlama bit 0 iken yapılır.";
          if (t.some((l) => /^RC[LR] /.test(l)))
            return "RCL/RCR, CF ile birlikte 9 bitlik bir halka döndürür: 8 turda AL eski yerine dönmez.";
          if (t.some((l) => /^J(Z|NZ) /.test(l)))
            return "Çıkan bit CF'de; ZF döndürmeden etkilenmez.";
          return null;
        },
        hints: ["Bir biti CF'ye çıkar.", "CF 0 ise sayma satırını atla."],
        solution: [
          "ROL AL, 1",
          "JNC atla",
          "8 kez döndürünce AL başa döner. ROR da olur.",
        ],
      };
    },
  },
  {
    name: "AX baytlarını takasla",
    make(r, first) {
      const v = first ? 0x1234 : int(r, 0x0101, 0xfefe);
      return {
        kind: "write",
        title: "Döndürerek takas",
        prompt:
          "AH ile AL'nin yerini döndürme ile değiştir (XCHG kullanmadan). İki satır yaz.",
        init: { AX: v },
        code: ["", ""],
        blanks: [0, 1],
        answer: ["MOV CL, 8", "ROL AX, CL"],
        allowed: ROTS,
        tests: [v, 0xff00, 0x1234, 0x00ff].map((x) => ({
          init: { AX: x },
          expect: { AX: ((x << 8) | (x >> 8)) & 0xffff },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          const c = no8086Count(t);
          if (c) return c;
          if (t.some((l) => /^(SHL|SHR) /.test(l)))
            return "Kaydırma bir yarıyı kaybeder; döndürme gerekir.";
          if (t.some((l) => /(AL|AH), CL$/.test(l)))
            return "Döndürülecek olan bütün AX: 16 bitin 8 bit dönmesi yarıları takaslar.";
          if (t.includes("MOV CL, 4"))
            return "4 bit döndürmek dörtlüleri kaydırır; yarıların (8 bit) yer değiştirmesi için 8 bit gerekir.";
          return null;
        },
        hints: ["16 biti 8 bit döndür."],
        solution: ["MOV CL, 8", "ROL AX, CL", "ROR da aynı sonucu verir."],
      };
    },
  },
  {
    name: "32 bit kaydır",
    make(r, first) {
      const pairs = [
        first ? [0x0001, 0x8000] : [int(r, 0, 0x7fff), int(r, 0x8000, 0xffff)],
        [0x1234, 0xabcd],
        [0x0001, 0x8000],
      ] as const;
      return {
        kind: "write",
        title: "DX:AX'i sola kaydır",
        prompt:
          "DX:AX 32 bitlik bir sayı (DX üst, AX alt sözcük). Tümünü 1 bit sola kaydır (2 ile çarp). İki satır yaz.",
        init: { DX: pairs[0][0], AX: pairs[0][1] },
        code: ["", ""],
        blanks: [0, 1],
        answer: ["SHL AX, 1", "RCL DX, 1"],
        allowed: ROTS,
        tests: pairs.map(([dx, ax]) => {
          const n = ((dx * 0x10000 + ax) * 2) % 0x100000000;
          return {
            init: { DX: dx, AX: ax },
            expect: { DX: Math.floor(n / 0x10000), AX: n & 0xffff },
          };
        }),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/DX/.test(t[0] ?? "") && /AX/.test(t[1] ?? ""))
            return "Önce alt sözcük: AX'ten çıkan bit DX'e girmeli.";
          if (t[1] === "SHL DX, 1")
            return "AX'ten çıkan bit CF'de bekliyor; onu DX'e sokan döndürme RCL.";
          if (t[1] === "ROL DX, 1")
            return "ROL, CF'yi değil DX'in kendi bitini sokar.";
          return null;
        },
        hints: ["AX'in bit 15'i nereye gitmeli?", "CF'yi içeri alan döndürme."],
        solution: [
          "SHL AX, 1",
          "RCL DX, 1",
          "AX'in üst biti CF'ye çıkar, RCL onu DX'in bit 0'ına sokar.",
        ],
      };
    },
  },
]);

export const L_DONDURME: LessonContent = {
  id: "asm8086.a12-dondurme",
  topic: "asm8086.A12.dondurme",
  why: "Döndürmede bit kaybolmaz: bitleri sırayla CF'ye çıkarıp sınamak, dörtlüleri takaslamak ve 16 bitten büyük sayıları kaydırmak için kullanılır.",
  use: "Bit sayma, seri iletişimde bit bit gönderme, 32 bitlik kaydırma, bayt takası.",
  intro: [
    {
      heading: "Dört döndürme",
      paragraphs: [
        "ROL (rotate left) sola döndürür: bit 7 (sözcükte bit 15) hem bit 0'a hem CF'ye gider. ROR (rotate right) sağa döndürür: bit 0 hem en üst bite hem CF'ye gider.",
        "RCL ve RCR (rotate through carry) CF'yi işlenenin bir parçası sayar: boşalan uca eski CF girer, çıkan bit yeni CF olur. Sayaç kaydırmalardaki gibi 1 ya da CL'dir.",
      ],
      table: {
        head: ["Komut", "Boşalan uca giren", "CF'ye giden"],
        rows: [
          ["ROL", "çıkan bit (bit 7)", "bit 7"],
          ["ROR", "çıkan bit (bit 0)", "bit 0"],
          ["RCL", "eski CF", "bit 7"],
          ["RCR", "eski CF", "bit 0"],
        ],
      },
    },
    {
      heading: "CF'yi hazırlamak: CLC, STC, CMC",
      paragraphs: [
        "RCL/RCR'den önce CF'yi bilinen bir değere getirmek gerekir. CLC (clear carry) CF = 0, STC (set carry) CF = 1, CMC (complement carry) CF'yi çevirir. Üçü de işlenensizdir ve başka bayrağa dokunmaz.",
        "Döndürmeler yalnız CF ve OF'yi değiştirir; ZF, SF ve PF önceki komuttan kalır.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AL = 80h ve CF = 0. Bir bit ROL ile RCL arasındaki farkı bul. Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV AL, 81h", "ROL AL, 1", "CLC", "RCL AL, 1", "STC", "RCR AL, 1"],
    init: { AX: 0 },
    show: ["AL", "CF"],
    format: "bin",
    assumption: "Başlangıç değerleri 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AL = 1000 0001.",
      "ROL: bit 7 hem bit 0'a hem CF'ye.",
      "CLC: CF = 0.",
      "RCL: eski CF (0) bit 0'a, bit 7 (0) CF'ye.",
      "STC: CF = 1.",
      "RCR: eski CF (1) bit 7'ye, bit 0 (0) CF'ye.",
    ],
    expect: { AL: 0x83, CF: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "İkisinde de eski bit 7 dışarı çıkar, CF = 1 olur. ROL bu biti sağdan geri alır ve 01h üretir. RCL eski CF’yi sağdan alır ve 00h üretir. ZF değişmediği için sıfır sonucu ondan okuyamazsın.",
      ],
    },
    {
      heading: "OF ve uzun sayılar",
      paragraphs: [
        "Tek bitlik döndürmede işaret biti değişirse OF = 1; CL ile çok bitte OF tanımsızdır.",
        "SHL AX, 1 ardından RCL DX, 1, DX:AX çiftini tek bir 32 bitlik sayı gibi kaydırır: AX'ten çıkan bit CF üzerinden DX'e geçer. Sağa kaydırmada sıra tersine döner: SHR DX, 1 ve RCR AX, 1.",
      ],
    },
  ],
  terms: [
    {
      tr: "Döndürme",
      en: "rotate",
      meaning: "Çıkan bitin öbür uçtan geri girdiği kaydırma.",
    },
    {
      tr: "Elde üzerinden döndürme",
      en: "rotate through carry",
      meaning: "CF'nin işlenene bir bit gibi katıldığı döndürme (RCL, RCR).",
    },
    {
      tr: "CF'yi kur / temizle / çevir",
      en: "STC / CLC / CMC",
      meaning: "Elde bayrağını doğrudan değiştiren komutlar.",
    },
  ],
  mistakes: [
    {
      mistake: "RCL'den önce CF'yi hazırlamamak",
      why: "Önceki komuttan kalan CF bit 0'a girer.",
      fix: "CLC ya da STC ile başla.",
    },
    {
      mistake: "Döndürmeden sonra ZF'yi sınamak",
      why: "Döndürmeler ZF'yi değiştirmez.",
      fix: "Çıkan biti CF ile (JC/JNC) sına.",
    },
    {
      mistake: "ROL ile RCL'yi karıştırmak",
      why: "ROL bit 0'a çıkan biti, RCL eski CF'yi sokar.",
      fix: "Tabloyu hatırla: RC = CF üzerinden.",
    },
  ],
  realWorld: [
    "Seri bağlantıda bir bayt bit bit gönderilirken her bit döndürmeyle CF'ye çıkarılıp hatta yazılır; 8 döndürmeden sonra bayt eski haline döner.",
  ],
  exercises: [DONDURME_EASY, DONDURME_MEDIUM, DONDURME_HARD],
  sources: [ROT, ROT_TABLE, CF_CTRL],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_MANTIK.id]: L_MANTIK,
  [L_KAYDIRMA.id]: L_KAYDIRMA,
  [L_DONDURME.id]: L_DONDURME,
};
