import {
  autocompletion,
  type CompletionSource as CmCompletionSource,
  type Completion,
  closeBrackets,
  closeBracketsKeymap,
  completeAnyWord,
  completeFromList,
  snippetCompletion,
} from "@codemirror/autocomplete";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  insertNewlineKeepIndent,
  isolateHistory,
  redo,
  undo,
} from "@codemirror/commands";
import {
  bracketMatching,
  foldGutter,
  foldKeymap,
  indentOnInput,
  indentUnit,
  type LanguageSupport,
  StreamLanguage,
} from "@codemirror/language";
import {
  type Diagnostic as CmDiagnostic,
  lintGutter,
  lintKeymap,
  setDiagnostics,
} from "@codemirror/lint";
import {
  highlightSelectionMatches,
  openSearchPanel,
  search,
  searchKeymap,
} from "@codemirror/search";
import {
  Compartment,
  EditorSelection,
  EditorState,
  type Extension,
  Prec,
} from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  hoverTooltip,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { type CompletionEntry, completionEntries } from "../completion";
import type {
  CodeEditor,
  CreateEditor,
  CursorPosition,
  DebugMarkers,
  Diagnostic,
  EditorModule,
  EditorViewOptions,
  ExtraCompletions,
  HoverExplainer,
  LanguageId,
  LineNote,
  ThemeId,
} from "../types";
import { asm8086Parser, indentFolding } from "./asm8086";
import { bracketColors } from "./brackets";
import { debugExtension, setDebugMarkers } from "./debug";
import { educationDecorations, setNotes, setStepLine } from "./decorations";
import { indentGuides } from "./indentGuides";
import { TURKISH_PHRASES } from "./phrases";
import { editorTheme } from "./theme";
import { cssParser, htmlParser } from "./web";

/**
 * Katı CSP için stil nonce'u. Tauri, HTML içindeki __TAURI_STYLE_NONCE__ simgesini her
 * yüklemede rastgele bir değerle değiştirir. Meta etiketi yoksa veya simge değişmemişse boş döner.
 */
function styleNonce(): string {
  const value =
    document.querySelector<HTMLMetaElement>('meta[name="pb-style-nonce"]')
      ?.content ?? "";
  return value.startsWith("__TAURI") ? "" : value;
}

/** Dil paketleri yalnız seçildiklerinde yüklenir. */
async function loadLanguage(
  language: LanguageId,
): Promise<LanguageSupport | Extension> {
  switch (language) {
    case "cpp":
    case "c":
      return (await import("@codemirror/lang-cpp")).cpp();
    case "javascript":
      return (await import("@codemirror/lang-javascript")).javascript();
    case "python":
      return (await import("@codemirror/lang-python")).python();
    case "sql":
      return (await import("@codemirror/lang-sql")).sql();
    case "asm8086":
      return [StreamLanguage.define(asm8086Parser), indentFolding];
    case "html":
      return [StreamLanguage.define(htmlParser), indentFolding];
    case "css":
      return [StreamLanguage.define(cssParser), indentFolding];
  }
}

const KIND_TYPE: Record<CompletionEntry["kind"], string> = {
  keyword: "keyword",
  function: "function",
  type: "type",
  snippet: "text",
  register: "variable",
  instruction: "keyword",
  directive: "constant",
  table: "class",
  column: "property",
};

function toCompletion(entry: CompletionEntry): Completion {
  const base: Completion = {
    label: entry.label,
    type: KIND_TYPE[entry.kind],
    detail: entry.detail,
    info: entry.info,
  };
  return entry.template && entry.template !== entry.label
    ? snippetCompletion(entry.template, base)
    : base;
}

function listSource(
  language: LanguageId,
  source: "egitim" | "serbest",
): CmCompletionSource {
  return completeFromList(
    completionEntries(language, source).map(toCompletion),
  );
}

/** Belgedeki sözcükler; dil listesinde açıklamasıyla zaten bulunanlar yinelenmez. */
function documentWords(language: LanguageId): CmCompletionSource {
  const known = new Set(
    completionEntries(language, "egitim").map((x) => x.label),
  );
  return async (context) => {
    const r = await completeAnyWord(context);
    return r && { ...r, options: r.options.filter((o) => !known.has(o.label)) };
  };
}

