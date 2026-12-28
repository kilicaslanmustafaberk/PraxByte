import { IN_TAURI } from "../app/platform";
import { cev, yerel } from "../dil/index.ts";
import type { SessionKey } from "./api";
import { geriYuklendi, kayitlariYaz, yedekOncesi } from "./ogrenciKaydi";

/** Profil yedekleri köprüsü (0.7.14B). Yedek yalnız adıyla belirtilir; arayüz dosya yolu bilmez. */
export type BackupKind = "otomatik" | "elle" | "once";

export interface Backup {
  ad: string;
  tur: BackupKind;
  /** UTC, ISO 8601. */
  zaman: string;
  boyut: number;
  saglam: boolean;
}

export type BackupResult =
  | { durum: "alindi"; yedek: Backup }
  | { durum: "guncel" }
  | { durum: "degismedi" };

async function call<T>(command: string, args: Record<string, unknown>) {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(command, args);
}

/** Tarayıcı önizlemesinde kalıcı profil olmadığı için yedek de yoktur. */
export const BACKUPS_AVAILABLE = IN_TAURI;

export const listBackups = (profileId: string) =>
  call<Backup[]>("backup_list", { profileId });
export async function createBackup(session: SessionKey, automatic: boolean) {
  // Son yapılan çalışma da yedeğe girsin.
  if (automatic) await kayitlariYaz();
  else await yedekOncesi();
  return call<BackupResult>("backup_create", { session, automatic });
}
export async function restoreBackup(profileId: string, name: string) {
  // Geri yükleme öncesi kopya son çalışmayı da içersin.
  await yedekOncesi();
  await call<void>("backup_restore", { profileId, name });
  geriYuklendi(profileId, localStorage);
}
export const deleteBackup = (session: SessionKey, name: string) =>
  call<void>("backup_delete", { session, name });

export const BACKUP_LABELS: Record<BackupKind, string> = {
  otomatik: "Otomatik",
  elle: cev("Senin aldığın"),
  once: cev("Geri yükleme öncesi"),
};

export function sizeText(bytes: number): string {
  if (bytes < 1024 * 1024)
    return `${Math.max(1, Math.round(bytes / 1024)).toLocaleString(yerel())} KB`;
  return `${(bytes / 1024 / 1024).toLocaleString(yerel(), { maximumFractionDigits: 1 })} MB`;
}

export function dateText(iso: string): string {
  const t = new Date(iso);
  if (Number.isNaN(t.getTime())) return cev("Tarih okunamadı");
  return t.toLocaleString(yerel(), { dateStyle: "long", timeStyle: "short" });
}
