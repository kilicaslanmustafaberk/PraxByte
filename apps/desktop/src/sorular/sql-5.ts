/** SQL soru bankası, beşinci bölüm (0.9.5): az sorusu olan dersler. Yanıtlar SQLite'ta denetlenir; SQL Server'da denenmemiştir. */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const t = tahminKur("tsql", "Sonuç ne olur?");
export const TAHMINLER_5: TahminSorusu[] = [
  t(
    "iliskiden-bilgi",
    "t00-veri-ve-veritabani",
    "Kolay",
    `
SELECT DepartmanId
FROM Calisan
WHERE AdSoyad = N'Lale Şen';`,
    ["3", "İnsan Kaynakları", "5", "Lale Şen"],
    "Çalışan satırında departmanın adı değil numarası durur. Adı Departman tablosunda bir kez yazılıdır; veri böyle bölünür.",
  ),
  t(
    "ne-istedigini-yaz",
    "t00-sql-ve-araclar",
    "Kolay",
    `
SELECT Stok
FROM Urun
WHERE Ad = N'Süt';`,
    ["18", "Süt", "7", "40"],
    "SQL'de ne istediğini yazarsın; satırın nasıl bulunacağına veritabanı karar verir. Süt satırında Stok 18'dir.",
  ),
  t(
    "tam-uc-harf",
    "t02-like",
    "Orta",
    `
SELECT Ad
FROM Urun
WHERE Ad LIKE N'___';`,
    ["Süt", "Ayran", "Boş sonuç", "___"],
    "Alt çizgi tam bir karakterin yerine geçer. Üç alt çizgi yalnız üç harfli adla eşleşir.",
  ),
  t(
    "ve-degil",
    "t02-and-or-not",
    "Kolay",
    `
SELECT Ad
FROM Urun
WHERE KategoriId = 1 AND NOT Stok > 0;`,
    ["Maden suyu", "Çamaşır suyu", "Ayran", "Süt"],
    "İki koşul birlikte sağlanmalı: içecek olacak ve stoku 0'dan büyük olmayacak. Çamaşır suyu başka kategoridedir.",
  ),
  t(
    "en-kalabalik-grup",
    "t05-group-by",
    "Orta",
    `
SELECT TOP (1) KategoriId
FROM Urun
WHERE KategoriId IS NOT NULL
GROUP BY KategoriId
ORDER BY COUNT(*) DESC;`,
    ["1", "3", "2", "7"],
    "Gruplar satır sayısına göre çoktan aza dizilir. 1 numaralı kategoride üç ürün, ötekilerde ikişer ürün vardır.",
  ),
  t(
    "dolu-final-sayisi",
    "t05-having",
    "Zor",
    `
SELECT DersId
FROM DersKaydi
GROUP BY DersId
HAVING COUNT(Final) = 1;`,
    ["3", "1", "2", "Boş sonuç"],
    "COUNT(Final) boş notları saymaz. 3 numaralı dersin iki kaydından yalnız birinde final notu vardır.",
  ),
  t(
    "yoneticinin-adi",
    "t06-self-join",
    "Orta",
    `
SELECT y.AdSoyad
FROM Calisan AS c
JOIN Calisan AS y ON y.CalisanId = c.YoneticiId
WHERE c.AdSoyad = N'Kerem Uçar';`,
    ["Derya Polat", "Kerem Uçar", "Nur Aksoy", "Emre Güneş"],
    "Aynı tablo iki rolde okunur: c çalışan, y yönetici. Kerem'in YoneticiId değeri 3'tür; 3 numara Derya Polat'tır.",
  ),
  t(
    "musteriyi-bir-say",
    "t06-cogalan-satir-hatasi",
    "Zor",
    `
SELECT COUNT(DISTINCT s.MusteriId)
FROM Siparis AS s
JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId;`,
    ["4", "10", "6", "5"],
    "Birleştirme her sipariş satırı için bir satır üretir. DISTINCT müşterileri teker teker sayar; müşterisi NULL olan sayılmaz.",
  ),
  t(
    "en-cok-stoklu",
    "t07-alt-sorgular",
    "Kolay",
    `
SELECT Ad
FROM Urun
WHERE Stok = (SELECT MAX(Stok) FROM Urun);`,
    ["Makarna", "60", "Ayran", "Pirinç"],
    "Alt sorgu önce en büyük stoku bulur: 60. Dış sorgu stoku buna eşit olan ürünün adını getirir.",
  ),
  t(
    "urunsuz-kategori",
    "t07-exists-ve-not-exists",
    "Orta",
    `
SELECT k.Ad
FROM Kategori AS k
WHERE NOT EXISTS (
  SELECT 1 FROM Urun AS u WHERE u.KategoriId = k.KategoriId
);`,
    ["Kırtasiye", "İçecek", "Temizlik", "Boş sonuç"],
    "Her kategori için “bu kategoride ürün var mı?” diye sorulur. Yalnız Kırtasiye'nin ürünü yoktur.",
  ),
  t(
    "esit-maas-ayni-sira",
    "t08-row-number-ve-rank",
    "Zor",
    `
WITH S AS (
  SELECT DENSE_RANK() OVER (ORDER BY Maas DESC) AS Sira
  FROM Calisan
)
SELECT COUNT(*) FROM S WHERE Sira = 3;`,
    ["2", "1", "3", "0"],
    "Eşit değerler aynı sırayı alır. Üçüncü en yüksek maaş olan 54000'i iki çalışan alıyor.",
  ),
  t(
    "gruptaki-stok",
    "t09-update",
    "Orta",
    `
UPDATE Urun
SET Stok = Stok - 5
WHERE KategoriId = 2;
SELECT SUM(Stok) FROM Urun WHERE KategoriId = 2;`,
    ["75", "80", "85", "70"],
    "Koşula uyan iki satırın ikisi de 5 azalır: 20 + 55 = 75. Değişiklik satır başına uygulanır.",
  ),
  t(
    "bos-sehir-sayisi",
    "t05-ozet-fonksiyonlarinda-null",
    "Orta",
    `
SELECT COUNT(*) - COUNT(Sehir)
FROM Musteri;`,
    ["1", "0", "4", "5"],
    "COUNT(*) bütün satırları, COUNT(Sehir) yalnız dolu olanları sayar. Fark, şehri yazılmamış müşteri sayısıdır.",
  ),
];
