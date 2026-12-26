import { cev } from "../../dil/index.ts";
/**
 * Assembly 8086 proje değerlendiricisi (0.6C.11, K40, K43).
 *
 * Öğrencinin kodu yalnız sim8086 eğitim modelinde işlenir: gerçek makine kodu, işletim
 * sistemi, dosya, ağ veya donanım erişimi yoktur; eval kullanılmaz. Her sınama kendi
 * başlangıç durumundan, öncekinden bağımsız çalışır. Beklenen değerleri proje dosyası
 * sim8086 dışındaki başvuru hesabıyla üretir; burada yalnız karşılaştırılır.
 */
import {
  type CpuState,
  check,
  type Init,
  makeState,
  mnemonic,
  read,
  run,
} from "../../lessons/sim8086.ts";
import type {
  CaseResult,
  EvalMode,
  EvalReport,
  EvalStatus,
  Problem,
} from "../types.ts";

/** K43 sınırları. Gerekçe: bitirme projelerinin örnek çözümleri 60 satırın, en uzun
 * sınamaları 2 000 adımın altındadır; sınırlar alternatif çözümlere 5–50 kat pay bırakır,
 * sonsuz döngüyü ise bir sınamada yaklaşık 50 ms içinde keser. */
export const LIMITS = {
  chars: 20_000,
  lines: 400,
  instructions: 300,
  stepsPerCase: 100_000,
  /** Tüm değerlendirme için süre; aşılırsa işçi durdurulur (runner.ts). */
  totalMs: 4_000,
} as const;

/** Sınamanın sonunda kontrollerin okuduğu görünüm. */
interface Effects {
  writes: Set<number>;
  returned: boolean;
  wordRead: boolean;
  wordWrite: boolean;
  readAfterWrite: boolean;
}

export interface AsmView extends Effects {
  init: Init;
  start: CpuState;
  end: CpuState;
  steps: number;
  value(key: string): number | null;
  before(key: string): number | null;
  /** DS = 0 belleğinde başlangıca göre değişen bayt ofsetleri (sıralı). */
  changed(): number[];
  outputs(port: number): number[];
  reads(port: number): number;
}

export interface AsmCheck {
  requirement: string;
  ok: (v: AsmView) => boolean;
  /** Senaryo diliyle neden; çözüm söylemez. */
  message: string | ((v: AsmView) => string);
}

export interface AsmCase {
  id: string;
  title: string;
  group: string;
  hidden?: boolean;
  init: Init;
  checks: AsmCheck[];
  /** Görünür sınamada gösterilecek değerler. */
  show?: { label: string; key: string; hex?: boolean }[];
  /** Görünür sınamada çıktısı gösterilecek portlar. */
  ports?: number[];
  /** Çalışma hatasında (ör. adım sınırı) senaryoya özgü açıklama. */
  errorHint?: string;
}

/** Görev açıkça bir yöntem istiyorsa (ör. yordam) yalnız o metinden ayrıca denetlenir. */
export interface AsmStatic {
  requirement: string;
  ok: (code: { lines: string[]; ops: string[] }) => boolean;
  message: string;
}

export interface AsmEvaluation {
  cases: () => AsmCase[];
  statics?: AsmStatic[];
  /** Öğrenci yalnız yordamı yazıyorsa ana programı değerlendirici ekler (koddan önce).
   * Sürücü kendi işini HLT ile bitirir; öğrencinin satır numaraları değişmez. */
  driver?: string[];
}

const DIRECTIVES = new Set([
  "",
  "DB",
  "DW",
  "RESB",
  "RESW",
  "EQU",
  "TIMES",
  "BITS",
  "CPU",
  "ORG",
]);

export const hex = (v: number | null, w = 4) =>
  v === null ? "—" : `${v.toString(16).toUpperCase().padStart(w, "0")}h`;

function view(
  init: Init,
  end: CpuState,
  steps: number,
  effects: Effects,
): AsmView {
  const start = makeState(init);
  return {
    ...effects,
    init,
    start,
    end,
    steps,
    value: (k) => read(end, k),
    before: (k) => read(start, k),
    changed() {
      const out = new Set<number>();
      for (const a of new Set([...start.mem.keys(), ...end.mem.keys()]))
        if ((start.mem.get(a) ?? 0) !== (end.mem.get(a) ?? 0)) out.add(a);
      return [...out].sort((a, b) => a - b);
    },
    outputs: (p) => [...(end.io.out.get(p) ?? [])],
    reads: (p) => end.io.reads.get(p) ?? 0,
  };
}

