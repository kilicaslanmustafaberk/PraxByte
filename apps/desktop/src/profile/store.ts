import { useSyncExternalStore } from "react";
import { hataMetni } from "../app/hataMetni";
import {
  applyProfileSettings,
  flushSettings,
  getSettings,
  leaveProfileSettings,
} from "../app/settingsStore";
import { cleanupTrash } from "../notes/api";
import { clearWorkspace, writeView } from "../session";
import {
  activeProfile,
  closeProfile,
  listProfiles,
  openProfile,
  type ProfileInfo,
  type SessionKey,
  setAutoOpen,
} from "./api";
import { BACKUPS_AVAILABLE, createBackup } from "./backup";
import { kayitlariEsitle, kayitlariYaz } from "./ogrenciKaydi";

/** Aktif profil (arayüz tarafı yansıması; asıl durum Rust'tadır). */
interface State {
  session: SessionKey | null;
  lastDocument: string | null;
  active: ProfileInfo | null;
  profileCount: number;
  autoOpen: boolean;
  /** Son otomatik yedekleme hatası; yoksa null. */
  backupError: string | null;
}

let state: State = {
  session: null,
  lastDocument: null,
  active: null,
  profileCount: 0,
  autoOpen: false,
  backupError: null,
};
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  for (const l of listeners) l();
};

/** Kullanıcı bu oturumda çıkış yaptıysa otomatik giriş yeniden uygulanmaz. */
const LOGOUT_KEY = "praxbyte.profil-cikis";
export const loggedOutThisSession = () =>
  sessionStorage.getItem(LOGOUT_KEY) === "1";

export function useProfileState() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

export async function refreshProfileMeta() {
  const list = await listProfiles().catch(() => null);
  if (list?.status === "ready")
    set({
      profileCount: list.profiles.length,
      autoOpen: list.autoOpen !== null && list.autoOpen === state.active?.id,
    });
}

/**
 * Günde bir otomatik yedek (K09). Gerekip gerekmediğine Rust karar verir. Açılışı yavaşlatmamak
 * için gecikmeli başlar; başarısız olursa ana sayfada ve Ayarlar'da gösterilir.
 */
const AUTO_BACKUP_DELAY = 4000;
function scheduleAutoBackup(session: SessionKey | null | undefined) {
  if (!session || !BACKUPS_AVAILABLE) return;
  window.setTimeout(() => {
    if (state.session !== session) return;
    createBackup(session, true).then(
      clearBackupError,
      (e) => state.session === session && set({ backupError: hataMetni(e) }),
    );
  }, AUTO_BACKUP_DELAY);
}
export const clearBackupError = () => set({ backupError: null });

/** Geri yüklemeden sonra profil ayarlarıyla birlikte yeniden okunur ve ana sayfa açılır. */
export async function reloadRestoredProfile(id: string) {
  await enterProfile(id);
  writeView({ screen: "start" });
  location.replace("/");
}

/** Sayfa yüklenirken: Rust'ta açık profil varsa (belge geçişi) devam edilir. */
export async function resumeActiveProfile(): Promise<boolean> {
  const opened = await activeProfile().catch(() => null);
  if (!opened) return sessionStorage.getItem("praxbyte.guest") === "1";
  applyProfileSettings(opened.settings, {
    session: opened.session,
    resume: true,
  });
  await kayitlariEsitle(opened.session);
  set({
    active: opened.profile,
    session: opened.session ?? null,
    lastDocument: opened.lastDocument ?? null,
  });
  scheduleAutoBackup(opened.session);
  void refreshProfileMeta();
  return true;
}

export async function enterProfile(id: string, importDevice = false) {
  const opened = await openProfile(id);
  clearWorkspace();
  applyProfileSettings(opened.settings, {
    session: opened.session,
    importDevice,
  });
  await kayitlariEsitle(opened.session);
  sessionStorage.removeItem(LOGOUT_KEY);
  set({
    active: opened.profile,
    session: opened.session ?? null,
    lastDocument: opened.lastDocument ?? null,
  });
  // 0.6C.4: çöp kutusu süresi seçildiyse yalnız profil açılışında temizlenir (zamanlayıcı yok).
  const days = getSettings().notebook.trashDays;
  if (opened.session && days > 0)
    await cleanupTrash(opened.session, days).catch(() => undefined);
  await refreshProfileMeta();
  scheduleAutoBackup(opened.session);
}

/**
 * Profil değiştirme ve oturumu kapatma: ayarlar yazılır, Rust'taki profil kapanır, eski
 * profilin oturum içerikleri silinir ve profil ekranına dönülür. Kaydedilmemiş kod için
 * onay çağıran tarafta alınmış olmalı.
 */
export async function leaveProfile() {
  await flushSettings().catch(() => undefined);
  await kayitlariYaz();
  await closeProfile();
  clearWorkspace();
  leaveProfileSettings();
  sessionStorage.setItem(LOGOUT_KEY, "1");
  writeView({ screen: "start" });
  await flushSettings().catch(() => undefined);
  // Monaco belgesindeysek ana belgeye, değilse aynı belgeye yeniden yüklenir.
  location.replace("/");
}

export async function toggleAutoOpen(enabled: boolean) {
  await setAutoOpen(enabled);
  await refreshProfileMeta();
}
