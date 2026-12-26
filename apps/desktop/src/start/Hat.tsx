import { cev, metinler } from "../dil";
import type { LessonMeta } from "../lessons/catalog";
import type { EgitimDurumu } from "../lessons/egitimDurumu";
import type { Egitim } from "../lessons/egitimler";
import { Icon } from "../ui/icons";

export const sureYaz = (dk: number) =>
  dk < 90
    ? cev("yaklaşık {0} dakika", dk)
    : cev("yaklaşık {0} saat", Math.round(dk / 60));

/** Bir eğitimin hattı: ad, gerçek ilerleme ve sıradaki ders. */
export function Hat(props: {
  e: Egitim;
  d: EgitimDurumu;
  tanim: string;
  sureler: Record<string, number> | null;
  onEgitim: () => void;
  onDers: (l: LessonMeta) => void;
}) {
  const { e, d, sureler } = props;
  const m = metinler().merkez.kart;
  const kalan = sureler
    ? e.dersler.reduce(
        (t, l) => t + (d.biten.has(l.id) ? 0 : (sureler[l.id] ?? 0)),
        0,
      )
    : 0;
  const yuzde = (100 * d.biten.size) / e.dersler.length;
  return (
    <li className="pb-hat" data-egitim={e.id} data-durum={d.durum}>
      <div>
        <h3>
          <button type="button" onClick={props.onEgitim}>
            {e.ad}
          </button>
        </h3>
        <p>{props.tanim}</p>
      </div>
      <div className="pb-hat-yol">
        <span
          role="progressbar"
          aria-label={cev("{0} ilerlemesi", e.ad)}
          aria-valuemin={0}
          aria-valuemax={e.dersler.length}
          aria-valuenow={d.biten.size}
          aria-valuetext={cev(
            "{0} dersten {1} tanesi tamam",
            e.dersler.length,
            d.biten.size,
          )}
        >
          <i style={{ width: `${yuzde}%` }} />
          {d.durum !== "yeni" && <b style={{ left: `${yuzde}%` }} />}
        </span>
        <small>
          {d.durum === "yeni"
            ? cev("{0} ders", e.dersler.length)
            : cev("{0} / {1} ders", d.biten.size, e.dersler.length)}
          {kalan > 0 &&
            (d.durum === "yeni"
              ? `, ${sureYaz(kalan)}`
              : cev(", kalan {0}", sureYaz(kalan)))}
        </small>
      </div>
      {d.durum === "tamam" ? (
        <p className="pb-egitim-tamam">
          <Icon name="check" size={16} />
          {m.bitti}
        </p>
      ) : (
        <button
          type="button"
          className="pb-button pb-egitim-git"
          onClick={() => props.onDers(d.siradaki)}
        >
          <span>
            {(d.durum === "yeni" ? m.basla : m.surdur)(d.siradaki.title)}
          </span>
          <Icon name="forward" size={16} />
        </button>
      )}
    </li>
  );
}
