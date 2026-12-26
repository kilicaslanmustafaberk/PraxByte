/**
 * Git ve GitHub derslerinin ortak yapı taşları (0.9.6). Örneklerdeki ve sorulardaki her komut sanal depoda
 * çalışır; aynı komutlar gerçek Git ile de çalıştırılıp karşılaştırılır (tools/egitim/git-dogrula.mjs).
 */
import {
  type Adim,
  adimMetni,
  atalar,
  basCommit,
  basDali,
  type Depo,
  durum,
  isle,
} from "../../gitdepo/depo.ts";
import {
  type Exercise,
  type ExerciseGenerator,
  type Family,
  generator,
  type LessonContent,
  type Section,
  type Source,
  shuffle,
} from "../types.ts";

export { int, pick } from "../types.ts";

export const bolum = (
  heading: string,
  paragraf: string | string[],
  table?: Section["table"],
): Section => ({
  heading,
  paragraphs: [paragraf].flat(),
  ...(table ? { table } : {}),
});
/** Yalnız gösterilen metin (dosya içeriği, ileti örneği). */
export const metin = (
  heading: string,
  paragraf: string | string[],
  code: string[],
): Section => ({ heading, paragraphs: [paragraf].flat(), code });
/** Sanal depoda çalışan örnek. `once`: ekranda gösterilmeyen hazırlık komutları. */
export const ornek = (
  heading: string,
  paragraf: string | string[],
  komutlar: Adim[],
  once: Adim[] = [],
  not?: string,
): Section => ({
  heading,
  paragraphs: [paragraf].flat(),
  git: { komutlar, ...(once.length ? { once } : {}), ...(not ? { not } : {}) },
});
export const tablo = (head: string[], ...rows: string[][]) => ({ head, rows });

export const git = (yol: string, baslik: string): Source => ({
  title: `Git belgeleri: ${baslik}`,
  where: yol,
  url: `https://git-scm.com/docs/${yol}`,
});
export const kitap = (yol: string, baslik: string): Source => ({
  title: `Pro Git: ${baslik}`,
  where: yol,
  url: `https://git-scm.com/book/en/v2/${yol}`,
});
export const github = (yol: string, baslik: string): Source => ({
  title: `GitHub belgeleri: ${baslik}`,
  where: yol.split("/").at(-1) ?? yol,
  url: `https://docs.github.com/en/${yol}`,
});

/** Tek dosyalı, tek commit'li depo; pek çok örnek buradan başlar. */
export const ILK: Adim[] = [
  "git init",
  "echo 'Merhaba' > sayfa.txt",
  "git add sayfa.txt",
  "git commit -m 'İlk sayfa'",
];

/** Sanal depodan okunan sayılar; soruların yanıtı elle yazılmaz. */
export const OLCU = {
  commit: (d: Depo) => atalar(d, basCommit(d)).size,
  dal: (d: Depo) => Object.keys(d.dallar).length,
  hazir: (d: Depo) => durum(d).hazir.length,
  degisen: (d: Depo) => durum(d).degisen.length,
  izlenmeyen: (d: Depo) => durum(d).izlenmeyen.length,
  dosya: (d: Depo) =>
    Object.keys(d.dosyalar).filter((x) => !x.startsWith(".")).length,
  cakisan: (d: Depo) => Object.keys(d.birlesme?.acik ?? {}).length,
  ileri: (d: Depo) => fark(d, 0),
  geri: (d: Depo) => fark(d, 1),
  ebeveyn: (d: Depo) => d.commitler[basCommit(d) ?? ""]?.ebeveyn.length ?? 0,
  etiket: (d: Depo) => Object.keys(d.etiketler).length,
  zula: (d: Depo) => d.zula.length,
  uzak: (d: Depo) => atalar(d, d.sunucu?.dallar.main ?? null).size,
} as const;
function fark(d: Depo, yon: 0 | 1) {
  const biz = atalar(d, basCommit(d));
  const onlar = atalar(d, d.uzakDallar[`origin/${basDali(d)}`] ?? null);
  const [a, b] = yon ? [onlar, biz] : [biz, onlar];
  return [...a].filter((x) => !b.has(x)).length;
}

export interface Kavram {
  s: string;
  d: string;
  y: Record<string, string>;
  n: string;
  i: string;
}
/** Betiğin sonundaki durum sorulur; yanıt sanal depodan hesaplanır. */
export interface Olcu {
  s: string;
  b: Adim[];
  /** Ekranda gösterilmeyen hazırlık. */
  once?: Adim[];
  a: string;
  o: keyof typeof OLCU;
  n: string;
  i: string;
  t?: [yanlis: number, neden: string][];
}
/** Eksik komut. Kabul edilen her yazım aynı duruma götürmelidir; denetim aracı bunu ölçer. */
export interface Bosluk {
  s: string;
  k: string[];
  a: string[][];
  once?: Adim[];
  n: string;
  i: string;
  t?: [bosluk: number, yazim: string[], neden: string][];
}
export const kv = (
  s: string,
  d: string,
  y: Record<string, string>,
  n: string,
  i: string,
): Kavram => ({ s, d, y, n, i });

