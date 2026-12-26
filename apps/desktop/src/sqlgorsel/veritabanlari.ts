/**
 * Görsel SQL ortamının hazır veritabanları ve örnek sorguları (0.8.4). Tablolar derslerdekilerle
 * aynıdır. Sorgular serbest metinden okunmaz: her örnek, sonucu ve adımları hesaplanan bir tanımdır.
 */
import {
  type Betik,
  type Genis,
  genis,
  guncelle,
  kume,
  sil,
} from "../lessons/tsql/genis.ts";
import { o, S } from "../lessons/tsql/kisa.ts";
import { bos, kk, ve } from "../lessons/tsql/ortak.ts";
import type { Tablo } from "../lessons/tsql/tablo.ts";
import {
  Bolum,
  Calisan,
  Ders,
  DersKaydi,
  Kitap,
  Musteri,
  Odunc,
  Ogrenci,
  Proje,
  ProjeCalisan,
  Siparis,
  SiparisDetay,
  Urun,
  Uye,
  VERITABANLARI as VERI,
} from "../lessons/tsql/veri.ts";
import { EK_ORNEKLER } from "./ornekler-ek.ts";
import { TEMEL_ORNEKLER } from "./ornekler-temel.ts";

export interface Ornek {
  id: string;
  ad: string;
  /** Sorgunun cevapladığı soru. */
  soru: string;
  /** Konuyu anlatan dersin kimliği. */
  ders: string;
  /** Yalnız bakılınca hesaplanır. */
  betik: () => Betik;
}
export interface Veritabani {
  id: string;
  ad: string;
  /** Test veritabanının adı (tools/sqlserver). */
  kimlik: string;
  aciklama: string;
  /** Veride bilerek bulunan sınır durumları. */
  dikkat: string;
  tablolar: Tablo[];
  /** Çok-çok ilişkiyi kuran ara tablo ve bağladığı iki tablo. */
  araTablolar: [string, string, string][];
  ornekler: Ornek[];
}

/** Ad, açıklama ve tablolar derslerin veri dosyasından gelir. */
const taban = (kimlik: string) => {
  const v = VERI.find((x) => x.kimlik === kimlik);
  if (!v) throw new Error(`Veritabanı yok: ${kimlik}`);
  return v;
};

const q = (x: Genis) => () => genis(x);
const birlestir = (
  tur: "INNER" | "LEFT" | "FULL",
  tablo: Tablo,
  ad: string,
  sol: string,
  sag: string,
) => ({ tur, tablo, ad, sol, sag });

