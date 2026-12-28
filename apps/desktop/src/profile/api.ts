import { IN_TAURI } from "../app/platform";

/**
 * Profil komutlarına dar köprü (0.6C.2). Arayüz yalnız bu tipli işlemleri çağırır; SQL,
 * dosya yolu veya dosya sistemi erişimi yoktur. Tarayıcı önizlemesinde Tauri olmadığı için
 * aynı davranış oturum belleğinde (sessionStorage) taklit edilir; orada veri kalıcı değildir.
 */

export interface ProfileInfo {
  id: string;
  displayName: string;
  avatar: number;
  createdAt: string;
  lastUsedAt: string;
  schemaVersion: number;
}

export interface ProfileList {
  status: "ready" | "unreadable";
  profiles: ProfileInfo[];
  autoOpen: string | null;
  active: string | null;
  message: string | null;
}

import type { EditorViewState, LanguageId } from "../editor/types";
import type { SilinenProfil } from "./kurtarma";

export interface SessionKey {
  profileId: string;
  epoch: number;
}
export interface Draft {
  id: string;
  code: string | null;
  context: { language: LanguageId; view: EditorViewState; step: number };
}
export interface Workspace {
  revision: number;
  lastDocument: string | null;
  drafts: Draft[];
}
export const loadWorkspace = (session: SessionKey) =>
  call<Workspace>("workspace_load", { session });
export const saveDraft = (
  session: SessionKey,
  revision: number,
  draft: Draft,
) => call<number>("draft_save", { session, revision, draft });
/** Laboratuvar dosyasını siler (yalnız `lab-` kimlikleri; sürüm denetimli). Yeni sürümü döner. */
export const deleteDraft = (
  session: SessionKey,
  revision: number,
  id: string,
) => call<number>("draft_delete", { session, revision, id });
/** 0.7.3D C++ çalışma dosyası işlemleri (yalnız `cpp-` kimlikleri, sürüm denetimli). */
export const renameCppFile = (
  session: SessionKey,
  revision: number,
  old: string,
  next: string,
) => call<number>("cpp_file_rename", { session, revision, old, new: next });
export interface TrashedCppFile {
  id: string;
  deletedAt: string;
}
export const listCppTrash = (session: SessionKey) =>
  call<TrashedCppFile[]>("cpp_file_trash", { session });
export const restoreCppFile = (
  session: SessionKey,
  revision: number,
  id: string,
) => call<number>("cpp_file_restore", { session, revision, id });
export const purgeCppFile = (
  session: SessionKey,
  revision: number,
  id: string,
) => call<number>("cpp_file_purge", { session, revision, id });
/** Kurtarma kopyasının sonucu (0.9.9). Hiçbiri asıl kaydın yapıldığı anlamına gelmez. */
export type KopyaSonucu =
  | "yazildi"
  | "iptal"
  | "secici-acilmadi"
  | "gecersiz-konum"
  | "dosya-var"
  | "izin-yok"
  | "disk-dolu"
  | "yazilamadi";
export interface KopyaRaporu {
  sonuc: KopyaSonucu;
  seciciKapandi: boolean;
  secimYapildi: boolean;
  yazmaBasladi: boolean;
  bayt: number;
}
export const recoveryCopy = (code: string) =>
  call<KopyaRaporu>("recovery_copy", { code });

export interface OpenedProfile {
  session?: SessionKey;
  lastDocument?: string | null;
  profile: ProfileInfo;
  settings: unknown;
}

async function call<T>(command: string, args?: Record<string, unknown>) {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(command, args);
}

// ---- Tarayıcı önizlemesi için bellek içi taklit ----
interface Mock {
  profiles: ProfileInfo[];
  settings: Record<string, unknown>;
  active: string | null;
  autoOpen: string | null;
}
const MOCK_KEY = "praxbyte.profil-onizleme";
const readMock = (): Mock => {
  try {
    const raw = sessionStorage.getItem(MOCK_KEY);
    if (raw) return JSON.parse(raw) as Mock;
  } catch {
    // boş taklit
  }
  return { profiles: [], settings: {}, active: null, autoOpen: null };
};
const writeMock = (m: Mock) =>
  sessionStorage.setItem(MOCK_KEY, JSON.stringify(m));
