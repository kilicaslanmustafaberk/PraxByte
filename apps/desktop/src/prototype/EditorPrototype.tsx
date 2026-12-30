import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { uygulamadanCik } from "../app/cikis";
import { CikisSirasi } from "../app/cikisSirasi.ts";
import { modalOpen } from "../app/escape";
import { appFlagsSnapshot } from "../app/flags";
import { hataMetni } from "../app/hataMetni";
import { navigate, viewFor } from "../app/navigation";
import { Shell } from "../app/Shell";
import {
  editorViewOptions,
  effectiveAssist,
  type Settings,
} from "../app/settings";
import { getSettings, updateSettings, useSettings } from "../app/settingsStore";
import { cev } from "../dil";
import { loadEditorModule } from "../editor/loadEditor";
import {
  type CodeEditor,
  type CursorPosition,
  EDITOR_LABELS,
  type EditorKind,
  type EditorModule,
  type EditorOptions,
  LANGUAGE_LABELS,
  type LanguageId,
} from "../editor/types";
import { explainLine } from "../explain";
import {
  type Draft,
  loadWorkspace,
  type SessionKey,
  saveDraft,
  type Workspace,
} from "../profile/api";
import { leaveProfile, useProfileState } from "../profile/store";
import {
  type OpenRecord,
  readOpens,
  readSession,
  recordOpen,
  writeUnsaved,
} from "../session";
import { FileIcon, FileName } from "../ui/FileIcon";
import { MenuButton } from "../ui/Menu";
import { createAutosave, preserveLines, type SaveStatus } from "./autosave";
import { BottomPanel } from "./BottomPanel";
import {
  afterNextFrame,
  jsHeapMiB,
  runScenario,
  startLatencyRecorder,
  stats,
  typingText,
} from "./benchmark";
import { DraftDialog, type LeaveKind } from "./DraftDialog";
import { EditorHost } from "./EditorHost";
import { DraftMark, LeftPanel } from "./LeftPanel";
import { DIL_LABI, labaAktar } from "./labaAktar";
import {
  fitLayout,
  type Layout,
  MIN_SIZE,
  maxPanelSize,
  type PanelId,
  resizePanel,
  togglePanel,
} from "./layout";
import { RightPanel } from "./RightPanel";
import { Splitter } from "./Splitter";
import { findSample, PERFORMANCE_SAMPLE_ID } from "./samples";
import { STEPS, stepLines } from "./step8086";
import "./prototype.css";

const SESSION_KEY = "praxbyte.prototip";
const TYPING_TEXT = typingText();

type Transition = {
  run: () => Promise<void>;
  leave?: LeaveKind;
  depart?: boolean;
};
type Problem = { restore: boolean; retry?: Transition };
const PANEL_NAMES: Record<PanelId, string> = {
  left: "sol",
  right: cev("sağ"),
  bottom: "alt",
};

const MODE_LABELS = {
  egitim: cev("Eğitim modu"),
  serbest: "Serbest mod",
  sinav: cev("Sınav modu"),
} as const;

const layoutOf = (s: Settings): Layout => ({
  ...s.layout,
  editorExpanded: s.editor.focusMode,
});

function saveLayout(next: Layout) {
  updateSettings((d) => {
    const { editorExpanded, ...panels } = next;
    d.layout = {
      ...panels,
      ders: d.layout.ders,
      menuDar: d.layout.menuDar,
    };
    d.editor.focusMode = editorExpanded;
    return d;
  });
}

export default function EditorPrototype({
  editor: kind,
}: {
  editor: EditorKind;
}) {
  const { session } = useProfileState();
  const [data, setData] = useState<Workspace | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    if (session)
      void loadWorkspace(session).then(
        (value) => {
          if (live) setData(value);
        },
        () => {
          if (live) setFailed(true);
        },
      );
    else {
      const temp = readSession<Workspace>(SESSION_KEY);
      setData(
        temp?.drafts ? temp : { revision: 0, lastDocument: null, drafts: [] },
      );
    }
    return () => {
      live = false;
    };
  }, [session]);
  if (!data)
    return (
      <Shell
        screen="editor"
        trail={[cev("Kod editörü")]}
        unsavedFiles={() => []}
        onBack={() => void navigate({ screen: "start" })}
        onNavigate={(s) => s !== "profile" && void navigate(viewFor(s))}
      >
        <div className="loading-screen" role="status">
          {failed ? (
            <>
              {cev("Taslaklar okunamadı. Kayıtlar değiştirilmedi.")}{" "}
              <button
                type="button"
                className="pb-button"
                onClick={() => location.reload()}
              >
                {cev("Yeniden dene")}
              </button>
            </>
          ) : (
            cev("Taslaklar açılıyor…")
          )}
        </div>
      </Shell>
    );
  return <EditorWorkspace kind={kind} session={session} initial={data} />;
}

