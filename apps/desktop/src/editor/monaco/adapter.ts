// Türkçe arayüz metinleri editör modüllerinden önce yüklenmeli.
import "monaco-editor/nls/lang/tr.js";
import * as monaco from "monaco-editor/editor/editor.api.js";
// Yalnız iki editörde karşılığı olan temel özellikler yüklenir.
import "monaco-editor/features/codeEditor/register.js";
import "monaco-editor/features/codicon/register.js";
import "monaco-editor/features/find/register.js";
import "monaco-editor/features/folding/register.js";
import "monaco-editor/features/bracketMatching/register.js";
import "monaco-editor/features/comment/register.js";
import "monaco-editor/features/linesOperations/register.js";
import "monaco-editor/features/wordOperations/register.js";
import "monaco-editor/features/clipboard/register.js";
import "monaco-editor/features/cursorUndo/register.js";
import "monaco-editor/features/hover/register.js";
import "monaco-editor/features/suggest/register.js";
import "monaco-editor/features/snippet/register.js";
import "monaco-editor/features/parameterHints/register.js";
import "monaco-editor/features/wordHighlighter/register.js";
import "monaco-editor/features/indentation/register.js";
import "monaco-editor/features/readOnlyMessage/register.js";
// Ctrl+M: Tab tuşunu girinti yerine odak geçişine çevirir (klavye tuzağını önler).
import "monaco-editor/features/toggleTabFocusMode/register.js";
import "monaco-editor/languages/definitions/cpp/register.js";
import "monaco-editor/languages/definitions/javascript/register.js";
import "monaco-editor/languages/definitions/python/register.js";
import "monaco-editor/languages/definitions/sql/register.js";
import EditorWorker from "monaco-editor/editor/editor.worker.js?worker";
import TsWorker from "monaco-editor/languages/features/typescript/ts.worker.js?worker";
import {
  DIRECTIVES_8086,
  MNEMONICS_8086,
  NOT_8086,
  REGISTERS_8086,
} from "../asm8086";
import { PALETTES } from "../theme";
import {
  type CodeEditor,
  type CreateEditor,
  type CursorPosition,
  type Diagnostic,
  EDITOR_FONT_FAMILY,
  type EditorModule,
  type LanguageId,
  type LineNote,
  type ThemeId,
} from "../types";
import "./monaco.css";

let created = 0;
let active = 0;

function track(worker: Worker): Worker {
  created += 1;
  active += 1;
  const terminate = worker.terminate.bind(worker);
  let done = false;
  worker.terminate = () => {
    if (!done) {
      done = true;
      active -= 1;
    }
    terminate();
  };
  return worker;
}

// İşçiler Vite ile yerel dosya olarak paketlenir; CDN veya blob adresi kullanılmaz.
(globalThis as { MonacoEnvironment?: monaco.Environment }).MonacoEnvironment = {
  getWorker(_moduleId: string, label: string) {
    if (label === "javascript" || label === "typescript") {
      return track(new TsWorker());
    }
    return track(new EditorWorker());
  },
};

const MONACO_LANGUAGE: Record<LanguageId, string> = {
  cpp: "cpp",
  javascript: "javascript",
  python: "python",
  sql: "sql",
  asm8086: "asm8086",
};
const EXTENSION: Record<LanguageId, string> = {
  cpp: "cpp",
  javascript: "js",
  python: "py",
  sql: "sql",
  asm8086: "asm",
};

let javascriptService: Promise<unknown> | null = null;
/** JavaScript dil hizmeti (TypeScript işçisi) yalnız JavaScript seçilince yüklenir. */
function ensureLanguage(language: LanguageId): Promise<unknown> {
  if (language !== "javascript") return Promise.resolve();
  javascriptService ??= import(
    "monaco-editor/languages/features/typescript/register.js"
  );
  return javascriptService;
}

monaco.languages.register({ id: "asm8086", aliases: ["Assembly 8086"] });
monaco.languages.setLanguageConfiguration("asm8086", {
  comments: { lineComment: ";" },
  brackets: [["[", "]"]],
  autoClosingPairs: [
    { open: "[", close: "]" },
    { open: "'", close: "'" },
  ],
});
monaco.languages.setMonarchTokensProvider("asm8086", {
  ignoreCase: true,
  mnemonics: [...MNEMONICS_8086],
  registers: [...REGISTERS_8086],
  not8086: [...NOT_8086],
  directives: [...DIRECTIVES_8086],
  tokenizer: {
    root: [
      [/;.*$/, "comment"],
      [/'[^']*'|"[^"]*"/, "string"],
      [/^\s*[A-Za-z_?@$][\w?@$]*:/, "type.label"],
      [/\b(?:0x[0-9a-f]+|[0-9][0-9a-f]*h|[01]+b|[0-9]+d?)\b/, "number"],
      [
        /\.?[A-Za-z_?@$][\w?@$]*/,
        {
          cases: {
            "@not8086": "invalid",
            "@mnemonics": "mnemonic",
            "@registers": "register",
            "@directives": "directive",
            "@default": "identifier",
          },
        },
      ],
      [/[,[\]+\-*:]/, "delimiter"],
    ],
  },
} as monaco.languages.IMonarchLanguage);

