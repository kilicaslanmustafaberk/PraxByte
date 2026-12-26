/** Sanal pano hesapları (0.9.5): portlara son yazılan baytlar ve yanan gösterge parçaları. */
import type { PortIslemi } from "./types.ts";

export const bitAcik = (deger: number, bit: number) =>
  ((deger >> bit) & 1) === 1;

/** Yanan parçaların harfleri: bit 0 = a … bit 6 = g, bit 7 = nokta. */
export const yananParcalar = (deger: number): string[] =>
  [..."abcdefg", "."].filter((_, i) => bitAcik(deger, i));

/**
 * Her porta en son yazılan bayt, port sırasıyla. 16 bitlik OUT düşük baytı porta, yüksek baytı bir sonraki
 * porta yazar. Yer dar olduğu için en son yazılan `enCok` port gösterilir.
 */
export function sonCikislar(
  islemler: readonly Pick<PortIslemi, "yon" | "port" | "deger" | "genislik">[],
  enCok = 4,
): { port: number; deger: number }[] {
  const son = new Map<number, number>();
  const yaz = (port: number, deger: number) => {
    son.delete(port);
    son.set(port, deger);
  };
  for (const o of islemler) {
    if (o.yon !== "cikis") continue;
    yaz(o.port, o.deger & 0xff);
    if (o.genislik === 16) yaz((o.port + 1) & 0xffff, (o.deger >> 8) & 0xff);
  }
  return [...son]
    .slice(-enCok)
    .map(([port, deger]) => ({ port, deger }))
    .sort((a, b) => a.port - b.port);
}
