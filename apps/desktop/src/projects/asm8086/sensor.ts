/** Bitirme projesi 3 · Sensör tamponu · Zor (0.6C.12). Kimlik müfredattakiyle aynı.
 * Port ve sensör sanaldır: değerler sim8086 eğitim modelinin port kuyruğundan gelir. */
import { intel } from "../../lessons/asm8086/common.ts";
import type { Init } from "../../lessons/sim8086.ts";
import { int, random } from "../../lessons/types.ts";
import type { ProjectContent } from "../types.ts";
import {
  type AsmCase,
  type AsmCheck,
  type AsmEvaluation,
  memoryOnly,
} from "./evaluator.ts";

const N = 0x300;
const SIZE = 0x302;
const HEAD = 0x303;
const COUNT = 0x304;
const LOST = 0x305;
const BUF = 0x310;
const SENSOR = 0x40;
const REPORT = 0x41;
/** Tamponun çevresi: değişirse bellek bütünlüğü bozulmuştur. */
const GUARD = 0xee;

export interface Batch {
  size: number;
  head: number;
  count: number;
  buffer: number[];
  values: number[];
  junkLost?: number;
}

/** Bağımsız başvuru (sim8086 kullanılmaz). */
export function reference(b: Batch) {
  const buffer = [...b.buffer];
  let head = b.head;
  let count = b.count;
  let lost = 0;
  for (const v of b.values) {
    buffer[head] = v;
    head = (head + 1) % b.size;
    if (count < b.size) count++;
    else lost++;
  }
  return { buffer, head, count, lost };
}

const init = (b: Batch): Init => {
  const out: Init = {
    [`b:${N}`]: b.values.length,
    [`b:${SIZE}`]: b.size,
    [`b:${HEAD}`]: b.head,
    [`b:${COUNT}`]: b.count,
    [`b:${LOST}`]: b.junkLost ?? 0,
  };
  for (let a = 0x306; a < BUF; a++) out[`b:${a}`] = GUARD;
  for (let i = 0; i < b.size; i++) out[`b:${BUF + i}`] = b.buffer[i] ?? 0;
  for (let a = BUF + b.size; a < BUF + b.size + 16; a++) out[`b:${a}`] = GUARD;
  b.values.forEach((v, i) => {
    out[`p:${SENSOR}#${i}`] = v;
  });
  // Fazladan okumada sensör 0 verir; gereksiz okuma ayrıca sayılır.
  out[`p:${SENSOR}#${b.values.length}`] = 0;
  return out;
};

