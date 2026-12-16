import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadEditorModule } from "../editor/loadEditor";
import {
  type CodeEditor,
  type CursorPosition,
  DEFAULT_FONT_SIZE,
  EDITOR_LABELS,
  type EditorKind,
  type EditorModule,
  type EditorOptions,
  type LanguageId,
} from "../editor/types";
import {
  type OpenRecord,
  readOpens,
  readSession,
  recordOpen,
  reloadTo,
  writeSession,
} from "../session";
import { BottomPanel } from "./BottomPanel";
import {
  afterNextFrame,
  jsHeapMiB,
  runScenario,
  startLatencyRecorder,
  stats,
  typingText,
} from "./benchmark";
import { EditorHost } from "./EditorHost";
import { LeftPanel } from "./LeftPanel";
import {
  DEFAULT_LAYOUT,
  fitLayout,
  type Layout,
  MIN_SIZE,
  maxPanelSize,
  type PanelId,
  resizePanel,
  sanitizeLayout,
  togglePanel,
} from "./layout";
import { RightPanel } from "./RightPanel";
import { Splitter } from "./Splitter";
import { findSample, PERFORMANCE_SAMPLE_ID } from "./samples";
import { matchesStepSource, STEPS } from "./step8086";
import { Toolbar } from "./Toolbar";
import "./prototype.css";

const SESSION_KEY = "praxbyte.prototip";
const TYPING_TEXT = typingText();

interface SavedState {
  fileId: string;
  language: LanguageId;
  fontSize: number;
  layout: Layout;
  edits: Record<string, string>;
  cursors: Record<string, CursorPosition>;
}

const PANEL_NAMES: Record<PanelId, string> = {
  left: "sol",
  right: "sağ",
  bottom: "alt",
};

