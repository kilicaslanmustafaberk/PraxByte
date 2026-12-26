import { cev } from "../dil/index.ts";
import type { CompletionEntry } from "./completion";
/**
 * Eğitim ekranlarının kod editörüyle konuştuğu tek arayüz.
 * Ders motoru Monaco veya CodeMirror'ı doğrudan tanımaz; yalnız bu sözleşmeyi kullanır.
 * Satır ve sütun numaraları 1'den başlar.
 */

export type EditorKind = "monaco" | "codemirror";
export type LanguageId =
  "cpp" | "javascript" | "python" | "sql" | "asm8086" | "html" | "css" | "c";
export type ThemeId =
  | "praxbyte-dark"
  | "praxbyte-midnight"
  | "praxbyte-graphite"
  | "praxbyte-contrast"
  | "praxbyte-light";
export type FontFamilyId = "consolas" | "cascadia" | "courier";
/** Etkin tamamlama kaynağı: kapalı, öğretici (Türkçe açıklamalı) veya dilin kendi önerileri. */
export type CompletionSource = "off" | "egitim" | "serbest";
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

/** 8086 laboratuvarı hata ayıklama işaretleri (yalnız `debugGutter` açık editörde görünür). */
export interface DebugMarkers {
  /** Kesme noktası satırları (kırmızı nokta). */
  breakpoints: readonly number[];
  /** Sıradaki komutun satırı (yeşil ok). */
  current: number | null;
  /** Son yürütülen komutun satırı (ince işaret). */
  previous: number | null;
}

export interface LineNote {
  line: number;
  text: string;
}

/** İki editörde ortak görünüm ve davranış ayarları. */
export interface EditorViewOptions {
  fontSize: number;
  fontFamily: FontFamilyId;
  /** Satır yüksekliği, yazı boyutunun katı olarak. */
  lineHeight: number;
  lineNumbers: boolean;
  wordWrap: boolean;
  indentGuides: boolean;
  bracketColors: boolean;
  matchBrackets: boolean;
  activeLine: boolean;
  folding: boolean;
  /** Kapalıyken yeni satır yalnız önceki satırın girintisini korur. */
  autoIndent: boolean;
  autoCloseBrackets: boolean;
  completion: CompletionSource;
  /** Öneri listesi yazarken kendiliğinden açılır; kapalıyken yalnız Ctrl+Boşluk ile. */
  completionAutoPopup: boolean;
}

/** Satır üzerine gelince gösterilen kısa açıklama. Editörden bağımsız üretilir. */
export type HoverExplainer = (lineText: string, line: number) => string | null;

export interface EditorOptions {
  value: string;
  language: LanguageId;
  theme: ThemeId;
  view: EditorViewOptions;
  readOnly: boolean;
  /** Ekran okuyucu için editör adı. */
  ariaLabel: string;
  /** Laboratuvar oluğu: kesme noktası ve sıradaki komut işaretleri. */
  debugGutter?: boolean;
}

/** Editör değiştirilirken taşınan konum bilgisi. Geri alma geçmişi taşınamaz. */
export interface EditorViewState {
  anchor: CursorPosition;
  head: CursorPosition;
  scrollTop: number;
}

export interface EditorEvents {
  /** Belge değişti. Metin gerekirse getValue() ile okunur; her tuşta kopya üretilmez. */
  onChange?: () => void;
  onScroll?: () => void;
  onCursorChange?: (position: CursorPosition) => void;
  onFocusChange?: (focused: boolean) => void;
  /** Laboratuvar oluğuna (ya da Monaco'da satır numarasına) tıklandı. */
  onGutterClick?: (line: number) => void;
}

/** Metin ve imleç konumundan (0 tabanlı) öneri üretir; `bas`, değiştirilecek metnin başıdır. */
export type ExtraCompletions = (
  text: string,
  pos: number,
) => { bas: number; oneriler: readonly CompletionEntry[] } | null;

