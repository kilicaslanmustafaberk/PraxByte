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
    { ad: "Pozisyon", tur: "nvarchar(40)" },
    {
      ad: "YoneticiId",
      tur: "int",
      anahtar: "FK",
      hedef: { tablo: "Calisan", sutun: "CalisanId" },
      bos: true,
    },
  ],
  satirlar: [
    [1, "Nur Aksoy", 2, 92000, "2018-03-12", "Takım lideri", null],
    [2, "Emre Güneş", 2, 68000, "2021-09-01", "Geliştirici", 1],
    [3, "Derya Polat", 1, 54000, "2019-06-17", "Satış sorumlusu", 1],
    [4, "Kerem Uçar", 1, 47500, "2023-02-06", "Satış temsilcisi", 3],
    [5, "Lale Şen", 3, 54000, "2020-11-23", "İK uzmanı", 1],
    [6, "Tolga Bal", null, 41000, "2024-01-08", "Stajyer", 2],
  ],
};

/* 0.8.1: ilişkili tablolar. Adlar ve sütunlar bütün derslerde aynıdır. */
const fk = (ad: string, tablo: string, sutun = ad, bos = false) => ({
  ad,
  tur: "int",
  anahtar: "FK" as const,
  hedef: { tablo, sutun },
  ...(bos ? { bos } : {}),
});
const pk = (ad: string) => ({ ad, tur: "int", anahtar: "PK" as const });

// Market
export const Tedarikci: Tablo = {
  ad: "Tedarikci",
  sutunlar: [
    pk("TedarikciId"),
    { ad: "Ad", tur: "nvarchar(40)" },
    { ad: "Sehir", tur: "nvarchar(30)", bos: true },
  ],
  satirlar: [
    [1, "Anadolu Gıda", "Konya"],
    [2, "Ege İçecek", "İzmir"],
    [3, "Temiz Ev", null],
  ],
};
export const Musteri: Tablo = {
  ad: "Musteri",
  sutunlar: [
    pk("MusteriId"),
    { ad: "AdSoyad", tur: "nvarchar(60)" },
    { ad: "Sehir", tur: "nvarchar(30)", bos: true },
  ],
  satirlar: [
    [1, "Ayla Demir", "Ankara"],
    [2, "Kaan Yurt", "İzmir"],
    [3, "Ayla Demir", "Bursa"],
    [4, "Sevgi Taş", null],
    [5, "Onur Kılıç", "Ankara"],
  ],
};
export const Siparis: Tablo = {
  ad: "Siparis",
  sutunlar: [
    pk("SiparisId"),
    fk("MusteriId", "Musteri", "MusteriId", true),
    { ad: "Tarih", tur: "date" },
    { ad: "Durum", tur: "nvarchar(20)" },
  ],
  // 105 numaralı sipariş kasada, müşteri kaydı olmadan yapılmıştır.
  satirlar: [
    [101, 1, "2026-11-02", "Teslim edildi"],
    [102, 2, "2026-11-05", "Teslim edildi"],
    [103, 1, "2026-11-20", "İptal"],
    [104, 3, "2026-12-01", "Hazırlanıyor"],
    [105, null, "2026-12-01", "Teslim edildi"],
    [106, 5, "2026-12-10", "Hazırlanıyor"],
  ],
};
/** BirimFiyat satış anındaki fiyattır; ürünün bugünkü fiyatından farklı olabilir. */
export const SiparisDetay: Tablo = {
  ad: "SiparisDetay",
  sutunlar: [
    pk("DetayId"),
    fk("SiparisId", "Siparis"),
    fk("UrunId", "Urun"),
    { ad: "Adet", tur: "int" },
    { ad: "BirimFiyat", tur: "decimal(10,2)" },
  ],
  satirlar: [
    [1, 101, 1, 4, 12],
    [2, 101, 4, 2, 21.5],
    [3, 102, 3, 1, 64.9],
    [4, 102, 1, 2, 12],
    [5, 103, 7, 2, 34.25],
    [6, 104, 1, 6, 12.5],
    [7, 104, 5, 1, 48],
    [8, 105, 4, 3, 21.5],
    [9, 106, 3, 2, 64.9],
    [10, 106, 7, 1, 34.25],
  ],
};
/** Miktar artıysa depoya giriş, eksiyse çıkıştır; çıkışta tedarikçi yoktur. */
export const StokHareketi: Tablo = {
  ad: "StokHareketi",
  sutunlar: [
    pk("HareketId"),
    fk("UrunId", "Urun"),
    fk("TedarikciId", "Tedarikci", "TedarikciId", true),
    { ad: "Tarih", tur: "date" },
    { ad: "Miktar", tur: "int" },
  ],
  satirlar: [
    [1, 1, 2, "2026-11-01", 60],
    [2, 1, null, "2026-11-02", -4],
    [3, 3, 1, "2026-11-03", 30],
    [4, 4, 1, "2026-11-03", 65],
    [5, 3, null, "2026-11-05", -1],
    [6, 5, 3, "2026-11-15", 13],
    [7, 1, null, "2026-12-01", -6],
  ],
};

