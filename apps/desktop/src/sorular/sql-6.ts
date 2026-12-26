/** SQL soru bankası, altıncı bölüm (0.9.5): yalnız iki sorusu olan dersler. Yanıtlar SQLite'ta denetlenir; SQL Server'da denenmemiştir. */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("tsql");
const t = tahminKur("tsql", "Sonuç ne olur?");
export const HATALAR_6: HataSorusu[] = [
  h(
    "tek-deger-tek-satir",
    "t01-distinct",
    "Orta",
    "mantik",
    "Ürün verilen kategori numaralarını birer kez listele.",
    `
SELECT DISTINCT KategoriId, Ad
FROM Urun
WHERE KategoriId IS NOT NULL
ORDER BY KategoriId;`,
    1,
    "1 | 2 | 3",
    [
      "SELECT DISTINCT KategoriId",
      "SELECT DISTINCT (KategoriId), Ad",
      "SELECT KategoriId, DISTINCT Ad",
    ],
    [
      "DISTINCT satırın tamamına bakar; ad farklı olduğu için hiçbir satır elenmez.",
      "DISTINCT yalnız metin sütunlarında çalışır.",
      "ORDER BY, DISTINCT ile birlikte kullanılamaz.",
    ],
    "DISTINCT tek bir sütuna değil, seçilen sütunların birlikte oluşturduğu satıra uygulanır. Parantez bunu değiştirmez.",
  ),
  h(
    "sinir-dahil",
    "t02-where",
    "Kolay",
    "mantik",
    "Stoku 25 ve üstünde olan ürünleri getir.",
    `
SELECT Ad
FROM Urun
WHERE Stok > 25
ORDER BY UrunId;`,
    3,
    "Ayran | Pirinç | Makarna | Bez çanta",
    ["WHERE Stok >= 25", "WHERE Stok = 25", "WHERE Stok => 25"],
    [
      "> işareti 25'in kendisini almaz; stoku tam 25 olan Pirinç eksik kalır.",
      "Stok sütunu metin olduğu için karşılaştırılamaz.",
      "ORDER BY yüzünden bir satır kaybolur.",
    ],
    "“25 ve üstü” sınırı da içerir. Sınır değeri taşıyan bir satırla denemek bu hatayı hemen gösterir.",
  ),
  h(
    "ayin-son-gunu",
    "t04-tarih-fonksiyonlari",
    "Orta",
    "mantik",
    "Aralık 2026 siparişlerinin numaralarını getir.",
    `
SELECT SiparisId
FROM Siparis
WHERE Tarih > '2026-12-01' AND Tarih < '2027-01-01'
ORDER BY SiparisId;`,
    3,
    "104 | 105 | 106",
    [
      "WHERE Tarih >= '2026-12-01' AND Tarih < '2027-01-01'",
      "WHERE Tarih > '2026-12-01' AND Tarih <= '2027-01-01'",
      "WHERE Tarih = '2026-12'",
    ],
    [
      "Ayın ilk günü dışarıda kalıyor; 1 Aralık'taki iki sipariş gelmiyor.",
      "Tarihler tırnaksız yazılmalıydı.",
      "ORDER BY tarih koşuluyla birlikte kullanılamaz.",
    ],
    "Bir ay, ilk gün dahil ve sonraki ayın ilk günü hariç olarak yazılır. Böylece saat içeren tarihlerde de son gün eksik kalmaz.",
  ),
  h(
    "cte-adi",
    "t07-with-ile-cte",
    "Orta",
    "derleme",
    "Ortalaması 3 ve üstünde olan öğrencileri say.",
    `
WITH Basarili AS (
  SELECT OgrenciNo FROM Ogrenci WHERE Ortalama >= 3
)
SELECT COUNT(*) FROM Basari;`,
    4,
    "3",
    [
      "SELECT COUNT(*) FROM Basarili;",
      "SELECT COUNT(*) FROM WITH Basarili;",
      "SELECT COUNT(Basarili) FROM Ogrenci;",
    ],
    [
      "Ana sorgu, WITH ile verilen addan başka bir ad arıyor.",
      "WITH içinde WHERE kullanılamaz.",
      "COUNT(*) yalnız gerçek tablolarda çalışır.",
    ],
    "WITH ile verilen ad, hemen ardından gelen sorguda tablo adı gibi yazılır. Ad tutmazsa veritabanı öyle bir nesne bulamaz.",
  ),
  h(
    "eksik-deger",
    "t09-insert",
    "Orta",
    "derleme",
    "4 numaralı tedarikçiyi adı ve şehriyle ekle.",
    `
INSERT INTO Tedarikci (TedarikciId, Ad, Sehir)
VALUES (4, N'Kuzey Kırtasiye');
SELECT Sehir FROM Tedarikci WHERE TedarikciId = 4;`,
    2,
    "Samsun",
    [
      "VALUES (4, N'Kuzey Kırtasiye', N'Samsun');",
      "VALUES (4, N'Kuzey Kırtasiye' N'Samsun');",
      "VALUES (N'Samsun', 4, N'Kuzey Kırtasiye');",
    ],
    [
      "Üç sütun yazılmış ama iki değer verilmiş.",
      "Bir tabloya aynı anda birden çok sütun eklenemez.",
      "SELECT, INSERT'ten önce yazılmalıydı.",
    ],
    "Sütun sayısı ile değer sayısı aynı olmalıdır. Değeri bilmiyorsan ya sütunu listeden çıkar ya da yerine NULL yaz.",
  ),
  h(
    "yanlis-satiri-sil",
    "t09-delete",
    "Orta",
    "mantik",
    "İptal edilmiş siparişin satırlarını SiparisDetay tablosundan sil, kalanları say.",
    `
DELETE FROM SiparisDetay
WHERE SiparisId <> 103;
SELECT COUNT(*) FROM SiparisDetay;`,
    2,
    "9",
    [
      "WHERE SiparisId = 103;",
      "WHERE SiparisId IS NOT 103;",
      "WHERE DetayId = 103;",
    ],
    [
      "Koşul ters: 103 dışındaki bütün satırlar silinir.",
      "DELETE'te WHERE kullanılamaz.",
      "Sipariş numarası tırnak içinde yazılmalıydı.",
    ],
    "Silmeden önce aynı WHERE koşulunu SELECT ile çalıştır. Gelen satırlar silinecek satırlardır.",
  ),
];

