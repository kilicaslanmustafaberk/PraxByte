/** SQL uygulamalı çalışmaları, onuncu bölüm (0.9.4): betik, saklı yordam ve hata yakalama. SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const GONDERI: Tablo[] = [
  {
    ad: "KoliGonderi",
    sutunlar: [
      { ad: "GonderiId", tur: "int", anahtar: "PK" },
      { ad: "Alici", tur: "nvarchar(20)" },
      { ad: "Desi", tur: "int", bos: true },
    ],
    satirlar: [
      [1, "Ada", 3],
      [2, "Bora", 5],
      [3, "Can", 6],
      [4, "Defne", 12],
      [5, "Ekin", null],
    ],
  },
];

const KREDI: Tablo[] = [
  {
    ad: "TaksitIstegi",
    sutunlar: [
      { ad: "IstekId", tur: "int", anahtar: "PK" },
      { ad: "Tutar", tur: "decimal(10,2)" },
      { ad: "TaksitSayisi", tur: "int" },
    ],
    satirlar: [
      [1, 1000.3, 3],
      [2, 250, 2],
    ],
  },
];

const DEPO: Tablo[] = [
  {
    ad: "RafUrun",
    sutunlar: [
      { ad: "UrunId", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(20)" },
      { ad: "Stok", tur: "int" },
    ],
    satirlar: [
      [1, "Defter", 10],
      [2, "Kalem", 6],
      [3, "Silgi", 4],
    ],
  },
  {
    ad: "RafSiparis",
    sutunlar: [
      { ad: "SiparisId", tur: "int" },
      { ad: "UrunId", tur: "int" },
      { ad: "Adet", tur: "int" },
    ],
    satirlar: [
      [1, 1, 3],
      [1, 2, 2],
      [2, 1, 5],
      [2, 3, 9],
    ],
  },
];

export const SQL_10: Uygulama[] = [
  {
    id: "tsql.uygulama.kargo-fonksiyonu",
    ad: "Kargo: ücret kuralını tek yerde tutmak",
    sure: "25–35 dakika",
    senaryo:
      "Kargo ücreti 5 desiye kadar 60 lira, sonraki her desi için 8 liradır. Aynı hesabı birkaç rapor kullanıyor. Kuralı bir fonksiyona koy ve bütün gönderilerin ücretini listele. Desisi ölçülmemiş koli için ücret boş kalsın.",
    hedefler: [
      "Değer döndüren bir fonksiyon yazmak",
      "IF ile kuralın sınırını ayırmak",
      "Bilinmeyen değeri 0 lira diye göstermemek",
    ],
    dersler: [
      ["tsql.t02-is-null", "IS NULL ve IS NOT NULL"],
      ["tsql.t12-degisken-ve-if", "Değişken ve IF"],
      ["tsql.t12-kullanici-tanimli-fonksiyon", "Kullanıcı tanımlı fonksiyon"],
    ],
    ornekler: [
      {
        ad: "Beş koli",
        giris: "Desi: 3, 5, 6, 12, boş",
        cikis: "60, 60, 68, 116, NULL",
      },
    ],
    adimlar: [
      {
        ad: "Elle hesapla",
        gorev: "12 desilik kolinin ücretini kâğıtta bul.",
        ipuclari: ["60 + (12 − 5) × 8 = 116."],
      },
      {
        ad: "Fonksiyonu yaz",
        gorev:
          "@Desi alan ve decimal(10,2) döndüren KoliUcreti fonksiyonunu oluştur.",
        ipuclari: [
          "RETURNS türü bildirir, RETURN değeri verir.",
          "Önce NULL, sonra 5’e kadar olan desi, en sonda kalan durum.",
          "Fonksiyonun son satırı RETURN olmalıdır.",
        ],
      },
      {
        ad: "Sorguda kullan",
        gorev: "Fonksiyonu her satır için çağır.",
        ipuclari: [
          "Çağrıda şema adı gerekir: dbo.KoliUcreti(Desi)",
          "CREATE FUNCTION yığının ilk komutu olmalı; ardına GO koy.",
        ],
      },
    ],
    baslangic: kod(`
SELECT GonderiId, Alici, Desi
FROM KoliGonderi
ORDER BY GonderiId;`),
    hatalar: [
      {
        hata: "NULL’ı ayrıca ele almamak",
        neden:
          "@Desi <= 5 koşulu NULL için doğru olmaz ve kod hesaba düşer. Sonuç yine NULL çıkar, ama kuralı değiştiren biri 0 ya da 60 döndürebilir. Niyeti ilk satırda yaz.",
      },
      {
        hata: "Bütün desiyi 8 ile çarpmak",
        neden:
          "60 + 12 × 8 = 156 çıkar. İlk 5 desi zaten 60 liranın içindedir; yalnız fazlası çarpılır.",
      },
      {
        hata: "Şema adını yazmamak",
        neden:
          "KoliUcreti(Desi) çağrısında SQL Server hazır bir fonksiyon arar ve bulamaz. dbo. yaz.",
      },
    ],
    sinirlar: [
      "5 desi hâlâ 60 liradır, 6 desi 68 liradır.",
      "Skaler fonksiyon büyük tabloda her satır için ayrı çalışabilir ve sorguyu yavaşlatabilir. Çok satırlı raporda alternatifi de dene.",
    ],
    cozum: kod(`
CREATE FUNCTION dbo.KoliUcreti (@Desi int)
RETURNS decimal(10,2)
AS
BEGIN
    IF @Desi IS NULL
        RETURN NULL;
    IF @Desi <= 5
        RETURN 60;
    RETURN 60 + (@Desi - 5) * 8;
END;
GO
SELECT GonderiId, Alici, dbo.KoliUcreti(Desi) AS Ucret
FROM KoliGonderi
ORDER BY GonderiId;`),
    alternatif: {
      ad: "CASE ile sorgunun içinde",
      kod: kod(`
SELECT GonderiId, Alici,
       CASE
         WHEN Desi <= 5 THEN 60
         WHEN Desi > 5 THEN 60 + (Desi - 5) * 8
       END AS Ucret
FROM KoliGonderi
ORDER BY GonderiId;`),
      fark: "Veritabanına yeni nesne eklenmez ve genellikle daha hızlıdır. ELSE yazılmadığı için NULL desi NULL ücret verir. Kural her raporda yinelenir; bir görünüme koyarsan tek yerde kalır.",
    },
    oz: [
      "5 ve 6 desi için iki ücreti karşılaştırdım.",
      "Fiyat değişince hangi satırları düzelteceğimi biliyorum.",
      "Fonksiyon ile CASE arasından hangisini ne zaman seçeceğimi açıklayabiliyorum.",
    ],
    tablolar: GONDERI,
    sonuc: {
      sutunlar: ["GonderiId", "Alici", "Ucret"],
      ondalik: ["Ucret"],
      satirlar: [
        [1, "Ada", 60],
        [2, "Bora", 60],
        [3, "Can", 68],
        [4, "Defne", 116],
        [5, "Ekin", null],
      ],
    },
  },
  {
    id: "tsql.uygulama.taksit-plani",
    ad: "Mağaza: taksitleri tek tek yazmak",
    sure: "30–40 dakika",
    senaryo:
      "1000,30 liralık alışveriş 3 taksite bölünecek. Her taksiti ayrı satır olarak göster. Kuruşlar kaybolmamalı: üç taksitin toplamı tam 1000,30 lira etmeli, artan kuruş son taksite eklenmeli.",
    hedefler: [
      "Değişkenlere tablodan değer almak",
      "WHILE ile belirli sayıda satır üretmek",
      "Yuvarlama farkını son satırda kapatmak",
    ],
    dersler: [
      ["tsql.t04-cast-ve-convert", "CAST ve CONVERT"],
      ["tsql.t12-degisken-ve-if", "Değişken ve IF"],
      ["tsql.t12-while-dongusu", "WHILE döngüsü"],
      [
        "tsql.t12-gecici-tablo-ve-tablo-degiskeni",
        "Geçici tablo ve tablo değişkeni",
      ],
    ],
    ornekler: [
      {
        ad: "Bir numaralı istek",
        giris: "1000,30 lira, 3 taksit",
        cikis: "333,43 – 333,43 – 333,44",
      },
    ],
    adimlar: [
      {
        ad: "Değerleri al",
        gorev: "Tutarı ve taksit sayısını değişkenlere oku.",
        ipuclari: [
          "DECLARE @Tutar decimal(10,2);",
          "SELECT @Tutar = Tutar FROM TaksitIstegi WHERE IstekId = 1;",
        ],
      },
      {
        ad: "Bir taksiti bul",
        gorev: "Tutarı böl ve iki basamağa çevir.",
        ipuclari: [
          "CAST(@Tutar / @Sayi AS decimal(10,2)) sonucu 333,43 olur.",
          "3 × 333,43 = 1000,29: bir kuruş eksik.",
        ],
      },
      {
        ad: "Döngüyü kur",
        gorev: "Sıra 1’den taksit sayısına kadar tablo değişkenine satır ekle.",
        ipuclari: ["Döngünün sonunda sırayı artırmayı unutma."],
      },
      {
        ad: "Son taksiti düzelt",
        gorev: "Son sırada, önceki taksitlerden kalanı yaz.",
        ipuclari: ["@Tutar - @Taksit * (@Sayi - 1)"],
      },
    ],
    baslangic: kod(`
DECLARE @Tutar decimal(10,2);
DECLARE @Sayi int;
SELECT @Tutar = Tutar FROM TaksitIstegi WHERE IstekId = 1;
SELECT @Sayi = TaksitSayisi FROM TaksitIstegi WHERE IstekId = 1;
SELECT @Tutar AS Tutar, @Sayi AS Sayi;`),
    hatalar: [
      {
        hata: "Her taksite aynı tutarı yazmak",
        neden:
          "Toplam 1000,29 olur. Bir kuruş küçük görünür, ama binlerce satışta muhasebe tutmaz.",
      },
      {
        hata: "Sırayı artırmamak",
        neden:
          "Koşul hep doğru kalır, döngü durmaz ve tablo büyür. Betiği elle durdurman gerekir.",
      },
      {
        hata: "Taksiti int değişkende tutmak",
        neden: "333,43 yerine 333 kalır; son taksit 334,30 olur.",
      },
    ],
    sinirlar: [
      "Taksit sayısı 0 ise bölme hatası çıkar. Gerçek tabloda CHECK (TaksitSayisi > 0) kullan.",
      "Tablo değişkeni yalnız bu yığında yaşar; araya GO koyarsan kaybolur.",
    ],
    cozum: kod(`
DECLARE @Tutar decimal(10,2);
DECLARE @Sayi int;
SELECT @Tutar = Tutar FROM TaksitIstegi WHERE IstekId = 1;
SELECT @Sayi = TaksitSayisi FROM TaksitIstegi WHERE IstekId = 1;

DECLARE @Taksit decimal(10,2) = CAST(@Tutar / @Sayi AS decimal(10,2));
DECLARE @Plan TABLE (Sira int, Tutar decimal(10,2));
DECLARE @Sira int = 1;

WHILE @Sira <= @Sayi
BEGIN
    IF @Sira = @Sayi
        SET @Taksit = @Tutar - @Taksit * (@Sayi - 1);
    INSERT INTO @Plan (Sira, Tutar) VALUES (@Sira, @Taksit);
    SET @Sira = @Sira + 1;
END;

SELECT Sira, Tutar
FROM @Plan
ORDER BY Sira;`),
    alternatif: {
      ad: "Döngü yerine özyinelemeli CTE",
      kod: kod(`
WITH TaksitSirasi AS (
  SELECT 1 AS Sira, TaksitSayisi AS Sayi, Tutar AS Toplam,
         CAST(Tutar / TaksitSayisi AS decimal(10,2)) AS Taksit
  FROM TaksitIstegi
  WHERE IstekId = 1
  UNION ALL
  SELECT Sira + 1, Sayi, Toplam, Taksit
  FROM TaksitSirasi
  WHERE Sira < Sayi
)
SELECT Sira,
       CASE WHEN Sira = Sayi THEN Toplam - Taksit * (Sayi - 1)
            ELSE Taksit END AS Tutar
FROM TaksitSirasi
ORDER BY Sira;`),
      fark: "Değişken ve döngü yoktur. WHERE IstekId = 1 kaldırılırsa bütün istekler aynı sorguyla bölünür; döngüde bunun için ikinci bir döngü gerekirdi. Özyineleme SQL Server’da varsayılan olarak 100 adımda durdurulur.",
    },
    oz: [
      "Taksitleri elle toplayıp 1000,30 bulduğumu gördüm.",
      "2 numaralı istekte iki taksitin eşit çıktığını denedim.",
      "Son taksitin neden ayrı hesaplandığını açıklayabiliyorum.",
    ],
    tablolar: KREDI,
    sonuc: {
      sutunlar: ["Sira", "Tutar"],
      ondalik: ["Tutar"],
      satirlar: [
        [1, 333.43],
        [2, 333.43],
        [3, 333.44],
      ],
    },
  },
  {
    id: "tsql.uygulama.ya-hep-ya-hic",
    ad: "Depo: siparişi ya hep ya hiç hazırlamak",
    sure: "45–60 dakika",
    senaryo:
      "Bir siparişteki bütün ürünler raftan birlikte düşmeli. Ürünlerden birinin stoğu yetmiyorsa siparişin hiçbir satırı işlenmemeli. İşi bir saklı yordama koy; 1 numaralı sipariş uygun, 2 numaralı siparişte silgi yetmiyor.",
    hedefler: [
      "Tekrarlanan işi parametreli yordama koymak",
      "Birkaç satırlık değişikliği tek işlem yapmak",
      "Hata olunca açık işlemi geri almak",
    ],
    dersler: [
      ["tsql.t11-begin-commit-ve-rollback", "BEGIN, COMMIT ve ROLLBACK"],
      [
        "tsql.t12-sakli-yordam-stored-procedure",
        "Saklı yordam (stored procedure)",
      ],
      ["tsql.t14-try-ve-catch", "TRY ve CATCH"],
      ["tsql.t14-throw", "THROW"],
      ["tsql.t14-xact-abort-ve-xact-state", "XACT_ABORT ve XACT_STATE"],
    ],
    ornekler: [
      {
        ad: "İki sipariş",
        giris: "Defter 10, Kalem 6, Silgi 4",
        cikis: "Defter 7, Kalem 4, Silgi 4",
      },
    ],
    adimlar: [
      {
        ad: "Stoğu düş",
        gorev:
          "1 numaralı siparişin adetlerini raftan düşen UPDATE’i yaz. Siparişte olmayan ürüne dokunma.",
        ipuclari: [
          "Adedi ilişkili alt sorguyla bul.",
          "WHERE UrunId IN (…) olmazsa siparişte bulunmayan ürünün stoğu NULL olur.",
        ],
      },
      {
        ad: "Yordama koy",
        gorev: "Sipariş numarasını @SiparisId parametresi yap.",
        ipuclari: ["EXEC RafSiparisHazirla @SiparisId = 1;"],
      },
      {
        ad: "Yetersizliği yakala",
        gorev:
          "Eksiye düşen ürün varsa THROW ile hata ver; CATCH’te işlemi geri al.",
        ipuclari: [
          "BEGIN TRANSACTION, TRY’ın içinde ilk adımdır.",
          "CATCH’te IF XACT_STATE() <> 0 ile açık işlem olup olmadığını sor.",
        ],
      },
      {
        ad: "İki siparişi dene",
        gorev:
          "Yordamı 1 ve 2 için çağır, sonra stoğu listele. 2 numaranın defterleri de düşmemiş olmalı.",
        ipuclari: ["Defter 10 − 3 = 7 kalır; 2 değil."],
      },
    ],
    baslangic: kod(`
SELECT r.Ad, r.Stok, s.SiparisId, s.Adet
FROM RafUrun AS r
JOIN RafSiparis AS s ON s.UrunId = r.UrunId
ORDER BY s.SiparisId, r.UrunId;`),
    hatalar: [
      {
        hata: "İşlem başlatmadan güncellemek",
        neden:
          "UPDATE tek başına onaylanır. Ardından verilen hata onu geri almaz: defter 2’ye, silgi −5’e düşer.",
      },
      {
        hata: "CATCH’te yalnız iletiyi yazmak",
        neden:
          "İşlem açık kalır ve satırların kilidi sürer. Başka kullanıcılar bekler; ROLLBACK gerekir.",
      },
      {
        hata: "Hatayı CATCH’te sessizce yutmak",
        neden:
          "Yordamı çağıran, siparişin hazırlandığını sanır. En azından iletiyi yaz; uygulamadan çağrılıyorsa ROLLBACK’ten sonra THROW; ile hatayı yeniden ilet.",
      },
    ],
    sinirlar: [
      "Bir siparişte aynı ürün iki satırda olursa alt sorgu birden çok değer döndürür ve hata verir. Satırları önce toplamak gerekir.",
      "Stok sütununa CHECK (Stok >= 0) koymak, bu yordamı kullanmayan kodu da durdurur.",
    ],
    cozum: kod(`
CREATE PROCEDURE RafSiparisHazirla
    @SiparisId int
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE RafUrun
        SET Stok = Stok - (
            SELECT s.Adet FROM RafSiparis AS s
            WHERE s.SiparisId = @SiparisId
              AND s.UrunId = RafUrun.UrunId)
        WHERE UrunId IN (
            SELECT UrunId FROM RafSiparis
            WHERE SiparisId = @SiparisId);
        IF EXISTS (SELECT 1 FROM RafUrun WHERE Stok < 0)
        BEGIN
            THROW 50001, N'Stok yetersiz', 1;
        END;
        COMMIT;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0
            ROLLBACK;
        PRINT ERROR_MESSAGE();
    END CATCH;
END;
GO
EXEC RafSiparisHazirla @SiparisId = 1;
EXEC RafSiparisHazirla @SiparisId = 2;
SELECT Ad, Stok
FROM RafUrun
ORDER BY UrunId;`),
    alternatif: {
      ad: "Önce sormak, sonra tek UPDATE",
      kod: kod(`
CREATE PROCEDURE RafSiparisHazirla
    @SiparisId int
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Eksik int;
    SELECT @Eksik = COUNT(*)
    FROM RafSiparis AS s
    JOIN RafUrun AS r ON r.UrunId = s.UrunId
    WHERE s.SiparisId = @SiparisId AND r.Stok < s.Adet;
    IF @Eksik > 0
        PRINT N'Stok yetersiz';
    ELSE
        UPDATE RafUrun
        SET Stok = Stok - (
            SELECT s.Adet FROM RafSiparis AS s
            WHERE s.SiparisId = @SiparisId
              AND s.UrunId = RafUrun.UrunId)
        WHERE UrunId IN (
            SELECT UrunId FROM RafSiparis
            WHERE SiparisId = @SiparisId);
END;
GO
EXEC RafSiparisHazirla @SiparisId = 1;
EXEC RafSiparisHazirla @SiparisId = 2;
SELECT Ad, Stok
FROM RafUrun
ORDER BY UrunId;`),
      fark: "Kısadır; hata yakalamaya gerek yoktur ve tek UPDATE zaten bölünmez. Ama soru ile güncelleme arasında başka bir sipariş stoğu azaltabilir. Aynı anda çok kullanıcı varsa ilk çözüm daha güvenlidir; en sağlamı buna CHECK kısıtını da eklemektir.",
    },
    oz: [
      "2 numaralı siparişten sonra defterin 7’de kaldığını gördüm.",
      "Betiği ikinci kez çalıştırmadan önce yordamı silmem ya da CREATE OR ALTER kullanmam gerektiğini biliyorum.",
      "COMMIT’e hangi durumda hiç gelinmediğini açıklayabiliyorum.",
    ],
    tablolar: DEPO,
    sonuc: {
      sutunlar: ["Ad", "Stok"],
      ondalik: [],
      satirlar: [
        ["Defter", 7],
        ["Kalem", 4],
        ["Silgi", 4],
      ],
    },
  },
];
