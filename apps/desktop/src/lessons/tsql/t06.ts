/** T06: tabloları birleştirme. */
import { int, type LessonContent, pick } from "../types.ts";
import {
  bAdet,
  bBosluk,
  bHavuz,
  bHucre,
  bIki,
  bSatirlar,
  bSonuc,
} from "./betikSor.ts";
import { type Birlesim, type Genis, genis, tabloOlarak } from "./genis.ts";
import { ders, HESAP, listele, o, S } from "./kisa.ts";
import { bos, kk, ms, siniflaSor } from "./ortak.ts";
import type { Tablo } from "./tablo.ts";
import {
  Bolum,
  Calisan,
  Departman,
  Ders,
  DersKaydi,
  Kategori,
  Kitap,
  Musteri,
  Odunc,
  Ogrenci,
  OgretimGorevlisi,
  Proje,
  Siparis,
  SiparisDetay,
  StokHareketi,
  Tedarikci,
  Urun,
  Uye,
} from "./veri.ts";

type R = () => number;
/** Birleştirilebilir çiftler: FK tarafı, PK tarafı. */
interface Bag {
  c: Tablo;
  ct: string;
  a: Tablo;
  at: string;
  fk: string;
  pk: string;
  cs: string;
  as: string;
}
const bag = (
  c: Tablo,
  ct: string,
  fk: string,
  cs: string,
  a: Tablo,
  at: string,
  as: string,
  pk = fk,
): Bag => ({ c, ct, a, at, fk, pk, cs, as });
const BAGLAR: Bag[] = [
  bag(Urun, "u", "KategoriId", "Ad", Kategori, "k", "Ad"),
  bag(Ogrenci, "o", "BolumId", "Soyad", Bolum, "b", "Ad"),
  bag(Calisan, "c", "DepartmanId", "AdSoyad", Departman, "d", "Ad"),
  bag(Kitap, "k", "OduncAlan", "Ad", Uye, "u", "AdSoyad", "UyeId"),
  bag(Siparis, "s", "MusteriId", "SiparisId", Musteri, "m", "AdSoyad"),
  bag(Ders, "d", "GorevliId", "Ad", OgretimGorevlisi, "g", "AdSoyad"),
  bag(OgretimGorevlisi, "g", "BolumId", "AdSoyad", Bolum, "b", "Ad"),
  bag(StokHareketi, "h", "TedarikciId", "HareketId", Tedarikci, "t", "Ad"),
  bag(StokHareketi, "h", "UrunId", "HareketId", Urun, "u", "Ad"),
  bag(Odunc, "o", "UyeId", "OduncId", Uye, "u", "AdSoyad"),
];
type Tur = Birlesim["tur"];
/** Çocuk tablo solda. */
const J = (b: Bag, tur: Tur, x: Partial<Genis> = {}): Genis =>
  S({
    t: b.c,
    takma: b.ct,
    birlesim: [
      {
        tur,
        tablo: b.a,
        ad: b.at,
        sol: `${b.ct}.${b.fk}`,
        sag: `${b.at}.${b.pk}`,
      },
    ],
    sec: [o(`${b.ct}.${b.cs}`, b.c.ad), o(`${b.at}.${b.as}`, b.a.ad)],
    ...(x as object),
  });
/** Ana tablo solda. */
const JA = (b: Bag, tur: Tur, x: Partial<Genis> = {}): Genis =>
  S({
    t: b.a,
    takma: b.at,
    birlesim: [
      {
        tur,
        tablo: b.c,
        ad: b.ct,
        sol: `${b.at}.${b.pk}`,
        sag: `${b.ct}.${b.fk}`,
      },
    ],
    sec: [o(`${b.at}.${b.as}`, b.a.ad), o(`${b.ct}.${b.cs}`, b.c.ad)],
    ...(x as object),
  });
const say = (q: Genis) => genis(q).sonuc?.satirlar.length ?? 0;
const iliski = (b: Bag) => ({ cocuk: b.c, fk: b.fk, ana: b.a });
const U = BAGLAR[0] as Bag;
const sec = (r: R) => pick(r, BAGLAR);

