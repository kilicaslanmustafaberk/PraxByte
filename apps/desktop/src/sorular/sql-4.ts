/**
 * Yalnız SQL Server'da çalışan konuların soruları (0.9.5): OUTPUT, TRUNCATE, yalıtım, kilitlenme, tetikleyici ve plan.
 * Betik yürütücüsü bu yazımları çalıştırmaz. Yanıt, testteki eşdeğer SQLite betiğiyle hesaplanır; SQL Server
 * üzerinde ayrıca denenmemiştir (tests/unit/sorular.test.mjs).
 */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const t = tahminKur("tsql", "Sonuç ne olur?");
export const TAHMINLER_4: TahminSorusu[] = [
  t(
    "output-eski-yeni",
    "t09-output-ve-truncate",
    "Kolay",
    `
UPDATE Urun
SET Stok = Stok - 5
OUTPUT deleted.Stok, inserted.Stok
WHERE UrunId = 4;`,
    ["60, 55", "55, 60", "60, 60", "55, 55"],
    "deleted satırın güncellemeden önceki, inserted sonraki hâlidir. Makarnanın stoku 60’tan 55’e iner.",
    "Komut hangi satırı döndürür?",
  ),
  t(
    "truncate-kimlik",
    "t09-output-ve-truncate",
    "Zor",
    `
CREATE TABLE Kuyruk (
    No int IDENTITY(1,1) PRIMARY KEY,
    Ad nvarchar(20)
);
INSERT INTO Kuyruk (Ad) VALUES (N'Ayla'), (N'Kaan'), (N'Onur');
TRUNCATE TABLE Kuyruk;
INSERT INTO Kuyruk (Ad) VALUES (N'Sevgi');
SELECT No FROM Kuyruk;`,
    ["1", "4", "3", "0"],
    "TRUNCATE satırları kaldırırken IDENTITY sayacını da başlangıç değerine döndürür. Yerine DELETE yazılsaydı sayaç sürer ve Sevgi 4 numarayı alırdı.",
  ),
  t(
    "kirli-okuma",
    "t11-yalitim-duzeyleri",
    "Orta",
    `
-- 1. adım, oturum B (başta Stok = 40)
BEGIN TRANSACTION;
UPDATE Urun SET Stok = 50 WHERE UrunId = 1;
-- 2. adım, oturum A
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
SELECT Stok FROM Urun WHERE UrunId = 1;
-- 3. adım, oturum B
ROLLBACK TRANSACTION;`,
    ["50", "40", "0", "90"],
    "READ UNCOMMITTED onaylanmamış değeri de okur. B sonra vazgeçer; A hiç kalıcı olmamış 50 değerini görmüş olur. Buna kirli okuma denir.",
    "A’nın 2. adımdaki sorgusu ne döndürür?",
  ),
  t(
    "tekrarlanamayan-okuma",
    "t11-yalitim-duzeyleri",
    "Orta",
    `
-- 1. adım, oturum A (READ COMMITTED)
BEGIN TRANSACTION;
SELECT Stok FROM Urun WHERE UrunId = 1;
-- 2. adım, oturum B; UPDATE kendiliğinden onaylanır
UPDATE Urun SET Stok = 35 WHERE UrunId = 1;
-- 3. adım, oturum A
SELECT Stok FROM Urun WHERE UrunId = 1;
COMMIT TRANSACTION;`,
    ["40 | 35", "40 | 40", "35 | 35", "35 | 40"],
    "READ COMMITTED yalnız onaylanmış değeri okur, ama okuduğu satırı işlem sonuna kadar korumaz. B araya girip onaylayınca ikinci okuma 35 verir.",
    "A’nın iki sorgusu sırayla ne döndürür?",
  ),
  t(
    "snapshot-okuma",
    "t11-yalitim-duzeyleri",
    "Zor",
    `
-- Veritabanında ALLOW_SNAPSHOT_ISOLATION açık.
-- 1. adım, oturum A
SET TRANSACTION ISOLATION LEVEL SNAPSHOT;
BEGIN TRANSACTION;
SELECT Stok FROM Urun WHERE UrunId = 1;
-- 2. adım, oturum B; UPDATE kendiliğinden onaylanır
UPDATE Urun SET Stok = 35 WHERE UrunId = 1;
-- 3. adım, oturum A
SELECT Stok FROM Urun WHERE UrunId = 1;
COMMIT TRANSACTION;`,
    ["40 | 40", "40 | 35", "35 | 35", "35 | 40"],
    "SNAPSHOT işlemi boyunca aynı ana bakar. B beklemeden günceller, A ise satırın eski sürümünü okumayı sürdürür. A’nın COMMIT’inden sonraki yeni bir sorgu 35 görür.",
    "A’nın iki sorgusu sırayla ne döndürür?",
  ),
  t(
    "kurbandan-sonra",
    "t11-kilitlenme-deadlock",
    "Zor",
    `
-- Başta: 1 numaralı ürünün stoku 40, 4 numaralının 60
-- 1. adım, oturum A
BEGIN TRANSACTION;
UPDATE Urun SET Stok = Stok - 1 WHERE UrunId = 1;
-- 2. adım, oturum B
BEGIN TRANSACTION;
UPDATE Urun SET Stok = Stok - 5 WHERE UrunId = 4;
-- 3. adım, oturum A
UPDATE Urun SET Stok = Stok - 1 WHERE UrunId = 4;
-- 4. adım, oturum B; kurban seçilir, 1205 hatası alır
UPDATE Urun SET Stok = Stok - 5 WHERE UrunId = 1;
-- 5. adım, oturum A
COMMIT TRANSACTION;`,
    ["39 ve 59", "34 ve 54", "39 ve 54", "40 ve 60"],
    "Kurbanın bütün işlemi geri alınır; B’nin 2. adımdaki güncellemesi de kalmaz. A’nın beklemesi biter ve iki stok da yalnız birer azalır.",
    "B yeniden denemezse 1 ve 4 numaralı ürünlerin stoku ne olur?",
  ),
  t(
    "ayni-sirayla",
    "t11-kilitlenme-deadlock",
    "Orta",
    `
-- Oturum A ve oturum B aynı anda bu betiği çalıştırır.
-- Başta: 1 numaralı ürünün stoku 40, 4 numaralının 60
BEGIN TRANSACTION;
UPDATE Urun SET Stok = Stok - 1 WHERE UrunId = 1;
UPDATE Urun SET Stok = Stok - 1 WHERE UrunId = 4;
COMMIT TRANSACTION;`,
    ["38 ve 58", "39 ve 59", "38 ve 59", "40 ve 60"],
    "İki oturum da önce 1 numaralı ürünü ister. İkinci gelen orada bekler, birincisi bitince sürer. Beklemeler halka oluşturmadığı için kilitlenme olmaz ve iki işlem de tamamlanır.",
    "İkisi de bitince 1 ve 4 numaralı ürünlerin stoku ne olur?",
  ),
  t(
    "gunluge-yazilan",
    "t12-tetikleyici",
    "Orta",
    `
CREATE TRIGGER trg_Urun_Fiyat ON Urun
AFTER UPDATE
AS
BEGIN
    INSERT INTO FiyatGunlugu (UrunId, Eski, Yeni)
    SELECT i.UrunId, d.Fiyat, i.Fiyat
    FROM inserted AS i
    INNER JOIN deleted AS d ON d.UrunId = i.UrunId
    WHERE d.Fiyat <> i.Fiyat;
END;
GO
UPDATE Urun SET Fiyat = 64.90 WHERE KategoriId = 3;
SELECT COUNT(*) FROM FiyatGunlugu;`,
    ["1", "2", "0", "8"],
    "UPDATE iki satıra uyar: Sıvı sabun 48,00 ve Çamaşır suyu 64,90. İkincinin fiyatı aynı kaldığı için WHERE onu eler; günlüğe tek kayıt girer.",
    "Başta boş olan günlükte kaç kayıt olur?",
  ),
  t(
    "tetikleyici-geri-alir",
    "t12-tetikleyici",
    "Zor",
    `
CREATE TRIGGER trg_Urun_Stok ON Urun
AFTER UPDATE
AS
BEGIN
    IF EXISTS (SELECT * FROM inserted WHERE Stok < 0)
        THROW 50010, N'Stok eksi olamaz', 1;
END;
GO
UPDATE Urun SET Stok = Stok - 20 WHERE KategoriId = 1;
GO
SELECT Stok FROM Urun WHERE UrunId = 1;`,
    ["40", "20", "0", "-20"],
    "Aynı kategorideki Maden suyunun stoku 0’dan −20’ye iner ve tetikleyici hata verir. Tetikleyici komutla aynı işlemdedir; Ayran’ın 40’tan 20’ye inmesi de geri alınır.",
    "Son sorgu ne döndürür?",
  ),
  t(
    "key-lookup-sayisi",
    "t13-sorgu-plani-okuma",
    "Orta",
    `
SELECT SiparisId, Tarih, Durum
FROM Siparis
WHERE MusteriId = 1;
-- Örnek plan (öğretmek için hazırlandı):
-- Nested Loops
--    Index Seek: IX_Siparis_MusteriId
--    Key Lookup: PK_Siparis`,
    ["2", "1", "6", "3"],
    "Index Seek, 1 numaralı müşterinin iki siparişini bulur. Nested Loops dıştan gelen her satır için iç tarafa bakar; Tarih ve Durum’u almak üzere tabloya iki kez dönülür.",
    "Key Lookup kaç kez çalışır?",
  ),
  t(
    "taranan-satir",
    "t13-sorgu-plani-okuma",
    "Orta",
    `
SELECT Ad
FROM Urun
WHERE Fiyat * 1.2 > 60;
-- Örnek plan (öğretmek için hazırlandı):
-- Clustered Index Scan: PK_Urun`,
    [
      "8 okunur, 2 döner",
      "2 okunur, 2 döner",
      "8 okunur, 8 döner",
      "2 okunur, 8 döner",
    ],
    "Sütun hesaba girdiği için koşul dizinde aranamaz; tarama sekiz ürünün hepsini okur. Yalnız Pirinç ve Çamaşır suyu (64,90 × 1,2 = 77,88) koşula uyar.",
    "Kaç satır okunur, kaç satır döner?",
  ),
];
