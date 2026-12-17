/// <reference lib="webworker" />
/**
 * Değerlendirme işçisi (K43). Arayüz donmasın diye öğrencinin kodu burada, sim8086 eğitim
 * modelinde değerlendirilir. İşçinin ağ, dosya veya Tauri erişimi yoktur; yalnız ileti alır
 * ve rapor gönderir. İptal ve süre aşımında arayüz işçiyi durdurur (runner.ts).
 */
import { loadProject } from "./catalog.ts";
import { evaluate } from "./evaluate.ts";
import type { EvalMode } from "./types.ts";

interface Request {
  runId: number;
  projectId: string;
  code: string;
  mode: EvalMode;
}

self.onmessage = async (e: MessageEvent<Request>) => {
  const { runId, projectId, code, mode } = e.data;
  try {
    const project = await loadProject(projectId);
    self.postMessage(evaluate(project, code, mode, runId));
  } catch (err) {
    self.postMessage({ runId, failure: String(err) });
  }
};
