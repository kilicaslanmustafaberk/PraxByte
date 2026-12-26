/**
 * Sınav modu (0.9.4): soru seçimi ve sonuç hesabı. Sorular soru bankasından ve derslerin seçmeli
 * alıştırmalarından gelir. Sonuç bir çalışma özetidir, resmî not değildir.
 */
import type { LessonMeta } from "../lessons/catalog.ts";
import type { Zorluk } from "../lessons/dizin.ts";
import type { Aday } from "../lessons/pratikPlani.ts";
import {
  type ChoiceExercise,
  checkFill,
  checkWrite,
  type FillExercise,
  type WriteExercise,
} from "../lessons/types.ts";
import { type HataSorusu, karistir, type TahminSorusu } from "./tip.ts";

/** "tamamla" (0.9.5): derslerin kod tamamlama ve komut yazma alıştırmaları. */
export type SoruTipi = "hata" | "tahmin" | "ders" | "tamamla";
export type Kimlik =
  | { tip: "hata"; id: string }
  | { tip: "tahmin"; id: string }
  | {
      tip: "ders";
      ders: string;
      soru: string;
      surum: number;
      seed: number;
      ozet?: string;
    };
export interface SinavSecimi {
  moduller: string[];
  zorluk: Zorluk | "";
  /** Boşsa bütün türler. */
  tipler: SoruTipi[];
  adet: number;
  /** Soru başına dakika; 0 süresizdir. */
  dakika: number;
  tamamlanan: boolean;
}
export type Yanit = Record<string, string>;
export interface SinavOturumu {
  secim: SinavSecimi;
  sorular: Kimlik[];
  yanitlar: Yanit[];
  yer: number;
  /** Kalan saniye; süresiz sınavda null. */
  kalan: number | null;
  bitti: boolean;
  /** Sonra dönmek için işaretlenen soruların yerleri (0.9.5). */
  isaret?: number[];
  /** Önceki sınavın yanlışlarından kurulan sınav (0.9.5). */
  tekrar?: boolean;
}

/** Ekranda gösterilen soru. */
export type Soru =
  | { tip: "hata"; ders: string; q: HataSorusu }
  | { tip: "tahmin"; ders: string; q: TahminSorusu }
  | { tip: "ders"; ders: string; q: ChoiceExercise }
  | { tip: "tamamla"; ders: string; q: FillExercise | WriteExercise };

export interface Alan {
  id: string;
  ad: string;
  /** Öğrencinin kendi yazdığı alanda boştur. */
  secenekler: string[];
  dogru: string;
}

/** Sorunun yanıtlanacak alanları; doğru sayılması için hepsi doğru olmalıdır. */
export function alanlar(s: Soru): Alan[] {
  if (s.tip === "hata")
    return [
      {
        id: "satir",
        ad: "",
        secenekler: s.q.kod.flatMap((x, i) =>
          x.trim() ? [String(i + 1)] : [],
        ),
        dogru: String(s.q.satir),
      },
      {
        id: "neden",
        ad: "",
        secenekler: karistir(s.q.nedenler, `${s.q.id}.n`),
        dogru: s.q.nedenler[0] ?? "",
      },
    ];
  if (s.tip === "tahmin")
    return [
      {
        id: "sonuc",
        ad: s.q.soru,
        secenekler: karistir(s.q.secenekler, s.q.id),
        dogru: s.q.secenekler[0] ?? "",
      },
    ];
  if (s.tip === "tamamla")
    return s.q.answer.map((dogru, i) => ({
      id: `b${i}`,
      ad: "",
      secenekler: [],
      dogru,
    }));
  return s.q.questions.map((q) => ({
    id: q.id,
    ad: q.label,
    secenekler: q.options,
    dogru: q.answer,
  }));
}

/** "belirsiz": denetleyici yazımı tanımıyor; doğru olabileceği için yanlış sayılmaz (0.9.5). */
export type Durum = "dogru" | "yanlis" | "bos" | "belirsiz";
export const yanitlandi = (s: Soru, y: Yanit | undefined): boolean =>
  alanlar(s).every((a) => y?.[a.id]?.trim());

