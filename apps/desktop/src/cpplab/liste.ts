import { ORNEK_BILGI } from "./bicim.ts";

/** Sol paneldeki arama ve adlandırmanın saf yardımcıları (0.7.8A). */

/** Yeni dosyada isteğe bağlı başlangıç metni (0.7.10D). */
export const TEMEL_PROGRAM = `#include <iostream>

int main() {
    std::cout << "Merhaba\\n";
    return 0;
}
`;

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

export function ornekEslesir(ad: string, arama: string): boolean {
  const b = ORNEK_BILGI[ad];
  return eslesir(
    b ? [b.ad, b.grup, b.aciklama, b.hedef ?? ""].join(" ") : ad,
    arama,
  );
}

/** Kopya için boş bir ad bulur (toplam, toplam-2…). Harf büyüklüğü ayrı ad sayılmaz. */
export function kopyaAdi(temel: string, kimlikler: readonly string[]): string {
  const dolu = new Set(kimlikler.map((k) => k.toLowerCase()));
  const k = temel.slice(0, 36);
  if (!dolu.has(`cpp-${k}`.toLowerCase())) return k;
  let i = 2;
  while (dolu.has(`cpp-${k}-${i}`.toLowerCase())) i++;
  return `${k}-${i}`;
}
