import { type Ek, kod } from "./tip.ts";

export const EK_2: Record<string, Ek[]> = {
  "tsql.t02-and-or-not": [
    {
      heading: "Unutulan parantezin bedeli",
      paragraphs: [
        "İstek şudur: içecek ya da temizlik ürünü olsun, stokta bulunsun. AND, OR’dan önce işlenir. Parantez yazılmazsa koşul “içecekler ya da stokta olan temizlik ürünleri” diye okunur ve stoğu olmayan Maden suyu da gelir.",
        "Hata iletisi çıkmaz, yalnız fazladan bir satır görünür. AND ile OR’u birlikte kullandığın her yerde parantezi yaz; gerekmediği durumda bile okuyana ne istediğini anlatır.",
      ],
      code: kod(`
        SELECT UrunId, Ad, Stok
        FROM Urun
        WHERE (KategoriId = 1 OR KategoriId = 3)
          AND Stok > 0
        ORDER BY UrunId;`),
      table: {
        head: ["UrunId", "Ad", "Stok"],
        rows: [
          ["1", "Ayran", "40"],
          ["5", "Sıvı sabun", "12"],
          ["7", "Süt", "18"],
        ],
      },
    },
  ],
  "tsql.t02-in-between": [
    {
      heading: "Bir ayın siparişleri",
      paragraphs: [
        "BETWEEN iki ucu da içine alır. Tarih sütununun türü date olduğu için 1 Kasım ile 30 Kasım arasındaki bütün günler gelir.",
        "Sütun saat de tutsaydı (datetime2) 30 Kasım 14.00’teki sipariş dışarıda kalırdı, çünkü '2026-11-30' gece yarısı demektir. O durumda Tarih >= '2026-11-01' AND Tarih < '2026-12-01' yazmak güvenlidir ve date sütununda da aynı sonucu verir. Sondaki ORDER BY sonucu tarihe göre sıralar; T03 modülünde işlenir.",
      ],
      code: kod(`
        SELECT SiparisId, Tarih
        FROM Siparis
        WHERE Tarih BETWEEN '2026-11-01' AND '2026-11-30'
        ORDER BY Tarih;`),
      table: {
        head: ["SiparisId", "Tarih"],
        rows: [
          ["101", "2026-11-02"],
          ["102", "2026-11-05"],
          ["103", "2026-11-20"],
        ],
      },
    },
  ],
  "tsql.t03-order-by": [
    {
      heading: "Eşitliği bozan ikinci sütun",
      paragraphs: [
        "Pirinç ve Çamaşır suyunun fiyatı aynıdır. Yalnız fiyata göre sıralarsan ikisinin sırası belirsizdir; sorgu her çalıştığında aynı gelmesi garanti edilmez. İkinci ölçüt olarak UrunId eklemek sonucu kesinleştirir.",
        "DESC yalnız yazıldığı sütunu etkiler. Aşağıda fiyat büyükten küçüğe, eşit fiyatlılar numaraya göre küçükten büyüğe sıralanır.",
      ],
      code: kod(`
        SELECT UrunId, Ad
        FROM Urun
        WHERE Fiyat > 30
        ORDER BY Fiyat DESC, UrunId;`),
      table: {
        head: ["UrunId", "Ad"],
        rows: [
          ["3", "Pirinç"],
          ["6", "Çamaşır suyu"],
          ["5", "Sıvı sabun"],
          ["7", "Süt"],
        ],
      },
    },
  ],
  "tsql.t04-coalesce-ve-case": [
    {
      heading: "Stok durumunu sözle yazmak",
      paragraphs: [
        "Rapor okuyan kişi 0 ya da 12 görmek yerine “Tükendi” ya da “Azalıyor” okumak ister. CASE koşullara yukarıdan aşağıya bakar ve ilk doğru olanda durur.",
        "Sıra önemlidir. Stok < 20 koşulu en üste yazılsaydı stoğu 0 olan ürün de “Azalıyor” olurdu, çünkü 0 da 20’den küçüktür. Hiçbir koşul tutmazsa ELSE’deki değer yazılır.",
      ],
      code: kod(`
        SELECT Ad,
               CASE
                   WHEN Stok = 0 THEN N'Tükendi'
                   WHEN Stok < 20 THEN N'Azalıyor'
                   ELSE N'Yeterli'
               END AS Durum
        FROM Urun
        WHERE KategoriId IN (1, 3)
        ORDER BY UrunId;`),
      table: {
        head: ["Ad", "Durum"],
        rows: [
          ["Ayran", "Yeterli"],
          ["Maden suyu", "Tükendi"],
          ["Sıvı sabun", "Azalıyor"],
          ["Çamaşır suyu", "Tükendi"],
          ["Süt", "Azalıyor"],
        ],
      },
    },
    {
      heading: "İki seçenek varsa IIF",
      paragraphs: [
        "IIF(koşul, doğruysa, yanlışsa) iki dallı CASE’in kısa yazımıdır. Koşul bilinmiyorsa, örneğin karşılaştırılan değer NULL ise, yanlış dalı seçilir.",
        "Üç ve daha çok durum için IIF’leri iç içe yazma; CASE daha kolay okunur.",
      ],
      code: kod(`
        SELECT Ad, IIF(Stok > 0, N'Var', N'Yok') AS Stokta
        FROM Urun
        WHERE KategoriId = 1
        ORDER BY UrunId;`),
      table: {
        head: ["Ad", "Stokta"],
        rows: [
          ["Ayran", "Var"],
          ["Maden suyu", "Yok"],
          ["Süt", "Var"],
        ],
      },
    },
  ],
  "tsql.t06-inner-join": [
    {
      heading: "Kaybolan satırı fark etmek",
      paragraphs: [
        "Urun tablosunda sekiz ürün var, sorgu yedi satır veriyor. Bez çantanın KategoriId değeri NULL olduğu için eşi bulunmaz ve INNER JOIN onu sonuçtan çıkarır.",
        "Birleştirmeden sonra satır sayısını kaynak tabloyla karşılaştırmak iyi bir alışkanlıktır. Aşağıdaki sorgu kategori başına ürün sayısını verir; toplamı 7’dir. Eksik olan bir ürün de böylece ortaya çıkar.",
      ],
      code: kod(`
        SELECT k.Ad AS Kategori, COUNT(*) AS Urun
        FROM Urun AS u
        JOIN Kategori AS k ON k.KategoriId = u.KategoriId
        GROUP BY k.KategoriId, k.Ad
        ORDER BY k.KategoriId;`),
      table: {
        head: ["Kategori", "Urun"],
        rows: [
          ["İçecek", "3"],
          ["Temel gıda", "2"],
          ["Temizlik", "2"],
        ],
      },
    },
  ],
  "tsql.t06-cogalan-satir-hatasi": [
    {
      heading: "Satır mı sayıldı, sipariş mi?",
      paragraphs: [
        "1 numaralı müşterinin iki siparişi, bu siparişlerin toplam üç satırı var. Müşteri, sipariş ve satırlar birleşince müşteri üç kez görünür. Bu durumda COUNT(*) sipariş sayısı değil, satır sayısıdır.",
        "Aşağıdaki sorgu iki sayıyı yan yana verir. COUNT(DISTINCT s.SiparisId) aynı siparişi bir kez saydığı için doğru sonucu gösterir. Tutar gibi toplamlarda DISTINCT işe yaramaz; orada satırlar önce sipariş başına toplanmalıdır.",
      ],
      code: kod(`
        SELECT m.MusteriId,
               COUNT(*) AS Satir,
               COUNT(DISTINCT s.SiparisId) AS Siparis
        FROM Musteri AS m
        JOIN Siparis AS s ON s.MusteriId = m.MusteriId
        JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId
        GROUP BY m.MusteriId
        ORDER BY m.MusteriId;`),
      table: {
        head: ["MusteriId", "Satir", "Siparis"],
        rows: [
          ["1", "3", "2"],
          ["2", "2", "1"],
          ["3", "2", "1"],
          ["5", "2", "1"],
        ],
      },
    },
  ],
  "tsql.t07-alt-sorgular": [
    {
      heading: "Kendi kategorisinin en pahalısı",
      paragraphs: [
        "Bütün tablonun en yüksek fiyatını bulmak kolaydır. Her kategorinin kendi en yükseğini istiyorsan alt sorgu, dıştaki satırın kategorisine bakmalıdır. d.KategoriId = u.KategoriId bağlantısı bunu yapar.",
        "Bu tür alt sorguya bağıntılı (correlated) alt sorgu denir; anlam olarak her dış satır için yeniden değerlendirilir. Bez çantanın kategorisi NULL olduğu için eşitlik doğru olmaz ve ürün listede görünmez.",
      ],
      code: kod(`
        SELECT u.KategoriId, u.Ad
        FROM Urun AS u
        WHERE u.Fiyat = (
            SELECT MAX(d.Fiyat)
            FROM Urun AS d
            WHERE d.KategoriId = u.KategoriId
        )
        ORDER BY u.KategoriId;`),
      table: {
        head: ["KategoriId", "Ad"],
        rows: [
          ["1", "Süt"],
          ["2", "Pirinç"],
          ["3", "Çamaşır suyu"],
        ],
      },
    },
  ],
  "tsql.t07-kume-islemleri": [
    {
      heading: "Müşterisi olup tedarikçisi olmayan şehirler",
      paragraphs: [
        "EXCEPT ilk listeden ikincide bulunanları çıkarır. İki tarafın sütun sayısı aynı, türleri uyumlu olmalıdır. Sonuçta tekrar kalmaz; Ankara müşteri tablosunda iki kez geçse de bir kez yazılır.",
        "Küme işlemleri NULL değerleri birbirinin aynı sayar. İki tabloda da şehri yazılmamış kayıt bulunduğu için NULL sonuçtan çıkar. = ile karşılaştırsaydın bu olmazdı.",
      ],
      code: kod(`
        SELECT Sehir FROM Musteri
        EXCEPT
        SELECT Sehir FROM Tedarikci
        ORDER BY Sehir;`),
      table: { head: ["Sehir"], rows: [["Ankara"], ["Bursa"]] },
    },
  ],
  "tsql.t07-with-ile-cte": [
    {
      heading: "Uzun sorguyu iki adıma bölmek",
      paragraphs: [
        "“Ortalamadan çok siparişi olan müşteriler” isteğinde önce müşteri başına sayı bulunur, sonra bu sayıların ortalamasına bakılır. CTE ilk adıma bir ad verir ve o ad aynı komutta iki kez kullanılır.",
        "Sayım tam sayı olduğu için AVG de tam sayı verir. 1.0 ile çarpmak ondalık ortalamayı korur: müşterisi belli beş sipariş dört müşteriye dağılır ve ortalama 1,25 olur.",
      ],
      code: kod(`
        WITH Sayim AS (
            SELECT MusteriId, COUNT(*) AS Adet
            FROM Siparis
            WHERE MusteriId IS NOT NULL
            GROUP BY MusteriId
        )
        SELECT MusteriId, Adet
        FROM Sayim
        WHERE Adet > (SELECT AVG(Adet * 1.0) FROM Sayim);`),
      table: { head: ["MusteriId", "Adet"], rows: [["1", "2"]] },
    },
  ],
  "tsql.t08-row-number-ve-rank": [
    {
      heading: "Her müşterinin son siparişi",
      paragraphs: [
        "Numara her müşteride 1’den başlasın diye PARTITION BY, en yeni sipariş 1 olsun diye ORDER BY Tarih DESC yazılır. Sonra dıştaki sorgu yalnız 1 numaralı satırları alır.",
        "ROW_NUMBER, WHERE içinde doğrudan kullanılamaz; pencere fonksiyonları WHERE’den sonra hesaplanır. Bu yüzden numara CTE’de üretilir. Aynı gün iki sipariş olabilirse sıralamaya SiparisId eklemek sonucu kesinleştirir.",
      ],
      code: kod(`
        WITH Sirali AS (
            SELECT MusteriId, SiparisId, Tarih,
                   ROW_NUMBER() OVER (
                       PARTITION BY MusteriId
                       ORDER BY Tarih DESC, SiparisId DESC
                   ) AS No
            FROM Siparis
            WHERE MusteriId IS NOT NULL
        )
        SELECT MusteriId, SiparisId, Tarih
        FROM Sirali
        WHERE No = 1
        ORDER BY MusteriId;`),
      table: {
        head: ["MusteriId", "SiparisId", "Tarih"],
        rows: [
          ["1", "103", "2026-11-20"],
          ["2", "102", "2026-11-05"],
          ["3", "104", "2026-12-01"],
          ["5", "106", "2026-12-10"],
        ],
      },
    },
  ],
  "tsql.t09-update": [
    {
      heading: "Siparişi stoktan düşmek",
      paragraphs: [
        "104 numaralı siparişte 6 ayran var. Stok = Stok - 6 yazınca yeni değer eskisinden hesaplanır; önce okuyup sonucu elle yazman gerekmez.",
        "WHERE’e Stok >= 6 koşulunu da eklemek, stok yetmiyorsa hiçbir satırın değişmemesini sağlar. Uygulama etkilenen satır sayısına bakar: 0 ise sipariş karşılanamamıştır. Böylece stok eksiye düşmez.",
      ],
      code: kod(`
        UPDATE Urun
        SET Stok = Stok - 6
        WHERE UrunId = 1 AND Stok >= 6;

        SELECT UrunId, Ad, Stok
        FROM Urun
        WHERE UrunId = 1;`),
      table: {
        head: ["UrunId", "Ad", "Stok"],
        rows: [["1", "Ayran", "34"]],
      },
    },
  ],
  "tsql.t09-delete": [
    {
      heading: "Önce bağlı satırlar",
      paragraphs: [
        "103 numaralı sipariş iptal edildi ve kaydı silinecek. SiparisDetay tablosunda ona bağlı satır bulunduğu için doğrudan Siparis’ten silmek yabancı anahtar hatası verir. Önce ayrıntılar, sonra siparişin kendisi silinir.",
        "İki komutun arasında bir hata olursa yarım kalmış bir kayıt kalabilir. Gerçek sistemde ikisi tek işlem (transaction) içine alınır; bunu İşlemler bölümünde göreceksin.",
      ],
      code: kod(`
        DELETE FROM SiparisDetay WHERE SiparisId = 103;
        DELETE FROM Siparis WHERE SiparisId = 103;

        SELECT COUNT(*) AS Kalan
        FROM Siparis;`),
      table: { head: ["Kalan"], rows: [["5"]] },
    },
  ],
};
