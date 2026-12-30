/** A16 Kesmeler ve giriş/çıkış. Özgün Türkçe anlatım (0.6C.10). */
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
import { choose, fields, h2, h4, intel, mcq, traceText } from "./common.ts";

const IVT = intel(
  'Bölüm 2.6 "Interrupts", s. 2-22–2-26 (PDF s. 45–49), Şekil 2-30 "Interrupt Pointer Table": tablo belleğin ilk 1024 baytı (0–3FFh), 256 tip, her girdi 4 bayt (düşük sözcük IP ofseti, yüksek sözcük CS); tip 0–4 ayrılmış (bölme hatası, tek adım, NMI, tek baytlık INT, taşma), 5–31 Intel\'e saklı, 32–255 kullanıcıya açık.',
);
const IRET_TEXT = intel(
  'Bölüm 2.6 "Interrupt Procedures" ve "Single-Step", s. 2-26–2-28 (PDF s. 49–51): yordama girerken bayraklar, CS ve IP yığına yazılır, TF ve IF temizlenir; IRET üç sözcüğü IP, CS ve bayraklara geri alır. TF = 1 iken her komuttan sonra tip 1 kesmesi oluşur; TF\'yi doğrudan değiştiren komut yoktur.',
);
const INT_TEXT = intel(
  'Bölüm 2.7 "Interrupt Instructions", s. 2-46–2-47 (PDF s. 69–70): INT tip işleneniyle yordamı etkinleştirir, tip 3 tek baytlık kodlanır; INTO yalnız OF = 1 iken tip 4 kesmesi oluşturur; IRET. Yazılım kesmeleri işletim sistemi hizmet çağrısı ("supervisor call") olarak kullanılabilir.',
);
const INT_FORM = intel(
  "Bölüm 2.8, Tablo 2-21: INT ve INTO, IRET s. 2-56 (PDF s. 79).",
);
const IO_TEXT = intel(
  'Bölüm 2.7 "Data Transfer Instructions", s. 2-32 (PDF s. 55): IN ve OUT bayt ya da sözcüğü AL ya da AX ile port arasında taşır. Port numarası anlık bayt (0–255) ya da DX (0–65535) ile verilir.',
);
const IO_FORM = intel(
  "Bölüm 2.8, Tablo 2-21: IN s. 2-55 (PDF s. 78), OUT s. 2-62 (PDF s. 85).",
);

/** Port ve bellek anahtarları okunur etiketle gösterilir. */
const labeled = (f: PredictField[]) =>
  f.map((x) => ({ ...x, label: keyLabel(x.key) }));

/** Kullanıcıya açık tiplerden, tablo ofseti veri alanına (0200h) çakışmayan bir tip. */
const userType = (r: () => number) => int(r, 0x20, 0x7f);
const vec = (n: number) => h4(n * 4);
const vecHi = (n: number) => h4(n * 4 + 2);

/** Kesme yordamı kuran ve çağıran ortak kod. */
function withHandler(n: number, before: string[], body: string[]) {
  return [
    `MOV WORD [${vec(n)}], yordam`,
    `MOV WORD [${vecHi(n)}], 0`,
    ...before,
    `INT ${h2(n)}`,
    "JMP son",
    "yordam:",
    ...body,
    "IRET",
    "son:",
  ];
}

// ---------------------------------------------------------------------------
// Ders 1: Kesme mekanizması ve kesme işaretçi tablosu
// ---------------------------------------------------------------------------

