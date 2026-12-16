/**
 * Panel düzeni için saf hesaplar (React'ten bağımsız, birim testli).
 * Boyutlar CSS pikselidir. Sol ve sağ panel tam yükseklik, alt panel yalnız editör sütunundadır.
 */

export type PanelId = "left" | "right" | "bottom";

export interface Layout {
  left: number;
  right: number;
  bottom: number;
  showLeft: boolean;
  showRight: boolean;
  showBottom: boolean;
  /** Editör genişletildi: üç panel geçici olarak gizlenir, boyutları korunur. */
  editorExpanded: boolean;
}

export const DEFAULT_LAYOUT: Layout = {
  left: 240,
  right: 320,
  bottom: 150,
  showLeft: true,
  showRight: true,
  showBottom: true,
  editorExpanded: false,
};

export const MIN_SIZE: Record<PanelId, number> = {
  left: 180,
  right: 200,
  bottom: 72,
};
export const MIN_EDITOR = { width: 300, height: 140 };
export const SPLITTER = 6;
export const BOTTOM_MAX_SHARE = 0.4;

export interface FittedLayout {
  left: number;
  right: number;
  bottom: number;
  showLeft: boolean;
  showRight: boolean;
  showBottom: boolean;
  /** Pencere dar olduğu için kullanıcı ayarına rağmen gizlenen paneller. */
  autoHidden: PanelId[];
}

/**
 * İstenen düzeni pencere boyutuna sığdırır. Editör en küçük boyutunun altına inmez,
 * paneller üst üste binmez. Önce sağ, sonra sol panel en küçük boyutuna kadar daralır;
 * yine sığmazsa aynı sırayla geçici olarak gizlenir. Alt panel için aynı kural dikeyde uygulanır.
 */
export function fitLayout(
  layout: Layout,
  width: number,
  height: number,
): FittedLayout {
  const autoHidden: PanelId[] = [];
  let showLeft = layout.showLeft && !layout.editorExpanded;
  let showRight = layout.showRight && !layout.editorExpanded;
  let showBottom = layout.showBottom && !layout.editorExpanded;
  let left = Math.max(MIN_SIZE.left, layout.left);
  let right = Math.max(MIN_SIZE.right, layout.right);
  let bottom = Math.max(MIN_SIZE.bottom, layout.bottom);

  const editorWidth = () =>
    width -
    (showLeft ? left + SPLITTER : 0) -
    (showRight ? right + SPLITTER : 0);

  if (showRight && editorWidth() < MIN_EDITOR.width) {
    right = Math.max(
      MIN_SIZE.right,
      right - (MIN_EDITOR.width - editorWidth()),
    );
  }
  if (showLeft && editorWidth() < MIN_EDITOR.width) {
    left = Math.max(MIN_SIZE.left, left - (MIN_EDITOR.width - editorWidth()));
  }
  if (showRight && editorWidth() < MIN_EDITOR.width) {
    showRight = false;
    autoHidden.push("right");
  }
  if (showLeft && editorWidth() < MIN_EDITOR.width) {
    showLeft = false;
    autoHidden.push("left");
  }

  // Alt panel editörün büyük kısmını kaplamaz: yüksekliğin en çok %40'ı.
  if (showBottom)
    bottom = Math.min(
      bottom,
      Math.max(MIN_SIZE.bottom, Math.round(height * BOTTOM_MAX_SHARE)),
    );
  if (showBottom && height - bottom - SPLITTER < MIN_EDITOR.height) {
    bottom = Math.max(MIN_SIZE.bottom, height - SPLITTER - MIN_EDITOR.height);
  }
  if (showBottom && height - bottom - SPLITTER < MIN_EDITOR.height) {
    showBottom = false;
    autoHidden.push("bottom");
  }

  return {
    left: showLeft ? left : 0,
    right: showRight ? right : 0,
    bottom: showBottom ? bottom : 0,
    showLeft,
    showRight,
    showBottom,
    autoHidden,
  };
}

/** Bir panelin diğerleri ve editörün en küçük boyutu korunarak alabileceği en büyük boyut. */
export function maxPanelSize(
  layout: Layout,
  panel: PanelId,
  width: number,
  height: number,
): number {
  const fitted = fitLayout(layout, width, height);
  if (panel === "bottom") {
    return Math.max(
      MIN_SIZE.bottom,
      Math.min(
        height - SPLITTER - MIN_EDITOR.height,
        Math.round(height * BOTTOM_MAX_SHARE),
      ),
    );
  }
  const other = panel === "left" ? fitted.right : fitted.left;
  const otherShown = panel === "left" ? fitted.showRight : fitted.showLeft;
  const room =
    width - MIN_EDITOR.width - SPLITTER - (otherShown ? other + SPLITTER : 0);
  return Math.max(MIN_SIZE[panel], room);
}

/** Paneli istenen boyuta getirir; sınırların dışına çıkmaz. */
export function resizePanel(
  layout: Layout,
  panel: PanelId,
  size: number,
  width: number,
  height: number,
): Layout {
  const max = maxPanelSize(layout, panel, width, height);
  const clamped = Math.round(Math.min(Math.max(size, MIN_SIZE[panel]), max));
  return { ...layout, [panel]: clamped };
}

export function togglePanel(layout: Layout, panel: PanelId): Layout {
  const key =
    panel === "left"
      ? "showLeft"
      : panel === "right"
        ? "showRight"
        : "showBottom";
  // Genişletilmiş editörde paneller görünmez; ilk tıklama paneli geri getirir.
  if (layout.editorExpanded)
    return { ...layout, [key]: true, editorExpanded: false };
  return { ...layout, [key]: !layout[key] };
}

/** Oturumdan okunan düzeni doğrular; bozuk değerlerde varsayılanı kullanır. */
export function sanitizeLayout(value: unknown): Layout {
  if (typeof value !== "object" || value === null) return { ...DEFAULT_LAYOUT };
  const v = value as Record<string, unknown>;
  const num = (k: PanelId) =>
    typeof v[k] === "number" && Number.isFinite(v[k])
      ? Math.round(v[k] as number)
      : DEFAULT_LAYOUT[k];
  const bool = (k: keyof Layout) =>
    typeof v[k] === "boolean"
      ? (v[k] as boolean)
      : (DEFAULT_LAYOUT[k] as boolean);
  return {
    left: num("left"),
    right: num("right"),
    bottom: num("bottom"),
    showLeft: bool("showLeft"),
    showRight: bool("showRight"),
    showBottom: bool("showBottom"),
    editorExpanded: bool("editorExpanded"),
  };
}
