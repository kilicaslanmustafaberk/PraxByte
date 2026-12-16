import { useEffect, useState } from "react";
import type { EditorKind } from "../editor/types";
import type { OpenRecord } from "../session";
import type { Sample } from "./samples";

type Tab = "problems" | "diagnostics";

interface BottomPanelProps {
  editor: EditorKind;
  sample: Sample;
  ready: boolean;
  error: string | null;
  autoHiddenText: string | null;
  /** Hazır ipuçları kapalıysa (sınav modu) örnek mesajlar gösterilmez. */
  hints: boolean;
  /** Tanılama sekmesi yalnız ölçüm modunda (PRAXBYTE_OLCUM=1) görünür. */
  measurement: boolean;
  showSampleDiagnostics: boolean;
  opens: OpenRecord[];
  /** Tanılama sekmesi açıkken saniyede bir okunur. */
  readWorkers: () => { created: number; active: number };
  readHeapMiB: () => number | null;
  measurementStatus: string;
  readMeasurementJson: () => string;
  typingSample: string;
  onShowSampleDiagnostics: (value: boolean) => void;
  onGoToLine: (line: number) => void;
  onStartTyping: () => void;
  onFinishTyping: () => void;
  onRunScenario: () => void;
}

const TAB_LABELS: Record<Tab, string> = {
  problems: "Sorunlar",
  diagnostics: "Tanılama",
};

const SEVERITY_LABEL = {
  error: "Hata",
  warning: "Uyarı",
  info: "Bilgi",
} as const;

export function BottomPanel(props: BottomPanelProps) {
  const [tab, setTab] = useState<Tab>("problems");
  const tabs = (Object.keys(TAB_LABELS) as Tab[]).filter(
    (t) => t !== "diagnostics" || props.measurement,
  );

  const onTabKey = (e: React.KeyboardEvent) => {
    const i = tabs.indexOf(tab);
    let next: Tab | undefined;
    if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
    if (e.key === "ArrowLeft") next = tabs[(i + tabs.length - 1) % tabs.length];
    if (next) {
      e.preventDefault();
      setTab(next);
      document.getElementById(`pb-tab-${next}`)?.focus();
    }
  };

  return (
    <div className="pb-bottom">
      <div
        className="pb-tabs"
        role="tablist"
        aria-label="Alt panel"
        onKeyDown={onTabKey}
      >
        {tabs.map((t) => (
          <button
            key={t}
            id={`pb-tab-${t}`}
            type="button"
            className="pb-tab"
            role="tab"
            aria-selected={tab === t}
            aria-controls={`pb-tabpanel-${t}`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>
      <div
        id={`pb-tabpanel-${tab}`}
        role="tabpanel"
        aria-labelledby={`pb-tab-${tab}`}
        className="pb-tabpanel"
      >
        {tab === "problems" && <ProblemsTab {...props} />}
        {tab === "diagnostics" && <DiagnosticsTab {...props} />}
      </div>
    </div>
  );
}

function ProblemsTab(props: BottomPanelProps) {
  const list = props.sample.diagnostics;
  if (!props.hints)
    return (
      <p className="pb-muted">
        Sınav modunda hazır ipuçları ve örnek mesajlar kapalı.
      </p>
    );
  return (
    <div>
      {props.autoHiddenText && (
        <p className="pb-muted" role="status">
          {props.autoHiddenText}
        </p>
      )}
      {props.error && (
        <p className="pb-field-error" role="alert">
          {props.error}
        </p>
      )}
      <p className="pb-muted pb-small">
        Önceden hazırlanmış örnek mesajlar. Derleyici, dil sunucusu veya
        çalıştırma sonucu değildir.
      </p>
      <label className="pb-check">
        <input
          type="checkbox"
          checked={props.showSampleDiagnostics}
          disabled={!props.ready || list.length === 0}
          onChange={(e) => props.onShowSampleDiagnostics(e.target.checked)}
        />
        Örnek mesajları editörde işaretle
      </label>
      {list.length === 0 ? (
        <p>Bu dosya için hazırlanmış örnek mesaj yok.</p>
      ) : (
        <ul className="pb-problems">
          {list.map((d) => (
            <li key={`${d.line}-${d.message}`} data-severity={d.severity}>
              <button
                type="button"
                className="pb-problem"
                onClick={() => props.onGoToLine(d.line)}
              >
                <span className="pb-sev">{SEVERITY_LABEL[d.severity]}</span>
                <span>Satır {d.line}</span>
                <span>{d.message}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DiagnosticsTab(props: BottomPanelProps) {
  // Yalnız bu sekme açıkken saniyede bir yenilenir; boşta ölçümünü etkilemez.
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  const workers = props.readWorkers();
  const heap = props.readHeapMiB();
  const last = props.opens.filter((o) => o.editor === props.editor);
  return (
    <div className="pb-diag">
      <dl className="pb-status-grid">
        <div>
          <dt>Açılış süreleri</dt>
          <dd>
            {last.length
              ? last
                  .map((o) => `${o.ms} ms${o.first ? " (ilk)" : ""}`)
                  .join(", ")
              : "Ölçülmedi"}
          </dd>
        </div>
        <div>
          <dt>İşçi (Web Worker)</dt>
          <dd>
            {workers.active} açık, {workers.created} başlatıldı
          </dd>
        </div>
        <div>
          <dt>JS yığını</dt>
          <dd>{heap === null ? "Okunamıyor" : `${heap} MiB`}</dd>
        </div>
        <div>
          <dt>Ölçüm</dt>
          <dd>{props.measurementStatus}</dd>
        </div>
      </dl>
      <p className="pb-muted pb-small">
        Geliştirme ölçümleri. Sonuçlar tools/performance betiği tarafından
        okunur.
      </p>
      <div className="pb-diag-actions">
        <button
          type="button"
          className="pb-button"
          disabled={!props.ready}
          onClick={props.onStartTyping}
        >
          Yazma testini başlat
        </button>
        <button
          type="button"
          className="pb-button"
          disabled={!props.ready}
          onClick={props.onFinishTyping}
        >
          Yazma testini bitir
        </button>
        <button
          type="button"
          className="pb-button"
          disabled={!props.ready}
          onClick={props.onRunScenario}
        >
          Ölçüm senaryosunu çalıştır
        </button>
      </div>
      <div className="pb-diag-text">
        <label>
          Yazma metni
          <textarea
            readOnly
            rows={3}
            value={props.typingSample}
            aria-label="Yazma metni"
          />
        </label>
        <label>
          Ölçüm sonucu
          <textarea
            readOnly
            rows={3}
            value={props.readMeasurementJson()}
            aria-label="Ölçüm sonucu"
          />
        </label>
      </div>
    </div>
  );
}
