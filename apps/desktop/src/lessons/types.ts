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
  /** Bu örneği üreten tohum (seed); aynı tohum aynı soruyu verir. */
  seed: number;
  level: "Kolay" | "Orta" | "Zor";
  title: string;
  prompt: string;
  code: string[];
  /** Yanlış yanıtlarda sırayla gösterilir; cevabı açıklamaz. */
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
  /** İstenen işlem: `src` yazmacındaki `value` değeri `dest` yazmacına kopyalanır. */
  expect: { dest: string; src: string; value: number };
}

export type Exercise = ChoiceExercise | PredictExercise | CompleteExercise;

/** Aynı beceriyi farklı verilerle soran üreteç. Sürüm değişirse eski tohumlar geçersiz sayılır. */
export interface ExerciseGenerator {
  id: string;
  version: number;
  make: (seed: number) => Exercise;
}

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
  exercises: ExerciseGenerator[];
  sources: Source[];
}

/** Tekrarlanabilir sayı üreteci (mulberry32). Aynı tohum aynı diziyi verir. */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = <T>(r: () => number, list: readonly T[]): T =>
  list[Math.floor(r() * list.length)] as T;

/** Listeden birbirinden farklı `n` öğe seçer. */
export function pickDistinct<T>(
  r: () => number,
  list: readonly T[],
  n: number,
): T[] {
  const rest = [...list];
  const out: T[] = [];
  while (out.length < n && rest.length)
    out.push(rest.splice(Math.floor(r() * rest.length), 1)[0] as T);
  return out;
}

/** "Yeni örnek": öncekinden farklı kod veren bir tohum seçer (mümkünse). */
export function nextSeed(
  gen: ExerciseGenerator,
  current: number,
  draw: () => number,
): number {
  const before = gen.make(current).code.join("\n");
  let seed = current;
  for (let k = 0; k < 20; k++) {
    seed = Math.floor(draw() * 4294967295) + 1;
    if (gen.make(seed).code.join("\n") !== before) return seed;
  }
  return seed;
}

/** Assembly satırını karşılaştırma için sadeleştirir: yorum, fazla boşluk ve harf farkı atılır. */
export function normalizeAsm(line: string): string {
  return line
    .replace(/[\r\n]+/g, " ")
    .split(";", 1)
    .join("")
    .trim()
    .toUpperCase()
    .replace(/\s*,\s*/g, ", ")
    .replace(/\s+/g, " ");
}

export const REGISTERS = ["AX", "BX", "CX", "DX"] as const;

type Operand =
  | { kind: "reg"; name: string }
  | { kind: "imm"; value: number }
  | { kind: "byte"; name: string }
  | { kind: "bad" };

function operand(text: string): Operand {
  if (/^[A-D]X$/.test(text)) return { kind: "reg", name: text };
  if (/^[A-D][HL]$/.test(text)) return { kind: "byte", name: text };
  if (/^\d{1,5}$/.test(text)) return { kind: "imm", value: Number(text) };
  if (/^\d[0-9A-F]{0,4}H$/.test(text))
    return { kind: "imm", value: Number.parseInt(text.slice(0, -1), 16) };
  return { kind: "bad" };
}

/** Yalnız "MOV hedef, kaynak" satırlarını izler; derste ve testte kullanılır. Kod çalıştırmaz. */
export function traceMov(lines: string[], start: Record<string, number>) {
  const r = { ...start };
  for (const raw of lines) {
    const m = /^MOV ([A-Z0-9]+), ([A-Z0-9]+)$/.exec(normalizeAsm(raw));
    if (!m) continue;
    const d = operand(m[1] ?? "");
    const s = operand(m[2] ?? "");
    if (d.kind !== "reg") continue;
    if (s.kind === "imm") r[d.name] = s.value;
    if (s.kind === "reg") r[d.name] = r[s.name] ?? 0;
  }
  return r;
}

export type MovCheck =
  | "ok"
  | "empty"
  | "invalid"
  | "not-mov"
  | "byte"
  | "reversed"
  | "constant"
  | "wrong";

/**
 * Kod tamamlama denetimi. Girdi yalnız metin olarak okunur; hiçbir zaman çalıştırılmaz.
 * Doğru sonuç veren sabit sayı, görev yazmaçtan kopyalama istediği için kabul edilmez.
 */
export function checkMov(
  input: string,
  expect: CompleteExercise["expect"],
): MovCheck {
  const line = normalizeAsm(input);
  if (line === "") return "empty";
  const m = /^([A-Z]+) ([A-Z0-9]+), ([A-Z0-9]+)$/.exec(line);
  if (!m)
    return /^[A-Z]+\b/.test(line) && !line.startsWith("MOV")
      ? "not-mov"
      : "invalid";
  if (m[1] !== "MOV") return "not-mov";
  const d = operand(m[2] ?? "");
  const s = operand(m[3] ?? "");
  if (d.kind === "bad" || s.kind === "bad") return "invalid";
  if (d.kind === "byte" || s.kind === "byte") return "byte";
  if (d.kind !== "reg") return "invalid";
  if (s.kind === "imm")
    return d.name === expect.dest && s.value === expect.value
      ? "constant"
      : "wrong";
  if (d.name === expect.dest && s.name === expect.src) return "ok";
  if (d.name === expect.src && s.name === expect.dest) return "reversed";
  return "wrong";
}

export const MOV_MESSAGES: Record<Exclude<MovCheck, "ok" | "wrong">, string> = {
  empty: "Satır boş. Bir MOV komutu yaz.",
  invalid:
    "Komut okunamadı. Biçim: MOV hedef, kaynak. Yazmaç adlarını AX, BX, CX, DX gibi yaz.",
  "not-mov": "Bu soruda MOV komutu isteniyor.",
  byte: "Bu soruda 16 bitlik yazmaçlar (AX, BX, CX, DX) kullanılıyor; AL, AH gibi 8 bitlik yarılar değil.",
  reversed:
    "Hedef ve kaynak yer değiştirmiş. Değeri alan yazmaç virgülün solunda, değeri veren sağında olmalı.",
  constant:
    "Sonuç sayısal olarak aynı olur, ama görev değeri yazmaçtan kopyalamak. Sabit sayı yazarsan hedef değiştiğinde iki satırı da düzeltmen gerekir.",
};
