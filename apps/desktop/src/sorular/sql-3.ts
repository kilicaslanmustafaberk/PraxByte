/**
 * T-SQL betik soruları (0.9.4): değişken, döngü, yordam ve hata yakalama. Yanıtlar depodaki T-SQL betik
 * yürütücüsüyle (tools/egitim/sql-betik.mjs) sınanır; SQL Server üzerinde ayrıca denenmemiştir.
 */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const t = tahminKur("tsql", "Betik ne yazdırır?");
export const TAHMINLER_3: TahminSorusu[] = [
  t(
    "kosullu-ileti",
    "t12-degisken-ve-if",
    "Kolay",
    `
DECLARE @stok int;
SELECT @stok = Stok FROM Urun WHERE UrunId = 5;
IF @stok < 10
    PRINT N'Sipariş ver';
ELSE
    PRINT N'Yeterli';`,
    ["Yeterli", "Sipariş ver", "Sipariş ver | Yeterli", "12"],
    "Sıvı sabunun stoku 12’dir. 12 < 10 yanlış olduğu için ELSE dalı çalışır.",
  ),
  t(
    "bos-degisken",
    "t12-degisken-ve-if",
    "Zor",
    `
DECLARE @x int;
IF @x = 0
    PRINT N'sıfır';
ELSE
    PRINT N'sıfır değil';`,
    ["sıfır değil", "sıfır", "NULL", "0"],
    "Değer verilmeyen değişken NULL’dır. NULL = 0 “bilinmiyor” sonucunu verir ve IF, ELSE dalına geçer. İletiye güvenmeden önce NULL’ı ayrıca denetle.",
  ),
  t(
    "donguyle-carp",
    "t12-while-dongusu",
    "Orta",
    `
DECLARE @i int = 1;
DECLARE @c int = 1;
WHILE @i < 4
BEGIN
    SET @i = @i + 1;
    SET @c = @c * @i;
END;
PRINT @c;`,
    ["24", "6", "120", "4"],
    "@i önce artıyor: 2, 3, 4 ile çarpılır. Döngü @i = 4 olunca biter.",
  ),
  t(
    "erken-cikis",
    "t12-while-dongusu",
    "Orta",
    `
DECLARE @i int = 0;
WHILE @i < 10
BEGIN
    SET @i = @i + 3;
    IF @i > 5
        BREAK;
    PRINT @i;
END;`,
    ["3", "3 | 6", "3 | 6 | 9", "0 | 3"],
    "İkinci turda @i = 6 olur ve BREAK, PRINT’ten önce döngüyü bitirir.",
  ),
  t(
    "gecici-kopya",
    "t12-gecici-tablo-ve-tablo-degiskeni",
    "Orta",
    `
CREATE TABLE #Secilen (UrunId int, Stok int);
INSERT INTO #Secilen (UrunId, Stok)
SELECT UrunId, Stok FROM Urun WHERE Stok > 30;
UPDATE #Secilen SET Stok = 0;
SELECT COUNT(*) FROM Urun WHERE Stok > 30;`,
    ["3", "0", "8", "5"],
    "Geçici tablo ayrı bir kopyadır; onu değiştirmek Urun tablosunu etkilemez.",
    "Son sorgunun sonucu nedir?",
  ),
  t(
    "canli-gorunum",
    "t12-gorunum-view",
    "Orta",
    `
CREATE VIEW dbo.StoktaYok AS
SELECT UrunId FROM Urun WHERE Stok = 0;
GO
UPDATE Urun SET Stok = 0 WHERE UrunId = 1;
SELECT COUNT(*) FROM dbo.StoktaYok;`,
    ["3", "2", "0", "1"],
    "Görünüm veri saklamaz, sorguyu saklar. Her okunduğunda tablonun o anki hâline bakar.",
    "Son sorgunun sonucu nedir?",
  ),
  t(
    "cikis-parametresi",
    "t12-sakli-yordam-stored-procedure",
    "Zor",
    `
CREATE PROCEDURE dbo.IkiKat
    @sayi int,
    @sonuc int OUTPUT
AS
BEGIN
    SET @sonuc = @sayi * 2;
    SET @sayi = 0;
END;
GO
DECLARE @a int = 5;
DECLARE @b int = 1;
EXEC dbo.IkiKat @a, @b OUTPUT;
PRINT @a;
PRINT @b;`,
    ["5 | 10", "0 | 10", "5 | 1", "10 | 5"],
    "Değer yalnız OUTPUT yazılan değişkene geri döner. @sayi yordamın kendi kopyasıdır.",
  ),
  t(
    "satir-satir-fonksiyon",
    "t12-kullanici-tanimli-fonksiyon",
    "Orta",
    `
CREATE FUNCTION dbo.Kdvli (@tutar int)
RETURNS int
AS
BEGIN
    RETURN @tutar + @tutar / 10;
END;
GO
SELECT dbo.Kdvli(dbo.Kdvli(100));`,
    ["121", "120", "110", "100"],
    "İçteki çağrı 110 verir, dıştaki 110’un onda birini ekler: 121. Fonksiyon sonucu başka bir ifadede kullanılabilir.",
    "Sorgunun sonucu nedir?",
  ),
  t(
    "atlanan-satir",
    "t14-try-ve-catch",
    "Orta",
    `
BEGIN TRY
    PRINT N'A';
    THROW 50001, N'dur', 1;
    PRINT N'B';
END TRY
BEGIN CATCH
    PRINT N'C';
END CATCH;
PRINT N'D';`,
    ["A | C | D", "A | B | C | D", "A | C", "C | D"],
    "Hatadan sonraki satır atlanır, CATCH çalışır ve betik END CATCH’ten sonra devam eder.",
  ),
  t(
    "hata-numarasi",
    "t14-throw",
    "Orta",
    `
BEGIN TRY
    THROW 50010, N'Stok yetersiz', 1;
END TRY
BEGIN CATCH
    PRINT ERROR_NUMBER();
    PRINT ERROR_MESSAGE();
END CATCH;`,
    [
      "50010 | Stok yetersiz",
      "1 | Stok yetersiz",
      "50000 | Stok yetersiz",
      "50010",
    ],
    "THROW’a verdiğin numara ve ileti CATCH içinde okunur. Kendi numaran en az 50000 olmalıdır.",
  ),
  t(
    "catch-geri-al",
    "t14-xact-abort-ve-xact-state",
    "Zor",
    `
SET XACT_ABORT ON;
BEGIN TRY
    BEGIN TRANSACTION;
    DELETE FROM Izin;
    THROW 50001, N'vazgeç', 1;
    COMMIT;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0
        ROLLBACK;
END CATCH;
SELECT COUNT(*) FROM Izin;`,
    ["4", "0", "1", "NULL"],
    "COMMIT’e hiç gelinmez. CATCH açık kalan işlemi geri aldığı için dört izin kaydı yerindedir.",
    "Son sorgunun sonucu nedir?",
  ),
  t(
    "islem-oncesi-kalir",
    "t11-begin-commit-ve-rollback",
    "Orta",
    `
UPDATE Urun SET Stok = Stok + 10 WHERE UrunId = 4;
BEGIN TRANSACTION;
UPDATE Urun SET Stok = Stok + 5 WHERE UrunId = 4;
ROLLBACK TRANSACTION;
SELECT Stok FROM Urun WHERE UrunId = 4;`,
    ["70", "60", "75", "65"],
    "İlk UPDATE işlemden önce çalıştı ve kendiliğinden onaylandı: 60 + 10. ROLLBACK yalnız BEGIN TRANSACTION’dan sonraki 5’i geri alır.",
  ),
  t(
    "acik-islem-sayisi",
    "t11-begin-commit-ve-rollback",
    "Zor",
    `
BEGIN TRANSACTION;
PRINT @@TRANCOUNT;
COMMIT TRANSACTION;
PRINT @@TRANCOUNT;`,
    ["1 | 0", "0 | 1", "1 | 1", "0 | 0"],
    "@@TRANCOUNT açık işlem sayısını verir. BEGIN bir artırır, COMMIT bir azaltır.",
  ),
  t(
    "throw-sonrasi",
    "t14-throw",
    "Orta",
    `
BEGIN TRY
    PRINT N'A';
    THROW 50002, N'dur', 1;
    PRINT N'B';
END TRY
BEGIN CATCH
    PRINT N'C';
END CATCH;`,
    ["A | C", "A | B | C", "A | B", "C"],
    "THROW’dan sonraki satır çalışmaz, denetim CATCH’e geçer. Önce yazılan A yerinde kalır.",
  ),
  t(
    "islem-durumu",
    "t14-xact-abort-ve-xact-state",
    "Zor",
    `
BEGIN TRANSACTION;
UPDATE Urun SET Stok = 1 WHERE UrunId = 1;
PRINT XACT_STATE();
ROLLBACK TRANSACTION;
PRINT XACT_STATE();`,
    ["1 | 0", "-1 | 0", "0 | 1", "1 | 1"],
    "Açık ve sağlam işlemde değer 1’dir. ROLLBACK’ten sonra açık işlem kalmadığı için 0 döner.",
  ),
  t(
    "tablo-degiskeni",
    "t12-gecici-tablo-ve-tablo-degiskeni",
    "Orta",
    `
DECLARE @Ucuz TABLE (UrunId int);
INSERT INTO @Ucuz (UrunId)
SELECT UrunId FROM Urun WHERE Fiyat < 30;
SELECT COUNT(*) FROM @Ucuz;`,
    ["3", "4", "0", "8"],
    "Ayran, Maden suyu ve Makarna 30’dan ucuzdur. Fiyatı tam 30 olan Bez çanta girmez.",
    "Son sorgunun sonucu nedir?",
  ),
  t(
    "gorunumde-suzme",
    "t12-gorunum-view",
    "Orta",
    `
CREATE VIEW dbo.Icecek AS
SELECT Ad, Fiyat FROM Urun WHERE KategoriId = 1;
GO
SELECT COUNT(*) FROM dbo.Icecek WHERE Fiyat > 10;`,
    ["2", "3", "1", "6"],
    "Görünümde üç içecek vardır. Maden suyu 9,75 olduğu için dıştaki koşulda elenir.",
    "Son sorgunun sonucu nedir?",
  ),
  t(
    "verilmeyen-parametre",
    "t12-sakli-yordam-stored-procedure",
    "Orta",
    `
CREATE PROCEDURE dbo.Selam
    @kez int = 2
AS
BEGIN
    PRINT @kez * 10;
END;
GO
EXEC dbo.Selam;
EXEC dbo.Selam 3;`,
    ["20 | 30", "NULL | 30", "2 | 3", "20 | 20"],
    "Değer verilmezse varsayılan 2 kullanılır. İkinci çağrıda verilen 3 onun yerine geçer.",
  ),
  t(
    "fonksiyonla-suzme",
    "t12-kullanici-tanimli-fonksiyon",
    "Orta",
    `
CREATE FUNCTION dbo.Yarisi (@n int)
RETURNS int
AS
BEGIN
    RETURN @n / 2;
END;
GO
SELECT dbo.Yarisi(9) + dbo.Yarisi(1);`,
    ["4", "5", "4.5", "10"],
    "İki değer de int’tir: 9 / 2 = 4, 1 / 2 = 0.",
    "Sorgunun sonucu nedir?",
  ),
  t(
    "hatasiz-yol",
    "t14-try-ve-catch",
    "Kolay",
    `
BEGIN TRY
    PRINT N'1';
    PRINT N'2';
END TRY
BEGIN CATCH
    PRINT N'hata';
END CATCH;
PRINT N'3';`,
    ["1 | 2 | 3", "1 | 2 | hata | 3", "1 | 2", "hata | 3"],
    "TRY içinde hata çıkmazsa CATCH hiç çalışmaz. Betik END CATCH’ten sonra sürer.",
  ),
];
