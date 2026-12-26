import type { NesneDegeri, PyAdimi } from "../pylab/tip.ts";
import type { Goruntu } from "./tip.ts";

/** Python izleme adımını çizime çevirir. Aynı nesneyi gösteren adlar aynı kutuya bağlanır. */
export function pyGoruntu(a: PyAdimi, cikti: string): Goruntu {
  const nesneler = a.g?.n ?? [];
  const var_ = new Set(nesneler.map((n) => n[0]));
  const deger = (id: string, ad: string, d: NesneDegeri) =>
    typeof d === "number"
      ? { id, ad, deger: "", ...(var_.has(d) ? { ok: `n${d}` } : {}) }
      : { id, ad, deger: d };
  return {
    s: a.s,
    o: cikti.slice(0, a.o),
    ...(a.d !== undefined ? { d: a.d } : {}),
    ...(a.h !== undefined ? { h: a.h } : {}),
    c: a.y.map(([ad, l], i) => ({
      ad,
      l: l.map(([k, d, tur]) => ({
        ...deger(`${i}.${ad}.${k}`, k, a.g?.b[i]?.[k] ?? d),
        tur,
      })),
    })),
    k: nesneler.map(([no, tur, l, uzunluk]) => ({
      id: `n${no}`,
      ad: tur,
      yatay: tur === "list" || tur === "tuple",
      ic: l.map(([k, d], i) =>
        // Kümenin sırası yoktur; değerin kendisi kimlik olur.
        deger(`n${no}.${k || `k${typeof d === "number" ? i : d}`}`, k, d),
      ),
      ...(uzunluk > l.length ? { kalan: uzunluk - l.length } : {}),
    })),
  };
}
