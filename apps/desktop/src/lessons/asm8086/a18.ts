/** A18 Ondalık (BCD) aritmetik. Özgün Türkçe anlatım (0.6C.10). */
import { hex2 } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  pickDistinct,
} from "../types.ts";
import { choose, fields, intel, mcq, traceText } from "./common.ts";

const BCD_TEXT = intel(
  'Bölüm 2.7 "Arithmetic Data Formats", s. 2-33–2-34 (PDF s. 56–57) ve Tablo 2-10: paketli ondalıkta her dörtlüde bir rakam (0–9), bayt 0–99; paketsiz ondalıkta rakam düşük dörtlüde, değer 0–9. 89h paketli 89, paketsiz geçersiz; C5h ikisinde de geçersiz. ASCII rakamın üst dörtlüsü 3h\'tir.',
);
const ADJ_TEXT = intel(
  'Bölüm 2.7 "Arithmetic Instructions", s. 2-35–2-37 (PDF s. 58–60): AAA ve DAA toplamadan, AAS ve DAS çıkarmadan sonra AL\'yi düzeltir; AAM iki paketsiz rakamın çarpımını, AAD bölmeden önce payı düzeltir. DAA/DAS AF, CF, PF, SF, ZF günceller, OF tanımsız; AAA/AAS AF ve CF günceller, öteki dördü tanımsız.',
);
const ADJ_FORM = intel(
  "Bölüm 2.8, Tablo 2-21: AAA, AAD, AAM, AAS s. 2-51 (PDF s. 74); DAA, DAS s. 2-54 (PDF s. 77). Hepsi işlenensizdir ve AL (AAA, AAS, AAM ve AAD komutlarında ayrıca AH) üzerinde çalışır.",
);
const SDM_NOTE = {
  title: "Intel 64 and IA-32 Architectures Software Developer's Manual, Cilt 2",
  where:
    "DAA, DAS, AAA, AAS, AAM, AAD işlem tanımı (Operation). 9800722-03 düzeltme adımlarını yazmaz; adımlar bu belgeden alındı. Geçerli BCD girişlerinde 8086 ile aynı sonucu verir. Çevrimiçi kopyası resmî olmayan felixcloutier.com/x86 sayfalarında okundu (17.12.2026).",
  url: "https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html",
};

const bcd = (n: number) => Math.floor(n / 10) * 16 + (n % 10);
const hexH = (n: number) => hex2(n);

// ---------------------------------------------------------------------------
// Ders 1: BCD gösterimi
// ---------------------------------------------------------------------------

