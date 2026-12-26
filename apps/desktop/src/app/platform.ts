import { pencereBekle } from "./pencereBekle.ts";
import type { WindowMode } from "./settings";

/**
 * Rust çekirdeğine giden dar köprü. Tarayıcıda (testler, önizleme) Tauri yoktur;
 * o durumda pencere komutları sessizce yok sayılır ve ayarlar yalnız bellekte tutulur.
 */

export const IN_TAURI =
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

async function call<T>(
  command: string,
  args?: Record<string, unknown>,
): Promise<T> {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(command, args);
}

export interface LoadedSettings {
  document: unknown;
  recovered: boolean;
}

export interface MonitorInfo {
  id: string;
  width: number;
  height: number;
  scale: number;
  primary: boolean;
  current: boolean;
}

export interface WindowInfo {
  mode: WindowMode | "minimized";
  monitors: MonitorInfo[];
}

/** Bütün arayüzü yakınlaştırır (yüzde); yalnız izinli değerler Rust tarafında kabul edilir. */
export const setUiZoom = (percent: number) =>
  call<void>("window_set_zoom", { percent });

export async function loadSettingsDocument(): Promise<LoadedSettings> {
  if (!IN_TAURI) return { document: null, recovered: false };
  try {
    return await call<LoadedSettings>("settings_load");
  } catch {
    return { document: null, recovered: true };
  }
}

/** Diske yazıldıysa true; tarayıcıda (Tauri yok) ayar yalnız bellekte kalır ve false döner. */
export async function saveSettingsDocument(
  document: unknown,
): Promise<boolean> {
  if (!IN_TAURI) return false;
  await call("settings_save", { document });
  return true;
}

export async function appFlags(): Promise<{ measurement: boolean }> {
  if (!IN_TAURI) return { measurement: false };
  try {
    return await call<{ measurement: boolean }>("app_flags");
  } catch {
    return { measurement: false };
  }
}

export async function windowInfo(): Promise<WindowInfo | null> {
  if (!IN_TAURI) return null;
  return call<WindowInfo>("window_info");
}

export async function setWindowMode(mode: WindowMode): Promise<string | null> {
  if (!IN_TAURI) return null;
  return call<string>("window_set_mode", { mode });
}

export async function toggleFullscreen(): Promise<string | null> {
  if (!IN_TAURI) return null;
  return call<string>("window_toggle_fullscreen");
}

export async function moveToMonitor(id: string): Promise<string | null> {
  if (!IN_TAURI) return null;
  return call<string>("window_move_to_monitor", { id });
}

export async function minimizeWindow(): Promise<void> {
  if (!IN_TAURI) return;
  await call("window_minimize");
}

export async function exitApp(): Promise<void> {
  if (!IN_TAURI) {
    window.close();
    return;
  }
  await call("app_exit");
}

/** Alt+F4 ve pencere kapatma isteğini dinler; dinlemeyi bırakan işlev döner. */
// Shell profil, ana ekran ve editör arasında yeniden kurulur. Yerel
// aboneliği belge boyunca koru, geçiş sırasında kapanış isteğini kaybetme.
let currentClose: (() => void) | undefined;
let closePending = false;
let subscription: Promise<void> | undefined;
/**
 * İstek geldi ama ekranda hiçbir pencere açılmadıysa (0.9.8) istek bir kez daha uygulanır ve hangi aşamada
 * kaldığı kaydedilir. Kayıtta yalnız ekranın teknik durumu bulunur; ad, kod ve dosya bilgisi yoktur.
 */
function kapanisAcilmadi() {
  if (closePending && !currentClose) {
    void call("close_request_problem", { asama: "dinleyici-yok" });
    return;
  }
  void call("close_request_problem", {
    asama: `pencere-yok gorunurluk=${document.visibilityState} odak=${document.hasFocus()} dinleyici=${!!currentClose}`,
  });
  currentClose?.();
}
export async function onCloseRequested(
  handler: () => void,
): Promise<() => void> {
  if (!IN_TAURI) return () => {};
  currentClose = handler;
  subscription ??= import("@tauri-apps/api/event").then(async ({ listen }) => {
    await listen("pb-kapatma-istegi", () => {
      void call("close_request_seen");
      if (currentClose) currentClose();
      else closePending = true;
      pencereBekle(
        () => !!document.querySelector("dialog[open]"),
        kapanisAcilmadi,
      );
    });
  });
  if (closePending) {
    closePending = false;
    handler();
  }
  await subscription;
  return () => {
    if (currentClose === handler) currentClose = undefined;
  };
}
