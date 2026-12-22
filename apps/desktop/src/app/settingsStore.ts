import { useSyncExternalStore } from "react";
import { type SessionKey, saveProfileSettings } from "../profile/api";
import { gorunumUygula } from "./gorunum";
import { loadSettingsDocument, saveSettingsDocument } from "./platform";
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  SETTINGS_VERSION,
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
/**
 * 0.6C.2: profil açıkken arayüz tercihleri profil veritabanına, pencere ve monitör (cihaz
 * ayarı) ayarlar.json dosyasına yazılır. ayarlar.json içindeki eski tercihler silinmez.
 */
let fileDocument: Record<string, unknown> = {};
let profileActive = false;
let sessionKey: SessionKey | undefined;
const PROFILE_KEYS = [
  "editor",
  "completion",
  "explanations",
  "layout",
  "notebook",
  "lab",
  "accessibility",
];
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const listeners = new Set<() => void>();
let snapshot: { settings: Settings; saveState: SaveState; recovered: boolean } =
  { settings: current, saveState, recovered };

function emit() {
  snapshot = { settings: current, saveState, recovered };
  gorunumUygula(current.accessibility);
  for (const l of listeners) l();
}

export async function initSettings(): Promise<void> {
  const loaded = await loadSettingsDocument();
  fileDocument = isObject(loaded.document) ? loaded.document : {};
  recovered = loaded.recovered;
  // Aynı oturumda başka belgeden gelindiyse en güncel ayar oturum kopyasıdır.
  const session = readSessionCopy();
  current = normalizeSettings(session ?? loaded.document);
  emit();
}

/** Bu bilgisayardaki ayarlar.json içinde profile aktarılabilecek tercih var mı? */
export function hasDevicePreferences(): boolean {
  return PROFILE_KEYS.some((k) => isObject(fileDocument[k]));
}

/**
 * Açılan profilin tercihlerini uygular. Pencere ayarı cihazda kalır. Profilin kaydı yoksa
 * istenirse ayarlar.json tercihleri, istenmezse varsayılanlar kullanılır ve profile yazılır.
 * `resume`: aynı oturumda belge geçişi; oturum kopyası zaten en günceldir.
 */
export function applyProfileSettings(
  doc: unknown,
  options: {
    session?: SessionKey;
    importDevice?: boolean;
    resume?: boolean;
  } = {},
) {
  profileActive = true;
  sessionKey = options.session;
  if (options.resume) return;
  const base = isObject(doc) ? doc : options.importDevice ? fileDocument : {};
  const picked: Record<string, unknown> = {};
  for (const k of PROFILE_KEYS) if (k in base) picked[k] = base[k];
  // Sürüm alanı olmadan normalizeSettings belgeyi tanımaz ve varsayılana döner.
  current = normalizeSettings({
    ...picked,
    version: SETTINGS_VERSION,
    window: toDocument(current).window,
  });
  writeSessionCopy(current);
  emit();
  if (!isObject(doc)) schedule();
}

/** Profil kapanınca bu bilgisayarın ayarlarına dönülür. */
export function leaveProfileSettings() {
  profileActive = false;
  sessionKey = undefined;
  current = normalizeSettings({
    ...fileDocument,
    version: SETTINGS_VERSION,
    window: toDocument(current).window,
  });
  writeSessionCopy(current);
  emit();
}

export function getSettings(): Settings {
  return current;
}

let writing = Promise.resolve();
async function flush() {
  try {
    const doc = toDocument(current);
    let persisted: boolean;
    if (profileActive) {
      persisted = await saveProfileSettings(sessionKey, doc);
      const device = {
        ...fileDocument,
        version: doc.version,
        window: doc.window,
      };
      await saveSettingsDocument(device);
      fileDocument = device;
    } else {
      persisted = await saveSettingsDocument(doc);
      fileDocument = { ...doc };
    }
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
  schedule();
}

function schedule() {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void flushSettings(), 400);
}

/** Sayfa değiştirilmeden önce bekleyen yazımı hemen yapar. */
export async function flushSettings(): Promise<void> {
  if (timer !== undefined) {
    window.clearTimeout(timer);
    timer = undefined;
    writing = writing.then(flush);
  }
  await writing;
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
