/** Bitirme projesi 2 · Depo sayım denetimi · Orta (0.6C.12). Kimlik müfredattakiyle aynı. */
import { intel } from "../../lessons/asm8086/common.ts";
import type { Init } from "../../lessons/sim8086.ts";
import { int, random } from "../../lessons/types.ts";
import type { ProjectContent } from "../types.ts";
import {
  type AsmCase,
  type AsmCheck,
  type AsmEvaluation,
  expectValue,
  memoryOnly,
} from "./evaluator.ts";

const N_STOCK = 0x300;
const N_COUNT = 0x302;
const STOCK = 0x310;
const COUNTED = 0x380;
const DONE = 0x3fe;
const DIFF = 0x400;
const POS = 0x402;
/** Sürücünün yordamdan önce kurduğu, dönüşte aynı kalması gereken değerler. */
const KEEP = { BP: 0x5a5a, SI: STOCK, DI: COUNTED, BX: POS };

/** Ana program: değerlendirici öğrencinin yordamından önce ekler (K40 "yöntem"). */
export const DRIVER = [
  "        MOV SI, 0310h",
  "        MOV DI, 0380h",
  "        MOV CX, [0300h]",
  "        MOV DX, [0302h]",
  "        MOV BX, 0402h",
  "        CALL karsilastir",
  "        MOV [0400h], AX",
  "        MOV BYTE [03FEh], 1",
  "        HLT",
];

export interface Lists {
  stock: number[];
  counted: number[];
}

/** Bağımsız başvuru (sim8086 kullanılmaz). */
export function reference(l: Lists) {
  if (l.stock.length !== l.counted.length) return { diff: 0xffff, pos: [] };
  const pos = l.stock.flatMap((v, i) => (v !== l.counted[i] ? [i] : []));
  return { diff: pos.length, pos };
}

const init = (l: Lists): Init => ({
  [`w:${N_STOCK}`]: l.stock.length,
  [`w:${N_COUNT}`]: l.counted.length,
  BP: KEEP.BP,
  ...Object.fromEntries(l.stock.map((v, i) => [`w:${STOCK + 2 * i}`, v])),
  ...Object.fromEntries(l.counted.map((v, i) => [`w:${COUNTED + 2 * i}`, v])),
});

function makeCase(
  id: string,
  title: string,
  group: string,
  l: Lists,
  hidden: boolean,
): AsmCase {
  const want = reference(l);
  const keep: AsmCheck[] = [
    ...(Object.entries(KEEP) as [string, number][]).map(([reg, val]) =>
      expectValue(
        "koruma",
        reg,
        val,
        `Yordam dönüşünde ${reg} çağırandaki değerinde değil; yordam bu yazmacı korumalı.`,
      ),
    ),
    expectValue(
      "koruma",
      "CX",
      l.stock.length,
      "Yordam dönüşünde CX çağırandaki değerinde değil; döngü sayacını korumalısın.",
    ),
    expectValue(
      "koruma",
      "DX",
      l.counted.length,
      "Yordam dönüşünde DX çağırandaki değerinde değil.",
    ),
  ];
  const checks: AsmCheck[] = [
    {
      requirement: "donus",
      ok: (v) => v.returned && v.value(`b:${DONE}`) === 1,
      message:
        "Yordam çağırana dönmedi: RET eksik olabilir ya da yığında fazladan değer kaldığı için yanlış adrese dönüldü.",
    },
    {
      requirement: "yigin",
      ok: (v) => v.value("SP") === 0xfffe,
      message:
        "Yordam dönüşünde SP başlangıç değerine dönmüyor: PUSH ve POP sayıları eşit değil.",
    },
    {
      requirement: "fark-sayisi",
      ok: (v) => v.value(`w:${DIFF}`) === want.diff,
      message:
        want.diff === 0xffff
          ? "Liste uzunlukları farklıyken AX = 0FFFFh dönmeli."
          : want.diff === 0
            ? "Listeler eşitken fark sayısı 0 olmalı."
            : "Fark sayısı (AX) beklenenden farklı.",
    },
    ...keep,
    memoryOnly(
      "bellek",
      [
        ...(want.pos.length
          ? [[POS, POS + want.pos.length - 1] as [number, number]]
          : []),
      ],
      want.diff === 0xffff
        ? "Uzunluklar farklıyken konum listesine bir şey yazılmamalı."
        : "Stok listeleri ya da konum listesinin dışındaki bellek değişti.",
    ),
  ];
  if (want.pos.length)
    checks.push({
      requirement: "konumlar",
      ok: (v) =>
        want.pos.every(
          (p, i) => v.writes.has(POS + i) && v.value(`b:${POS + i}`) === p,
        ),
      message: (v) => {
        const got = want.pos.map((_, i) => v.value(`b:${POS + i}`));
        if (want.pos.every((p, i) => got[i] === p + 1))
          return "Fark konumları birer fazla: ilk ürünün konumu 0'dır.";
        if (want.pos.every((p, i) => got[i] === 2 * p))
          return "Fark konumları bayt uzaklığı gibi yazılmış: konum, ürünün sıra numarasıdır (sözcük başına bir).";
        return "Fark konumları beklenen sırada değil.";
      },
    });
  return {
    id,
    title,
    group,
    hidden,
    init: init(l),
    checks,
    show: [
      { label: "Ürün sayısı (kayıt / sayım)", key: `w:${N_STOCK}` },
      { label: "Fark sayısı (0400h)", key: `w:${DIFF}`, hex: true },
      ...want.pos.slice(0, 6).map((_, i) => ({
        label: `${i + 1}. fark konumu`,
        key: `b:${POS + i}`,
      })),
    ],
  };
}

