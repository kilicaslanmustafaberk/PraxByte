/**
 * Aynı işin SQLite, SQL Server (T-SQL) ve MySQL'deki yazımı (0.9.6). SQLite sütunundaki betikler testte gerçek
 * SQLite motorunda çalıştırılır. MySQL yazımları gerçek MySQL sunucusunda denenir ve sonucu `denendi.json` dosyasına yazılır
 * (tools/sql-motor/dene.mjs). SQL Server yazımları Microsoft belgelerine göredir; bu motorda denendiğinde aynı
 * dosyaya geçer. Ekran, hangi yazımın nerede denendiğini bu dosyadan söyler.
 */
import { cev } from "../dil/index.ts";

export type MotorId = "sqlite" | "sqlserver" | "mysql";
export const MOTOR_ADI: Record<MotorId, string> = {
  sqlite: "SQLite",
  sqlserver: "SQL Server",
  mysql: "MySQL",
};
export interface MotorFarki {
  id: string;
  ad: string;
  /** Ne işe yarar, neden farklıdır. */
  aciklama: string;
  yazim: Record<MotorId, string>;
  /** Bir motordan ötekine geçerken en sık yapılan hata. */
  tuzak: string;
}
const f = (
  id: string,
  ad: string,
  aciklama: string,
  sqlite: string,
  sqlserver: string,
  mysql: string,
  tuzak: string,
): MotorFarki => ({
  id,
  ad,
  aciklama,
  yazim: { sqlite, sqlserver, mysql },
  tuzak,
});

/** SQLite betikleri bu örnek tablolarda çalışır. */
export const FARK_KURULUMU = `CREATE TABLE Urun (Id INTEGER PRIMARY KEY, Ad TEXT NOT NULL, Fiyat REAL, Aktif INTEGER DEFAULT 1, Telefon TEXT);
INSERT INTO Urun (Ad, Fiyat, Telefon) VALUES ('Kalem', 12.5, NULL), ('Defter', 40, '555'), ('Silgi', 8, NULL), ('Çanta', 350, '444');
CREATE TABLE Hesap (Id INTEGER PRIMARY KEY, Bakiye INTEGER CHECK (Bakiye >= 0));
INSERT INTO Hesap VALUES (1, 100), (2, 50);`;

/** Aynı iki tablo, gerçek motorların yazımıyla. */
export const MYSQL_KURULUMU = `CREATE TABLE Urun (Id INT AUTO_INCREMENT PRIMARY KEY, Ad VARCHAR(50) NOT NULL, Fiyat DECIMAL(10,2), Aktif TINYINT DEFAULT 1, Telefon VARCHAR(20));
INSERT INTO Urun (Ad, Fiyat, Telefon) VALUES ('Kalem', 12.5, NULL), ('Defter', 40, '555'), ('Silgi', 8, NULL), ('Çanta', 350, '444');
CREATE TABLE Hesap (Id INT PRIMARY KEY, Bakiye INT, CHECK (Bakiye >= 0));
INSERT INTO Hesap VALUES (1, 100), (2, 50);`;
export const SQLSERVER_KURULUMU = `CREATE TABLE Urun (Id INT IDENTITY(1,1) PRIMARY KEY, Ad NVARCHAR(50) NOT NULL, Fiyat DECIMAL(10,2), Aktif BIT DEFAULT 1, Telefon VARCHAR(20));
INSERT INTO Urun (Ad, Fiyat, Telefon) VALUES (N'Kalem', 12.5, NULL), (N'Defter', 40, '555'), (N'Silgi', 8, NULL), (N'Çanta', 350, '444');
CREATE TABLE Hesap (Id INT PRIMARY KEY, Bakiye INT CHECK (Bakiye >= 0));
INSERT INTO Hesap VALUES (1, 100), (2, 50);`;

