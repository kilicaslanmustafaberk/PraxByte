/**
 * İsteğe bağlı başlangıç önerisi (0.9.6). Modüllere eşit aralıkla konmuş duraklarda birer tahmin sorusu sorulur.
 * Sonuç yalnız öneridir: hiçbir dersi kilitlemez, tamamlandı saymaz ve kayda geçmez.
 */
import type { TahminSorusu } from "../sorular/tip.ts";
import type { LessonMeta } from "./catalog.ts";
import type { Modul } from "./egitimler.ts";

export const DURAK_EN_COK = 8;

export interface Durak {
  /** Modülün eğitimdeki sırası. */
  modul: number;
  sorular: TahminSorusu[];
}

/** Sorusu olan modüllerden eşit aralıklı duraklar. Her durakta orta zorluktaki sorular önce gelir. */
export function duraklar(
  moduller: readonly Modul[],
  sorular: readonly TahminSorusu[],
  enCok = DURAK_EN_COK,
): Durak[] {
  const sira = { Orta: 0, Kolay: 1, Zor: 2 } as const;
  const dolu = moduller.flatMap((m, modul) => {
    const dersler = new Set(m.dersler.map((l) => l.id));
    const l = sorular
      .filter((q) => dersler.has(q.ders))
      .sort((a, b) => sira[a.zorluk] - sira[b.zorluk]);
    return l.length ? [{ modul, sorular: l }] : [];
  });
  if (dolu.length <= enCok) return dolu;
  return Array.from(
    { length: enCok },
    (_, i) => dolu[Math.round((i * (dolu.length - 1)) / (enCok - 1))] as Durak,
  );
}

/** hizli: seçilmiş sekiz konu; ayrintili: sorusu olan her konu; konu: tek modülde birkaç soru (0.9.8). */
export type SeviyeTuru = "hizli" | "ayrintili" | "konu";
/** Bu sayıdan önce sorular bitmez; iki yanıtla sonuç söylenmez. */
export const EN_AZ: Record<SeviyeTuru, number> = {
  hizli: 5,
  ayrintili: 8,
  konu: 4,
};
/** Üst üste bu kadar bilinmeyince sorular biter; öğrenci bilmediği konularda oyalanmaz. */
export const DUR: Record<SeviyeTuru, number> = {
  hizli: 3,
  ayrintili: 4,
  konu: 4,
};
export const KONU_SORUSU = 6;

export interface Yanit {
  /** Modülün eğitimdeki sırası. */
  modul: number;
  soru: TahminSorusu;
  ok: boolean;
}

export const bitti = (
  tur: SeviyeTuru,
  toplam: number,
  yanitlar: readonly { ok: boolean }[],
) =>
  yanitlar.length >= toplam ||
  (yanitlar.length >= EN_AZ[tur] &&
    yanitlar.slice(-DUR[tur]).every((x) => !x.ok));

/** Testteki en çok soru. */
export function soruSayisi(tur: SeviyeTuru, d: readonly Durak[]): number {
  return tur === "konu"
    ? Math.min(KONU_SORUSU, d[0]?.sorular.length ?? 0)
    : d.length;
}

/** Sorulacak konular. Konu testinde yalnız seçilen modül vardır. */
export function seviyeDuraklari(
  tur: SeviyeTuru,
  moduller: readonly Modul[],
  sorular: readonly TahminSorusu[],
  modul = 0,
): Durak[] {
  if (tur === "hizli") return duraklar(moduller, sorular);
  const hepsi = duraklar(moduller, sorular, moduller.length);
  return tur === "konu" ? hepsi.filter((d) => d.modul === modul) : hepsi;
}

const DUZEY = { Kolay: 0, Orta: 1, Zor: 2 } as const;
/** Bilinen yanıt bir sonraki soruyu zorlaştırır, bilinmeyen kolaylaştırır. */
export const hedefDuzey = (yanitlar: readonly { ok: boolean }[]) =>
  yanitlar.reduce((n, y) => Math.max(0, Math.min(2, n + (y.ok ? 1 : -1))), 0);

