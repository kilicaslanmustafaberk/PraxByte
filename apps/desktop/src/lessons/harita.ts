/**
 * Öğrenme haritası hesapları (0.9.0). Modüller arasındaki bağlar, derslerin müfredattaki ön bilgi
 * kayıtlarından çıkarılır (`harita.json`, `node tools/egitim/dizin.mjs` ile üretilir); elle bağ yazılmaz.
 */
import type { Egitim, Modul } from "./egitimler.ts";

/** Ders kimliği → önce bilinmesi yararlı dersler. */
export type OnBilgi = Record<string, string[]>;

let yuklenen: Promise<OnBilgi> | null = null;
export function haritaYukle(): Promise<OnBilgi> {
  yuklenen ??= import("./harita.json").then((m) => m.default as OnBilgi);
  yuklenen.catch(() => {
    yuklenen = null;
  });
  return yuklenen;
}

/** Modülün dayandığı ve hazırladığı diğer modüller, öğretim sırasıyla. */
export function modulBaglari(e: Egitim, m: Modul, on: OnBilgi) {
  const icinde = new Set(m.dersler.map((l) => l.id));
  const gerekli = new Set(m.dersler.flatMap((l) => on[l.id] ?? []));
  const diger = e.moduller.filter((x) => x !== m);
  return {
    once: diger.filter((x) => x.dersler.some((l) => gerekli.has(l.id))),
    sonra: diger.filter((x) =>
      x.dersler.some((l) => (on[l.id] ?? []).some((o) => icinde.has(o))),
    ),
  };
}

export const SEVIYELER = ["Temel", "Orta", "İleri"] as const;
export const OLCU = { boy: 72, ara: 32, satirAra: 28, serit: 36, enAz: 216 };

export interface Yer {
  modul: Modul;
  sutun: number;
  satir: number;
  x: number;
  y: number;
}
export interface Yerlesim {
  sutun: number;
  en: number;
  yukseklik: number;
  yerler: Yer[];
  seritler: { ad: string; sayi: number; y: number }[];
}

/**
 * Her seviye bir şerittir; modüller şeritte gidiş dönüşlü dizilir, böylece sıra çizgisi kesilmez.
 * Sütun sayısı genişliğe göre seçilir; dar alanda tek sütuna iner ve yatay kaydırma gerekmez.
 */
export function yerlestir(moduller: Modul[], genislik: number): Yerlesim {
  const { boy, ara, satirAra, serit, enAz } = OLCU;
  const sutun = Math.min(
    5,
    Math.max(1, Math.floor((genislik + ara) / (enAz + ara))),
  );
  const en = Math.min(320, (genislik - ara * (sutun - 1)) / sutun);
  const yerler: Yer[] = [];
  const seritler: Yerlesim["seritler"] = [];
  let y = 0;
  let satirNo = 0;
  for (const s of SEVIYELER) {
    const l = moduller.filter((m) => m.seviye === s);
    if (!l.length) continue;
    seritler.push({ ad: s, sayi: l.length, y });
    y += serit;
    l.forEach((modul, i) => {
      const r = Math.floor(i / sutun);
      const k = r % 2 ? sutun - 1 - (i % sutun) : i % sutun;
      yerler.push({
        modul,
        sutun: k,
        satir: satirNo + r,
        x: k * (en + ara),
        y: y + r * (boy + satirAra),
      });
    });
    const satirlar = Math.ceil(l.length / sutun);
    satirNo += satirlar;
    y += satirlar * (boy + satirAra);
  }
  return { sutun, en, yukseklik: Math.max(0, y - satirAra), yerler, seritler };
}

/** Ok tuşuyla gidilecek komşu modül; yoksa null. */
export function komsuModul(
  y: Yerlesim,
  kod: string,
  tus: string,
): Modul | null {
  const i = y.yerler.findIndex((x) => x.modul.kod === kod);
  const su = y.yerler[i];
  if (!su) return null;
  if (tus === "Home") return y.yerler[0]?.modul ?? null;
  if (tus === "End") return y.yerler.at(-1)?.modul ?? null;
  const yatay = tus === "ArrowRight" ? 1 : tus === "ArrowLeft" ? -1 : 0;
  if (yatay)
    return (
      y.yerler.find((x) => x.satir === su.satir && x.sutun === su.sutun + yatay)
        ?.modul ?? null
    );
  const dikey = tus === "ArrowDown" ? 1 : tus === "ArrowUp" ? -1 : 0;
  if (!dikey) return null;
  const satir = y.yerler.filter((x) => x.satir === su.satir + dikey);
  satir.sort(
    (a, b) => Math.abs(a.sutun - su.sutun) - Math.abs(b.sutun - su.sutun),
  );
  return satir[0]?.modul ?? null;
}
