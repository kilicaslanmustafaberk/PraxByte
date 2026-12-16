import { useSyncExternalStore } from "react";
import { loadSettingsDocument, saveSettingsDocument } from "./platform";
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  type Settings,
  toDocument,
} from "./settings";

/**
 * Ayarların tek kaynağı. Değişiklikler kısa bir gecikmeyle (debounce) diske yazılır.
 * "Kaydedildi" bilgisi yalnız Rust yazmayı onayladıktan sonra verilir.
 *
 * Aynı oturumdaki belge geçişleri (CodeMirror ↔ Monaco sayfası) için ayarların bir kopyası
 * sessionStorage'da tutulur. Böylece disk yazımı başarısız olsa veya tarayıcı önizlemesinde
 * olunsa da editör değişiminde ayarlar kaybolmaz. Uygulama kapanınca bu kopya silinir.
 */
const SESSION_KEY = "praxbyte.ayarlar-oturum";

function readSessionCopy(): unknown {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeSessionCopy(settings: Settings) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(toDocument(settings)));
  } catch {
    // Oturum belleği kullanılamıyorsa yalnız bu sayfada kalır.
  }
}

export type SaveState = "idle" | "pending" | "saved" | "session" | "failed";

let current: Settings = structuredClone(DEFAULT_SETTINGS);
let saveState: SaveState = "idle";
let recovered = false;
let timer: number | undefined;
const listeners = new Set<() => void>();
let snapshot: { settings: Settings; saveState: SaveState; recovered: boolean } =
  { settings: current, saveState, recovered };

function emit() {
  snapshot = { settings: current, saveState, recovered };
  for (const l of listeners) l();
}

export async function initSettings(): Promise<void> {
  const session = readSessionCopy();
  if (session !== null) {
    // Aynı oturumda başka belgeden gelindi: en güncel ayar budur.
    current = normalizeSettings(session);
  } else {
    const loaded = await loadSettingsDocument();
    current = normalizeSettings(loaded.document);
    recovered = loaded.recovered;
  }
  emit();
}

export function getSettings(): Settings {
  return current;
}

async function flush() {
  timer = undefined;
  try {
    const persisted = await saveSettingsDocument(toDocument(current));
    saveState = persisted ? "saved" : "session";
  } catch {
    saveState = "failed";
  }
  emit();
}

export function updateSettings(change: (draft: Settings) => Settings) {
  const next = normalizeSettings(toDocument(change(structuredClone(current))));
  if (JSON.stringify(next) === JSON.stringify(current)) return;
  current = next;
  writeSessionCopy(current);
  saveState = "pending";
  emit();
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void flush(), 400);
}

/** Sayfa değiştirilmeden önce bekleyen yazımı hemen yapar. */
export async function flushSettings(): Promise<void> {
  if (timer === undefined) return;
  window.clearTimeout(timer);
  await flush();
}

export function useSettings() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snapshot,
  );
}
