import { useEffect, useState } from "react";
import {
  EDITOR_LABELS,
  type EditorKind,
  LANGUAGE_LABELS,
  type LanguageId,
} from "../editor/types";
import type { OpenRecord } from "../session";
import type { Sample } from "./samples";

type Tab = "status" | "problems" | "diagnostics";

interface BottomPanelProps {
  editor: EditorKind;
  sample: Sample;
  language: LanguageId;
  cursor: { line: number; column: number };
  selectionLength: number;
  readOnly: boolean;
  modified: boolean;
  focused: boolean;
  ready: boolean;
  error: string | null;
  autoHiddenText: string | null;
  showSampleDiagnostics: boolean;
  opens: OpenRecord[];
  /** Tanılama sekmesi açıkken saniyede bir okunur. */
  readWorkers: () => { created: number; active: number };
  readHeapMiB: () => number | null;
  measurementStatus: string;
  readMeasurementJson: () => string;
  typingSample: string;
  onReadOnlyChange: (value: boolean) => void;
  onShowSampleDiagnostics: (value: boolean) => void;
  onGoToLine: (line: number) => void;
  onStartTyping: () => void;
  onFinishTyping: () => void;
  onRunScenario: () => void;
}

const TAB_LABELS: Record<Tab, string> = {
  status: "Durum",
  problems: "Örnek hatalar",
  diagnostics: "Tanılama",
};

const SEVERITY_LABEL = {
  error: "Hata",
  warning: "Uyarı",
  info: "Bilgi",
} as const;

export function BottomPanel(props: BottomPanelProps) {
  const [tab, setTab] = useState<Tab>("status");
  const tabs = Object.keys(TAB_LABELS) as Tab[];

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
        {tab === "status" && <StatusTab {...props} />}
        {tab === "problems" && <ProblemsTab {...props} />}
        {tab === "diagnostics" && <DiagnosticsTab {...props} />}
      </div>
    </div>
  );
}

function StatusTab(props: BottomPanelProps) {
  return (
    <div className="pb-status">
      <dl className="pb-status-grid">
        <div>
          <dt>Editör</dt>
          <dd>{EDITOR_LABELS[props.editor]}</dd>
        </div>
        <div>
          <dt>Durum</dt>
          <dd>
            {props.error ? "Yüklenemedi" : props.ready ? "Hazır" : "Yükleniyor"}
          </dd>
        </div>
        <div>
          <dt>Dosya</dt>
          <dd>
            {props.sample.fileName}
            {props.modified ? " · değiştirildi" : ""}
          </dd>
        </div>
        <div>
          <dt>Dil</dt>
          <dd>{LANGUAGE_LABELS[props.language]}</dd>
        </div>
        <div>
          <dt>Konum</dt>
          <dd>
            Satır {props.cursor.line}, Sütun {props.cursor.column}
          </dd>
        </div>
        <div>
          <dt>Seçim</dt>
          <dd>{props.selectionLength} karakter</dd>
        </div>
        <div>
          <dt>Odak</dt>
          <dd>{props.focused ? "Editörde" : "Editör dışında"}</dd>
        </div>
      </dl>
      <label className="pb-check">
        <input
          type="checkbox"
          checked={props.readOnly}
          disabled={!props.ready}
          onChange={(e) => props.onReadOnlyChange(e.target.checked)}
        />
        Salt okunur
      </label>
      <p className="pb-hint">
        Editörden Tab ile çıkmak için: CodeMirror'da önce Esc, sonra Tab.
        Monaco'da Ctrl+M Tab tuşunu odak geçişine çevirir. Bul: Ctrl+F,
        değiştir: Monaco'da Ctrl+H, CodeMirror'da bul panelindeki değiştir
        alanı.
      </p>
      {props.autoHiddenText && (
        <p className="pb-hint" role="status">
          {props.autoHiddenText}
        </p>
      )}
      {props.error && (
        <p className="pb-error" role="alert">
          {props.error}
        </p>
      )}
    </div>
  );
}

function ProblemsTab(props: BottomPanelProps) {
  const list = props.sample.diagnostics;
  return (
    <div>
      <p className="pb-label-note">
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
      <p className="pb-label-note">
        Geliştirme ölçümleri. Sonuçlar tools/performance betiği tarafından
        okunur.
      </p>
      <div className="pb-diag-actions">
        <button
          type="button"
          className="pb-secondary"
          disabled={!props.ready}
          onClick={props.onStartTyping}
        >
          Yazma testini başlat
        </button>
        <button
          type="button"
          className="pb-secondary"
          disabled={!props.ready}
          onClick={props.onFinishTyping}
        >
          Yazma testini bitir
        </button>
        <button
          type="button"
          className="pb-secondary"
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
