/** SQL uygulamalı çalışmaları, beşinci bölüm (0.9.4): tablo tasarımı ve dizine uygun koşul. SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const SERVIS: Tablo[] = [
  {
    ad: "ServisListesi",
    sutunlar: [
      { ad: "FisNo", tur: "int", anahtar: "PK" },
      { ad: "Telefon", tur: "varchar(15)" },
      { ad: "Musteri", tur: "nvarchar(40)" },
      { ad: "Cihaz", tur: "nvarchar(30)" },
      { ad: "Ucret", tur: "decimal(10,2)" },
    ],
    satirlar: [
      [101, "555-0101", "Ada Kaya", "Tablet", 450],
      [102, "555-0102", "Bora Tan", "Telefon", 300],
      [103, "555-0101", "Ada Kaya", "Yazıcı", 275.5],
      [104, "555-0103", "Ada Kaya", "Telefon", 320],
      [105, "555-0102", "Bora Tan", "Tablet", 0],
    ],
  },
];

const CAGRI: Tablo[] = [
  {
    ad: "Cagri",
    sutunlar: [
      { ad: "CagriId", tur: "int", anahtar: "PK" },
      { ad: "Birim", tur: "nvarchar(20)" },
      { ad: "Baslama", tur: "datetime2(0)" },
      { ad: "Sure", tur: "int" },
    ],
    satirlar: [
      [1, "Destek", "2026-09-30 23:59:00", 300],
      [2, "Destek", "2026-10-01 00:00:00", 60],
      [3, "Satış", "2026-10-04 10:15:00", 180],
      [4, "Destek", "2026-10-12 14:30:00", 540],
      [5, "Satış", "2026-10-18 09:05:00", 59],
      [6, "Satış", "2026-10-27 16:45:00", 120],
      [7, "Destek", "2026-10-31 21:40:00", 450],
      [8, "Satış", "2026-11-01 00:00:00", 240],
      [9, "Destek", "2025-10-15 11:00:00", 600],
    ],
  },
];

export const SQL_5: Uygulama[] = [
  {
    id: "tsql.uygulama.servis",
    ad: "Tamirci: tek listeyi iki tabloya bölmek",
    sure: "35–45 dakika",
    senaryo:
      "Tamirci bütün fişleri tek listede tutuyor. Aynı müşterinin adı her fişte yeniden yazılıyor; ad düzeltilince bazı satırlar eski kalıyor. Müşteriyi ayrı tabloya al, fişleri ona bağla ve hiçbir fişin kaybolmadığını göster.",
    hedefler: [
      "Tekrarlanan bilgiyi kendi tablosuna ayırmak",
      "Birincil ve yabancı anahtarı doğru sütuna koymak",
      "Taşımadan sonra sonucu eski listeyle karşılaştırmak",
    ],
    dersler: [
      ["tsql.t10-iliski-turleri-ve-er", "İlişki türleri ve ER çizimi"],
      ["tsql.t01-distinct", "DISTINCT ile tekrarları kaldırma"],
      ["tsql.t09-insert", "INSERT ile ekleme"],
      ["tsql.t10-create-table", "CREATE TABLE"],
      ["tsql.t10-normallestirme", "Normalleştirme"],
    ],
    ornekler: [
      {
        ad: "Bölünmüş hâl",
        giris: "5 fiş, 3 ayrı telefon",
        cikis:
          "3 müşteri. 555-0101: 2 fiş, 725.50. 555-0102: 2 fiş, 300.00. 555-0103: 1 fiş, 320.00.",
      },
    ],
    adimlar: [
      {
        ad: "Tekrarı bul",
        gorev:
          "Hangi sütunlar fişe, hangileri müşteriye ait? Müşteriyi ne ayırt ediyor?",
        ipuclari: ["İki ayrı kişinin adı Ada Kaya. Telefonlarına bak."],
      },
      {
        ad: "Tabloları kur",
        gorev:
          "ServisMusterisi ve ServisFisi tablolarını oluştur. Fiş, müşteriye yabancı anahtarla bağlansın; ücret eksi olamasın.",
        ipuclari: [
          "Başvurulan tablo önce oluşturulur.",
          "Ücret kuralı için CHECK (Ucret >= 0) yaz.",
        ],
      },
      {
        ad: "Veriyi taşı",
        gorev: "Önce müşterileri tekrarsız, sonra bütün fişleri ekle.",
        ipuclari: [
          "INSERT INTO … SELECT DISTINCT … satırları tek komutla taşır.",
          "Fişler önce eklenirse yabancı anahtar, olmayan müşteriyi kabul etmez.",
        ],
      },
      {
        ad: "Denetle",
        gorev:
          "Yeni tablolardan müşteri başına fiş sayısını ve toplam ücreti bul. Toplam fiş sayısı eski listedeki kadar olmalı.",
        ipuclari: ["2 + 2 + 1 = 5 fiş. Eski listede de 5 satır var."],
      },
    ],
    baslangic: kod(`
SELECT FisNo, Telefon, Musteri, Cihaz, Ucret
FROM ServisListesi
ORDER BY FisNo;`),
    hatalar: [
      {
        hata: "Müşteriyi adıyla ayırt etmek",
        neden:
          "Aynı adlı iki kişi tek müşteri olur ve fişleri karışır. Ad değişebilir ve tekrar edebilir; anahtar olmaya uygun değildir.",
      },
      {
        hata: "Müşterinin adını ServisFisi’nde de bırakmak",
        neden:
          "Ad iki yerde durur ve biri düzeltilince öteki eski kalır. Bölmenin nedeni zaten bu tekrardı.",
      },
      {
        hata: "Eski tabloyu denetlemeden silmek",
        neden:
          "Eksik taşınan satır varsa karşılaştıracak kaynak kalmaz. Önce sayıları ve toplamları karşılaştır.",
      },
    ],
    sinirlar: [
      "Telefon numarası değişebilir. Büyük bir sistemde müşteriye ayrı bir numara verilir, telefon UNIQUE yapılır.",
      "Aynı telefon listede iki ayrı adla yazılmışsa DISTINCT iki satır verir ve birincil anahtar bunu reddeder. Önce yazım farkı düzeltilmelidir.",
    ],
    cozum: kod(`
CREATE TABLE ServisMusterisi (
  Telefon varchar(15) NOT NULL PRIMARY KEY,
  AdSoyad nvarchar(40) NOT NULL
);

CREATE TABLE ServisFisi (
  FisNo int NOT NULL PRIMARY KEY,
  Telefon varchar(15) NOT NULL REFERENCES ServisMusterisi(Telefon),
  Cihaz nvarchar(30) NOT NULL,
  Ucret decimal(10,2) NOT NULL CHECK (Ucret >= 0)
);

INSERT INTO ServisMusterisi (Telefon, AdSoyad)
SELECT DISTINCT Telefon, Musteri
FROM ServisListesi;

INSERT INTO ServisFisi (FisNo, Telefon, Cihaz, Ucret)
SELECT FisNo, Telefon, Cihaz, Ucret
FROM ServisListesi;

SELECT m.Telefon, m.AdSoyad, COUNT(*) AS Fis, SUM(f.Ucret) AS Toplam
FROM ServisMusterisi AS m
JOIN ServisFisi AS f ON f.Telefon = m.Telefon
GROUP BY m.Telefon, m.AdSoyad
ORDER BY m.Telefon;`),
    alternatif: {
      ad: "Müşteriye ayrı numara vermek",
      kod: kod(`
CREATE TABLE ServisMusterisi (
  MusteriNo int NOT NULL PRIMARY KEY,
  Telefon varchar(15) NOT NULL UNIQUE,
  AdSoyad nvarchar(40) NOT NULL
);

CREATE TABLE ServisFisi (
  FisNo int NOT NULL PRIMARY KEY,
  MusteriNo int NOT NULL REFERENCES ServisMusterisi(MusteriNo),
  Cihaz nvarchar(30) NOT NULL,
  Ucret decimal(10,2) NOT NULL CHECK (Ucret >= 0)
);

INSERT INTO ServisMusterisi (MusteriNo, Telefon, AdSoyad)
SELECT MIN(FisNo), Telefon, MIN(Musteri)
FROM ServisListesi
GROUP BY Telefon;

INSERT INTO ServisFisi (FisNo, MusteriNo, Cihaz, Ucret)
SELECT s.FisNo, m.MusteriNo, s.Cihaz, s.Ucret
FROM ServisListesi AS s
JOIN ServisMusterisi AS m ON m.Telefon = s.Telefon;

SELECT m.Telefon, m.AdSoyad, COUNT(*) AS Fis, SUM(f.Ucret) AS Toplam
FROM ServisMusterisi AS m
JOIN ServisFisi AS f ON f.MusteriNo = m.MusteriNo
GROUP BY m.Telefon, m.AdSoyad
ORDER BY m.Telefon;`),
      fark: "Telefon değişince yalnız ServisMusterisi’nde tek satır güncellenir; fişlere dokunulmaz. Karşılığında her fiş eklenirken müşteri numarasını bulmak gerekir. Burada numara olarak müşterinin ilk fiş numarası kullanıldı; SQL Server’da çoğunlukla IDENTITY tercih edilir.",
    },
    oz: [
      "Bir müşterinin adını düzeltmek için artık kaç satır değiştireceğimi söyleyebiliyorum.",
      "Neden önce müşterileri eklediğimi açıklayabiliyorum.",
      "Hiçbir fişin kaybolmadığını sayıyla gösterebiliyorum.",
    ],
    tablolar: SERVIS,
    sonuc: {
      sutunlar: ["Telefon", "AdSoyad", "Fis", "Toplam"],
      ondalik: ["Toplam"],
      satirlar: [
        ["555-0101", "Ada Kaya", 2, 725.5],
        ["555-0102", "Bora Tan", 2, 300],
        ["555-0103", "Ada Kaya", 1, 320],
      ],
    },
  },
  {
    id: "tsql.uygulama.yavas-rapor",
    ad: "Yavaş raporu hızlanabilir yazmak",
    sure: "30–40 dakika",
    senaryo:
      "Çağrı merkezinin ekim raporu tablo büyüdükçe yavaşladı. Arama sütununda dizin var ama sorgu ondan yararlanamıyor. Sonucu değiştirmeden koşulları dizinin kullanabileceği biçimde yaz.",
    hedefler: [
      "Sütunun üstündeki hesabı değere taşımak",
      "Ay sınırlarını saat kaybetmeden yazmak",
      "Sonucun aynı kaldığını denetlemek",
    ],
    dersler: [
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t13-dizin-index", "Dizin (index)"],
      ["tsql.t13-aranabilir-sargable-kosul", "Aranabilir (sargable) koşul"],
    ],
    ornekler: [
      {
        ad: "Ekim 2026",
        giris: "9 arama; 5’i ekimde yanıtlanmış",
        cikis: "Destek: 3 arama, 1050 sn. Satış: 2 arama, 300 sn.",
      },
    ],
    adimlar: [
      {
        ad: "Koşulları oku",
        gorev:
          "Başlangıç sorgusunda hangi sütunlar bir fonksiyonun ya da hesabın içinde?",
        ipuclari: [
          "YEAR(Baslama) dizindeki Baslama değeri değildir; her satır için yeniden hesaplanır.",
        ],
      },
      {
        ad: "Tarihi aralığa çevir",
        gorev: "Ekim ayını iki sınırla yaz.",
        ipuclari: [
          "Başlangıç kapsansın (>=), sonraki ayın ilk günü dışarıda kalsın (<).",
        ],
      },
      {
        ad: "Hesabı karşıya taşı",
        gorev: "Sure / 60 >= 1 koşulunu Sure yalnız kalacak biçimde yaz.",
        ipuclari: [
          "Sure tam sayıdır. Sure / 60 >= 1 ile Sure >= 60 aynı satırları seçer.",
        ],
      },
      {
        ad: "Karşılaştır",
        gorev: "Eski ve yeni sorguyu çalıştır; satırlar aynı olmalı.",
        ipuclari: [
          "Sınırdaki kayıtlara bak: 1 Ekim 00.00, 31 Ekim akşamı ve 1 Kasım 00.00.",
        ],
      },
    ],
    baslangic: kod(`
SELECT Birim, COUNT(*) AS Arama, SUM(Sure) AS ToplamSure
FROM Cagri
WHERE YEAR(Baslama) = 2026 AND MONTH(Baslama) = 10
  AND Sure / 60 >= 1
GROUP BY Birim
ORDER BY Birim;`),
    hatalar: [
      {
        hata: "BETWEEN '2026-10-01' AND '2026-10-31' yazmak",
        neden:
          "Sütun saat de tutuyor. '2026-10-31' o günün 00.00’ıdır; 31 Ekim’deki öteki aramalar dışarıda kalır.",
      },
      {
        hata: "Dizin ekleyince her sorgunun hızlanacağını sanmak",
        neden:
          "Koşul sütunu fonksiyona sokuyorsa dizinde aranan yere doğrudan gidilemez. Tablo küçükse de sunucu bütün satırları okumayı seçebilir.",
      },
      {
        hata: "Hızlandırırken sonucu karşılaştırmamak",
        neden:
          "Hızlı ama eksik rapor daha kötüdür. Aynı veride eski ve yeni sorgunun satırlarını karşılaştır.",
      },
    ],
    sinirlar: [
      "1 Kasım 00.00’daki arama rapora girmez.",
      "59 saniyelik arama yanıtlanmamış sayılır, 60 saniyelik sayılmaz.",
      "Kazancı ancak gerçek tabloda, sorgu planına ve okunan satır sayısına bakarak görebilirsin.",
    ],
    cozum: kod(`
SELECT Birim, COUNT(*) AS Arama, SUM(Sure) AS ToplamSure
FROM Cagri
WHERE Baslama >= '2026-10-01'
  AND Baslama < '2026-11-01'
  AND Sure >= 60
GROUP BY Birim
ORDER BY Birim;`),
    alternatif: {
      ad: "Önce ekim aramalarını ayırmak",
      kod: kod(`
WITH EkimAramasi AS (
  SELECT Birim, Sure
  FROM Cagri
  WHERE Baslama >= '2026-10-01' AND Baslama < '2026-11-01'
)
SELECT Birim, COUNT(*) AS Arama, SUM(Sure) AS ToplamSure
FROM EkimAramasi
WHERE Sure >= 60
GROUP BY Birim
ORDER BY Birim;`),
      fark: "Ay seçimi ile yanıt koşulu ayrı okunur. SQL Server çoğu zaman ikisi için aynı planı kurar; WITH yazmak tek başına hızlandırmaz.",
    },
    oz: [
      "Koşuldaki her sütunun yalnız durduğunu gösterebiliyorum.",
      "31 Ekim 21.40’taki aramanın neden rapora girdiğini açıklayabiliyorum.",
      "Eski ve yeni sorgunun aynı satırları verdiğini denetledim.",
    ],
    tablolar: CAGRI,
    sonuc: {
      sutunlar: ["Birim", "Arama", "ToplamSure"],
      ondalik: [],
      satirlar: [
        ["Destek", 3, 1050],
        ["Satış", 2, 300],
      ],
    },
  },
];