export const TAHMINLER_6: TahminSorusu[] = [
  t(
    "numara-ad-degil",
    "t00-veri-ve-veritabani",
    "Kolay",
    `
SELECT MusteriId
FROM Musteri
WHERE AdSoyad = N'Ayla Demir'
ORDER BY MusteriId;`,
    ["1 | 3", "1", "Ayla Demir", "Hata verir"],
    "İki ayrı müşterinin adı aynıdır. Bu yüzden kayıtlar adla değil, her satırda farklı olan numarayla ayırt edilir.",
  ),
  t(
    "metin-sayi-sirasi",
    "t00-veri-turleri",
    "Orta",
    `
SELECT Ad
FROM Kategori
WHERE '9' > '100'
ORDER BY KategoriId;`,
    ["İçecek | Temel gıda | Temizlik | Kırtasiye", "Boş sonuç", "İçecek", "9"],
    "Tırnak içindeki rakamlar metindir ve soldan başlayarak karakter karakter karşılaştırılır. '9', '1' ile başlayan her metinden büyüktür. Koşul her satırda doğru olduğu için bütün kategoriler gelir.",
  ),
  t(
    "sahipsiz-urun",
    "t00-yabanci-anahtar",
    "Orta",
    `
SELECT Ad
FROM Urun
WHERE KategoriId IS NULL;`,
    ["Bez çanta", "Boş sonuç", "Ayran", "Hata verir"],
    "Yabancı anahtar sütunu boş olabilir; boş değer “kategori verilmedi” demektir ve kuralı bozmaz. Bez çantanın kategorisi yoktur.",
  ),
  t(
    "okuma-degistirmez",
    "t00-sql-ve-araclar",
    "Kolay",
    `
SELECT Stok + 10 FROM Urun WHERE UrunId = 1;
SELECT Stok FROM Urun WHERE UrunId = 1;`,
    ["40", "50", "10", "Boş sonuç"],
    "SELECT yalnız okur ve sonuçta hesap yapar. Tablodaki değer UPDATE çalışmadıkça değişmez.",
    "İkinci sorgunun sonucu ne olur?",
  ),
  t(
    "secilmeyen-sutun",
    "t01-select-from",
    "Orta",
    `
SELECT Ad
FROM Urun
WHERE Fiyat = 48;`,
    ["Sıvı sabun", "48", "Sıvı sabun, 48", "Hata verir"],
    "WHERE içindeki sütunun SELECT listesinde bulunması gerekmez. Sonuçta yalnız istenen sütun görünür.",
  ),
  t(
    "yukari-asagi",
    "t04-sayi-fonksiyonlari",
    "Orta",
    `
SELECT CEILING(9.75) - FLOOR(12.5);`,
    ["-2", "-3", "-1", "-2.75"],
    "CEILING yukarıdaki tam sayıya çıkar: 10. FLOOR aşağıdaki tam sayıya iner: 12. Fark 10 - 12 = -2 olur.",
  ),
  t(
    "bolum-bolum-toplam",
    "t08-over-ile-ara-toplam",
    "Zor",
    `
SELECT SUM(Miktar) OVER (
  PARTITION BY UrunId ORDER BY HareketId
)
FROM StokHareketi
WHERE UrunId IN (1, 3)
ORDER BY HareketId;`,
    [
      "60 | 56 | 30 | 29 | 50",
      "60 | 56 | 86 | 85 | 79",
      "50 | 50 | 29 | 29 | 50",
      "60 | -4 | 30 | -1 | -6",
    ],
    "PARTITION BY her ürün için ayrı toplam tutar. 1 numara 60, 56, 50 diye; 3 numara 30, 29 diye ilerler; satırlar hareket sırasıyla gösterilir.",
    "Satırlardaki değerler sırayla ne olur?",
  ),
  t(
    "dizin-sonucu-degistirmez",
    "t13-dizin-index",
    "Orta",
    `
CREATE INDEX IX_Urun_Fiyat ON Urun (Fiyat);
SELECT COUNT(*) FROM Urun WHERE Fiyat = 64.90;`,
    ["2", "1", "3", "8"],
    "Dizin satırlara ulaşma yolunu değiştirir, sonucu değiştirmez. Pirinç ile çamaşır suyunun fiyatı 64,90'dır.",
  ),
  t(
    "hesap-karsi-tarafta",
    "t13-aranabilir-sargable-kosul",
    "Zor",
    `
SELECT COUNT(*)
FROM Urun
WHERE Fiyat > 100 / 2;`,
    ["2", "3", "0", "8"],
    "Koşul Fiyat * 2 > 100 ile aynı iki ürünü verir. Fiyat hesaba katılmadan tek başına durduğu için bu yazım, varsa Fiyat dizininde aralık aramasına uygundur.",
  ),
];
