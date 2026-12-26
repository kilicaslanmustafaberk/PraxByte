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

/**
 * Dersin kendi bağları: önce bakılması yararlı dersler ve bu konuyu kullanan dersler, öğretim
 * sırasıyla. Sonrakiler çok olabildiği için ilk birkaçı verilir.
 */
export function dersBaglari<T extends { id: string }>(
  dersler: T[],
  id: string,
  on: OnBilgi,
  enCok = 4,
) {
  const gerekli = new Set(on[id] ?? []);
  return {
    once: dersler.filter((l) => gerekli.has(l.id)),
    sonra: dersler
      .filter((l) => l.id !== id && (on[l.id] ?? []).includes(id))
      .slice(0, enCok),
  };
}

/** Modülün dayandığı, başka modüldeki tamamlanmamış dersler; öğretim sırasıyla. Hiçbiri zorunlu değildir. */
export function eksikOnDersler<T extends { id: string }>(
  butun: T[],
  modulDersleri: { id: string }[],
  on: OnBilgi,
  biten: ReadonlySet<string>,
  enCok = 4,
): T[] {
  const kendi = new Set(modulDersleri.map((l) => l.id));
  const gerekli = new Set(modulDersleri.flatMap((l) => on[l.id] ?? []));
  return butun
    .filter((l) => gerekli.has(l.id) && !kendi.has(l.id) && !biten.has(l.id))
    .slice(0, enCok);
}

/** Verilen dersleri kullanan çalışma ya da projeler; en çok ortak dersi olan önce gelir. */
export function kullananlar<T extends { dersler: string[] }>(
  l: T[],
  modulDersleri: { id: string }[],
  enCok = 3,
): T[] {
  const kendi = new Set(modulDersleri.map((x) => x.id));
  const ortak = (x: T) => x.dersler.filter((i) => kendi.has(i)).length;
  return l
    .map((x) => ({ x, n: ortak(x) }))
    .filter((y) => y.n)
    .sort((a, b) => b.n - a.n)
    .slice(0, enCok)
    .map((y) => y.x);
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

/**
 * Art arda gelen iki modülü birleştiren çizginin ortasındaki yön okları. Kutular eş boyutlu ve komşu olduğu
 * için orta nokta her zaman aradaki boşluğa düşer.
 */
export function oklar(
  yerler: { modul: { kod: string }; x: number; y: number }[],
  en: number,
  boy: number,
): { kod: string; x: number; y: number; aci: number }[] {
  return yerler.slice(1).map((b, i) => {
    const a = yerler[i] as (typeof yerler)[number];
    const orta = (p: { x: number; y: number }) => ({
      x: p.x + en / 2,
      y: p.y + boy / 2,
    });
    const [p, q] = [orta(a), orta(b)];
    const [dx, dy] = [q.x - p.x, q.y - p.y];
    // Yeni seviyenin ilk modülü komşu değildir: ok, hedef kutunun hemen üstünde aşağıyı gösterir.
    if (dx && dy) return { kod: b.modul.kod, x: q.x, y: b.y - 12, aci: 90 };
    return {
      kod: b.modul.kod,
      x: p.x + dx / 2,
      y: p.y + dy / 2,
      aci: Math.round((Math.atan2(dy, dx) * 180) / Math.PI),
    };
  });
}
