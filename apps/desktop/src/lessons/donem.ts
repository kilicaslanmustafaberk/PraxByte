/**
 * Son yedi ve otuz günün özeti (0.9.8). Yalnız kayıtlardan hesaplanır. Uygulama süre tutmaz; süre, açılan
 * derslerin okuma tahmini ile soru başına kabul edilen süreden çıkan bir tahmindir ve ekranda böyle yazar.
 */
import type { ProjectSummary } from "../projects/api.ts";
import type { SoruKaydi } from "../sorular/kayit.ts";
import type { OgrenmeDurumu } from "./durum.ts";

/** Bir soru için kabul edilen süre (dakika). */
export const SORU_DAKIKASI = 1.5;
export interface DonemGunu {
  /** Günün yerel gece yarısı, ms. */
  gun: number;
  soru: number;
  ders: number;
}
export interface DonemOzeti {
  /** Bu dönemde son kez açılmış dersler. */
  ders: string[];
  /** Onlardan tamamlanmış olanlar. */
  tamam: number;
  soru: number;
  dogru: number;
  /** Önceden yanlış yapılıp bu dönemde doğru çözülen sorular. */
  duzelen: number;
  proje: number;
  dakika: number;
  gunler: DonemGunu[];
}

const geceYarisi = (t: number) => new Date(t).setHours(0, 0, 0, 0);

export function donemOzeti(g: {
  durum: OgrenmeDurumu;
  /** Eğitim başına soru bankası kayıtları. */
  banka: readonly SoruKaydi[];
  projeler: readonly ProjectSummary[];
  sure: Record<string, number>;
  simdi: number;
  gun: number;
}): DonemOzeti {
  const gunler: DonemGunu[] = [];
  const bugun = new Date(geceYarisi(g.simdi));
  for (let i = g.gun - 1; i >= 0; i--) {
    // Yaz saati geçişinde gün 24 saat değildir; takvim günüyle geri gidilir.
    const d = new Date(bugun);
    d.setDate(d.getDate() - i);
    gunler.push({ gun: d.getTime(), soru: 0, ders: 0 });
  }
  const bas = gunler[0]?.gun ?? 0;
  const yer = new Map(gunler.map((x) => [x.gun, x]));
  const icinde = (t: number) => t >= bas && t <= g.simdi;
  const biten = new Set(
    g.durum.progress.filter((p) => p.completed).map((p) => p.lessonId),
  );
  const ders: string[] = [];
  for (const a of g.durum.activity) {
    const t = a.lastAt ? Date.parse(a.lastAt) : Number.NaN;
    if (!icinde(t)) continue;
    ders.push(a.lessonId);
    const x = yer.get(geceYarisi(t));
    if (x) x.ders++;
  }
  const sorular = [
    ...g.durum.history.map((h) => ({
      t: Date.parse(h.lastAt),
      ok: h.lastOk,
      once: h.wrongCount > 0,
    })),
    ...g.banka.flatMap((b) =>
      Object.values(b.sonuc).map((s) => ({
        t: s.zaman,
        ok: s.dogru > 0,
        once: s.yanlis > 0,
      })),
    ),
  ].filter((s) => icinde(s.t));
  for (const s of sorular) {
    const x = yer.get(geceYarisi(s.t));
    if (x) x.soru++;
  }
  return {
    ders,
    tamam: ders.filter((x) => biten.has(x)).length,
    soru: sorular.length,
    dogru: sorular.filter((s) => s.ok).length,
    duzelen: sorular.filter((s) => s.ok && s.once).length,
    proje: g.projeler.filter(
      (p) => p.completedAt && icinde(Date.parse(p.completedAt)),
    ).length,
    dakika: Math.round(
      ders.reduce((t, x) => t + (g.sure[x] ?? 0), 0) +
        sorular.length * SORU_DAKIKASI,
    ),
    gunler,
  };
}
/** Otuz gün, yedişer günlük satırlarda toplanır; son satır bugünü içerir. */
export function haftalar(l: readonly DonemGunu[]): DonemGunu[] {
  const s: DonemGunu[] = [];
  for (let son = l.length; son > 0; son -= 7) {
    const d = l.slice(Math.max(0, son - 7), son);
    s.unshift({
      gun: d[0]?.gun ?? 0,
      soru: d.reduce((t, x) => t + x.soru, 0),
      ders: d.reduce((t, x) => t + x.ders, 0),
    });
  }
  return s;
}
