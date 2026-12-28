import { useEffect, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { cev, cevAd } from "../dil";
import { useProfileState } from "../profile/store";
import { oku } from "../uygulamalar/kayit";
import { MESLEKLER, type Meslek } from "../uygulamalar/meslekler";
import { YUKLE } from "../uygulamalar/yukle";

interface Is {
  id: string;
  ad: string;
  /** Kimin istediği; web projesinde düzey yazar. */
  ust: string;
  ileti: string;
  olcut: string[];
}
async function isler(m: Meslek): Promise<Is[]> {
  if (m.egitim === "web") {
    const { PROJELER } = await import("../weblab/projeler");
    return m.gorevler.flatMap((id) => {
      const p = PROJELER.find((x) => x.id === id);
      return p
        ? [
            {
              id,
              ad: cevAd(p.ad),
              ust: cev(p.duzey),
              ileti: p.senaryo,
              olcut: p.gorevler.map((g) => g.metin),
            },
          ]
        : [];
    });
  }
  const { UYGULAMALAR } = await (YUKLE[m.egitim]?.() ?? { UYGULAMALAR: [] });
  return m.gorevler.flatMap((id) => {
    const u = UYGULAMALAR.find((x) => x.id === id);
    return u?.is
      ? [
          {
            id,
            ad: u.ad,
            ust: `${u.is.yer} · ${u.sure}`,
            ileti: u.is.ileti,
            olcut: u.is.kabul,
          },
        ]
      : [];
  });
}

/** Meslek görevleri (0.9.6): önce rol, sonra görev. Her görev kendi sayfasında denetlenir. */
export default function Meslekler(p: {
  onCalisma: (egitim: string, id: string) => void;
  onWeb?: (proje: string) => void;
}) {
  const profil = useProfileState().active?.id ?? "";
  const [rol, setRol] = useGecmisState("meslek-rol", MESLEKLER[0]?.id ?? "");
  const m = MESLEKLER.find((x) => x.id === rol) ?? MESLEKLER[0];
  const [liste, setListe] = useState<{ rol: string; l: Is[] } | null>(null);
  const [hata, setHata] = useState(false);
  useEffect(() => {
    if (!m) return;
    let gecerli = true;
    setHata(false);
    isler(m).then(
      (l) => gecerli && setListe({ rol: m.id, l }),
      () => gecerli && setHata(true),
    );
    return () => {
      gecerli = false;
    };
  }, [m]);
  if (!m) return null;
  return (
    <article className="pb-lesson-page pb-meslekler">
      <h1>{cev("Meslek görevleri")}</h1>
      <p className="pb-lesson-summary">
        {cev(
          "Bir rol seç, iş talebini oku, çözümünü denetle ve teslim et. Şirketler, kişiler ve veriler uydurmadır.",
        )}
      </p>
      <div className="pb-meslek">
        <fieldset className="pb-meslek-roller">
          <legend className="pb-gizli">{cev("Rol")}</legend>
          {MESLEKLER.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={x.id === m.id}
              onClick={() => setRol(x.id)}
            >
              {cevAd(x.ad)}
              <small>{cev("{0} görev", x.gorevler.length)}</small>
            </button>
          ))}
        </fieldset>
        <section aria-label={cevAd(m.ad)}>
          <h2>{cevAd(m.ad)}</h2>
          <p>{m.ne}</p>
          {hata && (
            <p className="pb-bos" role="alert">
              {cev("Görevler açılamadı. Rolü yeniden seç.")}
            </p>
          )}
          {m.vaka && (
            <p className="pb-meslek-kutu" role="status">
              {cev(
                "Bağlı işler: {0}. {1} / {2} görev denetimden geçti.",
                cevAd(m.vaka.ad),
                m.vaka.gorevler.filter((id) => oku(profil, id).gecti === true)
                  .length,
                m.vaka.gorevler.length,
              )}{" "}
              {cev("Her teslimden sonra aynı işyerinden yeni bir istek gelir.")}
            </p>
          )}
          <ul className="pb-meslek-isler">
            {(liste?.rol === m.id ? liste.l : []).map((x) => {
              const k = m.egitim === "web" ? null : oku(profil, x.id);
              return (
                <li key={x.id}>
                  <p className="pb-ust-not">
                    {m.vaka?.gorevler.includes(x.id) &&
                      `${cev("Bağlı iş: {0}, {1}. adım", cevAd(m.vaka.ad), m.vaka.gorevler.indexOf(x.id) + 1)} · `}
                    {x.ust}
                    {k?.gecti === true
                      ? ` · ${cev("Denetimden geçti")}`
                      : k?.zaman
                        ? ` · ${cev("Başladın")}`
                        : ""}
                  </p>
                  <h3>{x.ad}</h3>
                  <blockquote>{x.ileti}</blockquote>
                  <details>
                    <summary>
                      {cev("Teslim ölçütleri ({0})", x.olcut.length)}
                    </summary>
                    <ul>
                      {x.olcut.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                  </details>
                  <button
                    type="button"
                    className="pb-button pb-button-primary"
                    aria-label={cev("Görevi aç: {0}", x.ad)}
                    onClick={() =>
                      m.egitim === "web"
                        ? p.onWeb?.(x.id)
                        : p.onCalisma(m.egitim, x.id)
                    }
                  >
                    {k?.zaman ? cev("Göreve dön") : cev("Görevi aç")}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </article>
  );
}
