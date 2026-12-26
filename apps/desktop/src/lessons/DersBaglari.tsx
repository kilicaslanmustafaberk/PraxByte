import { useEffect, useMemo, useState } from "react";
import { dersCevirisi, metinler } from "../dil";
import type { LessonMeta } from "./catalog";
import { dersBaglari, haritaYukle, type OnBilgi } from "./harita";

/**
 * Dersin dayandığı ve hazırladığı dersler. Bağlar müfredattaki ön bilgi kayıtlarından gelir; okunamazsa
 * bölüm hiç gösterilmez, ders bundan etkilenmez.
 */
export function DersBaglari(props: {
  dersler: LessonMeta[];
  ders: string;
  onDers: (l: LessonMeta) => void;
}) {
  const { dersler, ders } = props;
  const t = metinler().dersMetni;
  const [on, setOn] = useState<OnBilgi | null>(null);
  useEffect(() => {
    let etkin = true;
    haritaYukle().then(
      (h) => etkin && setOn(h),
      () => {},
    );
    return () => {
      etkin = false;
    };
  }, []);
  const b = useMemo(
    () => (on ? dersBaglari(dersler, ders, on) : null),
    [dersler, ders, on],
  );
  if (!b || (!b.once.length && !b.sonra.length)) return null;
  const liste = (id: string, baslik: string, l: LessonMeta[]) =>
    l.length > 0 && (
      <div>
        <h3 id={id}>{baslik}</h3>
        <ul className="pb-ders-bag" aria-labelledby={id}>
          {l.map((x) => (
            <li key={x.id}>
              <button
                type="button"
                className="pb-button"
                onClick={() => props.onDers(x)}
              >
                {dersCevirisi(x.id)?.baslik ?? x.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  return (
    <section aria-labelledby="pb-ders-baglari">
      <h2 id="pb-ders-baglari">{t.baglar}</h2>
      {liste("pb-bag-once", t.bagOnce, b.once)}
      {liste("pb-bag-sonra", t.bagSonra, b.sonra)}
    </section>
  );
}
