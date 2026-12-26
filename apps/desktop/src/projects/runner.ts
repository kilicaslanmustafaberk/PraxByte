import { cev } from "../dil/index.ts";
/**
 * Arayüz tarafı değerlendirme yöneticisi (K43). Aynı anda tek değerlendirme yürür; yenisi
 * başlarsa eskisi iptal edilir. Her istek bir numara taşır: eski veya iptal edilmiş
 * isteğin yanıtı yok sayılır, yeni kodun sonucunun üzerine yazılamaz. Süre aşımında ve
 * iptalde işçi durdurulur (sonsuz döngü arayüzü dondurmaz); sonraki istek yeni işçi açar.
 */
import { LIMITS } from "./asm8086/evaluator.ts";
import type { JsDegerlendirilen } from "./js/degerlendir.ts";
import type { EvalMode, EvalReport, EvalStatus } from "./types.ts";

export interface Runner {
  /** `sureMs`: bütün değerlendirmenin süresi; verilmezse eğitim modelinin sınırı. */
  run(
    projectId: string,
    code: string,
    mode: EvalMode,
    sureMs?: number,
    js?: JsDegerlendirilen,
  ): Promise<EvalReport>;
  cancel(): void;
  dispose(): void;
  /** Açık işçi sayısı (temizlik sınaması için). */
  workers(): number;
}

type Pending = {
  runId: number;
  projectId: string;
  mode: EvalMode;
  resolve: (r: EvalReport) => void;
  timer: ReturnType<typeof setTimeout>;
  started: number;
};

const ended = (
  p: Pending,
  status: EvalStatus,
  message: string,
): EvalReport => ({
  runId: p.runId,
  projectId: p.projectId,
  mode: p.mode,
  status,
  problems: [],
  cases: [],
  requirements: [],
  passed: 0,
  total: 0,
  ms: performance.now() - p.started,
  message,
});

export function createRunner(
  spawn: () => Worker = () =>
    new Worker(new URL("./evalWorker.ts", import.meta.url), {
      type: "module",
      name: "praxbyte-degerlendirme",
    }),
): Runner {
  let worker: Worker | null = null;
  let current: Pending | null = null;
  let next = 1;
  let disposed = false;

  const kill = () => {
    worker?.terminate();
    worker = null;
  };
  const finish = (report: EvalReport) => {
    const p = current;
    if (!p || report.runId !== p.runId) return;
    clearTimeout(p.timer);
    current = null;
    p.resolve(report);
  };
  const ensure = () => {
    if (worker) return worker;
    const w = spawn();
    w.onmessage = (e: MessageEvent) => {
      const data = e.data as EvalReport & { failure?: string };
      if (!current || data.runId !== current.runId) return;
      if (data.failure !== undefined)
        finish(
          ended(
            current,
            "error",
            cev("Değerlendirme yapılamadı. Yeniden dene."),
          ),
        );
      else finish(data);
    };
    w.onerror = () => {
      if (worker !== w) return;
      kill();
      if (current)
        finish(
          ended(
            current,
            "error",
            cev("Değerlendirme yapılamadı. Yeniden dene."),
          ),
        );
    };
    worker = w;
    return w;
  };

  const cancel = () => {
    if (!current) return;
    kill();
    finish(ended(current, "cancelled", cev("Değerlendirme durduruldu.")));
  };

  return {
    run(projectId, code, mode, sureMs = LIMITS.totalMs, js) {
      cancel();
      if (disposed) return Promise.reject(new Error("Değerlendirici kapalı."));
      const runId = next++;
      return new Promise<EvalReport>((resolve) => {
        const started = performance.now();
        const timer = setTimeout(() => {
          if (current?.runId !== runId) return;
          kill();
          finish(
            ended(
              current,
              "timeout",
              cev(
                "Değerlendirme {0} saniyede bitmedi ve durduruldu. Kodda çok uzun bir döngü olabilir.",
                sureMs / 1000,
              ),
            ),
          );
        }, sureMs);
        current = { runId, projectId, mode, resolve, timer, started };
        try {
          ensure().postMessage({ runId, projectId, code, mode, js });
        } catch {
          kill();
          if (current)
            finish(
              ended(current, "error", cev("Değerlendirici başlatılamadı.")),
            );
        }
      });
    },
    cancel,
    dispose() {
      cancel();
      disposed = true;
      kill();
    },
    workers: () => (worker ? 1 : 0),
  };
}
