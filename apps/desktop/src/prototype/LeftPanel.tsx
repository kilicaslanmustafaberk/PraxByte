import { LANGUAGE_LABELS } from "../editor/types";
import { Icon } from "./icons";
import { SAMPLES, type Sample } from "./samples";

interface LeftPanelProps {
  sample: Sample;
  modifiedIds: ReadonlySet<string>;
  disabled: boolean;
  onSelect: (id: string) => void;
}

export function LeftPanel({
  sample,
  modifiedIds,
  disabled,
  onSelect,
}: LeftPanelProps) {
  return (
    <div className="pb-panel-body">
      <section aria-labelledby="pb-files-title">
        <h2 id="pb-files-title">Örnek dosyalar</h2>
        <ul className="pb-files">
          {SAMPLES.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="pb-file-btn"
                aria-current={s.id === sample.id ? "true" : undefined}
                disabled={disabled}
                onClick={() => s.id !== sample.id && onSelect(s.id)}
              >
                <Icon name="file" size={16} />
                <span className="pb-file-name">{s.fileName}</span>
                <span className="pb-file-lang">
                  {LANGUAGE_LABELS[s.language]}
                </span>
                {modifiedIds.has(s.id) && (
                  <>
                    <span
                      className="pb-dot"
                      title="Değiştirildi"
                      aria-hidden="true"
                    />
                    <span className="pb-sr">değiştirildi</span>
                  </>
                )}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="pb-topic-title">
        <h2 id="pb-topic-title">Konu</h2>
        <p className="pb-topic-title">{sample.title}</p>
        <p>{sample.summary}</p>
      </section>
      <section aria-labelledby="pb-terms-title">
        <h2 id="pb-terms-title">Teknik terimler</h2>
        <dl className="pb-terms">
          {sample.terms.map((t) => (
            <div key={t.term}>
              <dt>
                {t.term} <span lang="en">({t.english})</span>
              </dt>
              <dd>{t.meaning}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
