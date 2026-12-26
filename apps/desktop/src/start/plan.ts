/**
 * Ayrılan süreye göre çalışma planı (0.9.6). Yalnız öğrencinin kaydındaki işlerden kurulur ve bir öneridir:
 * süre tutulmaz, yapılmayan adım kaydedilmez. Adımların toplamı seçilen süreye eşittir.
 */
import type { LessonMeta } from "../lessons/catalog.ts";
import type { Oneri } from "./oneri.ts";

export const SURELER = [15, 30, 60, 120] as const;
export const OZEL_EN_AZ = 10;
export const OZEL_EN_COK = 240;
/** Beşin katına yuvarlanmış, sınırlar içinde süre. */
export const sureDuzelt = (dk: number) =>
  Math.max(
    OZEL_EN_AZ,
    Math.min(OZEL_EN_COK, Math.round((Number(dk) || 0) / 5) * 5),
  );
type Is =
  | { tur: "yanlis" }
  | { tur: "vakti" }
  | { tur: "tekrar" | "ders" | "sonraki" | "onkosul"; ders: LessonMeta }
  | { tur: "devam"; egitim: string | null; id: string; ad: string }
  | { tur: "uygulama"; egitim: string; id: string; ad: string }
  | { tur: "soru" }
  | { tur: "mola" };
export type PlanAdimi = Is & {
  dakika: number;
  /** Çok eğitimli planda adımın eğitimi. */
  egitim_?: string;
};
export interface PlanGirdisi {
  oneriler: readonly Oneri[];
  siradaki: LessonMeta | null;
  sonraki: LessonMeta | null;
}

export function planKur(sure: number, g: PlanGirdisi): PlanAdimi[] {
  const l: PlanAdimi[] = [];
  const ekle = (dakika: number, is: Is) => l.push({ ...is, dakika });
  const yanlis = g.oneriler.some((o) => o.tur === "yanlis");
  const eski = g.oneriler.find((o) => o.tur === "tekrar");
  const u = g.oneriler.find((o) => o.tur === "uygulama");
  const eksik = g.oneriler.find((o) => o.tur === "onkosul");
  const yarim = g.oneriler.find((o) => o.tur === "devam");
  // Vakti gelen soru varsa karışık sorudan önce o çözülür.
  const soru: Is = {
    tur: g.oneriler.some((o) => o.tur === "vakti") ? "vakti" : "soru",
  };
  // Atlanan ders sıradaki dersin yerine geçer; sonraki ders adımında sıradaki derse dönülür.
  const ders: Is = eksik
    ? { tur: "onkosul", ders: eksik.ders }
    : g.siradaki
      ? { tur: "ders", ders: g.siradaki }
      : soru;
  const sonraki = eksik ? g.siradaki : g.sonraki;
  // Yarım kalan iş yenisinden önce gelir.
  const uygulama: Is | null = yarim
    ? { tur: "devam", egitim: yarim.egitim, id: yarim.id, ad: yarim.ad }
    : u
      ? { tur: "uygulama", egitim: u.egitim, id: u.id, ad: u.ad }
      : null;

  // Önce kısa bir hatırlama; hatırlanacak bir şey yoksa süre derse kalır.
  const isinma = sure >= 60 ? 10 : 5;
  if (yanlis) ekle(isinma, { tur: "yanlis" });
  else if (eski) ekle(isinma, { tur: "tekrar", ders: eski.ders });
  const ek = l.length ? 0 : isinma;

  const kalan = sure - isinma + ek;
  if (sure < 25) ekle(kalan, ders);
  else if (sure < 50) {
    ekle(kalan - 5, ders);
    ekle(5, soru);
  } else if (sure < 90) {
    const is = Math.round(sure / 20) * 5;
    ekle(kalan - 5 - is, ders);
    ekle(5, { tur: "mola" });
    ekle(is, uygulama ?? soru);
  } else {
    const son = Math.round(sure / 30) * 5;
    const orta = sure - isinma - 15 - son;
    const ilk = Math.floor((orta * 0.47) / 5) * 5;
    ekle(ilk + ek, ders);
    ekle(10, { tur: "mola" });
    ekle(
      orta - ilk,
      uygulama ?? (sonraki ? { tur: "sonraki", ders: sonraki } : soru),
    );
    ekle(5, { tur: "mola" });
    ekle(son, soru);
  }
  // Ders kalmadıysa ardışık soru adımları tek adımda toplanır.
  return l.reduce<PlanAdimi[]>((t, a) => {
    const once = t.at(-1);
    if (once && once.tur === soru.tur && a.tur === soru.tur)
      once.dakika += a.dakika;
    else t.push({ ...a });
    return t;
  }, []);
}

