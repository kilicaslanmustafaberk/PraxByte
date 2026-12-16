import { LANGUAGE_LABELS } from "../editor/types";
import { FileIcon, FileName } from "../ui/FileIcon";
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
      <section aria-labelledby="pb-files-title" className="pb-card-section">
        <h2 id="pb-files-title">Örnek dosyalar</h2>
        <ul className="pb-files">
          {SAMPLES.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="pb-file-btn"
                aria-current={s.id === sample.id ? "true" : undefined}
                disabled={disabled}
                title={`${s.fileName} · ${LANGUAGE_LABELS[s.language]}`}
                onClick={() => s.id !== sample.id && onSelect(s.id)}
              >
                <FileIcon language={s.language} />
                <FileName name={s.fileName} />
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
      <section aria-labelledby="pb-topic-title" className="pb-card-section">
        <h2 id="pb-topic-title">Konu</h2>
        <p className="pb-topic-title">{sample.title}</p>
        <p>{sample.summary}</p>
      </section>
      <section aria-labelledby="pb-terms-title" className="pb-card-section">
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
