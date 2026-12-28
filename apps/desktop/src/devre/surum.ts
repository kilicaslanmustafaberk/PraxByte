import { PARCALAR } from "./parcalar.ts";
import type { Devre } from "./tip.ts";

/**
 * Devre kaydının sürümler arasında korunması (0.9.9, 0128).
 *
 * 0.9.8 ve öncesi, tanımadığı bir parça görünce devreyi boş açar; kullanıcı orada kodu değiştirirse boş devre asıl
 * kaydın üzerine yazılır. Eski uygulama değiştirilemediği için yeni parçalı devrenin ikinci kopyası, eski sürümün
 * okuyup aynen geri yazdığı `sayfalar` alanında tutulur. Kopya ile devre farklıysa araya eski bir sürüm girmiştir.
 */
export const KOPYA_ADI = "devre-kopyasi.html";
const ESKININ_BILDIGI = new Set([
  "pil",
  "direnc",
  "led",
  "anahtar",
  "buton",
  "pot",
  "ldr",
  "sicaklik",
  "kondansator",
  "diyot",
  "transistor",
  "servo",
  "zil",
  "rgb",
  "gosterge",
  "arduino",
]);
type Sayfa = { ad: string; html: string };

const bicimli = (d: Devre | null): d is Devre =>
  !!d && Array.isArray(d.parcalar) && Array.isArray(d.kablolar);
export const devreMi = (x: unknown): x is Devre => {
  const d = x as Devre | null;
  return (
    bicimli(d) &&
    d.parcalar.every(
      (p) =>
        !!p &&
        Object.hasOwn(PARCALAR, p.tur) &&
        /^[a-z]\d{1,3}$/.test(p.id) &&
        [p.x, p.y, p.deger].every(Number.isFinite) &&
        (!p.tahta ||
          (Number.isInteger(p.tahta.s) &&
            (p.tahta.yari === "ust" || p.tahta.yari === "alt"))),
    ) &&
    d.kablolar.every(
      (k) => !!k && typeof k.a === "string" && typeof k.b === "string",
    )
  );
};
const coz = (s: string): unknown => {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
};
export const devreCoz = (html: string): Devre | null => {
  const x = coz(html);
  return devreMi(x) ? x : null;
};

/** Bu sürümün tanımadığı parça türleri. Boş değilse kayıt daha yeni bir sürümden gelmiştir ve üzerine yazılmaz. */
export function tanimadigi(html: string): string[] {
  const d = coz(html) as Devre | null;
  if (!bicimli(d)) return [];
  return [
    ...new Set(
      d.parcalar
        .map((p) => p?.tur as unknown)
        .filter(
          (t): t is string =>
            typeof t === "string" && !Object.hasOwn(PARCALAR, t),
        ),
    ),
  ];
}

/** Kaydedilecek `sayfalar` alanı: eski sürümün bilmediği parça varsa devrenin kopyasını taşır. */
export function kopyaEkle(
  html: string,
  sayfalar?: Sayfa[],
): { sayfalar?: Sayfa[] } {
  const diger = (sayfalar ?? []).filter((s) => s.ad !== KOPYA_ADI);
  const gerekli = devreCoz(html)?.parcalar.some(
    (p) => !ESKININ_BILDIGI.has(p.tur),
  );
  const l = gerekli ? [...diger, { ad: KOPYA_ADI, html }] : diger;
  return { sayfalar: l.length ? l : undefined };
}

/** Eski bir sürüm devreyi değiştirdiyse saklanmış özgün devre; yoksa null. */
export function kayipDevre(d: {
  html: string;
  sayfalar?: Sayfa[];
}): string | null {
  const k = d.sayfalar?.find((s) => s.ad === KOPYA_ADI)?.html;
  return k && k !== d.html && devreCoz(k) ? k : null;
}
