/**
 * Etkileşimli konuların çevirisi (0.9.5). Konu metinlerini öğrencinin seçtiği değerlerden üretir; bu yüzden sayılar ve
 * tırnak içindeki değerler yer tutucuya ({0}, {1}) çevrilip kalan kalıp sözlükte aranır. Kod, çıktı, cevap ve
 * denetim verileri değişmez.
 */
import type { K } from "./konuYap.ts";
import type { Parca, TabloParcasi } from "./parca.ts";
import type { Girdi } from "./tip.ts";

/** Kesme işaretinden sonraki ek (a'nın, null'ın) tırnaklı değer sayılmaz. */
const DEGISEN =
  /(?<![\p{L}\p{N}_)}*`])'[^']*'(?!\p{L})|"[^"]*"|\d+(?:[.,]\d+)*/gu;

export function konuKalibi(s: string): [kalip: string, degerler: string[]] {
  const l: string[] = [];
  return [
    s.replace(DEGISEN, (x) => {
      l.push(x);
      return `{${l.length - 1}}`;
    }),
    l,
  ];
}

export const konuMetni = (s: string, sozluk: Record<string, string>) => {
  const [k, l] = konuKalibi(s);
  return (sozluk[k] ?? k).replace(/\{(\d+)\}/g, (t, n) => l[Number(n)] ?? t);
};

type Cevir = (s: string) => string;

/** Görsel parçanın görünen yazıları; değerler ve adları eşleştiren alanlar (`u`) olduğu gibi kalır. */
export function parcayiCevir(p: Parca, c: Cevir): Parca {
  const belki = (s: string | undefined) => (s === undefined ? s : c(s));
  const deger = <T>(v: T) => (typeof v === "string" ? (c(v) as T & string) : v);
  const tablo = (t: TabloParcasi): TabloParcasi => ({
    ...t,
    ad: c(t.ad),
    s: t.s.map(c),
    r: t.r.map((r) => r.map(deger)),
    bos: belki(t.bos),
  });
  switch (p.t) {
    case "kutu":
      return {
        ...p,
        k: p.k.map((k) => ({
          ...k,
          ad: c(k.ad),
          v: deger(k.v),
          alt: belki(k.alt),
        })),
      };
    case "sira":
      return {
        ...p,
        ad: c(p.ad),
        o: p.o.map((o) => ({ ...o, alt: belki(o.alt), not: belki(o.not) })),
      };
    case "tablo":
      return { ...p, l: p.l.map(tablo) };
    case "esle":
      return { ...p, sol: tablo(p.sol), sag: tablo(p.sag) };
    case "agac":
      return {
        ...p,
        ad: c(p.ad),
        o: p.o.map((o) => ({ ...o, v: c(o.v), alt: belki(o.alt) })),
      };
    case "yigin":
      return {
        ...p,
        ad: c(p.ad),
        o: p.o.map((o) => ({ ...o, ad: c(o.ad), v: c(o.v) })),
      };
    case "bag":
      return {
        ...p,
        ad: c(p.ad),
        o: p.o.map((o) => ({
          ...o,
          ad: c(o.ad),
          v: deger(o.v),
          ok: belki(o.ok),
        })),
        son: belki(p.son),
      };
    case "yol":
      return {
        ...p,
        ad: c(p.ad),
        o: p.o.map((o) => ({ ...o, m: c(o.m), yazi: belki(o.yazi) })),
      };
    case "cubuk":
      return {
        ...p,
        ad: c(p.ad),
        o: p.o.map((o) => ({ ...o, ad: c(o.ad) })),
      };
    case "izgara":
      return { ...p, ad: c(p.ad) };
    case "not":
      return { ...p, v: c(p.v) };
    default:
      return p;
  }
}

const girdiyiCevir = (g: Girdi, c: Cevir): Girdi => ({
  ...g,
  ad: c(g.ad),
  ...(g.tur === "sec"
    ? { sec: g.sec.map(([v, ad]): [string, string] => [v, c(ad)]) }
    : {}),
  ...(g.tur === "metin" ? { kural: c(g.kural) } : {}),
});

export const konuyuCevir = (k: K, c: Cevir): K => ({
  ...k,
  ad: c(k.ad),
  not: c(k.not),
  girdiler: k.girdiler.map((g) => girdiyiCevir(g, c)),
  denetle:
    k.denetle &&
    ((p) => {
      const s = k.denetle?.(p) ?? null;
      return s && c(s);
    }),
  tahmin: (p) => {
    const t = k.tahmin(p);
    return { ...t, soru: c(t.soru), neden: c(t.neden) };
  },
  gorevler: k.gorevler.map((g) => ({
    ...g,
    metin: c(g.metin),
    ipucu: c(g.ipucu),
  })),
  hesapla: (p) => {
    const a = k.hesapla(p);
    return {
      ...a,
      adimlar: a.adimlar.map((x) => ({
        ...x,
        metin: c(x.metin),
        durum: { ...x.durum, p: x.durum.p.map((y) => parcayiCevir(y, c)) },
      })),
    };
  },
});
