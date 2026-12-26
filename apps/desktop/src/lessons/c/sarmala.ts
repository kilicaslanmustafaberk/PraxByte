/** main yazılmamış kısa örneği tam programa çevirir; laboratuvar ve doğrulama aynı metni kullanır. */
export function sarmala(kod: readonly string[]): string {
  const m = kod.join("\n");
  if (/\bmain\s*\(/.test(m)) return `${m}\n`;
  const on = kod.filter((x) => x.startsWith("#"));
  const govde = kod.filter((x) => !x.startsWith("#"));
  const basliklar = [
    "#include <stdio.h>",
    ...on.filter((x) => !/<stdio\.h>/.test(x)),
  ];
  return `${basliklar.join("\n")}\n\nint main(void) {\n${govde
    .map((x) => (x ? `    ${x}` : x))
    .join("\n")}\n    return 0;\n}\n`;
}
