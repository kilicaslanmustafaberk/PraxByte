/** Bitirme projesi 1 · Otopark sayacı · Kolay (0.6C.12). Kimlik müfredattakiyle aynı. */
import { intel } from "../../lessons/asm8086/common.ts";
import type { Init } from "../../lessons/sim8086.ts";
import { int, random } from "../../lessons/types.ts";
import type { ProjectContent } from "../types.ts";
import {
  type AsmCase,
  type AsmEvaluation,
  type AsmView,
  memoryOnly,
} from "./evaluator.ts";

const CAP = 0x300;
const FULL = 0x301;
const COUNT = 0x302;
const REJECT = 0x303;
const WRONG = 0x304;
const EVENTS = 0x310;
const GIRIS = 1;
const CIKIS = 2;

export interface Day {
  capacity: number;
  start: number;
  events: number[];
  /** Sayaçların başlangıçtaki rastgele değerleri: program sıfırlamalı. */
  junk?: [number, number];
}

/** Bağımsız başvuru: kuralların düz JavaScript karşılığı (sim8086 kullanılmaz). */
export function reference(d: Day, rules = { capacity: true, zero: true }) {
  let full = d.start;
  let reject = 0;
  let wrong = 0;
  for (const e of d.events) {
    if (e === GIRIS) {
      if (full < d.capacity || !rules.capacity) full = (full + 1) & 0xff;
      else reject++;
    } else if (full > 0 || !rules.zero) full = (full - 1) & 0xff;
    else wrong++;
  }
  return { full, reject, wrong };
}

const FULL_MSG =
  "Otopark doluyken yeni araç kabul ediliyor: doluluk kapasiteyi aşıyor.";
const ZERO_MSG =
  "Boş otoparktan araç çıkınca sayaç sıfırın altına inip çok büyük bir sayıya dönüyor.";

const init = (d: Day): Init => ({
  [`b:${CAP}`]: d.capacity,
  [`b:${FULL}`]: d.start,
  [`b:${COUNT}`]: d.events.length,
  [`b:${REJECT}`]: d.junk?.[0] ?? 0,
  [`b:${WRONG}`]: d.junk?.[1] ?? 0,
  ...Object.fromEntries(d.events.map((e, i) => [`b:${EVENTS + i}`, e])),
});

function makeCase(
  id: string,
  title: string,
  group: string,
  d: Day,
  hidden: boolean,
): AsmCase {
  const want = reference(d);
  const noZero = reference(d, { capacity: true, zero: false });
  const fullAt = `b:${FULL}`;
  const got = (v: AsmView) => v.value(fullAt) ?? 0;
  /** Sıfır denetimi eksikse doluluk bayt olarak sarar (0 − 1 = FFh). */
  const wrapped = (v: AsmView) =>
    want.wrong > 0 &&
    got(v) !== want.full &&
    (got(v) === noZero.full || (got(v) >= 0xc0 && got(v) > d.capacity));
  const over = (v: AsmView) => got(v) > d.capacity && !wrapped(v);
  const checks: AsmCase["checks"] = [
    {
      requirement: "doluluk",
      ok: (v) => got(v) === want.full,
      message: (v) =>
        wrapped(v)
          ? ZERO_MSG
          : over(v)
            ? FULL_MSG
            : "Gün sonu doluluğu beklenenden farklı. Olayların hepsinin sırayla işlendiğini kontrol et.",
    },
    {
      requirement: "sayaclar",
      ok: (v) =>
        v.value(`b:${REJECT}`) === want.reject &&
        v.value(`b:${WRONG}`) === want.wrong,
      message: (v) => {
        const r = v.value(`b:${REJECT}`);
        const w = v.value(`b:${WRONG}`);
        const [j0, j1] = d.junk ?? [0, 0];
        if (
          d.junk &&
          (r === ((want.reject + j0) & 0xff) ||
            w === ((want.wrong + j1) & 0xff))
        )
          return "Sayaçlar önceki günden kalan değerden devam ediyor; program saymaya başlamadan önce sıfırlamalı.";
        if (r !== want.reject)
          return "Dolu otoparka gelen giriş istekleri doğru sayılmıyor (0303h).";
        return "Boş otoparkta yapılan çıkış istekleri hatalı çıkış olarak doğru sayılmıyor (0304h).";
      },
    },
    memoryOnly(
      "bellek",
      [
        [FULL, FULL],
        [REJECT, WRONG],
      ],
      "Yalnız okunması gereken bellek değişti (kapasite, olay sayısı veya olay listesi).",
    ),
  ];
  if (want.reject > 0)
    checks.push({
      requirement: "kapasite",
      ok: (v) => !over(v),
      message: FULL_MSG,
    });
  if (want.wrong > 0)
    checks.push({
      requirement: "sifir",
      ok: (v) => !wrapped(v),
      message: ZERO_MSG,
    });
  if (d.events.length === 0)
    checks.push({
      requirement: "bos-liste",
      ok: (v) => v.value(fullAt) === d.start,
      message: "Hiç olay yokken doluluk değişmemeli.",
    });
  return {
    id,
    title,
    group,
    hidden,
    init: init(d),
    checks,
    errorHint:
      d.events.length === 0
        ? "Hiç olay yokken program bitmiyor. CX = 0 iken LOOP önce CX'i azaltır ve 65 536 kez döner."
        : undefined,
    show: [
      { label: "Kapasite", key: `b:${CAP}` },
      { label: "Gün sonu doluluk (0301h)", key: fullAt },
      { label: "Reddedilen giriş (0303h)", key: `b:${REJECT}` },
      { label: "Hatalı çıkış (0304h)", key: `b:${WRONG}` },
    ],
  };
}

