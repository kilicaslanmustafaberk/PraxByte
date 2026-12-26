import { useCallback, useId, useMemo, useState } from "react";
import { cev } from "../dil";
import type { SayfaDugumu } from "../jslab/motor/motor";
import { sayfaOku } from "./belge";
import {
  cssYaz,
  kazanan,
  ozgulluk,
  WEB_GORSELLERI,
  type WebGorseli,
} from "./gorseller";
import { OgeAgaci } from "./Ogeler";
import { type KutuOlcusu, Onizleme, olc } from "./Onizleme";
import { WebKodu } from "./WebKodu";

/** Kenar boşluğu, kenar çizgisi, iç boşluk ve içerik: tarayıcının hesapladığı değerlerle iç içe çizilir. */
function KutuCizimi({ o }: { o: KutuOlcusu }) {
  const kat = (sinif: string, ad: string, d: number[], ic: React.ReactNode) => (
    <div className={`pb-kutu-kat pb-kutu-${sinif}`}>
      <span>
        {ad} {d[0]}
      </span>
      {ic}
    </div>
  );
  const en =
    o.g + [o.ic, o.kenar].reduce((t, d) => t + (d[1] ?? 0) + (d[3] ?? 0), 0);
  return (
    <div className="pb-kutu-cizim">
      {kat(
        "dis",
        "margin",
        o.dis,
        kat(
          "kenar",
          "border",
          o.kenar,
          kat(
            "ic",
            "padding",
            o.ic,
            <div className="pb-kutu-icerik">
              {o.g} × {o.y}
            </div>,
          ),
        ),
      )}
      <p>
        {cev(
          "Görünen genişlik: {0} içerik + {1} padding + {2} border = {3} px",
          o.g,
          (o.ic[1] ?? 0) + (o.ic[3] ?? 0),
          (o.kenar[1] ?? 0) + (o.kenar[3] ?? 0),
          en,
        )}
      </p>
    </div>
  );
}

