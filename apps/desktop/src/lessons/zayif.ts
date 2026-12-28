/**
 * Zorlanılan konular (0.9.9). Yalnız öğrencinin kendi yanıtlarından sayılır: bir derste en az üç soru yanıtlanmış ve
 * bunların en az üçte biri bir kez olsun yanlış yapılmışsa ders listelenir. Az veriyle yargıya varılmaz.
 */
import type { SoruKaydi } from "../sorular/kayit.ts";
import type { LessonMeta } from "./catalog.ts";
import type { OgrenmeDurumu } from "./durum.ts";

export const ZAYIF_EN_AZ = 3;
export interface ZayifKonu {
  ders: LessonMeta;
  /** Yanıtlanan farklı soru. */
  soru: number;
  /** En az bir kez yanlış yapılan soru. */
  yanlis: number;
  /** Son yanıtı hâlâ yanlış olan soru. */
  acik: number;
}

export function zayifKonular(
  dersler: readonly LessonMeta[],
  durum: OgrenmeDurumu,
  banka: readonly SoruKaydi[],
): ZayifKonu[] {
  const say = new Map<string, { soru: number; yanlis: number; acik: number }>();
  const ekle = (ders: string, yanlis: boolean, acik: boolean) => {
    const s = say.get(ders) ?? { soru: 0, yanlis: 0, acik: 0 };
    s.soru++;
    if (yanlis) s.yanlis++;
    if (acik) s.acik++;
    say.set(ders, s);
  };
  for (const h of durum.history) ekle(h.lessonId, h.wrongCount > 0, !h.lastOk);
  for (const b of banka)
    for (const s of Object.values(b.sonuc))
      ekle(s.ders, s.yanlis > 0, s.dogru === 0);
  return dersler
    .flatMap((ders) => {
      const s = say.get(ders.id);
      return s && s.soru >= ZAYIF_EN_AZ && s.yanlis * 3 >= s.soru
        ? [{ ders, ...s }]
        : [];
    })
    .sort((a, b) => b.acik - a.acik || b.yanlis / b.soru - a.yanlis / a.soru);
}
