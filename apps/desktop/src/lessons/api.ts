import { IN_TAURI } from "../app/platform";
import type { SessionKey } from "../profile/api";

/** Ders ilerleme işaretleri (0.6C.5). Rust aktif profil ve oturum anahtarını doğrular. */
export interface LessonProgress {
  completed: boolean;
  review: boolean;
}

// Tarayıcı önizlemesi için yalnız bu sayfanın belleğinde duran taklit.
const mock = new Map<string, LessonProgress>();

export async function getProgress(
  session: SessionKey,
  lessonId: string,
): Promise<LessonProgress> {
  if (!IN_TAURI)
    return mock.get(lessonId) ?? { completed: false, review: false };
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<LessonProgress>("lesson_progress", { session, lessonId });
}

export async function markProgress(
  session: SessionKey,
  lessonId: string,
  p: LessonProgress,
): Promise<LessonProgress> {
  if (!IN_TAURI) {
    mock.set(lessonId, { ...p });
    return { ...p };
  }
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<LessonProgress>("lesson_mark", { session, lessonId, ...p });
}