export const MOTOR_FARKLARI: readonly MotorFarki[] = [
  f(
    "ilk-satirlar",
    cev("İlk satırları almak: TOP ve LIMIT"),
    cev(
      "Üçü de sıralanmış sonucun başından istenen sayıda satır verir; yalnız yazıldığı yer değişir.",
    ),
    "SELECT Ad, Fiyat FROM Urun\nORDER BY Fiyat DESC\nLIMIT 3;",
    "SELECT TOP (3) Ad, Fiyat FROM Urun\nORDER BY Fiyat DESC;",
    "SELECT Ad, Fiyat FROM Urun\nORDER BY Fiyat DESC\nLIMIT 3;",
    cev(
      "ORDER BY yazılmazsa hangi üç satırın geleceği hiçbir motorda güvenceli değildir.",
    ),
  ),
  f(
    "sayfalama",
    cev("Sayfalama"),
    cev("Uzun listeyi parça parça göstermek için baştaki satırlar atlanır."),
    "SELECT Ad FROM Urun\nORDER BY Id\nLIMIT 2 OFFSET 2;",
    "SELECT Ad FROM Urun\nORDER BY Id\nOFFSET 2 ROWS FETCH NEXT 2 ROWS ONLY;",
    "SELECT Ad FROM Urun\nORDER BY Id\nLIMIT 2 OFFSET 2;",
    cev("SQL Server'da OFFSET yalnız ORDER BY ile birlikte yazılabilir."),
  ),
  f(
    "otomatik-numara",
    cev("Kendiliğinden artan numara: IDENTITY ve AUTO_INCREMENT"),
    cev("Yeni satıra değer verilmezse numarayı veritabanı üretir."),
    "CREATE TABLE Kisi (\n  Id INTEGER PRIMARY KEY,\n  Ad TEXT NOT NULL\n);",
    "CREATE TABLE Kisi (\n  Id INT IDENTITY(1,1) PRIMARY KEY,\n  Ad NVARCHAR(50) NOT NULL\n);",
    "CREATE TABLE Kisi (\n  Id INT AUTO_INCREMENT PRIMARY KEY,\n  Ad VARCHAR(50) NOT NULL\n);",
    cev(
      "Silinen satırın numarası boş kalabilir. Numaranın ardışık olacağına güvenme.",
    ),
  ),
  f(
    "son-numara",
    cev("Son eklenen numarayı okumak"),
    cev("Yeni kaydın numarası, ona bağlı kayıtları eklemek için gerekir."),
    "INSERT INTO Urun (Ad) VALUES ('Cetvel');\nSELECT last_insert_rowid();",
    "INSERT INTO Urun (Ad) VALUES (N'Cetvel');\nSELECT SCOPE_IDENTITY();",
    "INSERT INTO Urun (Ad) VALUES ('Cetvel');\nSELECT LAST_INSERT_ID();",
    cev(
      "MAX(Id) kullanma: aynı anda başka biri de satır eklemiş olabilir. SQL Server'da @@IDENTITY tetikleyicinin eklediği satırı gösterebilir.",
    ),
  ),
  f(
    "simdi",
    cev("Şimdiki tarih ve saat: GETDATE ve NOW"),
    cev("Kaydın ne zaman oluştuğunu yazmak için kullanılır."),
    "SELECT datetime('now', 'localtime');",
    "SELECT GETDATE();",
    "SELECT NOW();",
    cev(
      "SQLite'ta datetime('now') yerel saati değil evrensel saati (UTC) verir.",
    ),
  ),
  f(
    "tarih-ekle",
    cev("Tarihe gün eklemek"),
    cev("Teslim tarihi ya da abonelik bitişi gibi hesaplar için kullanılır."),
    "SELECT date('2026-03-01', '+7 days');",
    "SELECT DATEADD(day, 7, '2026-03-01');",
    "SELECT DATE_ADD('2026-03-01', INTERVAL 7 DAY);",
    cev(
      "Tarihe düz sayı eklemek motorlar arasında farklı davranır; tarih fonksiyonu kullan.",
    ),
  ),
  f(
    "tarih-fark",
    cev("İki tarih arasındaki gün"),
    cev("Gecikme ya da konaklama süresi böyle bulunur."),
    "SELECT julianday('2026-03-10') - julianday('2026-03-01');",
    "SELECT DATEDIFF(day, '2026-03-01', '2026-03-10');",
    "SELECT DATEDIFF('2026-03-10', '2026-03-01');",
    cev(
      "Aynı adlı DATEDIFF iki motorda farklı sırada değer alır: SQL Server'da birim, başlangıç, bitiş; MySQL'de bitiş, başlangıç.",
    ),
  ),
  f(
    "bos-deger",
    cev("NULL yerine değer koymak: ISNULL, IFNULL, COALESCE"),
    cev(
      "COALESCE üçünde de vardır ve ikiden çok değer alır; önce onu öğrenmek yeter.",
    ),
    "SELECT Ad, COALESCE(Telefon, 'Yok') FROM Urun;",
    "SELECT Ad, COALESCE(Telefon, N'Yok') FROM Urun;\n-- ISNULL(Telefon, N'Yok') da yazılabilir",
    "SELECT Ad, COALESCE(Telefon, 'Yok') FROM Urun;\n-- IFNULL(Telefon, 'Yok') da yazılabilir",
    cev(
      "MySQL'deki ISNULL(x) bambaşka bir iş yapar: x NULL ise 1 verir. SQL Server'daki ISNULL(a, b) ise ilk değerin türüne göre metni kesebilir.",
    ),
  ),
  f(
    "metin-turu",
    cev("Metin türleri: NVARCHAR ve VARCHAR"),
    cev(
      "Türkçe harflerin doğru saklanması türe ve karakter kümesine bağlıdır.",
    ),
    "CREATE TABLE Sehir (\n  Ad TEXT CHECK (length(Ad) <= 50)\n);",
    "CREATE TABLE Sehir (\n  Ad NVARCHAR(50)\n);\nINSERT INTO Sehir VALUES (N'Iğdır');",
    "CREATE TABLE Sehir (\n  Ad VARCHAR(50)\n) CHARACTER SET utf8mb4;",
    cev(
      "SQL Server'da N öneki unutulursa ğ, ş ve İ harfleri bozulabilir. SQLite VARCHAR(50) yazımını kabul eder ama uzunluğu denetlemez.",
    ),
  ),
  f(
    "birlestirme",
    cev("Metin birleştirme"),
    cev("Ad ve soyadı tek sütunda göstermek gibi işler için kullanılır."),
    "SELECT Ad || ': ' || Fiyat FROM Urun;",
    "SELECT CONCAT(Ad, N': ', Fiyat) FROM Urun;",
    "SELECT CONCAT(Ad, ': ', Fiyat) FROM Urun;",
    cev(
      "MySQL'de || varsayılan ayarda VEYA demektir. SQL Server'da + ile birleştirirken parçalardan biri NULL ise sonuç NULL olur; CONCAT ise NULL'ı boş metin sayar. MySQL'de CONCAT'in bir parçası NULL ise sonuç NULL'dır.",
    ),
  ),
  f(
    "uzunluk",
    cev("Metnin uzunluğu"),
    cev("Uzunluk denetimi ve sıralama için kullanılır."),
    "SELECT Ad, length(Ad) FROM Urun;",
    "SELECT Ad, LEN(Ad) FROM Urun;",
    "SELECT Ad, CHAR_LENGTH(Ad) FROM Urun;",
    cev(
      "MySQL'de LENGTH karakter değil bayt sayar: 'Çanta' için 6 verir. SQL Server'da LEN sondaki boşlukları saymaz.",
    ),
  ),
  f(
    "islem",
    cev("İşlem (transaction)"),
    cev(
      "Birlikte olması gereken değişiklikler ya hep birlikte kaydedilir ya da hiç kaydedilmez.",
    ),
    "BEGIN;\nUPDATE Hesap SET Bakiye = Bakiye - 30 WHERE Id = 1;\nUPDATE Hesap SET Bakiye = Bakiye + 30 WHERE Id = 2;\nCOMMIT;",
    "BEGIN TRANSACTION;\nUPDATE Hesap SET Bakiye = Bakiye - 30 WHERE Id = 1;\nUPDATE Hesap SET Bakiye = Bakiye + 30 WHERE Id = 2;\nCOMMIT TRANSACTION;",
    "START TRANSACTION;\nUPDATE Hesap SET Bakiye = Bakiye - 30 WHERE Id = 1;\nUPDATE Hesap SET Bakiye = Bakiye + 30 WHERE Id = 2;\nCOMMIT;",
    cev(
      "MySQL'de CREATE TABLE gibi yapı komutları açık işlemi kendiliğinden kaydeder; ROLLBACK onları geri alamaz. SQLite ve SQL Server'da çoğu yapı komutu geri alınabilir.",
    ),
  ),
  f(
    "yordam",
    cev("Saklı yordam (stored procedure)"),
    cev(
      "Sık yapılan iş, adıyla çağrılan bir komut olarak veritabanında saklanır.",
    ),
    "-- SQLite'ta saklı yordam yoktur; sık sorgu görünüm olur\nCREATE VIEW UcuzUrun AS\nSELECT Ad, Fiyat FROM Urun WHERE Fiyat < 50;",
    "CREATE PROCEDURE UcuzUrun @Sinir DECIMAL(10,2)\nAS\nBEGIN\n  SELECT Ad, Fiyat FROM Urun WHERE Fiyat < @Sinir;\nEND;\nGO\nEXEC UcuzUrun @Sinir = 50;",
    "DELIMITER //\nCREATE PROCEDURE UcuzUrun(IN sinir DECIMAL(10,2))\nBEGIN\n  SELECT Ad, Fiyat FROM Urun WHERE Fiyat < sinir;\nEND //\nDELIMITER ;\nCALL UcuzUrun(50);",
    cev(
      "GO ve DELIMITER SQL komutu değildir; istemci programın ayırıcılarıdır.",
    ),
  ),
  f(
    "tetikleyici",
    cev("Tetikleyici (trigger)"),
    cev("Tabloda değişiklik olunca kendiliğinden çalışan komuttur."),
    "CREATE TABLE Kayit (UrunId INTEGER, Eski REAL, Yeni REAL);\nCREATE TRIGGER FiyatDegisti AFTER UPDATE OF Fiyat ON Urun\nBEGIN\n  INSERT INTO Kayit VALUES (new.Id, old.Fiyat, new.Fiyat);\nEND;",
    "CREATE TABLE Kayit (UrunId INT, Eski DECIMAL(10,2), Yeni DECIMAL(10,2));\nGO\nCREATE TRIGGER FiyatDegisti ON Urun AFTER UPDATE\nAS\nINSERT INTO Kayit\nSELECT i.Id, d.Fiyat, i.Fiyat\nFROM inserted i JOIN deleted d ON d.Id = i.Id;\nGO\nUPDATE Urun SET Fiyat = 15 WHERE Id = 1;\nSELECT * FROM Kayit;",
    "CREATE TABLE Kayit (UrunId INT, Eski DECIMAL(10,2), Yeni DECIMAL(10,2));\nCREATE TRIGGER FiyatDegisti AFTER UPDATE ON Urun\nFOR EACH ROW\nINSERT INTO Kayit VALUES (NEW.Id, OLD.Fiyat, NEW.Fiyat);\nUPDATE Urun SET Fiyat = 15 WHERE Id = 1;\nSELECT * FROM Kayit;",
    cev(
      "SQL Server tetikleyicisi komut başına bir kez çalışır ve inserted tablosunda birden çok satır olabilir. SQLite ve MySQL'de her satır için bir kez çalışır.",
    ),
  ),
  f(
    "hata",
    cev("Hata yönetimi"),
    cev("Kural bozulunca ne yapılacağı burada belirlenir."),
    "-- Yordam dili yoktur; hatayı uygulama kodu yakalar.\n-- Çakışan satır atlanabilir:\nINSERT INTO Hesap VALUES (1, 5) ON CONFLICT (Id) DO NOTHING;",
    "BEGIN TRY\n  INSERT INTO Hesap VALUES (1, 5);\nEND TRY\nBEGIN CATCH\n  SELECT ERROR_NUMBER(), ERROR_MESSAGE();\nEND CATCH;",
    "DELIMITER //\nCREATE PROCEDURE HesapAc(IN no INT, IN tutar INT)\nBEGIN\n  DECLARE EXIT HANDLER FOR SQLEXCEPTION\n  BEGIN\n    GET DIAGNOSTICS CONDITION 1 @no = MYSQL_ERRNO, @ileti = MESSAGE_TEXT;\n    SELECT @no AS HataNo, @ileti AS Ileti;\n  END;\n  INSERT INTO Hesap VALUES (no, tutar);\nEND //\nDELIMITER ;\nCALL HesapAc(1, 5);",
    cev(
      "Hatayı yakalayıp sessizce geçmek, kaydın yapılmadığını gizler. Yakaladığın hatayı mutlaka bildir.",
    ),
  ),
  f(
    "para",
    cev("Para ve ondalık hassasiyeti"),
    cev(
      "Para, kayan noktalı türde saklanmaz; küçük yuvarlama farkları birikir.",
    ),
    "-- Kuruşu tam sayı sakla\nSELECT (10 + 20) = 30 AS KurusEsit, (0.1 + 0.2) = 0.3 AS LiraEsit;",
    "SELECT CAST(0.1 AS DECIMAL(10,2)) + CAST(0.2 AS DECIMAL(10,2));",
    "SELECT CAST(0.1 AS DECIMAL(10,2)) + CAST(0.2 AS DECIMAL(10,2));",
    cev(
      "SQLite DECIMAL(10,2) yazımını kabul eder ama değeri kayan noktalı sayı olarak tutar.",
    ),
  ),
  f(
    "mantik",
    cev("Doğru ya da yanlış değeri"),
    cev("Üründe satış var mı, üye aktif mi gibi bilgiler için kullanılır."),
    "SELECT Ad FROM Urun WHERE Aktif = 1;",
    "ALTER TABLE Urun ADD Satista BIT NOT NULL DEFAULT 1;\nGO\nSELECT Ad FROM Urun WHERE Satista = 1;",
    "ALTER TABLE Urun ADD Satista BOOLEAN NOT NULL DEFAULT TRUE;\nSELECT Ad FROM Urun WHERE Satista;",
    cev(
      "MySQL'de BOOLEAN, TINYINT(1) demektir; içine 2 de yazılabilir. SQL Server'da WHERE Aktif tek başına yazılamaz, = 1 gerekir.",
    ),
  ),
  f(
    "dizin",
    cev("Dizin (index)"),
    cev(
      "Kitabın arkasındaki dizin gibi, aranan satırı bütün tabloyu okumadan buldurur.",
    ),
    "CREATE INDEX IX_Urun_Ad ON Urun (Ad);\nEXPLAIN QUERY PLAN SELECT * FROM Urun WHERE Ad = 'Kalem';",
    "CREATE NONCLUSTERED INDEX IX_Urun_Ad\nON Urun (Ad) INCLUDE (Fiyat);",
    "CREATE INDEX IX_Urun_Ad ON Urun (Ad);\nEXPLAIN SELECT * FROM Urun WHERE Ad = 'Kalem';",
    cev(
      "Her dizin eklemeyi ve güncellemeyi yavaşlatır. Yalnız sık aranan sütuna dizin koy.",
    ),
  ),
  f(
    "gecici-tablo",
    cev("Geçici tablo"),
    cev("Ara sonucu yalnız bu bağlantı boyunca saklar."),
    "CREATE TEMP TABLE Pahali AS\nSELECT * FROM Urun WHERE Fiyat > 30;\nSELECT COUNT(*) FROM Pahali;",
    "SELECT * INTO #Pahali\nFROM Urun WHERE Fiyat > 30;\nSELECT COUNT(*) FROM #Pahali;",
    "CREATE TEMPORARY TABLE Pahali AS\nSELECT * FROM Urun WHERE Fiyat > 30;\nSELECT COUNT(*) FROM Pahali;",
    cev(
      "SQL Server'da adın başındaki # tabloyu geçici yapar; yazılmazsa kalıcı tablo oluşur.",
    ),
  ),
  f(
    "gorunum",
    cev("Görünüm (view)"),
    cev(
      "Sık yazılan sorguya ad verilir; sonra tablo gibi okunur. Veriyi kopyalamaz, sorguyu saklar.",
    ),
    "CREATE VIEW UcuzUrun AS\nSELECT Ad, Fiyat FROM Urun WHERE Fiyat < 50;\nSELECT * FROM UcuzUrun;",
    "CREATE OR ALTER VIEW UcuzUrun AS\nSELECT Ad, Fiyat FROM Urun WHERE Fiyat < 50;\nGO\nSELECT * FROM UcuzUrun;",
    "CREATE OR REPLACE VIEW UcuzUrun AS\nSELECT Ad, Fiyat FROM Urun WHERE Fiyat < 50;\nSELECT * FROM UcuzUrun;",
    cev(
      "Var olan görünümü değiştirme yazımı farklıdır: SQL Server'da CREATE OR ALTER, MySQL'de CREATE OR REPLACE. SQLite'ta önce DROP VIEW gerekir.",
    ),
  ),
  f(
    "cte",
    cev("Adlandırılmış ara sonuç (CTE)"),
    cev(
      "WITH, uzun sorguyu adım adım okunan parçalara böler. Kendini çağıran biçimi sayı ya da ağaç üretir.",
    ),
    "WITH RECURSIVE Sayi(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM Sayi WHERE n < 5\n)\nSELECT n FROM Sayi;",
    "WITH Sayi(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM Sayi WHERE n < 5\n)\nSELECT n FROM Sayi;",
    "WITH RECURSIVE Sayi(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM Sayi WHERE n < 5\n)\nSELECT n FROM Sayi;",
    cev(
      "SQL Server RECURSIVE sözcüğünü kabul etmez; MySQL'de ise kendini çağıran CTE için zorunludur.",
    ),
  ),
  f(
    "pencere",
    cev("Pencere fonksiyonları"),
    cev(
      "Satırları gruplayıp birleştirmeden sıra numarası ya da birikmiş toplam hesaplar.",
    ),
    "SELECT Ad, Fiyat,\n  ROW_NUMBER() OVER (ORDER BY Fiyat DESC) AS Sira,\n  SUM(Fiyat) OVER (ORDER BY Fiyat DESC) AS Birikmis\nFROM Urun;",
    "SELECT Ad, Fiyat,\n  ROW_NUMBER() OVER (ORDER BY Fiyat DESC) AS Sira,\n  SUM(Fiyat) OVER (ORDER BY Fiyat DESC) AS Birikmis\nFROM Urun;",
    "SELECT Ad, Fiyat,\n  ROW_NUMBER() OVER (ORDER BY Fiyat DESC) AS Sira,\n  SUM(Fiyat) OVER (ORDER BY Fiyat DESC) AS Birikmis\nFROM Urun;",
    cev(
      "Yazım üçünde de aynıdır, ama eski MySQL 5.7 sürümünde pencere fonksiyonu yoktur; 8.0 ile gelmiştir.",
    ),
  ),
  f(
    "null-siralama",
    cev("NULL değerlerin sırası ve karşılaştırması"),
    cev(
      "NULL hiçbir şeye eşit değildir; = NULL yerine IS NULL yazılır. Üç motor da küçükten büyüğe sıralamada NULL değerleri başa koyar.",
    ),
    "SELECT Ad, Telefon FROM Urun ORDER BY Telefon;\nSELECT COUNT(*) FROM Urun WHERE Telefon = NULL;\nSELECT COUNT(*) FROM Urun WHERE Telefon IS NULL;",
    "SELECT Ad, Telefon FROM Urun ORDER BY Telefon;\nSELECT COUNT(*) FROM Urun WHERE Telefon = NULL;\nSELECT COUNT(*) FROM Urun WHERE Telefon IS NULL;",
    "SELECT Ad, Telefon FROM Urun ORDER BY Telefon;\nSELECT COUNT(*) FROM Urun WHERE Telefon = NULL;\nSELECT COUNT(*) FROM Urun WHERE Telefon IS NULL;",
    cev(
      "NULLS LAST yazımı SQLite'ta vardır; SQL Server ve MySQL'de yoktur. Oralarda önce Telefon IS NULL ölçütüne göre sıralamak gerekir.",
    ),
  ),
  f(
    "guncelle-birlestir",
    cev("Başka tabloya bakarak güncellemek"),
    cev("Zam listesi ya da yeni adres gibi değerler başka tablodan alınır."),
    "CREATE TABLE Zam (UrunId INTEGER, Oran REAL);\nINSERT INTO Zam VALUES (1, 1.10), (2, 1.25);\nUPDATE Urun SET Fiyat = Fiyat * z.Oran\nFROM Zam z WHERE z.UrunId = Urun.Id;\nSELECT Ad, Fiyat FROM Urun WHERE Id <= 2;",
    "CREATE TABLE Zam (UrunId INT, Oran DECIMAL(5,2));\nINSERT INTO Zam VALUES (1, 1.10), (2, 1.25);\nUPDATE u SET u.Fiyat = u.Fiyat * z.Oran\nFROM Urun u JOIN Zam z ON z.UrunId = u.Id;\nSELECT Ad, Fiyat FROM Urun WHERE Id <= 2;",
    "CREATE TABLE Zam (UrunId INT, Oran DECIMAL(5,2));\nINSERT INTO Zam VALUES (1, 1.10), (2, 1.25);\nUPDATE Urun u JOIN Zam z ON z.UrunId = u.Id\nSET u.Fiyat = u.Fiyat * z.Oran;\nSELECT Ad, Fiyat FROM Urun WHERE Id <= 2;",
    cev(
      "Güncellemeden önce aynı birleştirmeyi SELECT ile çalıştırıp hangi satırların değişeceğine bak.",
    ),
  ),
  f(
    "varsa-guncelle",
    cev("Varsa güncelle, yoksa ekle"),
    cev("Aynı kaydın iki kez eklenmesini tek komutla önler."),
    "INSERT INTO Hesap VALUES (1, 500)\nON CONFLICT (Id) DO UPDATE SET Bakiye = excluded.Bakiye;\nSELECT * FROM Hesap;",
    "MERGE Hesap WITH (HOLDLOCK) AS h\nUSING (SELECT 1 AS Id, 500 AS Bakiye) AS y ON y.Id = h.Id\nWHEN MATCHED THEN UPDATE SET Bakiye = y.Bakiye\nWHEN NOT MATCHED THEN INSERT (Id, Bakiye) VALUES (y.Id, y.Bakiye);\nSELECT * FROM Hesap;",
    "INSERT INTO Hesap VALUES (1, 500) AS y\nON DUPLICATE KEY UPDATE Bakiye = y.Bakiye;\nSELECT * FROM Hesap;",
    cev(
      "SQL Server'da MERGE noktalı virgülle bitmek zorundadır. MySQL'de satır değişince etkilenen sayısı 1 değil 2 görünür.",
    ),
  ),
  f(
    "veritabani-olustur",
    cev("Veritabanı oluşturmak"),
    cev(
      "Veritabanı, bir uygulamanın tablolarını ve yetkilerini bir arada tutan kaptır. Aynı sunucuda birbirinden ayrı birçok veritabanı durabilir.",
    ),
    "-- SQLite'ta veritabanı tek bir dosyadır; komutla değil dosyayı açarak oluşur\nPRAGMA database_list;",
    "-- Yeni veritabanı oluşturma ve ona geçme:\n-- CREATE DATABASE Dukkan;\n-- USE Dukkan;\nSELECT DB_NAME();",
    "-- Yeni veritabanı oluşturma ve ona geçme:\n-- CREATE DATABASE Dukkan CHARACTER SET utf8mb4;\n-- USE Dukkan;\nSELECT DATABASE();",
    cev(
      "Yeni veritabanına geçmeden tablo oluşturursan tablo yanlış yere kurulur. Laboratuvarda veritabanını PraxByte oluşturur; güvenlik için yenisini açma yetkin yoktur.",
    ),
  ),
  f(
    "yabanci-anahtar",
    cev("Birincil ve yabancı anahtar"),
    cev(
      "Birincil anahtar satırı tek başına tanıtır. Yabancı anahtar, başka tablodaki bir satırı gösterir ve olmayan satıra bağlanmayı engeller.",
    ),
    "PRAGMA foreign_keys = ON;\nCREATE TABLE Yorum (\n  Id INTEGER PRIMARY KEY,\n  UrunId INTEGER NOT NULL REFERENCES Urun (Id),\n  Puan INTEGER CHECK (Puan BETWEEN 1 AND 5)\n);\nINSERT INTO Yorum (UrunId, Puan) VALUES (1, 5);\nSELECT * FROM Yorum;",
    "CREATE TABLE Yorum (\n  Id INT IDENTITY(1,1) PRIMARY KEY,\n  UrunId INT NOT NULL REFERENCES Urun (Id),\n  Puan INT CHECK (Puan BETWEEN 1 AND 5)\n);\nINSERT INTO Yorum (UrunId, Puan) VALUES (1, 5);\nSELECT * FROM Yorum;",
    "CREATE TABLE Yorum (\n  Id INT AUTO_INCREMENT PRIMARY KEY,\n  UrunId INT NOT NULL,\n  Puan INT CHECK (Puan BETWEEN 1 AND 5),\n  FOREIGN KEY (UrunId) REFERENCES Urun (Id)\n);\nINSERT INTO Yorum (UrunId, Puan) VALUES (1, 5);\nSELECT * FROM Yorum;",
    cev(
      "MySQL 8.4, sütunun yanına yazılan REFERENCES bölümünü hata vermeden yok sayar; FOREIGN KEY ayrı satırda yazılmalıdır. SQLite yabancı anahtarı yalnız PRAGMA foreign_keys açıkken denetler.",
    ),
  ),
  f(
    "birlestir-grupla",
    cev("Birleştirme, gruplama ve HAVING"),
    cev(
      "JOIN iki tabloyu ortak sütunla birleştirir, GROUP BY satırları gruplar, HAVING ise grupları süzer.",
    ),
    "CREATE TABLE Satis (UrunId INTEGER, Adet INTEGER);\nINSERT INTO Satis VALUES (1, 3), (1, 4), (2, 1), (3, 10);\nSELECT u.Ad, SUM(s.Adet) AS Toplam\nFROM Urun u JOIN Satis s ON s.UrunId = u.Id\nGROUP BY u.Id, u.Ad\nHAVING SUM(s.Adet) > 5\nORDER BY Toplam DESC;",
    "CREATE TABLE Satis (UrunId INT, Adet INT);\nINSERT INTO Satis VALUES (1, 3), (1, 4), (2, 1), (3, 10);\nSELECT u.Ad, SUM(s.Adet) AS Toplam\nFROM Urun u JOIN Satis s ON s.UrunId = u.Id\nGROUP BY u.Id, u.Ad\nHAVING SUM(s.Adet) > 5\nORDER BY Toplam DESC;",
    "CREATE TABLE Satis (UrunId INT, Adet INT);\nINSERT INTO Satis VALUES (1, 3), (1, 4), (2, 1), (3, 10);\nSELECT u.Ad, SUM(s.Adet) AS Toplam\nFROM Urun u JOIN Satis s ON s.UrunId = u.Id\nGROUP BY u.Id, u.Ad\nHAVING SUM(s.Adet) > 5\nORDER BY Toplam DESC;",
    cev(
      "WHERE satırları gruplamadan önce, HAVING grupları gruplamadan sonra süzer. MySQL ve SQLite HAVING içinde Toplam takma adını kabul eder; SQL Server kabul etmez.",
    ),
  ),
  f(
    "alt-sorgu",
    cev("Alt sorgu"),
    cev(
      "Bir sorgunun sonucu, başka bir sorgunun içinde değer ya da liste olarak kullanılır.",
    ),
    "SELECT Ad, Fiyat FROM Urun\nWHERE Fiyat > (SELECT AVG(Fiyat) FROM Urun)\nORDER BY Ad;",
    "SELECT Ad, Fiyat FROM Urun\nWHERE Fiyat > (SELECT AVG(Fiyat) FROM Urun)\nORDER BY Ad;",
    "SELECT Ad, Fiyat FROM Urun\nWHERE Fiyat > (SELECT AVG(Fiyat) FROM Urun)\nORDER BY Ad;",
    cev(
      "Liste veren alt sorguda NULL varsa NOT IN hiç satır getirmez; NOT EXISTS kullan. MySQL, güncellenen tabloyu aynı komuttaki alt sorguda okumaya izin vermez.",
    ),
  ),
];
