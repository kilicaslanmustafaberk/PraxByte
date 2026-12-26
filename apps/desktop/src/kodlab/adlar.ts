/** Dosya adı, dilin import ya da include satırında yazılabilecek biçime getirilir. */
const HARF: Record<string, string> = {
  ç: "c",
  ğ: "g",
  ı: "i",
  ö: "o",
  ş: "s",
  ü: "u",
};
export function dosyaAdi(
  ad: string,
  uzanti: string,
  var_: readonly string[],
): string {
  let t = ad
    .trim()
    .toLocaleLowerCase("tr")
    .replace(new RegExp(`\\.${uzanti}$`), "")
    .replace(/[çğıöşü]/g, (c) => HARF[c] ?? c)
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
  if (!t) t = "deneme";
  if (/^\d/.test(t)) t = `_${t}`;
  const dolu = new Set(var_);
  let s = t;
  for (let n = 2; dolu.has(s); n++) s = `${t}_${n}`;
  return s;
}
