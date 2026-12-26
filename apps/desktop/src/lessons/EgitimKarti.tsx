import { metinler } from "../dil";
import { Icon } from "../ui/icons";
import type { LessonMeta } from "./catalog";
import { IlerlemeCubugu } from "./DersListesi";
import type { EgitimDurumu } from "./egitimDurumu";
import type { Egitim } from "./egitimler";
import { Kapak } from "./Kapak";

/** Bir eğitimin kartı; Eğitimler sayfasında ve ana sayfada aynıdır. Kart merkezi, düğme dersi açar. */
export function EgitimKarti(props: {
  e: Egitim;
  d: EgitimDurumu;
  /** Ders, modül ve proje sayıları gösterilsin mi? */
  sayilar?: boolean;
  onEgitim: (e: Egitim) => void;
  onDers: (l: LessonMeta) => void;
}) {
  const { e, d } = props;
  const m = metinler().merkez.kart;
  return (
    <li className="pb-egitim-karti" data-egitim={e.id} data-durum={d.durum}>
      <Kapak egitim={e.id} olcu="(max-width: 900px) 100vw, 34vw" />
      <div className="pb-egitim-karti-ic">
        <h2>
          <button type="button" onClick={() => props.onEgitim(e)}>
            {e.ad}
          </button>
        </h2>
        <p>{e.tanim}</p>
        {props.sayilar && (
          <p className="pb-egitim-sayi">
            {m.sayilar(e.dersler.length, e.moduller.length, e.projeSayisi)}
          </p>
        )}
        {d.durum === "yeni" ? (
          <p className="pb-egitim-sayi">{m.yeni}</p>
        ) : (
          <IlerlemeCubugu
            ad={e.ad}
            biten={d.biten.size}
            sayi={e.dersler.length}
          />
        )}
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
      </div>
    </li>
  );
}
