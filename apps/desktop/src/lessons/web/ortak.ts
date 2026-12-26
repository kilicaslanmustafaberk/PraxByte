/**
 * HTML ve CSS derslerinin ortak yapı taşları (0.9.5). Örneklerdeki ve sorulardaki ölçü, renk ve öğe
 * sayıları gerçek tarayıcıda çizilip beklenenle karşılaştırılır (tools/egitim/web-dogrula.mjs).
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
  type WebDenetimi,
} from "../types.ts";

export { int, pick } from "../types.ts";

/** Çok satırlı kod; ortak girinti silinir. */
export const kod = (s: string): string => {
  const l = s.replace(/^\n|\n[ \t]*$/g, "").split("\n");
  const g = Math.min(
    ...l.filter((x) => x.trim()).map((x) => x.length - x.trimStart().length),
  );
  return l.map((x) => x.slice(g).trimEnd()).join("\n");
};

type Web = NonNullable<Section["web"]>;
interface SayfaKodu extends Omit<Web, "html" | "denetim"> {
  html: string;
}
/** Yalnız yazı ya da tablo olan bölüm. */
export const bolum = (
  heading: string,
  paragraf: string | string[],
  table?: Section["table"],
): Section => ({
  heading,
  paragraphs: [paragraf].flat(),
  ...(table ? { table } : {}),
});
/** Çalıştırılmayan, yalnız gösterilen kodu olan bölüm (baş bölüm, klasör yapısı). */
export const kodlu = (
  heading: string,
  paragraf: string | string[],
  code: string,
): Section => ({
  heading,
  paragraphs: [paragraf].flat(),
  code: code.split("\n"),
});
/** Canlı önizlemesi olan bölüm. `denetim`: tarayıcıda ölçülecek değerler. */
export const sayfa = (
  heading: string,
  paragraf: string | string[],
  { html, css, js, ...ek }: SayfaKodu,
  denetim: WebDenetimi[],
): Section => ({
  heading,
  paragraphs: [paragraf].flat(),
  web: {
    html: kod(html),
    ...(css ? { css: kod(css) } : {}),
    ...(js ? { js: kod(js) } : {}),
    ...ek,
    denetim,
  },
});
export const tablo = (head: string[], ...rows: string[][]) => ({ head, rows });

export const mdn = (yol: string, baslik: string): Source => ({
  title: `MDN: ${baslik}`,
  where: yol.split("/").at(-1) ?? yol,
  url: `https://developer.mozilla.org/en-US/docs/${yol}`,
});
export const html = (yol: string, baslik: string) =>
  mdn(`Web/HTML/Reference/${yol}`, baslik);
export const css = (yol: string, baslik: string) =>
  mdn(`Web/CSS/Reference/${yol}`, baslik);
export const ogren = (yol: string, baslik: string) =>
  mdn(`Learn_web_development/Core/${yol}`, baslik);

/** Kavram sorusu. `y`: yanlış seçenek → neden yanlış. */
export interface Kavram {
  s: string;
  k?: string;
  d: string;
  y: Record<string, string>;
  n: string;
  i: string;
}
/** Ölçü ya da sayı sorusu; yanıt tarayıcıda ölçülür. */
export interface Olcu {
  s: string;
  html: string;
  css?: string;
  /** Yanıt alanının adı. */
  a: string;
  /** Ölçülen değer ve sonucu; genişlik verilmezse 600 piksel. */
  o: [secici: string, ozellik: string, sonuc: number, genislik?: number];
  n: string;
  i: string;
  t?: [yanlis: number, neden: string][];
}
/** Boşluk doldurma. `k` içindeki her `___` bir boşluktur; `alan` hangi dilin tamamlandığıdır. */
export interface Bosluk {
  s: string;
  alan: "html" | "css";
  k: string;
  a: string[][];
  /** Öteki dilin kodu. */
  yan?: string;
  o: WebDenetimi[];
  n: string;
  i: string;
  t?: [bosluk: number, yazim: string[], neden: string][];
}
/** Kısa yazımlar (0.9.6): alan adları yerine sıra kullanılır. */
export const ornek = (
  heading: string,
  paragraf: string | string[],
  [h, c, js]: [html: string, css?: string, js?: string],
  denetim: WebDenetimi[],
  ek: Partial<SayfaKodu> = {},
): Section =>
  sayfa(
    heading,
    paragraf,
    {
      html: h,
      ...(c ? { css: c } : {}),
      ...(js ? { js } : {}),
      ac: js ? "js" : c ? "css" : "html",
      ...ek,
    },
    denetim,
  );