/** Bir eğitime en az bu kadar süre düşer; daha azı ders açıp kapatmaya gider. */
export const EGITIM_EN_AZ = 15;
export interface EgitimGirdisi extends PlanGirdisi {
  egitim: string;
  /** Son denemesi yanlış kalan soru sayısı. */
  yanlis: number;
  /** Tamamlanan derslerin oranı, 0–1. */
  ilerleme: number;
}

/**
 * Birden çok eğitim için plan (0.9.8). Süre eşit bölünmez: düzeltilmemiş yanlışı çok olan ve daha geride kalan
 * eğitim biraz daha fazla alır (en çok iki katı). Bir saatten uzun planda eğitimler arasına mola girer. Süre
 * yetmezse sondaki eğitimler alınmaz ve ayrıca bildirilir.
 */
export function cokluPlan(
  sure: number,
  girdiler: readonly EgitimGirdisi[],
): { adimlar: PlanAdimi[]; sigmayan: string[] } {
  const mola = sure >= 60 ? 5 : 0;
  const n = Math.max(
    1,
    Math.min(
      girdiler.length,
      Math.floor((sure + mola) / (EGITIM_EN_AZ + mola)),
    ),
  );
  const l = girdiler.slice(0, n);
  const pay = l.map(
    (g) => 1 + Math.min(1, g.yanlis / 20) * 0.6 + (1 - g.ilerleme) * 0.4,
  );
  const toplam = pay.reduce((a, b) => a + b, 0);
  // Önce herkes en az süreyi alır, kalan beşer dakikalık parçalar paya göre dağıtılır.
  const net = sure - mola * (n - 1);
  const dakika = l.map(() => Math.min(EGITIM_EN_AZ, net));
  for (let kalan = net - dakika.reduce((a, b) => a + b, 0); kalan > 0; ) {
    const parca = Math.min(5, kalan);
    let en = 0;
    for (let i = 1; i < l.length; i++)
      if (
        ((pay[i] ?? 0) / toplam) * net - (dakika[i] ?? 0) >
        ((pay[en] ?? 0) / toplam) * net - (dakika[en] ?? 0)
      )
        en = i;
    dakika[en] = (dakika[en] ?? 0) + parca;
    kalan -= parca;
  }
  return {
    adimlar: l.flatMap((g, i) => [
      ...(i && mola ? [{ tur: "mola" as const, dakika: mola }] : []),
      ...planKur(dakika[i] ?? 0, g).map((a) =>
        a.tur === "mola" ? a : { ...a, egitim_: g.egitim },
      ),
    ]),
    sigmayan: girdiler.slice(n).map((g) => g.egitim),
  };
}

const kimlik = (a: PlanAdimi) =>
  `${a.tur}:${"ders" in a ? a.ders.id : "id" in a ? a.id : ""}`;

/** Aynı eğitimde bu adımın yerine konabilecek işler; planda olanlar yinelenmez. Süre aynı kalır. */
export function secenekler(
  a: PlanAdimi,
  plan: readonly PlanAdimi[],
  g: PlanGirdisi,
): PlanAdimi[] {
  const ek = { dakika: a.dakika, ...(a.egitim_ ? { egitim_: a.egitim_ } : {}) };
  const l: Is[] = [];
  if (g.siradaki) l.push({ tur: "ders", ders: g.siradaki });
  if (g.sonraki) l.push({ tur: "sonraki", ders: g.sonraki });
  for (const o of g.oneriler) {
    if (o.tur === "yanlis" || o.tur === "vakti") l.push({ tur: o.tur });
    if (o.tur === "tekrar") l.push({ tur: "tekrar", ders: o.ders });
    if (o.tur === "devam")
      l.push({ tur: "devam", egitim: o.egitim, id: o.id, ad: o.ad });
    if (o.tur === "uygulama")
      l.push({ tur: "uygulama", egitim: o.egitim, id: o.id, ad: o.ad });
  }
  l.push({ tur: "soru" });
  const ayni = plan.filter((x) => x.egitim_ === a.egitim_).map(kimlik);
  return l
    .map((x) => ({ ...x, ...ek }) as PlanAdimi)
    .filter((x) => !ayni.includes(kimlik(x)));
}
