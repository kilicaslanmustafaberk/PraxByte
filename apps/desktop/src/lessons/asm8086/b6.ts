/** B6 Birleşik uygulama: kesme, G/Ç, BCD ve işlemci denetimi (0.6C.10). */
import type { Init } from "../sim8086.ts";
import {
  generator,
  int,
  keyLabel,
  type LessonContent,
  normalizeAsm,
  type PredictField,
  pick,
} from "../types.ts";
import { fields, h2, h4, intel, memFields, mk } from "./common.ts";

const SRC = intel(
  "Bölüm 2.6 kesmeler (s. 2-22–2-28, PDF s. 45–51), Bölüm 2.7 IN/OUT (s. 2-32, PDF s. 55), BCD ve düzeltme komutları (s. 2-33–2-37, PDF s. 56–60), işlemci denetimi (s. 2-47–2-48, PDF s. 70–71).",
);
const NOTE =
  "Portlar sanaldır: IN sorunun başlangıç verisini okur, OUT yazılanı yalnız kaydeder. Kesme tablosu DS = 0 belleğindedir; kod etiketinin değeri komut sırasıdır (eğitim modeli).";

const bcd = (n: number) => Math.floor(n / 10) * 16 + (n % 10);
const labeled = (f: PredictField[]) =>
  f.map((x) => ({ ...x, label: keyLabel(x.key) }));
const portKey = (p: number) => `0${p.toString(16)}h`;

// ---------------------------------------------------------------------------
// Kolay
// ---------------------------------------------------------------------------

