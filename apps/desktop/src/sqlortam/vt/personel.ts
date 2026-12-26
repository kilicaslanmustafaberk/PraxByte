import { g, H, type OrtamVt } from "../turler.ts";

export const personel: OrtamVt = {
  id: "personel",
  ad: "Personel ve maaş",
  aciklama:
    "Departmanlar, çalışanlar ve maaş ödemeleri. Her çalışanın yöneticisi yine Calisan tablosundadır; tablo kendisine bağlanır.",
  dikkat:
    "En üstteki yöneticinin yöneticisi yoktur (NULL), bir departmanın çalışanı yoktur, primi olmayan ödemeler ve eşit maaşlar vardır.",
  kurulum: `CREATE TABLE Departman (DepartmanId INTEGER PRIMARY KEY, Ad TEXT NOT NULL UNIQUE);
CREATE TABLE Calisan (
  CalisanId INTEGER PRIMARY KEY,
  Ad TEXT NOT NULL,
  DepartmanId INTEGER REFERENCES Departman(DepartmanId),
  YoneticiId INTEGER REFERENCES Calisan(CalisanId),
  Maas DECIMAL(10,2) NOT NULL CHECK (Maas > 0),
  IseGiris TEXT NOT NULL
);
CREATE TABLE Odeme (
  OdemeId INTEGER PRIMARY KEY,
  CalisanId INTEGER NOT NULL REFERENCES Calisan(CalisanId),
  Donem TEXT NOT NULL,
  Tutar DECIMAL(10,2) NOT NULL,
  Prim DECIMAL(10,2),
  UNIQUE (CalisanId, Donem)
);
INSERT INTO Departman VALUES (1, 'Yönetim'), (2, 'Yazılım'), (3, 'Satış'), (4, 'Arşiv');
INSERT INTO Calisan VALUES (1, 'Nil', 1, NULL, 120000, '2018-02-01'), (2, 'Kerem', 2, 1, 95000, '2019-06-15'),
  (3, 'Ada', 2, 2, 72000, '2021-09-01'), (4, 'Efe', 2, 2, 72000, '2022-03-10'), (5, 'Sude', 3, 1, 68000, '2020-01-20'),
  (6, 'Mert', 3, 5, 51000, '2023-11-05'), (7, 'Ada', 3, 5, 54000, '2024-04-22'), (8, 'Ozan', 2, 3, 98000, '2025-08-18');
INSERT INTO Odeme VALUES (1, 1, '2026-01', 120000, 10000), (2, 2, '2026-01', 95000, NULL), (3, 3, '2026-01', 72000, 4000), (4, 5, '2026-01', 68000, 6500),
  (5, 1, '2026-02', 120000, NULL), (6, 2, '2026-02', 95000, 8000), (7, 3, '2026-02', 72000, NULL), (8, 6, '2026-02', 51000, 1500);`,
  degisiklikler: [
    `INSERT INTO Calisan VALUES (20, 'Can', 4, 1, 60000, '2026-01-05'), (21, 'Ece', 2, 8, 99000, '2026-02-01'); INSERT INTO Odeme VALUES (30, 7, '2026-01', 54000, 2500), (31, 5, '2026-02', 68000, NULL);`,
    `UPDATE Calisan SET Maas = 90000 WHERE CalisanId IN (5, 6); UPDATE Calisan SET DepartmanId = NULL WHERE CalisanId = 4; DELETE FROM Odeme WHERE OdemeId = 4;`,
  ],
  gorevler: [
    g(
      "per-yil",
      1,
      "t02-like",
      "2020 yılında girenler",
      "2020 yılında işe giren çalışanların adını ve işe giriş tarihini getir.",
      "Tarih metni 2020- ile başlar.",
      "SELECT Ad, IseGiris FROM Calisan WHERE IseGiris LIKE '2020-%';",
      "Tarih aralığıyla yazmak da doğrudur: IseGiris >= '2020-01-01' AND IseGiris < '2021-01-01'. Bu yazım, sütunda dizin varsa onu daha kolay kullanır.",
      {
        degisiklik:
          "UPDATE Calisan SET IseGiris = '2020-12-31' WHERE CalisanId = 6;",
      },
    ),
    g(
      "per-yonetici",
      2,
      "t06-self-join",
      "Çalışan ve yöneticisi",
      "Bütün çalışanların numarasını, adını ve yöneticisinin adını getir. Yöneticisi olmayan da listede kalsın.",
      "Calisan tablosunu kendisiyle birleştir; takma ad şart.",
      `SELECT c.CalisanId, c.Ad, y.Ad AS Yonetici
FROM Calisan AS c
LEFT JOIN Calisan AS y ON y.CalisanId = c.YoneticiId;`,
      "c çalışan, y yönetici rolündedir. INNER JOIN yazılsaydı en üstteki yönetici listeden düşerdi.",
      { hedef: H.leftJoin },
    ),
    g(
      "per-yoneticiden-fazla",
      2,
      "t06-self-join",
      "Yöneticisinden çok kazananlar",
      "Maaşı yöneticisinin maaşından yüksek olan çalışanların adını ve maaşını getir.",
      "İki rolün maaşlarını karşılaştır.",
      `SELECT c.Ad, c.Maas
FROM Calisan AS c
JOIN Calisan AS y ON y.CalisanId = c.YoneticiId
WHERE c.Maas > y.Maas;`,
      "Yöneticisi olmayan çalışan için karşılaştırılacak maaş yoktur; INNER JOIN burada doğru seçimdir.",
    ),
    g(
      "per-ikinci",
      3,
      "t08-row-number-ve-rank",
      "İkinci en yüksek maaş",
      "Her departmandaki ikinci en yüksek maaşı alan çalışanların departman numarasını, adını ve maaşını getir. Aynı maaşı alanlar aynı sırada sayılsın.",
      "DENSE_RANK eşit değerlere aynı sırayı verir ve sıra atlamaz.",
      `WITH S AS (
  SELECT DepartmanId, Ad, Maas, DENSE_RANK() OVER (PARTITION BY DepartmanId ORDER BY Maas DESC) AS Sira
  FROM Calisan WHERE DepartmanId IS NOT NULL
)
SELECT DepartmanId, Ad, Maas FROM S WHERE Sira = 2;`,
      "RANK, iki kişi birinciyse sonraki sırayı 3 yapar ve ikinci sıra boş kalır. DENSE_RANK sıraları ardışık verir.",
      {
        hedef: H.pencere,
        degisiklik: "UPDATE Calisan SET Maas = 98000 WHERE CalisanId = 2;",
      },
    ),
    g(
      "per-prim",
      2,
      "t05-ozet-fonksiyonlarinda-null",
      "Dönemlik ödeme toplamı",
      "Her dönem için toplam ödemeyi getir. Ödeme, tutar ile primin toplamıdır; primi olmayan satırda prim 0 sayılır.",
      "Tutar + NULL sonucu NULL olur ve SUM bu satırı atlar.",
      "SELECT Donem, SUM(Tutar + COALESCE(Prim, 0)) AS Toplam FROM Odeme GROUP BY Donem;",
      "COALESCE olmadan primi bilinmeyen satırların tutarı da toplamdan düşerdi ve hata iletisi görünmezdi. SUM(Tutar) + SUM(Prim) de doğru sonucu verir, ama o dönemde hiç prim yoksa sonuç NULL olur.",
      { hedef: H.coalesce },
    ),
    g(
      "per-agac",
      3,
      "t07-with-ile-cte",
      "Kerem'in bütün ekibi",
      "Kerem'e doğrudan ya da dolaylı bağlı bütün çalışanların adını ve kaç basamak aşağıda olduğunu getir. Doğrudan bağlı olan 1. basamaktadır.",
      "Özyinelemeli CTE: önce doğrudan bağlıları al, sonra onların bağlılarını ekle.",
      `WITH RECURSIVE Ekip AS (
  SELECT CalisanId, Ad, 1 AS Basamak FROM Calisan
  WHERE YoneticiId = (SELECT CalisanId FROM Calisan WHERE Ad = 'Kerem')
  UNION ALL
  SELECT c.CalisanId, c.Ad, e.Basamak + 1
  FROM Calisan AS c JOIN Ekip AS e ON c.YoneticiId = e.CalisanId
)
SELECT Ad, Basamak FROM Ekip;`,
      "Sorgu, yeni satır bulunmayana kadar kendi sonucunu kullanarak sürer. SQL Server'da aynı sorgu RECURSIVE sözcüğü olmadan yazılır.",
      { hedef: H.recursive },
    ),
  ],
};
