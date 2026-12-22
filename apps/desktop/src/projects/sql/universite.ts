/** Bitirme projesi SQL 1 · Üniversite öğrenci raporları · Kolay (0.8.5). */
import { ms } from "../../lessons/tsql/ortak.ts";
import { sqlProjesi } from "./tanim.ts";

export const PROJECT = sqlProjesi({
  id: "tsql.proje.ogrenci-raporlari",
  version: 1,
  veritabani: "PraxUniversite",
  scenario:
    "Öğrenci işleri, dönem sonunda dekanlığa altı kısa rapor gönderecek. Veriler hazır: bölümler, öğrenciler, dersler, notlar ve devamsızlık. Bazı notlar henüz girilmedi. Raporların doğru çıkması için eksik kayıtların da doğru ele alınması gerekiyor.",
  problem: [
    "Aşağıdaki altı raporun her biri için bir sorgu yaz. Raporlar yalnız veri okur; hiçbir tablo değişmez.",
    "Her raporda sütun adları ve istenen sıra verilmiştir. Aynı sonucu veren farklı yazımların hepsi doğrudur.",
    "Kendi sorgunu yazdıktan sonra beklenen sonucu aç ve satır satır karşılaştır.",
  ],
  goals: [
    "Birden çok tabloyu anahtarlarla birleştirmek",
    "NULL değerleri doğru ele almak",
    "Gruplayıp özetlemek ve hiç kaydı olmayan grubu da göstermek",
  ],
  layout: {
    head: ["Tablo", "Bir satırı neyi anlatır?"],
    rows: [
      ["Bolum", "Bir bölüm"],
      ["Ogrenci", "Bir öğrenci; Ortalama henüz hesaplanmamış olabilir"],
      ["Ders", "Bir ders"],
      ["DersKaydi", "Bir öğrencinin bir dersteki kaydı ve notları"],
      ["Devamsizlik", "Bir ders kaydındaki tek günlük devamsızlık"],
    ],
  },
  allowed: [
    "Yalnız SELECT kullan. Tabloları değiştirme.",
    "Sonuçtaki sütun adları istenenlerle aynı olmalıdır.",
  ],
  finish:
    "Altı sorgunun sonucu da beklenen sonuçla aynı olunca proje biter. Sıra istenen raporlarda satırların sırası da aynı olmalıdır.",
  dersNotu:
    "Önce birleştirme derslerine, sonra gruplama ve NULL derslerine bak. Rapor 5 için hesaplanan sütun dersi yeterlidir.",
  gorevler: [
    {
      id: "liste",
      baslik: "Öğrenci listesi",
      istek:
        "Her öğrencinin numarasını, adını, soyadını ve bölümünün adını listele.",
      kurallar: [
        "Bölüm adı sütununun adı Bolum olsun.",
        "OgrenciNo değerine göre artan sırala.",
      ],
      sinir:
        "İki öğrencinin adı Ayşe’dir; öğrenciyi ad değil OgrenciNo ayırır.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["OgrenciNo", "int"],
          ["Ad", "nvarchar(30)"],
          ["Soyad", "nvarchar(30)"],
          ["Bolum", "nvarchar(50)"],
        ],
        satirlar: [
          [101, "Ayşe", "Yılmaz", "Bilgisayar Mühendisliği"],
          [102, "Mehmet", "Demir", "Elektrik Mühendisliği"],
          [103, "Elif", "Kaya", "Bilgisayar Mühendisliği"],
          [104, "Can", "Er", "Mimarlık"],
          [105, "Zeynep", "Şahin", "Elektrik Mühendisliği"],
          [106, "Ayşe", "Koç", "Bilgisayar Mühendisliği"],
          [107, "Deniz", "Aydın", "Mimarlık"],
        ],
      },
      ipuclari: [
        "Bölüm adı Ogrenci tablosunda yoktur. Hangi sütun iki tabloyu bağlıyor?",
        "Ogrenci.BolumId ile Bolum.BolumId değerlerini INNER JOIN ile eşleştir.",
        "İki tabloda da Ad sütunu var. Hangisini istediğini takma adla belirt: b.Ad AS Bolum.",
      ],
      cozum: [
        "SELECT o.OgrenciNo, o.Ad, o.Soyad, b.Ad AS Bolum",
        "FROM Ogrenci AS o",
        "INNER JOIN Bolum AS b ON b.BolumId = o.BolumId",
        "ORDER BY o.OgrenciNo;",
      ],
      aciklama: [
        {
          line: 1,
          text: "Ad sütunu iki tabloda da bulunduğu için takma adla yazılır.",
        },
        {
          line: 3,
          text: "Her öğrenci, BolumId değeri aynı olan tek bölümle eşleşir.",
        },
      ],
      diger: [
        {
          ad: "SELECT içinde alt sorgu",
          sql: [
            "SELECT o.OgrenciNo, o.Ad, o.Soyad,",
            "       (SELECT b.Ad FROM Bolum AS b WHERE b.BolumId = o.BolumId) AS Bolum",
            "FROM Ogrenci AS o",
            "ORDER BY o.OgrenciNo;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT o.OgrenciNo, o.Ad, o.Soyad, b.Ad AS Bolum",
          "FROM Ogrenci AS o",
          "CROSS JOIN Bolum AS b",
          "ORDER BY o.OgrenciNo;",
        ],
        neden:
          "Eşleştirme koşulu olmadığı için her öğrenci dört bölümle de yazılır: 7 yerine 28 satır gelir.",
      },
    },
    {
      id: "eksik-ortalama",
      baslik: "Ortalaması eksik öğrenciler",
      istek:
        "Ortalaması henüz hesaplanmamış öğrencilerin numarasını, adını, soyadını ve sınıfını listele.",
      kurallar: ["OgrenciNo değerine göre artan sırala."],
      sinir:
        "Hesaplanmamış ortalama 0 değil NULL’dır; eşitlik işareti NULL’ı bulamaz.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["OgrenciNo", "int"],
          ["Ad", "nvarchar(30)"],
          ["Soyad", "nvarchar(30)"],
          ["Sinif", "tinyint"],
        ],
        satirlar: [
          [102, "Mehmet", "Demir", 1],
          [106, "Ayşe", "Koç", 1],
        ],
      },
      ipuclari: [
        "Ortalama sütununda değer olmaması nasıl gösteriliyor?",
        "NULL ile karşılaştırma bilinmiyor sonucunu verir. Bunun için ayrı bir koşul yazımı vardır.",
      ],
      cozum: [
        "SELECT OgrenciNo, Ad, Soyad, Sinif",
        "FROM Ogrenci",
        "WHERE Ortalama IS NULL",
        "ORDER BY OgrenciNo;",
      ],
      aciklama: [
        { line: 3, text: "IS NULL yalnız değeri bilinmeyen satırları tutar." },
      ],
      diger: [
        {
          ad: "COALESCE ile (sütun üzerinde işlem yapıldığı için dizin kullanımını zorlaştırabilir)",
          sql: [
            "SELECT OgrenciNo, Ad, Soyad, Sinif",
            "FROM Ogrenci",
            "WHERE COALESCE(Ortalama, -1) = -1",
            "ORDER BY OgrenciNo;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT OgrenciNo, Ad, Soyad, Sinif",
          "FROM Ogrenci",
          "WHERE Ortalama = NULL",
          "ORDER BY OgrenciNo;",
        ],
        neden:
          "Hata vermez ama hiç satır getirmez: = NULL karşılaştırması hiçbir satırda doğru olmaz.",
      },
    },
    {
      id: "bolum-sayisi",
      baslik: "Bölümlerdeki öğrenci sayısı",
      istek:
        "Her bölümün numarasını, adını ve öğrenci sayısını göster. Öğrencisi olmayan bölüm de 0 ile görünsün.",
      kurallar: [
        "Sayı sütununun adı OgrenciSayisi olsun.",
        "BolumId değerine göre artan sırala.",
      ],
      sinir: "Felsefe bölümünde öğrenci yoktur; sonuçta 0 ile yer almalıdır.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["BolumId", "int"],
          ["Ad", "nvarchar(50)"],
          ["OgrenciSayisi", "int"],
        ],
        satirlar: [
          [1, "Bilgisayar Mühendisliği", 3],
          [2, "Elektrik Mühendisliği", 2],
          [3, "Mimarlık", 2],
          [4, "Felsefe", 0],
        ],
      },
      ipuclari: [
        "Bütün bölümler görüneceğine göre hangi tablo solda olmalı?",
        "LEFT JOIN, eşleşmeyen bölümü korur ve öğrenci sütunlarını NULL yapar.",
        "COUNT(*) korunan boş satırı da sayar. Öğrenci tablosunun NULL olamayan bir sütununu say.",
      ],
      cozum: [
        "SELECT b.BolumId, b.Ad, COUNT(o.OgrenciNo) AS OgrenciSayisi",
        "FROM Bolum AS b",
        "LEFT JOIN Ogrenci AS o ON o.BolumId = b.BolumId",
        "GROUP BY b.BolumId, b.Ad",
        "ORDER BY b.BolumId;",
      ],
      aciklama: [
        {
          line: 1,
          text: "COUNT(o.OgrenciNo) NULL değerleri saymaz; Felsefe için 0 verir.",
        },
        {
          line: 3,
          text: "LEFT JOIN öğrencisi olmayan bölümü de tek satır olarak tutar.",
        },
        {
          line: 4,
          text: "SELECT içinde özetlenmeyen iki sütun da GROUP BY içinde bulunur.",
        },
      ],
      diger: [
        {
          ad: "Alt sorguyla sayma",
          sql: [
            "SELECT b.BolumId, b.Ad,",
            "       (SELECT COUNT(*) FROM Ogrenci AS o WHERE o.BolumId = b.BolumId) AS OgrenciSayisi",
            "FROM Bolum AS b",
            "ORDER BY b.BolumId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT b.BolumId, b.Ad, COUNT(*) AS OgrenciSayisi",
          "FROM Bolum AS b",
          "LEFT JOIN Ogrenci AS o ON o.BolumId = b.BolumId",
          "GROUP BY b.BolumId, b.Ad",
          "ORDER BY b.BolumId;",
        ],
        neden:
          "COUNT(*) satır sayar. Felsefe için korunan boş satırı da sayıp 0 yerine 1 verir.",
      },
    },
    {
      id: "bolum-ortalamasi",
      baslik: "Bölümlerin not ortalaması",
      istek:
        "Öğrencisi olan her bölüm için ortalaması bilinen öğrenci sayısını ve bu öğrencilerin ortalamasını göster.",
      kurallar: [
        "Sütunlar: BolumId, NotuOlan, BolumOrtalamasi.",
        "Ortalamayı decimal(4,2) türüne çevir.",
        "BolumId değerine göre artan sırala.",
      ],
      sinir:
        "Ortalaması NULL olan öğrenci hesaba katılmaz; 0 sayılırsa bölümün ortalaması haksız yere düşer.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["BolumId", "int"],
          ["NotuOlan", "int"],
          ["BolumOrtalamasi", "decimal(4,2)"],
        ],
        satirlar: [
          [1, 2, 3.13],
          [2, 1, 3.75],
          [3, 2, 2.58],
        ],
      },
      ipuclari: [
        "Tek tablo yeterli: Ogrenci satırlarını BolumId değerine göre grupla.",
        "AVG ve COUNT(sütun) NULL değerleri kendiliğinden atlar.",
        "Sonucu CAST(… AS decimal(4,2)) ile iki basamağa getir; çevirme sırasında yuvarlanır.",
      ],
      cozum: [
        "SELECT BolumId, COUNT(Ortalama) AS NotuOlan,",
        "       CAST(AVG(Ortalama) AS decimal(4,2)) AS BolumOrtalamasi",
        "FROM Ogrenci",
        "GROUP BY BolumId",
        "ORDER BY BolumId;",
      ],
      aciklama: [
        { line: 1, text: "COUNT(Ortalama) yalnız notu bilinenleri sayar." },
        {
          line: 2,
          text: "Bilgisayar için (3.40 + 2.85) / 2 = 3.125 bulunur ve 3.13 olarak yuvarlanır.",
        },
      ],
      diger: [
        {
          ad: "Toplamı sayıya bölme",
          sql: [
            "SELECT BolumId, COUNT(Ortalama) AS NotuOlan,",
            "       CAST(SUM(Ortalama) / COUNT(Ortalama) AS decimal(4,2)) AS BolumOrtalamasi",
            "FROM Ogrenci",
            "GROUP BY BolumId",
            "ORDER BY BolumId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT BolumId, COUNT(Ortalama) AS NotuOlan,",
          "       CAST(AVG(COALESCE(Ortalama, 0)) AS decimal(4,2)) AS BolumOrtalamasi",
          "FROM Ogrenci",
          "GROUP BY BolumId",
          "ORDER BY BolumId;",
        ],
        neden:
          "Bilinmeyen ortalama 0 sayılır. Elektrik bölümü 3.75 yerine 1.88 görünür.",
      },
    },
    {
      id: "gecenler",
      baslik: "Dersi geçenler",
      istek:
        "Geçme notu en az 50 olan ders kayıtlarını öğrenci numarası, ders kodu ve geçme notuyla listele.",
      kurallar: [
        "Geçme notu = vizenin %40’ı + finalin %60’ı. Sütun adı GecmeNotu olsun.",
        "Vize ya da final girilmemişse kayıt listeye girmez.",
        "OgrenciNo, sonra Kod değerine göre artan sırala.",
      ],
      sinir:
        "102 numaralı öğrencinin finali yoktur; hesap NULL olur ve koşulu sağlamaz.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["OgrenciNo", "int"],
          ["Kod", "nvarchar(10)"],
          ["GecmeNotu", "decimal(5,1)"],
        ],
        satirlar: [
          [101, "BIL101", 76],
          [101, "MAT101", 58],
          [103, "BIL101", 87],
          [103, "MAT101", 73],
          [104, "MIM201", 68],
          [105, "MAT101", 90.4],
        ],
      },
      ipuclari: [
        "Notlar DersKaydi tablosunda, ders kodu Ders tablosundadır.",
        "Hesabı Vize * 0.4 + Final * 0.6 olarak yaz. Bir terim NULL ise sonuç da NULL olur.",
        "WHERE, SELECT’teki takma adı göremez; koşulda hesabı yeniden yaz ya da CTE kullan.",
      ],
      cozum: [
        "SELECT k.OgrenciNo, d.Kod, k.Vize * 0.4 + k.Final * 0.6 AS GecmeNotu",
        "FROM DersKaydi AS k",
        "INNER JOIN Ders AS d ON d.DersId = k.DersId",
        "WHERE k.Vize * 0.4 + k.Final * 0.6 >= 50",
        "ORDER BY k.OgrenciNo, d.Kod;",
      ],
      aciklama: [
        {
          line: 1,
          text: "Tam sayı, 0.4 gibi ondalıklı sabitle çarpılınca sonuç ondalıklı olur.",
        },
        {
          line: 4,
          text: "WHERE, SELECT’ten önce işlendiği için GecmeNotu adını tanımaz.",
        },
      ],
      diger: [
        {
          ad: "CTE ile hesabı bir kez yazma",
          sql: [
            "WITH Notlar AS (",
            "    SELECT k.OgrenciNo, d.Kod, k.Vize * 0.4 + k.Final * 0.6 AS GecmeNotu",
            "    FROM DersKaydi AS k",
            "    INNER JOIN Ders AS d ON d.DersId = k.DersId",
            ")",
            "SELECT OgrenciNo, Kod, GecmeNotu",
            "FROM Notlar",
            "WHERE GecmeNotu >= 50",
            "ORDER BY OgrenciNo, Kod;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT k.OgrenciNo, d.Kod, (k.Vize + k.Final) / 2 AS GecmeNotu",
          "FROM DersKaydi AS k",
          "INNER JOIN Ders AS d ON d.DersId = k.DersId",
          "WHERE (k.Vize + k.Final) / 2 >= 50",
          "ORDER BY k.OgrenciNo, d.Kod;",
        ],
        neden:
          "Ağırlıklar uygulanmaz ve iki tam sayının bölümü ondalık kısmı atar. Satır sayısı doğru görünse de notlar yanlıştır.",
      },
    },
    {
      id: "devamsizlik",
      baslik: "Devamsızlık uyarısı",
      istek:
        "Bir derste toplam en az 3 saat devamsızlığı olan öğrencileri ders kodu ve toplam saatle göster.",
      kurallar: [
        "Sütunlar: OgrenciNo, Kod, ToplamSaat.",
        "OgrenciNo değerine göre artan sırala.",
      ],
      sinir:
        "102 numaralı öğrencinin iki ayrı günü vardır; koşul tek güne değil toplama uygulanmalıdır.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["OgrenciNo", "int"],
          ["Kod", "nvarchar(10)"],
          ["ToplamSaat", "int"],
        ],
        satirlar: [
          [102, "MAT101", 6],
          [107, "MIM201", 3],
        ],
      },
      ipuclari: [
        "Devamsizlik doğrudan öğrenciye değil, ders kaydına bağlıdır: önce DersKaydi, sonra Ders tablosuna geç.",
        "Öğrenci ve derse göre grupla, saatleri topla.",
        "Toplama koşulu WHERE’de değil HAVING’de yazılır.",
      ],
      cozum: [
        "SELECT k.OgrenciNo, d.Kod, SUM(v.Saat) AS ToplamSaat",
        "FROM Devamsizlik AS v",
        "INNER JOIN DersKaydi AS k ON k.KayitId = v.KayitId",
        "INNER JOIN Ders AS d ON d.DersId = k.DersId",
        "GROUP BY k.OgrenciNo, d.Kod",
        "HAVING SUM(v.Saat) >= 3",
        "ORDER BY k.OgrenciNo;",
      ],
      aciklama: [
        {
          line: 3,
          text: "Devamsızlığın kime ait olduğu ders kaydından bulunur.",
        },
        { line: 6, text: "HAVING, gruplar toplandıktan sonra süzer." },
      ],
      diger: [
        {
          ad: "Önce toplayıp sonra birleştirme",
          sql: [
            "WITH Toplam AS (",
            "    SELECT KayitId, SUM(Saat) AS ToplamSaat",
            "    FROM Devamsizlik",
            "    GROUP BY KayitId",
            ")",
            "SELECT k.OgrenciNo, d.Kod, t.ToplamSaat",
            "FROM Toplam AS t",
            "INNER JOIN DersKaydi AS k ON k.KayitId = t.KayitId",
            "INNER JOIN Ders AS d ON d.DersId = k.DersId",
            "WHERE t.ToplamSaat >= 3",
            "ORDER BY k.OgrenciNo;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT k.OgrenciNo, d.Kod, SUM(v.Saat) AS ToplamSaat",
          "FROM Devamsizlik AS v",
          "INNER JOIN DersKaydi AS k ON k.KayitId = v.KayitId",
          "INNER JOIN Ders AS d ON d.DersId = k.DersId",
          "WHERE v.Saat >= 3",
          "GROUP BY k.OgrenciNo, d.Kod",
          "ORDER BY k.OgrenciNo;",
        ],
        neden:
          "Koşul tek günlere uygulanır. 102 numaralı öğrencinin 2 saatlik günü toplamdan düşer ve 6 yerine 4 görünür.",
      },
    },
  ],
  milestones: [
    {
      title: "Tabloları tanı",
      text: "İlk iki rapor tek tablo ya da tek birleştirme ister.",
      requirements: ["liste", "eksik-ortalama"],
    },
    {
      title: "Gruplayıp özetle",
      text: "Sayı ve ortalama raporlarında boş bölümü ve NULL notu doğru ele al.",
      requirements: ["bolum-sayisi", "bolum-ortalamasi"],
    },
    {
      title: "Hesapla ve süz",
      text: "Hesaplanan değere ve toplama koşul uygula.",
      requirements: ["gecenler", "devamsizlik"],
    },
  ],
  related: [
    { lessonId: "tsql.t06-inner-join", title: "INNER JOIN" },
    { lessonId: "tsql.t06-left-join", title: "LEFT JOIN" },
    { lessonId: "tsql.t02-is-null", title: "IS NULL ve IS NOT NULL" },
    { lessonId: "tsql.t05-group-by", title: "GROUP BY" },
    { lessonId: "tsql.t05-having", title: "HAVING" },
    {
      lessonId: "tsql.t05-ozet-fonksiyonlarinda-null",
      title: "Özet fonksiyonlarında NULL",
    },
  ],
  sources: [
    ms("t-sql/queries/from-transact-sql", "FROM", "INNER ve LEFT JOIN"),
    ms(
      "t-sql/functions/count-transact-sql",
      "COUNT",
      "COUNT(*) ve COUNT(sütun)",
    ),
    ms(
      "t-sql/functions/avg-transact-sql",
      "AVG",
      "NULL değerler ve dönüş türü",
    ),
    ms("t-sql/queries/select-having-transact-sql", "HAVING", "Grup koşulu"),
  ],
});
