/**
 * Dersin çalışma panelinde gösterilebilecek örnekler (0.9.0). Panelde açık duran örneğin adı her zaman
 * yazar; anlatımdakinden farklı bir örnek ancak öğrenci seçerse gösterilir. Yalnız hazır ve sınanmış
 * izlemeler adım adım gösterilir; izlemesi olmayan örnekte bu açıkça söylenir.
 */
import { cev, cevAd } from "../dil/index.ts";
import type { LessonMeta } from "./catalog.ts";
import { IZ_ADLARI } from "./cpp/izAdlari.ts";
import type { Betik } from "./tsql/genis.ts";
import type { Sorgu } from "./tsql/tablo.ts";
import type { Demo, LessonContent, Section, Trace } from "./types.ts";

export interface Ornek {
  id: string;
  ad: string;
  /** Örneğin anlatıldığı bölüm; ayrı bir izleme örneğiyse yok. */
  bolum?: Section;
  iz?: Trace;
  demo?: Demo;
  sorgu?: Sorgu;
  betik?: Betik;
}

/** Bölümün kodu ile o kodun izlemesini birleştirir; ikisi ayrı yazılamaz, kod tektir. */
export const bolumIzi = (s: Section): Trace | undefined =>
  s.code && s.izleme
    ? { code: s.code, ...(s.input ? { input: s.input } : {}), ...s.izleme }
    : undefined;

export function dersOrnekleri(
  l: LessonContent,
  m: LessonMeta,
  baslik = m.title,
): Ornek[] {
  const bolumler = l.intro.flatMap((s): Ornek[] => {
    // Python örneği anlatımın içinde izlenir; yan panelde yinelenmez.
    if (!s.code || s.compileError || s.py) return [];
    const iz = bolumIzi(s);
    return [
      {
        id: `bolum:${s.asil ?? s.heading}`,
        ad: s.heading,
        bolum: s,
        ...(iz && { iz }),
      },
    ];
  });
  const ad = cev("{0} örneği", baslik);
  const ana: Ornek | null = l.demo
    ? { id: "ana", ad, demo: l.demo }
    : l.trace
      ? { id: "ana", ad: cevAd(IZ_ADLARI[l.id] ?? ad), iz: l.trace }
      : l.sahne
        ? { id: "ana", ad, sorgu: l.sahne }
        : l.betik
          ? { id: "ana", ad, betik: l.betik }
          : null;
  // İzleme, anlatımdaki koddan biriyle aynıysa ikinci kez listelenmez.
  const ayni =
    ana?.iz &&
    bolumler.find((b) => b.bolum?.code?.join("\n") === ana.iz?.code.join("\n"));
  if (ayni) {
    ayni.iz ??= ana?.iz;
    return bolumler;
  }
  return ana ? [...bolumler, ana] : bolumler;
}

/** Açılışta gösterilen örnek: adım adım izlenebilen ilk örnek. */
export const ilkOrnek = (l: Ornek[]): Ornek | undefined =>
  l.find((o) => o.iz || o.demo || o.sorgu || o.betik) ?? l[0];