function makeCase(
  id: string,
  title: string,
  group: string,
  b: Batch,
  hidden: boolean,
): AsmCase {
  const want = reference(b);
  const n = b.values.length;
  const checks: AsmCheck[] = [
    {
      requirement: "port",
      ok: (v) => !v.wordRead && v.reads(SENSOR) === n,
      message: (v) =>
        v.wordRead
          ? "Sensör portundan birer bayt oku."
          : v.reads(SENSOR) > n
            ? "Sensör portu gereğinden fazla okunuyor: her okuma bir ölçümü tüketir, fazladan okuma gelecek ölçümü kaybettirir."
            : "Bekleyen ölçümlerin hepsi sensör portundan okunmuyor.",
    },
    {
      requirement: "tampon",
      ok: (v) => want.buffer.every((x, i) => v.value(`b:${BUF + i}`) === x),
      message: (v) => {
        const got = want.buffer.map((_, i) => v.value(`b:${BUF + i}`));
        const shifted = want.buffer.every(
          (_, i) => got[(i + 1) % b.size] === want.buffer[i],
        );
        if (b.size > 1 && shifted)
          return "Ölçümler tamponda bir konum kaymış yazılıyor: önce yaz, sonra yazma konumunu ilerlet.";
        if (want.lost > 0)
          return "Tampon dolunca en eski ölçümün üzerine yazılmıyor; yazma konumu tampon sonunda başa dönmeli.";
        return "Tampondaki ölçümler beklenen konumlarda değil.";
      },
    },
    {
      requirement: "indis",
      ok: (v) =>
        v.value(`b:${HEAD}`) === want.head &&
        v.value(`b:${COUNT}`) === want.count,
      message: (v) => {
        if ((v.value(`b:${HEAD}`) ?? 0) >= b.size)
          return "Yazma konumu tampon boyutuna ulaşınca 0'a dönmüyor.";
        if ((v.value(`b:${COUNT}`) ?? 0) > b.size)
          return "Doluluk tampon boyutunu aşıyor.";
        return "Yazma konumu (0303h) ya da doluluk (0304h) sonraki çağrı için doğru saklanmıyor.";
      },
    },
    {
      requirement: "kayip",
      ok: (v) => v.value(`b:${LOST}`) === want.lost,
      message: b.junkLost
        ? "Üzerine yazılan ölçüm sayacı (0305h) önceki değerinden devam ediyor; bu çağrı için sıfırdan sayılmalı."
        : "Üzerine yazılan ölçüm sayısı (0305h) yanlış.",
    },
    {
      requirement: "rapor",
      ok: (v) => {
        const o = v.outputs(REPORT);
        return (
          !v.wordWrite &&
          !v.readAfterWrite &&
          v.end.io.out.size === 1 &&
          o.length === 1 &&
          o[0] === want.count
        );
      },
      message: (v) =>
        v.wordWrite || v.readAfterWrite || v.end.io.out.size > 1
          ? "Yalnız 41h portuna, okumalar bitince tek bayt yaz."
          : v.outputs(REPORT).length !== 1
            ? "Rapor portuna (41h) tam bir kez, iş bitince yazılmalı."
            : "Rapor portuna yazılan doluluk yanlış.",
    },
    memoryOnly(
      "bellek",
      [
        [HEAD, LOST],
        [BUF, BUF + b.size - 1],
      ],
      "Tampon dışındaki bellek değişti: yazma konumu tampon sınırını aşıyor olabilir.",
    ),
  ];
  return {
    id,
    title,
    group,
    hidden,
    init: init(b),
    checks,
    show: [
      { label: "Tampon boyutu", key: `b:${SIZE}` },
      { label: "Yazma konumu (0303h)", key: `b:${HEAD}` },
      { label: "Doluluk (0304h)", key: `b:${COUNT}` },
      { label: "Üzerine yazılan (0305h)", key: `b:${LOST}` },
      { label: "Sensör okuma sayısı", key: `in:${SENSOR}` },
    ],
    ports: [REPORT],
  };
}

const empty = (size: number) => Array.from({ length: size }, () => 0);
const seq = (from: number, n: number) =>
  Array.from({ length: n }, (_, i) => from + i);

export function cases(): AsmCase[] {
  const list: AsmCase[] = [
    makeCase(
      "ornek-tek",
      "Tek ölçüm",
      "Örnek",
      { size: 4, head: 0, count: 0, buffer: empty(4), values: [21] },
      false,
    ),
    makeCase(
      "ornek-kismi",
      "Kısmen dolu tampona ölçüm",
      "Örnek",
      {
        size: 5,
        head: 2,
        count: 2,
        buffer: [18, 19, 0, 0, 0],
        values: [20, 22],
      },
      false,
    ),
    makeCase(
      "ornek-tasma",
      "Dolu tampon: en eskinin üzerine yaz",
      "Örnek",
      { size: 3, head: 1, count: 3, buffer: [30, 31, 32], values: [40, 41] },
      false,
    ),
    makeCase(
      "veri-yok",
      "Hiç ölçüm yok",
      "Boş girdi",
      { size: 4, head: 1, count: 1, buffer: [0, 9, 0, 0], values: [] },
      true,
    ),
    makeCase(
      "tam-dolu",
      "Tampon tam doluyor",
      "Sınır değeri",
      { size: 4, head: 0, count: 0, buffer: empty(4), values: seq(50, 4) },
      true,
    ),
    makeCase(
      "bir-fazla",
      "Kapasiteden bir fazla",
      "Sınır değeri",
      { size: 4, head: 0, count: 0, buffer: empty(4), values: seq(60, 5) },
      true,
    ),
    makeCase(
      "uc-tur",
      "Birkaç tam tur",
      "Taşma",
      {
        size: 5,
        head: 3,
        count: 5,
        buffer: [1, 2, 3, 4, 5],
        values: seq(100, 17),
      },
      true,
    ),
    makeCase(
      "boyut-bir",
      "Tampon boyutu 1",
      "Sınır değeri",
      { size: 1, head: 0, count: 1, buffer: [7], values: [8, 9, 10] },
      true,
    ),
    makeCase(
      "sona-yakin",
      "Yazma konumu son hücrede",
      "Sınır değeri",
      {
        size: 6,
        head: 5,
        count: 4,
        buffer: [1, 0, 0, 0, 0, 2],
        values: [11, 12, 13],
      },
      true,
    ),
    makeCase(
      "sayac-sifirla",
      "Üzerine yazılan sayacında eski değer",
      "Başlangıç durumu",
      {
        size: 2,
        head: 0,
        count: 2,
        buffer: [5, 6],
        values: [7, 8, 9],
        junkLost: 0x2a,
      },
      true,
    ),
    makeCase(
      "en-buyuk",
      "En büyük tampon, 100 ölçüm",
      "Sınır değeri",
      {
        size: 32,
        head: 31,
        count: 31,
        buffer: seq(1, 32),
        values: seq(120, 100).map((v) => v & 0xff),
      },
      true,
    ),
  ];
  const r = random(0x5e45);
  for (let i = 0; i < 6; i++) {
    const size = int(r, 1, 32);
    const count = int(r, 0, size);
    const head = count === size ? int(r, 0, size - 1) : count;
    list.push(
      makeCase(
        `rastgele-${i + 1}`,
        `Farklı boyut ve ölçümler ${i + 1}`,
        "Karışık",
        {
          size,
          head,
          count,
          buffer: Array.from({ length: size }, (_, k) =>
            k < count || count === size ? int(r, 1, 255) : 0,
          ),
          values: Array.from({ length: int(r, 1, 70) }, () => int(r, 1, 255)),
          junkLost: i % 2 ? int(r, 1, 200) : undefined,
        },
        true,
      ),
    );
  }
  return list;
}

