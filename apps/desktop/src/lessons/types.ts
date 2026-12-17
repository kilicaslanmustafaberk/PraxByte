/**
 * Ders yapısı (0.6C.5, 0.6C.8). Dile bağlı değildir; içerik uygulamayla gelir ve çevrimdışı çalışır.
 * Kimlik (`id`) değişmez: profildeki ilerleme işaretleri ve yanlış örnekler bu kimliğe bağlıdır.
 */
import { check, hex4, type Init, mnemonic, read, run } from "./sim8086.ts";

export interface Section {
  heading: string;
  paragraphs: string[];
  /** Gösterim amaçlı kod; çalıştırılmaz. */
  code?: string[];
  table?: { head: string[]; rows: string[][] };
}

export interface Source {
  title: string;
  where: string;
  url: string;
}

export interface Term {
  tr: string;
  en: string;
  meaning: string;
}

export interface Mistake {
  mistake: string;
  why: string;
  fix: string;
}

/**
 * Hazır adım gösterimi. Değerler ders için önceden belirlenmiş koddan cevap denetleyicisiyle
 * hesaplanır; öğrencinin kodu çalıştırılmaz. `expect` yazarın elle izlediği son değerlerdir ve
 * kalite aracı ikisini karşılaştırır.
 */
export interface Demo {
  code: string[];
  init: Init;
  show: string[];
  format?: "dec" | "hex" | "bin";
  assumption: string;
  /** Başlangıç dahil her adım için bir açıklama (döngüde tekrar eden satırlar ayrı adımdır). */
  notes: string[];
  expect: Record<string, number>;
}

interface ExerciseBase {
  id: string;
  /** Bu örneği üreten tohum (seed); aynı tohum aynı soruyu verir. */
  seed: number;
  /** Kurgu ailesi: aynı beceriyi ölçen farklı problem yapısı. */
  family: string;
  level: "Kolay" | "Orta" | "Zor";
  title: string;
  prompt: string;
  code: string[];
  /** Başlangıç değerleri (gösterilir). */
  init?: Init;
  /** Yanlış yanıtlarda sırayla gösterilir; cevabı açıklamaz. */
  hints: string[];
  solution: string[];
  /** Gösterilen kod bilerek hatalı ya da NASM dışı (ör. "hatayı bul" soruları). */
  badCode?: boolean;
}

export interface ChoiceQuestion {
  id: string;
  label: string;
  options: string[];
  answer: string;
  /** Yanlış seçeneğin hangi kavram karışıklığına işaret ettiği. */
  why?: Partial<Record<string, string>>;
}

export interface ChoiceExercise extends ExerciseBase {
  kind: "choice";
  questions: ChoiceQuestion[];
}

/** dec: sayı (onluk ya da NASM yazımı); signed: eksi olabilir; flag: 0/1; hex/bin: o tabanda yazılmalı. */
export type FieldFormat = "dec" | "signed" | "flag" | "hex" | "bin";

export interface PredictField {
  key: string;
  label: string;
  answer: number;
  format?: FieldFormat;
}

export interface PredictExercise extends ExerciseBase {
  kind: "predict";
  fields: PredictField[];
  /** Sık yanlış düşünce: öğrencinin yanıtı bu değerlerle aynıysa ilgili açıklama gösterilir. */
  traps?: { values: Record<string, number | undefined>; message: string }[];
}

export interface WriteExercise extends ExerciseBase {
  kind: "write";
  /** Öğrencinin dolduracağı satırlar (0 tabanlı). */
  blanks: number[];
  /** İlk sınama gösterilen örnektir; diğerleri farklı başlangıç değerleridir. */
  tests: { init: Init; expect: Record<string, number>; code?: string[] }[];
  /** Örnek doğru çözüm (boş satırlar için); testler bunun kabul edildiğini denetler. */
  answer: string[];
  /** Bu soruda kullanılabilecek komutlar (henüz öğretilmeyen komut gerekmez). */
  allowed: string[];
  /** Yanlış yanıtta karıştırılan kavramı söyler; cevabı göstermez. */
  diagnose?: (lines: string[]) => string | null;
}

