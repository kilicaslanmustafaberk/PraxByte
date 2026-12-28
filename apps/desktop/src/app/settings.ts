import {
  type CompletionSource,
  DEFAULT_VIEW_OPTIONS,
  type EditorKind,
  type EditorViewOptions,
  FONT_SIZES,
  type FontFamilyId,
  LINE_HEIGHTS,
  type ThemeId,
} from "../editor/types.ts";
import { DUZEYLER, type Duzey, type OncekiAyar } from "./duzey.ts";

/**
 * Arayüz tercihleri (K28). Yalnız hassas olmayan tercihler tutulur: öğrenci kodu, not,
 * parola veya gizli bilgi bu yapıya girmez. Rust tarafı da üst düzey alanları ve boyutu
 * denetler (src-tauri/src/settings.rs). 0.6C'de profil veritabanına taşınacak.
 */

export const SETTINGS_VERSION = 1;

export type WindowMode = "fullscreen" | "maximized" | "normal";
export type CompletionMode = "egitim" | "serbest" | "sinav";
export type ExplanationMode = "hover" | "click" | "both" | "off";

export interface PanelLayout {
  left: number;
  right: number;
  bottom: number;
  showLeft: boolean;
  showRight: boolean;
  showBottom: boolean;
}

export interface Settings {
  window: {
    startMode: WindowMode;
    /** "primary", "active" veya ekran aygıt adı. */
    monitor: string;
  };
  editor: Omit<EditorViewOptions, "completion" | "completionAutoPopup"> & {
    kind: EditorKind;
    theme: ThemeId;
    /** Editör odak modu: yan ve alt paneller gizlenir. */
    focusMode: boolean;
  };
  completion: {
    mode: CompletionMode;
    enabled: boolean;
    autoPopup: boolean;
    /** Sınav modunda kapatılan yardımlar. */
    exam: { completion: boolean; hints: boolean; explanations: boolean };
  };
  explanations: { mode: ExplanationMode };
  /** `ders`: ders ekranının panelleri (0.9.0). */
  layout: PanelLayout & {
    ders: DersPanelleri;
    /** Üst menü yalnız simgelerle mi gösterilir (0.9.1). */
    menuDar: boolean;
  };
  /** 0.6C.4 not defteri: liste genişliği ve çöp kutusu otomatik temizleme süresi (0 = kapalı). */
  notebook: { listWidth: number; trashDays: TrashDays };
  /** 0.6C.14H 8086 laboratuvarı: panel düzeni ve görünüm tercihleri (kod içermez). */
  lab: LabSettings;
  /** 0.8.14: bütün arayüzün yazı boyutu (yüzde) ve renk karşıtlığı. */
  accessibility: {
    uiScale: UiScale;
    contrast: Contrast;
    /** Açık ya da koyu arayüz (0.9.7). */
    tema: Tema;
    /** Uygulama içi hareketler kapalı mı; kapalı değilse Windows'un tercihi geçerlidir (0.9.2). */
    azHareket: boolean;
    /** Uygulama açılırken logonun kısa geçişi (0131). */
    acilis: boolean;
    /** Bilgisayarın gücüne göre seçilen çalışma düzeyi (0130, app/duzey.ts). */
    duzey: Duzey;
    /** Hafif ya da tam düzeye geçmeden önceki ayarlar; dengelide yoktur. */
    onceki: OncekiAyar | null;
  };
}

/** Ders ekranının yan panelleri; genişlik 0 ise pencereye göre seçilir. */
export interface DersPanelleri {
  sol: number;
  sag: number;
  solAcik: boolean;
  sagAcik: boolean;
}
export const DEFAULT_DERS: DersPanelleri = {
  sol: 0,
  sag: 0,
  solAcik: true,
  sagAcik: true,
};

