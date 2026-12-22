/** Bitirme projesi SQL 3 · Personel ve departman yönetimi · Zor (0.8.5). */
import { ms } from "../../lessons/tsql/ortak.ts";
import { sqlProjesi } from "./tanim.ts";

const MAAS = [
  "CREATE PROCEDURE MaasArtir",
  "    @DepartmanId int,",
  "    @Yuzde decimal(5,2)",
  "AS",
  "BEGIN",
  "    SET NOCOUNT ON;",
  "    SET XACT_ABORT ON;",
  "    IF @Yuzde IS NULL OR @Yuzde <= 0 OR @Yuzde > 25",
  "        THROW 50002, N'Artış yüzdesi 0 ile 25 arasında olmalı.', 1;",
  "    IF NOT EXISTS (SELECT 1 FROM Departman WHERE DepartmanId = @DepartmanId)",
  "        THROW 50001, N'Departman bulunamadı.', 1;",
  "    BEGIN TRY",
  "        BEGIN TRANSACTION;",
  "        UPDATE Calisan",
  "        SET Maas = Maas * (100 + @Yuzde) / 100",
  "        WHERE DepartmanId = @DepartmanId;",
  "        COMMIT;",
  "    END TRY",
  "    BEGIN CATCH",
  "        IF XACT_STATE() <> 0",
  "            ROLLBACK;",
  "        THROW;",
  "    END CATCH",
  "END",
  "GO",
];
const IZIN = [
  "CREATE PROCEDURE IzinEkle",
  "    @CalisanId int,",
  "    @Baslangic date,",
  "    @Bitis date,",
  "    @Tur nvarchar(20)",
  "AS",
  "BEGIN",
  "    SET NOCOUNT ON;",
  "    IF @Bitis < @Baslangic",
  "        THROW 50010, N'Bitiş tarihi başlangıçtan önce olamaz.', 1;",
  "    INSERT INTO Izin (CalisanId, Baslangic, Bitis, Tur)",
  "    SELECT @CalisanId, @Baslangic, @Bitis, @Tur",
  "    WHERE NOT EXISTS (",
  "        SELECT 1 FROM Izin",
  "        WHERE CalisanId = @CalisanId",
  "          AND Baslangic <= @Bitis",
  "          AND Bitis >= @Baslangic",
  "    );",
  "    IF @@ROWCOUNT = 0",
  "        THROW 50011, N'Bu tarihlerde başka bir izin var.', 1;",
  "END",
  "GO",
];

