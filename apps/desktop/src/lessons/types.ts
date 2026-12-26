import type { Sahne } from "../devre/sahneler.ts";
import { cev } from "../dil/index.ts";
import type { Adim } from "../gitdepo/depo.ts";
/**
 * Ders yapısı (0.6C.5, 0.6C.8). Dile bağlı değildir; içerik uygulamayla gelir ve çevrimdışı çalışır.
 * Kimlik (`id`) değişmez: profildeki ilerleme işaretleri ve yanlış örnekler bu kimliğe bağlıdır.
 */
import { esdegerMi, yakinYanit } from "./esdeger.ts";
import { check, hex4, type Init, mnemonic, read, run } from "./sim8086.ts";
import type { Betik } from "./tsql/genis.ts";
import type { Deger, SonucTablosu, Sorgu, Tablo } from "./tsql/tablo.ts";

/**
 * Gerçek tarayıcıda ölçülen değer (0.9.5): seçici, özellik ve beklenen. Özellik; `g`, `h`, `x`, `y` (kutu),
 * `say` (öğe sayısı), `metin` ya da CSS özelliğinin adıdır. Sayfa genişliği verilmezse 600 pikseldir.
 */
export type WebDenetimi = [
  secici: string,
  ozellik: string,
  beklenen: string | number,
  genislik?: number,
];

