import type { LanguageId } from "../editor/types.ts";
import { explainAsmLine } from "./asm8086.ts";
import { explainCppLine } from "./cpp.ts";
import type { Explainer, LineExplanation } from "./types.ts";

export type { LineExplanation, Term } from "./types.ts";

/**
 * Dil başına satır açıklayıcıları. İlk örnekler 8086 ve C++; diğer diller aynı sözleşmeyle
 * eklenebilir. Açıklayıcısı olmayan dilde açıklama gösterilmez.
 */
const EXPLAINERS: Partial<Record<LanguageId, Explainer>> = {
  asm8086: explainAsmLine,
  cpp: explainCppLine,
};

/** Tam satır yorumunun başlangıcı, dile göre. */
const COMMENT_START: Partial<Record<LanguageId, RegExp>> = {
  asm8086: /^\s*;/,
  cpp: /^\s*(\/\/|\/\*)/,
};

function explainComment(lineText: string): LineExplanation {
  return {
    short: "Yorum satırı: açıklama içindir, program bu satırı çalıştırmaz.",
    title: lineText.trim(),
    name: "Yorum",
    english: "comment",
    meaning: "açıklama notu",
    purpose:
      "Kodu okuyan kişiye ne yapıldığını anlatır. Derleyici veya assembler yorumu yok sayar.",
    changes: [],
    preserves: [],
    terms: [
      {
        term: "Yorum",
        english: "comment",
        meaning: "Kodun içine yazılan, çalıştırılmayan açıklama.",
      },
    ],
  };
}

export function explainLine(
  language: LanguageId,
  lineText: string,
): LineExplanation | null {
  const explainer = EXPLAINERS[language];
  if (!explainer) return null;
  if (COMMENT_START[language]?.test(lineText)) return explainComment(lineText);
  return explainer(lineText);
}

export function hasExplainer(language: LanguageId): boolean {
  return EXPLAINERS[language] !== undefined;
}