const ev = (s: string) => [...s].map((c) => (c === "G" ? GIRIS : CIKIS));

export function cases(): AsmCase[] {
  const list: AsmCase[] = [
    makeCase(
      "ornek-tek-giris",
      "Tek giriş",
      "Örnek",
      { capacity: 5, start: 0, events: ev("G") },
      false,
    ),
    makeCase(
      "ornek-karisik",
      "Art arda giriş ve çıkış",
      "Örnek",
      { capacity: 3, start: 1, events: ev("GGÇGÇÇ") },
      false,
    ),
    makeCase(
      "ornek-dolu",
      "Kapasite üzeri giriş isteği",
      "Örnek",
      { capacity: 2, start: 2, events: ev("GGÇ") },
      false,
    ),
    makeCase(
      "bos-otopark",
      "Boş otopark, hiç olay yok",
      "Boş girdi",
      { capacity: 10, start: 0, events: [] },
      true,
    ),
    makeCase(
      "olaysiz-dolu",
      "Olay yok, otopark yarı dolu",
      "Boş girdi",
      { capacity: 10, start: 4, events: [] },
      true,
    ),
    makeCase(
      "tek-cikis",
      "Tek çıkış",
      "Normal",
      { capacity: 8, start: 5, events: ev("Ç") },
      true,
    ),
    makeCase(
      "bosken-cikis",
      "Boşken çıkış",
      "Sınır değeri",
      { capacity: 4, start: 0, events: ev("ÇÇG") },
      true,
    ),
    makeCase(
      "tam-kapasite",
      "Tam kapasiteye kadar dolma",
      "Sınır değeri",
      { capacity: 4, start: 0, events: ev("GGGG") },
      true,
    ),
    makeCase(
      "kapasite-ustu",
      "Doluyken art arda giriş, sonra boşalma",
      "Sınır değeri",
      { capacity: 3, start: 2, events: ev("GGGGÇÇÇÇÇ") },
      true,
    ),
    makeCase(
      "kapasite-bir",
      "Kapasite 1",
      "Sınır değeri",
      { capacity: 1, start: 0, events: ev("GGÇÇG") },
      true,
    ),
    makeCase(
      "sayac-sifirla",
      "Sayaçlarda önceki günden kalan değer",
      "Başlangıç durumu",
      { capacity: 2, start: 1, events: ev("GGÇÇÇ"), junk: [0x37, 0x09] },
      true,
    ),
    makeCase(
      "buyuk-otopark",
      "Kapasite 200, 60 olay",
      "Sınır değeri",
      {
        capacity: 200,
        start: 190,
        events: ev("G".repeat(30) + "Ç".repeat(30)),
      },
      true,
    ),
  ];
  // Farklı kapasite ve başlangıç değerleri: tohumlu, her açılışta aynı.
  const r = random(0x0715);
  for (let i = 0; i < 8; i++) {
    const capacity = int(r, 1, 40);
    const n = int(r, 1, 40);
    list.push(
      makeCase(
        `rastgele-${i + 1}`,
        `Farklı kapasite ve olaylar ${i + 1}`,
        "Karışık",
        {
          capacity,
          start: int(r, 0, capacity),
          events: Array.from({ length: n }, () => (r() < 0.55 ? GIRIS : CIKIS)),
          junk: i % 2 ? [int(r, 1, 255), int(r, 1, 255)] : undefined,
        },
        true,
      ),
    );
  }
  return list;
}

