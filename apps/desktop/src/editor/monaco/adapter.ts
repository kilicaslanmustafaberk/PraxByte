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
import "monaco-editor/languages/definitions/css/register.js";
import "monaco-editor/languages/definitions/html/register.js";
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
import {
  type CompletionEntry,
  completionEntries,
  toMonacoSnippet,
} from "../completion";
import { PALETTES } from "../theme";
import {
  type CodeEditor,
  type CompletionSource,
  type CreateEditor,
  type CursorPosition,
  type DebugMarkers,
  type Diagnostic,
  type EditorModule,
  type EditorViewOptions,
  FONT_FAMILIES,
  type HoverExplainer,
  type LanguageId,
  type LineNote,
  lineHeightPx,
  type ThemeId,
} from "../types";
import "./monaco.css";

let created = 0;
const workers = new Set<Worker>();
window.addEventListener("pagehide", (event) => {
  if (!event.persisted) for (const worker of workers) worker.terminate();
});

function track(worker: Worker): Worker {
  created += 1;
  workers.add(worker);
  const terminate = worker.terminate.bind(worker);
  let done = false;
  worker.terminate = () => {
    if (!done) {
      done = true;
      workers.delete(worker);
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
  c: "cpp",
  javascript: "javascript",
  python: "python",
  sql: "sql",
  asm8086: "asm8086",
  html: "html",
  css: "css",
};
const EXTENSION: Record<LanguageId, string> = {
  c: "c",
  cpp: "cpp",
  javascript: "js",
  python: "py",
  sql: "sql",
  asm8086: "asm",
  html: "html",
  css: "css",
};

/**
 * JavaScript dil hizmeti (TypeScript işçisi) yalnız SERBEST tamamlama modunda ve JavaScript
 * dosyası açılınca yüklenir. Monaco 0.58 bu hizmetin sağlayıcılarını ilk JavaScript modelinde
 * bir kez kurar; sonradan açılıp kapatılamaz. Mod değişirse editörün yeniden açılması gerekir.
 */
let javascriptService: Promise<unknown> | null = null;
let javascriptServiceLoaded = false;
function ensureLanguage(
  language: LanguageId,
  source: CompletionSource,
): Promise<unknown> {
  if (language !== "javascript") return Promise.resolve();
  if (source !== "serbest" && !javascriptService) return Promise.resolve();
  javascriptService ??= import(
    "monaco-editor/languages/features/typescript/register.js"
  ).then((m) => {
    javascriptServiceLoaded = true;
    return m;
  });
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
      base: p.dark ? "vs-dark" : "vs",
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
        {
          token: "keyword.sql",
          foreground: t(p.token.sqlKeyword),
          fontStyle: "bold",
        },
        { token: "operator.sql", foreground: t(p.token.sqlKeyword) },
        { token: "predefined.sql", foreground: t(p.token.function) },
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
        "editorIndentGuide.activeBackground1": p.indentGuideActive,
        "editorBracketHighlight.foreground1": p.brackets[0],
        "editorBracketHighlight.foreground2": p.brackets[1],
        "editorBracketHighlight.foreground3": p.brackets[2],
        "editorBracketHighlight.foreground4": p.brackets[0],
        "editorBracketHighlight.foreground5": p.brackets[1],
        "editorBracketHighlight.foreground6": p.brackets[2],
        "editorBracketHighlight.unexpectedBracket.foreground": p.error,
        "editor.selectionHighlightBackground": p.selectionMatch,
        "editorBracketMatch.background": p.bracketMatch,
        "editorBracketMatch.border": p.bracketBorder,
        "editorError.foreground": p.error,
        "editorWarning.foreground": p.warning,
        "editorInfo.foreground": p.info,
        "editorGutter.background": p.background,
        "editorWidget.background": p.panel,
        "editorWidget.border": p.panelBorder,
        "editorSuggestWidget.background": p.panel,
        "editorSuggestWidget.border": p.panelBorder,
        "editorSuggestWidget.selectedBackground": p.listSelection,
        "editorHoverWidget.background": p.panel,
        "editorHoverWidget.border": p.panelBorder,
        "input.background": p.input,
        "scrollbarSlider.background": `${p.indentGuideActive}88`,
        "scrollbarSlider.hoverBackground": `${p.indentGuideActive}CC`,
        "scrollbarSlider.activeBackground": p.indentGuideActive,
        focusBorder: p.cursor,
      },
    });
  }
}
defineThemes();

