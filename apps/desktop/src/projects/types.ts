/**
 * Proje altyapısının dilden bağımsız veri modeli (0.6C.11, K39–K43).
 *
 * Ortak kısım: kimlik, sürüm, dil, düzey, metinler, gereksinimler, ara hedefler, yardım,
 * kaynaklar ve değerlendirme raporu. Dile özgü kısım yalnız `evaluation` alanıdır; onu
 * yalnız o dilin değerlendiricisi okur (bugün yalnız `asm8086`). Yeni dil, kendi
 * değerlendiricisini `evaluate.ts` içindeki tabloya ekler; arayüz ve kayıt değişmez.
 */
import type { Source } from "../lessons/types.ts";

/**
 * `cpp` projeleri (0.7.5A) yalnız görev, yardım ve örnek çözüm sunar; serbest kod
 * çalıştırma güvenlik doğrulaması tamamlanana kadar otomatik değerlendirme yoktur.
 * `tsql` projelerinde (0.8.5) sorgu çalıştırılmaz; öğrenci sonucunu beklenen sonuçla kendisi
 * karşılaştırır. Beklenen sonuçlar `evaluation` içindedir (sql/tanim.ts).
 * `javascript` projeleri (0.9.5) yalıtılmış motorda kendiliğinden değerlendirilir (js/degerlendir.ts).
 * `python`, `c` ve `arduino` projeleri (0.9.8) gerçekten çalıştırılarak denetlenir (kosu/).
 */
export type ProjectLanguage =
  "asm8086" | "cpp" | "tsql" | "javascript" | "python" | "c" | "arduino";
export type ProjectLevel = "Kolay" | "Orta" | "Zor";

/** Katalogda duran hafif bilgi; içerik yalnız proje açılınca yüklenir. */
export interface ProjectMeta {
  id: string;
  /** İçerik sürümü: sınamalar veya başlangıç kodu anlamca değişince artar. */
  version: number;
  language: ProjectLanguage;
  level: ProjectLevel;
  course: { id: string; title: string };
  title: string;
  summary: string;
  /** Yol gösterici ön koşullar; erişimi kilitlemez. */
  prerequisites: LessonLink[];
}

export interface LessonLink {
  lessonId: string;
  title: string;
}

export interface Requirement {
  id: string;
  text: string;
}

export interface Milestone {
  title: string;
  text: string;
  /** Bu ara hedefi tamamlayan gereksinimler. */
  requirements: string[];
}

export interface TableSpec {
  head: string[];
  rows: string[][];
}

/** K42: yedi düzey sırayla açılır. Çözüm kendiliğinden gösterilmez. */
export interface ProjectHelp {
  hint: string;
  concept: string[];
  /** 3. düzey: ilgili dersler (`related`) ve kısa yönlendirme. */
  lessonsNote: string;
  algorithm: string[];
  pseudocode: string[];
  /** 6. düzey: tam örnek çözüm. */
  solution: string[];
  /** 7. düzey: örnek çözümün satır satır açıklaması (satır numarası 1'den). */
  explained: { line: number; text: string }[];
}

export interface ProjectContent {
  id: string;
  version: number;
  language: ProjectLanguage;
  /** Gerçek hayat senaryosu. */
  scenario: string;
  /** Problem tanımı. */
  problem: string[];
  goals: string[];
  io: { inputs: string[]; outputs: string[] };
  /** Bellek ve port yerleşimi (C++ projelerinde veri ve sınırlar tablosu). */
  layout: TableSpec;
  /** Yerleşim tablosunun başlığı; verilmezse "Bellek ve portlar". */
  layoutTitle?: string;
  /** Yaklaşık çalışma süresi: "60–90 dakika". */
  duration?: string;
  /** Sık yapılan hatalar ve nedenleri. */
  mistakes?: { wrong: string; why: string }[];
  /** C++: örnek çözümün güvenilir sabit örnek listesindeki adı. */
  sampleName?: string;
  /** İzin verilen değişiklikler (örneğin "Yalnız sayaç baytı ve AX değişebilir"). */
  allowed: string[];
  /** Bitiş koşulu. */
  finish: string;
  starter: string[];
  requirements: Requirement[];
  milestones: Milestone[];
  examples: { title: string; table: TableSpec }[];
  related: LessonLink[];
  help: ProjectHelp;
  sources: Source[];
  /** Dile özgü değerlendirme tanımı; yalnız ilgili değerlendirici okur. */
  evaluation: unknown;
}

// --- Değerlendirme raporu (worker → arayüz, ayrıca özet profilde saklanır) -----------

export type EvalMode = "syntax" | "examples" | "full";
export type EvalStatus =
  "passed" | "failed" | "error" | "cancelled" | "timeout" | "limit";

export interface Problem {
  line: number;
  severity: "error" | "warning" | "info";
  message: string;
  /** Açıklama eklendiyse derleyicinin özgün iletisi. */
  original?: string;
}

export interface CaseResult {
  id: string;
  title: string;
  group: string;
  hidden: boolean;
  passed: boolean;
  /** Başarısız gereksinimler ve senaryo diliyle neden. Gizli sınamada veri gösterilmez. */
  failures: { requirement: string; message: string }[];
  error: Problem | null;
  steps: number;
  /** Yalnız görünür sınamalarda: girişler ve son durumdan seçilmiş değerler. */
  shown?: { label: string; value: string }[];
  outputs?: { port: string; values: string[] }[];
  /** Yalnız görünür sınamalarda: eğitim modelinin son yazmaç ve bayrak değerleri. */
  state?: { label: string; value: string }[];
}

export interface EvalReport {
  runId: number;
  projectId: string;
  mode: EvalMode;
  status: EvalStatus;
  problems: Problem[];
  cases: CaseResult[];
  /** Gereksinim → geçti mi; sınanmayanlar listede yoktur. */
  requirements: { id: string; passed: boolean }[];
  passed: number;
  total: number;
  ms: number;
  message: string;
}

/** Profilde saklanan kısa özet (K41, en çok 16 KiB). */
export function summarize(r: EvalReport) {
  return {
    surum: 1,
    kip: r.mode,
    durum: r.status,
    gecen: r.passed,
    toplam: r.total,
    gereksinim: r.requirements,
    zaman: new Date().toISOString(),
  };
}
