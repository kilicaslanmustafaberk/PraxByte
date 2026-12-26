import { useState } from "react";
import { KAPAKLAR } from "./kapaklar";
import "./kapak.css";

/**
 * Eğitim kapağı (0.9.1). Kartlarda yalın görsel, eğitim merkezinde açıklamalı görsel kullanılır.
 * Görsel yüklenemezse yerini eğitimin rengi alır; başlık ve düğmeler etkilenmez.
 */
export function Kapak(props: {
  egitim: string;
  /** Görselin ekranda kaplayacağı yaklaşık genişlik; uygun dosya buna göre seçilir. */
  olcu: string;
  /** Görselin üstünde öğretici açıklamalar gösterilsin mi? */
  ogretici?: boolean;
}) {
  const k = KAPAKLAR[props.egitim];
  const [hatali, setHatali] = useState(false);
  if (!k) return null;
  if (hatali)
    return <span className="pb-kapak" data-egitim={props.egitim} data-yok />;
  const gorsel = (
    <img
      src={k.kucuk}
      srcSet={`${k.kucuk} 800w, ${k.buyuk} 1600w`}
      sizes={props.olcu}
      width="1600"
      height="900"
      decoding="async"
      alt=""
      onError={() => setHatali(true)}
    />
  );
  if (!props.ogretici)
    return (
      <span className="pb-kapak" data-egitim={props.egitim}>
        {gorsel}
      </span>
    );
  return (
    <figure className="pb-kapak pb-kapak-c" data-egitim={props.egitim}>
      {gorsel}
      <svg viewBox="0 0 1600 900" aria-hidden="true">
        {k.cizgiler?.map((d) => (
          <path key={d} d={d} className="pb-kapak-vurgu" />
        ))}
        {k.etiketler.map((e) => (
          <g key={e.metin}>
            <path d={`M${e.nokta.join(" ")}L${e.yer.join(" ")}`} />
            <circle cx={e.nokta[0]} cy={e.nokta[1]} r="9" />
          </g>
        ))}
      </svg>
      {k.etiketler.map((e) => (
        <span
          key={e.metin}
          className="pb-kapak-etiket"
          data-yon={e.sola ? "sola" : "saga"}
          style={{
            top: `${e.yer[1] / 9}%`,
            ...(e.sola
              ? { right: `${(1600 - e.yer[0]) / 16}%` }
              : { left: `${e.yer[0] / 16}%` }),
          }}
        >
          {e.metin}
        </span>
      ))}
      <figcaption className="pb-sr">{k.anlatim}</figcaption>
    </figure>
  );
}