/** Etkin editörün durumu; bir belgede aynı anda tek Monaco editörü vardır. */
const active_ = {
  model: null as monaco.editor.ITextModel | null,
  language: "cpp" as LanguageId,
  completion: "off" as CompletionSource,
  explainer: null as HoverExplainer | null,
};

const KIND: Record<
  CompletionEntry["kind"],
  monaco.languages.CompletionItemKind
> = {
  keyword: monaco.languages.CompletionItemKind.Keyword,
  function: monaco.languages.CompletionItemKind.Function,
  type: monaco.languages.CompletionItemKind.Struct,
  snippet: monaco.languages.CompletionItemKind.Snippet,
  register: monaco.languages.CompletionItemKind.Variable,
  instruction: monaco.languages.CompletionItemKind.Keyword,
  directive: monaco.languages.CompletionItemKind.Constant,
  table: monaco.languages.CompletionItemKind.Class,
  column: monaco.languages.CompletionItemKind.Field,
};

/** Markdown özel karakterlerini kaçırır; açıklama metni biçim olarak yorumlanmaz. */
const escapeMarkdown = (text: string) =>
  text.replace(/[\\`*_{}[\]()#+\-.!|<>]/g, "\\$&");

for (const language of Object.keys(MONACO_LANGUAGE) as LanguageId[]) {
  const id = MONACO_LANGUAGE[language];
  monaco.languages.registerCompletionItemProvider(id, {
    provideCompletionItems(model, position) {
      if (model !== active_.model || active_.completion === "off")
        return { suggestions: [] };
      const word = model.getWordUntilPosition(position);
      const range = new monaco.Range(
        position.lineNumber,
        word.startColumn,
        position.lineNumber,
        word.endColumn,
      );
      const suggestions = completionEntries(
        active_.language,
        active_.completion,
      ).map((entry): monaco.languages.CompletionItem => {
        const snippet = entry.template && entry.template !== entry.label;
        return {
          label: entry.detail
            ? { label: entry.label, description: entry.detail }
            : entry.label,
          kind: KIND[entry.kind],
          documentation: entry.info,
          insertText: snippet
            ? toMonacoSnippet(entry.template as string)
            : entry.label,
          insertTextRules: snippet
            ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
            : undefined,
          range,
        };
      });
      return { suggestions };
    },
  });
  monaco.languages.registerHoverProvider(id, {
    provideHover(model, position) {
      if (model !== active_.model || !active_.explainer) return null;
      const line = position.lineNumber;
      const text = active_.explainer(model.getLineContent(line), line);
      if (!text) return null;
      return {
        range: new monaco.Range(line, 1, line, model.getLineMaxColumn(line)),
        contents: [{ value: escapeMarkdown(text) }],
      };
    },
  });
}

function editorOptions(
  view: EditorViewOptions,
): monaco.editor.IEditorOptions & monaco.editor.IGlobalEditorOptions {
  const suggest = view.completion !== "off";
  return {
    fontFamily: FONT_FAMILIES[view.fontFamily].css,
    fontSize: view.fontSize,
    lineHeight: lineHeightPx(view),
    lineNumbers: view.lineNumbers ? "on" : "off",
    wordWrap: view.wordWrap ? "on" : "off",
    guides: { indentation: view.indentGuides, bracketPairs: false },
    bracketPairColorization: { enabled: view.bracketColors },
    matchBrackets: view.matchBrackets ? "always" : "never",
    renderLineHighlight: view.activeLine ? "line" : "none",
    folding: view.folding,
    showFoldingControls: view.folding ? "always" : "never",
    autoIndent: view.autoIndent ? "full" : "keep",
    autoClosingBrackets: view.autoCloseBrackets ? "languageDefined" : "never",
    autoClosingQuotes: view.autoCloseBrackets ? "languageDefined" : "never",
    quickSuggestions: suggest && view.completionAutoPopup,
    suggestOnTriggerCharacters: suggest && view.completionAutoPopup,
    wordBasedSuggestions: suggest ? "currentDocument" : "off",
    parameterHints: { enabled: view.completion === "serbest" },
    snippetSuggestions: suggest ? "inline" : "none",
    tabCompletion: "off",
  };
}

const SEVERITY: Record<Diagnostic["severity"], monaco.MarkerSeverity> = {
  error: monaco.MarkerSeverity.Error,
  warning: monaco.MarkerSeverity.Warning,
  info: monaco.MarkerSeverity.Info,
};

let modelCounter = 0;

const createEditor: CreateEditor = async (container, options, events) => {
  let language = options.language;
  let viewOptions = options.view;
  let theme = options.theme;
  const loadedWithService = viewOptions.completion === "serbest";
  await ensureLanguage(language, viewOptions.completion);
  modelCounter += 1;
  const id = modelCounter;
  const uriFor = (lang: LanguageId) =>
    monaco.Uri.parse(`file:///praxbyte/ornek-${id}.${EXTENSION[lang]}`);
  let model = monaco.editor.createModel(
    options.value,
    MONACO_LANGUAGE[language],
    uriFor(language),
  );
  const applyThemeVariables = () => {
    const p = PALETTES[theme];
    container.style.setProperty("--pb-step-line", p.stepLine);
    container.style.setProperty("--pb-step-border", p.stepBorder);
    container.style.setProperty("--pb-note", p.noteForeground);
  };
  monaco.editor.setTheme(theme);
  applyThemeVariables();
  const editor = monaco.editor.create(container, {
    ...editorOptions(viewOptions),
    model,
    ariaLabel: options.ariaLabel,
    readOnly: options.readOnly,
    readOnlyMessage: { value: "Bu örnek salt okunur." },
    automaticLayout: true,
    minimap: { enabled: false },
    overviewRulerLanes: 0,
    hideCursorInOverviewRuler: true,
    scrollBeyondLastLine: false,
    smoothScrolling: false,
    cursorBlinking: "solid",
    // Laboratuvar: kesme noktası ve sıradaki komut işaretleri için olukta yer açılır.
    glyphMargin: options.debugGutter === true,
    lineNumbersMinChars: 3,
    fontLigatures: false,
    unicodeHighlight: {
      ambiguousCharacters: false,
      invisibleCharacters: false,
    },
    scrollbar: { useShadows: false },
    fixedOverflowWidgets: true,
  });

  // Parantez renklendirmesi Monaco'da model seçeneğidir; editör seçeneği tek başına yetmez.
  const applyModelOptions = () =>
    model.updateOptions({
      bracketColorizationOptions: {
        enabled: viewOptions.bracketColors,
        independentColorPoolPerBracketType: false,
      },
    });
  applyModelOptions();
  const syncActive = () => {
    active_.model = model;
    active_.language = language;
    active_.completion = viewOptions.completion;
  };
  syncActive();
  // Tamamlama kapalıyken Ctrl+Boşluk da öneri açmaz (sınav modu).
  const completionOff = editor.createContextKey(
    "pbCompletionOff",
    viewOptions.completion === "off",
  );
  editor.addCommand(
    monaco.KeyMod.CtrlCmd | monaco.KeyCode.Space,
    () => {},
    "pbCompletionOff",
  );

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
  let debug: DebugMarkers = { breakpoints: [], current: null, previous: null };
  const debugDecorations = editor.createDecorationsCollection();
  const applyDebug = () => {
    if (!options.debugGutter) return;
    const count = model.getLineCount();
    const valid = (n: number | null): n is number =>
      n !== null && n >= 1 && n <= count;
    const bps = new Set(debug.breakpoints.filter(valid));
    const lines = new Set<number>(bps);
    if (valid(debug.current)) lines.add(debug.current);
    if (valid(debug.previous)) lines.add(debug.previous);
    debugDecorations.set(
      [...lines].map((n) => {
        const bp = bps.has(n);
        const cur = n === debug.current;
        const glyph =
          bp && cur
            ? "pb-dbg-bpcur"
            : bp
              ? "pb-dbg-bp"
              : cur
                ? "pb-dbg-cur"
                : undefined;
        const hover = [bp ? "Kesme noktası" : "", cur ? "Sıradaki komut" : ""]
          .filter(Boolean)
          .join(" · ");
        return {
          range: new monaco.Range(n, 1, n, 1),
          options: {
            isWholeLine: true,
            className: cur
              ? "pb-dbg-current"
              : n === debug.previous
                ? "pb-dbg-previous"
                : "pb-dbg-bpline",
            ...(glyph
              ? {
                  glyphMarginClassName: glyph,
                  glyphMarginHoverMessage: { value: hover },
                }
              : {}),
          },
        };
      }),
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
    editor.onDidScrollChange((e) => {
      if (e.scrollTopChanged) events.onScroll?.();
    }),
    editor.onDidChangeModelContent(() => events.onChange?.()),
    editor.onDidChangeCursorSelection((e) =>
      events.onCursorChange?.({
        line: e.selection.positionLineNumber,
        column: e.selection.positionColumn,
      }),
    ),
    editor.onDidFocusEditorText(() => events.onFocusChange?.(true)),
    editor.onDidBlurEditorText(() => events.onFocusChange?.(false)),
    editor.onMouseDown((e) => {
      if (!options.debugGutter || !e.target.position) return;
      const t = e.target.type;
      if (
        t === monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN ||
        t === monaco.editor.MouseTargetType.GUTTER_LINE_NUMBERS
      )
        events.onGutterClick?.(e.target.position.lineNumber);
    }),
  ];
  let disposed = false;

  const api: CodeEditor = {
    kind: "monaco",
    getValue: () => model.getValue(),
    setValue(text) {
      model.setValue(text);
      applyHighlight();
      applyDebug();
      applyNotes();
      applyDiagnostics();
    },
    replaceText(text) {
      editor.pushUndoStop();
      editor.executeEdits("praxbyte", [
        { range: model.getFullModelRange(), text },
      ]);
      editor.pushUndoStop();
    },
    getLanguage: () => language,
    async setLanguage(next) {
      if (next === language) return;
      await ensureLanguage(next, viewOptions.completion);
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
      applyModelOptions();
      syncActive();
      if (position) editor.setPosition(position);
      applyHighlight();
      applyDebug();
      applyNotes();
      applyDiagnostics();
    },
    setTheme(next) {
      theme = next;
      monaco.editor.setTheme(theme);
      applyThemeVariables();
    },
    configure(next) {
      viewOptions = next;
      editor.updateOptions(editorOptions(viewOptions));
      applyModelOptions();
      completionOff.set(viewOptions.completion === "off");
      syncActive();
    },
    setHoverExplainer(next) {
      active_.explainer = next;
    },
    pendingReload() {
      if (language !== "javascript") return null;
      const wantsService = viewOptions.completion === "serbest";
      if (wantsService && !javascriptServiceLoaded)
        return "JavaScript dil önerileri Monaco yeniden açılınca etkinleşir.";
      if (!wantsService && javascriptServiceLoaded && loadedWithService)
        return "Monaco'nun JavaScript dil hizmeti yeniden açılana kadar öneri vermeye devam eder.";
      return null;
    },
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
    getLineText: (line) =>
      line >= 1 && line <= model.getLineCount()
        ? model.getLineContent(line)
        : "",
    getViewState() {
      const s = editor.getSelection();
      const anchor = s
        ? { line: s.selectionStartLineNumber, column: s.selectionStartColumn }
        : { line: 1, column: 1 };
      const head = s
        ? { line: s.positionLineNumber, column: s.positionColumn }
        : anchor;
      return { anchor, head, scrollTop: editor.getScrollTop() };
    },
    setViewState(state) {
      const max = model.getLineCount();
      const clamp = (p: CursorPosition) => {
        const line = Math.min(Math.max(p.line, 1), max);
        return {
          line,
          column: Math.min(Math.max(p.column, 1), model.getLineMaxColumn(line)),
        };
      };
      const a = clamp(state.anchor);
      const h = clamp(state.head);
      editor.setSelection(
        new monaco.Selection(a.line, a.column, h.line, h.column),
      );
      editor.setScrollTop(state.scrollTop);
    },
    highlightLine(line) {
      highlighted = line;
      applyHighlight();
      applyDebug();
    },
    setDiagnostics(list) {
      diagnostics = [...list];
      applyDiagnostics();
    },
    setDebugMarkers(markers) {
      debug = markers;
      applyDebug();
    },
    setLineNotes(list) {
      notes = [...list];
      applyNotes();
    },
    setReadOnly: (readOnly) => editor.updateOptions({ readOnly }),
    isReadOnly: () => editor.getOption(monaco.editor.EditorOption.readOnly),
    undo: () => editor.trigger("praxbyte", "undo", null),
    redo: () => editor.trigger("praxbyte", "redo", null),
    openSearch: () => {
      editor.focus();
      editor.trigger(
        "praxbyte",
        editor.getOption(monaco.editor.EditorOption.readOnly)
          ? "actions.find"
          : "editor.action.startFindReplaceAction",
        null,
      );
    },
    focus: () => editor.focus(),
    hasFocus: () => editor.hasTextFocus(),
    revealLine: (line) => editor.revealLineInCenterIfOutsideViewport(line),
    getScrollTop: () => editor.getScrollTop(),
    setScrollTop: (px) => editor.setScrollTop(px),
    dispose() {
      if (disposed) return;
      disposed = true;
      if (active_.model === model) {
        active_.model = null;
        active_.explainer = null;
      }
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
  activeWorkerCount: () => workers.size,
  createdWorkerCount: () => created,
};
export default editorModule;
