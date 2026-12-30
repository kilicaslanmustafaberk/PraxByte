/** A14 Yığın ve yordamlar (2/2): parametre ve BP çerçevesi, özyineleme; ortak yığın yardımcıları. */
import { hex4 } from "../sim8086.ts";
import {
  generator,
  int,
  type LessonContent,
  normalizeAsm,
  type PredictField,
  pick,
} from "../types.ts";
import { choose, fields, intel, mcq } from "./common.ts";

export const STACK_TEXT = intel(
  "Bölüm 2.3 \"Stack Implementation\", s. 2-14 (PDF s. 37) ve Şekil 2-20 s. 2-15: yığın SS:SP ile bulunur, aşağı doğru büyür; PUSH SP'yi 2 azaltıp yazar, POP okuyup SP'yi 2 artırır; yığın işlemleri öğeleri taşımaz ve silmez; 64 KB sınırını aşan yığın kendi başını ezer.",
);
export const CALL_TEXT = intel(
  "Bölüm 2.7 \"Program Transfer Instructions\", CALL s. 2-43–2-44 (PDF s. 66–67): yakın CALL IP'yi iter; uzak CALL önce CS'yi, sonra IP'yi iter; işlemci IP'yi itmeden önce sonraki komutu gösterecek biçimde ayarlar. RET s. 2-45 (PDF s. 68): IP'yi (uzakta ardından CS'yi) çeker; isteğe bağlı sayı SP'ye eklenir ve CALL'dan önce itilen parametreleri atmaya yarar.",
);
const BP_TEXT = intel(
  'Bölüm 2.8 "Based Addressing", s. 2-70 (PDF s. 93) ve Tablo 2-2 s. 2-13 (PDF s. 36): BP ile tabanlı adreslemede varsayılan segment SS\'dir; bu, yığındaki verilere erişmeyi kolaylaştırır.',
);

export const SP0 = 0xfffe;
export const STACK_NOTE = "SS = DS = 0, başlangıçta SP = FFFEh kabul edildi.";
export const wk = (off: number) => `w:0x${off.toString(16)}`;
/** Yığın sözcüğü alanı: anahtar w:0x…, etiket "yığın sözcüğü SS:FFFCh". */
export function stackFields(code: string[], keys: string[]): PredictField[] {
  return fields(code, {}, keys, () => "hex").map((f) => {
    const m = /^w:0x([0-9a-f]+)$/i.exec(f.key);
    return m
      ? {
          ...f,
          label: `yığın sözcüğü SS:${hex4(Number.parseInt(m[1] ?? "0", 16))}`,
        }
      : f;
  });
}
export const STACK_OPS = [
  "MOV",
  "ADD",
  "SUB",
  "INC",
  "DEC",
  "CMP",
  "PUSH",
  "POP",
  "PUSHF",
  "POPF",
  "CALL",
  "RET",
  "JMP",
  "JE",
  "JNE",
  "JA",
  "JAE",
  "JB",
  "JBE",
  "JZ",
  "JNZ",
  "LOOP",
  "SHL",
  "MUL",
];
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));

// ---------- Parametre ve BP çerçevesi ----------

const frame = (body: string[], ret = "RET") => [
  "f:",
  "PUSH BP",
  "MOV BP, SP",
  ...body,
  "POP BP",
  ret,
];

