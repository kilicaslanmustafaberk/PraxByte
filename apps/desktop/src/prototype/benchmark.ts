/**
 * Uygulama içi ölçüm senaryoları (geliştirme amaçlı). Süreler performance.now() ile ölçülür.
 * "Kare" süresi: işlem başlangıcından bir sonraki çizim karesinin ardından çalışan ilk göreve
 * kadar geçen süredir; gerçek ekran gecikmesi değil, ona yakın bir yaklaşımdır.
 */
import type { CodeEditor, EditorModule, LanguageId } from "../editor/types";

export interface Stats {
  n: number;
  ortanca: number;
  p95: number;
  en_kotu: number;
}

export function stats(values: readonly number[]): Stats {
  if (values.length === 0) return { n: 0, ortanca: 0, p95: 0, en_kotu: 0 };
  const sorted = [...values].sort((a, b) => a - b);
  const at = (q: number) =>
    sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? 0;
  const r = (v: number) => Math.round(v * 10) / 10;
  return {
    n: sorted.length,
    ortanca: r(at(0.5)),
    p95: r(at(0.95)),
    en_kotu: r(sorted[sorted.length - 1] ?? 0),
  };
}

/** Bir sonraki karenin çizilmesinden sonra çözülür. */
export function afterNextFrame(): Promise<number> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => {
        channel.port1.close();
        resolve(performance.now());
      };
      channel.port2.postMessage(null);
    });
  });
}

async function timed(
  action: () => unknown | Promise<unknown>,
): Promise<number> {
  const start = performance.now();
  await action();
  return (await afterNextFrame()) - start;
}

/** Klavye olayından sonraki kareye kadar geçen süreyi kaydeder (yazma gecikmesi yaklaşımı). */
export function startLatencyRecorder(target: HTMLElement) {
  const samples: number[] = [];
  const onKey = (e: KeyboardEvent) => {
    const t = e.timeStamp;
    requestAnimationFrame(() => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => {
        channel.port1.close();
        samples.push(performance.now() - t);
      };
      channel.port2.postMessage(null);
    });
  };
  target.addEventListener("keydown", onKey, true);
  return () => {
    target.removeEventListener("keydown", onKey, true);
    return samples;
  };
}

/** Yazma testinde kullanılan 2.000 karakterlik metin. Türkçe karakterler içerir, parantez içermez. */
export function typingText(length = 2000): string {
  const words = [
    "öğrenci",
    "çalışma",
    "ışık",
    "ölçüm",
    "şube",
    "ğ",
    "İzmir",
    "ÇAĞRI",
    "Şule",
    "değer",
    "yazmaç",
    "üç",
  ];
  const lines: string[] = [];
  let total = 0;
  for (let i = 0; total < length; i++) {
    let line = `// satır ${String(i + 1).padStart(2, "0")}:`;
    for (let w = 0; w < 6; w++) line += ` ${words[(i * 5 + w) % words.length]}`;
    lines.push(line);
    total += line.length + 1;
  }
  return lines.join("\n").slice(0, length).trimEnd();
}

export interface ScenarioContext {
  editor: () => CodeEditor;
  module: EditorModule;
  selectFile: (id: string) => Promise<void>;
  setLanguage: (language: LanguageId) => Promise<void>;
  setLeftWidth: (px: number) => void;
  reopen: () => Promise<number>;
  progress: (text: string) => void;
}

export interface ScenarioResult {
  geri_alma_ms: Stats;
  yineleme_ms: Stats;
  /** Geri alma metni değiştirdi mi? Önce yazma testi yapılmazsa geri alınacak düzenleme yoktur. */
  geri_alma_metin_degisti: boolean;
  geri_alma_yineleme_metin_ayni: boolean;
  kaydirma_kare_ms: Stats;
  kaydirma_uzun_kare_50ms: number;
  satir_vurgulama_ms: Stats;
  dosya_degistirme_ms: Stats;
  dil_degistirme_ms: Record<string, number[]>;
  panel_boyutlandirma_ms: Stats;
  acma_kapama_ms: Stats;
  js_heap_mib_once: number | null;
  js_heap_mib_sonra: number | null;
  isci_olusturulan: number;
  isci_acik: number;
  sure_sn: number;
}

