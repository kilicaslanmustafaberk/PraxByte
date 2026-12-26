import { g, H, type OrtamVt } from "../turler.ts";

export const kutuphane: OrtamVt = {
  id: "kutuphane",
  ad: "Kütüphane",
  aciklama:
    "Yazarlar, kitaplar, üyeler ve ödünç kayıtları. Bir kitabın birden çok yazarı olabilir; ilişkiyi KitapYazar tablosu kurar.",
  dikkat:
    "İade edilmemiş kitaplar (IadeTarihi NULL), hiç ödünç almamış bir üye, hiç ödünç verilmemiş kitaplar ve iki yazarlı bir kitap var. Tarihler YYYY-AA-GG biçiminde metindir.",
  kurulum: `CREATE TABLE Yazar (YazarId INTEGER PRIMARY KEY, Ad TEXT NOT NULL);
CREATE TABLE Kitap (
  KitapId INTEGER PRIMARY KEY,
  Baslik TEXT NOT NULL,
  Tur TEXT NOT NULL,
  BasimYili INTEGER,
  Adet INTEGER NOT NULL DEFAULT 1 CHECK (Adet >= 0)
);
CREATE TABLE KitapYazar (
  KitapId INTEGER NOT NULL REFERENCES Kitap(KitapId),
  YazarId INTEGER NOT NULL REFERENCES Yazar(YazarId),
  PRIMARY KEY (KitapId, YazarId)
);
CREATE TABLE Uye (UyeId INTEGER PRIMARY KEY, Ad TEXT NOT NULL, Sehir TEXT, KayitTarihi TEXT NOT NULL);
CREATE TABLE Odunc (
  OduncId INTEGER PRIMARY KEY,
  KitapId INTEGER NOT NULL REFERENCES Kitap(KitapId),
  UyeId INTEGER NOT NULL REFERENCES Uye(UyeId),
  AlisTarihi TEXT NOT NULL,
  SonTarih TEXT NOT NULL,
  IadeTarihi TEXT
);
INSERT INTO Yazar VALUES (1, 'N. Ersoy'), (2, 'L. Tanır'), (3, 'K. Uysal'), (4, 'S. Boran');
INSERT INTO Kitap VALUES (1, 'Algoritmaların Dili', 'Bilgisayar', 2019, 3), (2, 'Veritabanı Atölyesi', 'Bilgisayar', 2021, 2),
  (3, 'Kıyıdaki Ev', 'Roman', 1998, 1), (4, 'Kısa Yolculuklar', 'Öykü', NULL, 2), (5, 'Devreler', 'Elektronik', 2015, 1),
  (6, 'Gece Treni', 'Roman', 2005, 4);
INSERT INTO KitapYazar VALUES (1, 1), (2, 1), (2, 2), (3, 3), (4, 3), (5, 2), (6, 4);
INSERT INTO Uye VALUES (1, 'Ada Yıldız', 'Ankara', '2025-01-10'), (2, 'Efe Kaya', 'İzmir', '2025-03-02'),
  (3, 'Deniz Aksoy', NULL, '2025-06-21'), (4, 'Mert Şen', 'Ankara', '2026-02-14'), (5, 'Selin Koç', 'Bursa', '2026-05-30');
INSERT INTO Odunc VALUES
  (1, 1, 1, '2026-01-05', '2026-01-20', '2026-01-18'), (2, 2, 1, '2026-02-01', '2026-02-16', '2026-02-25'),
  (3, 1, 2, '2026-02-10', '2026-02-25', NULL), (4, 3, 2, '2026-03-01', '2026-03-16', '2026-03-16'),
  (5, 2, 3, '2026-03-05', '2026-03-20', NULL), (6, 1, 4, '2026-04-02', '2026-04-17', '2026-04-10'),
  (7, 6, 1, '2026-04-12', '2026-04-27', NULL), (8, 2, 4, '2026-05-01', '2026-05-16', '2026-05-20');`,
  degisiklikler: [
    `INSERT INTO Kitap VALUES (9, 'Mantık', 'Bilgisayar', 2024, 1); INSERT INTO Uye VALUES (9, 'Ece Tunç', 'Ankara', '2025-12-31');
     INSERT INTO Odunc VALUES (20, 5, 9, '2026-05-02', '2026-05-17', NULL), (21, 1, 9, '2026-05-02', '2026-05-17', '2026-06-01'), (22, 6, 3, '2026-05-03', '2026-05-18', '2026-05-04');`,
    `UPDATE Odunc SET IadeTarihi = '2026-03-30' WHERE OduncId IN (3, 7); DELETE FROM Odunc WHERE UyeId = 4; UPDATE Kitap SET BasimYili = 2022 WHERE KitapId = 4;`,
  ],
  gorevler: [
    g(
      "kut-yeni",
      1,
      "t03-order-by",
      "Yeni basımlar",
      "2010 ve sonrasında basılan kitapların başlığını ve basım yılını, en yeniden eskiye sıralayarak getir.",
      "Azalan sıra için DESC kullanılır.",
      "SELECT Baslik, BasimYili FROM Kitap WHERE BasimYili >= 2010 ORDER BY BasimYili DESC;",
      "Basım yılı bilinmeyen kitap koşulu sağlamaz: NULL >= 2010 bilinmezdir. ORDER BY olmadan satır sırası güvence altında değildir.",
      { sirali: true },
    ),
    g(
      "kut-iade",
      1,
      "t02-is-null",
      "Dışarıdaki kitaplar",
      "İade edilmemiş ödünç kayıtlarının numarasını, kitap numarasını ve son tarihini getir.",
      "İade tarihi olmayan kayıtları ara.",
      "SELECT OduncId, KitapId, SonTarih FROM Odunc WHERE IadeTarihi IS NULL;",
      "İade tarihinin olmaması, kitabın hâlâ dışarıda olduğunu gösterir.",
    ),
    g(
      "kut-geciken",
      2,
      "t04-tarih-fonksiyonlari",
      "Geç iade edilenler",
      "Son tarihinden sonra iade edilen kayıtlar için üyenin adını, kitabın başlığını ve kaç gün geciktiğini getir.",
      "SQLite'ta iki tarih arasındaki gün sayısı julianday(a) - julianday(b) ile bulunur.",
      `SELECT u.Ad, k.Baslik, julianday(o.IadeTarihi) - julianday(o.SonTarih) AS Gecikme
FROM Odunc AS o
JOIN Uye AS u ON u.UyeId = o.UyeId
JOIN Kitap AS k ON k.KitapId = o.KitapId
WHERE o.IadeTarihi > o.SonTarih;`,
      "YYYY-AA-GG biçimindeki tarihler metin olarak da doğru sıralanır. SQL Server'da gün farkı DATEDIFF(day, SonTarih, IadeTarihi) ile bulunur.",
      { hedef: H.innerJoin },
    ),
    g(
      "kut-uye-sayi",
      2,
      "t06-left-join",
      "Üye başına ödünç",
      "Her üyenin adını ve bugüne kadar kaç kez kitap aldığını getir. Hiç almayanlar 0 görünsün.",
      "Sağ tablonun bir sütununu say; COUNT(*) eşi olmayan üye için 1 verir.",
      `SELECT u.Ad, COUNT(o.OduncId) AS Adet
FROM Uye AS u
LEFT JOIN Odunc AS o ON o.UyeId = u.UyeId
GROUP BY u.UyeId, u.Ad;`,
      "Eşi olmayan üye için birleştirme tek satır üretir ve ödünç sütunları NULL olur. COUNT(o.OduncId) bu satırı saymadığı için sonuç 0 çıkar.",
      { hedef: H.leftJoin },
    ),
    g(
      "kut-populer",
      2,
      "t05-having",
      "En az iki kez alınanlar",
      "En az iki kez ödünç alınmış kitapların başlığını ve kaç kez alındığını getir.",
      "Grup sayısına koşul WHERE ile değil HAVING ile yazılır.",
      `SELECT k.Baslik, COUNT(*) AS Adet
FROM Odunc AS o
JOIN Kitap AS k ON k.KitapId = o.KitapId
GROUP BY k.KitapId, k.Baslik
HAVING COUNT(*) >= 2;`,
      "WHERE gruplamadan önce satırları, HAVING gruplamadan sonra grupları süzer.",
      { hedef: H.having },
    ),
    g(
      "kut-raf",
      3,
      "t07-alt-sorgular",
      "Rafta kalan adet",
      "Her kitabın başlığını ve şu anda rafta kaç adet bulunduğunu getir. Raftaki adet, toplam adetten iade edilmemiş ödünçlerin çıkarılmasıyla bulunur.",
      "Dışarıdaki adedi kitap başına sayan bir alt sorgu yaz.",
      `SELECT k.Baslik, k.Adet - (
  SELECT COUNT(*) FROM Odunc AS o WHERE o.KitapId = k.KitapId AND o.IadeTarihi IS NULL
) AS Rafta
FROM Kitap AS k;`,
      "Alt sorgu her kitap için ayrı sayım yapar. Koşulu dış sorgunun WHERE bölümüne taşımak, dışarıda adedi olmayan kitapları listeden düşürürdü.",
    ),
  ],
};
