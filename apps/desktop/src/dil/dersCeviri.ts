import type { LessonContent, Section } from "../lessons/types.ts";

/** Bölüm: başlık, paragraflar ve varsa tablo (ilk satır başlıktır). Kod çevrilmez, asıl dersten gelir. */
export type BolumCevirisi = [
  baslik: string,
  paragraflar: string[],
  tablo?: string[][],
  kod?: string[],
];

/** Bir dersin çevirisi. Diziler asıl dersle aynı sırada ve aynı sayıdadır; testler bunu denetler. */
export interface DersCevirisi {
  baslik: string;
  ozet: string;
  neden: string;
  kullanim: string;
  giris: BolumCevirisi[];
  ayrinti: BolumCevirisi[];
  /** Terimlerin anlamı; adlar asıl dersteki İngilizce karşılıktır. */
  terimler: string[];
  /** Hata, nedeni, düzeltmesi. */
  hatalar: [string, string, string][];
  gercek: string[];
  /** İzleme ya da gösterim adımlarının açıklaması. */
  notlar?: string[];
}

const bolum = (s: Section, c: BolumCevirisi | undefined): Section =>
  c
    ? {
        ...s,
        heading: c[0],
        asil: s.asil ?? s.heading,
        paragraphs: c[1],
        ...(s.table && c[2]
          ? { table: { head: c[2][0] ?? [], rows: c[2].slice(1) } }
          : {}),
        ...(c[3] ? { code: c[3] } : {}),
      }
    : s;

/** Anlatımı çevirir. Kimlik, kod, çıktı, sorgu, soru ve kaynaklar asıl dersten değişmeden gelir. */
export const dersiCevir = (
  l: LessonContent,
  c: DersCevirisi,
): LessonContent => ({
  ...l,
  why: c.neden,
  use: c.kullanim,
  intro: l.intro.map((s, i) => bolum(s, c.giris[i])),
  details: l.details.map((s, i) => bolum(s, c.ayrinti[i])),
  terms: l.terms.map((t, i) => ({ ...t, meaning: c.terimler[i] ?? t.meaning })),
  mistakes: l.mistakes.map((m, i) => {
    const h = c.hatalar[i];
    return h ? { mistake: h[0], why: h[1], fix: h[2] } : m;
  }),
  realWorld: c.gercek,
  ...(l.trace && c.notlar
    ? {
        trace: {
          ...l.trace,
          steps: l.trace.steps.map((s, i) => ({
            ...s,
            note: c.notlar?.[i] ?? s.note,
          })),
        },
      }
    : {}),
  ...(l.demo && c.notlar ? { demo: { ...l.demo, notes: c.notlar } } : {}),
});
