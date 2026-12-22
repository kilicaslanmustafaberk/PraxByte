/**
 * SQL bitirme projelerinin görev tanımı (0.8.5). Uygulama sorgu çalıştırmaz: beklenen sonuç yazarın
 * hesabıdır, örnek çözüm ve diğer doğru yazımlar tools/egitim/sql-dogrula.mjs içinde ayrı bir motorda
 * (SQLite) yürütülüp bununla karşılaştırılır. `sonucFarki` metne değil sonuca bakar; ileride gerçek
 * SQL Server bağlandığında öğrencinin sonucu da aynı fonksiyonla karşılaştırılabilir.
 */
import type { Deger, Tablo } from "../../lessons/tsql/tablo.ts";
import type { ProjectContent } from "../types.ts";

export interface BeklenenSonuc {
  /** [ad, tür] */
  sutunlar: [string, string][];
  satirlar: Deger[][];
}

/** Veri değiştiren görevin denemesi: çözümün sonuna eklenen çağrı ve tabloların son hâli. */
export interface Deneme {
  ad: string;
  /** Çözümdeki bir metnin yerine yazılacak metin (ör. farklı adet). */
  degistir?: [string, string];
  cagri?: string[];
  /** Beklenen hata numarası ve iletisi. */
  hata?: { no: number; ileti: string };
  ileti?: string;
  /** Tablo adı → eklenen ya da değişen satırlar (ilk sütun birincil anahtardır). Boşsa hiçbir tablo değişmez. */
  degisen: Record<string, Deger[][]>;
}

export interface SqlGorev {
  id: string;
  baslik: string;
  istek: string;
  kurallar: string[];
  /** Verideki sınır durumu: sonucu yanlış çıkaran ayrıntı. */
  sinir: string;
  sirali?: boolean;
  beklenen?: BeklenenSonuc;
  denemeler?: Deneme[];
  /** Sırayla açılır; örnek çözüm en sonda gelir. */
  ipuclari: string[];
  cozum: string[];
  aciklama: { line: number; text: string }[];
  /** Aynı sonucu veren başka yazımlar. */
  diger: { ad: string; sql: string[] }[];
  /** Çalışan ama yanlış sonuç veren yaygın yazım. */
  tuzak: { sql: string[]; neden: string };
}

export interface SqlDegerlendirme {
  /** lessons/tsql/veri.ts içindeki veritabanı. */
  veritabani: string;
  gorevler: SqlGorev[];
}

const yaz = (d: Deger) =>
  typeof d === "number" ? String(Math.round(d * 1e6) / 1e6) : JSON.stringify(d);
const satirYaz = (r: Deger[]) => r.map(yaz).join("|");

/** İki sonuç kümesinin farkı; aynıysa null. Sorgu metnine bakmaz, sütun adlarını ve satırları karşılaştırır. */
export function sonucFarki(
  beklenen: BeklenenSonuc,
  gelen: { sutunlar: string[]; satirlar: Deger[][] },
  sirali = false,
): string | null {
  const ad = beklenen.sutunlar.map((s) => s[0]);
  if (gelen.sutunlar.length !== ad.length)
    return `${ad.length} sütun bekleniyordu, ${gelen.sutunlar.length} sütun geldi.`;
  const k = ad.findIndex(
    (x, i) => x.toLowerCase() !== gelen.sutunlar[i]?.toLowerCase(),
  );
  if (k >= 0)
    return `${k + 1}. sütunun adı ${ad[k]} olmalıydı, ${gelen.sutunlar[k]} geldi.`;
  if (gelen.satirlar.length !== beklenen.satirlar.length)
    return `${beklenen.satirlar.length} satır bekleniyordu, ${gelen.satirlar.length} satır geldi.`;
  const a = beklenen.satirlar.map(satirYaz);
  const b = gelen.satirlar.map(satirYaz);
  if ([...a].sort().join("\n") !== [...b].sort().join("\n"))
    return "Satır sayısı aynı ama değerler farklı.";
  return sirali && a.join("\n") !== b.join("\n")
    ? "Satırlar doğru, sıraları farklı."
    : null;
}

