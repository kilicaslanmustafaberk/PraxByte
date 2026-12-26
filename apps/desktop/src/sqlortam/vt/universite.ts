import { g, H, type OrtamVt } from "../turler.ts";

export const universite: OrtamVt = {
  id: "universite",
  ad: "Üniversite",
  aciklama:
    "Bölümler, öğrenciler, dersler ve ders kayıtları. Bir öğrenci birçok ders, bir ders birçok öğrenci alır; bu ilişkiyi Kayit tablosu kurar.",
  dikkat:
    "Notu girilmemiş kayıtlar (NULL), bölümü henüz belli olmayan bir öğrenci, aynı adı taşıyan iki öğrenci, öğrencisi olmayan bir bölüm ve kimsenin almadığı bir ders var.",
  kurulum: `CREATE TABLE Bolum (
  BolumId INTEGER PRIMARY KEY,
  Ad TEXT NOT NULL UNIQUE
);
CREATE TABLE Ogrenci (
  OgrenciId INTEGER PRIMARY KEY,
  Ad TEXT NOT NULL,
  Soyad TEXT NOT NULL,
  BolumId INTEGER REFERENCES Bolum(BolumId),
  GirisYili INTEGER NOT NULL
);
CREATE TABLE Ders (
  DersKodu TEXT PRIMARY KEY,
  Ad TEXT NOT NULL,
  Kredi INTEGER NOT NULL CHECK (Kredi > 0)
);
CREATE TABLE Kayit (
  OgrenciId INTEGER NOT NULL REFERENCES Ogrenci(OgrenciId),
  DersKodu TEXT NOT NULL REFERENCES Ders(DersKodu),
  Puan INTEGER CHECK (Puan BETWEEN 0 AND 100),
  PRIMARY KEY (OgrenciId, DersKodu)
);
INSERT INTO Bolum VALUES (1, 'Bilgisayar'), (2, 'Elektrik'), (3, 'Makine'), (4, 'Endüstri');
INSERT INTO Ogrenci VALUES
  (101, 'Ada', 'Yıldız', 1, 2023), (102, 'Efe', 'Kaya', 1, 2024), (103, 'Deniz', 'Aksoy', 2, 2023),
  (104, 'Mert', 'Kaya', 2, 2025), (105, 'Ada', 'Demir', 3, 2024), (106, 'Selin', 'Arslan', NULL, 2025),
  (107, 'Can', 'Öztürk', 1, 2023), (108, 'Zeynep', 'Şahin', 3, 2025);
INSERT INTO Ders VALUES ('BIL101', 'Programlamaya Giriş', 5), ('BIL204', 'Veritabanı', 4),
  ('ELK110', 'Devre Analizi', 5), ('MAT101', 'Matematik 1', 6), ('MAK220', 'Isı Aktarımı', 3);
INSERT INTO Kayit VALUES
  (101, 'BIL101', 92), (101, 'BIL204', 85), (101, 'MAT101', 74), (102, 'BIL101', 48), (102, 'MAT101', NULL),
  (103, 'ELK110', 67), (103, 'MAT101', 58), (104, 'ELK110', NULL), (105, 'MAT101', 81), (107, 'BIL101', 70),
  (107, 'BIL204', 35), (108, 'MAT101', 45);`,
  degisiklikler: [
    `INSERT INTO Ogrenci VALUES (120, 'Bora', 'Acar', 2, 2023), (121, 'Ece', 'Tunç', NULL, 2024);
     INSERT INTO Kayit VALUES (120, 'BIL204', 90), (120, 'MAT101', 20), (121, 'BIL101', NULL), (104, 'BIL101', 88);
     UPDATE Kayit SET Puan = 30 WHERE OgrenciId = 101 AND DersKodu = 'BIL204';`,
    `DELETE FROM Kayit WHERE OgrenciId IN (102, 105); UPDATE Kayit SET Puan = 99 WHERE OgrenciId = 108;
     INSERT INTO Kayit VALUES (106, 'MAK220', 60); UPDATE Ogrenci SET GirisYili = 2022 WHERE OgrenciId = 107;`,
  ],
  gorevler: [
    g(
      "uni-2023",
      1,
      "t02-where",
      "2023 girişliler",
      "2023 yılında giren öğrencilerin adını ve soyadını getir.",
      "Koşul WHERE bölümüne yazılır. GirisYili bir sayıdır, tırnak gerekmez.",
      "SELECT Ad, Soyad FROM Ogrenci WHERE GirisYili = 2023;",
      "WHERE her satırı tek tek sınar; koşulu sağlayan satırlardan yalnız istenen iki sütun alınır.",
    ),
    g(
      "uni-notsuz",
      1,
      "t02-is-null",
      "Notu girilmemiş kayıtlar",
      "Puanı henüz girilmemiş kayıtların öğrenci numarasını ve ders kodunu getir.",
      "NULL bilinmeyen değerdir; = ile sınanmaz.",
      "SELECT OgrenciId, DersKodu FROM Kayit WHERE Puan IS NULL;",
      "Puan = NULL koşulu hiçbir satır için doğru olmaz, çünkü bilinmeyen bir değerle karşılaştırmanın sonucu da bilinmez. IS NULL bu soruyu doğrudan sorar.",
    ),
    g(
      "uni-bolum-adi",
      2,
      "t06-left-join",
      "Bölümüyle bütün öğrenciler",
      "Bütün öğrencilerin adını, soyadını ve bölüm adını getir. Bölümü belli olmayan öğrenci de listede kalsın.",
      "Eşi olmayan satırı da tutan birleştirme türünü düşün.",
      `SELECT o.Ad, o.Soyad, b.Ad AS Bolum
FROM Ogrenci AS o
LEFT JOIN Bolum AS b ON b.BolumId = o.BolumId;`,
      "INNER JOIN, bölümü NULL olan öğrenciyi düşürürdü. LEFT JOIN soldaki her öğrenciyi tutar, eşi yoksa bölüm adını NULL yapar.",
      { hedef: H.leftJoin },
    ),
    g(
      "uni-ortalama",
      2,
      "t05-ozet-fonksiyonlarinda-null",
      "Ders ortalamaları",
      "Her ders kodu için girilmiş puan sayısını ve puan ortalamasını getir. Yalnız kayıt bulunan dersler yeter.",
      "COUNT(sütun) NULL değerleri saymaz, COUNT(*) sayar.",
      "SELECT DersKodu, COUNT(Puan) AS PuanSayisi, AVG(Puan) AS Ortalama FROM Kayit GROUP BY DersKodu;",
      "AVG ve COUNT(Puan) girilmemiş puanları atlar. COUNT(*) yazılsaydı notu olmayan kayıtlar da sayılırdı.",
    ),
    g(
      "uni-ders-almayan",
      2,
      "t07-exists-ve-not-exists",
      "Hiç ders almayan öğrenciler",
      "Hiç ders kaydı olmayan öğrencilerin numarasını ve adını getir.",
      "“Karşılığı yok” sorusu NOT EXISTS ile doğrudan yazılabilir.",
      `SELECT o.OgrenciId, o.Ad
FROM Ogrenci AS o
WHERE NOT EXISTS (SELECT 1 FROM Kayit AS k WHERE k.OgrenciId = o.OgrenciId);`,
      "Alt sorgu her öğrenci için kayıt arar; hiç bulunmazsa öğrenci sonuca girer. LEFT JOIN ile IS NULL de aynı sonucu verir.",
      { hedef: H.exists },
    ),
    g(
      "uni-bolum-birincisi",
      3,
      "t08-row-number-ve-rank",
      "Her bölümün en başarılısı",
      "Her bölümde puan ortalaması en yüksek öğrenciyi bul. Bölüm adını, öğrenci numarasını ve ortalamasını getir. Eşitlik varsa eşit olanların hepsi gelsin.",
      "Önce öğrenci ortalamalarını bir CTE içinde hesapla, sonra bölüm içinde sırala.",
      `WITH Ort AS (
  SELECT o.OgrenciId, o.BolumId, AVG(k.Puan) AS Ortalama
  FROM Ogrenci AS o
  JOIN Kayit AS k ON k.OgrenciId = o.OgrenciId
  WHERE k.Puan IS NOT NULL
  GROUP BY o.OgrenciId, o.BolumId
), Sirali AS (
  SELECT *, RANK() OVER (PARTITION BY BolumId ORDER BY Ortalama DESC) AS Sira FROM Ort
)
SELECT b.Ad, s.OgrenciId, s.Ortalama
FROM Sirali AS s
JOIN Bolum AS b ON b.BolumId = s.BolumId
WHERE s.Sira = 1;`,
      "RANK eşit değerlere aynı sırayı verdiği için eşit birinciler birlikte gelir. ROW_NUMBER kullanılsaydı eşitlerden yalnız biri kalırdı.",
      { hedef: H.pencere },
    ),
  ],
};