export const SOLUTION = [
  "        MOV BYTE [0305h], 0     ; bu çağrıda üzerine yazılanlar",
  "        MOV CL, [0300h]",
  "        MOV CH, 0               ; CX = bekleyen ölçüm",
  "        JCXZ rapor",
  "        MOV BL, [0303h]",
  "        MOV BH, 0               ; BX = yazma konumu",
  "        MOV DL, [0304h]         ; DL = doluluk",
  "        MOV DH, [0302h]         ; DH = tampon boyutu",
  "olcum:  IN AL, 40h              ; bir ölçüm oku",
  "        MOV [BX+0310h], AL      ; konuma yaz",
  "        INC BL",
  "        CMP BL, DH",
  "        JB yer_var",
  "        MOV BL, 0               ; sona gelindi: başa dön",
  "yer_var: CMP DL, DH",
  "        JAE dolu",
  "        INC DL                  ; tampon henüz dolmadı",
  "        JMP sonraki",
  "dolu:   INC BYTE [0305h]        ; en eski ölçüm silindi",
  "sonraki: LOOP olcum",
  "        MOV [0303h], BL",
  "        MOV [0304h], DL",
  "rapor:  MOV AL, [0304h]",
  "        OUT 41h, AL             ; doluluğu raporla",
];

const EVALUATION: AsmEvaluation = { cases };

