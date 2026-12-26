/**
 * Görsel SQL ortamının ek örnekleri (0.9.4). Her sonuç tanımdan hesaplanır ve `sql-dogrula.mjs`
 * aynı sorguyu SQLite'ta da çalıştırıp karşılaştırır; SQL Server'da ayrıca denenmemiştir.
 */
import { icindeSor, tekDeger, vardir } from "../lessons/tsql/altsorgu.ts";
import { ardindan, ekleS } from "../lessons/tsql/dml.ts";
import {
  type Genis,
  genis,
  guncelle,
  type Pencere,
  pencereAdi,
  tabloOlarak,
} from "../lessons/tsql/genis.ts";
import { o, S } from "../lessons/tsql/kisa.ts";
import { bos, kk, ve, veya } from "../lessons/tsql/ortak.ts";
import {
  Calisan,
  DersKaydi,
  Izin,
  Kitap,
  Odunc,
  Ogrenci,
  ProjeCalisan,
  StokHareketi,
  Urun,
  Uye,
} from "../lessons/tsql/veri.ts";
import type { Ornek } from "./veritabanlari.ts";

const q = (x: Genis) => () => genis(x);

const saatler = S({
  t: ProjeCalisan,
  sec: ["CalisanId", o("SUM(Saat)", "ToplamSaat")],
  grup: ["CalisanId"],
});
const onceki: Pencere = {
  f: "LAG",
  s: "Miktar",
  bol: ["UrunId"],
  sirala: [{ sutun: "HareketId" }],
};
const kalan: Pencere = {
  f: "SUM",
  s: "Miktar",
  bol: ["UrunId"],
  sirala: [{ sutun: "HareketId" }],
  satirSatir: true,
};

