/** Sanal klasörün dışına çıkmayan, sade dosya yolu. */
export const dosyaYolu = (ad: string) =>
  ad
    .trim()
    .replaceAll("\\", "/")
    .split("/")
    .map((x) => x.replace(/[^\p{L}\p{N}_.-]+/gu, "_"))
    .filter((x) => x && !/^\.+$/.test(x))
    .slice(0, 4)
    .join("/");

/** Basit CSV çözümü: tırnaklı alan ve tırnak içindeki virgül desteklenir. */
export function csvTablosu(m: string): string[][] {
  const satirlar: string[][] = [[]];
  let alan = "";
  let tirnak = false;
  const alanBitir = () => {
    satirlar.at(-1)?.push(alan);
    alan = "";
  };
  for (let i = 0; i < m.length; i++) {
    const c = m[i];
    if (tirnak) {
      if (c === '"' && m[i + 1] === '"') {
        alan += '"';
        i++;
      } else if (c === '"') tirnak = false;
      else alan += c;
    } else if (c === '"') tirnak = true;
    else if (c === ",") alanBitir();
    else if (c === "\n") {
      alanBitir();
      satirlar.push([]);
    } else if (c !== "\r") alan += c;
  }
  if (alan || satirlar.at(-1)?.length) alanBitir();
  return satirlar.filter((s) => s.length && s.some(Boolean));
}
