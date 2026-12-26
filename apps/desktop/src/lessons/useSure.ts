import { useEffect, useState } from "react";
import { cev } from "../dil";
import { type Durak, durakSayisi, type HaritaDurumu } from "./metro";
import { saatDakika } from "./sureMetni";

/** Derslerin tahmini çalışma dakikaları; ekran açıldıktan sonra yüklenir. */
export function useSure(): Record<string, number> {
  const [sure, setSure] = useState<Record<string, number>>({});
  useEffect(() => {
    let canli = true;
    import("./sure.json").then(
      (x) => canli && setSure(x.default),
      () => undefined,
    );
    return () => {
      canli = false;
    };
  }, []);
  return sure;
}

/** "Döngüler: 2 / 5 ders, kalan yaklaşık 40 dk" */
export function durakOzeti(
  d: Durak,
  h: HaritaDurumu,
  sure: Record<string, number>,
): string {
  const n = durakSayisi(d, h, sure);
  return n.biten === n.ders
    ? cev("{0}: {1} dersin hepsi tamam", d.ad, n.ders)
    : cev(
        "{0}: {1} / {2} ders tamam, kalan yaklaşık {3}",
        d.ad,
        n.biten,
        n.ders,
        saatDakika(n.dakika),
      );
}
