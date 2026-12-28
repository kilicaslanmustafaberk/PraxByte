import { useId, useState } from "react";
import { cev } from "../dil";
import { buyukSayi, PARCALAR, sayiYaz } from "./parcalar";
import type { Bulgu, Parca } from "./tip";

/** Parçanın değeri: hazır değerler listeden, sürekli değerler kaydırıcıyla seçilir. */
export function Ayar(p: { p: Parca; onDeger: (n: number) => void }) {
  const id = useId();
  const b = PARCALAR[p.p.tur].deger;
  if (!b) return null;
  if (p.p.tur === "pir")
    return (
      <label className="pb-dv-ayar">
        <input
          type="checkbox"
          checked={p.p.deger > 0}
          onChange={(e) => p.onDeger(e.target.checked ? 1 : 0)}
        />
        {b.ad} <small>({p.p.id})</small>
      </label>
    );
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

/** Bulgular sorunun yerini söyler; neden ve çözüm öğrenci isteyince açılır (0.9.9). */
export function BulguListesi(p: {
  l: Bulgu[];
  onDers?: (id: string) => void;
  onSec?: (id: string) => void;
}) {
  // Üç aşama: önce sorunun yeri ve adı, istenince nedeni, en son çözümü.
  const [acik, setAcik] = useState<Record<string, number>>({});
  const asama = (id: string) => acik[id] ?? 0;
  const ilerle = (id: string) =>
    setAcik((e) => ({ ...e, [id]: (e[id] ?? 0) + 1 }));
  if (!p.l.length) return null;
  return (
    <ul className="pb-dv-bulgu">
      {p.l.map((b) => (
        <li key={b.id} data-tur={b.tur}>
          <strong>{b.ad}</strong>
          {asama(b.id) > 0 && <p>{b.neden}</p>}
          {asama(b.id) > 1 && <p>{b.oneri}</p>}
          <div>
            {asama(b.id) < 2 && (
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => ilerle(b.id)}
              >
                {asama(b.id) ? cev("Çözümü göster") : cev("Neden?")}
              </button>
            )}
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