/** Kaynak sınırları; aşılırsa değerlendirme yapılmaz. */
export function limitProblem(code: string): Problem | null {
  const lines = code.split(/\r\n|\r|\n/);
  if (code.length > LIMITS.chars)
    return {
      line: 0,
      severity: "error",
      message: cev(
        "Kod {0} karakteri aşıyor; bu projeler için çok uzun.",
        LIMITS.chars,
      ),
    };
  if (lines.length > LIMITS.lines)
    return {
      line: LIMITS.lines + 1,
      severity: "error",
      message: cev("Kod {0} satırı aşıyor.", LIMITS.lines),
    };
  const ops = lines.filter((l) => !DIRECTIVES.has(mnemonic(l))).length;
  if (ops > LIMITS.instructions)
    return {
      line: 0,
      severity: "error",
      message: cev(
        "Kodda {0} komut var; en çok {1} komut değerlendirilir.",
        ops,
        LIMITS.instructions,
      ),
    };
  return null;
}

export function syntaxProblems(code: string): Problem[] {
  const limit = limitProblem(code);
  if (limit) return [limit];
  const err = check(code.split(/\r\n|\r|\n/));
  return err
    ? [{ line: err.line + 1, severity: "error", message: err.message }]
    : [];
}

export function evaluateAsm(
  projectId: string,
  spec: AsmEvaluation,
  code: string,
  mode: EvalMode,
  runId: number,
): EvalReport {
  const t0 = performance.now();
  const base = {
    runId,
    projectId,
    mode,
    cases: [] as CaseResult[],
    requirements: [] as { id: string; passed: boolean }[],
    passed: 0,
    total: 0,
  };
  const limit = limitProblem(code);
  if (limit)
    return {
      ...base,
      status: "limit",
      problems: [limit],
      ms: performance.now() - t0,
      message: limit.message,
    };
  const problems = syntaxProblems(code);
  if (problems.length || mode === "syntax")
    return {
      ...base,
      status: problems.length ? "error" : "passed",
      problems,
      ms: performance.now() - t0,
      message: problems.length
        ? cev("Sözdizimi hatası var; önce onu düzelt.")
        : cev("Sözdizimi ve 8086 uyumu tamam. Henüz çalıştırılmadı."),
    };
  const lines = code.split(/\r\n|\r|\n/);
  const driver = spec.driver ?? [];
  const program = [...driver, ...lines];
  const reqs = new Map<string, boolean>();
  const note = (id: string, ok: boolean) =>
    reqs.set(id, (reqs.get(id) ?? true) && ok);
  const all = spec.cases();
  const cases = mode === "examples" ? all.filter((c) => !c.hidden) : all;
  const results: CaseResult[] = [];
  const runtime: Problem[] = [];
  for (const c of cases) {
    const effects: Effects = {
      writes: new Set(),
      returned: false,
      wordRead: false,
      wordWrite: false,
      readAfterWrite: false,
    };
    let output = false;
    const returnIndex = driver.findIndex((l) => mnemonic(l) === "CALL") + 1;
    const r = run(program, c.init, {
      stepLimit: LIMITS.stepsPerCase,
      trace: false,
      onWrite(address, line) {
        if (line >= driver.length) effects.writes.add(address);
      },
      onReturn(target, sp) {
        if (target === returnIndex && sp === 0xfffe) effects.returned = true;
      },
      onPort(direction, _port, bits) {
        if (direction === "IN") {
          effects.wordRead ||= bits === 16;
          effects.readAfterWrite ||= output;
        } else {
          output = true;
          effects.wordWrite ||= bits === 16;
        }
      },
    });
    const v = view(c.init, r.state, r.steps ?? 0, effects);
    const failures: CaseResult["failures"] = [];
    let error: Problem | null = null;
    if (r.error) {
      const inDriver = r.error.line < driver.length;
      error = {
        line: inDriver ? 0 : r.error.line - driver.length + 1,
        severity: "error",
        message: inDriver
          ? cev("Sınama sürücüsü çalışamadı: {0}", r.error.message)
          : r.error.message,
      };
      if (c.errorHint) failures.push({ requirement: "", message: c.errorHint });
      if (!runtime.some((p) => p.line === error?.line))
        runtime.push({ ...error });
      for (const ch of c.checks) note(ch.requirement, false);
    } else
      for (const ch of c.checks) {
        let ok = false;
        try {
          ok = ch.ok(v);
        } catch {
          ok = false;
        }
        note(ch.requirement, ok);
        if (!ok)
          failures.push({
            requirement: ch.requirement,
            message:
              typeof ch.message === "function" ? ch.message(v) : ch.message,
          });
      }
    const passed = !error && failures.length === 0;
    results.push({
      id: c.id,
      title: c.title,
      group: c.group,
      hidden: !!c.hidden,
      passed,
      // Aynı neden bir sınamada bir kez yazılır.
      failures: failures.filter(
        (f, i) => failures.findIndex((g) => g.message === f.message) === i,
      ),
      error,
      steps: v.steps,
      ...(c.hidden
        ? {}
        : {
            shown: (c.show ?? []).map((s) => ({
              label: s.label,
              value: s.hex ? hex(v.value(s.key)) : String(v.value(s.key)),
            })),
            state: [
              ...["AX", "BX", "CX", "DX", "SI", "DI", "BP", "SP"].map((k) => ({
                label: k,
                value: hex(v.value(k)),
              })),
              ...["CF", "ZF", "SF", "OF"].map((k) => ({
                label: k,
                value: String(v.value(k)),
              })),
            ],
            outputs: (c.ports ?? []).map((p) => ({
              port: hex(p, 2),
              values: v.outputs(p).map((x) => hex(x, 2)),
            })),
          }),
    });
  }
  const statics = mode === "full" ? (spec.statics ?? []) : [];
  const ops = lines.map((l) => mnemonic(l)).filter((m) => m);
  const staticFails: Problem[] = [];
  for (const s of statics) {
    const ok = s.ok({ lines, ops });
    note(s.requirement, ok);
    if (!ok)
      staticFails.push({ line: 0, severity: "error", message: s.message });
  }
  const passedCount = results.filter((r) => r.passed).length;
  const allOk = passedCount === results.length && staticFails.length === 0;
  const status: EvalStatus = allOk ? "passed" : "failed";
  return {
    ...base,
    status,
    problems: [...runtime, ...staticFails],
    cases: results,
    requirements: [...reqs].map(([id, passed]) => ({ id, passed })),
    passed: passedCount,
    total: results.length,
    ms: performance.now() - t0,
    message: allOk
      ? mode === "full"
        ? cev("Bütün sınamalar ve gereksinimler geçti.")
        : cev(
            "Görünür örnekler geçti. Projeyi tamamlamak için tam değerlendirme gerekir.",
          )
      : cev("{0} sınama geçmedi.", results.length - passedCount),
  };
}

