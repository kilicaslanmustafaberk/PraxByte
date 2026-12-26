/**
 * JavaScript derslerinin ortak yapı taşları (0.9.5). Örneklerin ve soruların tamamı yalıtılmış motorda ve
 * Node.js'te çalıştırılıp beklenen çıktıyla karşılaştırılır (tools/egitim/js-dogrula.mjs).
 */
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

/** Çok satırlı kod; ortak girinti silinir. */
export const kod = (s: string): string[] => {
  const l = s.replace(/^\n|\n[ \t]*$/g, "").split("\n");
  const g = Math.min(
    ...l.filter((x) => x.trim()).map((x) => x.length - x.trimStart().length),
  );
  return l.map((x) => x.slice(g).trimEnd());
};

type BolumEki = Partial<Pick<Section, "table" | "input" | "compileError">> &
  NonNullable<Section["js"]>;
/** Bir anlatım bölümü: başlık, paragraflar, varsa çalışan kod ve konsol çıktısı. */
export function bolum(
  heading: string,
  paragraf: string | string[],
  kodu?: string,
  cikti?: string,
  { table, input, compileError, ...js }: BolumEki = {},
): Section {
  return {
    heading,
    paragraphs: [paragraf].flat(),
    ...(kodu !== undefined ? { code: kod(kodu) } : {}),
    ...(cikti !== undefined ? { output: cikti === "" ? [] : kod(cikti) } : {}),
    ...(table ? { table } : {}),
    ...(input ? { input } : {}),
    ...(compileError ? { compileError } : {}),
    ...(Object.keys(js).length ? { js } : {}),
  };
}
export const tablo = (head: string[], ...rows: string[][]) => ({
  table: { head, rows },
});

export const mdn = (yol: string, baslik: string): Source => ({
  title: `MDN: ${baslik}`,
  where: yol.split("/").at(-1) ?? yol,
  url: `https://developer.mozilla.org/en-US/docs/${yol}`,
});
/** MDN'in JavaScript başvuru sayfası. */
export const js = (yol: string, baslik: string) =>
  mdn(`Web/JavaScript/Reference/${yol}`, baslik);
export const rehber = (yol: string, baslik: string) =>
  mdn(`Web/JavaScript/Guide/${yol}`, baslik);
export const api = (yol: string, baslik: string) =>
  mdn(`Web/API/${yol}`, baslik);

/** Kavram sorusu. `y`: yanlış seçenek → neden yanlış. */
export interface Kavram {
  s: string;
  k?: string;
  d: string;
  y: Record<string, string>;
  n: string;
  i: string;
}
/** Çıktı tahmini. `t`: sık yanlış çıktı ve nedeni. */
export interface Cikti {
  k: string;
  c: string;
  n: string;
  i: string;
  t?: [string, string][];
  /** Kendi sorusu; verilmezse dilin genel sorusu sorulur (0.9.7, elektronik). */
  s?: string;
  /** prompt yanıtları. */
  g?: string[];
}
/** Boşluk doldurma. `a`: her boşluk için kabul edilen yazımlar; ilki örnek çözümdür. */
export interface Bosluk {
  s: string;
  k: string;
  a: string[][];
  c: string;
  n: string;
  i: string;
  t?: [bosluk: number, yazim: string[], neden: string][];
}
type Uret<T> = T | ((r: () => number) => T);
const al = <T>(x: Uret<T>, r: () => number): T =>
  typeof x === "function" ? (x as (r: () => number) => T)(r) : x;

const aileler = <T>(
  l: Uret<T>[],
  f: (x: T, r: () => number) => ReturnType<Family["make"]>,
): Family[] =>
  l.map((x, i) => ({ name: `kurgu-${i + 1}`, make: (r) => f(al(x, r), r) }));
/** Tek tırnakla yazılan yanıtın çift tırnaklı ve ters tırnaklı yazımı da doğrudur. */
const tirnaklar = (l: string[], ters: boolean) => [
  ...new Set(
    l.flatMap((x) =>
      /^[^"`]*'[^"`]*$/.test(x)
        ? [
            x,
            x.replaceAll("'", '"'),
            // import yolunda ters tırnak kullanılamaz.
            ...(!ters || x.startsWith("'./") ? [] : [x.replaceAll("'", "`")]),
          ]
        : [x],
    ),
  ),
];

/** Aynı ders biçimini kullanan dillerin farkları (0.9.6: Python). */
export interface DersDili {
  /** Eğitim kimliği; ders kimliklerinin önekidir. */
  id: string;
  /** Soru kimliklerinin öneki. */
  soru: string;
  /** Tek tırnak ayrı bir türdür (C’de karakter); çift tırnaklı yazım eş sayılmaz. */
  harf?: boolean;
  /** Ters tırnak metin sayılır. */
  ters: boolean;
  girdiMetni: (g: string[]) => string;
  ciktiMetni: string;
}

