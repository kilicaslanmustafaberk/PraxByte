/** Derslerdeki örnek veritabanları. Kişi, ürün, kitap ve adresler uydurmadır. */
import type { Tablo } from "./tablo.ts";

// Market
export const Kategori: Tablo = {
  ad: "Kategori",
  sutunlar: [
    { ad: "KategoriId", tur: "int", anahtar: "PK" },
    { ad: "Ad", tur: "nvarchar(30)" },
  ],
  satirlar: [
    [1, "İçecek"],
    [2, "Temel gıda"],
    [3, "Temizlik"],
    [4, "Kırtasiye"],
  ],
};
export const Urun: Tablo = {
  ad: "Urun",
  sutunlar: [
    { ad: "UrunId", tur: "int", anahtar: "PK" },
    { ad: "Ad", tur: "nvarchar(40)" },
    {
      ad: "KategoriId",
      tur: "int",
      anahtar: "FK",
      hedef: { tablo: "Kategori", sutun: "KategoriId" },
      bos: true,
    },
    { ad: "Fiyat", tur: "decimal(10,2)" },
    { ad: "Stok", tur: "int" },
    { ad: "SonKullanma", tur: "date", bos: true },
  ],
  satirlar: [
    [1, "Ayran", 1, 12.5, 40, "2027-01-15"],
    [2, "Maden suyu", 1, 9.75, 0, "2027-08-01"],
    [3, "Pirinç", 2, 64.9, 25, "2027-11-20"],
    [4, "Makarna", 2, 21.5, 60, "2028-03-10"],
    [5, "Sıvı sabun", 3, 48, 12, null],
    [6, "Çamaşır suyu", 3, 64.9, 0, "2027-12-31"],
    [7, "Süt", 1, 34.25, 18, "2027-01-04"],
    [8, "Bez çanta", null, 30, 35, null],
  ],
};

// Üniversite
export const Bolum: Tablo = {
  ad: "Bolum",
  sutunlar: [
    { ad: "BolumId", tur: "int", anahtar: "PK" },
    { ad: "Ad", tur: "nvarchar(50)" },
  ],
  satirlar: [
    [1, "Bilgisayar Mühendisliği"],
    [2, "Elektrik Mühendisliği"],
    [3, "Mimarlık"],
    [4, "Felsefe"],
  ],
};
export const Ogrenci: Tablo = {
  ad: "Ogrenci",
  sutunlar: [
    { ad: "OgrenciNo", tur: "int", anahtar: "PK" },
    { ad: "Ad", tur: "nvarchar(30)" },
    { ad: "Soyad", tur: "nvarchar(30)" },
    {
      ad: "BolumId",
      tur: "int",
      anahtar: "FK",
      hedef: { tablo: "Bolum", sutun: "BolumId" },
    },
    { ad: "Sinif", tur: "tinyint" },
    { ad: "Sehir", tur: "nvarchar(30)", bos: true },
    { ad: "Ortalama", tur: "decimal(3,2)", bos: true },
  ],
  satirlar: [
    [101, "Ayşe", "Yılmaz", 1, 2, "Ankara", 3.4],
    [102, "Mehmet", "Demir", 2, 1, "İzmir", null],
    [103, "Elif", "Kaya", 1, 3, "Bursa", 2.85],
    [104, "Can", "Er", 3, 2, "Ankara", 2.1],
    [105, "Zeynep", "Şahin", 2, 4, null, 3.75],
    [106, "Ayşe", "Koç", 1, 1, "Konya", null],
    [107, "Deniz", "Aydın", 3, 3, "İzmir", 3.05],
  ],
};

// Kütüphane
export const Uye: Tablo = {
  ad: "Uye",
  sutunlar: [
    { ad: "UyeId", tur: "int", anahtar: "PK" },
    { ad: "AdSoyad", tur: "nvarchar(60)" },
    { ad: "Eposta", tur: "nvarchar(100)", bos: true },
  ],
  satirlar: [
    [1, "Burak Ak", "burak@ornek.test"],
    [2, "Selma Ok", null],
    [3, "İlker Su", "ilker@ornek.test"],
  ],
};
export const Kitap: Tablo = {
  ad: "Kitap",
  sutunlar: [
    { ad: "KitapId", tur: "int", anahtar: "PK" },
    { ad: "Ad", tur: "nvarchar(80)" },
    { ad: "Yazar", tur: "nvarchar(60)" },
    { ad: "Yil", tur: "smallint" },
    { ad: "Sayfa", tur: "int" },
    {
      ad: "OduncAlan",
      tur: "int",
      anahtar: "FK",
      hedef: { tablo: "Uye", sutun: "UyeId" },
      bos: true,
    },
  ],
  satirlar: [
    [1, "Deniz Feneri", "Selin Acar", 1998, 212, 2],
    [2, "Kış Bahçesi", "Orhan Tek", 2005, 340, null],
    [3, "Veri ve İnsan", "Selin Acar", 2019, 180, 1],
    [4, "Denizin Sesi", "Murat Uslu", 2011, 275, null],
    [5, "Küçük Saat", "Ece Tan", 2019, 96, 2],
    [6, "Yol Notları", "Orhan Tek", 2022, 158, null],
  ],
};

// Personel
export const Departman: Tablo = {
  ad: "Departman",
  sutunlar: [
    { ad: "DepartmanId", tur: "int", anahtar: "PK" },
    { ad: "Ad", tur: "nvarchar(40)" },
  ],
  satirlar: [
    [1, "Satış"],
    [2, "Yazılım"],
    [3, "İnsan Kaynakları"],
  ],
};
export const Calisan: Tablo = {
  ad: "Calisan",
  sutunlar: [
    { ad: "CalisanId", tur: "int", anahtar: "PK" },
    { ad: "AdSoyad", tur: "nvarchar(60)" },
    {
      ad: "DepartmanId",
      tur: "int",
      anahtar: "FK",
      hedef: { tablo: "Departman", sutun: "DepartmanId" },
      bos: true,
    },
    { ad: "Maas", tur: "decimal(10,2)" },
    { ad: "IseGiris", tur: "date" },
  ],
  satirlar: [
    [1, "Nur Aksoy", 2, 92000, "2018-03-12"],
    [2, "Emre Güneş", 2, 68000, "2021-09-01"],
    [3, "Derya Polat", 1, 54000, "2019-06-17"],
    [4, "Kerem Uçar", 1, 47500, "2023-02-06"],
    [5, "Lale Şen", 3, 54000, "2020-11-23"],
    [6, "Tolga Bal", null, 41000, "2024-01-08"],
  ],
};

export const TABLOLAR = [
  Kategori,
  Urun,
  Bolum,
  Ogrenci,
  Uye,
  Kitap,
  Departman,
  Calisan,
];
