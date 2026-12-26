/** Çalıştırılarak denetlenen projelerin ortak kurucusu; içerik dosyalarındaki tekrarı azaltır (0.9.8). */
import type { SenaryoTuru } from "../cpp/senaryolar.ts";
import type { LessonLink, ProjectContent } from "../types.ts";
import type { KosuSenaryosu, MetinDegerlendirme } from "./tanim.ts";

export const satirlar = (s: string) =>
  s
    .replace(/^\n/, "")
    .replace(/\n\s*$/, "")
    .split("\n");

/** Bir girdi–çıktı denemesi. Boş girdi satırı da satırdır. */
export function durum(
  id: string,
  baslik: string,
  tur: SenaryoTuru,
  gizli: boolean,
  girdi: string[],
  cikti: string[],
  gereksinimler: string[],
  ipuclari: string[],
  ek: Partial<Pick<KosuSenaryosu, "dosyalar" | "sonDosya" | "cikis">> = {},
): KosuSenaryosu {
  return {
    id,
    baslik,
    tur,
    gizli,
    girdi: girdi.length ? `${girdi.join("\n")}\n` : "",
    cikti: `${cikti.join("\n")}\n`,
    cikis: 0,
    gereksinimler,
    ipuclari,
    ...ek,
  };
}
export const metin = (
  senaryolar: KosuSenaryosu[],
  insan: [gereksinim: string, neden: string][] = [],
): MetinDegerlendirme => ({
  tur: "metin",
  senaryolar,
  insan: insan.map(([gereksinim, neden]) => ({ gereksinim, neden })),
});
export const dersler = (
  ...l: [lessonId: string, title: string][]
): LessonLink[] => l.map(([lessonId, title]) => ({ lessonId, title }));

/** İlk görünür denemeyi "Girdi / Beklenen çıktı" tablosuna çevirir; örnek ile sınama hiç ayrılmaz. */
export function ornekTablosu(s: KosuSenaryosu): ProjectContent["examples"][0] {
  const g = s.girdi.trimEnd().split("\n");
  const c = (s.cikti ?? "").trimEnd().split("\n");
  return {
    title: `Örnek: ${s.baslik.toLocaleLowerCase("tr")}`,
    table: {
      head: ["Girdi", "Beklenen çıktı"],
      rows: Array.from({ length: Math.max(g.length, c.length) }, (_, i) => [
        g[i] ?? "",
        c[i] ?? "",
      ]),
    },
  };
}
