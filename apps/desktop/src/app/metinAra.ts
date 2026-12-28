/** Aramada büyük-küçük harf, ı/i ve şapka-nokta farkı aranmaz: "sicaklik" → "Sıcaklık". */
export function sadelestir(s: string): string {
  return s
    .replace(/[İIı]/g, "i")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

/** Aranan her sözcük metinde geçmelidir; boş arama her şeyi gösterir. */
export function eslesir(metin: string, arama: string): boolean {
  const m = sadelestir(metin);
  return sadelestir(arama)
    .split(/\s+/)
    .every((s) => m.includes(s));
}
