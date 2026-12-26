import { useId } from "react";
import { cev } from "../dil";
import { buyukSayi, PARCALAR, sayiYaz } from "./parcalar";
import type { Bulgu, Parca } from "./tip";

/** Parçanın değeri: hazır değerler listeden, sürekli değerler kaydırıcıyla seçilir. */
export function Ayar(p: { p: Parca; onDeger: (n: number) => void }) {
  const id = useId();
  const b = PARCALAR[p.p.tur].deger;
  if (!b) return null;
  const yaz = (n: number) =>
    b.birim === "Ω"
      ? `${buyukSayi(n)}Ω`
      : b.birim === "%"
        ? `%${n}`
        : `${sayiYaz(n)} ${b.birim}`;
  return (
    <div className="pb-dv-ayar">
      <label htmlFor={id}>
        {b.ad} <small>({p.p.id})</small>
      </label>
      {b.secenek ? (
        <select
          id={id}
          className="pb-input"
          value={p.p.deger}
          onChange={(e) => p.onDeger(Number(e.target.value))}
        >
          {[...new Set([...b.secenek, p.p.deger])]
            .sort((x, y) => x - y)
            .map((n) => (
              <option key={n} value={n}>
                {yaz(n)}
              </option>
            ))}
        </select>
      ) : (
        <>
          <input
            id={id}
            type="range"
            min={b.enAz}
            max={b.enCok}
            step={b.adim ?? 1}
            value={p.p.deger}
            aria-valuetext={yaz(p.p.deger)}
            onChange={(e) => p.onDeger(Number(e.target.value))}
          />
          <output htmlFor={id}>{yaz(p.p.deger)}</output>
        </>
      )}
    </div>
  );
}

export function BulguListesi(p: {
  l: Bulgu[];
  onDers?: (id: string) => void;
  onSec?: (id: string) => void;
}) {
  if (!p.l.length) return null;
  return (
    <ul className="pb-dv-bulgu">
      {p.l.map((b) => (
        <li key={b.id} data-tur={b.tur}>
          <strong>{b.ad}</strong>
          <p>{b.neden}</p>
          <p>{b.oneri}</p>
          <div>
            {b.parca && p.onSec && (
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => p.onSec?.(b.parca as string)}
              >
                {cev("Parçayı göster")}
              </button>
            )}
            {b.ders && p.onDers && (
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => p.onDers?.(b.ders as string)}
              >
                {cev("Konunun dersini aç")}
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
