/** Dile göre değerlendirici seçimi. Yeni dil yalnız buraya kendi değerlendiricisini ekler. */
import {
  type AsmEvaluation,
  evaluateAsm,
  syntaxProblems,
} from "./asm8086/evaluator.ts";
import type {
  EvalMode,
  EvalReport,
  Problem,
  ProjectContent,
  ProjectLanguage,
} from "./types.ts";

export function evaluate(
  project: ProjectContent,
  code: string,
  mode: EvalMode,
  runId: number,
): EvalReport {
  switch (project.language) {
    case "asm8086":
      return evaluateAsm(
        project.id,
        project.evaluation as AsmEvaluation,
        code,
        mode,
        runId,
      );
    case "cpp":
      // C++ projelerinde serbest kod çalıştırma kapalıdır; değerlendirme yapılmaz.
      throw new Error("C++ projeleri otomatik değerlendirilmez.");
    case "tsql":
      // Uygulamada SQL Server yoktur; öğrenci sorgusu çalıştırılmaz ve doğrulanmış sayılmaz.
      throw new Error("SQL projeleri otomatik değerlendirilmez.");
    case "javascript":
      // Motor yalnız işçide ve sonradan yüklenir (evalWorker.ts, js/degerlendir.ts).
      throw new Error("JavaScript projeleri işçide değerlendirilir.");
    case "python":
    case "c":
    case "arduino":
      // Program gerçekten çalıştırılır; sonuç eşzamanlı üretilemez (kosu/calistirici.ts).
      throw new Error("Bu proje kendi çalıştırıcısında değerlendirilir.");
  }
}

/** Yazarken satır işaretleri için hızlı denetim (çalıştırmaz). */
export function quickProblems(
  language: ProjectLanguage,
  code: string,
): Problem[] {
  switch (language) {
    case "asm8086":
      return syntaxProblems(code);
    case "cpp":
    case "tsql":
    case "javascript":
    case "python":
    case "c":
    case "arduino":
      return [];
  }
}
