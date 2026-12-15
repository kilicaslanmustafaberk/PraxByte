import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import type { Sample } from "./samples";
import { formatRegister, STEPS } from "./step8086";

interface RightPanelProps {
  sample: Sample;
  cursorLine: number;
  step: number;
  stepValid: boolean;
  modified: boolean;
  onStep: (step: number) => void;
  onRestore: () => void;
}

function RestoreButton({ onRestore }: { onRestore: () => void }) {
  const [asking, setAsking] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  // Onay sorusu açılınca güvenli seçenek (Vazgeç) odaklanır.
  useEffect(() => {
    if (asking) cancel.current?.focus();
  }, [asking]);
  if (!asking) {
    return (
      <button
        type="button"
        className="pb-secondary"
        onClick={() => setAsking(true)}
      >
        Örneği geri yükle
      </button>
    );
  }
  return (
    <div
      className="pb-confirm"
      role="alertdialog"
      aria-labelledby="pb-restore-q"
    >
      <p id="pb-restore-q">
        Bu dosyadaki değişiklikleriniz silinecek. Örnek geri yüklensin mi?
      </p>
      <div>
        <button
          type="button"
          className="pb-danger"
          onClick={() => {
            setAsking(false);
            onRestore();
          }}
        >
          Geri yükle
        </button>
        <button
          type="button"
          className="pb-secondary"
          ref={cancel}
          onClick={() => setAsking(false)}
        >
          Vazgeç
        </button>
      </div>
    </div>
  );
}

function StepDemo(props: RightPanelProps) {
  const { step, stepValid } = props;
  const current = step > 0 ? STEPS[step - 1] : undefined;
  return (
    <section aria-labelledby="pb-step-title" className="pb-step">
      <h2 id="pb-step-title">Örnek adım gösterimi</h2>
      <p className="pb-label-note">
        Önceden doğrulanmış örnek durumlar gösterilir. Kod çalıştırılmaz; bu bir
        emülatör değildir.
      </p>
      {!stepValid ? (
        <div className="pb-warning" role="status">
          <p>
            Kod değiştirildi. Hazırlanmış adım gösterimi bu kod için geçerli
            değil.
          </p>
          <RestoreButton onRestore={props.onRestore} />
        </div>
      ) : (
        <>
          <div className="pb-step-controls">
            <button
              type="button"
              className="pb-secondary"
              disabled={step === 0}
              onClick={() => props.onStep(step - 1)}
            >
              <Icon name="previous" size={16} /> Önceki adım
            </button>
            <button
              type="button"
              className="pb-primary"
              disabled={step === STEPS.length}
              onClick={() => props.onStep(step + 1)}
            >
              Sonraki adım <Icon name="next" size={16} />
            </button>
            <button
              type="button"
              className="pb-icon"
              disabled={step === 0}
              onClick={() => props.onStep(0)}
              aria-label="Başa dön"
              title="Başa dön"
            >
              <Icon name="restart" size={16} />
            </button>
          </div>
          <p className="pb-step-count" aria-live="polite">
            {current
              ? `Adım ${step} / ${STEPS.length}: ${current.code}`
              : `Başlamadı · ${STEPS.length} adım`}
          </p>
          <table className="pb-registers">
            <caption>Yazmaçlar (onluk)</caption>
            <thead>
              <tr>
                <th scope="col">Yazmaç</th>
                <th scope="col">Önce</th>
                <th scope="col">Sonra</th>
              </tr>
            </thead>
            <tbody>
              {(["AX", "CX"] as const).map((reg) => {
                const before = current ? current.before[reg] : null;
                const after = current ? current.after[reg] : null;
                const changed = current !== undefined && before !== after;
                return (
                  <tr key={reg}>
                    <th scope="row">{reg}</th>
                    <td>{formatRegister(before)}</td>
                    <td className={changed ? "pb-changed" : undefined}>
                      {formatRegister(after)}
                      {changed && <span className="pb-sr"> (değişti)</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="pb-explain">
            {current
              ? current.explanation
              : "Başlangıçta AX ve CX'e henüz değer atanmadı. Sonraki adım ile ilk komutu inceleyin."}
          </p>
        </>
      )}
    </section>
  );
}

export function RightPanel(props: RightPanelProps) {
  const { sample, cursorLine } = props;
  const stepLine = props.step > 0 ? STEPS[props.step - 1] : undefined;
  const note = sample.stepDemo
    ? STEPS.find((s) => s.line === cursorLine)?.explanation
    : sample.lineNotes[cursorLine];
  return (
    <div className="pb-panel-body">
      <section aria-labelledby="pb-line-title">
        <h2 id="pb-line-title">Seçili satır · {cursorLine}</h2>
        <p>{note ?? "Bu satır için hazırlanmış açıklama yok."}</p>
      </section>
      {sample.stepDemo ? (
        <StepDemo {...props} />
      ) : (
        <>
          <section aria-labelledby="pb-values-title">
            <h2 id="pb-values-title">Örnek değişkenler</h2>
            <p className="pb-label-note">
              Önceden hazırlanmış örnek değerler; program çalıştırılmadı.
            </p>
            {sample.values.length > 0 ? (
              <table className="pb-registers">
                <thead>
                  <tr>
                    <th scope="col">Ad</th>
                    <th scope="col">Değer</th>
                    <th scope="col">Not</th>
                  </tr>
                </thead>
                <tbody>
                  {sample.values.map((v) => (
                    <tr key={v.name}>
                      <th scope="row">{v.name}</th>
                      <td>{v.value}</td>
                      <td>{v.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>Bu dosya için hazırlanmış değer yok.</p>
            )}
          </section>
          <section aria-labelledby="pb-trace-title">
            <h2 id="pb-trace-title">Adım izleme</h2>
            <p>
              Bu dosya için adım gösterimi hazırlanmadı. Örnek adım gösterimi
              için
              <strong> adim.asm</strong> dosyasını açın.
            </p>
          </section>
          {props.modified && (
            <section aria-label="Örneği geri yükle">
              <RestoreButton onRestore={props.onRestore} />
            </section>
          )}
        </>
      )}
      {stepLine && (
        <p className="pb-sr" aria-live="polite">
          {stepLine.note}
        </p>
      )}
    </div>
  );
}
