import type { SessionKey } from "../profile/api";

/** Ders işaretleri (0.6C.5). Rust aktif profil ve oturum anahtarını doğrular. */
export interface LessonProgress {
  completed: boolean;
  review: boolean;
}

export async function markProgress(
  session: SessionKey,
  lessonId: string,
  p: LessonProgress,
): Promise<LessonProgress> {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<LessonProgress>("lesson_mark", { session, lessonId, ...p });
}