const B6_EASY = generator("birlesik-ileri-kolay", 1, "Kolay", [
  {
    name: "ziyaretçi sayacı",
    make(r, first) {
      const n = first ? 39 : int(r, 10, 98);
      const port = first ? 0x40 : pick(r, [0x40, 0x42, 0x44]);
      const pk = portKey(port);
      const code = [
        `IN AL, ${h2(port)}`,
        "ADD AL, 1",
        "DAA",
        `OUT ${h2(port)}, AL`,
      ];
      const init: Init = { [`p:${pk}`]: bcd(n) };
      return {
        kind: "predict",
        title: "Kapıdaki BCD sayaç",
        prompt: `Bir müze kapısındaki gösterge port ${h2(port)}'den okunuyor ve paketli BCD tutuyor; şu an ${n}. Bir ziyaretçi girdi. Porta yazılan değer (onaltılık) ne?`,
        code,
        init,
        fields: labeled(fields(code, init, [`o:${pk}`], () => "hex")),
        traps: [
          {
            values: { [`o:${pk}`]: (bcd(n) + 1) & 0xff },
            message:
              "DAA olmasa 9'dan sonra A gelirdi; DAA dörtlüyü ondalığa düzeltir.",
          },
        ],
        hints: [
          "IN, göstergenin BCD değerini AL'ye alır.",
          `Ondalık ${n} + 1; sonuç paketli BCD yazılır.`,
        ],
        solution: [`${n} + 1 = ${n + 1} → ${h2(bcd(n + 1))}.`],
      };
    },
  },
  {
    name: "kesmeyle sayım",
    make(r, first) {
      const times = first ? 3 : int(r, 2, 4);
      const start = first ? 8 : int(r, 0, 95);
      const t = 0x60 + int(r, 0, 7);
      const code = [
        `MOV WORD [${h4(t * 4)}], say`,
        `MOV WORD [${h4(t * 4 + 2)}], 0`,
        ...Array(times).fill(`INT ${h2(t)}`),
        "JMP son",
        "say:",
        "PUSH AX",
        "MOV AL, [0300h]",
        "ADD AL, 1",
        "DAA",
        "MOV [0300h], AL",
        "POP AX",
        "IRET",
        "son:",
      ];
      const init: Init = { [mk("b", 0x300)]: bcd(start), AX: 0x1234 };
      return {
        kind: "predict",
        title: "Her kesmede bir sayım",
        prompt: `Bir sensör her darbede tip ${h2(t)} kesmesi üretiyor (burada INT ile taklit edildi). Sayaç [0300h]'de paketli BCD, başlangıçta ${start}. Bayt [0300h] (onaltılık) ve AX (onaltılık) ne olur?`,
        code,
        init,
        fields: memFields(code, init, [mk("b", 0x300), "AX"], () => "hex"),
        traps: [
          {
            values: { AX: (0x1200 | bcd((start + times) % 100)) & 0xffff },
            message: "Yordam AX'i PUSH ile saklayıp IRET'ten önce geri aldı.",
          },
        ],
        hints: [`Yordam ${times} kez çalışır.`, "AX yordamda korunur."],
        solution: [
          `${start} + ${times} = ${(start + times) % 100}${start + times > 99 ? " (yüzler basamağı taştı)" : ""} → ${h2(bcd((start + times) % 100))}; AX = 1234h.`,
        ],
      };
    },
  },
  {
    name: "taşma bildirimi",
    make(r, first) {
      const a = first ? 75 : int(r, 10, 99);
      const b = first ? 40 : int(r, 1, 99);
      const code = [
        `MOV AL, ${h2(bcd(a))}`,
        `ADD AL, ${h2(bcd(b))}`,
        "DAA",
        "LAHF",
        "AND AH, 1",
        "MOV AL, AH",
        "OUT 50h, AL",
      ];
      return {
        kind: "predict",
        title: "Kasa taşmasını bildir",
        prompt: `İki tutar paketli BCD toplandı (${a} + ${b}). Yüzler basamağına taşma olursa uyarı portuna (50h) 1, olmazsa 0 yazılıyor. Porta ne yazılır?`,
        code,
        fields: labeled(fields(code, {}, ["o:50h"])),
        traps: [],
        hints: [
          "DAA sonrası CF yüzler eldesidir.",
          "LAHF CF'yi AH'nin bit 0'ına koyar.",
        ],
        solution: [
          `${a} + ${b} = ${a + b} → CF = ${a + b > 99 ? 1 : 0}; porta ${a + b > 99 ? 1 : 0}.`,
        ],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// Orta
// ---------------------------------------------------------------------------

const B6_MEDIUM = generator("birlesik-ileri-orta", 1, "Orta", [
  {
    name: "iki haneli gösterge",
    make(r, first) {
      const n = first ? 47 : int(r, 10, 99);
      const code = [
        `MOV AL, ${h2(bcd(n))}`,
        "MOV AH, AL",
        "MOV CL, 4",
        "SHR AH, CL",
        "AND AL, 0Fh",
        "OR AH, 30h",
        "OR AL, 30h",
        "XCHG AL, AH",
        "OUT 0E9h, AL",
        "MOV AL, AH",
        "OUT 0E9h, AL",
      ];
      return {
        kind: "predict",
        title: "Saati ekrana yaz",
        prompt: `Saat yongasından okunan dakika paketli BCD: ${h2(bcd(n))}. Kod iki karakteri sanal ekran portuna (E9h) gönderiyor. Birinci ve ikinci yazılan değer (onaltılık) ne?`,
        code,
        fields: labeled(
          fields(code, {}, ["o:0e9h#0", "o:0e9h#1"], () => "hex"),
        ).map((f, i) => ({ ...f, label: `${i + 1}. çıkış (port 0E9h)` })),
        traps: [
          {
            values: {
              "o:0e9h#0": 0x30 + (n % 10),
              "o:0e9h#1": 0x30 + Math.floor(n / 10),
            },
            message: "XCHG yüzünden önce onlar basamağı yazılır.",
          },
        ],
        hints: [
          "AH = onlar, AL = birler rakamı; OR 30h ASCII yapar.",
          "XCHG sonrası AL onlar rakamıdır.",
        ],
        solution: [
          `'${Math.floor(n / 10)}' = ${h2(0x30 + Math.floor(n / 10))}, '${n % 10}' = ${h2(0x30 + (n % 10))}.`,
        ],
      };
    },
  },
  {
    name: "hazır olunca topla",
    make(r, first) {
      const vals = first ? [25, 38] : [int(r, 1, 49), int(r, 1, 49)];
      const z = first ? [1, 2] : [int(r, 0, 2), int(r, 0, 2)];
      const queue = [...Array(z[0]).fill(0), 1, ...Array(z[1]).fill(0), 1];
      const init: Init = {
        ...Object.fromEntries(queue.map((v, i) => [`p:64h#${i}`, v])),
        "p:60h#0": bcd(vals[0] as number),
        "p:60h#1": bcd(vals[1] as number),
      };
      const code = [
        "MOV BL, 0",
        "MOV CX, 2",
        "oku:",
        "IN AL, 64h",
        "TEST AL, 1",
        "JZ oku",
        "IN AL, 60h",
        "ADD AL, BL",
        "DAA",
        "MOV BL, AL",
        "LOOP oku",
      ];
      const sum = (vals[0] as number) + (vals[1] as number);
      return {
        kind: "predict",
        title: "Tartı ölçümlerini topla",
        prompt: `Bir tartı her ölçüm hazır olunca port 64h bit 0'ı 1 yapıyor; ölçüm port 60h'den paketli BCD okunuyor (${vals.join(" ve ")} kg). Sonunda BL (onaltılık) ne olur?`,
        code,
        init,
        fields: fields(code, init, ["BL"], () => "hex"),
        traps: [
          {
            values: {
              BL: (bcd(vals[0] as number) + bcd(vals[1] as number)) & 0xff,
            },
            message: "DAA ikilik toplamı ondalığa düzeltir.",
          },
        ],
        hints: [
          "Hazır olmayan okumalar yalnız bekletir; iki ölçüm okunur.",
          `${vals[0]} + ${vals[1]} ondalık.`,
        ],
        solution: [`${vals[0]} + ${vals[1]} = ${sum} → BL = ${h2(bcd(sum))}.`],
      };
    },
  },
  {
    name: "kilitli sayaç",
    make(r, first) {
      const busy = first ? 0 : int(r, 0, 1);
      const c = first ? 19 : int(r, 0, 98);
      const code = [
        "MOV AL, 1",
        "XCHG AL, [0200h]",
        "CMP AL, 0",
        "JNE dolu",
        "MOV AL, [0201h]",
        "ADD AL, 1",
        "DAA",
        "MOV [0201h], AL",
        "MOV BYTE [0200h], 0",
        "dolu:",
      ];
      const init: Init = { [mk("b", 0x200)]: busy, [mk("b", 0x201)]: bcd(c) };
      return {
        kind: "predict",
        title: "Paylaşılan sayaç",
        prompt: `İki işlemci [0201h]'deki paketli BCD sayacı paylaşıyor; [0200h] kilit (0 boş). Kilit başlangıçta ${busy}, sayaç ${c}. Kod bittiğinde iki bayt (onaltılık) ne olur?`,
        code,
        init,
        fields: memFields(
          code,
          init,
          [mk("b", 0x200), mk("b", 0x201)],
          () => "hex",
        ),
        traps: [],
        hints: [
          "XCHG kilidin eski değerini AL'ye getirir ve kilidi 1 yapar.",
          "Kilit doluysa sayaca dokunulmaz ve kilit 1 kalır.",
        ],
        solution: busy
          ? ["Kilit doluydu: sayaç değişmez, kilit 1 kalır (sahibi bırakacak)."]
          : [
              `Kilit alındı: ${c} + 1 = ${(c + 1) % 100} → ${h2(bcd((c + 1) % 100))}; kilit bırakıldı (0).`,
            ],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// Zor
// ---------------------------------------------------------------------------

const B6_HARD = generator("birlesik-ileri-zor", 2, "Zor", [
  {
    name: "sayım yordamı",
    make(r, first) {
      const t = first ? 0x62 : 0x60 + int(r, 0, 7);
      const s0 = first ? 9 : int(r, 0, 98);
      const code = [
        `MOV WORD [${h4(t * 4)}], say`,
        `MOV WORD [${h4(t * 4 + 2)}], 0`,
        `INT ${h2(t)}`,
        "JMP son",
        "say:",
        "PUSH AX",
        "MOV AL, [0300h]",
        "",
        "",
        "MOV [0300h], AL",
        "POP AX",
        "IRET",
        "son:",
      ];
      return {
        kind: "write",
        title: "Kesme yordamında BCD sayaç",
        prompt:
          "Her kesmede [0300h]'deki paketli BCD sayaç 1 artmalı (99'dan sonra 00). Kesilen programın bayrakları, CF dahil, herhangi bir değerde olabilir. Yordamdaki boş iki satırı yaz.",
        init: { [mk("b", 0x300)]: bcd(s0) },
        code,
        blanks: [7, 8],
        answer: ["ADD AL, 1", "DAA"],
        allowed: ["ADD", "INC", "DAA", "AAA", "ADC", "MOV"],
        // Kesme her an gelebilir: CF = 1 iken de sınanır (INC CF'yi değiştirmez, DAA CF'ye bakar).
        tests: [
          [s0, 0],
          [9, 0],
          [99, 0],
          [59, 1],
          [0, 1],
          [s0, 1],
        ].map(([n, cf]) => ({
          init: {
            [mk("b", 0x300)]: bcd(n as number),
            AX: 0x4242,
            CF: cf as number,
          },
          expect: {
            [mk("b", 0x300)]: bcd(((n as number) + 1) % 100),
            AX: 0x4242,
            SP: 0xfffe,
          },
        })),
        diagnose(lines) {
          const t2 = lines.map((l) => normalizeAsm(l));
          if (t2[0] === "INC AL" && t2[1] === "DAA")
            return "INC CF'yi değiştirmez. Kesilen programda CF = 1 ise DAA bunu yüzler eldesi sanıp 60h ekler. Toplamayı CF'yi de belirleyen bir komutla yap.";
          if (t2[1] === "AAA")
            return "AAA paketsiz rakam içindir; sayaç paketli BCD.";
          if (t2[1] !== "DAA")
            return "ADD ikilik toplar; paketli BCD için toplamadan sonra düzeltme gerekir.";
          return null;
        },
        hints: [
          "Önce 1 ekle.",
          "Paketli toplamadan sonra AL'yi düzelten komut.",
        ],
        solution: [
          "ADD AL, 1",
          "DAA",
          "ADD CF'yi de belirler; DAA hem AF'ye hem CF'ye bakar. INC AL CF'yi değiştirmediği için kesilen programdan kalan CF = 1, DAA'nın yanlışlıkla 60h eklemesine yol açar. Yordam AX'i sakladığı için kesilen program etkilenmez.",
        ],
      };
    },
  },
  {
    name: "oku, topla, yaz",
    make(r, first) {
      const p0 = first ? [27, 15] : [int(r, 0, 99), int(r, 0, 99)];
      const cases = [p0, [99, 1], [50, 49], [5, 5]];
      return {
        kind: "write",
        title: "Kasa ünitesi",
        prompt:
          "Port 70h'den gelen paketli BCD tutarı BL'deki paketli BCD toplama ekle; son iki basamağı port 71h'ye yaz (yüzler eldesi CF'de kalır). Boş dört satırı yaz.",
        init: { "p:70h": bcd(p0[0] as number), BL: bcd(p0[1] as number) },
        code: ["", "", "", ""],
        blanks: [0, 1, 2, 3],
        answer: ["IN AL, 70h", "ADD AL, BL", "DAA", "OUT 71h, AL"],
        allowed: ["IN", "OUT", "ADD", "ADC", "DAA", "MOV", "AAA"],
        tests: cases.map(([a, b]) => ({
          init: { "p:70h": bcd(a as number), BL: bcd(b as number), CF: 0 },
          expect: {
            "o:71h": bcd(((a as number) + (b as number)) % 100),
            "on:71h": 1,
            CF: (a as number) + (b as number) > 99 ? 1 : 0,
          },
        })),
        diagnose(lines) {
          const t2 = lines.map((l) => normalizeAsm(l));
          if (/^MOV AL, \[?70H/.test(t2[0] ?? ""))
            return "Port bellek değildir; porttan IN ile okunur.";
          if (
            t2.includes("OUT 71H, AL") &&
            t2.indexOf("DAA") > t2.indexOf("OUT 71H, AL")
          )
            return "Porta düzeltilmiş sonuç yazılmalı: DAA, OUT'tan önce.";
          if (!t2.includes("DAA"))
            return "Toplam ikilik kalırsa göstergede A–F rakamları görünür.";
          return null;
        },
        hints: [
          "Okuma IN, yazma OUT; veri AL'de.",
          "Paketli toplama: ADD sonra DAA.",
        ],
        solution: [
          "IN AL, 70h",
          "ADD AL, BL",
          "DAA",
          "OUT 71h, AL",
          "Sanal girişten bir bayt al. İkilik toplamı önce AL’ye yaz, bayraklar değişmeden BCD düzeltmesini uygula. Son iki rakamı çıkışa gönder.",
        ],
      };
    },
  },
  {
    name: "kaydet ve dur",
    make(r, first) {
      const z0 = first ? 2 : int(r, 0, 3);
      const d0 = first ? 0x37 : int(r, 0x30, 0x39);
      const mkInit = (z: number, d: number): Init => ({
        ...Object.fromEntries(
          [...[0x80, 0x02, 0x82].slice(0, z), 0x81].map((v, i) => [
            `p:64h#${i}`,
            v,
          ]),
        ),
        "p:60h": d,
        [mk("b", 0x200)]: 0,
      });
      return {
        kind: "write",
        title: "Tek ölçüm al ve dur",
        prompt:
          "Bir ölçüm cihazı hazır olunca port 64h bit 0'ı 1 yapar (öteki bitler başka durumları gösterir); değer port 60h'dedir. CX kaç kez sorulduğunu sayar. Hazır olana kadar bekle, değeri [0200h]'e kaydet ve işlemciyi durdur (son satır çalışmamalı). Boş üç satırı yaz.",
        init: mkInit(z0, d0),
        code: [
          "MOV CX, 0",
          "bekle:",
          "INC CX",
          "IN AL, 64h",
          "",
          "",
          "IN AL, 60h",
          "MOV [0200h], AL",
          "",
          "MOV BYTE [0200h], 0FFh",
        ],
        blanks: [4, 5, 8],
        answer: ["TEST AL, 1", "JZ bekle", "HLT"],
        allowed: [
          "TEST",
          "AND",
          "CMP",
          "JZ",
          "JE",
          "JNZ",
          "JNE",
          "HLT",
          "NOP",
          "SHR",
          "JNC",
          "JC",
          "CLI",
        ],
        tests: [
          [z0, d0],
          [0, 0x30],
          [3, 0x39],
        ].map(([z, d]) => ({
          init: mkInit(z as number, d as number),
          expect: { [mk("b", 0x200)]: d as number, CX: (z as number) + 1 },
        })),
        diagnose(lines) {
          const t2 = lines.map((l) => normalizeAsm(l));
          if (/^J(NZ|NE) /.test(t2[1] ?? ""))
            return "Bit 0 iken (hazır değil) geri dönülmeli.";
          if (t2[2] === "NOP" || t2[2] === "CLI")
            return "Bu komut işlemciyi durdurmaz; son satır da çalışır.";
          return null;
        },
        hints: [
          "Bit 0'ı sına; sıfırsa bekle etiketine dön.",
          "Kaydettikten sonra işlemciyi durduran komut.",
        ],
        solution: [
          "TEST AL, 1",
          "JZ bekle",
          "HLT",
          "Gerçek sistemde HLT bir kesme ya da RESET bekler; bu modelde program biter.",
        ],
      };
    },
  },
]);

export const L_B6: LessonContent = {
  id: "asm8086.birlesik-ileri",
  topic: "asm8086.birlesik.ileri",
  why: "Gerçek bir gömülü programda aygıtla konuşmak (IN/OUT), olaylara yanıt vermek (kesme), sayıları insanın okuyacağı biçimde tutmak (BCD) ve paylaşılan veriyi korumak (CLI, kilit, HLT) aynı anda gerekir. Bu uygulamalar A16, A18 ve A19'u birleştirir.",
  use: "Kasa ünitesi, ziyaretçi sayacı, tartı ve sensör okuyucular, saat göstergesi gibi küçük denetleyici programları.",
  intro: [
    {
      heading: "Parçaları birleştirmek",
      paragraphs: [
        "Aygıtlar portlardan okunur ve yazılır; değerler göstergeye gideceği için çoğu zaman paketli BCD tutulur ve her toplamadan sonra DAA ile düzeltilir. Olaylar kesme yordamıyla sayılır; yordam kullandığı yazmaçları saklar ve IRET ile döner.",
        "Paylaşılan bir sayaç başka bir işlemciyle paylaşılıyorsa kilitle, kesmeyle paylaşılıyorsa CLI/STI ile korunur. İş bitince işlemci HLT ile bir sonraki olayı bekleyebilir.",
      ],
      table: {
        head: ["Uygulama", "Kullanılan dersler"],
        rows: [
          ["Ziyaretçi sayacı", "IN/OUT, DAA"],
          ["Kesmeyle sayım", "INT, IRET, PUSH/POP, DAA"],
          ["Saat göstergesi", "BCD ayırma, ASCII, OUT"],
          ["Tartı toplamı", "Yoklama, IN, DAA, LOOP"],
          ["Paylaşılan sayaç", "XCHG kilidi, DAA"],
          ["Tek ölçüm ve dur", "Yoklama, HLT"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Paketli sayaç 99h ve kesilen kodun CF değeri bilinmiyor. Neden INC yerine ADD ve ardından DAA seçersin? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "IN AL, 40h",
      "ADD AL, 1",
      "DAA",
      "OUT 40h, AL",
      "LAHF",
      "AND AH, 1",
      "MOV AL, AH",
      "OUT 50h, AL",
    ],
    init: { "p:40h": 0x99, AX: 0 },
    show: ["AL", "AH", "CF", "o:40h", "o:50h"],
    format: "hex",
    assumption: `${NOTE} Port 40h başlangıçta 99h (paketli 99) verir.`,
    notes: [
      "Başlangıç.",
      "IN AL, 40h: AL = 99h (sayaç 99).",
      "99h + 1 = 9Ah (ikilik).",
      "DAA: AL = 00h, CF = 1 (yüzler basamağına taşma).",
      "OUT 40h, AL: göstergeye 00 yazıldı.",
      "LAHF: CF AH'nin bit 0'ına kopyalandı.",
      "AND AH, 1: yalnız CF biti kaldı, AH = 1. AND CF'yi de 0 yapar.",
      "AL = 1.",
      "OUT 50h, AL: uyarı portuna 1 (sayaç taştı).",
    ],
    expect: { AL: 1, AH: 1, CF: 0, "o:40h": 0, "o:50h": 1 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "ADD ile 99h + 1 = 9Ah elde edilir ve önceki CF’nin yerini bu toplamanın eldesi alır. DAA sonucu 00h yapar, CF = 1 yüzlüğü bildirir. INC eski CF’yi koruduğu için genel durumda düzeltmeyi yanıltabilir.",
      ],
    },
    {
      heading: "Bu uygulamaların sınırı",
      paragraphs: [
        NOTE,
        "Gerçek aygıtlarda port numaraları ve durum bitleri aygıtın belgesinde yazar; buradaki numaralar yalnız örnektir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Gömülü sistem",
      en: "embedded system",
      meaning: "Belirli bir aygıtı denetleyen küçük bilgisayar programı.",
    },
    {
      tr: "Gösterge",
      en: "display",
      meaning: "Sayıyı rakam olarak gösteren aygıt; çoğu zaman BCD ister.",
    },
  ],
  mistakes: [
    {
      mistake: "Kesme yordamında kullanılan yazmacı saklamamak",
      why: "Yordam kısa görünür.",
      fix: "Kesilen program AX'i kullanıyor olabilir: PUSH AX ve IRET'ten önce POP AX.",
    },
    {
      mistake: "Port değerini [port] ile okumak",
      why: "Bellek okuma alışkanlığı.",
      fix: "Portlar ayrı adres alanındadır: IN AL, port.",
    },
  ],
  realWorld: [
    "Yazar kasa, akaryakıt pompası ve asansör katı göstergeleri gibi aygıtlarda sayılar BCD tutulur ve olaylar kesmeyle sayılır.",
  ],
  exercises: [B6_EASY, B6_MEDIUM, B6_HARD],
  sources: [SRC],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_B6.id]: L_B6,
};
