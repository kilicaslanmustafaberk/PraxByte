import { g, H, type OrtamVt } from "../turler.ts";

export const restoran: OrtamVt = {
  id: "restoran",
  ad: "Restoran",
  aciklama:
    "Masalar, menü, adisyonlar ve adisyon kalemleri. Bir adisyon açılır, kalemler eklenir ve ödeme alınınca kapanır.",
  dikkat:
    "Kapanmamış adisyonlar (Kapanis NULL), menüden kaldırılmış bir yemek, hiç satılmamış bir yemek, kalemi olmayan bir adisyon ve boş bir masa var.",
  kurulum: `CREATE TABLE Masa (MasaNo INTEGER PRIMARY KEY, Kisi INTEGER NOT NULL);
CREATE TABLE Menu (
  UrunId INTEGER PRIMARY KEY,
  Ad TEXT NOT NULL,
  Grup TEXT NOT NULL,
  Fiyat DECIMAL(10,2) NOT NULL,
  Satista INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE Adisyon (
  AdisyonId INTEGER PRIMARY KEY,
  MasaNo INTEGER NOT NULL REFERENCES Masa(MasaNo),
  Acilis TEXT NOT NULL,
  Kapanis TEXT,
  OdemeTuru TEXT CHECK (OdemeTuru IN ('Nakit', 'Kart'))
);
CREATE TABLE Kalem (
  KalemId INTEGER PRIMARY KEY,
  AdisyonId INTEGER NOT NULL REFERENCES Adisyon(AdisyonId),
  UrunId INTEGER NOT NULL REFERENCES Menu(UrunId),
  Adet INTEGER NOT NULL DEFAULT 1
);
INSERT INTO Masa VALUES (1, 2), (2, 4), (3, 4), (4, 6);
INSERT INTO Menu VALUES (1, 'Mercimek çorbası', 'Çorba', 95, 1), (2, 'Izgara köfte', 'Ana yemek', 320, 1), (3, 'Sebzeli makarna', 'Ana yemek', 240, 1),
  (4, 'Sütlaç', 'Tatlı', 130, 1), (5, 'Ayran', 'İçecek', 45, 1), (6, 'Çay', 'İçecek', 25, 1), (7, 'Balık', 'Ana yemek', 480, 0);
INSERT INTO Adisyon VALUES (1, 1, '2026-05-02 12:10', '2026-05-02 13:00', 'Kart'), (2, 2, '2026-05-02 12:40', '2026-05-02 14:05', 'Nakit'),
  (3, 1, '2026-05-02 19:20', '2026-05-02 21:00', 'Kart'), (4, 3, '2026-05-03 13:00', NULL, NULL), (5, 2, '2026-05-03 13:15', NULL, NULL);
INSERT INTO Kalem VALUES (1, 1, 1, 2), (2, 1, 2, 1), (3, 1, 5, 2), (4, 2, 2, 3), (5, 2, 4, 2), (6, 2, 6, 4), (7, 3, 3, 1), (8, 3, 5, 1),
  (9, 3, 6, 2), (10, 4, 1, 4), (11, 1, 6, 1);`,
  degisiklikler: [
    `INSERT INTO Kalem VALUES (30, 5, 7, 1), (31, 5, 5, 6), (32, 3, 1, 1); UPDATE Menu SET Fiyat = 60 WHERE UrunId = 5; UPDATE Adisyon SET Kapanis = '2026-05-03 14:00', OdemeTuru = 'Kart' WHERE AdisyonId = 4;`,
    `INSERT INTO Adisyon VALUES (9, 4, '2026-05-02 20:00', '2026-05-02 22:00', 'Nakit'); INSERT INTO Kalem VALUES (40, 9, 7, 2), (41, 9, 3, 2); DELETE FROM Kalem WHERE UrunId = 6;`,
  ],
  gorevler: [
    g(
      "res-menu",
      1,
      "t03-order-by",
      "Satıştaki menü",
      "Satışta olan ürünlerin grubunu, adını ve fiyatını getir. Önce gruba, aynı grup içinde fiyata göre ucuzdan pahalıya sırala.",
      "ORDER BY birden çok sütun alabilir.",
      "SELECT Grup, Ad, Fiyat FROM Menu WHERE Satista = 1 ORDER BY Grup, Fiyat;",
      "İkinci sütun yalnız ilk sütunu eşit olan satırların sırasını belirler. SQLite metinleri karakter koduna göre sıralar, bu yüzden Ç ve İ harfleri sona düşer.",
      { sirali: true },
    ),
    g(
      "res-hesap",
      2,
      "t06-coklu-birlestirme",
      "Adisyon hesabı",
      "Bütün adisyonların numarasını ve toplam hesabını getir. Kalemi olmayan adisyonun hesabı 0 olsun.",
      "Adisyon tablosundan başla ve iki kez LEFT JOIN kullan.",
      `SELECT a.AdisyonId, COALESCE(SUM(k.Adet * m.Fiyat), 0) AS Hesap
FROM Adisyon AS a
LEFT JOIN Kalem AS k ON k.AdisyonId = a.AdisyonId
LEFT JOIN Menu AS m ON m.UrunId = k.UrunId
GROUP BY a.AdisyonId;`,
      "İkinci birleştirme INNER JOIN olsaydı kalemi olmayan adisyon yine düşerdi. Zincirdeki LEFT JOIN sonuna kadar sürmelidir.",
      { hedef: H.leftJoin },
    ),
    g(
      "res-satilmayan",
      2,
      "t07-exists-ve-not-exists",
      "Hiç satılmayanlar",
      "Hiçbir adisyonda yer almayan menü ürünlerinin adını getir.",
      "NOT EXISTS ya da LEFT JOIN ile IS NULL kullanılabilir.",
      "SELECT m.Ad FROM Menu AS m WHERE NOT EXISTS (SELECT 1 FROM Kalem AS k WHERE k.UrunId = m.UrunId);",
      "Ürünün satışta olmaması ile hiç satılmamış olması farklı bilgilerdir; ikincisi kalemlerden anlaşılır.",
      { hedef: H.exists },
    ),
    g(
      "res-odeme",
      2,
      "t04-coalesce-ve-case",
      "Ödeme türüne göre sayım",
      "Tek satırda üç sayı getir: kartla ödenen, nakit ödenen ve henüz açık olan adisyon sayısı.",
      "SUM(CASE WHEN koşul THEN 1 ELSE 0 END) koşula uyan satırları sayar.",
      `SELECT SUM(CASE WHEN OdemeTuru = 'Kart' THEN 1 ELSE 0 END) AS Kart,
  SUM(CASE WHEN OdemeTuru = 'Nakit' THEN 1 ELSE 0 END) AS Nakit,
  SUM(CASE WHEN Kapanis IS NULL THEN 1 ELSE 0 END) AS Acik
FROM Adisyon;`,
      "GROUP BY sonucu alt alta verirdi. Koşullu toplama, farklı koşulları aynı satırda yan yana sayar.",
      { hedef: { ad: "CASE", desen: /\bCASE\b/i } },
    ),
    g(
      "res-sure",
      2,
      "t04-tarih-fonksiyonlari",
      "Masada kalma süresi",
      "Kapanmış adisyonların numarasını ve kaç dakika açık kaldığını tam sayı olarak getir.",
      "Gün farkını 24 ve 60 ile çarp, sonra ROUND ile yuvarla.",
      `SELECT AdisyonId, CAST(ROUND((julianday(Kapanis) - julianday(Acilis)) * 24 * 60) AS INTEGER) AS Dakika
FROM Adisyon WHERE Kapanis IS NOT NULL;`,
      "julianday sonucu ondalıklı gündür; küçük yuvarlama farkı kalabilir, bu yüzden CAST'ten önce ROUND gerekir. SQL Server'da DATEDIFF(minute, Acilis, Kapanis) kullanılır.",
    ),
    g(
      "res-grup-birinci",
      3,
      "t08-row-number-ve-rank",
      "Grubunun en çok satanı",
      "Her menü grubunda toplam satış adedi en yüksek ürünün grubunu, adını ve adedini getir. Eşitlikte eşit olanların hepsi gelsin. Hiç satışı olmayan ürün değerlendirilmez.",
      "Önce ürün başına toplam adedi bul, sonra grup içinde RANK uygula.",
      `WITH Satis AS (
  SELECT m.Grup, m.Ad, SUM(k.Adet) AS Adet
  FROM Kalem AS k JOIN Menu AS m ON m.UrunId = k.UrunId
  GROUP BY m.UrunId, m.Grup, m.Ad
), S AS (
  SELECT *, RANK() OVER (PARTITION BY Grup ORDER BY Adet DESC) AS Sira FROM Satis
)
SELECT Grup, Ad, Adet FROM S WHERE Sira = 1;`,
      "Sıralama, toplamlar bulunduktan sonra yapılabilir. İki CTE bu iki adımı ayrı ve okunur tutar.",
      { hedef: H.pencere },
    ),
  ],
};
