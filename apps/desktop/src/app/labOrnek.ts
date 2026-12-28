import { readSession, removeSession, writeSession } from "../session.ts";

/**
 * Laboratuvar merkezindeki "Örnekle başla" seçimi (0.9.1). Seçim, laboratuvar açılırken bir kez
 * okunur ve silinir. Laboratuvar, kendi örnek listesinde bulunmayan bir kimliği kullanmaz.
 */
const ANAHTAR = "praxbyte.lab-ornek";
export type OrnekliLab = "lab" | "cpplab";

export function ornekIste(lab: OrnekliLab, ornek: string) {
  writeSession(ANAHTAR, { lab, ornek });
}

export function istenenOrnek(lab: OrnekliLab): string | null {
  const k = readSession<{ lab?: string; ornek?: string }>(ANAHTAR);
  return k?.lab === lab && typeof k.ornek === "string" ? k.ornek : null;
}

export const ornekIstegiSil = () => removeSession(ANAHTAR);
