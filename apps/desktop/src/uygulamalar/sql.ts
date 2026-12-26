/** SQL uygulamalı çalışmaları. Sonuçlar sınamada SQLite ile karşılaştırılır; SQL Server'da denenmemiştir. */
import { TABLOLAR } from "../lessons/tsql/veri.ts";
import { IS_SQL } from "./is-sql.ts";
import { SQL_2 } from "./sql-2.ts";
import { SQL_3 } from "./sql-3.ts";
import { SQL_4 } from "./sql-4.ts";
import { SQL_5 } from "./sql-5.ts";
import { SQL_6 } from "./sql-6.ts";
import { SQL_7 } from "./sql-7.ts";
import { SQL_8 } from "./sql-8.ts";
import { SQL_9 } from "./sql-9.ts";
import { SQL_10 } from "./sql-10.ts";
import { SQL_11 } from "./sql-11.ts";
import { SQL_12 } from "./sql-12.ts";
import { SQL_13 } from "./sql-13.ts";
import type { Uygulama } from "./tip.ts";

const LISTE: Uygulama[] = [
  {
    id: "tsql.uygulama.universite",
    ad: "Üniversite: ders başarı raporu",
    sure: "30–40 dakika",
    senaryo:
      "Dekanlık her ders için kaç kayıt olduğunu, kaçının notlandığını ve ortalamayı görmek istiyor. Bazı finaller henüz girilmedi. Hiç kaydı olmayan ders de raporda durmalı.",
    hedefler: [
      "Kaydı olmayan dersi raporda tutmak",
      "NULL notların sayıya ve ortalamaya etkisini yönetmek",
      "Satır başına hesabı grup özetine çevirmek",
    ],
    dersler: [
      ["tsql.t06-left-join", "LEFT JOIN"],
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t05-ozet-fonksiyonlarinda-null", "Özet fonksiyonlarında NULL"],
    ],
    ornekler: [
      {
        ad: "MAT101 için",
        giris: "Dört kayıt; birinin finali NULL",
        cikis: "Kayitli 4, Notlanan 3, Ortalama 73.80",
      },
    ],
    adimlar: [
      {
        ad: "Bütün dersleri getir",
        gorev: "Ders tablosunu DersKaydi ile birleştir. SEC110 kaybolmasın.",
        ipuclari: [
          "Hangi tablonun bütün satırları korunmalı? O tablo solda dursun.",
          "FROM Ders AS d LEFT JOIN DersKaydi AS k ON k.DersId = d.DersId",
        ],
      },
      {
        ad: "Kayıtları say",
        gorev:
          "Her ders için kayıt sayısını ve finali girilmiş kayıt sayısını bul.",
        ipuclari: [
          "COUNT(*) boş eşleşmeyi de 1 sayar.",
          "COUNT(sütun) yalnız NULL olmayanları sayar. İki farklı sütun say.",
        ],
      },
      {
        ad: "Ortalamayı ekle",
        gorev:
          "Not = vizenin %40’ı + finalin %60’ı. Dersin ortalamasını iki ondalıkla göster.",
        ipuclari: [
          "Çarpımı AVG’nin içine yaz.",
          "Finali NULL olan satırda hesap da NULL olur ve AVG onu atlar. Bunu bilerek kullan.",
        ],
      },
    ],
    baslangic: [
      "-- Sütunlar: Kod, Ad, Kayitli, Notlanan, Ortalama",
      "-- Kod değerine göre artan sırala.",
      "SELECT",
    ],
    hatalar: [
      {
        hata: "INNER JOIN kullanmak",
        neden: "Hiç kaydı olmayan SEC110 rapordan sessizce düşer.",
      },
      {
        hata: "COUNT(*) kullanmak",
        neden:
          "SEC110 için LEFT JOIN’in ürettiği boş satır sayılır ve 1 çıkar.",
      },
      {
        hata: "Eksik finali 0 saymak",
        neden:
          "Henüz girilmemiş not başarısızlık değildir; ortalamayı haksız yere düşürür.",
      },
    ],
    sinirlar: [
      "Hiç kaydı olmayan dersin ortalaması 0 değil, NULL’dur.",
      "Finali girilmemiş kayıt sayılır ama ortalamaya katılmaz.",
    ],
    cozum: [
      "SELECT d.Kod, d.Ad,",
      "       COUNT(k.KayitId) AS Kayitli,",
      "       COUNT(k.Final) AS Notlanan,",
      "       CAST(AVG(k.Vize * 0.4 + k.Final * 0.6) AS decimal(5,2)) AS Ortalama",
      "FROM Ders AS d",
      "LEFT JOIN DersKaydi AS k ON k.DersId = d.DersId",
      "GROUP BY d.DersId, d.Kod, d.Ad",
      "ORDER BY d.Kod;",
    ],
    alternatif: {
      ad: "Önce özet, sonra birleştirme",
      kod: [
        "WITH Ozet AS (",
        "  SELECT DersId, COUNT(*) AS Kayitli, COUNT(Final) AS Notlanan,",
        "         AVG(Vize * 0.4 + Final * 0.6) AS Ort",
        "  FROM DersKaydi",
        "  GROUP BY DersId",
        ")",
        "SELECT d.Kod, d.Ad, COALESCE(o.Kayitli, 0) AS Kayitli,",
        "       COALESCE(o.Notlanan, 0) AS Notlanan,",
        "       CAST(o.Ort AS decimal(5,2)) AS Ortalama",
        "FROM Ders AS d",
        "LEFT JOIN Ozet AS o ON o.DersId = d.DersId",
        "ORDER BY d.Kod;",
      ],
      fark: "Özet kendi içinde okunur ve COUNT(*) burada güvenlidir. Buna karşılık kaydı olmayan ders için COALESCE gerekir.",
    },
    oz: [
      "Kayitli ile Notlanan sayılarının neden farklı olabildiğini açıklayabiliyorum.",
      "SEC110’un ortalamasının neden 0 değil NULL olduğunu söyleyebiliyorum.",
      "Yalnız ortalaması 70’in üstündeki dersleri göstermek için HAVING kullanabilirim.",
    ],
    sonuc: {
      sutunlar: ["Kod", "Ad", "Kayitli", "Notlanan", "Ortalama"],
      ondalik: ["Ortalama"],
      satirlar: [
        ["BIL101", "Programlamaya Giriş", 3, 3, 69],
        ["MAT101", "Matematik I", 4, 3, 73.8],
        ["MIM201", "Yapı Bilgisi", 2, 1, 68],
        ["SEC110", "Sanat Tarihi", 0, 0, null],
      ],
    },
  },
  {
    id: "tsql.uygulama.eticaret",
    ad: "E-ticaret: müşteri sipariş raporu",
    sure: "35–45 dakika",
    senaryo:
      "Bir internet mağazası her müşterinin geçerli sipariş sayısını ve harcamasını görmek istiyor. İptal edilen sipariş sayılmaz. Hiç siparişi olmayan müşteri 0 ile görünmeli; ona hoş geldin kuponu gönderilecek.",
    hedefler: [
      "Üç tabloyu satır kaybetmeden birleştirmek",
      "Birleştirmede çoğalan satırları doğru saymak",
      "Süzmeyi ON ile WHERE’den hangisine yazacağını seçmek",
    ],
    dersler: [
      ["tsql.t06-coklu-birlestirme", "Çoklu birleştirme"],
      ["tsql.t06-cogalan-satir-hatasi", "Çoğalan satır hatası"],
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
    ],
    ornekler: [
      {
        ad: "1 numaralı müşteri",
        giris: "101 (teslim edildi, 91.00) ve 103 (iptal, 68.50)",
        cikis: "SiparisSayisi 1, Harcama 91.00",
      },
    ],
    adimlar: [
      {
        ad: "Müşteriyi siparişe bağla",
        gorev:
          "Bütün müşterileri koru ve yalnız iptal edilmemiş siparişleri eşleştir.",
        ipuclari: [
          "Sağ tabloya ait koşulu WHERE’e yazarsan siparişi olmayan müşteri elenir.",
          "Koşulu birleştirmenin içine koy: ON … AND s.Durum <> N'İptal'",
        ],
      },
      {
        ad: "Ürün satırlarını ekle",
        gorev: "SiparisDetay tablosunu da satır kaybetmeden bağla.",
        ipuclari: [
          "İlk birleştirme LEFT ise ikincisi de LEFT olmalı; INNER, korunan satırları yeniden atar.",
        ],
      },
      {
        ad: "Say ve topla",
        gorev:
          "Sipariş sayısını ve harcamayı bul. Harcama, satış anındaki BirimFiyat ile hesaplanır.",
        ipuclari: [
          "Bir siparişin birkaç ürün satırı var. Sipariş numarasını DISTINCT ile say.",
          "SUM hiç satır bulamazsa NULL verir; COALESCE ile 0 yap.",
        ],
      },
    ],
    baslangic: [
      "-- Sütunlar: MusteriId, AdSoyad, SiparisSayisi, Harcama",
      "-- Harcama azalan, eşitlikte MusteriId artan sırala.",
      "SELECT",
    ],
    hatalar: [
      {
        hata: "WHERE s.Durum <> N'İptal' yazmak",
        neden:
          "Siparişi olmayan müşteride Durum NULL’dır. Karşılaştırma bilinmiyor sonucunu verir ve müşteri elenir.",
      },
      {
        hata: "COUNT(s.SiparisId) kullanmak",
        neden: "İki ürünlü sipariş iki kez sayılır.",
      },
      {
        hata: "AdSoyad ile gruplamak",
        neden:
          "Ayla Demir adında iki ayrı müşteri var. Yalnız ada göre gruplarsan harcamaları birleşir.",
      },
    ],
    sinirlar: [
      "Yalnız iptal edilmiş siparişi olan müşteri de 0 ile görünür.",
      "Birden çok ürünü olan sipariş bir kez sayılır.",
    ],
    cozum: [
      "SELECT m.MusteriId, m.AdSoyad,",
      "       COUNT(DISTINCT s.SiparisId) AS SiparisSayisi,",
      "       COALESCE(SUM(d.Adet * d.BirimFiyat), 0) AS Harcama",
      "FROM Musteri AS m",
      "LEFT JOIN Siparis AS s",
      "  ON s.MusteriId = m.MusteriId AND s.Durum <> N'İptal'",
      "LEFT JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId",
      "GROUP BY m.MusteriId, m.AdSoyad",
      "ORDER BY Harcama DESC, m.MusteriId;",
    ],
    alternatif: {
      ad: "Önce sipariş tutarı, sonra müşteri özeti",
      kod: [
        "WITH Tutar AS (",
        "  SELECT s.SiparisId, s.MusteriId, SUM(d.Adet * d.BirimFiyat) AS Toplam",
        "  FROM Siparis AS s",
        "  INNER JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId",
        "  WHERE s.Durum <> N'İptal'",
        "  GROUP BY s.SiparisId, s.MusteriId",
        ")",
        "SELECT m.MusteriId, m.AdSoyad, COUNT(t.SiparisId) AS SiparisSayisi,",
        "       COALESCE(SUM(t.Toplam), 0) AS Harcama",
        "FROM Musteri AS m",
        "LEFT JOIN Tutar AS t ON t.MusteriId = m.MusteriId",
        "GROUP BY m.MusteriId, m.AdSoyad",
        "ORDER BY Harcama DESC, m.MusteriId;",
      ],
      fark: "Tutar içinde her sipariş tek satırdır; bu yüzden DISTINCT gerekmez. Ürün satırı olmayan bir sipariş ise bu yazımda sayılmaz, ilk yazımda sayılır. Örnek veride böyle bir sipariş yoktur.",
    },
    oz: [
      "Durum koşulunu WHERE’e taşısaydım hangi müşterinin kaybolacağını söyleyebiliyorum.",
      "Urun.Fiyat yerine neden SiparisDetay.BirimFiyat kullandığımı açıklayabiliyorum.",
      "Müşterisi NULL olan 105 numaralı siparişin neden bu raporda olmadığını biliyorum.",
    ],
    sonuc: {
      sutunlar: ["MusteriId", "AdSoyad", "SiparisSayisi", "Harcama"],
      ondalik: ["Harcama"],
      satirlar: [
        [5, "Onur Kılıç", 1, 164.05],
        [3, "Ayla Demir", 1, 123],
        [1, "Ayla Demir", 1, 91],
        [2, "Kaan Yurt", 1, 88.9],
        [4, "Sevgi Taş", 0, 0],
      ],
    },
  },
  {
    id: "tsql.uygulama.personel",
    ad: "Personel: maaş karşılaştırma",
    sure: "35–45 dakika",
    senaryo:
      "İnsan kaynakları, her çalışanın maaşını kendi departmanının ortalamasıyla yan yana görmek istiyor. Çalışan satırları kaybolmadan ortalama her satıra yazılmalı. Departmanı belli olmayan stajyer de listede kalmalı.",
    hedefler: [
      "Satırları birleştirmeden grup ortalamasını hesaplamak",
      "CASE ile okunur bir durum sütunu üretmek",
      "Eksik departmanı anlaşılır biçimde göstermek",
    ],
    dersler: [
      ["tsql.t08-over-ile-ara-toplam", "OVER ile hesap"],
      ["tsql.t04-coalesce-ve-case", "COALESCE ve CASE"],
      ["tsql.t07-with-ile-cte", "WITH ile CTE"],
    ],
    ornekler: [
      {
        ad: "Yazılım departmanı",
        giris: "92000 ve 68000",
        cikis: "Ortalama 80000; Nur Aksoy üstünde, Emre Güneş altında",
      },
    ],
    adimlar: [
      {
        ad: "Çalışanı departmana bağla",
        gorev:
          "Çalışan adını, departman adını ve maaşı getir. Departmanı olmayan için “Atanmamış” yaz.",
        ipuclari: [
          "Bütün çalışanlar korunacaksa Calisan solda olmalı.",
          "COALESCE(d.Ad, N'Atanmamış')",
        ],
      },
      {
        ad: "Ortalamayı her satıra yaz",
        gorev: "Satır sayısını azaltmadan departman ortalamasını ekle.",
        ipuclari: [
          "GROUP BY satırları birleştirir; burada bunu istemiyorsun.",
          "AVG(…) OVER (PARTITION BY …) her satıra kendi grubunun sonucunu yazar.",
        ],
      },
      {
        ad: "Durumu yaz",
        gorev:
          "Maaş ortalamanın üstündeyse “Üstünde”, altındaysa “Altında”, eşitse “Eşit” yaz.",
        ipuclari: [
          "Ortalamayı bir CTE’de hesaplarsan CASE içinde adıyla kullanabilirsin.",
        ],
      },
    ],
    baslangic: [
      "-- Sütunlar: AdSoyad, Departman, Maas, OrtMaas, Durum",
      "-- CalisanId değerine göre artan sırala.",
      "SELECT",
    ],
    hatalar: [
      {
        hata: "GROUP BY DepartmanId yazıp AdSoyad’ı da seçmek",
        neden:
          "Bir grupta birden çok ad var; hangisinin yazılacağı belirsizdir. SQL Server hata verir.",
      },
      {
        hata: "Takma adı aynı SELECT’in CASE’inde kullanmak",
        neden:
          "OrtMaas adı aynı SELECT listesinde henüz bilinmez. Bir CTE ya da iç sorgu gerekir.",
      },
      {
        hata: "Departmanı NULL olanı INNER JOIN ile kaybetmek",
        neden: "Tolga Bal listeden düşer ve toplam çalışan sayısı tutmaz.",
      },
    ],
    sinirlar: [
      "Departmanı NULL olanlar tek bir grup sayılır.",
      "Departmanında tek kişi olan çalışanın durumu “Eşit” olur.",
    ],
    cozum: [
      "WITH Maaslar AS (",
      "  SELECT CalisanId, AdSoyad, DepartmanId, Maas,",
      "         AVG(Maas) OVER (PARTITION BY DepartmanId) AS OrtMaas",
      "  FROM Calisan",
      ")",
      "SELECT c.AdSoyad, COALESCE(d.Ad, N'Atanmamış') AS Departman,",
      "       c.Maas, CAST(c.OrtMaas AS decimal(10,2)) AS OrtMaas,",
      "       CASE WHEN c.Maas > c.OrtMaas THEN N'Üstünde'",
      "            WHEN c.Maas < c.OrtMaas THEN N'Altında'",
      "            ELSE N'Eşit' END AS Durum",
      "FROM Maaslar AS c",
      "LEFT JOIN Departman AS d ON d.DepartmanId = c.DepartmanId",
      "ORDER BY c.CalisanId;",
    ],
    alternatif: {
      ad: "Satır başına alt sorgu",
      kod: [
        "SELECT c.AdSoyad, COALESCE(d.Ad, N'Atanmamış') AS Departman, c.Maas,",
        "       CAST(o.OrtMaas AS decimal(10,2)) AS OrtMaas,",
        "       CASE WHEN c.Maas > o.OrtMaas THEN N'Üstünde'",
        "            WHEN c.Maas < o.OrtMaas THEN N'Altında'",
        "            ELSE N'Eşit' END AS Durum",
        "FROM Calisan AS c",
        "LEFT JOIN Departman AS d ON d.DepartmanId = c.DepartmanId",
        "INNER JOIN (SELECT COALESCE(DepartmanId, 0) AS Grup, AVG(Maas) AS OrtMaas",
        "            FROM Calisan GROUP BY COALESCE(DepartmanId, 0)) AS o",
        "  ON o.Grup = COALESCE(c.DepartmanId, 0)",
        "ORDER BY c.CalisanId;",
      ],
      fark: "OVER bilmeden de yazılabilir. NULL departmanlar eşleşsin diye iki tarafta da 0 kullanılır; bu, 0 numaralı bir departman olmadığı sürece doğrudur.",
    },
    oz: [
      "OVER ile GROUP BY arasındaki satır sayısı farkını açıklayabiliyorum.",
      "Tek kişilik departmanda durumun neden “Eşit” çıktığını söyleyebiliyorum.",
      "Farkı TL olarak gösteren bir sütunu ekleyebilirim.",
    ],
    sonuc: {
      sutunlar: ["AdSoyad", "Departman", "Maas", "OrtMaas", "Durum"],
      ondalik: ["Maas", "OrtMaas"],
      satirlar: [
        ["Nur Aksoy", "Yazılım", 92000, 80000, "Üstünde"],
        ["Emre Güneş", "Yazılım", 68000, 80000, "Altında"],
        ["Derya Polat", "Satış", 54000, 50750, "Üstünde"],
        ["Kerem Uçar", "Satış", 47500, 50750, "Altında"],
        ["Lale Şen", "İnsan Kaynakları", 54000, 54000, "Eşit"],
        ["Tolga Bal", "Atanmamış", 41000, 41000, "Eşit"],
      ],
    },
  },
  ...SQL_2,
  ...SQL_3,
  ...SQL_4,
  ...SQL_5,
  ...SQL_6,
  ...SQL_7,
  ...SQL_8,
  ...SQL_9,
  ...SQL_10,
  ...SQL_11,
  ...SQL_12,
  ...SQL_13,
  ...IS_SQL,
];

/** Kendi tablosu olmayan çalışma, derslerin veritabanından çözümünde geçen tabloları gösterir. */
export const UYGULAMALAR: Uygulama[] = LISTE.map((u) => {
  if (u.tablolar) return u;
  const metin = u.cozum.join("\n");
  return {
    ...u,
    tablolar: TABLOLAR.filter((t) =>
      new RegExp(`\\b(FROM|JOIN) ${t.ad}\\b`).test(metin),
    ),
  };
});