const sameAs = (a: number[]) => [...a];

export function cases(): AsmCase[] {
  const a = [120, 45, 300, 8, 1500];
  const list: AsmCase[] = [
    makeCase(
      "ornek-esit",
      "Tamamen eşit listeler",
      "Örnek",
      { stock: [10, 20, 30, 40], counted: [10, 20, 30, 40] },
      false,
    ),
    makeCase(
      "ornek-tek",
      "Tek farklı ürün",
      "Örnek",
      { stock: a, counted: [120, 45, 299, 8, 1500] },
      false,
    ),
    makeCase(
      "ornek-coklu",
      "Birden fazla farklı ürün",
      "Örnek",
      { stock: [5, 6, 7, 8, 9, 10], counted: [5, 0, 7, 80, 9, 11] },
      false,
    ),
    makeCase("bos", "Boş liste", "Boş girdi", { stock: [], counted: [] }, true),
    makeCase(
      "hepsi-farkli",
      "Bütün ürünler farklı",
      "Normal",
      { stock: [1, 2, 3, 4, 5, 6], counted: [2, 3, 4, 5, 6, 7] },
      true,
    ),
    makeCase(
      "ilk-son",
      "İlk ve son ürün farklı",
      "Sınır değeri",
      { stock: [9, 9, 9, 9, 9, 9, 9], counted: [8, 9, 9, 9, 9, 9, 10] },
      true,
    ),
    makeCase(
      "uzunluk",
      "Liste uzunlukları farklı",
      "Tanımlı davranış",
      { stock: [1, 2, 3, 4, 5], counted: [1, 2, 3, 4] },
      true,
    ),
    makeCase(
      "uzunluk-bos",
      "Sayım listesi boş, kayıt dolu",
      "Tanımlı davranış",
      { stock: [7, 8], counted: [] },
      true,
    ),
    makeCase(
      "ust-bayt",
      "Yalnız üst baytı farklı sayılar",
      "Sınır değeri",
      { stock: [0x0105, 0x2000, 0xffff], counted: [0x0205, 0x2100, 0xff00] },
      true,
    ),
    makeCase(
      "tek-urun",
      "Tek ürünlü, eşit liste",
      "Sınır değeri",
      { stock: [65535], counted: sameAs([65535]) },
      true,
    ),
  ];
  const r = random(0x0de90);
  for (let i = 0; i < 6; i++) {
    const n = i === 0 ? 50 : int(r, 2, 30);
    const stock = Array.from({ length: n }, () => int(r, 0, 0xffff));
    const counted = stock.map((v) =>
      r() < 0.3 ? (v + int(r, 1, 0xfffe)) & 0xffff : v,
    );
    list.push(
      makeCase(
        `rastgele-${i + 1}`,
        `Karışık depo ${i + 1} (${n} ürün)`,
        "Karışık",
        { stock, counted },
        true,
      ),
    );
  }
  return list;
}

