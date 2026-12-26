/**
 * Soru yardımcıları (0.8.7): sorunun özeti ve doğru yanıtın kendi denetleyicisinden geçmesi.
 * Özet, saklanan yanlış sorunun hâlâ aynı soru olup olmadığını anlamak içindir.
 */
import {
  answerText,
  checkChoice,
  checkFill,
  checkOutput,
  checkPredict,
  checkRows,
  checkWrite,
  type Exercise,
  type Verdict,
} from "./types.ts";

/** Öğrencinin gördüğü veriler ve doğru yanıt; ipucu ya da çözüm metni düzeltmesi özeti değiştirmez. */
function cekirdek(ex: Exercise): unknown {
  const yanit =
    ex.kind === "choice"
      ? ex.questions.map((q) => [q.label, q.options, q.answer])
      : ex.kind === "predict"
        ? ex.fields.map((f) => [f.key, f.format ?? "", f.answer])
        : ex.kind === "output"
          ? ex.expected
          : ex.kind === "fill"
            ? ex.accept
            : ex.kind === "rows"
              ? [ex.tablo, ex.answer]
              : [ex.blanks, ex.tests];
  return [
    ex.kind,
    ex.family,
    ex.prompt,
    ex.code,
    ex.init ?? null,
    ex.input ?? null,
    ex.tablo ?? null,
    ex.tablolar ?? null,
    ex.sonuc ?? null,
    yanit,
  ];
}

/** Çevrilmiş sorunun asıl hâli. Özet asıl sorudan alınır; dil değişince bekleyen tekrarlar kaybolmaz. */
const asillar = new WeakMap<Exercise, Exercise>();
export const asilinaBagla = (ceviri: Exercise, asil: Exercise): Exercise => {
  asillar.set(ceviri, asil);
  return ceviri;
};

/** Sorunun 8 haneli kısa özeti (FNV-1a). Güvenlik amacı taşımaz. */
export function soruOzeti(ex: Exercise): string {
  let h = 0x811c9dc5;
  for (const c of JSON.stringify(cekirdek(asillar.get(ex) ?? ex))) {
    h ^= c.codePointAt(0) ?? 0;
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** Doğru yanıtı sorunun kendi denetleyicisine verir. */
export function dogruYanitDenetimi(ex: Exercise): Verdict {
  switch (ex.kind) {
    case "choice":
      return checkChoice(
        ex,
        Object.fromEntries(ex.questions.map((q) => [q.id, q.answer])),
      );
    case "predict":
      return checkPredict(
        ex,
        Object.fromEntries(ex.fields.map((f) => [f.key, answerText(f)])),
      );
    case "output":
      return checkOutput(ex, ex.expected.join("\n"));
    case "fill":
      return checkFill(ex, ex.answer);
    case "rows":
      return checkRows(ex, ex.answer, ex.answer.length === 0);
    case "write":
      return checkWrite(ex, ex.answer);
  }
}

/** Pratikte gösterilecek soru: seçenekler tekrarsız ve doğru yanıt kabul ediliyor. */
export function soruGecerli(ex: Exercise): boolean {
  if (
    ex.kind === "choice" &&
    ex.questions.some(
      (q) =>
        new Set(q.options).size !== q.options.length ||
        !q.options.includes(q.answer),
    )
  )
    return false;
  return dogruYanitDenetimi(ex).status === "ok";
}
