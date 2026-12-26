import type { ExplanationMode } from "../app/settings";
import { cev } from "../dil";
import type { LineExplanation } from "../explain";
import { Icon } from "../ui/icons";
import type { Sample } from "./samples";
import { formatRegister, STEPS, type StepInfo } from "./step8086";

interface RightPanelProps {
  sample: Sample;
  cursorLine: number;
  explanation: LineExplanation | null;
  explainMode: ExplanationMode;
  /** Hazırlanmış satır notu; yalnız satır içeriği örnekle aynıysa verilir. */
  preparedNote: string | null;
  /** İmleçteki satır doğrulanmış bir adıma karşılık geliyorsa o adım. */
  verifiedStep: StepInfo | null;
  step: number;
  stepValid: boolean;
  modified: boolean;
  hints: boolean;
  onStep: (step: number) => void;
  onRestore: () => void;
}

function RestoreButton({ onRestore }: { onRestore: () => void }) {
  return (
    <button className="pb-button" type="button" onClick={onRestore}>
      {cev("Orijinal örneğe dön")}
    </button>
  );
}

function Explanation(props: RightPanelProps) {
  const { explanation: e, explainMode, verifiedStep } = props;
  if (explainMode === "off")
    return (
      <p className="pb-muted">
        {cev(
          "Satır açıklamaları kapalı. Ayarlar › Tamamlama ve açıklama bölümünden açılabilir.",
        )}
      </p>
    );
  if (explainMode === "hover")
    return (
      <p className="pb-muted">
        {cev(
          "Kısa açıklama için satırın üzerine gelin. Ayrıntılı açıklama ayarlardan açılabilir.",
        )}
      </p>
    );
  if (!e)
    return (
      <p className="pb-muted">
        {props.preparedNote ?? cev("Bu satır için açıklama yok.")}
      </p>
    );
  return (
    <div className="pb-explain">
      <p className="pb-explain-short">{e.short}</p>
      <code className="pb-explain-code">{e.title}</code>
      <dl className="pb-facts">
        <div>
          <dt>{cev("Ad")}</dt>
          <dd>{e.name}</dd>
        </div>
        <div>
          <dt>{cev("İngilizce")}</dt>
          <dd lang="en">{e.english}</dd>
        </div>
        <div>
          <dt>{cev("Türkçe")}</dt>
          <dd>{e.meaning}</dd>
        </div>
        {e.changes.length > 0 && (
          <div>
            <dt>{cev("Değişen")}</dt>
            <dd>{e.changes.join(", ")}</dd>
          </div>
        )}
        {e.preserves.length > 0 && (
          <div>
            <dt>{cev("Korunan")}</dt>
            <dd>{e.preserves.join(", ")}</dd>
          </div>
        )}
      </dl>
      <p>{e.purpose}</p>
      {verifiedStep ? (
        <table className="pb-table">
          <caption>{cev("Değerler (onluk, doğrulanmış örnek)")}</caption>
          <thead>
            <tr>
              <th scope="col">{cev("Yazmaç")}</th>
              <th scope="col">{cev("Önce")}</th>
              <th scope="col">{cev("Sonra")}</th>
            </tr>
          </thead>
          <tbody>
            {(["AX", "CX"] as const).map((reg) => {
              const before = verifiedStep.before[reg];
              const after = verifiedStep.after[reg];
              const changed = before !== after;
              return (
                <tr key={reg}>
                  <th scope="row">{reg}</th>
                  <td>{formatRegister(before)}</td>
                  <td className={changed ? "pb-changed" : undefined}>
                    {formatRegister(after)}
                    {changed && (
                      <span className="pb-sr"> {cev("(değişti)")}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <p className="pb-muted pb-small">
          {cev(
            "Önce ve sonra değerleri yalnız doğrulanmış örneklerde gösterilir. Kod çalıştırılmaz.",
          )}
        </p>
      )}
      {e.mistake && (
        <div className="pb-notice pb-notice-warn">
          <Icon name="warning" size={16} />
          <p>
            <strong>{cev("Sık yapılan hata:")} </strong>
            {e.mistake}
          </p>
        </div>
      )}
      {(e.more || e.terms.length > 0) && (
        <details className="pb-more">
          <summary>{cev("Daha fazla bilgi")}</summary>
          {e.more && <p>{e.more}</p>}
          {e.terms.length > 0 && (
            <dl className="pb-terms">
              {e.terms.map((t) => (
                <div key={t.term}>
                  <dt>
                    {t.term} <span lang="en">({t.english})</span>
                  </dt>
                  <dd>{t.meaning}</dd>
                </div>
              ))}
            </dl>
          )}
        </details>
      )}
    </div>
  );
}

function StepDemo(props: RightPanelProps) {
  const { step, stepValid } = props;
  const current = step > 0 ? STEPS[step - 1] : undefined;
  return (
    <section aria-labelledby="pb-step-title" className="pb-card-section">
      <h2 id="pb-step-title">{cev("Adım gösterimi")}</h2>
      {!stepValid ? (
        <div className="pb-notice pb-notice-warn" role="status">
          <Icon name="warning" size={16} />
          <div>
            <p>
              {cev(
                "Kod değiştirildi. Hazırlanmış adım gösterimi bu kod için geçerli değil.",
              )}
            </p>
            <RestoreButton onRestore={props.onRestore} />
          </div>
        </div>
      ) : (
        <>
          <div className="pb-step-controls">
            <button
              type="button"
              className="pb-button"
              disabled={step === 0}
              onClick={() => props.onStep(step - 1)}
            >
              <Icon name="previous" size={16} /> {cev("Geri")}
            </button>
            <button
              type="button"
              className="pb-button pb-button-primary"
              disabled={step === STEPS.length}
              onClick={() => props.onStep(step + 1)}
            >
              {cev("Adım at")} <Icon name="next" size={16} />
            </button>
            <button
              type="button"
              className="pb-icon-button"
              disabled={step === 0}
              onClick={() => props.onStep(0)}
              aria-label={cev("Başa dön")}
              title={cev("Başa dön")}
            >
              <Icon name="restart" size={16} />
            </button>
          </div>
          <p className="pb-step-count" aria-live="polite">
            {current
              ? cev("Adım {0} / {1}: {2}", step, STEPS.length, current.code)
              : cev("Başlamadı · {0} adım", STEPS.length)}
          </p>
          <table className="pb-table">
            <caption>{cev("Yazmaçlar (onluk)")}</caption>
            <thead>
              <tr>
                <th scope="col">{cev("Yazmaç")}</th>
                <th scope="col">{cev("Önce")}</th>
                <th scope="col">{cev("Sonra")}</th>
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
                      {changed && (
                        <span className="pb-sr"> {cev("(değişti)")}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="pb-callout">
            {current
              ? current.explanation
              : cev(
                  "Başlangıçta AX ve CX'e henüz değer atanmadı. Adım at ile ilk komutu incele.",
                )}
          </p>
          <p className="pb-muted pb-small">
            {cev(
              "Önceden doğrulanmış örnek durumlar gösterilir. Kod çalıştırılmaz; bu bir emülatör değildir.",
            )}
          </p>
        </>
      )}
    </section>
  );
}

export function RightPanel(props: RightPanelProps) {
  const { sample, cursorLine } = props;
  const stepLine = props.step > 0 ? STEPS[props.step - 1] : undefined;
  return (
    <div className="pb-panel-body">
      <section aria-labelledby="pb-line-title" className="pb-card-section">
        <h2 id="pb-line-title">
          {cev("Satır")} {cursorLine} {cev("açıklaması")}
        </h2>
        <Explanation {...props} />
      </section>
      {sample.stepDemo ? (
        <StepDemo {...props} />
      ) : (
        <>
          {props.hints && !props.modified && sample.values.length > 0 && (
            <section
              aria-labelledby="pb-values-title"
              className="pb-card-section"
            >
              <h2 id="pb-values-title">{cev("Örnek değişkenler")}</h2>
              <table className="pb-table">
                <thead>
                  <tr>
                    <th scope="col">{cev("Ad")}</th>
                    <th scope="col">{cev("Değer")}</th>
                    <th scope="col">{cev("Not")}</th>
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
              <p className="pb-muted pb-small">
                {cev(
                  "Önceden hazırlanmış örnek değerler; program çalıştırılmadı.",
                )}
              </p>
            </section>
          )}
          {props.modified && (
            <section
              aria-label={cev("Örneği geri yükle")}
              className="pb-card-section"
            >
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
