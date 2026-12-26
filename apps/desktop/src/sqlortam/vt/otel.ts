import { g, H, type OrtamVt } from "../turler.ts";

export const otel: OrtamVt = {
  id: "otel",
  ad: "Otel rezervasyonu",
  aciklama:
    "Odalar, konuklar ve rezervasyonlar. Bir rezervasyon giriş gününü kapsar, çıkış gününü kapsamaz; aynı gün çıkılan odaya yeni konuk girebilir.",
  dikkat:
    "İptal edilmiş rezervasyonlar, hiç kullanılmamış bir oda, telefonu bilinmeyen bir konuk ve aynı gün biten ve başlayan iki rezervasyon var.",
  kurulum: `CREATE TABLE Oda (OdaNo INTEGER PRIMARY KEY, Tip TEXT NOT NULL, Kapasite INTEGER NOT NULL, GecelikUcret DECIMAL(10,2) NOT NULL);
CREATE TABLE Konuk (KonukId INTEGER PRIMARY KEY, Ad TEXT NOT NULL, Telefon TEXT);
CREATE TABLE Rezervasyon (
  RezId INTEGER PRIMARY KEY,
  OdaNo INTEGER NOT NULL REFERENCES Oda(OdaNo),
  KonukId INTEGER NOT NULL REFERENCES Konuk(KonukId),
  Giris TEXT NOT NULL,
  Cikis TEXT NOT NULL,
  Iptal INTEGER NOT NULL DEFAULT 0 CHECK (Iptal IN (0, 1)),
  CHECK (Cikis > Giris)
);
INSERT INTO Oda VALUES (101, 'Tek', 1, 1200), (102, 'Çift', 2, 1800), (103, 'Çift', 2, 1800), (201, 'Aile', 4, 3100), (202, 'Süit', 3, 4500);
INSERT INTO Konuk VALUES (1, 'Ada Yıldız', '0000 000 0101'), (2, 'Efe Kaya', NULL), (3, 'Deniz Aksoy', '0000 000 0103'), (4, 'Selin Koç', '0000 000 0104');
INSERT INTO Rezervasyon VALUES (1, 101, 1, '2026-07-01', '2026-07-04', 0), (2, 102, 2, '2026-07-02', '2026-07-05', 0),
  (3, 102, 3, '2026-07-05', '2026-07-08', 0), (4, 201, 1, '2026-07-10', '2026-07-15', 0), (5, 103, 2, '2026-07-03', '2026-07-06', 1),
  (6, 201, 3, '2026-07-20', '2026-07-22', 0);`,
  degisiklikler: [
    `INSERT INTO Rezervasyon VALUES (30, 103, 4, '2026-07-04', '2026-07-05', 0), (31, 202, 2, '2026-07-01', '2026-07-31', 0), (32, 101, 3, '2026-07-06', '2026-07-07', 1);`,
    `UPDATE Rezervasyon SET Iptal = 1 WHERE RezId = 2; UPDATE Rezervasyon SET Iptal = 0 WHERE RezId = 5; INSERT INTO Oda VALUES (203, 'Tek', 1, 1300), (204, 'Çift', 2, 1950); INSERT INTO Konuk VALUES (9, 'Bora Acar', NULL);`,
  ],
  gorevler: [
    g(
      "ote-kapasite",
      1,
      "t02-where",
      "İki kişilik odalar",
      "En az iki kişilik odaların numarasını, tipini ve gecelik ücretini getir.",
      "“En az iki” için >= kullanılır.",
      "SELECT OdaNo, Tip, GecelikUcret FROM Oda WHERE Kapasite >= 2;",
      "> 2 yazılsaydı tam iki kişilik odalar elenirdi.",
    ),
    g(
      "ote-telefonsuz",
      1,
      "t04-coalesce-ve-case",
      "Konuk rehberi",
      "Bütün konukların adını ve telefonunu getir. Telefonu bilinmeyenlerde 'Bilinmiyor' yazsın.",
      "COALESCE, NULL olmayan ilk değeri verir.",
      "SELECT Ad, COALESCE(Telefon, 'Bilinmiyor') AS Telefon FROM Konuk;",
      "COALESCE yalnız gösterilen değeri değiştirir; tablodaki NULL yerinde kalır. SQL Server'daki ISNULL benzer işi yapar.",
      { hedef: H.coalesce },
    ),
    g(
      "ote-tutar",
      2,
      "t04-tarih-fonksiyonlari",
      "Konaklama tutarı",
      "İptal edilmemiş rezervasyonların numarasını, gece sayısını ve toplam tutarını getir.",
      "Gece sayısı julianday(Cikis) - julianday(Giris) ile bulunur.",
      `SELECT r.RezId, julianday(r.Cikis) - julianday(r.Giris) AS Gece,
  (julianday(r.Cikis) - julianday(r.Giris)) * o.GecelikUcret AS Tutar
FROM Rezervasyon AS r
JOIN Oda AS o ON o.OdaNo = r.OdaNo
WHERE r.Iptal = 0;`,
      "Ayın 1'inde girip 4'ünde çıkan konuk 3 gece kalır. SQL Server'da aynı fark DATEDIFF(day, Giris, Cikis) ile bulunur.",
      { hedef: H.innerJoin },
    ),
    g(
      "ote-bos-oda",
      3,
      "t07-exists-ve-not-exists",
      "Boş oda bulma",
      "4 Temmuz 2026 girişli, 6 Temmuz 2026 çıkışlı bir konaklama için boş olan odaların numarasını getir. İptal edilen rezervasyonlar odayı doldurmaz.",
      "İki aralık, biri diğeri bitmeden başlıyorsa çakışır: Giris < istenenÇıkış ve Cikis > istenenGiriş.",
      `SELECT o.OdaNo FROM Oda AS o
WHERE NOT EXISTS (
  SELECT 1 FROM Rezervasyon AS r
  WHERE r.OdaNo = o.OdaNo AND r.Iptal = 0
    AND r.Giris < '2026-07-06' AND r.Cikis > '2026-07-04'
);`,
      "Karşılaştırmalar kesin (< ve >) olduğu için aynı gün çıkılan oda boş sayılır. Yalnız giriş gününe bakmak, daha önce başlayıp süren konaklamayı kaçırırdı.",
      { hedef: H.exists },
    ),
    g(
      "ote-tip-doluluk",
      2,
      "t05-group-by",
      "Tipe göre rezervasyon",
      "Her oda tipi için iptal edilmemiş rezervasyon sayısını getir. Rezervasyonu olmayan tip de 0 ile görünsün.",
      "İptal koşulunu WHERE yerine ON bölümüne yaz.",
      `SELECT o.Tip, COUNT(r.RezId) AS Adet
FROM Oda AS o
LEFT JOIN Rezervasyon AS r ON r.OdaNo = o.OdaNo AND r.Iptal = 0
GROUP BY o.Tip;`,
      "Koşul WHERE bölümünde olsaydı, eşi olmayan odaların NULL satırları elenir ve LEFT JOIN etkisiz kalırdı.",
      { hedef: H.leftJoin },
    ),
    g(
      "ote-iptal",
      2,
      "t11-begin-commit-ve-rollback",
      "Rezervasyonu taşıma",
      "3 numaralı rezervasyonu iptal et ve aynı konuk için aynı tarihlerde 103 numaralı odaya, numarası 7 olan yeni bir rezervasyon ekle. İki değişiklik tek işlem olsun.",
      "BEGIN ile başlat, iki komutu yaz, COMMIT ile bitir.",
      `BEGIN;
UPDATE Rezervasyon SET Iptal = 1 WHERE RezId = 3;
INSERT INTO Rezervasyon (RezId, OdaNo, KonukId, Giris, Cikis, Iptal)
SELECT 7, 103, KonukId, Giris, Cikis, 0 FROM Rezervasyon WHERE RezId = 3;
COMMIT;`,
      "İşlem, iki değişikliğin ya birlikte olmasını ya da hiç olmamasını sağlar. COMMIT yazılmazsa değişiklikler kalıcı olmaz. SQL Server'da BEGIN yerine BEGIN TRANSACTION yazılır.",
      {
        kontrol:
          "SELECT RezId, OdaNo, KonukId, Giris, Cikis, Iptal FROM Rezervasyon",
        hedef: {
          ad: "BEGIN ve COMMIT",
          desen: /\bBEGIN\b[\s\S]*\b(COMMIT|END)\b/i,
        },
      },
    ),
  ],
};