function defineThemes() {
  for (const id of Object.keys(PALETTES) as ThemeId[]) {
    const p = PALETTES[id];
    const t = (hex: string) => hex.slice(1);
    monaco.editor.defineTheme(id, {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "", foreground: t(p.foreground) },
        { token: "keyword", foreground: t(p.token.keyword) },
        { token: "type", foreground: t(p.token.type) },
        { token: "type.identifier", foreground: t(p.token.type) },
        { token: "type.label", foreground: t(p.token.function) },
        { token: "string", foreground: t(p.token.string) },
        { token: "number", foreground: t(p.token.number) },
        {
          token: "comment",
          foreground: t(p.token.comment),
          fontStyle: "italic",
        },
        { token: "delimiter", foreground: t(p.token.operator) },
        { token: "operator", foreground: t(p.token.operator) },
        { token: "identifier", foreground: t(p.token.variable) },
        { token: "mnemonic", foreground: t(p.token.mnemonic) },
        { token: "register", foreground: t(p.token.register) },
        { token: "directive", foreground: t(p.token.directive) },
        {
          token: "invalid",
          foreground: t(p.token.invalid),
          fontStyle: "underline",
        },
        { token: "annotation", foreground: t(p.token.directive) },
      ],
      colors: {
        "editor.background": p.background,
        "editor.foreground": p.foreground,
        "editorLineNumber.foreground": p.gutterForeground,
        "editorLineNumber.activeForeground": p.gutterActiveForeground,
        "editor.lineHighlightBackground": p.activeLine,
        "editor.lineHighlightBorder": p.activeLine,
        "editor.selectionBackground": p.selection,
        "editorCursor.foreground": p.cursor,
        "editorIndentGuide.background1": p.indentGuide,
        "editorIndentGuide.activeBackground1": p.gutterForeground,
        "editorBracketMatch.background": p.bracketMatch,
        "editorBracketMatch.border": p.bracketBorder,
        "editorError.foreground": p.error,
        "editorWarning.foreground": p.warning,
        "editorInfo.foreground": p.info,
        "editorGutter.background": p.background,
        "editorWidget.background": "#1B1E1C",
        "editorWidget.border": "#303632",
        "input.background": "#101211",
        focusBorder: "#A6EE91",
      },
    });
  }
}
defineThemes();

const SEVERITY: Record<Diagnostic["severity"], monaco.MarkerSeverity> = {
  error: monaco.MarkerSeverity.Error,
  warning: monaco.MarkerSeverity.Warning,
  info: monaco.MarkerSeverity.Info,
};

let modelCounter = 0;

