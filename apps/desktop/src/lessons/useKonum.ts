import { type RefObject, useEffect, useRef } from "react";

/** Alıştırmaların başladığı yer; içerik buraya kadar görülünce "incelendi" sayılır. */
export const UYGULAMALAR = "Uygulamalar";
const ARALIK = 300;
const UST_PAY = 80;

/**
 * Derste kalınan bölümü izler (0.8.7C). Açılış yalnız ziyaret kaydıdır. Öğrenci kaydırmaya
 * başlayınca ekrana gelen bölümler işaretlenir; bütün bölümler görülünce ders "incelendi" olur.
 * Sona doğrudan atlamak aradaki bölümleri görülmüş saymaz.
 */
export function useKonum(props: {
  kap: RefObject<HTMLElement | null>;
  /** İçerik ekrandayken ders kimliği, değilse null. */
  ders: string | null;
  /** Açılışta kayıtlı bölüm; ondan önceki bölümler önceden görülmüştür. */
  onceki: string | null;
  ziyaret: (ders: string, bolum: string | null, incelendi: boolean) => void;
}) {
  const { kap, ders } = props;
  const son = useRef(props);
  son.current = props;
  useEffect(() => {
    const alan = kap.current;
    if (!ders || !alan) return;
    son.current.ziyaret(ders, null, false);
    const gorulen = new Set<string>();
    let konum: string | null = null;
    let bildirildi = false;
    let ilk = true;
    let zaman = 0;
    const bak = () => {
      zaman = 0;
      const cerceve = alan.getBoundingClientRect();
      const bolumler = [...alan.querySelectorAll<HTMLElement>("[data-bolum]")];
      const ad = (e: HTMLElement) => e.dataset.bolum ?? "";
      if (ilk) {
        ilk = false;
        const n = bolumler.findIndex((e) => ad(e) === son.current.onceki);
        for (const e of bolumler.slice(0, Math.max(0, n))) gorulen.add(ad(e));
      }
      let simdiki = bolumler[0] && ad(bolumler[0]);
      for (const e of bolumler) {
        const r = e.getBoundingClientRect();
        if (r.top < cerceve.bottom && r.bottom > cerceve.top)
          gorulen.add(ad(e));
        // Üst kenarın biraz altına kadar başlamış son bölüm, okunan bölümdür.
        if (r.top <= cerceve.top + UST_PAY) simdiki = ad(e);
      }
      const hepsi =
        bolumler.length > 0 && bolumler.every((e) => gorulen.has(ad(e)));
      if (!simdiki || (simdiki === konum && hepsi === bildirildi)) return;
      konum = simdiki;
      bildirildi = hepsi;
      son.current.ziyaret(ders, [...simdiki].slice(0, 200).join(""), hepsi);
    };
    const kaydi = () => {
      zaman ||= window.setTimeout(bak, ARALIK);
    };
    alan.addEventListener("scroll", kaydi, { passive: true });
    return () => {
      alan.removeEventListener("scroll", kaydi);
      window.clearTimeout(zaman);
    };
  }, [kap, ders]);
}
