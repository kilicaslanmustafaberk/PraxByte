/** SQL uygulamalı çalışmaları, on birinci bölüm (0.9.5): aranabilir tarih koşulu ve yinelenen kayıt temizliği. SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const RANDEVU: Tablo[] = [
  {
    ad: "KlinikRandevu",
    sutunlar: [
      { ad: "RandevuId", tur: "int", anahtar: "PK" },
      { ad: "Hekim", tur: "nvarchar(20)" },
      { ad: "Zaman", tur: "datetime2(0)" },
      { ad: "Durum", tur: "nvarchar(10)" },
    ],
    satirlar: [
      [1, "Derya", "2027-03-11 16:30:00", "geldi"],
      [2, "Derya", "2027-03-12 00:00:00", "bekliyor"],
      [3, "Kaan", "2027-03-12 09:15:00", "bekliyor"],
      [4, "Derya", "2027-03-12 14:00:00", "iptal"],
      [5, "Kaan", "2027-03-12 23:45:00", "bekliyor"],
      [6, "Kaan", "2027-03-13 00:00:00", "bekliyor"],
      [7, "Derya", "2027-03-13 10:00:00", "bekliyor"],
    ],
  },
];

const KAYIT: Tablo[] = [
  {
    ad: "KursOnKayit",
    sutunlar: [
      { ad: "KayitId", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(20)" },
      { ad: "Eposta", tur: "varchar(40)" },
    ],
    satirlar: [
      [1, "Ada", "ada@ornek.com"],
      [2, "Bora", "bora@ornek.com"],
      [3, "Ada", "ADA@ornek.com"],
      [4, "Can", "can@ornek.com"],
      [5, "Ada", "ada@ornek.com"],
      [6, "Bora", "Bora@ornek.com"],
    ],
  },
];

export const SQL_11: Uygulama[] = [
  {
    id: "tsql.uygulama.gunluk-randevu",
    ad: "Klinik: bir günün randevuları",
    sure: "20–30 dakika",
    senaryo:
      "Kliniğin ekranı 12 Mart randevularını listeliyor ama tablo büyüdükçe açılması uzadı. Zaman sütununda dizin olduğu hâlde sorgu onu kullanamıyor. Koşulu, dizinden yararlanacak biçimde yeniden yaz; günün ilk ve son dakikası kaybolmasın.",
    hedefler: [
      "Bir günü başlangıç ve bitiş sınırıyla anlatmak",
      "Sütunu fonksiyona sokmadan koşul yazmak",
      "Gece yarısındaki kayıtları doğru güne vermek",
    ],
    dersler: [
      ["tsql.t04-tarih-fonksiyonlari", "Tarih fonksiyonları"],
      ["tsql.t13-dizin-index", "Dizin"],
      ["tsql.t13-aranabilir-sargable-kosul", "Aranabilir koşul"],
    ],
    ornekler: [
      {
        ad: "Gece yarısı",
        giris: "12 Mart 00:00 ve 13 Mart 00:00",
        cikis: "İlki listede, ikincisi değil",
      },
      { ad: "Günün sonu", giris: "12 Mart 23:45", cikis: "Listede" },
    ],
    adimlar: [
      {
        ad: "Sınırları yaz",
        gorev: "12 Mart'a ait en erken ve en geç zamanı kâğıda yaz.",
        ipuclari: [
          "Günün bittiği anı saniyesine kadar yazmak yerine 13 Mart 00:00'ın hemen öncesi diye düşün.",
        ],
      },
      {
        ad: "Koşulu kur",
        gorev: "Zaman sütununu yalın bırakıp iki karşılaştırma yaz.",
        ipuclari: [
          "Zaman >= gün başlangıcı",
          "Zaman < sonraki günün başlangıcı",
        ],
      },
      {
        ad: "Dizini ekle ve listele",
        gorev:
          "Zaman için dizin oluştur; iptal edilmeyen randevuları saatine göre sırala.",
        ipuclari: ["CREATE INDEX … ON KlinikRandevu (Zaman);"],
      },
    ],
    baslangic: kod(`
SELECT RandevuId, Hekim, Zaman
FROM KlinikRandevu
WHERE CONVERT(date, Zaman) = '2027-03-12';`),
    hatalar: [
      {
        hata: "BETWEEN '2027-03-12' AND '2027-03-13' yazmak",
        neden:
          "BETWEEN iki ucu da alır; 13 Mart 00:00 randevusu yanlış güne girer.",
      },
      {
        hata: "Zaman = '2027-03-12' yazmak",
        neden:
          "Metin gece yarısı olarak okunur; yalnız tam 00:00'daki randevu gelir.",
      },
      {
        hata: "YEAR, MONTH ve DAY ile süzmek",
        neden:
          "Sonuç doğrudur ama her satırda fonksiyon hesaplanır; dizinde aralık aranamaz.",
      },
    ],
    sinirlar: [
      "00:00'daki randevu o güne aittir.",
      "Küçük tabloda SQL Server dizini kullanmayıp tabloyu okumayı seçebilir; bu bir hata değildir.",
      "CONVERT(date, …) için SQL Server dizinden yararlanabilen özel bir yol da bulabilir. Aralık koşulu buna bağlı kalmaz.",
    ],
    cozum: kod(`
CREATE INDEX IX_KlinikRandevu_Zaman ON KlinikRandevu (Zaman);

SELECT RandevuId, Hekim, Zaman
FROM KlinikRandevu
WHERE Zaman >= '2027-03-12'
  AND Zaman < '2027-03-13'
  AND Durum <> N'iptal'
ORDER BY Zaman;`),
    alternatif: {
      ad: "Günün son saniyesini yazmak",
      kod: kod(`
SELECT RandevuId, Hekim, Zaman
FROM KlinikRandevu
WHERE Zaman BETWEEN '2027-03-12' AND '2027-03-12 23:59:59'
  AND Durum <> N'iptal'
ORDER BY Zaman;`),
      fark: "Zaman sütunu saniyeden küçük değer tutmadığı için burada sonuç aynıdır. Sütun datetime2(7) yapılırsa 23:59:59.5 gibi kayıtlar kaybolur; ilk çözüm her duyarlıkta doğru kalır.",
    },
    oz: [
      "00:00 ve 23:45 kayıtlarının neden doğru yerde olduğunu söyleyebiliyorum.",
      "Koşulda sütunun yalın kaldığını denetledim.",
      "Aynı kalıbı bir ayın bütün kayıtları için kurabiliyorum.",
    ],
    tablolar: RANDEVU,
    sonuc: {
      sutunlar: ["RandevuId", "Hekim", "Zaman"],
      ondalik: [],
      satirlar: [
        [2, "Derya", "2027-03-12 00:00:00"],
        [3, "Kaan", "2027-03-12 09:15:00"],
        [5, "Kaan", "2027-03-12 23:45:00"],
      ],
    },
  },
  {
    id: "tsql.uygulama.cift-kayit",
    ad: "Kurs: aynı kişinin çift kayıtları",
    sure: "25–35 dakika",
    senaryo:
      "Kurs ön kayıt formu yavaş açılınca bazıları düğmeye iki kez basmış. Aynı e-postadan yalnız ilk kayıt kalsın, fazlası silinsin ve bir daha oluşmasın. Silme geri alınamayacağı için önce neyin silineceğine bak.",
    hedefler: [
      "Yinelenen kayıtları gruplayarak bulmak",
      "Silmeden önce aynı koşulla listelemek",
      "Kuralı tabloya yazıp yinelemeyi önlemek",
    ],
    dersler: [
      ["tsql.t05-group-by", "GROUP BY"],
      ["tsql.t09-delete", "DELETE ile silme"],
      ["tsql.t11-begin-commit-ve-rollback", "BEGIN, COMMIT ve ROLLBACK"],
    ],
    ornekler: [
      {
        ad: "Ada'nın kayıtları",
        giris: "1, 3 ve 5 numara; birinde büyük harf var",
        cikis: "Yalnız 1 kalır",
      },
      { ad: "Can", giris: "Tek kayıt", cikis: "Dokunulmaz" },
    ],
    adimlar: [
      {
        ad: "Kalacakları bul",
        gorev: "Her e-posta için en küçük KayitId değerini listele.",
        ipuclari: [
          "GROUP BY ile MIN(KayitId) kullan.",
          "ADA@ ile ada@ aynı kişidir; LOWER ile tek yazıma çevir.",
        ],
      },
      {
        ad: "Silinecekleri gör",
        gorev:
          "Aynı alt sorguyla önce SELECT yaz. Üç satır gelmeli: 3, 5 ve 6.",
        ipuclari: ["WHERE KayitId NOT IN ( … )"],
      },
      {
        ad: "İşlem içinde sil",
        gorev:
          "SELECT'i DELETE'e çevir ve BEGIN TRANSACTION ile COMMIT arasına al.",
        ipuclari: [
          "Silinen satır sayısı beklediğin gibi değilse COMMIT yerine ROLLBACK çalıştır.",
        ],
      },
      {
        ad: "Tekrarını önle",
        gorev: "E-posta için benzersiz dizin oluştur.",
        ipuclari: ["CREATE UNIQUE INDEX … ON KursOnKayit (Eposta);"],
      },
    ],
    baslangic: kod(`
SELECT Eposta, COUNT(*) AS Adet
FROM KursOnKayit
GROUP BY Eposta
ORDER BY Eposta;`),
    hatalar: [
      {
        hata: "Eposta'sı birden çok geçen bütün satırları silmek",
        neden: "İlk kayıt da gider; Ada ve Bora kurstan tümüyle çıkar.",
      },
      {
        hata: "Benzersiz dizini silmeden önce oluşturmaya çalışmak",
        neden: "Tabloda hâlâ yineleme vardır; SQL Server dizini kurmaz.",
      },
      {
        hata: "DELETE'i denemeden çalıştırmak",
        neden:
          "Koşuldaki bir yanlış bütün tabloyu silebilir. Önce aynı WHERE ile SELECT çalıştır.",
      },
    ],
    sinirlar: [
      "Alt sorgu NULL döndürürse NOT IN hiçbir satırı seçmez. KayitId birincil anahtar olduğu için burada NULL çıkmaz.",
      "SQL Server'da harf duyarlılığı sütunun karşılaştırma kuralına bağlıdır; LOWER bunu her kurulumda aynı yapar.",
      "Kalan kayıtta telefon gibi eksik bir bilgi varsa silmeden önce öteki satırdan aktarmak gerekir.",
    ],
    cozum: kod(`
BEGIN TRANSACTION;

DELETE FROM KursOnKayit
WHERE KayitId NOT IN (
  SELECT MIN(KayitId)
  FROM KursOnKayit
  GROUP BY LOWER(Eposta)
);

COMMIT TRANSACTION;

CREATE UNIQUE INDEX UX_KursOnKayit_Eposta ON KursOnKayit (Eposta);

SELECT KayitId, Ad, Eposta
FROM KursOnKayit
ORDER BY KayitId;`),
    alternatif: {
      ad: "Daha eski bir kaydı olanı silmek",
      kod: kod(`
DELETE FROM KursOnKayit
WHERE EXISTS (
  SELECT 1
  FROM KursOnKayit AS Onceki
  WHERE LOWER(Onceki.Eposta) = LOWER(KursOnKayit.Eposta)
    AND Onceki.KayitId < KursOnKayit.KayitId
);

SELECT KayitId, Ad, Eposta
FROM KursOnKayit
ORDER BY KayitId;`),
      fark: "Kural cümle gibi okunur: aynı e-postayla daha önce açılmış bir kayıt varsa bu satır fazladır. NOT IN'deki NULL sorunu burada olmaz.",
    },
    oz: [
      "Silmeden önce hangi satırların gideceğini gördüm.",
      "Kalan üç kaydın numarasını nedeniyle söyleyebiliyorum.",
      "Aynı e-postayla yeni kayıt eklemeyi denedim ve hatayı okudum.",
    ],
    tablolar: KAYIT,
    sonuc: {
      sutunlar: ["KayitId", "Ad", "Eposta"],
      ondalik: [],
      satirlar: [
        [1, "Ada", "ada@ornek.com"],
        [2, "Bora", "bora@ornek.com"],
        [4, "Can", "can@ornek.com"],
      ],
    },
  },
];
