import { cev } from "../dil/index.ts";
/**
 * Eğitim kaydı (0.9.0, K51). Eğitimler ana sayfası ve eğitim merkezleri bu listeden kurulur.
 * Yeni bir eğitim için buraya bir satır, `kapaklar/` altına bir görsel ve kataloğa dersleri eklenir;
 * ders, modül ve proje sayıları katalogdan hesaplanır. Dersi olmayan eğitim listeye alınmaz.
 */
import { PROJECTS } from "../projects/catalog.ts";
import type { ProjectMeta } from "../projects/types.ts";
import { CATALOG, type LessonMeta } from "./catalog.ts";

export type Laboratuvar =
  | "asm"
  | "cpp"
  | "sql"
  | "js"
  | "web"
  | "git"
  | "py"
  | "c"
  | "devre"
  | "donanim";

interface EgitimTanimi {
  id: string;
  tanim: string;
  lab?: { tur: Laboratuvar; ad: string };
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
  /** Web projeleri laboratuvarda durur (weblab/projeler.ts); sayıları birim testinde denetlenir. */
  projeSayisi: number;
}

const TANIMLAR: EgitimTanimi[] = [
  {
    id: "asm8086",
    tanim: cev("İşlemcinin içini gör: yazmaçlar, bellek ve komutlar."),
    lab: { tur: "asm", ad: cev("Assembly laboratuvarı") },
  },
  {
    id: "cpp",
    tanim: cev(
      "İlk programından sınıflara ve veri yapılarına adım adım ilerle.",
    ),
    lab: { tur: "cpp", ad: cev("C++ laboratuvarı") },
  },
  {
    id: "tsql",
    tanim: cev("Tablolardan doğru bilgiyi getir, kendi tablolarını tasarla."),
    lab: { tur: "sql", ad: cev("SQL çalışma alanı") },
  },
  {
    id: "javascript",
    tanim: cev("Sayfaları canlandıran dili öğren, kendi küçük uygulamanı kur."),
    lab: { tur: "js", ad: cev("JavaScript laboratuvarı") },
  },
  {
    id: "web",
    tanim: cev("Kendi sayfanı kur, biçimlendir ve her ekrana uydur."),
    lab: { tur: "web", ad: cev("Web laboratuvarı") },
  },
  {
    id: "git",
    tanim: cev("İşini kaydet, geçmişe dön ve başkalarıyla aynı projede çalış."),
    lab: { tur: "git", ad: cev("Git laboratuvarı") },
  },
  {
    id: "python",
    tanim: cev("Okunaklı bir dille programlamaya başla, her adımı izle."),
    lab: { tur: "py", ad: cev("Python laboratuvarı") },
  },
  {
    id: "c",
    tanim: cev(
      "Belleğe en yakın dillerden biriyle programın gerçekte ne yaptığını gör.",
    ),
    lab: { tur: "c", ad: cev("C laboratuvarı") },
  },
  {
    id: "elektronik",
    tanim: cev(
      "Akımı, direnci ve LED’i tanı; sonra Arduino’ya yazdığın programla devreyi yönet.",
    ),
    lab: { tur: "devre", ad: cev("Devre ve Arduino laboratuvarı") },
  },
  {
    id: "donanim",
    tanim: cev(
      "Bilgisayarın içindeki parçaları tanı, uyumlu parçalar seç, açılmayan bilgisayarda arızayı bul.",
    ),
    lab: { tur: "donanim", ad: cev("Donanım laboratuvarı") },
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
          projeSayisi:
            t.id === "web"
              ? 21
              : PROJECTS.filter((p) => p.course.id === t.id).length,
        },
      ]
    : [];
});

export const egitimBul = (id: string | undefined): Egitim | null =>
  EGITIMLER.find((e) => e.id === id) ?? null;

/** HTML ve CSS eğitiminin yolları (0.9.6). Ders kimlikleri ve ilerleme ortaktır; yol yalnız gösterilenleri seçer. */
export const WEB_YOLLARI = ["html", "css", "hepsi"] as const;
export type WebYolu = (typeof WEB_YOLLARI)[number];

const HTML_MODULU = /^W(0[0-2]|1\d)$/;
/** W07 üç dili birleştirir; yalnız “hepsi” yolunda görünür. */
const CSS_MODULU = /^W(0[3-6]|2\d)$/;

export function yolaGore(e: Egitim, yol: WebYolu): Egitim {
  if (e.id !== "web" || yol === "hepsi") return e;
  const uygun = yol === "html" ? HTML_MODULU : CSS_MODULU;
  return {
    ...e,
    ad: yol === "html" ? "HTML" : "CSS",
    dersler: e.dersler.filter((l) => uygun.test(l.module.code)),
    moduller: e.moduller.filter((m) => uygun.test(m.kod)),
  };
}
