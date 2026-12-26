import { asilinaBagla } from "../lessons/soru.ts";
import type { Exercise, ExerciseGenerator } from "../lessons/types.ts";

/**
 * Alıştırma metinlerinin çevirisi (0.9.5). Alıştırmaları üreteç kurar; aynı cümle değişen sayılarla gelir. Sayılar
 * ve ters tırnak içindeki kod parçaları yer tutucuya ({0}, {1}) çevrilir, kalan kalıp sözlükte aranır. Kod, girdi ve
 * beklenen çıktı çevrilmez; cevap denetimi iki dilde aynıdır.
 */
const DEGISEN = /`[^`]*`|\d+(?:[.,]\d+)*/g;

export function kalibaAyir(s: string): [kalip: string, degerler: string[]] {
  const l: string[] = [];
  return [
    s.replace(DEGISEN, (x) => {
      l.push(x);
      return `{${l.length - 1}}`;
    }),
    l,
  ];
}

export type AlistirmaSozlugu = Record<string, string>;

export function metniCevir(s: string, sozluk: AlistirmaSozlugu): string {
  const [k, l] = kalibaAyir(s);
  const c = sozluk[k];
  return c ? c.replace(/\{(\d+)\}/g, (t, n) => l[Number(n)] ?? t) : s;
}

/** Alıştırmanın ekranda görünen bütün metinleri; kod satırları hariç. */
export function alistirmaMetinleri(x: Exercise): string[] {
  return [
    x.title,
    x.prompt,
    ...x.hints,
    ...x.solution,
    ...(x.kind === "choice"
      ? x.questions.flatMap((q) => [
          q.label,
          ...q.options,
          ...Object.values(q.why ?? {}).flatMap((w) => w ?? []),
        ])
      : []),
    ...(x.kind === "predict" ? x.fields.map((f) => f.label) : []),
    ...("traps" in x ? (x.traps ?? []).map((t) => t.message) : []),
  ].filter(Boolean);
}

export function alistirmayiCevir(
  x: Exercise,
  sozluk: AlistirmaSozlugu,
): Exercise {
  const c = (s: string) => metniCevir(s, sozluk);
  const ortak = {
    title: c(x.title),
    prompt: c(x.prompt),
    hints: x.hints.map(c),
    solution: x.solution.map(c),
  };
  if (x.kind === "choice")
    return {
      ...x,
      ...ortak,
      questions: x.questions.map((q) => ({
        ...q,
        label: c(q.label),
        options: q.options.map(c),
        answer: c(q.answer),
        ...(q.why
          ? {
              why: Object.fromEntries(
                Object.entries(q.why).map(([k, v]) => [c(k), c(v ?? "")]),
              ),
            }
          : {}),
      })),
    };
  const tuzak = <T extends { message: string }>(l: T[] | undefined) =>
    l?.map((t) => ({ ...t, message: c(t.message) }));
  if (x.kind === "predict")
    return {
      ...x,
      ...ortak,
      fields: x.fields.map((f) => ({ ...f, label: c(f.label) })),
      ...(x.traps ? { traps: tuzak(x.traps) } : {}),
    };
  if (x.kind === "output")
    return { ...x, ...ortak, ...(x.traps ? { traps: tuzak(x.traps) } : {}) };
  if (x.kind === "fill")
    return { ...x, ...ortak, ...(x.traps ? { traps: tuzak(x.traps) } : {}) };
  return { ...x, ...ortak };
}

export const ureteciCevir = (
  g: ExerciseGenerator,
  sozluk: AlistirmaSozlugu,
): ExerciseGenerator => ({
  ...g,
  make: (seed) => {
    const asil = g.make(seed);
    return asilinaBagla(alistirmayiCevir(asil, sozluk), asil);
  },
});
