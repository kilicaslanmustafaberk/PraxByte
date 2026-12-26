/** Meslek görevi (0.9.5): SQL veri analisti. Şirket, kişi ve veriler uydurmadır. */
import { kod, type Uygulama } from "./tip.ts";

export const IS_SQL: Uygulama[] = [
  {
    id: "tsql.uygulama.is-sessiz-musteri",
    ad: "Kasımda sessiz kalan müşteriler",
    sure: "30–45 dakika",
    senaryo:
      "Bir e-ticaret şirketinde veri analisti olarak işe başladın. Pazarlama ekibi, kasım ayında hiç sipariş vermeyen müşterilere ileti göndermek istiyor. Senden önce yazılan sorgu ise boş liste döndürüyor.",
    is: {
      rol: "SQL veri analisti",
      yer: "Çınar Mağazacılık · Veri ekibi",
      kimden: "Pazarlama yöneticisi",
      ileti:
        "Selam! Kasım 2026’da bizden hiç alışveriş yapmayan müşterilerin listesi lazım. Eski sorguyu çalıştırdım, tek satır bile gelmedi; bu mümkün değil. Bir de son alışveriş tarihlerini yazarsan kime önce ulaşacağımızı seçeriz. Yarın sabah toplantıda kullanacağım.",
      kabul: [
        "Kasım 2026’da iptal edilmemiş siparişi olmayan bütün müşteriler listelenir.",
        "İptal edilen sipariş alışveriş sayılmaz.",
        "Hiç alışverişi olmayan müşteri de listededir; son tarihi boş (NULL) kalır.",
        "Sütunlar: MusteriId, Ad, SonSiparis. Sıra: SonSiparis, sonra MusteriId.",
      ],
      teslim:
        "Listede 4 müşteri var. Eski sorgu boş dönüyordu, çünkü üye olmadan verilen siparişlerde müşteri numarası yok ve NOT IN bu durumda hiçbir satır döndürmüyor. İptal edilen siparişleri saymadım. Ekin aralıkta sipariş vermiş; iletiyi ona göndermek istemeyebilirsiniz.",
    },
    hedefler: [
      "NOT IN ile NULL’ın neden boş sonuç verdiğini görmek",
      "Eşi olmayan müşteriyi LEFT JOIN ile tutmak",
      "Tarih aralığını ayın son gününü kaçırmadan yazmak",
    ],
    dersler: [
      ["tsql.t02-is-null", "IS NULL ve IS NOT NULL"],
      ["tsql.t06-left-join", "LEFT JOIN"],
      ["tsql.t07-exists-ve-not-exists", "EXISTS ve NOT EXISTS"],
    ],
    tablolar: [
      {
        ad: "IsMusteri",
        sutunlar: [
          { ad: "MusteriId", tur: "int", anahtar: "PK" },
          { ad: "Ad", tur: "nvarchar(20)" },
        ],
        satirlar: [
          [1, "Ada"],
          [2, "Bora"],
          [3, "Can"],
          [4, "Defne"],
          [5, "Ekin"],
          [6, "Filiz"],
        ],
      },
      {
        ad: "IsSiparis",
        sutunlar: [
          { ad: "SiparisId", tur: "int", anahtar: "PK" },
          { ad: "MusteriId", tur: "int", bos: true },
          { ad: "Tarih", tur: "date" },
          { ad: "Durum", tur: "nvarchar(20)" },
        ],
        satirlar: [
          [1, 1, "2026-11-03", "Teslim"],
          [2, 1, "2026-10-12", "Teslim"],
          [3, 2, "2026-09-20", "Teslim"],
          [4, 2, "2026-11-15", "İptal"],
          [5, 3, "2026-10-31", "Teslim"],
          [6, null, "2026-11-10", "Teslim"],
          [7, 5, "2026-12-01", "Hazırlanıyor"],
          [8, 6, "2026-11-30", "Teslim"],
        ],
      },
    ],
    ornekler: [
      {
        ad: "Bora neden listede?",
        giris: "Kasımdaki tek siparişi iptal edilmiş.",
        cikis: "2, Bora, 2026-09-20",
      },
      {
        ad: "Filiz neden yok?",
        giris: "30 Kasım’da teslim edilen siparişi var.",
        cikis: "Listeye girmez.",
      },
    ],
    adimlar: [
      {
        ad: "Eski sorguyu incele",
        gorev:
          "Başlangıçtaki sorguyu dene. Alt sorguyu tek başına düşün: hangi değerleri döndürüyor?",
        ipuclari: [
          "6 numaralı siparişte MusteriId boştur.",
          "Listede NULL varsa NOT IN hiçbir müşteri için kesin “yok” diyemez ve satır döndürmez.",
        ],
      },
      {
        ad: "Kasımı doğru tanımla",
        gorev:
          "Kasımda, iptal edilmemiş siparişi olanları NOT EXISTS ile dışarıda bırak.",
        ipuclari: [
          "Aralığı ayın ilk günü dahil, sonraki ayın ilk günü hariç yaz.",
          "İptal koşulu alt sorgunun içinde olmalı; dışarıya yazılırsa Bora kaybolur.",
        ],
      },
      {
        ad: "Son alışverişi ekle",
        gorev:
          "Siparişleri LEFT JOIN ile bağla ve müşterinin en son geçerli tarihini bul.",
        ipuclari: [
          "İptal koşulunu WHERE yerine ON bölümüne yaz; yoksa hiç siparişi olmayan Defne düşer.",
          "MAX(s.Tarih) ile gruplama gerekir: GROUP BY m.MusteriId, m.Ad.",
        ],
      },
      {
        ad: "Listeyi doğrula",
        gorev:
          "Her müşteri için tabloya bakıp neden listede olduğunu ya da olmadığını bir cümleyle söyle.",
        ipuclari: ["Beklenen dört ad: Defne, Bora, Can, Ekin."],
      },
    ],
    baslangic: kod(`
SELECT MusteriId, Ad
FROM IsMusteri
WHERE MusteriId NOT IN (
  SELECT MusteriId
  FROM IsSiparis
  WHERE Tarih >= '2026-11-01'
);`),
    hatalar: [
      {
        hata: "Sonuç boş geliyor",
        neden:
          "NOT IN listesinde NULL var. NOT EXISTS kullan ya da alt sorguda NULL satırları ele.",
      },
      {
        hata: "Defne listede yok",
        neden:
          "s.Durum koşulu WHERE içinde. Defne’nin sipariş sütunları NULL olduğu için koşul sağlanmaz ve satırı elenir.",
      },
      {
        hata: "Ekin listede yok",
        neden: "Üst sınır yazılmamış; 1 Aralık’taki sipariş de kasım sayılmış.",
      },
    ],
    sinirlar: [
      "30 Kasım’daki sipariş kasım sayılır, 1 Aralık’taki sayılmaz.",
      "Üye olmadan verilen siparişte müşteri numarası yoktur.",
    ],
    cozum: kod(`
SELECT m.MusteriId, m.Ad, MAX(s.Tarih) AS SonSiparis
FROM IsMusteri AS m
LEFT JOIN IsSiparis AS s
  ON s.MusteriId = m.MusteriId
  AND s.Durum <> N'İptal'
WHERE NOT EXISTS (
  SELECT 1
  FROM IsSiparis AS k
  WHERE k.MusteriId = m.MusteriId
    AND k.Durum <> N'İptal'
    AND k.Tarih >= '2026-11-01'
    AND k.Tarih < '2026-12-01'
)
GROUP BY m.MusteriId, m.Ad
ORDER BY SonSiparis, m.MusteriId;`),
    alternatif: {
      ad: "Tek birleştirme ve HAVING",
      kod: kod(`
SELECT m.MusteriId, m.Ad, MAX(s.Tarih) AS SonSiparis
FROM IsMusteri AS m
LEFT JOIN IsSiparis AS s
  ON s.MusteriId = m.MusteriId
  AND s.Durum <> N'İptal'
GROUP BY m.MusteriId, m.Ad
HAVING SUM(CASE WHEN s.Tarih >= '2026-11-01' AND s.Tarih < '2026-12-01'
                THEN 1 ELSE 0 END) = 0
ORDER BY SonSiparis, m.MusteriId;`),
      fark: "Siparişleri bir kez okur ve kasım siparişlerini grubun içinde sayar. NOT EXISTS ise soruyu cümledeki gibi sorar; okuyan daha çabuk anlar.",
    },
    sonuc: {
      sutunlar: ["MusteriId", "Ad", "SonSiparis"],
      ondalik: [],
      satirlar: [
        [4, "Defne", null],
        [2, "Bora", "2026-09-20"],
        [3, "Can", "2026-10-31"],
        [5, "Ekin", "2026-12-01"],
      ],
    },
    oz: [
      "NOT IN’in neden boş döndüğünü yöneticiye tek cümleyle anlatabilirim.",
      "Koşulu ON ile WHERE’e yazmanın farkını Defne örneğiyle açıklayabiliyorum.",
      "Kararsız kaldığım kuralı (iptaller, aralık siparişi) notuma yazdım.",
    ],
  },
  {
    id: "tsql.uygulama.is-sisen-ciro",
    ad: "Olduğundan büyük görünen ciro",
    sure: "35–50 dakika",
    senaryo:
      "Bir kitabevinin aylık raporunda ciro, kasadaki paradan fazla çıkıyor. Raporu yazan kişi ayrılmış, sorgu sana kalmış. Neden şiştiğini bulup kategori raporunu düzelteceksin.",
    is: {
      rol: "SQL veri analisti",
      yer: "Sayfa Kitabevi · Raporlama",
      kimden: "Muhasebe sorumlusu",
      ileti:
        "Raporda edebiyat cirosu 540 TL görünüyor, kasada 360 var. İki kez etiketlenen kitaplarda sorun olduğunu sanıyorum ama emin değilim. Her kategorinin adedi ve cirosu lazım. Hiç satışı olmayan kategori de 0 ile görünsün, onu soruyorlar.",
      kabul: [
        "Her satış bir kez sayılır; kitabın etiket sayısı sonucu değiştirmez.",
        "Ciro = adet × satıştaki birim fiyat. Kitabın bugünkü fiyatı kullanılmaz.",
        "Satışı olmayan kategori 0 adet ve 0 ciroyla listede kalır.",
        "Ciroya göre büyükten küçüğe, eşitse kategori adına göre sıralanır.",
      ],
      teslim:
        "Etiket tablosu her satışı etiket sayısı kadar çoğaltıyordu; raporda etikete gerek olmadığı için o birleştirmeyi kaldırdım. Fiyatı satış satırından aldım, zamdan önceki satışlar artık doğru. Edebiyat 360 TL ile kasayı tutuyor. İade kaydı bu tablolarda yok; varsa ayrıca düşülmeli.",
    },
    hedefler: [
      "Birleştirmenin satırları nasıl çoğalttığını görmek",
      "Satışı olmayan grubu 0 ile göstermek",
      "Sonucu bilinen bir toplamla karşılaştırmak",
    ],
    dersler: [
      ["tsql.t06-left-join", "LEFT JOIN"],
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
    ],
    tablolar: [
      {
        ad: "RaporKategori",
        sutunlar: [
          { ad: "KategoriId", tur: "int", anahtar: "PK" },
          { ad: "Ad", tur: "nvarchar(20)" },
        ],
        satirlar: [
          [1, "Çocuk"],
          [2, "Edebiyat"],
          [3, "Harita"],
        ],
      },
      {
        ad: "RaporKitap",
        sutunlar: [
          { ad: "KitapId", tur: "int", anahtar: "PK" },
          { ad: "KategoriId", tur: "int" },
          { ad: "Fiyat", tur: "int" },
        ],
        satirlar: [
          [10, 2, 100],
          [11, 2, 60],
          [12, 1, 50],
          [13, 3, 200],
        ],
      },
      {
        ad: "RaporSatis",
        sutunlar: [
          { ad: "SatisId", tur: "int", anahtar: "PK" },
          { ad: "KitapId", tur: "int" },
          { ad: "Adet", tur: "int" },
          { ad: "BirimFiyat", tur: "int" },
        ],
        satirlar: [
          [1, 10, 2, 90],
          [2, 11, 3, 60],
          [3, 12, 4, 50],
        ],
      },
      {
        ad: "RaporEtiket",
        sutunlar: [
          { ad: "KitapId", tur: "int" },
          { ad: "Etiket", tur: "nvarchar(20)" },
        ],
        satirlar: [
          [10, "yeni"],
          [10, "ödüllü"],
          [11, "cep"],
          [12, "resimli"],
        ],
      },
    ],
    ornekler: [
      {
        ad: "Edebiyat neden 360?",
        giris: "2 × 90 ve 3 × 60",
        cikis: "Edebiyat, 5 adet, 360 TL",
      },
      {
        ad: "Harita neden listede?",
        giris: "Kitabı var, satışı yok.",
        cikis: "Harita, 0 adet, 0 TL",
      },
    ],
    adimlar: [
      {
        ad: "Satırları say",
        gorev:
          "Eski sorgunun GROUP BY'dan önceki satırlarını düşün: 1 numaralı satış kaç satırda görünüyor?",
        ipuclari: [
          "10 numaralı kitabın iki etiketi var; satışı da iki satır olur.",
          "180 TL iki kez toplanınca 360 yerine 540 çıkar.",
        ],
      },
      {
        ad: "Gereksiz birleştirmeyi kaldır",
        gorev: "Rapora katkısı olmayan tabloyu sorgudan çıkar.",
        ipuclari: ["Etiket ne seçiliyor ne de koşulda kullanılıyor."],
      },
      {
        ad: "Satışsız kategoriyi koru",
        gorev:
          "Kategoriden başlayıp kitap ve satışa LEFT JOIN ile bağlan. Boş toplamı 0 yap.",
        ipuclari: [
          "SUM, toplanacak değer yoksa NULL verir.",
          "COALESCE(SUM(...), 0)",
        ],
      },
      {
        ad: "Kasayla karşılaştır",
        gorev:
          "Bütün ciroyu satış tablosundan tek başına topla ve raporun toplamıyla karşılaştır.",
        ipuclari: ["180 + 180 + 200 = 560. Raporun toplamı da 560 olmalı."],
      },
    ],
    baslangic: kod(`
SELECT k.Ad, SUM(s.Adet) AS Adet, SUM(s.Adet * s.BirimFiyat) AS Ciro
FROM RaporKategori AS k
JOIN RaporKitap AS t ON t.KategoriId = k.KategoriId
JOIN RaporSatis AS s ON s.KitapId = t.KitapId
JOIN RaporEtiket AS e ON e.KitapId = t.KitapId
GROUP BY k.Ad
ORDER BY Ciro DESC;`),
    hatalar: [
      {
        hata: "Çoğalmayı DISTINCT ile gizlemek",
        neden:
          "SUM(DISTINCT ...) iki ayrı satışın tutarı eşitse birini atar. Burada 180 ve 180 eşittir; edebiyat 180 çıkar.",
      },
      {
        hata: "Harita kayboluyor",
        neden:
          "Birleştirmelerden biri JOIN kalmış. Kategoriden satışa giden bütün yol LEFT JOIN olmalı.",
      },
      {
        hata: "Ciro kitabın bugünkü fiyatıyla hesaplanıyor",
        neden:
          "10 numaralı kitap 90 TL'den satılmış, sonra 100 TL olmuş. Satış anındaki fiyat satış satırındadır.",
      },
    ],
    sinirlar: [
      "İki satışın tutarı eşit olabilir.",
      "Etiketi olmayan kitap raporda kalmalıdır.",
    ],
    cozum: kod(`
SELECT k.Ad,
       COALESCE(SUM(s.Adet), 0) AS Adet,
       COALESCE(SUM(s.Adet * s.BirimFiyat), 0) AS Ciro
FROM RaporKategori AS k
LEFT JOIN RaporKitap AS t ON t.KategoriId = k.KategoriId
LEFT JOIN RaporSatis AS s ON s.KitapId = t.KitapId
GROUP BY k.KategoriId, k.Ad
ORDER BY Ciro DESC, k.Ad;`),
    alternatif: {
      ad: "Önce satışı toplamak",
      kod: kod(`
WITH Toplam AS (
  SELECT t.KategoriId,
         SUM(s.Adet) AS Adet,
         SUM(s.Adet * s.BirimFiyat) AS Ciro
  FROM RaporSatis AS s
  JOIN RaporKitap AS t ON t.KitapId = s.KitapId
  GROUP BY t.KategoriId
)
SELECT k.Ad, COALESCE(x.Adet, 0) AS Adet, COALESCE(x.Ciro, 0) AS Ciro
FROM RaporKategori AS k
LEFT JOIN Toplam AS x ON x.KategoriId = k.KategoriId
ORDER BY Ciro DESC, k.Ad;`),
      fark: "Satışlar önce tek satıra iner; sonradan başka tablo eklense de toplam çoğalmaz. Tek birleştirme yeterliyse ilk yazım daha kısadır.",
    },
    sonuc: {
      sutunlar: ["Ad", "Adet", "Ciro"],
      ondalik: [],
      satirlar: [
        ["Edebiyat", 5, 360],
        ["Çocuk", 4, 200],
        ["Harita", 0, 0],
      ],
    },
    oz: [
      "Bir satışın eski sorguda kaç satır olduğunu gösterebiliyorum.",
      "Raporun toplamını satış tablosuyla karşılaştırdım.",
      "DISTINCT ile düzeltmenin neden yanlış olduğunu örnekle anlatabilirim.",
    ],
  },
  {
    id: "tsql.uygulama.is-tek-etkin-kart",
    ad: "Eklenemeyen benzersizlik kuralı",
    sure: "30–40 dakika",
    senaryo:
      "Bir spor salonu, her üyenin en çok bir etkin kartı olmasını veritabanı kuralıyla güvenceye almak istiyor. Kural eklenmeden önce ona uymayan eski kayıtları bulacaksın.",
    is: {
      rol: "Veritabanı geliştiricisi",
      yer: "Tepe Spor · Veritabanı ekibi",
      kimden: "Yazılım yöneticisi",
      ileti:
        "Benzersiz dizini eklemeye çalıştık, “duplicate key” hatası aldık. Birden çok etkin kartı olan üyeleri ver. Her biri için kaç etkin kartı olduğunu ve hangisinin kalacağını da görelim: en son verilen kart kalacak. Eski, kapatılmış kartlar sorun değil.",
      kabul: [
        "Yalnız birden çok etkin kartı olan üyeler listelenir.",
        "Kapalı kartlar sayılmaz.",
        "Kalacak kart, etkin kartların en büyük numaralısıdır.",
        "Etkin kart sayısına göre büyükten küçüğe, eşitse üye numarasına göre sıralanır.",
      ],
      teslim:
        "İki üyenin birden çok etkin kartı var; liste hangi kartın kalacağını da gösteriyor. Kapalı kartları saymadım. Hiçbir satırı değiştirmedim. Fazla kartlar kapatıldıktan sonra yalnız etkin satırları kapsayan süzülmüş benzersiz dizin eklenebilir; iki işlem arasında yeni kart verilmemesi gerekir.",
    },
    hedefler: [
      "Kural eklemeden önce kurala uymayan veriyi bulmak",
      "WHERE ile HAVING'in sırasını doğru kullanmak",
      "Grubun içinden tutulacak satırı seçmek",
    ],
    dersler: [
      ["tsql.t05-having", "HAVING"],
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t10-check-unique-ve-default", "CHECK, UNIQUE ve DEFAULT"],
    ],
    tablolar: [
      {
        ad: "SalonKart",
        sutunlar: [
          { ad: "KartNo", tur: "int", anahtar: "PK" },
          { ad: "UyeNo", tur: "int" },
          { ad: "Durum", tur: "nvarchar(10)" },
        ],
        satirlar: [
          [101, 7, "kapalı"],
          [102, 7, "etkin"],
          [103, 9, "etkin"],
          [104, 9, "etkin"],
          [105, 12, "etkin"],
          [106, 9, "etkin"],
          [107, 9, "kapalı"],
          [108, 15, "etkin"],
          [109, 15, "etkin"],
        ],
      },
    ],
    ornekler: [
      {
        ad: "7 numaralı üye neden yok?",
        giris: "Bir kapalı, bir etkin kartı var.",
        cikis: "Kurala uyuyor; listede görünmez.",
      },
      {
        ad: "9 numaralı üyede hangi kart kalır?",
        giris: "Etkin: 103, 104, 106. Kapalı: 107.",
        cikis: "3 etkin kart, kalacak kart 106",
      },
    ],
    adimlar: [
      {
        ad: "Kuralı cümleyle yaz",
        gorev:
          "Dizinin hangi satırlara ve hangi sütuna bakacağını tek cümleyle yaz.",
        ipuclari: [
          "Durumu etkin olan satırlarda UyeNo tekrar edemez.",
          "SQL Server'da bu, WHERE koşullu benzersiz dizindir: CREATE UNIQUE INDEX ... WHERE Durum = N'etkin'.",
        ],
      },
      {
        ad: "Uymayanları bul",
        gorev:
          "Önce etkin satırları süz, sonra üyeye göre grupla ve birden çok satırı olan grupları bırak.",
        ipuclari: [
          "WHERE gruplamadan önce, HAVING gruplamadan sonra çalışır.",
          "HAVING COUNT(*) > 1",
        ],
      },
      {
        ad: "Kalacak kartı ekle",
        gorev: "Her grubun en son verilen kartını göster ve listeyi sırala.",
        ipuclari: ["Kart numarası arttığı için MAX(KartNo) en yeni karttır."],
      },
    ],
    baslangic: kod(`
SELECT UyeNo, COUNT(*) AS EtkinKart, MAX(KartNo) AS KalacakKart
FROM SalonKart
GROUP BY UyeNo
HAVING COUNT(*) > 1
ORDER BY UyeNo;`),
    hatalar: [
      {
        hata: "7 numaralı üye de listede",
        neden:
          "Kapalı kart da sayılmış. Durum koşulu WHERE'de, yani gruplamadan önce olmalı.",
      },
      {
        hata: "9 numaralı üyede kalacak kart 107 görünüyor",
        neden:
          "MAX kapalı karta da bakmış. Süzme yapılınca en büyük etkin kart 106 çıkar.",
      },
      {
        hata: "Kuralı UNIQUE (UyeNo, Durum) ile eklemek",
        neden:
          "Bu kural ikinci kapalı kartı da yasaklar. Üyenin yıllar içinde birden çok kapalı kartı olabilir.",
      },
    ],
    sinirlar: [
      "Üyenin yalnız kapalı kartları olabilir.",
      "En yeni kart kapalı olabilir.",
    ],
    cozum: kod(`
SELECT UyeNo, COUNT(*) AS EtkinKart, MAX(KartNo) AS KalacakKart
FROM SalonKart
WHERE Durum = N'etkin'
GROUP BY UyeNo
HAVING COUNT(*) > 1
ORDER BY EtkinKart DESC, UyeNo;`),
    alternatif: {
      ad: "Kartları numaralandırmak",
      kod: kod(`
WITH Sirali AS (
  SELECT UyeNo, KartNo,
         ROW_NUMBER() OVER (PARTITION BY UyeNo ORDER BY KartNo DESC) AS Sira,
         COUNT(*) OVER (PARTITION BY UyeNo) AS EtkinKart
  FROM SalonKart
  WHERE Durum = N'etkin'
)
SELECT UyeNo, EtkinKart, KartNo AS KalacakKart
FROM Sirali
WHERE Sira = 1 AND EtkinKart > 1
ORDER BY EtkinKart DESC, UyeNo;`),
      fark: "Her kart ayrı satırda kaldığı için aynı sorgudan kapatılacak kartlar da alınabilir: Sira > 1. Yalnız özet gerekiyorsa gruplama daha kısadır.",
    },
    sonuc: {
      sutunlar: ["UyeNo", "EtkinKart", "KalacakKart"],
      ondalik: [],
      satirlar: [
        [9, 3, 106],
        [15, 2, 109],
      ],
    },
    oz: [
      "Koşulun neden HAVING değil WHERE içinde olduğunu açıklayabiliyorum.",
      "Veriyi değiştirmeden önce listeyi onaya sunarım.",
      "UNIQUE (UyeNo, Durum) kuralının neden yanlış olduğunu biliyorum.",
    ],
  },
  {
    id: "tsql.uygulama.is-kayip-tedarikci",
    ad: "Yabancı anahtar neden eklenemiyor?",
    sure: "30–40 dakika",
    senaryo:
      "Yıllarca kuralsız kullanılan ürün tablosunda, silinmiş tedarikçilere bağlı ürünler kalmış. Yabancı anahtar eklenebilsin diye düzeltilecek kayıtları çıkaracaksın.",
    is: {
      rol: "Veritabanı geliştiricisi",
      yer: "Koru Yapı Market · Veri ekibi",
      kimden: "Takım lideri",
      ileti:
        "ALTER TABLE yabancı anahtarda takıldı. Var olmayan tedarikçi numaralarını, her birine kaç ürün bağlı olduğunu ve en küçük ürün numarasını istiyorum. Tedarikçisi hiç girilmemiş ürünlere dokunma; onlar kendi ürettiklerimiz, boş kalacak.",
      kabul: [
        "Yalnız tedarikçi tablosunda bulunmayan numaralar listelenir.",
        "Tedarikçisi NULL olan ürünler listeye girmez.",
        "Her numara bir satırdır: numara, ürün sayısı, en küçük ürün numarası.",
        "Tedarikçi numarasına göre sıralanır.",
      ],
      teslim:
        "Tabloda bulunmayan iki tedarikçi numarası var: 40'a iki, 55'e bir ürün bağlı. Tedarikçisi boş ürünler yabancı anahtarı engellemiyor, onları listelemedim. Hiçbir kaydı değiştirmedim. Bu ürünler için doğru tedarikçiyi satın alma ekibi söylemeli; bilinmiyorsa numara NULL yapılabilir.",
    },
    hedefler: [
      "Başka tabloda karşılığı olmayan kayıtları bulmak",
      "Yabancı anahtarın NULL ile nasıl davrandığını bilmek",
      "NOT EXISTS ile LEFT JOIN yolunu karşılaştırmak",
    ],
    dersler: [
      ["tsql.t07-exists-ve-not-exists", "EXISTS ve NOT EXISTS"],
      ["tsql.t06-left-join", "LEFT JOIN"],
      ["tsql.t05-group-by", "GROUP BY"],
    ],
    tablolar: [
      {
        ad: "YapiTedarikci",
        sutunlar: [
          { ad: "TedarikciId", tur: "int", anahtar: "PK" },
          { ad: "Ad", tur: "nvarchar(20)" },
        ],
        satirlar: [
          [10, "Demir Çivi"],
          [20, "Boya Dünyası"],
          [30, "Ahşap İşleri"],
        ],
      },
      {
        ad: "YapiUrun",
        sutunlar: [
          { ad: "UrunId", tur: "int", anahtar: "PK" },
          { ad: "Ad", tur: "nvarchar(20)" },
          { ad: "TedarikciId", tur: "int", bos: true },
        ],
        satirlar: [
          [1, "Çivi", 10],
          [2, "Fırça", 40],
          [3, "Hazır harç", null],
          [4, "Astar", 20],
          [5, "Zımpara", 55],
          [6, "Rulo", 40],
          [7, "Alçı", null],
        ],
      },
    ],
    ornekler: [
      {
        ad: "40 numaraya bağlı ürünler",
        giris: "2 ve 6 numaralı ürünler",
        cikis: "40, 2 ürün, en küçüğü 2",
      },
      {
        ad: "Hazır harç neden yok?",
        giris: "TedarikciId = NULL",
        cikis: "Yabancı anahtar NULL değeri denetlemez.",
      },
    ],
    adimlar: [
      {
        ad: "Engeli tanımla",
        gorev:
          "Bir ürün satırının yabancı anahtarı ne zaman bozduğunu cümleyle yaz.",
        ipuclari: [
          "Numara dolu olacak ve tedarikçi tablosunda bulunmayacak. İkisi birlikte gerekir.",
        ],
      },
      {
        ad: "Karşılıksız satırları bul",
        gorev: "Tedarikçisi bulunamayan ürünleri tek tek listele.",
        ipuclari: [
          "LEFT JOIN sonrası karşı taraf NULL ise eşleşme yoktur.",
          "Bu koşul, numarası zaten NULL olan ürünü de getirir; onu ayrıca ele.",
        ],
      },
      {
        ad: "Özetle",
        gorev: "Aynı numaraya bağlı ürünleri tek satırda topla.",
        ipuclari: ["COUNT(*) ürün sayısını, MIN(UrunId) ilk ürünü verir."],
      },
    ],
    baslangic: kod(`
SELECT u.TedarikciId, COUNT(*) AS UrunSayisi, MIN(u.UrunId) AS IlkUrun
FROM YapiUrun AS u
LEFT JOIN YapiTedarikci AS t ON t.TedarikciId = u.TedarikciId
WHERE t.TedarikciId IS NULL
GROUP BY u.TedarikciId
ORDER BY u.TedarikciId;`),
    hatalar: [
      {
        hata: "Listede NULL numaralı bir satır var",
        neden:
          "NULL hiçbir tedarikçiyle eşleşmez, bu yüzden karşılıksız sayılmış. u.TedarikciId IS NOT NULL koşulu gerekir.",
      },
      {
        hata: "Koşul ON içine yazılınca bütün ürünler geliyor",
        neden:
          "LEFT JOIN'de ON yalnız eşleşmeyi belirler, soldaki satırı elemez. Eleme WHERE içinde yapılır.",
      },
      {
        hata: "Kuralı WITH NOCHECK ile zorla eklemek",
        neden:
          "Eski satırlar denetlenmeden kalır ve SQL Server kurala güvenilmez (is_not_trusted) der. Sorun gizlenmiş olur.",
      },
    ],
    sinirlar: [
      "Bir ürünün tedarikçisi hiç girilmemiş olabilir.",
      "Hiç ürünü olmayan tedarikçi sorun değildir.",
    ],
    cozum: kod(`
SELECT u.TedarikciId, COUNT(*) AS UrunSayisi, MIN(u.UrunId) AS IlkUrun
FROM YapiUrun AS u
WHERE u.TedarikciId IS NOT NULL
  AND NOT EXISTS (
    SELECT 1
    FROM YapiTedarikci AS t
    WHERE t.TedarikciId = u.TedarikciId
  )
GROUP BY u.TedarikciId
ORDER BY u.TedarikciId;`),
    alternatif: {
      ad: "LEFT JOIN ile",
      kod: kod(`
SELECT u.TedarikciId, COUNT(*) AS UrunSayisi, MIN(u.UrunId) AS IlkUrun
FROM YapiUrun AS u
LEFT JOIN YapiTedarikci AS t ON t.TedarikciId = u.TedarikciId
WHERE t.TedarikciId IS NULL
  AND u.TedarikciId IS NOT NULL
GROUP BY u.TedarikciId
ORDER BY u.TedarikciId;`),
      fark: "Sonuç aynıdır. NOT EXISTS amacı doğrudan söyler; LEFT JOIN eşleşen ve eşleşmeyen satırları birlikte görmek istediğinde daha kullanışlıdır.",
    },
    sonuc: {
      sutunlar: ["TedarikciId", "UrunSayisi", "IlkUrun"],
      ondalik: [],
      satirlar: [
        [40, 2, 2],
        [55, 1, 5],
      ],
    },
    oz: [
      "Yabancı anahtarın NULL değere neden izin verdiğini biliyorum.",
      "İki numaranın ürünlerini tabloda gözle de saydım.",
      "Kararı veri sahibine bıraktığım kısmı notuma yazdım.",
    ],
  },
];