export const PROJECT: ProjectContent = {
  id: "asm8086.proje.sensor-tamponu",
  version: 1,
  language: "asm8086",
  scenario:
    "Bir seradaki sıcaklık sensörü ölçümlerini bir giriş portuna bırakır. Denetim kartının belleği küçüktür; son ölçümler sabit boyutlu döngüsel bir tamponda tutulur. Tampon dolunca en eski ölçüm silinir, yeni ölçüm onun yerine yazılır. Program belirli aralıklarla çağrılır ve bekleyen ölçümleri tampona aktarır. Port ve sensör bu eğitim modelinde sanaldır; gerçek donanıma erişilmez.",
  problem: [
    "0300h'deki sayı kadar ölçümü 40h portundan oku ve her birini tamponda yazma konumuna yaz; yazma konumunu bir ilerlet, tampon sonuna gelince 0'a döndür.",
    "Tampon dolu değilse doluluğu artır; doluysa en eski ölçüm silinmiştir, 0305h sayacını artır. Yazma konumunu ve doluluğu bir sonraki çağrı için sakla. İş bitince doluluğu 41h portuna bir kez yaz.",
  ],
  goals: [
    "Sanal port okuma ve yazma (IN, OUT)",
    "Döngüsel tampon ve indis hesabı",
    "Bellek sınırlarının içinde kalmak",
    "Koşullar ve döngüler",
  ],
  io: {
    inputs: [
      "0300h: bekleyen ölçüm sayısı (0–100)",
      "0302h: tampon boyutu (1–32)",
      "0303h: yazma konumu (0 ile boyut − 1 arası)",
      "0304h: doluluk (0 ile boyut arası)",
      "0310h'den başlayarak tampon (boyut kadar bayt)",
      "Port 40h: her okumada sıradaki ölçüm (bayt)",
    ],
    outputs: [
      "Tampon, 0303h yazma konumu ve 0304h doluluk güncellenir",
      "0305h: bu çağrıda üzerine yazılan ölçüm sayısı",
      "Port 41h: iş bitince bir kez, doluluk",
    ],
  },
  layout: {
    head: ["Adres / port", "Boyut", "Anlamı", "Program"],
    rows: [
      ["0300h", "bayt", "Bekleyen ölçüm sayısı", "Yalnız okur"],
      ["0302h", "bayt", "Tampon boyutu", "Yalnız okur"],
      ["0303h", "bayt", "Yazma konumu", "Okur ve yazar"],
      ["0304h", "bayt", "Doluluk", "Okur ve yazar"],
      ["0305h", "bayt", "Üzerine yazılan ölçüm", "Sıfırlar ve yazar"],
      ["0306h–030Fh", "—", "Başka verilerin alanı", "Dokunmaz"],
      [
        "0310h…",
        "boyut kadar bayt",
        "Döngüsel tampon",
        "Yalnız tampon içine yazar",
      ],
      ["Tampondan sonrası", "—", "Başka verilerin alanı", "Dokunmaz"],
      ["Port 40h", "bayt", "Sensör ölçümü", "Ölçüm sayısı kadar okur"],
      ["Port 41h", "bayt", "Rapor", "Bir kez yazar"],
    ],
  },
  allowed: [
    "Bütün yazmaçları kullanabilirsin.",
    "Yalnız 0303h–0305h, tamponun kendisi, 0200h–02FFh arası ve yığın değişebilir.",
    "Sensör portundan bekleyen ölçüm sayısı kadar okunur; fazladan okuma ölçüm kaybettirir.",
  ],
  finish:
    "Program son satırından sonra ya da HLT ile biter. Rapor portuna tam bir kez yazılmış olmalıdır.",
  starter: [
    "; Sensör tamponu",
    "; Bellek ve port yerleşimi için soldaki tabloya bak.",
    "",
    "        MOV BYTE [0305h], 0     ; bu çağrıda üzerine yazılan ölçüm",
    "",
    "        ; 1) Bekleyen ölçüm sayısını al; hiç yoksa rapora geç.",
    "        ; 2) Her ölçüm: oku, yazma konumuna yaz, konumu ilerlet.",
    "        ; 3) Doluluğu ya da üzerine yazılan sayacını güncelle.",
    "        ; 4) Konumu ve doluluğu sakla, doluluğu 41h portuna yaz.",
    "",
  ],
  requirements: [
    {
      id: "port",
      text: "Sensör portundan bekleyen ölçüm sayısı kadar okunur; gereksiz okuma yapılmaz.",
    },
    {
      id: "tampon",
      text: "Ölçümler sırayla yazma konumuna yazılır; tampon dolunca en eski ölçümün üzerine yazılır.",
    },
    {
      id: "indis",
      text: "Yazma konumu tampon sonunda başa döner; konum ve doluluk saklanır.",
    },
    {
      id: "kayip",
      text: "Üzerine yazılan ölçüm sayısı 0305h'de doğru tutulur.",
    },
    { id: "rapor", text: "İş bitince doluluk 41h portuna bir kez yazılır." },
    {
      id: "bellek",
      text: "Tampon ve izin verilen adresler dışındaki bellek değişmez.",
    },
  ],
  milestones: [
    {
      title: "1. Okuma",
      text: "Bekleyen ölçümleri porttan oku; sayı 0 ise döngüye girme.",
      requirements: ["port"],
    },
    {
      title: "2. Yazma ve başa dönme",
      text: "Ölçümü konuma yaz, konumu ilerlet, sonda başa döndür.",
      requirements: ["tampon", "indis", "bellek"],
    },
    {
      title: "3. Taşma",
      text: "Doluluğu ve üzerine yazılan sayacını güncelle.",
      requirements: ["kayip", "indis"],
    },
    {
      title: "4. Rapor",
      text: "Durumu sakla, doluluğu rapor portuna yaz.",
      requirements: ["rapor"],
    },
  ],
  examples: [
    {
      title: "Örnek çağrılar",
      table: {
        head: [
          "Boyut",
          "Konum",
          "Doluluk",
          "Tampon (önce)",
          "Ölçümler",
          "Tampon (sonra)",
          "Konum",
          "Doluluk",
          "0305h",
        ],
        rows: [
          ["4", "0", "0", "0 0 0 0", "21", "21 0 0 0", "1", "1", "0"],
          [
            "5",
            "2",
            "2",
            "18 19 0 0 0",
            "20 22",
            "18 19 20 22 0",
            "4",
            "4",
            "0",
          ],
          ["3", "1", "3", "30 31 32", "40 41", "30 40 41", "0", "3", "2"],
        ],
      },
    },
  ],
  related: [
    { lessonId: "asm8086.a16-port", title: "IN ve OUT" },
    { lessonId: "asm8086.a11-adresleme-modlari", title: "Adresleme modları" },
    { lessonId: "asm8086.a11-dizi-erisimi", title: "Dizi erişimi" },
    { lessonId: "asm8086.a08-karar-kaliplari", title: "Karar kalıpları" },
    { lessonId: "asm8086.a09-dongu-kaliplari", title: "Döngü kalıpları" },
  ],
  help: {
    hint: "Önce yaz, sonra yazma konumunu ilerlet. Konum tampon boyutuna ulaştıysa 0 yap.",
    concept: [
      "Döngüsel tamponda yeni veri her zaman yazma konumuna yazılır. Tampon doluyken yazma konumu tam olarak en eski ölçümü gösterir; bu yüzden taşma için ayrı bir silme işi gerekmez.",
      "Doluluk tampon boyutunu geçmez. Dolu tampona yazmak doluluğu artırmaz, yalnız silinen ölçüm sayısını artırır.",
      "Port okuması bellek okumaya benzemez: her IN bekleyen ölçümlerden birini tüketir. Aynı ölçümü iki kez kullanman gerekirse yazmaçta tut, portu yeniden okuma.",
    ],
    lessonsNote:
      "IN ve OUT dersi ile adresleme modları dersine dönebilirsin; projen kaydedilir.",
    algorithm: [
      "Silinen sayacını sıfırla. Bekleyen ölçüm sayısı 0 ise rapor adımına geç.",
      "Yazma konumunu, doluluğu ve boyutu yazmaçlara al.",
      "Her ölçüm için: porttan oku, tampon başlangıcı + konum adresine yaz.",
      "Konumu artır; boyuta eşitse 0 yap.",
      "Doluluk boyuttan küçükse artır, değilse silinen sayacını artır.",
      "Döngü bitince konumu ve doluluğu belleğe yaz, doluluğu rapor portuna gönder.",
    ],
    pseudocode: [
      "silinen = 0",
      "n = [0300h]",
      "eğer n > 0:",
      "    konum = [0303h]; dolu = [0304h]; boyut = [0302h]",
      "    n kez:",
      "        olcum = port_oku(40h)",
      "        tampon[konum] = olcum",
      "        konum = konum + 1; eğer konum = boyut ise konum = 0",
      "        eğer dolu < boyut ise dolu = dolu + 1 değilse silinen = silinen + 1",
      "    [0303h] = konum; [0304h] = dolu",
      "port_yaz(41h, [0304h])",
    ],
    solution: SOLUTION,
    explained: [
      {
        line: 1,
        text: "Sayaç her çağrıda sıfırdan başlar; önceki çağrının değeri kullanılmaz.",
      },
      {
        line: 4,
        text: "Hiç ölçüm yoksa döngü atlanır, ama rapor yine yazılır.",
      },
      {
        line: 6,
        text: "BX adreslemede kullanılacağı için üst baytı sıfırlanır.",
      },
      {
        line: 9,
        text: "Her IN sanal sensörden bir ölçüm tüketir; döngü ölçüm sayısı kadar döner.",
      },
      {
        line: 10,
        text: "Taban adres + konum: tampon başlangıcından konum kadar ileri.",
      },
      {
        line: 12,
        text: "Konum boyuta ulaştıysa tampon sonu geçilmiştir; başa dönülür.",
      },
      {
        line: 15,
        text: "Doluluk boyuta ulaştıysa yazılan ölçüm en eskinin üzerine geldi.",
      },
      { line: 19, text: "Silinen ölçüm doğrudan bellekte sayılır." },
      { line: 21, text: "Konum ve doluluk bir sonraki çağrı için saklanır." },
      { line: 24, text: "Rapor portuna tek kez, iş bitince yazılır." },
    ],
  },
  sources: [
    intel("Input/Output, s. 2-15 (PDF s. 38): G/Ç uzayı ve portlar."),
    intel(
      "Bölüm 2.8 Addressing Modes, s. 2-68 (PDF s. 91): taban ve yerinden adresleme.",
    ),
  ],
  evaluation: EVALUATION,
};
