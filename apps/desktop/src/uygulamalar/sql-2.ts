/** SQL uygulamalı çalışmaları, ikinci bölüm (0.9.4). Sonuçlar SQLite ile karşılaştırılır; SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const pk = (ad: string) => ({ ad, tur: "int", anahtar: "PK" as const });
const fk = (ad: string, tablo: string) => ({
  ad,
  tur: "int",
  anahtar: "FK" as const,
  hedef: { tablo, sutun: ad },
});

const RESTORAN: Tablo[] = [
  {
    ad: "Masa",
    sutunlar: [pk("MasaId"), { ad: "Ad", tur: "nvarchar(30)" }],
    satirlar: [
      [1, "Pencere"],
      [2, "Bahçe"],
      [3, "Köşe"],
    ],
  },
  {
    ad: "Adisyon",
    sutunlar: [
      pk("AdisyonId"),
      fk("MasaId", "Masa"),
      { ad: "Kisi", tur: "int" },
      { ad: "Kapanis", tur: "date", bos: true },
    ],
    satirlar: [
      [1, 1, 2, "2026-12-18"],
      [2, 2, 5, "2026-12-18"],
      [3, 1, 3, "2026-12-19"],
      [4, 2, 4, null],
    ],
  },
  {
    ad: "AdisyonKalem",
    sutunlar: [
      pk("KalemId"),
      fk("AdisyonId", "Adisyon"),
      { ad: "Urun", tur: "nvarchar(30)" },
      { ad: "Adet", tur: "int" },
      { ad: "Fiyat", tur: "decimal(10,2)" },
    ],
    satirlar: [
      [1, 1, "Çorba", 2, 90],
      [2, 1, "Su", 2, 20],
      [3, 2, "Pide", 5, 220],
      [4, 2, "Ayran", 5, 40],
      [5, 3, "Köfte", 3, 280],
      [6, 3, "Su", 1, 20],
      [7, 4, "Pide", 2, 220],
    ],
  },
];

const OTEL: Tablo[] = [
  {
    ad: "Oda",
    sutunlar: [
      { ad: "OdaNo", tur: "int", anahtar: "PK" },
      { ad: "Tur", tur: "nvarchar(20)" },
      { ad: "Kapasite", tur: "int" },
      { ad: "Gecelik", tur: "int" },
    ],
    satirlar: [
      [101, "Tek", 1, 1800],
      [102, "Çift", 2, 2600],
      [201, "Çift", 2, 2800],
      [202, "Aile", 4, 4200],
    ],
  },
  {
    ad: "Rezervasyon",
    sutunlar: [
      pk("RezervasyonId"),
      fk("OdaNo", "Oda"),
      { ad: "Giris", tur: "date" },
      { ad: "Cikis", tur: "date" },
      { ad: "Durum", tur: "nvarchar(20)" },
    ],
    satirlar: [
      [1, 101, "2026-12-20", "2026-12-23", "Onaylı"],
      [2, 102, "2026-12-22", "2026-12-24", "Onaylı"],
      [3, 102, "2026-12-26", "2026-12-28", "Onaylı"],
      [4, 201, "2026-12-25", "2026-12-27", "Onaylı"],
      [5, 202, "2026-12-10", "2026-12-30", "İptal"],
    ],
  },
];

const KARGO: Tablo[] = [
  {
    ad: "Gonderi",
    sutunlar: [
      pk("GonderiId"),
      { ad: "Nereden", tur: "nvarchar(30)" },
      { ad: "Nereye", tur: "nvarchar(30)" },
    ],
    satirlar: [
      [1, "Adana", "Ankara"],
      [2, "İzmir", "Bursa"],
      [3, "Konya", "Van"],
      [4, "Rize", "Muğla"],
    ],
  },
  {
    ad: "GonderiHareket",
    sutunlar: [
      pk("HareketId"),
      fk("GonderiId", "Gonderi"),
      { ad: "Zaman", tur: "datetime2(0)" },
      { ad: "Durum", tur: "nvarchar(20)" },
    ],
    satirlar: [
      [1, 1, "2026-12-10 09:00:00", "Kabul"],
      [2, 1, "2026-12-11 08:30:00", "Dağıtımda"],
      [3, 1, "2026-12-11 15:10:00", "Teslim edildi"],
      [4, 2, "2026-12-12 10:00:00", "Kabul"],
      [5, 3, "2026-12-12 11:00:00", "Kabul"],
      [6, 3, "2026-12-12 11:00:00", "Yolda"],
      [7, 2, "2026-12-13 07:45:00", "Yolda"],
    ],
  },
];

const HASTANE: Tablo[] = [
  {
    ad: "Doktor",
    sutunlar: [
      pk("DoktorId"),
      { ad: "AdSoyad", tur: "nvarchar(60)" },
      { ad: "Bolum", tur: "nvarchar(30)" },
    ],
    satirlar: [
      [1, "Selin Tuna", "Göz"],
      [2, "Arda Kın", "Dahiliye"],
      [3, "Meltem Su", "Göz"],
    ],
  },
  {
    ad: "Randevu",
    sutunlar: [
      pk("RandevuId"),
      fk("DoktorId", "Doktor"),
      { ad: "Tarih", tur: "date" },
      { ad: "Durum", tur: "nvarchar(20)" },
    ],
    satirlar: [
      [1, 1, "2026-12-14", "Geldi"],
      [2, 1, "2026-12-14", "Gelmedi"],
      [3, 1, "2026-12-15", "Geldi"],
      [4, 1, "2026-12-15", "İptal"],
      [5, 2, "2026-12-14", "Geldi"],
      [6, 2, "2026-12-16", "Gelmedi"],
      [7, 2, "2026-12-28", "Planlandı"],
    ],
  },
];

const KIRALAMA: Tablo[] = [
  {
    ad: "Arac",
    sutunlar: [
      pk("AracId"),
      { ad: "Kod", tur: "nvarchar(10)" },
      { ad: "Sinif", tur: "nvarchar(20)" },
      { ad: "Gunluk", tur: "int" },
    ],
    satirlar: [
      [1, "A-01", "Küçük", 900],
      [2, "A-02", "Orta", 1300],
      [3, "A-03", "Küçük", 850],
      [4, "A-04", "Geniş", 2100],
    ],
  },
  {
    ad: "Kiralama",
    sutunlar: [
      pk("KiralamaId"),
      fk("AracId", "Arac"),
      { ad: "Alis", tur: "date" },
      { ad: "Iade", tur: "date" },
    ],
    satirlar: [
      [1, 1, "2026-11-28", "2026-12-03"],
      [2, 1, "2026-12-10", "2026-12-14"],
      [3, 2, "2026-12-29", "2027-01-04"],
      [4, 3, "2026-10-05", "2026-10-09"],
    ],
  },
];

const KURS: Tablo[] = [
  {
    ad: "Kurs",
    sutunlar: [
      pk("KursId"),
      { ad: "Ad", tur: "nvarchar(30)" },
      { ad: "Kontenjan", tur: "int" },
    ],
    satirlar: [
      [1, "Fotoğraf", 2],
      [2, "Seramik", 3],
    ],
  },
  {
    ad: "KursKayit",
    sutunlar: [
      pk("KayitNo"),
      fk("KursId", "Kurs"),
      { ad: "Katilimci", tur: "nvarchar(30)" },
      { ad: "Zaman", tur: "datetime2(0)" },
    ],
    satirlar: [
      [1, 1, "Ece", "2026-12-01 09:00:00"],
      [2, 1, "Can", "2026-12-01 09:10:00"],
      [3, 2, "Ada", "2026-12-01 10:00:00"],
      [4, 1, "Ali", "2026-12-01 09:05:00"],
    ],
  },
];

export const SQL_2: Uygulama[] = [
  {
    id: "tsql.uygulama.kutuphane",
    ad: "Kütüphane: geciken kitaplar",
    sure: "25–35 dakika",
    senaryo:
      "Kütüphanede ödünç süresi 14 gündür. Görevli, 20 Aralık 2026 günü dışarıda olan her kitabın kimde olduğunu, kaç gündür orada durduğunu ve gecikip gecikmediğini görmek istiyor.",
    hedefler: [
      "İadesi olmayan kaydı NULL ile bulmak",
      "İki tarih arasındaki gün sayısını hesaplamak",
      "CASE ile duruma ad vermek",
    ],
    dersler: [
      ["tsql.t02-is-null", "IS NULL"],
      ["tsql.t04-tarih-fonksiyonlari", "Tarih fonksiyonları"],
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
      ["tsql.t06-inner-join", "INNER JOIN"],
    ],
    ornekler: [
      {
        ad: "Deniz Feneri için",
        giris: "5 Aralık’ta alınmış, iade tarihi NULL",
        cikis: "Selma Ok, 15 gün, Gecikti",
      },
    ],
    adimlar: [
      {
        ad: "Dışarıdaki kitapları bul",
        gorev: "Odunc tablosunda iadesi yapılmamış kayıtları seç.",
        ipuclari: ["NULL ile eşitlik karşılaştırılmaz: IadeTarihi IS NULL"],
      },
      {
        ad: "Adları ekle",
        gorev: "Kitabın ve üyenin adını getir.",
        ipuclari: ["Odunc iki anahtarı da taşır; iki JOIN yeterlidir."],
      },
      {
        ad: "Gün ve durum",
        gorev:
          "20 Aralık’a kadar geçen günü bul; 14’ü aşana “Gecikti”, diğerine “Süresi var” yaz.",
        ipuclari: [
          "DATEDIFF(day, başlangıç, bitiş)",
          "14. gün hâlâ sürenin içindedir: > 14 kullan.",
        ],
      },
    ],
    baslangic: kod(`
-- Sütunlar: Kitap, Uye, Gun, Durum
-- En uzun süredir dışarıda olan önce gelsin.
SELECT`),
    hatalar: [
      {
        hata: "IadeTarihi = NULL yazmak",
        neden:
          "NULL ile karşılaştırma bilinmeyen sonuç verir; hiçbir satır gelmez.",
      },
      {
        hata: "DATEDIFF’te tarihleri ters vermek",
        neden: "Gün sayısı eksi çıkar ve hiçbir kitap gecikmiş görünmez.",
      },
      {
        hata: "İade edilmişleri de katmak",
        neden: "Raflardaki kitaplar hâlâ üyedeymiş gibi listelenir.",
      },
    ],
    sinirlar: ["Tam 14 gün gecikme değildir."],
    cozum: kod(`
SELECT k.Ad AS Kitap, u.AdSoyad AS Uye,
       DATEDIFF(day, o.AlisTarihi, '2026-12-20') AS Gun,
       CASE WHEN DATEDIFF(day, o.AlisTarihi, '2026-12-20') > 14
            THEN N'Gecikti' ELSE N'Süresi var' END AS Durum
FROM Odunc AS o
JOIN Kitap AS k ON k.KitapId = o.KitapId
JOIN Uye AS u ON u.UyeId = o.UyeId
WHERE o.IadeTarihi IS NULL
ORDER BY Gun DESC;`),
    alternatif: {
      ad: "Hesabı bir kez yazmak",
      kod: kod(`
WITH Disarida AS (
  SELECT KitapId, UyeId, DATEDIFF(day, AlisTarihi, '2026-12-20') AS Gun
  FROM Odunc
  WHERE IadeTarihi IS NULL
)
SELECT k.Ad AS Kitap, u.AdSoyad AS Uye, d.Gun,
       CASE WHEN d.Gun > 14 THEN N'Gecikti' ELSE N'Süresi var' END AS Durum
FROM Disarida AS d
JOIN Kitap AS k ON k.KitapId = d.KitapId
JOIN Uye AS u ON u.UyeId = d.UyeId
ORDER BY d.Gun DESC;`),
      fark: "Gün hesabı tek yerde durur; süre ya da tarih değişince iki satırı birden düzeltmen gerekmez.",
    },
    oz: [
      "IS NULL ile = NULL farkını açıklayabiliyorum.",
      "14. günde neden gecikme olmadığını sorguda gösterebiliyorum.",
      "Üye başına geciken kitap sayısını bulmak için neyi ekleyeceğimi biliyorum.",
    ],
    sonuc: {
      sutunlar: ["Kitap", "Uye", "Gun", "Durum"],
      ondalik: [],
      satirlar: [
        ["Deniz Feneri", "Selma Ok", 15, "Gecikti"],
        ["Veri ve İnsan", "Burak Ak", 12, "Süresi var"],
        ["Küçük Saat", "Selma Ok", 8, "Süresi var"],
      ],
    },
  },
  {
    id: "tsql.uygulama.restoran",
    ad: "Restoran: masa başına ciro",
    sure: "35–45 dakika",
    senaryo:
      "Restoran müdürü her masanın kaç hesap kapattığını, kaç misafir ağırladığını, cirosunu ve kişi başına düşen tutarı soruyor. Açık hesaplar sayılmaz. Hiç kullanılmayan masa da listede kalmalı.",
    hedefler: [
      "Farklı ayrıntı düzeylerini ayrı toplamak",
      "Satır çoğalmasının toplamı nasıl bozduğunu görmek",
      "Sıfıra bölmeyi önlemek",
    ],
    dersler: [
      ["tsql.t06-cogalan-satir-hatasi", "Çoğalan satır hatası"],
      ["tsql.t07-with-ile-cte", "WITH ile CTE"],
      ["tsql.t06-left-join", "LEFT JOIN"],
    ],
    tablolar: RESTORAN,
    ornekler: [
      {
        ad: "Pencere masası",
        giris: "İki kapanmış hesap: 220 ve 860 lira, 2 ve 3 kişi",
        cikis: "Hesap 2, Misafir 5, Ciro 1080, Kişi başı 216",
      },
    ],
    adimlar: [
      {
        ad: "Hesabın tutarını bul",
        gorev: "Her adisyon için Adet × Fiyat toplamını hesapla.",
        ipuclari: ["GROUP BY AdisyonId ile adisyon başına tek satır elde et."],
      },
      {
        ad: "Masaya topla",
        gorev:
          "Kapanmış adisyonların tutarını ve kişi sayısını masaya göre topla.",
        ipuclari: [
          "Kişi sayısını kalem satırlarıyla birleştirip toplarsan aynı kişi birkaç kez sayılır.",
          "Bu yüzden tutar özetini önce CTE’de hazırla.",
        ],
      },
      {
        ad: "Boş masayı koru",
        gorev: "Köşe masası 0 hesapla görünsün; kişi başı tutarı NULL olsun.",
        ipuclari: [
          "Kapanış koşulunu WHERE yerine ON içine yaz.",
          "NULLIF(misafir, 0) sıfırı NULL yapar ve bölme hatasını önler.",
        ],
      },
    ],
    baslangic: kod(`
-- Sütunlar: Masa, Hesap, Misafir, Ciro, KisiBasi
-- MasaId değerine göre sırala.
WITH Tutar AS (
  SELECT`),
    hatalar: [
      {
        hata: "Üç tabloyu birleştirip SUM(Kisi) almak",
        neden:
          "Her kalem satırı kişi sayısını yineler; Pencere’de 5 yerine 10 misafir çıkar.",
      },
      {
        hata: "Kapanis IS NOT NULL koşulunu WHERE’e yazmak",
        neden:
          "Hiç hesabı olmayan masanın sütunları NULL’dur; masa listeden düşer.",
      },
      {
        hata: "Açık hesabı katmak",
        neden: "Henüz ödenmemiş 440 lira ciro gibi görünür.",
      },
    ],
    sinirlar: ["Hiç kapanmış hesabı olmayan masada bölme yapılmamalı."],
    cozum: kod(`
WITH Tutar AS (
  SELECT AdisyonId, SUM(Adet * Fiyat) AS Tutar
  FROM AdisyonKalem
  GROUP BY AdisyonId
)
SELECT m.Ad AS Masa,
       COUNT(a.AdisyonId) AS Hesap,
       COALESCE(SUM(a.Kisi), 0) AS Misafir,
       COALESCE(SUM(t.Tutar), 0) AS Ciro,
       CAST(SUM(t.Tutar) / NULLIF(SUM(a.Kisi), 0) AS decimal(10,2)) AS KisiBasi
FROM Masa AS m
LEFT JOIN Adisyon AS a ON a.MasaId = m.MasaId AND a.Kapanis IS NOT NULL
LEFT JOIN Tutar AS t ON t.AdisyonId = a.AdisyonId
GROUP BY m.MasaId, m.Ad
ORDER BY m.MasaId;`),
    alternatif: {
      ad: "Masa özetini önceden hazırlamak",
      kod: kod(`
WITH Kapanan AS (
  SELECT a.MasaId, a.Kisi,
         (SELECT SUM(k.Adet * k.Fiyat) FROM AdisyonKalem AS k
          WHERE k.AdisyonId = a.AdisyonId) AS Tutar
  FROM Adisyon AS a
  WHERE a.Kapanis IS NOT NULL
), Ozet AS (
  SELECT MasaId, COUNT(*) AS Hesap, SUM(Kisi) AS Misafir, SUM(Tutar) AS Ciro
  FROM Kapanan
  GROUP BY MasaId
)
SELECT m.Ad AS Masa, COALESCE(o.Hesap, 0) AS Hesap,
       COALESCE(o.Misafir, 0) AS Misafir, COALESCE(o.Ciro, 0) AS Ciro,
       CAST(o.Ciro / o.Misafir AS decimal(10,2)) AS KisiBasi
FROM Masa AS m
LEFT JOIN Ozet AS o ON o.MasaId = m.MasaId
ORDER BY m.MasaId;`),
      fark: "Her adım tek bir soruyu yanıtlar: hangi hesaplar kapandı, masa ne kadar kazandı, hangi masalar boş kaldı. Koşul burada WHERE’de güvenlidir, çünkü boş masa en son eklenir.",
    },
    oz: [
      "Satır çoğalmasının hangi toplamı bozduğunu gösterebiliyorum.",
      "Kapanış koşulunun neden ON’da olduğunu açıklayabiliyorum.",
      "Köşe masasının kişi başı tutarının neden NULL olduğunu söyleyebiliyorum.",
    ],
    sonuc: {
      sutunlar: ["Masa", "Hesap", "Misafir", "Ciro", "KisiBasi"],
      ondalik: ["Ciro", "KisiBasi"],
      satirlar: [
        ["Pencere", 2, 5, 1080, 216],
        ["Bahçe", 1, 5, 1300, 260],
        ["Köşe", 0, 0, 0, null],
      ],
    },
  },
  {
    id: "tsql.uygulama.otel",
    ad: "Otel: boş oda arama",
    sure: "35–45 dakika",
    senaryo:
      "İki kişi 24–26 Aralık 2026 için oda soruyor: 24’ünde girip 26’sında çıkacaklar. Bu gecelerde boş olan, en az iki kişilik odaları ve toplam ücreti listele. Bir misafirin çıktığı gün oda yeni misafire verilebilir.",
    hedefler: [
      "İki tarih aralığının çakışma koşulunu kurmak",
      "Olmayan kaydı NOT EXISTS ile sormak",
      "İptal edilen rezervasyonu engel saymamak",
    ],
    dersler: [
      ["tsql.t07-exists-ve-not-exists", "EXISTS ve NOT EXISTS"],
      ["tsql.t02-and-or-not", "AND, OR ve NOT"],
      ["tsql.t04-tarih-fonksiyonlari", "Tarih fonksiyonları"],
    ],
    tablolar: OTEL,
    ornekler: [
      {
        ad: "102 numaralı oda",
        giris: "22–24 ve 26–28 Aralık dolu",
        cikis: "24–26 Aralık boş, toplam 5200",
      },
    ],
    adimlar: [
      {
        ad: "Çakışmayı tanımla",
        gorev:
          "Hangi durumda eski rezervasyon yeni istekle aynı geceyi paylaşır?",
        ipuclari: [
          "Çakışma: eskinin girişi yeni çıkıştan önce VE eskinin çıkışı yeni girişten sonra.",
          "Eşitlik çakışma değildir; çıkış günü oda boşalır.",
        ],
      },
      {
        ad: "Boş odaları seç",
        gorev: "Çakışan onaylı rezervasyonu bulunmayan odaları getir.",
        ipuclari: [
          "WHERE NOT EXISTS (SELECT 1 FROM Rezervasyon AS r WHERE r.OdaNo = o.OdaNo AND …)",
        ],
      },
      {
        ad: "Kapasite ve ücret",
        gorev: "En az iki kişilik odaları tut, gece sayısıyla ücreti çarp.",
        ipuclari: ["24’ünden 26’sına DATEDIFF 2 verir; bu da gece sayısıdır."],
      },
    ],
    baslangic: kod(`
-- Sütunlar: OdaNo, Tur, Gecelik, Toplam
-- Toplama göre artan sırala.
SELECT`),
    hatalar: [
      {
        hata: "Yalnız giriş tarihinin aralıkta olmasına bakmak",
        neden:
          "Senden önce girip senin gecelerinde kalmayı sürdüren misafir gözden kaçar.",
      },
      {
        hata: "Sınırlarda <= ve >= kullanmak",
        neden:
          "102 numara, bir misafir 24’ünde çıktığı için dolu sayılır; satılabilir oda kaybolur.",
      },
      {
        hata: "İptali dışlamamak",
        neden:
          "202 numaranın iptal edilen uzun rezervasyonu odayı boşuna kapatır.",
      },
    ],
    sinirlar: ["Çıkış günüyle giriş günü aynı olan iki rezervasyon çakışmaz."],
    cozum: kod(`
SELECT o.OdaNo, o.Tur, o.Gecelik,
       o.Gecelik * DATEDIFF(day, '2026-12-24', '2026-12-26') AS Toplam
FROM Oda AS o
WHERE o.Kapasite >= 2
  AND NOT EXISTS (
    SELECT 1
    FROM Rezervasyon AS r
    WHERE r.OdaNo = o.OdaNo
      AND r.Durum <> N'İptal'
      AND r.Giris < '2026-12-26'
      AND r.Cikis > '2026-12-24'
  )
ORDER BY Toplam;`),
    alternatif: {
      ad: "LEFT JOIN ve NULL",
      kod: kod(`
SELECT o.OdaNo, o.Tur, o.Gecelik,
       o.Gecelik * DATEDIFF(day, '2026-12-24', '2026-12-26') AS Toplam
FROM Oda AS o
LEFT JOIN Rezervasyon AS r
  ON r.OdaNo = o.OdaNo
 AND r.Durum <> N'İptal'
 AND r.Giris < '2026-12-26'
 AND r.Cikis > '2026-12-24'
WHERE o.Kapasite >= 2 AND r.RezervasyonId IS NULL
ORDER BY Toplam;`),
      fark: "Çakışan rezervasyonu bulunamayan oda NULL ile gelir ve o satırlar tutulur. NOT EXISTS soruyu daha açık söyler: “çakışan rezervasyon yok”.",
    },
    oz: [
      "Çakışma koşulunu bir zaman çizgisinde gösterebiliyorum.",
      "Eşitliğin neden çakışma sayılmadığını açıklayabiliyorum.",
      "Aynı koşulu toplantı odası ya da kiralık araç için kullanabilirim.",
    ],
    sonuc: {
      sutunlar: ["OdaNo", "Tur", "Gecelik", "Toplam"],
      ondalik: [],
      satirlar: [
        [102, "Çift", 2600, 5200],
        [202, "Aile", 4200, 8400],
      ],
    },
  },
  {
    id: "tsql.uygulama.kargo",
    ad: "Kargo: gönderinin son durumu",
    sure: "30–40 dakika",
    senaryo:
      "Kargo takip ekranı her gönderi için yalnız en son hareketi gösterecek. Aynı saatte iki hareket yazılmış olabilir; bu durumda sonra kaydedilen geçerlidir. Hiç hareketi olmayan gönderi de görünmelidir.",
    hedefler: [
      "Her grubun son satırını seçmek",
      "Eşit zamanı ikinci bir ölçütle çözmek",
      "Hareketi olmayan gönderiyi korumak",
    ],
    dersler: [
      ["tsql.t08-row-number-ve-rank", "ROW_NUMBER ve RANK"],
      ["tsql.t07-with-ile-cte", "WITH ile CTE"],
      ["tsql.t06-left-join", "LEFT JOIN"],
    ],
    tablolar: KARGO,
    ornekler: [
      {
        ad: "3 numaralı gönderi",
        giris: "11:00 Kabul ve 11:00 Yolda",
        cikis: "Yolda (sonra kaydedilen)",
      },
    ],
    adimlar: [
      {
        ad: "Hareketleri numarala",
        gorev: "Her gönderinin hareketlerini yeniden eskiye numarala.",
        ipuclari: [
          "PARTITION BY gönderiyi, ORDER BY sırayı belirler.",
          "Zaman eşitse HareketId büyük olan önce gelsin.",
        ],
      },
      {
        ad: "Birinciyi seç",
        gorev: "Yalnız 1 numaralı satırı al.",
        ipuclari: [
          "ROW_NUMBER aynı sorgunun WHERE’inde kullanılamaz; CTE’ye koy.",
        ],
      },
      {
        ad: "Gönderilerle birleştir",
        gorev: "Hareketi olmayan için “Hareket yok” yaz.",
        ipuclari: [
          "Sira = 1 koşulunu ON içine yaz, LEFT JOIN etkisini korusun.",
        ],
      },
    ],
    baslangic: kod(`
-- Sütunlar: No, Nereden, Nereye, Durum, SonZaman
-- Gönderi numarasına göre sırala.
WITH Sirali AS (
  SELECT`),
    hatalar: [
      {
        hata: "MAX(Zaman) ile MAX(Durum) almak",
        neden: "MAX(Durum) alfabede son geleni verir; zamanla ilgisi yoktur.",
      },
      {
        hata: "Yalnız Zaman’a göre sıralamak",
        neden:
          "Eşit saatte hangisinin 1 olacağı belirsizdir; sonuç çalıştırmadan çalıştırmaya değişebilir.",
      },
      {
        hata: "Sira = 1 koşulunu WHERE’e yazmak",
        neden: "Hareketi olmayan 4 numaralı gönderi kaybolur.",
      },
    ],
    sinirlar: [
      "Aynı saatte iki hareket olabilir.",
      "Hareketi olmayan gönderi olabilir.",
    ],
    cozum: kod(`
WITH Sirali AS (
  SELECT GonderiId, Zaman, Durum,
         ROW_NUMBER() OVER (PARTITION BY GonderiId
                            ORDER BY Zaman DESC, HareketId DESC) AS Sira
  FROM GonderiHareket
)
SELECT g.GonderiId AS No, g.Nereden, g.Nereye,
       COALESCE(s.Durum, N'Hareket yok') AS Durum, s.Zaman AS SonZaman
FROM Gonderi AS g
LEFT JOIN Sirali AS s ON s.GonderiId = g.GonderiId AND s.Sira = 1
ORDER BY g.GonderiId;`),
    alternatif: {
      ad: "Daha yenisi olmayan hareket",
      kod: kod(`
SELECT g.GonderiId AS No, g.Nereden, g.Nereye,
       COALESCE(h.Durum, N'Hareket yok') AS Durum, h.Zaman AS SonZaman
FROM Gonderi AS g
LEFT JOIN GonderiHareket AS h
  ON h.GonderiId = g.GonderiId
 AND NOT EXISTS (
   SELECT 1 FROM GonderiHareket AS y
   WHERE y.GonderiId = h.GonderiId
     AND (y.Zaman > h.Zaman OR (y.Zaman = h.Zaman AND y.HareketId > h.HareketId))
 )
ORDER BY g.GonderiId;`),
      fark: "“Son hareket, kendisinden sonrası olmayan harekettir” tanımını doğrudan yazar. Pencere fonksiyonu daha kısadır ve “son üç hareket” istenince kolayca uyarlanır.",
    },
    oz: [
      "PARTITION BY kaldırılırsa ne olacağını söyleyebiliyorum.",
      "Eşit zaman için neden ikinci ölçüt eklediğimi açıklayabiliyorum.",
      "Son iki hareketi göstermek için neyi değiştireceğimi biliyorum.",
    ],
    sonuc: {
      sutunlar: ["No", "Nereden", "Nereye", "Durum", "SonZaman"],
      ondalik: [],
      satirlar: [
        [1, "Adana", "Ankara", "Teslim edildi", "2026-12-11 15:10:00"],
        [2, "İzmir", "Bursa", "Yolda", "2026-12-13 07:45:00"],
        [3, "Konya", "Van", "Yolda", "2026-12-12 11:00:00"],
        [4, "Rize", "Muğla", "Hareket yok", null],
      ],
    },
  },
  {
    id: "tsql.uygulama.hastane",
    ad: "Hastane: randevuya gelmeme oranı",
    sure: "30–40 dakika",
    senaryo:
      "Hastane, randevusuna gelmeyenlerin oranını doktor bazında izliyor. Oran yalnız sonuçlanmış randevular üzerinden hesaplanır: gelenler ve gelmeyenler. İptal edilen ve ilerideki randevular sayılmaz. Tabloda hasta bilgisi yoktur.",
    hedefler: [
      "Koşullu sayım yapmak",
      "Oranın paydasını doğru seçmek",
      "Tam sayı bölmesinden kaçınmak",
    ],
    dersler: [
      ["tsql.t05-count-sum-ve-avg", "COUNT, SUM ve AVG"],
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t06-left-join", "LEFT JOIN"],
    ],
    tablolar: HASTANE,
    ornekler: [
      {
        ad: "Selin Tuna",
        giris: "2 geldi, 1 gelmedi, 1 iptal",
        cikis: "Gelen 2, Gelmeyen 1, Yüzde 33.33",
      },
    ],
    adimlar: [
      {
        ad: "Koşullu say",
        gorev:
          "Her doktor için gelen ve gelmeyen sayısını iki ayrı sütunda bul.",
        ipuclari: [
          "COUNT(CASE WHEN Durum = N'Geldi' THEN 1 END) uymayan satırda NULL verir ve sayılmaz.",
        ],
      },
      {
        ad: "Oranı bul",
        gorev:
          "Gelmeyeni, gelen ve gelmeyenin toplamına böl; yüzde olarak iki ondalıkla göster.",
        ipuclari: [
          "Önce 100.0 ile çarp; tam sayı bölmesi 0 verir.",
          "Payda 0 olabilir: NULLIF kullan.",
        ],
      },
      {
        ad: "Randevusu olmayanı koru",
        gorev: "Meltem Su 0 ve 0 ile görünsün, oranı NULL olsun.",
        ipuclari: ["Doktor tablosu solda durmalı."],
      },
    ],
    baslangic: kod(`
-- Sütunlar: Doktor, Gelen, Gelmeyen, Yuzde
-- DoktorId değerine göre sırala.
SELECT`),
    hatalar: [
      {
        hata: "Paydaya COUNT(*) yazmak",
        neden:
          "İptal ve ileri tarihli randevular da sayılır; oran olduğundan düşük çıkar.",
      },
      {
        hata: "COUNT(CASE … THEN 1 ELSE 0 END)",
        neden:
          "0 da NULL değildir ve sayılır. Bu yazımda ELSE koyma ya da SUM kullan.",
      },
      {
        hata: "Gelmeyen / Toplam * 100",
        neden: "1 / 3 tam sayı bölmesinde 0’dır; bütün oranlar 0 görünür.",
      },
    ],
    sinirlar: ["Sonuçlanmış randevusu olmayan doktorda oran hesaplanamaz."],
    cozum: kod(`
SELECT d.AdSoyad AS Doktor,
       COUNT(CASE WHEN r.Durum = N'Geldi' THEN 1 END) AS Gelen,
       COUNT(CASE WHEN r.Durum = N'Gelmedi' THEN 1 END) AS Gelmeyen,
       CAST(100.0 * COUNT(CASE WHEN r.Durum = N'Gelmedi' THEN 1 END)
            / NULLIF(COUNT(CASE WHEN r.Durum IN (N'Geldi', N'Gelmedi') THEN 1 END), 0)
            AS decimal(5,2)) AS Yuzde
FROM Doktor AS d
LEFT JOIN Randevu AS r ON r.DoktorId = d.DoktorId
GROUP BY d.DoktorId, d.AdSoyad
ORDER BY d.DoktorId;`),
    alternatif: {
      ad: "Önce süz, sonra ortalama al",
      kod: kod(`
SELECT d.AdSoyad AS Doktor,
       COALESCE(SUM(CASE WHEN r.Durum = N'Geldi' THEN 1 ELSE 0 END), 0) AS Gelen,
       COALESCE(SUM(CASE WHEN r.Durum = N'Gelmedi' THEN 1 ELSE 0 END), 0) AS Gelmeyen,
       CAST(AVG(CASE r.Durum WHEN N'Gelmedi' THEN 100.0 WHEN N'Geldi' THEN 0.0 END)
            AS decimal(5,2)) AS Yuzde
FROM Doktor AS d
LEFT JOIN Randevu AS r
  ON r.DoktorId = d.DoktorId AND r.Durum IN (N'Geldi', N'Gelmedi')
GROUP BY d.DoktorId, d.AdSoyad
ORDER BY d.DoktorId;`),
      fark: "Gelmeyene 100, gelene 0 verip ortalama almak yüzdeyi doğrudan üretir. Payda ayrıca yazılmaz ve boş grupta AVG kendiliğinden NULL döner.",
    },
    oz: [
      "Paydaya hangi satırların girdiğini söyleyebiliyorum.",
      "COUNT ile SUM kullanan koşullu sayımların farkını biliyorum.",
      "Aynı oranı bölüm bazında hesaplamak için neyi değiştireceğimi biliyorum.",
    ],
    sonuc: {
      sutunlar: ["Doktor", "Gelen", "Gelmeyen", "Yuzde"],
      ondalik: ["Yuzde"],
      satirlar: [
        ["Selin Tuna", 2, 1, 33.33],
        ["Arda Kın", 1, 1, 50],
        ["Meltem Su", 0, 0, null],
      ],
    },
  },
  {
    id: "tsql.uygulama.tedarik",
    ad: "Tedarik: stok sayım farkı",
    sure: "35–45 dakika",
    senaryo:
      "Depo sorumlusu, stok hareketlerinin toplamıyla ürün kartındaki stok sayısının uyuşup uyuşmadığını merak ediyor. Hareketlerde giriş artı, çıkış eksi yazılır. Uyuşmayan her ürünü giren, çıkan ve fark ile listele.",
    hedefler: [
      "Artı ve eksi hareketleri ayrı toplamak",
      "Hesaplanan değeri karttaki değerle karşılaştırmak",
      "Grup sonucunu HAVING ile süzmek",
    ],
    dersler: [
      ["tsql.t05-having", "HAVING"],
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
      ["tsql.t06-left-join", "LEFT JOIN"],
    ],
    ornekler: [
      {
        ad: "Ayran için",
        giris: "+60, −4, −6; kartta 40",
        cikis: "Giren 60, Çıkan 10, Kart 40, Fark −10",
      },
    ],
    adimlar: [
      {
        ad: "Hareketi ayır",
        gorev:
          "Ürün başına giren ve çıkan toplamını bul. Çıkanı artı sayı olarak göster.",
        ipuclari: ["SUM(CASE WHEN Miktar > 0 THEN Miktar ELSE 0 END)"],
      },
      {
        ad: "Hareketsiz ürünü kat",
        gorev: "Hiç hareketi olmayan ürünün toplamı 0 sayılsın.",
        ipuclari: ["LEFT JOIN ile gelen NULL, CASE içinde ELSE koluna düşer."],
      },
      {
        ad: "Farkı süz",
        gorev:
          "Fark = karttaki stok − hareket toplamı. Yalnız sıfır olmayanları göster.",
        ipuclari: ["Toplam üzerindeki koşul WHERE’e değil HAVING’e yazılır."],
      },
    ],
    baslangic: kod(`
-- Sütunlar: Urun, Giren, Cikan, Kart, Fark
-- UrunId değerine göre sırala.
SELECT`),
    hatalar: [
      {
        hata: "SUM koşulunu WHERE’e yazmak",
        neden:
          "WHERE gruplamadan önce çalışır; toplamlar henüz yoktur ve sorgu hata verir.",
      },
      {
        hata: "INNER JOIN kullanmak",
        neden:
          "Süt ve Bez çanta hiç hareket görmemiştir ama kartta stokları vardır. En şüpheli iki ürün rapordan düşer.",
      },
      {
        hata: "COALESCE’i unutmak",
        neden: "Stok − NULL sonucu NULL’dur; NULL <> 0 koşulu satırı geçirmez.",
      },
    ],
    sinirlar: [
      "Hareketi olmayan, stoğu da 0 olan ürün uyumludur ve listelenmez.",
    ],
    cozum: kod(`
SELECT u.Ad AS Urun,
       SUM(CASE WHEN h.Miktar > 0 THEN h.Miktar ELSE 0 END) AS Giren,
       SUM(CASE WHEN h.Miktar < 0 THEN -h.Miktar ELSE 0 END) AS Cikan,
       u.Stok AS Kart,
       u.Stok - COALESCE(SUM(h.Miktar), 0) AS Fark
FROM Urun AS u
LEFT JOIN StokHareketi AS h ON h.UrunId = u.UrunId
GROUP BY u.UrunId, u.Ad, u.Stok
HAVING u.Stok - COALESCE(SUM(h.Miktar), 0) <> 0
ORDER BY u.UrunId;`),
    alternatif: {
      ad: "Özeti ayırıp WHERE ile süzmek",
      kod: kod(`
WITH Ozet AS (
  SELECT u.UrunId, u.Ad AS Urun, u.Stok AS Kart,
         COALESCE((SELECT SUM(Miktar) FROM StokHareketi AS h
                   WHERE h.UrunId = u.UrunId AND h.Miktar > 0), 0) AS Giren,
         COALESCE((SELECT -SUM(Miktar) FROM StokHareketi AS h
                   WHERE h.UrunId = u.UrunId AND h.Miktar < 0), 0) AS Cikan
  FROM Urun AS u
)
SELECT Urun, Giren, Cikan, Kart, Kart - (Giren - Cikan) AS Fark
FROM Ozet
WHERE Kart <> Giren - Cikan
ORDER BY UrunId;`),
      fark: "CTE’den sonra değerler sıradan sütundur; WHERE kullanılabilir ve fark ifadesi yinelenmez. Buna karşılık hareket tablosu iki kez sorulur.",
    },
    oz: [
      "WHERE ile HAVING’in çalıştığı anları açıklayabiliyorum.",
      "Eksi farkın ne anlama geldiğini söyleyebiliyorum: kartta görünenden fazla hareket var.",
      "Farkın yalnız tarihi 1 Aralık’tan sonraki hareketlerden gelip gelmediğini sorgulayabilirim.",
    ],
    sonuc: {
      sutunlar: ["Urun", "Giren", "Cikan", "Kart", "Fark"],
      ondalik: [],
      satirlar: [
        ["Ayran", 60, 10, 40, -10],
        ["Pirinç", 30, 1, 25, -4],
        ["Makarna", 65, 0, 60, -5],
        ["Sıvı sabun", 13, 0, 12, -1],
        ["Süt", 0, 0, 18, 18],
        ["Bez çanta", 0, 0, 35, 35],
      ],
    },
  },
  {
    id: "tsql.uygulama.arac",
    ad: "Araç kiralama: aralık doluluğu",
    sure: "40–50 dakika",
    senaryo:
      "Şirket Aralık 2026’da her aracın kaç gün kirada kaldığını ve bu günlerin gelirini istiyor. Kasımda başlayan ya da ocakta biten kiralamaların yalnız aralık ayına düşen günleri sayılır. İade günü ücretlendirilmez.",
    hedefler: [
      "Bir tarih aralığını ay sınırlarında kesmek",
      "Aralıkla ilgisi olmayan kaydı dışarıda bırakmak",
      "Hiç kiralanmayan aracı göstermek",
    ],
    dersler: [
      ["tsql.t04-tarih-fonksiyonlari", "Tarih fonksiyonları"],
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
      ["tsql.t06-left-join", "LEFT JOIN"],
      ["tsql.t07-with-ile-cte", "WITH ile CTE"],
    ],
    tablolar: KIRALAMA,
    ornekler: [
      {
        ad: "A-01",
        giris: "28 Kasım–3 Aralık ve 10–14 Aralık",
        cikis: "2 + 4 = 6 gün, 5400 lira",
      },
    ],
    adimlar: [
      {
        ad: "Aralığa değen kiralamalar",
        gorev: "1 Aralık ile 1 Ocak arasına değen kiralamaları bul.",
        ipuclari: [
          "Otel örneğindeki çakışma koşulunun aynısıdır: Alis < 1 Ocak ve Iade > 1 Aralık.",
        ],
      },
      {
        ad: "Uçları kes",
        gorev:
          "Başlangıç 1 Aralık’tan erkense 1 Aralık’ı, bitiş 1 Ocak’tan geçse 1 Ocak’ı kullan.",
        ipuclari: ["İki CASE yeter: biri başlangıç, biri bitiş için."],
      },
      {
        ad: "Gün ve gelir",
        gorev:
          "Araç başına günleri topla, günlük ücretle çarp. Kiralanmayan araç 0 görünsün.",
        ipuclari: ["COALESCE(SUM(...), 0)"],
      },
    ],
    baslangic: kod(`
-- Sütunlar: Kod, Sinif, Gun, Gelir
-- Koda göre sırala.
WITH Aralik AS (
  SELECT`),
    hatalar: [
      {
        hata: "MONTH(Alis) = 12 ile süzmek",
        neden:
          "Kasımda alınıp aralıkta süren kiralama kaybolur; ocağa taşan günler de aralığa yazılır.",
      },
      {
        hata: "Bitiş sınırını 31 Aralık yapmak",
        neden:
          "İade günü sayılmadığı için 31 Aralık gecesi eksik kalır. Sınır 1 Ocak’tır.",
      },
      {
        hata: "Tarih koşulunu WHERE’e yazmak",
        neden: "A-03 ve A-04 tablodan düşer; boş duran araçlar görünmez.",
      },
    ],
    sinirlar: [
      "Aralıkla hiç kesişmeyen kiralama 0 gün eklemelidir, eksi gün değil.",
    ],
    cozum: kod(`
WITH Aralik AS (
  SELECT AracId,
         DATEDIFF(day,
           CASE WHEN Alis < '2026-12-01' THEN '2026-12-01' ELSE Alis END,
           CASE WHEN Iade > '2027-01-01' THEN '2027-01-01' ELSE Iade END) AS Gun
  FROM Kiralama
  WHERE Alis < '2027-01-01' AND Iade > '2026-12-01'
)
SELECT a.Kod, a.Sinif, COALESCE(SUM(k.Gun), 0) AS Gun,
       COALESCE(SUM(k.Gun), 0) * a.Gunluk AS Gelir
FROM Arac AS a
LEFT JOIN Aralik AS k ON k.AracId = a.AracId
GROUP BY a.AracId, a.Kod, a.Sinif, a.Gunluk
ORDER BY a.Kod;`),
    alternatif: {
      ad: "Taşan günleri çıkarmak",
      kod: kod(`
SELECT a.Kod, a.Sinif, COALESCE(SUM(k.Gun), 0) AS Gun,
       COALESCE(SUM(k.Gun * a.Gunluk), 0) AS Gelir
FROM Arac AS a
LEFT JOIN (
  SELECT AracId,
         DATEDIFF(day, Alis, Iade)
         - CASE WHEN Alis < '2026-12-01' THEN DATEDIFF(day, Alis, '2026-12-01') ELSE 0 END
         - CASE WHEN Iade > '2027-01-01' THEN DATEDIFF(day, '2027-01-01', Iade) ELSE 0 END AS Gun
  FROM Kiralama
  WHERE Alis < '2027-01-01' AND Iade > '2026-12-01'
) AS k ON k.AracId = a.AracId
GROUP BY a.AracId, a.Kod, a.Sinif
ORDER BY a.Kod;`),
      fark: "Bütün süreden ay dışındaki günleri düşer. Sonuç aynıdır; uçları kesmek ise zaman çizgisinde daha kolay çizilir.",
    },
    oz: [
      "28 Kasım–3 Aralık kiralamasının neden 2 gün saydığını gösterebiliyorum.",
      "Bitiş sınırının neden 1 Ocak olduğunu açıklayabiliyorum.",
      "Doluluk yüzdesi için günü 31’e nasıl böleceğimi biliyorum.",
    ],
    sonuc: {
      sutunlar: ["Kod", "Sinif", "Gun", "Gelir"],
      ondalik: [],
      satirlar: [
        ["A-01", "Küçük", 6, 5400],
        ["A-02", "Orta", 3, 3900],
        ["A-03", "Küçük", 0, 0],
        ["A-04", "Geniş", 0, 0],
      ],
    },
  },
  {
    id: "tsql.uygulama.aylik-satis",
    ad: "Mağaza: aylık satış ve ara toplam",
    sure: "30–40 dakika",
    senaryo:
      "Mağaza sahibi her ayın cirosunu, o ayki sipariş sayısını ve yılın başından o aya kadar biriken toplamı tek tabloda görmek istiyor. İptal edilen siparişler sayılmaz.",
    hedefler: [
      "Tarihi aya göre gruplamak",
      "Sipariş sayısını ayrıntı satırlarından doğru bulmak",
      "Pencere fonksiyonuyla biriken toplam hesaplamak",
    ],
    dersler: [
      ["tsql.t08-over-ile-ara-toplam", "OVER ile ara toplam"],
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t06-inner-join", "INNER JOIN"],
    ],
    ornekler: [
      {
        ad: "Kasım 2026",
        giris: "101 ve 102 numaralı siparişler; 103 iptal",
        cikis: "Sipariş 2, Ciro 179.90",
      },
    ],
    adimlar: [
      {
        ad: "Satır tutarını bul",
        gorev:
          "Siparişle ayrıntısını birleştir, iptalleri çıkar, Adet × BirimFiyat hesapla.",
        ipuclari: [
          "Fiyatı Urun tablosundan değil SiparisDetay’dan al; satış anındaki fiyat oradadır.",
        ],
      },
      {
        ad: "Aya topla",
        gorev: "Yıl ve aya göre ciroyu ve sipariş sayısını bul.",
        ipuclari: [
          "Yalnız MONTH ile gruplarsan farklı yılların aynı ayları birleşir.",
          "Bir siparişin birkaç satırı olabilir: COUNT(DISTINCT SiparisId)",
        ],
      },
      {
        ad: "Birikeni ekle",
        gorev: "Aynı yıl içinde aya göre biriken toplamı yaz.",
        ipuclari: [
          "SUM(Ciro) OVER (PARTITION BY Yil ORDER BY Ay ROWS UNBOUNDED PRECEDING)",
        ],
      },
    ],
    baslangic: kod(`
-- Sütunlar: Yil, Ay, Siparis, Ciro, Biriken
-- Yıl ve aya göre sırala.
WITH Aylik AS (
  SELECT`),
    hatalar: [
      {
        hata: "COUNT(*) ile sipariş saymak",
        neden: "Ayrıntı satırları sayılır; kasımda 2 yerine 4 sipariş çıkar.",
      },
      {
        hata: "Güncel ürün fiyatını kullanmak",
        neden:
          "Ayran sonradan zamlanmıştır; geçmiş ay olduğundan yüksek görünür.",
      },
      {
        hata: "OVER içinde ORDER BY’ı unutmak",
        neden: "Her satırda yılın bütün toplamı yazar; birikerek artmaz.",
      },
    ],
    sinirlar: ["Müşterisi bilinmeyen sipariş de satıştır ve sayılır."],
    cozum: kod(`
WITH Aylik AS (
  SELECT YEAR(s.Tarih) AS Yil, MONTH(s.Tarih) AS Ay,
         COUNT(DISTINCT s.SiparisId) AS Siparis,
         SUM(d.Adet * d.BirimFiyat) AS Ciro
  FROM Siparis AS s
  JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId
  WHERE s.Durum <> N'İptal'
  GROUP BY YEAR(s.Tarih), MONTH(s.Tarih)
)
SELECT Yil, Ay, Siparis, Ciro,
       SUM(Ciro) OVER (PARTITION BY Yil ORDER BY Ay
                       ROWS UNBOUNDED PRECEDING) AS Biriken
FROM Aylik
ORDER BY Yil, Ay;`),
    alternatif: {
      ad: "Önceki ayları alt sorguyla toplamak",
      kod: kod(`
WITH Tutar AS (
  SELECT s.SiparisId, YEAR(s.Tarih) AS Yil, MONTH(s.Tarih) AS Ay,
         SUM(d.Adet * d.BirimFiyat) AS Tutar
  FROM Siparis AS s
  JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId
  WHERE s.Durum <> N'İptal'
  GROUP BY s.SiparisId, YEAR(s.Tarih), MONTH(s.Tarih)
), Aylik AS (
  SELECT Yil, Ay, COUNT(*) AS Siparis, SUM(Tutar) AS Ciro
  FROM Tutar
  GROUP BY Yil, Ay
)
SELECT a.Yil, a.Ay, a.Siparis, a.Ciro,
       (SELECT SUM(o.Ciro) FROM Aylik AS o
        WHERE o.Yil = a.Yil AND o.Ay <= a.Ay) AS Biriken
FROM Aylik AS a
ORDER BY a.Yil, a.Ay;`),
      fark: "Önce sipariş başına tek satır üretildiği için COUNT(*) güvenlidir. Biriken toplam her satır için yeniden hesaplanır; OVER aynı işi daha kısa anlatır.",
    },
    oz: [
      "COUNT(*) ile COUNT(DISTINCT …) farkını örnekle gösterebiliyorum.",
      "OVER içindeki ORDER BY’ın görevini açıklayabiliyorum.",
      "Önceki aya göre artışı LAG ile nasıl bulacağımı araştırdım.",
    ],
    sonuc: {
      sutunlar: ["Yil", "Ay", "Siparis", "Ciro", "Biriken"],
      ondalik: ["Ciro", "Biriken"],
      satirlar: [
        [2026, 11, 2, 179.9, 179.9],
        [2026, 12, 3, 351.55, 531.45],
      ],
    },
  },
  {
    id: "tsql.uygulama.kurs",
    ad: "Kurs: kontenjan ve yedek listesi",
    sure: "30–40 dakika",
    senaryo:
      "Bir halk eğitim merkezinde kurslara erken kaydolan kesin listeye girer. Kontenjan dolunca gelenler yedek olur. Her katılımcının kendi kursundaki sırasını ve durumunu göster.",
    hedefler: [
      "Her kursun içinde ayrı numara vermek",
      "Sırayı kontenjanla karşılaştırmak",
      "Kayıt sırası ile numara sırasını ayırmak",
    ],
    dersler: [
      ["tsql.t08-row-number-ve-rank", "ROW_NUMBER ve RANK"],
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
      ["tsql.t06-inner-join", "INNER JOIN"],
    ],
    tablolar: KURS,
    ornekler: [
      {
        ad: "Fotoğraf kursu",
        giris: "Kontenjan 2; Ece 09:00, Ali 09:05, Can 09:10",
        cikis: "Ece ve Ali kesin, Can yedek",
      },
    ],
    adimlar: [
      {
        ad: "Sıra ver",
        gorev: "Her kurs için kayıt zamanına göre 1’den başlayan sıra üret.",
        ipuclari: ["ROW_NUMBER() OVER (PARTITION BY kurs ORDER BY zaman)"],
      },
      {
        ad: "Kontenjanla karşılaştır",
        gorev: "Sıra kontenjandan büyük değilse “Kesin”, büyükse “Yedek” yaz.",
        ipuclari: [
          "Sıra takma adını aynı SELECT’in CASE’inde kullanamazsın; CTE’ye al.",
        ],
      },
      {
        ad: "Listeyi düzenle",
        gorev: "Kurs adına ve sıraya göre sırala.",
        ipuclari: [
          "OVER içindeki ORDER BY çıktıyı sıralamaz; sonda ayrıca ORDER BY gerekir.",
        ],
      },
    ],
    baslangic: kod(`
-- Sütunlar: Kurs, Katilimci, Sira, Durum
WITH Sirali AS (
  SELECT`),
    hatalar: [
      {
        hata: "Sıralamayı KayitNo’ya göre yapmak",
        neden:
          "Can’ın numarası daha küçüktür ama Ali daha erken başvurmuştur; hak yer değiştirir.",
      },
      {
        hata: "PARTITION BY yazmamak",
        neden:
          "Bütün kurslar tek sıraya girer; Seramik’teki tek kişi 4. olur ve yedek kalır.",
      },
      {
        hata: "Sira < Kontenjan",
        neden:
          "Kontenjan 2 iken yalnız bir kişi kesin olur; eşitlik de içeride olmalıdır.",
      },
    ],
    sinirlar: ["Kontenjanı dolmayan kursta yedek yoktur."],
    cozum: kod(`
WITH Sirali AS (
  SELECT k.Ad AS Kurs, k.Kontenjan, y.Katilimci,
         ROW_NUMBER() OVER (PARTITION BY y.KursId
                            ORDER BY y.Zaman, y.KayitNo) AS Sira
  FROM KursKayit AS y
  JOIN Kurs AS k ON k.KursId = y.KursId
)
SELECT Kurs, Katilimci, Sira,
       CASE WHEN Sira <= Kontenjan THEN N'Kesin' ELSE N'Yedek' END AS Durum
FROM Sirali
ORDER BY Kurs, Sira;`),
    alternatif: {
      ad: "Önündekileri saymak",
      kod: kod(`
WITH Sirali AS (
  SELECT y.KursId, y.Katilimci,
         1 + (SELECT COUNT(*) FROM KursKayit AS o
              WHERE o.KursId = y.KursId
                AND (o.Zaman < y.Zaman
                     OR (o.Zaman = y.Zaman AND o.KayitNo < y.KayitNo))) AS Sira
  FROM KursKayit AS y
)
SELECT k.Ad AS Kurs, s.Katilimci, s.Sira,
       CASE WHEN s.Sira <= k.Kontenjan THEN N'Kesin' ELSE N'Yedek' END AS Durum
FROM Sirali AS s
JOIN Kurs AS k ON k.KursId = s.KursId
ORDER BY k.Ad, s.Sira;`),
      fark: "Sıranın tanımını açıkça yazar: benden önce kaç kişi var? Kayıt çoğaldıkça her satır için yeniden sayıldığı için yavaşlar.",
    },
    oz: [
      "PARTITION BY’ın sayacı ne zaman 1’e döndürdüğünü söyleyebiliyorum.",
      "Can’ın kayıt numarası küçükken neden yedek kaldığını açıklayabiliyorum.",
      "Kurs başına kaç boş yer kaldığını gösteren sorguyu kurabilirim.",
    ],
    sonuc: {
      sutunlar: ["Kurs", "Katilimci", "Sira", "Durum"],
      ondalik: [],
      satirlar: [
        ["Fotoğraf", "Ece", 1, "Kesin"],
        ["Fotoğraf", "Ali", 2, "Kesin"],
        ["Fotoğraf", "Can", 3, "Yedek"],
        ["Seramik", "Ada", 1, "Kesin"],
      ],
    },
  },
];