export type Exercise = ChoiceExercise | PredictExercise | WriteExercise;

/** Aynı beceriyi farklı verilerle soran üreteç. Sürüm değişirse eski tohumlar geçersiz sayılır. */
export interface ExerciseGenerator {
  id: string;
  version: number;
  families: string[];
  make: (seed: number) => Exercise;
}

/** Uygulamayla gelen ders içeriği. Başlık ve özet katalogdadır (catalog.ts). */
export interface LessonContent {
  id: string;
  /** Müfredattaki konu kimliği (egitim/mufredat). */
  topic: string;
  why: string;
  use: string;
  intro: Section[];
  details: Section[];
  terms: Term[];
  mistakes: Mistake[];
  realWorld: string[];
  demo?: Demo;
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

/** min ile max arasında (ikisi dahil) tam sayı. */
export const int = (r: () => number, min: number, max: number) =>
  min + Math.floor(r() * (max - min + 1));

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

export const shuffle = <T>(r: () => number, list: readonly T[]): T[] =>
  pickDistinct(r, list, list.length);

type Body =
  | Omit<ChoiceExercise, "id" | "seed" | "level" | "family">
  | Omit<PredictExercise, "id" | "seed" | "level" | "family">
  | Omit<WriteExercise, "id" | "seed" | "level" | "family">;

export interface Family {
  name: string;
  /** `first` yalnız tohum 0'da doğrudur: dersin sabit örneği. */
  make: (r: () => number, first: boolean) => Body;
}

/** Kurgu ailelerinden üreteç kurar. Tohum 0 ilk ailenin sabit örneğidir; diğer tohumlar aileleri sırayla dolaşır. */
export function generator(
  id: string,
  version: number,
  level: Exercise["level"],
  families: Family[],
): ExerciseGenerator {
  return {
    id,
    version,
    families: families.map((f) => f.name),
    make(seed) {
      const fam = families[seed % families.length] as Family;
      const body = fam.make(random(seed), seed === 0);
      // Rastgele veride doğru cevapla çakışan "sık yanlış" kaydı atılır.
      if (body.kind === "predict" && body.traps)
        body.traps = body.traps.filter((t) =>
          body.fields.some(
            (f) => f.key in t.values && t.values[f.key] !== f.answer,
          ),
        );
      return { ...body, id, seed, level, family: fam.name } as Exercise;
    },
  };
}

/** "Yeni örnek": öncekinden farklı kod veya kurgu veren bir tohum seçer (mümkünse). */
export function nextSeed(
  gen: ExerciseGenerator,
  current: number,
  draw: () => number,
): number {
  const key = (e: Exercise) => `${e.family}|${e.code.join("\n")}|${e.prompt}`;
  const before = key(gen.make(current));
  let seed = current;
  for (let k = 0; k < 20; k++) {
    seed = Math.floor(draw() * 4294967295) + 1;
    if (key(gen.make(seed)) !== before) return seed;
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

/** Yanıt alanını okur: onluk, işaretli onluk, NASM onaltılık (0x1F, 1Fh) ve ikilik (0b101, 101b). */
export function parseAnswer(
  text: string,
  format: FieldFormat = "dec",
): number | null {
  const t = text.trim().replace(/\s+/g, "");
  if (t === "") return null;
  if (format === "flag") return t === "0" || t === "1" ? Number(t) : null;
  if (format === "hex") {
    const m = /^(?:0x([0-9a-f]+)|([0-9a-f]+)h|([0-9a-f]+))$/i.exec(t);
    return m ? Number.parseInt(m[1] ?? m[2] ?? m[3] ?? "", 16) : null;
  }
  if (format === "bin") {
    const b = t.replace(/_/g, "");
    const m = /^(?:0b([01]+)|([01]+)b|([01]+))$/i.exec(b);
    return m ? Number.parseInt(m[1] ?? m[2] ?? m[3] ?? "", 2) : null;
  }
  const neg = t.startsWith("-");
  const body = neg ? t.slice(1) : t;
  let v: number | null = null;
  if (/^0x[0-9a-f]+$/i.test(body)) v = Number.parseInt(body.slice(2), 16);
  else if (/^[0-9][0-9a-f]*h$/i.test(body))
    v = Number.parseInt(body.slice(0, -1), 16);
  else if (/^0b[01]+$/i.test(body)) v = Number.parseInt(body.slice(2), 2);
  else if (/^[01]+b$/i.test(body)) v = Number.parseInt(body.slice(0, -1), 2);
  else if (/^\d+$/.test(body)) v = Number(body);
  if (v === null) return null;
  if (neg && format !== "signed") return null;
  return neg ? -v : v;
}

const FORMAT_NOTICE: Record<FieldFormat, (label: string) => string> = {
  flag: (l) => `${l} için 0 ya da 1 yaz.`,
  hex: (l) => `${l} için onaltılık bir sayı yaz (ör. 3F, 3Fh ya da 0x3F).`,
  bin: (l) =>
    `${l} için yalnız 0 ve 1 rakamlarıyla ikilik bir sayı yaz (ör. 0101_1010).`,
  signed: (l) => `${l} için bir tam sayı yaz (eksi olabilir).`,
  dec: (l) =>
    `${l} için bir sayı yaz (onluk; onaltılık için 1Fh ya da 0x1F, ikilik için 101b).`,
};

/** Doğru cevabı alanın istediği biçimde metne çevirir (testler ve çözüm gösterimi için). */
export function answerText(f: PredictField): string {
  if (f.format === "hex") return `${f.answer.toString(16).toUpperCase()}h`;
  if (f.format === "bin") return f.answer.toString(2);
  return String(f.answer);
}

export type Verdict = { status: "ok" | "notice" | "wrong"; message: string };

/** Seçmeli soru denetimi. */
export function checkChoice(
  ex: ChoiceExercise,
  picked: Record<string, string>,
): Verdict {
  if (ex.questions.some((q) => !picked[q.id]))
    return { status: "notice", message: "Önce her soruda bir seçim yap." };
  const wrong = ex.questions.filter((q) => picked[q.id] !== q.answer);
  if (!wrong.length) return { status: "ok", message: "Doğru!" };
  const why = wrong
    .map((q) => q.why?.[picked[q.id] ?? ""])
    .filter((x): x is string => !!x);
  return {
    status: "wrong",
    message: why.length
      ? why.join(" ")
      : `${wrong.map((q) => q.label).join(", ")} yanıtını yeniden düşün.`,
  };
}

/** Tahmin sorusu denetimi. Yanlışta yalnız hangi alanın yanlış olduğu ve olası kavram karışıklığı söylenir. */
export function checkPredict(
  ex: PredictExercise,
  given: Record<string, string>,
): Verdict {
  const values: Record<string, number> = {};
  for (const f of ex.fields) {
    const v = parseAnswer(given[f.key] ?? "", f.format);
    if (v === null)
      return {
        status: "notice",
        message: FORMAT_NOTICE[f.format ?? "dec"](f.label),
      };
    if (f.format !== "signed" && f.format !== "flag" && v > 65535)
      return {
        status: "notice",
        message: `${f.label}: 16 bitlik bir değer en çok 65535 olabilir.`,
      };
    values[f.key] = v;
  }
  const wrong = ex.fields.filter((f) => values[f.key] !== f.answer);
  if (!wrong.length)
    return { status: "ok", message: "Doğru! Değerleri doğru izledin." };
  const trap = ex.traps?.find((t) =>
    Object.entries(t.values).every(([k, v]) => values[k] === v),
  );
  return {
    status: "wrong",
    message: `${trap ? `${trap.message} ` : ""}Yeniden bakman gereken: ${wrong.map((f) => f.label).join(", ")}.`,
  };
}

/** Durum anahtarının okunur adı: `w:0x200` → "sözcük [0200h]". */
export function keyLabel(k: string): string {
  const io = /^(o|on):(?:0x)?([0-9a-f]+)h?$/i.exec(k);
  if (io)
    return io[1]?.toLowerCase() === "on"
      ? `port ${io[2]?.toUpperCase()}h yazma sayısı`
      : `port ${io[2]?.toUpperCase()}h çıkışı`;
  const m = /^([bw]):(?:0x)?([0-9a-f]+)$/i.exec(k);
  if (!m) return k;
  const off = Number.parseInt(m[2] ?? "0", k.includes("0x") ? 16 : 10);
  return `${m[1]?.toLowerCase() === "b" ? "bayt" : "sözcük"} [${hex4(off)}]`;
}

/** Yazma sorusu denetimi: satırlar metin olarak okunur ve her sınama durumunda değerlendirilir. */
export function checkWrite(ex: WriteExercise, inputs: string[]): Verdict {
  if (inputs.every((l) => l.trim() === ""))
    return { status: "notice", message: "Boş satıra bir komut yaz." };
  const fill = (code: string[]) =>
    code.map((l, i) => {
      const k = ex.blanks.indexOf(i);
      return k >= 0 ? (inputs[k] ?? "") : l;
    });
  const program = fill(ex.code);
  const err = check(program);
  if (err?.kind === "syntax")
    return { status: "notice", message: `Komut okunamadı: ${err.message}` };
  if (err) return { status: "wrong", message: err.message };
  for (const l of inputs) {
    const m = mnemonic(l);
    if (m && !ex.allowed.includes(m))
      return {
        status: "notice",
        message: `Bu soru ${m} gerektirmiyor. Kullanabileceğin komutlar: ${ex.allowed.join(", ")}.`,
      };
  }
  const fails: string[] = [];
  let firstOk = true;
  for (const [n, t] of ex.tests.entries()) {
    const r = run(t.code ? fill(t.code) : program, t.init, { trace: false });
    if (r.error) {
      // Çalışma hatasında (ör. adım sınırı) önce sorunun kavram iletisine bakılır.
      const hint = ex.diagnose?.(inputs);
      return { status: "wrong", message: hint ?? r.error.message };
    }
    const bad = Object.entries(t.expect)
      .filter(([k, v]) => read(r.state, k) !== v)
      .map(([k]) => k);
    if (bad.length) {
      if (n === 0) firstOk = false;
      fails.push(...bad);
    }
  }
  if (!fails.length)
    return {
      status: "ok",
      message: "Doğru! Sonuç denenen başlangıç değerlerinde tutuyor.",
    };
  const hint = ex.diagnose?.(inputs);
  if (hint) return { status: "wrong", message: hint };
  if (firstOk)
    return {
      status: "wrong",
      message:
        "Gösterilen örnekte sonuç doğru, ama başka başlangıç değerlerinde tutmuyor. Değeri sabit sayı olarak mı yazdın, yoksa korunması gereken bir yazmacı mı değiştirdin?",
    };
  return {
    status: "wrong",
    message: `Sonuç beklenenden farklı. Yeniden bakman gereken: ${[...new Set(fails)].map(keyLabel).join(", ")}.`,
  };
}

/** Dersin hazır örneği için adım değerleri (başlangıç dahil). */
export function demoSteps(d: Demo) {
  const r = run(d.code, d.init);
  const init = run([], d.init).state;
  return {
    error: r.error,
    steps: [
      { line: null as number | null, values: d.show.map((k) => read(init, k)) },
      ...r.trace.map((t) => ({
        line: t.line as number | null,
        values: d.show.map((k) => read(t.state, k)),
      })),
    ],
    final: r.state,
  };
}