/** Dil paketinin kendi önerisi olmayan dillerde serbest modda anahtar sözcük listesi eklenir. */
const NATIVE_COMPLETION: Record<LanguageId, boolean> = {
  cpp: false,
  c: false,
  asm8086: false,
  javascript: true,
  python: true,
  sql: true,
  html: false,
  css: false,
};

/** Ayar değiştikçe yeniden kurulan özellikler. Belge ve geri alma geçmişi etkilenmez. */
function features(
  view: EditorViewOptions,
  language: LanguageId,
  extra: CmCompletionSource,
): Extension {
  const ext: Extension[] = [];
  if (view.lineNumbers) ext.push(lineNumbers());
  if (view.activeLine) {
    ext.push(highlightActiveLine());
    if (view.lineNumbers) ext.push(highlightActiveLineGutter());
  }
  if (view.folding) ext.push(foldGutter(), keymap.of(foldKeymap));
  if (view.matchBrackets) ext.push(bracketMatching());
  if (view.autoCloseBrackets)
    ext.push(closeBrackets(), Prec.high(keymap.of(closeBracketsKeymap)));
  if (view.autoIndent) ext.push(indentOnInput());
  else
    ext.push(
      Prec.high(keymap.of([{ key: "Enter", run: insertNewlineKeepIndent }])),
    );
  if (view.wordWrap) ext.push(EditorView.lineWrapping);
  if (view.indentGuides) ext.push(indentGuides);
  if (view.bracketColors) ext.push(bracketColors);
  if (view.completion === "egitim") {
    ext.push(
      autocompletion({
        override: [
          extra,
          // `Tablo.` sonrasında yalnız o tablonun sütunları yazılabilir.
          ...[listSource(language, "egitim"), documentWords(language)].map(
            (source): CmCompletionSource =>
              (context) =>
                context.matchBefore(/\.[\p{L}\p{N}_]*$/u) && extra(context)
                  ? null
                  : source(context),
          ),
        ],
        activateOnTyping: view.completionAutoPopup,
      }),
    );
  } else if (view.completion === "serbest") {
    ext.push(
      autocompletion({ activateOnTyping: view.completionAutoPopup }),
      EditorState.languageData.of(() => [
        { autocomplete: extra },
        { autocomplete: completeAnyWord },
        ...(NATIVE_COMPLETION[language]
          ? []
          : [{ autocomplete: listSource(language, "serbest") }]),
      ]),
    );
  }
  return ext;
}

/** Ctrl+H: bul panelini açar ve değiştir alanına gider (0.9.8). Salt okunur editörde o alan yoktur. */
const degistirAc = (view: EditorView): boolean => {
  openSearchPanel(view);
  view.dom.querySelector<HTMLInputElement>("[name=replace]")?.focus();
  return true;
};

