// Etkileşimli konuların sınırlı girdi birleşimleri (0.9.4 sınamaları ortak kullanır).
import { varsayilanlar } from "../../src/lessons/etkilesim/tip.ts";

const SAYI = [
  0, 1, 2, 5, 9, 10, 15, 16, 27, 49, 50, 99, 100, 127, 128, 200, 255, 256, 999,
];
const HEX = [
  0, 1, 0x20, 0x60, 0x7f, 0x80, 0xff, 0x100, 0x1234, 0x7fff, 0x8000, 0xff00,
  0xffff,
];
const METIN = { m: ["a", "kavak", "kkkkkkkk", "eaeaka", "zil"] };

export function durumlar(k, enCok = 1200) {
  let l = [{}];
  for (const g of k.girdiler) {
    const v =
      g.tur === "kutu"
        ? [false, true]
        : g.tur === "sec"
          ? g.sec.map((x) => x[0])
          : g.tur === "metin"
            ? (METIN[g.id] ?? [g.v])
            : g.tur === "hex"
              ? HEX.filter((x) => x < 16 ** g.hane)
              : g.max - g.min < 26
                ? Array.from({ length: g.max - g.min + 1 }, (_, i) => i + g.min)
                : [g.min, ...SAYI.filter((x) => x > g.min && x < g.max), g.max];
    l = l.flatMap((p) => v.map((x) => ({ ...p, [g.id]: x })));
    const bol = Math.ceil(l.length / enCok);
    // Eşit aralıklı seçim yerine karışık seçim: son girdi hep aynı değerde kalmasın.
    l = l.filter((_, i) => bol < 2 || (i * 7919) % bol === 0);
  }
  return [varsayilanlar(k), ...l].filter((p) => !k.denetle?.(p));
}