/** Kod tamamlama yanıtını dersteki denetleyiciyle okur. */
export function tamamlaDenetle(
  q: FillExercise | WriteExercise,
  y: Yanit | undefined,
) {
  const l = q.answer.map((_, i) => y?.[`b${i}`] ?? "");
  return q.kind === "fill" ? checkFill(q, l) : checkWrite(q, l);
}

/** Bütün alanları doldurulmamış soru boş sayılır. */
export function degerlendir(s: Soru, y: Yanit | undefined): Durum {
  if (!yanitlandi(s, y)) return "bos";
  if (s.tip === "tamamla") {
    const v = tamamlaDenetle(s.q, y);
    if (v.status === "ok") return "dogru";
    return v.status === "wrong" && !v.taninmadi ? "yanlis" : "belirsiz";
  }
  const l = alanlar(s);
  return l.every((a) => y?.[a.id] === a.dogru) ? "dogru" : "yanlis";
}

export interface SinavAdayi {
  tip: SoruTipi;
  ders: string;
  modul: string;
  /** Aynı soru iki kez seçilmesin. */
  anahtar: string;
  kimlik: Kimlik | null;
  aday?: Aday;
}

export function sinavHavuzu(
  secim: SinavSecimi,
  dersler: LessonMeta[],
  banka: { hatalar: HataSorusu[]; tahminler: TahminSorusu[] },
  dersAdaylari: Aday[],
  tamamlanan: Set<string>,
  tamamlaAdaylari: Aday[] = [],
): SinavAdayi[] {
  const modul = new Map(
    dersler
      .filter(
        (l) =>
          (!secim.moduller.length || secim.moduller.includes(l.module.code)) &&
          (!secim.tamamlanan || tamamlanan.has(l.id)),
      )
      .map((l) => [l.id, l.module.code]),
  );
  const istenen = (t: SoruTipi) =>
    !secim.tipler.length || secim.tipler.includes(t);
  const out: SinavAdayi[] = [];
  const ekle = (tip: "hata" | "tahmin", l: (HataSorusu | TahminSorusu)[]) => {
    if (!istenen(tip)) return;
    for (const q of l) {
      const m = modul.get(q.ders);
      if (m && (!secim.zorluk || q.zorluk === secim.zorluk))
        out.push({
          tip,
          ders: q.ders,
          modul: m,
          anahtar: q.id,
          kimlik: { tip, id: q.id },
        });
    }
  };
  ekle("hata", banka.hatalar);
  ekle("tahmin", banka.tahminler);
  for (const [tip, l] of [
    ["ders", dersAdaylari],
    ["tamamla", tamamlaAdaylari],
  ] as const) {
    if (!istenen(tip)) continue;
    for (const a of l) {
      const m = modul.get(a.ders);
      if (m && (!secim.zorluk || a.zorluk === secim.zorluk))
        out.push({
          tip,
          ders: a.ders,
          modul: m,
          anahtar: `${a.ders}|${a.soru}|${a.aile}`,
          kimlik: null,
          aday: a,
        });
    }
  }
  return out;
}

/** Dersin sabit örneği tohum 0'dır; sınavda aynı kurgu yeni değerlerle sorulur. */
const yeniDegerler = (a: Aday, r: () => number): Kimlik => ({
  tip: "ders",
  ders: a.ders,
  soru: a.soru,
  surum: a.surum,
  seed:
    a.aile +
    a.aileSayisi *
      (1 + Math.floor(r() * (Math.floor(4294967295 / a.aileSayisi) - 2))),
});

