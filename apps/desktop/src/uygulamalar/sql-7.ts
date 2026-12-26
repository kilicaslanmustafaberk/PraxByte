/** SQL uygulamalı çalışmaları, yedinci bölüm (0.9.4): kısıtlar, görünüm, kuruş hesabı ve alt sorgu. SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const KUPON: Tablo[] = [
  {
    ad: "KuponListesi",
    sutunlar: [
      { ad: "SatirNo", tur: "int", anahtar: "PK" },
      { ad: "Kod", tur: "varchar(20)" },
      { ad: "Yuzde", tur: "int", bos: true },
    ],
    satirlar: [
      [1, "YAZ10", 10],
      [2, "yaz10 ", 10],
      [3, "KAR60", 60],
      [4, "ILK5", 5],
      [5, "BOS", null],
      [6, "OKUL25", 25],
      [7, "ILK5", 8],
    ],
  },
];

const PERSONEL: Tablo[] = [
  {
    ad: "PersonelKarti",
    sutunlar: [
      { ad: "KisiId", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(30)" },
      { ad: "Birim", tur: "nvarchar(20)" },
      { ad: "Dahili", tur: "varchar(5)", bos: true },
      { ad: "Maas", tur: "int" },
      { ad: "Ayrilis", tur: "date", bos: true },
    ],
    satirlar: [
      [1, "Alp", "Muhasebe", "101", 52000, null],
      [2, "Bige", "Depo", "210", 41000, null],
      [3, "Cenk", "Muhasebe", "102", 48000, "2026-05-31"],
      [4, "Derya", "Muhasebe", "104", 61000, null],
      [5, "Eren", "Depo", null, 39000, null],
    ],
  },
];

const BOLME: Tablo[] = [
  {
    ad: "HesapBolme",
    sutunlar: [
      { ad: "MasaNo", tur: "int", anahtar: "PK" },
      { ad: "Tutar", tur: "decimal(8,2)" },
      { ad: "Kisi", tur: "int" },
    ],
    satirlar: [
      [1, 100, 3],
      [2, 250.5, 2],
      [3, 99.99, 4],
      [4, 80, 1],
    ],
  },
];

const TALEP: Tablo[] = [
  {
    ad: "Talep",
    sutunlar: [
      { ad: "TalepId", tur: "int", anahtar: "PK" },
      { ad: "Konu", tur: "nvarchar(30)" },
      { ad: "BeklemeDk", tur: "int", bos: true },
    ],
    satirlar: [
      [1, "Şifre", 10],
      [2, "Fatura", 20],
      [3, "İade", 35],
      [4, "Kargo", null],
      [5, "Adres", 15],
      [6, "Arıza", 61],
    ],
  },
];

export const SQL_7: Uygulama[] = [
  {
    id: "tsql.uygulama.kupon",
    ad: "Kupon: kuralı tabloya yazmak",
    sure: "30–40 dakika",
    senaryo:
      "Elle tutulan kupon listesinde yinelenen kodlar, boş ve aşırı indirimler var. Kuralları yeni Kupon tablosuna yaz ve listeden yalnız kurala uyan satırları aktar. Aynı kod yinelenirse listede önce gelen geçerlidir.",
    hedefler: [
      "CHECK, UNIQUE ve DEFAULT ile hatalı kaydı tabloda durdurmak",
      "Metni aktarmadan önce tek biçime getirmek",
      "Yinelenen kayıtlardan birini kurala göre seçmek",
    ],
    dersler: [
      ["tsql.t07-exists-ve-not-exists", "EXISTS ve NOT EXISTS"],
      ["tsql.t09-insert", "INSERT ile ekleme"],
      ["tsql.t10-create-table", "CREATE TABLE"],
      ["tsql.t10-check-unique-ve-default", "CHECK, UNIQUE ve DEFAULT"],
    ],
    ornekler: [
      {
        ad: "Yedi satırlık liste",
        giris: "“yaz10 ” yinelenmiş; bir indirim 60, biri NULL",
        cikis: "ILK5 (5), OKUL25 (25) ve YAZ10 (10); hepsinde Kalan = 100",
      },
    ],
    adimlar: [
      {
        ad: "Tabloyu kur",
        gorev:
          "Kod boş kalamaz ve yinelenemez; Yuzde 5–50 arasındadır; Kalan verilmezse 100 olur.",
        ipuclari: [
          "CHECK (Yuzde BETWEEN 5 AND 50) tek başına NULL’ı durdurmaz; NOT NULL da yaz.",
        ],
      },
      {
        ad: "Kuralı dene",
        gorev:
          "Listeyi süzmeden aktarmayı dene. Komut hangi kısıtta duruyor? Kaç satır eklendi?",
        ipuclari: ["Tek INSERT komutu ya bütün satırları ekler ya hiçbirini."],
      },
      {
        ad: "Uygun satırları seç",
        gorev: "İndirimi aralıkta olan satırları al, kodu temizleyip büyüt.",
        ipuclari: ["UPPER(TRIM(Kod))", "BETWEEN, NULL satırı da eler."],
      },
      {
        ad: "Yinelenenleri ele",
        gorev: "Aynı kodun daha önceki geçerli satırı varsa bu satırı alma.",
        ipuclari: [
          "NOT EXISTS içinde aynı tabloya ikinci bir takma ad ver ve SatirNo’ları karşılaştır.",
        ],
      },
    ],
    baslangic: kod(`
CREATE TABLE Kupon (
  Kod varchar(10) NOT NULL,
  Yuzde int NOT NULL,
  Kalan int NOT NULL
);
-- kısıtları ekle, listeyi aktar
SELECT Kod, Yuzde, Kalan FROM Kupon ORDER BY Kod;`),
    hatalar: [
      {
        hata: "Kuralı yalnız INSERT’in WHERE bölümüne yazmak",
        neden:
          "Bugünkü aktarım temiz olur. Yarın başka bir ekrandan 90 gelirse tablo onu kabul eder. Kısıt, veri hangi yoldan gelirse gelsin çalışır.",
      },
      {
        hata: "Yinelenenleri SELECT DISTINCT ile elemek",
        neden:
          "ILK5 iki ayrı yüzdeyle yazılmış. Satırlar farklı olduğu için ikisi de kalır ve UNIQUE hatası çıkar.",
      },
      {
        hata: "Kodu temizlemeden karşılaştırmak",
        neden:
          "Büyük–küçük harf ayrımı ve baştaki boşluklar aynı kuponu farklı gösterebilir. Karşılaştırmada ve eklemede aynı temizliği yap.",
      },
    ],
    sinirlar: [
      "İndirimi NULL ya da 60 olan satır aktarılmaz.",
      "Önceki satır geçersizse aynı kodun sonraki geçerli satırı alınır.",
      "Kodlarda yalnız İngilizce harf kullanıldığı varsayılır. Türkçe harmanlamada UPPER('i') sonucu İ olur.",
    ],
    cozum: kod(`
CREATE TABLE Kupon (
  Kod varchar(10) NOT NULL UNIQUE,
  Yuzde int NOT NULL CHECK (Yuzde BETWEEN 5 AND 50),
  Kalan int NOT NULL DEFAULT 100
);

INSERT INTO Kupon (Kod, Yuzde)
SELECT UPPER(TRIM(k.Kod)), k.Yuzde
FROM KuponListesi AS k
WHERE k.Yuzde BETWEEN 5 AND 50
  AND NOT EXISTS (
    SELECT 1
    FROM KuponListesi AS o
    WHERE o.SatirNo < k.SatirNo
      AND o.Yuzde BETWEEN 5 AND 50
      AND UPPER(TRIM(o.Kod)) = UPPER(TRIM(k.Kod))
  );

SELECT Kod, Yuzde, Kalan FROM Kupon ORDER BY Kod;`),
    alternatif: {
      ad: "Satırları numaralayıp ilkini almak",
      kod: kod(`
CREATE TABLE Kupon (
  Kod varchar(10) NOT NULL PRIMARY KEY,
  Yuzde int NOT NULL CHECK (Yuzde BETWEEN 5 AND 50),
  Kalan int NOT NULL DEFAULT 100
);

WITH Temiz AS (
  SELECT UPPER(TRIM(Kod)) AS Kod, Yuzde,
         ROW_NUMBER() OVER (
           PARTITION BY UPPER(TRIM(Kod)) ORDER BY SatirNo
         ) AS Sira
  FROM KuponListesi
  WHERE Yuzde BETWEEN 5 AND 50
)
INSERT INTO Kupon (Kod, Yuzde)
SELECT Kod, Yuzde FROM Temiz WHERE Sira = 1;

SELECT Kod, Yuzde, Kalan FROM Kupon ORDER BY Kod;`),
      fark: "Temizlik ve kural bir kez yazılır. “Önce gelen” yerine “en yüksek indirim” istenirse yalnız ORDER BY değişir. Kod burada birincil anahtardır; benzersizliği ve boş olmamayı o sağlar.",
    },
    oz: [
      "Dört satırın neden aktarılmadığını tek tek söyleyebiliyorum.",
      "Tabloya Yuzde = 90 eklemeyi deneyip CHECK hatasını gördüm.",
      "DEFAULT değerinin ne zaman kullanıldığını biliyorum.",
    ],
    tablolar: KUPON,
    sonuc: {
      sutunlar: ["Kod", "Yuzde", "Kalan"],
      ondalik: [],
      satirlar: [
        ["ILK5", 5, 100],
        ["OKUL25", 25, 100],
        ["YAZ10", 10, 100],
      ],
    },
  },
  {
    id: "tsql.uygulama.dahili",
    ad: "Danışma: maaşı göstermeyen rehber",
    sure: "20–30 dakika",
    senaryo:
      "Danışma görevlisi personelin dahili numarasına bakacak, ama maaşları görmemeli ve işten ayrılanlar listede çıkmamalı. Tabloyu kopyalamadan, yalnız gerekeni gösteren kalıcı bir görünüm hazırla.",
    hedefler: [
      "Sorguyu ad vererek saklamak",
      "Gereksiz ve özel sütunları dışarıda bırakmak",
      "Görünümü tablo gibi süzmek",
    ],
    dersler: [
      ["tsql.t02-is-null", "IS NULL ve IS NOT NULL"],
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
      ["tsql.t12-gorunum-view", "Görünüm (view)"],
    ],
    ornekler: [
      {
        ad: "Muhasebe birimi",
        giris: "Cenk işten ayrılmış",
        cikis: "Alp 101, Derya 104",
      },
    ],
    adimlar: [
      {
        ad: "Sorguyu yaz",
        gorev: "Çalışmayı sürdürenlerin adını, birimini ve dahilisini getir.",
        ipuclari: [
          "Ayrilis NULL ise kişi çalışıyordur.",
          "Dahilisi olmayan için “-” göster.",
        ],
      },
      {
        ad: "Görünüme çevir",
        gorev: "Sorgunun başına CREATE VIEW DahiliRehber AS ekle.",
        ipuclari: [
          "CREATE VIEW, yığının tek komutu olmalıdır. Ardından GO yaz.",
          "Hesaplanan sütuna takma ad vermek zorunludur.",
        ],
      },
      {
        ad: "Görünümü kullan",
        gorev: "Muhasebe birimini ada göre sıralı listele.",
        ipuclari: ["ORDER BY’ı görünüme değil, onu okuyan sorguya yaz."],
      },
    ],
    baslangic: kod(`
SELECT *
FROM PersonelKarti
WHERE Birim = N'Muhasebe'
ORDER BY Ad;`),
    hatalar: [
      {
        hata: "Görünümü SELECT * ile kurmak",
        neden:
          "Maaş sütunu da görünür. Tabloya sonradan eklenen özel bir sütun da sızabilir. Sütunları tek tek yaz.",
      },
      {
        hata: "Görünümü oluşturup tablonun iznini açık bırakmak",
        neden:
          "Kullanıcı tabloyu da okuyabiliyorsa görünüm hiçbir şeyi gizlemez. İzni yalnız görünüm için ver: GRANT SELECT ON DahiliRehber TO …",
      },
      {
        hata: "CREATE VIEW ile SELECT’i GO koymadan art arda yazmak",
        neden:
          "Görünüm tanımı yığının sonuna kadar sürer; ikinci SELECT tanımın içinde kalır ve hata çıkar.",
      },
    ],
    sinirlar: [
      "Görünüm veriyi kopyalamaz. Tablodaki değişiklik bir sonraki sorguda görünür.",
      "Ayrılış tarihi gelecekte olan kişi burada listeden çıkar. İstenen bu değilse tarihi bugünle karşılaştır.",
      "GO bir T-SQL komutu değildir. SSMS gibi araçlar onu yığın ayırıcı olarak okur.",
    ],
    cozum: kod(`
CREATE VIEW DahiliRehber AS
SELECT Ad, Birim, COALESCE(Dahili, '-') AS Dahili
FROM PersonelKarti
WHERE Ayrilis IS NULL;
GO

SELECT Ad, Dahili
FROM DahiliRehber
WHERE Birim = N'Muhasebe'
ORDER BY Ad;`),
    alternatif: {
      ad: "Aynı sorguyu CTE ile yazmak",
      kod: kod(`
WITH DahiliRehber AS (
  SELECT Ad, Birim, COALESCE(Dahili, '-') AS Dahili
  FROM PersonelKarti
  WHERE Ayrilis IS NULL
)
SELECT Ad, Dahili
FROM DahiliRehber
WHERE Birim = N'Muhasebe'
ORDER BY Ad;`),
      fark: "CTE yalnız bu sorgu için yaşar ve veritabanında nesne oluşturmaz. Ama her kullanan sorguyu yeniden yazar ve izin verilecek kalıcı bir ad oluşmaz. Tek seferlik işte CTE, paylaşılan listede görünüm uygundur.",
    },
    oz: [
      "Görünümden Maas istemenin neden hata verdiğini biliyorum.",
      "Tabloda bir dahiliyi değiştirince görünümün ne göstereceğini söyleyebiliyorum.",
      "Depo birimi için aynı görünümü kullanabildim.",
    ],
    tablolar: PERSONEL,
    sonuc: {
      sutunlar: ["Ad", "Dahili"],
      ondalik: [],
      satirlar: [
        ["Alp", "101"],
        ["Derya", "104"],
      ],
    },
  },
  {
    id: "tsql.uygulama.hesap-bolme",
    ad: "Lokanta: hesabı kuruşu kuruşuna bölmek",
    sure: "25–35 dakika",
    senaryo:
      "100 lirayı üç kişi eşit bölünce herkes 33,33 öder ve 1 kuruş açıkta kalır. Her masa için kişi başı tutarı ve kaç kuruşun açıkta kaldığını bul. Kasada fazladan ya da eksik para oluşmamalı.",
    hedefler: [
      "Parayı kuruşa çevirip tam sayıyla hesaplamak",
      "Tam sayı bölmesi ile kalanı birlikte kullanmak",
      "Sonucu yeniden liraya çevirmek",
    ],
    dersler: [
      ["tsql.t04-sayi-fonksiyonlari", "Sayı fonksiyonları"],
      ["tsql.t04-cast-ve-convert", "CAST ve CONVERT"],
      ["tsql.t07-with-ile-cte", "WITH ile CTE"],
    ],
    ornekler: [
      {
        ad: "Dört masa",
        giris: "100.00 / 3 kişi, 99.99 / 4 kişi",
        cikis: "33.33 ve 1 kuruş; 24.99 ve 3 kuruş",
      },
    ],
    adimlar: [
      {
        ad: "Kuruşa çevir",
        gorev: "Tutarı 100 ile çarpıp int yap.",
        ipuclari: ["CTE’de Kurus adıyla bir sütun üret."],
      },
      {
        ad: "Böl",
        gorev: "Kişi başı kuruşu ve kalan kuruşu ayrı sütunlarda bul.",
        ipuclari: [
          "int / int kesirli bölümü atar.",
          "% işleci bölmeden kalanı verir.",
        ],
      },
      {
        ad: "Liraya dön",
        gorev: "Kişi başı kuruşu iki ondalıklı liraya çevir.",
        ipuclari: [
          "100 yerine 100.0’a böl; yoksa ikinci bölme de kesirleri atar.",
        ],
      },
      {
        ad: "Sağla",
        gorev: "Kişi başı × kişi + kalan, ilk tutarı veriyor mu?",
        ipuclari: ["33.33 × 3 + 0.01 = 100.00"],
      },
    ],
    baslangic: kod(`
SELECT MasaNo, Tutar / Kisi AS KisiBasi
FROM HesapBolme
ORDER BY MasaNo;`),
    hatalar: [
      {
        hata: "ROUND(Tutar / Kisi, 2) ile yetinmek",
        neden:
          "99.99 / 4 = 24.9975, yuvarlanınca 25.00 olur. Dört kişi 100.00 öder: 1 kuruş fazla.",
      },
      {
        hata: "Son bölmede 100 yazmak",
        neden: "3333 / 100 = 33. Kişi başı 33 kuruş kaybolur.",
      },
      {
        hata: "Parayı float türünde tutmak",
        neden:
          "float çoğu kuruşlu tutarı tam saklayamaz. 100 ile çarpıp int yapınca sonuç 1 kuruş eksik çıkabilir. decimal kullan.",
      },
    ],
    sinirlar: [
      "Tek kişilik masada kalan 0’dır.",
      "Kişi sayısı 0 olursa bölme hatası çıkar. Tabloda CHECK (Kisi > 0) bulunmalıdır.",
      "Kalan kuruşun kimden alınacağı bir iş kararıdır; sorgu yalnız miktarını bulur.",
    ],
    cozum: kod(`
WITH Hesap AS (
  SELECT MasaNo, Kisi, CAST(Tutar * 100 AS int) AS Kurus
  FROM HesapBolme
)
SELECT MasaNo,
       CAST(Kurus / Kisi / 100.0 AS decimal(8,2)) AS KisiBasi,
       Kurus % Kisi AS KalanKurus
FROM Hesap
ORDER BY MasaNo;`),
    alternatif: {
      ad: "FLOOR ile aşağı yuvarlamak",
      kod: kod(`
SELECT MasaNo,
       CAST(FLOOR(Tutar * 100 / Kisi) / 100 AS decimal(8,2)) AS KisiBasi,
       CAST(Tutar * 100 - FLOOR(Tutar * 100 / Kisi) * Kisi AS int) AS KalanKurus
FROM HesapBolme
ORDER BY MasaNo;`),
      fark: "CTE gerekmez, ama aynı bölme iki kez yazılır. FLOOR’un sonucu decimal kaldığı için 100’e bölmek burada kesir kaybettirmez. Eksi tutarlarda (iade gibi) FLOOR ile int bölmesi farklı yöne yuvarlar.",
    },
    oz: [
      "Dört masanın sağlamasını yaptım.",
      "Kurus / Kisi / 100.0 ifadesinde hangi bölmenin tam sayı olduğunu gösterebiliyorum.",
      "Yuvarlama ile kesmenin farkını 99.99 örneğiyle anlatabiliyorum.",
    ],
    tablolar: BOLME,
    sonuc: {
      sutunlar: ["MasaNo", "KisiBasi", "KalanKurus"],
      ondalik: ["KisiBasi"],
      satirlar: [
        [1, 33.33, 1],
        [2, 125.25, 0],
        [3, 24.99, 3],
        [4, 80, 0],
      ],
    },
  },
  {
    id: "tsql.uygulama.bekleme",
    ad: "Destek: ortalamadan uzun bekleyenler",
    sure: "20–30 dakika",
    senaryo:
      "Destek hattında yanıtlanan taleplerin bekleme süresi dakika olarak yazılıyor; henüz yanıtlanmayanlarda NULL var. Ortalamadan uzun bekleyen talepleri ve ortalamayı ne kadar aştıklarını bul.",
    hedefler: [
      "Tek değer döndüren alt sorgu yazmak",
      "NULL’ların ortalamaya girmediğini görmek",
      "Tam sayı ortalamasının kesri atmasını önlemek",
    ],
    dersler: [
      ["tsql.t04-cast-ve-convert", "CAST ve CONVERT"],
      ["tsql.t05-ozet-fonksiyonlarinda-null", "Özet fonksiyonlarında NULL"],
      ["tsql.t07-alt-sorgular", "Alt sorgular"],
    ],
    ornekler: [
      {
        ad: "Altı talep",
        giris: "10, 20, 35, NULL, 15 ve 61 dakika",
        cikis: "Ortalama 28.2; Arıza 32.8 ve İade 6.8 dakika aşıyor",
      },
    ],
    adimlar: [
      {
        ad: "Ortalamayı bul",
        gorev: "Ortalamayı tek başına hesapla ve kaç satıra bölündüğünü düşün.",
        ipuclari: [
          "Toplam 141, yanıtlanan talep 5. NULL sayılmaz.",
          "int sütunun ortalaması SQL Server’da int çıkar: 28. 1.0 ile çarp.",
        ],
      },
      {
        ad: "Karşılaştır",
        gorev: "Ortalamayı WHERE içinde alt sorgu olarak kullan.",
        ipuclari: ["Alt sorguyu parantez içine al."],
      },
      {
        ad: "Farkı göster",
        gorev: "Aşan dakikayı bir ondalıkla göster, büyükten küçüğe sırala.",
        ipuclari: ["CAST(… AS decimal(6,1))"],
      },
    ],
    baslangic: kod(`
SELECT TalepId, Konu, BeklemeDk
FROM Talep
ORDER BY BeklemeDk DESC;`),
    hatalar: [
      {
        hata: "WHERE BeklemeDk > AVG(BeklemeDk) yazmak",
        neden:
          "WHERE satırları tek tek süzer; o anda grubun ortalaması yoktur. Ortalamayı ayrı bir SELECT hesaplamalıdır.",
      },
      {
        hata: "NULL’ı 0 sayarak ortalama almak",
        neden:
          "Yanıtlanmayan talep hiç beklememiş görünür. Ortalama 23.5’e düşer ve aşma süreleri yanlış çıkar.",
      },
      {
        hata: "AVG(BeklemeDk) sonucunu olduğu gibi kullanmak",
        neden:
          "Sütun int olduğu için SQL Server 28.2 yerine 28 verir. Aşma süreleri 0.2 dakika fazla çıkar.",
      },
    ],
    sinirlar: [
      "Yanıtlanmamış talep listede çıkmaz; NULL > sayı karşılaştırması doğru olmaz. Bekleyenleri ayrı izle.",
      "Hiç yanıtlanan talep yoksa ortalama NULL olur ve sonuç boş gelir.",
    ],
    cozum: kod(`
SELECT Konu,
       CAST(BeklemeDk - (SELECT AVG(BeklemeDk * 1.0) FROM Talep)
            AS decimal(6,1)) AS AsanDk
FROM Talep
WHERE BeklemeDk > (SELECT AVG(BeklemeDk * 1.0) FROM Talep)
ORDER BY AsanDk DESC;`),
    alternatif: {
      ad: "Ortalamayı bir kez hesaplayıp yanına koymak",
      kod: kod(`
WITH Ort AS (
  SELECT AVG(BeklemeDk * 1.0) AS Ortalama
  FROM Talep
)
SELECT t.Konu,
       CAST(t.BeklemeDk - o.Ortalama AS decimal(6,1)) AS AsanDk
FROM Talep AS t
CROSS JOIN Ort AS o
WHERE t.BeklemeDk > o.Ortalama
ORDER BY AsanDk DESC;`),
      fark: "Ortalama bir kez yazılır; hesabı değiştirmek gerekince tek yere dokunursun. Ort tek satır olduğu için CROSS JOIN satırları çoğaltmaz.",
    },
    oz: [
      "Ortalamanın neden 6’ya değil 5’e bölündüğünü açıklayabiliyorum.",
      "Alt sorguyu tek başına çalıştırıp 28.2 değerini gördüm.",
      "Ortalama yerine en uzun beklemeyle karşılaştırmayı denedim.",
    ],
    tablolar: TALEP,
    sonuc: {
      sutunlar: ["Konu", "AsanDk"],
      ondalik: ["AsanDk"],
      satirlar: [
        ["Arıza", 32.8],
        ["İade", 6.8],
      ],
    },
  },
];