export const UI_SCALES = [100, 110, 125, 150] as const;
export type UiScale = (typeof UI_SCALES)[number];
export type Contrast = "normal" | "yuksek";
export type Tema = "koyu" | "acik";
export const DEFAULT_ACCESSIBILITY = {
  uiScale: 100 as UiScale,
  contrast: "normal" as Contrast,
  tema: "koyu" as Tema,
  azHareket: false,
  acilis: true,
  duzey: "dengeli" as Duzey,
  onceki: null as OncekiAyar | null,
};

export type LabBottomTab =
  "bellek" | "yigin" | "makine" | "port" | "sorunlar" | "gecmis";
export const LAB_BOTTOM_TABS: readonly LabBottomTab[] = [
  "bellek",
  "yigin",
  "makine",
  "port",
  "sorunlar",
  "gecmis",
];

export interface LabSettings {
  layout: PanelLayout;
  /** Yazmaç ve bellek gösterim tabanı; varsayılan onaltılık. */
  base: "hex" | "dec" | "bin";
  /** Sağ paneldeki "Son işlem" açıklaması açık mı. */
  explain: boolean;
  bottomTab: LabBottomTab;
  /** Son açılan laboratuvar dosyaları (en çok 5 kimlik, yalnız lab- kimlikleri). */
  recent: string[];
  /**
   * 0.6C.14H.1: laboratuvar panellerinin uygulama içi yazı ölçeği (yüzde). Windows
   * ölçeklendirmesinden bağımsızdır; editör yazısı `editor.fontSize` ile ayrı ayarlanır.
   */
  uiScale: LabUiScale;
  /** Makine kodu sekmesi sıradaki komutu görünür alanda tutar mı. */
  followCode: boolean;
  /** Bayraklar ayrıntılı tabloyla mı gösterilir (varsayılan kompakt görünüm). */
  flagTable: boolean;
}

export const LAB_UI_SCALES = [90, 100, 110, 125, 140] as const;
export type LabUiScale = (typeof LAB_UI_SCALES)[number];

export const DEFAULT_LAB_LAYOUT: PanelLayout = {
  left: 220,
  right: 340,
  bottom: 230,
  showLeft: true,
  showRight: true,
  showBottom: true,
};

export const DEFAULT_LAB: LabSettings = {
  layout: { ...DEFAULT_LAB_LAYOUT },
  base: "hex",
  explain: true,
  bottomTab: "bellek",
  recent: [],
  uiScale: 100,
  followCode: true,
  flagTable: false,
};

const LAB_ID = /^lab-[\p{L}\p{N}_-]{1,40}$/u;

export type TrashDays = 0 | 30 | 60 | 90;
export const DEFAULT_NOTEBOOK = { listWidth: 280, trashDays: 0 as TrashDays };

export const DEFAULT_LAYOUT: PanelLayout = {
  left: 240,
  right: 320,
  bottom: 150,
  showLeft: true,
  showRight: true,
  showBottom: true,
};

const {
  completion: _c,
  completionAutoPopup: _a,
  ...VIEW
} = DEFAULT_VIEW_OPTIONS;

export const DEFAULT_SETTINGS: Settings = {
  window: { startMode: "fullscreen", monitor: "primary" },
  editor: {
    ...VIEW,
    kind: "codemirror",
    theme: "praxbyte-dark",
    focusMode: false,
  },
  completion: {
    mode: "egitim",
    enabled: true,
    autoPopup: true,
    exam: { completion: true, hints: true, explanations: true },
  },
  explanations: { mode: "both" },
  layout: { ...DEFAULT_LAYOUT, ders: { ...DEFAULT_DERS }, menuDar: false },
  notebook: { ...DEFAULT_NOTEBOOK },
  lab: { ...DEFAULT_LAB, layout: { ...DEFAULT_LAB_LAYOUT }, recent: [] },
  accessibility: { ...DEFAULT_ACCESSIBILITY },
};

const THEMES: readonly ThemeId[] = [
  "praxbyte-dark",
  "praxbyte-midnight",
  "praxbyte-graphite",
  "praxbyte-contrast",
  "praxbyte-light",
];
const FONTS: readonly FontFamilyId[] = ["consolas", "cascadia", "courier"];

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw =>
  v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : {};
