/**
 * Kişisel tekrar önerileri (0.9.4). Kurallar açık ve basittir: yeniden sorulma vakti gelen sorular, öğrencinin
 * kendi “tekrar” işareti ve bir süredir açılmayan dersler. Tahmin ya da puanlama yapılmaz.
 */
import type { LessonMeta } from "../lessons/catalog.ts";
import type { SoruGecmisi } from "../lessons/durum.ts";
import { type SoruKaydi, vaktiGeldi } from "./kayit.ts";

export interface TekrarOnerisi {
  ders: LessonMeta;
  /** Yeniden çözülebilecek soru sayısı. */
  soru: number;
  isaretli: boolean;
  /** Son çalışmadan bu yana geçen gün; ancak ara uzunsa yazılır. */
  gun: number | null;
}
const GUN = 86_400_000;
export const ARA_GUN = 14;

export function tekrarOnerileri(
  dersler: LessonMeta[],
  v: {
    /** Güncel içeriği duran, son yanıtı yanlış ders soruları. */
    yanlislar: SoruGecmisi[];
    kayit: SoruKaydi;
    isaretli: (id: string) => boolean;
    sonCalisma: (id: string) => string | null;
  },
  simdi: number,
  enCok = 5,
): TekrarOnerisi[] {
  const soru = new Map<string, number>();
  const art = (d: string) => soru.set(d, (soru.get(d) ?? 0) + 1);
  for (const h of v.yanlislar) art(h.lessonId);
  for (const s of Object.values(v.kayit.sonuc))
    if (vaktiGeldi(s, simdi)) art(s.ders);
  return dersler
    .map((ders) => {
      const son = v.sonCalisma(ders.id);
      const g = son ? Math.floor((simdi - Date.parse(son)) / GUN) : 0;
      return {
        ders,
        soru: soru.get(ders.id) ?? 0,
        isaretli: v.isaretli(ders.id),
        gun: g >= ARA_GUN ? g : null,
      };
    })
    .filter((o) => o.soru || o.isaretli || o.gun)
    .sort(
      (a, b) =>
        Number(b.isaretli) - Number(a.isaretli) ||
        b.soru - a.soru ||
        (b.gun ?? 0) - (a.gun ?? 0),
    )
    .slice(0, enCok);
}

/**
 * Takılınan sorudan sonra sorulacak benzer soru: önce aynı ders, sonra aynı modül. Oturumda olanlar atlanır,
 * uzun süredir çözülmeyen öne geçer. Kimliğin ortasındaki modül kodu (c05, t03, j09) modülü belirler.
 */
export function benzerSoru<T extends { id: string; ders: string }>(
  q: T,
  hepsi: T[],
  oturumda: string[],
  sonuc: Record<string, { zaman: number }>,
): T | undefined {
  const modul = (d: string) => /^\w+\.[a-z]?\d+/.exec(d)?.[0] ?? d;
  const uygun = hepsi.filter((x) => !oturumda.includes(x.id));
  const ayni = uygun.filter((x) => x.ders === q.ders);
  const l = ayni.length
    ? ayni
    : uygun.filter((x) => modul(x.ders) === modul(q.ders));
  return [...l].sort(
    (a, b) => (sonuc[a.id]?.zaman ?? 0) - (sonuc[b.id]?.zaman ?? 0),
  )[0];
}
