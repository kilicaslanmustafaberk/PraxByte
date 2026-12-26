import { g, H, type OrtamVt } from "../turler.ts";

export const servis: OrtamVt = {
  id: "servis",
  ad: "Teknik servis",
  aciklama:
    "Müşteriler, cihazlar, servis kayıtları, teknisyenler ve kullanılan parçalar. Bir servis kaydında birden çok parça kullanılabilir.",
  dikkat:
    "Teknisyeni atanmamış kayıtlar, tamamlanmamış işler, parça kullanılmayan onarımlar, birden çok kez gelen bir cihaz ve garantisi bilinmeyen cihazlar var.",
  kurulum: `CREATE TABLE Musteri (MusteriId INTEGER PRIMARY KEY, Ad TEXT NOT NULL);
CREATE TABLE Cihaz (
  CihazId INTEGER PRIMARY KEY,
  MusteriId INTEGER NOT NULL REFERENCES Musteri(MusteriId),
  Tur TEXT NOT NULL,
  Marka TEXT NOT NULL,
  GarantiBitis TEXT
);
CREATE TABLE Teknisyen (TeknisyenId INTEGER PRIMARY KEY, Ad TEXT NOT NULL);
CREATE TABLE ServisKaydi (
  KayitId INTEGER PRIMARY KEY,
  CihazId INTEGER NOT NULL REFERENCES Cihaz(CihazId),
  TeknisyenId INTEGER REFERENCES Teknisyen(TeknisyenId),
  Gelis TEXT NOT NULL,
  Teslim TEXT,
  Iscilik DECIMAL(10,2) NOT NULL DEFAULT 0
);
CREATE TABLE Parca (ParcaId INTEGER PRIMARY KEY, Ad TEXT NOT NULL, Fiyat DECIMAL(10,2) NOT NULL, Stok INTEGER NOT NULL CHECK (Stok >= 0));
CREATE TABLE KullanilanParca (
  KayitId INTEGER NOT NULL REFERENCES ServisKaydi(KayitId),
  ParcaId INTEGER NOT NULL REFERENCES Parca(ParcaId),
  Adet INTEGER NOT NULL CHECK (Adet > 0),
  PRIMARY KEY (KayitId, ParcaId)
);
INSERT INTO Musteri VALUES (1, 'Ada Yıldız'), (2, 'Efe Kaya'), (3, 'Deniz Aksoy'), (4, 'Selin Koç');
INSERT INTO Cihaz VALUES (1, 1, 'Dizüstü', 'Norda', '2027-01-01'), (2, 1, 'Telefon', 'Lumi', '2025-12-31'), (3, 2, 'Yazıcı', 'Norda', NULL),
  (4, 3, 'Telefon', 'Ferro', '2026-03-15'), (5, 4, 'Tablet', 'Lumi', NULL);
INSERT INTO Teknisyen VALUES (1, 'Burak'), (2, 'İpek'), (3, 'Tolga');
INSERT INTO ServisKaydi VALUES (1, 1, 1, '2026-02-01', '2026-02-05', 400), (2, 2, 2, '2026-02-10', '2026-02-12', 350),
  (3, 3, 1, '2026-03-01', NULL, 300), (4, 4, 2, '2026-03-10', '2026-03-11', 0), (5, 1, 1, '2026-04-20', '2026-04-21', 250), (6, 4, NULL, '2026-05-02', NULL, 0);
INSERT INTO Parca VALUES (1, 'Batarya', 900, 4), (2, 'Ekran', 2400, 1), (3, 'Vida seti', 35, 40), (4, 'Şarj soketi', 180, 0);
INSERT INTO KullanilanParca VALUES (1, 1, 1), (1, 3, 1), (2, 2, 1), (2, 3, 2), (3, 3, 1);`,
  degisiklikler: [
    `INSERT INTO ServisKaydi VALUES (30, 5, 3, '2026-05-05', '2026-05-15', 500), (31, 2, 1, '2026-05-06', NULL, 100); INSERT INTO KullanilanParca VALUES (30, 1, 2), (31, 2, 1), (5, 3, 4); UPDATE Parca SET Stok = 3 WHERE ParcaId = 4;`,
    `UPDATE ServisKaydi SET TeknisyenId = 3, Teslim = '2026-05-30' WHERE KayitId = 6; DELETE FROM KullanilanParca WHERE KayitId = 2; UPDATE Cihaz SET GarantiBitis = '2026-12-31' WHERE CihazId IN (3, 4); UPDATE Parca SET Fiyat = 1000 WHERE ParcaId = 1;`,
  ],
  gorevler: [
    g(
      "ser-acik",
      1,
      "t02-is-null",
      "Süren işler",
      "Henüz teslim edilmemiş servis kayıtlarının numarasını ve geliş tarihini, en eskiden yeniye getir.",
      "Teslim tarihi NULL olan kayıtlar süren işlerdir.",
      "SELECT KayitId, Gelis FROM ServisKaydi WHERE Teslim IS NULL ORDER BY Gelis;",
      "En çok bekleyen iş en üstte görünür; NULL yalnız IS NULL ile sınanır.",
      { sirali: true },
    ),
    g(
      "ser-garanti",
      2,
      "t04-coalesce-ve-case",
      "Garanti durumu",
      "Her servis kaydının numarasını ve cihazın geliş günündeki garanti durumunu getir: 'Garantili', 'Garantisiz' ya da garanti bitişi bilinmiyorsa 'Bilinmiyor'.",
      "CASE koşulları yukarıdan aşağıya sınanır. Garanti, bitiş gününü de kapsar.",
      `SELECT s.KayitId,
  CASE
    WHEN c.GarantiBitis IS NULL THEN 'Bilinmiyor'
    WHEN c.GarantiBitis >= s.Gelis THEN 'Garantili'
    ELSE 'Garantisiz'
  END AS Garanti
FROM ServisKaydi AS s
JOIN Cihaz AS c ON c.CihazId = s.CihazId;`,
      "NULL ile karşılaştırma bilinmez sonuç verir ve ELSE dalına düşer. Bilinmeyen garantiyi garantisiz saymamak için önce NULL sınanır.",
      { hedef: { ad: "CASE", desen: /\bCASE\b/i } },
    ),
    g(
      "ser-ucret",
      3,
      "t06-cogalan-satir-hatasi",
      "Servis ücreti",
      "Bütün servis kayıtlarının numarasını ve toplam ücretini getir. Ücret, işçilik ile kullanılan parçaların tutarının toplamıdır. Parça kullanılmamışsa yalnız işçilik sayılır.",
      "Parça satırlarıyla birleştirince işçilik birden çok kez görünür; onu toplama katma.",
      `SELECT s.KayitId, s.Iscilik + COALESCE(SUM(k.Adet * p.Fiyat), 0) AS Ucret
FROM ServisKaydi AS s
LEFT JOIN KullanilanParca AS k ON k.KayitId = s.KayitId
LEFT JOIN Parca AS p ON p.ParcaId = k.ParcaId
GROUP BY s.KayitId, s.Iscilik;`,
      "SUM(s.Iscilik + ...) yazılsaydı, iki parçalı kayıtta işçilik iki kez toplanırdı. İşçilik grubun sabit bir değeri olduğu için SUM dışında kalır.",
      { hedef: H.leftJoin },
    ),
    g(
      "ser-tekrar",
      2,
      "t05-having",
      "Yeniden gelen cihazlar",
      "Birden çok kez servise gelen cihazların numarasını, markasını ve geliş sayısını getir.",
      "Cihaza göre grupla, sonra grupları süz.",
      `SELECT c.CihazId, c.Marka, COUNT(*) AS Gelis
FROM ServisKaydi AS s
JOIN Cihaz AS c ON c.CihazId = s.CihazId
GROUP BY c.CihazId, c.Marka
HAVING COUNT(*) > 1;`,
      "Koşul, satırlara değil gruptaki satır sayısına bakar.",
      { hedef: H.having },
    ),
    g(
      "ser-teknisyen",
      2,
      "t05-ozet-fonksiyonlarinda-null",
      "Teknisyen başarımı",
      "Her teknisyenin adını, tamamladığı iş sayısını ve tamamladığı işlerin ortalama gün süresini getir. Hiç iş tamamlamayan teknisyende sayı 0, ortalama NULL olsun.",
      "AVG, teslim tarihi olmayan satırları kendiliğinden atlar.",
      `SELECT t.Ad, COUNT(s.Teslim) AS Tamamlanan,
  AVG(julianday(s.Teslim) - julianday(s.Gelis)) AS OrtalamaGun
FROM Teknisyen AS t
LEFT JOIN ServisKaydi AS s ON s.TeknisyenId = t.TeknisyenId
GROUP BY t.TeknisyenId, t.Ad;`,
      "COUNT(s.Teslim) yalnız teslim edilmiş işleri sayar. Süren işin farkı NULL olduğu için ortalamaya girmez.",
      { hedef: H.leftJoin },
    ),
    g(
      "ser-stok",
      3,
      "t11-begin-commit-ve-rollback",
      "Parça kullanımı",
      "5 numaralı servis kaydına 1 adet Batarya (parça 1) ekle ve parçanın stokunu 1 azalt. İki değişiklik tek işlem olsun.",
      "BEGIN, INSERT, UPDATE, COMMIT.",
      `BEGIN;
INSERT INTO KullanilanParca (KayitId, ParcaId, Adet) VALUES (5, 1, 1);
UPDATE Parca SET Stok = Stok - 1 WHERE ParcaId = 1;
COMMIT;`,
      "Stok = 3 yazmak bugün doğru sonucu verir ama stok değişmişse yanlış olur. Stok = Stok - 1, değer ne olursa olsun doğru çalışır.",
      {
        kontrol:
          "SELECT 'P' AS Tur, ParcaId AS A, Stok AS B, 0 AS C FROM Parca UNION ALL SELECT 'K', KayitId, ParcaId, Adet FROM KullanilanParca",
        hedef: {
          ad: "BEGIN ve COMMIT",
          desen: /\bBEGIN\b[\s\S]*\b(COMMIT|END)\b/i,
        },
        degisiklik: "UPDATE Parca SET Stok = 9 WHERE ParcaId = 1;",
      },
    ),
  ],
};