const TEMEL: Veritabani[] = [
  {
    id: "universite",
    ...taban("PraxUniversite"),
    dikkat:
      "İki öğrencinin adı Ayşe. Bazı ortalamalar ve notlar henüz NULL. Felsefe bölümünde öğrenci yok.",
    araTablolar: [["DersKaydi", "Ogrenci", "Ders"]],
    ornekler: [
      {
        id: "bolum-ortalamasi",
        ad: "Bölüm ortalamaları",
        soru: "Birinci sınıf dışındaki öğrencilerde, ortalaması en az 3 olan bölümler hangileri?",
        ders: "tsql.t05-having",
        betik: q(
          S({
            t: Ogrenci,
            sec: ["BolumId", o("AVG(Ortalama)", "BolumOrtalamasi")],
            kosul: kk("Sinif", ">=", 2),
            grup: ["BolumId"],
            having: kk("AVG(Ortalama)", ">=", 3),
            sirala: [{ sutun: "BolumId" }],
          }),
        ),
      },
      {
        id: "ortalama-suzme",
        ad: "NULL ve WHERE",
        soru: "Ortalaması 3’ün altında olan öğrenciler kimler? Ortalaması olmayanlara ne olur?",
        ders: "tsql.t02-where",
        betik: q(
          S({
            t: Ogrenci,
            sec: ["OgrenciNo", "Ad", "Ortalama"],
            kosul: kk("Ortalama", "<", 3),
          }),
        ),
      },
      {
        id: "ogrenci-bolum",
        ad: "Öğrenci ve bölümü",
        soru: "Her öğrencinin bölüm adı nedir?",
        ders: "tsql.t06-inner-join",
        betik: q(
          S({
            t: Ogrenci,
            takma: "o",
            sec: ["o.OgrenciNo", "o.Ad", o("b.Ad", "Bolum")],
            birlesim: [
              birlestir("INNER", Bolum, "b", "o.BolumId", "b.BolumId"),
            ],
            sirala: [{ sutun: "o.OgrenciNo" }],
          }),
        ),
      },
      {
        id: "ogrencisi-olmayan-bolum",
        ad: "Öğrencisi olmayan bölüm",
        soru: "Hangi bölümde hiç öğrenci yok?",
        ders: "tsql.t06-left-join",
        betik: q(
          S({
            t: Bolum,
            takma: "b",
            sec: ["b.BolumId", "b.Ad"],
            birlesim: [
              birlestir("LEFT", Ogrenci, "o", "b.BolumId", "o.BolumId"),
            ],
            kosul: bos("o.OgrenciNo"),
          }),
        ),
      },
      {
        id: "ders-basina-kayit",
        ad: "Üç tabloyu birleştirme",
        soru: "Kim hangi dersi aldı, final notu kaç?",
        ders: "tsql.t06-coklu-birlestirme",
        betik: q(
          S({
            t: DersKaydi,
            takma: "k",
            sec: ["o.Ad", o("d.Ad", "Ders"), "k.Final"],
            birlesim: [
              birlestir("INNER", Ogrenci, "o", "k.OgrenciNo", "o.OgrenciNo"),
              birlestir("INNER", Ders, "d", "k.DersId", "d.DersId"),
            ],
            kosul: kk("k.Final", ">=", 70),
            sirala: [{ sutun: "k.Final", azalan: true }],
          }),
        ),
      },
      {
        id: "derste-sira",
        ad: "Ders içinde sıralama",
        soru: "Her derste final notuna göre sıra nedir?",
        ders: "tsql.t08-row-number-ve-rank",
        betik: q(
          S({
            t: DersKaydi,
            sec: [
              "DersId",
              "OgrenciNo",
              "Final",
              o(
                "RANK() OVER (PARTITION BY DersId ORDER BY Final DESC)",
                "Sira",
              ),
            ],
            kosul: bos("Final", true),
            pencere: [
              {
                f: "RANK",
                bol: ["DersId"],
                sirala: [{ sutun: "Final", azalan: true }],
              },
            ],
            sirala: [{ sutun: "DersId" }, { sutun: "Sira" }],
          }),
        ),
      },
    ],
  },
  {
    id: "market",
    ...taban("PraxMarket"),
    dikkat:
      "İki ayrı müşterinin adı Ayla Demir. Bir siparişin müşterisi, bir ürünün kategorisi NULL. İki ürünün stoğu 0.",
    araTablolar: [["SiparisDetay", "Siparis", "Urun"]],
    ornekler: [
      {
        id: "stok-azalan",
        ad: "Azalan stok",
        soru: "Stoğu 20’nin altındaki ürünler hangileri?",
        ders: "tsql.t02-where",
        betik: q(
          S({
            t: Urun,
            sec: ["UrunId", "Ad", "Stok"],
            kosul: kk("Stok", "<", 20),
            sirala: [{ sutun: "Stok" }, { sutun: "UrunId" }],
          }),
        ),
      },
      {
        id: "en-pahali",
        ad: "TOP ve eşit değerler",
        soru: "En pahalı ürün ve fiyatı onunla aynı olanlar hangileri?",
        ders: "tsql.t03-top",
        betik: q(
          S({
            t: Urun,
            sec: ["UrunId", "Ad", "Fiyat"],
            ust: { n: 1, esitlerle: true },
            sirala: [{ sutun: "Fiyat", azalan: true }],
          }),
        ),
      },
      {
        id: "kategori-stok",
        ad: "Kategori başına stok",
        soru: "Hangi kategorilerin toplam stoğu 50’den fazla?",
        ders: "tsql.t05-having",
        betik: q(
          S({
            t: Urun,
            sec: [
              "KategoriId",
              o("COUNT(*)", "UrunSayisi"),
              o("SUM(Stok)", "ToplamStok"),
            ],
            kosul: bos("KategoriId", true),
            grup: ["KategoriId"],
            having: kk("SUM(Stok)", ">", 50),
            sirala: [{ sutun: "KategoriId" }],
          }),
        ),
      },
      {
        id: "satir-cogalmasi",
        ad: "Satır çoğalması",
        soru: "Siparişleri kalemleriyle birleştirince neden bazı siparişler yineleniyor?",
        ders: "tsql.t06-cogalan-satir-hatasi",
        betik: q(
          S({
            t: Siparis,
            takma: "s",
            sec: ["s.SiparisId", "s.Durum", "d.UrunId", "d.Adet"],
            birlesim: [
              birlestir(
                "INNER",
                SiparisDetay,
                "d",
                "s.SiparisId",
                "d.SiparisId",
              ),
            ],
            sirala: [{ sutun: "s.SiparisId" }, { sutun: "d.UrunId" }],
          }),
        ),
      },
      {
        id: "tam-birlestirme",
        ad: "FULL JOIN ile eksikler",
        soru: "Siparişi olmayan müşteri ve müşterisi olmayan sipariş hangisi?",
        ders: "tsql.t06-diger-birlestirmeler",
        betik: q(
          S({
            t: Musteri,
            takma: "m",
            sec: ["m.MusteriId", "m.AdSoyad", "s.SiparisId"],
            birlesim: [
              birlestir("FULL", Siparis, "s", "m.MusteriId", "s.MusteriId"),
            ],
          }),
        ),
      },
      {
        id: "guvenli-guncelleme",
        ad: "UPDATE önce ve sonra",
        soru: "İçecek kategorisindeki stoğu biten ürünlere 24 adet eklenirse tablo nasıl değişir?",
        ders: "tsql.t09-update",
        betik: () =>
          guncelle(
            Urun,
            [
              {
                s: "Stok",
                sql: "Stok + 24",
                f: (al) => Number(al("Stok")) + 24,
              },
            ],
            ve(kk("KategoriId", "=", 1), kk("Stok", "=", 0)),
          ),
      },
    ],
  },
  {
    id: "kutuphane",
    ...taban("PraxKutuphane"),
    dikkat:
      "İade edilmemiş ödünçlerin iade tarihi NULL. Bir kitap birden çok kez ödünç alınmış olabilir. Bir üyenin e-postası yok.",
    araTablolar: [["Odunc", "Uye", "Kitap"]],
    ornekler: [
      {
        id: "disaridaki-kitaplar",
        ad: "İade edilmeyenler",
        soru: "Hangi ödünçler henüz iade edilmedi?",
        ders: "tsql.t02-is-null",
        betik: q(
          S({
            t: Odunc,
            sec: ["OduncId", "KitapId", "UyeId", "AlisTarihi"],
            kosul: bos("IadeTarihi"),
          }),
        ),
      },
      {
        id: "uye-basina-odunc",
        ad: "Hiç almayanı da say",
        soru: "Her üye kaç kez ödünç aldı? Hiç almayan üye 0 görünsün.",
        ders: "tsql.t06-left-join",
        betik: q(
          S({
            t: Uye,
            takma: "u",
            sec: ["u.UyeId", "u.AdSoyad", o("COUNT(o.OduncId)", "Adet")],
            birlesim: [birlestir("LEFT", Odunc, "o", "u.UyeId", "o.UyeId")],
            grup: ["u.UyeId", "u.AdSoyad"],
            sirala: [{ sutun: "u.UyeId" }],
          }),
        ),
      },
      {
        id: "yazar-kitap",
        ad: "Birden çok kitabı olan yazar",
        soru: "Kütüphanede en az iki kitabı bulunan yazarlar kimler?",
        ders: "tsql.t05-group-by",
        betik: q(
          S({
            t: Kitap,
            sec: [
              "Yazar",
              o("COUNT(*)", "KitapSayisi"),
              o("MIN(Yil)", "IlkYil"),
            ],
            grup: ["Yazar"],
            having: kk("COUNT(*)", ">=", 2),
          }),
        ),
      },
      {
        id: "hic-alinmayan",
        ad: "EXCEPT ile fark",
        soru: "Hangi kitaplar hiç ödünç alınmadı?",
        ders: "tsql.t07-kume-islemleri",
        betik: () =>
          kume(
            S({ t: Kitap, sec: ["KitapId"] }),
            "EXCEPT",
            S({ t: Odunc, sec: ["KitapId"] }),
          ),
      },
    ],
  },
  {
    id: "personel",
    ...taban("PraxPersonel"),
    dikkat:
      "Bir çalışanın departmanı, yöneticinin de üstü yok (NULL). İki çalışanın maaşı aynı. Bir projede hiç çalışan yok.",
    araTablolar: [["ProjeCalisan", "Proje", "Calisan"]],
    ornekler: [
      {
        id: "calisan-yonetici",
        ad: "SELF JOIN ile yönetici",
        soru: "Her çalışanın yöneticisi kim? Yöneticisi olmayan da görünsün.",
        ders: "tsql.t06-self-join",
        betik: q(
          S({
            t: Calisan,
            takma: "c",
            sec: [
              "c.CalisanId",
              o("c.AdSoyad", "Calisan"),
              o("y.AdSoyad", "Yonetici"),
            ],
            birlesim: [
              birlestir("LEFT", Calisan, "y", "c.YoneticiId", "y.CalisanId"),
            ],
            sirala: [{ sutun: "c.CalisanId" }],
          }),
        ),
      },
      {
        id: "departman-maas",
        ad: "Departman maaşları",
        soru: "Departmanı belli olan çalışanlarda ortalama ve en yüksek maaş kaç?",
        ders: "tsql.t05-group-by",
        betik: q(
          S({
            t: Calisan,
            sec: [
              "DepartmanId",
              o("AVG(Maas)", "OrtalamaMaas"),
              o("MAX(Maas)", "EnYuksek"),
            ],
            kosul: bos("DepartmanId", true),
            grup: ["DepartmanId"],
            sirala: [{ sutun: "DepartmanId" }],
          }),
        ),
      },
      {
        id: "maas-sirasi",
        ad: "Eşit maaşta sıra",
        soru: "Maaşı aynı olan çalışanlarda RANK ve DENSE_RANK nasıl ayrılır?",
        ders: "tsql.t08-row-number-ve-rank",
        betik: q(
          S({
            t: Calisan,
            sec: [
              "CalisanId",
              "Maas",
              o("RANK() OVER (ORDER BY Maas DESC)", "Rnk"),
              o("DENSE_RANK() OVER (ORDER BY Maas DESC)", "Yogun"),
            ],
            pencere: [
              { f: "RANK", sirala: [{ sutun: "Maas", azalan: true }] },
              { f: "DENSE_RANK", sirala: [{ sutun: "Maas", azalan: true }] },
            ],
            sirala: [{ sutun: "Rnk" }, { sutun: "CalisanId" }],
          }),
        ),
      },
      {
        id: "proje-saat",
        ad: "Proje başına saat",
        soru: "Her projede toplam kaç saat çalışıldı? Çalışanı olmayan proje de görünsün.",
        ders: "tsql.t06-left-join",
        betik: q(
          S({
            t: Proje,
            takma: "p",
            sec: ["p.ProjeId", "p.Ad", o("SUM(a.Saat)", "ToplamSaat")],
            birlesim: [
              birlestir("LEFT", ProjeCalisan, "a", "p.ProjeId", "a.ProjeId"),
            ],
            grup: ["p.ProjeId", "p.Ad"],
            sirala: [{ sutun: "p.ProjeId" }],
          }),
        ),
      },
      {
        id: "atama-silme",
        ad: "DELETE önce ve sonra",
        soru: "50 saatin altındaki proje atamaları silinirse hangi satırlar gider?",
        ders: "tsql.t09-delete",
        betik: () => sil(ProjeCalisan, kk("Saat", "<", 50)),
      },
    ],
  },
];