export const SOLUTION = [
  "        MOV BYTE [0303h], 0     ; reddedilen giriş sayacı",
  "        MOV BYTE [0304h], 0     ; hatalı çıkış sayacı",
  "        MOV AL, [0301h]         ; AL = doluluk",
  "        MOV BL, [0300h]         ; BL = kapasite",
  "        MOV CL, [0302h]",
  "        MOV CH, 0               ; CX = olay sayısı",
  "        MOV SI, 0310h           ; SI = ilk olay",
  "        JCXZ bitti              ; olay yoksa döngüye girme",
  "olay:   MOV DL, [SI]",
  "        CMP DL, 1               ; giriş mi?",
  "        JNE cikis",
  "        CMP AL, BL",
  "        JAE dolu                ; doluluk >= kapasite: reddet",
  "        INC AL",
  "        JMP sonraki",
  "dolu:   INC BYTE [0303h]",
  "        JMP sonraki",
  "cikis:  CMP AL, 0",
  "        JE bos                  ; boşken çıkış: hatalı",
  "        DEC AL",
  "        JMP sonraki",
  "bos:    INC BYTE [0304h]",
  "sonraki: INC SI",
  "        LOOP olay",
  "bitti:  MOV [0301h], AL         ; gün sonu doluluğu",
];

const EVALUATION: AsmEvaluation = { cases };

