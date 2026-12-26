/** Açık dersin metninde arama (0.9.4). Eşleşmeler yazı düğümlerindeki yerleriyle döner. */
export interface Parca {
  yazi: string;
  /** Aynı satır ya da paragraftaki parçalar aynı bloktadır; arama bloklar arasında birleşmez. */
  blok: unknown;
}
export type Eslesme = [
  bas: number,
  basYer: number,
  son: number,
  sonYer: number,
];

/** Her karakter tek karaktere iner; böylece yerler asıl metinle aynı kalır. "isaretci" ile "işaretçi" eşittir. */
const inceHarf = (c: string) => {
  const k = c.toLocaleLowerCase("tr").normalize("NFD")[0] ?? c;
  return k === "ı" ? "i" : /\s/.test(k) ? " " : k;
};
const ince = (s: string) =>
  Array.from({ length: s.length }, (_, i) => inceHarf(s[i] as string)).join("");

export function eslesmeler(parcalar: Parca[], sorgu: string): Eslesme[] {
  const ara = ince(sorgu.trim());
  if (ara.length < 2) return [];
  let metin = "";
  const bas: number[] = [];
  parcalar.forEach((p, i) => {
    if (i && p.blok !== parcalar[i - 1]?.blok) metin += "\n";
    bas.push(metin.length);
    metin += ince(p.yazi);
  });
  const l: Eslesme[] = [];
  let n = 0;
  const yer = (k: number) => {
    while (n + 1 < bas.length && (bas[n + 1] as number) <= k) n++;
    return [n, k - (bas[n] as number)] as const;
  };
  for (
    let k = metin.indexOf(ara);
    k >= 0;
    k = metin.indexOf(ara, k + ara.length)
  ) {
    const [a, ay] = yer(k);
    const [b, by] = yer(k + ara.length - 1);
    l.push([a, ay, b, by + 1]);
  }
  return l;
}