export interface Section {
  heading: string;
  /** Çeviride bölümün Türkçe başlığı; son okunan yer bununla saklanır, dil değişince kaybolmaz. */
  asil?: string;
  paragraphs: string[];
  /** Gösterim amaçlı kod; çalıştırılmaz. */
  code?: string[];
  table?: { head: string[]; rows: string[][] };
  /** C++ örneği için klavyeden verilen girdi (her öğe bir satır). */
  input?: string[];
  /** Tam programın beklenen çıktısı. Kalite aracı derleyici varsa programı derleyip bununla karşılaştırır. */
  output?: string[];
  /**
   * Bu bölümdeki kodun adım adım izlemesi (0.9.0). Kod ve girdi yeniden yazılmaz, bölümünkiler
   * kullanılır; doğrulama aracı `trace` ile aynı denetimi yapar.
   */
  izleme?: Omit<Trace, "code" | "input">;
  /** Kod bilerek derlenmeyen bir örnektir (ör. hata gösterimi); kalite aracı derlemenin başarısız olduğunu denetler. */
  /** true ya da derleyici iletisinden beklenen parça. */ compileError?:
    | boolean
    | string;
  /** JavaScript örneği (0.9.5): başlangıç sayfası, denetimde uygulanacak olaylar ve not. */
  js?: {
    html?: string;
    /** Denetimde sırayla uygulanır: "tikla #ekle", "yaz #ad=Ada", "tus #ad=Enter". */
    olaylar?: string[];
    /** Program bilerek hatayla biter; hata iletisinde geçen metin. */
    hata?: string;
    not?: string;
  };
  /** HTML ve CSS örneği (0.9.5): canlı önizlemesi olan sayfa ve tarayıcıda ölçülecek değerler. */
  web?: {
    html: string;
    css?: string;
    js?: string;
    /** İlk açılan kod sekmesi. */
    ac?: "html" | "css" | "js";
    /** Telefon, tablet ve masaüstü genişliği seçilebilir. */
    genis?: boolean;
    not?: string;
    /** Ölçümden önce uygulanan olaylar: "tikla #ekle". */
    olaylar?: string[];
    denetim: WebDenetimi[];
  };
  /** Git örneği (0.9.6): sanal depoda sırayla çalışan komutlar. `once` ekranda yalnız hazır durum olarak görünür. */
  git?: { komutlar: Adim[]; once?: Adim[]; not?: string };
  /** Python örneği: gerçek Python ile kaydedilmiş adımların kimliği ve beklenen hata (python/iz.json). */
  py?: { iz: string; hata?: string; not?: string };
  /** C örneği (0.9.7): `tuzak` programın bilerek durduğu neden ve satır, `uyari` beklenen derleyici uyarısından bir parça. */
  c?: { tuzak?: [neden: string, satir: number]; uyari?: string; not?: string };
  /** Elektronik örneği (0.9.7): hazır devre; Arduino taslağıysa denetimin süresi, olayları ve beklenen bacak durumları. */
  devre?: {
    sahne: string;
    arduino?: Pick<NonNullable<Sahne["dene"]>, "sure" | "olaylar" | "bacak">;
  };
  /** T-SQL dersi: tablo görünümü, sorgu ve beklenen sonucu, iki tablo arasındaki ilişki (0.8.0A). */
  sql?: {
    tablolar?: Tablo[];
    /** Sütun türlerini ve NULL iznini de göster. */
    turler?: boolean;
    sorgu?: Sorgu;
    iliski?: { cocuk: Tablo; fk: string; ana: Tablo };
    /** Çok tablolu sorgu ya da komut; metni ve son durumu gösterilir (0.8.1). */
    betik?: Betik;
  };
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

/**
 * C++ satır izleme tablosu (0.7.1). Değerler yazar tarafından hazırlanır; uygulama kodu çalıştırmaz.
 * Kalite aracı derleyici bulursa programı derler, her adımda değişkenleri ve sondaki çıktıyı karşılaştırır.
 */
export interface TraceStep {
  /** Az önce çalışan satır (0 tabanlı); null başlangıç durumudur. */
  line: number | null;
  /** Bu adımdan sonra kapsamdaki değişkenlerin değeri; tanımlanmamışsa yazılmaz. */
  vars: Record<string, string>;
  /** Bu adıma kadar oluşan ekran çıktısı. */
  out: string[];
  note: string;
}

export interface Trace {
  code: string[];
  input?: string[];
  vars: string[];
  steps: TraceStep[];
  assumption?: string;
}

export interface Denetim {
  /** Koddan önce çalıştırılacak hazırlık (ör. CREATE TABLE). */
  kur?: string[];
  /** Komutlardan sonra tabloların satırları. */
  tablolar?: Record<string, Deger[][]>;
  /** PRINT iletileri. */
  iletiler?: string[];
  /** Beklenen kısıt hatası; null, komutun kabul edildiğini söyler. */
  hata?: "CHECK" | "UNIQUE" | "NOT NULL" | "FOREIGN KEY" | null;
  /** Satır işaretleme sorusunda, işaretlenen tablonun sorgudaki anahtarı (ör. u.UrunId). */
  satirPk?: string;
  /** Seçenekler veri değiştirir; `sonuc` bu tablonun son hâlidir. */
  sonHal?: string;
  /** Yalnız gerçek SQL Server'da denenebilir. */
  yalnizSunucu?: boolean;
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
  /** C++: bilerek hatalı kod derleme hatası vermeli (kalite aracı derleyiciyle denetler). */
  compileError?: boolean;
  /** C++: program çalışırken klavyeden girilen satırlar. */
  input?: string[];
  /** T-SQL: sorunun dayandığı tablo; sorudan önce gösterilir. */
  tablo?: Tablo;
  /** T-SQL: birden çok tabloya dayanan soruda bütün tablolar (`tablo` yerine). */
  tablolar?: Tablo[];
  /** T-SQL: istenen sonuç; öğrenci bu sonucu veren sorguyu bulur. */
  sonuc?: SonucTablosu;
  /** HTML ve CSS sorusunun sayfası ve tarayıcıda ölçülecek sonuç. Yalnız denetim aracı okur. */
  web?: {
    html: string;
    css: string;
    /** Boşluk doldurmada tamamlanan kodun dili. */
    alan?: "html" | "css";
    denetim: WebDenetimi[];
  };
  /** Git sorusunun betiği; denetim aracı gerçek Git ile de çalıştırır. */
  git?: { once: Adim[]; komutlar: Adim[] };
  /** T-SQL: gösterilen kod çalışınca beklenen durum. Yalnız bağımsız denetim aracı okur. */
  denetim?: Denetim;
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

/** dec: sayı (onluk ya da NASM yazımı); signed: eksi olabilir; flag: 0/1; hex/bin: o tabanda yazılmalı; real: ondalıklı sayı. */
export type FieldFormat = "dec" | "signed" | "flag" | "hex" | "bin" | "real";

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

/** Çıktı tahmini (C++): öğrenci programın ekrana yazacağı satırları yazar. */
export interface OutputExercise extends ExerciseBase {
  kind: "output";
  expected: string[];
  /** Sık yanlış çıktı ve nedeni. */
  traps?: { output: string[]; message: string }[];
}

/**
 * Eksik kodu tamamlama (C++). Koddaki her `___` bir boşluktur. Yanıt derlenmez; bilinen doğru
 * yazımlarla (boşluk farkı gözetmeden) karşılaştırılır. Kalite aracı her kabul edilen yazımı
 * derleyip `expected` çıktısını verdiğini denetler.
 */
export interface FillExercise extends ExerciseBase {
  kind: "fill";
  accept: string[][];
  /** Örnek doğru çözüm (her boşluk için ilk kabul edilen yazım). */
  answer: string[];
  expected?: string[];
  traps?: { blank: number; values: string[]; message: string }[];
  /** T-SQL yazımı: anahtar sözcük ve adlarda büyük-küçük harf farkı sayılmaz. */
  sql?: boolean;
}

/** T-SQL: sorgunun döndüreceği satırları tabloda işaretleme (0.8.0A). */
export interface RowsExercise extends ExerciseBase {
  kind: "rows";
  tablo: Tablo;
  /** Dönen kaynak satırlar (0 tabanlı, artan). Boşsa hiçbir satır dönmez. */
  answer: number[];
  /** Koşulu "bilinmiyor" olan satırlar; yanlış seçilirse NULL kuralı hatırlatılır. */
  unknown: number[];
}

export type Exercise =
  | ChoiceExercise
  | PredictExercise
  | WriteExercise
  | OutputExercise
  | FillExercise
  | RowsExercise;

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
  /** C++ satır izleme tablosu. */
  trace?: Trace;
  /** T-SQL: adım adım gösterilen sorgu. */
  sahne?: Sorgu;
  /** T-SQL: birden çok tabloyu, gruplamayı ya da veri değişikliğini adım adım gösteren sahne. */
  betik?: Betik;
  exercises: ExerciseGenerator[];
  /** Gerçek derleyici gerektirdiği için laboratuvar aşamasına bırakılan uygulamalar. */
  labLater?: string[];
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
  | Omit<WriteExercise, "id" | "seed" | "level" | "family">
  | Omit<OutputExercise, "id" | "seed" | "level" | "family">
  | Omit<FillExercise, "id" | "seed" | "level" | "family">
  | Omit<RowsExercise, "id" | "seed" | "level" | "family">;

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

/** "Soruyu değiştir": öncekinden farklı kod veya kurgu veren bir tohum seçer (mümkünse). */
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
  if (format === "real") {
    const m = /^-?\d+(?:[.,]\d+)?$/.exec(t);
    return m ? Number(t.replace(",", ".")) : null;
  }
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
  flag: (l) => cev("{0} için 0 ya da 1 yaz.", l),
  hex: (l) =>
    cev("{0} için onaltılık bir sayı yaz (ör. 3F, 3Fh ya da 0x3F).", l),
  bin: (l) =>
    cev(
      "{0} için yalnız 0 ve 1 rakamlarıyla ikilik bir sayı yaz (ör. 0101_1010).",
      l,
    ),
  signed: (l) => cev("{0} için bir tam sayı yaz (eksi olabilir).", l),
  real: (l) =>
    cev(
      "{0} için bir sayı yaz; ondalık ayırıcı olarak nokta ya da virgül kullanabilirsin (ör. 2.5).",
      l,
    ),
  dec: (l) =>
    cev(
      "{0} için bir sayı yaz (onluk; onaltılık için 1Fh ya da 0x1F, ikilik için 101b).",
      l,
    ),
};

/** Doğru cevabı alanın istediği biçimde metne çevirir (testler ve çözüm gösterimi için). */
export function answerText(f: PredictField): string {
  if (f.format === "real") return String(f.answer);
  if (f.format === "hex") return `${f.answer.toString(16).toUpperCase()}h`;
  if (f.format === "bin") return f.answer.toString(2);
  return String(f.answer);
}

export type Verdict = {
  status: "ok" | "notice" | "wrong";
  message: string;
  /** Yazım tanınmadı; yanlış olduğu kanıtlanmış değildir (0.9.5, yalnız eksik kod sorusu). */
  taninmadi?: boolean;
};

/** Seçmeli soru denetimi. */
export function checkChoice(
  ex: ChoiceExercise,
  picked: Record<string, string>,
): Verdict {
  if (ex.questions.some((q) => !picked[q.id]))
    return { status: "notice", message: cev("Önce her soruda bir seçim yap.") };
  const wrong = ex.questions.filter((q) => picked[q.id] !== q.answer);
  if (!wrong.length) return { status: "ok", message: cev("Doğru!") };
  const why = wrong
    .map((q) => q.why?.[picked[q.id] ?? ""])
    .filter((x): x is string => !!x);
  return {
    status: "wrong",
    message: why.length
      ? why.join(" ")
      : cev(
          "{0} yanıtını yeniden düşün.",
          wrong.map((q) => q.label).join(", "),
        ),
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
    if (
      f.format !== "signed" &&
      f.format !== "flag" &&
      f.format !== "real" &&
      v > 65535
    )
      return {
        status: "notice",
        message: cev(
          "{0}: 16 bitlik bir değer en çok 65535 olabilir.",
          f.label,
        ),
      };
    values[f.key] = v;
  }
  const same = (f: PredictField) =>
    f.format === "real"
      ? Math.abs((values[f.key] ?? Number.NaN) - f.answer) < 1e-9
      : values[f.key] === f.answer;
  const wrong = ex.fields.filter((f) => !same(f));
  if (!wrong.length)
    return { status: "ok", message: cev("Doğru! Değerleri doğru izledin.") };
  const trap = ex.traps?.find((t) =>
    Object.entries(t.values).every(([k, v]) => values[k] === v),
  );
  return {
    status: "wrong",
    message: `${trap ? `${trap.message} ` : ""}Yeniden bakman gereken: ${wrong.map((f) => f.label).join(", ")}.`,
  };
}

/** Çıktı metnini satırlara böler; satır sonundaki görünmez boşluklar ve sondaki boş satırlar atılır. */
export function outputLines(text: string | string[]): string[] {
  const lines = (Array.isArray(text) ? text.join("\n") : text)
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/, ""));
  while (lines.length && lines.at(-1) === "") lines.pop();
  return lines;
}