export const PROJECT: ProjectContent = {
  id: "asm8086.proje.otopark",
  version: 1,
  language: "asm8086",
  scenario:
    "Bir alışveriş merkezinin otoparkında kapıdaki sensör her araç için bir olay kaydeder: giriş isteği ya da çıkış. Gün sonunda bu kayıtlar işlenip otoparkın doluluğu ve sorunlu olaylar raporlanır. Kapasite doluyken bariyer açılmaz; boş otoparktan çıkış kaydı ise sensör hatasıdır.",
  problem: [
    "Bellekteki olay listesini baştan sona sırayla işle. Giriş isteğinde otopark doluysa aracı alma ve reddedilen girişi say; değilse doluluğu bir artır.",
    "Çıkışta otopark boşsa doluluğu değiştirme ve hatalı çıkışı say; değilse doluluğu bir azalt. Liste bitince gün sonu doluluğunu 0301h'ye yaz.",
  ],
  goals: [
    "Bellekten bayt okumak ve yazmak (MOV)",
    "Sayaç artırma ve azaltma (INC, DEC, ADD, SUB)",
    "Sınır denetimi (CMP ve koşullu atlamalar)",
    "Liste üzerinde döngü (LOOP, JCXZ)",
  ],
  io: {
    inputs: [
      "0300h: kapasite (1–200)",
      "0301h: gün başı doluluk (0 ile kapasite arası)",
      "0302h: olay sayısı (0–60)",
      "0310h'den başlayarak olaylar: 1 = giriş isteği, 2 = çıkış",
    ],
    outputs: [
      "0301h: gün sonu doluluk",
      "0303h: reddedilen giriş sayısı",
      "0304h: hatalı çıkış sayısı",
    ],
  },
  layout: {
    head: ["Adres", "Boyut", "Anlamı", "Program"],
    rows: [
      ["0300h", "bayt", "Kapasite", "Yalnız okur"],
      ["0301h", "bayt", "Doluluk", "Okur ve yazar"],
      ["0302h", "bayt", "Olay sayısı", "Yalnız okur"],
      ["0303h", "bayt", "Reddedilen giriş", "Sıfırlar ve yazar"],
      ["0304h", "bayt", "Hatalı çıkış", "Sıfırlar ve yazar"],
      ["0310h…", "bayt dizisi", "Olaylar (1 giriş, 2 çıkış)", "Yalnız okur"],
      ["0200h–02FFh", "—", "Kendi değişkenlerin (DB/DW)", "Serbest"],
    ],
  },
  allowed: [
    "Bütün yazmaçları kullanabilirsin.",
    "Yalnız 0301h, 0303h, 0304h, 0200h–02FFh arası ve yığın değişebilir.",
    "0303h ve 0304h başlangıçta önceki günden kalan bir değer taşıyabilir; program önce sıfırlar.",
  ],
  finish:
    "Program son satırından sonra ya da HLT ile biter. Bittiğinde çıktı adresleri gün sonu değerlerini taşır.",
  starter: [
    "; Otopark sayacı",
    "; Bellek yerleşimi için soldaki 'Bellek ve portlar' tablosuna bak.",
    "",
    "        MOV BYTE [0303h], 0     ; reddedilen giriş",
    "        MOV BYTE [0304h], 0     ; hatalı çıkış",
    "",
    "        ; 1) Doluluğu, kapasiteyi ve olay sayısını yazmaçlara al.",
    "        ; 2) Olay yoksa sona atla.",
    "        ; 3) Her olayı oku: giriş mi çıkış mı? Sınırı denetle.",
    "        ; 4) Gün sonu doluluğunu 0301h'ye yaz.",
    "",
  ],
  requirements: [
    {
      id: "kapasite",
      text: "Otopark doluyken gelen araç alınmaz; doluluk kapasiteyi aşmaz.",
    },
    {
      id: "sifir",
      text: "Boş otoparkta çıkış doluluğu sıfırın altına indirmez.",
    },
    { id: "doluluk", text: "Gün sonu doluluğu 0301h'ye doğru yazılır." },
    {
      id: "sayaclar",
      text: "Reddedilen giriş (0303h) ve hatalı çıkış (0304h) doğru sayılır; sayaçlar önce sıfırlanır.",
    },
    {
      id: "bos-liste",
      text: "Olay listesi boşsa program düzgün biter ve doluluk değişmez.",
    },
    { id: "bellek", text: "Yalnız izin verilen adresler değişir." },
  ],
  milestones: [
    {
      title: "1. Okuma",
      text: "Kapasite, doluluk ve olay sayısını yazmaçlara al; olay listesini SI ile gez.",
      requirements: ["doluluk"],
    },
    {
      title: "2. Sınırlar",
      text: "Girişte kapasiteyi, çıkışta sıfırı denetle.",
      requirements: ["kapasite", "sifir"],
    },
    {
      title: "3. Sorunlu olaylar",
      text: "Reddedilen ve hatalı olayları say.",
      requirements: ["sayaclar"],
    },
    {
      title: "4. Kenar durumlar",
      text: "Boş liste ve dokunulmaması gereken bellek.",
      requirements: ["bos-liste", "bellek"],
    },
  ],
  examples: [
    {
      title: "Örnek gün",
      table: {
        head: [
          "Kapasite",
          "Başlangıç",
          "Olaylar",
          "Doluluk",
          "Reddedilen",
          "Hatalı",
        ],
        rows: [
          ["5", "0", "G", "1", "0", "0"],
          ["3", "1", "G G Ç G Ç Ç", "1", "0", "0"],
          ["2", "2", "G G Ç", "1", "2", "0"],
        ],
      },
    },
  ],
  related: [
    { lessonId: "asm8086.a11-bellek-mov", title: "Bellekten okuma ve yazma" },
    { lessonId: "asm8086.a07-dec", title: "INC ve DEC" },
    { lessonId: "asm8086.a08-cmp-test", title: "CMP ve TEST" },
    { lessonId: "asm8086.a08-atlamalar", title: "Koşullu atlamalar" },
    { lessonId: "asm8086.a09-loop", title: "LOOP" },
    { lessonId: "asm8086.a09-jcxz-loopx", title: "JCXZ ve boş döngü" },
  ],
  help: {
    hint: "Her olay için iki soru var: giriş mi çıkış mı, ve sınırda mıyız?",
    concept: [
      "Doluluğu bir yazmaçta (örneğin AL) tutup sonunda belleğe yazmak, her olayda belleğe gidip gelmekten kolaydır.",
      "Kapasite ile işaretsiz karşılaştırma yapılır: doluluk kapasiteye eşit ya da büyükse giriş reddedilir. Çıkışta doluluk 0 ise çıkış hatalıdır.",
      "LOOP önce CX'i azaltır, sonra sıfır mı diye bakar. CX = 0 ile girilirse 65 536 kez döner; bu yüzden olay sayısı 0 ise döngüye hiç girilmemeli.",
    ],
    lessonsNote:
      "Takıldığın yerin dersini aç; projen otomatik kaydedilir ve dönünce kaldığın yerden sürer.",
    algorithm: [
      "Sayaçları sıfırla. Doluluk, kapasite ve olay sayısını yazmaçlara al.",
      "Olay sayısı 0 ise sona git.",
      "Her olay için: giriş ise doluluk < kapasite olduğunda doluluğu artır, değilse reddedileni artır.",
      "Çıkış ise doluluk > 0 olduğunda doluluğu azalt, değilse hatalı çıkışı artır.",
      "Sonraki olaya geç. Liste bitince doluluğu 0301h'ye yaz.",
    ],
    pseudocode: [
      "reddedilen = 0; hatali = 0",
      "dolu = [0301h]; kap = [0300h]; n = [0302h]; p = 0310h",
      "eğer n = 0 ise bitir",
      "n kez tekrarla:",
      "    olay = [p]",
      "    eğer olay = giriş:",
      "        eğer dolu < kap ise dolu = dolu + 1 değilse reddedilen = reddedilen + 1",
      "    değilse:",
      "        eğer dolu > 0 ise dolu = dolu - 1 değilse hatali = hatali + 1",
      "    p = p + 1",
      "[0301h] = dolu",
    ],
    solution: SOLUTION,
    explained: [
      {
        line: 1,
        text: "Önceki günden kalan değerlere güvenilmez; sayaçlar sıfırlanır.",
      },
      {
        line: 3,
        text: "Doluluk AL'de tutulur; döngü boyunca belleğe yazmak gerekmez.",
      },
      {
        line: 5,
        text: "Olay sayısı bayttır; CX'in üst baytı ayrıca sıfırlanır (satır 6).",
      },
      {
        line: 8,
        text: "CX = 0 iken LOOP 65 536 kez döner. JCXZ boş listeyi baştan ayırır.",
      },
      {
        line: 10,
        text: "Olay kodu 1 ise giriş, değilse çıkış dalına gidilir.",
      },
      {
        line: 13,
        text: "JAE işaretsiz 'büyük ya da eşit'tir: doluluk kapasiteye ulaştıysa araç alınmaz.",
      },
      {
        line: 16,
        text: "Sayaç doğrudan bellekte artırılır; BYTE boyutu belirtir.",
      },
      {
        line: 19,
        text: "Doluluk 0 iken DEC AL, FFh (255) yapardı; önce sıfır denetlenir.",
      },
      {
        line: 23,
        text: "SI bir sonraki olaya ilerler; olaylar bayt olduğu için 1 eklenir.",
      },
      {
        line: 24,
        text: "LOOP CX'i azaltır, sıfır değilse 'olay' etiketine döner.",
      },
      { line: 25, text: "Gün sonu doluluğu tek kez belleğe yazılır." },
    ],
  },
  sources: [
    intel("Bölüm 2.7 Data Transfer Instructions (MOV), s. 2-31 (PDF s. 54)."),
    intel(
      "Bölüm 2.7 Conditional Transfers ve Iteration Control (Jcc, JCXZ, LOOP), s. 2-45 (PDF s. 68).",
    ),
  ],
  evaluation: EVALUATION,
};
