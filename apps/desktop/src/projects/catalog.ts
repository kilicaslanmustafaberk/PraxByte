/**
 * Proje kataloğu (0.6C.11). Liste küçüktür; içerik yalnız proje açılınca, ayrı parça
 * olarak yüklenir. Kimlikler müfredattakiyle aynıdır ve değişmez (egitim/mufredat).
 */
import type { ProjectContent, ProjectMeta } from "./types.ts";

const ASM = { id: "asm8086", title: "Assembly 8086" };
const CPP = { id: "cpp", title: "C++" };
const SQL = { id: "tsql", title: "SQL ve T-SQL" };
const JS = { id: "javascript", title: "JavaScript" };
const PY = { id: "python", title: "Python" };
const C = { id: "c", title: "C" };
const EL = { id: "elektronik", title: "Elektronik ve Arduino" };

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
  // 0.9.5: yalıtılmış motorda kendiliğinden değerlendirilir.
  {
    id: "javascript.proje.harcama-takibi",
    version: 1,
    language: "javascript",
    level: "Kolay",
    course: JS,
    title: "Harcama takibi",
    summary:
      "Harcamaları doğrulayıp ekle, türlere göre topla, ay raporunu büyükten küçüğe sıralı yaz.",
    prerequisites: [
      {
        lessonId: "javascript.j05-map-filter-reduce",
        title: "map, filter ve reduce",
      },
      {
        lessonId: "javascript.j06-yayma-ve-toplama",
        title: "Yayma ve toplama",
      },
      { lessonId: "javascript.j07-hata-yonetimi", title: "Hata yönetimi" },
    ],
  },
  {
    id: "javascript.proje.cevrimdisi-quiz",
    version: 1,
    language: "javascript",
    level: "Orta",
    course: JS,
    title: "Çevrimdışı quiz",
    summary:
      "Soruları sırayla veren, sonucu hesaplayan ve ara verilince kaldığı yerden süren Quiz sınıfı.",
    prerequisites: [
      { lessonId: "javascript.j10-siniflar", title: "Sınıflar" },
      { lessonId: "javascript.j07-json", title: "JSON" },
    ],
  },
  {
    id: "javascript.proje.urun-katalogu",
    version: 1,
    language: "javascript",
    level: "Zor",
    course: JS,
    title: "Ürün kataloğu",
    summary:
      "Ürünleri sunucudan al, ara, sırala ve sayfada göster; ağ hatasını anlaşılır biçimde bildir.",
    prerequisites: [
      { lessonId: "javascript.j09-fetch", title: "fetch" },
      { lessonId: "javascript.j08-olaylar", title: "Olaylar" },
      {
        lessonId: "javascript.j11-uygulama-kurmak",
        title: "Gerçek uygulama kurmak",
      },
    ],
  },
  // 0.9.8: programı gerçekten çalıştırarak denetlenen projeler (kosu/).
  {
    id: "python.proje.not-sistemi",
    version: 1,
    language: "python",
    level: "Kolay",
    course: PY,
    title: "Öğrenci not takip sistemi",
    summary:
      "Vize ve final notlarını oku, harf notunu ve sınıf özetini yaz; hatalı satırlar listeyi bozmasın.",
    prerequisites: [
      { lessonId: "python.p02-while", title: "while döngüsü" },
      { lessonId: "python.p04-def-ve-return", title: "Fonksiyon tanımlama" },
      { lessonId: "python.p04-hata-yakalama", title: "Hata yakalama" },
    ],
  },
  {
    id: "python.proje.stok",
    version: 1,
    language: "python",
    level: "Orta",
    course: PY,
    title: "CSV ve JSON ile stok yönetimi",
    summary:
      "Stok dosyasını oku, giriş ve çıkışları işle, raporla ve sonucu JSON olarak kaydet.",
    prerequisites: [
      { lessonId: "python.p03-sozlukler", title: "Sözlükler" },
      { lessonId: "python.p07-csv", title: "CSV dosyaları" },
      { lessonId: "python.p07-json", title: "JSON" },
    ],
  },
  {
    id: "python.proje.satis-raporu",
    version: 1,
    language: "python",
    level: "Zor",
    course: PY,
    title: "Satış verisi analizi ve raporu",
    summary:
      "Şube satışlarını temizle, grupla, aykırı satışları bul ve güvenilir bir rapor dosyası üret.",
    prerequisites: [
      { lessonId: "python.p07-csv", title: "CSV dosyaları" },
      { lessonId: "python.p08-veri-sinifi", title: "Veri sınıfı" },
      { lessonId: "python.p06-standart-kitaplik", title: "Standart kitaplık" },
    ],
  },
  {
    id: "c.proje.hesap-menusu",
    version: 1,
    language: "c",
    level: "Kolay",
    course: C,
    title: "Menülü hesap makinesi",
    summary:
      "Numarayla seçilen beş işlemi yap; sıfıra bölmeyi ve hatalı girişi programı durdurmadan bildir.",
    prerequisites: [
      { lessonId: "c.k02-scanf", title: "Klavyeden okuma" },
      { lessonId: "c.k03-switch", title: "switch" },
      { lessonId: "c.k03-while", title: "while ve do while" },
    ],
  },
  {
    id: "c.proje.ogrenci-kayit",
    version: 1,
    language: "c",
    level: "Orta",
    course: C,
    title: "struct ile öğrenci kayıt sistemi",
    summary:
      "En çok 20 kişilik sınıfı numara sırasıyla tut; ekle, bul, güncelle ve sil.",
    prerequisites: [
      { lessonId: "c.k05-diziler", title: "Diziler" },
      { lessonId: "c.k07-struct", title: "struct" },
      {
        lessonId: "c.k06-isaretci-parametre",
        title: "Fonksiyona adres vermek",
      },
    ],
  },
  {
    id: "c.proje.kutuphane",
    version: 1,
    language: "c",
    level: "Zor",
    course: C,
    title: "Dinamik bellekli kütüphane",
    summary:
      "Kitap sayısına ve ad uzunluğuna sınır koymadan ödünç takibi yap; aldığın her bloğu geri ver.",
    prerequisites: [
      { lessonId: "c.k08-malloc-ve-free", title: "malloc ve free" },
      { lessonId: "c.k08-bagli-liste", title: "Bağlı liste" },
    ],
  },
  {
    id: "elektronik.proje.trafik",
    version: 1,
    language: "arduino",
    level: "Kolay",
    course: EL,
    title: "Akıllı trafik lambası",
    summary:
      "Araçlara yeşil yak; yaya butonuna basılınca trafiği güvenle durdurup yayaya yol ver.",
    prerequisites: [
      { lessonId: "elektronik.e05-dijital-giris", title: "Dijital giriş" },
      {
        lessonId: "elektronik.e06-trafik-lambasi",
        title: "Trafik lambası ve ses",
      },
    ],
  },
  {
    id: "elektronik.proje.ortam-takip",
    version: 1,
    language: "arduino",
    level: "Orta",
    course: EL,
    title: "Sensörlü ortam takip sistemi",
    summary:
      "Sıcaklığı ve ışığı ölç, seri monitöre yaz; aşırı ısınmada alarm ver, karanlıkta lambayı yak.",
    prerequisites: [
      { lessonId: "elektronik.e06-sicaklik", title: "Sanal sıcaklık sensörü" },
      {
        lessonId: "elektronik.e06-gece-lambasi",
        title: "Karanlıkta yanan lamba",
      },
      {
        lessonId: "elektronik.e06-millis",
        title: "millis ile beklemeden çalışma",
      },
    ],
  },
  {
    id: "elektronik.proje.robot-el",
    version: 1,
    language: "arduino",
    level: "Zor",
    course: EL,
    title: "İki servolu robot el",
    summary:
      "İki parmak grubunu ayrı girişlerle yumuşakça hareket ettir; acil butonunda eli güvenle aç.",
    prerequisites: [
      { lessonId: "elektronik.e06-servo", title: "Servo motor" },
      { lessonId: "elektronik.e06-robot-el", title: "İki servolu robot el" },
      {
        lessonId: "elektronik.e06-millis",
        title: "millis ile beklemeden çalışma",
      },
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
  "javascript.proje.harcama-takibi": () =>
    import("./js/harcama.ts").then((m) => m.PROJECT),
  "javascript.proje.cevrimdisi-quiz": () =>
    import("./js/quiz.ts").then((m) => m.PROJECT),
  "javascript.proje.urun-katalogu": () =>
    import("./js/katalog.ts").then((m) => m.PROJECT),
  "python.proje.not-sistemi": () =>
    import("./python/not-takip.ts").then((m) => m.PROJECT),
  "python.proje.stok": () => import("./python/stok.ts").then((m) => m.PROJECT),
  "python.proje.satis-raporu": () =>
    import("./python/satis-raporu.ts").then((m) => m.PROJECT),
  "c.proje.hesap-menusu": () =>
    import("./c/hesap-menusu.ts").then((m) => m.PROJECT),
  "c.proje.ogrenci-kayit": () =>
    import("./c/ogrenci-kayit.ts").then((m) => m.PROJECT),
  "c.proje.kutuphane": () => import("./c/kutuphane.ts").then((m) => m.PROJECT),
  "elektronik.proje.trafik": () =>
    import("./elektronik/trafik.ts").then((m) => m.PROJECT),
  "elektronik.proje.ortam-takip": () =>
    import("./elektronik/ortam-takip.ts").then((m) => m.PROJECT),
  "elektronik.proje.robot-el": () =>
    import("./elektronik/robot-el.ts").then((m) => m.PROJECT),
};

export const projectMeta = (id: string) => PROJECTS.find((p) => p.id === id);

export function loadProject(id: string): Promise<ProjectContent> {
  const load = LOADERS[id];
  if (!load) return Promise.reject(new Error(`Bilinmeyen proje: ${id}`));
  return load();
}