/** Çıktı tahmini denetimi. Yanlışta ilk farklı satır ve olası kavram karışıklığı söylenir. */
export function checkOutput(ex: OutputExercise, text: string): Verdict {
  const given = outputLines(text);
  if (!given.length)
    return {
      status: "notice",
      message: cev(
        "Programın ekrana yazacağı satırları yaz. Hiç çıktı yoksa bunu çözümden kontrol et.",
      ),
    };
  const want = outputLines(ex.expected);
  const key = (l: string[]) => l.join("\n");
  if (key(given) === key(want))
    return {
      status: "ok",
      message: cev("Doğru! Çıktıyı satır satır doğru izledin."),
    };
  const trap = ex.traps?.find((t) => key(outputLines(t.output)) === key(given));
  if (trap) return { status: "wrong", message: trap.message };
  const squash = (l: string[]) => l.join("").replace(/\s+/g, "");
  if (squash(given) === squash(want))
    return {
      status: "wrong",
      message:
        cev("Karakterler doğru, ama boşluk ya da satır sonu farklı. ") +
        (/\bcout\b/.test((ex.code ?? []).join("\n"))
          ? cev(
              "cout yalnız senin yazdığın boşlukları basar; yeni satıra yalnız \\n ya da std::endl geçirir.",
            )
          : cev(
              "console.log virgülle ayrılan değerlerin arasına bir boşluk koyar ve her çağrıdan sonra yeni satıra geçer.",
            )),
    };
  if (given.length !== want.length)
    return {
      status: "wrong",
      message: cev(
        "Satır sayısı farklı: sen {0}, program {1} satır yazar. Hangi komutların yeni satıra geçirdiğine bak.",
        given.length,
        want.length,
      ),
    };
  const i = want.findIndex((l, n) => l !== given[n]);
  return {
    status: "wrong",
    message: cev(
      "{0}. satır farklı. O satırı oluşturan ifadeyi yeniden hesapla.",
      i + 1,
    ),
  };
}

