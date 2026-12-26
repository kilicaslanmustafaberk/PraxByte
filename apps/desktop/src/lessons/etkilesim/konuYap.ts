/** Yeni konuların (0.9.4) kısa tanımı: ortak iskelet burada kurulur, konu yalnız kendi anlatımını yazar. */
import { type Parca, type ParcaDurumu, type Rol, sahneci } from "./parca.ts";
import type { Degerler, Girdi, Konu } from "./tip.ts";

export type K = Konu<ParcaDurumu>;
export type Ek = ReturnType<typeof sahneci>["ek"];

export interface Tanim {
  ad: string;
  not: string;
  girdiler: Girdi[];
  denetle?: (p: Degerler) => string | null;
  klavye?: (p: Degerler) => string;
  soru: string | ((p: Degerler) => string);
  cevap: (p: Degerler) => string | number;
  neden: string | ((p: Degerler) => string);
  /** Görev metni, ipucu ve denetimi. */
  gorev: [string, string, (p: Degerler) => boolean][];
  kod: (p: Degerler) => string[];
  /** Adımları ekler; sınamada karşılaştırılacak sonucu döndürür. */
  anlat: (p: Degerler, ek: Ek, kod: string[]) => Omit<ParcaDurumu, "p">;
}

export function konuYap(t: Tanim): K {
  const yazi = (x: string | ((p: Degerler) => string), p: Degerler) =>
    typeof x === "string" ? x : x(p);
  return {
    ad: t.ad,
    not: t.not,
    girdiler: t.girdiler,
    denetle: t.denetle,
    klavye: t.klavye,
    tahmin: (p) => ({
      soru: yazi(t.soru, p),
      cevap: String(t.cevap(p)),
      neden: yazi(t.neden, p),
    }),
    gorevler: t.gorev.map(([metin, ipucu, tamam]) => ({
      metin,
      ipucu,
      tamam,
    })),
    hesapla(p) {
      const kod = t.kod(p);
      const { ek, bitir } = sahneci();
      const sonuc = t.anlat(p, ek, kod);
      return { kod, adimlar: bitir(sonuc) };
    },
  };
}

export const tam = (
  id: string,
  ad: string,
  v: number,
  min: number,
  max: number,
): Girdi => ({ id, ad, tur: "sayi", v, min, max });
export const onay = (id: string, ad: string, v: boolean): Girdi => ({
  id,
  ad,
  tur: "kutu",
  v,
});
export const sec = (
  id: string,
  ad: string,
  v: string,
  ...s: [string, string][]
): Girdi => ({ id, ad, tur: "sec", v, sec: s });
export const metinG = (
  id: string,
  ad: string,
  v: string,
  enCok: number,
  izin: string,
  kural: string,
): Girdi => ({ id, ad, tur: "metin", v, enCok, izin, kural });

/** Yan yana hücreler; rol ve not yalnız gereken sıralara verilir. */
export const dizi = (
  ad: string,
  v: (string | number | null)[],
  rol: Partial<Record<number, Rol>> = {},
  not: Partial<Record<number, string>> = {},
  soluk?: (i: number) => boolean,
): Parca => ({
  t: "sira",
  ad,
  o: v.map((x, i) => ({
    v: x,
    alt: String(i),
    rol: rol[i] ?? null,
    not: not[i],
    soluk: soluk?.(i),
  })),
});
/** Sırayla denenen yollar: n’den öncekiler geçildi, n şu an incelenir. */
export const yollar = (
  ad: string,
  o: [string, ("etkin" | "gecti" | "elendi" | null)?, string?][],
): Parca => ({
  t: "yol",
  ad,
  o: o.map(([m, d, yazi]) => ({ m, d: d ?? null, yazi })),
});
export const yigin = (
  ad: string,
  o: [string, string, ("etkin" | "bitti" | null)?][],
): Parca => ({ t: "yigin", ad, o: o.map(([a, v, d]) => ({ ad: a, v, d })) });