// Üniversite
export const OgretimGorevlisi: Tablo = {
  ad: "OgretimGorevlisi",
  sutunlar: [
    pk("GorevliId"),
    { ad: "AdSoyad", tur: "nvarchar(60)" },
    fk("BolumId", "Bolum", "BolumId", true),
  ],
  satirlar: [
    [1, "Hale Sezer", 1],
    [2, "Okan Tunç", 2],
    [3, "Pelin Ata", 3],
    [4, "Cem Uslu", null],
  ],
};
export const Ders: Tablo = {
  ad: "Ders",
  sutunlar: [
    pk("DersId"),
    { ad: "Kod", tur: "nvarchar(10)" },
    { ad: "Ad", tur: "nvarchar(50)" },
    { ad: "Kredi", tur: "tinyint" },
    fk("GorevliId", "OgretimGorevlisi", "GorevliId", true),
  ],
  satirlar: [
    [1, "BIL101", "Programlamaya Giriş", 4, 1],
    [2, "MAT101", "Matematik I", 5, 2],
    [3, "MIM201", "Yapı Bilgisi", 3, 3],
    [4, "SEC110", "Sanat Tarihi", 2, null],
  ],
};
export const DersKaydi: Tablo = {
  ad: "DersKaydi",
  sutunlar: [
    pk("KayitId"),
    fk("OgrenciNo", "Ogrenci"),
    fk("DersId", "Ders"),
    { ad: "Vize", tur: "int", bos: true },
    { ad: "Final", tur: "int", bos: true },
  ],
  satirlar: [
    [1, 101, 1, 70, 80],
    [2, 101, 2, 55, 60],
    [3, 102, 2, 40, null],
    [4, 103, 1, 90, 85],
    [5, 103, 2, 70, 75],
    [6, 104, 3, 65, 70],
    [7, 105, 2, 88, 92],
    [8, 105, 1, 35, 50],
    [9, 107, 3, null, null],
  ],
};
export const Devamsizlik: Tablo = {
  ad: "Devamsizlik",
  sutunlar: [
    pk("DevamsizlikId"),
    fk("KayitId", "DersKaydi"),
    { ad: "Tarih", tur: "date" },
    { ad: "Saat", tur: "tinyint" },
  ],
  satirlar: [
    [1, 1, "2026-10-06", 2],
    [2, 3, "2026-10-08", 4],
    [3, 3, "2026-10-15", 2],
    [4, 9, "2026-10-09", 3],
    [5, 8, "2026-10-13", 1],
  ],
};

