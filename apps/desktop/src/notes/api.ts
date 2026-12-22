import { IN_TAURI } from "../app/platform";
import type { SessionKey } from "../profile/api";

/**
 * Not komutları (0.6C.4). Tüm erişim Rust'taki aktif profil ve oturum anahtarıyla doğrulanır.
 * Tarayıcı önizlemesinde (Tauri yok) yalnız bu sayfanın belleğinde çalışan bir taklit kullanılır.
 */
export interface NoteSummary {
  id: string;
  title: string;
  updatedAt: string;
  deletedAt: string | null;
  /** Notun bağlı olduğu ders (0.8.10A). */
  lessonId: string | null;
}
export interface Note extends NoteSummary {
  body: string;
  format: string;
  revision: number;
  createdAt: string;
}
export interface NoteList {
  notes: NoteSummary[];
  lastNote: string | null;
}
export interface Saved {
  revision: number;
  updatedAt: string;
}
export type NoteAction = "trash" | "restore" | "purge";

export { IN_TAURI };

async function call<T>(command: string, args: Record<string, unknown>) {
  if (!IN_TAURI) return mock(command, args) as T;
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(command, args);
}

export const listNotes = (session: SessionKey, trash: boolean, query = "") =>
  call<NoteList>("note_list", { session, trash, query: query || null });
export const openNote = (session: SessionKey, id: string) =>
  call<Note>("note_open", { session, id });
export const createNote = (session: SessionKey, lesson: string | null = null) =>
  call<Note>("note_create", { session, lesson });
export const saveNote = (
  session: SessionKey,
  id: string,
  revision: number,
  title: string,
  body: string,
) => call<Saved>("note_save", { session, id, revision, title, body });
export const noteAction = (
  session: SessionKey,
  id: string,
  action: NoteAction,
) => call<void>("note_action", { session, id, action });
export const emptyTrash = (session: SessionKey) =>
  call<number>("note_empty_trash", { session });
export const cleanupTrash = (session: SessionKey, days: number) =>
  call<number>("note_cleanup", { session, days });

/** Rust'taki katlamanın aynısı: Türkçe I → ı, İ → i. */
export function foldTr(s: string) {
  return s.replace(/I/g, "ı").replace(/İ/g, "i").toLocaleLowerCase("tr");
}

// ---- Tarayıcı önizlemesi: kalıcı değil ----
const store = new Map<string, Note>();
let lastNote: string | null = null;
const now = () => new Date().toISOString();
function mock(command: string, a: Record<string, unknown>): unknown {
  const id = a.id as string;
  const get = () => {
    const n = store.get(id);
    if (!n) throw new Error("Not bulunamadı.");
    return n;
  };
  switch (command) {
    case "note_list": {
      const q = a.query ? foldTr(a.query as string) : "";
      const notes = [...store.values()]
        .filter((n) => !!n.deletedAt === a.trash)
        .filter(
          (n) =>
            !q || foldTr(n.title).includes(q) || foldTr(n.body).includes(q),
        )
        .sort((x, y) => y.updatedAt.localeCompare(x.updatedAt))
        .map(({ id, title, updatedAt, deletedAt, lessonId }) => ({
          id,
          title,
          updatedAt,
          deletedAt,
          lessonId,
        }));
      return { notes, lastNote };
    }
    case "note_open":
      lastNote = id;
      return { ...get() };
    case "note_create": {
      const n: Note = {
        id: crypto.randomUUID().replace(/-/g, ""),
        title: "",
        body: "",
        format: "text",
        revision: 0,
        createdAt: now(),
        updatedAt: now(),
        deletedAt: null,
        lessonId: a.lesson as string | null,
      };
      store.set(n.id, n);
      lastNote = n.id;
      return { ...n };
    }
    case "note_save": {
      const n = get();
      if (n.revision !== a.revision || n.deletedAt)
        throw new Error("Not başka bir kayıtla değişti.");
      Object.assign(n, {
        title: a.title,
        body: a.body,
        revision: n.revision + 1,
        updatedAt: now(),
      });
      return { revision: n.revision, updatedAt: n.updatedAt };
    }
    case "note_action": {
      const n = get();
      if (a.action === "trash") n.deletedAt = now();
      if (a.action === "restore") n.deletedAt = null;
      if (a.action === "purge") store.delete(id);
      if (lastNote === id && a.action !== "restore") lastNote = null;
      return undefined;
    }
    case "note_empty_trash": {
      const gone = [...store.values()].filter((n) => n.deletedAt);
      for (const n of gone) store.delete(n.id);
      return gone.length;
    }
    default:
      return 0;
  }
}
