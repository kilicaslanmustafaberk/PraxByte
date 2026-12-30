import { EK_2 } from "./sql-2.ts";
import { EK_3 } from "./sql-3.ts";
import { EK_4 } from "./sql-4.ts";
import { type Ek, kod } from "./tip.ts";

/** Sonuç tabloları tests/unit/ek-anlatim.test.mjs içinde SQLite ile denetlenir; SQL Server'da denenmedi. */
export { HATA } from "./sql-hata.ts";

export const EK: Record<string, Ek[]> = {
  ...EK_2,
  ...EK_3,
  ...EK_4,
  "tsql.t01-distinct": [
    {
      heading: "Tekrar ne zaman gereksizdir?",
      paragraphs: [
        "Aynı listeyi iki soruyla okuyalım. “Müşterilerimizin şehirleri neler?” sorusunda Ankara’nın iki kez yazılması gereksizdir; DISTINCT kullanılır. “Her müşterinin şehri ne?” sorusunda ise tekrar bilgidir; DISTINCT yazılırsa müşteri kaybolmuş gibi görünür.",
        "Şehri yazılmamış müşteri de sonuçta tek bir NULL satırı olarak durur. Onu istemiyorsan WHERE Sehir IS NOT NULL ekle. WHERE satırları süzer, ORDER BY sonucu sıralar; ikisi de sonraki modüllerde işlenir.",
      ],
      code: kod(`
        SELECT DISTINCT Sehir
        FROM Musteri
        WHERE Sehir IS NOT NULL
        ORDER BY Sehir;`),
      table: { head: ["Sehir"], rows: [["Ankara"], ["Bursa"], ["İzmir"]] },
    },
  ],
  "tsql.t02-is-null": [
    {
      heading: "Eksik kayıtları bulmak",
      paragraphs: [
        "Bir kütüphanede hangi kitapların hâlâ dışarıda olduğunu öğrenmek istiyorsun. İade tarihi yazılmamış ödünç kaydı, kitabın geri gelmediğini gösterir. Burada NULL bir hata değil, bilginin kendisidir.",
        "IadeTarihi = NULL yazsaydın sonuç boş gelirdi ve bütün kitapların iade edildiğini sanırdın. SQL Server bu yazım için hata vermez; bu yüzden fark edilmesi zordur. Sondaki ORDER BY, kayıtları alış tarihine göre sıralar.",
      ],
      code: kod(`
        SELECT OduncId, KitapId, AlisTarihi
        FROM Odunc
        WHERE IadeTarihi IS NULL
        ORDER BY AlisTarihi;`),
      table: {
        head: ["OduncId", "KitapId", "AlisTarihi"],
        rows: [
          ["4", "1", "2026-12-05"],
          ["5", "3", "2026-12-08"],
          ["6", "5", "2026-12-12"],
        ],
      },
    },
  ],
  "tsql.t05-count-sum-ve-avg": [
    {
      heading: "Tek sorguda depo özeti",
      paragraphs: [
        "Depo sorumlusu üç şey soruyor: kaç çeşit ürün var, raflarda toplam kaç parça duruyor, tükenmiş ürün var mı? Üçü de tablonun tamamına bakan özetlerdir ve tek SELECT içinde yan yana yazılabilir.",
        "MIN(Stok) değerinin 0 çıkması, en az bir ürünün tükendiğini gösterir. Hangi ürün olduğunu söylemez; onun için WHERE Stok = 0 ile ayrı bir sorgu gerekir.",
      ],
      code: kod(`
        SELECT COUNT(*) AS Cesit,
               SUM(Stok) AS Parca,
               MIN(Stok) AS EnAz
        FROM Urun;`),
      table: { head: ["Cesit", "Parca", "EnAz"], rows: [["8", "190", "0"]] },
    },
  ],
  "tsql.t05-ozet-fonksiyonlarinda-null": [
    {
      heading: "Üç sayıyı yan yana okumak",
      paragraphs: [
        "Öğrenci tablosunda yedi kişi var, ikisinin ortalaması henüz girilmemiş. Aşağıdaki sorgu toplam kişi sayısını, notu olanları ve eksikleri birlikte verir.",
        "Rapora yalnız ortalamayı yazarsan okuyan kişi yedi öğrencinin hesaba katıldığını sanır. Yanına kaç kişiyle hesaplandığını eklemek yanlış anlamayı önler.",
      ],
      code: kod(`
        SELECT COUNT(*) AS Ogrenci,
               COUNT(Ortalama) AS NotuOlan,
               COUNT(*) - COUNT(Ortalama) AS Eksik
        FROM Ogrenci;`),
      table: {
        head: ["Ogrenci", "NotuOlan", "Eksik"],
        rows: [["7", "5", "2"]],
      },
    },
  ],
  "tsql.t05-group-by": [
    {
      heading: "Gruplanan sütunlar birlikte bir anahtardır",
      paragraphs: [
        "GROUP BY’a iki sütun yazınca her farklı çift ayrı bir grup olur. Personel sayısını yalnız departmana göre değil, işe giriş yılına göre de ayırmak buna örnektir.",
        "SELECT içindeki YEAR(IseGiris) ifadesi GROUP BY’da aynen yinelenir. Takma adı (Yil) orada kullanamazsın, çünkü gruplama SELECT’ten önce yapılır. Departmanı olmayan çalışan da NULL adlı bir grupta sayılır.",
      ],
      code: kod(`
        SELECT DepartmanId, YEAR(IseGiris) AS Yil, COUNT(*) AS Kisi
        FROM Calisan
        GROUP BY DepartmanId, YEAR(IseGiris)
        ORDER BY DepartmanId, Yil;`),
      table: {
        head: ["DepartmanId", "Yil", "Kisi"],
        rows: [
          ["NULL", "2024", "1"],
          ["1", "2019", "1"],
          ["1", "2023", "1"],
          ["2", "2018", "1"],
          ["2", "2021", "1"],
          ["3", "2020", "1"],
        ],
      },
    },
    {
      heading: "Gruptaki adları tek hücrede toplamak: STRING_AGG",
      paragraphs: [
        "COUNT kaç ürün olduğunu söyler, hangileri olduğunu söylemez. STRING_AGG, gruptaki metinleri araya yazdığın ayraçla birleştirir. NULL değerler atlanır.",
        "Birleştirme sırası kendiliğinden garanti değildir. SQL Server’da sırayı WITHIN GROUP (ORDER BY Ad) ile belirtirsin. Burada her grupta tek ürün kaldığı için sıra önemsizdir. STRING_AGG, SQL Server 2017 ve sonrasında vardır.",
      ],
      code: kod(`
        SELECT KategoriId, COUNT(*) AS Adet, STRING_AGG(Ad, N', ') AS Urunler
        FROM Urun
        WHERE Fiyat > 50
        GROUP BY KategoriId
        ORDER BY KategoriId;`),
      table: {
        head: ["KategoriId", "Adet", "Urunler"],
        rows: [
          ["2", "1", "Pirinç"],
          ["3", "1", "Çamaşır suyu"],
        ],
      },
    },
  ],
  "tsql.t05-having": [
    {
      heading: "WHERE ile HAVING aynı sorguda",
      paragraphs: [
        "“Fiyatı 20 liranın üstünde en az iki ürünü olan kategoriler hangileri?” cümlesinde iki koşul var. Fiyat tek bir satıra bakılarak anlaşılır, bu yüzden WHERE’dedir. “En az iki ürün” ancak grup kurulunca bilinir, bu yüzden HAVING’dedir.",
        "İçecek kategorisinde üç ürün bulunur, ama yalnız biri 20 liradan pahalıdır. WHERE ötekileri önceden elediği için grup bir satıra düşer ve HAVING onu çıkarır.",
      ],
      code: kod(`
        SELECT KategoriId, COUNT(*) AS Adet
        FROM Urun
        WHERE Fiyat > 20
        GROUP BY KategoriId
        HAVING COUNT(*) >= 2
        ORDER BY KategoriId;`),
      table: {
        head: ["KategoriId", "Adet"],
        rows: [
          ["2", "2"],
          ["3", "2"],
        ],
      },
    },
  ],
  "tsql.t06-left-join": [
    {
      heading: "Hiç siparişi olmayanı da listelemek",
      paragraphs: [
        "Satış ekibi her müşterinin kaç sipariş verdiğini istiyor. INNER JOIN yazılırsa sipariş vermemiş Sevgi Taş listede hiç görünmez; oysa aranacak kişi odur.",
        "COUNT(s.SiparisId) eşi olmayan satırda 0 verir, çünkü o sütun NULL’dur. Müşteriler yalnız AdSoyad ile değil, MusteriId ile de gruplanır: listede iki farklı Ayla Demir var.",
      ],
      code: kod(`
        SELECT m.MusteriId, m.AdSoyad, COUNT(s.SiparisId) AS Siparis
        FROM Musteri AS m
        LEFT JOIN Siparis AS s ON s.MusteriId = m.MusteriId
        GROUP BY m.MusteriId, m.AdSoyad
        ORDER BY m.MusteriId;`),
      table: {
        head: ["MusteriId", "AdSoyad", "Siparis"],
        rows: [
          ["1", "Ayla Demir", "2"],
          ["2", "Kaan Yurt", "1"],
          ["3", "Ayla Demir", "1"],
          ["4", "Sevgi Taş", "0"],
          ["5", "Onur Kılıç", "1"],
        ],
      },
    },
  ],
  "tsql.t06-diger-birlestirmeler": [
    {
      heading: "İki listenin uyuşmayan yanları",
      paragraphs: [
        "Bir denetimde iki soru birlikte sorulur: müşterisi yazılmamış sipariş var mı, sipariş vermemiş müşteri var mı? FULL JOIN iki tarafı da koruduğu için ikisi tek sorguda bulunur.",
        "WHERE satırı eşleşenleri eler. Geriye yalnız bir tarafı NULL olan satırlar kalır. Hangi sütunun boş olduğuna bakarak sorunun hangi tabloda olduğunu anlarsın.",
      ],
      code: kod(`
        SELECT m.AdSoyad, s.SiparisId
        FROM Musteri AS m
        FULL JOIN Siparis AS s ON s.MusteriId = m.MusteriId
        WHERE m.MusteriId IS NULL OR s.SiparisId IS NULL
        ORDER BY s.SiparisId;`),
      table: {
        head: ["AdSoyad", "SiparisId"],
        rows: [
          ["Sevgi Taş", "NULL"],
          ["NULL", "105"],
        ],
      },
    },
  ],
  "tsql.t06-self-join": [
    {
      heading: "Çalışanı yöneticisiyle karşılaştırmak",
      paragraphs: [
        "Aynı tablonun iki kopyası olunca iki kişinin bilgisi tek satırda yan yana gelir ve karşılaştırılabilir. Burada c çalışanı, y onun yöneticisini gösterir.",
        "Bu tabloda herkes yöneticisinden sonra işe girmiş; koşulu < ile yazarsan sonuç boş gelir. > ile yazınca kaç yıl sonra girdikleri de hesaplanabilir. YEAR farkı yalnız yıllara bakar, ayları hesaba katmaz.",
      ],
      code: kod(`
        SELECT c.AdSoyad AS Calisan,
               y.AdSoyad AS Yonetici,
               YEAR(c.IseGiris) - YEAR(y.IseGiris) AS YilFarki
        FROM Calisan AS c
        JOIN Calisan AS y ON c.YoneticiId = y.CalisanId
        WHERE c.IseGiris > y.IseGiris
        ORDER BY c.CalisanId;`),
      table: {
        head: ["Calisan", "Yonetici", "YilFarki"],
        rows: [
          ["Emre Güneş", "Nur Aksoy", "3"],
          ["Derya Polat", "Nur Aksoy", "1"],
          ["Kerem Uçar", "Derya Polat", "4"],
          ["Lale Şen", "Nur Aksoy", "2"],
          ["Tolga Bal", "Emre Güneş", "3"],
        ],
      },
    },
  ],
  "tsql.t06-coklu-birlestirme": [
    {
      heading: "Dört tabloyu adım adım bağlamak",
      paragraphs: [
        "“Teslim edilen siparişlerde kim, hangi üründen, kaç tane aldı?” sorusunun cevabı dört tabloya dağılmıştır. Müşteriden siparişe, siparişten satırlarına, satırdan ürüne gidilir. Her JOIN bir önceki sonuca bir tablo ekler.",
        "105 numaralı sipariş de teslim edildi, ama müşterisi yazılmamış. INNER JOIN onu düşürür. Bir raporda satır sayısı beklediğinden azsa önce bu tür eksik bağlantıları ara.",
      ],
      code: kod(`
        SELECT m.AdSoyad, u.Ad AS Urun, d.Adet
        FROM Musteri AS m
        JOIN Siparis AS s ON s.MusteriId = m.MusteriId
        JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId
        JOIN Urun AS u ON u.UrunId = d.UrunId
        WHERE s.Durum = N'Teslim edildi'
        ORDER BY d.DetayId;`),
      table: {
        head: ["AdSoyad", "Urun", "Adet"],
        rows: [
          ["Ayla Demir", "Ayran", "4"],
          ["Ayla Demir", "Makarna", "2"],
          ["Kaan Yurt", "Pirinç", "1"],
          ["Kaan Yurt", "Ayran", "2"],
        ],
      },
    },
  ],
  "tsql.t07-exists-ve-not-exists": [
    {
      heading: "Hiç satılmamış ürünler",
      paragraphs: [
        "Raf düzenlenirken hiç siparişe girmemiş ürünler aranıyor. NOT EXISTS her ürün için “bu ürünü içeren bir sipariş satırı var mı?” diye sorar; yoksa ürünü bırakır.",
        "Alt sorgudaki d.UrunId = u.UrunId bağlantısı unutulursa soru “herhangi bir sipariş satırı var mı?” olur. Tabloda satır bulunduğu için cevap her ürün için evettir ve sonuç boş gelir.",
      ],
      code: kod(`
        SELECT u.UrunId, u.Ad
        FROM Urun AS u
        WHERE NOT EXISTS (
            SELECT 1
            FROM SiparisDetay AS d
            WHERE d.UrunId = u.UrunId
        )
        ORDER BY u.UrunId;`),
      table: {
        head: ["UrunId", "Ad"],
        rows: [
          ["2", "Maden suyu"],
          ["6", "Çamaşır suyu"],
          ["8", "Bez çanta"],
        ],
      },
    },
  ],
  "tsql.t08-over-ile-ara-toplam": [
    {
      heading: "Ekip bilgisini kişinin yanına yazmak",
      paragraphs: [
        "Her çalışanın yanında ekibinin kaç kişi olduğunu ve ekibe en son ne zaman birinin katıldığını görmek istiyorsun. GROUP BY kişileri tek satıra indirir ve adlar kaybolur. OVER ile sonuç, kişinin kendi satırına eklenir.",
        "SUM ve AVG gibi öteki özetler de aynı biçimde yazılır. PARTITION BY olmasaydı iki değer de bütün şirket için hesaplanır, her satırda aynı görünürdü.",
      ],
      code: kod(`
        SELECT AdSoyad, DepartmanId,
               COUNT(*) OVER (PARTITION BY DepartmanId) AS EkipBoyu,
               MAX(IseGiris) OVER (PARTITION BY DepartmanId) AS SonGiris
        FROM Calisan
        WHERE DepartmanId IS NOT NULL
        ORDER BY DepartmanId, CalisanId;`),
      table: {
        head: ["AdSoyad", "DepartmanId", "EkipBoyu", "SonGiris"],
        rows: [
          ["Derya Polat", "1", "2", "2023-02-06"],
          ["Kerem Uçar", "1", "2", "2023-02-06"],
          ["Nur Aksoy", "2", "2", "2021-09-01"],
          ["Emre Güneş", "2", "2", "2021-09-01"],
          ["Lale Şen", "3", "1", "2020-11-23"],
        ],
      },
    },
  ],
};