function EditorWorkspace({
  kind,
  session,
  initial,
}: {
  kind: EditorKind;
  session: SessionKey | null;
  initial: Workspace;
}) {
  // Tek çalışma kopyası. Kaydı tamamlanan belge yeni bir nesneyle değiştirilir.
  const saved = useRef(initial).current;
  const initialFile = findSample(initial.lastDocument ?? "ornek-cpp");
  const original = initial.drafts.find((d) => d.id === initialFile.id);
  const { settings } = useSettings();
  const measurement = appFlagsSnapshot().measurement;
  const assist = effectiveAssist(settings);
  const viewOptions = useMemo(() => editorViewOptions(settings), [settings]);
  const layout = layoutOf(settings);

  const [module, setModule] = useState<EditorModule | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [generation, setGeneration] = useState(0);
  const [fileId, setFileId] = useState(initialFile.id);
  const [language, setLanguageState] = useState<LanguageId>(
    original?.context.language ?? initialFile.language,
  );
  const [cursor, setCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [lineText, setLineText] = useState("");
  const [selectionLength, setSelectionLength] = useState(0);
  const [readOnly, setReadOnlyState] = useState(false);
  const [showSampleDiagnostics, setShowSampleDiagnostics] = useState(false);
  const [modifiedIds, setModifiedIds] = useState<Set<string>>(
    () =>
      new Set(initial.drafts.filter((d) => d.code !== null).map((d) => d.id)),
  );
  const [stepLineNumbers, setStepLineNumbers] = useState<number[] | null>(null);
  const [step, setStepState] = useState(() =>
    Math.min(original?.context.step ?? 0, STEPS.length),
  );
  const stepRef = useRef(step);
  const reveal = useRef(false);
  const setStep = useCallback((n: number) => {
    stepRef.current = n;
    setStepState(n);
  }, []);
  const [pendingText, setPendingText] = useState(false);
  const [status, setStatus] = useState<SaveStatus | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const switching = useRef(false);
  const cikis = useRef(new CikisSirasi<Transition>());
  const applying = useRef(false);
  const [opens, setOpens] = useState<OpenRecord[]>(() => readOpens());
  const [editorNote, setEditorNote] = useState<string | null>(null);
  const [measurementState, setMeasurement] = useState<{
    status: string;
    data: Record<string, unknown>;
  }>({ status: cev("Hazır"), data: {} });
  const [area, setArea] = useState({ width: 1000, height: 600 });

  const editorRef = useRef<CodeEditor | null>(null);
  const workspace = useRef<HTMLDivElement>(null);
  const reopenWaiter = useRef<((editor: CodeEditor) => void) | null>(null);
  const changeTimer = useRef<number | undefined>(undefined);
  const typingStop = useRef<(() => number[]) | null>(null);
  const state = useRef({
    fileId,
    language,
    readOnly,
    showSampleDiagnostics,
    assist,
  });
  state.current = { fileId, language, readOnly, showSampleDiagnostics, assist };

  const sample = findSample(fileId);
  const stepValid = !sample.stepDemo || stepLineNumbers !== null;
  const fitted = fitLayout(layout, area.width, area.height);

  // Editör modülü yalnız bu ekranda ve yalnız seçilen editör için yüklenir.
  useEffect(() => {
    let alive = true;
    loadEditorModule(kind).then(
      (m) => alive && setModule(m),
      (e: unknown) =>
        alive && setError(cev("Editör yüklenemedi. {0}", hataMetni(e))),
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

  const readCode = useCallback(() => {
    const id = state.current.fileId;
    const prev =
      saved.drafts.find((d) => d.id === id)?.code ?? findSample(id).source;
    return preserveLines(editorRef.current?.getValue() ?? prev, prev);
  }, [saved]);

  const autosave = useMemo(
    () =>
      createAutosave(
        async () => {
          const ed = editorRef.current;
          if (!ed) throw new Error("Editör hazır değil");
          const { fileId: id, language } = state.current;
          const sample = findSample(id);
          const text = readCode();
          const code = text === sample.source ? null : text;
          const draft: Draft = {
            id,
            code,
            context: {
              language,
              view: ed.getViewState(),
              step: sample.stepDemo && code === null ? stepRef.current : 0,
            },
          };
          const prev = saved.drafts.find((d) => d.id === id);
          if (
            saved.lastDocument === id &&
            prev?.code === code &&
            JSON.stringify(prev.context) === JSON.stringify(draft.context)
          )
            return;
          const drafts = [...saved.drafts.filter((d) => d.id !== id), draft];
          if (session)
            saved.revision = await saveDraft(session, saved.revision, draft);
          else {
            sessionStorage.setItem(
              SESSION_KEY,
              JSON.stringify({ lastDocument: id, drafts, revision: 0 }),
            );
            writeUnsaved(
              drafts
                .filter((d) => d.code !== null)
                .map((d) => findSample(d.id).fileName),
            );
          }
          saved.lastDocument = id;
          saved.drafts = drafts;
        },
        (value) => {
          setStatus(value);
          if (value === "Kaydedildi") setPendingText(false);
        },
        () => {
          if (!switching.current) setProblem({ restore: false });
        },
      ),
    [session, saved, readCode],
  );

  useEffect(
    () => () => {
      autosave.dispose();
      typingStop.current?.();
      typingStop.current = null;
      reopenWaiter.current = null;
      window.clearTimeout(changeTimer.current);
    },
    [autosave],
  );

  // Geçiş sırasında kullanıcı yeni bir düzenleme başlatamaz. Hata olursa
  // eylem yalnız "Yeniden dene" ile sürdürülür.
  const transition = useCallback(
    async (action: Transition) => {
      // Kayıt sürerken basılan son menü geçerlidir; sıra bunu tutar.
      if (switching.current && !cikis.current.mesgul) return;
      const tur = action.leave
        ? "kesin"
        : action.depart
          ? "ayrilis"
          : "yerinde";
      if (cikis.current.mesgul)
        return cikis.current.iste(action, tur, {
          hazirla: async () => {},
          calistir: async () => {},
          kaydedilemedi: () => {},
        });
      switching.current = true;
      const area = workspace.current;
      if (area) area.inert = true;
      let departing = false;
      try {
        await cikis.current.iste(action, tur, {
          hazirla: () => autosave.flush(),
          calistir: async (x) => {
            departing = false;
            await x.run();
            departing = !!x.depart;
          },
          kaydedilemedi: (retry) => {
            departing = false;
            setProblem({ restore: false, retry });
          },
        });
      } catch {
        setError(cev("İşlem tamamlanamadı. Yeniden dene."));
      } finally {
        if (!departing) {
          if (area) area.inert = false;
          switching.current = false;
        }
      }
    },
    [autosave],
  );

  const finish = useCallback(async (kind: LeaveKind) => {
    if (kind === "exit") {
      await uygulamadanCik();
    } else await leaveProfile();
  }, []);
  const refreshLine = useCallback(() => {
    const ed = editorRef.current;
    if (!ed) return;
    const pos = ed.getCursor();
    setCursor(pos);
    setLineText(ed.getLineText(pos.line));
    setSelectionLength(ed.getSelectedText().length);
  }, []);

  /** Sekmedeki değişiklik işareti, kalıcı kayıt durumundan bağımsızdır. */
  const syncModified = useCallback(() => {
    const ed = editorRef.current;
    if (!ed) return;
    const id = state.current.fileId;
    const s = findSample(id);
    const text = readCode();
    const changed = text !== s.source;
    setModifiedIds((prev) => {
      if (prev.has(id) === changed) return prev;
      const next = new Set(prev);
      if (changed) next.add(id);
      else next.delete(id);
      return next;
    });
    if (s.stepDemo) setStepLineNumbers(changed ? null : stepLines(text));
    refreshLine();
  }, [readCode, refreshLine]);

  const applyFileDecorations = useCallback((ed: CodeEditor, id: string) => {
    const s = findSample(id);
    const hints = state.current.assist.hints;
    ed.setDiagnostics(
      hints && state.current.showSampleDiagnostics ? s.diagnostics : [],
    );
    ed.highlightLine(null);
    ed.setLineNotes([]);
  }, []);

  const initialOptions = useCallback(
    (): EditorOptions => ({
      value:
        saved.drafts.find((d) => d.id === state.current.fileId)?.code ??
        findSample(state.current.fileId).source,
      language: state.current.language,
      theme: getSettings().editor.theme,
      view: editorViewOptions(getSettings()),
      readOnly: state.current.readOnly,
      ariaLabel: cev("{0} kod editörü", EDITOR_LABELS[kind]),
    }),
    [kind, saved],
  );

  const onReady = useCallback(
    (ed: CodeEditor) => {
      editorRef.current = ed;
      const id = state.current.fileId;
      applyFileDecorations(ed, id);
      const record = saved.drafts.find((d) => d.id === id);
      if (record) ed.setViewState(record.context.view);
      const s = findSample(id);
      if (s.stepDemo && (record?.code ?? null) === null)
        setStepLineNumbers(stepLines(s.source));
      autosave.change();
      refreshLine();
      setEditorNote(ed.pendingReload());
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
    [applyFileDecorations, kind, refreshLine, saved, autosave],
  );

  // Ayar değişince belge ve geri alma geçmişi korunarak editöre uygulanır.
  useEffect(() => {
    const ed = editorRef.current;
    if (!ed || !ready) return;
    ed.configure(viewOptions);
    setEditorNote(ed.pendingReload());
  }, [viewOptions, ready]);

  useEffect(() => {
    if (ready) editorRef.current?.setTheme(settings.editor.theme);
  }, [settings.editor.theme, ready]);

  // Satır açıklaması: üzerine gelince kısa metin, satırın içeriğine göre.
  useEffect(() => {
    const ed = editorRef.current;
    if (!ed || !ready) return;
    const hover =
      assist.explanations === "hover" || assist.explanations === "both";
    ed.setHoverExplainer(
      hover
        ? (text) => explainLine(state.current.language, text)?.short ?? null
        : null,
    );
  }, [assist.explanations, ready]);

  // Sınav modunda hazır ipuçları kapanınca örnek tanılar da kalkar.
  // biome-ignore lint/correctness/useExhaustiveDependencies: ipucu durumu tetikleyicidir
  useEffect(() => {
    const ed = editorRef.current;
    if (!ed || !ready) return;
    ed.setDiagnostics(
      assist.hints && showSampleDiagnostics ? sample.diagnostics : [],
    );
  }, [assist.hints, ready]);

  const events = useMemo(() => {
    const changed = () => {
      if (!applying.current && editorRef.current) autosave.change();
    };
    return {
      onChange: () => {
        if (applying.current) return;
        setPendingText(true);
        changed();
        if (findSample(state.current.fileId).language === "asm8086") {
          setModifiedIds((prev) =>
            prev.has(state.current.fileId)
              ? prev
              : new Set(prev).add(state.current.fileId),
          );
        }
        window.clearTimeout(changeTimer.current);
        if (findSample(state.current.fileId).stepDemo) {
          setStepLineNumbers(null);
          setStep(0);
        }
        changeTimer.current = window.setTimeout(syncModified, 200);
      },
      onCursorChange: () => {
        refreshLine();
        changed();
      },
      onScroll: changed,
    };
  }, [autosave, refreshLine, syncModified, setStep]);

  const selectFile = useCallback(
    async (id: string) => {
      if (id === state.current.fileId) return;
      await transition({
        run: async () => {
          const ed = editorRef.current;
          if (!ed) return;
          window.clearTimeout(changeTimer.current);
          syncModified();
          const next = findSample(id);
          const d = saved.drafts.find((d) => d.id === id);
          const lang = d?.context.language ?? next.language;
          applying.current = true;
          try {
            await ed.setLanguage(lang);
            ed.setValue(d?.code ?? next.source);
            state.current.fileId = id;
            state.current.language = lang;
            setFileId(id);
            setLanguageState(lang);
            setStep(
              next.stepDemo && d?.code === null
                ? Math.min(d.context.step, STEPS.length)
                : 0,
            );
            applyFileDecorations(ed, id);
            if (d) ed.setViewState(d.context.view);
            else {
              ed.setCursor({ line: 1, column: 1 });
              ed.setScrollTop(0);
            }
            setStepLineNumbers(
              next.stepDemo && (d?.code ?? null) === null
                ? stepLines(next.source)
                : null,
            );
            refreshLine();
            setEditorNote(ed.pendingReload());
          } finally {
            applying.current = false;
          }
          autosave.change();
        },
      });
    },
    [
      transition,
      applyFileDecorations,
      syncModified,
      refreshLine,
      saved,
      autosave,
      setStep,
    ],
  );

  const changeLanguage = useCallback(
    async (next: LanguageId) => {
      await transition({
        run: async () => {
          const ed = editorRef.current;
          if (!ed) return;
          const view = ed.getViewState();
          await ed.setLanguage(next);
          ed.setViewState(view);
          state.current.language = next;
          setLanguageState(next);
          setEditorNote(ed.pendingReload());
          autosave.change();
        },
      });
    },
    [autosave, transition],
  );

  const goHome = useCallback(() => {
    void transition({ run: () => navigate({ screen: "start" }), depart: true });
  }, [transition]);
  const openWith = (next: EditorKind) =>
    void transition({
      depart: true,
      run: async () => {
        updateSettings((d) => {
          d.editor.kind = next;
          return d;
        });
        await navigate({ screen: "editor", editor: next });
      },
    });
  const switchEditor = (next: EditorKind) => {
    if (next !== kind) openWith(next);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F5" || (e.ctrlKey && e.key.toLowerCase() === "r")) {
        if (autosave.pending()) e.preventDefault();
        return;
      }
      if (modalOpen() || switching.current) return;
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === "h") {
        e.preventDefault();
        goHome();
      }
      if (e.ctrlKey && !e.altKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        e.stopPropagation();
        void autosave.flush().catch(() => setProblem({ restore: false }));
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [goHome, autosave]);

  // 8086 adım gösterimi: satır vurgusu ve satır sonu açıklaması.
  useEffect(() => {
    const ed = editorRef.current;
    if (!ed || !ready || !sample.stepDemo) return;
    const info = stepLineNumbers && step > 0 ? STEPS[step - 1] : undefined;
    const line =
      info && stepLineNumbers ? stepLineNumbers[step - 1] : undefined;
    ed.highlightLine(line ?? null);
    ed.setLineNotes(
      info && line && assist.hints ? [{ line, text: `← ${info.note}` }] : [],
    );
    if (line && reveal.current) ed.revealLine(line);
    reveal.current = false;
  }, [ready, sample.stepDemo, step, stepLineNumbers, assist.hints]);

  const restoreSample = () => setProblem({ restore: true });
  const resetSample = async () => {
    const ed = editorRef.current;
    if (!ed) return;
    window.clearTimeout(changeTimer.current);
    setPendingText(true);
    ed.setValue(sample.source);
    applyFileDecorations(ed, sample.id);
    setStep(0);
    syncModified();
    autosave.change();
    try {
      await autosave.flush();
    } catch {
      setProblem({ restore: false });
    }
  };

  const setPanelSize = (panel: PanelId, size: number) =>
    saveLayout(resizePanel(layout, panel, size, area.width, area.height));

  // --- Satır açıklaması (sağ panel) -------------------------------------------
  const explanation = explainLine(language, lineText);
  const sampleLine = useMemo(
    () =>
      sample.lineNotes[cursor.line]
        ? sample.source.split("\n", cursor.line)[cursor.line - 1]
        : undefined,
    [sample, cursor.line],
  );
  // Hazırlanmış not yalnız satırın içeriği örnekle aynıysa gösterilir.
  const preparedNote =
    assist.hints && sampleLine !== undefined && sampleLine === lineText
      ? (sample.lineNotes[cursor.line] ?? null)
      : null;
  const stepIndex = stepLineNumbers?.indexOf(cursor.line) ?? -1;
  const verifiedStep = stepIndex >= 0 ? (STEPS[stepIndex] ?? null) : null;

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
    report(cev("Yazma testi sürüyor"), {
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
    report(cev("Yazma testi bitti"), {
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
    report(cev("Senaryo sürüyor"), { senaryo_bitti: false });
    const result = await runScenario(
      {
        editor: () => editorRef.current as CodeEditor,
        module: mod,
        selectFile,
        setLanguage: changeLanguage,
        setLeftWidth: (px) =>
          saveLayout({
            ...layoutOf(getSettings()),
            left: px,
            showLeft: true,
            editorExpanded: false,
          }),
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
        progress: (text) => report(cev("Senaryo: {0}", text)),
      },
      PERFORMANCE_SAMPLE_ID,
      "ornek-cpp",
    );
    report(cev("Senaryo bitti"), { senaryo: result, senaryo_bitti: true });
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
        yazi_px: settings.editor.fontSize,
      },
      csp: appFlagsSnapshot().csp,
      ...measurementState.data,
    });

  const autoHiddenText =
    fitted.autoHidden.length > 0
      ? cev(
          "Pencere dar: {0} panel geçici olarak gizlendi.",
          fitted.autoHidden.map((p) => PANEL_NAMES[p]).join(", "),
        )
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

  const panelShown = (p: PanelId) =>
    p === "left"
      ? fitted.showLeft
      : p === "right"
        ? fitted.showRight
        : fitted.showBottom;
  const togglePanelFromMenu = (p: PanelId) => {
    // Dar pencerede gizlenen yan panel istenirse diğer yan panel yer açmak için kapanır.
    if (!fitted.autoHidden.includes(p))
      return saveLayout(togglePanel(layout, p));
    saveLayout({
      ...layout,
      editorExpanded: false,
      showLeft: p === "right" ? false : layout.showLeft,
      showRight: p === "left" ? false : layout.showRight,
    });
  };

  const [aktarHatasi, setAktarHatasi] = useState("");
  const hedefLab = DIL_LABI[sample.language];
  /** Örnek yerinde kalır; kod laboratuvarda yeni bir dosya ya da sorgu sekmesi olur. */
  const laboratuvardaAc = () => {
    if (!session) return;
    const kod = readCode();
    const gecis: Transition = {
      run: async () => {
        setAktarHatasi("");
        const sonuc = await labaAktar(
          session,
          sample.language,
          sample.id.split("-")[0] === "adim" ? "adim" : "ornek",
          kod,
        );
        if (sonuc === "dolu")
          setAktarHatasi(
            cev(
              "Laboratuvarda yeni çalışma için yer yok. Orada kullanmadığın bir dosyayı ya da sorguyu kapatıp yeniden dene.",
            ),
          );
        else if (sonuc === "uzun")
          setAktarHatasi(cev("Bu kod laboratuvarın dosya sınırından uzun."));
        else if (sonuc === "yazilamadi")
          setAktarHatasi(
            cev("Çalışma kaydedilemedi. Kodun bu ekranda duruyor."),
          );
        else {
          gecis.depart = true;
          await navigate(
            sonuc === "lab" || sonuc === "cpplab"
              ? { screen: sonuc, editor: getSettings().editor.kind }
              : { screen: sonuc },
          );
        }
      },
    };
    void transition(gecis);
  };
  const modified = modifiedIds.has(sample.id);
  const temporaryLoss = () => {
    const ids = new Set(modifiedIds);
    if (editorRef.current && readCode() !== sample.source) ids.add(fileId);
    else ids.delete(fileId);
    return [...ids].map((id) => findSample(id).fileName);
  };
  const actions = (
    <>
      <button
        type="button"
        className="pb-button pb-button-sade"
        onClick={() =>
          void transition({
            run: () => navigate({ screen: "studyo" }),
            depart: true,
          })
        }
      >
        {cev("Kod Stüdyosu (deneysel)")}
      </button>
      <MenuButton
        label={cev("Editör")}
        items={[
          { kind: "label", label: cev("Kod editörü") },
          ...(["codemirror", "monaco"] as const).map((k) => ({
            kind: "radio" as const,
            label: EDITOR_LABELS[k],
            checked: kind === k,
            onSelect: () => switchEditor(k),
          })),
          { kind: "separator" },
          {
            kind: "action",
            label: cev("Orijinal örneğe dön"),
            disabled: !modified,
            onSelect: restoreSample,
          },
          {
            kind: "action",
            label: cev("Geri al"),
            hint: "Ctrl+Z",
            disabled: !ready,
            onSelect: () => editorRef.current?.undo(),
          },
          {
            kind: "action",
            label: cev("Yinele"),
            hint: "Ctrl+Y",
            disabled: !ready,
            onSelect: () => editorRef.current?.redo(),
          },
          {
            kind: "check",
            label: cev("Salt okunur"),
            checked: readOnly,
            disabled: !ready,
            onSelect: () => {
              setReadOnlyState(!readOnly);
              editorRef.current?.setReadOnly(!readOnly);
            },
          },
        ]}
      >
        <span className="pb-menu-value">{EDITOR_LABELS[kind]}</span>
      </MenuButton>
      <MenuButton
        label={cev("Düzen")}
        items={[
          ...(["left", "right", "bottom"] as const).map((p) => ({
            kind: "check" as const,
            label: {
              left: cev("Sol panel"),
              right: cev("Sağ panel"),
              bottom: cev("Alt panel"),
            }[p],
            checked: panelShown(p),
            onSelect: () => togglePanelFromMenu(p),
          })),
          { kind: "separator" },
          {
            kind: "check",
            label: cev("Editör odak modu"),
            checked: layout.editorExpanded,
            onSelect: () =>
              saveLayout({ ...layout, editorExpanded: !layout.editorExpanded }),
          },
          {
            kind: "action",
            label: cev("Düzeni sıfırla"),
            onSelect: () =>
              updateSettings((d) => {
                d.layout = {
                  left: 240,
                  right: 320,
                  bottom: 150,
                  showLeft: true,
                  showRight: true,
                  showBottom: true,
                  ders: d.layout.ders,
                  menuDar: d.layout.menuDar,
                };
                d.editor.focusMode = false;
                return d;
              }),
          },
        ]}
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M4 5h16v14H4zM10 5v14M10 12h10" />
        </svg>
      </MenuButton>
    </>
  );

  const statusBar = (
    <>
      <span>{EDITOR_LABELS[kind]}</span>
      <span>{LANGUAGE_LABELS[language]}</span>
      <span>
        {cev("Satır")} {cursor.line}
        {cev(", Sütun")} {cursor.column}
        {selectionLength > 0 ? cev(" · {0} seçili", selectionLength) : ""}
      </span>
      <span>{MODE_LABELS[settings.completion.mode]}</span>
      {readOnly && <span>{cev("Salt okunur")}</span>}
      <span className="pb-status-push" />
      <span
        data-state={!session || status === "Kaydedilemedi" ? "warn" : undefined}
      >
        {error ??
          (!ready
            ? cev("Editör yükleniyor")
            : !session
              ? cev("Kalıcı kayıt yok · yalnız bu oturum")
              : status)}
      </span>
    </>
  );

  return (
    <Shell
      screen="editor"
      trail={[
        cev("Kod editörü"),
        LANGUAGE_LABELS[sample.language],
        sample.fileName,
      ]}
      actions={actions}
      status={statusBar}
      unsavedFiles={() => (session ? [] : temporaryLoss())}
      onLeave={
        session
          ? (kind) =>
              void transition({
                leave: kind,
                depart: true,
                run: () => finish(kind),
              })
          : undefined
      }
      onGecis={(run) => void transition({ run, depart: true })}
      onBack={goHome}
      onNavigate={(screen) => {
        // Açık editörün kendi düğmesi sayfayı yenilemez.
        if (screen === "home") goHome();
        else if (screen !== "profile" && screen !== "editor")
          void transition({
            run: () => navigate(viewFor(screen)),
            depart: true,
          });
      }}
      onEditorSwitch={openWith}
      editorNote={editorNote}
      onReopenEditor={() => openWith(kind)}
    >
      <h1 className="pb-sr">{cev("Kod editörü")}</h1>
      {problem && (
        <DraftDialog
          file={sample.fileName}
          lostFiles={session ? [sample.fileName] : temporaryLoss()}
          code={readCode}
          restore={problem.restore}
          leave={problem.retry?.leave}
          profile={!!session}
          onCancel={() => setProblem(null)}
          onRetry={() => {
            setProblem(null);
            void transition(
              problem.retry ?? {
                run: problem.restore ? resetSample : async () => {},
              },
            );
          }}
          onDiscard={(kind) => {
            if (switching.current) return;
            switching.current = true;
            void finish(kind).then(
              () => autosave.dispose(),
              () => {
                switching.current = false;
                setError(cev("Çıkış tamamlanamadı. Kodun hâlâ editörde."));
                setProblem(null);
              },
            );
          }}
        />
      )}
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
              aria-label={cev("Örnek dosyalar ve konu")}
            >
              <LeftPanel
                sample={sample}
                modifiedIds={modifiedIds}
                pendingId={pendingText ? fileId : null}
                temporary={!session}
                disabled={!ready}
                onSelect={(id) => void selectFile(id)}
              />
            </aside>
            <Splitter
              orientation="vertical"
              label={cev("Sol panel genişliği")}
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
            <div className="pb-editor-tabs">
              <div className="pb-editor-tab" title={sample.fileName}>
                <FileIcon language={sample.language} size={16} />
                <FileName name={sample.fileName} />
                <DraftMark
                  pending={pendingText || (!session && modified)}
                  modified={modified}
                />
              </div>
              <label className="pb-language">
                <span className="pb-sr">{cev("Dil")}</span>
                <select
                  value={language}
                  disabled={!ready}
                  onChange={(e) =>
                    void changeLanguage(e.target.value as LanguageId)
                  }
                >
                  {Object.entries(LANGUAGE_LABELS)
                    // HTML ve CSS kendi laboratuvarında açılır; buradaki örnek dosyalar beş dildedir.
                    .filter(([id]) => id !== "html" && id !== "css")
                    .map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <div className="pb-editor-amac">
              <p>
                {cev(
                  "Bu ekran örnek kodu okumak içindir. Açıklamalar ve değerler önceden hazırlanmıştır; kod burada çalışmaz.",
                )}
              </p>
              {session && hedefLab && (
                <button
                  type="button"
                  className="pb-button"
                  disabled={!ready}
                  onClick={laboratuvardaAc}
                >
                  {cev("Laboratuvarda yeni çalışma olarak aç")}
                </button>
              )}
              {aktarHatasi && <p role="alert">{aktarHatasi}</p>}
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
                onError={(m) => setError(cev("Editör açılamadı: {0}", m))}
              />
            ) : (
              <div className="pb-editor-loading" role="status">
                {error ?? cev("{0} yükleniyor…", EDITOR_LABELS[kind])}
              </div>
            )}
          </section>
          {fitted.showBottom && (
            <>
              <Splitter
                orientation="horizontal"
                label={cev("Alt panel yüksekliği")}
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
                aria-label={cev("Sorunlar")}
              >
                <BottomPanel
                  editor={kind}
                  sample={sample}
                  ready={ready}
                  error={error}
                  autoHiddenText={autoHiddenText}
                  hints={assist.hints}
                  measurement={measurement}
                  showSampleDiagnostics={showSampleDiagnostics}
                  opens={opens}
                  readWorkers={readWorkers}
                  readHeapMiB={jsHeapMiB}
                  measurementStatus={measurementState.status}
                  readMeasurementJson={measurementJson}
                  typingSample={TYPING_TEXT}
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
              label={cev("Sağ panel genişliği")}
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
              aria-label={cev("Satır açıklaması")}
            >
              <RightPanel
                sample={sample}
                cursorLine={cursor.line}
                explanation={explanation}
                explainMode={assist.explanations}
                preparedNote={preparedNote}
                verifiedStep={verifiedStep}
                step={step}
                stepValid={stepValid}
                modified={modified}
                hints={assist.hints}
                onStep={(s) => {
                  reveal.current = true;
                  setStep(Math.min(Math.max(s, 0), STEPS.length));
                  autosave.change();
                }}
                onRestore={restoreSample}
              />
            </aside>
          </>
        )}
      </div>
    </Shell>
  );
}
