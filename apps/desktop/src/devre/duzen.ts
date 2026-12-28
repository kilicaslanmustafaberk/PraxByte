/** Birden çok parçanın birlikte taşınması, çoğaltılması ve silinmesi (0128). Bağlantılar uç adıyla tutulduğu için taşımak elektriği değiştirmez. */
import { PARCALAR } from "./parcalar.ts";
import type { Devre, Kablo } from "./tip.ts";

export const EN = 780;
export const BOY = 560;
export const IZGARA = 20;
const parcaNo = (uc: string) => uc.split(".")[0] ?? "";
const icinde = (k: Kablo, s: Set<string>) =>
  s.has(parcaNo(k.a)) && s.has(parcaNo(k.b));

/** Seçilenleri ızgaraya oturtarak kaydırır; hiçbiri çizim alanından çıkmaz, aralarındaki uzaklık bozulmaz. */
export function topluTasi(
  d: Devre,
  ids: readonly string[],
  dx: number,
  dy: number,
): Devre {
  const s = new Set(ids);
  const l = d.parcalar.filter((p) => s.has(p.id));
  if (!l.length) return d;
  const kisit = (n: number, enAz: number, enCok: number) =>
    Math.max(enAz, Math.min(enCok, Math.round(n / IZGARA) * IZGARA));
  const x = kisit(
    dx,
    20 - Math.min(...l.map((p) => p.x)),
    Math.min(...l.map((p) => EN - 20 - PARCALAR[p.tur].w - p.x)),
  );
  const y = kisit(
    dy,
    20 - Math.min(...l.map((p) => p.y)),
    Math.min(...l.map((p) => BOY - 20 - PARCALAR[p.tur].h - p.y)),
  );
  if (!x && !y) return d;
  return {
    parcalar: d.parcalar.map((p) =>
      s.has(p.id) ? { ...p, x: p.x + x, y: p.y + y } : p,
    ),
    // Elle çizilmiş güzergâh, iki ucu da taşınan kabloyla birlikte gider.
    kablolar: d.kablolar.map((k) =>
      k.orta && icinde(k, s)
        ? { ...k, orta: [k.orta[0] + x, k.orta[1] + y] as [number, number] }
        : k,
    ),
  };
}
export function topluSil(d: Devre, ids: readonly string[]): Devre {
  const s = new Set(ids);
  return {
    parcalar: d.parcalar.filter((p) => !s.has(p.id)),
    kablolar: d.kablolar.filter(
      (k) => !s.has(parcaNo(k.a)) && !s.has(parcaNo(k.b)),
    ),
  };
}
/** Seçilen parçaların ve aralarındaki kabloların kopyası. Devrede tek kart olabildiği için Arduino çoğaltılmaz. */
export function cogalt(
  d: Devre,
  ids: readonly string[],
): { devre: Devre; yeni: string[] } {
  const s = new Set(ids);
  const dolu = new Set(d.parcalar.map((p) => p.id));
  const ad = new Map<string, string>();
  const kopya = d.parcalar.flatMap((p) => {
    if (!s.has(p.id) || p.tur === "arduino") return [];
    let n = 1;
    while (dolu.has(`${PARCALAR[p.tur].on}${n}`)) n++;
    const id = `${PARCALAR[p.tur].on}${n}`;
    dolu.add(id);
    ad.set(p.id, id);
    const { tahta: _, ...govde } = p;
    return [{ ...govde, id }];
  });
  const yeni = [...ad.values()];
  const uc = (u: string) => {
    const [p = "", a = ""] = u.split(".");
    return `${ad.get(p)}.${a}`;
  };
  const kablolar = d.kablolar
    .filter((k) => ad.has(parcaNo(k.a)) && ad.has(parcaNo(k.b)))
    .map((k) => ({ ...k, a: uc(k.a), b: uc(k.b) }));
  const birlesik = {
    parcalar: [...d.parcalar, ...kopya],
    kablolar: [...d.kablolar, ...kablolar],
  };
  // Kopya aslının tam üstüne düşmesin; sağda ya da altta yer yoksa öteki yana kayar.
  for (const [x, y] of [
    [40, 40],
    [-40, 40],
    [40, -40],
    [-40, -40],
  ] as const) {
    const t = topluTasi(birlesik, yeni, x, y);
    const [a, b] = [kopya[0], t.parcalar.find((p) => p.id === yeni[0])];
    if (a && b && (a.x !== b.x || a.y !== b.y)) return { devre: t, yeni };
  }
  return { devre: birlesik, yeni };
}
/** Dikdörtgene değen parçalar. */
export function alandakiler(
  d: Devre,
  a: readonly [number, number],
  b: readonly [number, number],
): string[] {
  const [x1, x2] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])];
  const [y1, y2] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])];
  return d.parcalar
    .filter((p) => {
      const k = PARCALAR[p.tur];
      return p.x < x2 && p.x + k.w > x1 && p.y < y2 && p.y + k.h > y1;
    })
    .map((p) => p.id);
}
