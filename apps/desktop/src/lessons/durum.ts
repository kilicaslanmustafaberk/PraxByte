import { cev } from "../dil/index.ts";
/**
 * Öğrenme durumu hesapları (0.8.7). Saf işlevlerdir; ekranlar ve testler aynı ölçütleri kullanır.
 * "Tamamlandı" yalnız öğrencinin işaretidir (K34); ders açmak ya da soru çözmek onu değiştirmez.
 */
import type { Dizin } from "./dizin.ts";

export interface SoruGecmisi {
  lessonId: string;
  exerciseId: string;
  seed: number;
  generator: number;
  digest: string | null;
  attempts: number;
  wrongCount: number;
  firstOk: boolean;
  lastOk: boolean;
  helped: boolean;
  reason: string | null;
  lastAt: string;
}

export interface DersEtkinligi {
  lessonId: string;
  lastAt: string | null;
  section: string | null;
  seen: boolean;
  bookmark: boolean;
}

export interface OgrenmeDurumu {
  progress: { lessonId: string; completed: boolean; review: boolean }[];
  history: SoruGecmisi[];
  activity: DersEtkinligi[];
}

export const BOS_DURUM: OgrenmeDurumu = {
  progress: [],
  history: [],
  activity: [],
};

export interface Deneme {
  lessonId: string;
  exerciseId: string;
  seed: number;
  generator: number;
  digest: string;
  ok: boolean;
  /** Çözüm, yanıttan önce açılmıştı. */
  helped: boolean;
  reason: string | null;
}

const ayni = (h: SoruGecmisi, a: Deneme) =>
  h.lessonId === a.lessonId &&
  h.exerciseId === a.exerciseId &&
  h.seed === a.seed &&
  h.generator === a.generator;

/** Rust'taki `exercise_attempt` ile aynı kural: doğru çözüm yanlış sayısını silmez. */
export function denemeIsle(
  gecmis: SoruGecmisi[],
  a: Deneme,
  an: string,
): SoruGecmisi[] {
  const eski = gecmis.find((h) => ayni(h, a));
  const yeni: SoruGecmisi = {
    lessonId: a.lessonId,
    exerciseId: a.exerciseId,
    seed: a.seed,
    generator: a.generator,
    digest: a.digest,
    attempts: (eski?.attempts ?? 0) + 1,
    wrongCount: (eski?.wrongCount ?? 0) + (a.ok ? 0 : 1),
    firstOk: eski ? eski.firstOk : a.ok && !a.helped,
    lastOk: a.ok,
    helped: a.ok && a.helped,
    reason: (a.ok ? null : a.reason) ?? eski?.reason ?? null,
    lastAt: an,
  };
  return [yeni, ...gecmis.filter((h) => !ayni(h, a))];
}

export type SoruSonucu = "ilk" | "tekrar" | "cozumle" | "yanlis";

/** ilk: ilk yanıt doğru; tekrar: yanlıştan sonra düzeltildi; cozumle: çözüme bakılarak doğru. */
export function soruSonucu(h: SoruGecmisi): SoruSonucu {
  if (!h.lastOk) return "yanlis";
  if (h.firstOk) return "ilk";
  return h.helped ? "cozumle" : "tekrar";
}

/** Kayıttaki soru bugünkü içerikte hâlâ üretilebiliyor mu? Özet ayrıca ders yüklenince denetlenir. */
export function guncelSoru(h: SoruGecmisi, dizin: Dizin): boolean {
  return !!dizin.dersler[h.lessonId]?.sorular.some(
    (s) => s.id === h.exerciseId && s.surum === h.generator,
  );
}

export const DERS_DURUMLARI = [
  cev("Başlanmadı"),
  cev("Devam ediyor"),
  cev("İçerik incelendi"),
  cev("Uygulama yapıldı"),
  cev("Tamamlandı"),
] as const;
export type DersDurumu = (typeof DERS_DURUMLARI)[number];

export interface DersOzeti {
  durum: DersDurumu;
  tekrar: boolean;
  yerImi: boolean;
}

/**
 * Bütün derslerin durumu. Soru sürümü sonradan değişse de çözülmüş sayılan alıştırma çözülmüş
 * kalır; "tekrar gerekli" ise yalnız bugün hâlâ sorulabilen yanlışlara bakar.
 */
export function dersOzetleri(
  d: OgrenmeDurumu,
  dizin: Dizin,
): Map<string, DersOzeti> {
  const isaret = new Map(d.progress.map((p) => [p.lessonId, p]));
  const etkin = new Map(d.activity.map((a) => [a.lessonId, a]));
  const cozulen = new Map<string, Set<string>>();
  const denenen = new Set<string>();
  const yanlis = new Set<string>();
  for (const h of d.history) {
    denenen.add(h.lessonId);
    if (h.lastOk) {
      const s = cozulen.get(h.lessonId) ?? new Set();
      cozulen.set(h.lessonId, s.add(h.exerciseId));
    } else if (guncelSoru(h, dizin)) yanlis.add(h.lessonId);
  }
  return new Map(
    Object.entries(dizin.dersler).map(([id, ders]) => {
      const p = isaret.get(id);
      const a = etkin.get(id);
      const c = cozulen.get(id);
      const durum: DersDurumu = p?.completed
        ? cev("Tamamlandı")
        : ders.sorular.length > 0 && ders.sorular.every((s) => c?.has(s.id))
          ? cev("Uygulama yapıldı")
          : a?.seen
            ? cev("İçerik incelendi")
            : a?.lastAt || denenen.has(id)
              ? cev("Devam ediyor")
              : cev("Başlanmadı");
      return [
        id,
        {
          durum,
          tekrar: !!p?.review || yanlis.has(id),
          yerImi: !!a?.bookmark,
        },
      ];
    }),
  );
}

export interface SoruSayilari {
  /** Yanıt verilmiş farklı soru (aynı alıştırmanın başka değerleri ayrı sorudur). */
  cozulen: number;
  ilk: number;
  tekrar: number;
  cozumle: number;
  yanlis: number;
  /** Hiçbir örneği denenmemiş alıştırma. */
  denenmemis: number;
  alistirma: number;
}

export function soruSayilari(
  gecmis: SoruGecmisi[],
  dizin: Dizin,
  dersler: string[],
): SoruSayilari {
  const kapsam = new Set(dersler);
  const denenen = new Set<string>();
  const s: SoruSayilari = {
    cozulen: 0,
    ilk: 0,
    tekrar: 0,
    cozumle: 0,
    yanlis: 0,
    denenmemis: 0,
    alistirma: 0,
  };
  for (const h of gecmis) {
    if (!kapsam.has(h.lessonId)) continue;
    denenen.add(`${h.lessonId}|${h.exerciseId}`);
    s.cozulen++;
    s[soruSonucu(h)]++;
  }
  for (const id of kapsam)
    for (const q of dizin.dersler[id]?.sorular ?? []) {
      s.alistirma++;
      if (!denenen.has(`${id}|${q.id}`)) s.denenmemis++;
    }
  return s;
}

export const yuzde = (pay: number, payda: number): number | null =>
  payda > 0 ? Math.round((pay / payda) * 100) : null;

/** Son ziyaret edilen dersler, en yeni önce. */
export const sonDersler = (d: OgrenmeDurumu): DersEtkinligi[] =>
  d.activity
    .filter((a) => a.lastAt)
    .sort((a, b) => (b.lastAt ?? "").localeCompare(a.lastAt ?? ""));