// Kütüphane
/** Kitap.OduncAlan ile uyumludur: iadesi olmayan kayıt, kitabın şu an kimde olduğunu gösterir. */
export const Odunc: Tablo = {
  ad: "Odunc",
  sutunlar: [
    pk("OduncId"),
    fk("KitapId", "Kitap"),
    fk("UyeId", "Uye"),
    { ad: "AlisTarihi", tur: "date" },
    { ad: "IadeTarihi", tur: "date", bos: true },
  ],
  satirlar: [
    [1, 1, 1, "2026-09-10", "2026-09-24"],
    [2, 4, 2, "2026-10-01", "2026-10-20"],
    [3, 6, 1, "2026-11-03", "2026-11-10"],
    [4, 1, 2, "2026-12-05", null],
    [5, 3, 1, "2026-12-08", null],
    [6, 5, 2, "2026-12-12", null],
  ],
};

// Personel
export const Proje: Tablo = {
  ad: "Proje",
  sutunlar: [
    pk("ProjeId"),
    { ad: "Ad", tur: "nvarchar(40)" },
    { ad: "Baslangic", tur: "date" },
    { ad: "Bitis", tur: "date", bos: true },
  ],
  satirlar: [
    [1, "Mobil uygulama", "2026-03-01", null],
    [2, "Depo taşıma", "2026-01-15", "2026-06-30"],
    [3, "Web sitesi", "2026-09-01", null],
  ],
};
export const ProjeCalisan: Tablo = {
  ad: "ProjeCalisan",
  sutunlar: [
    pk("AtamaId"),
    fk("ProjeId", "Proje"),
    fk("CalisanId", "Calisan"),
    { ad: "Saat", tur: "int" },
  ],
  satirlar: [
    [1, 1, 1, 120],
    [2, 1, 2, 200],
    [3, 2, 3, 40],
    [4, 2, 4, 80],
    [5, 1, 5, 30],
  ],
};
export const Izin: Tablo = {
  ad: "Izin",
  sutunlar: [
    pk("IzinId"),
    fk("CalisanId", "Calisan"),
    { ad: "Baslangic", tur: "date" },
    { ad: "Bitis", tur: "date" },
    { ad: "Tur", tur: "nvarchar(20)" },
  ],
  satirlar: [
    [1, 1, "2026-07-06", "2026-07-17", "Yıllık"],
    [2, 3, "2026-08-03", "2026-08-07", "Yıllık"],
    [3, 3, "2026-10-12", "2026-10-13", "Hastalık"],
    [4, 5, "2026-11-02", "2026-11-02", "Hastalık"],
  ],
};

/** Dört örnek veritabanı. Tablolar, yabancı anahtarın gösterdiği tablo önce gelecek sıradadır. */
export const VERITABANLARI: {
  ad: string;
  kimlik: string;
  aciklama: string;
  tablolar: Tablo[];
}[] = [
  {
    ad: "Üniversite",
    kimlik: "PraxUniversite",
    aciklama: "Bölümler, öğrenciler, dersler, notlar ve devamsızlık.",
    tablolar: [Bolum, Ogrenci, OgretimGorevlisi, Ders, DersKaydi, Devamsizlik],
  },
  {
    ad: "Market ve stok",
    kimlik: "PraxMarket",
    aciklama: "Ürünler, müşteriler, siparişler ve stok hareketleri.",
    tablolar: [
      Kategori,
      Urun,
      Tedarikci,
      Musteri,
      Siparis,
      SiparisDetay,
      StokHareketi,
    ],
  },
  {
    ad: "Kütüphane",
    kimlik: "PraxKutuphane",
    aciklama: "Üyeler, kitaplar ve ödünç kayıtları.",
    tablolar: [Uye, Kitap, Odunc],
  },
  {
    ad: "Personel",
    kimlik: "PraxPersonel",
    aciklama: "Departmanlar, çalışanlar, projeler ve izinler.",
    tablolar: [Departman, Calisan, Proje, ProjeCalisan, Izin],
  },
];

export const TABLOLAR = VERITABANLARI.flatMap((v) => v.tablolar);
