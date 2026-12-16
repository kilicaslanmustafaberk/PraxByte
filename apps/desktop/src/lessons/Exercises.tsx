import { useState } from "react";
import { bin, hex2, hex4 } from "./sim8086";
import {
  type ChoiceExercise,
  checkChoice,
  checkPredict,
  checkWrite,
  type Exercise,
  type ExerciseGenerator,
  nextSeed,
  type PredictExercise,
  type Verdict,
  type WriteExercise,
} from "./types";

const drawSeed = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return (a[0] ?? 0) / 4294967296;
};

const BYTE_KEY = /^([A-D][HL]|B:.+)$/i;
const FLAG_KEY = /^[CPAZSTIDO]F$/;

/** Yazmaç, bayrak veya bellek değerini okunur metne çevirir. */
export function formatValue(
  key: string,
  v: number | null,
  format: "dec" | "hex" | "bin" = "dec",
): string {
  if (v === null) return "tanımsız";
  if (FLAG_KEY.test(key.toUpperCase())) return String(v);
  const byte = BYTE_KEY.test(key);
  const h = byte ? hex2(v) : hex4(v);
  if (format === "bin") return `${bin(v, byte ? 8 : 16)} (${h})`;
  if (format === "hex") return `${h} (${v})`;
  return `${v} (${h})`;
}

const label = (k: string) => {
  const m = /^([bw]):(.+)$/i.exec(k);
  if (!m) return k;
  return `${m[1]?.toLowerCase() === "b" ? "bayt" : "sözcük"} [${m[2]}]`;
};

/**
 * Aynı soru aynı tohumla yeniden açılır; "Yeni örnek" aynı beceriyi başka bir kurguyla ya da
 * farklı verilerle sorar. Yanlış yanıtlanan örnek profilde saklanır (onReview), doğru çözülünce kaldırılır.
 */
export function ExerciseCard(props: {
  gen: ExerciseGenerator;
  initialSeed: number;
  fromReview: boolean;
  onReview: (seed: number | null) => void;
}) {
  const { gen } = props;
  const [seed, setSeed] = useState(props.initialSeed);
  const [round, setRound] = useState(0);
  const [pending, setPending] = useState(
    props.fromReview ? props.initialSeed : null,
  );
  const ex = gen.make(seed);
  return (
    <ExerciseBody
      key={`${seed}-${round}`}
      ex={ex}
      fromReview={pending === seed}
      onRetry={() => setRound((r) => r + 1)}
      onNew={() => setSeed(nextSeed(gen, seed, drawSeed))}
      onWrong={() => {
        setPending(seed);
        props.onReview(seed);
      }}
      onCorrect={() => {
        if (pending === seed) {
          setPending(null);
          props.onReview(null);
        }
      }}
    />
  );
}

function ExerciseBody(props: {
  ex: Exercise;
  fromReview: boolean;
  onRetry: () => void;
  onNew: () => void;
  onWrong: () => void;
  onCorrect: () => void;
}) {
  const { ex } = props;
  const [result, setResult] = useState<Verdict | null>(null);
  const [wrong, setWrong] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [given, setGiven] = useState<Record<string, string>>({});
  const [lines, setLines] = useState<string[]>([]);

  const check = () => {
    const v =
      ex.kind === "choice"
        ? checkChoice(ex, given)
        : ex.kind === "predict"
          ? checkPredict(ex, given)
          : checkWrite(ex, lines);
    if (v.status === "wrong") {
      const hint = ex.hints[Math.min(wrong, ex.hints.length - 1)];
      setWrong((w) => w + 1);
      props.onWrong();
      setResult({
        status: "wrong",
        message: `Henüz değil. ${v.message}${hint ? ` İpucu: ${hint}` : ""}`,
      });
    } else {
      if (v.status === "ok") props.onCorrect();
      setResult(v);
    }
  };

  const titleId = `pb-ex-${ex.id}`;
  return (
    <section className="pb-ex" aria-labelledby={titleId}>
      <header className="pb-ex-head">
        <span className="pb-ex-level">{ex.level}</span>
        <h3 id={titleId}>{ex.title}</h3>
      </header>
      {props.fromReview && (
        <p className="pb-ex-review" role="note">
          Daha önce yanlış yanıtladığın örnek. Doğru çözünce tekrar listesinden
          çıkar.
        </p>
      )}
      <p>{ex.prompt}</p>
      {ex.init && Object.keys(ex.init).length > 0 && (
        <p className="pb-ex-init">
          {`Başlangıç: ${Object.entries(ex.init)
            .map(([k, v]) => `${label(k)} = ${formatValue(k, v ?? 0)}`)
            .join(", ")}`}
        </p>
      )}
      {ex.kind === "write" ? (
        <WriteInput ex={ex} value={lines} onChange={setLines} onEnter={check} />
      ) : (
        ex.code.length > 0 && <Code lines={ex.code} />
      )}
      {ex.kind === "choice" && (
        <ChoiceInputs ex={ex} value={given} onChange={setGiven} />
      )}
      {ex.kind === "predict" && (
        <PredictInputs ex={ex} value={given} onChange={setGiven} />
      )}
      <div className="pb-ex-actions">
        <button
          type="button"
          className="pb-button pb-button-primary"
          onClick={check}
        >
          Kontrol et
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => setShowSolution(true)}
        >
          Çözümü göster
        </button>
        <button type="button" className="pb-button" onClick={props.onRetry}>
          Aynı soruyu tekrar çöz
        </button>
        <button type="button" className="pb-button" onClick={props.onNew}>
          Yeni örnek
        </button>
      </div>
      {result && (
        <p
          className={
            result.status === "ok"
              ? "pb-ex-result pb-ex-ok"
              : "pb-ex-result pb-ex-wrong"
          }
          role="status"
        >
          {result.message}
        </p>
      )}
      {showSolution && (
        <section className="pb-ex-solution" aria-label="Açıklamalı çözüm">
          <strong>Açıklamalı çözüm</strong>
          {ex.solution.map((s) => (
            <p key={s}>{s}</p>
          ))}
        </section>
      )}
    </section>
  );
}