const BCD_EASY = generator("bcd-kolay", 1, "Kolay", [
  {
    name: "bayt hangi sayı",
    make(r, first) {
      const valid = first || r() < 0.7;
      const hi = valid ? int(r, 1, 9) : int(r, 0, 9);
      const lo = valid ? int(r, 0, 9) : int(r, 10, 15);
      const b = first ? 0x47 : hi * 16 + lo;
      const bin = String(b);
      const dec = `${b >> 4}${b & 15}`;
      const answer = valid ? dec : "Geçersiz paketli BCD";
      const wrong = [
        {
          text: bin,
          why: "Bu, baytın ikilik (onluk karşılığı) değeridir. Paketli BCD'de her dörtlü ayrı bir ondalık rakamdır.",
        },
        valid
          ? {
              text: "Geçersiz paketli BCD",
              why: "İki dörtlü de 0–9 arasında; bayt geçerli bir paketli BCD sayıdır.",
            }
          : {
              text: `${b >> 4}${b & 15}`,
              why: "Düşük dörtlü 9'dan büyük (A–F); bu dörtlü bir ondalık rakam olamaz.",
            },
        {
          text: String((b & 15) * 10 + (b >> 4)),
          why: "Rakamların sırası ters: yüksek dörtlü onlar basamağıdır.",
        },
      ].filter((w) => w.text !== answer);
      return {
        kind: "choice",
        title: "Paketli BCD oku",
        prompt: `AL = ${hexH(b)}. Bu bayt paketli BCD olarak hangi sayıdır?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Değer",
            answer,
            wrong.filter(
              (w, i, a) => a.findIndex((x) => x.text === w.text) === i,
            ),
          ),
        ],
        hints: [
          "Baytı iki onaltılık rakama (dörtlüye) ayır.",
          "Her dörtlü 0–9 olmalı; soldaki onlar, sağdaki birler basamağıdır.",
        ],
        solution: valid
          ? [
              `${hexH(b)}: yüksek dörtlü ${b >> 4}, düşük dörtlü ${b & 15} → paketli BCD ${dec}. İkilik değeri ise ${bin}.`,
            ]
          : [
              `${hexH(b)}: düşük dörtlü ${(b & 15).toString(16).toUpperCase()}h = ${b & 15}; 9'dan büyük olduğu için ondalık rakam değildir.`,
            ],
      };
    },
  },
  {
    name: "hangi gösterim",
    make(r, first) {
      const n = first ? 59 : int(r, 10, 99);
      const t = Math.floor(n / 10);
      const u = n % 10;
      const forms = [
        {
          name: "Paketli BCD",
          bytes: [hexH(bcd(n))],
          why: "Paketli BCD'de iki rakam tek bayttadır.",
        },
        {
          name: "Paketsiz BCD",
          bytes: [hexH(t), hexH(u)],
          why: "Paketsiz BCD'de her rakam ayrı bayttadır ve üst dörtlü 0'dır.",
        },
        {
          name: "ASCII rakamlar",
          bytes: [hexH(0x30 + t), hexH(0x30 + u)],
          why: "ASCII rakamların üst dörtlüsü 3'tür ('0' = 30h).",
        },
        {
          name: "İkilik (binary)",
          bytes: [hexH(n)],
          why: `İkilik gösterimde ${n} sayısı tek bayttır ve onaltılığı ${hexH(n)} olur.`,
        },
      ];
      const f = choose(r, first, forms);
      return {
        kind: "choice",
        title: "Gösterimi tanı",
        prompt: `${n} sayısı bellekte şu bayt(lar)la saklanıyor: ${f.bytes.join(", ")}. Hangi gösterim?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Gösterim",
            f.name,
            forms
              .filter((x) => x.name !== f.name)
              .map((x) => ({ text: x.name, why: x.why })),
          ),
        ],
        hints: [
          "Kaç bayt var, her baytın üst dörtlüsü ne?",
          "Onaltılık yazılışı ondalık rakamlarla aynı görünüyorsa paketlidir.",
        ],
        solution: [
          `${f.bytes.join(", ")} → ${f.name}.`,
          ...forms.map((x) => `${x.name}: ${x.bytes.join(", ")}`),
        ],
      };
    },
  },
  {
    name: "kaç bayt",
    make(r, first) {
      const digits = first ? 6 : int(r, 2, 9);
      const unpacked = first ? false : r() < 0.5;
      const ans = unpacked ? digits : Math.ceil(digits / 2);
      const kind = unpacked ? "paketsiz" : "paketli";
      const cands = [
        {
          text: String(unpacked ? Math.ceil(digits / 2) : digits),
          why: unpacked
            ? "Bu paketli gösterim olurdu: paketsizde her rakam ayrı bayttır."
            : "Bu paketsiz gösterim olurdu: paketlide bir bayta iki rakam sığar.",
        },
        {
          text: String(Math.ceil((digits * 4) / 8) + 1),
          why: "Fazladan bir bayt sayılmış; her bayt ya bir (paketsiz) ya iki (paketli) rakam tutar.",
        },
        {
          text: String(digits * 4),
          why: "Bu bit sayısıdır; soru bayt soruyor.",
        },
      ].filter(
        (c, i, a) =>
          c.text !== String(ans) && a.findIndex((x) => x.text === c.text) === i,
      );
      return {
        kind: "choice",
        title: "Bayt sayısı",
        prompt: `${digits} basamaklı bir sayaç ${kind} BCD olarak saklanacak. En az kaç bayt gerekir?`,
        code: [],
        questions: [mcq(r, "a", "Bayt", String(ans), cands)],
        hints: [
          "Bir ondalık rakam 4 bitte saklanır.",
          `${kind === "paketli" ? "Paketlide bir bayta kaç rakam sığar?" : "Paketsizde her rakam kaç bayt kaplar?"}`,
        ],
        solution: [
          unpacked
            ? `Paketsiz: her rakam bir bayt → ${digits} bayt.`
            : `Paketli: bayt başına iki rakam → ${digits} / 2 yukarı yuvarlanır = ${ans} bayt.`,
        ],
      };
    },
  },
]);

const BCD_MEDIUM = generator("bcd-orta", 1, "Orta", [
  {
    name: "paketliyi ayır",
    make(r, first) {
      const n = first ? 47 : int(r, 10, 99);
      const code = [
        `MOV AL, ${hexH(bcd(n))}`,
        "MOV AH, AL",
        "AND AL, 0Fh",
        "MOV CL, 4",
        "SHR AH, CL",
      ];
      return {
        kind: "predict",
        title: "Paketli baytı iki rakama ayır",
        prompt: "Satırlardan sonra AH ve AL kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["AH", "AL"], () => "hex"),
        traps: [
          {
            values: { AH: bcd(n), AL: n % 10 },
            message:
              "SHR AH, CL ile AH 4 bit sağa kayar; yüksek dörtlü düşük dörtlüye iner.",
          },
          {
            values: { AH: Math.floor(n / 10), AL: bcd(n) },
            message:
              "AND AL, 0Fh yüksek dörtlüyü temizler; AL'de yalnız birler basamağı kalır.",
          },
        ],
        hints: [
          "AND AL, 0Fh yalnız düşük dörtlüyü bırakır.",
          "SHR ile 4 bit sağa kaydırmak yüksek dörtlüyü aşağı indirir.",
        ],
        solution: traceText(code, {}, ["AH", "AL"]),
      };
    },
  },
  {
    name: "ASCII'den rakama",
    make(r, first) {
      const d = first ? 7 : int(r, 0, 9);
      const e = first ? 2 : int(r, 0, 9);
      const code = [
        `MOV AL, '${d}'`,
        "AND AL, 0Fh",
        `MOV BL, '${e}'`,
        "SUB BL, 30h",
        "ADD AL, BL",
      ];
      return {
        kind: "predict",
        title: "ASCII rakamları sayıya çevir",
        prompt: "Satırlardan sonra AL ve BL kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["AL", "BL"], () => "dec"),
        traps: [
          {
            values: { AL: 0x30 + d + 0x30 + e },
            message:
              "AND AL, 0Fh ve SUB BL, 30h ASCII kodunun üst dörtlüsünü atar; toplam rakamların kendisiyle yapılır.",
          },
        ],
        hints: [
          "'0' = 30h. AND AL, 0Fh ve SUB BL, 30h aynı işi yapar.",
          "Sonra iki küçük sayı toplanır.",
        ],
        solution: traceText(code, {}, ["AL", "BL"]),
      };
    },
  },
  {
    name: "iki rakamı paketle",
    make(r, first) {
      const t = first ? 3 : int(r, 1, 9);
      const u = first ? 8 : int(r, 0, 9);
      const code = [
        `MOV AH, ${t}`,
        `MOV AL, ${u}`,
        "MOV CL, 4",
        "SHL AH, CL",
        "OR AL, AH",
      ];
      return {
        kind: "predict",
        title: "İki rakamı tek bayta paketle",
        prompt: "Satırlardan sonra AL kaç olur? (onaltılık)",
        code,
        fields: fields(code, {}, ["AL"], () => "hex"),
        traps: [
          {
            values: { AL: t + u },
            message:
              "Rakamlar toplanmadı: SHL ile onlar rakamı yüksek dörtlüye taşındı, OR ile birler rakamı yanına kondu.",
          },
          {
            values: { AL: t * 10 + u },
            message:
              "Bu, sayının onluk değeri. Soru AL'nin onaltılık yazılışını soruyor; paketli BCD'de bu yazılış rakamlarla aynıdır.",
          },
        ],
        hints: [
          "SHL AH, CL (CL = 4) AH'yi 16 ile çarpar: rakam yüksek dörtlüye geçer.",
          "OR iki dörtlüyü birleştirir.",
        ],
        solution: traceText(code, {}, ["AH", "AL"]),
      };
    },
  },
]);

const BCD_HARD = generator("bcd-zor", 1, "Zor", [
  {
    name: "rakamı ASCII'ye çevir",
    make(r, first) {
      const d0 = first ? 4 : int(r, 0, 9);
      const ds = [...new Set([d0, 0, 9, 5])];
      return {
        kind: "write",
        title: "Ekrana yazılacak karakter",
        prompt:
          "AL'de paketsiz bir rakam (0–9) var. Ekranda gösterilebilmesi için AL'yi o rakamın ASCII koduna çevir. Tek satır.",
        init: { AL: d0 },
        code: [""],
        blanks: [0],
        answer: ["OR AL, 30h"],
        allowed: ["OR", "ADD", "AND", "SUB", "MOV", "XOR"],
        tests: ds.map((d) => ({ init: { AL: d }, expect: { AL: 0x30 + d } })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^AND AL, 0FH$/.test(t) || /^SUB AL, (30H|48)$/.test(t))
            return "Bu ters yön: ASCII'den rakama çevirir. Rakamdan ASCII'ye geçerken üst dörtlü 3 yapılır.";
          if (/^(OR|ADD) AL, 30$/.test(t))
            return "30 onluktur (1Eh). ASCII '0' kodu onaltılık 30h, yani onluk 48'dir.";
          if (/^MOV AL, /.test(t))
            return "Sabit bir değer yazmak yalnız bir rakama uyar; AL'deki rakam korunmalı.";
          return null;
        },
        hints: [
          "'0' karakterinin kodu 30h, '9' karakterininki 39h.",
          "Üst dörtlüyü 3 yapan bir mantık ya da toplama işlemi.",
        ],
        solution: [
          "OR AL, 30h",
          "Rakam 0–9 olduğu için üst dörtlü 0'dır; OR ile 3 yapılır. ADD AL, 30h ya da ADD AL, '0' de aynı sonucu verir.",
        ],
      };
    },
  },
  {
    name: "paketli baytı ayır",
    make(r, first) {
      const n0 = first ? 47 : int(r, 10, 99);
      const ns = [...new Set([n0, 10, 99, 5, 80])];
      return {
        kind: "write",
        title: "Paketliden paketsize",
        prompt:
          "AL'de paketli BCD bir bayt var. Sonunda AH = onlar rakamı, AL = birler rakamı olsun (paketsiz). Boş iki satırı yaz.",
        init: { AL: bcd(n0) },
        code: ["", "MOV CL, 4", "SHR AH, CL", ""],
        blanks: [0, 3],
        answer: ["MOV AH, AL", "AND AL, 0Fh"],
        allowed: ["MOV", "AND", "OR", "SHR", "SHL", "XOR"],
        tests: ns.map((n) => ({
          init: { AX: 0x5500 | bcd(n) },
          expect: { AX: (Math.floor(n / 10) << 8) | (n % 10) },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^AND AL, 0FH$/.test(t[0] ?? ""))
            return "AL'yi baştan maskelersen onlar rakamı kaybolur; önce baytın kopyasını AH'ye al.";
          if (/^AND AL, 0F0H$/.test(t[1] ?? ""))
            return "0F0h maskesi yüksek dörtlüyü bırakır; AL'de birler rakamı (düşük dörtlü) kalmalı.";
          if (/^AND AH/.test(t[1] ?? ""))
            return "AH zaten kaydırma ile hazırlandı; maskelenmesi gereken AL.";
          return null;
        },
        hints: [
          "SHR AH, CL satırı AH'de baytın kopyası olduğunu varsayıyor.",
          "AL'de yalnız düşük dörtlü kalmalı.",
        ],
        solution: [
          "MOV AH, AL",
          "AND AL, 0Fh",
          "Önce kopya AH'ye alınır; AH 4 bit sağa kayınca onlar rakamı, AND ile AL'de birler rakamı kalır.",
        ],
      };
    },
  },
  {
    name: "iki rakamı paketle",
    make(r, first) {
      const p0: [number, number] = first
        ? [3, 8]
        : [int(r, 1, 9), int(r, 0, 9)];
      const ps: [number, number][] = [p0, [9, 9], [1, 0], [5, 7]];
      return {
        kind: "write",
        title: "Paketsizden paketliye",
        prompt:
          "AH = onlar rakamı, AL = birler rakamı (paketsiz). AL'de ikisini paketli BCD olarak birleştir. Boş iki satırı yaz.",
        init: { AH: p0[0], AL: p0[1] },
        code: ["MOV CL, 4", "", ""],
        blanks: [1, 2],
        answer: ["SHL AH, CL", "OR AL, AH"],
        allowed: ["SHL", "SHR", "OR", "ADD", "AND", "MOV", "ROL"],
        tests: ps.map(([t, u]) => ({
          init: { AH: t, AL: u },
          expect: { AL: t * 16 + u },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^SHL AL/.test(t[0] ?? ""))
            return "Yüksek dörtlüye çıkması gereken onlar rakamıdır (AH), birler değil.";
          if (/^SHR/.test(t[0] ?? ""))
            return "SHR sağa kaydırır; rakamı yüksek dörtlüye çıkarmak için sola kaydırmak gerekir.";
          if (t[1] === "OR AH, AL" || t[1] === "ADD AH, AL")
            return "Sonuç AL'de istendi; birleştirmenin hedefi AL olmalı.";
          return null;
        },
        hints: [
          "Onlar rakamı yüksek dörtlüye çıkmalı: 4 bit sola.",
          "İki dörtlüyü tek bayta birleştiren işlem.",
        ],
        solution: [
          "SHL AH, CL",
          "OR AL, AH",
          "AH × 16 yüksek dörtlüyü doldurur; OR (ya da ADD) birler rakamını yanına koyar.",
        ],
      };
    },
  },
]);

export const L_BCD: LessonContent = {
  id: "asm8086.a18-bcd",
  topic: "asm8086.A18.bcd",
  why: "Para, sayaç ve saat gibi ondalık değerler ikilik sayıya çevrilince bazı ondalık kesirler tam gösterilemez ve ekrana yazarken her seferinde bölme gerekir. BCD (binary-coded decimal) her ondalık rakamı ayrı 4 bitte tutar; ondalık rakamlar doğrudan okunur.",
  use: "Kasa ve hesap makinesi, bilgisayar saat yongalarının (RTC) tarih–saat kayıtları, yedi parçalı (seven-segment) göstergeler, ondalık hassasiyet isteyen finans hesapları.",
  intro: [
    {
      heading: "Ondalık rakamı 4 bitte saklamak",
      paragraphs: [
        "Bir dörtlü (nibble, 4 bit) 0–15 arası değer alabilir; BCD bunun yalnız 0–9 kısmını kullanır. A–F değerleri BCD'de geçersizdir.",
        "Paketli BCD (packed BCD): bir bayta iki rakam konur. Yüksek dörtlü onlar, düşük dörtlü birler basamağıdır. 47 sayısı 47h baytıyla saklanır; onaltılık yazılış ondalık rakamlarla aynı görünür. Bir bayt 0–99 tutar.",
        "Paketsiz BCD (unpacked BCD): her rakam ayrı bayttadır; rakam düşük dörtlüdedir. 47 → 04h, 07h. Bir bayt 0–9 tutar.",
      ],
      table: {
        head: ["Bayt", "İkilik değer", "Paketli BCD", "Paketsiz BCD"],
        rows: [
          ["07h", "7", "07", "7"],
          ["89h", "137", "89", "geçersiz (üst dörtlü 0 değil)"],
          ["C5h", "197", "geçersiz (C > 9)", "geçersiz"],
        ],
      },
    },
    {
      heading: "ASCII rakamlar ve paketsiz BCD",
      paragraphs: [
        "Klavyeden gelen ya da ekrana yazılan '0'–'9' karakterlerinin kodları 30h–39h'dir. Üst dörtlüyü atınca paketsiz rakam kalır: AND AL, 0Fh. Ters yönde üst dörtlüyü 3 yapmak yeter: OR AL, 30h.",
      ],
      code: [
        "MOV AL, '7'    ; AL = 37h",
        "AND AL, 0Fh    ; AL = 07h (paketsiz rakam)",
        "OR AL, 30h     ; AL = 37h (yeniden '7')",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Paketli BCD olarak 58h ile ikilik sayı olarak 58h aynı onluk değeri mi gösterir? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AL, 47h",
      "MOV AH, AL",
      "AND AL, 0Fh",
      "MOV CL, 4",
      "SHR AH, CL",
    ],
    init: { AX: 0, CL: 0 },
    show: ["AX", "AH", "AL", "CL"],
    format: "hex",
    assumption: "Başlangıçta AX ve CL 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AL = 47h: paketli BCD 47.",
      "AH = 47h: baytın kopyası.",
      "AND AL, 0Fh yüksek dörtlüyü siler: AL = 07h, birler rakamı.",
      "CL = 4: kaydırma sayısı (8086'da 1'den büyük sayı CL ile verilir).",
      "SHR AH, CL: 47h → 04h, onlar rakamı. AX = 0407h artık paketsiz 47.",
    ],
    expect: { AX: 0x0407, CL: 4 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "BCD dörtlüleri 5 ve 8 rakamlarıdır. Sonuç 5 × 10 + 8 = 58. İkilik yorumda aynı bitler 5 × 16 + 8 = 88 eder.",
      ],
    },
    {
      heading: "Neden ikilik değil de BCD?",
      paragraphs: [
        "İkilik sayıyı ekrana yazmak için her basamakta 10'a bölmek gerekir (A13'teki son basamak örneği). BCD'de rakamlar zaten ayrıdır; yalnız 30h eklenir. Bunun bedeli: bir bayt ikilikte 0–255 tutarken paketli BCD'de 0–99 tutar.",
        "0,1 gibi ondalık kesirler ikilikte sonsuz basamaklıdır; BCD ile ondalık basamaklar tam saklanır. Bu yüzden eski hesap makineleri ve bazı finans biçimleri BCD kullanır.",
      ],
    },
    {
      heading: "Geçerli ve geçersiz baytlar",
      paragraphs: [
        "Paketli BCD'de iki dörtlü de 0–9 olmalı: 00h–09h, 10h–19h, …, 90h–99h. 1Ah, A0h, FFh geçersizdir.",
        "Paketsiz BCD'de üst dörtlü çarpma ve bölmede 0 olmalı; toplama ve çıkarmada önemli değildir (Intel: bu yüzden ASCII rakamlarla doğrudan toplanabilir).",
      ],
    },
  ],
  terms: [
    {
      tr: "İkilik kodlanmış ondalık",
      en: "binary-coded decimal (BCD)",
      meaning: "Her ondalık rakamın ayrı 4 bitte saklandığı gösterim.",
    },
    {
      tr: "Paketli BCD",
      en: "packed BCD",
      meaning:
        "Bir baytta iki rakam: yüksek dörtlü onlar, düşük dörtlü birler.",
    },
    {
      tr: "Paketsiz BCD",
      en: "unpacked BCD",
      meaning: "Her baytta bir rakam, düşük dörtlüde.",
    },
    {
      tr: "Yarım bayt",
      en: "nibble",
      meaning: "4 bit; bir onaltılık rakam. Bu derste kısaca dörtlü denir.",
    },
  ],
  mistakes: [
    {
      mistake: "47h baytını 47 sanıp ikilik hesaba katmak",
      why: "Onaltılık yazılış ondalık gibi görünür.",
      fix: "47h ikilikte 71'dir. BCD olduğu bilinmiyorsa bayt ikilik sayıdır.",
    },
    {
      mistake: "ASCII rakamı doğrudan sayı gibi toplamak",
      why: "'3' ile 3 aynı sanılır.",
      fix: "'3' = 33h. Önce AND AL, 0Fh ya da SUB AL, 30h ile rakama çevir.",
    },
    {
      mistake: "OR AL, 30 yazmak",
      why: "30h ile 30 karıştırılır.",
      fix: "NASM'de 30 onluktur (1Eh). ASCII için 30h ya da '0' yaz.",
    },
  ],
  realWorld: [
    "Bilgisayarların saat yongaları (ör. PC'lerdeki MC146818 uyumlu RTC) saat 13:45'i çoğu ayarda 13h ve 45h baytlarıyla, yani paketli BCD olarak verir; ekrana yazarken her bayt iki karaktere ayrılır.",
  ],
  exercises: [BCD_EASY, BCD_MEDIUM, BCD_HARD],
  sources: [BCD_TEXT],
};

// ---------------------------------------------------------------------------
// Ders 2: DAA, DAS, AAA, AAS, AAM, AAD
// ---------------------------------------------------------------------------

/** İki paketli BCD sayıyı toplama (ADD + DAA) ya da çıkarma (SUB + DAS). */
function packedCase(r: () => number, first: boolean, add: boolean) {
  let a = first ? 38 : int(r, 10, 99);
  let b = first ? 45 : int(r, 1, 99);
  if (!add && b > a && r() < 0.6) [a, b] = [b, a];
  const res = add ? a + b : a - b;
  const al = ((res % 100) + 100) % 100;
  const cf = add ? (res > 99 ? 1 : 0) : res < 0 ? 1 : 0;
  return { a, b, al, cf };
}

const ADJ_EASY = generator("duzeltme-kolay", 1, "Kolay", [
  {
    name: "hangi düzeltme",
    make(r, first) {
      const cases = [
        {
          q: "İki paketli BCD sayı ADD ile toplandı.",
          a: "DAA",
        },
        {
          q: "Bir paketli BCD sayıdan diğeri SUB ile çıkarıldı.",
          a: "DAS",
        },
        {
          q: "İki paketsiz rakam (ya da ASCII rakam) ADD ile toplandı.",
          a: "AAA",
        },
        {
          q: "Bir paketsiz rakamdan diğeri SUB ile çıkarıldı.",
          a: "AAS",
        },
        {
          q: "İki paketsiz rakam MUL ile çarpıldı.",
          a: "AAM",
        },
        {
          q: "AH:AL'deki iki paketsiz rakam DIV ile bölünecek.",
          a: "AAD",
        },
      ];
      const c = choose(r, first, cases);
      const why: Record<string, string> = {
        DAA: "DAA paketli toplamadan sonra kullanılır.",
        DAS: "DAS paketli çıkarmadan sonra kullanılır.",
        AAA: "AAA paketsiz toplamadan sonra kullanılır.",
        AAS: "AAS paketsiz çıkarmadan sonra kullanılır.",
        AAM: "AAM paketsiz çarpmadan sonra kullanılır.",
        AAD: "AAD bölmeden ÖNCE kullanılır; diğerleri işlemden sonra.",
      };
      const wrong = pickDistinct(
        r,
        Object.keys(why).filter((k) => k !== c.a),
        3,
      ).map((k) => ({ text: k, why: why[k] as string }));
      return {
        kind: "choice",
        title: "Doğru düzeltme komutu",
        prompt: `${c.q} AL'yi geçerli ondalık sonuca getirmek için hangi komut kullanılır?`,
        code: [],
        questions: [mcq(r, "a", "Komut", c.a, wrong)],
        hints: [
          "D ile başlayanlar (DAA, DAS) paketli, AA ile başlayanlar paketsiz BCD içindir.",
          "Son harf işlemi söyler: A toplama, S çıkarma, M çarpma, D bölme.",
        ],
        solution: [
          `${c.a}. ${why[c.a]}`,
          "Hatırlatma: Decimal Adjust (DAA/DAS) paketli; ASCII Adjust (AAA/AAS/AAM/AAD) paketsiz.",
        ],
      };
    },
  },
  {
    name: "neden düzeltme",
    make(r, first) {
      // Yalnız düzeltmenin sonucu değiştirdiği sayılar: 66 + 1 gibi toplamlarda ADD zaten doğrudur.
      let { a, b, al } = packedCase(r, first, true);
      while (((bcd(a) + bcd(b)) & 0xff) === bcd(al))
        ({ a, b, al } = packedCase(r, false, true));
      const raw = (bcd(a) + bcd(b)) & 0xff;
      return {
        kind: "choice",
        title: "İkilik toplama BCD'yi bozar",
        prompt: `AL = ${hexH(bcd(a))} (paketli ${a}) ve ADD AL, ${hexH(bcd(b))} (paketli ${b}). ADD sonrası AL = ${hexH(raw)}. Neden düzeltme gerekir?`,
        code: [`MOV AL, ${hexH(bcd(a))}`, `ADD AL, ${hexH(bcd(b))}`],
        questions: [
          mcq(
            r,
            "a",
            "Neden",
            "ADD ikilik toplar; dörtlüler 9'u aşınca 10 yerine 16'da elde verir",
            [
              {
                text: "ADD paketli sayılarda yanlış çalışan bir komuttur",
                why: "ADD doğru çalışır; yalnız ikilik toplar. BCD'ye göre yorumlamak programcının işidir.",
              },
              {
                text: "AL 8 bit olduğu için sonuç sığmaz",
                why: "Taşma yalnız toplam 99'u aşınca söz konusu; asıl sorun dörtlü başına 10 yerine 16 tabanı.",
              },
              {
                text: "Düzeltme gerekmez; sonuç zaten doğru",
                why: `${hexH(raw)} paketli ${a + b} değil; dörtlülere bak.`,
              },
            ],
          ),
        ],
        hints: [
          "Bir dörtlü 0–15 sayar; ondalık rakam ise 0–9.",
          "9'dan sonra ondalıkta elde olmalı, ikilikte 15'ten sonra olur.",
        ],
        solution: [
          `İkilik toplam ${hexH(raw)}; ondalıkta ${a} + ${b} = ${a + b}. Dörtlü 9'u aşınca 6 eklemek (16 − 10) eldeyi doğru basamağa geçirir; DAA bunu yapar.`,
        ],
      };
    },
  },
  {
    name: "hangi bayrak",
    make(r, first) {
      const bank = [
        {
          q: "DAA sonrasında yüzler basamağına elde (sonuç 99'u aştı) hangi bayrakta görülür?",
          a: "CF",
          w: [
            ["OF", "OF DAA sonrasında tanımsızdır."],
            ["AF", "AF düşük dörtlüden yüksek dörtlüye eldeyi gösterir."],
            ["ZF", "ZF sonucun sıfır olduğunu gösterir."],
          ],
        },
        {
          q: "AAA sonrası hangi bayrak tanımsızdır (değerine güvenilmez)?",
          a: "ZF",
          w: [
            ["CF", "AAA, CF'yi günceller: düzeltme olduysa 1."],
            ["AF", "AAA, AF'yi CF ile birlikte günceller."],
            ["DF", "DF bir durum bayrağı değil; AAA ona dokunmaz."],
          ],
        },
        {
          q: "DAA hangi bayrağı tanımsız bırakır?",
          a: "OF",
          w: [
            ["CF", "CF yüzler basamağına eldeyi gösterir; DAA günceller."],
            ["ZF", "DAA sonucun sıfır olup olmadığını ZF'ye yazar."],
            ["PF", "DAA PF'yi sonuca göre günceller."],
          ],
        },
      ];
      const c = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Düzeltme komutları ve bayraklar",
        prompt: c.q,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Bayrak",
            c.a,
            c.w.map(([t, y]) => ({ text: t as string, why: y as string })),
          ),
        ],
        hints: [
          "DAA/DAS: AF, CF, PF, SF, ZF güncel; OF tanımsız.",
          "AAA/AAS: yalnız AF ve CF güncel.",
        ],
        solution: [
          `${c.a}. DAA/DAS AF, CF, PF, SF ve ZF'yi günceller, OF tanımsızdır. AAA/AAS yalnız AF ve CF'yi günceller.`,
        ],
      };
    },
  },
]);

