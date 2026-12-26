/** Web projelerinin biçimi ve görev denetimlerinin ortak ölçüleri (0.9.5). */
import type { Adim, Denek, Kaynak } from "./sina.ts";

export interface WebGorevi extends Adim {
  metin: string;
  ipucu: string;
  /** Baştan sağlanır; öteki görevler yapılırken bozulmamalıdır. */
  koru?: true;
  sart: (d: Denek) => boolean;
}
export interface WebProjesi {
  id: string;
  ad: string;
  duzey: "Başlangıç" | "Orta" | "İleri";
  senaryo: string;
  /** Önce bakılması yararlı dersler. */
  dersler: string[];
  gorevler: WebGorevi[];
  baslangic: Kaynak;
  cozum: Kaynak;
}
const govde = (s: string) => s.replace(/^\n/, "").replace(/\s+$/, "\n");
export const k = (html: string, css = "", js = ""): Kaynak => ({
  html: govde(html),
  css: govde(css),
  js: govde(js),
});
/** Yazı ile zeminin karşıtlığı en az 4,5:1 mi? Zemin saydamsa üst öğeye bakılır. */
export function okunur(d: Denek, secici: string): boolean {
  const e = d.belge.querySelector(secici);
  if (!e) return false;
  const w = d.belge.defaultView as Window;
  const sayilar = (r: string) => (r.match(/[\d.]+/g) ?? []).map(Number);
  let zemin = [255, 255, 255];
  for (let u: Element | null = e; u; u = u.parentElement) {
    const [r = 0, g = 0, b = 0, a = 1] = sayilar(
      w.getComputedStyle(u).backgroundColor,
    );
    if (a > 0) {
      zemin = [r, g, b];
      break;
    }
  }
  const isik = (l: number[]) =>
    l
      .slice(0, 3)
      .map((x) => x / 255)
      .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
      .reduce((t, x, i) => t + x * ([0.2126, 0.7152, 0.0722][i] as number), 0);
  const [a = 0, b = 0] = [
    isik(sayilar(w.getComputedStyle(e).color)),
    isik(zemin),
  ].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05) >= 4.5;
}
export const etiketliMi = (d: Denek, secici: string) =>
  [...d.belge.querySelectorAll(secici)].every((e) => {
    const l = (e as HTMLInputElement).labels;
    return !!l?.length && !!l[0]?.textContent?.trim();
  });
export const sutunSayisi = (d: Denek, secici: string) => {
  const l = d.kutular(secici);
  return l.filter((x) => Math.abs(x.y - (l[0]?.y ?? 0)) < 2).length;
};
