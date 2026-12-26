/** SQL uygulamalı çalışmaları, altıncı bölüm (0.9.4): metin, kendiyle birleştirme, küme işlemleri ve sayfalama. SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const REHBER: Tablo[] = [
  {
    ad: "Rehber",
    sutunlar: [
      { ad: "KisiId", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(30)" },
      { ad: "Eposta", tur: "varchar(60)", bos: true },
    ],
    satirlar: [
      [1, "Ece", "ece@okul.example"],
      [2, "Can", " Can@OKUL.example"],
      [3, "Naz", "naz@posta.example"],
      [4, "Ada", "ada.posta.example"],
      [5, "Efe", null],
      [6, "Sel", "sel@okul.example"],
      [7, "Tan", "TAN@posta.example "],
    ],
  },
];

const EKIP: Tablo[] = [
  {
    ad: "Ekip",
    sutunlar: [
      { ad: "KisiId", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(30)" },
      { ad: "UstId", tur: "int", bos: true },
    ],
    satirlar: [
      [1, "Nil", null],
      [2, "Ozan", 1],
      [3, "Pelin", 1],
      [4, "Rıza", 2],
      [5, "Sude", 2],
      [6, "Tan", 3],
      [7, "Umut", 2],
    ],
  },
];

const BULTEN: Tablo[] = [
  {
    ad: "BultenUyesi",
    sutunlar: [{ ad: "Eposta", tur: "varchar(60)", anahtar: "PK" }],
    satirlar: [
      ["ada@posta.example"],
      ["can@posta.example"],
      ["ece@posta.example"],
      ["naz@posta.example"],
    ],
  },
  {
    ad: "MagazaSiparisi",
    sutunlar: [
      { ad: "SiparisNo", tur: "int", anahtar: "PK" },
      { ad: "Eposta", tur: "varchar(60)", bos: true },
    ],
    satirlar: [
      [1, "can@posta.example"],
      [2, "efe@posta.example"],
      [3, "sel@posta.example"],
      [4, "efe@posta.example"],
      [5, null],
    ],
  },
  {
    ad: "ListedenCikan",
    sutunlar: [{ ad: "Eposta", tur: "varchar(60)", anahtar: "PK" }],
    satirlar: [["naz@posta.example"], ["sel@posta.example"]],
  },
];

const HABER: Tablo[] = [
  {
    ad: "Haber",
    sutunlar: [
      { ad: "HaberId", tur: "int", anahtar: "PK" },
      { ad: "Baslik", tur: "nvarchar(40)" },
      { ad: "Yayin", tur: "datetime2(0)" },
    ],
    satirlar: [
      [1, "Kar geliyor", "2026-12-20 09:00:00"],
      [2, "Yeni hat açıldı", "2026-12-20 09:00:00"],
      [3, "Maç ertelendi", "2026-12-21 18:30:00"],
      [4, "Konser iptal", "2026-12-21 18:30:00"],
      [5, "Fuar başladı", "2026-12-22 10:00:00"],
      [6, "Yol kapandı", "2026-12-22 10:00:00"],
      [7, "Müze açıldı", "2026-12-23 08:15:00"],
      [8, "Sınav takvimi", "2026-12-19 12:00:00"],
    ],
  },
];

export const SQL_6: Uygulama[] = [
  {
    id: "tsql.uygulama.rehber",
    ad: "Rehber: dağınık e-posta adreslerini düzenlemek",
    sure: "25–35 dakika",
    senaryo:
      "Rehberdeki adresler elle yazılmış: bazısının başında boşluk, bazısında büyük harf var, birinde @ unutulmuş. Tabloyu değiştirmeden, her e-posta alan adında kaç kişi olduğunu bul.",
    hedefler: [
      "Eksik ve bozuk adresleri desenle elemek",
      "Metni karşılaştırmadan önce tek biçime getirmek",
      "Metnin bir işaretten sonraki bölümünü almak",
    ],
    dersler: [
      ["tsql.t02-like", "LIKE ile metin arama"],
      ["tsql.t04-metin-fonksiyonlari", "Metin fonksiyonları"],
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t07-with-ile-cte", "WITH ile CTE"],
    ],
    ornekler: [
      {
        ad: "Yedi kişilik rehber",
        giris: "Bir adres NULL, birinde @ yok",
        cikis: "okul.example: 3 kişi, posta.example: 2 kişi",
      },
    ],
    adimlar: [
      {
        ad: "Geçerli satırları seç",
        gorev:
          "İçinde @ bulunan ve iki yanında en az bir karakter olan adresleri al.",
        ipuclari: [
          "Desende _ tam bir karakterin yerini tutar: '%_@_%'.",
          "NULL adres LIKE koşulundan geçmez; ayrıca süzmen gerekmez.",
        ],
      },
      {
        ad: "Tek biçime getir",
        gorev: "Baştaki ve sondaki boşlukları at, harfleri küçült.",
        ipuclari: ["LOWER(TRIM(Eposta)) iki işi iç içe yapar."],
      },
      {
        ad: "Alan adını al",
        gorev: "@ işaretinden sonraki bölümü bul.",
        ipuclari: [
          "CHARINDEX('@', Adres) işaretin yerini 1’den sayarak verir.",
          "Bölüm, işaretin bir sağından başlar.",
        ],
      },
      {
        ad: "Say",
        gorev: "Alan adına göre grupla, çoktan aza sırala.",
        ipuclari: [
          "Sayılar eşitse sıra belli kalsın diye alan adını ikinci ölçüt yap.",
        ],
      },
    ],
    baslangic: kod(`
SELECT Eposta
FROM Rehber
WHERE Eposta LIKE '%_@_%';`),
    hatalar: [
      {
        hata: "@ içermeyen adresi süzmeden parçalamak",
        neden:
          "CHARINDEX bulamayınca 0 döner. Parça 1. karakterden başlar ve adresin tamamı alan adı gibi görünür.",
      },
      {
        hata: "CHARINDEX sonucuna 1 eklememek",
        neden: "Parça işaretin kendisinden başlar: “@okul.example”.",
      },
      {
        hata: "Bu denetimi geçen adresin gerçek olduğunu sanmak",
        neden:
          "Desen yalnız biçime kabaca bakar. Adresin var olduğunu ancak ona gönderilen iletinin onaylanması gösterir.",
      },
    ],
    sinirlar: [
      "NULL ve @ içermeyen adres sayılmaz: yedi kişiden beşi kalır.",
      "SQL Server’ın yaygın harmanlamalarında büyük ve küçük harf zaten eşit sayılır. LOWER yine de sonuçta görünen yazımı tek biçime getirir.",
      "TRIM, SQL Server 2017 ile geldi. Daha eskisinde LTRIM(RTRIM(…)) yazılır.",
    ],
    cozum: kod(`
WITH Temiz AS (
  SELECT LOWER(TRIM(Eposta)) AS Adres
  FROM Rehber
  WHERE Eposta LIKE '%_@_%'
)
SELECT SUBSTRING(Adres, CHARINDEX('@', Adres) + 1, LEN(Adres)) AS Alan,
       COUNT(*) AS Kisi
FROM Temiz
GROUP BY SUBSTRING(Adres, CHARINDEX('@', Adres) + 1, LEN(Adres))
ORDER BY Kisi DESC, Alan;`),
    alternatif: {
      ad: "Alan adını ikinci adımda adlandırmak",
      kod: kod(`
WITH Temiz AS (
  SELECT LOWER(LTRIM(RTRIM(Eposta))) AS Adres
  FROM Rehber
  WHERE Eposta LIKE '%_@_%'
),
Parca AS (
  SELECT SUBSTRING(Adres, CHARINDEX('@', Adres) + 1, LEN(Adres)) AS Alan
  FROM Temiz
)
SELECT Alan, COUNT(*) AS Kisi
FROM Parca
GROUP BY Alan
ORDER BY Kisi DESC, Alan;`),
      fark: "Uzun SUBSTRING ifadesi bir kez yazılır; GROUP BY’da yinelerken hata yapma olasılığı kalmaz. Bir adım daha okunur, sonuç aynıdır.",
    },
    oz: [
      "Elenen iki satırı ve nedenini söyleyebiliyorum.",
      "CHARINDEX’in “ece@okul.example” için 4 verdiğini elle bulabiliyorum.",
      "Tablodaki verinin değişmediğini biliyorum.",
    ],
    tablolar: REHBER,
    sonuc: {
      sutunlar: ["Alan", "Kisi"],
      ondalik: [],
      satirlar: [
        ["okul.example", 3],
        ["posta.example", 2],
      ],
    },
  },
  {
    id: "tsql.uygulama.ekip",
    ad: "Ekip: kim kime bağlı?",
    sure: "25–35 dakika",
    senaryo:
      "Tek tabloda bütün ekip var; UstId her kişinin yöneticisini gösteriyor. Herkesin yanında yöneticisinin adını ve doğrudan kendisine bağlı kişi sayısını göster. En üstteki kişi de listede kalsın.",
    hedefler: [
      "Aynı tabloyu farklı görevlerle birden çok kez kullanmak",
      "Yöneticisi ya da çalışanı olmayan kişiyi kaybetmemek",
      "Bağlı kişi yokken 0 göstermek",
    ],
    dersler: [
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t06-left-join", "LEFT JOIN"],
      ["tsql.t06-self-join", "SELF JOIN"],
    ],
    ornekler: [
      {
        ad: "Yedi kişilik ekip",
        giris: "Nil en üstte; Ozan’a üç kişi bağlı",
        cikis: "Ozan: yöneticisi Nil, 3 bağlı. Nil: yöneticisi -, 2 bağlı.",
      },
    ],
    adimlar: [
      {
        ad: "Görevleri adlandır",
        gorev:
          "Ekip tablosunu kişi (k), yönetici (y) ve bağlı kişi (b) olarak üç kez düşün. Her birinin hangi sütunla bağlandığını yaz.",
        ipuclari: [
          "Yönetici: y.KisiId = k.UstId",
          "Bağlı kişi: b.UstId = k.KisiId",
        ],
      },
      {
        ad: "Yöneticiyi getir",
        gorev: "Yöneticisi olmayan kişi için “-” göster.",
        ipuclari: ["LEFT JOIN kişiyi korur, COALESCE boş adı doldurur."],
      },
      {
        ad: "Bağlı olanları say",
        gorev: "Kişi başına bağlı kişi sayısını bul.",
        ipuclari: [
          "COUNT(b.KisiId) yalnız dolu değerleri sayar; bağlı kimse yoksa 0 verir.",
        ],
      },
    ],
    baslangic: kod(`
SELECT k.Ad AS Kisi
FROM Ekip AS k
ORDER BY k.KisiId;`),
    hatalar: [
      {
        hata: "JOIN koşulunu ters yazmak: y.UstId = k.KisiId",
        neden:
          "Yönetici yerine kişiye bağlı olanlar gelir. Koşulu cümleyle oku: “yöneticinin numarası, kişinin UstId değeridir”.",
      },
      {
        hata: "Yöneticiyi JOIN ile getirmek",
        neden: "En üstteki Nil’in yöneticisi yoktur; satırı sonuçtan düşer.",
      },
      {
        hata: "Bağlı kişileri COUNT(*) ile saymak",
        neden:
          "LEFT JOIN eşi olmayan kişi için de bir satır üretir. Kimsesi olmayan Tan’a 1 yazılır.",
      },
    ],
    sinirlar: [
      "Yalnız doğrudan bağlı olanlar sayılır; Nil’in sayısı bütün ekibi vermez.",
      "Aynı adlı iki kişi olabilir; bu yüzden gruplamada KisiId de vardır.",
    ],
    cozum: kod(`
SELECT k.Ad AS Kisi,
       COALESCE(y.Ad, N'-') AS Yonetici,
       COUNT(b.KisiId) AS Bagli
FROM Ekip AS k
LEFT JOIN Ekip AS y ON y.KisiId = k.UstId
LEFT JOIN Ekip AS b ON b.UstId = k.KisiId
GROUP BY k.KisiId, k.Ad, y.Ad
ORDER BY Bagli DESC, k.KisiId;`),
    alternatif: {
      ad: "Sayıyı alt sorguyla bulmak",
      kod: kod(`
SELECT k.Ad AS Kisi,
       COALESCE(y.Ad, N'-') AS Yonetici,
       (SELECT COUNT(*) FROM Ekip AS b WHERE b.UstId = k.KisiId) AS Bagli
FROM Ekip AS k
LEFT JOIN Ekip AS y ON y.KisiId = k.UstId
ORDER BY Bagli DESC, k.KisiId;`),
      fark: "Satır çoğalmadığı için GROUP BY gerekmez ve COUNT(*) burada doğru sayar. İkinci bir özet eklemek istersen ayrı bir alt sorgu daha gerekir.",
    },
    oz: [
      "k, y ve b takma adlarının neyi temsil ettiğini söyleyebiliyorum.",
      "Nil’in neden listede kaldığını açıklayabiliyorum.",
      "Rıza’nın satırında b tarafının neden NULL olduğunu gösterebiliyorum.",
    ],
    tablolar: EKIP,
    sonuc: {
      sutunlar: ["Kisi", "Yonetici", "Bagli"],
      ondalik: [],
      satirlar: [
        ["Ozan", "Nil", 3],
        ["Nil", "-", 2],
        ["Pelin", "Nil", 1],
        ["Rıza", "Ozan", 0],
        ["Sude", "Ozan", 0],
        ["Tan", "Pelin", 0],
        ["Umut", "Ozan", 0],
      ],
    },
  },
  {
    id: "tsql.uygulama.bulten",
    ad: "Bülten: kime gönderilecek?",
    sure: "20–30 dakika",
    senaryo:
      "Bülten hem üyelere hem mağazadan alışveriş yapanlara gidecek. Listeden çıkmak isteyenlere ise hangi yoldan gelirse gelsin gitmemeli. Aynı kişi iki kez de yazılmamalı.",
    hedefler: [
      "İki listeyi yinelenmeden birleştirmek",
      "Üçüncü listedekileri sonuçtan çıkarmak",
      "İşlem sırasının sonucu nasıl değiştirdiğini görmek",
    ],
    dersler: [
      ["tsql.t02-is-null", "IS NULL ve IS NOT NULL"],
      ["tsql.t07-exists-ve-not-exists", "EXISTS ve NOT EXISTS"],
      ["tsql.t07-kume-islemleri", "UNION, INTERSECT ve EXCEPT"],
    ],
    ornekler: [
      {
        ad: "Dört üye, beş sipariş",
        giris: "Naz ile Sel listeden çıkmış; bir siparişte adres yok",
        cikis: "ada, can, ece ve efe",
      },
    ],
    adimlar: [
      {
        ad: "Birleştir",
        gorev: "Üyelerin ve sipariş verenlerin adreslerini alt alta getir.",
        ipuclari: [
          "UNION yinelenenleri teke indirir.",
          "Adresi NULL olan siparişi baştan ele.",
        ],
      },
      {
        ad: "Çıkar",
        gorev: "ListedenCikan tablosundaki adresleri sonuçtan düş.",
        ipuclari: ["EXCEPT, solundaki sonuçtan sağındakini çıkarır."],
      },
      {
        ad: "Sırayı dene",
        gorev:
          "EXCEPT’i iki SELECT’in arasına koyup sonucu karşılaştır. Kim yanlışlıkla geri geldi?",
        ipuclari: [
          "UNION ile EXCEPT eşit önceliklidir ve yukarıdan aşağıya uygulanır.",
        ],
      },
    ],
    baslangic: kod(`
SELECT Eposta FROM BultenUyesi
UNION
SELECT Eposta FROM MagazaSiparisi
ORDER BY Eposta;`),
    hatalar: [
      {
        hata: "EXCEPT’i UNION’dan önce yazmak",
        neden:
          "Çıkarma yalnız üyelere uygulanır; listeden çıkan Sel, sipariş listesinden geri gelir.",
      },
      {
        hata: "NULL adresi bırakmak",
        neden:
          "UNION, NULL’u da bir satır olarak tutar. Gönderim listesinde boş adres oluşur.",
      },
      {
        hata: "Çıkanları NOT IN ile elemek",
        neden:
          "Şu anda çalışır. ListedenCikan’da bir gün tek bir NULL olursa sorgu hiç satır döndürmez. NOT EXISTS ya da EXCEPT bundan etkilenmez.",
      },
    ],
    sinirlar: [
      "Can hem üye hem müşteridir, bir kez yazılır.",
      "Efe iki sipariş vermiştir, bir kez yazılır.",
      "Alışveriş yapmış olmak tek başına ileti gönderme izni demek değildir. Gerçek işte izin kuralları ayrıca denetlenmelidir.",
    ],
    cozum: kod(`
SELECT Eposta FROM BultenUyesi
UNION
SELECT Eposta FROM MagazaSiparisi WHERE Eposta IS NOT NULL
EXCEPT
SELECT Eposta FROM ListedenCikan
ORDER BY Eposta;`),
    alternatif: {
      ad: "NOT EXISTS ile elemek",
      kod: kod(`
WITH Aday AS (
  SELECT Eposta FROM BultenUyesi
  UNION
  SELECT Eposta FROM MagazaSiparisi
)
SELECT a.Eposta
FROM Aday AS a
WHERE a.Eposta IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM ListedenCikan AS c WHERE c.Eposta = a.Eposta
  )
ORDER BY a.Eposta;`),
      fark: "Hangi işlemin önce yapıldığı açıkça görünür. Aday satıra ad ya da kaynak gibi başka sütun eklenince de çalışır; EXCEPT ise bütün sütunları karşılaştırır.",
    },
    oz: [
      "Yedi adres satırından neden dört kişinin kaldığını sayabiliyorum.",
      "EXCEPT’in yerini değiştirince kimin geri geldiğini gördüm.",
      "UNION ile UNION ALL farkını bu örnekle anlatabiliyorum.",
    ],
    tablolar: BULTEN,
    sonuc: {
      sutunlar: ["Eposta"],
      ondalik: [],
      satirlar: [
        ["ada@posta.example"],
        ["can@posta.example"],
        ["ece@posta.example"],
        ["efe@posta.example"],
      ],
    },
  },
  {
    id: "tsql.uygulama.haber",
    ad: "Haber sitesi: ikinci sayfa",
    sure: "25–35 dakika",
    senaryo:
      "Haberler en yeniden eskiye, sayfa başına üç tane gösteriliyor. Aynı anda yayımlanan haberler var ve okurlar bazı haberi iki sayfada birden görüyor. İkinci sayfayı her zaman aynı üç haberi verecek biçimde yaz.",
    hedefler: [
      "Atlanacak satır sayısını sayfa numarasından bulmak",
      "Eşit değerlerde sırayı kesinleştirmek",
      "Son görülen kayda göre ilerleyen yöntemi tanımak",
    ],
    dersler: [
      ["tsql.t03-order-by", "ORDER BY ile sıralama"],
      ["tsql.t03-top", "TOP ile ilk satırlar"],
      ["tsql.t08-sayfalama-offset-ve-fetch", "OFFSET ve FETCH ile sayfalama"],
    ],
    ornekler: [
      {
        ad: "Sekiz haber, sayfa 2",
        giris: "İlk sayfa: 7, 6, 5",
        cikis: "4, 3, 2",
      },
    ],
    adimlar: [
      {
        ad: "Tam sırayı kur",
        gorev:
          "Haberleri en yeniden eskiye sırala. Hangi haberlerin saati aynı?",
        ipuclari: [
          "Saati aynı olanların sırası, benzersiz bir sütun eklenmedikçe belli değildir.",
        ],
      },
      {
        ad: "Atlamayı hesapla",
        gorev: "İkinci sayfa için kaç satır atlanır?",
        ipuclari: ["(sayfa − 1) × sayfadaki satır = 1 × 3."],
      },
      {
        ad: "Sayfayı al",
        gorev: "OFFSET ve FETCH ile yalnız o üç satırı getir.",
        ipuclari: ["OFFSET … FETCH, ORDER BY olmadan yazılamaz."],
      },
    ],
    baslangic: kod(`
SELECT HaberId, Baslik
FROM Haber
ORDER BY Yayin DESC;`),
    hatalar: [
      {
        hata: "Yalnız Yayin sütununa göre sıralamak",
        neden:
          "Saati eşit haberlerin sırası her çalıştırmada değişebilir. Sayfa sınırına denk gelen haber iki sayfada birden görünür ya da hiç görünmez.",
      },
      {
        hata: "Sayfa numarasını doğrudan OFFSET’e yazmak",
        neden:
          "OFFSET 2 iki satır atlar; ikinci sayfa ilk sayfanın son haberiyle başlar.",
      },
      {
        hata: "Bütün haberleri çekip uygulamada ayırmak",
        neden:
          "Üç satır için bütün tablo ağdan geçer. Tablo büyüdükçe her sayfa yavaşlar.",
      },
    ],
    sinirlar: [
      "Üçüncü sayfada yalnız iki haber kalır; bu bir hata değildir.",
      "Okur sayfadayken yeni haber girerse OFFSET ile sayfalar bir satır kayar. Alternatifteki yöntem kaymaz.",
    ],
    cozum: kod(`
SELECT HaberId, Baslik
FROM Haber
ORDER BY Yayin DESC, HaberId DESC
OFFSET 3 ROWS FETCH NEXT 3 ROWS ONLY;`),
    alternatif: {
      ad: "Son görülen haberden devam etmek",
      kod: kod(`
SELECT TOP (3) HaberId, Baslik
FROM Haber
WHERE Yayin < '2026-12-22 10:00:00'
   OR (Yayin = '2026-12-22 10:00:00' AND HaberId < 5)
ORDER BY Yayin DESC, HaberId DESC;`),
      fark: "İlk sayfanın son haberi (5 numara) koşula yazılır; ondan sonrakiler gelir. Yeni haber eklense de sayfa kaymaz ve uygun bir dizinle geri sayfalar yavaşlamaz. Karşılığında doğrudan 7. sayfaya atlanamaz.",
    },
    oz: [
      "Sıralamadaki ikinci sütunun neden gerekli olduğunu gösterebiliyorum.",
      "Üçüncü sayfanın OFFSET değerini hesaplayabiliyorum.",
      "Hangi listede “devam et” yönteminin daha uygun olacağını söyleyebiliyorum.",
    ],
    tablolar: HABER,
    sonuc: {
      sutunlar: ["HaberId", "Baslik"],
      ondalik: [],
      satirlar: [
        [4, "Konser iptal"],
        [3, "Maç ertelendi"],
        [2, "Yeni hat açıldı"],
      ],
    },
  },
];
