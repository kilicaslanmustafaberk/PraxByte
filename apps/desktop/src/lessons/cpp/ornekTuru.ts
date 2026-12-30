/** C++ ders örneğinin nasıl denenebileceği (0137). Parça örnekte çalıştırma düğmesi gösterilmez. */
import type { Section } from "../types.ts";

export type OrnekTuru = "calisir" | "derlenmez" | "parca";
export const ornekTuru = (
  s: Pick<Section, "code" | "compileError">,
): OrnekTuru =>
  !(s.code ?? []).some((x) => /\bint\s+main\s*\(/.test(x))
    ? "parca"
    : s.compileError
      ? "derlenmez"
      : "calisir";
