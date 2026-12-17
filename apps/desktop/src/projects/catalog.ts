/**
 * Proje kataloğu (0.6C.11). Liste küçüktür; içerik yalnız proje açılınca, ayrı parça
 * olarak yüklenir. Kimlikler müfredattakiyle aynıdır ve değişmez (egitim/mufredat).
 */
import type { ProjectContent, ProjectMeta } from "./types.ts";

const ASM = { id: "asm8086", title: "Assembly 8086" };

export const PROJECTS: ProjectMeta[] = [
  {
    id: "asm8086.proje.otopark",
    version: 1,
    language: "asm8086",
    level: "Kolay",
    course: ASM,
    title: "Otopark sayacı",
    summary:
      "Giriş ve çıkış olaylarıyla sınırlı kapasiteli bir otoparkın doluluğunu tut; dolu otoparka araç alma, boş otoparktan araç çıkarma.",
    prerequisites: [
      { lessonId: "asm8086.a08-cmp-test", title: "CMP ve koşullu atlamalar" },
      { lessonId: "asm8086.a09-dongu-kaliplari", title: "Döngü kalıpları" },
    ],
  },
  {
    id: "asm8086.proje.depo-sayim",
    version: 1,
    language: "asm8086",
    level: "Orta",
    course: ASM,
    title: "Depo sayım denetimi",
    summary:
      "Kayıtlı stok listesiyle sayım listesini bir yordamla karşılaştır; farklı ürünlerin konumlarını yaz, yığını ve yazmaçları koru.",
    prerequisites: [
      { lessonId: "asm8086.a11-dizi-erisimi", title: "Diziler ve indis" },
      { lessonId: "asm8086.a14-parametre", title: "Yordam parametreleri" },
    ],
  },
  {
    id: "asm8086.proje.sensor-tamponu",
    version: 1,
    language: "asm8086",
    level: "Zor",
    course: ASM,
    title: "Sensör tamponu",
    summary:
      "Sanal sensör portundan gelen ölçümleri döngüsel tamponda sakla; tampon dolunca en eski ölçümün üzerine yaz, çevre belleği koru.",
    prerequisites: [
      { lessonId: "asm8086.a16-port", title: "IN ve OUT" },
      { lessonId: "asm8086.a15-movs-lods-stos", title: "Dizi komutları" },
    ],
  },
];

const LOADERS: Record<string, () => Promise<ProjectContent>> = {
  "asm8086.proje.otopark": () =>
    import("./asm8086/otopark.ts").then((m) => m.PROJECT),
  "asm8086.proje.depo-sayim": () =>
    import("./asm8086/depo.ts").then((m) => m.PROJECT),
  "asm8086.proje.sensor-tamponu": () =>
    import("./asm8086/sensor.ts").then((m) => m.PROJECT),
};

export const projectMeta = (id: string) => PROJECTS.find((p) => p.id === id);

export function loadProject(id: string): Promise<ProjectContent> {
  const load = LOADERS[id];
  if (!load) return Promise.reject(new Error(`Bilinmeyen proje: ${id}`));
  return load();
}
