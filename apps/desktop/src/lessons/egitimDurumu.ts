/**
 * Bir eğitimdeki ilerleme (0.9.0). Bütün sayılar profildeki gerçek kayıtlardan gelir; ders yalnız
 * öğrencinin işaretiyle tamamlanır (K34).
 */
import type { LessonMeta } from "./catalog.ts";
import { type OgrenmeDurumu, sonDersler } from "./durum.ts";
import type { Egitim, Modul } from "./egitimler.ts";

export interface EgitimDurumu {
  durum: "yeni" | "devam" | "tamam";
  biten: Set<string>;
  /** Son açılan ders; hiç açılmadıysa null. */
  son: LessonMeta | null;
  /** Şimdi açılması önerilen ders. */
  siradaki: LessonMeta;
  /** Önerilen ders, son açılan ve henüz tamamlanmamış ders mi? */
  kaldigi: boolean;
}

export function egitimDurumu(e: Egitim, d: OgrenmeDurumu | null): EgitimDurumu {
  const kimlikler = new Set(e.dersler.map((l) => l.id));
  const biten = new Set(
    (d?.progress ?? [])
      .filter((p) => p.completed && kimlikler.has(p.lessonId))
      .map((p) => p.lessonId),
  );
  const sonKayit = d && sonDersler(d).find((a) => kimlikler.has(a.lessonId));
  const son = e.dersler.find((l) => l.id === sonKayit?.lessonId) ?? null;
  const kaldigi = !!son && !biten.has(son.id);
  const eksik = (l: LessonMeta) => !biten.has(l.id);
  const sira = son ? e.dersler.indexOf(son) : -1;
  const siradaki =
    (kaldigi && son) ||
    e.dersler.slice(sira + 1).find(eksik) ||
    e.dersler.find(eksik) ||
    son ||
    e.dersler[0];
  const denendi = d?.history.some((h) => kimlikler.has(h.lessonId));
  return {
    durum:
      biten.size === e.dersler.length
        ? "tamam"
        : son || biten.size || denendi
          ? "devam"
          : "yeni",
    biten,
    son,
    siradaki: siradaki as LessonMeta,
    kaldigi,
  };
}

/** Öğrencinin en son çalıştığı eğitim; kayıt yoksa null. */
export function sonEgitim(
  egitimler: Egitim[],
  d: OgrenmeDurumu | null,
): Egitim | null {
  for (const a of d ? sonDersler(d) : []) {
    const e = egitimler.find((x) => x.dersler.some((l) => l.id === a.lessonId));
    if (e) return e;
  }
  return null;
}

export const modulBiten = (m: Modul, biten: Set<string>) =>
  m.dersler.filter((l) => biten.has(l.id)).length;

export const modulBitti = (m: Modul, biten: Set<string>) =>
  modulBiten(m, biten) === m.dersler.length;