const LISTE: LessonContent[] = [
  ders({
    mod: "T06",
    ad: "inner-join",
    why: "Urun tablosunda kategorinin adı değil numarası yazar. Ad, Kategori tablosundadır. İkisini tek listede görmek için satırları ortak değere göre eşleştirmen gerekir.",
    use: "Faturada müşteri adı, listede bölüm adı, raporda ürün adı göstermek.",
    terms: [
      [
        "Birleştirme",
        "join",
        "İki tablonun satırlarını bir koşula göre yan yana getirme.",
      ],
      [
        "Eşleşme koşulu",
        "ON",
        "Hangi satırların birlikte sayılacağını söyleyen koşul.",
      ],
      ["Takma ad", "alias", "Tabloya sorgu içinde verilen kısa ad."],
    ],
    intro: [
      {
        h: "İki tabloyu ortak değerle eşle",
        p: [
          "INNER JOIN, sol tablodaki her satır için sağ tabloda ON koşulunu sağlayan satırı arar. Bulursa iki satırı yan yana yazar.",
        ],
        iliski: iliski(U),
      },
      {
        h: "Sorgunun yazımı",
        p: [
          "Tablolara u ve k gibi kısa adlar verilir. İki tabloda da Ad sütunu olduğu için hangisini istediğini u.Ad ya da k.Ad diye belirtirsin.",
        ],
        b: J(U, "INNER"),
      },
    ],
    sahne: J(BAGLAR[2] as Bag, "INNER"),
    details: [
      {
        h: "Eşleşmeyen satır düşer",
        p: [
          "Kategorisi NULL olan bez çanta sonuçta yok. Hiç ürünü olmayan Kırtasiye kategorisi de yok. INNER JOIN yalnız iki tarafta da karşılığı olanları verir.",
        ],
      },
      {
        h: "NULL, NULL ile eşleşmez",
        p: [
          "ON koşulu da üç değerli mantıkla çalışır. NULL = NULL bilinmiyor olduğundan iki tarafta NULL olan satırlar birbirini bulmaz.",
        ],
      },
      {
        h: "Koşul eklemek",
        p: [
          "Birleştirmeden sonra WHERE, ORDER BY ve GROUP BY alıştığın gibi kullanılır. Sütunları takma adla yaz.",
        ],
        b: J(U, "INNER", {
          kosul: kk("k.Ad", "=", "İçecek"),
          sirala: [{ sutun: "u.Fiyat", azalan: true }],
        }),
      },
      {
        h: "JOIN ile INNER JOIN aynıdır",
        p: [
          "Yalnız JOIN yazarsan SQL Server INNER JOIN uygular. FROM Urun, Kategori WHERE … biçimindeki eski yazımda koşulu unutmak kolaydır; yeni sorgularda ON kullan.",
        ],
      },
    ],
    realWorld: [
      "Sipariş ekranı müşteri numarasını Musteri tablosuyla birleştirip adını gösterir.",
      "Okul listesinde öğrencinin yanında bölümünün adı yazar.",
    ],
    mistakes: [
      [
        "SELECT Ad yazmak",
        "Tek Ad sütunu var sanılır.",
        "İki tabloda da Ad varsa sütun belirsiz olur ve hata gelir. u.Ad ya da k.Ad yaz.",
      ],
      [
        "ON u.UrunId = k.KategoriId yazmak",
        "İkisi de numara olduğundan sorgu hata vermez.",
        "FK sütununu gösterdiği PK ile eşle: u.KategoriId = k.KategoriId.",
      ],
    ],
    kolay: [
      bAdet(
        "Kaç satır eşleşir?",
        "FK sütununda NULL olan satır eşleşmez.",
        (r) => {
          const b = sec(r);
          return {
            q: J(b, "INNER"),
            tuzak: [
              [b.c.satirlar.length, "Eşleşmesi olmayan satırları da saydın."],
              [b.a.satirlar.length, "Bu, sağdaki tablonun satır sayısıdır."],
            ],
          };
        },
      ),
      bSatirlar(
        "Eşleşen satırları işaretle",
        "Her satırın FK değerini diğer tabloda ara.",
        (r) => {
          const b = pick(r, BAGLAR.slice(0, 8));
          const i = b.c.sutunlar.findIndex((x) => x.ad === b.fk);
          const pk = b.a.satirlar.map((x) => x[0]);
          return {
            soru: `Aşağıdaki tablo ${b.a.ad} ile birleştiriliyor. Sonuca giren ${b.c.ad} satırlarını işaretle. ${b.a.ad} tablosunda ${b.pk} değerleri: ${pk.join(", ")}.`,
            kod: genis(J(b, "INNER")).sql,
            tablo: b.c,
            pk: `${b.ct}.${b.c.sutunlar[0]?.ad}`,
            cevap: b.c.satirlar.flatMap((x, k) =>
              pk.includes(x[i] ?? null) ? [k] : [],
            ),
            neden: b.c.satirlar.map(
              (x, k) =>
                `${k + 1}. satır: ${b.fk} ${x[i] ?? "NULL"}; ${pk.includes(x[i] ?? null) ? "karşılığı var, girer." : "karşılığı yok, girmez."}`,
            ),
          };
        },
      ),
      bBosluk(
        "ON koşulunu yaz",
        "FK sütunu, gösterdiği PK sütununa eşitlenir.",
        (r) => {
          const b = sec(r);
          const x = `${b.ct}.${b.fk}`;
          const y = `${b.at}.${b.pk}`;
          const ilk = b.c.sutunlar[0]?.ad as string;
          return {
            q: J(b, "INNER"),
            bosluk: [[`${x} = ${y}`, `${y} = ${x}`]],
            istek: `${b.c.ad} satırlarını ${b.a.ad} tablosundaki karşılığıyla eşle.`,
            neden: `${b.c.ad}.${b.fk}, ${b.a.ad}.${b.pk} sütununu gösteren yabancı anahtardır.`,
            tuzak: [
              [
                0,
                [`${b.ct}.${ilk} = ${y}`],
                "Kendi numarasını değil, yabancı anahtarı eşle.",
              ],
              [
                0,
                [`${b.fk} = ${b.pk}`],
                "Sütunların hangi tablodan geldiğini takma adla belirt.",
              ],
            ],
          };
        },
      ),
    ],
    orta: [
      bSonuc(
        "Birleştirilmiş liste",
        "Hangi sütun hangi tablodan geliyor, süzgeç ne?",
        (r) => {
          const b = pick(r, BAGLAR.slice(0, 7));
          const ai = b.a.sutunlar.findIndex((x) => x.ad === b.as);
          const fi = b.c.sutunlar.findIndex((x) => x.ad === b.fk);
          const v = pick(
            r,
            b.c.satirlar.filter((x) => x[fi] !== null),
          )[fi];
          const ad = b.a.satirlar.find((x) => x[0] === v)?.[ai] ?? null;
          return {
            dogru: J(b, "INNER", { kosul: kk(`${b.at}.${b.as}`, "=", ad) }),
            yanlis: [
              [J(b, "INNER"), "Süzgeç yok; bütün eşleşmeler gelir."],
              [
                J(b, "INNER", { kosul: kk(`${b.at}.${b.as}`, "<>", ad) }),
                "Koşul ters; istenen dışındakiler gelir.",
              ],
              [
                S({
                  t: b.c,
                  takma: b.ct,
                  birlesim: [
                    {
                      tur: "INNER",
                      tablo: b.a,
                      ad: b.at,
                      sol: `${b.ct}.${b.c.sutunlar[0]?.ad}`,
                      sag: `${b.at}.${b.pk}`,
                    },
                  ],
                  sec: [
                    o(`${b.ct}.${b.cs}`, b.c.ad),
                    o(`${b.at}.${b.as}`, b.a.ad),
                  ],
                }),
                "Yanlış sütunlar eşlenmiş.",
              ],
            ],
          };
        },
      ),
      bHavuz(
        "Hata nerede?",
        "Sütunun hangi tablodan geldiği belli mi, koşul doğru mu?",
        [
          {
            soru: "Sorgu neden “belirsiz sütun adı” hatası verir?",
            kod: [
              "SELECT Ad, Fiyat",
              "FROM Urun AS u",
              "INNER JOIN Kategori AS k ON u.KategoriId = k.KategoriId;",
            ],
            tablolar: [Urun, Kategori],
            dogru:
              "Ad sütunu iki tabloda da var; hangisi istendiği yazılmamış.",
            yanlis: {
              "Fiyat sütunu Kategori tablosunda yok.":
                "Birinde bulunması yeterlidir.",
              "Takma adlar AS ile verilemez.": "AS ile verilebilir.",
            },
            neden:
              "u.Ad yazılırsa ürün adı, k.Ad yazılırsa kategori adı gelir.",
          },
          {
            soru: "Sorgu çalışıyor ama ürünlerin kategorileri yanlış. Neden?",
            kod: [
              "SELECT u.Ad, k.Ad AS Kategori",
              "FROM Urun AS u",
              "INNER JOIN Kategori AS k ON u.UrunId = k.KategoriId;",
            ],
            tablolar: [Urun, Kategori],
            dogru: "Ürün numarası kategori numarasıyla eşlenmiş.",
            yanlis: {
              "INNER JOIN satırları karıştırır.":
                "Eşleşme yalnız ON koşuluna bağlıdır.",
              "ORDER BY yazılmamış.": "Sıra, eşleşmeyi değiştirmez.",
            },
            neden:
              "Türler uyduğu için hata çıkmaz. Doğrusu u.KategoriId = k.KategoriId.",
          },
          {
            soru: "FROM Urun AS u yazdıktan sonra SELECT Urun.Ad kullanılırsa ne olur?",
            dogru: "Hata verir; takma ad verilince tablo o adla anılır.",
            yanlis: {
              "Çalışır; iki ad da geçerlidir.":
                "Asıl ad bu sorguda artık kullanılamaz.",
              "Ad sütunu NULL gelir.": "Sorgu hiç çalışmaz.",
            },
            neden: "Takma ad verdiysen bütün sütunları onunla yaz.",
          },
        ],
      ),
      bAdet("Süzülmüş eşleşmeler", "Önce eşle, sonra koşulu uygula.", (r) => {
        const [i, s] = pick(r, [
          [0, "u.Fiyat"],
          [0, "u.Stok"],
          [1, "o.Sinif"],
          [2, "c.Maas"],
          [3, "k.Sayfa"],
          [3, "k.Yil"],
          [5, "d.Kredi"],
        ] as [number, string][]);
        const b = BAGLAR[i] as Bag;
        const si = b.c.sutunlar.findIndex((x) => x.ad === s.split(".")[1]);
        return {
          q: J(b, "INNER", {
            kosul: kk(
              s,
              pick(r, [">=", "<="]),
              pick(r, b.c.satirlar)[si] ?? null,
            ),
          }),
        };
      }),
    ],
    zor: [
      bAdet(
        "Gruplanmış birleştirme",
        "Eşleşmesi olmayan ana kayıt sonuçta yoktur.",
        (r) => {
          const b = sec(r);
          const g = `${b.at}.${b.as}`;
          return {
            q: J(b, "INNER", {
              sec: [o(g, b.a.ad), o("COUNT(*)", "Adet")],
              grup: [g],
              having: pick(r, [undefined, kk("COUNT(*)", ">", 1)]),
            }),
            tuzak: [
              [b.a.satirlar.length, "Eşleşmesi olmayanlar gruplara girmez."],
            ],
          };
        },
      ),
      bIki(
        "Tabloların yeri",
        "INNER JOIN’de hangi tablo solda olursa olsun aranan aynı çifttir.",
        (r) => {
          const b = sec(r);
          const fi = b.c.sutunlar.findIndex((x) => x.ad === b.fk);
          const v =
            pick(
              r,
              b.c.satirlar.filter((x) => x[fi] !== null),
            )[fi] ?? null;
          const [x, y, neden] = pick(r, [
            [
              undefined,
              undefined,
              "INNER JOIN’de tabloların yerini değiştirmek sonucu değiştirmez.",
            ],
            [
              undefined,
              kk(`${b.ct}.${b.fk}`, "<>", v),
              "B sorgusunda bir değerin satırları elenir.",
            ],
            [
              bos(`${b.ct}.${b.fk}`, true),
              undefined,
              "FK değeri NULL olan satırlar zaten eşleşmez; IS NOT NULL koşulu bir şey değiştirmez.",
            ],
          ] as const);
          return {
            a: J(b, "INNER", { kosul: x }),
            b: JA(b, "INNER", {
              sec: [o(`${b.ct}.${b.cs}`, b.c.ad), o(`${b.at}.${b.as}`, b.a.ad)],
              kosul: y,
            }),
            neden,
          };
        },
      ),
      bHucre(
        "Bir grubun toplamı",
        "Adı verilen ana kaydın numarasını bul, çocuk satırları topla.",
        (r) => {
          const [i, f] = pick(r, [
            [0, "SUM(u.Stok)"],
            [0, "MAX(u.Fiyat)"],
            [2, "SUM(c.Maas)"],
            [1, "MAX(o.Sinif)"],
            [3, "SUM(k.Sayfa)"],
            [8, "SUM(h.Miktar)"],
          ] as [number, string][]);
          const b = BAGLAR[i] as Bag;
          const fi = b.c.sutunlar.findIndex((x) => x.ad === b.fk);
          const v = pick(
            r,
            b.c.satirlar.filter((x) => x[fi] !== null),
          )[fi];
          const ai = b.a.sutunlar.findIndex((x) => x.ad === b.as);
          const ad = b.a.satirlar.find((x) => x[0] === v)?.[ai] ?? null;
          return {
            q: J(b, "INNER", {
              sec: [o(f, "Sonuc")],
              kosul: kk(`${b.at}.${b.as}`, "=", ad),
            }),
          };
        },
      ),
    ],
    sources: [
      ms(
        "relational-databases/performance/joins",
        "Joins",
        "Join fundamentals",
      ),
      ms("t-sql/queries/from-transact-sql", "FROM", "INNER JOIN ve ON"),
    ],
  }),
  ders({
    mod: "T06",
    ad: "left-join",
    why: "“Bütün kategoriler ve varsa ürünleri” isteğinde ürünü olmayan kategori de görünmelidir. INNER JOIN onu düşürür; LEFT JOIN korur.",
    use: "Hiç sipariş vermemiş müşteriler, boş bölümler ve eksik kayıt denetimi.",
    terms: [
      [
        "LEFT JOIN",
        "left outer join",
        "Sol tablonun her satırını korur; karşılığı yoksa sağ taraf NULL olur.",
      ],
      [
        "Dış birleştirme",
        "outer join",
        "Eşleşmeyen satırları da sonuçta tutan birleştirme.",
      ],
      [
        "Karşılığı olmayan kayıt",
        "unmatched row",
        "Diğer tabloda eşi bulunmayan satır.",
      ],
    ],
    intro: [
      {
        h: "Soldaki tablo eksilmez",
        p: [
          "FROM’dan sonraki tablo soldadır. Sağda eşi olmayan satır silinmez; sağdan gelecek sütunlar NULL olur.",
        ],
        b: JA(U, "LEFT"),
      },
      {
        h: "Eşi olmayanları bul",
        p: [
          "Sağ tablonun birincil anahtarı NULL ise eşleşme olmamıştır. WHERE u.UrunId IS NULL, hiç ürünü olmayan kategorileri verir.",
        ],
        b: JA(U, "LEFT", {
          sec: [o("k.Ad", "Kategori")],
          kosul: bos("u.UrunId"),
        }),
      },
    ],
    sahne: JA(BAGLAR[2] as Bag, "LEFT"),
    details: [
      {
        h: "Koşulun yeri sonucu değiştirir",
        p: [
          "Sağ tabloya ait bir koşulu WHERE’e yazarsan NULL satırlar elenir ve LEFT JOIN, INNER JOIN gibi davranır. Koşul eşleşmeyi daraltacaksa ON içine yaz: ON k.KategoriId = u.KategoriId AND u.Fiyat > 50.",
        ],
        b: JA(U, "LEFT", { kosul: kk("u.Fiyat", ">", 50) }),
      },
      {
        h: "Sayarken dikkat",
        p: [
          "Eşi olmayan kategori sonuçta bir satır kaplar. COUNT(*) onu 1, COUNT(u.UrunId) 0 sayar. Doğru ürün sayısı ikincisidir.",
        ],
        b: JA(U, "LEFT", {
          sec: [
            o("k.Ad", "Kategori"),
            o("COUNT(*)", "Yaniltici"),
            o("COUNT(u.UrunId)", "UrunSayisi"),
          ],
          grup: ["k.Ad"],
        }),
      },
    ],
    realWorld: [
      "Pazarlama, hiç sipariş vermemiş müşterilere kampanya gönderir.",
      "Okul, öğrencisi olmayan bölümleri de içeren kontenjan raporu hazırlar.",
    ],
    mistakes: [
      [
        "LEFT JOIN’den sonra WHERE u.Fiyat > 50 yazıp boş kategorileri beklemek",
        "LEFT JOIN satırı zaten korudu sanılır.",
        "WHERE sonradan çalışır ve NULL’ları eler. Koşulu ON’a taşı.",
      ],
      [
        "Eşi olmayanları NULL olabilen bir sütunla aramak",
        "Herhangi bir sütun yeter sanılır.",
        "Sağ tablonun birincil anahtarını denetle; o yalnız eşleşme yoksa NULL olur.",
      ],
    ],
    kolay: [
      bAdet(
        "LEFT JOIN kaç satır verir?",
        "Eşi olmayan sol satırları da ekle.",
        (r) => {
          const b = sec(r);
          const f = pick(r, [J, JA]);
          return {
            q: f(b, "LEFT"),
            tuzak: [
              [
                say(f(b, "INNER")),
                "Bu, INNER JOIN’in satır sayısıdır; eşi olmayanlar da kalır.",
              ],
            ],
          };
        },
      ),
      bSatirlar(
        "Eşi olmayanı işaretle",
        "Her numarayı diğer tablonun FK sütununda ara.",
        (r) => {
          const b = pick(
            r,
            BAGLAR.filter((x) => say(JA(x, "LEFT")) !== say(JA(x, "INNER"))),
          );
          const fi = b.c.sutunlar.findIndex((x) => x.ad === b.fk);
          const var_ = b.c.satirlar.map((x) => x[fi]);
          const q = JA(b, "LEFT", {
            sec: [o(`${b.at}.${b.as}`, b.a.ad)],
            kosul: bos(`${b.ct}.${b.c.sutunlar[0]?.ad}`),
          });
          return {
            soru: `Sorgu hangi ${b.a.ad} satırlarını verir? ${b.c.ad} tablosundaki ${b.fk} değerleri: ${var_.map((x) => x ?? "NULL").join(", ")}.`,
            kod: genis(q).sql,
            tablo: b.a,
            pk: `${b.at}.${b.a.sutunlar[0]?.ad}`,
            cevap: b.a.satirlar.flatMap((x, k) =>
              var_.includes(x[0]) ? [] : [k],
            ),
            neden: b.a.satirlar.map(
              (x) =>
                `${x[1]}: ${var_.includes(x[0]) ? "karşılığı var, elenir." : "karşılığı yok, sonuçta kalır."}`,
            ),
          };
        },
      ),
      siniflaSor(
        "INNER mi, LEFT mi?",
        "Her istek için uygun birleştirmeyi seç.",
        "“Hiç olmayanlar da görünsün” deniyor mu?",
        () => ({
          siniflar: ["INNER JOIN", "LEFT JOIN"],
          durumlar: [
            [
              "Siparişi olan müşteriler ve siparişleri",
              "INNER JOIN",
              "Yalnız eşi olanlar isteniyor.",
            ],
            [
              "Bütün müşteriler, varsa siparişleri",
              "LEFT JOIN",
              "Siparişi olmayan da görünmeli.",
            ],
            [
              "Hiç ders vermeyen öğretim görevlileri",
              "LEFT JOIN",
              "Eşi olmayanlar aranıyor.",
            ],
            [
              "Ödünçteki kitaplar ve kimde oldukları",
              "INNER JOIN",
              "Üyesi olmayan kitap gerekmiyor.",
            ],
            [
              "Her bölümün öğrenci sayısı, boş bölümler dahil",
              "LEFT JOIN",
              "0 öğrencili bölüm de yazılmalı.",
            ],
            [
              "Departmanı belli çalışanlar",
              "INNER JOIN",
              "Departmanı olmayan istenmiyor.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bBosluk(
        "Eksikleri bulan sorgu",
        "Birleştirme türü ve NULL denetimi birlikte çalışır.",
        (r) => {
          const b = pick(
            r,
            BAGLAR.filter((x) => say(JA(x, "LEFT")) !== say(JA(x, "INNER"))),
          );
          const pk = `${b.ct}.${b.c.sutunlar[0]?.ad}`;
          const q = JA(b, "LEFT", {
            sec: [o(`${b.at}.${b.as}`, b.a.ad)],
            kosul: bos(pk),
          });
          return pick(r, [true, false])
            ? {
                q,
                bosluk: [["LEFT JOIN", "LEFT OUTER JOIN"]],
                istek: `${b.c.ad} tablosunda hiç karşılığı olmayan ${b.a.ad} kayıtlarını bul.`,
                neden:
                  "INNER JOIN eşi olmayan satırı baştan atar; geriye NULL kalmaz.",
                tuzak: [
                  [
                    0,
                    ["INNER JOIN", "JOIN"],
                    "Eşi olmayan satır bu birleştirmede düşer.",
                  ],
                ],
              }
            : {
                q,
                bosluk: [[`${pk} IS NULL`]],
                istek: `${b.c.ad} tablosunda hiç karşılığı olmayan ${b.a.ad} kayıtlarını bul.`,
                neden:
                  "Eşleşme yoksa sağ tablonun birincil anahtarı NULL olur.",
                tuzak: [
                  [0, [`${pk} = NULL`], "NULL eşitlikle bulunmaz."],
                  [0, [`${pk} IS NOT NULL`], "Bu, eşi olanları bırakır."],
                ],
              };
        },
      ),
      bIki(
        "INNER ile LEFT farkı",
        "Sol tabloda eşi olmayan satır var mı?",
        (r) => {
          const b = sec(r);
          const f = pick(r, [J, JA]);
          return {
            a: f(b, "INNER"),
            b: f(b, "LEFT"),
            neden:
              "LEFT JOIN, INNER JOIN’in bütün satırlarını verir; soldaki eşsiz satırları da ekler. Hepsinin eşi varsa sonuçlar aynıdır.",
          };
        },
      ),
      bHucre(
        "Boş grubu doğru say",
        "COUNT(*) satırı, COUNT(sütun) dolu değeri sayar.",
        (r) => {
          const b = pick(r, BAGLAR.slice(0, 9));
          const ai = b.a.sutunlar.findIndex((x) => x.ad === b.as);
          return {
            q: JA(b, "LEFT", {
              sec: [
                o("COUNT(*)", "Satir"),
                o(`COUNT(${b.ct}.${b.c.sutunlar[0]?.ad})`, "Kayit"),
              ],
              kosul: kk(
                `${b.at}.${b.a.sutunlar[0]?.ad}`,
                "=",
                pick(r, b.a.satirlar)[0] ?? null,
              ),
            }),
            yer: [
              [0, 0],
              [0, 1],
            ],
            tuzak:
              ai < 0 ? [] : [[0, "Eşi olmayan satır da sonuçta bir satırdır."]],
          };
        },
      ),
    ],
    zor: [
      bIki(
        "WHERE sonucu nasıl değiştirir?",
        "NULL satır koşuldan geçer mi?",
        (r) => {
          const [i, s] = pick(r, [
            [0, "u.Fiyat"],
            [0, "u.Stok"],
            [1, "o.Sinif"],
            [2, "c.Maas"],
            [3, "k.Sayfa"],
            [5, "d.Kredi"],
            [8, "h.Miktar"],
          ] as [number, string][]);
          const b = BAGLAR[i] as Bag;
          const si = b.c.sutunlar.findIndex((x) => x.ad === s.split(".")[1]);
          const k = kk(
            s,
            pick(r, [">", "<=", ">="]),
            pick(r, b.c.satirlar)[si] ?? null,
          );
          const tam = pick(r, [true, false]);
          return {
            a: JA(b, "LEFT", { kosul: k }),
            b: JA(b, tam ? "INNER" : "LEFT", {
              kosul: tam ? k : { t: "veya", a: k, b: bos(s) },
            }),
            neden: tam
              ? "Sağ tabloya ait koşul NULL satırları eler; LEFT JOIN bu durumda INNER JOIN ile aynı sonucu verir."
              : "OR … IS NULL, eşi hiç olmayanları geri getirir. Eşi olup koşula uymayanlar ise yine görünmez.",
          };
        },
      ),
      bSonuc(
        "Sıfırları da gösteren rapor",
        "Eşi olmayan kaydın sayısı 0 olmalı.",
        (r) => {
          const b = pick(
            r,
            BAGLAR.filter((x) => say(JA(x, "LEFT")) !== say(JA(x, "INNER"))),
          );
          const g = `${b.at}.${b.as}`;
          const y = (tur: Tur, f: string) =>
            JA(b, tur, { sec: [o(g, b.a.ad), o(f, "Adet")], grup: [g] });
          const f = `COUNT(${b.ct}.${b.c.sutunlar[0]?.ad})`;
          return {
            dogru: y("LEFT", f),
            yanlis: [
              [y("LEFT", "COUNT(*)"), "Eşi olmayan kayıt 1 görünür."],
              [y("INNER", f), "Eşi olmayan kayıt listede hiç yer almaz."],
              [
                J(b, "LEFT", { sec: [o(g, b.a.ad), o(f, "Adet")], grup: [g] }),
                "Korunan tablo yanlış; soldaki tablo korunur.",
              ],
            ],
          };
        },
      ),
      bHavuz("Kaybolan satırlar", "Hangi adımda elendiler?", [
        {
          soru: "Bütün kategoriler görünmeliydi, ama Kırtasiye listede yok. Neden?",
          kod: [
            "SELECT k.Ad, u.Ad AS Urun",
            "FROM Kategori AS k",
            "LEFT JOIN Urun AS u ON k.KategoriId = u.KategoriId",
            "WHERE u.Stok > 0;",
          ],
          tablolar: [Kategori, Urun],
          dogru: "Kırtasiye’de u.Stok NULL; WHERE koşulu onu eliyor.",
          yanlis: {
            "LEFT JOIN ürünsüz kategoriyi almaz.":
              "Alır; satır sonradan eleniyor.",
            "Kategori sağda olmalı.":
              "Korunan tablo solda olmalı; doğru yerde.",
          },
          neden: "Koşul ON’a taşınırsa kategori kalır: ON … AND u.Stok > 0.",
        },
        {
          soru: "Koşul ON’a taşınınca ne değişir?",
          kod: [
            "SELECT k.Ad, u.Ad AS Urun",
            "FROM Kategori AS k",
            "LEFT JOIN Urun AS u ON k.KategoriId = u.KategoriId AND u.Fiyat > 50;",
          ],
          tablolar: [Kategori, Urun],
          dogru:
            "Bütün kategoriler kalır; 50 liradan pahalı ürünü olmayanın yanında NULL yazar.",
          yanlis: {
            "Yalnız pahalı ürünü olan kategoriler kalır.":
              "Bu, koşul WHERE’deyken olur.",
            "Ucuz ürünler de listelenir.": "Ucuz ürünler artık eşleşmez.",
          },
          neden: "ON eşleşmeyi belirler, soldaki satırı elemez.",
        },
        {
          soru: "Siparişi olmayan müşterileri WHERE s.Tarih IS NULL ile aramak ne zaman yanıltır?",
          dogru:
            "Tarih sütunu NULL kabul ediyorsa; tarihi girilmemiş sipariş de eşsiz sanılır.",
          yanlis: {
            "Her zaman; IS NULL dış birleştirmede çalışmaz.": "Çalışır.",
            "Hiçbir zaman.": "NULL’un iki farklı nedeni olabilir.",
          },
          neden:
            "Birincil anahtar hiç NULL olamadığı için s.SiparisId güvenlidir.",
        },
      ]),
    ],
    sources: [
      ms("t-sql/queries/from-transact-sql", "FROM", "LEFT OUTER JOIN"),
      ms(
        "relational-databases/performance/joins",
        "Joins",
        "Null values and joins",
      ),
    ],
  }),
  ders({
    mod: "T06",
    ad: "diger-birlestirmeler",
    why: "Bazen sağ tabloyu, bazen iki tabloyu birden korumak, bazen de her olasılığı yan yana görmek istersin. Bunlar için RIGHT, FULL ve CROSS JOIN vardır.",
    use: "İki listeyi karşılaştırma, eksik kayıt denetimi ve olası bütün eşleşmeleri üretme.",
    terms: [
      ["RIGHT JOIN", "right outer join", "Sağ tablonun her satırını korur."],
      [
        "FULL JOIN",
        "full outer join",
        "İki tablonun da eşi olmayan satırlarını korur.",
      ],
      [
        "CROSS JOIN",
        "cross join",
        "Soldaki her satırı sağdaki her satırla eşler; ON yazılmaz.",
      ],
    ],
    intro: [
      {
        h: "FULL JOIN iki tarafı da korur",
        p: [
          "Kategorisi olmayan ürün ile ürünü olmayan kategori aynı sonuçta görünür. Eksik tarafta NULL yazar.",
        ],
        b: J(U, "FULL"),
      },
      {
        h: "CROSS JOIN bütün çiftleri üretir",
        p: [
          "Satır sayıları çarpılır: 3 departman ile 3 proje 9 satır verir. Eşleşme koşulu yoktur.",
        ],
        b: S({
          t: Departman,
          takma: "d",
          birlesim: [{ tur: "CROSS", tablo: Proje, ad: "p" }],
          sec: [o("d.Ad", "Departman"), o("p.Ad", "Proje")],
        }),
      },
    ],
    sahne: J(BAGLAR[5] as Bag, "FULL"),
    details: [
      {
        h: "RIGHT JOIN yerine LEFT JOIN",
        p: [
          "A RIGHT JOIN B ile B LEFT JOIN A aynı satırları verir. Çoğu ekip okumayı kolaylaştırmak için korunacak tabloyu hep sola yazar.",
        ],
        b: J(BAGLAR[5] as Bag, "RIGHT"),
      },
      {
        h: "Yalnız farkları görmek",
        p: [
          "FULL JOIN’den sonra iki taraftan birinin anahtarı NULL olanları süzersen yalnız eşi olmayan kayıtlar kalır.",
        ],
        b: J(U, "FULL", {
          kosul: { t: "veya", a: bos("u.UrunId"), b: bos("k.KategoriId") },
        }),
      },
      {
        h: "CROSS JOIN hızla büyür",
        p: [
          "1.000 satırlık iki tablo 1.000.000 satır üretir. ON koşulu unutulmuş bir birleştirme de aynı etkiyi yapar.",
        ],
      },
    ],
    realWorld: [
      "Muhasebe, banka hareketleri ile fatura listesini FULL JOIN ile karşılaştırıp eşi olmayanları inceler.",
      "Vardiya planında her gün ile her çalışan CROSS JOIN ile eşlenir.",
    ],
    mistakes: [
      [
        "CROSS JOIN’e ON yazmak",
        "Diğer birleştirmelerde ON zorunludur.",
        "CROSS JOIN’de koşul yoktur; koşul gerekiyorsa INNER JOIN kullan.",
      ],
      [
        "RIGHT JOIN’de soldaki tablonun korunduğunu sanmak",
        "FROM’daki tablo ana tablo gibi görünür.",
        "Adı söyler: RIGHT sağdakini korur.",
      ],
    ],
    kolay: [
      bAdet("CROSS JOIN satır sayısı", "Satır sayılarını çarp.", (r) => {
        const [a, b] = pick(r, [
          [Departman, Proje],
          [Kategori, Tedarikci],
          [Bolum, Ders],
          [Uye, Kitap],
          [Departman, Bolum],
          [Tedarikci, Urun],
        ]) as [Tablo, Tablo];
        return {
          q: S({
            t: a,
            takma: "a",
            birlesim: [{ tur: "CROSS", tablo: b, ad: "b" }],
            sec: [
              o(`a.${a.sutunlar[1]?.ad}`, a.ad),
              o(`b.${b.sutunlar[1]?.ad}`, b.ad),
            ],
          }),
          tuzak: [
            [
              a.satirlar.length + b.satirlar.length,
              "Sayılar toplanmaz, çarpılır.",
            ],
          ],
        };
      }),
      siniflaSor(
        "Hangi satırlar korunur?",
        "Her durum için birleştirmeyi seç.",
        "Eşi olmayan satır hangi tarafta kalmalı?",
        () => ({
          siniflar: ["LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "CROSS JOIN"],
          durumlar: [
            [
              "FROM’dan sonraki tablonun bütün satırları kalsın",
              "LEFT JOIN",
              "O tablo soldadır.",
            ],
            [
              "JOIN’den sonraki tablonun bütün satırları kalsın",
              "RIGHT JOIN",
              "O tablo sağdadır.",
            ],
            [
              "İki listede de eşi olmayanlar görünsün",
              "FULL JOIN",
              "İki taraf da korunur.",
            ],
            [
              "Her beden ile her renk eşlensin",
              "CROSS JOIN",
              "Bütün çiftler isteniyor.",
            ],
            [
              "Eski ve yeni listenin farkları bulunsun",
              "FULL JOIN",
              "Fark iki tarafta da olabilir.",
            ],
            [
              "Her takım her takımla eşlensin",
              "CROSS JOIN",
              "Bütün çiftler üretilir.",
            ],
          ],
        }),
      ),
      bSonuc(
        "Birleştirme türünü bul",
        "NULL hangi sütunlarda görünüyor?",
        (r) => {
          const b = pick(r, [
            BAGLAR[0],
            BAGLAR[5],
            BAGLAR[6],
            BAGLAR[4],
          ] as Bag[]);
          const T4: Tur[] = ["INNER", "LEFT", "RIGHT", "FULL"];
          const d = pick(r, T4);
          const NE: Record<string, string> = {
            INNER: "INNER JOIN eşi olmayan hiçbir satırı vermez.",
            LEFT: "LEFT JOIN yalnız soldakileri korur.",
            RIGHT: "RIGHT JOIN yalnız sağdakileri korur.",
            FULL: "FULL JOIN iki taraftaki eşsizleri de verir.",
          };
          return {
            dogru: J(b, d),
            yanlis: T4.filter((x) => x !== d).map((x) => [
              J(b, x),
              NE[x] as string,
            ]),
          };
        },
      ),
    ],
    orta: [
      bAdet(
        "FULL ve RIGHT JOIN",
        "Eşleşenleri, sonra korunan eşsizleri say.",
        (r) => {
          const b = sec(r);
          const tur = pick(r, ["FULL", "RIGHT"] as const);
          return {
            q: J(b, tur),
            tuzak: [[say(J(b, "INNER")), "Eşi olmayan satırları eklemedin."]],
          };
        },
      ),
      bIki("Yönü çevir", "Hangi tablo korunuyor?", (r) => {
        const b = sec(r);
        const [a, c] = pick(r, [
          ["RIGHT", "LEFT"],
          ["LEFT", "LEFT"],
          ["FULL", "LEFT"],
        ]) as [Tur, Tur];
        const s = [o(`${b.ct}.${b.cs}`, b.c.ad), o(`${b.at}.${b.as}`, b.a.ad)];
        return {
          a: J(b, a, { sec: s }),
          b: JA(b, c, { sec: s }),
          neden:
            "A RIGHT JOIN B, B LEFT JOIN A ile aynıdır. Diğer çiftlerde korunan tablolar farklıdır; eşsiz satır yoksa sonuç yine aynı çıkar.",
        };
      }),
      bBosluk("Türü yaz", "Hangi tablonun eşsiz satırları kalmalı?", (r) => {
        const b = pick(r, [BAGLAR[0], BAGLAR[5], BAGLAR[6]] as Bag[]);
        const [tur, istek] = pick(r, [
          [
            "RIGHT",
            `Bütün ${b.a.ad} kayıtları kalsın; karşılığı olmayan ${b.c.ad} kayıtları görünmesin.`,
          ],
          ["FULL", "İki tabloda da eşi olmayan kayıtlar görünsün."],
          [
            "LEFT",
            `Bütün ${b.c.ad} kayıtları kalsın; karşılığı olmayan ${b.a.ad} kayıtları görünmesin.`,
          ],
        ] as [Tur, string][]);
        return {
          q: J(b, tur),
          bosluk: [[`${tur} JOIN`, `${tur} OUTER JOIN`]],
          istek,
          neden: `${tur} JOIN istenen tarafı korur.`,
          tuzak: [
            [
              0,
              ["INNER JOIN", "JOIN"],
              "INNER JOIN eşsiz satırların hiçbirini korumaz.",
            ],
          ],
        };
      }),
    ],
    zor: [
      bAdet(
        "Yalnız eşsizler",
        "FULL JOIN sonucundan eşleşenleri çıkar.",
        (r) => {
          const b = sec(r);
          return {
            q: J(b, "FULL", {
              kosul: {
                t: "veya",
                a: bos(`${b.ct}.${b.c.sutunlar[0]?.ad}`),
                b: bos(`${b.at}.${b.a.sutunlar[0]?.ad}`),
              },
            }),
            tuzak: [
              [say(J(b, "FULL")), "Bu, süzmeden önceki satır sayısıdır."],
            ],
          };
        },
      ),
      bHucre(
        "Çiftleri say",
        "CROSS JOIN’den sonra WHERE hangi çiftleri bırakır?",
        (r) => {
          const n = int(r, 101, 105);
          return {
            q: S({
              t: Siparis,
              takma: "s",
              birlesim: [
                {
                  tur: "CROSS",
                  tablo: pick(r, [Kategori, Tedarikci, Departman]),
                  ad: "k",
                },
              ],
              sec: [o("COUNT(*)", "Cift")],
              kosul: kk("s.SiparisId", pick(r, [">", "<="]), n),
            }),
          };
        },
      ),
      bHavuz("Doğru aracı seç", "Eşsiz satırlar nerede olabilir?", [
        {
          soru: "Depo sayımı ile sistemdeki stok listesi karşılaştırılacak. İki yönde de eksik olabilir. Hangisi uygundur?",
          dogru: "FULL JOIN; sonra iki taraftan biri NULL olanlar süzülür.",
          yanlis: {
            "INNER JOIN; ortak ürünler yeter.": "Eksik olanlar hiç görünmez.",
            "CROSS JOIN; bütün ürünler görünür.":
              "Her ürün diğer hepsiyle eşlenir; fark bulunamaz.",
          },
          neden: "Eksik ürün listelerden herhangi birinde olabilir.",
        },
        {
          soru: "Altı satır beklenen birleştirme 48 satır verdi. İlk neyi denetlersin?",
          dogru: "ON koşulunun eksik ya da yanlış olup olmadığını.",
          yanlis: {
            "ORDER BY yazılıp yazılmadığını.":
              "Sıralama satır sayısını değiştirmez.",
            "Sütunların türünü.": "Tür uyuşmasaydı hata beklenirdi.",
          },
          neden: "6 × 8 = 48; her satır her satırla eşlenmiş olabilir.",
        },
        {
          soru: "Bütün aylar raporda görünsün, satışı olmayan ayda 0 yazsın. Nereden başlarsın?",
          dogru:
            "Ayların listesini sola koyup satışları LEFT JOIN ile eklerim.",
          yanlis: {
            "Satışlar tablosunu gruplamak yeter.":
              "Satışı olmayan ay o tabloda hiç yoktur.",
            "Satışları kendisiyle CROSS JOIN yaparım.":
              "Olmayan ay bu yolla da oluşmaz.",
          },
          neden: "Olmayan veri ancak onu içeren başka bir listeden gelebilir.",
        },
      ]),
    ],
    sources: [
      ms(
        "t-sql/queries/from-transact-sql",
        "FROM",
        "RIGHT, FULL ve CROSS JOIN",
      ),
      ms("relational-databases/performance/joins", "Joins", "Join türleri"),
    ],
  }),
  ders({
    mod: "T06",
    ad: "self-join",
    why: "Çalışanın yöneticisi de aynı Calisan tablosundadır. İkisinin adını yan yana yazmak için tabloyu kendisiyle birleştirirsin.",
    use: "Yönetici zinciri, üst kategori ve aynı tabloda karşılaştırma.",
    terms: [
      [
        "Kendiyle birleştirme",
        "self join",
        "Bir tablonun kendisinin ikinci bir kopyasıyla birleştirilmesi.",
      ],
      ["Hiyerarşi", "hierarchy", "Kayıtların üst-alt ilişkisi."],
      [
        "Kendine başvuran anahtar",
        "self-referencing foreign key",
        "Aynı tablonun birincil anahtarını gösteren yabancı anahtar.",
      ],
    ],
    intro: [
      {
        h: "Aynı tabloya iki ad ver",
        p: [
          "c çalışanı, y yöneticiyi temsil eder. Tablo tektir; takma adlar onu iki ayrı tablo gibi kullanmanı sağlar.",
        ],
        b: S({
          t: Calisan,
          takma: "c",
          birlesim: [
            {
              tur: "INNER",
              tablo: Calisan,
              ad: "y",
              sol: "c.YoneticiId",
              sag: "y.CalisanId",
            },
          ],
          sec: [o("c.AdSoyad", "Calisan"), o("y.AdSoyad", "Yonetici")],
        }),
      },
      {
        h: "En üsttekini kaybetme",
        p: [
          "Yöneticisi olmayan kişi INNER JOIN’de düşer. LEFT JOIN onu yöneticisi NULL olarak gösterir.",
        ],
      },
    ],
    sahne: S({
      t: Calisan,
      takma: "c",
      birlesim: [
        {
          tur: "LEFT",
          tablo: Calisan,
          ad: "y",
          sol: "c.YoneticiId",
          sag: "y.CalisanId",
        },
      ],
      sec: [o("c.AdSoyad", "Calisan"), o("y.AdSoyad", "Yonetici")],
    }),
    details: [
      {
        h: "Aynı tabloda karşılaştırma",
        p: [
          "Aynı fiyatlı ürün çiftlerini bulmak için tabloyu Fiyat üzerinden kendisiyle eşleyebilirsin. a.UrunId < b.UrunId koşulu, ürünün kendisiyle eşleşmesini ve her çiftin iki kez yazılmasını önler.",
        ],
        b: S({
          t: Urun,
          takma: "a",
          birlesim: [
            {
              tur: "INNER",
              tablo: Urun,
              ad: "b",
              sol: "a.Fiyat",
              sag: "b.Fiyat",
            },
          ],
          sec: [o("a.Ad", "Urun1"), o("b.Ad", "Urun2")],
          kosul: {
            t: "ham",
            metin: "a.UrunId < b.UrunId",
            f: (al) => Number(al("a.UrunId")) < Number(al("b.UrunId")),
            acik: (al) => `${al("a.UrunId")} < ${al("b.UrunId")}`,
          },
        }),
      },
      {
        h: "Bir basamak yukarı",
        p: [
          "Her birleştirme yalnız bir basamak çıkar. Yöneticinin yöneticisi için üçüncü bir kopya gerekir. Basamak sayısı belli değilse özyinelemeli CTE kullanılır.",
        ],
      },
    ],
    realWorld: [
      "Şirket telefon rehberinde kişinin yanında yöneticisinin adı yazar.",
      "Haber sitesinde alt kategori, üst kategorisiyle birlikte gösterilir.",
    ],
    mistakes: [
      [
        "Takma ad vermeden FROM Calisan JOIN Calisan yazmak",
        "Aynı tablo olduğu için gerek yok sanılır.",
        "SQL Server iki kopyayı ayıramaz ve hata verir. İkisine de ad ver.",
      ],
      [
        "ON c.CalisanId = y.YoneticiId yazıp y’yi yönetici sanmak",
        "İki sütun da doğru görünür.",
        "Bu yazımda y, c’nin altındaki kişidir. c.YoneticiId = y.CalisanId yaz.",
      ],
    ],
    kolay: [
      bAdet(
        "Kaç kişi listelenir?",
        "YoneticiId sütunundaki NULL’a bak.",
        (r) => {
          const tur = pick(r, ["INNER", "LEFT"] as const);
          const n = int(r, 1, 5);
          return {
            q: KENDI(tur, {
              kosul: kk("c.CalisanId", pick(r, [">=", "<="]), n),
            }),
          };
        },
      ),
      bSatirlar(
        "Yöneticiye bağlı olanlar",
        "Yöneticinin numarasını YoneticiId sütununda ara.",
        (r) => {
          const y = pick(r, [1, 2, 3]);
          const ad = Calisan.satirlar.find((x) => x[0] === y)?.[1] ?? null;
          return {
            soru: "Sorgu hangi çalışanları verir?",
            kod: genis(
              KENDI("INNER", {
                sec: [o("c.AdSoyad", "Calisan")],
                kosul: kk("y.AdSoyad", "=", ad),
              }),
            ).sql,
            tablo: Calisan,
            pk: "c.CalisanId",
            cevap: Calisan.satirlar.flatMap((x, i) => (x[6] === y ? [i] : [])),
            neden: [
              `${ad} kişisinin numarası ${y}. YoneticiId değeri ${y} olan satırlar döner.`,
            ],
          };
        },
      ),
      bBosluk("Eşlemeyi yaz", "c çalışan, y yöneticidir.", (r) => {
        const tur = pick(r, ["INNER", "LEFT"] as const);
        const ters = pick(r, [true, false]);
        return ters
          ? {
              q: KENDI(tur),
              bosluk: [
                ["c.YoneticiId = y.CalisanId", "y.CalisanId = c.YoneticiId"],
              ],
              istek: "Her çalışanı yöneticisiyle eşle.",
              neden:
                "Çalışanın YoneticiId değeri, yöneticinin CalisanId değeridir.",
              tuzak: [
                [
                  0,
                  ["c.CalisanId = y.YoneticiId", "y.YoneticiId = c.CalisanId"],
                  "Bu yazımda y, c’nin altındaki kişi olur.",
                ],
              ],
            }
          : {
              q: KENDI(tur),
              bosluk: [["Calisan AS y", "Calisan y"]],
              istek:
                "Yöneticinin adını almak için birleştirilecek tabloyu ve takma adını yaz.",
              neden:
                "Yönetici de Calisan tablosundadır; ikinci kopyaya y adı verilir.",
              tuzak: [
                [
                  0,
                  ["Yonetici AS y"],
                  "Veritabanında Yonetici diye bir tablo yok.",
                ],
              ],
            };
      }),
    ],
    orta: [
      bHucre(
        "Ekibi say",
        "Yöneticinin numarasını taşıyan satırları say.",
        (r) => {
          const f = pick(r, [
            "COUNT(*)",
            "MAX(c.Maas)",
            "MIN(c.Maas)",
            "SUM(c.Maas)",
          ]);
          return {
            q: KENDI("INNER", {
              sec: [o(f, "Sonuc")],
              kosul: kk("y.CalisanId", "=", pick(r, [1, 2, 3])),
            }),
          };
        },
      ),
      bSonuc(
        "Yönetici listesi",
        "Sonuçta en üstteki kişi var mı, sütunların yeri doğru mu?",
        (r) => {
          const s = [o("c.AdSoyad", "Calisan"), o("y.AdSoyad", "Yonetici")];
          const d = pick(r, ["INNER", "LEFT"] as const);
          const n = pick(r, [45000, 50000, 60000]);
          const k = kk("c.Maas", ">", n);
          return {
            dogru: KENDI(d, { sec: s, kosul: k }),
            yanlis: [
              [
                KENDI(d === "INNER" ? "LEFT" : "INNER", { sec: s, kosul: k }),
                "Yöneticisi olmayan kişinin satırına bak.",
              ],
              [
                KENDI(d, {
                  sec: [o("y.AdSoyad", "Calisan"), o("c.AdSoyad", "Yonetici")],
                  kosul: k,
                }),
                "Çalışan ile yönetici yer değiştirmiş.",
              ],
              [KENDI(d, { sec: s }), "Maaş koşulu uygulanmamış."],
            ],
          };
        },
      ),
      bHavuz("İkinci kopya ne anlatır?", "Koşulu bir kişi için elle dene.", [
        {
          soru: "ON c.CalisanId = y.YoneticiId yazılırsa y kimdir?",
          kod: [
            "SELECT c.AdSoyad, y.AdSoyad",
            "FROM Calisan AS c",
            "INNER JOIN Calisan AS y ON c.CalisanId = y.YoneticiId;",
          ],
          tablolar: [Calisan],
          dogru: "c’ye bağlı çalışan",
          yanlis: {
            "c’nin yöneticisi":
              "Bunun için c.YoneticiId = y.CalisanId gerekir.",
            "c ile aynı kişi": "Kişi kendi yöneticisi değildir.",
          },
          neden:
            "y satırının YoneticiId değeri c’nin numarasıdır; yani c, y’nin yöneticisidir.",
        },
        {
          soru: "Bütün çalışanları, yöneticisi olmayanlar dahil, listelemek için ne gerekir?",
          dogru: "LEFT JOIN",
          yanlis: {
            "INNER JOIN": "Yöneticisi NULL olan kişi düşer.",
            "CROSS JOIN": "Herkes herkesle eşlenir.",
          },
          neden: "Çalışan solda durur ve korunur.",
        },
        {
          soru: "Aynı fiyatlı ürün çiftleri aranırken a.UrunId < b.UrunId neden eklenir?",
          dogru:
            "Ürünün kendisiyle eşleşmesini ve çiftin iki kez yazılmasını önlemek için.",
          yanlis: {
            "Ucuz ürünü sola almak için.":
              "Karşılaştırılan fiyat değil, numaradır.",
            "NULL fiyatları elemek için.": "NULL’lar zaten eşleşmez.",
          },
          neden:
            "Koşul olmazsa Pirinç–Pirinç ve iki yönde Pirinç–Çamaşır suyu çiftleri gelir.",
        },
      ]),
    ],
    zor: [
      bAdet(
        "Çiftleri bul",
        "Önce eşit değerleri grupla, sonra farklı çiftleri say.",
        (r) => {
          const [t, s, k] = pick(r, [
            [Urun, "Fiyat", "UrunId"],
            [Calisan, "Maas", "CalisanId"],
            [Ogrenci, "Sinif", "OgrenciNo"],
            [Ogrenci, "Sehir", "OgrenciNo"],
            [Ogrenci, "Ad", "OgrenciNo"],
            [Kitap, "Yil", "KitapId"],
            [Kitap, "Yazar", "KitapId"],
            [Musteri, "Sehir", "MusteriId"],
          ] as [Tablo, string, string][]);
          const op = pick(r, ["<", "<>"] as const);
          const y = (al: (x: string) => unknown) =>
            [Number(al(`a.${k}`)), Number(al(`b.${k}`))] as [number, number];
          return {
            q: S({
              t,
              takma: "a",
              birlesim: [
                {
                  tur: "INNER",
                  tablo: t,
                  ad: "b",
                  sol: `a.${s}`,
                  sag: `b.${s}`,
                },
              ],
              sec: [o(`a.${k}`, "Birinci"), o(`b.${k}`, "Ikinci")],
              kosul: {
                t: "ham",
                metin: `a.${k} ${op} b.${k}`,
                f: (al) =>
                  op === "<" ? y(al)[0] < y(al)[1] : y(al)[0] !== y(al)[1],
                acik: (al) => y(al).join(` ${op} `),
              },
            }),
            tuzak:
              op === "<>"
                ? []
                : [
                    [
                      t.satirlar.length,
                      "Satırın kendisiyle eşleşmesi sayılmaz.",
                    ],
                  ],
          };
        },
      ),
      bIki(
        "Kim korunuyor?",
        "En üstteki kişiyi ve kimsenin yöneticisi olmayanları düşün.",
        (r) => {
          const s = [o("c.AdSoyad", "Calisan"), o("y.AdSoyad", "Yonetici")];
          const [a, b] = pick(r, [
            ["INNER", "LEFT"],
            ["LEFT", "RIGHT"],
            ["INNER", "RIGHT"],
            ["LEFT", "FULL"],
          ]) as [Tur, Tur];
          const n = pick(r, [undefined, 2, 3]);
          const k = n ? kk("c.CalisanId", ">=", n) : undefined;
          return {
            a: KENDI(a, { sec: s, kosul: k }),
            b: KENDI(b, { sec: s, kosul: k }),
            neden:
              "LEFT yöneticisi olmayan çalışanı, RIGHT kimseyi yönetmeyen kişileri, FULL ikisini de ekler. c tarafına yazılan WHERE koşulu, c’si NULL olan satırları eler.",
          };
        },
      ),
      bHucre(
        "Maaş farkı",
        "Çalışanın ve yöneticisinin maaşını bul, sonra çıkar.",
        (r) => {
          const f = HESAP("y.Maas", "-", "c.Maas", "decimal(10,2)");
          return {
            q: S({
              t: Calisan,
              takma: "c",
              birlesim: [
                {
                  tur: "INNER",
                  tablo: Calisan,
                  ad: "y",
                  sol: "c.YoneticiId",
                  sag: "y.CalisanId",
                },
              ],
              sec: [{ h: f, ad: "Fark" }],
              kosul: kk("c.CalisanId", "=", int(r, 2, 6)),
            }),
            tuzak: [],
          };
        },
      ),
    ],
    sources: [
      ms("t-sql/queries/from-transact-sql", "FROM", "Tablo takma adları"),
      ms(
        "relational-databases/performance/joins",
        "Joins",
        "Join fundamentals",
      ),
    ],
  }),
  ders({
    mod: "T06",
    ad: "coklu-birlestirme",
    why: "“Ayla Demir hangi ürünleri aldı?” sorusunun cevabı dört tabloya dağılmıştır: müşteri, sipariş, sipariş detayı ve ürün. Tabloları anahtarları izleyerek zincir gibi bağlarsın.",
    use: "Fatura, transkript, ödünç listesi ve ayrıntılı satış raporu.",
    terms: [
      [
        "Çoka çok ilişki",
        "many-to-many",
        "Bir öğrencinin çok dersi, bir dersin çok öğrencisi olması.",
      ],
      [
        "Ara tablo",
        "junction table",
        "Çoka çok ilişkiyi iki yabancı anahtarla tutan tablo.",
      ],
      [
        "Birleştirme zinciri",
        "join chain",
        "Her adımda sonuca bir tablo daha eklenmesi.",
      ],
    ],
    intro: [
      {
        h: "Her JOIN bir tablo ekler",
        p: [
          "İkinci JOIN, ilk birleştirmenin sonucuna uygulanır. DersKaydi ara tablodur: bir yanda öğrenciyi, diğer yanda dersi gösterir.",
        ],
        b: NOT_({ kosul: kk("o.OgrenciNo", "<=", 103) }),
      },
      {
        h: "Bağlantıyı şemadan izle",
        p: [
          "Birleştirmek istediğin iki tablonun ortak sütunu yoksa aralarındaki tabloyu bul. Ogrenci ile Ders doğrudan bağlı değildir; yol DersKaydi’ndan geçer.",
        ],
      },
    ],
    sahne: SATIS({
      sec: [
        o("s.SiparisId", "Siparis"),
        o("u.Ad", "Urun"),
        o("d.Adet", "Adet"),
      ],
      kosul: kk("s.SiparisId", "<=", 102),
    }),
    details: [
      {
        h: "Türlerin karışması",
        p: [
          "LEFT JOIN ile koruduğun satırı, sonradan yazdığın INNER JOIN düşürebilir. Zincirde bir kez LEFT JOIN kullandıysan devamındaki bağlantıları da çoğunlukla LEFT JOIN yazman gerekir.",
        ],
      },
      {
        h: "Sıra sonucu değiştirir mi?",
        p: [
          "Yalnız INNER JOIN varsa tabloların yazılış sırası sonucu değiştirmez. Dış birleştirmelerde değiştirebilir.",
        ],
      },
      {
        h: "Toplamla bitir",
        p: [
          "Birleştirilen satırları gruplayarak müşteri bazında tutar bulabilirsin.",
        ],
        b: S({
          t: Musteri,
          takma: "m",
          birlesim: [
            {
              tur: "INNER",
              tablo: Siparis,
              ad: "s",
              sol: "m.MusteriId",
              sag: "s.MusteriId",
            },
            {
              tur: "INNER",
              tablo: SiparisDetay,
              ad: "d",
              sol: "s.SiparisId",
              sag: "d.SiparisId",
            },
          ],
          ek: [HESAP("d.Adet", "*", "d.BirimFiyat", "decimal(10,2)")],
          sec: [
            "m.MusteriId",
            "m.AdSoyad",
            o("SUM(d.Adet * d.BirimFiyat)", "Tutar"),
          ],
          grup: ["m.MusteriId", "m.AdSoyad"],
          sirala: [{ sutun: "Tutar", azalan: true }],
        }),
      },
    ],
    realWorld: [
      "Transkript; öğrenci, ders kaydı ve ders tablolarından oluşur.",
      "Kütüphane, kitabı kimin ne zaman aldığını üç tabloyu birleştirerek gösterir.",
    ],
    mistakes: [
      [
        "Müşterileri yalnız AdSoyad ile gruplamak",
        "Ad kişiyi belirler sanılır.",
        "İki farklı Ayla Demir var. MusteriId ile birlikte grupla.",
      ],
      [
        "Ara tabloyu atlayıp o.OgrenciNo = d.DersId yazmak",
        "İki tablo doğrudan bağlanabilir sanılır.",
        "Şemadaki yabancı anahtarları izle; yol DersKaydi’ndan geçer.",
      ],
    ],
    kolay: [
      bHavuz("Yolu bul", "Yabancı anahtarları izle.", [
        {
          soru: "Öğrenci adı ile ders adını yan yana yazmak için hangi tablolar gerekir?",
          dogru: "Ogrenci, DersKaydi, Ders",
          yanlis: {
            "Ogrenci, Ders": "İki tablo arasında doğrudan anahtar yok.",
            "Ogrenci, Bolum, Ders": "Bolum, dersle öğrenciyi bağlamaz.",
          },
          neden: "DersKaydi iki yabancı anahtar taşır: OgrenciNo ve DersId.",
        },
        {
          soru: "Müşterinin aldığı ürünlerin adını bulmak için hangi yol doğrudur?",
          dogru: "Musteri → Siparis → SiparisDetay → Urun",
          yanlis: {
            "Musteri → Urun": "Aralarında ortak anahtar yok.",
            "Musteri → SiparisDetay → Urun":
              "SiparisDetay müşteriyi değil, siparişi gösterir.",
          },
          neden: "Her ok bir yabancı anahtara karşılık gelir.",
        },
        {
          soru: "Projede çalışanların departman adı isteniyor. Hangi yol doğrudur?",
          dogru: "Proje → ProjeCalisan → Calisan → Departman",
          yanlis: {
            "Proje → Departman": "Proje departmanı göstermez.",
            "Proje → Calisan → Departman":
              "Proje ile çalışan çoka çok ilişkilidir; ara tablo gerekir.",
          },
          neden: "ProjeCalisan ara tablodur.",
        },
        {
          soru: "Dersi veren görevlinin bölüm adı isteniyor. Hangi yol doğrudur?",
          dogru: "Ders → OgretimGorevlisi → Bolum",
          yanlis: {
            "Ders → Bolum": "Ders tablosunda BolumId yok.",
            "Ders → DersKaydi → Bolum": "DersKaydi bölümü göstermez.",
          },
          neden: "GorevliId ve BolumId izlenir.",
        },
      ]),
      bAdet(
        "Zincirin satır sayısı",
        "Ara tablonun her satırı bir sonuç satırıdır.",
        (r) => {
          const [q, n] = pick(r, [
            [
              NOT_({ kosul: kk("o.OgrenciNo", "<=", int(r, 101, 106)) }),
              DersKaydi.satirlar.length,
            ],
            [
              SATIS({ kosul: kk("s.SiparisId", ">=", int(r, 101, 106)) }),
              SiparisDetay.satirlar.length,
            ],
            [
              ODUNC({ kosul: kk("u.UyeId", "=", int(r, 1, 2)) }),
              Odunc.satirlar.length,
            ],
          ] as [Genis, number][]);
          return { q, tuzak: [[n, "WHERE koşulunu uygulamadın."]] };
        },
      ),
      bBosluk(
        "Zinciri tamamla",
        "Eksik bağlantıda iki tablonun ortak anahtarı yazılır.",
        (r) => {
          const [q, b, istek, tuzak] = pick(r, [
            [
              NOT_(),
              ["n.DersId = d.DersId", "d.DersId = n.DersId"],
              "Ders kaydını dersiyle eşle.",
              "o.OgrenciNo = d.DersId",
            ],
            [
              NOT_(),
              ["o.OgrenciNo = n.OgrenciNo", "n.OgrenciNo = o.OgrenciNo"],
              "Öğrenciyi ders kayıtlarıyla eşle.",
              "o.OgrenciNo = n.KayitId",
            ],
            [
              SATIS(),
              ["s.SiparisId = d.SiparisId", "d.SiparisId = s.SiparisId"],
              "Siparişi satırlarıyla eşle.",
              "s.SiparisId = d.DetayId",
            ],
            [
              SATIS(),
              ["d.UrunId = u.UrunId", "u.UrunId = d.UrunId"],
              "Sipariş satırını ürünüyle eşle.",
              "s.SiparisId = u.UrunId",
            ],
            [
              ODUNC(),
              ["o.KitapId = k.KitapId", "k.KitapId = o.KitapId"],
              "Ödünç kaydını kitabıyla eşle.",
              "o.OduncId = k.KitapId",
            ],
          ] as [Genis, [string, string], string, string][]);
          return {
            q,
            bosluk: [b],
            istek,
            neden: "Yabancı anahtar, gösterdiği birincil anahtara eşitlenir.",
            tuzak: [[0, [tuzak], "Bu iki numara aynı şeyi anlatmaz."]],
          };
        },
      ),
    ],
    orta: [
      bSonuc(
        "Doğru raporu seç",
        "Süzgeç hangi tablonun sütununa uygulanmış?",
        (r) => {
          const d = pick(r, Ders.satirlar.slice(0, 3))[1] as string;
          const n = pick(r, [50, 60, 70]);
          return {
            dogru: NOT_({
              kosul: {
                t: "ve",
                a: kk("d.Kod", "=", d),
                b: kk("n.Vize", ">=", n),
              },
            }),
            yanlis: [
              [
                NOT_({ kosul: kk("d.Kod", "=", d) }),
                "Not koşulu uygulanmamış.",
              ],
              [
                NOT_({ kosul: kk("n.Vize", ">=", n) }),
                "Bütün dersler geliyor.",
              ],
              [
                NOT_({
                  kosul: {
                    t: "ve",
                    a: kk("d.Kod", "=", d),
                    b: kk("n.Vize", "<", n),
                  },
                }),
                "Not koşulunun yönü ters.",
              ],
            ],
          };
        },
      ),
      bHucre("Zincirden toplam", "Siparişleri bul, satırlarını topla.", (r) => {
        const f = pick(r, ["SUM(d.Adet)", "COUNT(*)", "MAX(d.BirimFiyat)"]);
        return {
          q: SATIS({
            sec: [o(f, "Sonuc")],
            kosul: pick(r, [
              kk("s.MusteriId", "=", pick(r, [1, 2, 3, 5])),
              kk("s.Durum", "=", pick(r, ["Teslim edildi", "Hazırlanıyor"])),
              kk("u.KategoriId", "=", pick(r, [1, 2])),
            ]),
          }),
        };
      }),
      bIki(
        "Bir bağlantıyı LEFT yap",
        "Zincirin hangi halkasında eşsiz satır var?",
        (r) => {
          const y = (t1: Tur, t2: Tur) =>
            S({
              t: Musteri,
              takma: "m",
              birlesim: [
                {
                  tur: t1,
                  tablo: Siparis,
                  ad: "s",
                  sol: "m.MusteriId",
                  sag: "s.MusteriId",
                },
                {
                  tur: t2,
                  tablo: SiparisDetay,
                  ad: "d",
                  sol: "s.SiparisId",
                  sag: "d.SiparisId",
                },
              ],
              sec: ["m.MusteriId", "s.SiparisId", "d.UrunId"],
            });
          const [a, b, neden] = pick(r, [
            [
              y("INNER", "INNER"),
              y("LEFT", "LEFT"),
              "Siparişi olmayan müşteri yalnız iki LEFT JOIN ile korunur.",
            ],
            [
              y("INNER", "INNER"),
              y("LEFT", "INNER"),
              "Sonraki INNER JOIN, siparişi NULL olan müşteriyi düşürür; LEFT JOIN’in etkisi kalmaz.",
            ],
            [
              y("LEFT", "INNER"),
              y("LEFT", "LEFT"),
              "İkinci bağlantı INNER olduğunda siparişi olmayan müşteri düşer.",
            ],
          ] as [Genis, Genis, string][]);
          return { a, b, neden };
        },
      ),
    ],
    zor: [
      bAdet("Grupla ve say", "Aynı adlı kişileri numaralarıyla ayır.", (r) => {
        const g = pick(r, [
          ["m.AdSoyad"],
          ["m.MusteriId", "m.AdSoyad"],
          ["m.Sehir"],
        ]);
        return {
          q: S({
            t: Musteri,
            takma: "m",
            birlesim: [
              {
                tur: pick(r, ["INNER", "LEFT"] as const),
                tablo: Siparis,
                ad: "s",
                sol: "m.MusteriId",
                sag: "s.MusteriId",
              },
            ],
            sec: [...g, o("COUNT(s.SiparisId)", "Siparis")],
            grup: g,
          }),
        };
      }),
      bHavuz("Zincirdeki hata", "Hangi satırlar düştü ya da birleşti?", [
        {
          soru: "Rapor “Ayla Demir” için iki kişinin siparişini tek satırda topladı. Neden?",
          kod: [
            "SELECT m.AdSoyad, COUNT(*) AS Siparis",
            "FROM Musteri AS m",
            "INNER JOIN Siparis AS s ON m.MusteriId = s.MusteriId",
            "GROUP BY m.AdSoyad;",
          ],
          tablolar: [Musteri, Siparis],
          dogru: "Gruplama ada göre yapılmış; aynı adlı iki müşteri var.",
          yanlis: {
            "INNER JOIN satırları iki kez yazmış.":
              "Her sipariş bir kez eşleşiyor.",
            "COUNT(*) yerine COUNT(m.AdSoyad) gerekir.":
              "Sayı değişmez; sorun gruptur.",
          },
          neden: "GROUP BY m.MusteriId, m.AdSoyad yazılır.",
        },
        {
          soru: "Bütün müşteriler LEFT JOIN ile korunuyordu; Urun tablosu INNER JOIN ile eklenince siparişsizler kayboldu. Neden?",
          dogru: "Onlarda d.UrunId NULL; INNER JOIN eşleşme bulamadı.",
          yanlis: {
            "Bir sorguda iki farklı JOIN türü olamaz.":
              "Olabilir; sonuç adım adım belirlenir.",
            "Urun tablosu çok küçük.": "Tablo boyutu eşleşmeyi değiştirmez.",
          },
          neden: "Zincirin devamı da LEFT JOIN ile yazılmalıdır.",
        },
        {
          soru: "Müşterisi olmayan 105 numaralı kasa satışı, Musteri ile INNER JOIN yapılan ciro raporunda yok. Doğru çözüm hangisi?",
          tablolar: [Siparis],
          dogru:
            "Siparis tablosunu sola alıp Musteri’yi LEFT JOIN ile eklemek.",
          yanlis: {
            "Bu siparişi silmek.": "Gerçek bir satıştır.",
            "WHERE MusteriId IS NOT NULL eklemek.":
              "Sorunu daha da görünmez kılar.",
          },
          neden:
            "Ciro bütün siparişleri içermelidir; müşteri bilgisi isteğe bağlıdır.",
        },
      ]),
      bHucre(
        "Notları birleştir",
        "Dersin kredisi başka, notu başka tabloda.",
        (r) => ({
          q: NOT_({
            sec: [o("COUNT(*)", "Ders"), o("SUM(d.Kredi)", "Kredi")],
            kosul: pick(r, [
              kk("o.OgrenciNo", "=", pick(r, [101, 103, 105, 104])),
              kk("o.BolumId", "=", int(r, 1, 3)),
              kk("n.Vize", ">=", pick(r, [60, 70, 80])),
            ]),
          }),
          yer: [
            [0, 0],
            [0, 1],
          ],
        }),
      ),
    ],
    sources: [
      ms("t-sql/queries/from-transact-sql", "FROM", "Birden çok birleştirme"),
      ms(
        "relational-databases/performance/joins",
        "Joins",
        "Join fundamentals",
      ),
    ],
  }),
  ders({
    mod: "T06",
    ad: "cogalan-satir-hatasi",
    why: "Ciro raporu gerçeğin iki katını gösteriyor, ama sorgu hata vermiyor. Birleştirme satırları çoğaltmış ve toplam şişmiş olabilir. Bu hatayı satır sayısını izleyerek yakalarsın.",
    use: "Toplam içeren her rapor ve birden çok “çok” tarafı olan birleştirmeler.",
    terms: [
      [
        "Bire çok ilişki",
        "one-to-many",
        "Ana kaydın birden çok çocuk kaydı olması.",
      ],
      [
        "Satır çoğalması",
        "row multiplication, fan-out",
        "Birleştirmede bir satırın birden çok kez yazılması.",
      ],
      ["Tanecik", "grain", "Sonuçtaki bir satırın neyi temsil ettiği."],
    ],
    intro: [
      {
        h: "Bir satır, birden çok eş",
        p: [
          "101 numaralı siparişin iki satırı var. Siparis ile SiparisDetay birleşince sipariş iki kez yazılır. Bu yanlış değildir; artık her satır siparişi değil, sipariş satırını anlatır.",
        ],
        b: S({
          t: Siparis,
          takma: "s",
          birlesim: [
            {
              tur: "INNER",
              tablo: SiparisDetay,
              ad: "d",
              sol: "s.SiparisId",
              sag: "d.SiparisId",
            },
          ],
          sec: ["s.SiparisId", "s.Tarih", "d.DetayId", "d.Adet"],
          kosul: kk("s.SiparisId", "<=", 102),
        }),
      },
      {
        h: "Sayarken neyi saydığını bil",
        p: [
          "COUNT(*) burada satırları sayar. Sipariş sayısı için COUNT(DISTINCT s.SiparisId) yaz.",
        ],
        b: S({
          t: Siparis,
          takma: "s",
          birlesim: [
            {
              tur: "INNER",
              tablo: SiparisDetay,
              ad: "d",
              sol: "s.SiparisId",
              sag: "d.SiparisId",
            },
          ],
          sec: [
            o("COUNT(*)", "Satir"),
            o("COUNT(DISTINCT s.SiparisId)", "Siparis"),
          ],
        }),
      },
    ],
    sahne: CIFT({ kosul: kk("u.UrunId", "=", 1) }),
    details: [
      {
        h: "İki “çok” tarafı çarpışır",
        p: [
          "Ayranın 3 sipariş satırı ve 3 stok hareketi var. Aynı sorguda ikisini birleştirince 3 × 3 = 9 satır oluşur ve satılan adet üç kat görünür.",
        ],
        b: CIFT({
          sec: ["u.Ad", o("COUNT(*)", "Satir"), o("SUM(d.Adet)", "SismisAdet")],
          kosul: kk("u.UrunId", "=", 1),
          grup: ["u.Ad"],
        }),
      },
      {
        h: "Önce topla, sonra birleştir",
        p: [
          "Her tabloyu önce ürün bazında gruplarsan ürün başına tek satır kalır; birleştirme artık çoğaltmaz. Bunu alt sorgu ya da CTE ile yaparsın. Aşağıdaki WITH … AS (…) satırları, sorgunun ara sonucuna geçici bir ad verir; buna CTE denir ve sonraki modülde ayrıntılı işlenir.",
        ],
        kod: [
          "WITH Satis AS (",
          "    SELECT UrunId, SUM(Adet) AS Satilan",
          "    FROM SiparisDetay",
          "    GROUP BY UrunId",
          ")",
          "SELECT u.Ad, s.Satilan",
          "FROM Urun AS u",
          "INNER JOIN Satis AS s ON u.UrunId = s.UrunId;",
        ],
      },
      {
        h: "DISTINCT çare değildir",
        p: [
          "DISTINCT çoğalmayı gizler ama toplamları düzeltmez; gerçekten eşit olan iki kaydı da birleştirebilir. Önce çoğalmanın nedenini bul.",
        ],
      },
    ],
    realWorld: [
      "Kargo ücreti siparişte bir kez yazılıdır; detayla birleşince her satırda tekrarlanır ve toplamı şişer.",
      "Rapor yazmadan önce birleştirmeden önceki ve sonraki satır sayısı karşılaştırılır.",
    ],
    mistakes: [
      [
        "Şişen toplamı SUM(DISTINCT Adet) ile düzeltmek",
        "Yinelenenler gider sanılır.",
        "Aynı adette iki gerçek satış da teke iner. Önce topla, sonra birleştir.",
      ],
      [
        "Satır sayısına hiç bakmamak",
        "Sorgu hatasız çalışınca doğru sanılır.",
        "Her JOIN’den sonra satır sayısını tahminiyle karşılaştır.",
      ],
    ],
    kolay: [
      bAdet("Kaç kez yazılır?", "Seçilen ana kaydın kaç çocuğu var?", (r) => {
        const b = sec(r);
        return {
          q: JA(b, "INNER", {
            sec: [o(`${b.at}.${b.as}`, b.a.ad)],
            kosul: kk(
              `${b.at}.${b.a.sutunlar[0]?.ad}`,
              pick(r, ["=", "<="]),
              pick(r, b.a.satirlar)[0] ?? null,
            ),
          }),
        };
      }),
      bHucre("Satır mı, kayıt mı?", "Yinelenen ana kaydı bir kez say.", (r) => {
        const b = sec(r);
        const pk = `${b.at}.${b.a.sutunlar[0]?.ad}`;
        const fi = b.c.sutunlar.findIndex((x) => x.ad === b.fk);
        const v =
          pick(
            r,
            b.c.satirlar.filter((x) => x[fi] !== null),
          )[fi] ?? null;
        return {
          q: JA(b, "INNER", {
            sec: [o("COUNT(*)", "Satir"), o(`COUNT(DISTINCT ${pk})`, b.a.ad)],
            kosul: kk(pk, pick(r, [">=", "<="]), v),
          }),
          yer: [
            [0, 0],
            [0, 1],
          ],
        };
      }),
      siniflaSor(
        "Satır çoğalır mı?",
        "Sol tablodaki satır birden çok kez yazılabilir mi?",
        "Sağdaki tabloda aynı anahtar değeri birden çok kez bulunabilir mi?",
        () => ({
          siniflar: ["Çoğalabilir", "Çoğalmaz"],
          durumlar: [
            [
              "Urun solda, Kategori sağda (KategoriId)",
              "Çoğalmaz",
              "Her ürünün en çok bir kategorisi var.",
            ],
            [
              "Kategori solda, Urun sağda (KategoriId)",
              "Çoğalabilir",
              "Kategorinin çok ürünü olabilir.",
            ],
            [
              "Musteri solda, Siparis sağda (MusteriId)",
              "Çoğalabilir",
              "Müşterinin çok siparişi olabilir.",
            ],
            [
              "Siparis solda, Musteri sağda (MusteriId)",
              "Çoğalmaz",
              "Siparişin en çok bir müşterisi var.",
            ],
            [
              "Ders solda, DersKaydi sağda (DersId)",
              "Çoğalabilir",
              "Derse çok öğrenci kaydolur.",
            ],
            [
              "DersKaydi solda, Ders sağda (DersId)",
              "Çoğalmaz",
              "Kayıt tek dersi gösterir.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bHavuz("Şişen raporu açıkla", "Her satırın neyi temsil ettiğini söyle.", [
        {
          soru: "Altı sipariş varken bu sorgu 10 veriyor. Neden?",
          kod: [
            "SELECT COUNT(*) AS SiparisSayisi",
            "FROM Siparis AS s",
            "INNER JOIN SiparisDetay AS d ON s.SiparisId = d.SiparisId;",
          ],
          tablolar: [Siparis, SiparisDetay],
          dogru:
            "Birleştirmeden sonra her satır bir sipariş satırıdır; sipariş değil.",
          yanlis: {
            "INNER JOIN eksik siparişleri ekler.":
              "INNER JOIN satır eklemez, eşleşenleri yazar.",
            "COUNT(*) NULL’ları da sayar.": "Burada NULL satır yok.",
          },
          neden: "COUNT(DISTINCT s.SiparisId) 6 verir.",
        },
        {
          soru: "Siparişte bir kez yazılan 30 liralık kargo, üç satırlı siparişte raporda kaç lira görünür?",
          kod: [
            "SELECT SUM(s.Kargo) AS Kargo",
            "FROM Siparis AS s",
            "INNER JOIN SiparisDetay AS d ON s.SiparisId = d.SiparisId;",
          ],
          dogru: "90",
          yanlis: {
            "30": "Sipariş satırı üç kez yazıldı; kargo da üç kez toplandı.",
            "10": "Tutar satırlara bölünmez, tekrarlanır.",
          },
          neden:
            "Kargo toplamı, detayla birleştirmeden Siparis tablosundan alınmalıdır.",
        },
        {
          soru: "Toplamı düzeltmek için SELECT DISTINCT eklemek neden yetmez?",
          dogru:
            "DISTINCT sonuç satırlarına uygulanır; SUM ondan önce şişmiştir.",
          yanlis: {
            "DISTINCT yalnız metin sütunlarında çalışır.": "Her türde çalışır.",
            "DISTINCT satırları çoğaltır.": "Tersine, azaltır.",
          },
          neden:
            "Doğru çözüm, çoğalan tabloyu önce gruplayıp sonra birleştirmektir.",
        },
      ]),
      bAdet(
        "İki “çok” tarafı",
        "Aynı ürün için iki tablodaki satır sayılarını çarp.",
        (r) => {
          const id = pick(r, [1, 3, 4, 5]);
          const n = SiparisDetay.satirlar.filter((x) => x[2] === id).length;
          const m = StokHareketi.satirlar.filter((x) => x[1] === id).length;
          return {
            q: CIFT({ kosul: kk("u.UrunId", pick(r, ["=", "<="]), id) }),
            tuzak: [
              [n + m, "Sayılar toplanmaz; her satış her hareketle eşleşir."],
            ],
          };
        },
      ),
      bBosluk("Doğru say", "Yinelenen anahtarı bir kez say.", (r) => {
        const b = sec(r);
        const pk = `${b.at}.${b.a.sutunlar[0]?.ad}`;
        return {
          q: JA(b, "INNER", { sec: [o(`COUNT(DISTINCT ${pk})`, "Adet")] }),
          bosluk: [
            [`COUNT(DISTINCT ${pk})`, `COUNT(DISTINCT ${b.ct}.${b.fk})`],
          ],
          istek: `${b.c.ad} kaydı olan kaç farklı ${b.a.ad} olduğunu bul.`,
          neden:
            "Birleştirme ana kaydı çocuk sayısı kadar yazar; DISTINCT her anahtarı bir kez sayar.",
          tuzak: [
            [0, ["COUNT(*)", `COUNT(${pk})`], "Yinelenen satırlar da sayılır."],
          ],
        };
      }),
    ],
    zor: [
      bHucre(
        "Şişen toplam",
        "Her satış satırı, hareket sayısı kadar yazılır.",
        (r) => {
          const id = pick(r, [1, 3, 4, 5]);
          const gercek = SiparisDetay.satirlar
            .filter((x) => x[2] === id)
            .reduce((a, x) => a + Number(x[3]), 0);
          return {
            q: CIFT({
              sec: [o("SUM(d.Adet)", "Toplam")],
              kosul: kk("u.UrunId", "=", id),
            }),
            soru: "Sorgunun gerçekte vereceği toplamı hesapla; doğru satış adedini değil.",
            tuzak: [
              [
                gercek,
                "Bu gerçek satış adedi. Birleştirme satırları çoğalttığı için sorgu başka sayı verir.",
              ],
            ],
          };
        },
      ),
      bIki(
        "Önce topla, sonra birleştir",
        "Birleştirmeden önce ürün başına kaç satır kalıyor?",
        (r) => {
          const id = pick(r, [1, 3, 4, 5]);
          const f = pick(r, ["SUM", "MAX"]);
          const topla = S({
            t: SiparisDetay,
            sec: ["UrunId", o(`${f}(Adet)`, "Satilan")],
            grup: ["UrunId"],
          });
          return {
            a: CIFT({
              sec: ["u.Ad", o(`${f}(d.Adet)`, "Satilan")],
              kosul: kk("u.UrunId", "=", id),
              grup: ["u.Ad"],
            }),
            b: S({
              t: Urun,
              takma: "u",
              ile: [{ ad: "Satis", sorgu: topla }],
              birlesim: [
                {
                  tur: "INNER",
                  tablo: tabloOlarak("Satis", topla),
                  ad: "s",
                  sol: "u.UrunId",
                  sag: "s.UrunId",
                },
              ],
              sec: ["u.Ad", "s.Satilan"],
              kosul: kk("u.UrunId", "=", id),
            }),
            neden:
              "MAX çoğalan satırlardan etkilenmez, SUM etkilenir. Ürünün tek stok hareketi varsa çoğalma olmadığı için SUM da aynı çıkar.",
          };
        },
      ),
      bSonuc(
        "Her müşteride ne sayılmış?",
        "Bir müşterinin siparişlerini, satırlarını ve adetlerini ayrı ayrı bul; hangisi sonuca uyuyor?",
        (r) => {
          const y = (f: string, detay = true) =>
            S({
              t: Siparis,
              takma: "s",
              birlesim: detay
                ? [
                    {
                      tur: "INNER",
                      tablo: SiparisDetay,
                      ad: "d",
                      sol: "s.SiparisId",
                      sag: "d.SiparisId",
                    },
                  ]
                : undefined,
              sec: ["s.MusteriId", o(f, "Adet")],
              grup: ["s.MusteriId"],
            });
          const [d, a, b, c] = pick(r, [
            [
              "COUNT(DISTINCT s.SiparisId)",
              "COUNT(*)",
              "SUM(d.Adet)",
              "COUNT(DISTINCT d.UrunId)",
            ],
            [
              "SUM(d.Adet)",
              "COUNT(*)",
              "COUNT(DISTINCT s.SiparisId)",
              "MAX(d.Adet)",
            ],
            [
              "COUNT(*)",
              "COUNT(DISTINCT s.SiparisId)",
              "SUM(d.Adet)",
              "MAX(d.Adet)",
            ],
          ]) as [string, string, string, string];
          return {
            dogru: y(d),
            yanlis: [a, b, c].map((x) => [
              y(x),
              `${x} başka bir şeyi ölçer; 101 ve 102 numaralı siparişlerin satırlarıyla dene.`,
            ]),
          };
        },
      ),
    ],
    sources: [
      ms(
        "relational-databases/performance/joins",
        "Joins",
        "Join fundamentals",
      ),
      ms("t-sql/functions/count-transact-sql", "COUNT", "COUNT DISTINCT"),
    ],
  }),
];

function KENDI(tur: Tur, x: Partial<Genis> = {}): Genis {
  return S({
    t: Calisan,
    takma: "c",
    birlesim: [
      { tur, tablo: Calisan, ad: "y", sol: "c.YoneticiId", sag: "y.CalisanId" },
    ],
    sec: [o("c.AdSoyad", "Calisan"), o("y.AdSoyad", "Yonetici")],
    ...(x as object),
  });
}
function NOT_(x: Partial<Genis> = {}): Genis {
  return S({
    t: Ogrenci,
    takma: "o",
    birlesim: [
      {
        tur: "INNER",
        tablo: DersKaydi,
        ad: "n",
        sol: "o.OgrenciNo",
        sag: "n.OgrenciNo",
      },
      { tur: "INNER", tablo: Ders, ad: "d", sol: "n.DersId", sag: "d.DersId" },
    ],
    sec: ["o.Soyad", o("d.Ad", "Ders"), "n.Vize"],
    ...(x as object),
  });
}
function SATIS(x: Partial<Genis> = {}): Genis {
  return S({
    t: Siparis,
    takma: "s",
    birlesim: [
      {
        tur: "INNER",
        tablo: SiparisDetay,
        ad: "d",
        sol: "s.SiparisId",
        sag: "d.SiparisId",
      },
      { tur: "INNER", tablo: Urun, ad: "u", sol: "d.UrunId", sag: "u.UrunId" },
    ],
    sec: ["s.SiparisId", o("u.Ad", "Urun"), "d.Adet"],
    ...(x as object),
  });
}
function ODUNC(x: Partial<Genis> = {}): Genis {
  return S({
    t: Uye,
    takma: "u",
    birlesim: [
      { tur: "INNER", tablo: Odunc, ad: "o", sol: "u.UyeId", sag: "o.UyeId" },
      {
        tur: "INNER",
        tablo: Kitap,
        ad: "k",
        sol: "o.KitapId",
        sag: "k.KitapId",
      },
    ],
    sec: ["u.AdSoyad", o("k.Ad", "Kitap"), "o.AlisTarihi"],
    ...(x as object),
  });
}
/** Aynı ürüne bağlı iki "çok" tarafı: satışlar ve stok hareketleri. */
function CIFT(x: Partial<Genis> = {}): Genis {
  return S({
    t: Urun,
    takma: "u",
    birlesim: [
      {
        tur: "INNER",
        tablo: SiparisDetay,
        ad: "d",
        sol: "u.UrunId",
        sag: "d.UrunId",
      },
      {
        tur: "INNER",
        tablo: StokHareketi,
        ad: "h",
        sol: "u.UrunId",
        sag: "h.UrunId",
      },
    ],
    sec: ["u.Ad", "d.DetayId", "d.Adet", "h.HareketId"],
    ...(x as object),
  });
}

export const LESSONS = listele(LISTE);
