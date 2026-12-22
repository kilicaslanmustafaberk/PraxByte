/**
 * Proje kataloğu (0.6C.11). Liste küçüktür; içerik yalnız proje açılınca, ayrı parça
 * olarak yüklenir. Kimlikler müfredattakiyle aynıdır ve değişmez (egitim/mufredat).
 */
import type { ProjectContent, ProjectMeta } from "./types.ts";

const ASM = { id: "asm8086", title: "Assembly 8086" };
const CPP = { id: "cpp", title: "C++" };
const SQL = { id: "tsql", title: "SQL ve T-SQL" };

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
  // 0.7.5A C++ bitirme projeleri. Otomatik değerlendirme kapalıdır; örnek çözüm
  // laboratuvarda güvenilir sabit örnek olarak çalışır.
  {
    id: "cpp.proje.market-fisi",
    version: 1,
    language: "cpp",
    level: "Kolay",
    course: CPP,
    title: "Market fişi hesaplayıcı",
    summary:
      "Ürün adı, adet ve fiyatı okuyup ara toplam, indirim ve KDV'li toplamı kuruş hassasiyetiyle yazdır; geçersiz satırı reddet.",
    prerequisites: [
      { lessonId: "cpp.c03-tur-donusumleri", title: "Tür dönüşümleri" },
      { lessonId: "cpp.c05-dongu-kaliplari", title: "Döngü kalıpları" },
      { lessonId: "cpp.c06-string-temel", title: "string ile metin" },
      { lessonId: "cpp.c07-fonksiyon-temel", title: "Fonksiyonlar" },
    ],
  },
  {
    id: "cpp.proje.ogrenci-notlari",
    version: 1,
    language: "cpp",
    level: "Orta",
    course: CPP,
    title: "Öğrenci not sistemi",
    summary:
      "Öğrenci kayıtlarını struct ve vector ile tut, ortalama ve harf notu hesapla, kayıtları yazıp veri kaybetmeden geri oku.",
    prerequisites: [
      { lessonId: "cpp.c11-struct", title: "struct" },
      { lessonId: "cpp.c16-vector", title: "vector" },
      { lessonId: "cpp.c15-dosya-islemleri", title: "Dosya işlemleri" },
    ],
  },
  {
    id: "cpp.proje.envanter",
    version: 1,
    language: "cpp",
    level: "Zor",
    course: CPP,
    title: "Envanter yönetimi",
    summary:
      "Sınıf, map, istisna ve akıllı pointer ile stok ekleme, çıkarma, arama ve raporlama yapan program; stok eksiye düşmez.",
    prerequisites: [
      { lessonId: "cpp.c19-raii", title: "RAII" },
      { lessonId: "cpp.c16-map", title: "map ve unordered_map" },
      { lessonId: "cpp.c15-istisnalar", title: "Hata ve istisna yönetimi" },
    ],
  },
  {
    id: "tsql.proje.ogrenci-raporlari",
    version: 1,
    language: "tsql",
    level: "Kolay",
    course: SQL,
    title: "Üniversite öğrenci raporları",
    summary:
      "Öğrenci, not ve devamsızlık tablolarından altı rapor; eksik notlar ve öğrencisi olmayan bölüm doğru ele alınır.",
    prerequisites: [
      { lessonId: "tsql.t06-left-join", title: "LEFT JOIN" },
      { lessonId: "tsql.t05-having", title: "HAVING" },
      { lessonId: "tsql.t02-is-null", title: "IS NULL ve IS NOT NULL" },
    ],
  },
  {
    id: "tsql.proje.satis-ve-stok",
    version: 1,
    language: "tsql",
    level: "Orta",
    course: SQL,
    title: "Market satış ve stok analizi",
    summary:
      "Ciro, satılmayan ürün, stok farkı ve birikimli toplam raporları; ardından stoğu eksiye düşürmeyen güvenli sipariş.",
    prerequisites: [
      { lessonId: "tsql.t07-with-ile-cte", title: "WITH ile CTE" },
      {
        lessonId: "tsql.t08-over-ile-ara-toplam",
        title: "OVER ile birikimli toplam",
      },
      {
        lessonId: "tsql.t11-begin-commit-ve-rollback",
        title: "BEGIN, COMMIT ve ROLLBACK",
      },
    ],
  },
  {
    id: "tsql.proje.personel-yonetimi",
    version: 1,
    language: "tsql",
    level: "Zor",
    course: SQL,
    title: "Personel ve departman yönetimi",
    summary:
      "Ekip, maaş ve izin raporları; geçersiz girişi reddeden maaş artışı ve izin yordamları.",
    prerequisites: [
      { lessonId: "tsql.t06-self-join", title: "SELF JOIN" },
      {
        lessonId: "tsql.t12-sakli-yordam-stored-procedure",
        title: "Saklı yordam (stored procedure)",
      },
      { lessonId: "tsql.t14-try-ve-catch", title: "TRY ve CATCH" },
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
  "cpp.proje.market-fisi": () =>
    import("./cpp/market-fisi.ts").then((m) => m.PROJECT),
  "cpp.proje.ogrenci-notlari": () =>
    import("./cpp/ogrenci-notlari.ts").then((m) => m.PROJECT),
  "cpp.proje.envanter": () =>
    import("./cpp/envanter.ts").then((m) => m.PROJECT),
  "tsql.proje.ogrenci-raporlari": () =>
    import("./sql/universite.ts").then((m) => m.PROJECT),
  "tsql.proje.satis-ve-stok": () =>
    import("./sql/market.ts").then((m) => m.PROJECT),
  "tsql.proje.personel-yonetimi": () =>
    import("./sql/personel.ts").then((m) => m.PROJECT),
};

export const projectMeta = (id: string) => PROJECTS.find((p) => p.id === id);

export function loadProject(id: string): Promise<ProjectContent> {
  const load = LOADERS[id];
  if (!load) return Promise.reject(new Error(`Bilinmeyen proje: ${id}`));
  return load();
}