type Uret<T> = T | ((r: () => number) => T);
const al = <T>(x: Uret<T>, r: () => number): T =>
  typeof x === "function" ? (x as (r: () => number) => T)(r) : x;
const aileler = <T>(
  l: Uret<T>[],
  f: (x: T, r: () => number) => ReturnType<Family["make"]>,
): Family[] =>
  l.map((x, i) => ({ name: `kurgu-${i + 1}`, make: (r) => f(al(x, r), r) }));

function sorular(kisa: string, s: GitDersi): ExerciseGenerator[] {
  const seviye: Exercise["level"][] = ["Kolay", "Orta", "Zor"];
  return [
    generator(
      `git-${kisa}-kavram`,
      1,
      seviye[0] as Exercise["level"],
      aileler(s.kavram, (x, r) => ({
        kind: "choice",
        title: "Kavramı seç",
        prompt: x.s,
        code: [],
        questions: [
          {
            id: "q",
            label: "Doğru seçenek",
            options: shuffle(r, [x.d, ...Object.keys(x.y)]),
            answer: x.d,
            why: x.y,
          },
        ],
        hints: [x.i],
        solution: [x.n],
      })),
    ),
    generator(
      `git-${kisa}-olcu`,
      1,
      seviye[1] as Exercise["level"],
      aileler(s.olcu, (x) => {
        const once = x.once ?? [];
        const sonuc = OLCU[x.o](isle([...once, ...x.b]));
        return {
          kind: "predict",
          title: "Deponun son hâlini bul",
          prompt: x.s,
          code: x.b.map(adimMetni),
          fields: [{ key: "x", label: x.a, answer: sonuc }],
          traps: (x.t ?? [])
            .filter(([v]) => v !== sonuc)
            .map(([v, message]) => ({ values: { x: v }, message })),
          hints: [x.i],
          solution: [x.n],
          git: { once, komutlar: x.b },
        };
      }),
    ),
    generator(
      `git-${kisa}-bosluk`,
      1,
      seviye[2] as Exercise["level"],
      aileler(s.bosluk, (x) => ({
        kind: "fill",
        title: "Eksik komutu tamamla",
        prompt: x.s,
        code: x.k,
        accept: x.a,
        answer: x.a.map((l) => l[0] as string),
        traps: (x.t ?? []).map(([blank, values, message]) => ({
          blank,
          values,
          message,
        })),
        hints: [x.i],
        solution: [x.n],
        git: { once: x.once ?? [], komutlar: x.k },
      })),
    ),
  ];
}

export interface GitBilgi {
  hedefler: string[];
  onBilgi: string[];
  sure: number;
  zorluk: 1 | 2 | 3 | 4 | 5;
}
/** Müfredat bilgisi; tools/egitim/git-mufredat.mjs müfredat dosyasını bundan üretir. */
export const BILGI: Record<string, GitBilgi> = {};
export interface GitDersi {
  neden: string;
  nerede: string;
  hedefler: string[];
  on: string[];
  sure: number;
  zorluk: GitBilgi["zorluk"];
  giris: Section[];
  ayrinti: Section[];
  terimler: [tr: string, en: string, anlam: string][];
  hatalar: [hata: string, neden: string, dogrusu: string][];
  gercek: string[];
  kavram: Uret<Kavram>[];
  olcu: Uret<Olcu>[];
  bosluk: Uret<Bosluk>[];
  kaynaklar: Source[];
}
export function ders(kisa: string, d: GitDersi): LessonContent {
  const id = `git.${kisa}`;
  const [modul = "", ...ad] = kisa.split("-");
  BILGI[id] = {
    hedefler: d.hedefler,
    onBilgi: d.on.map((x) => `git.${x}`),
    sure: d.sure,
    zorluk: d.zorluk,
  };
  return {
    id,
    topic: `git.${modul.toUpperCase()}.${ad.join("-")}`,
    why: d.neden,
    use: d.nerede,
    intro: d.giris,
    details: d.ayrinti,
    terms: d.terimler.map(([tr, en, meaning]) => ({ tr, en, meaning })),
    mistakes: d.hatalar.map(([mistake, why, fix]) => ({ mistake, why, fix })),
    realWorld: d.gercek,
    exercises: sorular(kisa, d),
    sources: d.kaynaklar,
  };
}
export const dersler = (...l: LessonContent[]) =>
  Object.fromEntries(l.map((x) => [x.id, x]));
