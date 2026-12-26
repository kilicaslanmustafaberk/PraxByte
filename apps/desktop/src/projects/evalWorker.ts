/// <reference lib="webworker" />
/**
 * Değerlendirme işçisi (K43). Arayüz donmasın diye öğrencinin kodu burada, sim8086 eğitim
 * modelinde değerlendirilir. İşçinin ağ, dosya veya Tauri erişimi yoktur; yalnız ileti alır
 * ve rapor gönderir. İptal ve süre aşımında arayüz işçiyi durdurur (runner.ts).
 */
import { loadProject } from "./catalog.ts";
import { evaluate } from "./evaluate.ts";
import type { JsDegerlendirilen } from "./js/degerlendir.ts";
import type { EvalMode } from "./types.ts";

interface Request {
  runId: number;
  projectId: string;
  code: string;
  mode: EvalMode;
  /** Projeye bağlı olmayan JavaScript çalışması; verilirse proje yüklenmez. */
  js?: JsDegerlendirilen;
}

self.onmessage = async (e: MessageEvent<Request>) => {
  const { runId, projectId, code, mode, js } = e.data;
  try {
    let hedef = js;
    if (!hedef) {
      const project = await loadProject(projectId);
      if (project.language !== "javascript")
        return self.postMessage(evaluate(project, code, mode, runId));
      hedef = project;
    }
    // Motor bellek tükenince yeniden kullanılmaz; her değerlendirme temiz motorla başlar.
    const [{ motorYukle }, { evaluateJs }] = await Promise.all([
      import("../jslab/motor/yukle.ts"),
      import("./js/degerlendir.ts"),
    ]);
    self.postMessage(evaluateJs(await motorYukle(), hedef, code, mode, runId));
  } catch (err) {
    self.postMessage({ runId, failure: String(err) });
  }
};