export const EK_ORNEKLER: Record<string, Ornek[]> = {
  universite: [
    {
      id: "ortalamanin-ustu",
      ad: "Ortalamanın üstü",
      soru: "Not ortalaması, bütün öğrencilerin ortalamasından yüksek olanlar kimler?",
      ders: "tsql.t07-alt-sorgular",
      betik: q(
        S({
          t: Ogrenci,
          sec: ["OgrenciNo", "Ad", "Ortalama"],
          kosul: tekDeger(
            "Ortalama",
            ">",
            S({ t: Ogrenci, sec: [o("AVG(Ortalama)", "X")] }),
          ),
          sirala: [{ sutun: "OgrenciNo" }],
        }),
      ),
    },
    {
      id: "dersi-olmayan-ogrenci",
      ad: "NOT EXISTS ile eksikler",
      soru: "Hiç ders kaydı olmayan öğrenci var mı?",
      ders: "tsql.t07-exists-ve-not-exists",
      betik: q(
        S({
          t: Ogrenci,
          takma: "o",
          sec: ["o.OgrenciNo", "o.Ad"],
          kosul: vardir(
            DersKaydi,
            "k",
            "OgrenciNo",
            "o.OgrenciNo",
            undefined,
            true,
          ),
          sirala: [{ sutun: "o.OgrenciNo" }],
        }),
      ),
    },
    {
      id: "vize-veya-final",
      ad: "OR ve NULL",
      soru: "Vizesi 50’nin altında ya da finali 60’ın altında olan kayıtlar hangileri? Finali NULL olana ne olur?",
      ders: "tsql.t02-and-or-not",
      betik: q(
        S({
          t: DersKaydi,
          sec: ["KayitId", "OgrenciNo", "Vize", "Final"],
          kosul: veya(kk("Vize", "<", 50), kk("Final", "<", 60)),
          sirala: [{ sutun: "KayitId" }],
        }),
      ),
    },
    {
      id: "notu-girilmemis",
      ad: "IS NULL ile boş değer",
      soru: "Ortalaması henüz girilmemiş öğrenciler kimler?",
      ders: "tsql.t00-null",
      betik: q(
        S({
          t: Ogrenci,
          sec: ["OgrenciNo", "Ad", "Soyad"],
          kosul: bos("Ortalama"),
          sirala: [{ sutun: "OgrenciNo" }],
        }),
      ),
    },
  ],
  market: [
    {
      id: "stok-gecmisi",
      ad: "Birikimli toplam",
      soru: "Her hareketten sonra ürünün hareketlerinin toplamı kaç oldu?",
      ders: "tsql.t08-over-ile-ara-toplam",
      betik: q(
        S({
          t: StokHareketi,
          sec: [
            "HareketId",
            "UrunId",
            "Miktar",
            o(pencereAdi(kalan), "Birikim"),
          ],
          pencere: [kalan],
          sirala: [{ sutun: "UrunId" }, { sutun: "HareketId" }],
        }),
      ),
    },
    {
      id: "onceki-hareket",
      ad: "LAG ile önceki satır",
      soru: "Ürünün bir önceki hareketinde miktar kaçtı?",
      ders: "tsql.t08-over-ile-ara-toplam",
      betik: q(
        S({
          t: StokHareketi,
          sec: [
            "HareketId",
            "UrunId",
            "Miktar",
            o(pencereAdi(onceki), "Onceki"),
          ],
          pencere: [onceki],
          sirala: [{ sutun: "UrunId" }, { sutun: "HareketId" }],
        }),
      ),
    },
    {
      id: "ikinci-sayfa",
      ad: "İkinci sayfa",
      soru: "Ürünler fiyata göre üçer üçer listelenirse ikinci sayfada hangileri olur?",
      ders: "tsql.t08-sayfalama-offset-ve-fetch",
      betik: q(
        S({
          t: Urun,
          sec: ["UrunId", "Ad", "Fiyat"],
          sirala: [{ sutun: "Fiyat" }, { sutun: "UrunId" }],
          sayfa: { atla: 3, al: 3 },
        }),
      ),
    },
    {
      id: "kosulsuz-guncelleme",
      ad: "WHERE unutulursa",
      soru: "Yalnız bir ürünün stoğunu artıracakken WHERE yazılmazsa kaç ürün değişir?",
      ders: "tsql.t09-where-unutmanin-sonucu",
      betik: () =>
        guncelle(Urun, [
          { s: "Stok", sql: "Stok + 5", f: (al) => Number(al("Stok")) + 5 },
        ]),
    },
  ],
  kutuphane: [
    {
      id: "alinmis-kitaplar",
      ad: "IN ile alt sorgu",
      soru: "En az bir kez ödünç alınan kitaplar hangileri? Çok alınan kitap neden tek satırda?",
      ders: "tsql.t07-alt-sorgular",
      betik: q(
        S({
          t: Kitap,
          sec: ["KitapId", "Ad"],
          kosul: icindeSor("KitapId", S({ t: Odunc, sec: ["KitapId"] })),
          sirala: [{ sutun: "KitapId" }],
        }),
      ),
    },
    {
      id: "farkli-yazarlar",
      ad: "DISTINCT ile tekrarsız",
      soru: "Kütüphanede hangi yazarlar var? Her yazar bir kez görünsün.",
      ders: "tsql.t01-distinct",
      betik: q(S({ t: Kitap, farkli: true, sec: ["Yazar"] })),
    },
    {
      id: "yeni-uye",
      ad: "INSERT önce ve sonra",
      soru: "E-postası bilinmeyen yeni bir üye eklenirse, e-postası olmayan üyeler kimler olur?",
      ders: "tsql.t09-insert",
      betik: () =>
        ardindan(
          ekleS(Uye, ["UyeId", "AdSoyad", "Eposta"], [[4, "Deniz Er", null]]),
          (t) =>
            S({
              t,
              sec: ["UyeId", "AdSoyad"],
              kosul: bos("Eposta"),
              sirala: [{ sutun: "UyeId" }],
            }),
        ),
    },
    {
      id: "tek-kitap",
      ad: "Birincil anahtarla bulma",
      soru: "3 numaralı kitabın adı ve yazarı nedir?",
      ders: "tsql.t00-birincil-anahtar",
      betik: q(
        S({ t: Kitap, sec: ["Ad", "Yazar"], kosul: kk("KitapId", "=", 3) }),
      ),
    },
    {
      id: "aralik-odunc",
      ad: "Dizine uygun tarih aralığı",
      soru: "Aralık 2026’da hangi ödünçler başladı?",
      ders: "tsql.t13-aranabilir-sargable-kosul",
      betik: q(
        S({
          t: Odunc,
          sec: ["OduncId", "KitapId", "AlisTarihi"],
          kosul: ve(
            kk("AlisTarihi", ">=", "2026-12-01"),
            kk("AlisTarihi", "<", "2027-01-01"),
          ),
          sirala: [{ sutun: "OduncId" }],
        }),
      ),
    },
  ],
  personel: [
    {
      id: "toplam-saat-cte",
      ad: "WITH ile önce topla",
      soru: "Projelerde toplam 100 saatten çok çalışanlar kimler?",
      ders: "tsql.t07-with-ile-cte",
      betik: q(
        S({
          t: Calisan,
          takma: "c",
          ile: [{ ad: "Saatler", sorgu: saatler }],
          sec: ["c.AdSoyad", "s.ToplamSaat"],
          birlesim: [
            {
              tur: "INNER",
              tablo: tabloOlarak("Saatler", saatler),
              ad: "s",
              sol: "c.CalisanId",
              sag: "s.CalisanId",
            },
          ],
          kosul: kk("s.ToplamSaat", ">", 100),
          sirala: [{ sutun: "s.ToplamSaat", azalan: true }],
        }),
      ),
    },
    {
      id: "izin-kullanan",
      ad: "EXISTS ile var mı",
      soru: "Yıllık izin kullanan çalışanlar kimler?",
      ders: "tsql.t07-exists-ve-not-exists",
      betik: q(
        S({
          t: Calisan,
          takma: "c",
          sec: ["c.CalisanId", "c.AdSoyad"],
          kosul: vardir(Izin, "i", "CalisanId", "c.CalisanId", {
            s: "Tur",
            op: "=",
            d: "Yıllık",
            yaz: "N'Yıllık'",
          }),
          sirala: [{ sutun: "c.CalisanId" }],
        }),
      ),
    },
    {
      id: "count-farki",
      ad: "COUNT(*) ve COUNT(sütun)",
      soru: "Kaç çalışan var, kaçının departmanı belli?",
      ders: "tsql.t05-ozet-fonksiyonlarinda-null",
      betik: q(
        S({
          t: Calisan,
          sec: [
            o("COUNT(*)", "Calisan"),
            o("COUNT(DepartmanId)", "DepartmaniBelli"),
          ],
        }),
      ),
    },
  ],
};
