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

/** Yanlış yapılan örnek: soru kimliği, tohum ve üreteç sürümü (0.6C.6). */
export interface ReviewItem {
  exerciseId: string;
  seed: number;
  generator: number;
}

const reviewMock = new Map<string, ReviewItem>();

export async function listReview(
  session: SessionKey,
  lessonId: string,
): Promise<ReviewItem[]> {
  if (!IN_TAURI) return [...reviewMock.values()];
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<ReviewItem[]>("exercise_review_list", { session, lessonId });
}

/** `seed` null ise kayıt silinir (örnek doğru çözüldü). */
export async function markReview(
  session: SessionKey,
  lessonId: string,
  exerciseId: string,
  seed: number | null,
  generator: number,
): Promise<void> {
  if (!IN_TAURI) {
    if (seed === null) reviewMock.delete(exerciseId);
    else reviewMock.set(exerciseId, { exerciseId, seed, generator });
    return;
  }
  const { invoke } = await import("@tauri-apps/api/core");
  await invoke("exercise_review_mark", {
    session,
    lessonId,
    exerciseId,
    seed,
    generator,
  });
}
