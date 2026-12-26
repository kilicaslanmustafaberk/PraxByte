import { cev, cevAd } from "../dil";
import { CATALOG } from "../lessons/catalog";
import { PROJELER } from "./projeler";
import { projeIste } from "./tasi";

/** Eğitim merkezindeki web projeleri. Proje laboratuvarda açılır; görevler orada denetlenir. */
export default function WebProjeleri(p: { onLab?: () => void }) {
  return (
    <section aria-label={cev("{0} projeleri", cevAd("HTML ve CSS"))}>
      <p className="pb-lesson-summary">
        {cev(
          "Her proje laboratuvarda açılır. Görevlerin tamamlanıp tamamlanmadığı, çizdiğin sayfa gerçekten ölçülerek bulunur.",
        )}
      </p>
      <ul className="pb-projeler">
        {PROJELER.map((x) => (
          <li key={x.id} className="pb-yuzey" data-proje={x.id}>
            <p className="pb-ust-not">{cevAd(x.duzey)}</p>
            <h2>{cevAd(x.ad)}</h2>
            <p>{x.senaryo}</p>
            <p className="pb-lesson-summary">
              {cev("{0} görev", x.gorevler.length)}
              {" · "}
              {cev(
                "Önerilen bilgi: {0}",
                CATALOG.filter((l) => x.dersler.includes(l.id))
                  .map((l) => cevAd(l.title))
                  .join(", "),
              )}
            </p>
            {p.onLab && (
              <button
                type="button"
                className="pb-button"
                aria-label={`${cev("Laboratuvarda aç")}: ${cevAd(x.ad)}`}
                onClick={() => {
                  projeIste(x.id);
                  p.onLab?.();
                }}
              >
                {cev("Laboratuvarda aç")}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
