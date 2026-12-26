import { g, H, type OrtamVt } from "../turler.ts";

export const spor: OrtamVt = {
  id: "spor",
  ad: "Spor salonu",
  aciklama:
    "Üyeler, üyelik paketleri, antrenörler, grup dersleri ve derse katılımlar. Üyeler ile dersler arasında çoktan çoğa ilişki vardır.",
  dikkat:
    "Üyeliği bitmiş üyeler, antrenörü atanmamış bir ders, hiç derse gitmemiş üyeler ve aynı derse birden çok gün katılanlar var.",
  kurulum: `CREATE TABLE Paket (PaketId INTEGER PRIMARY KEY, Ad TEXT NOT NULL, AylikUcret DECIMAL(10,2) NOT NULL);
CREATE TABLE Uye (
  UyeId INTEGER PRIMARY KEY,
  Ad TEXT NOT NULL,
  DogumYili INTEGER,
  PaketId INTEGER NOT NULL REFERENCES Paket(PaketId),
  Baslangic TEXT NOT NULL,
  Bitis TEXT
);
CREATE TABLE Antrenor (AntrenorId INTEGER PRIMARY KEY, Ad TEXT NOT NULL, Uzmanlik TEXT NOT NULL);
CREATE TABLE GrupDersi (DersId INTEGER PRIMARY KEY, Ad TEXT NOT NULL, AntrenorId INTEGER REFERENCES Antrenor(AntrenorId), Kontenjan INTEGER NOT NULL);
CREATE TABLE Katilim (
  UyeId INTEGER NOT NULL REFERENCES Uye(UyeId),
  DersId INTEGER NOT NULL REFERENCES GrupDersi(DersId),
  Tarih TEXT NOT NULL,
  PRIMARY KEY (UyeId, DersId, Tarih)
);
INSERT INTO Paket VALUES (1, 'Temel', 900), (2, 'Artı', 1400), (3, 'Sınırsız', 2100);
INSERT INTO Uye VALUES (1, 'Ada Yıldız', 2001, 2, '2025-09-01', NULL), (2, 'Efe Kaya', 1998, 1, '2025-01-15', '2026-01-15'),
  (3, 'Deniz Aksoy', NULL, 3, '2026-02-01', NULL), (4, 'Mert Şen', 1990, 1, '2026-03-10', NULL), (5, 'Selin Koç', 1985, 2, '2024-06-01', '2025-06-01'),
  (6, 'Can Er', 2003, 1, '2026-04-01', NULL);
INSERT INTO Antrenor VALUES (1, 'Leyla', 'Yoga'), (2, 'Onur', 'Kuvvet');
INSERT INTO GrupDersi VALUES (1, 'Sabah yogası', 1, 3), (2, 'Kuvvet', 2, 2), (3, 'Bisiklet', NULL, 4), (4, 'Esneme', 1, 5);
INSERT INTO Katilim VALUES (1, 1, '2026-05-04'), (1, 1, '2026-05-11'), (1, 2, '2026-05-05'), (3, 1, '2026-05-04'),
  (3, 3, '2026-05-06'), (4, 2, '2026-05-05'), (4, 1, '2026-05-04'), (3, 2, '2026-05-12');`,
  degisiklikler: [
    `INSERT INTO Katilim VALUES (6, 3, '2026-05-06'), (6, 4, '2026-05-07'), (2, 1, '2026-05-11'), (4, 2, '2026-05-12'); UPDATE Uye SET Bitis = '2026-05-20' WHERE UyeId = 4;`,
    `DELETE FROM Katilim WHERE UyeId = 1; INSERT INTO Uye VALUES (9, 'Ece Tunç', 2005, 3, '2026-05-01', NULL); INSERT INTO GrupDersi VALUES (8, 'Pilates', 1, 1); UPDATE Paket SET AylikUcret = 1000 WHERE PaketId = 1;`,
  ],
  gorevler: [
    g(
      "spo-etkin",
      1,
      "t02-is-null",
      "Etkin üyeler",
      "Üyeliği bitmemiş (bitiş tarihi olmayan) üyelerin adını, ada göre sıralı getir.",
      "Bitiş tarihi olmayan satırlar IS NULL ile bulunur.",
      "SELECT Ad FROM Uye WHERE Bitis IS NULL ORDER BY Ad;",
      "SQLite metinleri varsayılan olarak karakter koduna göre sıralar; Türkçe alfabe sırası SQL Server'da harmanlama (collation) ayarıyla sağlanır.",
      { sirali: true },
    ),
    g(
      "spo-tekil",
      1,
      "t01-distinct",
      "Derse gelen üyeler",
      "En az bir grup dersine katılmış üyelerin numaralarını, her biri bir kez görünecek biçimde getir.",
      "Aynı üye birçok kez katılmış olabilir.",
      "SELECT DISTINCT UyeId FROM Katilim;",
      "DISTINCT, seçilen sütunların tümü aynı olan satırları teke indirir.",
      { hedef: H.distinct },
    ),
    g(
      "spo-gelir",
      2,
      "t05-group-by",
      "Pakete göre aylık gelir",
      "Bitiş tarihi olmayan üyeler için her paketin adını, üye sayısını ve aylık toplam gelirini getir. Etkin üyesi olmayan paket gelmese de olur.",
      "Her üye paketinin ücretini bir kez öder.",
      `SELECT p.Ad, COUNT(*) AS UyeSayisi, SUM(p.AylikUcret) AS Gelir
FROM Uye AS u
JOIN Paket AS p ON p.PaketId = u.PaketId
WHERE u.Bitis IS NULL
GROUP BY p.PaketId, p.Ad;`,
      "Birleştirme her üye için bir satır verir; bu satırlardaki ücretlerin toplamı gelirdir.",
    ),
    g(
      "spo-antrenor",
      2,
      "t06-left-join",
      "Dersler ve antrenörleri",
      "Bütün grup derslerinin adını ve antrenörünün adını getir. Antrenörü olmayan derste 'Atanmadı' yazsın.",
      "LEFT JOIN ile COALESCE birlikte kullanılır.",
      `SELECT d.Ad, COALESCE(a.Ad, 'Atanmadı') AS Antrenor
FROM GrupDersi AS d
LEFT JOIN Antrenor AS a ON a.AntrenorId = d.AntrenorId;`,
      "Birleştirme eşleşme bulamayınca a.Ad NULL olur ve COALESCE yerine açıklayıcı metni koyar.",
      { hedef: H.leftJoin },
    ),
    g(
      "spo-dolu",
      3,
      "t06-coklu-birlestirme",
      "Dolan oturumlar",
      "Kontenjanı dolan ders oturumlarını bul: dersin adı, tarih ve katılan sayısı. Oturum, aynı dersin aynı gündeki katılımlarıdır.",
      "Katılımları derse ve tarihe göre grupla, sayıyı kontenjanla karşılaştır.",
      `SELECT d.Ad, k.Tarih, COUNT(*) AS Katilan
FROM Katilim AS k
JOIN GrupDersi AS d ON d.DersId = k.DersId
GROUP BY d.DersId, d.Ad, k.Tarih, d.Kontenjan
HAVING COUNT(*) >= d.Kontenjan;`,
      "Yalnız derse göre gruplamak farklı günleri birbirine karıştırırdı. Grup, ders ile tarihin birlikte oluşturduğu çifttir.",
      { hedef: H.having },
    ),
    g(
      "spo-her-ders",
      3,
      "t07-exists-ve-not-exists",
      "Antrenörün bütün dersleri",
      "Leyla'nın verdiği derslerin tümüne en az bir kez katılmış üyelerin numarasını ve adını getir.",
      "“Tümüne katılmış” sorusunu “katılmadığı ders yok” diye çevir.",
      `SELECT u.UyeId, u.Ad FROM Uye AS u
WHERE NOT EXISTS (
  SELECT 1 FROM GrupDersi AS d
  JOIN Antrenor AS a ON a.AntrenorId = d.AntrenorId
  WHERE a.Ad = 'Leyla' AND NOT EXISTS (
    SELECT 1 FROM Katilim AS k WHERE k.UyeId = u.UyeId AND k.DersId = d.DersId
  )
);`,
      "SQL'de “her biri için” kalıbı yoktur; çift olumsuzlama aynı anlamı verir. Bu veride koşulu sağlayan üye bulunmayabilir, boş sonuç da doğru bir cevaptır.",
      {
        hedef: H.exists,
        degisiklik:
          "INSERT INTO Katilim VALUES (3, 4, '2026-05-20'), (6, 1, '2026-05-18'), (6, 4, '2026-05-20');",
      },
    ),
  ],
};
