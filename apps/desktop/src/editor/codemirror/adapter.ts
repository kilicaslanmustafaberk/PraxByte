import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completeAnyWord,
  completionKeymap,
} from "@codemirror/autocomplete";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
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
  lintKeymap,
  setDiagnostics,
} from "@codemirror/lint";
import {
  highlightSelectionMatches,
  search,
  searchKeymap,
} from "@codemirror/search";
import { Compartment, EditorState, type Extension } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import type {
  CodeEditor,
  CreateEditor,
  Diagnostic,
  EditorModule,
  LanguageId,
  LineNote,
  ThemeId,
} from "../types";
import { asm8086Parser, indentFolding } from "./asm8086";
import { educationDecorations, setNotes, setStepLine } from "./decorations";
import { indentGuides } from "./indentGuides";
import { TURKISH_PHRASES } from "./phrases";
import { editorTheme } from "./theme";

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
      return (await import("@codemirror/lang-cpp")).cpp();
    case "javascript":
      return (await import("@codemirror/lang-javascript")).javascript();
    case "python":
      return (await import("@codemirror/lang-python")).python();
    case "sql":
      return (await import("@codemirror/lang-sql")).sql();
    case "asm8086":
      return [StreamLanguage.define(asm8086Parser), indentFolding];
  }
}

const createEditor: CreateEditor = async (container, options, events) => {
  let language = options.language;
  let theme: ThemeId = options.theme;
  let fontSize = options.fontSize;
  let readOnly = options.readOnly;
  let languageExtension = await loadLanguage(language);

  const languageSlot = new Compartment();
  const themeSlot = new Compartment();
  const readOnlySlot = new Compartment();

  let step: number | null = null;
  let notes: readonly LineNote[] = [];
  let diagnostics: readonly Diagnostic[] = [];

  const listener = EditorView.updateListener.of((update) => {
    if (update.docChanged) events.onChange?.();
    if (update.selectionSet || update.docChanged)
      events.onCursorChange?.(api.getCursor());
    if (update.focusChanged) events.onFocusChange?.(update.view.hasFocus);
  });

  const buildState = (doc: string) =>
    EditorState.create({
      doc,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        foldGutter(),
        drawSelection({ cursorBlinkRate: 0 }),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        autocompletion(),
        highlightActiveLine(),
        highlightSelectionMatches(),
        history(),
        search({ top: true }),
        indentGuides,
        educationDecorations,
        indentUnit.of("    "),
        EditorState.languageData.of(() => [{ autocomplete: completeAnyWord }]),
        EditorState.phrases.of(TURKISH_PHRASES),
        EditorView.cspNonce.of(styleNonce()),
        EditorView.contentAttributes.of({ "aria-label": options.ariaLabel }),
        keymap.of([
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...searchKeymap,
          ...historyKeymap,
          ...foldKeymap,
          ...completionKeymap,
          ...lintKeymap,
          indentWithTab,
        ]),
        languageSlot.of(languageExtension),
        themeSlot.of(editorTheme(theme, fontSize)),
        readOnlySlot.of(EditorState.readOnly.of(readOnly)),
        listener,
      ],
    });

  const view = new EditorView({
    state: buildState(options.value),
    parent: container,
  });
  let disposed = false;

  const lineCount = () => view.state.doc.lines;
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
    getLanguage: () => language,
    async setLanguage(next) {
      if (next === language) return;
      const extension = await loadLanguage(next);
      if (disposed) return;
      language = next;
      languageExtension = extension;
      view.dispatch({ effects: languageSlot.reconfigure(extension) });
    },
    setTheme(next) {
      theme = next;
      view.dispatch({
        effects: themeSlot.reconfigure(editorTheme(theme, fontSize)),
      });
    },
    setFontSize(px) {
      fontSize = px;
      view.dispatch({
        effects: themeSlot.reconfigure(editorTheme(theme, fontSize)),
      });
    },
    getCursor() {
      const head = view.state.selection.main.head;
      const line = view.state.doc.lineAt(head);
      return { line: line.number, column: head - line.from + 1 };
    },
    setCursor(position) {
      const doc = view.state.doc;
      const line = doc.line(Math.min(Math.max(position.line, 1), doc.lines));
      const pos = Math.min(
        line.from + Math.max(position.column, 1) - 1,
        line.to,
      );
      view.dispatch({
        selection: { anchor: pos },
        effects: EditorView.scrollIntoView(pos, { y: "nearest" }),
      });
    },
    getSelectedText() {
      const { from, to } = view.state.selection.main;
      return view.state.sliceDoc(from, to);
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
