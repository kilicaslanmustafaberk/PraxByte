/** SQL soru bankası, yedinci bölüm (0.9.6): az sorusu olan dersler. Yanıtlar SQLite'ta denetlenir; SQL Server'da denenmemiştir. */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const t = tahminKur("tsql", "Sonuç ne olur?");
export const TAHMINLER_7: TahminSorusu[] = [
  t(
    "yuzde-artis",
    "t01-hesap-ve-takma-ad",
    "Orta",
    `
SELECT Stok * 2 - 5 AS YeniStok
FROM Urun
WHERE UrunId = 5;`,
    ["19", "24", "-6", "14"],
    "Çarpma çıkarmadan önce yapılır: 12 * 2 = 24, 24 - 5 = 19. AS yalnız sonuç sütununu adlandırır.",
  ),
  t(
    "en-az-maas",
    "t03-top",
    "Kolay",
    `
SELECT TOP (1) AdSoyad
FROM Calisan
ORDER BY Maas;`,
    ["Tolga Bal", "Nur Aksoy", "Kerem Uçar", "Lale Şen"],
    "ORDER BY yön yazılmayınca küçükten büyüğe sıralar. İlk satır en düşük maaşlı çalışandır.",
  ),
  t(
    "degistirilen-parca",
    "t04-metin-fonksiyonlari",
    "Orta",
    `
SELECT REPLACE(Ad, N'su', N'tuz') AS Yeni
FROM Urun
WHERE UrunId = 2;`,
    ["Maden tuzyu", "Maden tuzu", "Maden suyu", "tuzyu"],
    "REPLACE sözcüğe değil, eşleşen harflere bakar. suyu içindeki su değişir, geriye kalan yu yerinde durur.",
  ),
  t(
    "kategorili-satis",
    "t06-coklu-birlestirme",
    "Zor",
    `
SELECT COUNT(*) AS Satir
FROM SiparisDetay AS d
JOIN Urun AS u ON u.UrunId = d.UrunId
JOIN Kategori AS k ON k.KategoriId = u.KategoriId
WHERE k.Ad = N'Temizlik';`,
    ["1", "2", "0", "3"],
    "Temizlik ürünleri 5 ve 6 numaradır. Sipariş satırlarında yalnız 5 numaralı ürün bir kez geçer.",
  ),
  t(
    "gorunum-yerine-cte",
    "t12-gorunum-view",
    "Orta",
    `
WITH Pahali AS (
  SELECT Ad, Fiyat FROM Urun WHERE Fiyat > 40
)
SELECT COUNT(*) AS Sayi
FROM Pahali
WHERE Ad LIKE N'S%';`,
    ["1", "3", "2", "0"],
    "Önce fiyatı 40'ı geçen üç ürün kalır. Bunlardan yalnız Sıvı sabun S ile başlar.",
  ),
  t(
    "bos-sayilmaz",
    "t09-where-unutmanin-sonucu",
    "Orta",
    `
SELECT COUNT(*) AS Etkilenecek
FROM Musteri
WHERE Sehir <> N'Ankara';`,
    ["2", "3", "5", "1"],
    "Silmeden önce aynı koşulla saymak iyi alışkanlıktır. Şehri NULL olan müşteri <> koşuluna girmez.",
  ),
  t(
    "ortalama-bos",
    "t10-create-table",
    "Orta",
    `
SELECT COUNT(*) - COUNT(Ortalama) AS BosSayisi
FROM Ogrenci;`,
    ["2", "0", "7", "5"],
    "COUNT(*) bütün satırları, COUNT(Ortalama) yalnız dolu değerleri sayar. Fark, NULL olan satırların sayısıdır.",
  ),
  t(
    "tekrar-eden-ad",
    "t10-check-unique-ve-default",
    "Orta",
    `
SELECT Ad
FROM Ogrenci
GROUP BY Ad
HAVING COUNT(*) > 1;`,
    ["Ayşe", "Elif", "Ayşe | Ayşe", "Boş sonuç"],
    "Bu sorgu, ada UNIQUE kuralı eklenirse hangi değerin engel olacağını gösterir. Her ad bir satırdır.",
  ),
  t(
    "en-yeni-atama",
    "t12-degisken-ve-if",
    "Orta",
    `
SELECT CASE WHEN COUNT(*) > 3 THEN N'çok' ELSE N'az' END AS Durum
FROM Proje;`,
    ["az", "çok", "3", "NULL"],
    "Proje tablosunda üç satır vardır. 3 > 3 yanlış olduğu için ELSE bölümündeki değer seçilir.",
  ),
  t(
    "cikan-girenden",
    "t12-tetikleyici",
    "Zor",
    `
SELECT SUM(Miktar) AS Net
FROM StokHareketi
WHERE UrunId = 1;`,
    ["50", "60", "70", "-10"],
    "Hareket tablosunda çıkış eksi yazılır: 60 - 4 - 6 = 50. Tetikleyici böyle bir satırı kendiliğinden ekleyebilir.",
  ),
  t(
    "hepsi-tamam-mi",
    "t14-try-ve-catch",
    "Orta",
    `
SELECT COALESCE(NULLIF(Stok, 0), -1) AS Deger
FROM Urun
WHERE UrunId = 6;`,
    ["-1", "0", "NULL", "1"],
    "NULLIF, stok 0 ise NULL verir; COALESCE onu -1 yapar. Sıfıra bölme hatasını önlemek için de bu kalıp kullanılır.",
  ),
  t(
    "iki-kosul-ayni-sutun",
    "t13-sorgu-plani-okuma",
    "Orta",
    `
SELECT COUNT(*) AS Satir
FROM Kitap
WHERE Yil >= 2010 AND Yil < 2020;`,
    ["3", "4", "2", "6"],
    "2011 ve iki tane 2019 aralığa girer. Yıl sütununda dizin varsa SQL Server bu aralığı arayarak bulabilir.",
  ),
  t(
    "farkli-turler",
    "t05-count-sum-ve-avg",
    "Kolay",
    `
SELECT COUNT(DISTINCT Yazar) AS YazarSayisi
FROM Kitap;`,
    ["4", "6", "2", "5"],
    "Selin Acar ve Orhan Tek ikişer kitapta geçer. DISTINCT aynı değeri bir kez sayar: dört yazar kalır.",
  ),
  t(
    "tek-satir-ozet",
    "t00-sql-ve-araclar",
    "Kolay",
    `
SELECT MAX(Sayfa) AS EnUzun
FROM Kitap
WHERE Yil > 2015;`,
    ["180", "340", "158", "96"],
    "Önce 2015'ten sonraki üç kitap seçilir, sonra bunların en büyük sayfa sayısı bulunur.",
  ),
  t(
    "cok-satirli-atama",
    "t12-while-dongusu",
    "Zor",
    `
WITH Say AS (
  SELECT 1 AS n
  UNION ALL
  SELECT n * 3 FROM Say WHERE n < 50
)
SELECT MAX(n) AS Son FROM Say;`,
    ["81", "50", "27", "243"],
    "Sıra 1, 3, 9, 27, 81 diye gider. 27 koşulu sağladığı için 81 üretilir; 81 sağlamadığı için orada durur.",
  ),
];
