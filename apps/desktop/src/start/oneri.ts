/**
 * "Bugün ne çalışmalıyım?" önerileri (0.9.5). Yalnız öğrencinin kendi kaydından hesaplanır; tahmin ya da
 * puanlama yoktur. Her öneri nedenini söyler. Sıradaki ders zaten sayfanın başında durduğu için yinelenmez.
 */
import type { LessonMeta } from "../lessons/catalog.ts";
import type { OgrenmeDurumu } from "../lessons/durum.ts";
import { siraliCalismalar, type Uygulama } from "../uygulamalar/tip.ts";

export type Oneri =
  /** Son denemesi yanlış kalan sorular. */
  | { tur: "yanlis"; sayi: number }
  /** Başlanmış, bitmemiş bitirme projesi ya da uygulamalı çalışma (0.9.7). */
  | { tur: "devam"; egitim: string | null; id: string; ad: string }
  /** Sıradaki dersten önce gelen ve atlanan ders (0.9.7). */
  | { tur: "onkosul"; ders: LessonMeta; sonra: LessonMeta }
  /** Soru bankasında yeniden sorulma vakti gelen sorular (0.9.7). */
  | { tur: "vakti"; sayi: number }
  /** Bir süredir dönülmeyen, tamamlanmış ders. */
  | { tur: "tekrar"; ders: LessonMeta; gun: number }
  /** Bütün dersleri bitmiş, henüz başlanmamış uygulamalı çalışma. */
  | { tur: "uygulama"; egitim: string; id: string; ad: string; sure: string }
  /** Yer imi konmuş, bitmemiş ders. */
  | { tur: "yerimi"; ders: LessonMeta };

/** Bu kadar gün dönülmeyen ders yeniden önerilir. */
export const TEKRAR_GUNU = 7;
export const ONERI_EN_COK = 3;

export const oneriler = (g: OneriGirdisi): Oneri[] =>
  tumOneriler(g).slice(0, ONERI_EN_COK);

export interface OneriGirdisi {
  durum: OgrenmeDurumu;
  dersler: readonly LessonMeta[];
  /** Sayfanın başında gösterilen ders. */
  siradaki: string | null;
  uygulamalar: readonly { egitim: string; liste: readonly Uygulama[] }[];
  baslandi: (uygulama: string) => boolean;
  /** Başlanmış çalışmanın bütün adımları bitti mi? */
  bitirildi?: (u: Uygulama) => boolean;
  /** En son dokunulan bitirme projesi. */
  proje?: { id: string; ad: string } | null;
  /** Son çalışılan eğitimde yeniden sorulma vakti gelen soru sayısı. */
  vakti?: number;
  simdi: number;
}

/** Bütün öneriler, önem sırasıyla. Çalışma planı bunların hepsine bakar; ana sayfa ilk üçünü gösterir. */
export function tumOneriler(g: OneriGirdisi): Oneri[] {
  const { durum, siradaki } = g;
  const ders = new Map(g.dersler.map((l) => [l.id, l]));
  const biten = new Set(
    durum.progress.filter((p) => p.completed).map((p) => p.lessonId),
  );
  const sonuc: Oneri[] = [];

  // Kaldırılmış dersin eski kaydı sayılmaz.
  const yanlis = durum.history.filter(
    (h) => !h.lastOk && ders.has(h.lessonId),
  ).length;
  if (yanlis) sonuc.push({ tur: "yanlis", sayi: yanlis });

  const yarim = g.uygulamalar.flatMap(({ egitim, liste }) =>
    liste
      .filter((u) => g.baslandi(u.id) && !(g.bitirildi?.(u) ?? true))
      .map((u) => ({ egitim, id: u.id, ad: u.ad })),
  )[0];
  if (g.proje) sonuc.push({ tur: "devam", egitim: null, ...g.proje });
  else if (yarim) sonuc.push({ tur: "devam", ...yarim });

  // Yalnız aynı modülde ve sıradaki dersten hemen önce gelen boşluk söylenir; ileri bir modülden başlayan
  // öğrenciye baştaki dersler eksik diye gösterilmez.
  const simdiki = siradaki ? ders.get(siradaki) : undefined;
  if (simdiki) {
    const modul = g.dersler.filter(
      (l) =>
        l.course.id === simdiki.course.id &&
        l.module.code === simdiki.module.code,
    );
    const atlanan = modul
      .slice(0, modul.indexOf(simdiki))
      .filter((l) => !biten.has(l.id))
      .at(-1);
    if (atlanan) sonuc.push({ tur: "onkosul", ders: atlanan, sonra: simdiki });
  }

  // Derse son dönüş: ders açılışı ya da o dersten çözülen son soru.
  const son = new Map<string, number>();
  for (const [id, an] of [
    ...durum.activity.map((a) => [a.lessonId, a.lastAt] as const),
    ...durum.history.map((h) => [h.lessonId, h.lastAt] as const),
  ]) {
    const t = an ? Date.parse(an) : Number.NaN;
    if (Number.isFinite(t)) son.set(id, Math.max(t, son.get(id) ?? 0));
  }
  const eski = [...biten]
    .flatMap((id) => {
      const l = ders.get(id);
      const t = son.get(id);
      return l && t !== undefined && id !== siradaki
        ? [{ l, gun: Math.floor((g.simdi - t) / 864e5) }]
        : [];
    })
    .filter((x) => x.gun >= TEKRAR_GUNU)
    .sort((a, b) => b.gun - a.gun)[0];
  if (eski) sonuc.push({ tur: "tekrar", ders: eski.l, gun: eski.gun });

  if (g.vakti) sonuc.push({ tur: "vakti", sayi: g.vakti });

  for (const { egitim, liste } of g.uygulamalar) {
    const u = siraliCalismalar(
      liste.filter(
        (x) =>
          x.dersler.length > 0 &&
          x.dersler.every(([id]) => biten.has(id)) &&
          !g.baslandi(x.id),
      ),
      g.dersler.filter((l) => l.course.id === egitim),
    )[0];
    if (!u) continue;
    sonuc.push({ tur: "uygulama", egitim, id: u.id, ad: u.ad, sure: u.sure });
    break;
  }

  const imli = durum.activity.find(
    (a) => a.bookmark && !biten.has(a.lessonId) && a.lessonId !== siradaki,
  );
  const l = imli && ders.get(imli.lessonId);
  if (l) sonuc.push({ tur: "yerimi", ders: l });
  return sonuc;
}