export const PROJECT = sqlProjesi({
  id: "tsql.proje.personel-yonetimi",
  version: 1,
  veritabani: "PraxPersonel",
  scenario:
    "İnsan kaynakları birimi, elle tuttuğu tabloları bırakıp raporlarını veritabanından almak istiyor. Yöneticiler departman özetini, ekiplerini ve proje yükünü görecek. Maaş artışı ve izin kaydı ise hatalı girişi reddeden, yarım kayıt bırakmayan saklı yordamlarla (stored procedure) yapılacak.",
  problem: [
    "İlk beş görevde rapor sorgularını yaz. Birinci görevde raporu görünüm (view) olarak sakla.",
    "Son iki görevde birer saklı yordam yaz. Yordam geçersiz girişi anlaşılır bir hatayla reddetmeli ve tabloyu değiştirmemelidir.",
    "Hata numaraları 50000’den büyük olmalı; iletiler kullanıcının anlayacağı Türkçeyle yazılmalıdır.",
  ],
  goals: [
    "Aynı tabloyu iki rolde kullanmak",
    "Grup içinde sıralamak ve eşit değerleri kaybetmemek",
    "Tarih aralıklarıyla doğru hesap yapmak",
    "Hata yönetimi olan güvenli yordam yazmak",
  ],
  layout: {
    head: ["Tablo", "Bir satırı neyi anlatır?"],
    rows: [
      ["Departman", "Bir departman"],
      ["Calisan", "Bir çalışan; YoneticiId aynı tablodaki başka bir satırdır"],
      ["Proje", "Bir proje"],
      ["ProjeCalisan", "Bir çalışanın bir projedeki toplam saati"],
      ["Izin", "Başlangıç ve bitiş günü dahil tek izin"],
    ],
  },
  allowed: [
    "İlk beş görev veri değiştirmez; birinci görev yalnız bir görünüm oluşturur.",
    "MaasArtir yalnız Calisan.Maas sütununu, IzinEkle yalnız Izin tablosunu değiştirebilir.",
  ],
  finish:
    "Beş raporun sonucu beklenenle aynı olmalı. İki yordam geçerli çağrıda istenen değişikliği yapmalı, geçersiz çağrıda hata vermeli ve tabloları olduğu gibi bırakmalıdır.",
  dersNotu:
    "SELF JOIN, sıralama fonksiyonları ve tarih fonksiyonları raporlar için; saklı yordam, TRY ve CATCH ile THROW dersleri son iki görev için gereklidir.",
  gorevler: [
    {
      id: "departman-ozeti",
      baslik: "Departman özeti görünümü",
      istek:
        "Her departmanın çalışan sayısını, ortalama ve en yüksek maaşını veren DepartmanOzeti görünümünü oluştur ve oku.",
      kurallar: [
        "Sütunlar: DepartmanId, Ad, CalisanSayisi, OrtalamaMaas, EnYuksekMaas.",
        "Ortalamayı decimal(10,2) türüne çevir.",
        "Sıralamayı görünümün içine değil, onu okuyan sorguya yaz: DepartmanId artan.",
      ],
      sinir:
        "Tolga Bal’ın departmanı yoktur; hiçbir departmanın sayısına girmez. Çalışanı olmayan bir departman açılırsa o da 0 ile görünmelidir.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["DepartmanId", "int"],
          ["Ad", "nvarchar(40)"],
          ["CalisanSayisi", "int"],
          ["OrtalamaMaas", "decimal(10,2)"],
          ["EnYuksekMaas", "decimal(10,2)"],
        ],
        satirlar: [
          [1, "Satış", 2, 50750, 54000],
          [2, "Yazılım", 2, 80000, 92000],
          [3, "İnsan Kaynakları", 1, 54000, 54000],
        ],
      },
      ipuclari: [
        "Önce yalnız SELECT sorgusunu yaz ve sonucunu denetle; görünüme sonra dönüştür.",
        "Departmanı koruyan LEFT JOIN ve COUNT(c.CalisanId) kullan.",
        "CREATE VIEW kendi yığınında (batch) tek komut olmalıdır; ardından GO yaz.",
      ],
      cozum: [
        "CREATE VIEW DepartmanOzeti AS",
        "SELECT d.DepartmanId, d.Ad, COUNT(c.CalisanId) AS CalisanSayisi,",
        "       CAST(AVG(c.Maas) AS decimal(10,2)) AS OrtalamaMaas,",
        "       MAX(c.Maas) AS EnYuksekMaas",
        "FROM Departman AS d",
        "LEFT JOIN Calisan AS c ON c.DepartmanId = d.DepartmanId",
        "GROUP BY d.DepartmanId, d.Ad;",
        "GO",
        "SELECT DepartmanId, Ad, CalisanSayisi, OrtalamaMaas, EnYuksekMaas",
        "FROM DepartmanOzeti",
        "ORDER BY DepartmanId;",
      ],
      aciklama: [
        {
          line: 1,
          text: "Görünüm sorguyu saklar; veriyi ayrıca kopyalamaz.",
        },
        {
          line: 6,
          text: "LEFT JOIN, yeni açılan ve henüz çalışanı olmayan departmanı da gösterir.",
        },
        { line: 8, text: "GO, SELECT’i ayrı bir yığına taşır." },
        {
          line: 11,
          text: "Sıra yalnız okuyan sorgudaki ORDER BY ile garanti edilir.",
        },
      ],
      diger: [
        {
          ad: "Görünüm oluşturmadan aynı rapor",
          sql: [
            "SELECT d.DepartmanId, d.Ad, COUNT(c.CalisanId) AS CalisanSayisi,",
            "       CAST(SUM(c.Maas) / COUNT(c.CalisanId) AS decimal(10,2)) AS OrtalamaMaas,",
            "       MAX(c.Maas) AS EnYuksekMaas",
            "FROM Departman AS d",
            "INNER JOIN Calisan AS c ON c.DepartmanId = d.DepartmanId",
            "GROUP BY d.DepartmanId, d.Ad",
            "ORDER BY d.DepartmanId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT DepartmanId, Pozisyon AS Ad, COUNT(*) AS CalisanSayisi,",
          "       CAST(AVG(Maas) AS decimal(10,2)) AS OrtalamaMaas,",
          "       MAX(Maas) AS EnYuksekMaas",
          "FROM Calisan",
          "GROUP BY DepartmanId, Pozisyon",
          "ORDER BY DepartmanId;",
        ],
        neden:
          "Gereksiz bir sütun daha gruplanınca departmanlar pozisyonlara bölünür; departmanı NULL olan çalışan da ayrı bir grup olur.",
      },
    },
    {
      id: "ekipler",
      baslik: "Yönetici ve ekibi",
      istek:
        "Kendisine bağlı çalışan bulunan her yöneticinin ekip sayısını ve ekibinin toplam maaşını göster.",
      kurallar: [
        "Sütunlar: YoneticiId, AdSoyad, EkipSayisi, EkipMaasi.",
        "Yalnız doğrudan bağlı çalışanlar sayılır.",
        "YoneticiId değerine göre artan sırala.",
      ],
      sinir:
        "Nur Aksoy’un yöneticisi yoktur (NULL); hiçbir ekipte sayılmaz ama kendisi yöneticidir.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["YoneticiId", "int"],
          ["AdSoyad", "nvarchar(60)"],
          ["EkipSayisi", "int"],
          ["EkipMaasi", "decimal(10,2)"],
        ],
        satirlar: [
          [1, "Nur Aksoy", 3, 176000],
          [2, "Emre Güneş", 1, 41000],
          [3, "Derya Polat", 1, 47500],
        ],
      },
      ipuclari: [
        "Calisan tablosu iki kez kullanılır: biri yönetici (y), biri çalışan (c).",
        "Bağlantı c.YoneticiId = y.CalisanId biçimindedir.",
        "Toplanacak maaş yöneticinin değil, ekip üyesinindir: SUM(c.Maas).",
      ],
      cozum: [
        "SELECT y.CalisanId AS YoneticiId, y.AdSoyad, COUNT(*) AS EkipSayisi,",
        "       SUM(c.Maas) AS EkipMaasi",
        "FROM Calisan AS c",
        "INNER JOIN Calisan AS y ON y.CalisanId = c.YoneticiId",
        "GROUP BY y.CalisanId, y.AdSoyad",
        "ORDER BY y.CalisanId;",
      ],
      aciklama: [
        { line: 2, text: "c takma adı ekip üyesini, y yöneticiyi gösterir." },
        {
          line: 4,
          text: "INNER JOIN hem yöneticisi olmayanı hem de ekibi olmayanı dışarıda bırakır.",
        },
      ],
      diger: [
        {
          ad: "Önce ekipleri toplama",
          sql: [
            "WITH Ekip AS (",
            "    SELECT YoneticiId, COUNT(*) AS EkipSayisi, SUM(Maas) AS EkipMaasi",
            "    FROM Calisan",
            "    WHERE YoneticiId IS NOT NULL",
            "    GROUP BY YoneticiId",
            ")",
            "SELECT e.YoneticiId, y.AdSoyad, e.EkipSayisi, e.EkipMaasi",
            "FROM Ekip AS e",
            "INNER JOIN Calisan AS y ON y.CalisanId = e.YoneticiId",
            "ORDER BY e.YoneticiId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT y.CalisanId AS YoneticiId, y.AdSoyad, COUNT(*) AS EkipSayisi,",
          "       SUM(y.Maas) AS EkipMaasi",
          "FROM Calisan AS c",
          "INNER JOIN Calisan AS y ON y.CalisanId = c.YoneticiId",
          "GROUP BY y.CalisanId, y.AdSoyad",
          "ORDER BY y.CalisanId;",
        ],
        neden:
          "Takma adlar karışmıştır: yöneticinin kendi maaşı, ekip üyesi sayısı kadar toplanır.",
      },
    },
    {
      id: "en-yuksek",
      baslik: "Departmanın en yüksek maaşlısı",
      istek:
        "Her departmanda en yüksek maaşı alan çalışanı göster. Eşitlik varsa hepsi görünsün.",
      kurallar: [
        "Sütunlar: DepartmanId, Departman, AdSoyad, Maas.",
        "Departmanı olmayan çalışan girmez.",
        "DepartmanId değerine göre artan sırala.",
      ],
      sinir:
        "Bu veride departman içinde eşitlik yoktur ama maaşlar değişebilir. ROW_NUMBER eşit iki kişiden birini rastgele bırakır.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["DepartmanId", "int"],
          ["Departman", "nvarchar(40)"],
          ["AdSoyad", "nvarchar(60)"],
          ["Maas", "decimal(10,2)"],
        ],
        satirlar: [
          [1, "Satış", "Derya Polat", 54000],
          [2, "Yazılım", "Nur Aksoy", 92000],
          [3, "İnsan Kaynakları", "Lale Şen", 54000],
        ],
      },
      ipuclari: [
        "MAX(Maas) tutarı verir ama kimin aldığını söylemez. Satırları departman içinde sırala.",
        "RANK() OVER (PARTITION BY DepartmanId ORDER BY Maas DESC) eşitlere aynı sırayı verir.",
        "Pencere fonksiyonu WHERE içinde kullanılamaz; sırayı CTE’de hesapla, dışarıda süz.",
      ],
      cozum: [
        "WITH Sirali AS (",
        "    SELECT DepartmanId, AdSoyad, Maas,",
        "           RANK() OVER (PARTITION BY DepartmanId ORDER BY Maas DESC) AS Sira",
        "    FROM Calisan",
        ")",
        "SELECT s.DepartmanId, d.Ad AS Departman, s.AdSoyad, s.Maas",
        "FROM Sirali AS s",
        "INNER JOIN Departman AS d ON d.DepartmanId = s.DepartmanId",
        "WHERE s.Sira = 1",
        "ORDER BY s.DepartmanId;",
      ],
      aciklama: [
        {
          line: 3,
          text: "Sıra her departmanda 1’den başlar; eşit maaşlar aynı sırayı alır.",
        },
        {
          line: 8,
          text: "INNER JOIN, departmanı NULL olan çalışanı sonuçtan çıkarır.",
        },
        { line: 9, text: "Süzme, sıra hesaplandıktan sonra yapılır." },
      ],
      diger: [
        {
          ad: "İlişkili alt sorguyla",
          sql: [
            "SELECT c.DepartmanId, d.Ad AS Departman, c.AdSoyad, c.Maas",
            "FROM Calisan AS c",
            "INNER JOIN Departman AS d ON d.DepartmanId = c.DepartmanId",
            "WHERE c.Maas = (SELECT MAX(x.Maas) FROM Calisan AS x WHERE x.DepartmanId = c.DepartmanId)",
            "ORDER BY c.DepartmanId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT c.DepartmanId, d.Ad AS Departman, c.AdSoyad, c.Maas",
          "FROM Calisan AS c",
          "INNER JOIN Departman AS d ON d.DepartmanId = c.DepartmanId",
          "WHERE c.Maas = (SELECT MAX(Maas) FROM Calisan)",
          "ORDER BY c.DepartmanId;",
        ],
        neden:
          "Alt sorgu departmana bağlı değildir; bütün şirketin en yüksek maaşını bulur ve tek satır döndürür.",
      },
    },
    {
      id: "proje-yuku",
      baslik: "Proje yükü",
      istek:
        "Her çalışanın 2026’da devam eden projelerdeki toplam saatini göster. Devam eden projesi olmayan 0 ile görünsün.",
      kurallar: [
        "Devam eden proje: Bitis değeri NULL olan proje.",
        "Sütunlar: CalisanId, AdSoyad, ToplamSaat.",
        "CalisanId değerine göre artan sırala.",
      ],
      sinir:
        "Depo taşıma projesi bitmiştir. Projenin bitmiş olması ile çalışanın projesinin olmaması ayrı durumlardır; ikisinde de çalışan listede kalmalıdır.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["CalisanId", "int"],
          ["AdSoyad", "nvarchar(60)"],
          ["ToplamSaat", "int"],
        ],
        satirlar: [
          [1, "Nur Aksoy", 120],
          [2, "Emre Güneş", 200],
          [3, "Derya Polat", 0],
          [4, "Kerem Uçar", 0],
          [5, "Lale Şen", 30],
          [6, "Tolga Bal", 0],
        ],
      },
      ipuclari: [
        "Önce devam eden projelerdeki atamaları ayrı bir sonuç olarak hazırla.",
        "Bitis IS NULL koşulu en dıştaki WHERE’de olursa LEFT JOIN’in boş satırları da koşulu geçer ve sonuç karışır.",
        "Hazırladığın sonucu çalışanlara LEFT JOIN ile bağla ve NULL toplamı 0 yap.",
      ],
      cozum: [
        "WITH Acik AS (",
        "    SELECT a.CalisanId, a.Saat",
        "    FROM ProjeCalisan AS a",
        "    INNER JOIN Proje AS p ON p.ProjeId = a.ProjeId",
        "    WHERE p.Bitis IS NULL",
        ")",
        "SELECT c.CalisanId, c.AdSoyad, COALESCE(SUM(x.Saat), 0) AS ToplamSaat",
        "FROM Calisan AS c",
        "LEFT JOIN Acik AS x ON x.CalisanId = c.CalisanId",
        "GROUP BY c.CalisanId, c.AdSoyad",
        "ORDER BY c.CalisanId;",
      ],
      aciklama: [
        {
          line: 5,
          text: "Bitmiş proje, çalışanlarla birleştirmeden önce ayrılır.",
        },
        { line: 9, text: "Açık projesi olmayan çalışan korunur." },
      ],
      diger: [
        {
          ad: "CASE ile koşullu toplam",
          sql: [
            "SELECT c.CalisanId, c.AdSoyad,",
            "       SUM(CASE WHEN p.ProjeId IS NOT NULL AND p.Bitis IS NULL THEN a.Saat ELSE 0 END) AS ToplamSaat",
            "FROM Calisan AS c",
            "LEFT JOIN ProjeCalisan AS a ON a.CalisanId = c.CalisanId",
            "LEFT JOIN Proje AS p ON p.ProjeId = a.ProjeId",
            "GROUP BY c.CalisanId, c.AdSoyad",
            "ORDER BY c.CalisanId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT c.CalisanId, c.AdSoyad, COALESCE(SUM(a.Saat), 0) AS ToplamSaat",
          "FROM Calisan AS c",
          "LEFT JOIN ProjeCalisan AS a ON a.CalisanId = c.CalisanId",
          "LEFT JOIN Proje AS p ON p.ProjeId = a.ProjeId",
          "WHERE p.Bitis IS NULL",
          "GROUP BY c.CalisanId, c.AdSoyad",
          "ORDER BY c.CalisanId;",
        ],
        neden:
          "Projesi olmayan Tolga kalır ama yalnız bitmiş projede çalışan Derya ile Kerem listeden silinir.",
      },
    },
    {
      id: "izin-gunleri",
      baslik: "İzin günleri",
      istek:
        "2026’da izin kullanan her çalışanın kullandığı toplam takvim gününü göster.",
      kurallar: [
        "Başlangıç ve bitiş günü dahildir. Hafta sonları da sayılır.",
        "Sütunlar: CalisanId, AdSoyad, IzinGunu.",
        "CalisanId değerine göre artan sırala.",
      ],
      sinir:
        "2 Kasım’da başlayıp aynı gün biten izin 0 değil 1 gündür. Tablodaki izinlerin hepsi 2026 içindedir.",
      sirali: true,
      beklenen: {
        sutunlar: [
          ["CalisanId", "int"],
          ["AdSoyad", "nvarchar(60)"],
          ["IzinGunu", "int"],
        ],
        satirlar: [
          [1, "Nur Aksoy", 12],
          [3, "Derya Polat", 7],
          [5, "Lale Şen", 1],
        ],
      },
      ipuclari: [
        "DATEDIFF(day, Baslangic, Bitis) iki tarih arasında geçen gün sınırını sayar.",
        "İki uç da dahil olduğu için her izne 1 ekle.",
        "Birden çok izni olan çalışan için sonuçları topla.",
      ],
      cozum: [
        "SELECT c.CalisanId, c.AdSoyad,",
        "       SUM(DATEDIFF(day, i.Baslangic, i.Bitis) + 1) AS IzinGunu",
        "FROM Izin AS i",
        "INNER JOIN Calisan AS c ON c.CalisanId = i.CalisanId",
        "WHERE i.Baslangic >= '2026-01-01' AND i.Baslangic < '2027-01-01'",
        "GROUP BY c.CalisanId, c.AdSoyad",
        "ORDER BY c.CalisanId;",
      ],
      aciklama: [
        {
          line: 2,
          text: "+ 1 her izin için ayrı eklenir; bu yüzden toplamanın içindedir.",
        },
        {
          line: 5,
          text: "Yıl sınırı sütuna fonksiyon uygulamadan yazılır; dizin varsa kullanılabilir.",
        },
      ],
      diger: [
        {
          ad: "Bitişe bir gün ekleme",
          sql: [
            "SELECT c.CalisanId, c.AdSoyad,",
            "       SUM(DATEDIFF(day, i.Baslangic, DATEADD(day, 1, i.Bitis))) AS IzinGunu",
            "FROM Izin AS i",
            "INNER JOIN Calisan AS c ON c.CalisanId = i.CalisanId",
            "WHERE YEAR(i.Baslangic) = 2026",
            "GROUP BY c.CalisanId, c.AdSoyad",
            "ORDER BY c.CalisanId;",
          ],
        },
      ],
      tuzak: {
        sql: [
          "SELECT c.CalisanId, c.AdSoyad,",
          "       SUM(DATEDIFF(day, i.Baslangic, i.Bitis)) + 1 AS IzinGunu",
          "FROM Izin AS i",
          "INNER JOIN Calisan AS c ON c.CalisanId = i.CalisanId",
          "GROUP BY c.CalisanId, c.AdSoyad",
          "ORDER BY c.CalisanId;",
        ],
        neden:
          "1, toplamın dışına bir kez eklenir. İki izni olan Derya için 7 yerine 6 gün bulunur.",
      },
    },
    {
      id: "maas-artir",
      baslik: "Maaş artışı yordamı",
      istek:
        "Bir departmanın maaşlarını verilen yüzdeyle artıran MaasArtir yordamını yaz.",
      kurallar: [
        "Parametreler: @DepartmanId int, @Yuzde decimal(5,2).",
        "Yüzde 0’dan büyük, en çok 25 olmalı; değilse 50002 numaralı hata verilsin.",
        "Departman yoksa 50001 numaralı hata verilsin.",
        "Güncelleme işlem içinde yapılsın; hata olursa geri alınıp yeniden bildirilsin.",
      ],
      sinir:
        "Olmayan departman için UPDATE hata vermez, yalnız 0 satır değiştirir. Çağıran bunu başarı sanmamalıdır.",
      denemeler: [
        {
          ad: "Satış departmanına %10 artış",
          cagri: ["EXEC MaasArtir @DepartmanId = 1, @Yuzde = 10;"],
          degisen: {
            Calisan: [
              [3, "Derya Polat", 1, 59400, "2019-06-17", "Satış sorumlusu", 1],
              [4, "Kerem Uçar", 1, 52250, "2023-02-06", "Satış temsilcisi", 3],
            ],
          },
        },
        {
          ad: "Olmayan departman",
          cagri: ["EXEC MaasArtir @DepartmanId = 9, @Yuzde = 10;"],
          hata: { no: 50001, ileti: "Departman bulunamadı." },
          degisen: {},
        },
        {
          ad: "%40 artış",
          cagri: ["EXEC MaasArtir @DepartmanId = 1, @Yuzde = 40;"],
          hata: {
            no: 50002,
            ileti: "Artış yüzdesi 0 ile 25 arasında olmalı.",
          },
          degisen: {},
        },
      ],
      ipuclari: [
        "Önce giriş denetimlerini yaz: IF … THROW 50001, N'…', 1.",
        "UPDATE’i BEGIN TRANSACTION ile COMMIT arasına, bunların hepsini TRY bloğuna koy.",
        "CATCH içinde XACT_STATE() 0 değilse ROLLBACK yap, sonra parametresiz THROW ile hatayı yeniden bildir.",
        "Yüzdeyi Maas * (100 + @Yuzde) / 100 biçiminde uygula.",
      ],
      cozum: MAAS,
      aciklama: [
        {
          line: 7,
          text: "Beklenmeyen bir çalışma hatasında işlem yarım kalmaz.",
        },
        {
          line: 8,
          text: "NULL ayrıca denetlenir; yoksa karşılaştırmalar bilinmiyor olur ve giriş kabul edilir.",
        },
        {
          line: 11,
          text: "Var olmayan departman açık bir hatayla bildirilir.",
        },
        {
          line: 15,
          text: "Sonuç decimal(10,2) sütununa yuvarlanarak yazılır.",
        },
        { line: 20, text: "Açık işlem varsa geri alınır." },
        { line: 22, text: "Özgün hata numarası ve iletisi çağırana ulaşır." },
      ],
      diger: [
        {
          ad: "Tek komutla ve @@ROWCOUNT denetimiyle",
          sql: [
            "CREATE PROCEDURE MaasArtir",
            "    @DepartmanId int,",
            "    @Yuzde decimal(5,2)",
            "AS",
            "BEGIN",
            "    SET NOCOUNT ON;",
            "    IF COALESCE(@Yuzde, 0) <= 0 OR @Yuzde > 25",
            "        THROW 50002, N'Artış yüzdesi 0 ile 25 arasında olmalı.', 1;",
            "    IF (SELECT COUNT(*) FROM Departman WHERE DepartmanId = @DepartmanId) = 0",
            "        THROW 50001, N'Departman bulunamadı.', 1;",
            "    UPDATE Calisan",
            "    SET Maas = Maas + Maas * @Yuzde / 100",
            "    WHERE DepartmanId = @DepartmanId;",
            "END",
            "GO",
          ],
        },
      ],
      tuzak: {
        sql: MAAS.filter(
          (s) => !/NOT EXISTS|50001|Yuzde IS NULL|50002/.test(s),
        ),
        neden:
          "Girişler denetlenmez. Olmayan departman sessizce geçer, %40 artış da kabul edilir.",
      },
    },
    {
      id: "izin-ekle",
      baslik: "İzin kaydı yordamı",
      istek:
        "Çakışan izni reddeden IzinEkle yordamını yaz. Aynı çalışanın iki izni ortak gün içeremez.",
      kurallar: [
        "Parametreler: @CalisanId int, @Baslangic date, @Bitis date, @Tur nvarchar(20).",
        "Bitiş başlangıçtan önceyse 50010, izin çakışıyorsa 50011 numaralı hata verilsin.",
        "Başka çalışanların izinleri çakışma sayılmaz.",
      ],
      sinir:
        "13 Ekim’de biten izinden sonra 14 Ekim’de başlayan izin çakışmaz; 13 Ekim’de başlayan çakışır.",
      denemeler: [
        {
          ad: "Bitişik ama çakışmayan izin",
          cagri: [
            "EXEC IzinEkle @CalisanId = 3, @Baslangic = '2026-10-14', @Bitis = '2026-10-16', @Tur = N'Yıllık';",
          ],
          degisen: { Izin: [[5, 3, "2026-10-14", "2026-10-16", "Yıllık"]] },
        },
        {
          ad: "Son günü çakışan izin",
          cagri: [
            "EXEC IzinEkle @CalisanId = 3, @Baslangic = '2026-10-13', @Bitis = '2026-10-15', @Tur = N'Yıllık';",
          ],
          hata: { no: 50011, ileti: "Bu tarihlerde başka bir izin var." },
          degisen: {},
        },
        {
          ad: "Ters tarih",
          cagri: [
            "EXEC IzinEkle @CalisanId = 2, @Baslangic = '2026-12-20', @Bitis = '2026-12-18', @Tur = N'Yıllık';",
          ],
          hata: { no: 50010, ileti: "Bitiş tarihi başlangıçtan önce olamaz." },
          degisen: {},
        },
      ],
      ipuclari: [
        "İki aralık ne zaman ortak gün içerir? Biri, diğeri bitmeden başlamış ve diğeri başladıktan sonra bitmişse.",
        "Koşul: Baslangic <= @Bitis AND Bitis >= @Baslangic.",
        "Denetimle eklemeyi INSERT … SELECT … WHERE NOT EXISTS ile tek komutta birleştir; @@ROWCOUNT 0 ise çakışma vardır.",
      ],
      cozum: IZIN,
      aciklama: [
        {
          line: 9,
          text: "Ters aralık, çakışma denetimine girmeden reddedilir.",
        },
        {
          line: 13,
          text: "Çakışan izin varsa SELECT satır üretmez ve hiçbir şey eklenmez. Aynı anda gelen iki çağrının birbirini görmesi kesin istenirse işlem SERIALIZABLE düzeyinde yürütülür.",
        },
        {
          line: 16,
          text: "Bu iki koşul birlikte, aralıkların en az bir ortak günü olduğunu söyler.",
        },
        {
          line: 19,
          text: "@@ROWCOUNT hemen sonraki komutta okunur; araya başka komut girerse değeri değişir.",
        },
      ],
      diger: [
        {
          ad: "Önce denetle, sonra ekle (denetim ile ekleme arasına başka bir çağrı daha kolay girebilir)",
          sql: [
            "CREATE PROCEDURE IzinEkle",
            "    @CalisanId int,",
            "    @Baslangic date,",
            "    @Bitis date,",
            "    @Tur nvarchar(20)",
            "AS",
            "BEGIN",
            "    SET NOCOUNT ON;",
            "    IF @Bitis < @Baslangic",
            "        THROW 50010, N'Bitiş tarihi başlangıçtan önce olamaz.', 1;",
            "    IF EXISTS (SELECT 1 FROM Izin WHERE CalisanId = @CalisanId AND Baslangic <= @Bitis AND Bitis >= @Baslangic)",
            "        THROW 50011, N'Bu tarihlerde başka bir izin var.', 1;",
            "    INSERT INTO Izin (CalisanId, Baslangic, Bitis, Tur)",
            "    VALUES (@CalisanId, @Baslangic, @Bitis, @Tur);",
            "END",
            "GO",
          ],
        },
      ],
      tuzak: {
        sql: IZIN.map((s) =>
          s
            .replace("Baslangic <= @Bitis", "Baslangic = @Baslangic")
            .replace("Bitis >= @Baslangic", "Bitis = @Bitis"),
        ),
        neden:
          "Yalnız birebir aynı izin yakalanır; bir günü ortak olan izin kabul edilir.",
      },
    },
  ],
  milestones: [
    {
      title: "Yapıyı raporla",
      text: "Departmanları ve ekipleri doğru grupla.",
      requirements: ["departman-ozeti", "ekipler"],
    },
    {
      title: "Sırala ve süreleri hesapla",
      text: "Grup içi sıra, koşullu toplam ve gün hesabını tamamla.",
      requirements: ["en-yuksek", "proje-yuku", "izin-gunleri"],
    },
    {
      title: "Güvenli yordamlar",
      text: "Geçersiz girişi reddet, yarım kayıt bırakma.",
      requirements: ["maas-artir", "izin-ekle"],
    },
  ],
  related: [
    { lessonId: "tsql.t06-self-join", title: "SELF JOIN" },
    {
      lessonId: "tsql.t08-row-number-ve-rank",
      title: "ROW_NUMBER, RANK ve DENSE_RANK",
    },
    { lessonId: "tsql.t04-tarih-fonksiyonlari", title: "Tarih fonksiyonları" },
    { lessonId: "tsql.t12-gorunum-view", title: "Görünüm (view)" },
    {
      lessonId: "tsql.t12-sakli-yordam-stored-procedure",
      title: "Saklı yordam (stored procedure)",
    },
    { lessonId: "tsql.t14-try-ve-catch", title: "TRY ve CATCH" },
    { lessonId: "tsql.t14-throw", title: "THROW" },
  ],
  sources: [
    ms("t-sql/functions/rank-transact-sql", "RANK", "Eşit değerler"),
    ms("t-sql/functions/datediff-transact-sql", "DATEDIFF", "Gün sınırları"),
    ms(
      "t-sql/statements/create-procedure-transact-sql",
      "CREATE PROCEDURE",
      "Parametreler",
    ),
    ms("t-sql/language-elements/throw-transact-sql", "THROW", "Hata numarası"),
    ms(
      "t-sql/functions/xact-state-transact-sql",
      "XACT_STATE",
      "Dönüş değerleri",
    ),
  ],
});