export const SOLUTION = [
  "; karsilastir: SI = kayıt, DI = sayım, CX/DX = uzunluklar, BX = konum listesi",
  "; Dönüş: AX = fark sayısı (uzunluklar farklıysa 0FFFFh). AX dışındakiler korunur.",
  "karsilastir:",
  "        PUSH BX",
  "        PUSH CX",
  "        PUSH DX",
  "        PUSH SI",
  "        PUSH DI",
  "        PUSH BP",
  "        MOV AX, 0FFFFh",
  "        CMP CX, DX",
  "        JNE son                 ; uzunluklar farklı",
  "        MOV AX, 0               ; fark sayısı",
  "        MOV BP, 0               ; ürün sırası",
  "        JCXZ son",
  "dongu:  MOV DX, [SI]",
  "        CMP DX, [DI]            ; sözcük karşılaştırma",
  "        JE ayni",
  "        MOV DX, BP",
  "        MOV [BX], DL            ; konumu yaz",
  "        INC BX",
  "        INC AX",
  "ayni:   ADD SI, 2",
  "        ADD DI, 2",
  "        INC BP",
  "        LOOP dongu",
  "son:    POP BP",
  "        POP DI",
  "        POP SI",
  "        POP DX",
  "        POP CX",
  "        POP BX",
  "        RET",
];

const EVALUATION: AsmEvaluation = {
  cases,
  driver: DRIVER,
  statics: [
    {
      requirement: "yordam",
      ok: ({ ops }) => ops.includes("RET"),
      message:
        "Karşılaştırma karsilastir yordamında yapılmalı ve yordam RET ile dönmeli.",
    },
  ],
};

