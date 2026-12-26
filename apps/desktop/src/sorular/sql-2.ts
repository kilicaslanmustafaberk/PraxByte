/** SQL soruları, ikinci grup (0.9.4): soru bankasında hiç sorusu olmayan dersler. */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const t = tahminKur("tsql", "Sorgunun sonucu nedir?");
export const TAHMINLER_2: TahminSorusu[] = [
  t(
    "tam-bolme",
    "t01-hesap-ve-takma-ad",
    "Kolay",
    `
SELECT 7 / 2 AS Bolum, 7 % 2 AS Kalan;`,
    ["3, 1", "3.5, 1", "4, 1", "3, 0"],
    "İki taraf da tam sayı olduğu için bölüm de tam sayıdır; kesir atılır. % kalanı verir.",
  ),
  t(
    "en-cok-stok",
    "t03-top",
    "Kolay",
    `
SELECT TOP (2) Ad
FROM Urun
ORDER BY Stok DESC;`,
    [
      "Makarna | Ayran",
      "Ayran | Makarna",
      "Maden suyu | Çamaşır suyu",
      "Makarna",
    ],
    "Önce stok büyükten küçüğe sıralanır, sonra ilk iki satır alınır: 60 ve 40.",
  ),
  t(
    "metin-zinciri",
    "t04-metin-fonksiyonlari",
    "Orta",
    `
SELECT UPPER(REPLACE(N'kod yaz', N' ', N'-'));`,
    ["KOD-YAZ", "kod-yaz", "KOD YAZ", "KODYAZ"],
    "İçteki REPLACE önce çalışır ve boşluğu tireye çevirir; UPPER sonucu büyütür.",
  ),
  t(
    "metinden-sayi",
    "t04-cast-ve-convert",
    "Kolay",
    `
SELECT CAST(N'12' AS int) + 3;`,
    ["15", "123", "12", "NULL"],
    "CAST metni sayıya çevirdiği için + işareti toplama yapar, yan yana yazmaz.",
  ),
  t(
    "uc-tablo",
    "t06-coklu-birlestirme",
    "Orta",
    `
SELECT COUNT(*)
FROM DersKaydi AS k
JOIN Ogrenci AS o ON o.OgrenciNo = k.OgrenciNo
JOIN Ders AS d ON d.DersId = k.DersId
WHERE o.OgrenciNo = 103;`,
    ["2", "1", "7", "4"],
    "103 numaralı öğrencinin iki ders kaydı var. Her kayıt tek bir öğrenci ve tek bir dersle eşleşir, satır çoğalmaz.",
  ),
  t(
    "kosulsuz-guncelleme",
    "t09-where-unutmanin-sonucu",
    "Orta",
    `
UPDATE Urun SET Stok = 0;
SELECT COUNT(*) FROM Urun WHERE Stok = 0;`,
    ["8", "2", "1", "0"],
    "WHERE olmayınca UPDATE bütün satırlara uygulanır; 8 ürünün hepsi 0 olur.",
  ),
  t(
    "bos-gecilen-sutun",
    "t10-create-table",
    "Orta",
    `
CREATE TABLE Etiket (
  EtiketId int PRIMARY KEY,
  Ad nvarchar(20) NULL
);
INSERT INTO Etiket (EtiketId) VALUES (1);
SELECT EtiketId, Ad FROM Etiket;`,
    ["1, NULL", "1, ", "1, 0", "NULL, 1"],
    "Değer verilmeyen ve varsayılanı olmayan sütuna NULL yazılır. NULL boş metin ya da 0 değildir.",
  ),
  t(
    "varsayilan-deger",
    "t10-check-unique-ve-default",
    "Orta",
    `
CREATE TABLE Gorev (
  GorevId int PRIMARY KEY,
  Durum nvarchar(10) NULL DEFAULT N'Yeni'
);
INSERT INTO Gorev (GorevId) VALUES (1);
INSERT INTO Gorev (GorevId, Durum) VALUES (2, NULL);
SELECT Durum FROM Gorev ORDER BY GorevId;`,
    ["Yeni | NULL", "Yeni | Yeni", "NULL | NULL", "NULL | Yeni"],
    "DEFAULT yalnız sütun hiç yazılmadığında kullanılır. Açıkça verilen NULL olduğu gibi kaydedilir.",
  ),
  t(
    "yeni-sutun",
    "t10-alter-table-ve-drop",
    "Kolay",
    `
ALTER TABLE Uye ADD Telefon nvarchar(15) NULL;
SELECT COUNT(*) FROM Uye;`,
    ["3", "4", "0", "1"],
    "Yeni sütun satır eklemez. Var olan üç üyenin Telefon değeri NULL olur.",
  ),
  t(
    "ad-anahtar-degil",
    "t10-normallestirme",
    "Orta",
    `
SELECT COUNT(DISTINCT AdSoyad), COUNT(*)
FROM Musteri;`,
    ["4, 5", "5, 5", "5, 4", "4, 4"],
    "İki müşterinin adı aynıdır. Bu yüzden kişileri ada göre değil MusteriId’ye göre ayırırız.",
  ),
];