export function Code({
  lines,
  active,
}: {
  lines: string[];
  active?: number | null;
}) {
  return (
    <ol className="pb-code" aria-label="Kod">
      {lines.map((l, i) => (
        <li
          // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
          key={i}
          aria-current={active === i ? "step" : undefined}
        >
          <code>{l || " "}</code>
        </li>
      ))}
    </ol>
  );
}

function ChoiceInputs(props: {
  ex: ChoiceExercise;
  value: Record<string, string>;
  onChange: (v: Record<string, string>) => void;
}) {
  return (
    <div className="pb-ex-fields">
      {props.ex.questions.map((q) => (
        <fieldset key={q.id} className="pb-ex-choice">
          <legend>{q.label}</legend>
          {q.options.map((o) => (
            <label key={o}>
              <input
                type="radio"
                name={`${props.ex.id}-${q.id}`}
                value={o}
                checked={props.value[q.id] === o}
                onChange={() => props.onChange({ ...props.value, [q.id]: o })}
              />
              {o}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}

function PredictInputs(props: {
  ex: PredictExercise;
  value: Record<string, string>;
  onChange: (v: Record<string, string>) => void;
}) {
  return (
    <div className="pb-ex-fields">
      {props.ex.fields.map((f) => (
        <label key={f.key} className="pb-ex-reg">
          {`${f.label}${f.format === "hex" ? " (onaltılık)" : f.format === "bin" ? " (ikilik)" : ""} =`}
          <input
            aria-label={`${f.label} değeri`}
            spellCheck={false}
            maxLength={f.format === "flag" ? 1 : 24}
            value={props.value[f.key] ?? ""}
            onChange={(e) =>
              props.onChange({ ...props.value, [f.key]: e.target.value })
            }
          />
        </label>
      ))}
    </div>
  );
}

function WriteInput(props: {
  ex: WriteExercise;
  value: string[];
  onChange: (v: string[]) => void;
  onEnter: () => void;
}) {
  return (
    <ol className="pb-code" aria-label="Tamamlanacak kod">
      {props.ex.code.map((l, i) => {
        const k = props.ex.blanks.indexOf(i);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
          <li key={i}>
            {k >= 0 ? (
              <input
                className="pb-code-blank"
                aria-label={
                  props.ex.blanks.length > 1
                    ? `Eksik satır ${k + 1}`
                    : "Eksik satır"
                }
                placeholder="komutu yaz"
                spellCheck={false}
                maxLength={60}
                value={props.value[k] ?? ""}
                onChange={(e) => {
                  const next = [...props.value];
                  next[k] = e.target.value;
                  props.onChange(next);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") props.onEnter();
                }}
              />
            ) : (
              <code>{l || " "}</code>
            )}
          </li>
        );
      })}
    </ol>
  );
}
