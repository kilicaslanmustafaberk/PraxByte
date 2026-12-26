import { g, H, type OrtamVt } from "../turler.ts";

export const kargo: OrtamVt = {
  id: "kargo",
  ad: "Kargo takibi",
  aciklama:
    "Şubeler, gönderiler ve gönderi olayları. Her gönderi iki şubeye bağlanır: çıkış ve varış. Durum değişiklikleri Olay tablosunda zaman sırasıyla durur.",
  dikkat:
    "Aynı tabloya iki kez birleştirme gerekir. Henüz olayı olmayan bir gönderi, iade edilen bir gönderi ve ağırlığı ölçülmemiş (NULL) bir gönderi var.",
  kurulum: `CREATE TABLE Sube (SubeId INTEGER PRIMARY KEY, Ad TEXT NOT NULL, Sehir TEXT NOT NULL);
CREATE TABLE Gonderi (
  TakipNo TEXT PRIMARY KEY,
  CikisSubeId INTEGER NOT NULL REFERENCES Sube(SubeId),
  VarisSubeId INTEGER NOT NULL REFERENCES Sube(SubeId),
  Agirlik REAL,
  Ucret DECIMAL(10,2) NOT NULL,
  CHECK (CikisSubeId <> VarisSubeId)
);
CREATE TABLE Olay (
  OlayId INTEGER PRIMARY KEY,
  TakipNo TEXT NOT NULL REFERENCES Gonderi(TakipNo),
  Zaman TEXT NOT NULL,
  Durum TEXT NOT NULL CHECK (Durum IN ('Alındı', 'Yolda', 'Dağıtımda', 'Teslim', 'İade'))
);
INSERT INTO Sube VALUES (1, 'Merkez', 'Ankara'), (2, 'Kordon', 'İzmir'), (3, 'Nilüfer', 'Bursa'), (4, 'Çankaya', 'Ankara');
INSERT INTO Gonderi VALUES ('TR01', 1, 2, 2.5, 85), ('TR02', 2, 1, 0.8, 60), ('TR03', 1, 3, 12, 210), ('TR04', 4, 2, NULL, 75),
  ('TR05', 3, 1, 5.2, 120), ('TR06', 1, 4, 1.1, 45);
INSERT INTO Olay VALUES (1, 'TR01', '2026-04-01 09:00', 'Alındı'), (2, 'TR01', '2026-04-01 21:30', 'Yolda'), (3, 'TR01', '2026-04-03 10:15', 'Teslim'),
  (4, 'TR02', '2026-04-02 11:00', 'Alındı'), (5, 'TR02', '2026-04-02 22:00', 'Yolda'), (6, 'TR03', '2026-04-02 12:00', 'Alındı'),
  (7, 'TR03', '2026-04-04 08:00', 'Dağıtımda'), (8, 'TR03', '2026-04-04 18:00', 'İade'), (9, 'TR04', '2026-04-05 10:00', 'Alındı'),
  (10, 'TR05', '2026-04-05 14:00', 'Alındı'), (11, 'TR05', '2026-04-06 09:00', 'Teslim');`,
  degisiklikler: [
    `INSERT INTO Gonderi VALUES ('TR20', 2, 3, 7, 140), ('TR21', 4, 1, 3, 50); INSERT INTO Olay VALUES (30, 'TR20', '2026-04-07 09:00', 'Alındı'), (31, 'TR20', '2026-04-08 09:00', 'Teslim'), (32, 'TR02', '2026-04-09 09:00', 'Teslim'), (33, 'TR04', '2026-04-05 08:00', 'Yolda');`,
    `UPDATE Gonderi SET Agirlik = 20 WHERE TakipNo = 'TR04'; DELETE FROM Olay WHERE TakipNo = 'TR05'; INSERT INTO Olay VALUES (40, 'TR01', '2026-04-04 10:00', 'İade');`,
  ],
  gorevler: [
    g(
      "kar-agir",
      1,
      "t03-top",
      "En ağır üç gönderi",
      "Ağırlığı bilinen gönderilerden en ağır üçünün takip numarasını ve ağırlığını, ağırdan hafife getir.",
      "SQLite'ta ilk satırlar sorgunun sonundaki LIMIT ile alınır. SQL Server'da TOP kullanılır.",
      "SELECT TakipNo, Agirlik FROM Gonderi WHERE Agirlik IS NOT NULL ORDER BY Agirlik DESC LIMIT 3;",
      "LIMIT sıralamadan sonra uygulanır. ORDER BY yazılmazsa hangi üç satırın geleceği belirsizdir.",
      { sirali: true },
    ),
    g(
      "kar-guzergah",
      2,
      "t06-coklu-birlestirme",
      "Güzergâh listesi",
      "Her gönderinin takip numarasını, çıkış şehrini ve varış şehrini getir.",
      "Sube tablosunu iki farklı takma adla birleştir.",
      `SELECT g.TakipNo, c.Sehir AS Cikis, v.Sehir AS Varis
FROM Gonderi AS g
JOIN Sube AS c ON c.SubeId = g.CikisSubeId
JOIN Sube AS v ON v.SubeId = g.VarisSubeId;`,
      "Aynı tablo iki ayrı rolle kullanılır. Takma ad olmadan hangi Sehir sütununun istendiği anlaşılmaz.",
      { hedef: H.innerJoin },
    ),
    g(
      "kar-sehir-ici",
      2,
      "t06-self-join",
      "Şehir içi gönderiler",
      "Çıkış ve varış şubesi aynı şehirde olan gönderilerin takip numarasını ve şehri getir.",
      "İki şube satırının şehirlerini karşılaştır.",
      `SELECT g.TakipNo, c.Sehir
FROM Gonderi AS g
JOIN Sube AS c ON c.SubeId = g.CikisSubeId
JOIN Sube AS v ON v.SubeId = g.VarisSubeId
WHERE c.Sehir = v.Sehir;`,
      "Şube numaraları farklı olsa da şehirleri aynı olabilir; karşılaştırma şehir sütunuyla yapılır.",
    ),
    g(
      "kar-son-durum",
      3,
      "t08-row-number-ve-rank",
      "Gönderilerin son durumu",
      "Olayı bulunan her gönderinin takip numarasını, en son durumunu ve bu durumun zamanını getir.",
      "Her gönderinin olaylarını yeniden eskiye numaralandır ve 1 numaralıyı al.",
      `WITH Sirali AS (
  SELECT TakipNo, Durum, Zaman, ROW_NUMBER() OVER (PARTITION BY TakipNo ORDER BY Zaman DESC, OlayId DESC) AS Sira
  FROM Olay
)
SELECT TakipNo, Durum, Zaman FROM Sirali WHERE Sira = 1;`,
      "En büyük OlayId her zaman en son olay olmayabilir; kayıt geç girilebilir. Sıra, olayın zamanına göre kurulur.",
      { hedef: H.pencere },
    ),
    g(
      "kar-bekleyen",
      2,
      "t07-exists-ve-not-exists",
      "Teslim edilmeyenler",
      "Hiç Teslim olayı bulunmayan gönderilerin takip numarasını getir. Olayı hiç olmayan gönderi de sayılır.",
      "“Teslim olayı yok” koşulunu NOT EXISTS ile yaz.",
      `SELECT g.TakipNo FROM Gonderi AS g
WHERE NOT EXISTS (
  SELECT 1 FROM Olay AS o WHERE o.TakipNo = g.TakipNo AND o.Durum = 'Teslim'
);`,
      "Durum <> 'Teslim' yazmak yanlış olurdu: teslim edilmiş gönderinin başka olayları da vardır ve o satırlar koşulu sağlar.",
      { hedef: H.exists },
    ),
    g(
      "kar-sube-ciro",
      2,
      "t05-group-by",
      "Şube cirosu",
      "Her şubenin adını, çıkış yaptığı gönderi sayısını ve bu gönderilerin toplam ücretini getir. Gönderi çıkışı olmayan şube bulunmasa da olur.",
      "Gonderi ile Sube tablolarını çıkış şubesinden birleştir.",
      `SELECT s.Ad, COUNT(*) AS Adet, SUM(g.Ucret) AS Ciro
FROM Gonderi AS g
JOIN Sube AS s ON s.SubeId = g.CikisSubeId
GROUP BY s.SubeId, s.Ad;`,
      "Her grup bir şubedir. COUNT(*) gruptaki satırları, SUM ücretleri toplar.",
    ),
  ],
};