function sorular(
  dil: DersDili,
  ders: string,
  s: { kavram: Uret<Kavram>[]; cikti: Uret<Cikti>[]; bosluk: Uret<Bosluk>[] },
): ExerciseGenerator[] {
  const seviye: Exercise["level"][] = ["Kolay", "Orta", "Zor"];
  const kisa = ders.replace(`${dil.id}.`, `${dil.soru}-`);
  return [
    generator(
      `${kisa}-kavram`,
      1,
      seviye[0] as Exercise["level"],
      aileler(s.kavram, (x, r) => ({
        kind: "choice",
        title: "Kavramı seç",
        prompt: x.s,
        code: x.k === undefined ? [] : kod(x.k),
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
      `${kisa}-cikti`,
      1,
      seviye[1] as Exercise["level"],
      aileler(s.cikti, (x) => ({
        kind: "output",
        title: "Çıktıyı izle",
        prompt: x.s ?? (x.g ? dil.girdiMetni(x.g) : dil.ciktiMetni),
        code: kod(x.k),
        expected: kod(x.c),
        traps: (x.t ?? [])
          .map(([o, message]) => ({ output: kod(o), message }))
          .filter((t) => t.output.join("\n") !== kod(x.c).join("\n")),
        hints: [x.i],
        solution: [x.n],
        ...(x.g ? { input: x.g } : {}),
      })),
    ),
    generator(
      `${kisa}-bosluk`,
      1,
      seviye[2] as Exercise["level"],
      aileler(s.bosluk, (x) => {
        const yaz = (l: string[]) => (dil.harf ? l : tirnaklar(l, dil.ters));
        const accept = x.a.map(yaz);
        return {
          kind: "fill",
          title: "Eksik kodu tamamla",
          prompt: x.s,
          code: kod(x.k),
          accept,
          answer: accept.map((l) => l[0] as string),
          expected: kod(x.c),
          traps: (x.t ?? []).map(([blank, values, message]) => ({
            blank,
            values: yaz(values),
            message,
          })),
          hints: [x.i],
          solution: [x.n],
        };
      }),
    ),
  ];
}

/** Müfredat bilgisi; tools/egitim/js-mufredat.mjs müfredat dosyasını bundan üretir. */
export interface JsBilgi {
  hedefler: string[];
  onBilgi: string[];
  sure: number;
  zorluk: 1 | 2 | 3 | 4 | 5;
}
export const BILGI: Record<string, JsBilgi> = {};

export interface JsDersi {
  neden: string;
  nerede: string;
  hedefler: string[];
  /** Önce bilinmesi gereken dersler, `j` ile başlayan kısa kimlikle. */
  on: string[];
  sure: number;
  zorluk: JsBilgi["zorluk"];
  giris: Section[];
  ayrinti: Section[];
  terimler: [tr: string, en: string, anlam: string][];
  hatalar: [hata: string, neden: string, dogrusu: string][];
  gercek: string[];
  kavram: Uret<Kavram>[];
  cikti: Uret<Cikti>[];
  bosluk: Uret<Bosluk>[];
  kaynaklar: Source[];
}

export const dersKurucu =
  (dil: DersDili) =>
  (kisaKimlik: string, d: JsDersi): LessonContent => {
    const id = `${dil.id}.${kisaKimlik}`;
    const [modul = "", ...ad] = kisaKimlik.split("-");
    BILGI[id] = {
      hedefler: d.hedefler,
      onBilgi: d.on.map((x) => `${dil.id}.${x}`),
      sure: d.sure,
      zorluk: d.zorluk,
    };
    return {
      id,
      topic: `${dil.id}.${modul.toUpperCase()}.${ad.join("-")}`,
      why: d.neden,
      use: d.nerede,
      intro: d.giris,
      details: d.ayrinti,
      terms: d.terimler.map(([tr, en, meaning]) => ({ tr, en, meaning })),
      mistakes: d.hatalar.map(([mistake, why, fix]) => ({ mistake, why, fix })),
      realWorld: d.gercek,
      exercises: sorular(dil, id, d),
      sources: d.kaynaklar,
    };
  };

export const ders = dersKurucu({
  id: "javascript",
  soru: "js",
  ters: true,
  girdiMetni: (g) =>
    `Kullanıcı sırayla ${g.join(", ")} yazıyor. Program konsola ne yazar? prompt soruları çıktıya dahil değildir.`,
  ciktiMetni: "Program konsola ne yazar?",
});
export const dersler = (...l: LessonContent[]) =>
  Object.fromEntries(l.map((x) => [x.id, x]));
