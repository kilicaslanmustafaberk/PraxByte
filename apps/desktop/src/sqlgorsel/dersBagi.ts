/**
 * SQL dersi → görsel SQL örnekleri (0.9.4). Örnek listesinden üretilmiştir; ders ekranı bütün
 * veritabanlarını yüklemesin diye ayrı tutulur. Listeyle aynı olduğu birim testinde denetlenir.
 */
export interface GorselBag {
  vt: string;
  ornek: string;
  ad: string;
}

export const SQL_DERS_ORNEKLERI: Readonly<
  Record<string, readonly GorselBag[]>
> = {
  "tsql.t00-birincil-anahtar": [
    { vt: "kutuphane", ornek: "tek-kitap", ad: "Birincil anahtarla bulma" },
  ],
  "tsql.t00-null": [
    { vt: "universite", ornek: "notu-girilmemis", ad: "IS NULL ile boş değer" },
  ],
  "tsql.t01-distinct": [
    { vt: "kutuphane", ornek: "farkli-yazarlar", ad: "DISTINCT ile tekrarsız" },
  ],
  "tsql.t01-hesap-ve-takma-ad": [
    { vt: "market", ornek: "stok-degeri", ad: "Hesaplanan sütun ve takma ad" },
  ],
  "tsql.t01-select-from": [
    { vt: "universite", ornek: "sutun-secme", ad: "Sütun seçme" },
  ],
  "tsql.t02-and-or-not": [
    { vt: "universite", ornek: "vize-veya-final", ad: "OR ve NULL" },
  ],
  "tsql.t02-in-between": [
    { vt: "market", ornek: "iki-kategori", ad: "IN ile liste" },
  ],
  "tsql.t02-is-null": [
    { vt: "kutuphane", ornek: "disaridaki-kitaplar", ad: "İade edilmeyenler" },
  ],
  "tsql.t02-like": [
    { vt: "kutuphane", ornek: "adinda-deniz", ad: "LIKE ile arama" },
  ],
  "tsql.t02-where": [
    { vt: "universite", ornek: "ortalama-suzme", ad: "NULL ve WHERE" },
    { vt: "market", ornek: "stok-azalan", ad: "Azalan stok" },
  ],
  "tsql.t03-order-by": [
    { vt: "market", ornek: "fiyata-gore", ad: "İki ölçütle sıralama" },
  ],
  "tsql.t03-top": [
    { vt: "market", ornek: "en-pahali", ad: "TOP ve eşit değerler" },
  ],
  "tsql.t04-cast-ve-convert": [
    { vt: "market", ornek: "sayidan-metne", ad: "CAST ile tür dönüşümü" },
  ],
  "tsql.t04-coalesce-ve-case": [
    { vt: "universite", ornek: "not-durumu", ad: "CASE ile durum yazma" },
  ],
  "tsql.t04-metin-fonksiyonlari": [
    { vt: "universite", ornek: "metin-parcalari", ad: "Metinden parça alma" },
    { vt: "universite", ornek: "tam-ad", ad: "Ad ile soyadı birleştirme" },
  ],
  "tsql.t04-sayi-fonksiyonlari": [
    { vt: "market", ornek: "koli-hesabi", ad: "Tam sayı bölmesi ve kalan" },
  ],
  "tsql.t04-tarih-fonksiyonlari": [
    { vt: "kutuphane", ornek: "kac-gun-kaldi", ad: "Tarih farkı ve NULL" },
    { vt: "personel", ornek: "ise-giris-yili", ad: "Tarihten yıl alma" },
  ],
  "tsql.t05-count-sum-ve-avg": [
    { vt: "market", ornek: "stok-ozeti", ad: "COUNT, SUM ve AVG" },
  ],
  "tsql.t05-group-by": [
    {
      vt: "kutuphane",
      ornek: "yazar-kitap",
      ad: "Birden çok kitabı olan yazar",
    },
    { vt: "personel", ornek: "departman-maas", ad: "Departman maaşları" },
  ],
  "tsql.t05-having": [
    { vt: "universite", ornek: "bolum-ortalamasi", ad: "Bölüm ortalamaları" },
    { vt: "market", ornek: "kategori-stok", ad: "Kategori başına stok" },
  ],
  "tsql.t05-ozet-fonksiyonlarinda-null": [
    { vt: "personel", ornek: "count-farki", ad: "COUNT(*) ve COUNT(sütun)" },
  ],
  "tsql.t06-cogalan-satir-hatasi": [
    { vt: "market", ornek: "satir-cogalmasi", ad: "Satır çoğalması" },
  ],
  "tsql.t06-coklu-birlestirme": [
    {
      vt: "universite",
      ornek: "ders-basina-kayit",
      ad: "Üç tabloyu birleştirme",
    },
  ],
  "tsql.t06-diger-birlestirmeler": [
    { vt: "market", ornek: "tam-birlestirme", ad: "FULL JOIN ile eksikler" },
  ],
  "tsql.t06-inner-join": [
    { vt: "universite", ornek: "ogrenci-bolum", ad: "Öğrenci ve bölümü" },
  ],
  "tsql.t06-left-join": [
    {
      vt: "universite",
      ornek: "ogrencisi-olmayan-bolum",
      ad: "Öğrencisi olmayan bölüm",
    },
    { vt: "kutuphane", ornek: "uye-basina-odunc", ad: "Hiç almayanı da say" },
    { vt: "personel", ornek: "proje-saat", ad: "Proje başına saat" },
  ],
  "tsql.t06-self-join": [
    { vt: "personel", ornek: "calisan-yonetici", ad: "SELF JOIN ile yönetici" },
  ],
  "tsql.t07-alt-sorgular": [
    { vt: "universite", ornek: "ortalamanin-ustu", ad: "Ortalamanın üstü" },
    { vt: "kutuphane", ornek: "alinmis-kitaplar", ad: "IN ile alt sorgu" },
  ],
  "tsql.t07-exists-ve-not-exists": [
    {
      vt: "universite",
      ornek: "dersi-olmayan-ogrenci",
      ad: "NOT EXISTS ile eksikler",
    },
    { vt: "personel", ornek: "izin-kullanan", ad: "EXISTS ile var mı" },
  ],
  "tsql.t07-kume-islemleri": [
    { vt: "kutuphane", ornek: "hic-alinmayan", ad: "EXCEPT ile fark" },
  ],
  "tsql.t07-with-ile-cte": [
    { vt: "personel", ornek: "toplam-saat-cte", ad: "WITH ile önce topla" },
  ],
  "tsql.t08-over-ile-ara-toplam": [
    { vt: "market", ornek: "stok-gecmisi", ad: "Birikimli toplam" },
    { vt: "market", ornek: "onceki-hareket", ad: "LAG ile önceki satır" },
  ],
  "tsql.t08-row-number-ve-rank": [
    { vt: "universite", ornek: "derste-sira", ad: "Ders içinde sıralama" },
    { vt: "personel", ornek: "maas-sirasi", ad: "Eşit maaşta sıra" },
  ],
  "tsql.t08-sayfalama-offset-ve-fetch": [
    { vt: "market", ornek: "ikinci-sayfa", ad: "İkinci sayfa" },
  ],
  "tsql.t09-delete": [
    { vt: "personel", ornek: "atama-silme", ad: "DELETE önce ve sonra" },
  ],
  "tsql.t09-insert": [
    { vt: "kutuphane", ornek: "yeni-uye", ad: "INSERT önce ve sonra" },
  ],
  "tsql.t09-update": [
    { vt: "market", ornek: "guvenli-guncelleme", ad: "UPDATE önce ve sonra" },
  ],
  "tsql.t09-where-unutmanin-sonucu": [
    { vt: "market", ornek: "kosulsuz-guncelleme", ad: "WHERE unutulursa" },
  ],
  "tsql.t13-aranabilir-sargable-kosul": [
    {
      vt: "kutuphane",
      ornek: "aralik-odunc",
      ad: "Dizine uygun tarih aralığı",
    },
  ],
};