const createEditor: CreateEditor = async (container, options, events) => {
  let language = options.language;
  let theme: ThemeId = options.theme;
  let viewOptions = options.view;
  let readOnly = options.readOnly;
  let languageExtension = await loadLanguage(language);
  let explainer: HoverExplainer | null = null;
  let extra: ExtraCompletions | null = null;
  const extraSource: CmCompletionSource = (context) => {
    const r = extra?.(context.state.doc.toString(), context.pos);
    if (!r?.oneriler.length) return null;
    return {
      from: r.bas,
      // Genel sözcüklerin önünde görünsün.
      options: r.oneriler.map((x) => ({ ...toCompletion(x), boost: 20 })),
      validFor: /^[\p{L}\p{N}_]*$/u,
    };
  };

  const languageSlot = new Compartment();
  const themeSlot = new Compartment();
  const readOnlySlot = new Compartment();
  const featureSlot = new Compartment();

  let step: number | null = null;
  let notes: readonly LineNote[] = [];
  let diagnostics: readonly Diagnostic[] = [];
  let debug: DebugMarkers = { breakpoints: [], current: null, previous: null };

  const listener = EditorView.updateListener.of((update) => {
    if (update.docChanged) events.onChange?.();
    if (update.selectionSet || update.docChanged)
      events.onCursorChange?.(api.getCursor());
    if (update.focusChanged) events.onFocusChange?.(update.view.hasFocus);
  });

  // Satır açıklaması: satırın içeriğine göre kısa metin. Satır numarasına körü körüne bağlanmaz.
  const explainHover = hoverTooltip(
    (v, pos) => {
      if (!explainer) return null;
      const line = v.state.doc.lineAt(pos);
      const text = explainer(line.text, line.number);
      if (!text) return null;
      return {
        pos: line.from,
        end: line.to,
        above: true,
        create() {
          const dom = document.createElement("div");
          dom.className = "cm-pb-explain";
          dom.textContent = text;
          return { dom };
        },
      };
    },
    { hideOnChange: true, hoverTime: 350 },
  );

  const themeFor = () => editorTheme(theme, viewOptions, language);

  const buildState = (doc: string) =>
    EditorState.create({
      doc,
      extensions: [
        lintGutter(),
        drawSelection({ cursorBlinkRate: 0 }),
        highlightSelectionMatches(),
        history(),
        search({ top: true }),
        educationDecorations,
        ...(options.debugGutter
          ? debugExtension((line) => events.onGutterClick?.(line))
          : []),
        explainHover,
        indentUnit.of("    "),
        EditorState.phrases.of(TURKISH_PHRASES),
        EditorView.cspNonce.of(styleNonce()),
        EditorView.contentAttributes.of({ "aria-label": options.ariaLabel }),
        keymap.of([
          ...defaultKeymap,
          ...searchKeymap,
          { key: "Mod-h", run: degistirAc, preventDefault: true },
          ...historyKeymap,
          ...lintKeymap,
          indentWithTab,
        ]),
        featureSlot.of(features(viewOptions, language, extraSource)),
        languageSlot.of(languageExtension),
        themeSlot.of(themeFor()),
        readOnlySlot.of(EditorState.readOnly.of(readOnly)),
        listener,
      ],
    });

  const view = new EditorView({
    state: buildState(options.value),
    parent: container,
  });
  const onScroll = () => events.onScroll?.();
  view.scrollDOM.addEventListener("scroll", onScroll);
  let disposed = false;

  const lineCount = () => view.state.doc.lines;
  const toPos = (p: CursorPosition) => {
    const doc = view.state.doc;
    const line = doc.line(Math.min(Math.max(p.line, 1), doc.lines));
    return Math.min(line.from + Math.max(p.column, 1) - 1, line.to);
  };
  const toPosition = (pos: number): CursorPosition => {
    const line = view.state.doc.lineAt(pos);
    return { line: line.number, column: pos - line.from + 1 };
  };
  const pushDecorations = () => {
    const doc = view.state.doc;
    const cmDiagnostics: CmDiagnostic[] = diagnostics
      .filter((d) => d.line >= 1 && d.line <= doc.lines)
      .map((d) => {
        const line = doc.line(d.line);
        const firstText = line.text.length - line.text.trimStart().length;
        const from =
          line.from + (d.startColumn ? d.startColumn - 1 : firstText);
        const to = d.endColumn ? line.from + d.endColumn - 1 : line.to;
        return {
          from: Math.min(from, line.to),
          to: Math.max(Math.min(to, line.to), Math.min(from, line.to)),
          severity: d.severity,
          message: d.message,
        };
      });
    view.dispatch(setDiagnostics(view.state, cmDiagnostics));
    view.dispatch({
      effects: [
        setStepLine.of(step !== null && step <= lineCount() ? step : null),
        setNotes.of(notes.filter((n) => n.line >= 1 && n.line <= lineCount())),
        ...(options.debugGutter ? [setDebugMarkers.of(debug)] : []),
      ],
    });
  };

  const api: CodeEditor = {
    kind: "codemirror",
    getValue: () => view.state.doc.toString(),
    setValue(text) {
      view.setState(buildState(text));
      pushDecorations();
    },
    replaceText(text) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: text },
        // Yazmayla birleşmesin; geri alınca yalnız bu değişiklik döner.
        annotations: isolateHistory.of("full"),
      });
    },
    getLanguage: () => language,
    async setLanguage(next) {
      if (next === language) return;
      const extension = await loadLanguage(next);
      if (disposed) return;
      language = next;
      languageExtension = extension;
      view.dispatch({
        effects: [
          languageSlot.reconfigure(extension),
          featureSlot.reconfigure(features(viewOptions, language, extraSource)),
          themeSlot.reconfigure(themeFor()),
        ],
      });
    },
    setTheme(next) {
      theme = next;
      view.dispatch({ effects: themeSlot.reconfigure(themeFor()) });
    },
    configure(next) {
      viewOptions = next;
      view.dispatch({
        effects: [
          featureSlot.reconfigure(features(viewOptions, language, extraSource)),
          themeSlot.reconfigure(themeFor()),
        ],
      });
    },
    setExtraCompletions(next) {
      extra = next;
    },
    setHoverExplainer(next) {
      explainer = next;
    },
    pendingReload: () => null,
    getCursor: () => toPosition(view.state.selection.main.head),
    setCursor(position) {
      const pos = toPos(position);
      view.dispatch({
        selection: { anchor: pos },
        effects: EditorView.scrollIntoView(pos, { y: "nearest" }),
      });
    },
    getSelectedText() {
      const { from, to } = view.state.selection.main;
      return view.state.sliceDoc(from, to);
    },
    getLineText(line) {
      const doc = view.state.doc;
      return line >= 1 && line <= doc.lines ? doc.line(line).text : "";
    },
    getViewState() {
      const { anchor, head } = view.state.selection.main;
      return {
        anchor: toPosition(anchor),
        head: toPosition(head),
        scrollTop: view.scrollDOM.scrollTop,
      };
    },
    setViewState(state) {
      view.dispatch({
        selection: EditorSelection.single(
          toPos(state.anchor),
          toPos(state.head),
        ),
      });
      // Kaydırma, düzen ölçüldükten sonra uygulanır.
      view.requestMeasure({
        key: view.scrollDOM,
        read: () => null,
        write: () => {
          view.scrollDOM.scrollTop = state.scrollTop;
        },
      });
    },
    highlightLine(line) {
      step = line;
      view.dispatch({
        effects: setStepLine.of(
          line !== null && line <= lineCount() ? line : null,
        ),
      });
    },
    setDiagnostics(list) {
      diagnostics = [...list];
      pushDecorations();
    },
    setDebugMarkers(markers) {
      debug = markers;
      if (options.debugGutter)
        view.dispatch({ effects: setDebugMarkers.of(markers) });
    },
    setLineNotes(list) {
      notes = [...list];
      view.dispatch({
        effects: setNotes.of(
          notes.filter((n) => n.line >= 1 && n.line <= lineCount()),
        ),
      });
    },
    setReadOnly(next) {
      readOnly = next;
      view.dispatch({
        effects: readOnlySlot.reconfigure(EditorState.readOnly.of(next)),
      });
    },
    isReadOnly: () => view.state.readOnly,
    undo: () => {
      undo(view);
    },
    redo: () => {
      redo(view);
    },
    openSearch: () => {
      view.focus();
      openSearchPanel(view);
    },
    focus: () => view.focus(),
    hasFocus: () => view.hasFocus,
    revealLine(line) {
      const doc = view.state.doc;
      const pos = doc.line(Math.min(Math.max(line, 1), doc.lines)).from;
      view.dispatch({
        effects: EditorView.scrollIntoView(pos, { y: "nearest" }),
      });
    },
    getScrollTop: () => view.scrollDOM.scrollTop,
    setScrollTop: (px) => {
      view.scrollDOM.scrollTop = px;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      view.scrollDOM.removeEventListener("scroll", onScroll);
      explainer = null;
      view.destroy();
    },
  };
  return api;
};

const editorModule: EditorModule = {
  createEditor,
  // CodeMirror işçi (Web Worker) kullanmaz.
  activeWorkerCount: () => 0,
  createdWorkerCount: () => 0,
};
export default editorModule;
