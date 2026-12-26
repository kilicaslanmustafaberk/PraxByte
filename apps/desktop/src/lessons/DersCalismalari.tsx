import { useEffect, useState } from "react";
import { metinler } from "../dil";
import { dersCalismalari, type Uygulama } from "../uygulamalar/tip";
import { YUKLE } from "../uygulamalar/yukle";
import type { LessonMeta } from "./catalog";

/**
 * Bu dersin konusunu kullanan gerçek hayat çalışmaları (0.9.4). Liste yüklenemezse ya da
 * konuyu kullanan çalışma yoksa bölüm hiç gösterilmez; ders bundan etkilenmez.
 */
export function DersCalismalari(props: {
  egitim: string;
  dersler: LessonMeta[];
  ders: string;
  onCalisma: (id: string) => void;
}) {
  const { egitim, dersler, ders } = props;
  const [liste, setListe] = useState<Uygulama[]>([]);
  useEffect(() => {
    let etkin = true;
    YUKLE[egitim]?.().then(
      (m) => etkin && setListe(m.UYGULAMALAR),
      () => {},
    );
    return () => {
      etkin = false;
    };
  }, [egitim]);
  const l = dersCalismalari(liste, dersler, ders);
  if (!l.length) return null;
  const t = metinler().dersMetni;
  return (
    <section aria-labelledby="pb-ders-calismalari">
      <h2 id="pb-ders-calismalari">{t.calismalar}</h2>
      <p className="pb-lesson-summary">{t.calismalarNot}</p>
      <ul className="pb-ders-calisma">
        {l.map(({ u, son }) => (
          <li key={u.id}>
            <button
              type="button"
              className="pb-button"
              onClick={() => props.onCalisma(u.id)}
            >
              {u.ad}
            </button>
            <span>
              {son.id === ders
                ? t.calismaHazir(u.sure)
                : t.calismaSonra(son.title)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