function jsHeapMiB(): number | null {
  const memory = (performance as { memory?: { usedJSHeapSize: number } })
    .memory;
  return memory
    ? Math.round((memory.usedJSHeapSize / 1048576) * 10) / 10
    : null;
}

export async function runScenario(
  ctx: ScenarioContext,
  perfFileId: string,
  otherFileId: string,
): Promise<ScenarioResult> {
  const began = performance.now();
  const heapBefore = jsHeapMiB();

  ctx.progress("Geri alma ve yineleme");
  const before = ctx.editor().getValue();
  const undoTimes: number[] = [];
  const redoTimes: number[] = [];
  for (let i = 0; i < 100; i++)
    undoTimes.push(await timed(() => ctx.editor().undo()));
  const changedByUndo = ctx.editor().getValue() !== before;
  for (let i = 0; i < 100; i++)
    redoTimes.push(await timed(() => ctx.editor().redo()));
  const sameAfterUndoRedo = ctx.editor().getValue() === before;

  ctx.progress("Kaydırma");
  await ctx.selectFile(perfFileId);
  const scrollTimes: number[] = [];
  for (let i = 0; i <= 200; i++)
    scrollTimes.push(await timed(() => ctx.editor().setScrollTop(i * 40)));
  await timed(() => ctx.editor().setScrollTop(0));

  ctx.progress("Satır vurgulama");
  const highlightTimes: number[] = [];
  for (let i = 1; i <= 200; i++) {
    highlightTimes.push(
      await timed(() => {
        const ed = ctx.editor();
        ed.highlightLine(i);
        ed.revealLine(i);
      }),
    );
  }
  ctx.editor().highlightLine(null);

  ctx.progress("Dosya değiştirme");
  const fileTimes: number[] = [];
  for (let i = 0; i < 20; i++) {
    fileTimes.push(
      await timed(() => ctx.selectFile(i % 2 === 0 ? otherFileId : perfFileId)),
    );
  }

  ctx.progress("Dil değiştirme");
  const languageTimes: Record<string, number[]> = {};
  const cycle: LanguageId[] = ["javascript", "python", "sql", "asm8086", "cpp"];
  for (let round = 0; round < 2; round++) {
    for (const language of cycle) {
      const ms = await timed(() => ctx.setLanguage(language));
      languageTimes[language] = [
        ...(languageTimes[language] ?? []),
        Math.round(ms * 10) / 10,
      ];
    }
  }

  ctx.progress("Panel boyutlandırma");
  const panelTimes: number[] = [];
  for (let i = 0; i < 20; i++) {
    panelTimes.push(
      await timed(async () => {
        ctx.setLeftWidth(i % 2 === 0 ? 360 : 200);
        await afterNextFrame();
      }),
    );
  }
  ctx.setLeftWidth(250);

  ctx.progress("30 kez açma ve kapatma");
  const reopenTimes: number[] = [];
  for (let i = 0; i < 30; i++) reopenTimes.push(await ctx.reopen());

  return {
    geri_alma_ms: stats(undoTimes),
    yineleme_ms: stats(redoTimes),
    geri_alma_metin_degisti: changedByUndo,
    geri_alma_yineleme_metin_ayni: sameAfterUndoRedo,
    kaydirma_kare_ms: stats(scrollTimes),
    kaydirma_uzun_kare_50ms: scrollTimes.filter((t) => t > 50).length,
    satir_vurgulama_ms: stats(highlightTimes),
    dosya_degistirme_ms: stats(fileTimes),
    dil_degistirme_ms: languageTimes,
    panel_boyutlandirma_ms: stats(panelTimes),
    acma_kapama_ms: stats(reopenTimes),
    js_heap_mib_once: heapBefore,
    js_heap_mib_sonra: jsHeapMiB(),
    isci_olusturulan: ctx.module.createdWorkerCount(),
    isci_acik: ctx.module.activeWorkerCount(),
    sure_sn: Math.round((performance.now() - began) / 100) / 10,
  };
}

export { jsHeapMiB };