const oneOf = <T>(v: unknown, list: readonly T[], fallback: T): T =>
  list.includes(v as T) ? (v as T) : fallback;
const bool = (v: unknown, fallback: boolean) =>
  typeof v === "boolean" ? v : fallback;
const num = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === "number" && Number.isFinite(v)
    ? Math.min(Math.max(Math.round(v), min), max)
    : fallback;

/** Okunan belgeyi doğrular; eksik veya bozuk her alan varsayılanla tamamlanır. */
export function normalizeSettings(input: unknown): Settings {
  const d = DEFAULT_SETTINGS;
  const root = obj(input);
  if (root.version !== SETTINGS_VERSION) return structuredClone(d);
  const w = obj(root.window);
  const e = obj(root.editor);
  const c = obj(root.completion);
  const exam = obj(c.exam);
  const x = obj(root.explanations);
  const l = obj(root.layout);
  const ld = obj(l.ders);
  const nb = obj(root.notebook);
  const lab = obj(root.lab);
  const ll = obj(lab.layout);
  const er = obj(root.accessibility);
  const eo = obj(er.onceki);
  const duzey = oneOf(er.duzey, DUZEYLER, d.accessibility.duzey);
  const monitor =
    typeof w.monitor === "string" && w.monitor && w.monitor.length <= 128
      ? w.monitor
      : d.window.monitor;
  return {
    window: {
      startMode: oneOf(
        w.startMode,
        ["fullscreen", "maximized", "normal"] as const,
        d.window.startMode,
      ),
      monitor,
    },
    editor: {
      kind: oneOf(e.kind, ["codemirror", "monaco"] as const, d.editor.kind),
      theme: oneOf(e.theme, THEMES, d.editor.theme),
      fontSize: oneOf(e.fontSize, FONT_SIZES, d.editor.fontSize as never),
      fontFamily: oneOf(e.fontFamily, FONTS, d.editor.fontFamily),
      lineHeight: oneOf(
        e.lineHeight,
        LINE_HEIGHTS,
        d.editor.lineHeight as never,
      ),
      lineNumbers: bool(e.lineNumbers, d.editor.lineNumbers),
      wordWrap: bool(e.wordWrap, d.editor.wordWrap),
      indentGuides: bool(e.indentGuides, d.editor.indentGuides),
      bracketColors: bool(e.bracketColors, d.editor.bracketColors),
      matchBrackets: bool(e.matchBrackets, d.editor.matchBrackets),
      activeLine: bool(e.activeLine, d.editor.activeLine),
      folding: bool(e.folding, d.editor.folding),
      autoIndent: bool(e.autoIndent, d.editor.autoIndent),
      autoCloseBrackets: bool(e.autoCloseBrackets, d.editor.autoCloseBrackets),
      focusMode: bool(e.focusMode, d.editor.focusMode),
    },
    completion: {
      mode: oneOf(
        c.mode,
        ["egitim", "serbest", "sinav"] as const,
        d.completion.mode,
      ),
      enabled: bool(c.enabled, d.completion.enabled),
      autoPopup: bool(c.autoPopup, d.completion.autoPopup),
      exam: {
        completion: bool(exam.completion, d.completion.exam.completion),
        hints: bool(exam.hints, d.completion.exam.hints),
        explanations: bool(exam.explanations, d.completion.exam.explanations),
      },
    },
    explanations: {
      mode: oneOf(
        x.mode,
        ["hover", "click", "both", "off"] as const,
        d.explanations.mode,
      ),
    },
    layout: {
      left: num(l.left, 160, 640, d.layout.left),
      right: num(l.right, 200, 720, d.layout.right),
      bottom: num(l.bottom, 72, 600, d.layout.bottom),
      showLeft: bool(l.showLeft, d.layout.showLeft),
      showRight: bool(l.showRight, d.layout.showRight),
      showBottom: bool(l.showBottom, d.layout.showBottom),
      ders: {
        sol: num(ld.sol, 0, 420, 0),
        sag: num(ld.sag, 0, 760, 0),
        solAcik: bool(ld.solAcik, true),
        sagAcik: bool(ld.sagAcik, true),
      },
      menuDar: bool(l.menuDar, d.layout.menuDar),
    },
    notebook: {
      listWidth: num(nb.listWidth, 200, 560, d.notebook.listWidth),
      trashDays: oneOf(nb.trashDays, [0, 30, 60, 90] as const, 0),
    },
    lab: {
      layout: {
        left: num(ll.left, 160, 640, d.lab.layout.left),
        right: num(ll.right, 200, 720, d.lab.layout.right),
        bottom: num(ll.bottom, 72, 600, d.lab.layout.bottom),
        showLeft: bool(ll.showLeft, d.lab.layout.showLeft),
        showRight: bool(ll.showRight, d.lab.layout.showRight),
        showBottom: bool(ll.showBottom, d.lab.layout.showBottom),
      },
      base: oneOf(lab.base, ["hex", "dec", "bin"] as const, d.lab.base),
      explain: bool(lab.explain, d.lab.explain),
      bottomTab: oneOf(lab.bottomTab, LAB_BOTTOM_TABS, d.lab.bottomTab),
      recent: Array.isArray(lab.recent)
        ? [
            ...new Set(
              lab.recent.filter(
                (r): r is string => typeof r === "string" && LAB_ID.test(r),
              ),
            ),
          ].slice(0, 5)
        : [],
      uiScale: oneOf(lab.uiScale, LAB_UI_SCALES, d.lab.uiScale),
      followCode: bool(lab.followCode, d.lab.followCode),
      flagTable: bool(lab.flagTable, d.lab.flagTable),
    },
    accessibility: {
      uiScale: oneOf(er.uiScale, UI_SCALES, d.accessibility.uiScale),
      contrast: oneOf(
        er.contrast,
        ["normal", "yuksek"] as const,
        d.accessibility.contrast,
      ),
      tema: oneOf(er.tema, ["koyu", "acik"] as const, d.accessibility.tema),
      azHareket: bool(er.azHareket, d.accessibility.azHareket),
      acilis: bool(er.acilis, d.accessibility.acilis),
      duzey,
      onceki:
        duzey === "dengeli"
          ? null
          : {
              kind: oneOf(
                eo.kind,
                ["codemirror", "monaco"] as const,
                d.editor.kind,
              ),
              azHareket: bool(eo.azHareket, d.accessibility.azHareket),
            },
    },
  };
}