const IVT_EASY = generator("kesme-kolay", 1, "Kolay", [
  {
    name: "tablodaki yer",
    make(r, first) {
      const n = first ? 0x21 : int(r, 5, 0xff);
      const ip = n * 4;
      const ask = first || r() < 0.6 ? "IP" : "CS";
      const off = ask === "IP" ? ip : ip + 2;
      return {
        kind: "choice",
        title: "Kesme işaretçisinin adresi",
        prompt: `Tip ${h2(n)} kesmesinin yordam adresi tablodadır. ${ask === "IP" ? "IP ofseti (düşük sözcük)" : "CS değeri (yüksek sözcük)"} bellekte hangi adreste?`,
        code: [],
        questions: [
          mcq(r, "a", "Adres", `0000:${h4(off)}`, [
            {
              text: `0000:${h4(n)}`,
              why: "Her girdi 4 bayttır; tip numarası 4 ile çarpılır.",
            },
            {
              text: `0000:${h4(ask === "IP" ? ip + 2 : ip)}`,
              why: "Düşük adresteki sözcük IP ofseti, 2 bayt yukarıdaki CS'dir.",
            },
            {
              text: `0000:${h4((n * 2) & 0xffff)}`,
              why: "Girdi 2 değil 4 bayttır: IP ve CS iki ayrı sözcük.",
            },
          ]),
        ],
        hints: [
          "Tablo 0000:0000'dan başlar; her tip için 4 bayt ayrılır.",
          "Girdinin ilk sözcüğü IP, ikinci sözcüğü CS'dir.",
        ],
        solution: [
          `Tip × 4 = ${h2(n)} × 4 = ${h4(ip)}. IP ${h4(ip)}, CS ${h4(ip + 2)} adresindedir.`,
        ],
      };
    },
  },
  {
    name: "ayrılmış tipler",
    make(r, first) {
      const types = [
        { n: 0, name: "Bölme hatası (DIV/IDIV sonucu sığmadı)" },
        { n: 1, name: "Tek adım (TF = 1)" },
        { n: 2, name: "Maskelenemeyen kesme (NMI)" },
        { n: 3, name: "Tek baytlık INT (kesme noktası, breakpoint)" },
        { n: 4, name: "Taşma (INTO, OF = 1)" },
      ];
      const t = choose(r, first, types);
      return {
        kind: "choice",
        title: "Ayrılmış kesme tipleri",
        prompt: `Intel'in ayırdığı tip ${t.n} kesmesi hangi olay içindir?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Olay",
            t.name,
            types
              .filter((x) => x.n !== t.n)
              .map((x) => ({ text: x.name, why: `Bu tip ${x.n}.` })),
          ),
        ],
        hints: [
          "Tablonun başındaki beş girdi işlemcinin kendi olaylarına ayrılmıştır.",
          "Sıra: bölme hatası, tek adım, NMI, kesme noktası, taşma.",
        ],
        solution: [types.map((x) => `${x.n}: ${x.name}`).join("; ")],
      };
    },
  },
  {
    name: "yığına yazılanlar",
    make(r, first) {
      const qs = [
        {
          q: "Kesme yordamına girerken yığına İLK yazılan nedir?",
          a: "Bayraklar (FLAGS)",
          w: [
            ["IP", "IP en son yazılır; IRET onu ilk geri alır."],
            ["CS", "CS bayraklardan sonra yazılır."],
            [
              "AX",
              "Yazmaçlar kendiliğinden saklanmaz; yordam gerekiyorsa PUSH ile saklar.",
            ],
          ],
        },
        {
          q: "Kesme yordamına girerken SP kaç azalır?",
          a: "6",
          w: [
            [
              "2",
              "Bu yalnız IP olurdu (CALL gibi). Kesme bayrakları ve CS'yi de saklar.",
            ],
            ["4", "IP ve CS 4 bayt; bayraklar da yazılır."],
            ["8", "Üç sözcük yazılır: bayraklar, CS, IP."],
          ],
        },
        {
          q: "Kesme yordamına girildiğinde hangi iki bayrak temizlenir?",
          a: "IF ve TF",
          w: [
            [
              "CF ve ZF",
              "Durum bayrakları değişmez; yordam önceki işlemin sonucunu görebilir.",
            ],
            ["DF ve IF", "DF değişmez."],
            [
              "Hiçbiri",
              "IF temizlenir ki yordam INTR ile hemen yeniden kesilmesin; TF temizlenir ki yordam tek adımda çalışmasın.",
            ],
          ],
        },
      ];
      const q = choose(r, first, qs);
      return {
        kind: "choice",
        title: "Kesme anında yığın",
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
          "CALL yalnız dönüş adresini saklar; kesme bayrakları ve kod segmentini (CS) de saklar.",
          "IRET'in geri alma sırasını düşün: ilk yazılan en son alınır. Yordamın hemen yeniden kesilmemesi ve adım adım çalışmaması da gerekir.",
        ],
        solution: [
          "Kesmede sıra: bayraklar, CS, IP yığına (SP 6 azalır); IF = 0, TF = 0; IP ve CS tablodan yüklenir.",
        ],
      };
    },
  },
]);

const IVT_MEDIUM = generator("kesme-orta", 1, "Orta", [
  {
    name: "yordamın içinde SP",
    make(r, first) {
      const n = first ? 0x60 : userType(r);
      const pushes = first ? 0 : int(r, 0, 2);
      const code = withHandler(
        n,
        [...Array(pushes)].map((_, i) => `PUSH ${["AX", "BX"][i]}`),
        ["MOV DX, SP"],
      );
      return {
        kind: "predict",
        title: "Yordamın gördüğü yığın",
        prompt: `Başlangıçta SP = FFFEh. Yordamın ilk satırından sonra DX (onaltılık) kaç olur?`,
        code,
        fields: fields(code, { SP: 0xfffe }, ["DX"], () => "hex"),
        traps: [
          {
            values: { DX: 0xfffe - pushes * 2 - 2 },
            message:
              "Bu CALL gibi yalnız dönüş adresi yazılsaydı olurdu. Kesme üç sözcük yazar: bayraklar, CS, IP.",
          },
          {
            values: { DX: 0xfffe - 6 },
            message: "Kesmeden önceki PUSH komutlarını da say.",
          },
        ],
        hints: [
          "Her PUSH SP'yi 2 azaltır.",
          "Kesme 3 sözcük yazar: SP 6 azalır.",
        ],
        solution: [
          `FFFEh${pushes ? ` − ${pushes} × 2 (PUSH)` : ""} − 6 (bayraklar, CS, IP) = ${h4(0xfffe - pushes * 2 - 6)}.`,
        ],
      };
    },
  },
  {
    name: "saklanan bayraklar",
    make(r, first) {
      const n = first ? 0x40 : userType(r);
      const sti = first ? true : r() < 0.5;
      const stc = first ? false : r() < 0.5;
      const code = withHandler(
        n,
        [sti ? "STI" : "CLI", stc ? "STC" : "CLC"],
        ["MOV BP, SP", "MOV DX, [BP+4]", "PUSHF", "POP CX"],
      );
      return {
        kind: "predict",
        title: "Bayrak görüntüsü yığında",
        prompt:
          "DX yığına saklanan bayrak sözcüğünü, CX yordamın içindeki bayrakları gösterir. İkisi (onaltılık) kaç olur? (8086'da 12–15. bitler 1 okunur; bu modelde boş bayrak bitleri 1, 3, 5 de F002h tabanına uyar.)",
        code,
        fields: fields(code, {}, ["DX", "CX"], () => "hex"),
        traps: [
          {
            values: { CX: 0xf002 | (sti ? 0x200 : 0) | (stc ? 1 : 0) },
            message:
              "Yordamın içinde IF temizlenir; CX'te IF biti (9. bit, 200h) 0 olmalı.",
          },
        ],
        hints: [
          "[BP+4]: IP ve CS'nin üstündeki sözcük, yani kesmeden önceki bayraklar.",
          "IF biti 200h, CF biti 1. Yordamda IF = 0, CF değişmez.",
        ],
        solution: [
          ...traceText(code, {}, ["DX", "CX"]),
          "Kaydedilen bayraklar kesmeden önceki IF'yi içerir; yordamın içinde IF = 0 olur, CF korunur.",
        ],
      };
    },
  },
  {
    name: "IRET sonrası",
    make(r, first) {
      const n = first ? 0x50 : userType(r);
      const a = first ? 5 : int(r, 1, 50);
      const k = first ? 3 : int(r, 2, 9);
      const code = withHandler(n, [`MOV AX, ${a}`], [`ADD AX, ${k}`]).concat([
        `ADD AX, ${k}`,
      ]);
      return {
        kind: "predict",
        title: "Kesmeden dönüş",
        prompt: "Kod bittiğinde AX (onluk) ve SP (onaltılık) kaç olur?",
        code,
        fields: fields(code, {}, ["AX", "SP"], (x) =>
          x === "SP" ? "hex" : "dec",
        ),
        traps: [
          {
            values: { AX: a + k },
            message:
              "IRET son: etiketinden sonraki satıra değil, INT'ten sonraki satıra döner; oradaki JMP son'a gider ve son satır da çalışır.",
          },
          {
            values: { SP: 0xfffe - 6 },
            message: "IRET üç sözcüğü geri alır; SP başlangıç değerine döner.",
          },
        ],
        hints: [
          "IRET, INT'ten sonraki komuta döner.",
          "IRET kesmenin yığına yazdığı her şeyi geri alır.",
        ],
        solution: traceText(code, {}, ["AX", "SP"]),
      };
    },
  },
]);

const IVT_HARD = generator("kesme-zor", 1, "Zor", [
  {
    name: "tabloya yaz",
    make(r, first) {
      const n = first ? 0x60 : userType(r);
      const k = first ? 7 : int(r, 2, 30);
      const code = [
        "",
        "",
        "MOV AX, 0",
        `INT ${h2(n)}`,
        "JMP son",
        "yordam:",
        `MOV AX, ${k}`,
        "IRET",
        "son:",
      ];
      return {
        kind: "write",
        title: "Yordamı tabloya kaydet",
        prompt: `INT ${h2(n)} komutu "yordam" etiketine gitsin. Kesme işaretçi tablosuna yordamın adresini yazan iki satırı yaz (CS = 0).`,
        init: {},
        code,
        blanks: [0, 1],
        answer: [`MOV WORD [${vec(n)}], yordam`, `MOV WORD [${vecHi(n)}], 0`],
        allowed: ["MOV", "PUSH", "POP"],
        tests: [{ init: {}, expect: { AX: k, SP: 0xfffe } }],
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l)).join(" | ");
          const want = (n * 4).toString(16).toUpperCase();
          if (
            new RegExp(`\\[0*${n.toString(16).toUpperCase()}H\\]`).test(t) &&
            n * 4 !== n
          )
            return "Tip numarası doğrudan adres değildir; her girdi 4 bayt olduğu için tip 4 ile çarpılır.";
          if (!t.includes(want))
            return "Girdi adresi tip × 4'tür. Önce IP ofseti (düşük sözcük), 2 bayt yukarıya CS.";
          if (!/WORD/.test(t))
            return "Etiket ya da 0 yazarken boyut belli değil; WORD ile sözcük olduğunu belirt.";
          return null;
        },
        hints: [
          `Girdi adresi: ${h2(n)} × 4.`,
          "İlk sözcük IP (etiket), ikinci sözcük CS. Bellek yazarken WORD gerekir.",
        ],
        solution: [
          `MOV WORD [${vec(n)}], yordam`,
          `MOV WORD [${vecHi(n)}], 0`,
          `${h2(n)} × 4 = ${vec(n)}. Bu eğitim modelinde CS = 0 ve kod etiketinin değeri komut sırasıdır; gerçek 8086'da etiket bayt ofsetidir ve CS yordamın segmentidir.`,
        ],
      };
    },
  },
  {
    name: "IRET ile dön",
    make(r, first) {
      const n = first ? 0x44 : userType(r);
      const k = first ? 2 : int(r, 2, 9);
      const a0 = first ? 10 : int(r, 1, 100);
      const code = withHandler(n, [], [`ADD AX, ${k}`]).map((l) =>
        l === "IRET" ? "" : l,
      );
      const blank = code.indexOf("");
      return {
        kind: "write",
        title: "Yordamın son satırı",
        prompt:
          "Kesme yordamı AX'e bir sayı ekliyor. Yordamın son satırını yaz: program kesildiği yere dönsün ve yığın eski haline gelsin.",
        init: { AX: a0 },
        code,
        blanks: [blank],
        answer: ["IRET"],
        allowed: ["IRET", "RET", "POP", "JMP", "POPF"],
        tests: [a0, 0, 65530].map((a) => ({
          init: { AX: a },
          expect: { AX: (a + k) & 0xffff, SP: 0xfffe },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^RET/.test(t))
            return "RET yalnız bir sözcük (IP) alır; kesmenin yazdığı CS ve bayraklar yığında kalır.";
          if (/^JMP/.test(t))
            return "JMP yığını temizlemez; kesmenin yazdığı üç sözcük yığında kalır.";
          return null;
        },
        hints: [
          "Kesme yığına üç sözcük yazdı.",
          "Üçünü de geri alan dönüş komutu.",
        ],
        solution: [
          "IRET",
          "IRET IP, CS ve bayrakları geri alır; SP kesmeden önceki değerine döner.",
        ],
      };
    },
  },
  {
    name: "yazmacı koru",
    make(r, first) {
      const n = first ? 0x48 : userType(r);
      const k = first ? 4 : int(r, 2, 9);
      const b0 = first ? 100 : int(r, 1, 500);
      const code = withHandler(
        n,
        ["MOV CX, 3"],
        ["", `MOV BX, ${k}`, "ADD AX, BX", ""],
      );
      const b = [code.indexOf(""), code.lastIndexOf("")];
      return {
        kind: "write",
        title: "Kesilen programın yazmacı",
        prompt:
          "Kesme her an gelebilir; kesilen program hiçbir yazmacının değişmesini beklemez. Yordam BX'i kullanıyor; dönüşte BX ve öteki yazmaçlar (AX dışında) eski değerinde olmalı. Boş iki satırı yaz.",
        init: { AX: 0, BX: b0, DX: 0x1234 },
        code,
        blanks: b,
        answer: ["PUSH BX", "POP BX"],
        allowed: ["PUSH", "POP", "MOV", "XCHG"],
        tests: [b0, 0, 999].map((bx) => ({
          init: { AX: 0, BX: bx, DX: 0x1234 },
          expect: { AX: k, BX: bx, DX: 0x1234, SP: 0xfffe },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "POP BX" && t[1] === "PUSH BX")
            return "Sıra ters: önce sakla (PUSH), işin bitince geri al (POP).";
          if (/^PUSH/.test(t[0] ?? "") && t[0] !== "PUSH BX")
            return "Saklanması gereken, yordamın değiştirdiği yazmaç.";
          return null;
        },
        hints: [
          "Yordamın başında BX'i yığına sakla.",
          "IRET'ten önce geri al; yığın IRET için doğru yerde olmalı.",
        ],
        solution: [
          "PUSH BX",
          "POP BX",
          "Kesme yordamı kesilen programın kullandığı her yazmacı saklar; bayrakları ise kesme kendisi saklar.",
        ],
      };
    },
  },
]);

export const L_KESME: LessonContent = {
  id: "asm8086.a16-kesme",
  topic: "asm8086.A16.kesme-mekanizmasi",
  why: "Klavyeye basılması, zamanlayıcının dolması ya da sıfıra bölme gibi olaylar programın akışını herhangi bir anda keser. İşlemcinin bu anda neyi sakladığını ve nereye gittiğini bilmeden sürücü, işletim sistemi ya da hata ayıklayıcı yazılamaz.",
  use: "Donanım sürücüleri, zamanlayıcı ve klavye yordamları, işletim sistemi çağrıları, hata ayıklayıcıların kesme noktaları.",
  intro: [
    {
      heading: "Kesme: araya giren yordam çağrısı",
      paragraphs: [
        "Kesme (interrupt), işlemcinin o anki komutu bitirdikten sonra başka bir yordama geçmesidir. CALL gibi dönüş adresi saklanır; farkı, bayrakların da saklanması ve yordam adresinin bir tablodan okunmasıdır.",
        "Her kesmenin 0–255 arası bir tipi (type) vardır. İşlemci tip × 4 adresinden 4 bayt okur: düşük sözcük yeni IP, yüksek sözcük yeni CS. Bu 256 girdilik dizi kesme işaretçi tablosudur (interrupt pointer table) ve belleğin ilk 1024 baytını (0000:0000–0000:03FF) kaplar.",
      ],
      table: {
        head: ["Tip", "Olay", "Kaynak"],
        rows: [
          ["0", "Bölme hatası", "DIV/IDIV sonucu sığmadı"],
          ["1", "Tek adım", "TF = 1, her komuttan sonra"],
          ["2", "NMI", "Maskelenemeyen dış sinyal"],
          ["3", "Kesme noktası", "Tek baytlık INT 3"],
          ["4", "Taşma", "INTO ve OF = 1"],
          ["5–31", "Intel'e saklı", "Kullanılmamalı"],
          ["32–255", "Kullanıcıya açık", "Donanım ya da yazılım kesmeleri"],
        ],
      },
    },
    {
      heading: "Kesme anında sıra",
      paragraphs: [
        "1) Bayraklar yığına yazılır. 2) IF ve TF temizlenir. 3) CS yığına yazılır. 4) IP yığına yazılır (sonraki komutun adresi). 5) IP ve CS tablodan yüklenir. SP toplam 6 azalır.",
        "Yordam IRET (interrupt return) ile biter: IP, CS ve bayraklar sırayla geri alınır ve program kesildiği yerden devam eder. RET kullanılamaz, çünkü yalnız IP'yi alır.",
      ],
      code: [
        "MOV WORD [0180h], yordam   ; tip 60h × 4 = 0180h: IP",
        "MOV WORD [0182h], 0        ; CS",
        "INT 60h                    ; bayraklar, CS, IP yığına; yordama git",
        "...",
        "yordam:",
        "    ...",
        "    IRET                   ; IP, CS, bayraklar geri",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "INT 21h için vektör hangi dört bayttadır? Bu bilgi tek başına DOS hizmetini çalıştırır mı? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: withHandler(0x60, ["MOV AX, 5", "STI"], ["MOV DX, SP", "INC AX"]),
    init: { AX: 0, DX: 0, SP: 0xfffe },
    show: ["AX", "DX", "SP", "IF"],
    format: "hex",
    assumption:
      "CS = 0 ve kod etiketinin değeri komut sırasıdır (eğitim modeli). Başlangıçta SP = FFFEh, IF = 0.",
    notes: [
      "Başlangıç.",
      "Tip 60h girdisinin IP sözcüğü (60h × 4 = 0180h) yordam etiketine ayarlandı.",
      "CS sözcüğü (0182h) 0.",
      "AX = 5.",
      "STI: IF = 1, dış kesmelere izin.",
      "INT 60h: bayraklar, CS, IP yığına (SP FFFEh → FFF8h); IF = 0; yordama geçildi.",
      "Yordam: DX = SP = FFF8h. Üç sözcük yığında.",
      "INC AX: AX = 6.",
      "IRET: IP, CS, bayraklar geri; SP = FFFEh, IF yeniden 1.",
      "JMP son: program biter.",
    ],
    expect: { AX: 6, DX: 0xfff8, SP: 0xfffe, IF: 1 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "21h × 4 = 84h. Fiziksel 00084h ve 00085h ofseti, sonraki iki bayt segmenti tutar. Tabloda yer bulunması yordamın kurulu olduğu anlamına gelmez. Laboratuvarda hazır DOS yoktur.",
      ],
    },
    {
      heading: "Dış kesmeler: INTR ve NMI",
      paragraphs: [
        "INTR hattı genellikle 8259A kesme denetleyicisinden gelir ve IF = 0 iken yok sayılır (maskelenebilir). NMI hattı IF'den etkilenmez; güç kaybı gibi ağır olaylar içindir. Bu derslerin denetleyicisinde dış donanım yoktur; yalnız INT ve INTO ile yazılım kesmesi çalışır.",
        "Bir kesme yordamı, kesilen programın kullandığı yazmaçları değiştirecekse önce yığına saklar: kesilen program kesildiğini bilmez.",
      ],
    },
    {
      heading: "Eğitim modelinin sınırı",
      paragraphs: [
        "Bu uygulamada tablo gerçek bellekte değil, denetleyicinin sanal belleğindedir; kod etiketinin değeri bayt ofseti değil komut sırasıdır. Yığına yazılan IP de bu sıradır. Tabloya yazma, yığın düzeni ve IRET davranışı Intel'in tanımıyla aynıdır. Tek adım kesmesi (TF) ve bölme hatası kesmesi çalıştırılmaz; denetleyici bunları hata iletisiyle bildirir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Kesme",
      en: "interrupt",
      meaning: "Akışı keserek bir yordama geçiş; dönüşte kalınan yerden devam.",
    },
    {
      tr: "Kesme işaretçi tablosu",
      en: "interrupt pointer table (interrupt vector table)",
      meaning: "0–3FFh arasında, her tip için IP ve CS tutan 256 girdi.",
    },
    {
      tr: "Kesme tipi",
      en: "interrupt type",
      meaning: "0–255 arası kesme numarası; tablo girdisini seçer.",
    },
    {
      tr: "Kesmeden dönüş",
      en: "interrupt return (IRET)",
      meaning: "IP, CS ve bayrakları yığından geri alır.",
    },
    {
      tr: "Kesme izin bayrağı",
      en: "interrupt-enable flag (IF)",
      meaning: "0 iken INTR hattındaki istekler yok sayılır.",
    },
  ],
  mistakes: [
    {
      mistake: "Tablo adresini tip numarasıyla aynı sanmak",
      why: "Tip 21h → [21h] yazılır.",
      fix: "Her girdi 4 bayt: adres tip × 4 = 84h.",
    },
    {
      mistake: "Kesme yordamını RET ile bitirmek",
      why: "CALL ile karıştırılır.",
      fix: "IRET kullan; kesme bayrakları ve CS'yi de yazdı.",
    },
    {
      mistake: "Yordamda yazmaç saklamamak",
      why: "Kesilen programın o anda ne kullandığı bilinmez.",
      fix: "Değiştirdiğin her yazmacı PUSH ile sakla, IRET'ten önce POP ile geri al.",
    },
  ],
  realWorld: [
    "IBM PC uyumlu bilgisayarlarda zamanlayıcı saniyede yaklaşık 18,2 kez kesme üretir; sistem saati bu kesmenin yordamında sayılır.",
  ],
  exercises: [IVT_EASY, IVT_MEDIUM, IVT_HARD],
  sources: [IVT, IRET_TEXT, INT_FORM],
};

// ---------------------------------------------------------------------------
// Ders 2: INT, INTO ve tek adım
// ---------------------------------------------------------------------------

const INT_EASY = generator("int-kolay", 1, "Kolay", [
  {
    name: "INTO ne zaman",
    make(r, first) {
      const a = first ? 0x7f : pick(r, [0x7f, 0x70, 0x40, 0x10, 0x80, 0xc0]);
      const b = first ? 1 : int(r, 1, 0x50);
      const res = (a + b) & 0xff;
      const sa = a > 127 ? a - 256 : a;
      const of = sa + b > 127 || sa + b < -128;
      const ans = of
        ? "Evet, tip 4 yordamına gider"
        : "Hayır, sonraki komuta geçer";
      return {
        kind: "choice",
        title: "Taşmada kesme",
        prompt: `MOV AL, ${h2(a)}; ADD AL, ${h2(b)}; INTO. INTO kesme oluşturur mu? (ADD sonrası AL = ${h2(res)})`,
        code: [`MOV AL, ${h2(a)}`, `ADD AL, ${h2(b)}`, "INTO"],
        questions: [
          mcq(r, "a", "Sonuç", ans, [
            of
              ? {
                  text: "Hayır, sonraki komuta geçer",
                  why: "İki işaretli sayının toplamı işaretli aralığı (−128…127) aştı: OF = 1.",
                }
              : {
                  text: "Evet, tip 4 yordamına gider",
                  why: "İşaretli sonuç −128…127 aralığında; OF = 0.",
                },
            {
              text: "Her zaman kesme oluşturur",
              why: "INTO koşulludur: yalnız OF = 1 iken.",
            },
            {
              text: "CF = 1 ise kesme oluşturur",
              why: "INTO taşma bayrağına (OF) bakar, elde bayrağına değil.",
            },
          ]),
        ],
        hints: [
          "INTO yalnız OF = 1 iken çalışır.",
          "OF işaretli taşmadır: iki sayıyı işaretli düşün.",
        ],
        solution: [
          `İşaretli: ${sa} + ${b} = ${sa + b}. ${of ? "Aralık dışı → OF = 1 → tip 4." : "Aralıkta → OF = 0 → kesme yok."}`,
        ],
      };
    },
  },
  {
    name: "INT 3",
    make(r, first) {
      const qs = [
        {
          q: "Hata ayıklayıcılar kesme noktası (breakpoint) koymak için neden INT 3 kullanır?",
          a: "Tek baytlık kodlanır; herhangi bir komutun ilk baytının yerine yazılabilir",
          w: [
            ["INT 3 bayrakları değiştirmez", "INT 3 de IF ve TF'yi temizler."],
            [
              "Yalnız INT 3 IRET ile döner",
              "Bütün kesme yordamları IRET ile döner.",
            ],
            [
              "INT 3 yığına bir şey yazmaz",
              "Her kesme bayrakları, CS ve IP'yi yazar.",
            ],
          ],
        },
        {
          q: "INT n komutunda n hangi aralıkta olabilir?",
          a: "0–255",
          w: [
            ["0–15", "Tip bir bayttır."],
            ["0–65535", "Tablo 256 girdilik; tip bir bayt."],
            ["32–255", "0–31 de yazılabilir ama 5–31 Intel'e saklıdır."],
          ],
        },
        {
          q: "INT ile CALL arasındaki fark hangisi?",
          a: "INT bayrakları da saklar ve adresi tablodan alır",
          w: [
            ["INT yığını kullanmaz", "INT üç sözcük yazar."],
            [
              "CALL dönüşte bayrakları geri yükler",
              "CALL bayrakları saklamaz.",
            ],
            ["INT ile dönmek mümkün değildir", "IRET ile dönülür."],
          ],
        },
      ];
      const q = choose(r, first, qs);
      return {
        kind: "choice",
        title: "Yazılım kesmesi",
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
          "Tablo kaç girdi, her girdi kaç bayt?",
          "Kesme = bayraklar + CS + IP + tablodan adres.",
        ],
        solution: [q.a],
      };
    },
  },
  {
    name: "tek adım",
    make(r, first) {
      const qs = [
        {
          q: "TF = 1 iken ne olur?",
          a: "Her komuttan sonra tip 1 kesmesi oluşur",
          w: [
            [
              "İşlemci durur",
              "Durdurma HLT ile olur; TF yalnız tek adım kesmesi üretir.",
            ],
            [
              "Yalnız INT komutlarından sonra kesme oluşur",
              "Her komuttan sonra.",
            ],
            ["Dış kesmeler kapanır", "Bu IF = 0'ın işidir."],
          ],
        },
        {
          q: "8086'da TF nasıl 1 yapılır?",
          a: "PUSHF, yığındaki sözcüğe OR 0100h, POPF",
          w: [
            [
              "STT komutuyla",
              "8086'da TF'yi doğrudan değiştiren komut yoktur.",
            ],
            ["MOV TF, 1", "Bayraklar yazmaç gibi işlenen olamaz."],
            ["STI komutuyla", "STI IF'yi 1 yapar."],
          ],
        },
        {
          q: "Tek adım yordamının kendisi neden adım adım kesilmez?",
          a: "Kesmeye girerken TF temizlenir",
          w: [
            [
              "Yordam IF'yi 0 yapar",
              "IF yalnız INTR hattını etkiler; tek adım bir iç kesmedir.",
            ],
            ["Tip 1 yordamı hiç kesilemez", "NMI her yordamı kesebilir."],
            [
              "IRET TF'yi siler",
              "IRET eski bayrakları geri yükler; TF yeniden 1 olur.",
            ],
          ],
        },
      ];
      const q = choose(r, first, qs);
      return {
        kind: "choice",
        title: "Tek adım (TF)",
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
          "TF tuzak (trap) bayrağıdır: 8. bit, 0100h.",
          "Kesmeye girerken IF ve TF temizlenir.",
        ],
        solution: [
          q.a,
          "Intel: tek adım hata ayıklamada her komuttan sonra yazmaçları göstermek için kullanılır.",
        ],
      };
    },
  },
]);

const INT_MEDIUM = generator("int-orta", 1, "Orta", [
  {
    name: "INTO yolu",
    make(r, first) {
      const a = first ? 0x7f : pick(r, [0x7f, 0x78, 0x50, 0x20, 0x90]);
      const b = first ? 1 : int(r, 1, 0x40);
      const code = [
        "MOV WORD [0010h], tasma",
        "MOV WORD [0012h], 0",
        "MOV BL, 0",
        `MOV AL, ${h2(a)}`,
        `ADD AL, ${h2(b)}`,
        "INTO",
        "JMP son",
        "tasma:",
        "MOV BL, 1",
        "IRET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Taşma yordamı çalışır mı?",
        prompt: "Kod bittiğinde AL (onaltılık), OF ve BL kaç olur?",
        code,
        fields: fields(code, {}, ["AL", "OF", "BL"], (k) =>
          k === "AL" ? "hex" : k === "OF" ? "flag" : "dec",
        ),
        traps: [],
        hints: [
          "Tip 4 girdisi 10h adresindedir.",
          "Toplamadan sonra işaretli taşma var mı?",
        ],
        solution: traceText(code, {}, ["AL", "OF", "BL"]),
      };
    },
  },
  {
    name: "iki kesme",
    make(r, first) {
      const n = first ? 0x61 : userType(r);
      const times = first ? 2 : int(r, 2, 4);
      const k = first ? 3 : int(r, 2, 7);
      const code = [
        `MOV WORD [${vec(n)}], yordam`,
        `MOV WORD [${vecHi(n)}], 0`,
        "MOV AX, 0",
        ...Array(times).fill(`INT ${h2(n)}`),
        "JMP son",
        "yordam:",
        `ADD AX, ${k}`,
        "IRET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Aynı kesme birkaç kez",
        prompt: "Kod bittiğinde AX (onluk) ve SP (onaltılık) kaç olur?",
        code,
        fields: fields(code, {}, ["AX", "SP"], (x) =>
          x === "SP" ? "hex" : "dec",
        ),
        traps: [
          {
            values: { AX: k },
            message:
              "Her INT yordamı yeniden çalıştırır; IRET her seferinde sonraki INT'e döner.",
          },
          {
            values: { SP: (0xfffe - 6 * times) & 0xffff },
            message: "Her IRET kendi kesmesinin yazdığı üç sözcüğü alır.",
          },
        ],
        hints: [
          "INT komutlarını say.",
          "Her IRET yığını kesmeden önceki haline getirir.",
        ],
        solution: [`${times} × ${k} = ${times * k}; SP = FFFEh.`],
      };
    },
  },
  {
    name: "hizmet numarası",
    make(r, first) {
      const n = first ? 0x62 : userType(r);
      const svc = first ? 2 : int(r, 1, 2);
      const x = first ? 10 : int(r, 5, 60);
      const code = [
        `MOV WORD [${vec(n)}], yordam`,
        `MOV WORD [${vecHi(n)}], 0`,
        `MOV BX, ${x}`,
        `MOV AH, ${svc}`,
        `INT ${h2(n)}`,
        "JMP son",
        "yordam:",
        "CMP AH, 1",
        "JE bir",
        "SHL BX, 1",
        "IRET",
        "bir:",
        "INC BX",
        "IRET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Yordam AH'ye bakıyor",
        prompt: "Kod bittiğinde BX (onluk) kaç olur?",
        code,
        fields: fields(code, {}, ["BX"]),
        traps: [
          {
            values: { BX: svc === 1 ? x * 2 : x + 1 },
            message: "Yordam AH = 1 ise bir yola, değilse öteki yola gider.",
          },
        ],
        hints: ["AH kaç?", "CMP AH, 1 ve JE: eşitse 'bir' etiketine."],
        solution: traceText(code, {}, ["AH", "BX"]),
      };
    },
  },
]);

const INT_HARD = generator("int-zor", 1, "Zor", [
  {
    name: "taşmayı yakala",
    make(r, first) {
      const p0: [number, number] = first
        ? [0x70, 0x20]
        : [int(r, 0x40, 0x7f), int(r, 0x10, 0x7f)];
      const cases: [number, number][] = [
        p0,
        [0x10, 0x20],
        [0x7f, 1],
        [0x80, 0xff],
      ];
      const of = (a: number, b: number) => {
        const s = (a > 127 ? a - 256 : a) + (b > 127 ? b - 256 : b);
        return s > 127 || s < -128;
      };
      return {
        kind: "write",
        title: "İşaretli taşmada yordam",
        prompt:
          "AL ve BL işaretli sayılar. Topla (sonuç AL'de); işaretli taşma olursa tablodaki tip 4 yordamı çalışsın (CL = 1 yapar). Boş iki satırı yaz.",
        init: { AL: p0[0], BL: p0[1], CL: 0 },
        code: [
          "MOV WORD [0010h], hata",
          "MOV WORD [0012h], 0",
          "",
          "",
          "JMP son",
          "hata:",
          "MOV CL, 1",
          "IRET",
          "son:",
        ],
        blanks: [2, 3],
        answer: ["ADD AL, BL", "INTO"],
        allowed: ["ADD", "INTO", "INT", "JNO", "JO", "MOV", "ADC"],
        tests: cases.map(([a, b]) => ({
          init: { AL: a, BL: b, CL: 0 },
          expect: { AL: (a + b) & 0xff, CL: of(a, b) ? 1 : 0, SP: 0xfffe },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "INTO")
            return "INTO bayrağa bakar; önce bayrağı oluşturacak toplama yapılmalı.";
          if (t[1] === "INT 4")
            return "INT 4 koşulsuzdur: taşma olmasa da yordam çalışır.";
          return null;
        },
        hints: [
          "Önce toplama.",
          "OF = 1 iken tip 4 kesmesini oluşturan tek komut.",
        ],
        solution: [
          "ADD AL, BL",
          "INTO",
          "INTO yalnız OF = 1 iken tip 4 kesmesine gider. JNO ile atlayıp INT 4 yazmak da aynı işi görür ama iki satır daha uzundur.",
        ],
      };
    },
  },
  {
    name: "yordamı INT ile çağır",
    make(r, first) {
      const n = first ? 0x66 : userType(r);
      const k = first ? 5 : int(r, 2, 9);
      const code = [
        `MOV WORD [${vec(n)}], yordam`,
        `MOV WORD [${vecHi(n)}], 0`,
        "",
        "JMP son",
        "yordam:",
        `ADD AX, ${k}`,
        "IRET",
        "son:",
      ];
      return {
        kind: "write",
        title: "Tablodaki yordamı çağır",
        prompt: `Tabloda ${vec(n)} adresine bir yordam kaydedildi. Boş satırda bu yordamı kesme olarak çağır.`,
        init: { AX: 0 },
        code,
        blanks: [2],
        answer: [`INT ${h2(n)}`],
        allowed: ["INT", "CALL", "JMP"],
        tests: [0, 100].map((a) => ({
          init: { AX: a },
          expect: { AX: a + k, SP: 0xfffe },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (/^CALL/.test(t))
            return "CALL bayrakları saklamaz; yordam IRET ile bittiği için yığın bozulur.";
          if (
            new RegExp(`^INT 0*${(n * 4).toString(16).toUpperCase()}H$`).test(t)
          )
            return "INT işleneni tablo adresi değil, kesme tipidir; adres tip × 4'tür.";
          if (/^INT/.test(t)) return "Tip, tablo adresinin 4'e bölümüdür.";
          return null;
        },
        hints: [`Adres ${vec(n)} hangi tipin girdisi?`, "Adres ÷ 4 = tip."],
        solution: [`INT ${h2(n)}`, `${vec(n)} ÷ 4 = ${h2(n)}.`],
      };
    },
  },
  {
    name: "sözcük taşması",
    make(r, first) {
      const p0: [number, number] = first
        ? [30000, 5000]
        : [int(r, 20000, 32000), int(r, 1000, 20000)];
      const cases: [number, number][] = [p0, [100, 200], [0x8000, 1], [1, 1]];
      const of = (a: number, b: number) => {
        const s = (a > 32767 ? a - 65536 : a) - (b > 32767 ? b - 65536 : b);
        return s > 32767 || s < -32768;
      };
      const cs: [number, number][] = cases.map(([a, b]) => [
        a,
        (65536 - b) & 0xffff,
      ]);
      return {
        kind: "write",
        title: "Çıkarmada taşma denetimi",
        prompt:
          "AX'ten BX'i işaretli olarak çıkar (sonuç AX'te). İşaretli taşma olursa tip 4 yordamı DX = 1 yapsın. Boş iki satırı yaz.",
        init: { AX: cs[0]?.[0] as number, BX: cs[0]?.[1] as number, DX: 0 },
        code: [
          "MOV WORD [0010h], hata",
          "MOV WORD [0012h], 0",
          "",
          "",
          "JMP son",
          "hata:",
          "MOV DX, 1",
          "IRET",
          "son:",
        ],
        blanks: [2, 3],
        answer: ["SUB AX, BX", "INTO"],
        allowed: [
          "SUB",
          "SBB",
          "INTO",
          "INT",
          "JNO",
          "JO",
          "MOV",
          "NEG",
          "ADD",
        ],
        tests: cs.map(([a, b]) => ({
          init: { AX: a, BX: b, DX: 0 },
          expect: { AX: (a - b) & 0xffff, DX: of(a, b) ? 1 : 0, SP: 0xfffe },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "INTO")
            return "Önce çıkarma: INTO onun bıraktığı OF'ye bakar.";
          if (t[1] === "INT 4")
            return "INT 4 koşulsuzdur: taşma olmasa da yordam çalışır.";
          return null;
        },
        hints: [
          "Çıkarma OF'yi de günceller.",
          "Taşmada tip 4'e giden koşullu kesme.",
        ],
        solution: ["SUB AX, BX", "INTO"],
      };
    },
  },
]);

export const L_INT: LessonContent = {
  id: "asm8086.a16-int",
  topic: "asm8086.A16.int-into",
  why: "Yazılım kesmesi, bir programın adresini bilmediği bir hizmeti (ör. işletim sisteminin dosya açma yordamını) tablo üzerinden çağırmasını sağlar. INTO taşmayı her işlemden sonra tek baytla denetler; TF hata ayıklayıcıların temelidir.",
  use: "İşletim sistemi çağrıları, taşma denetimi, hata ayıklayıcılarda kesme noktası ve adım adım çalıştırma.",
  intro: [
    {
      heading: "INT n, INTO ve IRET",
      paragraphs: [
        "INT n (n = 0–255) tip n kesmesini hemen oluşturur. INT 3 tek baytlık kodlanır; hata ayıklayıcılar bunu herhangi bir komutun yerine yazarak kesme noktası koyar.",
        "INTO (interrupt on overflow) yalnız OF = 1 iken tip 4 kesmesini oluşturur; OF = 0 ise hiçbir şey yapmaz. Bir aritmetik işlemden hemen sonra yazılır.",
      ],
      code: [
        "ADD AL, BL     ; işaretli toplama, OF güncellenir",
        "INTO           ; OF = 1 ise tip 4 yordamı, değilse devam",
      ],
    },
    {
      heading: "Tek adım (TF)",
      paragraphs: [
        "TF (trap flag) = 1 iken işlemci her komuttan sonra tip 1 kesmesi oluşturur. Yordam kesilen programın yazmaçlarını gösterip IRET ile döner; böylece program komut komut izlenir.",
        "8086'da TF'yi doğrudan değiştiren komut yoktur: bayraklar PUSHF ile yığına alınır, sözcüğe OR 0100h uygulanır ve POPF ile geri yüklenir. Kesmeye girerken TF temizlendiği için tek adım yordamı kendisi adım adım çalışmaz.",
      ],
      code: [
        "PUSHF",
        "POP AX",
        "OR AX, 0100h   ; TF biti",
        "PUSH AX",
        "POPF           ; artık her komuttan sonra tip 1",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "AL = 7Fh değerine 1 ekleniyor. Ardından INTO ne yapar? 0FFh ile başlasaydın ne değişirdi? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV WORD [0010h], tasma",
      "MOV WORD [0012h], 0",
      "MOV AL, 7Fh",
      "ADD AL, 1",
      "INTO",
      "JMP son",
      "tasma:",
      "MOV BL, 0FFh",
      "IRET",
      "son:",
    ],
    init: { AL: 0, BL: 0 },
    show: ["AL", "BL", "OF", "SP"],
    format: "hex",
    assumption:
      "CS = 0 ve kod etiketinin değeri komut sırasıdır (eğitim modeli).",
    notes: [
      "Başlangıç.",
      "Tip 4 girdisi (4 × 4 = 10h): IP = tasma.",
      "CS = 0.",
      "AL = 7Fh (+127).",
      "7Fh + 1 = 80h: işaretli +128 sığmaz → OF = 1.",
      "INTO: OF = 1 → tip 4 kesmesi; SP 6 azalır.",
      "Yordam: BL = FFh (taşma işareti).",
      "IRET: INTO'dan sonraki satıra dönülür, SP yeniden FFFEh.",
      "JMP son.",
    ],
    expect: { AL: 0x80, BL: 0xff, OF: 1, SP: 0xfffe },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "İlk toplam 80h. İşaretli 127 + 1 taşar, OF = 1 ve INTO tip 4 kesmesini ister. İkinci toplam 00h. CF = 1 ama −1 + 1 sığar, OF = 0. INTO normal akışı sürdürür. Tanımsız vektöre geçişi laboratuvar durdurur.",
      ],
    },
    {
      heading: "Denetleyicinin sınırı",
      paragraphs: [
        "TF = 1 yapıldığında bu uygulamanın denetleyicisi tek adım kesmesini çalıştırmaz; bunu bir iletiyle bildirir. Tek adımın etkisi bu derste yalnız anlatılır.",
        "Tabloda yordamı olmayan bir tipe INT yapılırsa denetleyici durur. Gerçek bir PC'de tablonun o girdisinde BIOS ya da DOS'un koyduğu bir adres bulunabilir; burada yoktur (bkz. Eğitim ortamının hizmetleri).",
      ],
    },
  ],
  terms: [
    {
      tr: "Yazılım kesmesi",
      en: "software interrupt (INT n)",
      meaning: "Program içinden oluşturulan kesme.",
    },
    {
      tr: "Taşmada kesme",
      en: "interrupt on overflow (INTO)",
      meaning: "OF = 1 ise tip 4 kesmesi.",
    },
    {
      tr: "Tuzak bayrağı",
      en: "trap flag (TF)",
      meaning: "1 iken her komuttan sonra tip 1 kesmesi; tek adım.",
    },
    {
      tr: "Kesme noktası",
      en: "breakpoint",
      meaning: "Hata ayıklayıcının programı durdurduğu yer; INT 3 ile.",
    },
  ],
  mistakes: [
    {
      mistake: "INTO'yu işlemden önce yazmak",
      why: "Denetimin işlemi koruduğu sanılır.",
      fix: "INTO o anki OF'ye bakar: işlemden sonra yaz.",
    },
    {
      mistake: "INT işlenenine tablo adresini yazmak",
      why: "INT 84h ile INT 21h karıştırılır.",
      fix: "İşlenen tiptir; adres tip × 4.",
    },
    {
      mistake: "INTO'nun CF'ye baktığını sanmak",
      why: "Taşma ve elde karıştırılır.",
      fix: "INTO işaretli taşmaya (OF) bakar.",
    },
  ],
  realWorld: [
    "DOS programları INT 21h ile dosya açar, ekrana yazar ve programı sonlandırır; istenen hizmet AH yazmacındaki numarayla seçilir.",
  ],
  exercises: [INT_EASY, INT_MEDIUM, INT_HARD],
  sources: [INT_TEXT, IRET_TEXT, INT_FORM],
};

// ---------------------------------------------------------------------------
// Ders 3: IN, OUT ve portlar
// ---------------------------------------------------------------------------

const IO_EASY = generator("port-kolay", 1, "Kolay", [
  {
    name: "geçerli biçim",
    make(r, first) {
      const big = first ? 0x3f8 : pick(r, [0x3f8, 0x2f8, 0x378, 0x1f0, 0x300]);
      const small = first ? 0x60 : int(r, 0x20, 0xff);
      const valid = pick(r, [
        `IN AL, ${h2(small)}`,
        "IN AX, DX",
        `OUT ${h2(small)}, AL`,
        "OUT DX, AX",
      ]);
      const v = first ? "IN AL, DX" : valid;
      return {
        kind: "choice",
        title: "Geçerli giriş/çıkış komutu",
        prompt: "Hangisi 8086'da geçerli bir giriş/çıkış komutudur?",
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Komut",
            v,
            [
              {
                text: `IN AL, ${h4(big)}`,
                why: "Anlık port numarası bir bayttır (0–255). Büyük port DX ile verilir.",
              },
              {
                text: `IN BL, ${h2(small)}`,
                why: "Veri yalnız AL (bayt) ya da AX (sözcük) olabilir.",
              },
              {
                text: "OUT DX, BX",
                why: "Çıkış verisi de yalnız AL ya da AX'ten gelir.",
              },
              {
                text: "IN AL, CX",
                why: "Değişken port yalnız DX ile verilir.",
              },
            ].slice(0, 3),
          ),
        ],
        hints: [
          "Veri yazmacı her zaman biriktiricidir (AL ya da AX).",
          "Port ya anlık bayt ya DX.",
        ],
        solution: [`${v}. Kurallar: veri AL/AX; port 0–255 anlık ya da DX.`],
      };
    },
  },
  {
    name: "port aralığı",
    make(r, first) {
      const qs = [
        {
          q: "Anlık işlenenle (IN AL, n) hangi portlara erişilir?",
          a: "0–255",
          w: [
            ["0–65535", "Bu DX ile mümkündür."],
            ["0–15", "Anlık port bir bayttır."],
            ["0–1023", "Bu kesme tablosunun bayt aralığıdır."],
          ],
        },
        {
          q: "DX ile hangi portlara erişilir?",
          a: "0–65535",
          w: [
            ["0–255", "Bu anlık bayt sınırıdır."],
            ["0–1 MB", "Bu bellek aralığıdır; G/Ç ayrı bir adres alanıdır."],
            ["Yalnız 256 ve üstü", "DX 0–255 için de kullanılabilir."],
          ],
        },
        {
          q: "Port adresleri ile bellek adresleri arasındaki ilişki nedir?",
          a: "Ayrı adres alanlarıdır; port 60h ile bellek [60h] farklıdır",
          w: [
            [
              "Aynıdır",
              "8086'nın G/Ç alanı bellekten ayrıdır; IN/OUT bu alanı kullanır.",
            ],
            [
              "Portlar belleğin ilk 64 kilobaytıdır",
              "Portlar bellekte değildir.",
            ],
            [
              "Portlara MOV ile erişilir",
              "Ayrı G/Ç alanına yalnız IN ve OUT erişir.",
            ],
          ],
        },
      ];
      const q = choose(r, first, qs);
      return {
        kind: "choice",
        title: "G/Ç adres alanı",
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
          "Anlık port bir bayt, DX bir sözcük.",
          "IN ve OUT ayrı bir adres alanına erişir.",
        ],
        solution: [q.a],
      };
    },
  },
  {
    name: "veri genişliği",
    make(r, first) {
      const p = first ? 0x40 : int(r, 0x20, 0xff);
      const word = first ? false : r() < 0.5;
      const ins = word ? `IN AX, ${h2(p)}` : `IN AL, ${h2(p)}`;
      return {
        kind: "choice",
        title: "Kaç bayt okunur?",
        prompt: `${ins} komutu porttan kaç bayt okur ve nereye yazar?`,
        code: [],
        questions: [
          mcq(r, "a", "Cevap", word ? "2 bayt, AX'e" : "1 bayt, AL'ye", [
            word
              ? {
                  text: "1 bayt, AL'ye",
                  why: "Hedef AX olduğu için sözcük okunur.",
                }
              : {
                  text: "2 bayt, AX'e",
                  why: "Hedef AL olduğu için bayt okunur.",
                },
            {
              text: `${h2(p)} bayt`,
              why: "İşlenen port numarasıdır, uzunluk değil.",
            },
            { text: "1 bayt, belleğe", why: "IN veriyi biriktiriciye yazar." },
          ]),
        ],
        hints: ["Genişliği hedef yazmaç belirler.", "AL bayt, AX sözcük."],
        solution: [word ? "AX sözcüktür: 2 bayt." : "AL bayttır: 1 bayt."],
      };
    },
  },
]);

const IO_MEDIUM = generator("port-orta", 1, "Orta", [
  {
    name: "oku, değiştir, yaz",
    make(r, first) {
      const v = first ? 0x30 : int(r, 0, 0xff);
      const m = first ? 0x03 : pick(r, [0x01, 0x02, 0x03, 0x80, 0x0c]);
      const op = first ? "OR" : pick(r, ["OR", "AND"]);
      const mask = op === "AND" ? ~m & 0xff : m;
      const code = ["IN AL, 61h", `${op} AL, ${h2(mask)}`, "OUT 61h, AL"];
      const init: Init = { "p:61h": v };
      const out = op === "OR" ? v | mask : v & mask;
      return {
        kind: "predict",
        title: "Port bitlerini değiştir",
        prompt: `Sanal port 61h okunduğunda ${h2(v)} verir. Kod bittiğinde porta yazılan değer (onaltılık) kaç?`,
        code,
        init,
        fields: labeled(fields(code, init, ["o:61h"], () => "hex")),
        traps: [
          {
            values: { "o:61h": v },
            message: `${op} AL'yi değiştirir; OUT değişmiş AL'yi yazar.`,
          },
        ],
        hints: [
          `${op} ${h2(mask)} hangi bitleri ${op === "OR" ? "1 yapar" : "0 yapar"}?`,
          "OUT AL'nin son değerini yazar.",
        ],
        solution: [`${h2(v)} ${op} ${h2(mask)} = ${h2(out)}.`],
      };
    },
  },
  {
    name: "DX ile port",
    make(r, first) {
      const port = first ? 0x3f8 : pick(r, [0x3f8, 0x2f8, 0x378, 0x300]);
      const v = first ? 0x41 : int(r, 0x30, 0x7a);
      const code = [`MOV DX, ${h4(port)}`, "IN AL, DX", "INC AL", "OUT DX, AL"];
      const key = `o:${port.toString(16)}h`;
      const init: Init = { [`p:${port.toString(16)}h`]: v };
      return {
        kind: "predict",
        title: "Büyük port numarası",
        prompt: `Sanal port ${h4(port)} okunduğunda ${h2(v)} verir. AL ve porta yazılan değer (onaltılık) kaç?`,
        code,
        init,
        fields: labeled(fields(code, init, ["AL", key], () => "hex")),
        traps: [],
        hints: ["IN AL, DX: port numarası DX'te.", "INC AL bir artırır."],
        solution: [`AL = ${h2(v)} + 1 = ${h2(v + 1)}; OUT aynı porta yazar.`],
      };
    },
  },
  {
    name: "durum bekle",
    make(r, first) {
      const zeros = first ? 2 : int(r, 1, 4);
      const bit = first ? 1 : pick(r, [1, 2, 0x20, 0x80]);
      const vals = [...Array(zeros).fill(0), bit];
      const init: Init = Object.fromEntries(
        vals.map((v, i) => [`p:64h#${i}`, v]),
      );
      const code = [
        "MOV CX, 0",
        "bekle:",
        "INC CX",
        "IN AL, 64h",
        `TEST AL, ${h2(bit)}`,
        "JZ bekle",
      ];
      return {
        kind: "predict",
        title: "Hazır bitini bekle (yoklama)",
        prompt: `Sanal port 64h sırayla ${vals.map(h2).join(", ")} verir (sonra son değeri tekrarlar). Döngüden çıkınca CX (onluk) kaç olur?`,
        code,
        init,
        fields: fields(code, init, ["CX"]),
        traps: [
          {
            values: { CX: zeros },
            message:
              "CX okumadan önce artar; hazır değeri okunduğu tur da sayılır.",
          },
        ],
        hints: ["Her tur bir okuma yapar.", "Bit 1 olunca JZ atlamaz."],
        solution: [
          `${zeros} tur bit 0, ${zeros + 1}. turda bit 1: CX = ${zeros + 1}.`,
        ],
      };
    },
  },
]);

const IO_HARD = generator("port-zor", 1, "Zor", [
  {
    name: "biti kur",
    make(r, first) {
      const v0 = first ? 0x30 : int(r, 0, 0xff);
      const m = first ? 0x03 : pick(r, [0x01, 0x02, 0x03, 0x10, 0x80]);
      const vs = [...new Set([v0, 0, 0xff, 0x5a])];
      return {
        kind: "write",
        title: "Porttaki bitleri aç",
        prompt: `Port 61h'deki ${h2(m)} maskesinin bitlerini 1 yap, öteki bitleri koru. Boş iki satırı yaz (oku ve yaz).`,
        init: { "p:61h": v0 },
        code: ["", `OR AL, ${h2(m)}`, ""],
        blanks: [0, 2],
        answer: ["IN AL, 61h", "OUT 61h, AL"],
        allowed: ["IN", "OUT", "MOV", "OR"],
        tests: vs.map((v) => ({
          init: { "p:61h": v },
          expect: { "o:61h": v | m, "on:61h": 1 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^OUT/.test(t[0] ?? ""))
            return "Önce portun şimdiki değeri okunmalı; yoksa öteki bitler kaybolur.";
          if (t[1] === "OUT AL, 61H")
            return "OUT komutunda önce port, sonra veri yazılır.";
          if (t[0] === "IN 61H, AL")
            return "IN komutunda önce hedef yazmaç (AL), sonra port yazılır.";
          if (/^MOV/.test(t[0] ?? ""))
            return "MOV belleğe erişir; portlar ayrı bir adres alanındadır.";
          return null;
        },
        hints: [
          "Önce portu AL'ye oku.",
          "Sonra değişmiş AL'yi aynı porta yaz.",
        ],
        solution: [
          "IN AL, 61h",
          "OUT 61h, AL",
          "Oku–değiştir–yaz: öteki bitler korunur.",
        ],
      };
    },
  },
  {
    name: "büyük port",
    make(r, first) {
      const port = first ? 0x3f8 : pick(r, [0x3f8, 0x2f8, 0x378, 0x300, 0x1f0]);
      const c0 = first ? 0x41 : int(r, 0x30, 0x7a);
      const ph = h4(port);
      const key = `o:${port.toString(16)}h`;
      return {
        kind: "write",
        title: "255'ten büyük porta yaz",
        prompt: `AL'deki karakteri ${ph} portuna gönder. Boş iki satırı yaz.`,
        init: { AL: c0 },
        code: ["", ""],
        blanks: [0, 1],
        answer: [`MOV DX, ${ph}`, "OUT DX, AL"],
        allowed: ["MOV", "OUT", "IN"],
        tests: [c0, 0x5a, 0x30].map((c) => ({
          init: { AL: c },
          expect: { [key]: c },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^OUT 0*[0-9A-F]{3,}H?, AL$/.test(l)))
            return "Anlık port en çok 255 (0FFh) olabilir; büyük port DX ile verilir.";
          if (t[0] === "OUT DX, AL")
            return "DX önce port numarasıyla yüklenmeli.";
          if (/^MOV D[LH]/.test(t[0] ?? ""))
            return "Port 16 bittir; DX'in tamamını yükle.";
          return null;
        },
        hints: [
          "Anlık port 0–255; bu port büyük.",
          "Port numarasını DX'e yükle, sonra OUT DX, AL.",
        ],
        solution: [`MOV DX, ${ph}`, "OUT DX, AL"],
      };
    },
  },
  {
    name: "hazır olunca oku",
    make(r, first) {
      const z0 = first ? 2 : int(r, 1, 3);
      const d0 = first ? 0x4b : int(r, 0x30, 0x7a);
      const mk = (z: number, d: number): Init => ({
        ...Object.fromEntries(
          [...[0x80, 0x02, 0x82].slice(0, z), 0x81].map((v, i) => [
            `p:64h#${i}`,
            v,
          ]),
        ),
        "p:60h": d,
      });
      return {
        kind: "write",
        title: "Yoklama döngüsü",
        prompt:
          "Port 64h'nin bit 0'ı 1 olana kadar bekle (öteki bitler başka durumları gösterir), sonra port 60h'den veriyi AL'ye oku. CX kaç kez sorulduğunu sayar. Döngünün iki boş satırını yaz (durum biti sınaması ve geri dönüş).",
        init: mk(z0, d0),
        code: [
          "MOV CX, 0",
          "bekle:",
          "INC CX",
          "IN AL, 64h",
          "",
          "",
          "IN AL, 60h",
        ],
        blanks: [4, 5],
        answer: ["TEST AL, 1", "JZ bekle"],
        allowed: [
          "TEST",
          "AND",
          "CMP",
          "JZ",
          "JE",
          "JNZ",
          "JNE",
          "SHR",
          "JNC",
          "JC",
          "OR",
        ],
        tests: [
          [z0, d0],
          [0, 0x31],
          [3, 0x7a],
        ].map(([z, d]) => ({
          init: mk(z as number, d as number),
          expect: { AL: d as number, CX: (z as number) + 1 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^J(NZ|NE) /.test(t[1] ?? ""))
            return "Bit 1 olana kadar beklemek istiyoruz: bit 0 iken geri dön.";
          if (/^TEST AL, (?!1$|01H$)/.test(t[0] ?? ""))
            return "Yalnız bit 0 sınanmalı: maske 1.";
          return null;
        },
        hints: [
          "Bit 0'ı TEST ile sına.",
          "Sıfırsa (henüz hazır değil) bekle etiketine dön.",
        ],
        solution: [
          "TEST AL, 1",
          "JZ bekle",
          "Bu yoklama (polling) yöntemidir. Gerçek donanımda kesme kullanmak işlemciyi boşta bekletmez.",
        ],
      };
    },
  },
]);

export const L_PORT: LessonContent = {
  id: "asm8086.a16-port",
  topic: "asm8086.A16.giris-cikis",
  why: "Klavye, seri port, yazıcı ve zamanlayıcı gibi aygıtlar bellek gibi değil, port denen ayrı adreslerle konuşur. Bir sürücü ya da gömülü program bu portlardan durum okuyup komut yazar.",
  use: "Aygıt sürücüleri, gömülü sistemler, BIOS, eski PC'lerde hoparlör ve seri port denetimi.",
  intro: [
    {
      heading: "Ayrı bir adres alanı",
      paragraphs: [
        "8086'nın bellekten ayrı bir giriş/çıkış (G/Ç, input/output) adres alanı vardır: 65536 bayt port. Port 60h ile bellek [60h] farklı yerlerdir; portlara yalnız IN ve OUT erişir.",
        "IN akümülatör, port: porttan AL'ye (bayt) ya da AX'e (sözcük) okur. OUT port, akümülatör: AL ya da AX'i porta yazar. Veri yazmacı başka olamaz.",
        "Port numarası ya anlık bayt (0–255) ya da DX'tir (0–65535). 255'ten büyük port önce DX'e yüklenir.",
      ],
      table: {
        head: ["Biçim", "Geçerli mi", "Neden"],
        rows: [
          ["IN AL, 60h", "Evet", "Bayt, anlık port"],
          ["IN AX, DX", "Evet", "Sözcük, DX ile port"],
          ["OUT 61h, AL", "Evet", "Önce port, sonra veri"],
          ["IN AL, 3F8h", "Hayır", "Anlık port 255'i aşamaz"],
          ["IN BL, 60h", "Hayır", "Veri yalnız AL ya da AX"],
          ["OUT DX, BX", "Hayır", "Veri yalnız AL ya da AX"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "03F8h portundan tek bayt okunacak. Neden doğrudan sabit port biçimi yetmez? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "IN AL, 61h",
      "OR AL, 03h",
      "OUT 61h, AL",
      "MOV DX, 03F8h",
      "MOV AL, 41h",
      "OUT DX, AL",
    ],
    init: { "p:61h": 0x30, AL: 0, DX: 0 },
    show: ["AL", "DX", "o:61h", "o:3f8h"],
    format: "hex",
    assumption:
      "Portlar sanaldır: 61h okunduğunda 30h verir. Yazılan değerler yalnız kaydedilir; gerçek aygıta gitmez.",
    notes: [
      "Başlangıç.",
      "IN AL, 61h: AL = 30h (sanal portun başlangıç değeri).",
      "OR AL, 03h: bit 0 ve 1 açıldı, AL = 33h.",
      "OUT 61h, AL: porta 33h yazıldı.",
      "DX = 03F8h: 255'ten büyük port.",
      "AL = 41h ('A').",
      "OUT DX, AL: port 03F8h'ye 41h yazıldı.",
    ],
    expect: { AL: 0x41, DX: 0x3f8, "o:61h": 0x33, "o:3f8h": 0x41 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Komut içindeki port numarası 8 bittir, en çok 0FFh olur. 03F8h için önce DX’e port numarası konur. IN AL, DX bir bayt alır. PraxByte sanal port kullanır, bilgisayarın seri aygıtına bağlanmaz.",
      ],
    },
    {
      heading: "Sanal portlar: bu uygulamada ne olur?",
      paragraphs: [
        "Bu uygulamanın denetleyicisi gerçek donanıma erişmez. IN, sorunun başlangıç verisinde verilen değerleri sırayla okur (sonra son değeri tekrarlar); değer verilmemiş porttan okuma hata verir. OUT yazılanları yalnız kaydeder. Port numaralarının gerçek PC'deki anlamı (ör. 61h, 3F8h) yalnız örnek amaçlıdır.",
        "Gerçek bir sistemde bir portun her okunuşu aygıtın o anki durumunu verir; aynı porttan iki okuma farklı sonuç verebilir. Yoklama (polling) bu yüzden döngüyle yapılır.",
      ],
    },
    {
      heading: "Yoklama ya da kesme",
      paragraphs: [
        "Yoklamada işlemci durum bitini döngüde okur ve bekler. Kesmede aygıt hazır olunca INTR hattıyla haber verir; işlemci o sırada başka iş yapar. Kesme yordamı aygıta isteğini kaldırmasını bir OUT ile bildirir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Port",
      en: "I/O port",
      meaning: "Aygıtın G/Ç adres alanındaki adresi.",
    },
    {
      tr: "Biriktirici",
      en: "accumulator",
      meaning: "AL ya da AX; IN/OUT verisi yalnız bunlarla taşınır.",
    },
    {
      tr: "Yoklama",
      en: "polling",
      meaning: "Durum bitini döngüde okuyup bekleme.",
    },
    {
      tr: "Oku–değiştir–yaz",
      en: "read-modify-write",
      meaning: "Öteki bitleri koruyarak birkaç biti değiştirme.",
    },
  ],
  mistakes: [
    {
      mistake: "IN AL, 3F8h yazmak",
      why: "Port numarası bellek adresi gibi sanılır.",
      fix: "255'ten büyük port için MOV DX, 3F8h ve IN AL, DX.",
    },
    {
      mistake: "OUT AL, 61h yazmak",
      why: "MOV sırası (hedef, kaynak) karıştırılır.",
      fix: "OUT port, veri: OUT 61h, AL.",
    },
    {
      mistake: "Portu okumadan yazmak",
      why: "Yalnız bir biti değiştirmek istenirken öteki bitler silinir.",
      fix: "Oku, maskeyle değiştir, yaz.",
    },
  ],
  realWorld: [
    "IBM PC uyumlularında klavye denetleyicisi 60h ve 64h portlarını kullanır; 64h'nin durum biti verinin hazır olduğunu gösterir. Bu bilgi PC donanımına aittir, Intel 8086 belgesinde yoktur; burada yalnız örnek amaçlı.",
  ],
  exercises: [IO_EASY, IO_MEDIUM, IO_HARD],
  sources: [IO_TEXT, IO_FORM],
};

// ---------------------------------------------------------------------------
// Ders 4: Eğitim ortamının hizmetleri
// ---------------------------------------------------------------------------

const SVC_EASY = generator("hizmet-kolay", 1, "Kolay", [
  {
    name: "işlemci mi ortam mı",
    make(r, first) {
      const items = [
        { t: "ADD AX, BX iki sayıyı toplar", a: "İşlemci komutu" },
        { t: "IN AL, 60h porttan bir bayt okur", a: "İşlemci komutu" },
        { t: "AH = 09h iken INT 21h ekrana metin yazar", a: "DOS hizmeti" },
        {
          t: "AH = 0Eh iken INT 10h ekrana bir karakter yazar",
          a: "BIOS hizmeti",
        },
        { t: "AH = 4Ch iken INT 21h programı bitirir", a: "DOS hizmeti" },
        { t: "INT 60h tablodaki tip 60h yordamına gider", a: "İşlemci komutu" },
      ];
      const it = choose(r, first, items);
      const why: Record<string, string> = {
        "İşlemci komutu":
          "Bu davranış Intel 8086 komut tanımında vardır; her 8086'da aynıdır.",
        "DOS hizmeti":
          "İşlemci yalnız INT 21h ile tablodaki yordama gider; ne yapılacağını DOS'un yordamı belirler.",
        "BIOS hizmeti":
          "INT 10h yordamını PC'nin BIOS'u sağlar; işlemci yalnız tabloya bakar.",
        "PraxByte hizmeti":
          "PraxByte'ın denetleyicisinde DOS, BIOS ya da kendi hizmet kesmesi yoktur.",
      };
      return {
        kind: "choice",
        title: "Davranışı kim tanımlar?",
        prompt: `"${it.t}". Bu davranışı kim tanımlar?`,
        code: [],
        questions: [
          mcq(
            r,
            "a",
            "Kaynak",
            it.a,
            Object.keys(why)
              .filter((k) => k !== it.a)
              .map((k) => ({ text: k, why: why[k] as string })),
          ),
        ],
        hints: [
          "İşlemci INT ile yalnız tablodaki adrese gider.",
          "AH'deki hizmet numarası bir ortamın kuralıdır, işlemcinin değil.",
        ],
        solution: [`${it.a}. ${why[it.a]}`],
      };
    },
  },
  {
    name: "burada çalışır mı",
    make(r, first) {
      const n = first ? 0x21 : pick(r, [0x21, 0x10, 0x16, 0x1a]);
      return {
        kind: "choice",
        title: "PraxByte'ta DOS çağrısı",
        prompt: `Bu uygulamanın denetleyicisinde tablo boşken INT ${h2(n)} yazılırsa ne olur?`,
        code: [`INT ${h2(n)}`],
        questions: [
          mcq(
            r,
            "a",
            "Sonuç",
            "Denetleyici durur: tabloda bu tip için yordam yok",
            [
              {
                text: "Ekrana metin yazılır",
                why: "Bu DOS ya da BIOS'un işidir; burada ikisi de yok.",
              },
              {
                text: "Bilgisayarın gerçek BIOS'u çağrılır",
                why: "Denetleyici gerçek donanıma ve BIOS'a hiç erişmez.",
              },
              {
                text: "Komut yok sayılır",
                why: "Gerçek 8086 tablodaki adrese gider; boş girdi gizlenmez, hata olarak bildirilir.",
              },
            ],
          ),
        ],
        hints: ["INT tablodaki adrese gider.", "Tabloyu kim doldurdu?"],
        solution: [
          "Gerçek PC'de bu girdiyi BIOS ya da DOS doldurur. PraxByte'ta tabloyu yalnız senin kodun doldurur.",
        ],
      };
    },
  },
  {
    name: "hizmet numarası",
    make(r, first) {
      const qs = [
        {
          q: "DOS'ta INT 21h hizmetinin numarası hangi yazmaçta verilir?",
          a: "AH",
          w: [
            ["AL", "AL çoğu hizmette bir parametre taşır."],
            [
              "Komutun işleneninde",
              "İşlenen kesme tipidir (21h); hizmeti yordam AH'den okur.",
            ],
            ["CX", "CX bazı hizmetlerde sayı taşır."],
          ],
        },
        {
          q: "Hizmet numarasını AH'de vermek kimin kuralıdır?",
          a: "Yordamı yazanın (ör. DOS)",
          w: [
            ["İşlemcinin", "8086 INT n komutunda AH'ye bakmaz."],
            ["Çeviricinin (NASM)", "NASM yalnız komutu kodlar."],
            ["Intel'in", "Intel belgesi yalnız tipi ve tabloyu tanımlar."],
          ],
        },
      ];
      const q = choose(r, first, qs);
      return {
        kind: "choice",
        title: "Hizmet çağrısı kuralı",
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
          "INT n yalnız tipi taşır.",
          "Yordam birden çok hizmeti bir yazmaçla ayırt eder.",
        ],
        solution: [q.a],
      };
    },
  },
]);

const SVC_MEDIUM = generator("hizmet-orta", 1, "Orta", [
  {
    name: "kendi hizmetim",
    make(r, first) {
      const n = first ? 0x70 : userType(r);
      const calls = first
        ? [1, 1, 2]
        : [...Array(int(r, 2, 4))].map(() => int(r, 1, 2));
      const code = [
        `MOV WORD [${vec(n)}], hizmet`,
        `MOV WORD [${vecHi(n)}], 0`,
        "MOV BX, 0",
        ...calls.flatMap((c) => [`MOV AH, ${c}`, `INT ${h2(n)}`]),
        "JMP son",
        "hizmet:",
        "CMP AH, 1",
        "JNE iki",
        "INC BX",
        "IRET",
        "iki:",
        "ADD BX, 10",
        "IRET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Hizmet yordamı",
        prompt:
          "Hizmet 1 BX'i 1 artırır, hizmet 2 10 ekler. Kod bittiğinde BX (onluk) kaç olur?",
        code,
        fields: fields(code, {}, ["BX"]),
        traps: [],
        hints: [
          "Her MOV AH, … ve INT bir çağrıdır.",
          "Çağrıları sırayla topla.",
        ],
        solution: [
          `${calls.map((c) => (c === 1 ? "+1" : "+10")).join(" ")} = ${calls.reduce((s, c) => s + (c === 1 ? 1 : 10), 0)}.`,
        ],
      };
    },
  },
  {
    name: "parametreli hizmet",
    make(r, first) {
      const n = first ? 0x71 : userType(r);
      const ch = first ? 0x41 : int(r, 0x41, 0x5a);
      const code = [
        `MOV WORD [${vec(n)}], yaz`,
        `MOV WORD [${vecHi(n)}], 0`,
        `MOV AL, '${String.fromCharCode(ch)}'`,
        `INT ${h2(n)}`,
        `MOV AL, '${String.fromCharCode(ch + 1 > 0x5a ? 0x41 : ch + 1)}'`,
        `INT ${h2(n)}`,
        "JMP son",
        "yaz:",
        "OUT 0E9h, AL",
        "IRET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Ekrana yazma hizmeti (sanal)",
        prompt:
          "Yordam AL'yi sanal 'ekran' portu E9h'ye yazar. Porta kaç değer yazıldı ve son değer (onaltılık) ne?",
        code,
        fields: labeled(
          fields(code, {}, ["on:0e9h", "o:0e9h"], (k) =>
            k.startsWith("on") ? "dec" : "hex",
          ),
        ),
        traps: [],
        hints: ["Her INT bir OUT yapar.", "Son yazılan ikinci karakterdir."],
        solution: traceText(code, {}, ["AL"]),
      };
    },
  },
  {
    name: "korunan yazmaç",
    make(r, first) {
      const n = first ? 0x72 : userType(r);
      const x = first ? 7 : int(r, 2, 50);
      const code = [
        `MOV WORD [${vec(n)}], hizmet`,
        `MOV WORD [${vecHi(n)}], 0`,
        `MOV CX, ${x}`,
        `INT ${h2(n)}`,
        "JMP son",
        "hizmet:",
        "PUSH CX",
        "MOV CX, 0",
        "INC CX",
        "MOV DX, CX",
        "POP CX",
        "IRET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Hizmet yazmacı bozar mı?",
        prompt: "Kod bittiğinde CX ve DX (onluk) kaç olur?",
        code,
        fields: fields(code, {}, ["CX", "DX"]),
        traps: [
          {
            values: { CX: 1 },
            message: "Yordam CX'i yığına saklayıp IRET'ten önce geri aldı.",
          },
        ],
        hints: ["PUSH CX ve POP CX arasında CX değişir.", "DX geri alınmaz."],
        solution: traceText(code, {}, ["CX", "DX"]),
      };
    },
  },
]);

const SVC_HARD = generator("hizmet-zor", 1, "Zor", [
  {
    name: "hizmeti seç",
    make(r, first) {
      const n = first ? 0x70 : userType(r);
      const want = first ? 2 : int(r, 1, 2);
      const b0 = first ? 5 : int(r, 1, 40);
      const code = [
        `MOV WORD [${vec(n)}], hizmet`,
        `MOV WORD [${vecHi(n)}], 0`,
        "",
        "",
        "JMP son",
        "hizmet:",
        "CMP AH, 1",
        "JE bir",
        "CMP AH, 2",
        "JE iki",
        "IRET",
        "bir:",
        "INC BX",
        "IRET",
        "iki:",
        "ADD BX, 10",
        "IRET",
        "son:",
      ];
      return {
        kind: "write",
        title: "Hizmeti çağır",
        prompt: `Tip ${h2(n)} hizmet yordamında hizmet 1 BX'i 1 artırır, hizmet 2 10 ekler, başka numara hiçbir şey yapmaz. BX'e ${want === 1 ? "1 eklemek" : "10 eklemek"} için hizmeti çağıran iki satırı yaz.`,
        init: { BX: b0 },
        code,
        blanks: [2, 3],
        answer: [`MOV AH, ${want}`, `INT ${h2(n)}`],
        allowed: ["MOV", "INT", "CALL"],
        tests: [b0, 0, 100].map((b) => ({
          init: { BX: b },
          expect: { BX: b + (want === 1 ? 1 : 10), SP: 0xfffe },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === `INT ${h2(n)}`.toUpperCase())
            return "Hizmet numarası çağrıdan ÖNCE AH'ye konmalı; yordam AH'yi girişte okur.";
          if (/^MOV AL/.test(t[0] ?? "")) return "Yordam AH'ye bakıyor.";
          if (/^CALL/.test(t[1] ?? ""))
            return "Yordam IRET ile bitiyor; kesme olarak çağrılmalı.";
          return null;
        },
        hints: [
          "Yordam hizmet numarasını AH'den okur.",
          "Sonra kesmeyi oluştur.",
        ],
        solution: [
          `MOV AH, ${want}`,
          `INT ${h2(n)}`,
          "DOS'un INT 21h hizmetleri de aynı düzendedir: numara AH'de, çağrı INT ile.",
        ],
      };
    },
  },
  {
    name: "hizmeti kur",
    make(r, first) {
      const n = first ? 0x75 : userType(r);
      const c0 = first ? 0x48 : int(r, 0x41, 0x5a);
      const code = [
        "",
        "",
        `INT ${h2(n)}`,
        "JMP son",
        "yaz:",
        "OUT 0E9h, AL",
        "IRET",
        "son:",
      ];
      return {
        kind: "write",
        title: "Kendi ekran hizmetini kaydet",
        prompt: `"yaz" yordamı AL'yi sanal ekran portuna gönderiyor. INT ${h2(n)} bu yordamı çağırsın: tabloyu dolduran iki satırı yaz.`,
        init: { AL: c0 },
        code,
        blanks: [0, 1],
        answer: [`MOV WORD [${vec(n)}], yaz`, `MOV WORD [${vecHi(n)}], 0`],
        allowed: ["MOV"],
        tests: [c0, 0x5a].map((c) => ({
          init: { AL: c },
          expect: { "o:0e9h": c, SP: 0xfffe },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l)).join(" | ");
          if (!t.includes((n * 4).toString(16).toUpperCase()))
            return "Girdi adresi tip × 4'tür.";
          if (!/WORD/.test(t))
            return "Bellek işleneninin boyutunu WORD ile belirt.";
          return null;
        },
        hints: [`${h2(n)} × 4 = ?`, "IP sözcüğü etiket, CS sözcüğü 0."],
        solution: [`MOV WORD [${vec(n)}], yaz`, `MOV WORD [${vecHi(n)}], 0`],
      };
    },
  },
  {
    name: "dağıtıcıyı tamamla",
    make(r, first) {
      const n = first ? 0x76 : userType(r);
      const k = first ? 2 : int(r, 2, 3);
      const code = [
        `MOV WORD [${vec(n)}], hizmet`,
        `MOV WORD [${vecHi(n)}], 0`,
        `INT ${h2(n)}`,
        "JMP son",
        "hizmet:",
        "",
        "",
        "MOV DX, 0",
        "IRET",
        "ozel:",
        "MOV DX, 1",
        "IRET",
        "son:",
      ];
      return {
        kind: "write",
        title: "Hizmet numarasına göre dallan",
        prompt: `Yordam AH = ${k} ise "ozel" yoluna gitsin (DX = 1), başka her numarada DX = 0 olsun. Boş iki satırı yaz.`,
        init: { AH: k, DX: 9 },
        code,
        blanks: [5, 6],
        answer: [`CMP AH, ${k}`, "JE ozel"],
        allowed: ["CMP", "JE", "JZ", "JNE", "JNZ", "SUB", "TEST", "MOV", "JMP"],
        tests: [k, 0, k + 1, 255].map((a) => ({
          init: { AH: a, DX: 9 },
          expect: { DX: a === k ? 1 : 0, SP: 0xfffe },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/^CMP AL/.test(t[0] ?? "")) return "Hizmet numarası AH'de.";
          if (/^JNE/.test(t[1] ?? ""))
            return "Eşitken 'ozel' yoluna gidilmeli; JNE ters koşuldur.";
          return null;
        },
        hints: [
          "AH'yi hizmet numarasıyla karşılaştır.",
          "Eşitse ozel etiketine atla.",
        ],
        solution: [`CMP AH, ${k}`, "JE ozel"],
      };
    },
  },
]);

export const L_HIZMET: LessonContent = {
  id: "asm8086.a16-hizmet",
  topic: "asm8086.A16.ortam-hizmetleri",
  why: "Assembly örneklerinin çoğu INT 21h gibi çağrılarla ekrana yazar. Bunlar 8086 komutu değil, DOS ya da BIOS'un tabloya koyduğu yordamlardır. İkisini ayırmayan öğrenci, ortam değişince (başka işletim sistemi, gömülü kart, bu uygulama) kodun neden çalışmadığını anlayamaz.",
  use: "Eski DOS programlarını okumak, gömülü sistemlerde kendi hizmet tablosunu kurmak, işletim sistemi çağrılarının (system call) mantığını anlamak.",
  intro: [
    {
      heading: "İşlemci komutu ile ortam hizmeti",
      paragraphs: [
        "İşlemci INT 21h komutunda yalnız şunu yapar: bayrakları, CS ve IP'yi saklar, tablonun 84h adresindeki yordama gider. Ekrana yazmak, dosya açmak ya da programı bitirmek o yordamın işidir; yordamı DOS yükler.",
        "Bu yüzden aynı INT 21h, DOS yüklü bir PC'de ekrana yazar; DOS olmayan bir kartta ya da bu uygulamada hiçbir şey yapamaz. Hizmet numarasının AH'de verilmesi de DOS'un kuralıdır, işlemcinin değil.",
      ],
      table: {
        head: ["Katman", "Örnek", "Tanımlayan"],
        rows: [
          ["İşlemci komutu", "MOV, ADD, IN, INT n", "Intel 8086 belgesi"],
          ["BIOS hizmeti", "INT 10h, INT 16h", "PC üreticisinin BIOS'u"],
          ["DOS hizmeti", "INT 21h, AH = 09h", "MS-DOS"],
          ["Bu uygulama", "Yok", "Tabloyu yalnız senin kodun doldurur"],
        ],
      },
    },
    {
      heading: "PraxByte'ta hizmet nasıl yazılır?",
      paragraphs: [
        "PraxByte'ın denetleyicisinde DOS, BIOS ya da gerçek ekran yoktur ve öyleymiş gibi davranmaz. Bir hizmet gerekiyorsa yordamı kendin yazar, tabloya kaydeder ve INT ile çağırırsın. Böylece işletim sistemlerinin hizmet çağrısını nasıl kurduğunu görürsün.",
        "Ekran yerine sanal bir port (ör. E9h) kullanılır: OUT ile yazılan değerler kaydedilir ve sınamalarda okunur.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Bir eğitim hizmeti AH = 2 için BX’e 10 ekliyor. BX = 7 iken aynı hizmet iki kez çağrılırsa ne olur? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV WORD [01C0h], hizmet",
      "MOV WORD [01C2h], 0",
      "MOV BX, 0",
      "MOV AH, 1",
      "INT 70h",
      "MOV AH, 2",
      "INT 70h",
      "JMP son",
      "hizmet:",
      "CMP AH, 1",
      "JNE iki",
      "INC BX",
      "IRET",
      "iki:",
      "ADD BX, 10",
      "IRET",
      "son:",
    ],
    init: { AX: 0, BX: 0 },
    show: ["AH", "BX", "SP"],
    format: "dec",
    assumption:
      "CS = 0 ve kod etiketinin değeri komut sırasıdır (eğitim modeli).",
    notes: [
      "Başlangıç.",
      "Tip 70h girdisi (70h × 4 = 01C0h): IP = hizmet.",
      "CS = 0.",
      "BX = 0.",
      "AH = 1: hizmet 1 seçildi.",
      "INT 70h: yordama geçildi.",
      "CMP AH, 1: eşit.",
      "JNE atlamaz.",
      "INC BX: BX = 1.",
      "IRET: çağrıdan sonraki satıra dönüldü.",
      "AH = 2: hizmet 2.",
      "INT 70h.",
      "CMP AH, 1: eşit değil.",
      "JNE iki: atlandı.",
      "ADD BX, 10: BX = 11.",
      "IRET.",
      "JMP son.",
    ],
    expect: { BX: 11, AH: 2, SP: 0xfffe },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Her çağrıdan önce hizmet numarasını 2 yap. İlk dönüşte 17, ikinci dönüşte 27 okunur. Bu davranışı dersteki yordam tanımlar. INT komutunun kendisi toplama yapmaz.",
      ],
    },
    {
      heading: "Neden DOS taklidi yok?",
      paragraphs: [
        "INT 21h'yi taklit etmek, öğrenciye işlemcinin ekrana yazabildiği izlenimini verirdi ve DOS'un yüzlerce hizmetinden yalnız birkaçı doğru taklit edilebilirdi. Bu uygulama yalnız Intel'in tanımladığı davranışı denetler.",
        "Gerçek DOS ortamında denemek isteyen öğrenci için DOSBox gibi bir öykünücü ayrı bir araçtır; bu derslerin parçası değildir.",
      ],
    },
  ],
  terms: [
    {
      tr: "Hizmet çağrısı",
      en: "service call (system call)",
      meaning: "Programın, ortamın sağladığı bir yordamı INT ile çağırması.",
    },
    {
      tr: "BIOS",
      en: "Basic Input/Output System",
      meaning:
        "PC'nin anakartındaki ROM bellekte hazır duran temel donanım hizmetleri.",
    },
    {
      tr: "Dağıtıcı",
      en: "dispatcher",
      meaning: "Hizmet numarasına göre doğru alt yordama giden kod.",
    },
  ],
  mistakes: [
    {
      mistake: "INT 21h'yi işlemci komutu sanmak",
      why: "Örneklerin çoğu DOS kullanır.",
      fix: "İşlemci yalnız tabloya gider; hizmeti DOS sağlar.",
    },
    {
      mistake: "Hizmet numarasını INT'ten sonra AH'ye koymak",
      why: "Sıra önemsiz sanılır.",
      fix: "Yordam AH'yi girişte okur: önce MOV AH, sonra INT.",
    },
  ],
  realWorld: [
    "Modern işletim sistemleri de aynı fikri kullanır: Linux'un eski 32 bit çağrısı INT 80h idi; hizmet numarası EAX yazmacında verilir.",
  ],
  exercises: [SVC_EASY, SVC_MEDIUM, SVC_HARD],
  sources: [
    intel(
      'Bölüm 2.6 "Interrupt Procedures", s. 2-28 (PDF s. 51): yazılım kesme yordamları başka programlara hizmet yordamı ("supervisor call") olarak kullanılabilir; programlar birbirini tablo üzerinden çağırabilir. DOS ve BIOS hizmetleri bu belgede yoktur; ayrım PraxByte K37 kararına dayanır.',
    ),
    INT_TEXT,
  ],
};

export const LESSONS: Record<string, LessonContent> = {
  [L_KESME.id]: L_KESME,
  [L_INT.id]: L_INT,
  [L_PORT.id]: L_PORT,
  [L_HIZMET.id]: L_HIZMET,
};
