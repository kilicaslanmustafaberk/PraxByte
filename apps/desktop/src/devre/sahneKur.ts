/** Hazır devre kurma yardımcıları (0.9.9'da ayrıldı); iki sahne dosyası da kullanır. */
import type { Devre, LedRengi, Parca, ParcaTuru } from "./tip.ts";

/** "r1 direnc 240 100 470" biçimindeki satırlardan ve "p1.a-r1.a" kablolarından devre kurar. */
export function kur(parcalar: string, kablolar: string): Devre {
  return {
    parcalar: parcalar
      .trim()
      .split("\n")
      .map((s): Parca => {
        const [id = "", tur, x, y, deger = "0", renk] = s.trim().split(/\s+/);
        return {
          id,
          tur: tur as ParcaTuru,
          x: Number(x),
          y: Number(y),
          deger: Number(deger),
          ...(renk ? { renk: renk as LedRengi } : {}),
        };
      }),
    kablolar: kablolar
      .trim()
      .split(/\s+/)
      .map((k) => {
        const [a = "", b = ""] = k.split("-");
        return { a, b };
      }),
  };
}
export const KART = "u1 arduino 180 220";
/** Başındaki ve sonundaki boş satırları atılmış program. */
export const kod = (s: string) => `${s.trim()}\n`;
