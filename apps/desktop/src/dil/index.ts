import { type Metinler, tr } from "./tr.ts";

/**
 * Etkin arayüz dili (0.9.2 denemesi). Üretimde yalnız Türkçe vardır; İngilizce tamamlanana kadar
 * ayarlarda gösterilmez. `dilDene` yalnız gizli testte çağrılır.
 */
let etkin: { kod: "tr" | "en"; metin: Metinler } = { kod: "tr", metin: tr };

export const metinler = () => etkin.metin;
export const dil = () => etkin.kod;

export async function dilDene() {
  etkin = { kod: "en", metin: (await import("./en.ts")).en };
}