function Gorsel({ g }: { g: WebGorseli }) {
  const ilk = useMemo(
    () => Object.fromEntries(g.denetimler.map((d) => [d.ad, d.ilk])),
    [g],
  );
  const [d, setD] = useState<Record<string, string | number>>(ilk);
  const [en, setEn] = useState(g.genislik?.[2] ?? 0);
  const [secici, setSecici] = useState(g.seciciler?.[0] ?? "");
  const [acik, setAcik] = useState(() => g.kurallar?.map(() => true) ?? []);
  const [secili, setSecili] = useState<number | null>(null);
  const [ustunde, setUstunde] = useState<number | null>(null);
  const [olculer, setOlculer] = useState<KutuOlcusu | null>(null);
  const id = useId();
  const agac = useMemo(() => sayfaOku(g.html).agac as SayfaDugumu[], [g]);
  const gecerli = useMemo(() => {
    try {
      document.createDocumentFragment().querySelector(secici);
      return !!secici.trim();
    } catch {
      return false;
    }
  }, [secici]);
  const bulunan = useMemo(() => {
    if (g.gorunum !== "secici" || !gecerli) return 0;
    const b = new DOMParser().parseFromString(g.html, "text/html");
    return b.body.querySelectorAll(secici).length;
  }, [g, secici, gecerli]);
  const kurallar = (g.kurallar ?? []).map((k, i) => ({
    ...k,
    acik: !!acik[i],
  }));
  const kazanir = kazanan(kurallar);
  const css = [
    cssYaz(g, d),
    ...kurallar
      .filter((k) => k.acik)
      .map((k) => `${k.secici} { ${k.bildirim}; }`),
    g.gorunum === "secici" && gecerli
      ? `body :is(${secici}) { outline: 3px solid #b3261e; background: #ffe3e0; }`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
  const cizildi = useCallback(
    (s: { belge: () => Document | null }) => {
      const e = g.olc ? s.belge()?.querySelector(g.olc) : null;
      if (e) setOlculer(olc(e));
    },
    [g],
  );
  const onizleme = (
    <Onizleme
      html={g.html}
      css={css}
      ad={cev("Önizleme: {0}", g.ad)}
      cihaz="serbest"
      program={null}
      isaret={ustunde ?? secili}
      onCizildi={cizildi}
    />
  );
  return (
    <figure className="pb-web-gorsel">
      <figcaption>
        <h3>{g.ad}</h3>
        <details>
          <summary>{cev("Önce tahmin et: {0}", g.soru)}</summary>
          <p>{g.yanit}</p>
        </details>
      </figcaption>
      {g.denetimler.length > 0 && (
        <div className="pb-web-denetimler">
          {g.denetimler.map((x) => (
            <label key={x.ad} htmlFor={`${id}${x.ad}`}>
              <code>{x.etiket}</code>
              {x.tur === "sec" ? (
                <select
                  id={`${id}${x.ad}`}
                  className="pb-input"
                  value={d[x.ad]}
                  onChange={(e) => setD({ ...d, [x.ad]: e.target.value })}
                >
                  {x.secenek.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              ) : (
                <span>
                  <input
                    id={`${id}${x.ad}`}
                    type="range"
                    min={x.min}
                    max={x.max}
                    step={x.adim}
                    value={d[x.ad]}
                    aria-valuetext={`${d[x.ad]}${x.birim}`}
                    onChange={(e) =>
                      setD({ ...d, [x.ad]: Number(e.target.value) })
                    }
                  />
                  <output>
                    {d[x.ad]}
                    {x.birim}
                  </output>
                </span>
              )}
            </label>
          ))}
        </div>
      )}
      {g.genislik && (
        <label className="pb-web-genislik">
          {cev("Sayfa genişliği: {0} px", en)}
          <input
            type="range"
            min={g.genislik[0]}
            max={g.genislik[1]}
            value={en}
            onChange={(e) => setEn(Number(e.target.value))}
          />
        </label>
      )}
      {g.gorunum === "secici" && (
        <div className="pb-web-secici">
          <label htmlFor={`${id}s`}>{cev("Seçici")}</label>
          <input
            id={`${id}s`}
            className="pb-input"
            value={secici}
            maxLength={60}
            spellCheck={false}
            onChange={(e) => setSecici(e.target.value)}
          />
          <span role="status">
            {gecerli
              ? cev("{0} öğe bulundu", bulunan)
              : cev("Bu seçici okunamadı.")}
          </span>
          <div>
            {g.seciciler?.map((s) => (
              <button
                key={s}
                type="button"
                className="pb-button"
                aria-pressed={s === secici}
                onClick={() => setSecici(s)}
              >
                <code>{s}</code>
              </button>
            ))}
          </div>
        </div>
      )}
      {g.gorunum === "ozgulluk" && (
        <table className="pb-lesson-table">
          <thead>
            <tr>
              <th scope="col">{cev("Kural")}</th>
              <th scope="col">id, class, {cev("etiket")}</th>
              <th scope="col">{cev("Sonuç")}</th>
            </tr>
          </thead>
          <tbody>
            {kurallar.map((k, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: kuralların yazılış sırası anlamlıdır
              <tr key={i} data-kazanan={i === kazanir || undefined}>
                <td>
                  <label>
                    <input
                      type="checkbox"
                      checked={k.acik}
                      onChange={() =>
                        setAcik(acik.map((a, j) => (j === i ? !a : a)))
                      }
                    />{" "}
                    <code>
                      {k.secici} {"{"} {k.bildirim} {"}"}
                    </code>
                  </label>
                </td>
                <td>{ozgulluk(k.secici).join(", ")}</td>
                <td>
                  {!k.acik
                    ? cev("kapalı")
                    : i === kazanir
                      ? cev("Kazandı: {0}", k.ad)
                      : cev("geride kaldı")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div
        className="pb-web-gorsel-govde"
        data-genis={!!g.genislik || undefined}
      >
        <div>
          {g.gorunum === "agac" || g.gorunum === "secici" ? (
            <>
              <WebKodu kod={g.html} dil="html" />
              {g.gorunum === "agac" && (
                <OgeAgaci
                  agac={agac}
                  secili={secili}
                  onSec={(n) => setSecili(n === secili ? null : n)}
                  onUstunde={setUstunde}
                />
              )}
            </>
          ) : (
            <WebKodu
              kod={g.gorunum === "ozgulluk" ? g.html : cssYaz(g, d)}
              dil={g.gorunum === "ozgulluk" ? "html" : "css"}
            />
          )}
        </div>
        <div>
          {g.genislik ? (
            <div className="pb-web-kaydir">
              <div style={{ width: en }}>{onizleme}</div>
            </div>
          ) : (
            onizleme
          )}
          {g.gorunum === "kutu" && olculer && <KutuCizimi o={olculer} />}
          {g.gorunum !== "kutu" && olculer && (
            <p className="pb-js-durum">
              {cev(
                "Tarayıcının ölçtüğü {0}: {1} × {2} px",
                olculer.ad,
                olculer.g,
                olculer.y,
              )}
            </p>
          )}
        </div>
      </div>
      {g.denetimler.length > 0 && d !== ilk && (
        <button
          type="button"
          className="pb-button"
          onClick={() => {
            setD(ilk);
            setEn(g.genislik?.[2] ?? 0);
          }}
        >
          {cev("Başlangıç değerlerine dön")}
        </button>
      )}
    </figure>
  );
}

export default function WebGorsel({ ders }: { ders: string }) {
  return WEB_GORSELLERI.filter((g) => g.ders === ders).map((g) => (
    <Gorsel key={g.id} g={g} />
  ));
}
