/**
 * Eğitim kaydı (0.9.0, K51). Eğitimler ana sayfası ve eğitim merkezleri bu listeden kurulur.
 * Yeni bir eğitim için buraya bir satır, `kapaklar/` altına bir çizim ve kataloğa dersleri eklenir;
 * ders, modül ve proje sayıları katalogdan hesaplanır. Dersi olmayan eğitim listeye alınmaz.
 */
import { PROJECTS } from "../projects/catalog.ts";
import type { ProjectMeta } from "../projects/types.ts";
import { CATALOG, type LessonMeta } from "./catalog.ts";

export type Laboratuvar = "asm" | "cpp" | "sql";

interface EgitimTanimi {
  id: string;
  tanim: string;
  /** Karttaki çizimin adresi. */
  kapak: string;
  lab: { tur: Laboratuvar; ad: string };
}

export interface Modul {
  kod: string;
  ad: string;
  seviye: LessonMeta["level"];
  dersler: LessonMeta[];
}

export interface Egitim extends EgitimTanimi {
  ad: string;
  dersler: LessonMeta[];
  moduller: Modul[];
  projeler: ProjectMeta[];
}

const TANIMLAR: EgitimTanimi[] = [
  {
    id: "asm8086",
    tanim: "İşlemcinin içini gör: yazmaçlar, bellek ve komutlar.",
    kapak: new URL("./kapaklar/asm8086.svg", import.meta.url).href,
    lab: { tur: "asm", ad: "Assembly laboratuvarı" },
  },
  {
    id: "cpp",
    tanim: "İlk programından sınıflara ve veri yapılarına adım adım ilerle.",
    kapak: new URL("./kapaklar/cpp.svg", import.meta.url).href,
    lab: { tur: "cpp", ad: "C++ laboratuvarı" },
  },
  {
    id: "tsql",
    tanim: "Tablolardan doğru bilgiyi getir, kendi tablolarını tasarla.",
    kapak: new URL("./kapaklar/tsql.svg", import.meta.url).href,
    lab: { tur: "sql", ad: "Görsel SQL ortamı" },
  },
];

/** Dersleri, katalogdaki sırayı bozmadan modüllere ayırır. */
export function modullereAyir(dersler: LessonMeta[]): Modul[] {
  const m = new Map<string, Modul>();
  for (const d of dersler) {
    const eski = m.get(d.module.code);
    if (eski) eski.dersler.push(d);
    else
      m.set(d.module.code, {
        kod: d.module.code,
        ad: d.module.title,
        seviye: d.level,
        dersler: [d],
      });
  }
  return [...m.values()];
}

export const EGITIMLER: Egitim[] = TANIMLAR.flatMap((t) => {
  const dersler = CATALOG.filter((l) => l.course.id === t.id);
  const ad = dersler[0]?.course.title;
  return ad
    ? [
        {
          ...t,
          ad,
          dersler,
          moduller: modullereAyir(dersler),
          projeler: PROJECTS.filter((p) => p.course.id === t.id),
        },
      ]
    : [];
});

export const egitimBul = (id: string | undefined): Egitim | null =>
  EGITIMLER.find((e) => e.id === id) ?? null;
