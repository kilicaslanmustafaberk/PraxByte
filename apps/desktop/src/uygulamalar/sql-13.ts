/** SQL uygulamalı çalışmaları, on üçüncü bölüm (0.9.5): yüzde dağılımı ve biten bakiye. SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const ANKET: Tablo[] = [
  {
    ad: "YemekAnketi",
    sutunlar: [
      { ad: "YanitId", tur: "int", anahtar: "PK" },
      { ad: "Sinif", tur: "nvarchar(5)" },
      { ad: "Secim", tur: "nvarchar(20)" },
    ],
    satirlar: [
      [1, "9-A", "Pilav"],
      [2, "9-A", "Pilav"],
      [3, "9-A", "Makarna"],
      [4, "9-A", "Pilav"],
      [5, "9-B", "Makarna"],
      [6, "9-B", "Makarna"],
      [7, "9-B", "Köfte"],
      [8, "9-B", "Pilav"],
      [9, "9-B", "Makarna"],
    ],
  },
];

const KART: Tablo[] = [
  {
    ad: "KartHareketi",
    sutunlar: [
      { ad: "HareketId", tur: "int", anahtar: "PK" },
      { ad: "KartNo", tur: "int" },
      { ad: "Tarih", tur: "date" },
      { ad: "Tutar", tur: "int" },
    ],
    satirlar: [
      [1, 501, "2026-11-02", 60],
      [2, 501, "2026-11-03", -25],
      [3, 501, "2026-11-03", -25],
      [4, 501, "2026-11-05", -25],
      [5, 501, "2026-11-06", 100],
      [6, 501, "2026-11-07", -25],
      [7, 502, "2026-11-02", 50],
      [8, 502, "2026-11-04", -25],
      [9, 502, "2026-11-06", -25],
      [10, 503, "2026-11-05", 20],
      [11, 503, "2026-11-05", -25],
      [12, 503, "2026-11-08", -25],
    ],
  },
];

export const SQL_13: Uygulama[] = [
  {
    id: "tsql.uygulama.yemek-anketi",
    ad: "Okul yemeği: yüzde kaçı pilav dedi?",
    sure: "25–35 dakika",
    senaryo:
      "Kantin, iki sınıfa hangi yemeği istediklerini sordu. Sınıflar farklı kalabalıkta olduğu için oy sayıları doğrudan karşılaştırılamıyor. Her sınıfta her seçimin oyunu ve sınıf içindeki yüzdesini göstereceksin. Eski sorgu her satırda yüzde 0 yazıyor.",
    hedefler: [
      "Grup sayısını sınıfın toplamıyla aynı satırda görmek",
      "Tamsayı bölmesinin yüzdeyi sıfırlamasını önlemek",
      "Yüzdeyi yuvarlayıp okunur yazmak",
    ],
    dersler: [
      ["tsql.t04-sayi-fonksiyonlari", "Sayı fonksiyonları"],
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t07-with-ile-cte", "WITH ile CTE"],
      ["tsql.t08-over-ile-ara-toplam", "OVER ile birikimli toplam"],
    ],
    ornekler: [
      {
        ad: "9-A sınıfı",
        giris: "Dört yanıtın üçü pilav",
        cikis: "Pilav, 3 oy, yüzde 75",
      },
      {
        ad: "9-B sınıfı",
        giris: "Beş yanıtın biri köfte",
        cikis: "Köfte, 1 oy, yüzde 20",
      },
    ],
    adimlar: [
      {
        ad: "Oyları say",
        gorev: "Sınıf ve seçime göre grupla; her grubun oyunu say.",
        ipuclari: ["GROUP BY Sinif, Secim"],
      },
      {
        ad: "Sınıfın toplamını ekle",
        gorev:
          "Her satırın yanına o sınıfın bütün oylarını yaz; satır sayısı değişmesin.",
        ipuclari: [
          "Önce sayımı bir CTE'ye koy.",
          "SUM(Oy) OVER (PARTITION BY Sinif)",
        ],
      },
      {
        ad: "Yüzdeyi hesapla",
        gorev: "Oyu 100 ile çarpıp toplama böl.",
        ipuclari: [
          "Önce çarp, sonra böl: 3 / 4 tamsayılarda 0 olur, 300 / 4 ise 75.",
        ],
      },
    ],
    baslangic: kod(`
WITH Sayim AS (
  SELECT Sinif, Secim, COUNT(*) AS Oy
  FROM YemekAnketi
  GROUP BY Sinif, Secim
)
SELECT Sinif, Secim, Oy,
       Oy / SUM(Oy) OVER (PARTITION BY Sinif) * 100 AS Yuzde
FROM Sayim
ORDER BY Sinif, Oy DESC;`),
    hatalar: [
      {
        hata: "Bölmeyi önce yapmak",
        neden:
          "İki tamsayının bölümünde kesir atılır; sıfırı 100 ile çarpmak onu geri getirmez.",
      },
      {
        hata: "PARTITION BY yazmamak",
        neden:
          "Toplam iki sınıfı birlikte sayar. Her sınıfın yüzdeleri 100'e değil, bütün okulun payına ulaşır.",
      },
      {
        hata: "Sınıf toplamını elle yazmak",
        neden: "Yeni bir yanıt gelince 4 ve 5 yanlış olur; sorgu bunu bilemez.",
      },
    ],
    sinirlar: [
      "Yüzdeler bölünmüyorsa kesir atılır; 1/3 için 33 yazılır.",
      "Hiç oy almayan yemek listede görünmez.",
    ],
    cozum: kod(`
WITH Sayim AS (
  SELECT Sinif, Secim, COUNT(*) AS Oy
  FROM YemekAnketi
  GROUP BY Sinif, Secim
)
SELECT Sinif, Secim, Oy,
       Oy * 100 / SUM(Oy) OVER (PARTITION BY Sinif) AS Yuzde
FROM Sayim
ORDER BY Sinif, Oy DESC, Secim;`),
    alternatif: {
      ad: "Sınıf toplamını ayrı hesaplayıp birleştirmek",
      kod: kod(`
WITH Sayim AS (
  SELECT Sinif, Secim, COUNT(*) AS Oy
  FROM YemekAnketi
  GROUP BY Sinif, Secim
),
Toplam AS (
  SELECT Sinif, COUNT(*) AS Hepsi
  FROM YemekAnketi
  GROUP BY Sinif
)
SELECT s.Sinif, s.Secim, s.Oy, s.Oy * 100 / t.Hepsi AS Yuzde
FROM Sayim AS s
INNER JOIN Toplam AS t ON t.Sinif = s.Sinif
ORDER BY s.Sinif, s.Oy DESC, s.Secim;`),
      fark: "Pencere fonksiyonu bilmeden de yazılır ve iki ara sonuç ayrı ayrı denetlenebilir. Tablo iki kez okunur ve birleştirme koşulu unutulursa satırlar çoğalır; OVER bu iki sorunu da doğurmaz.",
    },
    oz: [
      "Her sınıfın yüzdelerini topladım ve 100 ettiğini gördüm.",
      "3 / 4 * 100 ile 3 * 100 / 4 sonuçlarının farkını açıklayabiliyorum.",
      "GROUP BY ile OVER'ın satır sayısına etkisini söyleyebiliyorum.",
    ],
    tablolar: ANKET,
    sonuc: {
      sutunlar: ["Sinif", "Secim", "Oy", "Yuzde"],
      ondalik: [],
      satirlar: [
        ["9-A", "Pilav", 3, 75],
        ["9-A", "Makarna", 1, 25],
        ["9-B", "Makarna", 3, 60],
        ["9-B", "Köfte", 1, 20],
        ["9-B", "Pilav", 1, 20],
      ],
    },
  },
  {
    id: "tsql.uygulama.kart-bakiyesi",
    ad: "Ulaşım kartı: bakiye ne zaman yetmedi?",
    sure: "30–40 dakika",
    senaryo:
      "Belediye, kartında yeterli para olmadan geçiş yapılan durumları inceliyor. Hareket tablosunda yüklemeler artı, geçişler eksi yazılmış; bakiye sütunu yok. Her kartın bakiyesinin ilk kez eksiye düştüğü hareketi bulacaksın. Aynı gün birkaç hareket olabilir.",
    hedefler: [
      "Hareketlerden her andaki bakiyeyi hesaplamak",
      "Aynı günkü hareketlere kesin bir sıra vermek",
      "Her karttan yalnız ilk sorunlu satırı almak",
    ],
    dersler: [
      ["tsql.t07-with-ile-cte", "WITH ile CTE"],
      ["tsql.t08-row-number-ve-rank", "ROW_NUMBER, RANK ve DENSE_RANK"],
      ["tsql.t08-over-ile-ara-toplam", "OVER ile birikimli toplam"],
    ],
    ornekler: [
      {
        ad: "501 numaralı kart",
        giris: "60, -25, -25, -25",
        cikis: "Üçüncü geçişte bakiye -15",
      },
      {
        ad: "502 numaralı kart",
        giris: "50, -25, -25",
        cikis: "Bakiye tam 0; listede yok",
      },
    ],
    adimlar: [
      {
        ad: "Bakiyeyi yürüt",
        gorev: "Her satırda, o kartın o ana kadarki tutarlarını topla.",
        ipuclari: [
          "SUM(Tutar) OVER (PARTITION BY KartNo ORDER BY ... )",
          "Aynı günkü hareketleri HareketId ayırır: ORDER BY Tarih, HareketId",
        ],
      },
      {
        ad: "Eksileri seç",
        gorev: "Bakiyesi sıfırdan küçük satırları al.",
        ipuclari: [
          "Pencere fonksiyonu WHERE içinde yazılamaz; önce CTE'ye koy.",
        ],
      },
      {
        ad: "İlkini bırak",
        gorev: "Her kartın eksideki satırlarını numaralandır ve 1 olanı seç.",
        ipuclari: [
          "ROW_NUMBER() OVER (PARTITION BY KartNo ORDER BY Tarih, HareketId)",
        ],
      },
    ],
    baslangic: kod(`
SELECT KartNo, SUM(Tutar) AS Bakiye
FROM KartHareketi
GROUP BY KartNo
HAVING SUM(Tutar) < 0
ORDER BY KartNo;`),
    hatalar: [
      {
        hata: "Yalnız son bakiyeye bakmak",
        neden:
          "501 numaralı kart sonradan para yüklediği için bugün artıdadır. Arada eksiye düştüğü ancak yürüyen toplamda görünür.",
      },
      {
        hata: "Yalnız tarihe göre sıralamak",
        neden:
          "SQL Server, aynı tarihli satırların hepsini o günün toplamına birlikte katar; gün içindeki sıra kaybolur.",
      },
      {
        hata: "MIN(Bakiye) seçmek",
        neden:
          "En düşük bakiyeyi verir. İstenen ise ilk düşüştür; kart sonradan daha da eksiye inmiş olabilir.",
      },
    ],
    sinirlar: [
      "Bakiyenin tam 0 olması sorun değildir.",
      "Bir kart eksiden çıkıp yeniden eksiye düşebilir; yalnız ilki istenir.",
    ],
    cozum: kod(`
WITH Yuruyen AS (
  SELECT KartNo, HareketId, Tarih,
         SUM(Tutar) OVER (PARTITION BY KartNo
                          ORDER BY Tarih, HareketId
                          ROWS UNBOUNDED PRECEDING) AS Bakiye
  FROM KartHareketi
),
Eksi AS (
  SELECT KartNo, HareketId, Tarih, Bakiye,
         ROW_NUMBER() OVER (PARTITION BY KartNo
                            ORDER BY Tarih, HareketId) AS Sira
  FROM Yuruyen
  WHERE Bakiye < 0
)
SELECT KartNo, HareketId, Tarih, Bakiye
FROM Eksi
WHERE Sira = 1
ORDER BY KartNo;`),
    alternatif: {
      ad: "Bakiyeyi alt sorguyla toplamak",
      kod: kod(`
WITH Yuruyen AS (
  SELECT h.KartNo, h.HareketId, h.Tarih,
         (SELECT SUM(o.Tutar)
          FROM KartHareketi AS o
          WHERE o.KartNo = h.KartNo
            AND (o.Tarih < h.Tarih
                 OR (o.Tarih = h.Tarih AND o.HareketId <= h.HareketId))
         ) AS Bakiye
  FROM KartHareketi AS h
)
SELECT y.KartNo, y.HareketId, y.Tarih, y.Bakiye
FROM Yuruyen AS y
WHERE y.Bakiye < 0
  AND NOT EXISTS (
    SELECT 1
    FROM Yuruyen AS e
    WHERE e.KartNo = y.KartNo
      AND e.Bakiye < 0
      AND (e.Tarih < y.Tarih
           OR (e.Tarih = y.Tarih AND e.HareketId < y.HareketId))
  )
ORDER BY y.KartNo;`),
      fark: "Her satır için önceki hareketler yeniden toplanır. Sıralama kuralı iki yerde açıkça yazıldığı için mantığı izlemek kolaydır; hareket sayısı büyüdükçe pencere fonksiyonundan çok daha fazla satır okur.",
    },
    oz: [
      "501 numaralı kartın her hareketten sonraki bakiyesini kâğıtta yazdım.",
      "502 numaralı kartın neden listede olmadığını söyleyebiliyorum.",
      "Sıralamadan HareketId'yi çıkarınca neyin belirsiz kaldığını açıklayabiliyorum.",
    ],
    tablolar: KART,
    sonuc: {
      sutunlar: ["KartNo", "HareketId", "Tarih", "Bakiye"],
      ondalik: [],
      satirlar: [
        [501, 4, "2026-11-05", -15],
        [503, 11, "2026-11-05", -5],
      ],
    },
  },
];
