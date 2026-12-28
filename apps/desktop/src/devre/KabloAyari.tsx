import { useId } from "react";
import { cev } from "../dil";
import {
  gecerliRenk,
  KABLO_ADI_SINIRI,
  KABLO_PALETI,
  KALINLIKLAR,
  kabloAdi,
  renkAdi,
  turRengi,
} from "./kablo";
import type { Kablo } from "./tip";

/** Renk düğmeleri: ad her zaman yazıyla da görünür, oklarla gezilir. */
export function RenkSecici(p: {
  ad: string;
  renk: Kablo["renk"];
  /** Seçili kabloların renkleri farklıysa hiçbiri işaretlenmez. */
  karisik?: boolean;
  onRenk: (renk: string) => void;
}) {
  const grup = useId();
  const secili = p.karisik ? null : gecerliRenk(p.renk) ? p.renk : "";
  const ozel = secili?.startsWith("#") ? secili : null;
  return (
    <fieldset className="pb-dv-renkler">
      <legend>
        {p.ad}: <strong>{p.karisik ? cev("farklı") : renkAdi(p.renk)}</strong>
      </legend>
      <div>
        <label className="pb-dv-renk" title={cev("kendiliğinden")}>
          <input
            type="radio"
            name={grup}
            className="pb-sr"
            aria-label={cev("kendiliğinden")}
            checked={secili === ""}
            onChange={() => p.onRenk("")}
          />
          <span data-oto>{cev("oto")}</span>
        </label>
        {KABLO_PALETI.map(([k, ad, hex]) => (
          <label key={k} className="pb-dv-renk" title={ad}>
            <input
              type="radio"
              name={grup}
              className="pb-sr"
              aria-label={ad}
              checked={secili === k}
              onChange={() => p.onRenk(k)}
            />
            <span style={{ background: hex }} />
          </label>
        ))}
        <label className="pb-dv-ozel" data-secili={!!ozel || undefined}>
          {cev("Özel")}
          <input
            type="color"
            value={ozel ?? "#7aa2e8"}
            aria-label={cev("Özel renk")}
            onChange={(e) => p.onRenk(e.target.value)}
          />
        </label>
      </div>
    </fieldset>
  );
}

/** Seçili kabloların görünümü. Elektriksel bağlantı değişmez. */
export function KabloAyari(p: {
  kablolar: Kablo[];
  onDegis: (g: { renk?: string; ad?: string; kalin?: string }) => void;
}) {
  const [ilk] = p.kablolar;
  if (!ilk) return null;
  const ayni = (al: (k: Kablo) => unknown) =>
    p.kablolar.every((k) => al(k) === al(ilk));
  return (
    <>
      <RenkSecici
        ad={cev("Renk")}
        renk={ilk.renk}
        karisik={!ayni((k) => k.renk)}
        onRenk={(renk) => p.onDegis({ renk })}
      />
      <p className="pb-dv-renk-not">
        {cev(
          "Kırmızı besleme, siyah GND için alışılmış renktir; zorunlu değildir. Renk devrenin çalışmasını etkilemez.",
        )}
      </p>
      <div className="pb-dv-ayarlar">
        {p.kablolar.length === 1 && (
          <label className="pb-dv-ayar">
            {cev("Kablonun adı")}
            <input
              className="pb-input"
              value={kabloAdi(ilk)}
              maxLength={KABLO_ADI_SINIRI}
              placeholder={cev("örneğin sinyal")}
              onChange={(e) => p.onDegis({ ad: e.target.value })}
            />
          </label>
        )}
        <label className="pb-dv-ayar">
          {cev("Kalınlık")}
          <select
            className="pb-input"
            value={ayni((k) => k.kalin) ? (ilk.kalin ?? "normal") : ""}
            onChange={(e) => p.onDegis({ kalin: e.target.value })}
          >
            {!ayni((k) => k.kalin) && (
              <option value="" disabled>
                {cev("farklı")}
              </option>
            )}
            {KALINLIKLAR.map(([k, ad]) => (
              <option key={k} value={k}>
                {ad}
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  );
}

/** Listede kablonun rengi ve adı; renk yazıyla da verilir. */
export const KabloEtiketi = (p: { k: Kablo; tur: string }) => (
  <>
    <span
      className="pb-dv-renk-nokta"
      style={{ background: turRengi(p.tur) }}
      title={renkAdi(p.k.renk)}
    />
    {`${p.k.a} – ${p.k.b}`}
    {kabloAdi(p.k) && <em> {kabloAdi(p.k)}</em>}
  </>
);