/** Denemeden sonra tablonun beklenen hâli ve her satırın durumu. */
export function denemeTablosu(t: Tablo, degisen: Deger[][]) {
  const yeni = new Map(degisen.map((r) => [r[0], r]));
  const satirlar = t.satirlar.map((r) => yeni.get(r[0] ?? null) ?? r);
  const durum = t.satirlar.map((r) =>
    yeni.has(r[0] ?? null) ? ("degisti" as const) : ("kaldi" as const),
  );
  const ek = degisen.filter((r) => !t.satirlar.some((x) => x[0] === r[0]));
  return {
    ...t,
    satirlar: [...satirlar, ...ek],
    durum: [...durum, ...ek.map(() => "eklendi" as const)],
  };
}

type Ortak = Omit<
  ProjectContent,
  | "language"
  | "requirements"
  | "starter"
  | "help"
  | "evaluation"
  | "io"
  | "layoutTitle"
  | "examples"
> & { veritabani: string; gorevler: SqlGorev[]; dersNotu: string };

/** Ortak proje modelini görevlerden kurar; metinler iki yerde ayrı ayrı yazılmaz. */
export function sqlProjesi(x: Ortak): ProjectContent {
  const { veritabani, gorevler, dersNotu, ...kalan } = x;
  const solution: string[] = [];
  const explained: { line: number; text: string }[] = [];
  gorevler.forEach((g, i) => {
    if (i) solution.push("");
    solution.push(`-- ${i + 1}. ${g.baslik}`);
    const bas = solution.length;
    solution.push(...g.cozum);
    for (const a of g.aciklama)
      explained.push({ line: bas + a.line, text: a.text });
  });
  return {
    ...kalan,
    language: "tsql",
    io: {
      inputs: [
        "Örnek veritabanındaki tablolar. Dışarıdan başka bir veri okunmaz.",
      ],
      outputs: [
        "Her rapor görevinde, istenen sütun adlarıyla tek bir sonuç tablosu.",
        ...(gorevler.some((g) => g.denemeler)
          ? [
              "Veri değiştiren görevlerde tabloların beklenen son hâli ya da beklenen hata.",
            ]
          : []),
      ],
    },
    layoutTitle: "Tablolar",
    requirements: gorevler.map((g) => ({ id: g.id, text: g.istek })),
    starter: gorevler.flatMap((g, i) => [
      ...(i ? [""] : []),
      `-- ${i + 1}. ${g.baslik}`,
      ...(g.beklenen
        ? [`-- Sütunlar: ${g.beklenen.sutunlar.map((s) => s[0]).join(", ")}`]
        : []),
    ]),
    examples: [],
    help: {
      hint: gorevler[0]?.ipuclari[0] ?? "",
      concept: gorevler.map((g) => g.sinir),
      lessonsNote: dersNotu,
      algorithm: gorevler.map((g) => `${g.baslik}: ${g.ipuclari[0]}`),
      pseudocode: gorevler.map((g, i) => `${i + 1}. ${g.baslik}`),
      solution,
      explained,
    },
    evaluation: { veritabani, gorevler } satisfies SqlDegerlendirme,
  };
}

/** Profilde saklanan çalışma: sorgular, açılan yardım sayısı ve öğrencinin kendi denetim işaretleri. */
export interface Calisma {
  surum: 1;
  sorgular: Record<string, string>;
  yardim: Record<string, number>;
  denetlendi: string[];
}

/** Bozuk ya da eski kayıt ekranı düşürmez; okunabilen bölümler korunur. */
export function calismaOku(kod: string | null): Calisma {
  const bos: Calisma = { surum: 1, sorgular: {}, yardim: {}, denetlendi: [] };
  if (!kod) return bos;
  let v: Partial<Record<keyof Calisma, unknown>>;
  try {
    v = JSON.parse(kod);
  } catch {
    return bos;
  }
  const kayit = <T>(x: unknown, uygun: (y: unknown) => boolean) =>
    Object.fromEntries(
      Object.entries(x && typeof x === "object" ? x : {}).filter(([, y]) =>
        uygun(y),
      ),
    ) as Record<string, T>;
  return {
    surum: 1,
    sorgular: kayit(v?.sorgular, (y) => typeof y === "string"),
    yardim: kayit(v?.yardim, (y) => Number.isInteger(y) && Number(y) >= 0),
    denetlendi: Array.isArray(v?.denetlendi)
      ? v.denetlendi.filter((y) => typeof y === "string")
      : [],
  };
}
