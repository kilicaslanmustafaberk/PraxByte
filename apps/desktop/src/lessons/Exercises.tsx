import { useState } from "react";
import {
  type ChoiceExercise,
  type CompleteExercise,
  type Exercise,
  normalizeAsm,
  type PredictExercise,
} from "./types";

type Result = { ok: boolean; message: string } | null;

/** Deneme, yanlışta sırayla ipucu, istenirse açıklamalı çözüm ve sınırsız tekrar. */
export function ExerciseCard({ ex }: { ex: Exercise }) {
  const [round, setRound] = useState(0);
  return (
    <ExerciseBody key={round} ex={ex} onReset={() => setRound((r) => r + 1)} />
  );
}

function ExerciseBody({ ex, onReset }: { ex: Exercise; onReset: () => void }) {
  const [result, setResult] = useState<Result>(null);
  const [wrong, setWrong] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [line, setLine] = useState("");

  const fail = (special?: string) => {
    const hint = special ?? ex.hints[Math.min(wrong, ex.hints.length - 1)];
    setWrong((w) => w + 1);
    setResult({ ok: false, message: `Henüz değil. İpucu: ${hint}` });
  };
  const check = () => {
    if (ex.kind === "choice") {
      const ok = ex.questions.every((q) => choice[q.id] === q.answer);
      if (ok)
        setResult({ ok, message: "Doğru! Hedefi ve kaynağı doğru buldun." });
      else fail();
    } else if (ex.kind === "predict") {
      const ok = ex.registers.every(
        (r) => choice[r]?.trim() !== "" && Number(choice[r]) === ex.answer[r],
      );
      if (ok) setResult({ ok, message: "Doğru! Satırları doğru izledin." });
      else fail();
    } else {
      const given = normalizeAsm(line);
      if (ex.accept.includes(given))
        setResult({
          ok: true,
          message: "Doğru! AX'teki hedef CX'e kopyalanır.",
        });
      else fail(ex.mistakes.find((m) => m.answer === given)?.hint);
    }
  };

  const titleId = `pb-ex-${ex.id}`;
  return (
    <section className="pb-ex" aria-labelledby={titleId}>
      <header className="pb-ex-head">
        <span className="pb-ex-level">{ex.level}</span>
        <h3 id={titleId}>{ex.title}</h3>
      </header>
      <p>{ex.prompt}</p>
      {ex.kind === "complete" ? (
        <CompleteInput
          ex={ex}
          value={line}
          onChange={setLine}
          onEnter={check}
        />
      ) : (
        <Code lines={ex.code} />
      )}
      {ex.kind === "choice" && (
        <ChoiceInputs ex={ex} value={choice} onChange={setChoice} />
      )}
      {ex.kind === "predict" && (
        <PredictInputs ex={ex} value={choice} onChange={setChoice} />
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
        <button type="button" className="pb-button" onClick={onReset}>
          Yeniden dene
        </button>
      </div>
      {result && (
        <p
          className={
            result.ok ? "pb-ex-result pb-ex-ok" : "pb-ex-result pb-ex-wrong"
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
      {props.ex.registers.map((r) => (
        <label key={r} className="pb-ex-reg">
          {r} =
          <input
            inputMode="numeric"
            aria-label={`${r} değeri`}
            maxLength={5}
            value={props.value[r] ?? ""}
            onChange={(e) =>
              props.onChange({
                ...props.value,
                [r]: e.target.value.replace(/\D/g, ""),
              })
            }
          />
        </label>
      ))}
    </div>
  );
}

function CompleteInput(props: {
  ex: CompleteExercise;
  value: string;
  onChange: (v: string) => void;
  onEnter: () => void;
}) {
  return (
    <ol className="pb-code" aria-label="Tamamlanacak kod">
      {props.ex.code.map((l, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
        <li key={i}>
          {i === props.ex.blank ? (
            <input
              className="pb-code-blank"
              aria-label="Eksik satır"
              placeholder="komutu yaz"
              spellCheck={false}
              maxLength={60}
              value={props.value}
              onChange={(e) => props.onChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") props.onEnter();
              }}
            />
          ) : (
            <code>{l || " "}</code>
          )}
        </li>
      ))}
    </ol>
  );
}
