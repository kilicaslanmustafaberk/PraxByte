/** SQL uygulamalı çalışmaları, on ikinci bölüm (0.9.5): NULL yüzünden boş gelen liste, aralıksız seri ve çizelge. SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const ATOLYE: Tablo[] = [
  {
    ad: "Atolye",
    sutunlar: [
      { ad: "AtolyeId", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(20)" },
    ],
    satirlar: [
      [1, "Seramik"],
      [2, "Ahşap"],
      [3, "Ebru"],
      [4, "Dikiş"],
    ],
  },
  {
    ad: "AtolyeBasvuru",
    sutunlar: [
      { ad: "BasvuruId", tur: "int", anahtar: "PK" },
      { ad: "Katilimci", tur: "nvarchar(20)" },
      {
        ad: "AtolyeId",
        tur: "int",
        anahtar: "FK",
        hedef: { tablo: "Atolye", sutun: "AtolyeId" },
        bos: true,
      },
    ],
    satirlar: [
      [1, "Ada", 1],
      [2, "Bora", 1],
      [3, "Can", 3],
      [4, "Deniz", null],
    ],
  },
];

const KOSU: Tablo[] = [
  {
    ad: "KosuKatilim",
    sutunlar: [
      { ad: "KatilimId", tur: "int", anahtar: "PK" },
      { ad: "Uye", tur: "nvarchar(20)" },
      { ad: "Hafta", tur: "int" },
    ],
    satirlar: [
      [1, "Ada", 1],
      [2, "Ada", 2],
      [3, "Ada", 4],
      [4, "Ada", 5],
      [5, "Ada", 6],
      [6, "Bora", 2],
      [7, "Bora", 4],
      [8, "Bora", 6],
      [9, "Can", 3],
      [10, "Can", 4],
    ],
  },
];

const KANTIN: Tablo[] = [
  {
    ad: "KantinSatis",
    sutunlar: [
      { ad: "SatisId", tur: "int", anahtar: "PK" },
      { ad: "Urun", tur: "nvarchar(20)" },
      { ad: "Gun", tur: "nvarchar(10)" },
      { ad: "Adet", tur: "int" },
    ],
    satirlar: [
      [1, "Tost", "Pazartesi", 30],
      [2, "Tost", "Salı", 25],
      [3, "Tost", "Pazartesi", 10],
      [4, "Ayran", "Pazartesi", 45],
      [5, "Ayran", "Çarşamba", 50],
      [6, "Meyve", "Salı", 12],
      [7, "Meyve", "Çarşamba", 8],
      [8, "Meyve", "Cuma", 20],
    ],
  },
];

export const SQL_12: Uygulama[] = [
  {
    id: "tsql.uygulama.bos-atolye",
    ad: "Atölye: neden hiç boş sınıf yok görünüyor?",
    sure: "20–25 dakika",
    senaryo:
      "Halk eğitim merkezi, başvurusu olmayan atölyeleri kapatmak istiyor. Eski sorgu düne kadar çalışıyordu; bugün hiç satır döndürmüyor. O gün bir katılımcı atölye seçmeden başvurmuş. Nedenini bul ve sorguyu böyle kayıtlardan etkilenmez yap.",
    hedefler: [
      "NOT IN listesinde NULL bulunmasının sonucunu görmek",
      "Yokluk sorusunu NOT EXISTS ile sormak",
      "Boş sonucun da bir hata belirtisi olabileceğini fark etmek",
    ],
    dersler: [
      ["tsql.t02-is-null", "IS NULL ve IS NOT NULL"],
      ["tsql.t07-alt-sorgular", "Alt sorgular"],
      ["tsql.t07-exists-ve-not-exists", "EXISTS ve NOT EXISTS"],
    ],
    ornekler: [
      {
        ad: "Bugünkü tablo",
        giris: "Başvurular 1, 1, 3 ve NULL",
        cikis: "Ahşap ve Dikiş",
      },
      {
        ad: "Eski sorgu",
        giris: "NOT IN (1, 1, 3, NULL)",
        cikis: "Hiç satır yok",
      },
    ],
    adimlar: [
      {
        ad: "Belirtiyi izle",
        gorev:
          "Alt sorguyu tek başına çalıştır ve dönen listeye bak. Hangi değer beklenmedik?",
        ipuclari: ["SELECT AtolyeId FROM AtolyeBasvuru;"],
      },
      {
        ad: "Nedenini bul",
        gorev:
          "2 NOT IN (1, 3, NULL) koşulunu parça parça aç: 2 <> 1, 2 <> 3 ve 2 <> NULL.",
        ipuclari: [
          "2 <> NULL doğru ya da yanlış değil, bilinmeyendir.",
          "AND zincirinde bir bilinmeyen varsa sonuç hiçbir zaman doğru olmaz.",
        ],
      },
      {
        ad: "Soruyu değiştir",
        gorev:
          "“Bu atölyeye ait bir başvuru var mı?” diye sor; yoksa atölyeyi listele.",
        ipuclari: [
          "NOT EXISTS (SELECT 1 FROM AtolyeBasvuru AS b WHERE b.AtolyeId = a.AtolyeId)",
        ],
      },
    ],
    baslangic: kod(`
SELECT AtolyeId, Ad
FROM Atolye
WHERE AtolyeId NOT IN (SELECT AtolyeId FROM AtolyeBasvuru)
ORDER BY AtolyeId;`),
    hatalar: [
      {
        hata: "NULL olan başvuruyu silmek",
        neden:
          "Kayıt gerçektir; katılımcı daha seçim yapmamıştır. Sorgunun hatasını veriyi silerek gizlemiş olursun.",
      },
      {
        hata: "Alt sorguda sütunu yalın yazmak",
        neden:
          "WHERE AtolyeId = AtolyeId iki tarafı da başvuru tablosundan okur. a. ve b. takma adlarını yaz.",
      },
      {
        hata: "INNER JOIN ile aramak",
        neden: "INNER JOIN eşi olanları getirir; aranan ise eşi olmayanlardır.",
      },
    ],
    sinirlar: [
      "Hiç başvuru yoksa bütün atölyeler listelenmeli.",
      "Bir atölyenin birçok başvurusu olabilir.",
    ],
    cozum: kod(`
SELECT a.AtolyeId, a.Ad
FROM Atolye AS a
WHERE NOT EXISTS (
  SELECT 1
  FROM AtolyeBasvuru AS b
  WHERE b.AtolyeId = a.AtolyeId
)
ORDER BY a.AtolyeId;`),
    alternatif: {
      ad: "LEFT JOIN ile eşi olmayanları seçmek",
      kod: kod(`
SELECT a.AtolyeId, a.Ad
FROM Atolye AS a
LEFT JOIN AtolyeBasvuru AS b ON b.AtolyeId = a.AtolyeId
WHERE b.BasvuruId IS NULL
ORDER BY a.AtolyeId;`),
      fark: "Eşi bulunmayan atölyede başvuru sütunları NULL gelir ve süzgeç onları seçer. Denetlenen sütun başvuru tablosunda hiç NULL olamayan bir sütun olmalıdır; bu yüzden anahtar sütunu BasvuruId kullanılır.",
    },
    oz: [
      "Eski sorgunun neden boş döndüğünü bilinmeyen değer üzerinden anlatabiliyorum.",
      "Bütün başvuruları silinmiş sayıp sonucun ne olacağını söyledim.",
      "Kendi sorgularımda NOT IN gördüğümde alt sorguda NULL olabilir mi diye bakıyorum.",
    ],
    tablolar: ATOLYE,
    sonuc: {
      sutunlar: ["AtolyeId", "Ad"],
      ondalik: [],
      satirlar: [
        [2, "Ahşap"],
        [4, "Dikiş"],
      ],
    },
  },
  {
    id: "tsql.uygulama.kosu-serisi",
    ad: "Koşu kulübü: aralıksız kaç hafta?",
    sure: "35–45 dakika",
    senaryo:
      "Bir koşu kulübü, en uzun süre hiç hafta kaçırmadan gelen üyelere rozet verecek. Toplam katılım sayısı yetmez: arada bir hafta kaçınca seri yeniden başlar. Her üyenin en uzun serisini bulacaksın.",
    hedefler: [
      "Art arda gelen sayıları ortak bir değerle gruplamak",
      "Karmaşık sorguyu CTE ile adımlara bölmek",
      "Özetin özetini almak: önce seriler, sonra en uzunu",
    ],
    dersler: [
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t07-with-ile-cte", "WITH ile CTE"],
      ["tsql.t08-row-number-ve-rank", "ROW_NUMBER, RANK ve DENSE_RANK"],
    ],
    ornekler: [
      {
        ad: "Ada",
        giris: "1, 2, 4, 5, 6. haftalar",
        cikis: "İki seri var; en uzunu 3 hafta (4, 5, 6)",
      },
      { ad: "Bora", giris: "2, 4, 6. haftalar", cikis: "En uzunu 1 hafta" },
    ],
    adimlar: [
      {
        ad: "Sıra ver",
        gorev:
          "Her üyenin haftalarını küçükten büyüğe sırala ve ROW_NUMBER ile numarala.",
        ipuclari: ["ROW_NUMBER() OVER (PARTITION BY Uye ORDER BY Hafta)"],
      },
      {
        ad: "Farkı incele",
        gorev:
          "Hafta - sıra numarası değerini yaz. Art arda gelen haftalarda bu fark neden aynı kalıyor?",
        ipuclari: [
          "Ada'da 1-1=0, 2-2=0; 4-3=1, 5-4=1, 6-5=1.",
          "Hafta bir atlayınca fark büyür: yeni seri, yeni sayı.",
        ],
      },
      {
        ad: "Serileri say",
        gorev:
          "Üyeye ve farka göre gruplayıp her serinin uzunluğunu bul; sonra üyenin en büyüğünü al.",
        ipuclari: [
          "Birinci CTE farkı, ikincisi uzunluğu bulsun.",
          "Son sorgu MAX(Uzunluk) alır.",
        ],
      },
    ],
    baslangic: kod(`
SELECT Uye, COUNT(*) AS EnUzunSeri
FROM KosuKatilim
GROUP BY Uye
ORDER BY EnUzunSeri DESC, Uye;`),
    hatalar: [
      {
        hata: "Toplam katılımı seri sanmak",
        neden:
          "COUNT(*) aradaki boşlukları görmez; Bora 3 kez geldi ama hiç iki hafta üst üste gelmedi.",
      },
      {
        hata: "PARTITION BY yazmamak",
        neden:
          "Numara üyeden üyeye sürer. Bir üyenin farkları ötekinin satırlarına göre değişir.",
      },
      {
        hata: "Yalnız farka göre gruplamak",
        neden:
          "İki ayrı üyenin farkı aynı sayı olabilir. Uye sütunu da GROUP BY içinde bulunmalı.",
      },
    ],
    sinirlar: [
      "Tek katılımı olan üyenin serisi 1'dir.",
      "Aynı üye aynı haftaya iki kez yazılmışsa fark bozulur; tabloya UNIQUE (Uye, Hafta) kuralı koymak bunu önler.",
    ],
    cozum: kod(`
WITH Sirali AS (
  SELECT Uye,
    Hafta - ROW_NUMBER() OVER (PARTITION BY Uye ORDER BY Hafta) AS Seri
  FROM KosuKatilim
),
Seriler AS (
  SELECT Uye, Seri, COUNT(*) AS Uzunluk
  FROM Sirali
  GROUP BY Uye, Seri
)
SELECT Uye, MAX(Uzunluk) AS EnUzunSeri
FROM Seriler
GROUP BY Uye
ORDER BY EnUzunSeri DESC, Uye;`),
    alternatif: {
      ad: "Serinin başını ve sonunu eşlemek",
      kod: kod(`
WITH Bas AS (
  SELECT k.Uye, k.Hafta
  FROM KosuKatilim AS k
  WHERE NOT EXISTS (
    SELECT 1 FROM KosuKatilim AS o
    WHERE o.Uye = k.Uye AND o.Hafta = k.Hafta - 1
  )
),
Seriler AS (
  SELECT b.Uye,
    (SELECT MIN(s.Hafta)
     FROM KosuKatilim AS s
     WHERE s.Uye = b.Uye
       AND s.Hafta >= b.Hafta
       AND NOT EXISTS (
         SELECT 1 FROM KosuKatilim AS n
         WHERE n.Uye = s.Uye AND n.Hafta = s.Hafta + 1
       )) - b.Hafta + 1 AS Uzunluk
  FROM Bas AS b
)
SELECT Uye, MAX(Uzunluk) AS EnUzunSeri
FROM Seriler
GROUP BY Uye
ORDER BY EnUzunSeri DESC, Uye;`),
      fark: "Önceki haftası olmayan satır serinin başı, sonraki haftası olmayan satır sonudur. Düşünmesi kolay, yazması uzundur ve tabloyu defalarca okur. Aynı hafta iki kez yazılmış olsa da doğru uzunluğu bulur.",
    },
    oz: [
      "Fark sütununu kâğıtta Ada için hesaplayıp sorguyla karşılaştırdım.",
      "Can'ın neden 2 aldığını söyleyebiliyorum.",
      "Aynı yöntemin art arda giriş yapılan günlerde nasıl kullanılacağını düşündüm.",
    ],
    tablolar: KOSU,
    sonuc: {
      sutunlar: ["Uye", "EnUzunSeri"],
      ondalik: [],
      satirlar: [
        ["Ada", 3],
        ["Can", 2],
        ["Bora", 1],
      ],
    },
  },
  {
    id: "tsql.uygulama.kantin-cizelgesi",
    ad: "Okul kantini: satırları çizelgeye çevirmek",
    sure: "25–35 dakika",
    senaryo:
      "Kantin sorumlusu, ürünleri satırda ve günleri sütunda gösteren tek bir çizelge istiyor. Veritabanında ise her satış ayrı satır. Aynı gün birden çok satış olabiliyor; hiç satılmayan günde boşluk değil 0 görünmeli.",
    hedefler: [
      "CASE ile bir satırı doğru sütuna yönlendirmek",
      "Koşullu toplamla satırları sütuna çevirmek",
      "Eksik günü 0 olarak göstermek",
    ],
    dersler: [
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
      ["tsql.t05-count-sum-ve-avg", "COUNT, SUM, AVG, MIN ve MAX"],
      ["tsql.t05-group-by", "GROUP BY"],
    ],
    ornekler: [
      {
        ad: "Tost",
        giris: "Pazartesi 30 ve 10, Salı 25",
        cikis: "Pazartesi 40, Salı 25, Çarşamba 0, Toplam 65",
      },
      {
        ad: "Meyve",
        giris: "Salı 12, Çarşamba 8, Cuma 20",
        cikis: "Toplam 40: Cuma da toplamda var",
      },
    ],
    adimlar: [
      {
        ad: "Tek gün",
        gorev: "Her ürünün yalnız pazartesi satışını topla.",
        ipuclari: [
          "CASE WHEN Gun = N'Pazartesi' THEN Adet ELSE 0 END",
          "Bu ifadeyi SUM içine al ve ürüne göre grupla.",
        ],
      },
      {
        ad: "Öteki günler",
        gorev: "Aynı kalıbı Salı ve Çarşamba için yinele; sütunlara ad ver.",
        ipuclari: ["WHERE ile gün süzme; o zaman öteki sütunlar boş kalır."],
      },
      {
        ad: "Toplam",
        gorev: "Haftanın bütün satışını ekle ve çok satandan aza sırala.",
        ipuclari: [
          "SUM(Adet) koşulsuzdur; çizelgede sütunu olmayan Cuma'yı da sayar.",
        ],
      },
    ],
    baslangic: kod(`
SELECT Urun, Gun, SUM(Adet) AS Adet
FROM KantinSatis
GROUP BY Urun, Gun
ORDER BY Urun;`),
    hatalar: [
      {
        hata: "Ürün başına birden çok satır geliyor",
        neden:
          "GROUP BY içinde Gun kalmış. Her ürün tek satır olacaksa yalnız Urun'e göre grupla.",
      },
      {
        hata: "Satış olmayan günde NULL görünüyor",
        neden:
          "CASE içinde ELSE yazılmamış. Koşul sağlanmayınca sonuç NULL olur; SUM'un toplayacağı değer kalmaz.",
      },
      {
        hata: "SUM yerine COUNT kullanmak",
        neden:
          "COUNT satış kaydını sayar, adedi toplamaz. ELSE 0 satırları da sayıldığı için her günde aynı sayı çıkar.",
      },
    ],
    sinirlar: [
      "Bir ürünün aynı gün birden çok satışı",
      "Çizelgede sütunu olmayan gün",
      "Günler önceden bilinmiyorsa sütun sayısı sorguda sabitlenemez.",
    ],
    cozum: kod(`
SELECT Urun,
  SUM(CASE WHEN Gun = N'Pazartesi' THEN Adet ELSE 0 END) AS Pazartesi,
  SUM(CASE WHEN Gun = N'Salı' THEN Adet ELSE 0 END) AS Sali,
  SUM(CASE WHEN Gun = N'Çarşamba' THEN Adet ELSE 0 END) AS Carsamba,
  SUM(Adet) AS Toplam
FROM KantinSatis
GROUP BY Urun
ORDER BY Toplam DESC;`),
    alternatif: {
      ad: "Önce günlük toplam, sonra çizelge",
      kod: kod(`
WITH Gunluk AS (
  SELECT Urun, Gun, SUM(Adet) AS Adet
  FROM KantinSatis
  GROUP BY Urun, Gun
)
SELECT Urun,
  COALESCE(MAX(CASE WHEN Gun = N'Pazartesi' THEN Adet END), 0) AS Pazartesi,
  COALESCE(MAX(CASE WHEN Gun = N'Salı' THEN Adet END), 0) AS Sali,
  COALESCE(MAX(CASE WHEN Gun = N'Çarşamba' THEN Adet END), 0) AS Carsamba,
  SUM(Adet) AS Toplam
FROM Gunluk
GROUP BY Urun
ORDER BY Toplam DESC;`),
      fark: "Günlük toplam ayrı bir adımda durur ve tek başına denetlenebilir. Çizelge kurulurken her ürün ve gün için en çok bir satır kaldığından MAX yeterlidir. SQL Server'da aynı iş PIVOT ile de yazılabilir; koşullu toplam öteki veritabanlarında da çalışır.",
    },
    oz: [
      "Tost'un pazartesi 40 olduğunu iki satıştan elle doğruladım.",
      "ELSE 0 silinince neyin değiştiğini gördüm.",
      "Cuma satışının neden yalnız toplamda göründüğünü söyleyebiliyorum.",
    ],
    tablolar: KANTIN,
    sonuc: {
      sutunlar: ["Urun", "Pazartesi", "Sali", "Carsamba", "Toplam"],
      ondalik: [],
      satirlar: [
        ["Ayran", 45, 0, 50, 95],
        ["Tost", 40, 25, 0, 65],
        ["Meyve", 0, 12, 8, 40],
      ],
    },
  },
];
