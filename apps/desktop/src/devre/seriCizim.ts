/** Seri monitöre yazılan sayıları çizilecek dizilere ayırır (0.9.9). Arduino IDE'nin çizicisiyle aynı biçim. */
export interface Seri {
  ad: string;
  /** Satır satır değerler; o satırda sayı yoksa null. */
  v: (number | null)[];
}
export const CIZIM_NOKTASI = 120;
const EN_COK_SERI = 4;

/**
 * Her satırdaki sayılar soldan sağa ayrı dizilerdir. "sıcaklık: 24 nem: 40" gibi satırda ad da okunur. Sonu gelmemiş
 * son satır yarım sayı olabileceği için alınmaz.
 */
export function seriler(metin: string): Seri[] {
  const satirlar = metin
    .slice(0, metin.lastIndexOf("\n") + 1)
    .split("\n")
    .filter((s) => /\d/.test(s))
    .slice(-CIZIM_NOKTASI);
  const l: Seri[] = [];
  satirlar.forEach((s, i) => {
    const m = [
      ...s.matchAll(/(?:([^\d\s:,;][^\d:,;]*?)\s*[:=]\s*)?(-?\d+(?:\.\d+)?)/g),
    ].slice(0, EN_COK_SERI);
    m.forEach((x, j) => {
      l[j] ??= { ad: "", v: Array(i).fill(null) };
      const y = l[j] as Seri;
      if (x[1]) y.ad = x[1].trim();
      y.v[i] = Number(x[2]);
    });
    for (const y of l) y.v[i] ??= null;
  });
  return l;
}
