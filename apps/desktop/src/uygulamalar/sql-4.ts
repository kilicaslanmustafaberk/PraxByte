/** SQL uygulamalı çalışmaları, dördüncü bölüm (0.9.4): ilk derslerden sonra tek tablo, veri değiştirme ve işlem. SQL Server'da denenmemiştir. */
import type { Tablo } from "../lessons/tsql/tablo.ts";
import { kod, type Uygulama } from "./tip.ts";

const RAF: Tablo[] = [
  {
    ad: "RafUrunu",
    sutunlar: [
      { ad: "UrunId", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(30)" },
      { ad: "Kategori", tur: "nvarchar(20)" },
      { ad: "Fiyat", tur: "decimal(10,2)" },
      { ad: "Indirim", tur: "decimal(10,2)" },
    ],
    satirlar: [
      [1, "Bal", "Kahvaltı", 180, 70],
      [2, "Peynir", "Kahvaltı", 140, 20],
      [3, "Zeytin", "Kahvaltı", 95, 0],
      [4, "Ayran", "İçecek", 12.5, 2.5],
      [5, "Meyve suyu", "İçecek", 45, 5],
      [6, "Kahve", "İçecek", 130, 10],
      [7, "Deterjan", "Temizlik", 160, 40],
    ],
  },
];

const SAYIM: Tablo[] = [
  {
    ad: "RafStok",
    sutunlar: [
      { ad: "UrunKodu", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(30)" },
      { ad: "Adet", tur: "int" },
    ],
    satirlar: [
      [1, "Defter", 40],
      [2, "Kalem", 120],
      [3, "Silgi", 15],
      [4, "Cetvel", 0],
      [5, "Pergel", 8],
    ],
  },
  {
    ad: "StokSayimi",
    sutunlar: [
      { ad: "UrunKodu", tur: "int", anahtar: "PK" },
      { ad: "Ad", tur: "nvarchar(30)" },
      { ad: "Sayilan", tur: "int" },
    ],
    satirlar: [
      [1, "Defter", 38],
      [2, "Kalem", 120],
      [5, "Pergel", 0],
      [6, "Boya", 25],
    ],
  },
];

const HAVALE: Tablo[] = [
  {
    ad: "BankaHesabi",
    sutunlar: [
      { ad: "HesapNo", tur: "int", anahtar: "PK" },
      { ad: "Sahip", tur: "nvarchar(40)" },
      { ad: "Bakiye", tur: "decimal(10,2)" },
    ],
    satirlar: [
      [1, "Ada Kaya", 900],
      [2, "Bora Tan", 120.5],
      [3, "Cem Us", 40],
    ],
  },
  {
    ad: "HesapHareketi",
    sutunlar: [
      { ad: "HareketId", tur: "int", anahtar: "PK" },
      {
        ad: "HesapNo",
        tur: "int",
        anahtar: "FK",
        hedef: { tablo: "BankaHesabi", sutun: "HesapNo" },
      },
      { ad: "Tutar", tur: "decimal(10,2)" },
    ],
    satirlar: [[1, 3, 40]],
  },
];

export const SQL_4: Uygulama[] = [
  {
    id: "tsql.uygulama.indirim",
    ad: "Market: indirim listesi",
    sure: "15–20 dakika",
    senaryo:
      "Market, kahvaltılık ve içecek reyonundaki indirimleri kapıya asacak. Listede ürünün adı, eski fiyatı ve indirimli fiyatı olacak. En ucuz ürün üstte dursun; fiyatı aynı olanlar ada göre dizilsin. İndirimi olmayan ürün listeye girmesin.",
    hedefler: [
      "Sütunlardan yeni bir değer hesaplayıp adlandırmak",
      "İki koşulu birlikte doğru yazmak",
      "Hesaplanan değere göre sıralamak ve eşitliği bozmak",
    ],
    dersler: [
      ["tsql.t02-where", "WHERE ve karşılaştırma işleçleri"],
      ["tsql.t01-select-from", "SELECT ve FROM"],
      ["tsql.t01-hesap-ve-takma-ad", "Hesaplanan sütun ve takma ad"],
      ["tsql.t02-in-between", "IN ve BETWEEN"],
      ["tsql.t03-order-by", "ORDER BY ile sıralama"],
    ],
    ornekler: [
      {
        ad: "Bal",
        giris: "Fiyat 180, indirim 70",
        cikis: "Bal, 180.00, 110.00",
      },
    ],
    adimlar: [
      {
        ad: "Sütunları seç",
        gorev: "Ad, Fiyat ve indirimli fiyatı getir.",
        ipuclari: [
          "SELECT içinde iki sütunu çıkarabilirsin. AS ile sonuca SonFiyat adını ver.",
        ],
      },
      {
        ad: "Satırları süz",
        gorev: "Yalnız iki reyondaki indirimli ürünleri bırak.",
        ipuclari: [
          "Kategori IN (…) iki reyonu tek koşulda toplar.",
          "İndirimi olmayan ürünün Indirim değeri 0’dır.",
        ],
      },
      {
        ad: "Sırala",
        gorev: "Önce indirimli fiyata, sonra ada göre sırala.",
        ipuclari: [
          "ORDER BY, SELECT’ten sonra değerlendirilir; bu yüzden takma adı kullanabilir.",
        ],
      },
    ],
    baslangic: kod(`
SELECT Ad, Fiyat
FROM RafUrunu;`),
    hatalar: [
      {
        hata: "Eski fiyata göre sıralamak",
        neden:
          "Balın eski fiyatı en yüksektir ama indirimle 110’a iner. ORDER BY Fiyat onu yanlışlıkla sona atar.",
      },
      {
        hata: "OR ile AND’i parantezsiz karıştırmak",
        neden:
          "Kategori = N'Kahvaltı' OR Kategori = N'İçecek' AND Indirim > 0 yazarsan AND önce uygulanır; indirimi olmayan zeytin de listeye girer.",
      },
      {
        hata: "WHERE içinde SonFiyat kullanmak",
        neden:
          "WHERE, SELECT’ten önce değerlendirilir. SQL Server takma adı orada tanımaz ve hata verir.",
      },
    ],
    sinirlar: [
      "İndirimi 0 olan ürün listelenmez.",
      "İndirimli fiyatı aynı olan ürünler her çalıştırmada aynı sırada gelir.",
    ],
    cozum: kod(`
SELECT Ad, Fiyat, Fiyat - Indirim AS SonFiyat
FROM RafUrunu
WHERE Kategori IN (N'Kahvaltı', N'İçecek')
  AND Indirim > 0
ORDER BY SonFiyat, Ad;`),
    alternatif: {
      ad: "OR ve parantezle, takma adsız sıralama",
      kod: kod(`
SELECT Ad, Fiyat, Fiyat - Indirim AS SonFiyat
FROM RafUrunu
WHERE (Kategori = N'Kahvaltı' OR Kategori = N'İçecek')
  AND Indirim <> 0
ORDER BY Fiyat - Indirim, Ad;`),
      fark: "Sonuç aynıdır. Parantez unutulursa anlam değişir ve hesap iki yerde yazıldığı için biri değişince öteki eski kalabilir. IN ile takma ad bu iki riski kaldırır.",
    },
    oz: [
      "Takma adı neden ORDER BY’da kullanıp WHERE’de kullanamadığımı söyleyebiliyorum.",
      "Parantezi kaldırınca hangi satırın ekleneceğini biliyorum.",
      "Ad’ı sıralamadan çıkarınca nelerin belirsizleşeceğini açıklayabiliyorum.",
    ],
    tablolar: RAF,
    sonuc: {
      sutunlar: ["Ad", "Fiyat", "SonFiyat"],
      ondalik: ["Fiyat", "SonFiyat"],
      satirlar: [
        ["Ayran", 12.5, 10],
        ["Meyve suyu", 45, 40],
        ["Bal", 180, 110],
        ["Kahve", 130, 120],
        ["Peynir", 140, 120],
      ],
    },
  },
  {
    id: "tsql.uygulama.sayim",
    ad: "Kırtasiye: sayım sonucunu işleme",
    sure: "30–40 dakika",
    senaryo:
      "Dükkânda sayım yapıldı. Sayılan ürünlerin adedi düzeltilecek, kayıtlarda bulunmayan ürün eklenecek ve adedi 0 kalan ürünler listeden çıkarılacak. Sayılmayan ürünlerin adedi ise olduğu gibi kalmalı.",
    hedefler: [
      "Başka tablodaki değerle UPDATE yapmak",
      "Yalnız eksik satırları eklemek",
      "Değişiklikten önce hangi satırların etkileneceğini görmek",
    ],
    dersler: [
      ["tsql.t07-exists-ve-not-exists", "EXISTS ve NOT EXISTS"],
      ["tsql.t09-insert", "INSERT ile ekleme"],
      ["tsql.t09-update", "UPDATE ile değiştirme"],
      ["tsql.t09-delete", "DELETE ile silme"],
      ["tsql.t09-where-unutmanin-sonucu", "WHERE’i unutmanın sonucu"],
    ],
    ornekler: [
      {
        ad: "Üç farklı durum",
        giris: "Defter 40 → sayılan 38; Boya kayıtta yok; Pergel sayımda 0",
        cikis: "Defter 38 olur, Boya eklenir, Pergel silinir",
      },
    ],
    adimlar: [
      {
        ad: "Önce bak",
        gorev:
          "Sayımda bulunan ürünlerin kayıtlı adedini listele. UPDATE’te kullanacağın WHERE bu olacak.",
        ipuclari: [
          "SELECT ile doğru satırları gördükten sonra aynı WHERE’i UPDATE’e taşı.",
        ],
      },
      {
        ad: "Adetleri düzelt",
        gorev: "Yalnız sayılan ürünlerin adedini sayım değeriyle değiştir.",
        ipuclari: [
          "SET Adet = (SELECT …) alt sorgusu, o satırın ürün kodunu kullanıp tek değer döndürmelidir.",
          "WHERE yazmazsan sayılmayan ürünler için alt sorgu NULL verir.",
        ],
      },
      {
        ad: "Eksikleri ekle",
        gorev: "Sayımda olup stokta olmayan ürünleri ekle.",
        ipuclari: [
          "INSERT INTO … SELECT … ile NOT EXISTS birlikte kullanılır.",
        ],
      },
      {
        ad: "Bitenleri çıkar ve denetle",
        gorev: "Adedi 0 olanları sil, kalan listeyi göster.",
        ipuclari: [
          "Silme en sona kalmalı; Pergel’in adedi ancak UPDATE’ten sonra 0 olur.",
        ],
      },
    ],
    baslangic: kod(`
SELECT UrunKodu, Ad, Adet
FROM RafStok
WHERE UrunKodu IN (SELECT UrunKodu FROM StokSayimi)
ORDER BY UrunKodu;`),
    hatalar: [
      {
        hata: "UPDATE’e WHERE yazmamak",
        neden:
          "Silgi ile Cetvel sayılmadı; alt sorgu onlar için NULL verir. Adet NULL kabul etmediğinden SQL Server komutu reddeder. NULL kabul etseydi adetler kaybolurdu.",
      },
      {
        hata: "DELETE’i UPDATE’ten önce çalıştırmak",
        neden: "Pergel’in adedi o sırada hâlâ 8’dir; 0 olunca listede kalır.",
      },
      {
        hata: "Sayımdaki her ürünü eklemek",
        neden:
          "Defter ile Kalem zaten kayıtlıdır. Aynı birincil anahtar ikinci kez eklenemez ve INSERT hata verir.",
      },
    ],
    sinirlar: [
      "Sayılmayan ürün ile sayımda 0 çıkan ürün aynı şey değildir.",
      "Komutlar veriyi değiştirir. Baştan denemek için kurulum betiğini boş bir veritabanında yeniden çalıştır.",
    ],
    cozum: kod(`
UPDATE RafStok
SET Adet = (SELECT s.Sayilan
            FROM StokSayimi AS s
            WHERE s.UrunKodu = RafStok.UrunKodu)
WHERE UrunKodu IN (SELECT UrunKodu FROM StokSayimi);

INSERT INTO RafStok (UrunKodu, Ad, Adet)
SELECT s.UrunKodu, s.Ad, s.Sayilan
FROM StokSayimi AS s
WHERE NOT EXISTS (SELECT 1 FROM RafStok AS r
                  WHERE r.UrunKodu = s.UrunKodu);

DELETE FROM RafStok
WHERE Adet = 0;

SELECT UrunKodu, Ad, Adet
FROM RafStok
ORDER BY UrunKodu;`),
    alternatif: {
      ad: "Sayılanları silip sayımdan yeniden eklemek",
      kod: kod(`
DELETE FROM RafStok
WHERE Adet = 0
   OR UrunKodu IN (SELECT UrunKodu FROM StokSayimi);

INSERT INTO RafStok (UrunKodu, Ad, Adet)
SELECT UrunKodu, Ad, Sayilan
FROM StokSayimi
WHERE Sayilan > 0;

SELECT UrunKodu, Ad, Adet
FROM RafStok
ORDER BY UrunKodu;`),
      fark: "İki komut yeter. Ama başka bir tablo RafStok’a yabancı anahtarla bağlıysa silme reddedilir; iki komut arasında bir hata olursa ürünler kaybolur. UPDATE satırı yerinde tutar.",
    },
    oz: [
      "UPDATE’ten önce hangi satırların değişeceğini SELECT ile gösterebiliyorum.",
      "Silgi’nin adedinin neden 15 kaldığını açıklayabiliyorum.",
      "Komutların sırasını değiştirince neyin bozulacağını biliyorum.",
    ],
    tablolar: SAYIM,
    sonuc: {
      sutunlar: ["UrunKodu", "Ad", "Adet"],
      ondalik: [],
      satirlar: [
        [1, "Defter", 38],
        [2, "Kalem", 120],
        [3, "Silgi", 15],
        [6, "Boya", 25],
      ],
    },
  },
  {
    id: "tsql.uygulama.havale",
    ad: "Banka: havaleyi tek işlemde yapmak",
    sure: "25–35 dakika",
    senaryo:
      "Ada, Bora’ya 250 lira gönderiyor. Para bir hesaptan çıkıp ötekine girecek ve iki hareket kaydı oluşacak. Arada elektrik kesilse bile para ne kaybolmalı ne de çoğalmalı.",
    hedefler: [
      "Birlikte geçerli olması gereken komutları tek işlemde toplamak",
      "COMMIT’ten önce sonucu denetlemek",
      "Hangi durumda ROLLBACK gerektiğine karar vermek",
    ],
    dersler: [
      ["tsql.t09-insert", "INSERT ile ekleme"],
      ["tsql.t09-update", "UPDATE ile değiştirme"],
      ["tsql.t11-begin-commit-ve-rollback", "BEGIN, COMMIT ve ROLLBACK"],
    ],
    ornekler: [
      {
        ad: "250 liralık havale",
        giris: "Ada 900, Bora 120.50",
        cikis: "Ada 650, Bora 370.50; toplam yine 1020.50",
      },
    ],
    adimlar: [
      {
        ad: "İşlemi başlat",
        gorev: "BEGIN TRANSACTION ile işlemi aç.",
        ipuclari: [
          "Açmazsan her komut kendi başına kalıcı olur; ikincisi çalışmazsa ilki geri alınmaz.",
        ],
      },
      {
        ad: "Parayı taşı",
        gorev: "Birinci hesaptan 250 düş, ikinci hesaba 250 ekle.",
        ipuclari: ["Her UPDATE’te HesapNo koşulu bulunmalı."],
      },
      {
        ad: "Hareketleri yaz",
        gorev: "Çıkışı eksi, girişi artı tutarla HesapHareketi’ne ekle.",
        ipuclari: ["Tek INSERT içinde iki satır verebilirsin."],
      },
      {
        ad: "Denetle ve bitir",
        gorev:
          "Bakiyeler doğruysa COMMIT ile kalıcı yap. Değilse ROLLBACK ile hepsini geri al. Sonra hesapları göster.",
        ipuclari: [
          "COMMIT’ten önce bakiyelerin toplamına bak: havale toplamı değiştirmez.",
        ],
      },
    ],
    baslangic: kod(`
SELECT HesapNo, Sahip, Bakiye
FROM BankaHesabi
ORDER BY HesapNo;`),
    hatalar: [
      {
        hata: "İşlemi açıp COMMIT ya da ROLLBACK yazmamak",
        neden:
          "Değişiklik kesinleşmez. Bağlantı açık kaldıkça satırlar kilitli durur ve başka kullanıcılar bekler.",
      },
      {
        hata: "BEGIN TRANSACTION yazınca her hatanın kendiliğinden geri alınacağını sanmak",
        neden:
          "SQL Server’da bazı hatalar yalnız o komutu durdurur; sonraki komutlar ve COMMIT çalışabilir. SET XACT_ABORT ON ya da TRY…CATCH gerekir (T14).",
      },
      {
        hata: "Bakiyeyi hesaplayıp sayı olarak yazmak",
        neden:
          "SET Bakiye = 650, aradaki başka bir hareketi siler. Bakiye = Bakiye - 250 o anki değerden düşer.",
      },
    ],
    sinirlar: [
      "Bakiye 250’den azsa havale yapılmamalıdır. Bunu sağlamanın bir yolu, tabloya CHECK (Bakiye >= 0) kuralı koymaktır.",
      "Komutları ikinci kez çalıştırırsan aynı HareketId yeniden eklenemez.",
    ],
    cozum: kod(`
BEGIN TRANSACTION;

UPDATE BankaHesabi
SET Bakiye = Bakiye - 250
WHERE HesapNo = 1;

UPDATE BankaHesabi
SET Bakiye = Bakiye + 250
WHERE HesapNo = 2;

INSERT INTO HesapHareketi (HareketId, HesapNo, Tutar)
VALUES (2, 1, -250), (3, 2, 250);

COMMIT TRANSACTION;

SELECT HesapNo, Sahip, Bakiye
FROM BankaHesabi
ORDER BY HesapNo;`),
    alternatif: {
      ad: "İki hesabı tek UPDATE ile değiştirmek",
      kod: kod(`
BEGIN TRANSACTION;

UPDATE BankaHesabi
SET Bakiye = Bakiye + CASE HesapNo WHEN 1 THEN -250 ELSE 250 END
WHERE HesapNo IN (1, 2);

INSERT INTO HesapHareketi (HareketId, HesapNo, Tutar)
VALUES (2, 1, -250), (3, 2, 250);

COMMIT TRANSACTION;

SELECT HesapNo, Sahip, Bakiye
FROM BankaHesabi
ORDER BY HesapNo;`),
      fark: "Tek komut ya bütünüyle uygulanır ya hiç uygulanmaz; bakiyeler yarım kalamaz. Hareket kaydı ayrı komut olduğu için işlem yine gerekir. İki UPDATE’li çözüm daha kolay okunur.",
    },
    oz: [
      "İki UPDATE arasında bağlantı koparsa ne olacağını söyleyebiliyorum.",
      "COMMIT’ten önce neyi denetlediğimi gösterebiliyorum.",
      "Neden yalnız BEGIN TRANSACTION’ın yetmediğini açıklayabiliyorum.",
    ],
    tablolar: HAVALE,
    sonuc: {
      sutunlar: ["HesapNo", "Sahip", "Bakiye"],
      ondalik: ["Bakiye"],
      satirlar: [
        [1, "Ada Kaya", 650],
        [2, "Bora Tan", 370.5],
        [3, "Cem Us", 40],
      ],
    },
  },
];