/**
 * Doldurulan kodu karşılaştırma için sadeleştirir: tırnak içi aynen kalır; dışarıda boşluklar,
 * yalnız iki ad ya da sayı arasındaysa tek boşluk olarak korunur.
 */
export function normalizeCode(text: string): string {
  let out = "";
  let quote: string | null = null;
  let pendingSpace = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i] as string;
    if (quote) {
      out += c;
      if (c === "\\" && i + 1 < text.length) out += text[++i];
      else if (c === quote) quote = null;
      continue;
    }
    if (/\s/.test(c)) {
      pendingSpace = true;
      continue;
    }
    if (
      pendingSpace &&
      ((/\w/.test(c) && /\w$/.test(out)) ||
        /^(?:\+\+|--|->|::|<<|>>|[+*/%&|^=!<>-]=|<>|&&|\|\||\/[*/])$/.test(
          out.slice(-1) + c,
        ))
    )
      out += " ";
    pendingSpace = false;
    if (c === '"' || c === "'") quote = c;
    out += c;
  }
  return out;
}

const TIRNAK = /('(?:[^']|'')*')/;
const tirnakDisi = (text: string, f: (p: string) => string) =>
  text
    .split(TIRNAK)
    .map((p, i) => (i % 2 ? p : f(p)))
    .join("");