/** Kaydedilecek belge. Alan adları Rust tarafındaki izin listesiyle aynıdır. */
export function toDocument(s: Settings) {
  return { version: SETTINGS_VERSION, ...s };
}

/** Sınav modu ve aç/kapa seçenekleri hesaba katılmış, editöre uygulanacak durum. */
export interface EffectiveAssist {
  completion: CompletionSource;
  autoPopup: boolean;
  /** Hazır ipuçları: örnek tanı mesajları ve hazırlanmış satır notları. */
  hints: boolean;
  explanations: ExplanationMode;
}

export function effectiveAssist(s: Settings): EffectiveAssist {
  const exam = s.completion.mode === "sinav";
  const completionBlocked = exam && s.completion.exam.completion;
  let completion: CompletionSource = "off";
  if (s.completion.enabled && !completionBlocked)
    completion = s.completion.mode === "egitim" ? "egitim" : "serbest";
  return {
    completion,
    autoPopup: s.completion.autoPopup,
    hints: !(exam && s.completion.exam.hints),
    explanations:
      exam && s.completion.exam.explanations ? "off" : s.explanations.mode,
  };
}

export function editorViewOptions(s: Settings): EditorViewOptions {
  const { kind: _k, theme: _t, focusMode: _f, ...view } = s.editor;
  const assist = effectiveAssist(s);
  return {
    ...view,
    completion: assist.completion,
    completionAutoPopup: assist.autoPopup,
  };
}
