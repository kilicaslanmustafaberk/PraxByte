import { type RefObject, useEffect } from "react";

/**
 * Seçim değişince listedeki seçili satırı görünür yapar (0.9.4). Dersten ya da son kullanılan dosyadan
 * gelindiğinde seçili örnek uzun listenin altında kalmasın diye kullanılır; zaten görünüyorsa kaydırmaz.
 */
export function useSeciliGorunur(
  kap: RefObject<HTMLElement | null>,
  secim: string | null | undefined,
) {
  useEffect(() => {
    const e = secim && kap.current?.querySelector('[aria-current="true"]');
    if (!e || !kap.current) return;
    const [satir, liste] = [
      e.getBoundingClientRect(),
      kap.current.getBoundingClientRect(),
    ];
    // Ortaya getirilir; satırın altında açılan açıklama da görünsün.
    if (satir.top < liste.top || satir.bottom > liste.bottom)
      e.scrollIntoView({ block: "center" });
  }, [kap, secim]);
}
