/** SQL soru bankası. Tablolar derslerin örnek veritabanındadır; `sonuc` satırları | ile, sütunları virgülle ayırır. */

import { SQL_BASLANGIC } from "./baslangic.ts";
import { SQL_DERIN } from "./derinlik.ts";
import { SQL_DERIN_HATA } from "./derinlik-hata.ts";
import { SQL_DERS_HATA } from "./ders-hatalari.ts";
import { HATALAR_2, TAHMINLER_2 } from "./sql-2.ts";
import { TAHMINLER_3 } from "./sql-3.ts";
import { TAHMINLER_4 } from "./sql-4.ts";
import { TAHMINLER_5 } from "./sql-5.ts";
import { HATALAR_6, TAHMINLER_6 } from "./sql-6.ts";
import { TAHMINLER_7 } from "./sql-7.ts";
import { SQL_TEKLI } from "./tekli.ts";
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("tsql");
const S = { yalnizSqlServer: true };
export const HATALAR: HataSorusu[] = [
  h(
    "eksik-virgul",
    "t01-select-from",
    "Kolay",
    "mantik",
    "Ürünün adını ve fiyatını iki sütunda getir.",
    `
SELECT Ad Fiyat
FROM Urun
WHERE UrunId = 1;`,
    1,
    "Ayran, 12.5",
    ["SELECT Ad, Fiyat", "SELECT Ad AND Fiyat", "SELECT (Ad Fiyat)"],
    [
      "Virgül yok; Fiyat, Ad sütununa takma ad olur.",
      "Fiyat sütunu tek başına istenemez.",
      "WHERE, SELECT’ten önce gelmelidir.",
    ],
    "Sorgu hata vermeden çalışır ama tek sütun gelir: başlığı Fiyat, içi ürün adı. Takma adı AS ile yazmak bu yanılgıyı azaltır.",
  ),
  h(
    "cift-tirnak",
    "t02-where",
    "Kolay",
    "derleme",
    "Ankara’da yaşayan öğrencilerin numarasını getir.",
    `
SELECT OgrenciNo
FROM Ogrenci
WHERE Sehir = "Ankara"
ORDER BY OgrenciNo;`,
    3,
    "101 | 104",
    [
      "WHERE Sehir = N'Ankara'",
      "WHERE Sehir = Ankara",
      "WHERE Sehir LIKE Ankara",
    ],
    [
      "SQL Server çift tırnağı sütun adı sayar; metin tek tırnakla yazılır.",
      "Şehir adı küçük harfle yazılmalıydı.",
      "WHERE yalnız sayılarla çalışır.",
    ],
    "Varsayılan ayarda “Ankara” bir sütun adı gibi aranır ve bulunamaz. N öneki Türkçe karakterlerin korunmasını sağlar.",
    S,
  ),
  h(
    "null-esit",
    "t02-is-null",
    "Kolay",
    "mantik",
    "Ortalaması girilmemiş öğrencileri bul.",
    `
SELECT OgrenciNo
FROM Ogrenci
WHERE Ortalama = NULL
ORDER BY OgrenciNo;`,
    3,
    "102 | 106",
    ["WHERE Ortalama IS NULL", "WHERE Ortalama <> NULL", "WHERE Ortalama = 0"],
    [
      "NULL ile karşılaştırma doğru değil, bilinmiyor sonucunu verir.",
      "NULL tırnak içinde yazılmalıydı.",
      "Ortalama sayı değildir.",
    ],
    "WHERE yalnız doğru olan satırları geçirir; bilinmiyor elenir. NULL sıfır da değildir.",
  ),
  h(
    "ve-veya",
    "t02-and-or-not",
    "Orta",
    "mantik",
    "Ankara ya da İzmir’deki 1. sınıf öğrencilerini bul.",
    `
SELECT OgrenciNo
FROM Ogrenci
WHERE Sehir = N'Ankara' OR Sehir = N'İzmir' AND Sinif = 1
ORDER BY OgrenciNo;`,
    3,
    "102",
    [
      "WHERE (Sehir = N'Ankara' OR Sehir = N'İzmir') AND Sinif = 1",
      "WHERE Sehir = N'Ankara' OR (Sehir = N'İzmir' AND Sinif = 1)",
      "WHERE Sehir = N'Ankara' AND Sehir = N'İzmir' AND Sinif = 1",
    ],
    [
      "AND, OR’dan önce bağlanır; sınıf koşulu yalnız İzmir’e uygulanır.",
      "OR yalnız sayılarla kullanılır.",
      "Sinif koşulu ilk sırada olmalıydı.",
    ],
    "Parantezsiz yazımda Ankara’daki her öğrenci gelir. Karışık koşullarda parantez kullan.",
  ),
  h(
    "ters-aralik",
    "t02-in-between",
    "Kolay",
    "mantik",
    "Fiyatı 10 ile 30 arasındaki ürünleri getir.",
    `
SELECT Ad
FROM Urun
WHERE Fiyat BETWEEN 30 AND 10
ORDER BY UrunId;`,
    3,
    "Ayran | Makarna | Bez çanta",
    [
      "WHERE Fiyat BETWEEN 10 AND 30",
      "WHERE Fiyat > 10 OR Fiyat < 30",
      "WHERE Fiyat IN (10, 30)",
    ],
    [
      "Küçük sınır önce yazılmalıdır.",
      "BETWEEN ondalıklı sayılarda çalışmaz.",
      "Sınırlar tırnak içinde olmalıydı.",
    ],
    "BETWEEN a AND b, a ≤ değer ≤ b demektir. 30’dan büyük ve 10’dan küçük sayı yoktur; sorgu hatasız ama boş döner.",
  ),
  h(
    "eksik-yuzde",
    "t02-like",
    "Kolay",
    "mantik",
    "Adı Ay ile başlayan öğrencileri bul.",
    `
SELECT OgrenciNo
FROM Ogrenci
WHERE Ad LIKE N'Ay'
ORDER BY OgrenciNo;`,
    3,
    "101 | 106",
    ["WHERE Ad LIKE N'Ay%'", "WHERE Ad = N'Ay%'", "WHERE Ad LIKE N'%Ay'"],
    [
      "% olmadan LIKE yalnız tam “Ay” değerini arar.",
      "LIKE en az üç harf ister.",
      "LIKE yerine BETWEEN gerekir.",
    ],
    "%, sıfır ya da daha çok karakterin yerine geçer. = işaretinde % sıradan bir karakterdir.",
  ),
  h(
    "ters-sira",
    "t03-order-by",
    "Kolay",
    "mantik",
    "200 sayfadan uzun kitapları yeniden eskiye sırala.",
    `
SELECT KitapId
FROM Kitap
WHERE Sayfa > 200
ORDER BY Yil;`,
    4,
    "4 | 2 | 1",
    ["ORDER BY Yil DESC;", "ORDER BY Yil ASC;", "SORT BY Yil DESC;"],
    [
      "Yön yazılmayınca küçükten büyüğe sıralanır.",
      "Sıralama sütunu SELECT’te olmalıdır.",
      "ORDER BY, WHERE’den önce gelmelidir.",
    ],
    "Varsayılan yön ASC’dir. En yeni kitap en büyük yıldır; DESC gerekir.",
  ),
  h(
    "tam-bolme",
    "t04-sayi-fonksiyonlari",
    "Orta",
    "mantik",
    "212 sayfa kaç yüz sayfa eder, kesirli göster.",
    `
SELECT Sayfa / 100
FROM Kitap
WHERE KitapId = 1;`,
    1,
    "2.12",
    [
      "SELECT Sayfa / 100.0",
      "SELECT (Sayfa) / (100)",
      "SELECT ROUND(Sayfa / 100, 2)",
    ],
    [
      "İki int’in bölümü int’tir; kesir atılır.",
      "Bölme yalnız FLOAT sütunlarda yapılır.",
      "100 yerine 10 yazılmalıydı.",
    ],
    "ROUND geç kalır: kesir bölme sırasında kaybolmuştur. İşlenenlerden birini ondalıklı yapmak gerekir.",
  ),
  h(
    "case-null",
    "t04-coalesce-ve-case",
    "Orta",
    "mantik",
    "E-postası olmayan üye için yok yaz.",
    `
SELECT CASE Eposta WHEN NULL THEN N'yok' ELSE Eposta END
FROM Uye
WHERE UyeId = 2;`,
    1,
    "yok",
    [
      "SELECT COALESCE(Eposta, N'yok')",
      "SELECT CASE WHEN Eposta = NULL THEN N'yok' ELSE Eposta END",
      "SELECT NULLIF(Eposta, N'yok')",
    ],
    [
      "Bu CASE, Eposta = NULL karşılaştırması yapar ve o hiç doğru olmaz.",
      "CASE yalnız sayı döndürür.",
      "ELSE kolu yazılmamalıydı.",
    ],
    "Kısa CASE yazımı eşitlikle karşılaştırır. COALESCE ilk NULL olmayan değeri verir; CASE WHEN Eposta IS NULL de olurdu.",
  ),
  h(
    "sutun-sayma",
    "t05-count-sum-ve-avg",
    "Kolay",
    "mantik",
    "Kaç öğrenci olduğunu bul.",
    `
SELECT COUNT(Sehir)
FROM Ogrenci;`,
    1,
    "7",
    ["SELECT COUNT(*)", "SELECT COUNT(DISTINCT Sehir)", "SELECT MAX(Sinif)"],
    [
      "COUNT(sütun) NULL değerleri saymaz; şehri girilmemiş öğrenci atlanır.",
      "COUNT yalnız sayı sütunlarını sayar.",
      "GROUP BY gerekir.",
    ],
    "COUNT(*) satırları sayar. Bir sütun yazılırsa yalnız o sütunu dolu satırlar sayılır.",
  ),
  h(
    "grupsuz-sutun",
    "t05-group-by",
    "Orta",
    "derleme",
    "Bölüm başına öğrenci sayısını bul.",
    `
SELECT BolumId, Ad, COUNT(*)
FROM Ogrenci
GROUP BY BolumId
ORDER BY BolumId;`,
    1,
    "1, 3 | 2, 2 | 3, 2",
    [
      "SELECT BolumId, COUNT(*)",
      "SELECT Ad, COUNT(*)",
      "SELECT Ad, BolumId, COUNT(*)",
    ],
    [
      "Ad ne gruplanmış ne de özetlenmiş; grupta birden çok ad var.",
      "COUNT(*) ilk sırada olmalıydı.",
      "ORDER BY, GROUP BY ile kullanılamaz.",
    ],
    "Grup tek satıra iner; içindeki adlardan hangisinin yazılacağı belli değildir. SQL Server bunu hata sayar.",
    S,
  ),
  h(
    "where-count",
    "t05-having",
    "Orta",
    "derleme",
    "İkiden çok öğrencisi olan bölümü bul.",
    `
SELECT BolumId
FROM Ogrenci
GROUP BY BolumId
WHERE COUNT(*) > 2;`,
    4,
    "1",
    ["HAVING COUNT(*) > 2;", "AND COUNT(*) > 2;", "HAVING COUNT > 2;"],
    [
      "Grubun sonucu üzerindeki koşul HAVING ile yazılır.",
      "COUNT, GROUP BY’dan önce yazılmalıdır.",
      "2 tırnak içinde olmalıdır.",
    ],
    "WHERE satırları gruplamadan önce süzer ve özetleri göremez. HAVING grupları süzer.",
  ),
  h(
    "null-sifir",
    "t05-ozet-fonksiyonlarinda-null",
    "Zor",
    "mantik",
    "Yalnız girilmiş ortalamaların ortalamasını bul.",
    `
SELECT AVG(COALESCE(Ortalama, 0))
FROM Ogrenci;`,
    1,
    "3.03",
    [
      "SELECT AVG(Ortalama)",
      "SELECT SUM(Ortalama) / COUNT(*)",
      "SELECT SUM(COALESCE(Ortalama, 0)) / COUNT(OgrenciNo)",
    ],
    [
      "Girilmemiş ortalama 0 sayılıyor ve sonucu düşürüyor.",
      "AVG, NULL görünce hata verir.",
      "COALESCE metin döndürür.",
    ],
    "AVG, NULL satırları hem toplamdan hem sayıdan çıkarır. COUNT(*) ise bütün satırları sayar.",
  ),
  h(
    "yanlis-anahtar",
    "t06-inner-join",
    "Orta",
    "mantik",
    "3 numaralı ürünün kategorisini getir.",
    `
SELECT u.Ad, k.Ad
FROM Urun AS u
JOIN Kategori AS k ON u.UrunId = k.KategoriId
WHERE u.UrunId = 3;`,
    3,
    "Pirinç, Temel gıda",
    [
      "JOIN Kategori AS k ON u.KategoriId = k.KategoriId",
      "JOIN Kategori AS k ON u.KategoriId = k.Ad",
      "JOIN Kategori AS k ON u.Ad = k.Ad",
    ],
    [
      "Ürün numarası kategori numarasıyla eşleştirilmiş.",
      "JOIN’den önce WHERE gerekir.",
      "Kategori solda olmalıydı.",
    ],
    "İki sayı rastlantıyla eşit olunca sorgu hatasız ama anlamsız sonuç verir: pirinç temizlik ürünü görünür.",
  ),
  h(
    "eslesmeyen",
    "t06-left-join",
    "Orta",
    "mantik",
    "Hiç siparişi olmayan müşteriyi bul.",
    `
SELECT m.MusteriId
FROM Musteri AS m
LEFT JOIN Siparis AS s ON s.MusteriId = m.MusteriId
WHERE s.SiparisId = NULL;`,
    4,
    "4",
    [
      "WHERE s.SiparisId IS NULL;",
      "WHERE m.MusteriId IS NULL;",
      "WHERE s.SiparisId = 0;",
    ],
    [
      "Eşleşmeyen satırın değeri NULL’dur ve = ile bulunamaz.",
      "LEFT JOIN siparişsiz müşteriyi getirmez.",
      "Koşul ON içinde olmalıydı.",
    ],
    "LEFT JOIN eşi olmayan müşteriyi NULL’larla getirir. Bu satırlar IS NULL ile seçilir.",
  ),
  h(
    "kaybolan-sifir",
    "t06-left-join",
    "Orta",
    "mantik",
    "4 ve 5 numaralı müşterilerin sipariş sayısını göster.",
    `
SELECT m.MusteriId, COUNT(s.SiparisId)
FROM Musteri AS m
JOIN Siparis AS s ON s.MusteriId = m.MusteriId
WHERE m.MusteriId > 3
GROUP BY m.MusteriId
ORDER BY m.MusteriId;`,
    3,
    "4, 0 | 5, 1",
    [
      "LEFT JOIN Siparis AS s ON s.MusteriId = m.MusteriId",
      "RIGHT JOIN Siparis AS s ON s.MusteriId = m.MusteriId",
      "CROSS JOIN Siparis AS s",
    ],
    [
      "INNER JOIN siparişi olmayan müşteriyi eler.",
      "COUNT sıfır döndüremez.",
      "GROUP BY’dan önce DISTINCT gerekir.",
    ],
    "“Sıfır tane” sonucu görmek için eşi olmayan satır da kalmalıdır. RIGHT JOIN ters tarafı, siparişleri korur.",
  ),
  h(
    "ters-yonetici",
    "t06-self-join",
    "Zor",
    "mantik",
    "4 numaralı çalışanın yöneticisini getir.",
    `
SELECT c.AdSoyad, y.AdSoyad
FROM Calisan AS c
JOIN Calisan AS y ON y.YoneticiId = c.CalisanId
WHERE c.CalisanId = 4;`,
    3,
    "Kerem Uçar, Derya Polat",
    [
      "JOIN Calisan AS y ON y.CalisanId = c.YoneticiId",
      "JOIN Calisan AS y ON y.CalisanId = c.CalisanId",
      "JOIN Calisan AS y ON y.YoneticiId = c.YoneticiId",
    ],
    [
      "Koşul ters kurulmuş; yöneticiyi değil astları arar.",
      "Bir tablo kendisiyle birleştirilemez.",
      "İki takma ad aynı olmalıydı.",
    ],
    "Çalışanın YoneticiId değeri, yöneticinin CalisanId değeridir. Cümleyi önce sözle kur, sonra yaz.",
  ),
  h(
    "cift-sayma",
    "t06-cogalan-satir-hatasi",
    "Orta",
    "mantik",
    "Kaç sipariş olduğunu bul.",
    `
SELECT COUNT(*)
FROM Siparis AS s
JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId;`,
    1,
    "6",
    [
      "SELECT COUNT(DISTINCT s.SiparisId)",
      "SELECT COUNT(s.SiparisId)",
      "SELECT COUNT(d.SiparisId)",
    ],
    [
      "Sipariş, içindeki her ürün için bir kez yinelenir.",
      "COUNT(*) NULL satırları atlar.",
      "JOIN yerine WHERE gerekir.",
    ],
    "Birleştirme sonrası satır sayısı ayrıntı sayısıdır: 10. DISTINCT her siparişi bir kez sayar.",
  ),
  h(
    "cok-satirli-alt",
    "t07-alt-sorgular",
    "Orta",
    "calisma",
    "101 numaralı öğrencinin aldığı dersleri getir.",
    `
SELECT Kod
FROM Ders
WHERE DersId = (SELECT DersId FROM DersKaydi WHERE OgrenciNo = 101)
ORDER BY Kod;`,
    3,
    "BIL101 | MAT101",
    [
      "WHERE DersId IN (SELECT DersId FROM DersKaydi WHERE OgrenciNo = 101)",
      "WHERE DersId = (SELECT MAX(DersId) FROM DersKaydi WHERE OgrenciNo = 101)",
      "WHERE DersId IN (SELECT KayitId FROM DersKaydi WHERE OgrenciNo = 103)",
    ],
    [
      "Alt sorgu birden çok satır döndürür; = tek değer bekler.",
      "Alt sorguda WHERE kullanılamaz.",
      "Alt sorguya takma ad verilmelidir.",
    ],
    "SQL Server bu sorguyu, alt sorgu ikinci satırı döndürdüğü anda hatayla durdurur. Liste için IN kullanılır.",
  ),
  h(
    "not-in-null",
    "t07-exists-ve-not-exists",
    "Zor",
    "mantik",
    "Hiç sipariş vermemiş müşteriyi bul.",
    `
SELECT m.AdSoyad
FROM Musteri AS m
WHERE m.MusteriId NOT IN (SELECT MusteriId FROM Siparis);`,
    3,
    "Sevgi Taş",
    [
      "WHERE NOT EXISTS (SELECT 1 FROM Siparis AS s WHERE s.MusteriId = m.MusteriId);",
      "WHERE m.MusteriId IN (SELECT MusteriId FROM Siparis);",
      "WHERE EXISTS (SELECT 1 FROM Siparis AS s WHERE s.MusteriId = m.MusteriId);",
    ],
    [
      "Listede NULL var; NOT IN hiçbir satır için doğru olamaz.",
      "NOT IN alt sorguyla kullanılamaz.",
      "Alt sorgu DISTINCT istemelidir.",
    ],
    "105 numaralı siparişin müşterisi NULL’dur. “Listede yok” demek için NULL ile de karşılaştırmak gerekir ve sonuç bilinmez.",
  ),
  h(
    "sutun-uyumu",
    "t07-kume-islemleri",
    "Orta",
    "derleme",
    "Bir bölüm ile bir departman adını tek listede göster.",
    `
SELECT Ad FROM Bolum WHERE BolumId = 4
UNION
SELECT DepartmanId, Ad FROM Departman WHERE DepartmanId = 1
ORDER BY Ad;`,
    3,
    "Felsefe | Satış",
    [
      "SELECT Ad FROM Departman WHERE DepartmanId = 1",
      "SELECT DepartmanId FROM Departman WHERE DepartmanId = 1",
      "SELECT * FROM Departman WHERE DepartmanId = 1",
    ],
    [
      "UNION’daki sorguların sütun sayısı aynı olmalıdır.",
      "UNION farklı tablolarda çalışmaz.",
      "ORDER BY her sorguda ayrı yazılmalıdır.",
    ],
    "UNION sütunları adlarına göre değil, sıralarına göre eşler. İki sorgunun sütun sayısı aynı, türleri uyumlu olmalıdır.",
  ),
  h(
    "cte-kaynagi",
    "t07-with-ile-cte",
    "Orta",
    "derleme",
    "Birden çok ders alan öğrencileri bul.",
    `
WITH Ozet AS (
  SELECT OgrenciNo, COUNT(*) AS N FROM DersKaydi GROUP BY OgrenciNo
)
SELECT OgrenciNo FROM DersKaydi WHERE N > 1
ORDER BY OgrenciNo;`,
    4,
    "101 | 103 | 105",
    [
      "SELECT OgrenciNo FROM Ozet WHERE N > 1",
      "SELECT N FROM Ozet WHERE N > 1",
      "SELECT OgrenciNo FROM Ozet WHERE COUNT(*) > 1",
    ],
    [
      "N sütunu Ozet’tedir; sorgu asıl tabloya bakıyor.",
      "CTE içinde COUNT kullanılamaz.",
      "WITH’ten sonra noktalı virgül gerekir.",
    ],
    "CTE adı, ardından gelen sorguda bir tablo gibi kullanılır. Hesaplanan sütun yalnız orada vardır.",
  ),
  h(
    "eksik-partition",
    "t08-row-number-ve-rank",
    "Zor",
    "mantik",
    "Her departmanda maaş sırasını ayrı ver.",
    `
SELECT CalisanId,
       ROW_NUMBER() OVER (ORDER BY Maas DESC) AS Sira
FROM Calisan
WHERE DepartmanId IN (1, 2)
ORDER BY CalisanId;`,
    2,
    "1, 1 | 2, 2 | 3, 1 | 4, 2",
    [
      "       ROW_NUMBER() OVER (PARTITION BY DepartmanId ORDER BY Maas DESC) AS Sira",
      "       ROW_NUMBER() OVER (PARTITION BY Maas ORDER BY DepartmanId) AS Sira",
      "       ROW_NUMBER() OVER (GROUP BY DepartmanId ORDER BY Maas DESC) AS Sira",
    ],
    [
      "Bölme yapılmadığı için bütün çalışanlar tek sıradadır.",
      "ROW_NUMBER maaşla sıralanamaz.",
      "WHERE yerine HAVING gerekir.",
    ],
    "PARTITION BY numarayı her departmanda yeniden 1’den başlatır. GROUP BY burada yazılamaz.",
  ),
  h(
    "birikmeyen",
    "t08-over-ile-ara-toplam",
    "Zor",
    "mantik",
    "Ayranın stok hareketlerini birikerek topla.",
    `
SELECT HareketId,
       SUM(Miktar) OVER () AS Kalan
FROM StokHareketi
WHERE UrunId = 1
ORDER BY HareketId;`,
    2,
    "1, 60 | 2, 56 | 7, 50",
    [
      "       SUM(Miktar) OVER (ORDER BY HareketId) AS Kalan",
      "       SUM(Miktar) OVER (PARTITION BY HareketId) AS Kalan",
      "       SUM(Miktar, HareketId) AS Kalan",
    ],
    [
      "OVER içinde sıra yok; her satıra genel toplam yazılır.",
      "SUM, OVER ile kullanılamaz.",
      "Sondaki ORDER BY toplamı bozar.",
    ],
    "OVER içindeki ORDER BY “buraya kadar topla” demektir. Sondaki ORDER BY yalnız görünüşü sıralar.",
  ),
  h(
    "fazla-distinct",
    "t01-distinct",
    "Kolay",
    "mantik",
    "Öğrencisi olan bölümleri birer kez listele.",
    `
SELECT DISTINCT BolumId, OgrenciNo
FROM Ogrenci
ORDER BY BolumId;`,
    1,
    "1 | 2 | 3",
    [
      "SELECT DISTINCT BolumId",
      "SELECT BolumId, DISTINCT OgrenciNo",
      "SELECT ALL BolumId",
    ],
    [
      "DISTINCT bütün sütunlara birlikte bakar; numaralar hep farklıdır.",
      "DISTINCT sayı sütununda çalışmaz.",
      "DISTINCT için GROUP BY gerekir.",
    ],
    "Yineleme satırın tamamına göre belirlenir. İstenmeyen sütunu çıkarmak gerekir.",
  ),
  h(
    "imkansiz-ve",
    "t09-update",
    "Orta",
    "mantik",
    "Ayran ve sütün stokunu 0 yap; stoksuz ürünleri say.",
    `
UPDATE Urun
SET Stok = 0
WHERE Ad = N'Ayran' AND Ad = N'Süt';
SELECT COUNT(*) FROM Urun WHERE Stok = 0;`,
    3,
    "4",
    [
      "WHERE Ad = N'Ayran' OR Ad = N'Süt';",
      "WHERE Ad = N'Ayran' OR N'Süt';",
      "WHERE Ad = N'Ayran', N'Süt';",
    ],
    [
      "Bir satırın adı aynı anda iki değer olamaz.",
      "UPDATE iki satırı birden değiştiremez.",
      "SET, WHERE’den sonra gelmelidir.",
    ],
    "“Ayran ve süt” sözü iki satırı anlatır; koşul her satıra ayrı uygulanır ve OR gerekir. IN de kullanılabilir.",
  ),
  h(
    "deger-sirasi",
    "t09-insert",
    "Kolay",
    "calisma",
    "5 numaralı Bahçe kategorisini ekle.",
    `
INSERT INTO Kategori (KategoriId, Ad)
VALUES (N'Bahçe', 5);
SELECT Ad FROM Kategori WHERE KategoriId = 5;`,
    2,
    "Bahçe",
    ["VALUES (5, N'Bahçe');", "VALUES (5 N'Bahçe');", "VALUE (5, N'Bahçe');"],
    [
      "Değerler sütun listesiyle aynı sırada değil.",
      "INSERT’te sütun adı yazılmaz.",
      "Metin çift tırnakla yazılmalıydı.",
    ],
    "İlk değer ilk sütuna gider. SQL Server ‘Bahçe’ metnini int’e çeviremez ve hata verir.",
  ),
  h(
    "delete-yildiz",
    "t09-delete",
    "Kolay",
    "derleme",
    "Hastalık izinlerini sil, kalanları say.",
    `
DELETE * FROM Izin WHERE Tur = N'Hastalık';
SELECT COUNT(*) FROM Izin;`,
    1,
    "2",
    [
      "DELETE FROM Izin WHERE Tur = N'Hastalık';",
      "DELETE Izin.* WHERE Tur = N'Hastalık';",
      "DROP FROM Izin WHERE Tur = N'Hastalık';",
    ],
    [
      "DELETE satırın tamamını siler; sütun listesi almaz.",
      "WHERE silmede kullanılamaz.",
      "Tur sütunu silinemez.",
    ],
    "Yıldız SELECT’te bütün sütunlar demektir. Silmede sütun seçilmez; DROP ise tablonun kendisini kaldırır.",
  ),
  h(
    "parantezsiz-in",
    "t02-in-between",
    "Kolay",
    "derleme",
    "1. ve 2. sınıf öğrencilerinin numarasını getir.",
    `
SELECT OgrenciNo
FROM Ogrenci
WHERE Sinif IN 1, 2
ORDER BY OgrenciNo;`,
    3,
    "101 | 102 | 104 | 106",
    ["WHERE Sinif IN (1, 2)", "WHERE Sinif = (1, 2)", "WHERE Sinif = 1, 2"],
    [
      "IN listesi parantez içinde yazılır.",
      "IN yalnız metinlerle kullanılır.",
      "Sayılar tırnak içinde olmalıdır.",
    ],
    "IN (1, 2), Sinif = 1 OR Sinif = 2 ile aynıdır. = tek bir değerle karşılaştırır.",
  ),
  h(
    "tirnaksiz-tarih",
    "t04-tarih-fonksiyonlari",
    "Orta",
    "derleme",
    "1 Aralık 2026 siparişlerini getir.",
    `
SELECT SiparisId
FROM Siparis
WHERE Tarih = 2026-12-01
ORDER BY SiparisId;`,
    3,
    "104 | 105",
    ["WHERE Tarih = '2026-12-01'", "WHERE Tarih = '01'", "WHERE Tarih = 2026"],
    [
      "Tırnaksız yazım bir çıkarma işlemidir: 2026 − 12 − 1.",
      "Tarih = ile karşılaştırılamaz.",
      "Ay, günden sonra yazılmalıdır.",
    ],
    "Sonuç 2013 sayısıdır. SQL Server date ile int’i karşılaştırmayı reddeder; tarih tek tırnakla yazılır.",
    S,
  ),
  ...HATALAR_2,
  ...HATALAR_6,
  ...SQL_DERIN_HATA,
  ...SQL_DERS_HATA,
];