const PARAM_EASY = generator("parametre-kolay", 1, "Kolay", [
  {
    name: "çerçevenin haritası",
    make(r, first) {
      const bank = [
        {
          q: "PUSH AX / CALL f / f: PUSH BP / MOV BP, SP — itilen AX değeri nerededir?",
          a: "[BP+4]",
          w: ["[BP+2]", "[BP]", "[BP-2]"],
          why: "[BP] eski BP, [BP+2] dönüş adresi, [BP+4] CALL'dan önce son itilen değer.",
        },
        {
          q: "Aynı çerçevede [BP+2] neyi tutar?",
          a: "Dönüş adresini",
          w: ["İlk parametreyi", "Eski BP'yi", "Yerel değişkeni"],
          why: "CALL dönüş adresini itti; ardından PUSH BP eski BP'yi onun altına koydu.",
        },
        {
          q: "Parametreleri neden SP ile değil BP ile okuruz?",
          a: "SP, PUSH/POP ile değişir; BP çerçeve boyunca sabit kalır",
          w: [
            "[SP+4] daha yavaştır",
            "BP daha büyük sayı tutar",
            "SP yalnız bayt adresler",
          ],
          why: "8086'da [SP+n] adreslemesi de yoktur; BP ile adresleme SS segmentini kullanır.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Yığın çerçevesi",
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
        hints: ["Tepeden aşağıya: eski BP, dönüş adresi, parametreler."],
        solution: [it.a],
      };
    },
  },
  {
    name: "parametreyi oku",
    make(r, first) {
      const v = first ? 42 : int(r, 1, 30000);
      const code = [
        `MOV AX, ${v}`,
        "PUSH AX",
        "CALL f",
        "JMP son",
        ...frame(["MOV BX, [BP+4]"], "RET 2"),
        "son:",
      ];
      return {
        kind: "predict",
        title: "BP ile değer al",
        prompt: `${STACK_NOTE} Satırlardan sonra BX (onluk) ve SP (onaltılık) ne olur?`,
        code,
        fields: fields(code, {}, ["BX", "SP"], (k) =>
          k === "SP" ? "hex" : "dec",
        ),
        traps: [
          {
            values: { SP: SP0 - 2 },
            message: "RET 2, itilen parametreyi de yığından atar.",
          },
        ],
        hints: [
          "[BP+4] = CALL'dan önce itilen değer.",
          "RET 2: dönüş + 2 bayt.",
        ],
        solution: [`BX = ${v}; RET 2 parametreyi attı: SP = FFFEh.`],
      };
    },
  },
  {
    name: "iki parametre",
    make(r, first) {
      const a = first ? 7 : int(r, 1, 999);
      const b = first ? 3 : int(r, 1000, 2000);
      const which = first ? 6 : pick(r, [4, 6]);
      const code = [
        `MOV AX, ${a}`,
        "PUSH AX",
        `MOV AX, ${b}`,
        "PUSH AX",
        "CALL f",
        "JMP son",
        ...frame([`MOV BX, [BP+${which}]`], "RET 4"),
        "son:",
      ];
      const ans = which === 6 ? a : b;
      return {
        kind: "predict",
        title: "Hangisi hangi adreste?",
        prompt: "Satırlardan sonra BX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["BX"], () => "dec"),
        traps: [
          {
            values: { BX: which === 6 ? b : a },
            message:
              "Son itilen değer çerçeveye en yakındır: [BP+4]. İlk itilen daha yukarıda: [BP+6].",
          },
        ],
        hints: ["İkinci PUSH, CALL'a daha yakındır."],
        solution: [`[BP+4] = ${b} (son itilen), [BP+6] = ${a}. BX = ${ans}.`],
      };
    },
  },
]);

const PARAM_MEDIUM = generator("parametre-orta", 1, "Orta", [
  {
    name: "toplam yordamı",
    make(r, first) {
      const a = first ? 120 : int(r, 1, 30000);
      const b = first ? 35 : int(r, 1, 30000);
      const ret = first ? "RET 4" : pick(r, ["RET 4", "RET"]);
      const code = [
        `MOV AX, ${a}`,
        "PUSH AX",
        `MOV AX, ${b}`,
        "PUSH AX",
        "CALL topla",
        "JMP son",
        "topla:",
        "PUSH BP",
        "MOV BP, SP",
        "MOV AX, [BP+6]",
        "ADD AX, [BP+4]",
        "POP BP",
        ret,
        "son:",
      ];
      return {
        kind: "predict",
        title: "Parametreli yordam",
        prompt: `${STACK_NOTE} Satırlardan sonra AX (onluk) ve SP (onaltılık) ne olur?`,
        code,
        fields: fields(code, {}, ["AX", "SP"], (k) =>
          k === "SP" ? "hex" : "dec",
        ),
        traps: [
          ret === "RET 4"
            ? {
                values: { SP: SP0 - 4 },
                message: "RET 4 iki parametreyi de attı.",
              }
            : {
                values: { SP: SP0 },
                message:
                  "Sayısız RET parametreleri yığında bırakır: çağıran temizlemeli.",
              },
        ],
        hints: ["Sonuç AX'te döner.", `${ret}: SP'ye ne eklenir?`],
        solution: [
          `AX = ${a} + ${b} = ${a + b}; SP = ${hex4(ret === "RET 4" ? SP0 : SP0 - 4)}.`,
        ],
      };
    },
  },
  {
    name: "yerel değişken",
    make(r, first) {
      const x = first ? 9 : int(r, 1, 100);
      const k = first ? 5 : int(r, 2, 9);
      const code = [
        `MOV AX, ${x}`,
        "CALL f",
        "JMP son",
        "f:",
        "PUSH BP",
        "MOV BP, SP",
        "SUB SP, 2",
        `MOV word [BP-2], ${k}`,
        "ADD [BP-2], AX",
        "MOV DI, SP",
        "MOV AX, [BP-2]",
        "MOV SP, BP",
        "POP BP",
        "RET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Yığında yerel değişken",
        prompt: `${STACK_NOTE} Satırlardan sonra AX (onluk) ile DI ve SP (onaltılık) ne olur?`,
        code,
        fields: fields(code, {}, ["AX", "DI", "SP"], (k) =>
          k === "AX" ? "dec" : "hex",
        ),
        traps: [
          {
            values: { DI: 0xfffa },
            message:
              "SUB SP, 2 yerel değişkene yer açtı: SP, BP'nin 2 altında.",
          },
        ],
        hints: [
          "CALL dönüş adresi için SP'yi 2 azaltır (FFFCh); PUSH BP bir 2 daha azaltır ve BP bu değeri alır. SUB SP, 2 yerel alan açar.",
          "MOV SP, BP yerel alanı bırakır.",
        ],
        solution: [
          `[BP-2] = ${k} + ${x} = ${k + x}: AX = ${k + x}; yordamda SP (DI) = FFF8h; sonunda SP = FFFEh.`,
        ],
      };
    },
  },
  {
    name: "dengesiz yığın",
    make(r, first) {
      const bank = [
        {
          q: "Yordam PUSH BX ile başlıyor ama POP BX'i unutuyor. RET ne yapar?",
          a: "BX'in itilen değerini dönüş adresi sanıp oraya döner",
          w: [
            "Doğru yere döner, yalnız BX bozulur",
            "Hata verip durur",
            "POP BX'i kendisi yapar",
          ],
          why: "RET tepedeki sözcüğü çeker; tepe dönüş adresi değil, BX'in değeridir.",
        },
        {
          q: "Çağıran 2 parametre itti, yordam sayısız RET ile döndü. Ne yapılmalı?",
          a: "Çağıran ADD SP, 4 ile parametreleri atmalı",
          w: [
            "Bir şey gerekmez",
            "Çağıran POP SP yapmalı",
            "Yordam baştan RET 2 kullanmalıydı",
          ],
          why: "İki sözcük 4 bayt: ya yordam RET 4 ile ya da çağıran ADD SP, 4 ile temizler.",
        },
        {
          q: "PUSH BP / MOV BP, SP / SUB SP, 4 ile başlayan yordam dönmeden önce ne yapmalı?",
          a: "MOV SP, BP / POP BP, sonra RET",
          w: ["Yalnız POP BP", "ADD SP, 2 / RET", "Yalnız RET"],
          why: "Önce yerel alan bırakılır (SP = BP), sonra eski BP geri alınır; tepe dönüş adresi olur.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Yığını dengele",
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
        hints: ["RET her zaman tepedeki sözcüğü dönüş adresi sayar."],
        solution: [it.a],
      };
    },
  },
]);

const PARAM_HARD = generator("parametre-zor", 1, "Zor", [
  {
    name: "parametre oku",
    make(r, first) {
      const code = (v: number) => [
        `MOV AX, ${v}`,
        "PUSH AX",
        "MOV AX, 0",
        "CALL ikikat",
        "JMP son",
        "ikikat:",
        "PUSH BP",
        "MOV BP, SP",
        "",
        "SHL AX, 1",
        "POP BP",
        "",
        "son:",
      ];
      const cases = [21, 1000, int(r, 0, 16000)];
      const shown = first ? 21 : (cases.pop() as number);
      cases.unshift(shown);
      return {
        kind: "write",
        title: "Parametreyi al, temizle",
        prompt:
          "ikikat yordamı yığındaki tek parametrenin iki katını AX'te döndürüyor. 1) Parametreyi AX'e oku, 2) dönerken parametreyi de yığından at.",
        init: {},
        code: code(shown),
        blanks: [8, 11],
        answer: ["MOV AX, [BP+4]", "RET 2"],
        allowed: STACK_OPS,
        tests: cases.map((v) => ({
          init: {},
          code: code(v),
          expect: { AX: v * 2, SP: SP0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (/\[BP\+2\]/.test(t[0] ?? ""))
            return "[BP+2] dönüş adresidir; parametre bir üstte.";
          if (/\[BP\]/.test(t[0] ?? "")) return "[BP] eski BP'dir.";
          if (/\[SP/.test(t[0] ?? ""))
            return "8086'da SP ile adresleme yok; çerçeve BP ile okunur.";
          if (t[1] === "RET")
            return "Parametre yığında kaldı; RET'e atılacak bayt sayısını ver.";
          if (t[1] === "RET 1")
            return "Sayı bayt cinsinden: bir sözcük 2 bayt.";
          return null;
        },
        hints: ["[BP] eski BP, [BP+2] dönüş adresi.", "Bir sözcük = 2 bayt."],
        solution: [
          "MOV AX, [BP+4]",
          "RET 2",
          "Eski BP ile dönüş ofseti toplam dört bayttır. Parametre onların ardından okunur. RET 2 dönerken bir sözcüklük parametreyi de kaldırır.",
        ],
      };
    },
  },
  {
    name: "çerçeve kur",
    make(r, first) {
      const code = (v: number) => [
        `MOV AX, ${v}`,
        "PUSH AX",
        "MOV BP, 1234h",
        "CALL f",
        "JMP son",
        "f:",
        "",
        "",
        "MOV AX, [BP+4]",
        "INC AX",
        "",
        "RET 2",
        "son:",
      ];
      const cases = [5, 65534, int(r, 0, 60000)];
      const shown = first ? 5 : (cases.pop() as number);
      cases.unshift(shown);
      return {
        kind: "write",
        title: "BP çerçevesi",
        prompt:
          "Yordamın başına çerçeveyi kuran iki satırı, sonuna çerçeveyi kaldıran bir satırı yaz. Çağıranın BP'si (1234h) dönüşte aynen kalmalı.",
        init: {},
        code: code(shown),
        blanks: [6, 7, 10],
        answer: ["PUSH BP", "MOV BP, SP", "POP BP"],
        allowed: STACK_OPS,
        tests: cases.map((v) => ({
          init: {},
          code: code(v),
          expect: { AX: (v + 1) & 0xffff, BP: 0x1234, SP: SP0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "MOV BP, SP")
            return "BP'yi değiştirmeden önce çağıranın BP'sini sakla.";
          if (t[1] === "MOV SP, BP")
            return "Yön ters: BP, SP'nin değerini almalı (MOV BP, SP).";
          if (t[2] !== "POP BP")
            return "Dönmeden önce çağıranın BP'sini geri al.";
          return null;
        },
        hints: ["Önce eski BP'yi it.", "Sonra BP = SP."],
        solution: ["PUSH BP", "MOV BP, SP", "POP BP"],
      };
    },
  },
  {
    name: "fark yordamı",
    make(r, first) {
      const code = (a: number, b: number) => [
        `MOV AX, ${a}`,
        "PUSH AX",
        `MOV AX, ${b}`,
        "PUSH AX",
        "CALL fark",
        "JMP son",
        "fark:",
        "PUSH BP",
        "MOV BP, SP",
        "",
        "",
        "POP BP",
        "RET 4",
        "son:",
      ];
      const cases = [
        [50, 8],
        [8, 50],
        [int(r, 0, 65535), int(r, 0, 65535)],
      ];
      if (!first) cases.unshift(cases.pop() as number[]);
      const [a0, b0] = cases[0] as [number, number];
      return {
        kind: "write",
        title: "a − b",
        prompt:
          "Çağıran önce a'yı, sonra b'yi itiyor. fark yordamı AX = a − b döndürsün. Gövdenin iki satırını yaz.",
        init: {},
        code: code(a0, b0),
        blanks: [9, 10],
        answer: ["MOV AX, [BP+6]", "SUB AX, [BP+4]"],
        allowed: STACK_OPS,
        tests: cases.map(([a, b]) => ({
          init: {},
          code: code(a as number, b as number),
          expect: { AX: ((a as number) - (b as number)) & 0xffff, SP: SP0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t.some((l) => /^ADD /.test(l))) return "İstenen fark: a − b.";
          if (t[0] === "MOV AX, [BP+4]")
            return "[BP+4] son itilen değer (b); a bir üstte, [BP+6].";
          return null;
        },
        hints: ["İlk itilen (a) daha yüksek adreste."],
        solution: ["MOV AX, [BP+6]", "SUB AX, [BP+4]"],
      };
    },
  },
]);

export const L_PARAM: LessonContent = {
  id: "asm8086.a14-parametre",
  topic: "asm8086.A14.parametre",
  why: "Yordamlar değerleri yığından alır ve yerel değişkenlerini yığında tutar; böylece aynı yordam farklı değerlerle, hatta kendi içinden çağrılabilir. Bunu düzenli yapmanın yolu BP ile kurulan yığın çerçevesidir.",
  use: "Birden çok değer alan yordamlar, C gibi dillerin 8086 üstündeki çağırma kuralları, yerel değişkenler.",
  intro: [
    {
      heading: "Yığın çerçevesi (stack frame)",
      paragraphs: [
        "Çağıran parametreleri PUSH ile iter, sonra CALL yapar. Yordam önce PUSH BP ile çağıranın BP'sini saklar, sonra MOV BP, SP ile BP'yi o anki tepeye sabitler. Artık SP değişse de çerçeve BP'ye göre bellidir. BP ile adreslemede varsayılan segment SS'dir (A11).",
        "Yerel değişkene yer açmak için SUB SP, n; dönmeden önce MOV SP, BP ile yer bırakılır, POP BP ile eski BP geri alınır, RET n ile parametreler atılır.",
      ],
      table: {
        head: ["Adres", "İçerik"],
        rows: [
          ["[BP+6]", "ilk itilen parametre"],
          ["[BP+4]", "son itilen parametre"],
          ["[BP+2]", "dönüş adresi (CALL itti)"],
          ["[BP]", "çağıranın BP'si"],
          ["[BP−2]", "yerel değişken (SUB SP, 2 ile)"],
        ],
      },
    },
    {
      heading: "Yazmaç koruma",
      paragraphs: [
        "Yordam, sonuç döndürmediği halde kullandığı yazmaçları başta PUSH ile saklayıp sonda ters sırada POP ile geri vermelidir; çağıran yazmaçlarının bozulmamasını bekler.",
      ],
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "Çağıran bir sözcük itiyor. Yakın CALL sonrasında yordam PUSH BP ve MOV BP, SP yapıyor. Parametre neden [BP+4] konumunda? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: [
      "MOV AX, 7",
      "PUSH AX",
      "CALL f",
      "JMP son",
      "f:",
      "PUSH BP",
      "MOV BP, SP",
      "MOV BX, [BP+4]",
      "POP BP",
      "RET 2",
      "son:",
    ],
    init: { AX: 0, BX: 0, BP: 0 },
    show: ["SP", "BP", "BX"],
    format: "hex",
    assumption: STACK_NOTE,
    notes: [
      "Başlangıç.",
      "AX = 7.",
      "Parametre itildi: SP = FFFCh.",
      "Dönüş adresi itildi: SP = FFFAh.",
      "Eski BP itildi: SP = FFF8h.",
      "BP = FFF8h: çerçeve kuruldu.",
      "BX = [BP+4] = SS:FFFCh = 7.",
      "BP geri alındı: SP = FFFAh.",
      "RET 2: dönüş adresi çekildi ve parametre atıldı, SP = FFFEh.",
      "Bitir.",
    ],
    expect: { BX: 7, SP: SP0, BP: 0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "BP eski BP’nin saklandığı sözcüğü gösterir. İki bayt ileride dönüş IP’si, dört bayt ileride parametre vardır. POP BP sonrasında RET 2 önce IP’yi alır, ardından parametrenin iki baytını atlar. Çağıran aynı parametreyi ikinci kez temizlememeli.",
      ],
    },
    {
      heading: "Kim temizler?",
      paragraphs: [
        "Parametreleri ya yordam (RET n ile) ya da çağıran (CALL'dan sonra ADD SP, n ile) atar. İkisi de olur ama bir programda tek kural seçilmelidir; Pascal tarzı kurallar yordamın, C tarzı kurallar çağıranın temizlemesini kullanır.",
        "Sonuç genellikle AX'te (32 bitse DX:AX'te) döndürülür.",
      ],
    },
  ],
  terms: [
    {
      tr: "Parametre",
      en: "parameter / argument",
      meaning: "Yordama verilen değer.",
    },
    {
      tr: "Yığın çerçevesi",
      en: "stack frame",
      meaning:
        "Bir çağrının parametre, dönüş adresi, eski BP ve yerellerinden oluşan yığın bölümü.",
    },
    {
      tr: "Yerel değişken",
      en: "local variable",
      meaning: "Yalnız yordam çalışırken yığında yaşayan değişken.",
    },
    {
      tr: "Yazmaç koruma",
      en: "register preservation",
      meaning: "Yordamın kullandığı yazmaçları saklayıp geri vermesi.",
    },
  ],
  mistakes: [
    {
      mistake: "Parametreyi [BP+2]'den okumak",
      why: "BP'nin hemen üstü parametre sanılır; orada dönüş adresi durur.",
      fix: "Yakın çağrıda [BP] eski BP, [BP+2] dönüş adresidir. En son itilen parametre [BP+4]'tedir.",
    },
    {
      mistake: "MOV BP, SP'den önce PUSH BP'yi unutmak",
      why: "Çağıranın BP'si kaybolur.",
      fix: "Yordama PUSH BP, MOV BP, SP ile başla; çıkışta POP BP ile eski değeri geri ver.",
    },
    {
      mistake: "MOV SP, BP yapmadan POP BP",
      why: "Yerel alan yığında kalır; POP BP yerel değeri çeker.",
      fix: "Önce MOV SP, BP yaz: yerel alan bırakılır. Ardından POP BP doğru değeri çeker.",
    },
  ],
  realWorld: [
    "16 bitlik DOS derleyicileri (Turbo C, Turbo Pascal) her fonksiyon için tam bu PUSH BP / MOV BP, SP çerçevesini üretirdi.",
  ],
  exercises: [PARAM_EASY, PARAM_MEDIUM, PARAM_HARD],
  sources: [BP_TEXT, CALL_TEXT, STACK_TEXT],
};

// ---------- Özyineleme ----------

const FACT = [
  "fakt:",
  "CMP CX, 1",
  "JA ozy",
  "MOV AX, 1",
  "RET",
  "ozy:",
  "PUSH CX",
  "DEC CX",
  "CALL fakt",
  "POP CX",
  "MUL CX",
  "RET",
];

const OZY_EASY = generator("ozyineleme-kolay", 1, "Kolay", [
  {
    name: "faktöriyel",
    make(r, first) {
      const n = first ? 4 : int(r, 2, 8);
      const code = [`MOV CX, ${n}`, "CALL fakt", "JMP son", ...FACT, "son:"];
      return {
        kind: "predict",
        title: "Kendini çağıran yordam",
        prompt: "Satırlardan sonra AX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["AX"], () => "dec"),
        traps: [
          {
            values: { AX: fact(n - 1) },
            message:
              "Dönüşte her düzey kendi CX'iyle çarpar; en dıştaki çarpım da (× n) yapılır.",
          },
        ],
        hints: [
          "fakt(1) = 1; fakt(n) = n × fakt(n − 1).",
          "POP CX her düzeyin kendi CX'ini geri getirir.",
        ],
        solution: [
          `${Array.from({ length: n }, (_, i) => n - i).join(" × ")} = ${fact(n)}.`,
        ],
      };
    },
  },
  {
    name: "en derin nokta",
    make(r, first) {
      const n = first ? 3 : int(r, 1, 6);
      const code = [
        `MOV CX, ${n}`,
        "CALL f",
        "JMP son",
        "f:",
        "CMP CX, 0",
        "JNE devam",
        "MOV DI, SP",
        "RET",
        "devam:",
        "DEC CX",
        "CALL f",
        "RET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Yığın ne kadar derinleşti?",
        prompt: `${STACK_NOTE} Satırlardan sonra DI (en derin çağrıdaki SP) kaç olur? (onaltılık)`,
        code,
        fields: fields(code, {}, ["DI"], () => "hex"),
        traps: [
          {
            values: { DI: SP0 - 2 * n },
            message:
              "CX = 0 olan çağrı da bir çağrıdır: toplam n + 1 dönüş adresi.",
          },
        ],
        hints: [`CX = ${n}, ${n - 1}, …, 0: kaç çağrı?`],
        solution: [
          `${n + 1} çağrı iç içe: FFFEh − ${2 * (n + 1)} = ${hex4(SP0 - 2 * (n + 1))}.`,
        ],
      };
    },
  },
  {
    name: "bitiş koşulu",
    make(r, first) {
      const bank = [
        {
          q: "Bitiş koşulu olmayan özyinelemeli yordam ne yapar?",
          a: "Kendini durmadan çağırır; yığın sürekli büyür ve sonunda yığının başını, ardından başka verileri ezer",
          w: [
            "Bir kez çalışıp durur",
            "İşlemci kendiliğinden durdurur",
            "Yalnız AX bozulur",
          ],
          why: "Her CALL 2 bayt iter; dönüş hiç gelmez. 64 KB sınırını aşan yığın kendi başını ezer.",
        },
        {
          q: "Özyinelemeli bir yordamda bitiş koşulu nerede olmalı?",
          a: "Kendini çağırmadan önce",
          w: [
            "RET'ten sonra",
            "Yalnız ana programda",
            "Özyinelemeli çağrıdan sonra",
          ],
          why: "Koşul, bir sonraki çağrının yapılıp yapılmayacağını belirler.",
        },
        {
          q: "Her özyinelemeli çağrı yığında en az ne bırakır?",
          a: "Dönüş adresi",
          w: ["Hiçbir şey", "Bütün yazmaçlar", "Yalnız bayraklar"],
          why: "CALL her seferinde dönüş adresini iter; yordam ayrıca kendi sakladıklarını ekler.",
        },
      ];
      const it = choose(r, first, bank);
      return {
        kind: "choice",
        title: "Nerede durur?",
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
        hints: ["Her çağrı yığında yer kaplar."],
        solution: [it.a],
      };
    },
  },
]);

const OZY_MEDIUM = generator("ozyineleme-orta", 1, "Orta", [
  {
    name: "ikinin kuvveti",
    make(r, first) {
      const n = first ? 5 : int(r, 1, 15);
      const code = [
        `MOV CX, ${n}`,
        "CALL us",
        "JMP son",
        "us:",
        "CMP CX, 0",
        "JNE devam",
        "MOV AX, 1",
        "RET",
        "devam:",
        "DEC CX",
        "CALL us",
        "SHL AX, 1",
        "RET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "Dönüş yolunda iş",
        prompt: "Satırlardan sonra AX kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["AX"], () => "dec"),
        traps: [
          {
            values: { AX: 2 ** (n - 1) },
            message:
              "CX = 0 düzeyi 1 döndürür; üstündeki her düzey (n tane) bir kez ikiye katlar.",
          },
        ],
        hints: ["us(0) = 1; us(n) = 2 × us(n − 1)."],
        solution: [`2^${n} = ${2 ** n}.`],
      };
    },
  },
  {
    name: "kaç çağrı",
    make(r, first) {
      const n = first ? 4 : int(r, 2, 7);
      const calls = (k: number): number =>
        k < 2 ? 1 : 1 + calls(k - 1) + calls(k - 2);
      const code = [
        `MOV CX, ${n}`,
        "MOV BX, 0",
        "CALL f",
        "JMP son",
        "f:",
        "INC BX",
        "CMP CX, 2",
        "JB bitti",
        "PUSH CX",
        "DEC CX",
        "CALL f",
        "POP CX",
        "PUSH CX",
        "SUB CX, 2",
        "CALL f",
        "POP CX",
        "bitti:",
        "RET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "İki kez kendini çağıran",
        prompt: "Satırlardan sonra BX (toplam çağrı sayısı) kaç olur? (onluk)",
        code,
        fields: fields(code, {}, ["BX"], () => "dec"),
        traps: [
          {
            values: { BX: n },
            message:
              "Her düzey iki çağrı yapar: f(n−1) ve f(n−2); sayı hızla büyür.",
          },
        ],
        hints: [
          "c(0) = c(1) = 1; c(n) = 1 + c(n−1) + c(n−2).",
          "Küçükten büyüğe tablo yap.",
        ],
        solution: [
          `c: ${Array.from({ length: n + 1 }, (_, k) => calls(k)).join(", ")} → BX = ${calls(n)}.`,
        ],
      };
    },
  },
  {
    name: "özyinelemeli toplam",
    make(r, first) {
      const n = first ? 4 : int(r, 1, 100);
      const code = [
        `MOV CX, ${n}`,
        "CALL topla",
        "JMP son",
        "topla:",
        "CMP CX, 0",
        "JNE devam",
        "MOV AX, 0",
        "RET",
        "devam:",
        "PUSH CX",
        "DEC CX",
        "CALL topla",
        "POP CX",
        "ADD AX, CX",
        "RET",
        "son:",
      ];
      return {
        kind: "predict",
        title: "1'den n'ye toplam",
        prompt: "Satırlardan sonra AX (onluk) ve CX ne olur?",
        code,
        fields: fields(code, {}, ["AX", "CX"], () => "dec"),
        traps: [
          {
            values: { CX: 0 },
            message:
              "Her düzey POP CX ile kendi CX'ini geri alır; en dıştaki düzeyde CX yeniden n olur.",
          },
        ],
        hints: ["topla(0) = 0; topla(n) = topla(n − 1) + n."],
        solution: [`1 + … + ${n} = ${(n * (n + 1)) / 2}; CX = ${n}.`],
      };
    },
  },
]);

const OZY_HARD = generator("ozyineleme-zor", 1, "Zor", [
  {
    name: "bitiş koşulunu yaz",
    make(r, first) {
      const code = (n: number) => [
        `MOV CX, ${n}`,
        "CALL fakt",
        "JMP son",
        "fakt:",
        "",
        "",
        "MOV AX, 1",
        "RET",
        "ozy:",
        "PUSH CX",
        "DEC CX",
        "CALL fakt",
        "POP CX",
        "MUL CX",
        "RET",
        "son:",
      ];
      const cases = [1, 4, 8, int(r, 2, 7)];
      const shown = first ? 4 : (cases.pop() as number);
      cases.unshift(shown);
      return {
        kind: "write",
        title: "Faktöriyelde dur",
        prompt:
          "fakt yordamı CX'in faktöriyelini AX'te döndürüyor (CX ≥ 1). Başına bitiş koşulunu yaz: CX 1'den büyükse ozy'ye git, değilse aşağıdaki satırlar 1 döndürsün.",
        init: {},
        code: code(shown),
        blanks: [4, 5],
        answer: ["CMP CX, 1", "JA ozy"],
        allowed: STACK_OPS,
        tests: cases.map((n) => ({
          init: {},
          code: code(n),
          expect: { AX: fact(n), SP: SP0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (!t.some((l) => /^J/.test(l)))
            return "Bitiş koşulu yok: yordam kendini durmadan çağırır, yığın tükenir.";
          if (t.some((l) => /^JMP OZY$/.test(l)))
            return "Koşulsuz atlama her zaman özyinelemeye gider; bitiş hiç gelmez.";
          if (t.some((l) => /^J(G|GE|L|LE) /.test(l)))
            return "CX işaretsiz bir sayaç: A/B ailesi uygun (burada sonuç aynı olsa da).";
          if (t.some((l) => /^JB/.test(l)))
            return "Atlama, özyinelemeye (CX > 1 iken) gitmeli.";
          return null;
        },
        hints: ["CX ile 1'i karşılaştır.", "Büyükse özyineleme."],
        solution: ["CMP CX, 1", "JA ozy"],
      };
    },
  },
  {
    name: "CX'i koru",
    make(r, first) {
      const code = (n: number) => [
        `MOV CX, ${n}`,
        "CALL fakt",
        "JMP son",
        "fakt:",
        "CMP CX, 1",
        "JA ozy",
        "MOV AX, 1",
        "RET",
        "ozy:",
        "",
        "DEC CX",
        "CALL fakt",
        "",
        "MUL CX",
        "RET",
        "son:",
      ];
      const cases = [3, 5, 8, int(r, 2, 7)];
      const shown = first ? 5 : (cases.pop() as number);
      cases.unshift(shown);
      return {
        kind: "write",
        title: "Her düzeyin kendi CX'i",
        prompt:
          "Özyinelemeli çağrı CX'i azaltıyor; dönüşte her düzeyin kendi CX'iyle çarpması gerekiyor. Çağrıdan önce ve sonra birer satır yaz.",
        init: {},
        code: code(shown),
        blanks: [9, 12],
        answer: ["PUSH CX", "POP CX"],
        allowed: STACK_OPS,
        tests: cases.map((n) => ({
          init: {},
          code: code(n),
          expect: { AX: fact(n), CX: n, SP: SP0 },
        })),
        diagnose(lines) {
          const t = lines.map((l) => normalizeAsm(l));
          if (t[0] === "POP CX") return "Önce sakla, çağrıdan sonra geri al.";
          if (t.some((l) => /(AX)/.test(l)))
            return "Korunacak olan sayaç CX; AX dönüş değeridir.";
          return null;
        },
        hints: [
          "Çağrı CX'i 1'e kadar indirir.",
          "Yığın her düzeyin CX'ini ayrı saklar.",
        ],
        solution: ["PUSH CX", "POP CX"],
      };
    },
  },
  {
    name: "dönüşte topla",
    make(r, first) {
      const code = (n: number) => [
        `MOV CX, ${n}`,
        "CALL topla",
        "JMP son",
        "topla:",
        "CMP CX, 0",
        "JNE devam",
        "MOV AX, 0",
        "RET",
        "devam:",
        "PUSH CX",
        "DEC CX",
        "CALL topla",
        "POP CX",
        "",
        "RET",
        "son:",
      ];
      const cases = [1, 10, 200, int(r, 2, 300)];
      const shown = first ? 10 : (cases.pop() as number);
      cases.unshift(shown);
      return {
        kind: "write",
        title: "Toplamı kur",
        prompt:
          "topla yordamı 1 + 2 + … + CX toplamını AX'te döndürecek. topla(CX − 1) döndükten sonra eksik olan satırı yaz.",
        init: {},
        code: code(shown),
        blanks: [13],
        answer: ["ADD AX, CX"],
        allowed: STACK_OPS,
        tests: cases.map((n) => ({
          init: {},
          code: code(n),
          expect: { AX: (n * (n + 1)) / 2, SP: SP0 },
        })),
        diagnose(lines) {
          const t = normalizeAsm(lines[0] ?? "");
          if (t === "ADD AX, 1" || t === "INC AX")
            return "Bu, toplamı değil çağrı sayısını verir; her düzey kendi sayısını eklemeli.";
          if (t === "MOV AX, CX")
            return "Alttan gelen toplam (AX) silinir; üstüne eklemelisin.";
          return null;
        },
        hints: ["topla(n) = topla(n − 1) + n.", "topla(n − 1) AX'te, n CX'te."],
        solution: ["ADD AX, CX"],
      };
    },
  },
]);

export const L_OZY: LessonContent = {
  id: "asm8086.a14-ozyineleme",
  topic: "asm8086.A14.ozyineleme",
  why: "Bazı problemler kendi küçük kopyalarına bölünerek çözülür: faktöriyel, ağaç gezme, böl ve yönet. Assembly'de özyineleme, yığının her çağrı için ayrı bir çerçeve tutmasıyla mümkün olur.",
  use: "Faktöriyel, üs alma, iç içe yapıları gezme; derleyicilerin özyinelemeli fonksiyonları nasıl çalıştırdığını anlama.",
  intro: [
    {
      heading: "Kendini çağıran yordam",
      paragraphs: [
        "Özyinelemeli (recursive) yordam kendini CALL ile çağırır. Her çağrı yığına yeni bir dönüş adresi ve kendi sakladığı değerleri iter; böylece her düzeyin kendi CX'i ya da parametresi ayrı kalır.",
        "Her özyinelemenin bir bitiş koşulu (base case) olmalıdır: kendini çağırmadan dönen durum. Bitiş yoksa çağrılar durmaz, yığın her seferinde büyür ve sonunda başka belleği ezer (yığın taşması, stack overflow).",
      ],
      table: {
        head: ["Parça", "Faktöriyel örneği"],
        rows: [
          ["Bitiş koşulu", "CX ≤ 1 ise AX = 1, RET"],
          ["Değeri sakla", "PUSH CX"],
          ["Küçült ve çağır", "DEC CX / CALL fakt"],
          ["Geri al ve birleştir", "POP CX / MUL CX"],
        ],
      },
    },
    {
      heading: "Kendini dene",
      paragraphs: [
        "3! hesabında her çağrı için dönüş adresi itiliyor. 3 ve 2 değerleri ayrıca birer sözcük olarak saklanıyor. En derinde kaç bayt kullanılır? Çözümü Ayrıntılar bölümünde bulabilirsin.",
      ],
    },
  ],
  demo: {
    code: ["MOV CX, 3", "CALL fakt", "JMP son", ...FACT, "son:"],
    init: { AX: 0, CX: 0 },
    show: ["CX", "AX", "SP"],
    format: "hex",
    assumption: STACK_NOTE,
    notes: [
      "Başlangıç.",
      "CX = 3.",
      "1. çağrı: SP = FFFCh.",
      "3 > 1.",
      "Özyinelemeye.",
      "CX = 3 saklandı: SP = FFFAh.",
      "CX = 2.",
      "2. çağrı: SP = FFF8h.",
      "2 > 1.",
      "Özyinelemeye.",
      "CX = 2 saklandı: SP = FFF6h.",
      "CX = 1.",
      "3. çağrı: SP = FFF4h (en derin).",
      "1 > 1 değil.",
      "Atlamaz.",
      "Bitiş: AX = 1.",
      "3. çağrı döndü: SP = FFF6h.",
      "CX = 2 geri geldi.",
      "AX = 1 × 2 = 2.",
      "2. çağrı döndü.",
      "CX = 3 geri geldi.",
      "AX = 2 × 3 = 6.",
      "1. çağrı döndü: SP = FFFEh.",
      "Bitir: 3! = 6.",
    ],
    expect: { AX: 6, CX: 3, SP: SP0 },
  },
  details: [
    {
      heading: "Çözümü kontrol et",
      paragraphs: [
        "Ana programdan yapılan çağrı dahil üç dönüş adresi 6 bayt, iki çarpan 4 bayt tutar. Toplam 10 bayt. İlk dönüşte sonuç 1, sonra 2 × 1 = 2 ve 3 × 2 = 6 olur.",
      ],
    },
    {
      heading: "Derinlik ve sınır",
      paragraphs: [
        "fakt(n) n kez iç içe çağrılır ve her düzey 4 bayt (dönüş adresi + CX) kullanır; en içteki çağrı CX’i saklamadığı için 2 bayt kullanır. 16 bitlik AX'e en çok 8! = 40320 sığar; daha büyük n için sonuç taşar ama yığın yine yeter.",
        "Bitişsiz bir özyinelemeyi bu uygulamanın denetleyicisi adım sınırına takılmış bir program olarak bildirir; gerçek bir 8086 ise durmaz, yığının altındaki belleği ezmeye devam eder.",
      ],
    },
  ],
  terms: [
    {
      tr: "Özyineleme",
      en: "recursion",
      meaning: "Bir yordamın kendini çağırması.",
    },
    {
      tr: "Bitiş koşulu",
      en: "base case",
      meaning: "Özyinelemeyi durduran durum.",
    },
    {
      tr: "Yığın taşması",
      en: "stack overflow",
      meaning: "Yığının ayrılan alanın dışına büyümesi.",
    },
  ],
  mistakes: [
    {
      mistake: "Bitiş koşulunu unutmak",
      why: "Kuralın yalnız “kendini çağır” kısmı akılda kalır. Çağrılar durmaz, yığın dolar.",
      fix: "Yordamın başına en küçük durumu sınayan bir CMP ve RET'e giden bir atlama koy.",
    },
    {
      mistake: "Özyinelemeli çağrıdan önce CX'i saklamamak",
      why: "Dönüşte CX en içteki değerde kalır.",
      fix: "Çağrıdan önce PUSH CX, dönüşte POP CX yaz; her çağrı kendi değerini geri alır.",
    },
    {
      mistake: "Bitiş koşulunu çağrıdan sonra sınamak",
      why: "Çağrı her durumda yapılır.",
      fix: "Koşulu CALL'dan önce sına; böylece en küçük durumda yeni çağrı yapılmaz.",
    },
  ],
  realWorld: [
    "Dosya sistemindeki iç içe klasörleri gezen programlar çoğunlukla özyinelemelidir: her klasör, alt klasörleri için aynı yordamı çağırır.",
  ],
  exercises: [OZY_EASY, OZY_MEDIUM, OZY_HARD],
  sources: [CALL_TEXT, STACK_TEXT],
};
