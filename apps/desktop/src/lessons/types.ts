/**
 * Ders yapısı (0.6C.5). Dile bağlı değildir; içerik uygulamayla gelir ve çevrimdışı çalışır.
 * Kimlik (`id`) değişmez: profildeki ilerleme işaretleri bu kimliğe bağlıdır.
 */
export interface Section {
  heading: string;
  paragraphs: string[];
}

export interface Source {
  title: string;
  where: string;
  url: string;
}

/** Hazır örnek akışının bir adımı. Değerler ders için önceden hazırlanmıştır. */
export interface DemoStep {
  /** Vurgulanan satır (0 tabanlı); başlangıç durumu için null. */
  line: number | null;
  text: string;
  values: Record<string, number>;
}

interface ExerciseBase {
  id: string;
  level: "Kolay" | "Orta" | "Zor";
  title: string;
  prompt: string;
  code: string[];
  hints: string[];
  solution: string[];
}

export interface ChoiceExercise extends ExerciseBase {
  kind: "choice";
  questions: { id: string; label: string; options: string[]; answer: string }[];
}

export interface PredictExercise extends ExerciseBase {
  kind: "predict";
  registers: string[];
  answer: Record<string, number>;
}

export interface CompleteExercise extends ExerciseBase {
  kind: "complete";
  /** Kodda boş bırakılan satır. */
  blank: number;
  /** Kabul edilen yazımlar (büyük/küçük harf ve boşluk farkı yok sayılır). */
  accept: string[];
  /** Bilinen yanlışlara özel ipuçları. */
  mistakes: { answer: string; hint: string }[];
}

export type Exercise = ChoiceExercise | PredictExercise | CompleteExercise;

export interface Lesson {
  id: string;
  course: { id: string; title: string };
  title: string;
  summary: string;
  intro: Section[];
  details: Section[];
  demo: {
    code: string[];
    registers: string[];
    assumption: string;
    steps: DemoStep[];
  };
  exercises: Exercise[];
  sources: Source[];
}

/** Assembly satırını karşılaştırma için sadeleştirir: yorum, fazla boşluk ve harf farkı atılır. */
export function normalizeAsm(line: string): string {
  return line
    .split(";", 1)
    .join("")
    .trim()
    .toUpperCase()
    .replace(/\s*,\s*/g, ", ")
    .replace(/\s+/g, " ");
}