export const kv = (
  s: string,
  d: string,
  y: Record<string, string>,
  n: string,
  i: string,
  k?: string,
): Kavram => ({ s, d, y, n, i, ...(k === undefined ? {} : { k }) });
export const bh = (
  s: string,
  k: string,
  a: string[][],
  o: WebDenetimi[],
  n: string,
  i: string,
  t?: Bosluk["t"],
  yan?: string,
): Bosluk => ({
  s,
  alan: "html",
  k,
  a,
  o,
  n,
  i,
  ...(t ? { t } : {}),
  ...(yan ? { yan } : {}),
});
/** CSS boşluğu; `yan` örnek sayfanın HTML'sidir. */
export const bc = (
  s: string,
  yan: string,
  k: string,
  a: string[][],
  o: WebDenetimi[],
  n: string,
  i: string,
  t?: Bosluk["t"],
): Bosluk => ({ s, alan: "css", yan, k, a, o, n, i, ...(t ? { t } : {}) });

type Uret<T> = T | ((r: () => number) => T);
const al = <T>(x: Uret<T>, r: () => number): T =>
  typeof x === "function" ? (x as (r: () => number) => T)(r) : x;
const aileler = <T>(
  l: Uret<T>[],
  f: (x: T, r: () => number) => ReturnType<Family["make"]>,
): Family[] =>
  l.map((x, i) => ({ name: `kurgu-${i + 1}`, make: (r) => f(al(x, r), r) }));
const birlikte = (h: string, c?: string) => [
  ...kod(h).split("\n"),
  ...(c ? ["", ...kod(c).split("\n")] : []),
];

function sorular(
  kisa: string,
  s: { kavram: Uret<Kavram>[]; olcu: Uret<Olcu>[]; bosluk: Uret<Bosluk>[] },
): ExerciseGenerator[] {
  const seviye: Exercise["level"][] = ["Kolay", "Orta", "Zor"];
  return [
    generator(
      `web-${kisa}-kavram`,
      1,
      seviye[0] as Exercise["level"],
      aileler(s.kavram, (x, r) => ({
        kind: "choice",
        title: "Kavramı seç",
        prompt: x.s,
        code: x.k === undefined ? [] : kod(x.k).split("\n"),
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
      `web-${kisa}-olcu`,
      1,
      seviye[1] as Exercise["level"],
      aileler(s.olcu, (x) => ({
        kind: "predict",
        title: "Tarayıcının sonucunu bul",
        prompt: x.s,
        code: birlikte(x.html, x.css),
        fields: [{ key: "x", label: x.a, answer: x.o[2] }],
        traps: (x.t ?? [])
          .filter(([v]) => v !== x.o[2])
          .map(([v, message]) => ({ values: { x: v }, message })),
        hints: [x.i],
        solution: [x.n],
        web: { html: kod(x.html), css: kod(x.css ?? ""), denetim: [x.o] },
      })),
    ),
    generator(
      `web-${kisa}-bosluk`,
      1,
      seviye[2] as Exercise["level"],
      aileler(s.bosluk, (x) => ({
        kind: "fill",
        title: "Eksik kodu tamamla",
        prompt: x.s,
        code: kod(x.k).split("\n"),
        accept: x.a,
        answer: x.a.map((l) => l[0] as string),
        traps: (x.t ?? []).map(([blank, values, message]) => ({
          blank,
          values,
          message,
        })),
        hints: [x.i],
        solution: [x.n],
        web: {
          html: x.alan === "html" ? "" : kod(x.yan ?? ""),
          css: x.alan === "css" ? "" : kod(x.yan ?? ""),
          alan: x.alan,
          denetim: x.o,
        },
      })),
    ),
  ];
}

export interface WebBilgi {
  hedefler: string[];
  onBilgi: string[];
  sure: number;
  zorluk: 1 | 2 | 3 | 4 | 5;
}
/** Müfredat bilgisi; tools/egitim/web-mufredat.mjs müfredat dosyasını bundan üretir. */
export const BILGI: Record<string, WebBilgi> = {};
export interface WebDersi {
  neden: string;
  nerede: string;
  hedefler: string[];
  on: string[];
  sure: number;
  zorluk: WebBilgi["zorluk"];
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
export function ders(kisa: string, d: WebDersi): LessonContent {
  const id = `web.${kisa}`;
  const [modul = "", ...ad] = kisa.split("-");
  BILGI[id] = {
    hedefler: d.hedefler,
    onBilgi: d.on.map((x) => `web.${x}`),
    sure: d.sure,
    zorluk: d.zorluk,
  };
  return {
    id,
    topic: `web.${modul.toUpperCase()}.${ad.join("-")}`,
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