/** T-SQL parçasını sadeleştirir: tırnak dışında harf farkı, köşeli parantez ve sondaki ; sayılmaz. */
export const normalizeSql = (text: string): string =>
  normalizeCode(
    tirnakDisi(text.trim().replace(/;$/, ""), (p) =>
      p.replace(/\[([a-z_]\w*)\]/gi, (s, ad) =>
        /^(NULL|AND|OR|NOT|IS|SELECT|DISTINCT|AS|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|ORDER|BY|ASC|DESC|TOP|ON|IN|LIKE|BETWEEN|GROUP|SET)$/i.test(
          ad,
        )
          ? s
          : " " + ad + " ",
      ),
    ),
  )
    .split(TIRNAK)
    .map((p, i) => (i % 2 ? p : p.toUpperCase().replaceAll("!=", "<>")))
    .join("");

/** Satır seçme denetimi (T-SQL). Yanlışta kaç satırın fazla ya da eksik olduğu söylenir. */
export function checkRows(
  ex: RowsExercise,
  picked: number[],
  none: boolean,
): Verdict {
  if (!picked.length && !none)
    return {
      status: "notice",
      message: cev(
        "Dönecek satırları işaretle. Hiçbiri dönmüyorsa “Hiçbir satır dönmez” seçeneğini işaretle.",
      ),
    };
  const fazla = picked.filter((i) => !ex.answer.includes(i));
  const eksik = ex.answer.filter((i) => !picked.includes(i));
  if (!fazla.length && !eksik.length)
    return {
      status: "ok",
      message: cev("Doğru! Dönen satırları doğru seçtin."),
    };
  const parca = [
    fazla.length ? cev("{0} satır fazla", fazla.length) : "",
    eksik.length ? cev("{0} satır eksik", eksik.length) : "",
  ].filter(Boolean);
  const bilinmiyor = fazla.some((i) => ex.unknown.includes(i));
  return {
    status: "wrong",
    message: `${parca.join(", ")}.${bilinmiyor ? cev(" Seçtiğin satırlardan birinde NULL var; karşılaştırma “bilinmiyor” olur ve satır dönmez.") : ""}`,
  };
}

const TANINMADI = cev(
  "Bu yazım, bu soruda tanınan doğru yazımlardan biri değil. Yazdığın kod çalıştırılmaz; farklı bir yol denediysen çözümle karşılaştır.",
);

