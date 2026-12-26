/** Ders ve sorulardaki HTML ve CSS kodunun hafif renklendirmesi (0.9.5). Metnin kendisi değişmez. */
export interface WebParcasi {
  t: string;
  tur?: "anahtar" | "metin" | "yorum" | "sayi";
}
const HTML =
  /(<!--[\s\S]*?(?:-->|$))|(<!doctype[^>]*>|<\/?[a-zA-Z][\w-]*|\/?>)|("[^"\n]*"|'[^'\n]*')/gi;
const CSS =
  /(\/\*[\s\S]*?(?:\*\/|$))|(@[\w-]+|--?[a-z][\w-]*(?=\s*:)|[a-z][a-z-]*(?=\s*:\s))|("[^"\n]*"|'[^'\n]*')|(#[\da-f]{3,8}\b|-?\b\d+(?:\.\d+)?(?:[a-z]+|%)?)/gi;
export function webParcalari(kod: string, dil: "html" | "css"): WebParcasi[] {
  const l: WebParcasi[] = [];
  let son = 0;
  for (const m of kod.matchAll(dil === "html" ? HTML : CSS)) {
    if (m.index > son) l.push({ t: kod.slice(son, m.index) });
    l.push({
      t: m[0],
      tur: m[1] ? "yorum" : m[2] ? "anahtar" : m[3] ? "metin" : "sayi",
    });
    son = m.index + m[0].length;
  }
  if (son < kod.length) l.push({ t: kod.slice(son) });
  return l;
}
/** Tek satırda hangi dil olduğu: soru kodlarında HTML ve CSS birlikte bulunabilir. */
export const satirDili = (s: string): "html" | "css" =>
  /^\s*<|<\/|^[^{}:;]*$/.test(s) ? "html" : "css";