export interface CodeEditor {
  readonly kind: EditorKind;
  getValue(): string;
  /** Yeni belge yükler; geri alma geçmişi sıfırlanır. */
  setValue(text: string): void;
  /** Metnin tamamını değiştirir; tek adımda geri alınabilir. */
  replaceText(text: string): void;
  getLanguage(): LanguageId;
  setLanguage(language: LanguageId): Promise<void>;
  setTheme(theme: ThemeId): void;
  /** Görünüm ve davranış ayarlarını uygular; belge ve geri alma geçmişi korunur. */
  configure(view: EditorViewOptions): void;
  /** null verilirse üzerine gelince açıklama gösterilmez. */
  setHoverExplainer(explainer: HoverExplainer | null): void;
  /** Dil listesine ek öneriler, ör. açık veritabanının tabloları. Yalnız CodeMirror destekler. */
  setExtraCompletions?(source: ExtraCompletions | null): void;
  /** Bir ayar ancak editör yeniden açılınca tam uygulanabiliyorsa kullanıcıya gösterilecek not. */
  pendingReload(): string | null;
  getCursor(): CursorPosition;
  setCursor(position: CursorPosition): void;
  getSelectedText(): string;
  /** Satırın metni; satır yoksa boş metin. */
  getLineText(line: number): string;
  getViewState(): EditorViewState;
  setViewState(state: EditorViewState): void;
  /** Tek satırı eğitim vurgusuyla işaretler; null vurguyu kaldırır. */
  highlightLine(line: number | null): void;
  setDiagnostics(diagnostics: readonly Diagnostic[]): void;
  /** Laboratuvar işaretleri; `debugGutter` kapalı editörde etkisizdir. */
  setDebugMarkers(markers: DebugMarkers): void;
  setLineNotes(notes: readonly LineNote[]): void;
  setReadOnly(readOnly: boolean): void;
  isReadOnly(): boolean;
  undo(): void;
  redo(): void;
  /** Bul ve değiştir panelini açar (Ctrl+F ile aynı). */
  openSearch(): void;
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
  c: "C",
  javascript: "JavaScript",
  python: "Python",
  sql: "SQL",
  asm8086: "Assembly 8086",
  html: "HTML",
  css: "CSS",
};

/** Yalnız Windows ile gelen yazı tipleri kullanılır; indirme yapılmaz. */
export const FONT_FAMILIES: Record<
  FontFamilyId,
  { label: string; css: string }
> = {
  consolas: { label: "Consolas", css: "Consolas, 'Cascadia Mono', monospace" },
  cascadia: {
    label: "Cascadia Mono",
    css: "'Cascadia Mono', Consolas, monospace",
  },
  courier: {
    label: "Courier New",
    css: "'Courier New', Consolas, monospace",
  },
};
export const FONT_SIZES = [12, 13, 14, 15, 16, 18, 20, 22, 24] as const;
export const LINE_HEIGHTS = [1.3, 1.4, 1.5, 1.6, 1.8, 2] as const;
export const DEFAULT_FONT_SIZE = 14;

export const DEFAULT_VIEW_OPTIONS: EditorViewOptions = {
  fontSize: DEFAULT_FONT_SIZE,
  fontFamily: "consolas",
  lineHeight: 1.5,
  lineNumbers: true,
  wordWrap: false,
  indentGuides: true,
  bracketColors: true,
  matchBrackets: true,
  activeLine: true,
  folding: true,
  autoIndent: true,
  autoCloseBrackets: true,
  completion: "egitim",
  completionAutoPopup: true,
};

export const lineHeightPx = (view: EditorViewOptions) =>
  Math.round(view.fontSize * view.lineHeight);

export const THEME_LABELS: Record<ThemeId, string> = {
  "praxbyte-dark": "PraxByte Koyu",
  "praxbyte-midnight": cev("Gece Yarısı"),
  "praxbyte-graphite": cev("Grafit"),
  "praxbyte-contrast": cev("Yüksek Kontrast"),
  "praxbyte-light": cev("Açık"),
};
