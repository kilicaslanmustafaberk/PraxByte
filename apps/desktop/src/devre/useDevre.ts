import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { coz, ilerlet } from "./cozucu";
import type { Bacaklar, Cozum, Devre } from "./tip";

/** Çalışan devrenin güncel çözümü. Kondansatör varsa gerçek zamanda ilerler, yoksa yalnız değişince hesaplanır. */
export function useDevreCozumu(
  devre: Devre,
  acik: boolean,
  bacaklar: Bacaklar,
): { cozum: Cozum | null; anlik: (b: Bacaklar) => Cozum } {
  const zamanli = devre.parcalar.some((p) => p.tur === "kondansator");
  const [akan, setAkan] = useState<Cozum | null>(null);
  const son = useRef({ devre, bacaklar });
  son.current = { devre, bacaklar };
  const akanRef = useRef<Cozum | null>(null);
  useEffect(() => {
    if (!acik || !zamanli) {
      akanRef.current = null;
      setAkan(null);
      return;
    }
    let yuk: Record<string, number> = {};
    let once = performance.now();
    const adim = () => {
      const simdi = performance.now();
      let kalan = Math.min(0.25, (simdi - once) / 1000);
      once = simdi;
      let c: Cozum | null = null;
      while (kalan > 0.0005) {
        const dt = Math.min(0.01, kalan);
        const s = ilerlet(son.current.devre, yuk, dt, son.current.bacaklar);
        yuk = s.yuk;
        c = s.cozum;
        kalan -= dt;
      }
      if (c) {
        akanRef.current = c;
        setAkan(c);
      }
    };
    const z = setInterval(adim, 50);
    return () => clearInterval(z);
  }, [acik, zamanli]);
  const duz = useMemo(
    () => (acik && !zamanli ? coz(devre, { bacaklar }) : null),
    [acik, zamanli, devre, bacaklar],
  );
  const anlik = useCallback(
    (b: Bacaklar) => akanRef.current ?? coz(son.current.devre, { bacaklar: b }),
    [],
  );
  return { cozum: zamanli ? akan : duz, anlik };
}
