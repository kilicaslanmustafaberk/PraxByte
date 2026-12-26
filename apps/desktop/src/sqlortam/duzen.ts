/** Sorgu sekmeleri, ekran sıralaması ve ilişki şeması için saf hesaplar (0.9.5). */
import type { Hucre, Sonuc, TabloBilgisi } from "./motor.ts";

export const SEKME_EN_COK = 6;
/** İlk sekmenin yeri eski kayıtlarla aynıdır; önceki taslaklar kaybolmaz. */
export const sekmeYeri = (vt: string, no: number) =>
  no === 1 ? `serbest-${vt}` : `serbest-${vt}-${no}`;
/** Taslağı olan sekmeler; ilk sekme her zaman vardır. */
export function sekmeler(taslak: Record<string, string>, vt: string): number[] {
  const l = [1];
  for (let n = 2; n <= SEKME_EN_COK; n++)
    if (sekmeYeri(vt, n) in taslak) l.push(n);
  return l;
}

const sayiMi = (h: Hucre) => h.tur === "tam" || h.tur === "ondalik";
const sinif = (h: Hucre) => (h.tur === "bos" ? 0 : sayiMi(h) ? 1 : 2);
/** SQL'deki gibi NULL en küçük, sayı metinden küçük sayılır. */
export function hucreKarsilastir(a: Hucre, b: Hucre): number {
  const s = sinif(a) - sinif(b);
  if (s) return s;
  if (a.tur === "bos") return 0;
  if (sayiMi(a)) {
    // Büyük tam sayılar ondalık sayıya çevrilirse basamak kaybeder.
    if (a.tur === "tam" && b.tur === "tam") {
      const [x, y] = [BigInt(a.deger), BigInt(b.deger)];
      return x < y ? -1 : x > y ? 1 : 0;
    }
    return Number(a.deger) - Number(b.deger);
  }
  return a.deger.localeCompare(b.deger, "tr");
}
export interface EkranSirasi {
  sutun: number;
  azalan: boolean;
}
/** Gösterilecek satırların özgün yerleri; sonucun kendisi değişmez. */
export function gorunenSatirlar(
  s: Sonuc,
  sira: EkranSirasi | null,
  ara: string,
): number[] {
  const a = ara.trim().toLocaleLowerCase("tr");
  const l = s.satirlar
    .map((_, i) => i)
    .filter(
      (i) =>
        !a ||
        s.satirlar[i]?.some((h) =>
          (h.tur === "bos" ? "null" : h.deger)
            .toLocaleLowerCase("tr")
            .includes(a),
        ),
    );
  if (!sira) return l;
  return l.sort((x, y) => {
    const p = s.satirlar[x]?.[sira.sutun];
    const q = s.satirlar[y]?.[sira.sutun];
    if (!p || !q) return x - y;
    return hucreKarsilastir(p, q) * (sira.azalan ? -1 : 1) || x - y;
  });
}

export interface Iliski {
  tablo: string;
  sutun: string;
  hedef: string;
  hedefSutun: string;
}
export const iliskiler = (l: TabloBilgisi[]): Iliski[] =>
  l.flatMap((t) =>
    t.sutunlar.flatMap((s) =>
      s.hedef
        ? [
            {
              tablo: t.ad,
              sutun: s.ad,
              hedef: s.hedef[0],
              hedefSutun: s.hedef[1],
            },
          ]
        : [],
    ),
  );

export const KUTU = { en: 200, satir: 22, bas: 28, ara: 80, dusey: 24 };
export interface SemaKutusu {
  ad: string;
  x: number;
  y: number;
  boy: number;
  sutunlar: { ad: string; tur: "PK" | "FK" }[];
}
/** Hedef tablo solda, ona bağlanan tablo sağda durur. Döngülü ilişki yerleşimi durdurmaz. */
export function semaYerlesimi(l: TabloBilgisi[]): {
  kutular: SemaKutusu[];
  en: number;
  boy: number;
} {
  const tablolar = l.filter((t) => !t.gorunum);
  const baglar = iliskiler(tablolar).filter((b) => b.tablo !== b.hedef);
  const derinlik = new Map(tablolar.map((t) => [t.ad, 0]));
  for (let tur = 1; tur < tablolar.length; tur++) {
    let degisti = false;
    for (const b of baglar) {
      const d = Math.min((derinlik.get(b.hedef) ?? 0) + 1, 3);
      if (d > (derinlik.get(b.tablo) ?? 0)) {
        derinlik.set(b.tablo, d);
        degisti = true;
      }
    }
    if (!degisti) break;
  }
  const alt = new Map<number, number>();
  const kutular = tablolar.map((t): SemaKutusu => {
    const d = derinlik.get(t.ad) ?? 0;
    const sutunlar = t.sutunlar.flatMap((s) =>
      s.birincil || s.hedef
        ? [{ ad: s.ad, tur: s.hedef ? ("FK" as const) : ("PK" as const) }]
        : [],
    );
    const boy = KUTU.bas + Math.max(1, sutunlar.length) * KUTU.satir + 6;
    const y = alt.get(d) ?? 4;
    alt.set(d, y + boy + KUTU.dusey);
    return { ad: t.ad, x: 4 + d * (KUTU.en + KUTU.ara), y, boy, sutunlar };
  });
  return {
    kutular,
    en: Math.max(0, ...kutular.map((k) => k.x + KUTU.en)) + 24,
    boy: Math.max(0, ...kutular.map((k) => k.y + k.boy)) + 4,
  };
}
