/** SQL terimlerinin sözlük ekleri (0.9.5). Standart SQL örneklerini birim testi ders tablolarında çalıştırır. */
import { terimEki as t } from "./terimEkleri.ts";
import type { TerimEki } from "./terimler.ts";

export const SQL_TERIMLERI: Record<string, TerimEki> = {
  "tsql|data": t(
    "INSERT INTO Kategori (KategoriId, Ad)\nVALUES (90, N'Kırtasiye'); -- 90 ve Kırtasiye birer veridir",
    "Sorgu, karar ve rapor bu ham bilgiden üretilir.",
    'Veriyi bilgi sanmak. 25 tek başına bir şey anlatmaz; "25 °C" ya da "25 lira" anlatır.',
  ),
  "tsql|database management system": t(
    "SELECT @@VERSION; -- bağlı olduğun SQL Server'ın sürümü",
    "Aynı veriyi çok kişinin güvenle ve birbirini bozmadan kullanmasını sağlar.",
    "Yazılımla veritabanını aynı saymak. SQL Server yazılımdır, içinde birçok veritabanı bulunur.",
    [
      "tsql|database",
      "Veritabanı verinin durduğu yerdir; sistem onu yöneten yazılımdır.",
    ],
  ),
  "tsql|relational database": t(
    "SELECT u.Ad, k.Ad AS Kategori\nFROM Urun AS u\nJOIN Kategori AS k ON k.KategoriId = u.KategoriId;",
    "Aynı bilgiyi bir kez saklatır, gerektiğinde ortak değerle birleştirir.",
    "Bütün bilgiyi tek geniş tabloya koymak. Aynı ad çok yerde yazılır ve birinde eski kalır.",
  ),
  "tsql|scale": t(
    "SELECT CAST(12.345 AS decimal(8, 2)); -- 12.35",
    "Paranın kuruş basamağı gibi, noktadan sonra kaç basamak tutulacağını belirler.",
    "decimal yazıp ölçeği vermemek. Varsayılan ölçek 0'dır ve kuruşlar kaybolur.",
    [
      "tsql|precision",
      "Duyarlık toplam basamak sayısıdır; ölçek yalnız noktadan sonrakileri sayar.",
    ],
  ),
  "tsql|precision": t(
    "SELECT CAST(1234.5 AS decimal(6, 2)); -- 1234.50",
    "Sütuna sığacak en büyük sayıyı belirler.",
    "decimal(4, 2) türüne 1234.5 yazmak. Noktadan önce yalnız iki basamak kalır ve taşma hatası oluşur.",
    ["tsql|scale", "Ölçek, bu basamakların kaçının noktadan sonra olduğudur."],
  ),
  "tsql|literal": t(
    "SELECT Ad FROM Urun\nWHERE Fiyat > 25 AND Ad <> N'Süt';",
    "Koşula ya da sonuca doğrudan bir değer yazdırır.",
    "Metni tırnaksız yazmak. Süt sözcüğü sütun adı sayılır ve hata oluşur.",
  ),
  "tsql|unique": t(
    "CREATE TABLE Kart (\n  KartNo int UNIQUE,\n  Ad nvarchar(50)\n);",
    "E-posta ya da kart numarası gibi yinelenmemesi gereken değeri korur.",
    "Birincil anahtar yerine koymak. SQL Server'da UNIQUE sütun bir tane NULL kabul eder.",
    [
      "tsql|primary key",
      "Birincil anahtar satırı tanıtır ve boş olamaz; tabloda bir tanedir.",
    ],
  ),
  "tsql|relationship": t(
    "SELECT o.Ad, b.Ad AS Bolum\nFROM Ogrenci AS o\nJOIN Bolum AS b ON b.BolumId = o.BolumId;",
    "Bilgiyi yinelemeden iki tabloyu birlikte kullandırır.",
    "Tabloları adlarına göre eşlemek. İlişki değişmeyen numarayla kurulur; ad değişebilir.",
  ),
  "tsql|not null": t(
    "CREATE TABLE Salon (\n  SalonId int NOT NULL,\n  Ad nvarchar(50) NOT NULL\n);",
    "Adı olmayan öğrenci gibi eksik kayıtların girilmesini önler.",
    "Boş metni engellediğini sanmak. '' bir değerdir; onu CHECK kısıtı engeller.",
    ["tsql|null", "NULL değerin bilinmediğini gösterir."],
  ),
  "tsql|unknown": t(
    "SELECT COUNT(*) FROM Kitap\nWHERE OduncAlan = NULL; -- 0: hiçbir satır doğru sayılmaz",
    "NULL içeren satırların sonuçta neden görünmediğini açıklar.",
    "= NULL yazmak. Doğrusu IS NULL'dur.",
  ),
  "tsql|structured query language": t(
    "SELECT Ad, Fiyat FROM Urun WHERE Stok > 0;",
    "Nasıl bulunacağını değil, neyi istediğini yazdırır; yolu sistem seçer.",
    "SQL ile SQL Server'ı aynı saymak. İlki dildir, ikincisi o dili kullanan bir üründür.",
    [
      "tsql|transact-sql",
      "T-SQL, standarda Microsoft'un eklediği özellikleri de içerir.",
    ],
  ),
  "tsql|transact-sql": t(
    "SELECT TOP (3) Ad, Fiyat\nFROM Urun\nORDER BY Fiyat DESC;",
    "SQL Server'da değişken, koşul ve hata yakalama gibi ek olanaklar verir.",
    "Buradaki yazımı başka üründe aynen denemek. TOP yerine örneğin PostgreSQL'de LIMIT kullanılır.",
    [
      "tsql|structured query language",
      "Standart SQL, ürünlerin ortak temelidir.",
    ],
  ),
  "tsql|sql server management studio": t(
    "-- SSMS'te sorguyu yazıp F5 ile çalıştırırsın.\nSELECT Ad FROM Bolum;",
    "Tabloları görmek, sorgu denemek ve planı incelemek için kullanılır.",
    "SSMS kurunca veritabanı sunucusunun da kurulduğunu sanmak. SSMS yalnız bağlanan programdır.",
  ),
  "tsql|dialect": t(
    "SELECT TOP (2) Ad FROM Urun; -- SQL Server\n-- SELECT Ad FROM Urun LIMIT 2;   SQLite, PostgreSQL, MySQL",
    "Başka bir üründe örnek ararken yazımın neden değiştiğini açıklar.",
    "İnternette bulunan sorguyu ürününe bakmadan kullanmak.",
  ),
  "tsql|select": t(
    "SELECT Ad, Soyad FROM Ogrenci;",
    "Yalnız gereken sütunları getirir.",
    "Her yerde SELECT * yazmak. Gereksiz veri taşınır ve tabloya sütun eklenince sonuç değişir.",
  ),
  "tsql|from": t(
    "SELECT Ad FROM Ders;",
    "Sorgunun hangi tablodan okuyacağını belirler; mantıksal sırada ilk bu bölüm işlenir.",
    "FROM'da takma ad verip SELECT'te eski tablo adını kullanmak. Takma ad verilince o geçerlidir.",
  ),
  "tsql|result set": t(
    "SELECT Sehir, COUNT(*) AS Adet\nFROM Musteri\nGROUP BY Sehir;",
    "Sorgunun ne döndürdüğünü satır ve sütun olarak düşündürür.",
    "Sonucu değiştirmenin tabloyu değiştireceğini sanmak. SELECT tabloya dokunmaz.",
  ),
  "tsql|clause": t(
    "SELECT Ad          -- SELECT bölümü\nFROM Urun          -- FROM bölümü\nWHERE Fiyat < 50   -- WHERE bölümü\nORDER BY Ad;       -- ORDER BY bölümü",
    "Uzun sorguyu parça parça okumayı sağlar.",
    "Bölümleri yanlış sırada yazmak. WHERE, GROUP BY'dan önce gelir.",
  ),
  "tsql|expression": t(
    "SELECT Ad, Fiyat * 1.20 AS KdvliFiyat\nFROM Urun;",
    "Tabloda bulunmayan bir değeri sorgu sırasında hesaplatır.",
    "İfadeye ad vermemek. Sonuçta sütun adsız kalır.",
  ),
  "tsql|search condition": t(
    "SELECT Ad FROM Urun\nWHERE Stok < 20 AND Fiyat > 10;",
    "Hangi satırların sonuca gireceğine karar verdirir.",
    "Bilinmiyor sonucunu unutmak. WHERE yalnız doğru olan satırı alır.",
  ),
  "tsql|comparison operator": t(
    "SELECT Ad FROM Ders WHERE Kredi >= 4;",
    "Değerleri büyüklük ve eşitlik yönünden karşılaştırır.",
    "Eşit değil için NULL satırların da geleceğini sanmak. <> koşulu NULL için bilinmiyor verir.",
  ),
  "tsql|and": t(
    "SELECT Ad FROM Ogrenci\nWHERE Sinif = 2 AND Sehir = N'Ankara';",
    "Bütün koşulları sağlayan satırları seçer.",
    '"Ankara ve İzmir\'dekiler" için AND yazmak. Bir satırın şehri ikisi birden olamaz; OR ya da IN gerekir.',
    ["tsql|or", "OR'da koşullardan biri yeter."],
  ),
  "tsql|or": t(
    "SELECT Ad FROM Ogrenci\nWHERE (Sehir = N'Ankara' OR Sehir = N'İzmir')\n  AND Sinif = 2;",
    "Seçeneklerden birini sağlayan satırları getirir.",
    "AND ile birlikte ayraçsız yazmak. AND önce uygulanır ve sonuç değişir.",
    ["tsql|and", "AND'de bütün koşullar gerekir."],
  ),
  "tsql|not": t(
    "SELECT Ad FROM Urun\nWHERE NOT (Fiyat > 50);",
    "Koşulun tersini yazdırır.",
    "NULL satırların da geleceğini sanmak. Bilinmiyorun tersi yine bilinmiyordur.",
  ),
  "tsql|precedence": t(
    "SELECT 2 + 3 * 4;   -- 14\nSELECT (2 + 3) * 4; -- 20",
    "Ayraçsız koşulun nasıl okunacağını belirler: önce NOT, sonra AND, en son OR.",
    "OR ve AND'i ayraçsız karıştırmak.",
  ),
  "tsql|pattern": t(
    "SELECT Ad FROM Urun\nWHERE Ad LIKE N'%lu%'; -- içinde \"lu\" geçenler",
    "Metnin tamamı bilinmediğinde arama yaptırır.",
    "Deseni = ile kullanmak. = işareti % karakterini sıradan bir karakter sayar.",
    ["tsql|wildcard", "Joker, desenin içindeki % ve _ işaretleridir."],
  ),
  "tsql|is not null": t(
    "SELECT Ad FROM Kitap\nWHERE OduncAlan IS NOT NULL; -- ödünçte olanlar",
    "Yalnız değeri bilinen satırları seçer.",
    "<> NULL yazmak. Sonuç her zaman boş kalır.",
  ),
  "tsql|ascending": t(
    "SELECT Ad, Fiyat FROM Urun\nORDER BY Fiyat ASC;",
    "En ucuzdan ya da en eskiden başlayan liste verir.",
    "ORDER BY yazmadan sıranın korunacağını sanmak. Yazılmazsa sıra güvence altında değildir.",
    ["tsql|descending", "DESC tersini yapar."],
  ),
  "tsql|descending": t(
    "SELECT Ad, Ortalama FROM Ogrenci\nORDER BY Ortalama DESC;",
    "En yüksek not ya da en yeni kayıt gibi listeleri verir.",
    "DESC'in bütün sütunlara uygulandığını sanmak. Yalnız yazıldığı sütunu etkiler.",
    ["tsql|ascending", "ASC varsayılandır."],
  ),
  "tsql|with ties": t(
    "SELECT TOP (3) WITH TIES Ad, Fiyat\nFROM Urun\nORDER BY Fiyat DESC;",
    "Üçüncüyle aynı fiyattaki ürünün haksız yere dışarıda kalmasını önler.",
    "ORDER BY yazmamak. WITH TIES sıralama olmadan hata verir.",
  ),
  "tsql|function": t(
    "SELECT UPPER(N'bil101'), LEN(N'Ayran'); -- BIL101 ve 5",
    "Sık yapılan işi hazır olarak sunar.",
    "WHERE'de sütunu gereksiz yere fonksiyona sokmak. Dizin aramada kullanılamayabilir.",
  ),
  "tsql|argument": t(
    "SELECT ROUND(12.345, 1);\n-- 12.345 ve 1 bağımsız değişkendir",
    "Fonksiyona hangi değerle çalışacağını söyler.",
    "Sırayı karıştırmak. DATEDIFF'te önce başlangıç, sonra bitiş yazılır.",
  ),
  "tsql|concatenation": t(
    "SELECT CONCAT(Ad, N' ', Soyad) AS AdSoyad\nFROM Ogrenci;",
    "Ad ve soyadı tek sütunda gösterir.",
    "+ ile birleştirirken NULL'u unutmak. Parçalardan biri NULL ise sonuç da NULL olur; CONCAT boş sayar.",
  ),
  "tsql|rounding": t(
    "SELECT ROUND(2.567, 2); -- 2.570",
    "Sonucu okunur basamak sayısına indirir.",
    "Ara hesapta yuvarlamak. Küçük farklar toplamda büyür; en sonda yuvarla.",
  ),
  "tsql|integer division": t(
    "SELECT 7 / 2;   -- 3\nSELECT 7 / 2.0; -- 3.5",
    "Oran hesabında sonucun neden 0 çıktığını açıklar.",
    "Oranı iki tam sayıyla hesaplamak. Birini 1.0 ile çarp.",
    [
      "cpp|integer division",
      "C++'ta da aynıdır; JavaScript'te 7 / 2 ise 3.5 verir.",
    ],
  ),
  "tsql|datepart": t(
    "SELECT DATEPART(month, '2026-11-02'); -- 11",
    "Tarihin yalnız gereken bölümünü verir.",
    "Ay süzerken yılı unutmak. Her yılın kasımı birlikte gelir.",
  ),
  "tsql|date add": t(
    "SELECT DATEADD(day, 14, '2026-09-10'); -- 24 Eylül 2026",
    "Son teslim tarihi gibi ileri ya da geri tarihleri hesaplar.",
    "Ayın son gününü unutmak. 31 Ocak'a bir ay eklenince şubatın son günü gelir.",
    ["tsql|date difference", "DATEDIFF iki tarihin arasını ölçer."],
  ),
  "tsql|explicit conversion": t(
    "SELECT CAST('12' AS int) + 1; -- 13",
    "Hangi türe geçildiğini okuyana açıkça gösterir.",
    "Çevrilemeyen metinde CAST kullanmak. TRY_CAST hata yerine NULL verir.",
    ["tsql|implicit conversion", "Örtük dönüşümü SQL Server kendisi yapar."],
  ),
  "tsql|implicit conversion": t(
    "SELECT '5' + 1; -- 6: metin sayıya çevrilir",
    "Beklenmeyen hataların ve yavaş aramaların sık nedenidir.",
    "Sayı sütununu metinle karşılaştırmak. Sütun ile değerin türü aynı olmalıdır.",
    ["tsql|explicit conversion", "Açık dönüşümde türü sen yazarsın."],
  ),
  "tsql|data type precedence": t(
    "SELECT 1 + 2.5; -- int, decimal'e çevrilir: 3.5",
    "İki tür birleşince sonucun türünü söyler.",
    "Metnin sayıyı metne çevireceğini sanmak. int önceliği yüksektir; 'abc' + 1 hata verir.",
  ),
  "tsql|isnull": t(
    "SELECT Ad, ISNULL(OduncAlan, 0) AS UyeId\nFROM Kitap;",
    "Raporda boş yerine anlamlı bir değer gösterir.",
    "Uzun yedek metin vermek. Sonuç ilk değerin türündedir ve metin kesilebilir.",
    ["tsql|coalesce", "COALESCE ikiden çok seçenek alır ve standarttır."],
  ),
  "tsql|count": t(
    "SELECT COUNT(*) FROM Siparis; -- 6",
    "Kaç satır olduğunu söyler.",
    "JOIN sonrasında kişi saymak için kullanmak. Çoğalan satırları da sayar; COUNT(DISTINCT ...) gerekebilir.",
    ["tsql|count of values", "COUNT(sütun) NULL olanları saymaz."],
  ),
  "tsql|average": t(
    "SELECT AVG(Ortalama) FROM Ogrenci;",
    "Grubun genel düzeyini tek sayıyla gösterir.",
    "NULL'un 0 sayıldığını sanmak. NULL olan satır hem toplamın hem bölenin dışındadır.",
  ),
  "tsql|group": t(
    "SELECT BolumId, COUNT(*) AS Ogrenci\nFROM Ogrenci\nGROUP BY BolumId;",
    "Hesabı her bölüm ya da ay için ayrı yaptırır.",
    "Grubun içindeki tek bir satırın adını istemek. Grupta birçok ad olabilir.",
  ),
  "tsql|summary row": t(
    "SELECT Durum, COUNT(*) AS Adet\nFROM Siparis\nGROUP BY Durum; -- her durum için bir satır",
    "Çok sayıda kaydı okunur bir özete indirir.",
    "Ayrıntı satırlarının da geleceğini sanmak. Onlar özet satırında birleşir.",
  ),
  "tsql|logical processing order": t(
    "SELECT Fiyat * 2 AS Iki\nFROM Urun\nORDER BY Iki; -- takma ad burada kullanılabilir, WHERE'de kullanılamaz",
    "Takma adın hangi bölümde geçerli olduğunu açıklar: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.",
    "SELECT'te verilen takma adı WHERE'de kullanmak.",
  ),
  "tsql|count of values": t(
    "SELECT COUNT(*) AS Kitap, COUNT(OduncAlan) AS Oduncte\nFROM Kitap;",
    "Kaç satırda gerçekten değer bulunduğunu söyler.",
    "Satır sayısı isterken kullanmak. NULL olan satırlar sayılmaz.",
    ["tsql|count", "COUNT(*) bütün satırları sayar."],
  ),
  "tsql|ignore nulls": t(
    "SELECT AVG(Final) FROM DersKaydi; -- finali NULL olan kayıt hesaba girmez",
    "Ortalamanın neden beklediğinden yüksek çıktığını açıklar.",
    "Girmeyenleri 0 saymak isterken COALESCE(Final, 0) yazmamak.",
  ),
  "tsql|completeness": t(
    "SELECT 100.0 * COUNT(Final) / COUNT(*) AS DoluYuzde\nFROM DersKaydi;",
    "Sonuca ne kadar güvenebileceğini gösterir.",
    "100 yazıp tam sayı bölmesi yapmak. 100.0 yazılır.",
  ),
  "tsql|on": t(
    "SELECT d.Ad, g.AdSoyad\nFROM Ders AS d\nJOIN OgretimGorevlisi AS g ON g.GorevliId = d.GorevliId;",
    "Hangi satırın hangi satırla eşleşeceğini belirler.",
    "LEFT JOIN'de sağ tablonun koşulunu WHERE'e yazmak. Eşi olmayan satırlar kaybolur; koşul ON'a yazılır.",
    ["tsql|where", "WHERE, birleştirme bittikten sonra süzer."],
  ),
  "tsql|outer join": t(
    "SELECT m.AdSoyad, s.SiparisId\nFROM Musteri AS m\nLEFT JOIN Siparis AS s ON s.MusteriId = m.MusteriId;",
    "Siparişi olmayan müşteriyi de listede tutar.",
    "Eşi olmayan satırda NULL geleceğini unutup hesap yapmak.",
  ),
  "tsql|unmatched row": t(
    "SELECT m.AdSoyad\nFROM Musteri AS m\nLEFT JOIN Siparis AS s ON s.MusteriId = m.MusteriId\nWHERE s.SiparisId IS NULL;",
    "Hiç sipariş vermeyen müşteri gibi eksikleri buldurur.",
    "INNER JOIN ile aramak. Eşi olmayan satır o sonuca hiç girmez.",
  ),
  "tsql|right outer join": t(
    "SELECT k.Ad, u.Ad AS Urun\nFROM Urun AS u\nRIGHT JOIN Kategori AS k ON k.KategoriId = u.KategoriId;",
    "Ürünü olmayan kategoriyi de gösterir.",
    "LEFT ve RIGHT'ı aynı sorguda karıştırmak. Tabloların yerini değiştirip hep LEFT yazmak daha kolay okunur.",
    ["tsql|left outer join", "LEFT JOIN soldaki tabloyu korur."],
  ),
  "tsql|full outer join": t(
    "SELECT m.Sehir AS MusteriSehri, t.Sehir AS TedarikciSehri\nFROM Musteri AS m\nFULL JOIN Tedarikci AS t ON t.Sehir = m.Sehir;",
    "İki listeyi karşılaştırıp yalnız birinde bulunanları gösterir.",
    "Eşi olmayan yanın NULL geleceğini unutmak.",
  ),
  "tsql|cross join": t(
    "SELECT b.Ad, k.Ad AS Kategori\nFROM Bolum AS b\nCROSS JOIN Kategori AS k; -- 4 x 4 = 16 satır",
    "Her gün ile her saat gibi bütün eşleşmeleri üretir.",
    "Büyük tablolarda kullanmak. Satır sayıları çarpılır.",
  ),
  "tsql|hierarchy": t(
    "SELECT c.AdSoyad, y.AdSoyad AS Yonetici\nFROM Calisan AS c\nLEFT JOIN Calisan AS y ON y.CalisanId = c.YoneticiId;",
    "Yönetici ve çalışan gibi basamaklı ilişkiyi tek tabloda tutar.",
    "INNER JOIN kullanmak. En üstteki kişinin yöneticisi yoktur ve listeden düşer.",
  ),
  "tsql|self-referencing foreign key": t(
    "CREATE TABLE Klasor (\n  KlasorId int PRIMARY KEY,\n  UstId int REFERENCES Klasor (KlasorId)\n);",
    "Üst kaydın gerçekten var olmasını sağlar.",
    "UstId sütununu NOT NULL yapmak. En üstteki kayıt eklenemez.",
  ),
  "tsql|many-to-many": t(
    "SELECT o.Ad, d.Ad AS Ders\nFROM Ogrenci AS o\nJOIN DersKaydi AS k ON k.OgrenciNo = o.OgrenciNo\nJOIN Ders AS d ON d.DersId = k.DersId;",
    "Öğrenci ile ders gibi iki yönü de çoklu olan ilişkiyi anlatır.",
    "Dersleri tek sütunda virgülle tutmak. Aramak ve düzeltmek zorlaşır; ara tablo gerekir.",
    [
      "tsql|one-to-many",
      "Bire çokta yalnız bir taraf çokludur ve ara tablo gerekmez.",
    ],
  ),
  "tsql|join chain": t(
    "SELECT m.AdSoyad, u.Ad\nFROM Musteri AS m\nJOIN Siparis AS s ON s.MusteriId = m.MusteriId\nJOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId\nJOIN Urun AS u ON u.UrunId = d.UrunId;",
    "Birbirine doğrudan bağlı olmayan tabloları adım adım bağlar.",
    "Bütün JOIN'leri birden yazmak. Her adımdan sonra satır sayısına bak.",
  ),
  "tsql|grain": t(
    "-- Tanecik: bir satır = bir sipariş kalemi\nSELECT SiparisId, UrunId, Adet FROM SiparisDetay;",
    "Toplam almadan önce neyi topladığını bildirir.",
    "Tanecik değiştikten sonra aynı toplamı almak. Kalemlere bağlanan sipariş tutarı birkaç kez toplanır.",
  ),
  "tsql|scalar subquery": t(
    "SELECT Ad, Fiyat FROM Urun\nWHERE Fiyat > (SELECT AVG(Fiyat) FROM Urun);",
    "Ortalama gibi tek bir değeri aynı sorguda kullandırır.",
    "Birden çok satır döndüren sorgu yazmak. SQL Server hata verir.",
  ),
  "tsql|not exists": t(
    "SELECT AdSoyad FROM Musteri AS m\nWHERE NOT EXISTS (\n  SELECT 1 FROM Siparis AS s\n  WHERE s.MusteriId = m.MusteriId);",
    "Karşılığı olmayan kayıtları NULL'dan etkilenmeden bulur.",
    "İçteki sorguyu dıştakine bağlamamak. O zaman ya bütün satırlar gelir ya hiçbiri.",
    ["tsql|not in with null", "NOT IN, listede NULL varsa hiç satır vermez."],
  ),
  "tsql|not in with null": t(
    "SELECT AdSoyad FROM Uye\nWHERE UyeId NOT IN (\n  SELECT OduncAlan FROM Kitap\n  WHERE OduncAlan IS NOT NULL);",
    "Sorgunun hata vermeden boş dönmesinin nedenini açıklar.",
    "IS NOT NULL koşulunu unutmak. NOT EXISTS kullanmak daha güvenlidir.",
    ["tsql|not exists", "NOT EXISTS, NULL değerlerden etkilenmez."],
  ),
  "tsql|intersect": t(
    "SELECT Sehir FROM Musteri\nINTERSECT\nSELECT Sehir FROM Tedarikci;",
    "Hem müşterisi hem tedarikçisi olan şehirleri bulur.",
    "Sütun sayısı farklı iki sorgu yazmak. Sayı ve türler uymalıdır.",
    [
      "tsql|except",
      "EXCEPT ortak olanları değil, yalnız ilkinde bulunanları verir.",
    ],
  ),
  "tsql|except": t(
    "SELECT Sehir FROM Musteri\nEXCEPT\nSELECT Sehir FROM Tedarikci;",
    "Bir listede olup ötekinde olmayanı bulur.",
    "Sıranın önemsiz olduğunu sanmak. Sorguların yeri değişince sonuç değişir.",
    ["tsql|intersect", "INTERSECT iki sonuçta da bulunanları verir."],
  ),
  "tsql|with": t(
    "WITH Pahali AS (\n  SELECT Ad, Fiyat FROM Urun WHERE Fiyat > 50\n)\nSELECT COUNT(*) FROM Pahali;",
    "Uzun sorguyu ad verilmiş parçalara böler.",
    "CTE'yi ikinci bir sorguda kullanmak. Tanım yalnız hemen ardından gelen komutta geçerlidir.",
  ),
  "tsql|recursive cte": t(
    "WITH Sayi AS (\n  SELECT 1 AS n\n  UNION ALL\n  SELECT n + 1 FROM Sayi WHERE n < 5\n)\nSELECT n FROM Sayi; -- 1, 2, 3, 4, 5",
    "Yönetici zinciri gibi derinliği bilinmeyen yapıyı dolaşır.",
    "Durma koşulunu unutmak. SQL Server 100 adım sonra hata verir.",
  ),
  "tsql|partition by": t(
    "SELECT Ad, BolumId,\n  RANK() OVER (PARTITION BY BolumId ORDER BY Ortalama DESC) AS Sira\nFROM Ogrenci;",
    "Her bölümün sıralamasını satırları birleştirmeden ayrı yapar.",
    "GROUP BY gibi satır azaltacağını sanmak. Bütün satırlar kalır.",
    ["tsql|group by", "GROUP BY her grubu tek satıra indirir."],
  ),
  "tsql|over": t(
    "SELECT Ad, Fiyat, AVG(Fiyat) OVER () AS Ortalama\nFROM Urun;",
    "Satırın yanında genel hesabı da gösterir.",
    "Pencere fonksiyonunu WHERE'de kullanmak. Önce CTE içinde hesaplanır, sonra süzülür.",
  ),
  "tsql|frame": t(
    "SELECT Tarih, Miktar,\n  SUM(Miktar) OVER (ORDER BY HareketId\n    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS Toplam\nFROM StokHareketi;",
    "Yürüyen toplamda hangi satırların sayılacağını belirler.",
    "Çerçeveyi yazmamak. Varsayılan RANGE, aynı sıra değerindeki satırları birlikte toplar.",
  ),
  "tsql|lag": t(
    "SELECT Tarih, Miktar,\n  LAG(Miktar) OVER (ORDER BY HareketId) AS Onceki\nFROM StokHareketi;",
    "Bugünü dünle karşılaştırmayı tablo birleştirmeden yaptırır.",
    "İlk satırda NULL geleceğini unutmak. Üçüncü değerle varsayılan verilebilir: LAG(Miktar, 1, 0).",
  ),
  "tsql|paging": t(
    "SELECT Ad FROM Urun\nORDER BY UrunId\nOFFSET 0 ROWS FETCH NEXT 3 ROWS ONLY;",
    "Binlerce satır yerine ekrana sığacak kadarını getirir.",
    "Benzersiz olmayan sütuna göre sıralamak. Aynı satır iki sayfada görünebilir.",
  ),
  "tsql|fetch": t(
    "SELECT Ad FROM Urun\nORDER BY Fiyat\nOFFSET 2 ROWS FETCH NEXT 2 ROWS ONLY;",
    "Sayfa başına kaç satır alınacağını söyler.",
    "OFFSET yazmadan kullanmak. SQL Server'da FETCH, OFFSET ile birlikte yazılır.",
    ["tsql|offset", "OFFSET atlanacak satır sayısıdır."],
  ),
  "tsql|identity": t(
    "CREATE TABLE Kayit (\n  KayitId int IDENTITY(1, 1) PRIMARY KEY,\n  Ad nvarchar(50)\n);",
    "Yeni satıra numarayı kendiliğinden verir.",
    "Numaraların boşluksuz olacağını sanmak. Geri alınan ekleme de numara harcar.",
  ),
  "tsql|set": t(
    "UPDATE Urun\nSET Fiyat = Fiyat * 1.10, Stok = Stok - 1\nWHERE UrunId = 1;",
    "Hangi sütunun hangi değeri alacağını söyler.",
    "Sütunlar arasına AND koymak. Araya virgül konur.",
  ),
  "tsql|rows affected": t(
    "UPDATE Urun SET Stok = 0 WHERE UrunId = 1;\nSELECT @@ROWCOUNT; -- 1",
    "Komutun beklediğin kadar satırı değiştirip değiştirmediğini gösterir.",
    "Araya başka komut koyup sonra okumak. @@ROWCOUNT yalnız son komutun sayısını verir.",
  ),
  "tsql|delete": t(
    "DELETE FROM Izin\nWHERE IzinId = 4;",
    "Artık gerekmeyen satırı kaldırır.",
    "WHERE yazmamak. Tablodaki bütün satırlar silinir.",
    ["tsql|truncate", "TRUNCATE koşul kabul etmez, tabloyu tümüyle boşaltır."],
  ),
  "tsql|referential integrity": t(
    "CREATE TABLE DersNotu (\n  NotId int PRIMARY KEY,\n  DersId int NOT NULL REFERENCES Ders (DersId)\n);",
    "Var olmayan derse not girilmesini önler.",
    "Hatayı kısıtı kaldırarak gidermek. Önce eksik olan üst kayıt eklenir.",
  ),
  "tsql|soft delete": t(
    "ALTER TABLE Uye ADD Aktif bit NOT NULL DEFAULT 1;\nGO\nUPDATE Uye SET Aktif = 0 WHERE UyeId = 2;",
    "Kaydı listeden çıkarır ama geçmişini saklar.",
    "Sonraki sorgularda Aktif = 1 koşulunu unutmak.",
    ["tsql|delete", "DELETE satırı gerçekten kaldırır."],
  ),
  "tsql|dry check": t(
    "SELECT UrunId, Ad FROM Urun\nWHERE Stok = 0; -- önce kimlerin değişeceğine bak",
    "UPDATE ya da DELETE öncesinde yanlış koşulu yakalar.",
    "Denetledikten sonra koşulu yeniden elle yazmak. Aynı WHERE kopyalanır.",
  ),
  "tsql|output clause": t(
    "UPDATE Urun\nSET Fiyat = Fiyat + 5\nOUTPUT deleted.Fiyat AS Eski, inserted.Fiyat AS Yeni\nWHERE UrunId = 1;",
    "Neyin değiştiğini ikinci bir sorgu yazmadan gösterir.",
    "Değişikliğin geri alınması durumunda da bu satırların döndüğünü unutmak.",
  ),
  "tsql|inserted": t(
    "INSERT INTO Kategori (KategoriId, Ad)\nOUTPUT inserted.KategoriId, inserted.Ad\nVALUES (91, N'Temizlik');",
    "Eklenen satırın son hâlini, tetikleyicide de değişen satırları okutur.",
    "Tetikleyicide tek satır varsaymak. Bir komut birçok satır değiştirebilir.",
  ),
  "tsql|truncate": t(
    "TRUNCATE TABLE GeciciKayit; -- bütün satırlar gider",
    "Büyük tabloyu DELETE'ten az kayıt tutarak boşaltır.",
    "Yabancı anahtarla gösterilen tabloda kullanmak. SQL Server izin vermez.",
    ["tsql|delete", "DELETE koşulla satır seçebilir."],
  ),
  "tsql|data definition language": t(
    "CREATE TABLE Oda (OdaId int PRIMARY KEY);\nDROP TABLE Oda;",
    "Verinin duracağı yapıyı kurar.",
    "Satır değiştiren komutlarla karıştırmak. INSERT ve UPDATE yapıyı değil veriyi değiştirir.",
  ),
  "tsql|check": t(
    "CREATE TABLE Puan (\n  Deger int CHECK (Deger BETWEEN 0 AND 100)\n);",
    "Yanlış değeri programın hangi ekranından gelirse gelsin reddeder.",
    "NULL'u da engellediğini sanmak. Sonuç bilinmiyor olunca CHECK izin verir; NOT NULL da yazılır.",
  ),
  "tsql|default": t(
    "CREATE TABLE Talep (\n  TalepId int PRIMARY KEY,\n  Durum nvarchar(20) DEFAULT N'Yeni'\n);",
    "Her eklemede aynı başlangıç değerini yazmaktan kurtarır.",
    "Açıkça NULL yazınca varsayılanın kullanılacağını sanmak. NULL yazılır; sütunu listeden çıkarmak gerekir.",
  ),
  "tsql|alter table": t(
    "ALTER TABLE Urun ADD Birim nvarchar(20) NULL;",
    "Verileri silmeden tabloya yeni sütun ya da kural ekler.",
    "Dolu tabloya varsayılansız NOT NULL sütun eklemek. Var olan satırlar kuralı bozar ve komut hata verir.",
  ),
  "tsql|drop": t(
    "CREATE TABLE Deneme (Id int);\nDROP TABLE Deneme;",
    "Gereksiz yapıyı kaldırır.",
    "Yalnız satırları silmek isterken kullanmak. Tablonun kendisi de gider.",
    ["tsql|truncate", "TRUNCATE satırları siler, tablo kalır."],
  ),
  "tsql|migration": t(
    "-- 0004_urun_birim.sql\nALTER TABLE Urun ADD Birim nvarchar(20) NULL;",
    "Aynı değişikliğin her ortamda aynı sırayla yapılmasını sağlar.",
    "Yayınlanmış betiği sonradan değiştirmek. Yeni bir betik eklenir.",
  ),
  "tsql|entity relationship diagram": t(
    "-- Musteri 1 ───< Siparis 1 ───< SiparisDetay >─── 1 Urun\nSELECT COUNT(*) FROM SiparisDetay;",
    "Tabloları birleştirmeden önce yolu gösterir.",
    "Çizimdeki çoklu ucu yanlış tarafa koymak. Yabancı anahtar çoklu olan taraftadır.",
  ),
  "tsql|update anomaly": t(
    "UPDATE Bolum SET Ad = N'Yazılım Mühendisliği'\nWHERE BolumId = 1; -- ad tek yerde durduğu için bir satır yeter",
    "Verinin neden tablolara bölündüğünü gösterir.",
    "Bölüm adını her öğrenci satırına yazmak. Biri unutulursa iki farklı ad kalır.",
  ),
  "tsql|functional dependency": t(
    "-- UrunId belli ise Ad da bellidir.\nSELECT UrunId, COUNT(DISTINCT Ad) AS AdSayisi\nFROM Urun GROUP BY UrunId;",
    "Hangi sütunun hangi tabloda durması gerektiğini buldurur.",
    "Eldeki verideki rastlantıyı kural sanmak. Bağımlılık işin kuralından gelir.",
  ),
  "tsql|commit": t(
    "BEGIN TRANSACTION;\nUPDATE Urun SET Stok = Stok - 1 WHERE UrunId = 1;\nCOMMIT;",
    "Birlikte olması gereken değişiklikleri kalıcı yapar.",
    "COMMIT yazmayı unutmak. İşlem açık kalır ve başkalarını bekletir.",
    ["tsql|rollback", "ROLLBACK aynı değişiklikleri geri alır."],
  ),
  "tsql|isolation level": t(
    "SET TRANSACTION ISOLATION LEVEL READ COMMITTED;\nSELECT Stok FROM Urun WHERE UrunId = 1;",
    "Doğruluk ile bekleme süresi arasındaki dengeyi belirler.",
    "Her yerde en yüksek düzeyi seçmek. Oturumlar birbirini daha çok bekler.",
  ),
  "tsql|non-repeatable read": t(
    "SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;\nBEGIN TRANSACTION;\nSELECT Stok FROM Urun WHERE UrunId = 1;\nSELECT Stok FROM Urun WHERE UrunId = 1; -- aynı değer\nCOMMIT;",
    "İki okuma arasında kararın dayandığı değerin değişebileceğini gösterir.",
    "Aynı işlem içindeki her okumanın kendiliğinden sabit kalacağını sanmak.",
    ["tsql|phantom read", "Hayalette değer değil, satır sayısı değişir."],
  ),
  "tsql|phantom read": t(
    "SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;\nBEGIN TRANSACTION;\nSELECT COUNT(*) FROM Siparis WHERE MusteriId = 1;\nSELECT COUNT(*) FROM Siparis WHERE MusteriId = 1; -- aynı sayı\nCOMMIT;",
    "Aynı koşula sonradan yeni satır girebileceğini gösterir.",
    "REPEATABLE READ'in yeni satırları da engellediğini sanmak.",
    ["tsql|non-repeatable read", "Orada var olan satırın değeri değişir."],
  ),
  "tsql|lock": t(
    "BEGIN TRANSACTION;\nUPDATE Urun SET Stok = 5 WHERE UrunId = 1; -- satır kilitlenir\nROLLBACK;                                  -- kilit bırakılır",
    "İki kişinin aynı satırı birbirini ezerek değiştirmesini önler.",
    "İşlemi açık tutup kullanıcıdan yanıt beklemek. Kilit o süre boyunca kalır.",
  ),
  "tsql|blocking": t(
    "-- 1. oturum: BEGIN TRANSACTION; UPDATE Urun SET Stok = 5 WHERE UrunId = 1;\n-- 2. oturum bu satırda bekler:\nUPDATE Urun SET Stok = 6 WHERE UrunId = 1;",
    "Sorgu yavaş değilken neden yanıt gelmediğini açıklar.",
    "Bekleyen sorguyu suçlamak. Sorun çoğu kez kilidi uzun tutan öteki işlemdedir.",
  ),
  "tsql|local variable": t(
    "DECLARE @Sinir decimal(8, 2) = 50;\nSELECT Ad FROM Urun WHERE Fiyat > @Sinir;",
    "Aynı değeri birkaç yerde bir kez yazarak kullandırır.",
    "GO'dan sonra kullanmak. Değişken yalnız kendi yığınında yaşar.",
  ),
  "tsql|batch": t(
    "DECLARE @a int = 1;\nGO\nSELECT 2; -- @a burada tanımlı değildir",
    "Komutların birlikte mi ayrı mı gönderildiğini belirler.",
    "GO'yu SQL komutu sanmak. SSMS gibi araçların ayırıcısıdır, sunucuya gitmez.",
  ),
  "tsql|begin…end": t(
    "DECLARE @Stok int = 0;\nIF @Stok = 0\nBEGIN\n  PRINT N'Stok bitti';\n  PRINT N'Sipariş ver';\nEND;",
    "Koşula birden çok komut bağlar.",
    "BEGIN yazmamak. IF yalnız ilk komutu kapsar, ikincisi her zaman çalışır.",
    [
      "tsql|transaction",
      "BEGIN TRANSACTION işlem başlatır; BEGIN...END yalnız komutları gruplar.",
    ],
  ),
  "tsql|while": t(
    "DECLARE @i int = 1;\nWHILE @i <= 3\nBEGIN\n  PRINT @i;\n  SET @i = @i + 1;\nEND;",
    "Satır satır ilerlemesi gereken az sayıda işi yaptırır.",
    "Tek UPDATE ile yapılabilecek işi döngüyle yapmak. Çok daha yavaştır.",
  ),
  "tsql|break": t(
    "DECLARE @i int = 1;\nWHILE 1 = 1\nBEGIN\n  IF @i = 3 BREAK;\n  SET @i = @i + 1;\nEND;\nSELECT @i; -- 3",
    "Aranan bulununca döngüyü bitirir.",
    "İç içe döngüde hepsinden çıkacağını sanmak. Yalnız içteki biter.",
    ["tsql|continue", "CONTINUE döngüyü bitirmez, sonraki tura geçer."],
  ),
  "tsql|continue": t(
    "DECLARE @i int = 0;\nWHILE @i < 4\nBEGIN\n  SET @i = @i + 1;\n  IF @i = 2 CONTINUE;\n  PRINT @i; -- 1, 3, 4\nEND;",
    "İstenmeyen turu atlatır.",
    "Sayacı CONTINUE'dan sonra artırmak. Atlanan turda sayaç artmaz ve döngü bitmez.",
    ["tsql|break", "BREAK döngüyü tümüyle bitirir."],
  ),
  "tsql|set-based": t(
    "UPDATE Urun\nSET Fiyat = Fiyat * 1.05\nWHERE KategoriId = 1; -- hepsi tek komutta",
    "SQL'in en hızlı çalıştığı düşünme biçimidir.",
    "Her satır için ayrı UPDATE göndermek.",
  ),
  "tsql|temporary table": t(
    "SELECT UrunId, Ad INTO #AzStok\nFROM Urun WHERE Stok < 20;\nSELECT * FROM #AzStok;",
    "Uzun bir raporun ara sonucunu birkaç adımda kullandırır.",
    "Başka oturumda aramak. # ile başlayan tablo yalnız onu kuran oturumda görünür.",
    ["tsql|table variable", "Tablo değişkeni yalnız tek yığında yaşar."],
  ),
  "tsql|table variable": t(
    "DECLARE @Secilen TABLE (UrunId int);\nINSERT INTO @Secilen SELECT UrunId FROM Urun WHERE Stok = 0;\nSELECT COUNT(*) FROM @Secilen;",
    "Az satırlı ara sonucu kısa süre tutar.",
    "Çok satırda kullanmak. Tahmin zayıf kalabilir; geçici tablo daha uygundur.",
    [
      "tsql|temporary table",
      "Geçici tablo oturum boyunca kalabilir ve ayrıntılı istatistik tutar.",
    ],
  ),
  "tsql|tempdb": t(
    "SELECT name FROM tempdb.sys.tables; -- geçici tablolar burada durur",
    "Geçici tabloların nerede yer kapladığını açıklar.",
    "Kalıcı veri koymak. SQL Server yeniden başlayınca tempdb sıfırdan oluşur.",
  ),
  "tsql|base table": t(
    "CREATE VIEW UcuzUrun AS\nSELECT Ad, Fiyat FROM Urun WHERE Fiyat < 30; -- Urun temel tablodur",
    "Görünümde gördüğün verinin asıl nerede durduğunu söyler.",
    "Görünümün verinin kopyasını tuttuğunu sanmak. Sorgu her seferinde temel tablodan okur.",
    ["tsql|view", "Görünüm kayıtlı bir sorgudur, veri tutmaz."],
  ),
  "tsql|parameter": t(
    "CREATE PROCEDURE UrunBul @EnCok decimal(8, 2) AS\nSELECT Ad FROM Urun WHERE Fiyat <= @EnCok;\nGO\nEXEC UrunBul @EnCok = 30;",
    "Aynı yordamı farklı değerlerle kullandırır.",
    "Değeri sorgu metnine ekleyerek göndermek. SQL enjeksiyonuna yol açar; parametre kullanılır.",
  ),
  "tsql|output parameter": t(
    "CREATE PROCEDURE UrunSay @Sayi int OUTPUT AS\nSELECT @Sayi = COUNT(*) FROM Urun;\nGO\nDECLARE @s int;\nEXEC UrunSay @Sayi = @s OUTPUT;\nSELECT @s; -- 8",
    "Yordamdan tek bir değeri doğrudan değişkene aldırır.",
    "Çağrıda OUTPUT yazmayı unutmak. Değişken NULL kalır.",
  ),
  "tsql|scalar function": t(
    "CREATE FUNCTION dbo.Kdvli (@f decimal(8, 2))\nRETURNS decimal(8, 2) AS\nBEGIN\n  RETURN @f * 1.20;\nEND;\nGO\nSELECT Ad, dbo.Kdvli(Fiyat) FROM Urun;",
    "Aynı hesabı tek yerde tanımlatır.",
    "Çağırırken dbo. yazmamak. SQL Server kullanıcı fonksiyonunu bulamaz.",
    ["tsql|table-valued function", "O tek değer değil, satırlar döndürür."],
  ),
  "tsql|table-valued function": t(
    "CREATE FUNCTION dbo.SehirMusterisi (@s nvarchar(50))\nRETURNS TABLE AS\nRETURN SELECT AdSoyad FROM Musteri WHERE Sehir = @s;\nGO\nSELECT * FROM dbo.SehirMusterisi(N'Ankara');",
    "Parametre alabilen bir görünüm gibi kullanılır.",
    "SELECT listesinde çağırmak. Tablo döndürdüğü için FROM'da kullanılır.",
    ["tsql|scalar function", "Skaler fonksiyon tek değer döndürür."],
  ),
  "tsql|side effect": t(
    "-- Yordam tabloyu değiştirebilir, fonksiyon değiştiremez.\nCREATE PROCEDURE StokSifirla @No int AS\nUPDATE Urun SET Stok = 0 WHERE UrunId = @No;",
    "İşin yalnız okuma mı yoksa değişiklik mi yaptığını ayırt ettirir.",
    "SELECT içinde veri değiştiren bir fonksiyon yazmaya çalışmak. SQL Server izin vermez.",
  ),
  "tsql|after trigger": t(
    "CREATE TRIGGER UrunDegisti ON Urun AFTER UPDATE AS\nSELECT i.UrunId, d.Fiyat AS Eski, i.Fiyat AS Yeni\nFROM inserted AS i\nJOIN deleted AS d ON d.UrunId = i.UrunId;",
    "Değişikliği kaydetmek gibi unutulmaması gereken işi kendiliğinden yapar.",
    "Tetikleyicideki hatanın yalnız tetikleyiciyi durduracağını sanmak. Asıl komut da geri alınır.",
  ),
  "tsql|page": t(
    "SET STATISTICS IO ON;\nSELECT Ad FROM Urun; -- iletide okunan sayfa sayısı yazar",
    "Sorgunun ne kadar iş yaptığını ölçmeyi sağlar.",
    "Yalnız süreye bakmak. Süre o anki yoğunluğa göre değişir, okunan sayfa daha kararlıdır.",
  ),
  "tsql|seek": t(
    "SELECT Ad FROM Urun\nWHERE UrunId = 3; -- birincil anahtarla doğrudan inilir",
    "Çok satırlı tabloda birkaç satırı hızlı bulur.",
    "Koşulda sütunu fonksiyona sokmak. Arama yerine tarama yapılır.",
    ["tsql|scan", "Taramada bütün satırlara bakılır."],
  ),
  "tsql|scan": t(
    "SELECT Ad FROM Urun\nWHERE Ad LIKE N'%an%'; -- baştaki % yüzünden hepsine bakılır",
    "Sorgunun tablo büyüdükçe neden yavaşladığını gösterir.",
    "Her taramayı kötü saymak. Küçük tabloda ya da satırların çoğu gerekiyorsa en uygun yoldur.",
    ["tsql|seek", "Arama yalnız ilgili yere iner."],
  ),
  "tsql|operator": t(
    "SET SHOWPLAN_TEXT ON;\nGO\nSELECT Ad FROM Urun ORDER BY Fiyat; -- planda tarama ve sıralama\nGO\nSET SHOWPLAN_TEXT OFF;",
    "Planı adım adım okutur.",
    "Planı soldan okumak. Veri sağdaki işleçlerden sola akar.",
  ),
  "tsql|query optimizer": t(
    "SELECT Ad FROM Urun\nWHERE KategoriId = 1 AND Stok > 0;\n-- Koşulların yazım sırası planı belirlemez.",
    "Neyi istediğini yazman yeter; yolu o seçer.",
    "Hep en iyi planı bulduğunu sanmak. Eski istatistikle yanlış tahmin yapabilir.",
  ),
  "tsql|statistics": t(
    "UPDATE STATISTICS Urun;",
    "İyileştiricinin kaç satır geleceğini tahmin etmesini sağlar.",
    "Yavaşlayan sorguda hemen yeni dizin eklemek. Önce tahmin ile gerçek satır sayısı karşılaştırılır.",
  ),
  "tsql|half-open range": t(
    "SELECT SiparisId FROM Siparis\nWHERE Tarih >= '2026-11-01' AND Tarih < '2026-12-01';",
    "Ayın son gününün saatli kayıtlarını da kaçırmadan alır.",
    "BETWEEN ile ayın son gününü yazmak. O günün gece yarısından sonraki saatleri dışarıda kalır.",
    ["tsql|between", "BETWEEN iki ucu da içine alır."],
  ),
  "tsql|try…catch": t(
    "BEGIN TRY\n  SELECT 1 / 0;\nEND TRY\nBEGIN CATCH\n  SELECT ERROR_MESSAGE();\nEND CATCH;",
    "Hata olunca işlemi geri alıp anlaşılır bir ileti vermeyi sağlar.",
    "CATCH içinde hatayı yutmak. Çağıran, işin yapıldığını sanır; THROW ile iletilir.",
  ),
  "tsql|error_number": t(
    "BEGIN TRY\n  SELECT 1 / 0;\nEND TRY\nBEGIN CATCH\n  SELECT ERROR_NUMBER(); -- 8134: sıfıra bölme\nEND CATCH;",
    "Hatanın türüne göre farklı davranmayı sağlar.",
    "CATCH dışında okumak. Orada NULL döner.",
  ),
  "tsql|severity": t(
    "BEGIN TRY\n  RAISERROR(N'Stok yetersiz', 16, 1); -- 16: düzeltilebilir hata\nEND TRY\nBEGIN CATCH\n  SELECT ERROR_SEVERITY();\nEND CATCH;",
    "İletinin bilgi mi hata mı olduğunu ayırır.",
    "10 ve altını hata sanmak. Bunlar bilgi iletisidir ve CATCH'e düşmez.",
  ),
  "tsql|throw": t(
    "IF NOT EXISTS (SELECT 1 FROM Urun WHERE UrunId = 99)\n  THROW 50001, N'Ürün bulunamadı.', 1;",
    "Yordamın işini yapamadığını çağırana bildirir.",
    "Önceki komutu noktalı virgülle bitirmemek. THROW'dan önceki komut ; ile bitmelidir.",
  ),
  "tsql|state": t(
    "BEGIN TRY\n  THROW 50001, N'Geçersiz adet', 2;\nEND TRY\nBEGIN CATCH\n  SELECT ERROR_STATE(); -- 2\nEND CATCH;",
    "Aynı iletinin hangi satırdan geldiğini ayırt ettirir.",
    "Önem derecesiyle karıştırmak. Durum yalnız yeri belirtir.",
  ),
  "tsql|xact_abort": t(
    "SET XACT_ABORT ON;\nBEGIN TRANSACTION;\nUPDATE Urun SET Stok = Stok - 1 WHERE UrunId = 1;\nCOMMIT;",
    "Hatada işlemin yarım kalmasını önler.",
    "Kapalıyken her hatanın işlemi geri aldığını sanmak. Bazı hatalarda sonraki komutlar çalışmayı sürdürür.",
  ),
  "tsql|xact_state": t(
    "BEGIN TRY\n  BEGIN TRANSACTION;\n  UPDATE Urun SET Stok = Stok / 0 WHERE UrunId = 1;\n  COMMIT;\nEND TRY\nBEGIN CATCH\n  IF XACT_STATE() <> 0 ROLLBACK;\n  THROW;\nEND CATCH;",
    "CATCH içinde COMMIT mi ROLLBACK mi yapılabileceğini söyler.",
    "Denetlemeden ROLLBACK yazmak. Açık işlem yoksa ikinci bir hata oluşur.",
  ),
  "tsql|uncommittable (doomed) transaction": t(
    "IF XACT_STATE() = -1\n  ROLLBACK; -- COMMIT burada hata verir",
    "Hatadan sonra neden COMMIT yapılamadığını açıklar.",
    "Yalnız @@TRANCOUNT'a bakmak. İşlem açık görünür ama onaylanamaz.",
  ),
};
