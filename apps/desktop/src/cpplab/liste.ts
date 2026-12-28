import { eslesir, sadelestir } from "../app/metinAra.ts";
import { ORNEK_BILGI } from "./bicim.ts";

export { eslesir, sadelestir };

/** Sol paneldeki arama ve adlandırmanın saf yardımcıları (0.7.8A). */

/** Yeni dosyada isteğe bağlı başlangıç metni (0.7.10D). */
export const TEMEL_PROGRAM = `#include <iostream>

int main() {
    std::cout << "Merhaba\\n";
    return 0;
}
`;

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
