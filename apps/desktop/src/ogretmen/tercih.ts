/** Öğretmen panelinin görünüm ve anlatım seçimleri (0.9.7). Kişisel bilgi taşımaz; bu bilgisayarda saklanır. */
import type { ModelIstegi } from "./saglayici.ts";

export interface Tercih {
  genislik: number;
  uzunluk: NonNullable<ModelIstegi["uzunluk"]>;
  seviye: NonNullable<ModelIstegi["seviye"]>;
}
const AD = "praxbyte.ogretmen";
export const EN_AZ = 340;
export const EN_COK = 820;
export const VARSAYILAN: Tercih = {
  genislik: 460,
  uzunluk: "orta",
  seviye: "ders",
};

export function tercihOku(): Tercih {
  try {
    const y = JSON.parse(localStorage.getItem(AD) ?? "{}") as Partial<Tercih>;
    return {
      genislik: Number.isFinite(y.genislik)
        ? Math.min(EN_COK, Math.max(EN_AZ, y.genislik as number))
        : VARSAYILAN.genislik,
      uzunluk: ["kisa", "orta", "uzun"].includes(y.uzunluk as string)
        ? (y.uzunluk as Tercih["uzunluk"])
        : VARSAYILAN.uzunluk,
      seviye: ["ders", "baslangic", "orta", "ileri"].includes(
        y.seviye as string,
      )
        ? (y.seviye as Tercih["seviye"])
        : VARSAYILAN.seviye,
    };
  } catch {
    return VARSAYILAN;
  }
}
export const tercihYaz = (t: Tercih) =>
  localStorage.setItem(AD, JSON.stringify(t));

/** Panel içeriği ezmesin: geniş pencerede yanında en az 620 piksel kalır. */
export const sinirla = (genislik: number, pencere: number) =>
  Math.round(
    Math.max(
      EN_AZ,
      Math.min(genislik, EN_COK, pencere >= 1280 ? pencere - 620 : pencere),
    ),
  );