export const PROJECT: ProjectContent = {
  id: "asm8086.proje.depo-sayim",
  version: 1,
  language: "asm8086",
  scenario:
    "Bir depoda ay sonunda raflar elle sayılır. Bilgisayardaki kayıtlı stok listesiyle sayım listesi aynı sırada ürün ürün karşılaştırılır; tutmayan ürünlerin sıra numaraları denetçiye verilir. Karşılaştırma başka programların da çağıracağı bir yordamdır.",
  problem: [
    "karsilastir adlı bir yordam yaz. Yordam iki sözcük dizisini sırayla karşılaştırır, farklı olan ürünlerin sıra numaralarını (0'dan başlayarak) BX'in gösterdiği yere bayt olarak yazar ve fark sayısını AX'te döndürür.",
    "Uzunluklar farklıysa karşılaştırma yapılmaz: AX = 0FFFFh döner ve konum listesine hiçbir şey yazılmaz. Yordam AX dışındaki yazmaçları çağırandaki değerinde bırakır.",
    "Ana programı (sınama sürücüsü) değerlendirici ekler; sen yalnız yordamı yazarsın.",
  ],
  goals: [
    "Sözcük dizilerini indisle gezmek (SI, DI, BX ile adresleme)",
    "Bellekteki değerleri karşılaştırmak",
    "Yordam yazmak: CALL ve RET",
    "Yığın dengesi ve yazmaç koruma (PUSH ve POP)",
  ],
  io: {
    inputs: [
      "SI = kayıtlı stok listesinin adresi (0310h), DI = sayım listesinin adresi (0380h)",
      "CX = kayıtlı ürün sayısı, DX = sayılan ürün sayısı (0–50)",
      "BX = konum listesinin adresi (0402h)",
      "Her ürün bir sözcüktür (0–65535).",
    ],
    outputs: [
      "AX = fark sayısı; uzunluklar farklıysa 0FFFFh (sürücü 0400h'ye yazar)",
      "BX'ten başlayarak fark konumları, her biri bir bayt, küçükten büyüğe",
    ],
  },
  layout: {
    head: ["Adres", "Boyut", "Anlamı", "Yordam"],
    rows: [
      ["0300h", "sözcük", "Kayıtlı ürün sayısı", "Okumaz (CX'te gelir)"],
      ["0302h", "sözcük", "Sayılan ürün sayısı", "Okumaz (DX'te gelir)"],
      ["0310h…", "sözcük dizisi", "Kayıtlı stok", "Yalnız okur"],
      ["0380h…", "sözcük dizisi", "Sayım", "Yalnız okur"],
      [
        "0402h…",
        "bayt dizisi",
        "Fark konumları",
        "Yalnız fark sayısı kadar yazar",
      ],
      [
        "0400h, 03FEh",
        "—",
        "Sürücünün yazdığı sonuç ve dönüş işareti",
        "Dokunmaz",
      ],
      ["0200h–02FFh", "—", "Kendi değişkenlerin", "Serbest"],
    ],
  },
  allowed: [
    "AX sonuç taşır; BX, CX, DX, SI, DI ve BP dönüşte çağırandaki değerinde olmalı.",
    "Stok ve sayım listeleri değişmemeli.",
    "Konum listesine yalnız fark sayısı kadar bayt yazılır.",
  ],
  finish:
    "Yordam RET ile döner; sürücü AX'i 0400h'ye yazar ve HLT ile biter. Yığın dönüşte dengeli olmalı.",
  starter: [
    "; karsilastir yordamı",
    "; Giriş : SI = kayıtlı stok, DI = sayım (sözcük dizileri)",
    ";         CX = kayıtlı ürün sayısı, DX = sayılan ürün sayısı",
    ";         BX = fark konumlarının yazılacağı adres",
    "; Çıkış : AX = fark sayısı (uzunluklar farklıysa 0FFFFh)",
    "; AX dışındaki yazmaçlar korunur.",
    "",
    "karsilastir:",
    "        ; kullanacağın yazmaçları sakla",
    "",
    "        ; karşılaştırma döngüsü",
    "",
    "        ; sakladıklarını ters sırayla geri al",
    "        RET",
  ],
  requirements: [
    {
      id: "yordam",
      text: "Karşılaştırma karsilastir yordamında yapılır ve RET ile dönülür.",
    },
    {
      id: "fark-sayisi",
      text: "Fark sayısı AX'te döner; uzunluklar farklıysa 0FFFFh.",
    },
    {
      id: "konumlar",
      text: "Farklı ürünlerin sıra numaraları küçükten büyüğe bayt olarak yazılır.",
    },
    { id: "donus", text: "Yordam çağırana döner." },
    { id: "yigin", text: "Dönüşte yığın dengelidir (SP başlangıç değerinde)." },
    { id: "koruma", text: "AX dışındaki yazmaçlar korunur." },
    { id: "bellek", text: "Listeler ve izin verilmeyen bellek değişmez." },
  ],
  milestones: [
    {
      title: "1. Yordam iskeleti",
      text: "karsilastir etiketi ve RET; sürücü yordamı çağırıp dönebilmeli.",
      requirements: ["yordam", "donus"],
    },
    {
      title: "2. Uzunluk denetimi",
      text: "Uzunluklar farklıysa 0FFFFh döndür.",
      requirements: ["fark-sayisi"],
    },
    {
      title: "3. Karşılaştırma",
      text: "Sözcükleri sırayla karşılaştır, farkları say ve konumlarını yaz.",
      requirements: ["fark-sayisi", "konumlar"],
    },
    {
      title: "4. Koruma",
      text: "Kullandığın yazmaçları sakla ve geri al; yığını dengede bırak.",
      requirements: ["koruma", "yigin", "bellek"],
    },
  ],
  examples: [
    {
      title: "Örnek sayımlar",
      table: {
        head: ["Kayıt", "Sayım", "AX", "Konumlar"],
        rows: [
          ["10 20 30 40", "10 20 30 40", "0", "—"],
          ["120 45 300 8 1500", "120 45 299 8 1500", "1", "2"],
          ["5 6 7 8 9 10", "5 0 7 80 9 11", "3", "1 3 5"],
          ["1 2 3 4 5", "1 2 3 4", "0FFFFh", "—"],
        ],
      },
    },
  ],
  related: [
    { lessonId: "asm8086.a11-dizi-erisimi", title: "Dizi erişimi" },
    { lessonId: "asm8086.a11-adresleme-modlari", title: "Adresleme modları" },
    { lessonId: "asm8086.a14-yigin", title: "Yığın, PUSH ve POP" },
    { lessonId: "asm8086.a14-call-ret", title: "CALL ve RET" },
    { lessonId: "asm8086.a14-parametre", title: "Yordam parametreleri" },
    { lessonId: "asm8086.a09-jcxz-loopx", title: "JCXZ ve boş döngü" },
  ],
  help: {
    hint: "Yordamın ilk işi kullanacağı yazmaçları saklamak, son işi onları ters sırayla geri almak olsun.",
    concept: [
      "Listeler sözcük dizisidir: bir sonraki ürüne geçmek için adres 2 artar, ama ürünün sıra numarası 1 artar. İkisini ayrı tut.",
      "CMP DX, [DI] sözcük karşılaştırır. Yalnız alt baytları karşılaştırırsan üst baytı farklı ürünleri kaçırırsın.",
      "Yığın son giren ilk çıkar: PUSH BX, PUSH CX yaptıysan POP CX, POP BX sırasıyla geri alırsın. Fazladan kalan bir PUSH, RET'in yanlış adrese dönmesine yol açar.",
    ],
    lessonsNote: "Yığın ve yordam derslerine dönebilirsin; projen kaydedilir.",
    algorithm: [
      "Kullanacağın yazmaçları PUSH ile sakla.",
      "CX ve DX farklıysa AX = 0FFFFh yap ve sona git.",
      "AX = 0, sıra = 0. CX = 0 ise sona git.",
      "Her ürün için: [SI] ile [DI] farklıysa sırayı [BX]'e yaz, BX'i ve AX'i artır.",
      "SI ve DI'ya 2, sıraya 1 ekle; CX kez tekrarla.",
      "Sakladığın yazmaçları ters sırayla POP et ve RET ile dön.",
    ],
    pseudocode: [
      "karsilastir(SI, DI, CX, DX, BX):",
      "    sakla(BX, CX, DX, SI, DI, BP)",
      "    AX = FFFFh",
      "    eğer CX ≠ DX ise git son",
      "    AX = 0; sira = 0",
      "    CX kez:",
      "        eğer sözcük[SI] ≠ sözcük[DI]:",
      "            bayt[BX] = sira; BX = BX + 1; AX = AX + 1",
      "        SI = SI + 2; DI = DI + 2; sira = sira + 1",
      "son:",
      "    geri_al(BP, DI, SI, DX, CX, BX)",
      "    dön",
    ],
    solution: SOLUTION,
    explained: [
      {
        line: 3,
        text: "Sürücü CALL karsilastir ile buraya gelir; dönüş adresi yığındadır.",
      },
      {
        line: 4,
        text: "AX dışındaki her kullanılan yazmaç saklanır; çağıranın değerleri bozulmaz.",
      },
      { line: 10, text: "Uzunluklar farklıysa sonuç baştan 0FFFFh'tir." },
      {
        line: 14,
        text: "BP ürün sırasını tutar; adresler 2'şer, sıra 1'er artar.",
      },
      { line: 15, text: "Boş listede LOOP'a hiç girilmez." },
      {
        line: 17,
        text: "Sözcük karşılaştırma: üst baytı farklı ürünler de yakalanır.",
      },
      {
        line: 19,
        text: "BP'nin 8 bitlik parçası yoktur; sıra DX üzerinden DL olarak yazılır.",
      },
      {
        line: 23,
        text: "Sözcük dizisinde bir sonraki ürün 2 bayt ileridedir.",
      },
      {
        line: 27,
        text: "Yazmaçlar saklandığı sıranın tersiyle geri alınır; SP başlangıç değerine döner.",
      },
      { line: 33, text: "RET yığındaki dönüş adresine, sürücüye döner." },
    ],
  },
  sources: [
    intel("Stack Implementation, s. 2-14 (PDF s. 37)."),
    intel(
      "Bölüm 2.7 Unconditional Transfers (CALL, RET), s. 2-43 (PDF s. 66).",
    ),
    intel("Bölüm 2.8 Addressing Modes, s. 2-68 (PDF s. 91)."),
  ],
  evaluation: EVALUATION,
};
