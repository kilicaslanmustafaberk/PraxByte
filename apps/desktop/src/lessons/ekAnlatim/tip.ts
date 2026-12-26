/**
 * Kısa kalan derslere eklenen çalışan örnekler (0.9.4). `Ayrıntılar` bölümünün sonunda görünür; ders kimliği
 * ve öteki bölümler değişmez. Kodları tests/unit/ek-anlatim.test.mjs ve tools/egitim/ek-dogrula.mjs sınar.
 */
import type { Denetim } from "../../uygulamalar/tip.ts";
import type { Section } from "../types.ts";

/** Yalnız Assembly: eğitim modelinde yürütülünce beklenen yazmaç ve bellek değerleri. */
export type Ek = Section & { denetim?: Denetim[] };

export const kod = (s: string) => {
  const l = s.replace(/^\n|\n[ \t]*$/g, "").split("\n");
  const g = Math.min(
    ...l.filter((x) => x.trim()).map((x) => x.length - x.trimStart().length),
  );
  return l.map((x) => x.slice(g).trimEnd());
};

/** Tek denetim: program bitince yazmaçlar ve istenirse bir etiketten başlayan baytlar. */
export const sinav = (
  yazmac: Record<string, number>,
  bellek?: { etiket: string; degerler: number[] },
) => [{ ad: "örnek", yazmac, ...(bellek && { bellek }) }];
