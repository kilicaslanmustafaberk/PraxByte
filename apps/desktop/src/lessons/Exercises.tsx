import { useState } from "react";
import {
  type ChoiceExercise,
  type CompleteExercise,
  checkMov,
  type Exercise,
  type ExerciseGenerator,
  MOV_MESSAGES,
  nextSeed,
  type PredictExercise,
} from "./types";

type Result = { ok: boolean; message: string } | null;

const drawSeed = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return (a[0] ?? 0) / 4294967296;
};

/**
 * Aynı soru aynı tohumla yeniden açılır; "Yeni örnek" aynı beceriyi farklı verilerle sorar.
 * Yanlış yanıtlanan örnek profilde saklanır (onReview), doğru çözülünce kaldırılır.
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
  const [result, setResult] = useState<Result>(null);
  const [wrong, setWrong] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [line, setLine] = useState("");

  /** Boş veya geçersiz giriş yanlış sayılmaz; yalnız ne eksik olduğu söylenir. */
  const notice = (message: string) => setResult({ ok: false, message });
  const fail = (reason?: string) => {
    const hint = ex.hints[Math.min(wrong, ex.hints.length - 1)];
    setWrong((w) => w + 1);
    props.onWrong();
    setResult({
      ok: false,
      message: reason
        ? `Henüz değil. ${reason}`
        : `Henüz değil. İpucu: ${hint}`,
    });
  };
  const pass = (message: string) => {
    setResult({ ok: true, message });
    props.onCorrect();
  };
  const check = () => {
    if (ex.kind === "choice") {
      if (ex.questions.some((q) => !choice[q.id]))
        return notice("Önce her soruda bir seçim yap.");
      if (ex.questions.every((q) => choice[q.id] === q.answer))
        pass("Doğru! Hedefi ve kaynağı doğru buldun.");
      else fail();
    } else if (ex.kind === "predict") {
      if (ex.registers.some((r) => !choice[r]))
        return notice("Her yazmaç için bir sayı yaz.");
      if (ex.registers.some((r) => Number(choice[r]) > 65535))
        return notice(
          "16 bitlik bir yazmaç, işaretsiz yorumlandığında en çok 65.535 tutabilir.",
        );
      if (ex.registers.every((r) => Number(choice[r]) === ex.answer[r]))
        pass("Doğru! Satırları doğru izledin.");
      else fail();
    } else {
      const c = checkMov(line, ex.expect);
      if (c === "ok")
        pass(
          `Doğru! ${ex.expect.src} içindeki değer ${ex.expect.dest} yazmacına kopyalanır.`,
        );
      else if (
        c === "empty" ||
        c === "invalid" ||
        c === "byte" ||
        c === "not-mov"
      )
        notice(MOV_MESSAGES[c]);
      else if (c === "wrong") fail();
      else fail(MOV_MESSAGES[c]);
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