const ADJ_MEDIUM = generator("duzeltme-orta", 1, "Orta", [
  {
    name: "DAA ile topla",
    make(r, first) {
      const { a, b } = packedCase(r, first, true);
      const code = [
        `MOV AL, ${hexH(bcd(a))}`,
        `ADD AL, ${hexH(bcd(b))}`,
        "DAA",
      ];
      return {
        kind: "predict",
        title: "Paketli toplama",
        prompt:
          "Satırlardan sonra AL (onaltılık) ve CF kaç olur? Sayılar paketli BCD.",
        code,
        fields: fields(code, {}, ["AL", "CF"], (k) =>
          k === "CF" ? "flag" : "hex",
        ),
        traps: [
          {
            values: { AL: (bcd(a) + bcd(b)) & 0xff },
            message:
              "Bu ADD sonrası ikilik toplam; DAA dörtlüleri ondalığa göre düzeltir.",
          },
          {
            values: { AL: (a + b) & 0xff },
            message:
              "Bu, toplamın ikilik değeri. DAA sonrası AL paketli BCD'dir: rakamlar onaltılık yazılışta görünür.",
          },
        ],
        hints: [
          `Ondalık hesapla: ${a} + ${b}.`,
          "Sonuç 99'u aşarsa AL'de son iki rakam kalır ve CF = 1 olur.",
        ],
        solution: [
          ...traceText(code, {}, ["AL", "CF"]),
          `Ondalık: ${a} + ${b} = ${a + b} → AL = ${hexH(bcd((a + b) % 100))}, CF = ${a + b > 99 ? 1 : 0}.`,
        ],
      };
    },
  },
  {
    name: "DAS ile çıkar",
    make(r, first) {
      const { a, b, al, cf } = packedCase(r, first, false);
      const code = [
        `MOV AL, ${hexH(bcd(a))}`,
        `SUB AL, ${hexH(bcd(b))}`,
        "DAS",
      ];
      return {
        kind: "predict",
        title: "Paketli çıkarma",
        prompt:
          "Satırlardan sonra AL (onaltılık) ve CF kaç olur? Sayılar paketli BCD.",
        code,
        fields: fields(code, {}, ["AL", "CF"], (k) =>
          k === "CF" ? "flag" : "hex",
        ),
        traps: [
          {
            values: { AL: (bcd(a) - bcd(b)) & 0xff },
            message: "Bu SUB sonrası ikilik fark; DAS ondalığa göre düzeltir.",
          },
        ],
        hints: [
          `Ondalık hesapla: ${a} − ${b}.`,
          "Sonuç eksiyse ödünç alınmıştır: CF = 1 ve AL = 100 + sonuç.",
        ],
        solution: [
          ...traceText(code, {}, ["AL", "CF"]),
          `Ondalık: ${a} − ${b} = ${a - b}${cf ? ` → ödünçle 100 + (${a - b}) = ${al}` : ""}; AL = ${hexH(bcd(al))}, CF = ${cf}.`,
        ],
      };
    },
  },
  {
    name: "AAM ile çarp",
    make(r, first) {
      const x = first ? 7 : int(r, 2, 9);
      const y = first ? 9 : int(r, 2, 9);
      const code = [`MOV AL, ${x}`, `MOV BL, ${y}`, "MUL BL", "AAM"];
      return {
        kind: "predict",
        title: "Paketsiz çarpma",
        prompt: "Satırlardan sonra AH ve AL kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["AH", "AL"], () => "dec"),
        traps: [
          {
            values: { AH: 0, AL: x * y },
            message:
              "Bu MUL sonrası ikilik çarpım; AAM onu onlar (AH) ve birler (AL) rakamına ayırır.",
          },
          {
            values: { AH: (x * y) % 10, AL: Math.floor((x * y) / 10) },
            message: "AAM sonrası onlar rakamı AH'de, birler rakamı AL'dedir.",
          },
        ],
        hints: [
          `${x} × ${y} kaç?`,
          "AAM, AL'yi 10'a böler: bölüm AH'ye, kalan AL'ye.",
        ],
        solution: [
          ...traceText(code, {}, ["AH", "AL"]),
          `${x} × ${y} = ${x * y} → AH = ${Math.floor((x * y) / 10)}, AL = ${(x * y) % 10}.`,
        ],
      };
    },
  },
]);

