import { g, H, type OrtamVt } from "../turler.ts";

export const market: OrtamVt = {
  id: "market",
  ad: "Market stok takibi",
  aciklama:
    "Tedarikçiler, ürünler ve stok hareketleri. Bir ürünün eldeki stoku, giriş ve çıkış hareketlerinin toplamından bulunur.",
  dikkat:
    "Çıkış hareketleri eksi miktarla yazılır. Hareketi hiç olmayan bir ürün, tedarikçisi bilinmeyen bir ürün ve son kullanma tarihi olmayan ürünler var.",
  kurulum: `CREATE TABLE Tedarikci (TedarikciId INTEGER PRIMARY KEY, Ad TEXT NOT NULL, Telefon TEXT);
CREATE TABLE Urun (
  Barkod TEXT PRIMARY KEY,
  Ad TEXT NOT NULL,
  TedarikciId INTEGER REFERENCES Tedarikci(TedarikciId),
  AlisFiyati DECIMAL(10,2) NOT NULL,
  SatisFiyati DECIMAL(10,2) NOT NULL,
  EnAzStok INTEGER NOT NULL DEFAULT 0,
  SonKullanma TEXT
);
CREATE TABLE Hareket (
  HareketId INTEGER PRIMARY KEY,
  Barkod TEXT NOT NULL REFERENCES Urun(Barkod),
  Tarih TEXT NOT NULL,
  Miktar INTEGER NOT NULL CHECK (Miktar <> 0)
);
INSERT INTO Tedarikci VALUES (1, 'Ova Gıda', '0000 000 0001'), (2, 'Kuzey Süt', NULL), (3, 'Temiz Ev', '0000 000 0003');
INSERT INTO Urun VALUES ('A10', 'Süt 1 L', 2, 24, 32.5, 20, '2026-06-15'), ('A11', 'Yoğurt 1 kg', 2, 41, 59, 10, '2026-06-05'),
  ('B20', 'Makarna', 1, 14.5, 21, 30, '2027-11-01'), ('B21', 'Pirinç 1 kg', 1, 48, 66, 15, '2027-08-20'),
  ('C30', 'Bulaşık deterjanı', 3, 70, 99.9, 5, NULL), ('C31', 'Sünger', NULL, 6, 12, 10, NULL), ('B22', 'Mercimek', 1, 38, 52, 10, '2027-02-01');
INSERT INTO Hareket VALUES (1, 'A10', '2026-05-01', 60), (2, 'A10', '2026-05-03', -25), (3, 'A10', '2026-05-07', -20),
  (4, 'A11', '2026-05-01', 24), (5, 'A11', '2026-05-06', -9), (6, 'B20', '2026-05-02', 80), (7, 'B20', '2026-05-08', -62),
  (8, 'B21', '2026-05-02', 40), (9, 'C30', '2026-05-04', 12), (10, 'C30', '2026-05-09', -3), (11, 'C31', '2026-05-04', 10), (12, 'C31', '2026-05-10', -10);`,
  degisiklikler: [
    `INSERT INTO Hareket VALUES (40, 'B22', '2026-05-11', 8), (41, 'C30', '2026-05-12', -7), (42, 'A11', '2026-05-12', 30), (43, 'B21', '2026-05-13', -15); UPDATE Urun SET SatisFiyati = 80 WHERE Barkod = 'C30';`,
    `INSERT INTO Urun VALUES ('D40', 'Sabun', NULL, 10, 25, 4, '2026-06-20'); INSERT INTO Hareket VALUES (50, 'D40', '2026-05-01', 4); DELETE FROM Hareket WHERE Barkod = 'A10'; UPDATE Urun SET SonKullanma = '2026-06-01' WHERE Barkod = 'B21';`,
  ],
  gorevler: [
    g(
      "mar-kar",
      1,
      "t01-hesap-ve-takma-ad",
      "Ürün başına kâr",
      "Her ürünün adını ve birim kârını (satış fiyatı eksi alış fiyatı) getir. Kâr sütununun adı Kar olsun.",
      "Hesap SELECT bölümünde yazılır; AS ile ad verilir.",
      "SELECT Ad, SatisFiyati - AlisFiyati AS Kar FROM Urun;",
      "Hesap her satır için ayrı yapılır; tabloya yeni sütun eklenmez.",
    ),
    g(
      "mar-skt",
      1,
      "t02-in-between",
      "Haziran 2026'da bozulacaklar",
      "Son kullanma tarihi Haziran 2026 içinde olan ürünlerin adını ve tarihini getir.",
      "BETWEEN iki ucu da içerir.",
      "SELECT Ad, SonKullanma FROM Urun WHERE SonKullanma BETWEEN '2026-06-01' AND '2026-06-30';",
      "Tarih YYYY-AA-GG biçiminde olduğu için metin karşılaştırması takvim sırasıyla aynıdır. Tarihi NULL olan ürünler koşulu sağlamaz.",
    ),
    g(
      "mar-stok",
      2,
      "t04-coalesce-ve-case",
      "Eldeki stok",
      "Bütün ürünlerin adını ve eldeki stokunu getir. Hareketi olmayan ürünün stoku 0 görünsün.",
      "Hiç satır yoksa SUM sonucu NULL olur; COALESCE bunu 0 yapar.",
      `SELECT u.Ad, COALESCE(SUM(h.Miktar), 0) AS Stok
FROM Urun AS u
LEFT JOIN Hareket AS h ON h.Barkod = u.Barkod
GROUP BY u.Barkod, u.Ad;`,
      "LEFT JOIN hareketi olmayan ürünü tutar, COALESCE boş toplamı 0 olarak gösterir.",
      { hedef: H.coalesce },
    ),
    g(
      "mar-siparis",
      2,
      "t05-having",
      "Sipariş verilecekler",
      "Eldeki stoku en az stok değerinin altına düşen ürünlerin adını, stokunu ve en az stok değerini getir. Hiç hareketi olmayan ürünün stoku 0 sayılır.",
      "Koşul bir toplama bağlı olduğu için HAVING gerekir.",
      `SELECT u.Ad, COALESCE(SUM(h.Miktar), 0) AS Stok, u.EnAzStok
FROM Urun AS u
LEFT JOIN Hareket AS h ON h.Barkod = u.Barkod
GROUP BY u.Barkod, u.Ad, u.EnAzStok
HAVING COALESCE(SUM(h.Miktar), 0) < u.EnAzStok;`,
      "Toplam ancak gruplamadan sonra bilinir; bu yüzden koşul WHERE bölümüne yazılamaz.",
      { hedef: H.having },
    ),
    g(
      "mar-zam",
      2,
      "t09-update",
      "Tedarikçi zammı",
      "Kuzey Süt'ün ürünlerinin alış ve satış fiyatını yüzde 10 artır. Başka ürünler değişmesin.",
      "Önce aynı koşulla SELECT yazıp hangi satırların değişeceğine bak.",
      `UPDATE Urun
SET AlisFiyati = AlisFiyati * 1.10, SatisFiyati = SatisFiyati * 1.10
WHERE TedarikciId = (SELECT TedarikciId FROM Tedarikci WHERE Ad = 'Kuzey Süt');`,
      "WHERE unutulursa bütün fiyatlar değişirdi. Fiyat / 10 yazmak da tuzaktır: SQLite tam sayıyı tam sayıya bölünce kesri atar, 59 / 10 sonucu 5 olur.",
      { kontrol: "SELECT Barkod, AlisFiyati, SatisFiyati FROM Urun" },
    ),
    g(
      "mar-gunluk",
      3,
      "t08-over-ile-ara-toplam",
      "Sütün stok geçmişi",
      "Barkodu A10 olan ürünün her hareketi için tarihi, miktarı ve o hareketten sonraki stoku tarih sırasıyla getir.",
      "Satırları azaltmadan ara toplam almak için OVER kullanılır.",
      `SELECT Tarih, Miktar, SUM(Miktar) OVER (ORDER BY Tarih, HareketId) AS Stok
FROM Hareket
WHERE Barkod = 'A10'
ORDER BY Tarih, HareketId;`,
      "Pencere fonksiyonu her satırda, o satıra kadarki miktarları toplar. Aynı gün iki hareket olabileceği için sıraya HareketId de eklenir.",
      {
        sirali: true,
        hedef: H.pencere,
        degisiklik:
          "INSERT INTO Hareket VALUES (90, 'A10', '2026-05-03', 5), (91, 'A10', '2026-05-20', -1);",
      },
    ),
  ],
};
