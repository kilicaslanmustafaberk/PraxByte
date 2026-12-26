import { useId, useMemo, useState } from "react";
import { cev, cevAd } from "../dil";
import { Konsol, useJsKosu } from "../jslab/Kosu";
import type { Section } from "../lessons/types";
import { sayfaOku } from "./belge";
import { CIHAZLAR, type Cihaz, Onizleme } from "./Onizleme";
import { webLabaTasi } from "./tasi";
import { WebKodu } from "./WebKodu";

type Dil = "html" | "css" | "js";
const ADLAR: Record<Dil, string> = {
  html: "HTML",
  css: "CSS",
  js: "JavaScript",
};

/** Ders içindeki web örneği: kod sekmeleri ve yanında tarayıcının çizdiği sayfa. */
export default function WebOrnek(p: {
  s: Section;
  ad: string;
  onLab?: () => void;
}) {
  const asil = useMemo(
    () => ({
      html: p.s.web?.html ?? "",
      css: p.s.web?.css ?? "",
      js: p.s.web?.js ?? "",
    }),
    [p.s.web],
  );
  const [kod, setKod] = useState(asil);
  const [duzenle, setDuzenle] = useState(false);
  const diller = (["html", "css", "js"] as const).filter((d) => asil[d]);
  const [dil, setDil] = useState<Dil>(p.s.web?.ac ?? diller[0] ?? "html");
  const [cihaz, setCihaz] = useState<Cihaz>("serbest");
  const [ileti, setIleti] = useState("");
  const kosu = useJsKosu();
  const id = useId();
  const calistir = () => {
    const s = sayfaOku(kod.html);
    kosu.baslat({
      kod: `${s.js}\n${kod.js}`.trim(),
      html: s.govde,
      web: { govde: s.govdeNitelik, baslik: s.baslik },
    });
  };
  const degisti = kod !== asil;
  return (
    <div className="pb-web-ornek">
      <div className="pb-js-sekme">
        {diller.map((d) => (
          <button
            key={d}
            type="button"
            className="pb-button"
            aria-pressed={dil === d}
            onClick={() => setDil(d)}
          >
            {ADLAR[d]}
          </button>
        ))}
      </div>
      {duzenle ? (
        <>
          <label className="pb-sr" htmlFor={id}>
            {cev("{0} kodu", ADLAR[dil])}
          </label>
          <textarea
            id={id}
            className="pb-js-duzenle"
            value={kod[dil]}
            spellCheck={false}
            rows={Math.min(22, kod[dil].split("\n").length + 1)}
            onChange={(e) => {
              setKod({ ...kod, [dil]: e.target.value });
              if (dil !== "css") kosu.temizle();
            }}
          />
        </>
      ) : (
        <WebKodu kod={kod[dil]} dil={dil} />
      )}
      {p.s.web?.genis && (
        <fieldset className="pb-web-cihaz">
          <legend className="pb-gizli">{cev("Önizleme genişliği")}</legend>
          {CIHAZLAR.map(([k, ad]) => (
            <button
              key={k}
              type="button"
              className="pb-button"
              aria-pressed={cihaz === k}
              onClick={() => setCihaz(k)}
            >
              {ad}
            </button>
          ))}
        </fieldset>
      )}
      <Onizleme
        html={kod.html}
        css={kod.css}
        ad={cev("Önizleme: {0}", p.s.heading)}
        cihaz={cihaz}
        program={
          kosu.d.sayfa.length
            ? { sayfa: kosu.d.sayfa, gonder: kosu.olay }
            : null
        }
        onIleti={setIleti}
      />
      {ileti && (
        <p className="pb-js-durum" role="status">
          {ileti}
        </p>
      )}
      <div className="pb-js-dugmeler">
        {asil.js && (
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={calistir}
          >
            {cev("Çalıştır")}
          </button>
        )}
        <button
          type="button"
          className="pb-button"
          onClick={() => setDuzenle(!duzenle)}
        >
          {duzenle ? cev("Düzenlemeyi bitir") : cev("Kodu değiştir")}
        </button>
        {degisti && (
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              setKod(asil);
              kosu.temizle();
            }}
          >
            {cev("Asıl koda dön")}
          </button>
        )}
        {p.onLab && (
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              webLabaTasi({ ad: p.ad, ...kod });
              p.onLab?.();
            }}
          >
            {cev("Laboratuvarda aç")}
          </button>
        )}
      </div>
      {kosu.d.durum !== "yok" && <Konsol kosu={kosu} />}
      {p.s.web?.not && <p className="pb-demo-note">{cevAd(p.s.web.not)}</p>}
    </div>
  );
}
