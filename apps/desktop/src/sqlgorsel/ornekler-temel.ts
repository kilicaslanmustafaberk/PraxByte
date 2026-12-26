/**
 * Görsel SQL ortamının temel ders örnekleri (0.9.4): SELECT'ten CASE'e. Sonuçlar tanımdan hesaplanır;
 * `sql-dogrula.mjs` aynı sorguları SQLite'ta çalıştırıp karşılaştırır, SQL Server'da ayrıca denenmemiştir.
 */
import { type Genis, genis } from "../lessons/tsql/genis.ts";
import {
  as,
  CASE,
  CAST,
  CONCAT,
  DATEDIFF,
  HESAP,
  LEFT,
  LEN,
  lit,
  o,
  S,
  UPPER,
  YEAR,
} from "../lessons/tsql/kisa.ts";
import {
  Calisan,
  Ders,
  Kitap,
  Odunc,
  Ogrenci,
  Urun,
} from "../lessons/tsql/veri.ts";
import type { Ornek } from "./veritabanlari.ts";

const q = (x: Genis) => () => genis(x);

export const TEMEL_ORNEKLER: Record<string, Ornek[]> = {
  universite: [
    {
      id: "sutun-secme",
      ad: "Sütun seçme",
      soru: "Yalnız öğrencilerin numarası, adı ve sınıfı nasıl listelenir?",
      ders: "tsql.t01-select-from",
      betik: q(S({ t: Ogrenci, sec: ["OgrenciNo", "Ad", "Sinif"] })),
    },
    {
      id: "metin-parcalari",
      ad: "Metinden parça alma",
      soru: "Ders kodunun ilk üç harfi ve ders adının uzunluğu nedir?",
      ders: "tsql.t04-metin-fonksiyonlari",
      betik: q(
        S({
          t: Ders,
          sec: ["Kod", as(LEFT("Kod", 3), "Alan"), as(LEN("Ad"), "AdUzunlugu")],
        }),
      ),
    },
    {
      id: "tam-ad",
      ad: "Ad ile soyadı birleştirme",
      soru: "Üçüncü ve dördüncü sınıf öğrencilerinin tam adı nasıl yazılır?",
      ders: "tsql.t04-metin-fonksiyonlari",
      betik: q(
        S({
          t: Ogrenci,
          sec: [
            "OgrenciNo",
            as(CONCAT("Ad", lit(" "), UPPER("Soyad")), "TamAd"),
          ],
          kosul: { t: "icinde", s: "Sinif", liste: [3, 4] },
        }),
      ),
    },
    {
      id: "not-durumu",
      ad: "CASE ile durum yazma",
      soru: "Ortalaması olmayan öğrenci “Kaldı” sayılmadan durum nasıl yazılır?",
      ders: "tsql.t04-coalesce-ve-case",
      betik: q(
        S({
          t: Ogrenci,
          sec: [
            "OgrenciNo",
            "Ortalama",
            as(
              CASE(
                "nvarchar(max)",
                [
                  ["Ortalama", "IS NULL", null, lit("Not yok")],
                  ["Ortalama", ">=", 2.5, lit("Geçti")],
                ],
                lit("Kaldı"),
              ),
              "Durum",
            ),
          ],
        }),
      ),
    },
  ],
  market: [
    {
      id: "stok-degeri",
      ad: "Hesaplanan sütun ve takma ad",
      soru: "Her ürünün rafta duran toplam değeri kaç liradır?",
      ders: "tsql.t01-hesap-ve-takma-ad",
      betik: q(
        S({
          t: Urun,
          sec: [
            "Ad",
            "Fiyat",
            "Stok",
            as(HESAP("Fiyat", "*", "Stok", "decimal(21,2)"), "StokDegeri"),
          ],
        }),
      ),
    },
    {
      id: "iki-kategori",
      ad: "IN ile liste",
      soru: "İçecek ve temizlik kategorisindeki ürünler hangileri?",
      ders: "tsql.t02-in-between",
      betik: q(
        S({
          t: Urun,
          sec: ["UrunId", "Ad", "KategoriId"],
          kosul: { t: "icinde", s: "KategoriId", liste: [1, 3] },
        }),
      ),
    },
    {
      id: "fiyata-gore",
      ad: "İki ölçütle sıralama",
      soru: "Ürünler pahalıdan ucuza, eşit fiyatta numaraya göre nasıl dizilir?",
      ders: "tsql.t03-order-by",
      betik: q(
        S({
          t: Urun,
          sec: ["UrunId", "Ad", "Fiyat"],
          sirala: [{ sutun: "Fiyat", azalan: true }, { sutun: "UrunId" }],
        }),
      ),
    },
    {
      id: "koli-hesabi",
      ad: "Tam sayı bölmesi ve kalan",
      soru: "Stoktan altışarlı kaç dolu koli çıkar, kaç ürün artar?",
      ders: "tsql.t04-sayi-fonksiyonlari",
      betik: q(
        S({
          t: Urun,
          sec: [
            "Ad",
            "Stok",
            as(HESAP("Stok", "/", lit(6)), "DoluKoli"),
            as(HESAP("Stok", "%", lit(6)), "Artan"),
          ],
        }),
      ),
    },
    {
      id: "sayidan-metne",
      ad: "CAST ile tür dönüşümü",
      soru: "Stok sayısı bir cümlenin içinde nasıl gösterilir?",
      ders: "tsql.t04-cast-ve-convert",
      betik: q(
        S({
          t: Urun,
          sec: [
            "Ad",
            as(
              CONCAT(CAST("Stok", "nvarchar(10)"), lit(" adet")),
              "StokYazisi",
            ),
          ],
        }),
      ),
    },
    {
      id: "stok-ozeti",
      ad: "COUNT, SUM ve AVG",
      soru: "Kaç ürün var, toplam stok kaç ve ortalama fiyat nedir?",
      ders: "tsql.t05-count-sum-ve-avg",
      betik: q(
        S({
          t: Urun,
          sec: [
            o("COUNT(*)", "UrunSayisi"),
            o("SUM(Stok)", "ToplamStok"),
            o("AVG(Fiyat)", "OrtalamaFiyat"),
          ],
        }),
      ),
    },
  ],
  kutuphane: [
    {
      id: "adinda-deniz",
      ad: "LIKE ile arama",
      soru: "Adı “Deniz” ile başlayan kitaplar hangileri?",
      ders: "tsql.t02-like",
      betik: q(
        S({
          t: Kitap,
          sec: ["KitapId", "Ad", "Yazar"],
          kosul: { t: "benzer", s: "Ad", desen: "Deniz%" },
        }),
      ),
    },
    {
      id: "kac-gun-kaldi",
      ad: "Tarih farkı ve NULL",
      soru: "Ödünç alınan kitaplar kaç gün sonra geri geldi?",
      ders: "tsql.t04-tarih-fonksiyonlari",
      betik: q(
        S({
          t: Odunc,
          sec: [
            "OduncId",
            "AlisTarihi",
            "IadeTarihi",
            as(DATEDIFF("day", "AlisTarihi", "IadeTarihi"), "Gun"),
          ],
        }),
      ),
    },
  ],
  personel: [
    {
      id: "ise-giris-yili",
      ad: "Tarihten yıl alma",
      soru: "Çalışanlar hangi yıl işe girmiş?",
      ders: "tsql.t04-tarih-fonksiyonlari",
      betik: q(
        S({
          t: Calisan,
          sec: ["AdSoyad", "IseGiris", as(YEAR("IseGiris"), "Yil")],
          sirala: [{ sutun: "IseGiris" }],
        }),
      ),
    },
  ],
};
