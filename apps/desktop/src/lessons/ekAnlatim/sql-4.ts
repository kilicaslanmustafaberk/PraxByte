import { type Ek, kod } from "./tip.ts";

/**
 * T-SQL'e özgü derslerin ek örnekleri (0.9.4). Sonuç ve iletiler tests/unit/ek-anlatim.test.mjs içinde
 * tools/egitim/sql-betik.mjs ile hesaplanır; bu bir SQL Server denemesi değildir.
 */
export const EK_4: Record<string, Ek[]> = {
  "tsql.t00-veri-turleri": [
    {
      heading: "Rakamdan oluşan her bilgi sayı değildir",
      paragraphs: [
        "Türü seçerken kendine şunu sor: bu değerle toplama ya da ortalama yapacak mıyım? Yanıt hayırsa değer rakamlardan oluşsa da metin olabilir.",
        "Posta kodu buna iyi bir örnektir. 06100 değerini int sütununa yazarsan baştaki sıfır kaybolur, geriye 6100 kalır.",
      ],
      table: {
        head: ["Bilgi", "Uygun tür", "Neden?"],
        rows: [
          ["Posta kodu", "nchar(5)", "Baştaki sıfır korunur, hesap yapılmaz"],
          ["Telefon", "nvarchar(20)", "+ işareti ve boşluk içerebilir"],
          ["Ürün adedi", "int", "Toplanır, sayılır"],
          ["Fiyat", "decimal(10,2)", "Kuruşlar kesin saklanır"],
          ["Doğum tarihi", "date", "Doğru sıralanır, gün farkı bulunur"],
          ["Üyelik etkin mi?", "bit", "İki durum yeterlidir"],
        ],
      },
    },
  ],
  "tsql.t00-yabanci-anahtar": [
    {
      heading: "Dört istek, dört karar",
      paragraphs: [
        "Siparis tablosundaki MusteriId, Musteri tablosunu gösterir ve NULL kabul eder. SQL Server her istekte tek bir şeye bakar: işlemden sonra boşlukta kalan bir numara olur mu?",
        "1 numaralı müşterinin siparişleri vardır, 4 numaralı müşterinin hiç siparişi yoktur. Bu yüzden iki silme isteği farklı sonuçlanır.",
      ],
      table: {
        head: ["İstek", "Karar", "Neden?"],
        rows: [
          ["MusteriId = 99 olan sipariş ekle", "Reddedilir", "99 yok"],
          ["MusteriId = NULL olan sipariş ekle", "Kabul", "Boş bırakılabilir"],
          ["1 numaralı müşteriyi sil", "Reddedilir", "Siparişi var"],
          ["4 numaralı müşteriyi sil", "Kabul", "Onu gösteren satır yok"],
        ],
      },
    },
  ],
  "tsql.t03-top": [
    {
      heading: "Önce süz, sonra ilkini al",
      paragraphs: [
        "“Elimizde bulunan en pahalı iki ürün” isteniyor. Çamaşır suyu 64.90 ile en pahalılardan biridir, ama stoğu 0’dır. WHERE onu sıralamadan önce eler; TOP kalanların ilk ikisini alır.",
        "Süzmeyi unutup önce iki ürünü alsaydın listede satamayacağın bir ürün olurdu. İstek cümlesindeki koşulu WHERE’e, “en” sözcüğünü ORDER BY’a, sayıyı TOP’a yerleştir.",
      ],
      code: kod(`
        SELECT TOP (2) Ad, Fiyat, Stok
        FROM Urun
        WHERE Stok > 0
        ORDER BY Fiyat DESC, UrunId;`),
      table: {
        head: ["Ad", "Fiyat", "Stok"],
        rows: [
          ["Pirinç", "64.90", "25"],
          ["Sıvı sabun", "48.00", "12"],
        ],
      },
    },
  ],
  "tsql.t04-metin-fonksiyonlari": [
    {
      heading: "E-postadan kullanıcı adını ayırmak",
      paragraphs: [
        "CHARINDEX, @ işaretinin yerini bulur. burak@ornek.test metninde bu yer 6’dır. LEFT ile 6 − 1 = 5 karakter alınca burak kalır; 1 çıkarmasaydın @ işareti de gelirdi.",
        "E-postası NULL olan üye WHERE ile dışarıda bırakıldı. Metinde @ hiç yoksa CHARINDEX 0 döndürür ve LEFT’e −1 gider; SQL Server bunu hata sayar. Verine güvenmiyorsan koşula CHARINDEX(N'@', Eposta) > 0 ekle.",
      ],
      code: kod(`
        SELECT UyeId, LEFT(Eposta, CHARINDEX(N'@', Eposta) - 1) AS Kullanici
        FROM Uye
        WHERE Eposta IS NOT NULL
        ORDER BY UyeId;`),
      table: {
        head: ["UyeId", "Kullanici"],
        rows: [
          ["1", "burak"],
          ["3", "ilker"],
        ],
      },
    },
  ],
  "tsql.t04-sayi-fonksiyonlari": [
    {
      heading: "Kaç koli gerekir?",
      paragraphs: [
        "Ürünler altışarlı kolilere konuyor. Stok / 6 yalnız dolan kolileri, Stok % 6 açıkta kalan ürünleri verir. 40 ayran 6 koliyi doldurur, 4 ayran artar.",
        "Artanlar için de bir koli gerekir. CEILING yukarı yuvarlar, ama bölmenin ondalıklı olması şarttır: 40 / 6.0 yazılır. 40 / 6 yazsaydın bölme önce 6’ya düşer, CEILING’in yuvarlayacağı bir şey kalmazdı.",
      ],
      code: kod(`
        SELECT Ad, Stok / 6 AS DoluKoli, Stok % 6 AS Artan,
               CEILING(Stok / 6.0) AS GerekenKoli
        FROM Urun
        WHERE KategoriId = 1
        ORDER BY UrunId;`),
      table: {
        head: ["Ad", "DoluKoli", "Artan", "GerekenKoli"],
        rows: [
          ["Ayran", "6", "4", "7"],
          ["Maden suyu", "0", "0", "0"],
          ["Süt", "3", "0", "3"],
        ],
      },
    },
  ],
  "tsql.t04-tarih-fonksiyonlari": [
    {
      heading: "Kitap zamanında geri geldi mi?",
      paragraphs: [
        "Kitaplar 15 günlüğüne veriliyor. DATEADD son teslim gününü, DATEDIFF kitabın kaç gün dışarıda kaldığını bulur. İkinci satırda süre 19 gündür; kitap son günden 4 gün sonra dönmüştür.",
        "İade edilmemiş kitapların IadeTarihi değeri NULL’dur. DATEDIFF onlar için NULL verirdi; bu yüzden yalnız dönen kitaplar alındı.",
      ],
      code: kod(`
        SELECT OduncId,
               DATEADD(day, 15, AlisTarihi) AS SonGun,
               IadeTarihi,
               DATEDIFF(day, AlisTarihi, IadeTarihi) AS Gun
        FROM Odunc
        WHERE IadeTarihi IS NOT NULL
        ORDER BY OduncId;`),
      table: {
        head: ["OduncId", "SonGun", "IadeTarihi", "Gun"],
        rows: [
          ["1", "2026-09-25", "2026-09-24", "14"],
          ["2", "2026-10-16", "2026-10-20", "19"],
          ["3", "2026-11-18", "2026-11-10", "7"],
        ],
      },
    },
  ],
  "tsql.t04-cast-ve-convert": [
    {
      heading: "Aynı sayı, üç ayrı sonuç",
      paragraphs: [
        "12.75 sayısı üç türe çevriliyor. int ondalığı atar ve 12 kalır; yuvarlama beklersen yanılırsın. decimal(5,1) tek basamağa yuvarlar ve 12.8 verir. Metne çevrilince görünüş değişmez, ama değer artık toplanacak bir sayı değildir.",
        "En yakın tam sayıyı istiyorsan önce yuvarla, sonra çevir: CAST(ROUND(12.75, 0) AS int) sonucu 13’tür.",
      ],
      code: kod(`
        SELECT CAST(12.75 AS int) AS Kesilen,
               CAST(12.75 AS decimal(5,1)) AS Yuvarlanan,
               CAST(ROUND(12.75, 0) AS int) AS EnYakin;`),
      table: {
        head: ["Kesilen", "Yuvarlanan", "EnYakin"],
        rows: [["12", "12.8", "13"]],
      },
    },
  ],
  "tsql.t08-sayfalama-offset-ve-fetch": [
    {
      heading: "Son sayfa eksik gelebilir",
      paragraphs: [
        "Sekiz ürün üçerli sayfalara bölünüyor. Üçüncü sayfa için (3 − 1) × 3 = 6 satır atlanır, geriye iki ürün kalır. FETCH NEXT 3 en çok üç satır ister; daha azı varsa hata vermez.",
        "Uygulama bunu işaret olarak kullanabilir: istenenden az satır geldiyse “Sonraki sayfa” düğmesine gerek yoktur. Tam üç satır geldiğinde ise devamı olup olmadığı belli değildir.",
      ],
      code: kod(`
        SELECT Ad, Fiyat
        FROM Urun
        ORDER BY Fiyat DESC, UrunId
        OFFSET 6 ROWS FETCH NEXT 3 ROWS ONLY;`),
      table: {
        head: ["Ad", "Fiyat"],
        rows: [
          ["Ayran", "12.50"],
          ["Maden suyu", "9.75"],
        ],
      },
    },
  ],
  "tsql.t09-output-ve-truncate": [
    {
      heading: "Zammı yaparken eski fiyatı da görmek",
      paragraphs: [
        "Temel gıdaya yüzde 10 zam yapılıyor. Komut bittikten sonra eski fiyat tabloda kalmaz. OUTPUT, silinmek üzere olan eski değeri deleted’dan, yazılan yeni değeri inserted’dan aynı anda verir.",
        "Gelen satır sayısı da bir denetimdir. İki ürün beklerken sekiz satır görürsen WHERE koşulunu unutmuşsun demektir.",
      ],
      code: kod(`
        UPDATE Urun
        SET Fiyat = Fiyat * 1.10
        OUTPUT inserted.Ad, deleted.Fiyat AS Eski, inserted.Fiyat AS Yeni
        WHERE KategoriId = 2;`),
      table: {
        head: ["Ad", "Eski", "Yeni"],
        rows: [
          ["Pirinç", "64.90", "71.39"],
          ["Makarna", "21.50", "23.65"],
        ],
      },
    },
  ],
  "tsql.t12-degisken-ve-if": [
    {
      heading: "Bütçe üç süte yeter mi?",
      paragraphs: [
        "Bütçe bir kez yazıldı, fiyat tablodan okundu. Üç süt 34.25 × 3 = 102.75 eder; koşul yanlış olduğu için ELSE çalışır ve eksik kalan tutar yazılır.",
        "Bütçeyi 110 yaparsan yalnız ilk satırı değiştirirsin; koşul da ileti de kendiliğinden yeni değere uyar. Sayıyı üç yere ayrı ayrı yazsaydın birini unutabilirdin.",
      ],
      code: kod(`
        DECLARE @Butce decimal(10,2) = 100;
        DECLARE @Fiyat decimal(10,2);
        SELECT @Fiyat = Fiyat FROM Urun WHERE UrunId = 7;
        IF @Fiyat * 3 <= @Butce
            PRINT N'Üç süt alınabilir';
        ELSE
            PRINT CONCAT(N'Eksik tutar: ', @Fiyat * 3 - @Butce);`),
      output: ["Eksik tutar: 2.75"],
    },
  ],
  "tsql.t12-gecici-tablo-ve-tablo-degiskeni": [
    {
      heading: "Bir kez say, iki kez kullan",
      paragraphs: [
        "Müşteri başına sipariş sayısı bir kez hesaplanıp #Sayi tablosuna yazılıyor. İlk komut kaç müşterinin siparişi olduğunu söyler, ikincisi birden çok siparişi olanları adıyla listeler. Siparis tablosu iki kez toplanmaz.",
        "#Sayi bir fotoğraftır: Siparis tablosuna sonradan eklenen satırlar ona yansımaz. Uzun süren bir raporda bütün bölümlerin aynı sayılara bakması istenir; burada bu özellik yarar sağlar.",
      ],
      code: kod(`
        SELECT MusteriId, COUNT(*) AS Adet
        INTO #Sayi
        FROM Siparis
        WHERE MusteriId IS NOT NULL
        GROUP BY MusteriId;
        PRINT CONCAT(N'Siparişi olan: ', @@ROWCOUNT);
        SELECT m.AdSoyad, s.Adet
        FROM #Sayi AS s
        INNER JOIN Musteri AS m ON m.MusteriId = s.MusteriId
        WHERE s.Adet > 1;`),
      output: ["Siparişi olan: 4"],
      table: { head: ["AdSoyad", "Adet"], rows: [["Ayla Demir", "2"]] },
    },
  ],
  "tsql.t12-sakli-yordam-stored-procedure": [
    {
      heading: "Varsayılan değerli parametre",
      paragraphs: [
        "@EnAzStok için değer verilmezse 1 kullanılır. İlk çağrı bu yüzden yalnız stokta bulunan içecekleri getirir; stoğu 0 olan Maden suyu gelmez.",
        "Tabloda bu çağrının sonucu var. EXEC UrunAra @KategoriId = 1, @EnAzStok = 20; yazarsan yalnız Ayran kalır. Yordamın içi değişmeden iki farklı ihtiyaç karşılanmış olur.",
      ],
      code: kod(`
        CREATE PROCEDURE UrunAra
            @KategoriId int,
            @EnAzStok int = 1
        AS
        BEGIN
            SELECT Ad, Stok
            FROM Urun
            WHERE KategoriId = @KategoriId AND Stok >= @EnAzStok
            ORDER BY Stok DESC;
        END;
        GO
        EXEC UrunAra @KategoriId = 1;`),
      table: {
        head: ["Ad", "Stok"],
        rows: [
          ["Ayran", "40"],
          ["Süt", "18"],
        ],
      },
    },
  ],
  "tsql.t12-kullanici-tanimli-fonksiyon": [
    {
      heading: "Kargo kuralını tek yerde tutmak",
      paragraphs: [
        "50 ve üstü tutarda kargo ücretsiz, altında 15’tir. Kural fonksiyonda durduğu için sınır değişince yalnız bu tanım güncellenir; fonksiyonu kullanan sorgulara dokunulmaz.",
        "Sınırı mutlaka dene: 48.00 olan Sıvı sabun ücretli, 64.90 olan Pirinç ücretsizdir. Tam 50.00 için >= yazıldığından ücret alınmaz.",
      ],
      code: kod(`
        CREATE FUNCTION dbo.KargoUcreti (@Tutar decimal(10,2))
        RETURNS decimal(10,2)
        AS
        BEGIN
            IF @Tutar >= 50
                RETURN 0;
            RETURN 15;
        END;
        GO
        SELECT Ad, Fiyat, dbo.KargoUcreti(Fiyat) AS Kargo
        FROM Urun
        WHERE KategoriId IN (2, 3)
        ORDER BY UrunId;`),
      table: {
        head: ["Ad", "Fiyat", "Kargo"],
        rows: [
          ["Pirinç", "64.90", "0.00"],
          ["Makarna", "21.50", "15.00"],
          ["Sıvı sabun", "48.00", "15.00"],
          ["Çamaşır suyu", "64.90", "0.00"],
        ],
      },
    },
  ],
  "tsql.t12-tetikleyici": [
    {
      heading: "Tek komut, günlükte iki satır",
      paragraphs: [
        "Dersteki trg_Urun_Fiyat tetikleyicisi kurulu olsun. Aşağıdaki komut iki ürünü birden değiştirir. Tetikleyici bir kez çalışır; inserted ve deleted ikişer satır tutar ve FiyatGunlugu tablosuna iki kayıt yazılır.",
        "Tetikleyicide tek satır varmış gibi SELECT @Id = UrunId FROM inserted yazılsaydı değişkende ürünlerden yalnız biri kalır, ötekinin değişikliği günlüğe girmezdi. Kayıtları INSERT … SELECT ile toplu yaz.",
      ],
      code: kod(`
        UPDATE Urun
        SET Fiyat = Fiyat + 5
        WHERE KategoriId = 2;`),
      table: {
        head: ["UrunId", "Eski", "Yeni"],
        rows: [
          ["3", "64.90", "69.90"],
          ["4", "21.50", "26.50"],
        ],
      },
    },
  ],
  "tsql.t14-try-ve-catch": [
    {
      heading: "Hangi satırlar çalıştı?",
      paragraphs: [
        "99 numaralı ürün olmadığı için ekleme 547 hatası verir. Hatadan sonraki PRINT atlanır, CATCH çalışır, ardından betik END CATCH’ten sonra sürer.",
        "İletileri bu sırayla okumak iyi bir hata ayıklama alışkanlığıdır: son görünen ileti, hatanın hangi adımdan sonra çıktığını gösterir.",
      ],
      code: kod(`
        BEGIN TRY
            PRINT N'1. Ekleme başlıyor';
            INSERT INTO SiparisDetay (DetayId, SiparisId, UrunId, Adet, BirimFiyat)
            VALUES (11, 101, 99, 1, 10);
            PRINT N'2. Ekleme bitti';
        END TRY
        BEGIN CATCH
            PRINT CONCAT(N'Yakalanan hata: ', ERROR_NUMBER());
        END CATCH;
        PRINT N'3. Betik sürüyor';`),
      output: ["1. Ekleme başlıyor", "Yakalanan hata: 547", "3. Betik sürüyor"],
    },
  ],
  "tsql.t14-throw": [
    {
      heading: "İstek stoktan fazlaysa dur",
      paragraphs: [
        "Ayran stoğu 40, istenen miktar 50’dir. SQL Server için bu bir hata değildir; kuralı sen koyarsın. THROW çalışınca satış iletisi yazılmaz, denetim CATCH’e geçer.",
        "50001 numarasını çağıran uygulama tanıyabilir ve kullanıcıya anlaşılır bir mesaj gösterebilir. @Istenen değerini 30 yaparsan yalnız “Satış yapıldı” görünür.",
      ],
      code: kod(`
        DECLARE @Istenen int = 50;
        DECLARE @Stok int;
        SELECT @Stok = Stok FROM Urun WHERE UrunId = 1;
        BEGIN TRY
            IF @Istenen > @Stok
            BEGIN
                THROW 50001, N'Stok yetersiz', 1;
            END;
            PRINT N'Satış yapıldı';
        END TRY
        BEGIN CATCH
            PRINT CONCAT(ERROR_NUMBER(), N': ', ERROR_MESSAGE());
        END CATCH;`),
      output: ["50001: Stok yetersiz"],
    },
  ],
  "tsql.t14-xact-abort-ve-xact-state": [
    {
      heading: "Bozulan işlemi baştan sona izle",
      paragraphs: [
        "Stok önce 5 azalır ve 35 olur. Hareket kaydı var olmayan 99 numaralı ürünü gösterdiği için hata verir. XACT_ABORT açık olduğundan işlem onaylanamaz duruma düşer ve XACT_STATE() −1 döndürür.",
        "ROLLBACK iki adımı birden geri alır. Son sorguda stok yeniden 40’tır: ya ikisi birden kalır ya da hiçbiri.",
      ],
      code: kod(`
        SET XACT_ABORT ON;
        BEGIN TRY
            BEGIN TRANSACTION;
            UPDATE Urun SET Stok = Stok - 5 WHERE UrunId = 1;
            INSERT INTO StokHareketi (HareketId, UrunId, Tarih, Miktar)
            VALUES (8, 99, '2026-12-15', -5);
            COMMIT TRANSACTION;
        END TRY
        BEGIN CATCH
            PRINT CONCAT(N'Durum: ', XACT_STATE());
            IF XACT_STATE() <> 0
                ROLLBACK TRANSACTION;
        END CATCH;
        SELECT Stok FROM Urun WHERE UrunId = 1;`),
      output: ["Durum: -1"],
      table: { head: ["Stok"], rows: [["40"]] },
    },
  ],
};
