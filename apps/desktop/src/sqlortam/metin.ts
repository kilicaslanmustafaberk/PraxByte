/** SQL metnini sınamaya hazırlar: yorum ve tırnak içleri aynı uzunlukta boşlukla değişir. */
export function maskele(sql: string): string {
  return sql.replace(
    /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:[^']|'')*(?:'|$)|"(?:[^"]|"")*(?:"|$)|\[[^\]\n]*\]/g,
    (m) => {
      const bos = (s: string) => s.replace(/[^\n]/g, " ");
      // Metin değeri olduğu görülsün diye tırnaklar kalır.
      return m[0] === "'" && m.length > 1 && m.endsWith("'")
        ? `'${bos(m.slice(1, -1))}'`
        : bos(m);
    },
  );
}
export const satirNo = (s: string, yer: number) =>
  s.slice(0, yer).split("\n").length;

/** Ada en yakın aday; harf farkı uzunluğun üçte birini aşarsa öneri yapılmaz. */
export function enYakin(ad: string, adaylar: Iterable<string>): string | null {
  const a = ad.toLocaleLowerCase("tr");
  let en: [number, string] | null = null;
  for (const x of new Set(adaylar)) {
    const b = x.toLocaleLowerCase("tr");
    let onceki = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const satir = [i];
      for (let j = 1; j <= b.length; j++)
        satir.push(
          Math.min(
            (onceki[j] as number) + 1,
            (satir[j - 1] as number) + 1,
            (onceki[j - 1] as number) + (a[i - 1] === b[j - 1] ? 0 : 1),
          ),
        );
      onceki = satir;
    }
    const n = onceki[b.length] as number;
    if (n <= Math.max(1, Math.floor(ad.length / 3)) && (!en || n < en[0]))
      en = [n, x];
  }
  return en?.[1] ?? null;
}
