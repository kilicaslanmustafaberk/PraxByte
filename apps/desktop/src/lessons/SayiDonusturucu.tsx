import { useState } from "react";
import { metinler } from "../dil";
import { donustur, type Genislik, sayiOku } from "./sayiDonustur.ts";

/** Bir sayıyı üç tabanda, işaretli ve işaretsiz gösterir; bitlere basılarak da değiştirilir (0.9.4). */
export default function SayiDonusturucu() {
  const t = metinler().sayi;
  const [yazi, setYazi] = useState("0FFh");
  const [g, setG] = useState<Genislik>(8);
  const n = sayiOku(yazi);
  const d = n === null ? null : donustur(n, g);
  return (
    <div className="pb-lesson-page">
      <h1>{t.baslik}</h1>
      <p className="pb-lesson-summary">{t.giris}</p>
      <div className="pb-filtreler">
        <label className="pb-secim">
          <span>{t.sayi}</span>
          <input
            value={yazi}
            maxLength={24}
            spellCheck={false}
            aria-invalid={!d}
            aria-describedby="pb-sayi-ileti"
            onChange={(e) => setYazi(e.target.value)}
          />
        </label>
        <label className="pb-secim">
          <span>{t.genislik}</span>
          <select
            value={g}
            onChange={(e) => setG(Number(e.target.value) as Genislik)}
          >
            <option value={8}>{t.bit(8)}</option>
            <option value={16}>{t.bit(16)}</option>
          </select>
        </label>
      </div>
      <p id="pb-sayi-ileti" role="status">
        {n === null
          ? t.taninmadi
          : d
            ? d.isaretli < 0
              ? t.eksi(d.isaretli, d.deger, g)
              : t.arti
            : t.sigmaz(g)}
      </p>
      {d && (
        <>
          <fieldset className="pb-bitler">
            <legend>{t.bitler}</legend>
            {[...d.ikilik].map((b, i) => {
              const yer = g - 1 - i;
              return (
                <button
                  key={yer}
                  type="button"
                  aria-pressed={b === "1"}
                  aria-label={t.bitAdi(yer, b)}
                  title={`2^${yer} = ${2 ** yer}`}
                  onClick={() => {
                    const s = b === "1" ? -(2 ** yer) : 2 ** yer;
                    setYazi(String(d.deger + s));
                  }}
                >
                  {b}
                  <small>{yer}</small>
                </button>
              );
            })}
          </fieldset>
          <table className="pb-lesson-table">
            <tbody>
              {(
                [
                  [t.isaretsiz, d.deger],
                  [t.isaretli, d.isaretli],
                  [
                    t.tumleyen,
                    t.tumleyenDeger(d.tumleyen.ters, d.tumleyen.sonuc),
                  ],
                  [t.onaltilik, d.nasm],
                  [t.ikilik, `${d.ikilik.match(/.{4}/g)?.join(" ")}b`],
                  ...(g === 16
                    ? [[t.bellek, d.baytlar.map((x) => `${x}h`).join(" ")]]
                    : []),
                  ...(d.karakter ? [[t.karakter, `'${d.karakter}'`]] : []),
                ] as [string, string | number][]
              ).map(([ad, v]) => (
                <tr key={ad}>
                  <th scope="row">{ad}</th>
                  <td>
                    <code>{v}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
