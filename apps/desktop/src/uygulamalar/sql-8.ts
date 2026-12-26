/** SQL uygulamalı çalışmaları, sekizinci bölüm (0.9.4): birleştirmeye geçmeden, tek tabloyla. SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const KITAP: Tablo[] = [
  {
    ad: "RafKitap",
    sutunlar: [
      { ad: "KitapId", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(40)" },
      { ad: "Konu", tur: "nvarchar(40)", bos: true },
      { ad: "Fiyat", tur: "int" },
      { ad: "Stok", tur: "int" },
    ],
    satirlar: [
      [1, "Deniz Feneri", "roman", 180, 4],
      [2, "Kıyıda Bir Gün", "deniz canlıları", 220, 2],
      [3, "Deniz Haritaları", "atlas", 540, 1],
      [4, "Derin Deniz", null, 150, 0],
      [5, "Dağ Yolu", "gezi", 160, 6],
      [6, "Yelken", "deniz sporları", 310, 3],
      [7, "Sessiz Deniz", null, 200, 5],
    ],
  },
];

const BILET: Tablo[] = [
  {
    ad: "SinemaBilet",
    sutunlar: [
      { ad: "BiletId", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(20)" },
      { ad: "Yas", tur: "int", bos: true },
      { ad: "TamFiyat", tur: "int" },
    ],
    satirlar: [
      [1, "Ada", 5, 240],
      [2, "Bora", 7, 240],
      [3, "Can", 17, 240],
      [4, "Defne", 18, 240],
      [5, "Ekin", null, 240],
      [6, "Feride", 65, 300],
    ],
  },
];

const SALON: Tablo[] = [
  {
    ad: "SalonGiris",
    sutunlar: [
      { ad: "GirisId", tur: "int", anahtar: "PK" },
      { ad: "Saat", tur: "int" },
      { ad: "UyeNo", tur: "int", bos: true },
      { ad: "SureDk", tur: "int", bos: true },
    ],
    satirlar: [
      [1, 9, 11, 60],
      [2, 9, 12, 45],
      [3, 18, 11, 70],
      [4, 18, 13, 50],
      [5, 18, null, 40],
      [6, 18, 13, null],
      [7, 19, 14, 90],
      [8, 19, 15, 55],
      [9, 19, 16, 60],
      [10, 21, 12, 30],
    ],
  },
];

export const SQL_8: Uygulama[] = [
  {
    id: "tsql.uygulama.kitapci",
    ad: "Kitapçı: “denizle ilgili bir şey”",
    sure: "15–25 dakika",
    senaryo:
      "Müşteri denizle ilgili, en çok 250 liralık bir kitap arıyor. “deniz” sözcüğü kitabın adında ya da konusunda geçebilir. Rafta gerçekten bulunan kitapları ucuzdan pahalıya listele.",
    hedefler: [
      "Metnin içinde geçen sözcüğü aramak",
      "AND ile OR’u ayraçla doğru gruplamak",
      "NULL konulu kitabın sonuca etkisini görmek",
    ],
    dersler: [
      ["tsql.t02-and-or-not", "AND, OR ve NOT"],
      ["tsql.t02-like", "LIKE ile metin arama"],
      ["tsql.t03-order-by", "ORDER BY ile sıralama"],
    ],
    ornekler: [
      {
        ad: "Yedi kitaplık raf",
        giris: "Derin Deniz’in stoğu 0, Deniz Haritaları 540 lira",
        cikis: "Deniz Feneri 180, Sessiz Deniz 200, Kıyıda Bir Gün 220",
      },
    ],
    adimlar: [
      {
        ad: "Adında arama",
        gorev: "Adında “deniz” geçen kitapları getir.",
        ipuclari: ["% işareti, yerine her uzunlukta metin gelebilir demektir."],
      },
      {
        ad: "Konuyu ekle",
        gorev: "Konusunda geçenleri de al.",
        ipuclari: ["İki LIKE koşulunu OR ile bağla."],
      },
      {
        ad: "Fiyat ve stoku ekle",
        gorev: "En çok 250 lira ve stokta olanlarla sınırla.",
        ipuclari: [
          "AND, OR’dan önce değerlendirilir.",
          "OR’lu iki koşulu ayraç içine al.",
        ],
      },
      {
        ad: "Sırala",
        gorev: "Ucuzdan pahalıya diz.",
        ipuclari: ["ORDER BY Fiyat"],
      },
    ],
    baslangic: kod(`
SELECT Ad, Konu, Fiyat, Stok
FROM RafKitap;`),
    hatalar: [
      {
        hata: "OR’lu koşulları ayraçsız yazmak",
        neden:
          "Fiyat ve stok yalnız ikinci LIKE’a bağlanır. Adında “Deniz” geçen 540 liralık ve stoğu bitmiş kitaplar da listeye girer.",
      },
      {
        hata: "LIKE 'deniz' yazmak",
        neden:
          "% olmadan bütün metnin “deniz” olması beklenir. Hiçbir kitap bulunmaz.",
      },
      {
        hata: "Konusu boş kitabın hiç bulunamayacağını sanmak",
        neden:
          "NULL LIKE … sonucu bilinmez olur, ama OR’un öteki yanı doğruysa satır yine gelir. Sessiz Deniz bu yüzden listededir.",
      },
    ],
    sinirlar: [
      "Fiyatı tam 250 olan kitap da uygundur.",
      "Büyük–küçük harf ayrımı veritabanının harmanlama ayarına bağlıdır. Ayrım yapan bir ayarda “Deniz” ile “deniz” ayrı aranmalıdır.",
      "'%deniz%' araması “Denizli” sözcüğünü de bulur.",
    ],
    cozum: kod(`
SELECT Ad, Fiyat
FROM RafKitap
WHERE (Ad LIKE N'%deniz%' OR Konu LIKE N'%deniz%')
  AND Fiyat <= 250
  AND Stok > 0
ORDER BY Fiyat;`),
    alternatif: {
      ad: "İstenmeyenleri NOT ile dışarıda bırakmak",
      kod: kod(`
SELECT Ad, Fiyat
FROM RafKitap
WHERE NOT (Fiyat > 250 OR Stok = 0)
  AND (Ad LIKE N'%deniz%' OR Konu LIKE N'%deniz%')
ORDER BY Fiyat;`),
      fark: "“Pahalı ya da tükenmiş olanları istemiyorum” cümlesinin karşılığıdır. İki yazım, Fiyat ile Stok NULL olmadığı sürece aynı satırları verir. Olumlu koşulları okumak çoğu zaman daha kolaydır.",
    },
    oz: [
      "Ayraçları silip hangi iki kitabın fazladan geldiğini gördüm.",
      "Kıyıda Bir Gün’ün neden listede olduğunu açıklayabiliyorum.",
      "Aynı sorguyu başka bir sözcükle denedim.",
    ],
    tablolar: KITAP,
    sonuc: {
      sutunlar: ["Ad", "Fiyat"],
      ondalik: [],
      satirlar: [
        ["Deniz Feneri", 180],
        ["Sessiz Deniz", 200],
        ["Kıyıda Bir Gün", 220],
      ],
    },
  },
  {
    id: "tsql.uygulama.sinema-bileti",
    ad: "Sinema: yaşa göre bilet fiyatı",
    sure: "15–25 dakika",
    senaryo:
      "Sinemada 7 yaşından küçükler ücretsiz girer; 18 yaşından küçükler ile 65 ve üstü yarım öder. Yaşı sorulmamış müşteri tam öder. Her bilet için ödenecek tutarı ve uygulanan tarifenin adını göster.",
    hedefler: [
      "Koşula göre değişen bir sütun hesaplamak",
      "CASE satırlarını doğru sıraya koymak",
      "Bilinmeyen yaşın hangi kola düştüğünü bilmek",
    ],
    dersler: [
      ["tsql.t01-hesap-ve-takma-ad", "Hesaplanan sütun ve takma ad"],
      ["tsql.t02-is-null", "IS NULL ve IS NOT NULL"],
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
    ],
    ornekler: [
      {
        ad: "Altı bilet",
        giris: "Yaşlar: 5, 7, 17, 18, NULL, 65",
        cikis: "Ada 0, Bora 120, Can 120, Defne 240, Ekin 240, Feride 150",
      },
    ],
    adimlar: [
      {
        ad: "Kuralı sırala",
        gorev:
          "Üç kuralı alt alta yaz. 5 yaşındaki çocuk kaç kurala uyuyor? Hangisi önce sorulmalı?",
        ipuclari: ["5 hem 7’den hem 18’den küçüktür. Dar kural önce gelir."],
      },
      {
        ad: "Tutarı hesapla",
        gorev: "CASE ile Odenecek sütununu üret.",
        ipuclari: [
          "WHEN Yas < 7 THEN 0",
          "WHEN Yas < 18 OR Yas >= 65 THEN TamFiyat / 2",
        ],
      },
      {
        ad: "Tarifeyi adlandır",
        gorev: "Aynı koşullarla Ücretsiz, İndirimli ve Tam yaz.",
        ipuclari: ["İki CASE’in koşulları aynı sırada olmalı."],
      },
    ],
    baslangic: kod(`
SELECT Ad, Yas, TamFiyat
FROM SinemaBilet
ORDER BY BiletId;`),
    hatalar: [
      {
        hata: "Yas < 18 koşulunu en üste yazmak",
        neden:
          "CASE ilk doğru koşulda durur. 5 yaşındaki çocuk yarım öder; Yas < 7 satırına hiç gelinmez.",
      },
      {
        hata: "ELSE yazmamak",
        neden:
          "Hiçbir koşula uymayan satırda sonuç NULL olur. Defne ile Ekin’in ödeyeceği tutar boş görünür.",
      },
      {
        hata: "COALESCE(Yas, 0) ile boşluğu doldurmak",
        neden:
          "Yaşı bilinmeyen müşteri 0 yaşında sayılır ve ücretsiz girer. Boş değerin anlamına kural karar verir.",
      },
    ],
    sinirlar: [
      "7 yaş indirimli, 18 yaş tam, 65 yaş indirimlidir.",
      "Tam fiyat tek sayıysa int bölmesi kesri atar. Kuruş gerekiyorsa decimal kullan.",
    ],
    cozum: kod(`
SELECT Ad,
       CASE
         WHEN Yas < 7 THEN N'Ücretsiz'
         WHEN Yas < 18 OR Yas >= 65 THEN N'İndirimli'
         ELSE N'Tam'
       END AS Tarife,
       CASE
         WHEN Yas < 7 THEN 0
         WHEN Yas < 18 OR Yas >= 65 THEN TamFiyat / 2
         ELSE TamFiyat
       END AS Odenecek
FROM SinemaBilet
ORDER BY BiletId;`),
    alternatif: {
      ad: "Koşulları sıradan bağımsız yazmak",
      kod: kod(`
SELECT Ad,
       CASE
         WHEN Yas >= 65 OR (Yas >= 7 AND Yas < 18) THEN N'İndirimli'
         WHEN Yas >= 18 OR Yas IS NULL THEN N'Tam'
         ELSE N'Ücretsiz'
       END AS Tarife,
       TamFiyat * CASE
         WHEN Yas >= 65 OR (Yas >= 7 AND Yas < 18) THEN 50
         WHEN Yas >= 18 OR Yas IS NULL THEN 100
         ELSE 0
       END / 100 AS Odenecek
FROM SinemaBilet
ORDER BY BiletId;`),
      fark: "Çocuk aralığı iki sınırıyla açıkça yazılır ve boş yaş ayrıca belirtilir. CASE fiyatı değil yüzdeyi üretir; %50 yerine %60 istenirse tek sayı değişir. İlk çözüm daha kısadır, ama satırların sırası bozulursa sonuç da bozulur.",
    },
    oz: [
      "Koşulların sırasını değiştirip Ada’nın tutarının değiştiğini gördüm.",
      "Ekin’in neden tam ödediğini açıklayabiliyorum.",
      "7, 18 ve 65 yaşlarını ayrı ayrı denetledim.",
    ],
    tablolar: BILET,
    sonuc: {
      sutunlar: ["Ad", "Tarife", "Odenecek"],
      ondalik: [],
      satirlar: [
        ["Ada", "Ücretsiz", 0],
        ["Bora", "İndirimli", 120],
        ["Can", "İndirimli", 120],
        ["Defne", "Tam", 240],
        ["Ekin", "Tam", 240],
        ["Feride", "İndirimli", 150],
      ],
    },
  },
  {
    id: "tsql.uygulama.spor-salonu",
    ad: "Spor salonu: hangi saat kalabalık?",
    sure: "20–30 dakika",
    senaryo:
      "Salon yönetimi, en az üç giriş yapılan saatlere ek görevli koyacak. Her yoğun saat için giriş sayısını, kaç farklı üyenin geldiğini ve ortalama kalış süresini göster. Günlük biletle girenin üye numarası, çıkışı okutulmayanın süresi yoktur.",
    hedefler: [
      "Satırları saate göre gruplamak",
      "COUNT’un üç yazımını ayırt etmek",
      "Grupları HAVING ile süzmek",
    ],
    dersler: [
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t05-having", "HAVING"],
      ["tsql.t05-ozet-fonksiyonlarinda-null", "Özet fonksiyonlarında NULL"],
    ],
    ornekler: [
      {
        ad: "On giriş",
        giris: "Saat 9: 2 giriş, 18: 4, 19: 3, 21: 1",
        cikis:
          "Saat 18: 4 giriş, 2 farklı üye, 53.33 dk. Saat 19: 3 giriş, 3 farklı üye, 68.33 dk",
      },
    ],
    adimlar: [
      {
        ad: "Saatleri say",
        gorev: "Her saatteki giriş sayısını bul.",
        ipuclari: ["GROUP BY Saat ve COUNT(*)"],
      },
      {
        ad: "Yoğun olanları seç",
        gorev: "En az üç giriş olan saatleri bırak.",
        ipuclari: ["Grubun sayısı WHERE’de henüz bilinmez; HAVING kullan."],
      },
      {
        ad: "Farklı üyeleri say",
        gorev: "Saat 18’de 13 numaralı üye iki kez girmiş. Onu bir kez say.",
        ipuclari: ["COUNT(DISTINCT UyeNo), NULL numarayı saymaz."],
      },
      {
        ad: "Ortalamayı ekle",
        gorev: "Ortalama süreyi iki ondalıkla göster.",
        ipuclari: [
          "SureDk int olduğu için önce 1.0 ile çarp.",
          "Saat 18: (70 + 50 + 40) / 3 = 53.33. Süresi olmayan giriş bölene girmez.",
        ],
      },
    ],
    baslangic: kod(`
SELECT Saat, UyeNo, SureDk
FROM SalonGiris
ORDER BY Saat;`),
    hatalar: [
      {
        hata: "WHERE COUNT(*) >= 3 yazmak",
        neden:
          "WHERE gruplamadan önce tek tek satırlara bakar; sayım o anda yoktur ve hata alırsın.",
      },
      {
        hata: "Giriş sayısı için COUNT(UyeNo) kullanmak",
        neden: "Günlük biletle giren sayılmaz. Saat 18 için 4 yerine 3 çıkar.",
      },
      {
        hata: "Boş süreleri 0 saymak",
        neden:
          "Saat 18’in ortalaması 53.33’ten 40’a düşer. Çıkışı okutulmayan kişi 0 dakika kalmış değildir.",
      },
    ],
    sinirlar: [
      "Günlük biletliler kaç kişi olursa olsun farklı üye sayısına girmez.",
      "Bir saatteki bütün süreler boşsa ortalama NULL olur.",
      "Bu tablo tek güne aittir. Birden çok günde önce güne göre ayırmak gerekir.",
    ],
    cozum: kod(`
SELECT Saat,
       COUNT(*) AS Giris,
       COUNT(DISTINCT UyeNo) AS FarkliUye,
       CAST(AVG(SureDk * 1.0) AS decimal(5,2)) AS OrtDk
FROM SalonGiris
GROUP BY Saat
HAVING COUNT(*) >= 3
ORDER BY Saat;`),
    alternatif: {
      ad: "Ortalamayı toplam ve sayıdan bulmak",
      kod: kod(`
SELECT Saat,
       COUNT(*) AS Giris,
       COUNT(DISTINCT UyeNo) AS FarkliUye,
       CAST(SUM(SureDk) * 1.0 / COUNT(SureDk) AS decimal(5,2)) AS OrtDk
FROM SalonGiris
GROUP BY Saat
HAVING COUNT(*) > 2
ORDER BY Saat;`),
      fark: "AVG’nin ne yaptığını açıkça gösterir: dolu değerlerin toplamı, dolu değerlerin sayısına bölünür. Bir saatte hiç süre yoksa COUNT(SureDk) 0 olur ve sorgu bölme hatası verir; AVG ise NULL döndürür.",
    },
    oz: [
      "COUNT(*), COUNT(UyeNo) ve COUNT(DISTINCT UyeNo) sonuçlarını saat 18 için elle buldum.",
      "WHERE ile HAVING’in hangi sırada çalıştığını biliyorum.",
      "Eşiği 2 yapınca hangi saatin eklendiğini gördüm.",
    ],
    tablolar: SALON,
    sonuc: {
      sutunlar: ["Saat", "Giris", "FarkliUye", "OrtDk"],
      ondalik: ["OrtDk"],
      satirlar: [
        [18, 4, 2, 53.33],
        [19, 3, 3, 68.33],
      ],
    },
  },
];
