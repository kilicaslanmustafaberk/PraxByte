import { useState } from "react";
import { cev } from "../dil";
import { hex } from "./bicim";
import { bitAcik, sonCikislar, yananParcalar } from "./pano.ts";
import type { PortIslemi } from "./types";

const BITLER = [7, 6, 5, 4, 3, 2, 1, 0];

/** Yedi parçanın yerleri (a–g); sıra bit sırasıdır. */
const PARCALAR = [
  "M7 4H25L22 8H10Z",
  "M27 6V22L23 19V9Z",
  "M27 26V42L23 39V29Z",
  "M7 44H25L22 40H10Z",
  "M5 26V42L9 39V29Z",
  "M5 6V22L9 19V9Z",
  "M8 24L10 22H22L24 24L22 26H10Z",
];

export function Gosterge({ deger }: { deger: number }) {
  const yanan = yananParcalar(deger);
  return (
    <svg
      className="lab-gosterge"
      viewBox="0 0 36 48"
      role="img"
      aria-label={
        yanan.length
          ? cev("Yanan parçalar: {0}", yanan.join(", "))
          : cev("Bütün parçalar sönük")
      }
    >
      {PARCALAR.map((d, i) => (
        <path key={d} d={d} data-yanik={bitAcik(deger, i)} />
      ))}
      <circle cx="32" cy="43" r="2.4" data-yanik={bitAcik(deger, 7)} />
    </svg>
  );
}

/** Portlara en son yazılan baytlar: sekiz LED ya da yedi parçalı gösterge (0.9.5). */
export function SanalPano({ islemler }: { islemler: readonly PortIslemi[] }) {
  const [gorunum, setGorunum] = useState<"led" | "gosterge">("led");
  /** Kaçıncı OUT komutundan sonraki durum gösteriliyor? null: sonuncusu. */
  const [an, setAn] = useState<number | null>(null);
  const cikislar = islemler.filter((o) => o.yon === "cikis");
  const kacinci = Math.min(an ?? cikislar.length, cikislar.length);
  const l = sonCikislar(cikislar.slice(0, kacinci));
  if (!cikislar.length) return null;
  return (
    <section className="lab-pano" aria-label={cev("Sanal pano")}>
      <div className="lab-pano-ust">
        <b>{cev("Sanal pano")}</b>
        <fieldset className="lab-pano-sec">
          <legend className="pb-sr">{cev("Panonun görünümü")}</legend>
          {(
            [
              ["led", cev("LED")],
              ["gosterge", cev("Gösterge")],
            ] as const
          ).map(([id, ad]) => (
            <button
              key={id}
              type="button"
              className="pb-button lab-kucuk"
              aria-pressed={gorunum === id}
              onClick={() => setGorunum(id)}
            >
              {ad}
            </button>
          ))}
        </fieldset>
      </div>
      {cikislar.length > 1 && (
        <label className="lab-pano-an">
          <span>{cev("Yazma {0} / {1}", kacinci, cikislar.length)}</span>
          <input
            type="range"
            min={1}
            max={cikislar.length}
            value={kacinci}
            onChange={(e) => {
              const n = Number(e.target.value);
              setAn(n === cikislar.length ? null : n);
            }}
          />
        </label>
      )}
      <ul className="lab-pano-liste">
        {l.map(({ port, deger }) => (
          <li key={port} data-port={hex(port)}>
            <span className="lab-pano-ad">
              {cev("{0}h portu", hex(port).replace(/^0+(?=..)/, ""))}
              <b>{hex(deger, 2)}h</b>
            </span>
            {gorunum === "gosterge" ? (
              <Gosterge deger={deger} />
            ) : (
              <span
                className="lab-ledler"
                role="img"
                aria-label={cev(
                  "Yanan LED’ler: {0}",
                  BITLER.filter((b) => bitAcik(deger, b)).join(", ") ||
                    cev("yok"),
                )}
              >
                {BITLER.map((b) => (
                  <span key={b} data-yanik={bitAcik(deger, b)}>
                    <i />
                    <small>{b}</small>
                  </span>
                ))}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Giriş baytını bit bit hazırlayan sekiz anahtar. */
export function Anahtarlar({
  deger,
  degistir,
}: {
  deger: number;
  degistir: (d: number) => void;
}) {
  return (
    <fieldset className="lab-anahtarlar">
      <legend>{cev("Anahtarlar")}</legend>
      {BITLER.map((b) => (
        <button
          key={b}
          type="button"
          role="switch"
          aria-checked={bitAcik(deger, b)}
          aria-label={cev("Bit {0}", b)}
          onClick={() => degistir(deger ^ (1 << b))}
        >
          <i />
          <small>{b}</small>
        </button>
      ))}
    </fieldset>
  );
}
