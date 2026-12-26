import { useEffect, useRef, useState } from "react";
import { DEFAULT_LAB, LAB_UI_SCALES, type LabUiScale } from "../app/settings";
import { updateSettings, useSettings } from "../app/settingsStore";
import { cev } from "../dil";
import { DEFAULT_FONT_SIZE, FONT_SIZES } from "../editor/types";

/**
 * 0.6C.14H.1: laboratuvarın yazı boyutu tercihleri. Editör yazısı mevcut `editor.fontSize`
 * profil ayarını kullanır; arayüz ölçeği yalnız laboratuvar panellerine uygulanır ve Windows
 * ölçeklendirmesinden ayrıdır. Tercihler profil ayarlarında saklanır.
 */
export function LabGorunum() {
  const { settings } = useSettings();
  const [acik, setAcik] = useState(false);
  const kutu = useRef<HTMLDivElement>(null);
  const yazi = settings.editor.fontSize;
  const olcek = settings.lab.uiScale;
  const windows = Math.round(window.devicePixelRatio * 100);

  useEffect(() => {
    if (!acik) return;
    const kapat = (e: MouseEvent) => {
      if (!kutu.current?.contains(e.target as Node)) setAcik(false);
    };
    const tus = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        kutu.current?.contains(document.activeElement)
      ) {
        e.stopPropagation();
        setAcik(false);
      }
    };
    document.addEventListener("mousedown", kapat);
    document.addEventListener("keydown", tus, true);
    return () => {
      document.removeEventListener("mousedown", kapat);
      document.removeEventListener("keydown", tus, true);
    };
  }, [acik]);

  const yaziAdim = (yon: 1 | -1) => {
    const i = FONT_SIZES.indexOf(yazi as (typeof FONT_SIZES)[number]);
    const yeni =
      FONT_SIZES[Math.min(FONT_SIZES.length - 1, Math.max(0, i + yon))];
    if (yeni !== undefined)
      updateSettings((s) => ({
        ...s,
        editor: { ...s.editor, fontSize: yeni },
      }));
  };
  const olcekAdim = (yon: 1 | -1) => {
    const i = LAB_UI_SCALES.indexOf(olcek);
    const yeni: LabUiScale | undefined =
      LAB_UI_SCALES[Math.min(LAB_UI_SCALES.length - 1, Math.max(0, i + yon))];
    if (yeni !== undefined)
      updateSettings((s) => ({ ...s, lab: { ...s.lab, uiScale: yeni } }));
  };

  return (
    <div className="lab-gorunum" ref={kutu}>
      <button
        type="button"
        className="pb-icon-button lab-gorunum-dugme"
        aria-expanded={acik}
        aria-controls="lab-gorunum-panel"
        aria-label={cev("Yazı boyutu")}
        title={cev("Yazı boyutu (editör ve arayüz)")}
        onClick={() => setAcik((a) => !a)}
      >
        <span aria-hidden="true">{"Aa"}</span>
      </button>
      {acik && (
        <fieldset id="lab-gorunum-panel" className="lab-gorunum-panel">
          <legend className="pb-sr">{cev("Yazı boyutu")}</legend>
          <div className="lab-gorunum-satir">
            <span>{cev("Editör yazısı")}</span>
            <button
              type="button"
              className="pb-button lab-kucuk"
              aria-label={cev("Editör yazısını küçült")}
              disabled={yazi <= FONT_SIZES[0]}
              onClick={() => yaziAdim(-1)}
            >
              −
            </button>
            <output data-lab-yazi={yazi}>{yazi} px</output>
            <button
              type="button"
              className="pb-button lab-kucuk"
              aria-label={cev("Editör yazısını büyüt")}
              disabled={yazi >= (FONT_SIZES.at(-1) ?? 0)}
              onClick={() => yaziAdim(1)}
            >
              +
            </button>
          </div>
          <div className="lab-gorunum-satir">
            <span>{cev("Arayüz yazısı")}</span>
            <button
              type="button"
              className="pb-button lab-kucuk"
              aria-label={cev("Arayüz yazısını küçült")}
              disabled={olcek <= LAB_UI_SCALES[0]}
              onClick={() => olcekAdim(-1)}
            >
              −
            </button>
            <output data-lab-olcek={olcek}>%{olcek}</output>
            <button
              type="button"
              className="pb-button lab-kucuk"
              aria-label={cev("Arayüz yazısını büyüt")}
              disabled={olcek >= (LAB_UI_SCALES.at(-1) ?? 0)}
              onClick={() => olcekAdim(1)}
            >
              +
            </button>
          </div>
          <p className="lab-not">
            {cev("Windows ölçeği %")}
            {windows}
            {cev(
              ". Buradaki ayarlar ona ek olarak yalnız uygulamada geçerlidir ve profilinize kaydedilir.",
            )}
          </p>
          <button
            type="button"
            className="pb-button lab-kucuk"
            onClick={() =>
              updateSettings((s) => ({
                ...s,
                editor: { ...s.editor, fontSize: DEFAULT_FONT_SIZE },
                lab: { ...s.lab, uiScale: DEFAULT_LAB.uiScale },
              }))
            }
          >
            {cev("Varsayılan yazı boyutlarına dön")}
          </button>
        </fieldset>
      )}
    </div>
  );
}
