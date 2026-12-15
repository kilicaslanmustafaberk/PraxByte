import type { EditorKind } from "./editor/types";

/**
 * Oturum içi durum (sessionStorage). Uygulama kapanınca silinir; kalıcı profil 0.6C'de.
 * Ekran değişimleri sayfayı yeniden yükler: yüklenen editör kodu ancak böyle bellekten çıkar.
 */

export type View =
  { screen: "start" } | { screen: "editor"; editor: EditorKind };

const VIEW_KEY = "praxbyte.gorunum";
const OPENS_KEY = "praxbyte.acilislar";

function read<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Oturum deposu kullanılamıyorsa durum yalnız bellekte kalır.
  }
}

export function readSession<T>(key: string): T | null {
  return read<T>(key);
}

export function readView(): View {
  const v = read<View>(VIEW_KEY);
  if (
    v &&
    v.screen === "editor" &&
    (v.editor === "monaco" || v.editor === "codemirror")
  ) {
    return v;
  }
  return { screen: "start" };
}

export function writeView(view: View) {
  writeSession(VIEW_KEY, view);
}

/** Görünümü kaydedip sayfayı yeniden yükler; önceki editörün bütün nesneleri serbest kalır. */
export function reloadTo(view: View) {
  writeView(view);
  location.reload();
}

export interface OpenRecord {
  editor: EditorKind;
  /** Tıklamadan editörün ilk karesine kadar geçen süre (ms). */
  ms: number;
  /** Bu oturumda o editörün ilk açılışı mı? */
  first: boolean;
}

let openStartedAt: number | null = null;

export function markOpenStarted() {
  openStartedAt = performance.now();
}

/** Açılış süresini kaydeder. Sayfa yeniden yüklenip doğrudan editöre gelindiyse süre yoktur. */
export function recordOpen(editor: EditorKind): OpenRecord | null {
  if (openStartedAt === null) return null;
  const opens = read<OpenRecord[]>(OPENS_KEY) ?? [];
  const record: OpenRecord = {
    editor,
    ms: Math.round(performance.now() - openStartedAt),
    first: !opens.some((o) => o.editor === editor),
  };
  openStartedAt = null;
  writeSession(OPENS_KEY, [...opens, record]);
  return record;
}

export function readOpens(): OpenRecord[] {
  return read<OpenRecord[]>(OPENS_KEY) ?? [];
}