export default function EditorPrototype({
  editor: kind,
}: {
  editor: EditorKind;
}) {
  const saved = useMemo(() => readSession<SavedState>(SESSION_KEY), []);
  const initialFile = findSample(saved?.fileId ?? "ornek-cpp");

  const [module, setModule] = useState<EditorModule | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [generation, setGeneration] = useState(0);
  const [fileId, setFileId] = useState(initialFile.id);
  const [language, setLanguageState] = useState<LanguageId>(
    saved?.language ?? initialFile.language,
  );
  const [fontSize, setFontSizeState] = useState(
    saved?.fontSize ?? DEFAULT_FONT_SIZE,
  );
  const [layout, setLayout] = useState<Layout>(() =>
    sanitizeLayout(saved?.layout),
  );
  const [cursor, setCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [selectionLength, setSelectionLength] = useState(0);
  const [focused, setFocused] = useState(false);
  const [readOnly, setReadOnlyState] = useState(false);
  const [showSampleDiagnostics, setShowSampleDiagnostics] = useState(false);
  const [modifiedIds, setModifiedIds] = useState<Set<string>>(
    () => new Set(Object.keys(saved?.edits ?? {})),
  );
  const [stepValid, setStepValid] = useState(true);
  const [step, setStep] = useState(0);
  const [opens, setOpens] = useState<OpenRecord[]>(() => readOpens());
  const [measurement, setMeasurement] = useState<{
    status: string;
    data: Record<string, unknown>;
  }>({
    status: "Hazır",
    data: {},
  });
  const [area, setArea] = useState({ width: 1000, height: 600 });

  const editorRef = useRef<CodeEditor | null>(null);
  const edits = useRef<Record<string, string>>(saved?.edits ?? {});
  const cursors = useRef<Record<string, CursorPosition>>(saved?.cursors ?? {});
  const workspace = useRef<HTMLDivElement>(null);
  const reopenWaiter = useRef<((editor: CodeEditor) => void) | null>(null);
  const changeTimer = useRef<number | undefined>(undefined);
  const typingStop = useRef<(() => number[]) | null>(null);
  const state = useRef({
    fileId,
    language,
    fontSize,
    readOnly,
    layout,
    showSampleDiagnostics,
  });
  state.current = {
    fileId,
    language,
    fontSize,
    readOnly,
    layout,
    showSampleDiagnostics,
  };

  const sample = findSample(fileId);
  const fitted = fitLayout(layout, area.width, area.height);

  // Editör modülü yalnız bu ekranda ve yalnız seçilen editör için yüklenir.
  useEffect(() => {
    let alive = true;
    loadEditorModule(kind).then(
      (m) => alive && setModule(m),
      (e: unknown) => alive && setError(`Editör yüklenemedi: ${String(e)}`),
    );
    return () => {
      alive = false;
    };
  }, [kind]);

  useEffect(() => {
    const element = workspace.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry)
        setArea({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const persist = useCallback(() => {
    const ed = editorRef.current;
    if (ed) cursors.current[state.current.fileId] = ed.getCursor();
    writeSession(SESSION_KEY, {
      fileId: state.current.fileId,
      language: state.current.language,
      fontSize: state.current.fontSize,
      layout: state.current.layout,
      edits: edits.current,
      cursors: cursors.current,
    } satisfies SavedState);
  }, []);

  // Bağımlılıklar kaydetmeyi tetikler; değerler state.current üzerinden okunur.
  // biome-ignore lint/correctness/useExhaustiveDependencies: tetikleyici bağımlılıklar
  useEffect(() => {
    const id = window.setTimeout(persist, 250);
    return () => window.clearTimeout(id);
  }, [persist, fileId, language, fontSize, layout]);

  /** Metni örnekle karşılaştırır; değişiklikleri oturumda saklar. */
  const syncModified = useCallback(() => {
    const ed = editorRef.current;
    if (!ed) return;
    const id = state.current.fileId;
    const s = findSample(id);
    const text = ed.getValue();
    const changed = text !== s.source;
    if (changed) edits.current[id] = text;
    else delete edits.current[id];
    setModifiedIds((prev) => {
      if (prev.has(id) === changed) return prev;
      const next = new Set(prev);
      if (changed) next.add(id);
      else next.delete(id);
      return next;
    });
    if (s.stepDemo) setStepValid(matchesStepSource(text));
    persist();
  }, [persist]);

  const applyFileDecorations = useCallback((ed: CodeEditor, id: string) => {
    const s = findSample(id);
    ed.setDiagnostics(state.current.showSampleDiagnostics ? s.diagnostics : []);
    ed.highlightLine(null);
    ed.setLineNotes([]);
  }, []);

  const initialOptions = useCallback(
    (): EditorOptions => ({
      value:
        edits.current[state.current.fileId] ??
        findSample(state.current.fileId).source,
      language: state.current.language,
      theme: "praxbyte-dark",
      fontSize: state.current.fontSize,
      readOnly: state.current.readOnly,
      ariaLabel: `${EDITOR_LABELS[kind]} kod editörü`,
    }),
    [kind],
  );

  const onReady = useCallback(
    (ed: CodeEditor) => {
      editorRef.current = ed;
      const id = state.current.fileId;
      applyFileDecorations(ed, id);
      const savedCursor = cursors.current[id];
      if (savedCursor) ed.setCursor(savedCursor);
      setCursor(ed.getCursor());
      const s = findSample(id);
      if (s.stepDemo) setStepValid(matchesStepSource(ed.getValue()));
      setReady(true);
      const waiter = reopenWaiter.current;
      if (waiter) {
        reopenWaiter.current = null;
        waiter(ed);
        return;
      }
      void afterNextFrame().then(() => {
        const record = recordOpen(kind);
        if (record) setOpens(readOpens());
      });
    },
    [applyFileDecorations, kind],
  );

  const events = useMemo(
    () => ({
      onChange: () => {
        window.clearTimeout(changeTimer.current);
        changeTimer.current = window.setTimeout(syncModified, 200);
      },
      onCursorChange: (pos: CursorPosition) => {
        setCursor(pos);
        setSelectionLength(editorRef.current?.getSelectedText().length ?? 0);
      },
      onFocusChange: setFocused,
    }),
    [syncModified],
  );

  const selectFile = useCallback(
    async (id: string) => {
      const ed = editorRef.current;
      if (!ed) return;
      window.clearTimeout(changeTimer.current);
      syncModified();
      cursors.current[state.current.fileId] = ed.getCursor();
      const next = findSample(id);
      state.current.fileId = id;
      state.current.language = next.language;
      setFileId(id);
      setLanguageState(next.language);
      setStep(0);
      setStepValid(true);
      ed.setValue(edits.current[id] ?? next.source);
      await ed.setLanguage(next.language);
      applyFileDecorations(ed, id);
      const pos = cursors.current[id];
      ed.setCursor(pos ?? { line: 1, column: 1 });
      if (next.stepDemo) setStepValid(matchesStepSource(ed.getValue()));
    },
    [applyFileDecorations, syncModified],
  );

  const changeLanguage = useCallback(async (next: LanguageId) => {
    state.current.language = next;
    setLanguageState(next);
    await editorRef.current?.setLanguage(next);
  }, []);

  const goHome = useCallback(() => {
    window.clearTimeout(changeTimer.current);
    syncModified();
    persist();
    reloadTo({ screen: "start" });
  }, [persist, syncModified]);

  const switchEditor = (next: EditorKind) => {
    window.clearTimeout(changeTimer.current);
    syncModified();
    persist();
    reloadTo({ screen: "editor", editor: next });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === "h") {
        e.preventDefault();
        goHome();
      }
    };
    // Yakalama aşaması: editör tuşu işleyip yaysa bile kısayol çalışır.
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [goHome]);

  // 8086 adım gösterimi: satır vurgusu ve satır sonu açıklaması.
  useEffect(() => {
    const ed = editorRef.current;
    if (!ed || !ready || !sample.stepDemo) return;
    const info = stepValid && step > 0 ? STEPS[step - 1] : undefined;
    ed.highlightLine(info ? info.line : null);
    ed.setLineNotes(info ? [{ line: info.line, text: `← ${info.note}` }] : []);
    if (info) ed.revealLine(info.line);
  }, [ready, sample.stepDemo, step, stepValid]);

  useEffect(() => {
    if (!stepValid) setStep(0);
  }, [stepValid]);

  const restoreSample = () => {
    const ed = editorRef.current;
    if (!ed) return;
    ed.setValue(sample.source);
    applyFileDecorations(ed, sample.id);
    syncModified();
    setStep(0);
  };

  const setPanelSize = (panel: PanelId, size: number) =>
    setLayout((l) => resizePanel(l, panel, size, area.width, area.height));

  // --- Geliştirme ölçümleri ---------------------------------------------------
  const report = (status: string, patch: Record<string, unknown> = {}) =>
    setMeasurement((m) => ({ status, data: { ...m.data, ...patch } }));

  const startTyping = async () => {
    await selectFile(PERFORMANCE_SAMPLE_ID);
    const ed = editorRef.current;
    const host = workspace.current?.querySelector(".pb-editor-host");
    if (!ed || !(host instanceof HTMLElement)) return;
    const value = ed.getValue();
    const lines = value.split("\n");
    ed.setCursor({
      line: lines.length,
      column: (lines[lines.length - 1] ?? "").length + 1,
    });
    ed.focus();
    typingStop.current?.();
    typingStop.current = startLatencyRecorder(host);
    report("Yazma testi sürüyor", {
      yazma_basladi: true,
      yazma_oncesi_uzunluk: value.length,
    });
  };

  const finishTyping = () => {
    const stop = typingStop.current;
    typingStop.current = null;
    const ed = editorRef.current;
    if (!stop || !ed) return;
    const samples = stop();
    const normalizeTail = (t: string) =>
      t
        .split("\n")
        .map((l) => l.trimEnd())
        .join("\n");
    const text = ed.getValue();
    report("Yazma testi bitti", {
      yazma: {
        tus_olayi: samples.length,
        dogrulandi: normalizeTail(text).endsWith(normalizeTail(TYPING_TEXT)),
        turkce_karakter_var: /[çğıöşüÇĞİÖŞÜ]/.test(
          text.slice(-TYPING_TEXT.length),
        ),
        gecikme_ms: stats(samples),
      },
    });
  };

  const runMeasurement = async () => {
    const mod = module;
    if (!mod || !editorRef.current) return;
    report("Senaryo sürüyor", { senaryo_bitti: false });
    const result = await runScenario(
      {
        editor: () => editorRef.current as CodeEditor,
        module: mod,
        selectFile,
        setLanguage: changeLanguage,
        setLeftWidth: (px) =>
          setLayout((l) => ({
            ...l,
            left: px,
            showLeft: true,
            editorExpanded: false,
          })),
        reopen: async () => {
          const start = performance.now();
          const created = new Promise<CodeEditor>((resolve) => {
            reopenWaiter.current = resolve;
          });
          setReady(false);
          setGeneration((g) => g + 1);
          await created;
          return (await afterNextFrame()) - start;
        },
        progress: (text) => report(`Senaryo: ${text}`),
      },
      PERFORMANCE_SAMPLE_ID,
      "ornek-cpp",
    );
    report("Senaryo bitti", { senaryo: result, senaryo_bitti: true });
  };

  const readWorkers = () => ({
    created: module?.createdWorkerCount() ?? 0,
    active: module?.activeWorkerCount() ?? 0,
  });
  const measurementJson = () =>
    JSON.stringify({
      editor: kind,
      acilislar: opens.filter((o) => o.editor === kind),
      isci: readWorkers(),
      js_heap_mib: jsHeapMiB(),
      gorunum: {
        genislik: window.innerWidth,
        yukseklik: window.innerHeight,
        olcek: window.devicePixelRatio,
        yazi_px: fontSize,
      },
      ...measurement.data,
    });

  const autoHiddenText =
    fitted.autoHidden.length > 0
      ? `Pencere dar: ${fitted.autoHidden.map((p) => PANEL_NAMES[p]).join(", ")} panel geçici olarak gizlendi.`
      : null;

  const columns = [
    fitted.showLeft ? `${fitted.left}px 6px` : "",
    "minmax(0, 1fr)",
    fitted.showRight ? `6px ${fitted.right}px` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const rows = fitted.showBottom
    ? `minmax(0, 1fr) 6px ${fitted.bottom}px`
    : "minmax(0, 1fr)";

  return (
    <div className="pb-proto">
      <Toolbar
        editor={kind}
        language={language}
        fontSize={fontSize}
        layout={layout}
        autoHidden={fitted.autoHidden}
        ready={ready}
        onHome={goHome}
        onEditorChange={switchEditor}
        onLanguageChange={(l) => void changeLanguage(l)}
        onFontSizeChange={(px) => {
          setFontSizeState(px);
          editorRef.current?.setFontSize(px);
        }}
        onUndo={() => editorRef.current?.undo()}
        onRedo={() => editorRef.current?.redo()}
        onTogglePanel={(p) =>
          setLayout((l) => {
            // Dar pencerede gizlenen yan panel istenirse diğer yan panel yer açmak için kapanır.
            if (!fitted.autoHidden.includes(p)) return togglePanel(l, p);
            return {
              ...l,
              editorExpanded: false,
              showLeft: p === "right" ? false : l.showLeft,
              showRight: p === "left" ? false : l.showRight,
            };
          })
        }
        onToggleExpand={() =>
          setLayout((l) => ({ ...l, editorExpanded: !l.editorExpanded }))
        }
        onResetLayout={() => setLayout({ ...DEFAULT_LAYOUT })}
      />
      <div
        ref={workspace}
        className="pb-workspace"
        style={{ gridTemplateColumns: columns }}
      >
        {fitted.showLeft && (
          <>
            <aside
              id="pb-left"
              className="pb-panel"
              aria-label="Örnek dosyalar ve konu"
            >
              <LeftPanel
                sample={sample}
                modifiedIds={modifiedIds}
                disabled={!ready}
                onSelect={(id) => void selectFile(id)}
              />
            </aside>
            <Splitter
              orientation="vertical"
              label="Sol panel genişliği"
              controls="pb-left"
              value={fitted.left}
              min={MIN_SIZE.left}
              max={maxPanelSize(layout, "left", area.width, area.height)}
              panelSide="before"
              onChange={(v) => setPanelSize("left", v)}
            />
          </>
        )}
        <div className="pb-center" style={{ gridTemplateRows: rows }}>
          <section
            className="pb-editor"
            aria-label={`${sample.fileName} · ${EDITOR_LABELS[kind]}`}
          >
            <div className="pb-editor-tab">
              <span>{sample.fileName}</span>
              {modifiedIds.has(sample.id) && (
                <>
                  <span className="pb-dot" aria-hidden="true" />
                  <span className="pb-sr">değiştirildi</span>
                </>
              )}
            </div>
            {module ? (
              <EditorHost
                module={module}
                generation={generation}
                initialOptions={initialOptions}
                events={events}
                onReady={onReady}
                onDisposed={() => {
                  editorRef.current = null;
                }}
                onError={(m) => setError(`Editör açılamadı: ${m}`)}
              />
            ) : (
              <div className="pb-editor-loading" role="status">
                {error ?? `${EDITOR_LABELS[kind]} yükleniyor…`}
              </div>
            )}
          </section>
          {fitted.showBottom && (
            <>
              <Splitter
                orientation="horizontal"
                label="Alt panel yüksekliği"
                controls="pb-bottom"
                value={fitted.bottom}
                min={MIN_SIZE.bottom}
                max={maxPanelSize(layout, "bottom", area.width, area.height)}
                panelSide="after"
                onChange={(v) => setPanelSize("bottom", v)}
              />
              <aside
                id="pb-bottom"
                className="pb-panel"
                aria-label="Durum ve tanılama"
              >
                <BottomPanel
                  editor={kind}
                  sample={sample}
                  language={language}
                  cursor={cursor}
                  selectionLength={selectionLength}
                  readOnly={readOnly}
                  modified={modifiedIds.has(sample.id)}
                  focused={focused}
                  ready={ready}
                  error={error}
                  autoHiddenText={autoHiddenText}
                  showSampleDiagnostics={showSampleDiagnostics}
                  opens={opens}
                  readWorkers={readWorkers}
                  readHeapMiB={jsHeapMiB}
                  measurementStatus={measurement.status}
                  readMeasurementJson={measurementJson}
                  typingSample={TYPING_TEXT}
                  onReadOnlyChange={(v) => {
                    setReadOnlyState(v);
                    editorRef.current?.setReadOnly(v);
                  }}
                  onShowSampleDiagnostics={(v) => {
                    setShowSampleDiagnostics(v);
                    editorRef.current?.setDiagnostics(
                      v ? sample.diagnostics : [],
                    );
                  }}
                  onGoToLine={(line) => {
                    editorRef.current?.setCursor({ line, column: 1 });
                    editorRef.current?.focus();
                  }}
                  onStartTyping={() => void startTyping()}
                  onFinishTyping={finishTyping}
                  onRunScenario={() => void runMeasurement()}
                />
              </aside>
            </>
          )}
        </div>
        {fitted.showRight && (
          <>
            <Splitter
              orientation="vertical"
              label="Sağ panel genişliği"
              controls="pb-right"
              value={fitted.right}
              min={MIN_SIZE.right}
              max={maxPanelSize(layout, "right", area.width, area.height)}
              panelSide="after"
              onChange={(v) => setPanelSize("right", v)}
            />
            <aside
              id="pb-right"
              className="pb-panel"
              aria-label="Satır açıklaması ve örnek değerler"
            >
              <RightPanel
                sample={sample}
                cursorLine={cursor.line}
                step={step}
                stepValid={stepValid}
                modified={modifiedIds.has(sample.id)}
                onStep={(s) => setStep(Math.min(Math.max(s, 0), STEPS.length))}
                onRestore={restoreSample}
              />
            </aside>
          </>
        )}
      </div>
    </div>
  );
}
