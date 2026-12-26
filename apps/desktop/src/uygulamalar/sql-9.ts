/** SQL uygulamalı çalışmaları, dokuzuncu bölüm (0.9.4): DISTINCT, ALTER TABLE ve CROSS JOIN. SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const YOLCU: Tablo[] = [
  {
    ad: "ServisYolcu",
    sutunlar: [
      { ad: "YolcuId", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(20)" },
      { ad: "Durak", tur: "nvarchar(20)", bos: true },
      { ad: "SiraNo", tur: "int", bos: true },
      { ad: "Gelecek", tur: "int" },
    ],
    satirlar: [
      [1, "Ada", "Çarşı", 2, 1],
      [2, "Bora", "Okul", 1, 1],
      [3, "Can", "Çarşı", 2, 1],
      [4, "Defne", "Sahil", 3, 0],
      [5, "Ekin", null, null, 1],
      [6, "Feride", "Köprü", 4, 1],
      [7, "Gökçe", "Okul", 1, 0],
    ],
  },
];

const UYE: Tablo[] = [
  {
    ad: "KafeUye",
    sutunlar: [
      { ad: "UyeId", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(20)" },
      { ad: "Ziyaret", tur: "int" },
    ],
    satirlar: [
      [1, "Ada", 3],
      [2, "Bora", 10],
      [3, "Can", 27],
      [4, "Defne", 9],
      [5, "Ekin", 50],
    ],
  },
];

const URUN: Tablo[] = [
  {
    ad: "TisortRenk",
    sutunlar: [{ ad: "Renk", tur: "nvarchar(10)", anahtar: "PK" }],
    satirlar: [["Beyaz"], ["Mavi"], ["Siyah"]],
  },
  {
    ad: "TisortBeden",
    sutunlar: [
      { ad: "Beden", tur: "varchar(3)", anahtar: "PK" },
      { ad: "SiraNo", tur: "int" },
    ],
    satirlar: [
      ["S", 1],
      ["M", 2],
      ["L", 3],
    ],
  },
  {
    ad: "TisortStok",
    sutunlar: [
      { ad: "StokId", tur: "int", anahtar: "PK" },
      { ad: "Renk", tur: "nvarchar(10)" },
      { ad: "Beden", tur: "varchar(3)" },
      { ad: "Adet", tur: "int" },
    ],
    satirlar: [
      [1, "Beyaz", "S", 4],
      [2, "Beyaz", "M", 0],
      [3, "Beyaz", "L", 2],
      [4, "Mavi", "S", 1],
      [5, "Mavi", "L", 6],
      [6, "Siyah", "M", 3],
      [7, "Siyah", "L", 5],
      [8, "Siyah", "S", 2],
    ],
  },
];

export const SQL_9: Uygulama[] = [
  {
    id: "tsql.uygulama.servis-duraklari",
    ad: "Servis: yarın nerede duralım?",
    sure: "10–20 dakika",
    senaryo:
      "Servis şoförü yarın yalnız yolcusu olan duraklarda duracak. Gelecek yolculara bakarak durakları güzergâh sırasıyla, her birini bir kez listele. Durağı yazılmamış yolcu listeye durak eklemesin.",
    hedefler: [
      "Gereken satırları koşulla seçmek",
      "Tekrarlanan durakları teke indirmek",
      "Sonucu yolun sırasına dizmek",
    ],
    dersler: [
      ["tsql.t01-select-from", "SELECT ve FROM"],
      ["tsql.t01-distinct", "DISTINCT ile tekrarları kaldırma"],
      ["tsql.t02-where", "WHERE ve karşılaştırma işleçleri"],
      ["tsql.t02-is-null", "IS NULL ve IS NOT NULL"],
      ["tsql.t03-order-by", "ORDER BY ile sıralama"],
    ],
    ornekler: [
      {
        ad: "Yedi yolcu",
        giris: "Çarşı’dan iki kişi geliyor, Sahil’deki yolcu gelmiyor",
        cikis: "1 Okul, 2 Çarşı, 4 Köprü",
      },
    ],
    adimlar: [
      {
        ad: "Gelecekleri seç",
        gorev: "Yarın gelecek yolcuların durağını listele.",
        ipuclari: ["Gelecek = 1"],
      },
      {
        ad: "Boş durağı ele",
        gorev: "Ekin’in satırı durak göstermiyor. Onu dışarıda bırak.",
        ipuclari: ["Durak IS NOT NULL"],
      },
      {
        ad: "Tekrarı kaldır",
        gorev: "Çarşı bir kez görünsün.",
        ipuclari: ["DISTINCT, SELECT’in hemen ardına yazılır."],
      },
      {
        ad: "Sırala",
        gorev: "Güzergâh sırasına diz.",
        ipuclari: [
          "DISTINCT varken ORDER BY’daki sütun SELECT listesinde de bulunmalıdır; SiraNo’yu da seç.",
        ],
      },
    ],
    baslangic: kod(`
SELECT Ad, Durak, SiraNo, Gelecek
FROM ServisYolcu;`),
    hatalar: [
      {
        hata: "Ad sütununu da seçip DISTINCT kullanmak",
        neden:
          "DISTINCT bütün satıra bakar. Ada ile Can’ın adı farklı olduğu için Çarşı yine iki kez çıkar.",
      },
      {
        hata: "Durak <> NULL yazmak",
        neden:
          "NULL ile karşılaştırmanın sonucu bilinmez olur ve hiçbir satır gelmez. IS NOT NULL kullan.",
      },
      {
        hata: "Durakları ada göre sıralamak",
        neden:
          "Çarşı, Köprü, Okul sırası çıkar. Şoför yolu ileri geri gitmek zorunda kalır.",
      },
    ],
    sinirlar: [
      "Yolcusu gelmeyen durak listede yoktur.",
      "Aynı durak iki farklı sıra numarasıyla yazılmışsa iki kez çıkar. Sıra numarasını ayrı bir Durak tablosunda tutmak bunu önler.",
    ],
    cozum: kod(`
SELECT DISTINCT SiraNo, Durak
FROM ServisYolcu
WHERE Gelecek = 1
  AND Durak IS NOT NULL
ORDER BY SiraNo;`),
    alternatif: {
      ad: "GROUP BY ile yolcu sayısını da görebilmek",
      kod: kod(`
SELECT SiraNo, Durak
FROM ServisYolcu
WHERE Gelecek = 1
  AND Durak IS NOT NULL
GROUP BY SiraNo, Durak
ORDER BY SiraNo;`),
      fark: "Sonuç aynıdır. SELECT listesine COUNT(*) eklersen her durakta kaç kişinin bekleyeceğini de görürsün. Yalnız tekrarı kaldırmak istiyorsan DISTINCT niyeti daha açık anlatır.",
    },
    oz: [
      "DISTINCT’i silip Çarşı’nın iki kez geldiğini gördüm.",
      "Sahil’in neden listede olmadığını açıklayabiliyorum.",
      "WHERE’in DISTINCT’ten önce çalıştığını biliyorum.",
    ],
    tablolar: YOLCU,
    sonuc: {
      sutunlar: ["SiraNo", "Durak"],
      ondalik: [],
      satirlar: [
        [1, "Okul"],
        [2, "Çarşı"],
        [4, "Köprü"],
      ],
    },
  },
  {
    id: "tsql.uygulama.sadakat",
    ad: "Kafe: kullanılan tabloya seviye eklemek",
    sure: "20–30 dakika",
    senaryo:
      "Kafenin üye tablosu dolu ve kullanılıyor. Yeni bir Seviye sütunu gerekiyor: 10 ziyarete kadar Standart, 10–29 arası Gümüş, 30 ve üstü Altın. Var olan üyeleri kaybetmeden sütunu ekle ve doldur.",
    hedefler: [
      "Dolu tabloya boş kalamayan sütun eklemek",
      "Eski satırları kurala göre güncellemek",
      "Yeni kayıtların hangi değerle başlayacağını belirlemek",
    ],
    dersler: [
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
      ["tsql.t09-update", "UPDATE ile değiştirme"],
      ["tsql.t10-alter-table-ve-drop", "ALTER TABLE ve DROP"],
    ],
    ornekler: [
      {
        ad: "Beş üye",
        giris: "Ziyaret: 3, 10, 27, 9, 50",
        cikis: "Standart, Gümüş, Gümüş, Standart, Altın",
      },
    ],
    adimlar: [
      {
        ad: "Sütunu düşün",
        gorev: "NOT NULL bir sütun eklenince var olan beş satıra ne yazılacak?",
        ipuclari: ["DEFAULT vermezsen SQL Server dolu tabloda hata verir."],
      },
      {
        ad: "Sütunu ekle",
        gorev: "Seviye sütununu Standart varsayılanıyla ekle.",
        ipuclari: [
          "ALTER TABLE KafeUye ADD …",
          "Yeni sütunu kullanan komutlar ayrı yığında olmalı; araya GO koy.",
        ],
      },
      {
        ad: "Eskileri güncelle",
        gorev: "10 ve üstü ziyaretlilerin seviyesini belirle.",
        ipuclari: [
          "SET Seviye = CASE … END",
          "Standart kalacaklara dokunma: WHERE Ziyaret >= 10.",
        ],
      },
      {
        ad: "Denetle",
        gorev: "Bütün üyeleri yeni sütunla listele.",
        ipuclari: ["Satır sayısı hâlâ 5 olmalı."],
      },
    ],
    baslangic: kod(`
SELECT UyeId, Ad, Ziyaret
FROM KafeUye
ORDER BY UyeId;`),
    hatalar: [
      {
        hata: "Tabloyu silip yeniden kurmak",
        neden:
          "DROP TABLE üyeleri de siler. ALTER TABLE yapıyı değiştirir, satırlar yerinde kalır.",
      },
      {
        hata: "CASE’te Ziyaret >= 10 koşulunu en üste yazmak",
        neden:
          "50 ziyareti olan Ekin de bu koşula uyar ve Gümüş kalır. En yüksek eşik önce sorulmalıdır.",
      },
      {
        hata: "ALTER TABLE ile UPDATE’i aynı yığında göndermek",
        neden:
          "SQL Server yığını çalıştırmadan önce derler; o anda Seviye sütunu yoktur ve “Invalid column name” hatası çıkar.",
      },
    ],
    sinirlar: [
      "10 ziyaret Gümüş, 30 ziyaret Altın sayılır.",
      "Seviye, Ziyaret’ten hesaplanabilen bir bilgidir. Ziyaret artınca Seviye kendiliğinden değişmez; ya birlikte güncelle ya da sorguda hesapla.",
      "Gerçek tabloda değişiklikten önce yedek al ve betiği deneme veritabanında çalıştır.",
    ],
    cozum: kod(`
ALTER TABLE KafeUye
ADD Seviye nvarchar(10) NOT NULL DEFAULT N'Standart';
GO

UPDATE KafeUye
SET Seviye = CASE WHEN Ziyaret >= 30 THEN N'Altın' ELSE N'Gümüş' END
WHERE Ziyaret >= 10;

SELECT Ad, Ziyaret, Seviye
FROM KafeUye
ORDER BY UyeId;`),
    alternatif: {
      ad: "Sütun eklemeden sorguda hesaplamak",
      kod: kod(`
SELECT Ad, Ziyaret,
       CASE
         WHEN Ziyaret >= 30 THEN N'Altın'
         WHEN Ziyaret >= 10 THEN N'Gümüş'
         ELSE N'Standart'
       END AS Seviye
FROM KafeUye
ORDER BY UyeId;`),
      fark: "Seviye her zaman günceldir ve tablo değişmez. Kural her sorguda yinelenir; bunu bir görünüme koyarak önleyebilirsin. Seviye elle de değiştirilebilecekse (örneğin armağan üyelik) ayrı sütun gerekir.",
    },
    oz: [
      "Sütun eklendikten sonra, UPDATE’ten önce ne göründüğünü denedim.",
      "Yeni eklenen üyenin hangi seviyeyle başlayacağını biliyorum.",
      "Seviyenin neden zamanla yanlışlaşabileceğini açıklayabiliyorum.",
    ],
    tablolar: UYE,
    sonuc: {
      sutunlar: ["Ad", "Ziyaret", "Seviye"],
      ondalik: [],
      satirlar: [
        ["Ada", 3, "Standart"],
        ["Bora", 10, "Gümüş"],
        ["Can", 27, "Gümüş"],
        ["Defne", 9, "Standart"],
        ["Ekin", 50, "Altın"],
      ],
    },
  },
  {
    id: "tsql.uygulama.eksik-beden",
    ad: "Mağaza: rafta eksik olan bedenler",
    sure: "25–35 dakika",
    senaryo:
      "Tişörtler üç renk ve üç bedende satılıyor. Stok tablosunda bazı renk–beden çiftleri hiç yok, bazılarının adedi 0. Satılabilir durumda olmayan bütün çiftleri bul.",
    hedefler: [
      "Olması gereken bütün çiftleri üretmek",
      "Hiç kaydı bulunmayanı da fark etmek",
      "Yok ile 0’ı birlikte ele almak",
    ],
    dersler: [
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
      ["tsql.t06-left-join", "LEFT JOIN"],
      ["tsql.t06-diger-birlestirmeler", "RIGHT, FULL ve CROSS JOIN"],
    ],
    ornekler: [
      {
        ad: "Dokuz çift",
        giris: "Beyaz M: 0 adet; Mavi M: kayıt yok",
        cikis: "Beyaz M ve Mavi M",
      },
    ],
    adimlar: [
      {
        ad: "Bütün çiftleri üret",
        gorev: "Üç renk ile üç bedenin her birleşimini listele.",
        ipuclari: ["CROSS JOIN koşul almaz; 3 × 3 = 9 satır üretir."],
      },
      {
        ad: "Stoğu yanına getir",
        gorev: "Her çiftin adedini ekle. Kaydı olmayan çift de kalsın.",
        ipuclari: ["LEFT JOIN’de hem Renk hem Beden eşleşmeli."],
      },
      {
        ad: "Eksikleri seç",
        gorev: "Adedi 0 olan ya da hiç kaydı bulunmayan çiftleri bırak.",
        ipuclari: ["COALESCE(s.Adet, 0) = 0"],
      },
    ],
    baslangic: kod(`
SELECT Renk, Beden, Adet
FROM TisortStok
WHERE Adet = 0;`),
    hatalar: [
      {
        hata: "Yalnız stok tablosunda Adet = 0 aramak",
        neden:
          "Mavi M için satır yoktur; olmayan satır süzülemez. Beklenen çiftleri önce üretmek gerekir.",
      },
      {
        hata: "LEFT JOIN’i yalnız Beden ile kurmak",
        neden:
          "Her çift, aynı bedendeki bütün renklerle eşleşir. Beyaz S’nin yanına Mavi ve Siyah S’nin adetleri de gelir.",
      },
      {
        hata: "WHERE s.Adet = 0 yazmak",
        neden:
          "Mavi M’nin adedi NULL’dır ve NULL = 0 doğru olmaz. LEFT JOIN’in koruduğu satır WHERE’de yeniden kaybolur.",
      },
    ],
    sinirlar: [
      "Bütün renkler her bedende satılmıyorsa CROSS JOIN fazla çift üretir. O zaman satılan çiftleri ayrı bir tabloda tut.",
      "CROSS JOIN’in satır sayısı çarpımla büyür: 1000 × 1000 bir milyon satırdır.",
    ],
    cozum: kod(`
SELECT r.Renk, b.Beden
FROM TisortRenk AS r
CROSS JOIN TisortBeden AS b
LEFT JOIN TisortStok AS s
  ON s.Renk = r.Renk
 AND s.Beden = b.Beden
WHERE COALESCE(s.Adet, 0) = 0
ORDER BY r.Renk, b.SiraNo;`),
    alternatif: {
      ad: "Satılabilir kayıt yoksa göstermek",
      kod: kod(`
SELECT r.Renk, b.Beden
FROM TisortRenk AS r
CROSS JOIN TisortBeden AS b
WHERE NOT EXISTS (
  SELECT 1
  FROM TisortStok AS s
  WHERE s.Renk = r.Renk
    AND s.Beden = b.Beden
    AND s.Adet > 0
)
ORDER BY r.Renk, b.SiraNo;`),
      fark: "“Adedi 0’dan büyük kaydı olmayanlar” cümlesinin karşılığıdır. NULL ile uğraşmak gerekmez. Aynı çift birkaç rafta ayrı satırlarla dursa bile sonuç bir kez gelir; LEFT JOIN’li çözümde bir raf 0 ise yanlış uyarı çıkar.",
    },
    oz: [
      "CROSS JOIN’den tam dokuz satır çıktığını gördüm.",
      "Mavi M’nin stok tablosunda neden aranamadığını açıklayabiliyorum.",
      "Yeni bir renk ekleyince kaç çiftin eksik çıkacağını söyleyebiliyorum.",
    ],
    tablolar: URUN,
    sonuc: {
      sutunlar: ["Renk", "Beden"],
      ondalik: [],
      satirlar: [
        ["Beyaz", "M"],
        ["Mavi", "M"],
      ],
    },
  },
];