/** Konuları ve soru türlerini dengeleyerek seçer; hiçbir soru yinelenmez. */
export function sinavSec(
  havuz: SinavAdayi[],
  adet: number,
  r: () => number,
): Kimlik[] {
  const say = new Map<string, number>();
  const kac = (k: string) => say.get(k) ?? 0;
  const kalan = new Map(havuz.map((a) => [a.anahtar, a]));
  const out: Kimlik[] = [];
  while (out.length < adet && kalan.size) {
    let en: SinavAdayi | null = null;
    let enPuan = Number.POSITIVE_INFINITY;
    for (const a of kalan.values()) {
      const p = kac(`m:${a.modul}`) * 100 + kac(`t:${a.tip}`) * 10 + r();
      if (p < enPuan) {
        en = a;
        enPuan = p;
      }
    }
    if (!en) break;
    kalan.delete(en.anahtar);
    for (const k of [`m:${en.modul}`, `t:${en.tip}`]) say.set(k, kac(k) + 1);
    const a = en.aday;
    if (en.kimlik) out.push(en.kimlik);
    else if (a) out.push(yeniDegerler(a, r));
  }
  return out;
}

/**
 * Doğru yanıtlanmayan soruların yerine yenileri (0.9.5). Ders sorusu yeni değerlerle sorulur; banka sorusunun
 * değerleri sabittir, bu yüzden aynı dersten başka bir soru seçilir, yoksa sorunun kendisi yinelenir.
 * `havuz` süzülmemiş havuzdur; sınavda sorulan soruların hepsi `sorulan` içindedir.
 */
export function benzerSorular(
  eksik: Kimlik[],
  sorulan: Kimlik[],
  havuz: SinavAdayi[],
  r: () => number,
): Kimlik[] {
  const dolu = new Set(sorulan.flatMap((k) => (k.tip === "ders" ? [] : k.id)));
  const dersi = new Map(havuz.map((a) => [a.anahtar, a.ders]));
  return eksik.map((k) => {
    if (k.tip === "ders") {
      const a = havuz.find(
        (x) =>
          x.aday?.ders === k.ders &&
          x.aday.soru === k.soru &&
          x.aday.surum === k.surum &&
          k.seed % x.aday.aileSayisi === x.aday.aile,
      )?.aday;
      return a ? yeniDegerler(a, r) : k;
    }
    const l = havuz.filter(
      (x) => x.kimlik && x.ders === dersi.get(k.id) && !dolu.has(x.anahtar),
    );
    const s = l.find((x) => x.tip === k.tip) ?? l[0];
    if (!s?.kimlik) return k;
    dolu.add(s.anahtar);
    return s.kimlik;
  });
}

export interface Sayim {
  dogru: number;
  yanlis: number;
  bos: number;
  belirsiz: number;
  toplam: number;
}

/** Toplam ve konu bazında sonuç; tekrar önerisi yalnız doğru olmayan soruların dersleridir. */
export function sinavSonucu(
  sorular: Soru[],
  yanitlar: (Yanit | undefined)[],
  dersler: LessonMeta[],
) {
  const bos = (): Sayim => ({
    dogru: 0,
    yanlis: 0,
    bos: 0,
    belirsiz: 0,
    toplam: 0,
  });
  const toplam = bos();
  const konular = new Map<string, Sayim & { ad: string }>();
  const tekrar = new Map<string, LessonMeta>();
  const durumlar = sorular.map((s, i) => {
    const d = degerlendir(s, yanitlar[i]);
    const m = dersler.find((l) => l.id === s.ders);
    const kod = m?.module.code ?? "";
    const k = konular.get(kod) ?? { ...bos(), ad: m?.module.title ?? kod };
    konular.set(kod, k);
    for (const x of [toplam, k]) {
      x[d]++;
      x.toplam++;
    }
    if (d !== "dogru" && m) tekrar.set(m.id, m);
    return d;
  });
  return {
    toplam,
    yuzde: toplam.toplam ? Math.round((toplam.dogru / toplam.toplam) * 100) : 0,
    konular: [...konular.values()].sort(
      (a, b) => a.dogru / a.toplam - b.dogru / b.toplam,
    ),
    tekrar: [...tekrar.values()],
    durumlar,
  };
}
