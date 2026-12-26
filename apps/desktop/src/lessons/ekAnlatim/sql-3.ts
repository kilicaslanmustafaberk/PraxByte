/**
 * Kısa SQL derslerine eklenen üçüncü grup (0.9.4). Sonuç tabloları birim testinde SQLite ile yürütülerek
 * karşılaştırılır; SQL Server'da ayrıca denenmemiştir.
 */
import { type Ek, kod } from "./tip.ts";

export const EK_3: Record<string, Ek[]> = {
  "tsql.t01-select-from": [
    {
      heading: "Sütun azalır, satır azalmaz",
      paragraphs: [
        "Yalnız öğrencilerin şehri isteniyor. Tabloda 7 satır var, sonuçta da 7 satır olur. Ankara ile İzmir ikişer kez görünür; bilinmeyen şehir NULL diye yazılır.",
        "SELECT hangi sütunların gösterileceğini belirler; satır elemez ve aynı olanları birleştirmez. Yinelenenleri atmayı (DISTINCT) ve satır süzmeyi (WHERE) sonraki derslerde göreceksin.",
      ],
      code: kod(`
        SELECT Sehir
        FROM Ogrenci;`),
      table: {
        head: ["Sehir"],
        rows: [
          ["Ankara"],
          ["İzmir"],
          ["Bursa"],
          ["Ankara"],
          ["NULL"],
          ["Konya"],
          ["İzmir"],
        ],
      },
    },
  ],
  "tsql.t01-hesap-ve-takma-ad": [
    {
      heading: "Hesapta bir değer eksikse",
      paragraphs: [
        "Vize ile final toplanıyor. Mehmet Demir’in (3. kayıt) finali henüz girilmemiş: 40 + NULL’un sonucu 40 değil, NULL’dur. Kayıt sonuçta kalır ama toplamı boştur.",
        "Bu bir hata değildir; SQL bilmediği sayıyla toplam uydurmaz. Boş notu 0 saymak istersen bunu açıkça yazman gerekir. Nasıl yazılacağını COALESCE konusunda göreceksin.",
      ],
      code: kod(`
        SELECT KayitId, Vize, Final, Vize + Final AS Toplam
        FROM DersKaydi;`),
      table: {
        head: ["KayitId", "Vize", "Final", "Toplam"],
        rows: [
          ["1", "70", "80", "150"],
          ["2", "55", "60", "115"],
          ["3", "40", "NULL", "NULL"],
          ["4", "90", "85", "175"],
          ["5", "70", "75", "145"],
          ["6", "65", "70", "135"],
          ["7", "88", "92", "180"],
          ["8", "35", "50", "85"],
          ["9", "NULL", "NULL", "NULL"],
        ],
      },
    },
  ],
  "tsql.t02-where": [
    {
      heading: "“Ankara dışındakiler” ve NULL",
      paragraphs: [
        "Şehri Ankara olmayan öğrencileri istiyorsun. Zeynep Şahin (105) listede yok, çünkü şehri NULL. “Bilinmeyen şehir Ankara’dan farklı mı?” sorusunun cevabı bilinmiyor; WHERE yalnız cevabı doğru olan satırı alır.",
        "Can Er ve Ayşe Yılmaz’ın elenmesi beklenen sonuçtur, Zeynep’in kaybolması ise çoğu zaman fark edilmeyen bir eksiktir. Koşulu yazınca “boş olanlar gelsin mi?” diye ayrıca sor.",
      ],
      code: kod(`
        SELECT OgrenciNo, Ad, Sehir
        FROM Ogrenci
        WHERE Sehir <> N'Ankara';`),
      table: {
        head: ["OgrenciNo", "Ad", "Sehir"],
        rows: [
          ["102", "Mehmet", "İzmir"],
          ["103", "Elif", "Bursa"],
          ["106", "Ayşe", "Konya"],
          ["107", "Deniz", "İzmir"],
        ],
      },
    },
  ],
  "tsql.t02-like": [
    {
      heading: "Metnin ortasını aramak",
      paragraphs: [
        "% işaretini iki yana koyunca parça metnin neresinde olursa olsun bulunur. “Sıvı sabun” listede yok: içinde s ve u var ama yan yana “su” geçmiyor.",
        "Tersi için NOT LIKE yazılır. O zaman da adı NULL olan satır gelmez; LIKE bilinmeyen metin için ne doğru ne yanlış der.",
      ],
      code: kod(`
        SELECT UrunId, Ad
        FROM Urun
        WHERE Ad LIKE N'%su%';`),
      table: {
        head: ["UrunId", "Ad"],
        rows: [
          ["2", "Maden suyu"],
          ["6", "Çamaşır suyu"],
        ],
      },
    },
  ],
  "tsql.t09-insert": [
    {
      heading: "Bir ekibi projeye toplu eklemek",
      paragraphs: [
        "Satış departmanındaki herkes 3 numaralı projeye atanacak. Kişileri tek tek yazmak yerine INSERT’in altına bir SELECT koyarsın. SELECT kaç satır döndürürse tabloya o kadar satır eklenir.",
        "SELECT’teki 3 ile 0 sabit değerlerdir; her satıra aynen yazılır. Yalnız CalisanId tablodan gelir. Önce SELECT kısmını tek başına çalıştırıp doğru kişilerin geldiğine bakmak iyi bir alışkanlıktır.",
      ],
      code: kod(`
        INSERT INTO ProjeCalisan (ProjeId, CalisanId, Saat)
        SELECT 3, CalisanId, 0
        FROM Calisan
        WHERE DepartmanId = 1;
        SELECT ProjeId, CalisanId, Saat
        FROM ProjeCalisan
        WHERE ProjeId = 3
        ORDER BY CalisanId;`),
      table: {
        head: ["ProjeId", "CalisanId", "Saat"],
        rows: [
          ["3", "3", "0"],
          ["3", "4", "0"],
        ],
      },
    },
  ],
  "tsql.t09-where-unutmanin-sonucu": [
    {
      heading: "Silmeden önce aynı koşulla bak",
      paragraphs: [
        "Ayran’ın yanlış girilen çıkış hareketleri silinecek. DELETE yazmadan önce aynı WHERE ile SELECT çalıştırırsın. İki satır görüyorsan DELETE de iki satır silecektir.",
        "Sonra yalnız ilk satırı değiştirirsin: SELECT … yerine DELETE yazılır, FROM ve WHERE olduğu gibi kalır. Koşulu yeniden yazmadığın için arada yanlış yapma olasılığı azalır.",
      ],
      code: kod(`
        SELECT HareketId, UrunId, Miktar
        FROM StokHareketi
        WHERE UrunId = 1 AND Miktar < 0;`),
      table: {
        head: ["HareketId", "UrunId", "Miktar"],
        rows: [
          ["2", "1", "-4"],
          ["7", "1", "-6"],
        ],
      },
    },
  ],
  "tsql.t10-create-table": [
    {
      heading: "Ürün etiketleri: aynı ikili bir kez yazılır",
      paragraphs: [
        "Bir ürünün birden çok etiketi, bir etiketin birden çok ürünü olabilir. Tekrar etmemesi gereken tek bir sütun değil, ikilinin kendisidir. Birincil anahtar bu yüzden iki sütunla kurulur.",
        "1 numara iki kez, “soğuk” iki kez geçiyor ve bu sorun değil. (1, N'soğuk') ikilisini bir kez daha eklemek ise birincil anahtar hatası verir.",
      ],
      code: kod(`
        CREATE TABLE UrunEtiket (
            UrunId int NOT NULL,
            Etiket nvarchar(20) NOT NULL,
            PRIMARY KEY (UrunId, Etiket)
        );
        INSERT INTO UrunEtiket (UrunId, Etiket)
        VALUES (1, N'soğuk'), (1, N'yöresel'), (7, N'soğuk');
        SELECT UrunId, Etiket
        FROM UrunEtiket
        ORDER BY UrunId, Etiket;`),
      table: {
        head: ["UrunId", "Etiket"],
        rows: [
          ["1", "soğuk"],
          ["1", "yöresel"],
          ["7", "soğuk"],
        ],
      },
    },
  ],
  "tsql.t10-check-unique-ve-default": [
    {
      heading: "Üç kural bir tabloda",
      paragraphs: [
        "İndirim kuponlarının kodu tekrar etmemeli, kalan kullanım sayısı eksiye düşmemeli, yazılmazsa 1 sayılmalı. Kuralları tabloya koyunca hangi program kayıt eklerse eklesin geçerli olur.",
        "İlk satırda Kalan yazılmadığı için varsayılan değer 1 geldi. Kalan için -1 yazmak CK_Kupon_Kalan, aynı kodu yeniden yazmak UQ_Kupon_Kod adlı kuralın hatasını verir. Ad verdiğin için iletiden hangi kuralın bozulduğu anlaşılır.",
      ],
      code: kod(`
        CREATE TABLE Kupon (
            KuponId int PRIMARY KEY,
            Kod nvarchar(20) NOT NULL CONSTRAINT UQ_Kupon_Kod UNIQUE,
            Kalan int NOT NULL DEFAULT 1,
            CONSTRAINT CK_Kupon_Kalan CHECK (Kalan >= 0)
        );
        INSERT INTO Kupon (KuponId, Kod) VALUES (1, N'KIS10');
        INSERT INTO Kupon (KuponId, Kod, Kalan) VALUES (2, N'OKUL', 50);
        SELECT KuponId, Kod, Kalan
        FROM Kupon
        ORDER BY KuponId;`),
      table: {
        head: ["KuponId", "Kod", "Kalan"],
        rows: [
          ["1", "KIS10", "1"],
          ["2", "OKUL", "50"],
        ],
      },
    },
  ],
  "tsql.t10-alter-table-ve-drop": [
    {
      heading: "Dolu tabloya sütun eklemek",
      paragraphs: [
        "Uye tablosunda üç kayıt varken telefon sütunu ekleniyor. Var olan kayıtların telefonunu kimse bilmiyor, bu yüzden sütun NULL kabul etmeli. NOT NULL yazıp varsayılan değer vermezsen SQL Server komutu reddeder: eski satırlara ne yazacağını bilemez.",
        "Sütunu ekleyen komut ile onu kullanan sorgunun arasında GO var. SQL Server bir yığını çalıştırmadan önce sütun adlarını denetler; ikisi aynı yığında olsaydı “geçersiz sütun adı” hatası alırdın.",
      ],
      code: kod(`
        ALTER TABLE Uye ADD Telefon nvarchar(20) NULL;
        GO
        SELECT UyeId, AdSoyad, Telefon
        FROM Uye
        ORDER BY UyeId;`),
      table: {
        head: ["UyeId", "AdSoyad", "Telefon"],
        rows: [
          ["1", "Burak Ak", "NULL"],
          ["2", "Selma Ok", "NULL"],
          ["3", "İlker Su", "NULL"],
        ],
      },
    },
  ],
  "tsql.t10-iliski-turleri-ve-er": [
    {
      heading: "Ara tabloyu iki yönden okumak",
      paragraphs: [
        "DersKaydi tek bir tablodur ama iki soruyu da cevaplar: “Bu öğrenci hangi dersleri alıyor?” ve “Bu dersi kaç öğrenci alıyor?”. Aşağıda ikinci soru soruluyor.",
        "LEFT JOIN yazıldığı için kaydı olmayan Sanat Tarihi dersi de 0 ile listede kalır. COUNT(*) yazsaydın bu dersin sayısı 1 görünürdü; çünkü eşleşmeyen ders de sonuçta bir satırdır.",
      ],
      code: kod(`
        SELECT d.Kod, COUNT(k.KayitId) AS OgrenciSayisi
        FROM Ders AS d
        LEFT JOIN DersKaydi AS k ON k.DersId = d.DersId
        GROUP BY d.DersId, d.Kod
        ORDER BY d.DersId;`),
      table: {
        head: ["Kod", "OgrenciSayisi"],
        rows: [
          ["BIL101", "3"],
          ["MAT101", "4"],
          ["MIM201", "2"],
          ["SEC110", "0"],
        ],
      },
    },
  ],
  "tsql.t10-normallestirme": [
    {
      heading: "Ayrılan bilgiyi yeniden bir araya getirmek",
      paragraphs: [
        "Tablolar ayrılınca kasiyerin görmek istediği tek parça liste kaybolmaz; JOIN ile istediğin an kurulur. Müşterinin adı bir yerde, ürünün adı bir yerde durur ama sonuçta yan yana görünür.",
        "Ayla Demir’in adı iki satırda yazıyor. Bu bir tekrar gibi görünse de tabloda değil, yalnız sonuçta tekrar ediyor. Adı düzeltmek için Musteri tablosunda tek satırı değiştirmek yeter.",
      ],
      code: kod(`
        SELECT s.SiparisId, m.AdSoyad, u.Ad AS Urun, d.Adet
        FROM SiparisDetay AS d
        JOIN Siparis AS s ON s.SiparisId = d.SiparisId
        JOIN Musteri AS m ON m.MusteriId = s.MusteriId
        JOIN Urun AS u ON u.UrunId = d.UrunId
        WHERE s.SiparisId IN (101, 102)
        ORDER BY d.DetayId;`),
      table: {
        head: ["SiparisId", "AdSoyad", "Urun", "Adet"],
        rows: [
          ["101", "Ayla Demir", "Ayran", "4"],
          ["101", "Ayla Demir", "Makarna", "2"],
          ["102", "Kaan Yurt", "Pirinç", "1"],
          ["102", "Kaan Yurt", "Ayran", "2"],
        ],
      },
    },
  ],
  "tsql.t11-begin-commit-ve-rollback": [
    {
      heading: "Vazgeçince ne kalır?",
      paragraphs: [
        "Temel gıda ürünlerinin stoğu yanlışlıkla sıfırlanıyor. İşlem açık olduğu için ROLLBACK yazınca iki ürün de eski sayısına döner: Pirinç 25, Makarna 60.",
        "UPDATE ile ROLLBACK arasında aynı oturumda SELECT çalıştırsaydın iki stoğu da 0 görürdün. Kendi yaptığın değişikliği onaylamadan da görürsün; başkaları varsayılan ayarda onaylanmamış değeri okumaz.",
      ],
      code: kod(`
        BEGIN TRANSACTION;
        UPDATE Urun
        SET Stok = 0
        WHERE KategoriId = 2;
        ROLLBACK TRANSACTION;
        SELECT Ad, Stok
        FROM Urun
        WHERE KategoriId = 2
        ORDER BY UrunId;`),
      table: {
        head: ["Ad", "Stok"],
        rows: [
          ["Pirinç", "25"],
          ["Makarna", "60"],
        ],
      },
    },
  ],
  "tsql.t12-while-dongusu": [
    {
      heading: "Döngü kurmadan yürüyen toplam",
      paragraphs: [
        "“Her hareketten sonra stokta kaç Ayran kaldı?” sorusu ilk bakışta döngü ister: sıradaki satırı al, toplama ekle, yaz. Pencere fonksiyonu aynı işi tek sorguda yapar. SUM(…) OVER (ORDER BY …), her satırda o satıra kadarki değerleri toplar.",
        "WHILE’ı satırları dolaşmak için değil, gerçekten yinelenen işler için kullan: işi parçalara bölmek, belirli sayıda yeniden denemek ya da deneme verisi üretmek gibi.",
      ],
      code: kod(`
        SELECT HareketId, Miktar,
               SUM(Miktar) OVER (ORDER BY HareketId) AS Kalan
        FROM StokHareketi
        WHERE UrunId = 1
        ORDER BY HareketId;`),
      table: {
        head: ["HareketId", "Miktar", "Kalan"],
        rows: [
          ["1", "60", "60"],
          ["2", "-4", "56"],
          ["7", "-6", "50"],
        ],
      },
    },
  ],
  "tsql.t12-gorunum-view": [
    {
      heading: "Hesaplanmış görünümü süzmek",
      paragraphs: [
        "Görünüm her kategorinin ürün sayısını ve toplam stoğunu verir. Dışarıdaki sorgu bu hazır tabloyu süzer. Toplama koşulu yazdığın hâlde HAVING gerekmedi: dıştan bakınca ToplamStok sıradan bir sütundur.",
        "GO, görünümü oluşturan komutu ondan sonraki sorgudan ayırır. CREATE VIEW kendi yığınında tek başına durmalıdır.",
      ],
      code: kod(`
        CREATE VIEW KategoriOzeti AS
        SELECT KategoriId, COUNT(*) AS UrunSayisi, SUM(Stok) AS ToplamStok
        FROM Urun
        WHERE KategoriId IS NOT NULL
        GROUP BY KategoriId;
        GO
        SELECT KategoriId, UrunSayisi, ToplamStok
        FROM KategoriOzeti
        WHERE ToplamStok >= 50
        ORDER BY KategoriId;`),
      table: {
        head: ["KategoriId", "UrunSayisi", "ToplamStok"],
        rows: [
          ["1", "3", "58"],
          ["2", "2", "85"],
        ],
      },
    },
  ],
  "tsql.t13-dizin-index": [
    {
      heading: "Dizin sonucu değil, yolu değiştirir",
      paragraphs: [
        "Bir müşterinin siparişleri tarih sırasıyla isteniyor. (MusteriId, Tarih) dizininde müşterinin satırları yan yana ve tarih sırasındadır; SQL Server bu kısmı okur, ayrıca sıralama yapması gerekmeyebilir.",
        "Dizini oluşturmadan önce de sonra da aynı iki satır gelir. Dizin eklediğinde sonucun değiştiyse sorgunda başka bir sorun vardır; çoğu zaman ORDER BY yazılmamıştır ve satırların sırası rastlantıya kalmıştır.",
      ],
      code: kod(`
        CREATE INDEX IX_Siparis_Musteri_Tarih
        ON Siparis (MusteriId, Tarih);
        SELECT SiparisId, Tarih
        FROM Siparis
        WHERE MusteriId = 1
        ORDER BY Tarih;`),
      table: {
        head: ["SiparisId", "Tarih"],
        rows: [
          ["101", "2026-11-02"],
          ["103", "2026-11-20"],
        ],
      },
    },
  ],
  "tsql.t13-aranabilir-sargable-kosul": [
    {
      heading: "Yıl koşulunu aralığa çevirmek",
      paragraphs: [
        "“2020’de işe girenler” isteği ilk akla gelen biçimiyle YEAR(IseGiris) = 2020 diye yazılır. Doğru sonuç verir ama IseGiris dizininde doğrudan o yıla inilemez.",
        "Aynı yılı iki sınırla anlat: ilk gün dahil, sonraki yılın ilk günü hariç. Üst sınırı '2020-12-31' yazıp <= kullanmak date sütununda doğru çalışır, saat de tutan bir sütunda ise yılın son gününü kaçırır.",
      ],
      code: kod(`
        SELECT AdSoyad, IseGiris
        FROM Calisan
        WHERE IseGiris >= '2020-01-01'
          AND IseGiris < '2021-01-01';`),
      table: {
        head: ["AdSoyad", "IseGiris"],
        rows: [["Lale Şen", "2020-11-23"]],
      },
    },
  ],
};