const t = tahminKur("tsql", "Sorgunun sonucu nedir?");
export const TAHMINLER: TahminSorusu[] = [
  t(
    "stoksuz",
    "t05-count-sum-ve-avg",
    "Kolay",
    `SELECT COUNT(*) FROM Urun WHERE Stok = 0;`,
    ["2", "8", "0", "6"],
    "Stoku 0 olan iki ürün vardır: Maden suyu ve Çamaşır suyu.",
  ),
  t(
    "dolu-tarih",
    "t05-ozet-fonksiyonlarinda-null",
    "Orta",
    `SELECT COUNT(SonKullanma) FROM Urun;`,
    ["6", "8", "2", "7"],
    "Sekiz üründen ikisinin tarihi NULL’dur ve COUNT(sütun) onları saymaz.",
  ),
  t(
    "farkli-bolum",
    "t01-distinct",
    "Kolay",
    `SELECT DISTINCT BolumId FROM Ogrenci ORDER BY BolumId;`,
    ["1 | 2 | 3", "1 | 2 | 3 | 4", "1 | 1 | 1 | 2 | 2 | 3 | 3", "1 | 2"],
    "Öğrenciler 1, 2 ve 3 numaralı bölümlerdedir. Felsefe’nin öğrencisi yoktur.",
  ),
  t(
    "sinir-disi",
    "t02-where",
    "Kolay",
    `
SELECT Ad
FROM Urun
WHERE Fiyat > 48
ORDER BY UrunId;`,
    [
      "Pirinç | Çamaşır suyu",
      "Pirinç | Sıvı sabun | Çamaşır suyu",
      "Pirinç",
      "Sıvı sabun",
    ],
    "> yalnız kesin büyük olanları alır. Sıvı sabun tam 48 olduğu için dışarıda kalır; onu da almak için >= yazılır.",
  ),
  t(
    "esit-degil-null",
    "t02-is-null",
    "Zor",
    `
SELECT MusteriId
FROM Musteri
WHERE Sehir <> N'Ankara'
ORDER BY MusteriId;`,
    ["2 | 3", "2 | 3 | 4", "1 | 5", "4"],
    "İzmir ve Bursa’daki müşteriler gelir. Şehri NULL olan müşteri için sonuç bilinmez ve satır elenir.",
  ),
  t(
    "fiyat-farki",
    "t05-count-sum-ve-avg",
    "Orta",
    `
SELECT MAX(Fiyat) - MIN(Fiyat)
FROM Urun
WHERE KategoriId = 1;`,
    ["24.5", "34.25", "22", "9.75"],
    "WHERE önce içecekleri seçer, MAX ve MIN yalnız onlara bakar. En yüksek 34.25, en düşük 9.75’tir; fark 24.50 eder.",
  ),
  t(
    "null-yerine",
    "t04-coalesce-ve-case",
    "Kolay",
    `
SELECT COALESCE(Sehir, N'?')
FROM Musteri
WHERE MusteriId = 4;`,
    ["?", "NULL", "İzmir", "Ankara"],
    "COALESCE soldan sağa ilk NULL olmayan değeri verir. Şehir NULL olduğu için ikinci değer gelir; tablodaki NULL değişmez.",
  ),
  t(
    "kredi-toplami",
    "t05-count-sum-ve-avg",
    "Orta",
    `
SELECT SUM(Kredi)
FROM Ders
WHERE GorevliId IS NOT NULL;`,
    ["12", "14", "3", "2"],
    "Sanat Tarihi’nin görevlisi yoktur; 4 + 5 + 3 = 12.",
  ),
  t(
    "capraz",
    "t06-diger-birlestirmeler",
    "Orta",
    `SELECT COUNT(*) FROM Bolum CROSS JOIN Departman;`,
    ["12", "7", "4", "3"],
    "CROSS JOIN koşul aramaz; soldaki her satır sağdaki her satırla eşleşir. 4 bölüm ve 3 departman 12 satır verir.",
  ),
  t(
    "sol-birlestirme",
    "t06-left-join",
    "Zor",
    `
SELECT COUNT(*)
FROM Bolum AS b
LEFT JOIN Ogrenci AS o ON o.BolumId = b.BolumId;`,
    ["8", "7", "4", "28"],
    "Yedi öğrenci satırına, öğrencisi olmayan Felsefe için bir satır eklenir.",
  ),
  t(
    "ic-birlestirme",
    "t06-inner-join",
    "Orta",
    `
SELECT COUNT(*)
FROM Ders AS d
JOIN OgretimGorevlisi AS g ON g.GorevliId = d.GorevliId;`,
    ["3", "4", "12", "1"],
    "Görevlisi NULL olan ders eşleşmez; dört dersten üçü kalır.",
  ),
  t(
    "tek-kayit",
    "t05-having",
    "Orta",
    `
SELECT OgrenciNo
FROM DersKaydi
GROUP BY OgrenciNo
HAVING COUNT(*) = 1
ORDER BY OgrenciNo;`,
    ["102 | 104 | 107", "101 | 103 | 105", "102 | 104", "3"],
    "101, 103 ve 105’in ikişer kaydı vardır; tek kayıtlılar kalır.",
  ),
  t(
    "deniz-ile",
    "t02-like",
    "Kolay",
    `
SELECT KitapId
FROM Kitap
WHERE Ad LIKE N'Deniz%'
ORDER BY KitapId;`,
    ["1 | 4", "1", "4", "1 | 2 | 4"],
    "1 numara Deniz Feneri, 4 numara Denizin Sesi’dir. % sonrasında harf de gelebilir.",
  ),
  t(
    "yil-ve-sayfa",
    "t03-order-by",
    "Kolay",
    `
SELECT Ad
FROM Kitap
WHERE Yil = 2019
ORDER BY Sayfa;`,
    [
      "Küçük Saat | Veri ve İnsan",
      "Veri ve İnsan | Küçük Saat",
      "Küçük Saat",
      "Veri ve İnsan",
    ],
    "WHERE 2019 yılının kitaplarını seçer, ORDER BY yalnız kalanları dizer. Yön yazılmadığı için sıra küçükten büyüğedir: 96 sayfa, 180 sayfadan önce gelir.",
  ),
  t(
    "iki-durum",
    "t02-in-between",
    "Kolay",
    `
SELECT SiparisId
FROM Siparis
WHERE Durum IN (N'İptal', N'Hazırlanıyor')
ORDER BY SiparisId;`,
    ["103 | 104 | 106", "103", "104 | 106", "101 | 102 | 105"],
    "IN, listedeki değerlerden herhangi birine eşit olan satırları alır; iki koşulu OR ile yazmak gibidir. Bir iptal, iki hazırlanan sipariş vardır.",
  ),
  t(
    "ilk-uyan",
    "t04-coalesce-ve-case",
    "Orta",
    `
SELECT CASE WHEN Stok = 0 THEN N'Yok'
            WHEN Stok < 20 THEN N'Az'
            ELSE N'Var' END
FROM Urun
WHERE UrunId = 7;`,
    ["Az", "Yok", "Var", "NULL"],
    "CASE koşulları yukarıdan aşağıya dener ve ilk uyanda durur. Sütün stoku 18’dir: birinci koşul uymaz, ikincisi uyar, gerisine bakılmaz.",
  ),
  t(
    "mutlak-kalan",
    "t04-sayi-fonksiyonlari",
    "Orta",
    `SELECT ABS(3 - 10) % 4;`,
    ["3", "-3", "1", "7"],
    "Önce parantez −7 verir, ABS onu 7 yapar. 7’nin 4’e bölümünden kalan 3’tür.",
  ),
  t(
    "sehri-eksik",
    "t02-is-null",
    "Kolay",
    `
SELECT MusteriId, Sehir
FROM Musteri
WHERE Sehir IS NULL;`,
    ["4, NULL", "4, 0", "1, Ankara", "2, İzmir"],
    "Yalnız 4 numaralı müşterinin şehri girilmemiştir. Sonuçta da NULL görünür; SQL Server onun yerine bir değer uydurmaz.",
  ),
  t(
    "union-tekrar",
    "t07-kume-islemleri",
    "Orta",
    `
SELECT Sehir FROM Musteri WHERE MusteriId IN (1, 5)
UNION
SELECT Sehir FROM Musteri WHERE MusteriId = 2
ORDER BY Sehir;`,
    ["Ankara | İzmir", "Ankara | Ankara | İzmir", "Ankara", "İzmir"],
    "UNION birleştirdiği satırlardan yinelenenleri atar; iki Ankara tek satır olur. UNION ALL ikisini de bırakırdı.",
  ),
  t(
    "union-all",
    "t07-kume-islemleri",
    "Zor",
    `
SELECT COUNT(*)
FROM (
  SELECT Ad FROM Ogrenci WHERE BolumId = 1
  UNION ALL
  SELECT Ad FROM Ogrenci WHERE Sinif = 1
) AS x;`,
    ["5", "4", "3", "2"],
    "Üç ve iki satır alt alta gelir. UNION ALL, iki listede de olan öğrenciyi iki kez tutar.",
  ),
  t(
    "except",
    "t07-kume-islemleri",
    "Zor",
    `
SELECT KategoriId FROM Kategori
EXCEPT
SELECT KategoriId FROM Urun;`,
    ["4", "NULL", "1 | 2 | 3", "1 | 2 | 3 | 4"],
    "EXCEPT, soldaki sorguda bulunup sağdakinde bulunmayanları verir. Ürünlerde hiç geçmeyen tek kategori Kırtasiye’dir.",
  ),
  t(
    "rank-atlar",
    "t08-row-number-ve-rank",
    "Zor",
    `
WITH S AS (
  SELECT CalisanId, RANK() OVER (ORDER BY Maas DESC) AS R
  FROM Calisan
)
SELECT R FROM S WHERE CalisanId = 4;`,
    ["5", "4", "3", "6"],
    "İki kişi 54000 ile 3. sıradadır. RANK 4’ü atlar ve 47500 beşinci olur.",
  ),
  t(
    "ikinci-sayfa",
    "t08-sayfalama-offset-ve-fetch",
    "Orta",
    `
SELECT UrunId
FROM Urun
ORDER BY UrunId
OFFSET 2 ROWS FETCH NEXT 2 ROWS ONLY;`,
    ["3 | 4", "1 | 2", "2 | 3", "2 | 3 | 4"],
    "OFFSET atlanacak, FETCH alınacak satır sayısını söyler. Sıralamadan sonra ilk iki satır atlanır, sonraki ikisi alınır; bu ikinci sayfadır.",
  ),
  t(
    "exists-sayma",
    "t07-exists-ve-not-exists",
    "Orta",
    `
SELECT COUNT(*)
FROM Uye AS u
WHERE EXISTS (SELECT 1 FROM Odunc AS o WHERE o.UyeId = u.UyeId);`,
    ["2", "6", "3", "1"],
    "Üye kaç kitap almış olursa olsun bir kez sayılır. İlker Su hiç almamıştır.",
  ),
  t(
    "stok-ekle",
    "t09-update",
    "Orta",
    `
UPDATE Urun SET Stok = Stok + 10 WHERE Stok = 0;
SELECT SUM(Stok) FROM Urun WHERE UrunId IN (1, 2);`,
    ["50", "40", "60", "10"],
    "Yalnız stoku 0 olan 2 numaralı ürün değişir: 40 + 10.",
  ),
  t(
    "null-sil",
    "t09-delete",
    "Orta",
    `
DELETE FROM DersKaydi WHERE Final IS NULL;
SELECT COUNT(*) FROM DersKaydi;`,
    ["7", "9", "8", "2"],
    "Finali NULL olan iki kayıt silinir, dokuz kayıttan yedisi kalır. Koşul = NULL yazılsaydı hiçbir satır silinmezdi.",
  ),
  t(
    "ortalama-ustu",
    "t07-alt-sorgular",
    "Orta",
    `
SELECT COUNT(*)
FROM Calisan
WHERE Maas > (SELECT AVG(Maas) FROM Calisan);`,
    ["2", "3", "1", "4"],
    "Ortalama yaklaşık 59 417’dir; 92000 ve 68000 bunun üstündedir.",
  ),
  t(
    "yoneticili",
    "t06-self-join",
    "Orta",
    `
SELECT COUNT(*)
FROM Calisan AS c
JOIN Calisan AS y ON y.CalisanId = c.YoneticiId;`,
    ["5", "6", "1", "3"],
    "INNER JOIN eşi olmayan satırı göstermez. Yöneticisi NULL olan Nur Aksoy hiçbir çalışanla eşleşmez; onu da görmek için LEFT JOIN gerekir.",
  ),
  t(
    "geri-al",
    "t11-begin-commit-ve-rollback",
    "Orta",
    `
BEGIN TRANSACTION;
DELETE FROM Izin;
ROLLBACK;
SELECT COUNT(*) FROM Izin;`,
    ["4", "0", "1", "2"],
    "İşlem açıkken yapılan silme henüz kalıcı değildir. ROLLBACK, BEGIN TRANSACTION’dan sonraki değişiklikleri geri alır; dört satır da yerindedir.",
  ),
  t(
    "son-birikim",
    "t08-over-ile-ara-toplam",
    "Zor",
    `
WITH K AS (
  SELECT HareketId, SUM(Miktar) OVER (ORDER BY HareketId) AS T
  FROM StokHareketi
  WHERE UrunId = 1
)
SELECT T FROM K WHERE HareketId = 7;`,
    ["50", "-6", "60", "56"],
    "60 − 4 − 6 = 50. Toplam o satıra kadar birikir.",
  ),
  ...TAHMINLER_2,
  ...TAHMINLER_3,
  ...TAHMINLER_4,
  ...TAHMINLER_5,
  ...TAHMINLER_6,
  ...SQL_BASLANGIC,
  ...SQL_DERIN,
  ...SQL_TEKLI,
  ...TAHMINLER_7,
];