const h = hataKur("tsql");
export const HATALAR_2: HataSorusu[] = [
  h(
    "takma-ad-where",
    "t01-hesap-ve-takma-ad",
    "Orta",
    "mantik",
    "Ürün 8’in 3 adet tutarını yaz.",
    `
SELECT Fiyat + 3 AS Tutar
FROM Urun
WHERE UrunId = 8;`,
    1,
    "90",
    [
      "SELECT Fiyat * 3 AS Tutar",
      "SELECT Fiyat / 3 AS Tutar",
      "SELECT 'Fiyat * 3' AS Tutar",
    ],
    [
      "Tutar için çarpma gerekir.",
      "AS hesaplanan sütunda kullanılamaz.",
      "Fiyat sütunu metindir.",
    ],
    "30 lira × 3 = 90. Takma ad yalnız başlığı değiştirir, hesabı düzeltmez.",
  ),
  h(
    "sirasiz-top",
    "t03-top",
    "Orta",
    "mantik",
    "En ucuz ürünün adını yaz.",
    `
SELECT TOP (1) Ad
FROM Urun
ORDER BY Fiyat DESC, UrunId;`,
    3,
    "Maden suyu",
    ["ORDER BY Fiyat, UrunId;", "ORDER BY Ad;", "ORDER BY Stok, Fiyat DESC;"],
    [
      "DESC en pahalıyı başa getirir.",
      "TOP yalnız WHERE ile çalışır.",
      "UrunId sıralamada kullanılamaz.",
    ],
    "TOP sıralamadan sonra ilk satırı alır. En küçük için artan sıra gerekir.",
  ),
  h(
    "bosluk-parcasi",
    "t04-metin-fonksiyonlari",
    "Orta",
    "mantik",
    "“PRAX” yaz.",
    `
SELECT UPPER(SUBSTRING(N'praxbyte', 0, 4));`,
    1,
    "PRAX",
    [
      "SELECT UPPER(SUBSTRING(N'praxbyte', 1, 4));",
      "SELECT UPPER(SUBSTRING(N'praxbyte', 4, 1));",
      "SELECT UPPER(SUBSTRING(N'praxbyte', 2, 4));",
    ],
    [
      "SQL’de ilk karakterin konumu 1’dir.",
      "UPPER, SUBSTRING ile kullanılamaz.",
      "SUBSTRING en çok 3 karakter alır.",
    ],
    "Konum 1’den başlar. 0 yazınca ilk yer boşa gider ve yalnız “PRA” gelir.",
  ),
  h(
    "yanlis-eslesme",
    "t06-coklu-birlestirme",
    "Zor",
    "mantik",
    "101 numaralı öğrencinin ders kaydı sayısını yaz.",
    `
SELECT COUNT(*)
FROM Ogrenci AS o
JOIN DersKaydi AS k ON k.OgrenciNo = o.OgrenciNo
JOIN Ders AS d ON d.DersId <> k.DersId
WHERE o.OgrenciNo = 101;`,
    4,
    "2",
    [
      "JOIN Ders AS d ON d.DersId = k.DersId",
      "JOIN Ders AS d ON d.DersId > 0",
      "JOIN Ders AS d ON 1 = 1",
    ],
    [
      "Her kayıt kendi dersiyle eşleşmelidir.",
      "Üç tablo birleştirilemez.",
      "COUNT(*) birleştirmede çalışmaz.",
    ],
    "Yanlış ON koşulu satırları çoğaltır. Kaydın ders numarası ders tablosundakine eşit olmalıdır.",
  ),
  h(
    "genis-silme",
    "t09-where-unutmanin-sonucu",
    "Orta",
    "mantik",
    "Yalnız 5 numaralı ürünü sil; kalan sayıyı yaz.",
    `
DELETE FROM Urun WHERE UrunId <= 5;
SELECT COUNT(*) FROM Urun;`,
    1,
    "7",
    [
      "DELETE FROM Urun WHERE UrunId = 5;",
      "DELETE FROM Urun;",
      "DELETE FROM Urun WHERE UrunId <> 5;",
    ],
    [
      "<= beş satırı birden siler.",
      "DELETE’te WHERE kullanılamaz.",
      "Önce UPDATE gerekir.",
    ],
    "Silmeden önce aynı koşulla SELECT çalıştır; beklediğinden çok satır görürsen koşul yanlıştır.",
  ),
  h(
    "eksik-sutun-listesi",
    "t10-create-table",
    "Orta",
    "mantik",
    "Etiketin adını yaz.",
    `
CREATE TABLE Etiket (EtiketId int, Kod nvarchar(20), Ad nvarchar(20));
INSERT INTO Etiket (EtiketId, Kod) VALUES (1, N'Yeni');
SELECT Ad FROM Etiket;`,
    2,
    "Yeni",
    [
      "INSERT INTO Etiket (EtiketId, Ad) VALUES (1, N'Yeni');",
      "INSERT INTO Etiket (Kod, EtiketId) VALUES (N'Yeni', 1);",
      "INSERT INTO Etiket (EtiketId) VALUES (1);",
    ],
    [
      "Değer yanlış sütuna yazılıyor.",
      "nvarchar sütuna metin yazılamaz.",
      "INSERT’ten sonra COMMIT zorunludur.",
    ],
    "Değerler sütun listesiyle sıraya göre eşleşir. Ad yazılmadığı için NULL kalıyordu.",
  ),
  h(
    "kosulsuz-tekillik",
    "t10-check-unique-ve-default",
    "Orta",
    "derleme",
    "İki farklı üyeyi ekleyip sayısını yaz.",
    `
CREATE TABLE Kart (No int UNIQUE, Sahip nvarchar(20));
INSERT INTO Kart VALUES (1, N'Ece');
INSERT INTO Kart VALUES (1, N'Can');
SELECT COUNT(*) FROM Kart;`,
    3,
    "2",
    [
      "INSERT INTO Kart VALUES (2, N'Can');",
      "INSERT INTO Kart VALUES (1, N'Ece');",
      "UPDATE Kart SET No = 2;",
    ],
    [
      "UNIQUE sütunda aynı numara ikinci kez yazılamaz.",
      "Kart tablosunun adı geçersizdir.",
      "Sahip sütunu UNIQUE olmalıdır.",
    ],
    "UNIQUE, veritabanının kendisinin koruduğu bir kuraldır; ikinci 1 numarası reddedilir.",
  ),
];
