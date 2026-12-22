/** Bitirme projesi SQL 2 · Market satış ve stok analizi · Orta (0.8.5). */
import { ms } from "../../lessons/tsql/ortak.ts";
import { sqlProjesi } from "./tanim.ts";

const SIPARIS_YAZ = [
  "SET XACT_ABORT ON;",
  "DECLARE @Adet int = 3;",
  "DECLARE @SiparisId int;",
  "BEGIN TRANSACTION;",
  "UPDATE Urun SET Stok = Stok - @Adet WHERE UrunId = 7 AND Stok >= @Adet;",
  "IF @@ROWCOUNT = 0",
  "BEGIN",
  "    ROLLBACK;",
  "    PRINT N'Stok yetersiz.';",
  "END",
  "ELSE",
  "BEGIN",
  "    INSERT INTO Siparis (MusteriId, Tarih, Durum)",
  "    VALUES (2, '2026-12-15', N'Hazırlanıyor');",
  "    SET @SiparisId = SCOPE_IDENTITY();",
  "    INSERT INTO SiparisDetay (SiparisId, UrunId, Adet, BirimFiyat)",
  "    SELECT @SiparisId, UrunId, @Adet, Fiyat FROM Urun WHERE UrunId = 7;",
  "    COMMIT;",
  "END",
];