/** Eksik kod denetimi: derleme yapılmaz, bilinen doğru yazımlarla karşılaştırılır. */
export function checkFill(ex: FillExercise, inputs: string[]): Verdict {
  if (ex.accept.some((_, i) => !(inputs[i] ?? "").trim()))
    return { status: "notice", message: cev("Her boşluğa bir şey yaz.") };
  const sade = ex.sql ? normalizeSql : normalizeCode;
  const tuzak = (i: number, v: string) =>
    ex.traps?.find((t) => t.blank === i && t.values.some((x) => sade(x) === v));
  const bad = ex.accept
    .map((list, i) => ({ i, v: sade(inputs[i] ?? ""), list }))
    .filter(
      (b) =>
        !b.list.some((a) => sade(a) === b.v) &&
        // Yazarın yanlış saydığı yazım, eşdeğerlik kuralıyla doğru sayılmaz.
        (tuzak(b.i, b.v) || !esdegerMi(ex, b.i, inputs[b.i] ?? "")),
    );
  if (!bad.length)
    return {
      status: "ok",
      message: cev("Doğru! Bu yazım beklenen işi yapar."),
    };
  let status: Verdict["status"] = "notice";
  let taninmadi = true;
  const msgs = bad.map((b) => {
    const trap = tuzak(b.i, b.v);
    const yakin = trap ? null : yakinYanit(ex, b.i, inputs[b.i] ?? "");
    if (yakin?.durum !== "notice") status = "wrong";
    if (trap || yakin) taninmadi = false;
    const where = ex.accept.length > 1 ? cev("{0}. boşluk: ", b.i + 1) : "";
    return `${where}${trap?.message ?? yakin?.ileti ?? TANINMADI}`;
  });
  return {
    status,
    message: msgs.join(" "),
    ...(taninmadi && { taninmadi }),
  };
}

/** Durum anahtarının okunur adı: `w:0x200` → "sözcük [0200h]". */
export function keyLabel(k: string): string {
  const io = /^(o|on):(?:0x)?([0-9a-f]+)h?$/i.exec(k);
  if (io)
    return io[1]?.toLowerCase() === "on"
      ? cev("port {0}h yazma sayısı", io[2]?.toUpperCase())
      : cev("port {0}h çıkışı", io[2]?.toUpperCase());
  const m = /^([bw]):(?:0x)?([0-9a-f]+)$/i.exec(k);
  if (!m) return k;
  const off = Number.parseInt(m[2] ?? "0", k.includes("0x") ? 16 : 10);
  return `${m[1]?.toLowerCase() === "b" ? "bayt" : cev("sözcük")} [${hex4(off)}]`;
}

/** Yazma sorusu denetimi: satırlar metin olarak okunur ve her sınama durumunda değerlendirilir. */
export function checkWrite(ex: WriteExercise, inputs: string[]): Verdict {
  if (inputs.every((l) => l.trim() === ""))
    return { status: "notice", message: cev("Boş satıra bir komut yaz.") };
  const fill = (code: string[]) =>
    code.map((l, i) => {
      const k = ex.blanks.indexOf(i);
      return k >= 0 ? (inputs[k] ?? "") : l;
    });
  const program = fill(ex.code);
  const err = check(program);
  // Modelde olmayan ama gerçekte geçerli yazım da yanlış yanıt sayılmaz.
  if (err?.kind === "unsupported")
    return { status: "notice", message: err.message };
  if (err?.kind === "syntax")
    return {
      status: "notice",
      message: cev("Komut okunamadı: {0}", err.message),
    };
  if (err) return { status: "wrong", message: err.message };
  for (const l of inputs) {
    const m = mnemonic(l);
    if (m && !ex.allowed.includes(m))
      return {
        status: "notice",
        message: cev(
          "Bu soru {0} gerektirmiyor. Kullanabileceğin komutlar: {1}.",
          m,
          ex.allowed.join(", "),
        ),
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
      message: cev("Doğru! Sonuç denenen başlangıç değerlerinde tutuyor."),
    };
  const hint = ex.diagnose?.(inputs);
  if (hint) return { status: "wrong", message: hint };
  if (firstOk)
    return {
      status: "wrong",
      message: cev(
        "Gösterilen örnekte sonuç doğru, ama başka başlangıç değerlerinde tutmuyor. Değeri sabit sayı olarak mı yazdın, yoksa korunması gereken bir yazmacı mı değiştirdin?",
      ),
    };
  return {
    status: "wrong",
    message: cev(
      "Sonuç beklenenden farklı. Yeniden bakman gereken: {0}.",
      [...new Set(fails)].map(keyLabel).join(", "),
    ),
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