// --- Proje dosyalarının kullandığı kontrol yardımcıları ---------------------------

export const expectValue = (
  requirement: string,
  key: string,
  expected: number,
  message: string,
): AsmCheck => ({
  requirement,
  ok: (v) => v.value(key) === expected,
  message,
});

/** Yazmaçlar başlangıç değerinde kalmalı. */
export const preserved = (
  requirement: string,
  keys: string[],
  message: (key: string) => string,
): AsmCheck => ({
  requirement,
  ok: (v) => keys.every((k) => v.value(k) === v.before(k)),
  message: (v) =>
    message(keys.find((k) => v.value(k) !== v.before(k)) ?? keys[0] ?? ""),
});

/** Yığın dengesi: program bittiğinde SP başlangıç değerine dönmüş olmalı. */
export const stackBalanced = (
  requirement: string,
  message: string,
): AsmCheck => ({
  requirement,
  ok: (v) => v.value("SP") === v.before("SP"),
  message,
});

/** Öğrencinin kendi değişkenleri (DB/DW) için serbest alan: sim8086 verileri 0200h'den yerleştirir. */
export const SCRATCH: [number, number] = [0x0200, 0x02ff];
/** Yığın alanı: SP = FFFEh'den aşağı PUSH ve CALL'un yazdığı 512 bayt. */
export const STACK_AREA: [number, number] = [0xfe00, 0xffff];

/** Sürücü dışında yalnız izin verilen bellek aralıklarına yazılabilir (fiziksel adres, DS = 0).
 * Serbest alan ve yığın alanı her zaman izinlidir. */
export const memoryOnly = (
  requirement: string,
  allowed: [number, number][],
  message: string,
): AsmCheck => {
  const ranges = [...allowed, SCRATCH, STACK_AREA];
  return {
    requirement,
    ok: (v) =>
      [...v.writes].every((a) =>
        ranges.some(([from, to]) => a >= from && a <= to),
      ),
    message,
  };
};
