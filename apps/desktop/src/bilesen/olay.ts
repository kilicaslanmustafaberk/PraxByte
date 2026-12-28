import { useSyncExternalStore } from "react";

/** Laboratuvarlardan Ayarlar → Bileşenler bölümünü açma ve paket değişince yeniden bağlanma (0135-B). */
const AC = "praxbyte:bilesenler";
export const bilesenleriAc = () => window.dispatchEvent(new Event(AC));
export function bilesenleriDinle(f: () => void) {
  window.addEventListener(AC, f);
  return () => window.removeEventListener(AC, f);
}

let surum = 0;
let bekliyor = false;
const dinleyen = new Set<() => void>();
/** Paket kuruldu, onarıldı ya da kaldırıldı. Laboratuvarlar Ayarlar kapanınca haber alır. */
export const paketDegisti = () => {
  bekliyor = true;
};
/**
 * Pencere açıkken haber verilmez: arkadaki laboratuvar paketi hemen açar ve aynı pencereden yapılacak
 * onarma ya da kaldırma "paket kullanılıyor" diye geri çevrilir.
 */
export function ayarlarKapandi() {
  if (!bekliyor) return;
  bekliyor = false;
  surum += 1;
  for (const f of dinleyen) f();
}
export const usePaketSurumu = () =>
  useSyncExternalStore(
    (f) => {
      dinleyen.add(f);
      return () => dinleyen.delete(f);
    },
    () => surum,
  );