const createEditor: CreateEditor = async (container, options, events) => {
  let language = options.language;
  await ensureLanguage(language);
  modelCounter += 1;
  const id = modelCounter;
  const uriFor = (lang: LanguageId) =>
    monaco.Uri.parse(`file:///praxbyte/ornek-${id}.${EXTENSION[lang]}`);
  let model = monaco.editor.createModel(
    options.value,
    MONACO_LANGUAGE[language],
    uriFor(language),
  );
  monaco.editor.setTheme(options.theme);
  const editor = monaco.editor.create(container, {
    model,
    ariaLabel: options.ariaLabel,
    fontFamily: EDITOR_FONT_FAMILY,
    fontSize: options.fontSize,
    lineHeight: Math.round(options.fontSize * 1.5),
    readOnly: options.readOnly,
    readOnlyMessage: { value: "Bu örnek salt okunur." },
    automaticLayout: true,
    minimap: { enabled: false },
    overviewRulerLanes: 0,
    hideCursorInOverviewRuler: true,
    scrollBeyondLastLine: false,
    smoothScrolling: false,
    cursorBlinking: "solid",
    renderLineHighlight: "line",
    guides: { indentation: true, bracketPairs: false },
    matchBrackets: "always",
    folding: true,
    showFoldingControls: "always",
    glyphMargin: false,
    lineNumbersMinChars: 3,
    fontLigatures: false,
    wordBasedSuggestions: "currentDocument",
    unicodeHighlight: {
      ambiguousCharacters: false,
      invisibleCharacters: false,
    },
    scrollbar: { useShadows: false },
    fixedOverflowWidgets: true,
  });

  let highlighted: number | null = null;
  let notes: readonly LineNote[] = [];
  let diagnostics: readonly Diagnostic[] = [];
  const stepDecorations = editor.createDecorationsCollection();
  const noteDecorations = editor.createDecorationsCollection();

  const applyHighlight = () => {
    stepDecorations.set(
      highlighted === null || highlighted > model.getLineCount()
        ? []
        : [
            {
              range: new monaco.Range(highlighted, 1, highlighted, 1),
              options: {
                isWholeLine: true,
                className: "pb-step-line",
                linesDecorationsClassName: "pb-step-mark",
              },
            },
          ],
    );
  };
  const applyNotes = () => {
    noteDecorations.set(
      notes
        .filter((n) => n.line >= 1 && n.line <= model.getLineCount())
        .map((n) => {
          const end = model.getLineMaxColumn(n.line);
          return {
            range: new monaco.Range(n.line, end, n.line, end),
            options: {
              // Boş aralıktaki eklenen metin Monaco 0.58'de yalnız bu seçenekle görünür.
              showIfCollapsed: true,
              after: {
                content: `  ${n.text}`,
                inlineClassName: "pb-line-note",
              },
            },
          };
        }),
    );
  };
  const applyDiagnostics = () => {
    monaco.editor.setModelMarkers(
      model,
      "praxbyte",
      diagnostics
        .filter((d) => d.line >= 1 && d.line <= model.getLineCount())
        .map((d) => ({
          severity: SEVERITY[d.severity],
          message: d.message,
          startLineNumber: d.line,
          endLineNumber: d.line,
          startColumn:
            d.startColumn ?? model.getLineFirstNonWhitespaceColumn(d.line) ?? 1,
          endColumn: d.endColumn ?? model.getLineMaxColumn(d.line),
        })),
    );
  };

  const subscriptions: monaco.IDisposable[] = [
    editor.onDidChangeModelContent(() => events.onChange?.()),
    editor.onDidChangeCursorPosition((e) =>
      events.onCursorChange?.({
        line: e.position.lineNumber,
        column: e.position.column,
      }),
    ),
    editor.onDidFocusEditorText(() => events.onFocusChange?.(true)),
    editor.onDidBlurEditorText(() => events.onFocusChange?.(false)),
  ];
  let disposed = false;

  const api: CodeEditor = {
    kind: "monaco",
    getValue: () => model.getValue(),
    setValue(text) {
      model.setValue(text);
      applyHighlight();
      applyNotes();
      applyDiagnostics();
    },
    getLanguage: () => language,
    async setLanguage(next) {
      if (next === language) return;
      await ensureLanguage(next);
      if (disposed) return;
      const position = editor.getPosition();
      const old = model;
      monaco.editor.setModelMarkers(old, "praxbyte", []);
      model = monaco.editor.createModel(
        old.getValue(),
        MONACO_LANGUAGE[next],
        uriFor(next),
      );
      language = next;
      editor.setModel(model);
      old.dispose();
      if (position) editor.setPosition(position);
      applyHighlight();
      applyNotes();
      applyDiagnostics();
    },
    setTheme: (theme) => monaco.editor.setTheme(theme),
    setFontSize: (px) =>
      editor.updateOptions({ fontSize: px, lineHeight: Math.round(px * 1.5) }),
    getCursor(): CursorPosition {
      const p = editor.getPosition();
      return p
        ? { line: p.lineNumber, column: p.column }
        : { line: 1, column: 1 };
    },
    setCursor(position) {
      editor.setPosition({
        lineNumber: position.line,
        column: position.column,
      });
      editor.revealPositionInCenterIfOutsideViewport({
        lineNumber: position.line,
        column: position.column,
      });
    },
    getSelectedText() {
      const s = editor.getSelection();
      return s ? model.getValueInRange(s) : "";
    },
    highlightLine(line) {
      highlighted = line;
      applyHighlight();
    },
    setDiagnostics(list) {
      diagnostics = [...list];
      applyDiagnostics();
    },
    setLineNotes(list) {
      notes = [...list];
      applyNotes();
    },
    setReadOnly: (readOnly) => editor.updateOptions({ readOnly }),
    isReadOnly: () => editor.getOption(monaco.editor.EditorOption.readOnly),
    undo: () => editor.trigger("praxbyte", "undo", null),
    redo: () => editor.trigger("praxbyte", "redo", null),
    focus: () => editor.focus(),
    hasFocus: () => editor.hasTextFocus(),
    revealLine: (line) => editor.revealLineInCenterIfOutsideViewport(line),
    getScrollTop: () => editor.getScrollTop(),
    setScrollTop: (px) => editor.setScrollTop(px),
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const s of subscriptions) s.dispose();
      stepDecorations.clear();
      noteDecorations.clear();
      monaco.editor.setModelMarkers(model, "praxbyte", []);
      editor.dispose();
      model.dispose();
    },
  };
  return api;
};

const editorModule: EditorModule = {
  createEditor,
  activeWorkerCount: () => active,
  createdWorkerCount: () => created,
};
export default editorModule;
