/**
 * Eğitim ekranlarının kod editörüyle konuştuğu tek arayüz.
 * Ders motoru Monaco veya CodeMirror'ı doğrudan tanımaz; yalnız bu sözleşmeyi kullanır.
 * Satır ve sütun numaraları 1'den başlar.
 */

export type EditorKind = "monaco" | "codemirror";
export type LanguageId = "cpp" | "javascript" | "python" | "sql" | "asm8086";
export type ThemeId = "praxbyte-dark" | "praxbyte-contrast";
export type Severity = "error" | "warning" | "info";

export interface CursorPosition {
  line: number;
  column: number;
}

export interface Diagnostic {
  line: number;
  /** Verilmezse satırın ilk dolu karakterinden sonuna kadar işaretlenir. */
  startColumn?: number;
  endColumn?: number;
  severity: Severity;
  message: string;
}

export interface LineNote {
  line: number;
  text: string;
}

export interface EditorOptions {
  value: string;
  language: LanguageId;
  theme: ThemeId;
  fontSize: number;
  readOnly: boolean;
  /** Ekran okuyucu için editör adı. */
  ariaLabel: string;
}

export interface EditorEvents {
  /** Belge değişti. Metin gerekirse getValue() ile okunur; her tuşta kopya üretilmez. */
  onChange?: () => void;
  onCursorChange?: (position: CursorPosition) => void;
  onFocusChange?: (focused: boolean) => void;
}

export interface CodeEditor {
  readonly kind: EditorKind;
  getValue(): string;
  /** Yeni belge yükler; geri alma geçmişi sıfırlanır. */
  setValue(text: string): void;
  getLanguage(): LanguageId;
  setLanguage(language: LanguageId): Promise<void>;
  setTheme(theme: ThemeId): void;
  setFontSize(px: number): void;
  getCursor(): CursorPosition;
  setCursor(position: CursorPosition): void;
  getSelectedText(): string;
  /** Tek satırı eğitim vurgusuyla işaretler; null vurguyu kaldırır. */
  highlightLine(line: number | null): void;
  setDiagnostics(diagnostics: readonly Diagnostic[]): void;
  setLineNotes(notes: readonly LineNote[]): void;
  setReadOnly(readOnly: boolean): void;
  isReadOnly(): boolean;
  undo(): void;
  redo(): void;
  focus(): void;
  hasFocus(): boolean;
  /** Ölçüm ve adım gösterimi için satırı görünür alana getirir. */
  revealLine(line: number): void;
  /** Ölçüm için dikey kaydırma konumu (piksel). */
  getScrollTop(): number;
  setScrollTop(px: number): void;
  /** Örneği, dinleyicileri, modelleri ve kendisine ait işçileri bırakır. */
  dispose(): void;
}

export type CreateEditor = (
  container: HTMLElement,
  options: EditorOptions,
  events: EditorEvents,
) => Promise<CodeEditor>;

export interface EditorModule {
  createEditor: CreateEditor;
  /** Bu modülün başlattığı ve hâlâ açık olan işçi (Web Worker) sayısı. */
  activeWorkerCount(): number;
  /** Modül yüklendiğinden beri başlatılan işçi sayısı. */
  createdWorkerCount(): number;
}

export const EDITOR_LABELS: Record<EditorKind, string> = {
  monaco: "Monaco Editor",
  codemirror: "CodeMirror 6",
};

export const LANGUAGE_LABELS: Record<LanguageId, string> = {
  cpp: "C++",
  javascript: "JavaScript",
  python: "Python",
  sql: "SQL",
  asm8086: "Assembly 8086",
};

/** Her iki editörde aynı yazı tipi: Windows ile gelen Consolas. */
export const EDITOR_FONT_FAMILY = "Consolas, 'Cascadia Mono', monospace";
export const FONT_SIZES = [12, 13, 14, 15, 16, 18, 20] as const;
export const DEFAULT_FONT_SIZE = 14;
