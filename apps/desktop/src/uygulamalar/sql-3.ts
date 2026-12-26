/** SQL uygulamalı çalışmaları, üçüncü bölüm (0.9.4). Sonuçlar SQLite ile karşılaştırılır; SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const pk = (ad: string) => ({ ad, tur: "int", anahtar: "PK" as const });
const fk = (ad: string, tablo: string) => ({
  ad,
  tur: "int",
  anahtar: "FK" as const,
  hedef: { tablo, sutun: ad },
});

const ENERJI: Tablo[] = [
  {
    ad: "Sayac",
    sutunlar: [pk("SayacId"), { ad: "Daire", tur: "nvarchar(20)" }],
    satirlar: [
      [1, "Daire 1"],
      [2, "Daire 2"],
      [3, "Daire 3"],
    ],
  },
  {
    ad: "SayacOkuma",
    sutunlar: [
      pk("OkumaId"),
      fk("SayacId", "Sayac"),
      { ad: "Tarih", tur: "date" },
      { ad: "Deger", tur: "int" },
    ],
    satirlar: [
      [1, 1, "2026-10-01", 1200],
      [2, 2, "2026-10-01", 860],
      [3, 1, "2026-11-01", 1345],
      [4, 2, "2026-11-01", 860],
      [5, 1, "2026-12-01", 1540],
      [6, 2, "2026-12-01", 990],
      [7, 3, "2026-12-01", 15],
    ],
  },
];

const SINIF: Tablo[] = [
  {
    ad: "Kursiyer",
    sutunlar: [pk("KursiyerId"), { ad: "AdSoyad", tur: "nvarchar(40)" }],
    satirlar: [
      [1, "Ada Kaya"],
      [2, "Bora Tan"],
      [3, "Cem Us"],
    ],
  },
  {
    ad: "Oturum",
    sutunlar: [pk("OturumId"), { ad: "Gun", tur: "date" }],
    satirlar: [
      [1, "2026-12-01"],
      [2, "2026-12-08"],
      [3, "2026-12-15"],
    ],
  },
  {
    ad: "Katilim",
    sutunlar: [
      pk("KatilimId"),
      fk("KursiyerId", "Kursiyer"),
      fk("OturumId", "Oturum"),
    ],
    satirlar: [
      [1, 1, 1],
      [2, 1, 2],
      [3, 1, 3],
      [4, 2, 1],
      [5, 2, 3],
    ],
  },
];

const FIYAT: Tablo[] = [
  {
    ad: "Malzeme",
    sutunlar: [pk("MalzemeId"), { ad: "Ad", tur: "nvarchar(30)" }],
    satirlar: [
      [1, "Defter"],
      [2, "Kalem"],
      [3, "Silgi"],
    ],
  },
  {
    ad: "FiyatGecmisi",
    sutunlar: [
      pk("KayitId"),
      fk("MalzemeId", "Malzeme"),
      { ad: "Baslangic", tur: "date" },
      { ad: "Fiyat", tur: "decimal(10,2)" },
    ],
    satirlar: [
      [1, 1, "2026-09-01", 40],
      [2, 2, "2026-09-01", 12.5],
      [3, 1, "2026-11-15", 48],
      [4, 1, "2027-01-01", 55],
      [5, 2, "2026-12-10", 14.75],
      [6, 3, "2027-01-01", 8],
    ],
  },
];

export const SQL_3: Uygulama[] = [
  {
    id: "tsql.uygulama.enerji",
    ad: "Enerji: sayaçtan tüketim bulma",
    sure: "30–40 dakika",
    senaryo:
      "Apartmandaki elektrik sayaçları her ayın başında okunuyor. Sayaç toplam değeri gösterir; faturada ise iki okuma arasındaki fark gerekir. Her daire için dönem tüketimini listele. İlk okumanın öncesi olmadığı için o satırı gösterme.",
    hedefler: [
      "Bir önceki satırın değerine ulaşmak",
      "Her daireyi kendi içinde değerlendirmek",
      "Pencere fonksiyonunun sonucunu süzmek",
    ],
    dersler: [
      ["tsql.t07-with-ile-cte", "WITH ile CTE"],
      ["tsql.t08-over-ile-ara-toplam", "OVER ve LAG"],
    ],
    ornekler: [
      {
        ad: "Daire 1",
        giris: "1200, 1345, 1540",
        cikis: "Kasım okuması: 145, Aralık okuması: 195",
      },
    ],
    adimlar: [
      {
        ad: "Önceki okumayı getir",
        gorev: "Her okumanın yanına aynı sayacın bir önceki değerini yaz.",
        ipuclari: [
          "LAG(Deger) bir önceki satırın değerini verir.",
          "PARTITION BY olmazsa bir dairenin ilk okuması başka dairenin son okumasıyla karşılaştırılır.",
        ],
      },
      {
        ad: "Farkı al",
        gorev: "Okunan değerden önceki değeri çıkar.",
        ipuclari: ["İlk okumada önceki değer NULL’dır; fark da NULL olur."],
      },
      {
        ad: "İlk okumaları çıkar",
        gorev: "Önceki değeri olmayan satırları gösterme.",
        ipuclari: [
          "Pencere fonksiyonu WHERE içinde kullanılamaz. Sorguyu CTE’ye alıp dışarıda süz.",
        ],
      },
    ],
    baslangic: kod(`
SELECT o.SayacId, o.Tarih, o.Deger
FROM SayacOkuma AS o
ORDER BY o.SayacId, o.Tarih;`),
    hatalar: [
      {
        hata: "PARTITION BY yazmamak",
        neden: "Daire 2’nin ilk okumasından Daire 1’in son okuması çıkarılır.",
      },
      {
        hata: "Tüketim > 0 diye süzmek",
        neden:
          "Daire 2 kasımda hiç elektrik kullanmamış. 0 geçerli bir sonuçtur ve faturada görünmelidir.",
      },
      {
        hata: "LAG sonucunu aynı sorgunun WHERE’inde kullanmak",
        neden:
          "WHERE, pencere fonksiyonlarından önce çalışır; SQL Server hata verir.",
      },
    ],
    sinirlar: [
      "Tüketim 0 olabilir.",
      "Tek okuması olan daire listede yer almaz.",
    ],
    cozum: kod(`
WITH Okuma AS (
  SELECT SayacId, Tarih, Deger,
         LAG(Deger) OVER (PARTITION BY SayacId
                          ORDER BY Tarih) AS Onceki
  FROM SayacOkuma
)
SELECT s.Daire, o.Tarih, o.Deger - o.Onceki AS Tuketim
FROM Okuma AS o
JOIN Sayac AS s ON s.SayacId = o.SayacId
WHERE o.Onceki IS NOT NULL
ORDER BY s.Daire, o.Tarih;`),
    alternatif: {
      ad: "Önceki tarihi alt sorguyla bulmak",
      kod: kod(`
SELECT s.Daire, o.Tarih, o.Deger - p.Deger AS Tuketim
FROM SayacOkuma AS o
JOIN Sayac AS s ON s.SayacId = o.SayacId
JOIN SayacOkuma AS p
  ON p.SayacId = o.SayacId
 AND p.Tarih = (SELECT MAX(x.Tarih)
                FROM SayacOkuma AS x
                WHERE x.SayacId = o.SayacId AND x.Tarih < o.Tarih)
ORDER BY s.Daire, o.Tarih;`),
      fark: "Tabloyu kendisiyle birleştirir; INNER JOIN ilk okumaları kendiliğinden düşürür. LAG aynı işi tek geçişte ve daha kısa anlatır.",
    },
    oz: [
      "LAG’in ilk satırda neden NULL verdiğini açıklayabiliyorum.",
      "Sıfır tüketimi neden silmediğimi söyleyebiliyorum.",
      "Sayaç değişip değer küçülürse sonucun ne olacağını biliyorum.",
    ],
    tablolar: ENERJI,
    sonuc: {
      sutunlar: ["Daire", "Tarih", "Tuketim"],
      ondalik: [],
      satirlar: [
        ["Daire 1", "2026-11-01", 145],
        ["Daire 1", "2026-12-01", 195],
        ["Daire 2", "2026-11-01", 0],
        ["Daire 2", "2026-12-01", 130],
      ],
    },
  },
  {
    id: "tsql.uygulama.devamsizlik",
    ad: "Kurs: devamsızlık listesi",
    sure: "30–40 dakika",
    senaryo:
      "Bir kursta yalnız gelenler kaydediliyor. Eğitmen ise kimin hangi gün gelmediğini soruyor. Tabloda olmayan bir şeyi bulmak için önce “kim, hangi gün gelmeliydi?” listesini üretmen gerekiyor.",
    hedefler: [
      "CROSS JOIN ile bütün eşleşmeleri üretmek",
      "Eksik kayıtları NOT EXISTS ile bulmak",
      "Hiç gelmeyen kişiyi kaçırmamak",
    ],
    dersler: [
      ["tsql.t06-diger-birlestirmeler", "Diğer birleştirmeler"],
      ["tsql.t07-exists-ve-not-exists", "EXISTS ve NOT EXISTS"],
    ],
    ornekler: [
      {
        ad: "Bora Tan",
        giris: "Geldiği günler: 1 ve 15 Aralık",
        cikis: "Gelmediği gün: 8 Aralık",
      },
    ],
    adimlar: [
      {
        ad: "Olması gerekenleri üret",
        gorev: "Her kursiyeri her oturumla eşleştir.",
        ipuclari: ["3 kursiyer ve 3 oturum 9 satır eder. ON koşulu yoktur."],
      },
      {
        ad: "Gelenleri çıkar",
        gorev: "Katılım kaydı bulunan eşleşmeleri listeden at.",
        ipuclari: [
          "NOT EXISTS içindeki sorgu hem kursiyere hem oturuma bağlanmalıdır.",
        ],
      },
      {
        ad: "Sırala",
        gorev: "Ada, sonra güne göre sırala.",
        ipuclari: ["Eğitmen kişileri alfabetik arar."],
      },
    ],
    baslangic: kod(`
SELECT k.AdSoyad, o.Gun
FROM Kursiyer AS k
CROSS JOIN Oturum AS o
ORDER BY k.AdSoyad, o.Gun;`),
    hatalar: [
      {
        hata: "Katilim tablosundan başlamak",
        neden: "Hiç gelmeyen Cem Us bu tabloda yoktur, listeye de giremez.",
      },
      {
        hata: "NOT EXISTS’te yalnız kursiyeri bağlamak",
        neden: "Bir kez gelen herkes bütün günlerde gelmiş sayılır.",
      },
      {
        hata: "Eksik günleri program kodunda aramak",
        neden:
          "Bütün kayıtları indirip karşılaştırmak gerekir; veritabanı bunu tek sorguyla yapar.",
      },
    ],
    sinirlar: [
      "Hiç gelmeyen kursiyer her oturumda görünür.",
      "Hep gelen kursiyer listede olmaz.",
    ],
    cozum: kod(`
SELECT k.AdSoyad, o.Gun
FROM Kursiyer AS k
CROSS JOIN Oturum AS o
WHERE NOT EXISTS (SELECT 1
                  FROM Katilim AS t
                  WHERE t.KursiyerId = k.KursiyerId
                    AND t.OturumId = o.OturumId)
ORDER BY k.AdSoyad, o.Gun;`),
    alternatif: {
      ad: "LEFT JOIN ve NULL",
      kod: kod(`
SELECT k.AdSoyad, o.Gun
FROM Kursiyer AS k
CROSS JOIN Oturum AS o
LEFT JOIN Katilim AS t
  ON t.KursiyerId = k.KursiyerId AND t.OturumId = o.OturumId
WHERE t.KatilimId IS NULL
ORDER BY k.AdSoyad, o.Gun;`),
      fark: "Aynı sonucu verir. Eşleşme bulunamayan satırda katılım sütunları NULL kalır. NOT EXISTS “kaydı yok” niyetini daha açık söyler.",
    },
    oz: [
      "CROSS JOIN’in burada neden gerekli olduğunu açıklayabiliyorum.",
      "Cem Us’un neden üç kez göründüğünü söyleyebiliyorum.",
      "Kişi başına devamsızlık sayısını bulan sorguyu kurabilirim.",
    ],
    tablolar: SINIF,
    sonuc: {
      sutunlar: ["AdSoyad", "Gun"],
      ondalik: [],
      satirlar: [
        ["Bora Tan", "2026-12-08"],
        ["Cem Us", "2026-12-01"],
        ["Cem Us", "2026-12-08"],
        ["Cem Us", "2026-12-15"],
      ],
    },
  },
  {
    id: "tsql.uygulama.fiyat-gecmisi",
    ad: "Kırtasiye: o günkü fiyat",
    sure: "35–45 dakika",
    senaryo:
      "Bir kırtasiye fiyatı değiştirdikçe eskisini silmiyor, yeni fiyatı başlangıç tarihiyle ekliyor. 15 Aralık 2026’da geçerli olan fiyatları listele. O güne kadar fiyatı girilmemiş ürün de listede görünsün.",
    hedefler: [
      "Bir tarihte geçerli olan kaydı bulmak",
      "Grup başına en yeni satırı seçmek",
      "Karşılığı olmayan ürünü korumak",
    ],
    dersler: [
      ["tsql.t06-left-join", "LEFT JOIN"],
      ["tsql.t07-with-ile-cte", "WITH ile CTE"],
      ["tsql.t08-row-number-ve-rank", "ROW_NUMBER ve RANK"],
    ],
    ornekler: [
      {
        ad: "Defter",
        giris: "1 Eylül: 40, 15 Kasım: 48, 1 Ocak: 55",
        cikis: "15 Aralık’ta geçerli fiyat: 48,00",
      },
    ],
    adimlar: [
      {
        ad: "Geleceği ele",
        gorev: "Başlangıcı 15 Aralık’tan sonra olan fiyatları çıkar.",
        ipuclari: ["O gün başlayan fiyat geçerlidir: <= kullan."],
      },
      {
        ad: "En yeniyi seç",
        gorev: "Kalanlardan her malzeme için en son başlayanı bul.",
        ipuclari: [
          "ROW_NUMBER, malzemeye göre bölünüp tarihe göre azalan sıralanınca 1 numara en yenidir.",
          "MAX(Fiyat) yazma; en yeni fiyat en yüksek fiyat olmayabilir.",
        ],
      },
      {
        ad: "Ürünleri koru",
        gorev: "Malzeme tablosundan başlayıp seçilen fiyatı ekle.",
        ipuclari: [
          "Sira = 1 koşulu ON içinde durmalıdır. WHERE’e yazılırsa fiyatı olmayan ürün silinir.",
        ],
      },
    ],
    baslangic: kod(`
SELECT m.Ad, f.Fiyat, f.Baslangic
FROM Malzeme AS m
LEFT JOIN FiyatGecmisi AS f ON f.MalzemeId = m.MalzemeId
ORDER BY m.Ad, f.Baslangic;`),
    hatalar: [
      {
        hata: "En büyük KayitId’yi en yeni saymak",
        neden:
          "Gelecek ayın fiyatı önceden girilebilir. Geçerliliği kayıt sırası değil tarih belirler.",
      },
      {
        hata: "Sira = 1 koşulunu WHERE’e yazmak",
        neden: "Silgi’nin fiyat satırı NULL’dır; WHERE onu listeden düşürür.",
      },
      {
        hata: "Tarih koşulunu numaralamadan sonra uygulamak",
        neden:
          "Defterin 1 numarası Ocak fiyatı olur, sonra elenir ve geriye hiç satır kalmaz.",
      },
    ],
    sinirlar: [
      "Fiyat tam o gün değişmiş olabilir.",
      "Silgi’nin o gün geçerli fiyatı yoktur; NULL görünür.",
    ],
    cozum: kod(`
WITH Gecerli AS (
  SELECT MalzemeId, Fiyat, Baslangic,
         ROW_NUMBER() OVER (PARTITION BY MalzemeId
                            ORDER BY Baslangic DESC) AS Sira
  FROM FiyatGecmisi
  WHERE Baslangic <= '2026-12-15'
)
SELECT m.Ad, g.Fiyat, g.Baslangic
FROM Malzeme AS m
LEFT JOIN Gecerli AS g ON g.MalzemeId = m.MalzemeId AND g.Sira = 1
ORDER BY m.Ad;`),
    alternatif: {
      ad: "Alt sorguyla son tarihi bulmak",
      kod: kod(`
SELECT m.Ad, f.Fiyat, f.Baslangic
FROM Malzeme AS m
LEFT JOIN FiyatGecmisi AS f
  ON f.MalzemeId = m.MalzemeId
 AND f.Baslangic = (SELECT MAX(x.Baslangic)
                    FROM FiyatGecmisi AS x
                    WHERE x.MalzemeId = m.MalzemeId
                      AND x.Baslangic <= '2026-12-15')
ORDER BY m.Ad;`),
      fark: "Aynı gün iki fiyat girilirse iki satır getirir; ROW_NUMBER her zaman tek satır seçer. Bir malzemede aynı tarih UNIQUE ile yasaklanırsa ikisi eşdeğerdir.",
    },
    oz: [
      "Eski fiyatı silmemenin ne işe yaradığını açıklayabiliyorum.",
      "Koşulun ON ile WHERE’de neden farklı davrandığını gösterebiliyorum.",
      "Tarihi bir değişkenden almak için neyi değiştireceğimi biliyorum.",
    ],
    tablolar: FIYAT,
    sonuc: {
      sutunlar: ["Ad", "Fiyat", "Baslangic"],
      ondalik: ["Fiyat"],
      satirlar: [
        ["Defter", 48, "2026-11-15"],
        ["Kalem", 14.75, "2026-12-10"],
        ["Silgi", null, null],
      ],
    },
  },
];
