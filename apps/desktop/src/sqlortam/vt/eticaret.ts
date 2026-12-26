import { g, H, type OrtamVt } from "../turler.ts";

export const eticaret: OrtamVt = {
  id: "eticaret",
  ad: "E-ticaret",
  aciklama:
    "Müşteriler, ürünler, siparişler ve sipariş kalemleri. Bir siparişte birden çok ürün bulunur; satış anındaki fiyat SiparisKalem tablosunda saklanır.",
  dikkat:
    "Sipariş vermemiş müşteriler, iptal edilmiş siparişler, hiç satılmamış bir ürün, aynı adlı iki müşteri ve bugünkü fiyatı satış fiyatından farklı ürünler var.",
  kurulum: `CREATE TABLE Musteri (MusteriId INTEGER PRIMARY KEY, Ad TEXT NOT NULL, Sehir TEXT, Eposta TEXT UNIQUE);
CREATE TABLE Urun (
  UrunId INTEGER PRIMARY KEY,
  Ad TEXT NOT NULL,
  Kategori TEXT NOT NULL,
  Fiyat DECIMAL(10,2) NOT NULL CHECK (Fiyat >= 0)
);
CREATE TABLE Siparis (
  SiparisId INTEGER PRIMARY KEY,
  MusteriId INTEGER NOT NULL REFERENCES Musteri(MusteriId),
  Tarih TEXT NOT NULL,
  Durum TEXT NOT NULL CHECK (Durum IN ('Hazırlanıyor', 'Teslim edildi', 'İptal'))
);
CREATE TABLE SiparisKalem (
  SiparisId INTEGER NOT NULL REFERENCES Siparis(SiparisId),
  UrunId INTEGER NOT NULL REFERENCES Urun(UrunId),
  Adet INTEGER NOT NULL CHECK (Adet > 0),
  BirimFiyat DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (SiparisId, UrunId)
);
INSERT INTO Musteri VALUES (1, 'Ada Yıldız', 'Ankara', 'ada@ornek.test'), (2, 'Efe Kaya', 'İzmir', 'efe@ornek.test'),
  (3, 'Deniz Aksoy', 'Ankara', NULL), (4, 'Efe Kaya', 'Bursa', 'efe2@ornek.test'), (5, 'Selin Koç', NULL, 'selin@ornek.test');
INSERT INTO Urun VALUES (1, 'Klavye', 'Bilgisayar', 750), (2, 'Fare', 'Bilgisayar', 320.5), (3, 'Masa lambası', 'Ev', 410),
  (4, 'Defter', 'Kırtasiye', 45.9), (5, 'Monitör', 'Bilgisayar', 5200), (6, 'Kulaklık', 'Ses', 1290);
INSERT INTO Siparis VALUES (1, 1, '2026-01-12', 'Teslim edildi'), (2, 1, '2026-02-03', 'Teslim edildi'),
  (3, 2, '2026-02-15', 'İptal'), (4, 3, '2026-03-01', 'Teslim edildi'), (5, 2, '2026-03-20', 'Hazırlanıyor'),
  (6, 1, '2026-03-28', 'İptal');
INSERT INTO SiparisKalem VALUES (1, 1, 1, 700), (1, 2, 2, 300), (2, 4, 10, 40), (3, 5, 1, 5000), (4, 3, 1, 410),
  (4, 4, 3, 45.9), (5, 6, 1, 1290), (5, 2, 1, 320.5), (6, 1, 1, 750);`,
  degisiklikler: [
    `INSERT INTO Siparis VALUES (30, 5, '2026-03-02', 'Teslim edildi'), (31, 4, '2026-01-30', 'İptal'), (32, 3, '2026-02-10', 'Teslim edildi');
     INSERT INTO SiparisKalem VALUES (30, 5, 2, 5100), (30, 1, 1, 760), (31, 3, 1, 400), (32, 2, 4, 310); UPDATE Urun SET Fiyat = Fiyat * 2 WHERE UrunId IN (1, 4);`,
    `INSERT INTO Musteri VALUES (8, 'Bora Acar', 'Ankara', NULL); UPDATE Siparis SET Durum = 'Teslim edildi' WHERE SiparisId = 3; DELETE FROM SiparisKalem WHERE SiparisId = 4 AND UrunId = 3;`,
  ],
  gorevler: [
    g(
      "eti-bilgisayar",
      1,
      "t02-and-or-not",
      "Uygun fiyatlı bilgisayar ürünleri",
      "Bilgisayar kategorisinde, fiyatı 1000'den düşük ürünlerin adını ve fiyatını getir.",
      "İki koşulun ikisi de sağlanmalı: AND.",
      "SELECT Ad, Fiyat FROM Urun WHERE Kategori = 'Bilgisayar' AND Fiyat < 1000;",
      "AND ile bağlanan koşullardan biri bile yanlışsa satır elenir. Metin değerler tek tırnakla yazılır.",
    ),
    g(
      "eti-tutar",
      2,
      "t05-group-by",
      "Sipariş tutarları",
      "Her siparişin numarasını ve toplam tutarını getir. Tutar, adet ile satış anındaki birim fiyatın çarpımlarının toplamıdır.",
      "Bugünkü fiyat değil, SiparisKalem.BirimFiyat kullanılmalı.",
      "SELECT SiparisId, SUM(Adet * BirimFiyat) AS Tutar FROM SiparisKalem GROUP BY SiparisId;",
      "Ürünün bugünkü fiyatı değişmiş olabilir. Satış tutarı için satış anında saklanan fiyat kullanılır.",
    ),
    g(
      "eti-siparissiz",
      2,
      "t06-left-join",
      "Siparişi olmayan müşteriler",
      "Hiç siparişi olmayan müşterilerin numarasını ve adını getir.",
      "LEFT JOIN sonrası sipariş numarası NULL kalanları ara.",
      `SELECT m.MusteriId, m.Ad
FROM Musteri AS m
LEFT JOIN Siparis AS s ON s.MusteriId = m.MusteriId
WHERE s.SiparisId IS NULL;`,
      "Aynı adlı iki müşteri vardır; yalnız ada bakmak siparişi olmayan Efe Kaya'yı gözden kaçırırdı. Kişiler numarayla ayrılır.",
      { hedef: H.leftJoin },
    ),
    g(
      "eti-ciro",
      2,
      "t06-coklu-birlestirme",
      "Kategoriye göre ciro",
      "Teslim edilen siparişlerde her kategorinin toplam satış tutarını getir.",
      "Üç tablo gerekir: Siparis, SiparisKalem, Urun.",
      `SELECT u.Kategori, SUM(k.Adet * k.BirimFiyat) AS Ciro
FROM Siparis AS s
JOIN SiparisKalem AS k ON k.SiparisId = s.SiparisId
JOIN Urun AS u ON u.UrunId = k.UrunId
WHERE s.Durum = 'Teslim edildi'
GROUP BY u.Kategori;`,
      "Durum koşulu gruplamadan önce uygulanır; böylece iptal edilen siparişler toplama girmez.",
      { hedef: H.innerJoin },
    ),
    g(
      "eti-ortalama-ustu",
      3,
      "t07-with-ile-cte",
      "Ortalamanın üstündeki siparişler",
      "Toplam tutarı, bütün siparişlerin ortalama tutarından yüksek olan siparişlerin numarasını ve tutarını getir.",
      "Önce sipariş tutarlarını CTE olarak hesapla; sonra ortalamayı bu sonuçtan al.",
      `WITH Tutar AS (
  SELECT SiparisId, SUM(Adet * BirimFiyat) AS Toplam FROM SiparisKalem GROUP BY SiparisId
)
SELECT SiparisId, Toplam FROM Tutar WHERE Toplam > (SELECT AVG(Toplam) FROM Tutar);`,
      "Kalemlerin ortalaması ile siparişlerin ortalaması farklıdır. CTE, önce sipariş başına toplamı kurup ortalamayı doğru düzeyde almayı sağlar.",
      { hedef: H.cte },
    ),
    g(
      "eti-aylik",
      3,
      "t08-over-ile-ara-toplam",
      "Aylık birikimli ciro",
      "İptal edilmemiş siparişler için ay (YYYY-AA), o ayın cirosu ve yıl başından o aya kadarki birikimli ciroyu aya göre sıralı getir.",
      "Ayı substr(Tarih, 1, 7) ile al. Birikimli toplam SUM(...) OVER (ORDER BY ...) ile bulunur.",
      `WITH Aylik AS (
  SELECT substr(s.Tarih, 1, 7) AS Ay, SUM(k.Adet * k.BirimFiyat) AS Ciro
  FROM Siparis AS s
  JOIN SiparisKalem AS k ON k.SiparisId = s.SiparisId
  WHERE s.Durum <> 'İptal'
  GROUP BY substr(s.Tarih, 1, 7)
)
SELECT Ay, Ciro, SUM(Ciro) OVER (ORDER BY Ay) AS Birikimli FROM Aylik ORDER BY Ay;`,
      "GROUP BY satırları aylara indirir; pencere fonksiyonu ise satır sayısını değiştirmeden önceki ayları toplar.",
      { sirali: true, hedef: H.pencere },
    ),
  ],
};