/** Sıradaki soru; test bittiyse null. Aynı denemede aynı yanıtlar hep aynı soruyu getirir. */
export function siradakiSoru(
  tur: SeviyeTuru,
  d: readonly Durak[],
  yanitlar: readonly Yanit[],
  deneme: number,
): { modul: number; soru: TahminSorusu } | null {
  if (bitti(tur, soruSayisi(tur, d), yanitlar)) return null;
  const durak = d[tur === "konu" ? 0 : yanitlar.length];
  if (!durak) return null;
  const sorulan = new Set(yanitlar.map((y) => y.soru.id));
  const kalan = durak.sorular.filter((q) => !sorulan.has(q.id));
  const duzey = hedefDuzey(yanitlar);
  const uzaklik = (q: TahminSorusu) => Math.abs(DUZEY[q.zorluk] - duzey);
  const en = Math.min(...kalan.map(uzaklik));
  const uygun = kalan.filter((q) => uzaklik(q) === en);
  const soru = uygun[deneme % uygun.length];
  return soru ? { modul: durak.modul, soru } : null;
}

/**
 * Önerilen başlangıç: bilinen son konudan sonraki modülün ilk dersi. Tek bir yanlıştan sonra gelen iki konu
 * bilinmişse o yanlış başlangıcı geri çekmez, yalnız tekrar listesinde kalır. Hepsi bilindiyse null döner.
 */
export function oneriDersi(
  moduller: readonly Modul[],
  yanitlar: readonly { modul: number; ok: boolean }[],
): LessonMeta | null {
  const ilk = yanitlar.findIndex(
    (y, i) => !y.ok && !(yanitlar[i + 1]?.ok && yanitlar[i + 2]?.ok),
  );
  if (ilk < 0) return null;
  const once = ilk ? (yanitlar[ilk - 1]?.modul ?? -1) : -1;
  return moduller[once + 1]?.dersler[0] ?? null;
}

export interface SeviyeSonucu {
  /** Doğru yanıtlanan konular. */
  bildigi: Modul[];
  eksik: Modul[];
  /** Hiç soru gelmeyen modüller; bilindi ya da eksik diye gösterilmez. */
  denenmeyen: Modul[];
  baslangic: LessonMeta | null;
  /** Bilinmeyen soruların dersleri ve aynı modülde onlardan hemen önce gelen ön bilgi dersi. */
  tekrar: { ders: LessonMeta; once: LessonMeta | null }[];
}

/** Sonuç yalnız verilen yanıtlardan çıkar; sorulmayan konu için bir şey söylenmez (0.9.7). */
export function seviyeSonucu(
  tur: SeviyeTuru,
  moduller: readonly Modul[],
  yanitlar: readonly Yanit[],
): SeviyeSonucu {
  const modul = (ok: boolean) =>
    moduller.filter((_, i) => {
      const l = yanitlar.filter((y) => y.modul === i);
      // Konu testinde bir modülden birkaç soru gelir; çoğunluğu bilinen konu bilinmiş sayılır.
      return l.length > 0 && l.filter((y) => y.ok).length * 2 > l.length === ok;
    });
  const tekrar = moduller.flatMap((m, i) => {
    const eksik = new Set(
      yanitlar.filter((y) => y.modul === i && !y.ok).map((y) => y.soru.ders),
    );
    return m.dersler.flatMap((ders, n) =>
      eksik.has(ders.id)
        ? [
            {
              ders,
              once: m.dersler[n - 1] ?? moduller[i - 1]?.dersler.at(-1) ?? null,
            },
          ]
        : [],
    );
  });
  const sorulan = new Set(yanitlar.map((y) => y.modul));
  return {
    bildigi: modul(true),
    eksik: modul(false),
    denenmeyen: moduller.filter((_, i) => !sorulan.has(i)),
    baslangic:
      tur === "konu"
        ? (tekrar[0]?.ders ?? null)
        : oneriDersi(moduller, yanitlar),
    tekrar,
  };
}

/**
 * Başlangıç dersinden önceki konularla yapılabilecek çalışmalar (0.9.7). Kullandığı derslerin hepsi başlangıç
 * dersinden önce gelir; en ileridekiler önce gösterilir.
 */
export function uygunCalismalar<
  T extends { dersler: readonly (readonly [string, string])[] },
>(
  liste: readonly T[],
  dersler: readonly LessonMeta[],
  baslangic: LessonMeta | null,
  enCok = 2,
): T[] {
  const sinir = baslangic ? dersler.indexOf(baslangic) : dersler.length;
  const yer = new Map(dersler.map((l, i) => [l.id, i]));
  return liste
    .map((u) => ({
      u,
      son: Math.max(-1, ...u.dersler.map(([id]) => yer.get(id) ?? Infinity)),
    }))
    .filter((x) => x.son >= 0 && x.son < sinir)
    .sort((a, b) => b.son - a.son)
    .slice(0, enCok)
    .map((x) => x.u);
}
