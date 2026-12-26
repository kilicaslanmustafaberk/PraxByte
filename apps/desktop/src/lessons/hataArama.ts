import type { HataMaddesi } from "../cpplab/hataRehberi.ts";
import { sade } from "./arama.ts";

export type RehberMaddesi = HataMaddesi & {
  hatirla?: string;
  no?: number[];
  ileti?: string;
};

/**
 * Yapıştırılan ileti bir maddeye uyuyorsa yalnız o madde gelir. Uymuyorsa yazılan sözcüklerin hepsini
 * taşıyan maddeler listelenir; benzer bir madde "doğru cevap" diye tek başına öne çıkarılmaz.
 */
export function hataAra(
  maddeler: RehberMaddesi[],
  bul: (s: string) => { id: string } | undefined,
  soru: string,
): RehberMaddesi[] {
  if (!soru.trim()) return maddeler;
  const uyan = soru
    .split("\n")
    .map((s) => bul(s.trim())?.id)
    .filter(Boolean);
  if (uyan.length) return maddeler.filter((m) => uyan.includes(m.id));
  const aranan = sade(soru).split(" ").filter(Boolean);
  return maddeler.filter((m) => {
    const metin = sade(
      [m.ad, m.anlam, m.neden, m.hatirla, m.ileti, m.yanlis, m.dogru].join(" "),
    );
    return aranan.length > 0 && aranan.every((x) => metin.includes(x));
  });
}