export const VERITABANLARI: Veritabani[] = TEMEL.map((v) => ({
  ...v,
  ornekler: [
    ...v.ornekler,
    ...(EK_ORNEKLER[v.id] ?? []),
    ...(TEMEL_ORNEKLER[v.id] ?? []),
  ],
}));

export interface Iliski {
  cocuk: string;
  fk: string;
  ana: string;
  pk: string;
  bos: boolean;
}
/** Tablolardaki yabancı anahtarlar. */
export const iliskiler = (tablolar: Tablo[]): Iliski[] =>
  tablolar.flatMap((t) =>
    t.sutunlar.flatMap((s) =>
      s.hedef
        ? [
            {
              cocuk: t.ad,
              fk: s.ad,
              ana: s.hedef.tablo,
              pk: s.hedef.sutun,
              bos: !!s.bos,
            },
          ]
        : [],
    ),
  );

/**
 * Şemadaki sütun: her tablo gösterdiği tablonun sağındadır. Hiçbir tabloyu göstermeyen tablo,
 * çizgisi kısa kalsın diye kendisini gösterenlerin hemen soluna çekilir.
 */
export function katmanlar(tablolar: Tablo[]): Tablo[][] {
  const il = iliskiler(tablolar).filter((x) => x.ana !== x.cocuk);
  const derinlik = (ad: string): number =>
    Math.max(
      0,
      ...il.filter((x) => x.cocuk === ad).map((x) => 1 + derinlik(x.ana)),
    );
  const yer = (ad: string): number => {
    const d = derinlik(ad);
    const c = il.filter((x) => x.ana === ad).map((x) => derinlik(x.cocuk));
    return d === 0 && c.length ? Math.min(...c) - 1 : d;
  };
  const k: Tablo[][] = [];
  for (const t of tablolar) {
    const d = yer(t.ad);
    while (k.length <= d) k.push([]);
    k[d]?.push(t);
  }
  return k;
}

/** Örnek listesindeki konu başlıkları; dersin modül kodundan çıkarılır. */
const KONULAR: readonly [string, readonly string[]][] = [
  ["Anahtar ve NULL", ["t00"]],
  ["Seçme, süzme ve sıralama", ["t01", "t02", "t03"]],
  ["Metin, sayı ve tarih işlemleri", ["t04"]],
  ["Özetleme ve gruplama", ["t05"]],
  ["Tabloları birleştirme", ["t06"]],
  ["Alt sorgular ve pencere fonksiyonları", ["t07", "t08"]],
  ["Veri ekleme, güncelleme ve silme", ["t09"]],
  ["Dizin ve başarım", ["t13"]],
];

/** Örnekleri öğretim sırasındaki konulara ayırır; boş konu gösterilmez. */
export const konulara = (l: readonly Ornek[]): [string, Ornek[]][] =>
  KONULAR.map(([ad, m]): [string, Ornek[]] => [
    ad,
    l
      .filter((x) => m.some((k) => x.ders.startsWith(`tsql.${k}-`)))
      .sort((a, b) => (a.ders.slice(0, 8) < b.ders.slice(0, 8) ? -1 : 0)),
  ]).filter(([, x]) => x.length > 0);
