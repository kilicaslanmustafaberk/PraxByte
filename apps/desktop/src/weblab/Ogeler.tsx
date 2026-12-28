import { useState } from "react";
import { cev } from "../dil";
import type { SayfaDugumu } from "../jslab/motor/motor";
import type { Oge } from "./belge";
import type { KutuOlcusu, Yerlesim } from "./Onizleme";

const adi = (o: Oge) =>
  `${o.e}${o.o.id ? `#${o.o.id}` : ""}${(o.o.class ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .map((c) => `.${c}`)
    .join("")}`;
const metni = (o: Oge) => {
  const t = o.k
    .filter((x) => typeof x === "string")
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return t.length > 32 ? `${t.slice(0, 31)}…` : t;
};

/** Sayfanın öğe ağacı (DOM). Bir öğe seçilince önizlemedeki yeri ve ölçüleri gösterilir. */
export function OgeAgaci(p: {
  agac: SayfaDugumu[];
  secili: number | null;
  onSec: (no: number) => void;
  onUstunde: (no: number | null) => void;
}) {
  const ciz = (l: SayfaDugumu[]) => {
    const o = l.filter((x): x is Oge => typeof x === "object");
    if (!o.length) return null;
    return (
      <ul>
        {o.map((x) => (
          <li key={x.n}>
            <button
              type="button"
              aria-pressed={p.secili === x.n}
              onClick={() => p.onSec(x.n)}
              onPointerEnter={() => p.onUstunde(x.n)}
              onPointerLeave={() => p.onUstunde(null)}
              onFocus={() => p.onUstunde(x.n)}
              onBlur={() => p.onUstunde(null)}
            >
              <code>{adi(x)}</code>
              {metni(x) && <small>{metni(x)}</small>}
            </button>
            {ciz(x.k)}
          </li>
        ))}
      </ul>
    );
  };
  return (
    <section className="pb-web-agac" aria-label={cev("Öğe ağacı")}>
      {ciz(p.agac)}
    </section>
  );
}

/** Flexbox ya da Grid kabının çocukları, tarayıcının yerleştirdiği hâliyle ve sırasıyla küçültülmüş çizilir (0.9.9). */
function YerlesimCizimi({ y }: { y: Yerlesim }) {
  const yatay = !/column/.test(y.ayar[0] ?? "");
  return (
    <section className="pb-yerlesim" aria-label={cev("Çocukların yerleşimi")}>
      <p>
        {y.tur === "flex"
          ? yatay
            ? cev("Flexbox kabı: çocuklar satır boyunca dizilir.")
            : cev("Flexbox kabı: çocuklar sütun boyunca dizilir.")
          : cev("Grid kabı: çocuklar satır ve sütunlara yerleşir.")}{" "}
        {cev("Boşluk (satır / sütun): {0} piksel.", y.bosluk)}
      </p>
      <svg
        viewBox={`-1 -1 ${y.en + 2} ${y.boy + 2}`}
        role="img"
        aria-label={cev("{0} çocuğun kap içindeki yeri", y.cocuklar.length)}
      >
        <rect width={y.en} height={y.boy} data-kap="" />
        {y.cocuklar.map((c, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: sıra numarası çocuğun kimliğidir
          <g key={i}>
            <rect x={c.x} y={c.y} width={c.en} height={c.boy} />
            <text
              x={c.x + c.en / 2}
              y={c.y + c.boy / 2}
              fontSize={Math.min(Math.max(y.en / 22, 11), c.boy * 0.8)}
            >
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
      <ul>
        {y.ayar.map((a) => (
          <li key={a}>
            <code>{a}</code>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Seçili öğenin kutu modeli; sayılar tarayıcının hesabıdır. */
export function KutuModeli({ o }: { o: KutuOlcusu }) {
  const [ayrinti, setAyrinti] = useState(false);
  const cerceve = (
    ad: string,
    tur: string,
    [u, s, a, l]: number[],
    ic: React.ReactNode,
  ) => (
    <div className="pb-kutu" data-kutu={tur}>
      <span className="pb-kutu-ad">{ad}</span>
      <span data-yon="u">{u}</span>
      <span data-yon="l">{l}</span>
      {ic}
      <span data-yon="s">{s}</span>
      <span data-yon="a">{a}</span>
    </div>
  );
  const top = (l: number[]) => (l[1] ?? 0) + (l[3] ?? 0);
  const dikey = (l: number[]) => (l[0] ?? 0) + (l[2] ?? 0);
  const yuvarla = (x: number) => Math.round(x * 10) / 10;
  return (
    <section className="pb-kutu-modeli" aria-label={cev("Kutu modeli")}>
      <p>
        <code>{o.ad}</code>
      </p>
      <div aria-hidden="true">
        {cerceve(
          "margin",
          "dis",
          o.dis,
          cerceve(
            "border",
            "kenar",
            o.kenar,
            cerceve(
              "padding",
              "ic",
              o.ic,
              <strong>{`${o.g} × ${o.y}`}</strong>,
            ),
          ),
        )}
      </div>
      <p className="pb-js-durum">
        {cev(
          "Görünen genişlik: içerik {0} + iç boşluk {1} + kenarlık {2} = {3} piksel. Yükseklik {4} piksel. Dış boşluk bunun dışındadır.",
          o.g,
          yuvarla(top(o.ic)),
          yuvarla(top(o.kenar)),
          yuvarla(o.g + top(o.ic) + top(o.kenar)),
          yuvarla(o.y + dikey(o.ic) + dikey(o.kenar)),
        )}
      </p>
      {o.kenar.some((x) => !Number.isInteger(x)) &&
        !Number.isInteger(window.devicePixelRatio) && (
          <p className="pb-js-durum">
            {cev(
              "Ekran ölçeğin %{0}. Bu ölçekte tarayıcı kenarlığı ekran noktalarına sığdırmak için biraz daraltabilir; kesirli sayı bundandır, kodunda hata yoktur.",
              Math.round(window.devicePixelRatio * 100),
            )}
          </p>
        )}
      {o.yerlesim && <YerlesimCizimi y={o.yerlesim} />}
      <button
        type="button"
        className="pb-metin-dugme"
        aria-expanded={ayrinti}
        onClick={() => setAyrinti(!ayrinti)}
      >
        {cev("Hesaplanan değerler")}
      </button>
      {ayrinti && (
        <dl className="pb-web-stil">
          {o.stil.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                <code>{v}</code>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