const nowIso = () => new Date().toISOString();

const mock = {
  list(): ProfileList {
    const m = readMock();
    const profiles = [...m.profiles].sort((a, b) =>
      b.lastUsedAt.localeCompare(a.lastUsedAt),
    );
    return {
      status: "ready",
      profiles,
      autoOpen: m.autoOpen,
      active: m.active,
      message: null,
    };
  },
  create(name: string, avatar: number): ProfileInfo {
    const m = readMock();
    const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    const p: ProfileInfo = {
      id,
      displayName: name.trim(),
      avatar,
      createdAt: nowIso(),
      lastUsedAt: nowIso(),
      schemaVersion: 2,
    };
    m.profiles.push(p);
    if (m.profiles.length > 1) m.autoOpen = null;
    writeMock(m);
    return p;
  },
  open(id: string): OpenedProfile {
    const m = readMock();
    const p = m.profiles.find((x) => x.id === id);
    if (!p) throw new Error("Profil bulunamadı.");
    p.lastUsedAt = nowIso();
    m.active = id;
    writeMock(m);
    return { profile: p, settings: m.settings[id] ?? null };
  },
};

export async function listProfiles(): Promise<ProfileList> {
  if (!IN_TAURI) return mock.list();
  return call<ProfileList>("profile_list");
}

export async function createProfile(name: string, avatar: number) {
  if (!IN_TAURI) return mock.create(name, avatar);
  return call<ProfileInfo>("profile_create", { name, avatar });
}

export async function openProfile(id: string): Promise<OpenedProfile> {
  if (!IN_TAURI) return mock.open(id);
  return call<OpenedProfile>("profile_open", { id });
}

export async function activeProfile(): Promise<OpenedProfile | null> {
  if (!IN_TAURI) {
    const m = readMock();
    const p = m.profiles.find((x) => x.id === m.active);
    return p ? { profile: p, settings: m.settings[p.id] ?? null } : null;
  }
  return call<OpenedProfile | null>("profile_active");
}

export async function closeProfile(): Promise<void> {
  if (!IN_TAURI) {
    const m = readMock();
    m.active = null;
    writeMock(m);
    return;
  }
  await call("profile_close");
}

/** Kalıcı yazıldıysa true; tarayıcıda false. */
export async function saveProfileSettings(
  session: SessionKey | undefined,
  document: unknown,
): Promise<boolean> {
  if (!IN_TAURI) {
    const m = readMock();
    if (m.active) m.settings[m.active] = document;
    writeMock(m);
    return false;
  }
  await call("profile_settings_save", { session, document });
  return true;
}

export async function setAutoOpen(enabled: boolean): Promise<void> {
  if (!IN_TAURI) {
    const m = readMock();
    m.autoOpen = enabled && m.profiles.length === 1 ? m.active : null;
    writeMock(m);
    return;
  }
  await call("profile_auto_open_set", { enabled });
}

export type ProfilIslemi =
  | { tur: "duzenle"; ad: string; avatar: number }
  | { tur: "sil"; onay: string; yedek: boolean }
  | {
      tur: "sifirla";
      kapsam: {
        egitim: string | null;
        dersler: string[];
        projeler: string[];
        uygulamalar: string[];
        kelimeler: boolean;
      };
    };
export const profilYonet = (session: SessionKey, islem: ProfilIslemi) =>
  call<void>("profile_manage", { session, islem });

/** Yedeği duran silinmiş profil sayısı; dosya içeriği okunmaz. Tarayıcı önizlemesinde yedek yoktur. */
export const silinenSayisi = async () =>
  IN_TAURI ? call<number>("deleted_profile_count") : 0;
export const silinenleriListele = async () =>
  IN_TAURI ? call<SilinenProfil[]>("deleted_profile_list") : [];
export const silinendenKur = (
  profileId: string,
  backup: string,
  name: string,
  avatar: number,
) =>
  call<ProfileInfo>("deleted_profile_restore", {
    profileId,
    backup,
    name,
    avatar,
  });