export const PROJECT = sqlProjesi({
  id: "tsql.proje.satis-ve-stok",
  version: 1,
  veritabani: "PraxMarket",
  scenario:
    "Küçük bir market, kasım ve aralık satışlarını incelemek istiyor. Yönetici cironun nereden geldiğini, hangi ürünlerin satılmadığını ve depodaki sayımla hareket kayıtlarının neden tutmadığını soruyor. Son olarak yeni bir siparişin stoktan güvenle düşülmesi gerekiyor.",
  problem: [
    "İlk altı görevde birer sorgu yaz. Son görevde siparişi ve stok değişikliğini tek işlemde (transaction) yap.",
    "Ciro, SiparisDetay tablosundaki Adet * BirimFiyat toplamıdır. BirimFiyat satış anındaki fiyattır; Urun tablosundaki bugünkü fiyat kullanılmaz.",
    "Durumu İptal olan siparişler hiçbir ciro hesabına girmez.",
  ],
  goals: [
    "Birden çok tabloyu satır çoğaltmadan birleştirip özetlemek",
    "Kaydı olmayan müşteri ve kategoriyi raporda tutmak",
    "Pencere fonksiyonuyla birikimli toplam hesaplamak",
    "İki tabloyu birlikte ve güvenle değiştirmek",
  ],
  layout: {
    head: ["Tablo", "Bir satırı neyi anlatır?"],
    rows: [
      ["Kategori", "Bir ürün kategorisi"],
      ["Urun", "Bir ürün, bugünkü fiyatı ve stoğu"],
      ["Musteri", "Bir müşteri; aynı adlı iki ayrı müşteri vardır"],
      ["Siparis", "Bir sipariş; kasadaki satışta müşteri NULL olabilir"],
      ["SiparisDetay", "Siparişteki tek ürün, adedi ve satış fiyatı"],
      ["StokHareketi", "Depoya giriş (artı) ya da çıkış (eksi)"],
      ["Tedarikci", "Ürün getiren firma"],
    ],
  },
  allowed: [
    "İlk altı görevde yalnız SELECT kullan.",
    "Son görevde Urun, Siparis ve SiparisDetay değişebilir. Bir adım başarısızsa hiçbiri değişmemelidir.",
  ],
  finish:
    "Altı raporun sonucu beklenenle aynı olmalı. Son görev, stok yettiğinde üç tabloyu birlikte değiştirmeli; yetmediğinde hiçbir tabloyu değiştirmemelidir.",
  dersNotu:
    "Çoğalan satır hatası, CTE ve birikimli toplam derslerini gözden geçir. Son görev için işlem (transaction) dersine bak.",
  gorevler: [
    {
      id: "siparis-tutari",
      baslik: "Sipariş tutarları",
      istek: "İptal edilmemiş her siparişin numarasını ve tutarını göster.",
      kurallar: [
        "Sütunlar: SiparisId, Tutar.",
        "SiparisId değerine göre artan sırala.",
      ],
      sinir: "103 numaralı sipariş iptaldir ve listede yer almaz.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["SiparisId", "int"],
          ["Tutar", "decimal(10,2)"],
        ],
        satirlar: [
          [101, 91],
          [102, 88.9],
          [104, 123],
          [105, 64.5],
          [106, 164.05],
        ],
      },
      ipuclari: [
        "Siparişin durumu Siparis, satılan ürünler SiparisDetay tablosundadır.",
        "Önce iptalleri WHERE ile çıkar, sonra SiparisId değerine göre grupla.",
        "Tutar, SUM(Adet * BirimFiyat) ile bulunur.",
      ],
      cozum: [
        "SELECT s.SiparisId, SUM(d.Adet * d.BirimFiyat) AS Tutar",
        "FROM Siparis AS s",
        "INNER JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId",
        "WHERE s.Durum <> N'İptal'",
        "GROUP BY s.SiparisId",
        "ORDER BY s.SiparisId;",
      ],
      aciklama: [
        { line: 1, text: "Çarpma her satırda, toplama her siparişte yapılır." },
        {
          line: 4,
          text: "Metindeki İ harfi için sabit N ile başlar; Durum NULL olamaz, bu yüzden <> güvenlidir.",
        },
      ],
      diger: [
        {
          ad: "Önce detayları toplama",
          sql: [
            "WITH T AS (",
            "    SELECT SiparisId, SUM(Adet * BirimFiyat) AS Tutar",
            "    FROM SiparisDetay",
            "    GROUP BY SiparisId",
            ")",
            "SELECT s.SiparisId, T.Tutar",
            "FROM Siparis AS s",
            "INNER JOIN T ON T.SiparisId = s.SiparisId",
            "WHERE s.Durum <> N'İptal'",
            "ORDER BY s.SiparisId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT s.SiparisId, SUM(d.Adet * u.Fiyat) AS Tutar",
          "FROM Siparis AS s",
          "INNER JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId",
          "INNER JOIN Urun AS u ON u.UrunId = d.UrunId",
          "WHERE s.Durum <> N'İptal'",
          "GROUP BY s.SiparisId",
          "ORDER BY s.SiparisId;",
        ],
        neden:
          "Bugünkü fiyat kullanılır. Ayran o gün 12.00 iken şimdi 12.50 olduğu için 101 numaralı sipariş 93.00 görünür.",
      },
    },
    {
      id: "kategori-ciro",
      baslik: "Kategori cirosu",
      istek:
        "Her kategorinin cirosunu göster. Satışı olmayan kategori de 0 ile görünsün.",
      kurallar: [
        "Sütunlar: KategoriId, Ad, Ciro.",
        "İptal edilen siparişler ciroya girmez.",
        "KategoriId değerine göre artan sırala.",
      ],
      sinir:
        "Kırtasiye kategorisinde satış yoktur. İptal koşulu dış WHERE’e yazılırsa bu kategori kaybolur.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["KategoriId", "int"],
          ["Ad", "nvarchar(30)"],
          ["Ciro", "decimal(10,2)"],
        ],
        satirlar: [
          [1, "İçecek", 181.25],
          [2, "Temel gıda", 302.2],
          [3, "Temizlik", 48],
          [4, "Kırtasiye", 0],
        ],
      },
      ipuclari: [
        "İşi ikiye böl: önce iptal olmayan satış satırlarını KategoriId ile birlikte bul.",
        "Bu ara sonucu bir CTE’ye koy ve Kategori tablosunu LEFT JOIN ile ona bağla.",
        "Satışı olmayan kategoride SUM sonucu NULL olur; COALESCE ile 0 yaz.",
      ],
      cozum: [
        "WITH Satis AS (",
        "    SELECT u.KategoriId, d.Adet * d.BirimFiyat AS Tutar",
        "    FROM SiparisDetay AS d",
        "    INNER JOIN Siparis AS s ON s.SiparisId = d.SiparisId",
        "    INNER JOIN Urun AS u ON u.UrunId = d.UrunId",
        "    WHERE s.Durum <> N'İptal'",
        ")",
        "SELECT k.KategoriId, k.Ad, COALESCE(SUM(t.Tutar), 0) AS Ciro",
        "FROM Kategori AS k",
        "LEFT JOIN Satis AS t ON t.KategoriId = k.KategoriId",
        "GROUP BY k.KategoriId, k.Ad",
        "ORDER BY k.KategoriId;",
      ],
      aciklama: [
        {
          line: 6,
          text: "İptaller, kategorilerle birleştirmeden önce çıkarılır.",
        },
        { line: 8, text: "Satışı olmayan kategoride NULL yerine 0 yazılır." },
        { line: 10, text: "LEFT JOIN bütün kategorileri korur." },
      ],
      diger: [
        {
          ad: "Alt sorguyla",
          sql: [
            "SELECT k.KategoriId, k.Ad,",
            "       COALESCE((SELECT SUM(d.Adet * d.BirimFiyat)",
            "                 FROM SiparisDetay AS d",
            "                 INNER JOIN Siparis AS s ON s.SiparisId = d.SiparisId",
            "                 INNER JOIN Urun AS u ON u.UrunId = d.UrunId",
            "                 WHERE u.KategoriId = k.KategoriId AND s.Durum <> N'İptal'), 0) AS Ciro",
            "FROM Kategori AS k",
            "ORDER BY k.KategoriId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT k.KategoriId, k.Ad, COALESCE(SUM(d.Adet * d.BirimFiyat), 0) AS Ciro",
          "FROM Kategori AS k",
          "LEFT JOIN Urun AS u ON u.KategoriId = k.KategoriId",
          "LEFT JOIN SiparisDetay AS d ON d.UrunId = u.UrunId",
          "LEFT JOIN Siparis AS s ON s.SiparisId = d.SiparisId",
          "WHERE s.Durum <> N'İptal'",
          "GROUP BY k.KategoriId, k.Ad",
          "ORDER BY k.KategoriId;",
        ],
        neden:
          "Kırtasiye satırında Durum NULL’dır; WHERE koşulu doğru olmadığı için LEFT JOIN’in koruduğu satır elenir.",
      },
    },
    {
      id: "satilmayan",
      baslik: "Satılmayan ürünler",
      istek:
        "İptal edilmemiş hiçbir siparişte yer almayan ürünleri stoklarıyla listele.",
      kurallar: [
        "Sütunlar: UrunId, Ad, Stok.",
        "UrunId değerine göre artan sırala.",
      ],
      sinir:
        "Bir ürün yalnız iptal edilen siparişte geçiyorsa satılmamış sayılır.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["UrunId", "int"],
          ["Ad", "nvarchar(40)"],
          ["Stok", "int"],
        ],
        satirlar: [
          [2, "Maden suyu", 0],
          [6, "Çamaşır suyu", 0],
          [8, "Bez çanta", 35],
        ],
      },
      ipuclari: [
        "“Hiç yok” sorusu için NOT EXISTS uygundur.",
        "Alt sorguda SiparisDetay ile Siparis tablolarını birleştir ve iptalleri çıkar.",
        "Alt sorguyu dıştaki ürüne d.UrunId = u.UrunId ile bağla.",
      ],
      cozum: [
        "SELECT u.UrunId, u.Ad, u.Stok",
        "FROM Urun AS u",
        "WHERE NOT EXISTS (",
        "    SELECT 1",
        "    FROM SiparisDetay AS d",
        "    INNER JOIN Siparis AS s ON s.SiparisId = d.SiparisId",
        "    WHERE d.UrunId = u.UrunId AND s.Durum <> N'İptal'",
        ")",
        "ORDER BY u.UrunId;",
      ],
      aciklama: [
        { line: 3, text: "Alt sorgu tek satır bile bulursa ürün elenir." },
        {
          line: 7,
          text: "Alt sorgu her ürün için o ürünün satışlarına bakar.",
        },
      ],
      diger: [
        {
          ad: "NOT IN ile (UrunId burada NULL olamadığı için güvenlidir)",
          sql: [
            "SELECT UrunId, Ad, Stok",
            "FROM Urun",
            "WHERE UrunId NOT IN (",
            "    SELECT d.UrunId",
            "    FROM SiparisDetay AS d",
            "    INNER JOIN Siparis AS s ON s.SiparisId = d.SiparisId",
            "    WHERE s.Durum <> N'İptal'",
            ")",
            "ORDER BY UrunId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT u.UrunId, u.Ad, u.Stok",
          "FROM Urun AS u",
          "WHERE u.Stok > 0 AND NOT EXISTS (",
          "    SELECT 1 FROM SiparisDetay AS d WHERE d.UrunId = u.UrunId",
          ")",
          "ORDER BY u.UrunId;",
        ],
        neden:
          "İstenmeyen stok koşulu eklenir ve stoğu biten iki ürün kaybolur; bu ürünlerin neden satılmadığı en önemli bilgidir.",
      },
    },
    {
      id: "musteri-ozeti",
      baslik: "Müşteri özeti",
      istek:
        "Her müşterinin iptal edilmemiş sipariş sayısını ve toplam harcamasını göster. Siparişi olmayan müşteri de görünsün.",
      kurallar: [
        "Sütunlar: MusteriId, AdSoyad, SiparisSayisi, Toplam.",
        "Siparişi olmayan müşteride sayı ve toplam 0 olsun.",
        "MusteriId değerine göre artan sırala.",
      ],
      sinir:
        "Bir siparişte birden çok ürün olabilir; doğrudan birleştirince sipariş sayısı ürün sayısına dönüşür. Ayla Demir adında iki ayrı müşteri vardır.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["MusteriId", "int"],
          ["AdSoyad", "nvarchar(60)"],
          ["SiparisSayisi", "int"],
          ["Toplam", "decimal(10,2)"],
        ],
        satirlar: [
          [1, "Ayla Demir", 1, 91],
          [2, "Kaan Yurt", 1, 88.9],
          [3, "Ayla Demir", 1, 123],
          [4, "Sevgi Taş", 0, 0],
          [5, "Onur Kılıç", 1, 164.05],
        ],
      },
      ipuclari: [
        "Birinci görevdeki sorgu her sipariş için tek satır veriyor. Onu ara sonuç olarak kullan.",
        "Ara sonuca MusteriId sütununu da ekle, sonra Musteri tablosunu LEFT JOIN ile bağla.",
        "Aynı adlı müşteriler karışmasın diye MusteriId değerine göre de grupla.",
      ],
      cozum: [
        "WITH Tutar AS (",
        "    SELECT s.SiparisId, s.MusteriId, SUM(d.Adet * d.BirimFiyat) AS Tutar",
        "    FROM Siparis AS s",
        "    INNER JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId",
        "    WHERE s.Durum <> N'İptal'",
        "    GROUP BY s.SiparisId, s.MusteriId",
        ")",
        "SELECT m.MusteriId, m.AdSoyad, COUNT(t.SiparisId) AS SiparisSayisi,",
        "       COALESCE(SUM(t.Tutar), 0) AS Toplam",
        "FROM Musteri AS m",
        "LEFT JOIN Tutar AS t ON t.MusteriId = m.MusteriId",
        "GROUP BY m.MusteriId, m.AdSoyad",
        "ORDER BY m.MusteriId;",
      ],
      aciklama: [
        { line: 2, text: "Her sipariş önce tek satıra iner; satır çoğalmaz." },
        {
          line: 8,
          text: "COUNT(t.SiparisId), siparişi olmayan müşteride 0 verir.",
        },
        {
          line: 12,
          text: "MusteriId gruba girdiği için aynı adlı iki müşteri ayrı kalır.",
        },
      ],
      diger: [
        {
          ad: "COUNT(DISTINCT …) ile",
          sql: [
            "WITH Satis AS (",
            "    SELECT s.MusteriId, s.SiparisId, d.Adet * d.BirimFiyat AS Tutar",
            "    FROM Siparis AS s",
            "    INNER JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId",
            "    WHERE s.Durum <> N'İptal'",
            ")",
            "SELECT m.MusteriId, m.AdSoyad, COUNT(DISTINCT t.SiparisId) AS SiparisSayisi,",
            "       COALESCE(SUM(t.Tutar), 0) AS Toplam",
            "FROM Musteri AS m",
            "LEFT JOIN Satis AS t ON t.MusteriId = m.MusteriId",
            "GROUP BY m.MusteriId, m.AdSoyad",
            "ORDER BY m.MusteriId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "WITH Satis AS (",
          "    SELECT s.MusteriId, s.SiparisId, d.Adet * d.BirimFiyat AS Tutar",
          "    FROM Siparis AS s",
          "    INNER JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId",
          "    WHERE s.Durum <> N'İptal'",
          ")",
          "SELECT m.MusteriId, m.AdSoyad, COUNT(t.SiparisId) AS SiparisSayisi,",
          "       COALESCE(SUM(t.Tutar), 0) AS Toplam",
          "FROM Musteri AS m",
          "LEFT JOIN Satis AS t ON t.MusteriId = m.MusteriId",
          "GROUP BY m.MusteriId, m.AdSoyad",
          "ORDER BY m.MusteriId;",
        ],
        neden:
          "Toplam doğru çıkar ama sipariş yerine sipariş satırları sayılır: tek siparişi olan müşteride 2 görünür.",
      },
    },
    {
      id: "stok-farki",
      baslik: "Stok farkı",
      istek:
        "Hareketi olan ürünlerde stok ile hareketlerin toplamını karşılaştır; ikisi farklıysa göster.",
      kurallar: [
        "Sütunlar: UrunId, Ad, Stok, HareketToplami, Fark.",
        "Fark = Stok - HareketToplami.",
        "UrunId değerine göre artan sırala.",
      ],
      sinir:
        "Hiç hareketi olmayan ürünün farkı bilinmez; bu rapora girmez. Çıkışlar eksi yazıldığı için ayrıca çıkarılmaz.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["UrunId", "int"],
          ["Ad", "nvarchar(40)"],
          ["Stok", "int"],
          ["HareketToplami", "int"],
          ["Fark", "int"],
        ],
        satirlar: [
          [1, "Ayran", 40, 50, -10],
          [3, "Pirinç", 25, 29, -4],
          [4, "Makarna", 60, 65, -5],
          [5, "Sıvı sabun", 12, 13, -1],
        ],
      },
      ipuclari: [
        "Hareketleri UrunId değerine göre topla.",
        "Ad ve Stok özetlenmediği için onlar da GROUP BY içinde yer almalı.",
        "Farkı süzmek için HAVING kullan; toplam ancak gruplamadan sonra bilinir.",
      ],
      cozum: [
        "SELECT u.UrunId, u.Ad, u.Stok, SUM(h.Miktar) AS HareketToplami,",
        "       u.Stok - SUM(h.Miktar) AS Fark",
        "FROM Urun AS u",
        "INNER JOIN StokHareketi AS h ON h.UrunId = u.UrunId",
        "GROUP BY u.UrunId, u.Ad, u.Stok",
        "HAVING u.Stok <> SUM(h.Miktar)",
        "ORDER BY u.UrunId;",
      ],
      aciklama: [
        {
          line: 2,
          text: "Eksi fark, depoda kayıttan daha az ürün olduğunu gösterir: çıkışı yazılmamış satış ya da kayıp olabilir.",
        },
        {
          line: 4,
          text: "INNER JOIN hareketi olmayan ürünleri dışarıda bırakır.",
        },
      ],
      diger: [
        {
          ad: "Önce hareketleri toplama",
          sql: [
            "WITH H AS (",
            "    SELECT UrunId, SUM(Miktar) AS HareketToplami",
            "    FROM StokHareketi",
            "    GROUP BY UrunId",
            ")",
            "SELECT u.UrunId, u.Ad, u.Stok, H.HareketToplami,",
            "       u.Stok - H.HareketToplami AS Fark",
            "FROM Urun AS u",
            "INNER JOIN H ON H.UrunId = u.UrunId",
            "WHERE u.Stok <> H.HareketToplami",
            "ORDER BY u.UrunId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT u.UrunId, u.Ad, u.Stok, SUM(h.Miktar) AS HareketToplami,",
          "       u.Stok - SUM(h.Miktar) AS Fark",
          "FROM Urun AS u",
          "INNER JOIN StokHareketi AS h ON h.UrunId = u.UrunId",
          "WHERE h.Miktar > 0",
          "GROUP BY u.UrunId, u.Ad, u.Stok",
          "HAVING u.Stok <> SUM(h.Miktar)",
          "ORDER BY u.UrunId;",
        ],
        neden:
          "Yalnız girişler toplanır. Ayran için fark -10 yerine -20 görünür ve kayıtlı satışlar da kayıp sanılır.",
      },
    },
    {
      id: "birikimli-ciro",
      baslik: "Günlük ve birikimli ciro",
      istek:
        "Her satış gününün cirosunu ve ilk günden o güne kadarki birikimli ciroyu göster.",
      kurallar: [
        "Sütunlar: Tarih, GunlukCiro, BirikimliCiro.",
        "İptal edilen siparişler girmez; satışı olmayan gün için satır gerekmez.",
        "Tarihe göre artan sırala.",
      ],
      sinir:
        "1 Aralık’ta iki sipariş vardır; gün tek satırda toplanmalıdır. Müşterisi olmayan 105 numaralı sipariş de ciroya girer.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["Tarih", "date"],
          ["GunlukCiro", "decimal(10,2)"],
          ["BirikimliCiro", "decimal(10,2)"],
        ],
        satirlar: [
          ["2026-11-02", 91, 91],
          ["2026-11-05", 88.9, 179.9],
          ["2026-12-01", 187.5, 367.4],
          ["2026-12-10", 164.05, 531.45],
        ],
      },
      ipuclari: [
        "Önce günlük ciroyu bir CTE’de hesapla.",
        "Birikimli toplam için SUM(…) OVER (ORDER BY Tarih …) kullan.",
        "Pencerenin sınırını açıkça yaz: ROWS UNBOUNDED PRECEDING.",
      ],
      cozum: [
        "WITH Gunluk AS (",
        "    SELECT s.Tarih, SUM(d.Adet * d.BirimFiyat) AS GunlukCiro",
        "    FROM Siparis AS s",
        "    INNER JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId",
        "    WHERE s.Durum <> N'İptal'",
        "    GROUP BY s.Tarih",
        ")",
        "SELECT Tarih, GunlukCiro,",
        "       SUM(GunlukCiro) OVER (ORDER BY Tarih ROWS UNBOUNDED PRECEDING) AS BirikimliCiro",
        "FROM Gunluk",
        "ORDER BY Tarih;",
      ],
      aciklama: [
        { line: 6, text: "Aynı günün siparişleri tek satırda toplanır." },
        {
          line: 9,
          text: "Pencere, ilk satırdan bulunulan satıra kadar toplar; satırlar birleşmez. Son değer toplam cirodur.",
        },
      ],
      diger: [
        {
          ad: "Kendisiyle birleştirme (büyük veride yavaştır)",
          sql: [
            "WITH Gunluk AS (",
            "    SELECT s.Tarih, SUM(d.Adet * d.BirimFiyat) AS GunlukCiro",
            "    FROM Siparis AS s",
            "    INNER JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId",
            "    WHERE s.Durum <> N'İptal'",
            "    GROUP BY s.Tarih",
            ")",
            "SELECT a.Tarih, a.GunlukCiro, SUM(b.GunlukCiro) AS BirikimliCiro",
            "FROM Gunluk AS a",
            "INNER JOIN Gunluk AS b ON b.Tarih <= a.Tarih",
            "GROUP BY a.Tarih, a.GunlukCiro",
            "ORDER BY a.Tarih;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT s.Tarih, SUM(d.Adet * d.BirimFiyat) AS GunlukCiro,",
          "       SUM(d.Adet * d.BirimFiyat) AS BirikimliCiro",
          "FROM Siparis AS s",
          "INNER JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId",
          "WHERE s.Durum <> N'İptal'",
          "GROUP BY s.Tarih",
          "ORDER BY s.Tarih;",
        ],
        neden:
          "Gruplama yalnız o günü görür. Önceki günlerin toplamı için pencere fonksiyonu gerekir.",
      },
    },
    {
      id: "siparis-ver",
      baslik: "Güvenli sipariş",
      istek:
        "2 numaralı müşteri 15 Aralık 2026’da 3 adet Süt (UrunId 7) alıyor. Siparişi kaydet ve stoğu birlikte azalt.",
      kurallar: [
        "Sipariş durumu Hazırlanıyor olsun; satış fiyatı ürünün o anki fiyatıdır.",
        "Stok yetmiyorsa hiçbir tablo değişmesin ve “Stok yetersiz.” iletisi yazılsın.",
        "Üç değişiklik tek işlemde (transaction) yapılsın.",
      ],
      sinir:
        "Stoğu önce okuyup sonra azaltırsan arada başka bir satış girebilir. Koşulu UPDATE’in içine yaz.",
      denemeler: [
        {
          ad: "3 adet istenirse",
          degisen: {
            Urun: [[7, "Süt", 1, 34.25, 15, "2027-01-04"]],
            Siparis: [[107, 2, "2026-12-15", "Hazırlanıyor"]],
            SiparisDetay: [[11, 107, 7, 3, 34.25]],
          },
        },
        {
          ad: "50 adet istenirse (stok 18)",
          degistir: ["@Adet int = 3", "@Adet int = 50"],
          ileti: "Stok yetersiz.",
          degisen: {},
        },
      ],
      ipuclari: [
        "Önce stoğu azalt: UPDATE … WHERE UrunId = 7 AND Stok >= @Adet.",
        "@@ROWCOUNT 0 ise stok yetmemiştir. ROLLBACK yap ve iletiyi yaz.",
        "Yeni siparişin numarasını SCOPE_IDENTITY() ile al ve SiparisDetay satırında kullan.",
        "Beklenmeyen bir hatada işlemin tümü geri alınsın diye başa SET XACT_ABORT ON yaz.",
      ],
      cozum: SIPARIS_YAZ,
      aciklama: [
        {
          line: 5,
          text: "Denetim ve azaltma tek komuttur; stok eksiye düşmez.",
        },
        { line: 6, text: "Hiçbir satır değişmediyse stok yeterli değildir." },
        {
          line: 15,
          text: "SCOPE_IDENTITY() bu betikte en son verilen kimlik değerini döndürür.",
        },
        {
          line: 17,
          text: "Satış fiyatı elle yazılmaz, ürün tablosundan alınır.",
        },
        {
          line: 18,
          text: "Üç değişiklik ancak COMMIT ile birlikte kalıcı olur.",
        },
      ],
      diger: [
        {
          ad: "Önce sipariş, sonra stok",
          sql: [
            "SET XACT_ABORT ON;",
            "DECLARE @Adet int = 3;",
            "DECLARE @SiparisId int;",
            "BEGIN TRANSACTION;",
            "INSERT INTO Siparis (MusteriId, Tarih, Durum)",
            "VALUES (2, '2026-12-15', N'Hazırlanıyor');",
            "SET @SiparisId = SCOPE_IDENTITY();",
            "INSERT INTO SiparisDetay (SiparisId, UrunId, Adet, BirimFiyat)",
            "SELECT @SiparisId, UrunId, @Adet, Fiyat FROM Urun WHERE UrunId = 7;",
            "UPDATE Urun SET Stok = Stok - @Adet WHERE UrunId = 7 AND Stok >= @Adet;",
            "IF @@ROWCOUNT = 1",
            "    COMMIT;",
            "ELSE",
            "BEGIN",
            "    ROLLBACK;",
            "    PRINT N'Stok yetersiz.';",
            "END",
          ],
        },
      ],
      tuzak: {
        sql: SIPARIS_YAZ.filter(
          (s) => !/TRANSACTION|ROLLBACK|COMMIT/.test(s),
        ).map((s) => s.replace(" AND Stok >= @Adet", "")),
        neden:
          "Stok denetimi olmadığı için 50 adet istendiğinde stok -32 olur. İşlem de olmadığından araya giren bir hata yarım kayıt bırakır.",
      },
    },
  ],
  milestones: [
    {
      title: "Ciroyu doğru hesapla",
      text: "Satış fiyatını ve iptalleri doğru ele al.",
      requirements: ["siparis-tutari", "kategori-ciro"],
    },
    {
      title: "Eksikleri göster",
      text: "Satılmayan ürünü ve siparişi olmayan müşteriyi kaybetme.",
      requirements: ["satilmayan", "musteri-ozeti"],
    },
    {
      title: "Stok ve zaman analizi",
      text: "Hareketleri stokla karşılaştır, ciroyu günlere yay.",
      requirements: ["stok-farki", "birikimli-ciro"],
    },
    {
      title: "Güvenle değiştir",
      text: "Siparişi ve stoğu ya birlikte değiştir ya hiç değiştirme.",
      requirements: ["siparis-ver"],
    },
  ],
  related: [
    {
      lessonId: "tsql.t06-cogalan-satir-hatasi",
      title: "Çoğalan satır hatası",
    },
    {
      lessonId: "tsql.t07-exists-ve-not-exists",
      title: "EXISTS ve NOT EXISTS",
    },
    { lessonId: "tsql.t07-with-ile-cte", title: "WITH ile CTE" },
    {
      lessonId: "tsql.t08-over-ile-ara-toplam",
      title: "OVER ile birikimli toplam",
    },
    {
      lessonId: "tsql.t11-begin-commit-ve-rollback",
      title: "BEGIN, COMMIT ve ROLLBACK",
    },
    { lessonId: "tsql.t12-degisken-ve-if", title: "Değişken ve IF" },
  ],
  sources: [
    ms(
      "t-sql/queries/with-common-table-expression-transact-sql",
      "WITH common_table_expression",
      "CTE",
    ),
    ms("t-sql/queries/select-over-clause-transact-sql", "OVER", "ROWS sınırı"),
    ms(
      "t-sql/functions/rowcount-transact-sql",
      "@@ROWCOUNT",
      "Etkilenen satır",
    ),
    ms(
      "t-sql/functions/scope-identity-transact-sql",
      "SCOPE_IDENTITY",
      "Son kimlik değeri",
    ),
    ms("t-sql/statements/set-xact-abort-transact-sql", "SET XACT_ABORT", "ON"),
  ],
});
