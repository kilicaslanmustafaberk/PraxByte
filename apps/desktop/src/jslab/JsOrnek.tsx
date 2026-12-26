import { useId, useState } from "react";
import { cev, cevAd } from "../dil";
import { kodParcalari } from "../lessons/kodRengi";
import type { Section } from "../lessons/types";
import { Konsol, KosuSayfasi, useJsKosu } from "./Kosu";
import { laboratuvaraTasi } from "./tasi";

/** Ders içindeki JavaScript örneği: olduğu yerde değiştirilip çalıştırılır ya da laboratuvara taşınır. */
export default function JsOrnek(p: {
  s: Section;
  ad: string;
  onLab?: () => void;
}) {
  const { s } = p;
  const asil = (s.code ?? []).join("\n");
  const [kod, setKod] = useState<string | null>(null);
  const kosu = useJsKosu();
  const id = useId();
  const girdi = s.input;
  const calisiyor = kosu.d.durum === "calisiyor";
  return (
    <div className="pb-js-ornek">
      {kod === null ? (
        <pre className="pb-code">
          {asil.split("\n").map((l, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
            <code key={i}>
              {kodParcalari(l, "js").map((x, j) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
                <span key={j} data-sozcuk={x.tur}>
                  {x.t}
                </span>
              ))}
              {"\n"}
            </code>
          ))}
        </pre>
      ) : (
        <>
          <label className="pb-sr" htmlFor={id}>
            {cev("Örnek kodu")}
          </label>
          <textarea
            id={id}
            className="pb-js-duzenle"
            value={kod}
            spellCheck={false}
            rows={Math.min(24, kod.split("\n").length + 1)}
            onChange={(e) => setKod(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !e.ctrlKey) return;
              e.preventDefault();
              kosu.baslat({ kod, html: s.js?.html, girdi });
            }}
          />
        </>
      )}
      {s.js?.html && (
        <details className="pb-js-html">
          <summary>{cev("Sayfanın HTML kodu")}</summary>
          <pre className="pb-io">{s.js.html}</pre>
        </details>
      )}
      {girdi && (
        <div className="pb-io-block">
          <span>{cev("prompt sorularına verilen yanıtlar")}</span>
          <pre className="pb-io">{girdi.join("\n")}</pre>
        </div>
      )}
      <div className="pb-js-dugmeler">
        <button
          type="button"
          className="pb-button pb-button-primary"
          onClick={() =>
            calisiyor
              ? kosu.durdur()
              : kosu.baslat({ kod: kod ?? asil, html: s.js?.html, girdi })
          }
        >
          {calisiyor ? cev("Durdur") : cev("Çalıştır")}
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => {
            setKod(kod === null ? asil : null);
            kosu.temizle();
          }}
        >
          {kod === null ? cev("Kodu değiştir") : cev("Asıl koda dön")}
        </button>
        {p.onLab && (
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              laboratuvaraTasi({
                ad: p.ad,
                kod: kod ?? asil,
                html: s.js?.html ?? "",
                girdi: (girdi ?? []).join("\n"),
              });
              p.onLab?.();
            }}
          >
            {cev("Laboratuvarda aç")}
          </button>
        )}
      </div>
      {kosu.d.durum !== "yok" && (
        <>
          <KosuSayfasi kosu={kosu} />
          <Konsol kosu={kosu} />
        </>
      )}
      {kosu.d.durum === "yok" && s.output && (
        <div className="pb-io-block">
          <span>{cev("Konsol çıktısı")}</span>
          <pre className="pb-io">{s.output.join("\n")}</pre>
        </div>
      )}
      {s.js?.not && <p className="pb-demo-note">{cevAd(s.js.not)}</p>}
    </div>
  );
}
