import { cev } from "../dil/index.ts";
import type { Devre, Kablo, KabloRengi } from "./tip";

/**
 * Kablo görünümü (0130). Renk, ad ve kalınlık yalnız çizimi etkiler; çözücü bu alanlara bakmaz.
 * Şema ile breadboard rengi buradan alır, bu yüzden aynı kablo iki görünümde de aynı renktedir.
 */
export const KABLO_PALETI: readonly [KabloRengi, string, string][] = [
  ["kirmizi", cev("kırmızı"), "#e5484d"],
  ["siyah", cev("siyah"), "#26292f"],
  ["mavi", cev("mavi"), "#3d7fe0"],
  ["yesil", cev("yeşil"), "#2f9e60"],
  ["sari", cev("sarı"), "#e3b81a"],
  ["mor", cev("mor"), "#9a62d8"],
  ["turuncu", cev("turuncu"), "#e8792b"],
  ["beyaz", cev("beyaz"), "#f4f4f0"],
  ["gri", cev("gri"), "#8b919c"],
  ["kahverengi", cev("kahverengi"), "#8a5a34"],
  ["pembe", cev("pembe"), "#f5a3c7"],
  ["acikmavi", cev("açık mavi"), "#86cdf7"],
  ["turkuaz", cev("turkuaz"), "#12b5a6"],
  ["lacivert", cev("lacivert"), "#1f3a8a"],
  ["acikyesil", cev("açık yeşil"), "#9bdc52"],
  ["bordo", cev("bordo"), "#7d1f3c"],
  ["zeytin", cev("zeytin yeşili"), "#76751c"],
  ["eflatun", cev("eflatun"), "#d63fb5"],
];
const HEX = new Map<string, string>(KABLO_PALETI.map(([k, , h]) => [k, h]));
const OTOMATIK: Record<string, string> = {
  arti: "#e5484d",
  eksi: "#26292f",
  r0: "#7aa2e8",
  r1: "#45b87a",
  r2: "#d69a2d",
  r3: "#b07ce0",
  r4: "#2fb3bd",
  r5: "#e07aa4",
};
export const KABLO_ADI_SINIRI = 24;
export const KALINLIKLAR = [
  ["ince", cev("ince"), 2],
  ["normal", cev("normal"), 3],
  ["kalin", cev("kalın"), 5],
] as const;

/** Kayıttan gelen renk stil olarak kullanılmadan önce denetlenir; tanınmayan değer "kendiliğinden" sayılır. */
export const gecerliRenk = (r: unknown): r is KabloRengi =>
  typeof r === "string" && (HEX.has(r) || /^#[0-9a-f]{6}$/i.test(r));
export const kabloAdi = (k: Kablo): string =>
  typeof k.ad === "string" ? k.ad.slice(0, KABLO_ADI_SINIRI) : "";
export const kabloEni = (k: Kablo): number =>
  KALINLIKLAR.find(([x]) => x === k.kalin)?.[2] ?? 3;
export const renkAdi = (r: Kablo["renk"]): string =>
  !gecerliRenk(r)
    ? cev("kendiliğinden")
    : (KABLO_PALETI.find(([k]) => k === r)?.[1] ?? r);

/** Seçilen renk yoksa artı hattı kırmızı, toprak siyah, ötekiler sırayla renklenir. */
export function kabloTuru(d: Devre, k: Kablo, i: number): string {
  if (gecerliRenk(k.renk)) return k.renk;
  const tur = (u: string) => {
    const [id, ad = ""] = u.split(".");
    const p = d.parcalar.find((x) => x.id === id);
    if (p?.tur === "pil") return ad === "a" ? "arti" : "eksi";
    if (p?.tur === "arduino")
      return ad === "5v" || ad === "33"
        ? "arti"
        : ad.startsWith("gnd")
          ? "eksi"
          : "";
    return "";
  };
  return tur(k.a) || tur(k.b) || `r${i % 6}`;
}
export const turRengi = (tur: string): string =>
  HEX.get(tur) ??
  OTOMATIK[tur] ??
  (gecerliRenk(tur) ? tur : (OTOMATIK.r0 as string));

/** Açık renkli kabloya koyu, koyu renkli kabloya açık dış çizgi: kablo her zeminde seçilir. */
export function disCizgi(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? "#1b1e24" : "#ffffff";
}

export const yeniKablo = (a: string, b: string, renk?: string): Kablo =>
  gecerliRenk(renk) ? { a, b, renk } : { a, b };

/** Seçilen kabloların görünümünü değiştirir. Verilen alan boşsa kaldırılır; uçlar hiç değişmez. */
export function kabloGorunumu(
  d: Devre,
  secim: readonly number[],
  g: { renk?: string; ad?: string; kalin?: string },
): Devre {
  return {
    ...d,
    kablolar: d.kablolar.map((k, i) => {
      if (!secim.includes(i)) return k;
      const n: Kablo = { ...k };
      if (g.renk !== undefined) {
        if (gecerliRenk(g.renk)) n.renk = g.renk;
        else delete n.renk;
      }
      if (g.ad !== undefined) {
        const ad = g.ad.slice(0, KABLO_ADI_SINIRI);
        if (ad.trim()) n.ad = ad;
        else delete n.ad;
      }
      if (g.kalin !== undefined) {
        if (g.kalin === "ince" || g.kalin === "kalin") n.kalin = g.kalin;
        else delete n.kalin;
      }
      return n;
    }),
  };
}

/** Ortak uçlarla birbirine bağlı kablolar; aynı hattı birlikte seçmek içindir. */
export function ayniHat(d: Devre, i: number): number[] {
  const ilk = d.kablolar[i];
  if (!ilk) return [];
  const uclar = new Set([ilk.a, ilk.b]);
  const l = new Set([i]);
  for (let buyudu = true; buyudu; ) {
    buyudu = false;
    d.kablolar.forEach((k, j) => {
      if (l.has(j) || !(uclar.has(k.a) || uclar.has(k.b))) return;
      l.add(j);
      uclar.add(k.a).add(k.b);
      buyudu = true;
    });
  }
  return [...l].sort((x, y) => x - y);
}