const ADJ_HARD = generator("duzeltme-zor", 1, "Zor", [
  {
    name: "kasa toplamı",
    make(r, first) {
      const p0: [number, number] = first
        ? [58, 27]
        : [int(r, 0, 99), int(r, 0, 99)];
      const ps: [number, number][] = [p0, [99, 1], [5, 4], [38, 45], [50, 50]];
      return {
        kind: "write",
        title: "Paketli BCD toplamı",
        prompt:
          "Yazar kasa iki tutarı paketli BCD olarak topluyor: AL ve BL. Toplamın son iki rakamı AL'de paketli BCD olsun, yüzler eldesi CF'de. Boş iki satırı yaz.",
        init: { AL: bcd(p0[0]), BL: bcd(p0[1]) },
        code: ["", ""],
        blanks: [0, 1],
        answer: ["ADD AL, BL", "DAA"],
        allowed: ["ADD", "ADC", "DAA", "DAS", "AAA", "AAS", "MOV"],
        tests: ps.map(([a, b]) => ({
          init: { AL: bcd(a), BL: bcd(b), CF: 0 },
          expect: { AL: bcd((a + b) % 100), CF: a + b > 99 ? 1 : 0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[1] === "AAA")
            return "AAA paketsiz rakamlar içindir; burada her baytta iki rakam var (paketli).";
          if (t[1] === "DAS")
            return "DAS çıkarmadan sonra kullanılır; burada toplama var.";
          if (t[0] === "DAA")
            return "Düzeltme işlemden SONRA yapılır: önce topla, sonra düzelt.";
          if (t[1] !== "DAA")
            return "ADD ikilik toplar; ondalık sonuç için toplamadan sonra bir düzeltme komutu gerekir.";
          return null;
        },
        hints: [
          "Önce iki baytı topla.",
          "Paketli toplamadan sonra AL'yi düzelten komut.",
        ],
        solution: [
          "ADD AL, BL",
          "DAA",
          "ADD ikilik toplar. Geçerli paketli BCD girdilerinde düşük dörtlü 9’u aşıyorsa veya AF = 1 ise 06h düzeltmesi gerekir. İlk toplam 99h değerini aşıyorsa veya toplamada CF = 1 olduysa 60h düzeltmesi de gerekir. CF yüzlük eldeyi gösterir. OF tanımsızdır.",
        ],
      };
    },
  },
  {
    name: "ASCII rakam topla",
    make(r, first) {
      const p0: [number, number] = first
        ? [8, 5]
        : [int(r, 0, 9), int(r, 0, 9)];
      const ps: [number, number][] = [p0, [9, 9], [2, 3], [0, 0], [5, 5]];
      return {
        kind: "write",
        title: "Klavyeden gelen iki rakam",
        prompt:
          "AL ve BL'de klavyeden gelen iki ASCII rakam var ('0'–'9'), AH = 0. Toplamı paketsiz BCD olarak AH (onlar) ve AL (birler) içinde bul. Boş iki satırı yaz.",
        init: { AX: 0x30 + p0[0], BL: 0x30 + p0[1] },
        code: ["", ""],
        blanks: [0, 1],
        answer: ["ADD AL, BL", "AAA"],
        allowed: ["ADD", "ADC", "AAA", "DAA", "AND", "SUB", "MOV", "OR"],
        tests: ps.map(([a, b]) => ({
          init: { AX: 0x30 + a, BL: 0x30 + b },
          expect: { AX: (Math.floor((a + b) / 10) << 8) | ((a + b) % 10) },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[1] === "DAA")
            return "DAA paketli sonuç verir (iki rakam AL'de). Burada onlar AH'ye, birler AL'ye ayrılmalı.";
          if (t[0] === "AAA") return "Düzeltme toplamadan SONRA yapılır.";
          if (t[1] !== "AAA")
            return "ASCII rakamların toplamı ikiliktir; paketsiz sonuç için toplamadan sonra bir düzeltme gerekir.";
          return null;
        },
        hints: [
          "ASCII rakamlar doğrudan toplanabilir; AAA üst dörtlüyü temizler.",
          "Paketsiz toplamadan sonra düzelten komut.",
        ],
        solution: [
          "ADD AL, BL",
          "AAA",
          "AAA düşük dörtlü 9’u aşarsa veya AF = 1 ise AL'ye 6, AH'ye 1 ekler ve AL'nin üst dörtlüsünü siler. Ekrana yazmak için iki bayta OR 30h yapılır.",
        ],
      };
    },
  },
  {
    name: "bölmeden önce",
    make(r, first) {
      const n0 = first ? 27 : int(r, 10, 99);
      const d0 = first ? 5 : int(r, 2, 9);
      const ns = [...new Set([n0, 99, 10, 45])];
      return {
        kind: "write",
        title: "Paketsiz sayıyı böl",
        prompt: `AH = onlar, AL = birler rakamı (paketsiz iki basamaklı sayı), BL = bölen. AL = bölüm, AH = kalan olsun. Boş satırı yaz (bölme komutundan önce).`,
        init: { AX: (Math.floor(n0 / 10) << 8) | (n0 % 10), BL: d0 },
        code: ["", "DIV BL"],
        blanks: [0],
        answer: ["AAD"],
        allowed: ["AAD", "AAM", "AAA", "DAA", "MOV", "CBW"],
        tests: ns.map((n) => ({
          init: { AX: (Math.floor(n / 10) << 8) | (n % 10), BL: d0 },
          expect: { AL: Math.floor(n / d0), AH: n % d0 },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === "AAM")
            return "AAM çarpmadan sonra ikilik sonucu rakamlara ayırır; burada ters yön gerekli: rakamlardan ikilik sayı.";
          if (t === "CBW")
            return "CBW AL'nin işaretini AH'ye yayar ve onlar rakamını siler.";
          return "DIV ikilik bir bölünen bekler; AH:AL'deki iki rakam önce tek ikilik sayıya çevrilmeli.";
        },
        hints: [
          "DIV BL, AX'i ikilik sayı olarak böler; AX şu an iki ayrı rakam.",
          "Bölmeden ÖNCE kullanılan tek düzeltme komutu.",
        ],
        solution: [
          "AAD",
          "AAD, AL = AH × 10 + AL ve AH = 0 yapar; DIV BL artık doğru ikilik bölümü ve kalanı verir.",
        ],
      };
    },
  },
]);

export const L_DUZELTME: LessonContent = {
  id: "asm8086.a18-duzeltme",
  topic: "asm8086.A18.duzeltme",
  why: "İşlemci yalnız ikilik toplar, çıkarır, çarpar ve böler. BCD sayılarla çalışırken sonucu ondalığa uydurmak için 8086'nın altı düzeltme komutu vardır; bunlar olmadan her işlemden sonra elle düzeltme yazmak gerekirdi.",
  use: "Kasa ve sayaç programları, ASCII rakamlarla doğrudan hesap (klavye girişi ve ekran çıktısı), RTC saatinin BCD değerleriyle tarih hesabı.",
  intro: [
    {
      heading: "İşlem ikilik, sonuç ondalık",
      paragraphs: [
        "38h + 45h ikilik olarak 7Dh verir; ama paketli 38 + 45 = 83 olmalıdır. Düşük dörtlü (D = 13) 9'u aştı: ondalıkta 10'da elde olması gerekirken ikilikte 16'da olur. Aradaki fark 6'dır; 7Dh + 6 = 83h.",
        "Düzeltme komutları işlenen almaz ve AL üzerinde çalışır. Sıra her zaman aynıdır: önce işlem (ADD, SUB, MUL), sonra düzeltme. Tek istisna AAD: bölmeden ÖNCE kullanılır.",
      ],
      table: {
        head: ["Komut", "Ne zaman", "Ne yapar"],
        rows: [
          [
            "DAA",
            "Paketli ADD/ADC sonrası",
            "AL'yi iki ondalık rakama düzeltir; yüzler eldesi CF",
          ],
          ["DAS", "Paketli SUB/SBB sonrası", "AL'yi düzeltir; ödünç CF"],
          [
            "AAA",
            "Paketsiz ADD sonrası",
            "AL = birler, elde varsa AH + 1; AL üst dörtlüsü 0",
          ],
          ["AAS", "Paketsiz SUB sonrası", "AL = birler, ödünç varsa AH − 1"],
          ["AAM", "Paketsiz MUL sonrası", "AH = AL ÷ 10, AL = AL mod 10"],
          ["AAD", "DIV öncesi", "AL = AH × 10 + AL, AH = 0"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Paketli 59 ve 41 toplanıyor. DAA öncesi ve sonrası AL ile CF ne olur? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AL, 79h",
      "ADD AL, 35h",
      "DAA",
      "MOV BL, AL",
      "MOV AL, 8",
      "ADD AL, 9",
      "AAA",
    ],
    init: { AX: 0, BL: 0, CF: 0, AF: 0 },
    show: ["AX", "BL", "CF", "AF"],
    format: "hex",
    assumption: "Başlangıçta AX, BL ve bayraklar 0 kabul edildi.",
    notes: [
      "Başlangıç.",
      "AL = 79h: paketli 79.",
      "İkilik toplam 79h + 35h = AEh. Ondalıkta 79 + 35 = 114 olmalı.",
      "DAA: düşük dörtlü E > 9 → +6 (B4h); bayt 99h'yi aşmıştı → +60h: AL = 14h, CF = 1 (yüzler basamağı). Sonuç 114.",
      "BL = 14h: sonucu sakla.",
      "AL = 8 (paketsiz rakam). AH hâlâ 0.",
      "8 + 9 = 17 = 11h. Düşük dörtlüden elde olduğu için AF = 1.",
      "AAA: AF = 1 → AL + 6, AH + 1, AL üst dörtlüsü silinir: AX = 0107h, yani 1 ve 7. CF = AF = 1.",
    ],
    expect: { AX: 0x0107, BL: 0x14, CF: 1, AF: 1 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "59h + 41h = 9Ah. İkilik toplama bayttan taşmadığı için CF = 0. Alt dörtlü Ah olduğundan 06h eklenir ve A0h elde edilir. Üst düzeltmeyle 60h daha eklenir. AL = 00h ve CF = 1, yani onluk 100.",
      ],
    },
    {
      heading: "DAA ve DAS kuralı",
      paragraphs: [
        "1) AL'nin düşük dörtlüsü 9'dan büyükse ya da AF = 1 ise AL'ye 6 eklenir (DAS'ta çıkarılır) ve AF = 1 olur. 2) İşlemden önceki AL 99h'den büyükse ya da CF = 1 ise 60h eklenir (çıkarılır) ve CF = 1 olur; aksi halde CF = 0.",
        "Çok baytlı paketli sayılar en düşük bayttan başlayarak ADC + DAA (çıkarmada SBB + DAS) ile işlenir; CF bir sonraki bayta elde taşır. INC ve DEC CF'yi değiştirmediği için döngü sayacında güvenle kullanılır.",
      ],
      code: [
        "; 4 rakamlı paketli: [a] = 1999, [b] = 0001 (küçük uçlu: düşük bayt önce)",
        "MOV AL, [a]      ; 99h",
        "ADD AL, [b]      ; 99h + 01h = 9Ah",
        "DAA              ; AL = 00h, CF = 1",
        "MOV [a], AL",
        "MOV AL, [a+1]    ; 19h",
        "ADC AL, [b+1]    ; 19h + 00h + 1 = 1Ah",
        "DAA              ; AL = 20h → toplam 2000",
        "MOV [a+1], AL",
      ],
    },
    {
      heading: "Tanımsız bayraklar",
      paragraphs: [
        "Intel, AAA/AAS sonrası OF, PF, SF ve ZF'yi; AAM/AAD sonrası OF, AF ve CF'yi; DAA/DAS sonrası OF'yi tanımsız (undefined) sayar. Tanımsız bayrağa göre atlama yapılmaz. Bu uygulamanın denetleyicisi bu bayrakları boş gösterir.",
        "Bu ders yalnız işlenensiz AAM ve AAD biçimini kullanır (10 tabanı). 9800722-03 başka biçim tanımlamaz.",
      ],
    },
  ],
  terms: [
    {
      tr: "Ondalık düzeltme",
      en: "decimal adjust (DAA, DAS)",
      meaning: "Paketli BCD işleminden sonra AL'yi ondalığa uydurur.",
    },
    {
      tr: "ASCII düzeltme",
      en: "ASCII adjust (AAA, AAS, AAM, AAD)",
      meaning: "Paketsiz BCD ve ASCII rakamlarla işlemde AL/AH'yi düzeltir.",
    },
    {
      tr: "Yardımcı elde bayrağı",
      en: "auxiliary carry flag (AF)",
      meaning:
        "Düşük dörtlüden yüksek dörtlüye elde ya da ödünç; DAA ve AAA bunu okur.",
    },
    {
      tr: "Tanımsız",
      en: "undefined",
      meaning: "Komuttan sonra değeri belirsiz; programda kullanılmaz.",
    },
  ],
  mistakes: [
    {
      mistake: "DAA'yı toplamadan önce yazmak",
      why: "Düzeltmenin girdiyi hazırladığı sanılır.",
      fix: "DAA, DAS, AAA, AAS, AAM işlemden sonra; yalnız AAD bölmeden önce gelir.",
    },
    {
      mistake: "Paketsiz toplamada DAA kullanmak",
      why: 'İkisi de "ondalık düzeltme" gibi görünür.',
      fix: "DAA paketli (bayt başına iki rakam), AAA paketsiz (bayt başına bir rakam) içindir.",
    },
    {
      mistake: "DAA'nın AL dışındaki yazmacı düzelttiğini sanmak",
      why: "ADD BL, CL sonrası DAA yazılır.",
      fix: "Düzeltme komutları yalnız AL'ye bakar; işlemi AL üzerinde yap.",
    },
  ],
  realWorld: [
    "Bir yazar kasa fiyatları BCD tutar: 19,99 + 0,01 toplamında her bayt ADC + DAA ile toplanır ve ekrana dönüştürmeden 20,00 yazılır.",
  ],
  exercises: [ADJ_EASY, ADJ_MEDIUM, ADJ_HARD],
  sources: [ADJ_TEXT, ADJ_FORM, SDM_NOTE],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_BCD.id]: L_BCD,
  [L_DUZELTME.id]: L_DUZELTME,
};
