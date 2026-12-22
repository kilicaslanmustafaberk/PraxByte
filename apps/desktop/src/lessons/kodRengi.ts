/** Ders kodlarının hafif renklendirmesi (0.9.0). Kodu yorumlamaz; yalnız sözcük türlerini ayırır. */
export type KodDili = "cpp" | "asm";
export interface KodParcasi {
  t: string;
  tur?: "anahtar" | "metin" | "yorum" | "sayi";
}

const DESEN: Record<KodDili, RegExp> = {
  cpp: /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])+')|(\/\/.*$|\/\*.*?(?:\*\/|$))|(#\w+|\b(?:alignas|auto|bool|break|case|catch|char|class|concept|const|consteval|constexpr|continue|default|delete|do|double|else|enum|explicit|false|float|for|friend|if|inline|int|long|namespace|new|noexcept|nullptr|operator|override|private|protected|public|requires|return|short|signed|sizeof|static|struct|switch|template|this|throw|true|try|typename|union|unsigned|using|virtual|void|while)\b)|\b(\d[\w.]*)\b/g,
  asm: /("[^"]*"|'[^']*')|(;.*$)|(^\s*(?:[A-Za-z_.]\w*:\s*)?(?:(?:REP|REPE|REPNE|REPZ|REPNZ|LOCK)\s+)?[A-Za-z]{2,7}\b)|\b(\d[\dA-Fa-f]*[hHbBdDoO]?)\b/g,
};

export function kodParcalari(satir: string, dil: KodDili): KodParcasi[] {
  const l: KodParcasi[] = [];
  let son = 0;
  for (const m of satir.matchAll(DESEN[dil])) {
    if (m.index > son) l.push({ t: satir.slice(son, m.index) });
    l.push({
      t: m[0],
      tur: m[1] ? "metin" : m[2] ? "yorum" : m[3] ? "anahtar" : "sayi",
    });
    son = m.index + m[0].length;
  }
  if (son < satir.length) l.push({ t: satir.slice(son) });
  return l;
}
