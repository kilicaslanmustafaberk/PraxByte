/** T07: alt sorgular, EXISTS, küme işlemleri ve WITH. */
import { int, type LessonContent, pick } from "../types.ts";
import { icindeSor, iliskiliOzet, tekDeger, vardir } from "./altsorgu.ts";
import { bAdet, bBosluk, bHavuz, bHucre, bIki, bSonuc } from "./betikSor.ts";
import { type Genis, genis, kume, tabloOlarak } from "./genis.ts";
import { ders, listele, o, S } from "./kisa.ts";
import { bos, kk, ms, siniflaSor, ve } from "./ortak.ts";
import type { Islec, Tablo } from "./tablo.ts";
import {
  Bolum,
  Calisan,
  Departman,
  Ders,
  DersKaydi,
  Izin,
  Kategori,
  Kitap,
  Musteri,
  Odunc,
  Ogrenci,
  OgretimGorevlisi,
  Proje,
  ProjeCalisan,
  Siparis,
  SiparisDetay,
  StokHareketi,
  Tedarikci,
  Urun,
  Uye,
} from "./veri.ts";

/** [ana tablo, anahtar, gösterilen, çocuk, yabancı anahtar, çocuğa ait ek koşul sütunu] */
type Cift = [Tablo, string, string, Tablo, string];
const CIFTLER: Cift[] = [
  [Kategori, "KategoriId", "Ad", Urun, "KategoriId"],
  [Musteri, "MusteriId", "AdSoyad", Siparis, "MusteriId"],
  [Kitap, "KitapId", "Ad", Odunc, "KitapId"],
  [Uye, "UyeId", "AdSoyad", Odunc, "UyeId"],
  [Bolum, "BolumId", "Ad", Ogrenci, "BolumId"],
  [Ogrenci, "OgrenciNo", "Soyad", DersKaydi, "OgrenciNo"],
  [Ders, "DersId", "Ad", DersKaydi, "DersId"],
  [Calisan, "CalisanId", "AdSoyad", ProjeCalisan, "CalisanId"],
  [Calisan, "CalisanId", "AdSoyad", Izin, "CalisanId"],
  [Proje, "ProjeId", "Ad", ProjeCalisan, "ProjeId"],
  [Urun, "UrunId", "Ad", SiparisDetay, "UrunId"],
  [Urun, "UrunId", "Ad", StokHareketi, "UrunId"],
  [Tedarikci, "TedarikciId", "Ad", StokHareketi, "TedarikciId"],
  [Bolum, "BolumId", "Ad", OgretimGorevlisi, "BolumId"],
  [Departman, "DepartmanId", "Ad", Calisan, "DepartmanId"],
];
const nulluFk = ([, , , c, f]: Cift) => {
  const i = c.sutunlar.findIndex((x) => x.ad === f);
  return c.satirlar.some((x) => x[i] === null);
};
const NULLSUZ = CIFTLER.filter((c) => !nulluFk(c));
const NULLU = CIFTLER.filter(nulluFk);
const inSor = ([a, k, g, c, f]: Cift, degil = false, dolu = false) =>
  S({
    t: a,
    sec: [g],
    kosul: icindeSor(
      k,
      S({ t: c, sec: [f], kosul: dolu ? bos(f, true) : undefined }),
      degil,
    ),
  });
const varSor = ([a, k, g, c, f]: Cift, degil = false) =>
  S({
    t: a,
    takma: "a",
    sec: [`a.${g}`],
    kosul: vardir(c, "b", f, `a.${k}`, undefined, degil),
  });
/** Tek değerle karşılaştırma: [tablo, sayı sütunu, gösterilen] */
const OLCUM: [Tablo, string, string][] = [
  [Urun, "Fiyat", "Ad"],
  [Urun, "Stok", "Ad"],
  [Kitap, "Sayfa", "Ad"],
  [Calisan, "Maas", "AdSoyad"],
  [Kitap, "Yil", "Ad"],
  [ProjeCalisan, "Saat", "AtamaId"],
];
const tekSor = (t: Tablo, s: string, g: string, op: Islec, f: string): Genis =>
  S({
    t,
    sec: [g, s],
    kosul: tekDeger(s, op, S({ t, sec: [o(`${f}(${s})`, "X")] })),
  });

/** Kendi grubunun özetiyle karşılaştırma: [tablo, sayı, grup, gösterilen] */
const GRUPLU: [Tablo, string, string, string][] = [
  [Urun, "Fiyat", "KategoriId", "Ad"],
  [Urun, "Stok", "KategoriId", "Ad"],
  [Calisan, "Maas", "DepartmanId", "AdSoyad"],
  [Kitap, "Sayfa", "Yazar", "Ad"],
  [Ogrenci, "Sinif", "BolumId", "Soyad"],
  [DersKaydi, "Vize", "DersId", "KayitId"],
  [ProjeCalisan, "Saat", "ProjeId", "AtamaId"],
];
const grupSor = (
  [t, s, g, ad]: [Tablo, string, string, string],
  op: Islec,
  f: "AVG" | "MAX" | "MIN",
) =>
  S({
    t,
    takma: "a",
    sec: [`a.${ad}`, `a.${s}`],
    kosul: iliskiliOzet(`a.${s}`, op, f, t, "b", s, g, `a.${g}`),
  });

/** Küme işlemlerinde kullanılan uyumlu tek sütunlu sorgular. */
const sut = (t: Tablo, s: string, ad = s): Genis =>
  S({ t, sec: [ad === s ? s : o(s, ad)] });
const UYUMLU: [Genis, Genis][] = [
  [sut(Ogrenci, "Sehir"), sut(Musteri, "Sehir")],
  [sut(Musteri, "Sehir"), sut(Tedarikci, "Sehir")],
  [sut(Ogrenci, "Sehir"), sut(Tedarikci, "Sehir")],
  [sut(Kategori, "KategoriId"), sut(Urun, "KategoriId")],
  [sut(Musteri, "MusteriId"), sut(Siparis, "MusteriId")],
  [sut(Kitap, "KitapId"), sut(Odunc, "KitapId")],
  [sut(Urun, "UrunId"), sut(SiparisDetay, "UrunId")],
  [sut(StokHareketi, "UrunId"), sut(SiparisDetay, "UrunId")],
  [sut(ProjeCalisan, "CalisanId"), sut(Izin, "CalisanId")],
];
const KUME = ["UNION", "UNION ALL", "INTERSECT", "EXCEPT"] as const;

/** Önce gruplayıp sonra ana tabloyla birleştiren CTE. */
const TOPLAM: [Cift, string, string][] = [
  [CIFTLER[0] as Cift, "COUNT(*)", "UrunSayisi"],
  [CIFTLER[10] as Cift, "SUM(Adet)", "Satilan"],
  [CIFTLER[11] as Cift, "SUM(Miktar)", "Kalan"],
  [CIFTLER[3] as Cift, "COUNT(*)", "Odunc"],
  [CIFTLER[9] as Cift, "SUM(Saat)", "ToplamSaat"],
  [CIFTLER[6] as Cift, "COUNT(*)", "Kayit"],
  [CIFTLER[14] as Cift, "MAX(Maas)", "EnYuksek"],
];
const cte = (
  [[a, k, g, c, f], oz, ad]: [Cift, string, string],
  tur: "INNER" | "LEFT" = "INNER",
  x: Partial<Genis> = {},
): Genis => {
  const ic = S({ t: c, sec: [f, o(oz, ad)], grup: [f] });
  return S({
    t: a,
    takma: "a",
    ile: [{ ad: "Ozet", sorgu: ic }],
    birlesim: [
      {
        tur,
        tablo: tabloOlarak("Ozet", ic),
        ad: "z",
        sol: `a.${k}`,
        sag: `z.${f}`,
      },
    ],
    sec: [`a.${g}`, `z.${ad}`],
    ...(x as object),
  });
};
const cteDeger = (t: [Cift, string, string]) => {
  const r = genis(cte(t)).sonuc?.satirlar.map((x) => x[1] as number) ?? [];
  return [...new Set(r)];
};

const ZINCIR = [
  "WITH Zincir AS (",
  "    SELECT CalisanId, AdSoyad, 0 AS Basamak",
  "    FROM Calisan",
  "    WHERE YoneticiId IS NULL",
  "    UNION ALL",
  "    SELECT c.CalisanId, c.AdSoyad, z.Basamak + 1",
  "    FROM Calisan AS c",
  "    INNER JOIN Zincir AS z ON c.YoneticiId = z.CalisanId",
  ")",
  "SELECT AdSoyad, Basamak",
  "FROM Zincir;",
];

const LISTE: LessonContent[] = [
  ders({
    mod: "T07",
    ad: "alt-sorgular",
    why: "“Ortalamadan pahalı ürünler” için önce ortalamayı bulman, sonra her ürünü onunla karşılaştırman gerekir. Alt sorgu iki adımı tek sorguda yapar.",
    use: "Ortalamanın üstündekiler, en yeni kayıt ve başka tabloda geçen değerler.",
    terms: [
      [
        "Alt sorgu",
        "subquery",
        "Başka bir sorgunun içinde, parantez içinde yazılan SELECT.",
      ],
      [
        "Tek değerli alt sorgu",
        "scalar subquery",
        "Bir satır ve bir sütun döndüren alt sorgu.",
      ],
      [
        "İlişkili alt sorgu",
        "correlated subquery",
        "Dıştaki satırın değerini kullanan alt sorgu.",
      ],
    ],
    intro: [
      {
        h: "Tek değerle karşılaştır",
        p: [
          "Parantez içindeki sorgu tek sayı üretir. Dıştaki WHERE her ürünün fiyatını bu sayıyla karşılaştırır.",
        ],
        b: tekSor(Urun, "Fiyat", "Ad", ">", "AVG"),
      },
      {
        h: "Bir listede ara",
        p: [
          "IN, alt sorgunun döndürdüğü sütunu liste gibi kullanır. Aşağıda en az bir siparişte geçen ürünler bulunur.",
        ],
        b: inSor(CIFTLER[10] as Cift),
      },
    ],
    sahne: tekSor(Calisan, "Maas", "AdSoyad", ">", "AVG"),
    details: [
      {
        h: "Alt sorgu birden çok satır verirse",
        p: [
          "= ya da > gibi işleçler tek değer bekler. Alt sorgu iki satır döndürürse SQL Server hata verir. Birden çok değer bekliyorsan IN kullan.",
          "Alt sorgu hiç satır döndürmezse değer NULL olur; karşılaştırma bilinmiyor çıkar ve satır gelmez.",
        ],
      },
      {
        h: "Dış satıra bağlı alt sorgu",
        p: [
          "Aşağıdaki alt sorgu a.KategoriId değerini dıştaki satırdan alır. Her ürün kendi kategorisinin ortalamasıyla karşılaştırılır. Mantıksal olarak her dış satır için yeniden hesaplanır; SQL Server bunu daha kısa yoldan yapabilir.",
        ],
        b: grupSor([Urun, "Fiyat", "KategoriId", "Ad"], ">", "AVG"),
      },
      {
        h: "FROM içinde alt sorgu",
        p: [
          "Alt sorgu tablo gibi de kullanılabilir. Bu durumda takma ad zorunludur. Okunması zorlaşırsa WITH daha açıktır.",
        ],
        kod: [
          "SELECT x.KategoriId, x.Adet",
          "FROM (",
          "    SELECT KategoriId, COUNT(*) AS Adet",
          "    FROM Urun",
          "    GROUP BY KategoriId",
          ") AS x",
          "WHERE x.Adet > 2;",
        ],
      },
    ],
    realWorld: [
      "İnsan kaynakları, departman ortalamasının altında maaş alanları listeler.",
      "Mağaza, son sipariş tarihindeki siparişleri WHERE Tarih = (SELECT MAX(Tarih) …) ile bulur.",
    ],
    mistakes: [
      [
        "WHERE Fiyat > AVG(Fiyat) yazmak",
        "Ortalama doğrudan kullanılabilir sanılır.",
        "Ortalamayı alt sorguda hesapla: WHERE Fiyat > (SELECT AVG(Fiyat) FROM Urun).",
      ],
      [
        "Çok satır döndüren alt sorguyu = ile kullanmak",
        "Bugünkü veride tek satır döner.",
        "Veri artınca hata verir. IN kullan ya da tek değeri garanti eden bir özet yaz.",
      ],
    ],
    kolay: [
      bAdet("Tek değerle süz", "Önce parantez içini hesapla.", (r) => {
        const [t, s, g] = pick(r, OLCUM);
        const f = pick(r, ["AVG", "MAX", "MIN"]);
        return {
          q: tekSor(
            t,
            s,
            g,
            f === "AVG" ? pick(r, [">", "<"]) : pick(r, ["=", "<>"]),
            f,
          ),
          tuzak: [[t.satirlar.length, "Alt sorgunun sonucu satırları süzer."]],
        };
      }),
      bSonuc(
        "Listede geçenler",
        "Alt sorgunun değerlerini yaz, sonra dış tabloda ara.",
        (r) => {
          const c = pick(r, NULLSUZ);
          return {
            dogru: inSor(c),
            yanlis: [
              [inSor(c, true), "NOT IN, listede olmayanları verir."],
              [
                S({ t: c[0], sec: [c[2]] }),
                "Süzgeç yok; bütün satırlar gelir.",
              ],
              [
                S({
                  t: c[0],
                  sec: [c[2]],
                  kosul: tekDeger(
                    c[1],
                    "=",
                    S({ t: c[3], sec: [o(`MAX(${c[4]})`, "X")] }),
                  ),
                }),
                "Yalnız en büyük numara eşleşir.",
              ],
            ],
            tablolar: [c[3]],
          };
        },
      ),
      siniflaSor(
        "Hangi işleç uygun?",
        "Alt sorgunun döndürdüğü sonuca göre işleci seç.",
        "Alt sorgu tek değer mi, liste mi veriyor?",
        () => ({
          siniflar: ["=, <, > gibi", "IN"],
          durumlar: [
            [
              "SELECT MAX(Fiyat) FROM Urun",
              "=, <, > gibi",
              "Özet tek satır verir.",
            ],
            ["SELECT UrunId FROM SiparisDetay", "IN", "Çok satır verir."],
            [
              "SELECT AVG(Maas) FROM Calisan",
              "=, <, > gibi",
              "Tek değer verir.",
            ],
            [
              "SELECT KitapId FROM Odunc WHERE IadeTarihi IS NULL",
              "IN",
              "Birden çok kitap olabilir.",
            ],
            ["SELECT COUNT(*) FROM Musteri", "=, <, > gibi", "Tek sayı verir."],
            [
              "SELECT BolumId FROM Bolum WHERE Ad LIKE N'%Mühendisliği'",
              "IN",
              "Birden çok bölüm uyar.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bBosluk(
        "Alt sorguyu yaz",
        "Alt sorgu parantez içinde tam bir SELECT’tir.",
        (r) => {
          const [t, s, g] = pick(r, OLCUM.slice(0, 5));
          const [f, op, ne] = pick(r, [
            ["AVG", ">", "ortalamadan büyük"],
            ["AVG", "<", "ortalamadan küçük"],
            ["MAX", "=", "en büyük değere eşit"],
            ["MIN", "=", "en küçük değere eşit"],
          ] as [string, Islec, string][]);
          const p = `(SELECT ${f}(${s}) FROM ${t.ad})`;
          const q = tekSor(t, s, g, op, f);
          return {
            q,
            bosluk: [[p]],
            istek: `${t.ad} tablosunda ${s} değeri ${ne} olan satırları getir. Karşılaştırılacak değeri alt sorguyla bul.`,
            neden:
              "Alt sorgu tek değer üretir ve her satır onunla karşılaştırılır.",
            tuzak: [
              [
                0,
                [`${f}(${s})`],
                "Toplama fonksiyonu WHERE içinde doğrudan kullanılamaz.",
              ],
              [
                0,
                [`SELECT ${f}(${s}) FROM ${t.ad}`],
                "Alt sorgu parantez içine alınır.",
              ],
            ],
          };
        },
      ),
      bAdet(
        "Kendi grubuyla karşılaştır",
        "Her satır için yalnız aynı gruptaki değerlere bak.",
        (r) => {
          const g = pick(r, GRUPLU);
          const f = pick(r, ["AVG", "MAX", "MIN"] as const);
          return { q: grupSor(g, f === "AVG" ? pick(r, [">", "<"]) : "=", f) };
        },
      ),
      bHavuz("Alt sorgu hataları", "Alt sorgu kaç satır döndürüyor?", [
        {
          soru: "Sorgu dün çalışıyordu, bugün “Subquery returned more than 1 value” hatası veriyor. Neden?",
          kod: [
            "SELECT Ad",
            "FROM Urun",
            "WHERE KategoriId = (SELECT KategoriId FROM Kategori WHERE Ad LIKE N'Temi%');",
          ],
          tablolar: [Urun, Kategori],
          dogru:
            "Koşula uyan ikinci bir kategori eklenmiş; = tek değer bekler.",
          yanlis: {
            "LIKE alt sorguda kullanılamaz.":
              "Kullanılabilir; dün çalışması da bunu gösterir.",
            "Alt sorguya takma ad verilmemiş.":
              "WHERE içindeki alt sorguda takma ad gerekmez.",
          },
          neden: "Birden çok kategori kabul edilecekse IN yazılır.",
        },
        {
          soru: "Alt sorgu hiç satır bulamazsa WHERE Fiyat > (alt sorgu) ne verir?",
          dogru: "Hiç satır gelmez; karşılaştırma NULL ile yapılır.",
          yanlis: {
            "Bütün satırlar gelir.": "Bilinmiyor sonucu satırı geçirmez.",
            "Hata verir.": "Boş sonuç hata değildir; değer NULL olur.",
          },
          neden: "NULL ile > karşılaştırması bilinmiyor sonucunu verir.",
        },
        {
          soru: "İlişkili alt sorguyu diğerinden ayıran nedir?",
          dogru: "Dıştaki sorgunun bir sütununu kullanması",
          yanlis: {
            "İki farklı tablo okuması":
              "İlişkili alt sorgu aynı tabloyu da okuyabilir.",
            "Parantez içinde yazılması":
              "Bütün alt sorgular parantez içindedir.",
          },
          neden:
            "Bu yüzden alt sorgu tek başına çalıştırılamaz; dış sütun bilinmez.",
        },
      ]),
    ],
    zor: [
      bIki(
        "Hangi ortalama?",
        "Biri bütün tabloya, diğeri satırın kendi grubuna bakıyor.",
        (r) => {
          const [t, s, g, ad] = pick(r, GRUPLU);
          const f = pick(r, ["AVG", "MAX"] as const);
          const op: Islec = f === "MAX" ? "=" : pick(r, [">", "<"]);
          return {
            a: S({
              t,
              takma: "a",
              sec: [`a.${ad}`, `a.${s}`],
              kosul: tekDeger(
                `a.${s}`,
                op,
                S({ t, sec: [o(`${f}(${s})`, "X")] }),
              ),
            }),
            b: grupSor([t, s, g, ad], op, f),
            neden:
              "B’de karşılaştırma değeri satırın grubuna göre değişir. Grubu NULL olan satır hiçbir grupla eşleşmez ve B’de görünmez.",
          };
        },
      ),
      bSonuc(
        "Grubunun en iyisi",
        "Her grubu ayrı incele; eşitlikte birden çok satır gelir.",
        (r) => {
          const g = pick(r, GRUPLU);
          const f = pick(r, ["MAX", "MIN"] as const);
          const [t, s, , ad] = g;
          return {
            dogru: grupSor(g, "=", f),
            yanlis: [
              [
                grupSor(g, "=", f === "MAX" ? "MIN" : "MAX"),
                "Aranan uç değer ters.",
              ],
              [
                grupSor(g, f === "MAX" ? ">" : "<", "AVG"),
                "Ortalamayla karşılaştırılmış.",
              ],
              [
                S({
                  t,
                  takma: "a",
                  sec: [`a.${ad}`, `a.${s}`],
                  kosul: tekDeger(
                    `a.${s}`,
                    "=",
                    S({ t, sec: [o(`${f}(${s})`, "X")] }),
                  ),
                }),
                "Gruba değil, bütün tabloya bakılmış.",
              ],
            ],
          };
        },
      ),
      bHucre(
        "İki adımda hesap",
        "Önce alt sorgunun değerini, sonra kalan satırları bul.",
        (r) => {
          const [t, s] = pick(r, OLCUM);
          const f = pick(r, [
            "COUNT(*)",
            `SUM(${s})`,
            `MAX(${s})`,
            `MIN(${s})`,
          ]);
          return {
            q: S({
              t,
              sec: [o(f, "Sonuc")],
              kosul: tekDeger(
                s,
                pick(r, [">", "<"]),
                S({ t, sec: [o(`AVG(${s})`, "X")] }),
              ),
            }),
          };
        },
      ),
    ],
    sources: [
      ms(
        "relational-databases/performance/subqueries",
        "Subqueries",
        "Alt sorgu türleri ve kuralları",
      ),
    ],
  }),
  ders({
    mod: "T07",
    ad: "exists-ve-not-exists",
    why: "“Hiç sipariş vermemiş müşteriler” sorusunda siparişin içeriği önemli değildir; var mı, yok mu, onu bilmek yeter. EXISTS bunu sorar.",
    use: "Eksik kayıt bulma, silmeden önce bağlı kayıt denetimi ve “en az bir” koşulları.",
    terms: [
      ["EXISTS", "exists", "Alt sorgu en az bir satır bulursa doğru olur."],
      ["NOT EXISTS", "not exists", "Alt sorgu hiç satır bulmazsa doğru olur."],
      [
        "NOT IN tuzağı",
        "NOT IN with NULL",
        "Listede NULL varsa NOT IN’in hiç satır döndürmemesi.",
      ],
    ],
    intro: [
      {
        h: "Var mı diye sor",
        p: [
          "Alt sorgu her müşteri için Siparis tablosunda eş arar. Bulursa satır kalır. SELECT 1 yazılması yeterlidir; değerin kendisine bakılmaz.",
        ],
        b: varSor(CIFTLER[1] as Cift),
      },
      {
        h: "Olmayanı bul",
        p: ["NOT EXISTS, alt sorgunun hiç satır bulamadığı kayıtları bırakır."],
        b: varSor(CIFTLER[1] as Cift, true),
      },
    ],
    sahne: varSor(CIFTLER[8] as Cift, true),
    details: [
      {
        h: "NOT IN neden boş sonuç verebilir?",
        p: [
          "Siparis tablosunda müşterisi NULL olan bir satır var. 4 numaralı müşteri için 4 <> NULL karşılaştırması bilinmiyor çıkar; NOT IN koşulu hiçbir satırda doğru olmaz.",
          "NOT EXISTS yalnız eş bulunup bulunmadığına bakar, bu yüzden etkilenmez. NOT IN kullanacaksan alt sorguya IS NOT NULL ekle.",
        ],
        b: inSor(CIFTLER[1] as Cift, true),
      },
      {
        h: "Birleştirmeden farkı",
        p: [
          "INNER JOIN iki siparişi olan müşteriyi iki kez yazar. EXISTS satırı çoğaltmaz; müşteri en çok bir kez görünür.",
        ],
      },
      {
        h: "Koşul eklemek",
        p: [
          "Alt sorguya ek koşul yazabilirsin: teslim edilmiş siparişi olan müşteriler.",
        ],
        b: S({
          t: Musteri,
          takma: "m",
          sec: ["m.MusteriId", "m.AdSoyad"],
          kosul: vardir(Siparis, "s", "MusteriId", "m.MusteriId", {
            s: "Durum",
            op: "=",
            d: "Teslim edildi",
            yaz: "N'Teslim edildi'",
          }),
        }),
      },
    ],
    realWorld: [
      "Bir ürün silinmeden önce geçtiği sipariş olup olmadığı EXISTS ile denetlenir.",
      "Kütüphane, hiç ödünç verilmemiş kitapları NOT EXISTS ile bulur.",
    ],
    mistakes: [
      [
        "Alt sorguda dış tabloyla bağlantıyı yazmamak",
        "EXISTS kendiliğinden eşler sanılır.",
        "Bağ koşulu yoksa alt sorgu her satırda aynı cevabı verir; ya bütün satırlar gelir ya hiçbiri.",
      ],
      [
        "NULL olabilen sütunda NOT IN kullanmak",
        "Test verisinde NULL yoktur ve doğru çalışır.",
        "NOT EXISTS yaz.",
      ],
    ],
    kolay: [
      bAdet("Eşi var mı?", "Her ana kayıt en çok bir kez sayılır.", (r) => {
        const c = pick(r, CIFTLER);
        const d = pick(r, [true, false]);
        return {
          q: varSor(c, d),
          tuzak: [
            [
              c[3].satirlar.length,
              "Bu, diğer tablonun satır sayısıdır. EXISTS satırı çoğaltmaz.",
            ],
            [
              genis(varSor(c, !d)).sonuc?.satirlar.length ?? 0,
              "EXISTS ile NOT EXISTS’i karıştırdın.",
            ],
          ],
        };
      }),
      bSonuc(
        "Var olanlar mı, olmayanlar mı?",
        "Bir adı diğer tabloda ara.",
        (r) => {
          const c = pick(r, CIFTLER);
          const d = pick(r, [true, false]);
          return {
            dogru: varSor(c, d),
            yanlis: [
              [varSor(c, !d), "Koşul ters."],
              [S({ t: c[0], takma: "a", sec: [`a.${c[2]}`] }), "Süzgeç yok."],
              [
                S({
                  t: c[0],
                  takma: "a",
                  sec: [`a.${c[2]}`],
                  birlesim: [
                    {
                      tur: "INNER",
                      tablo: c[3],
                      ad: "b",
                      sol: `a.${c[1]}`,
                      sag: `b.${c[4]}`,
                    },
                  ],
                }),
                "Birleştirme, eşi çok olan kaydı birden çok kez yazar.",
              ],
            ],
          };
        },
      ),
      siniflaSor(
        "EXISTS mi, NOT EXISTS mi?",
        "Her istek için koşulu seç.",
        "“En az bir” ile “hiç” sözcüklerine bak.",
        () => ({
          siniflar: ["EXISTS", "NOT EXISTS"],
          durumlar: [
            [
              "En az bir izin kullanmış çalışanlar",
              "EXISTS",
              "Bir kayıt yeter.",
            ],
            [
              "Hiç projesi olmayan çalışanlar",
              "NOT EXISTS",
              "Kayıt bulunmamalı.",
            ],
            ["Satılmamış ürünler", "NOT EXISTS", "Sipariş satırı olmamalı."],
            [
              "İadesi yapılmamış kitabı olan üyeler",
              "EXISTS",
              "Böyle bir ödünç kaydı olmalı.",
            ],
            [
              "Öğrencisi olmayan bölümler",
              "NOT EXISTS",
              "Öğrenci satırı bulunmamalı.",
            ],
            [
              "Kargosu geciken siparişi olan müşteriler",
              "EXISTS",
              "En az bir gecikme yeter.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bBosluk(
        "Bağ koşulunu yaz",
        "İç tablonun yabancı anahtarı, dış tablonun birincil anahtarına eşitlenir.",
        (r) => {
          const c = pick(r, CIFTLER);
          const d = pick(r, [true, false]);
          const x = `b.${c[4]} = a.${c[1]}`;
          return {
            q: varSor(c, d),
            bosluk: [[x, `a.${c[1]} = b.${c[4]}`]],
            istek: `${c[3].ad} tablosunda ${d ? "hiç kaydı olmayan" : "en az bir kaydı olan"} ${c[0].ad} satırlarını bul.`,
            neden: "Bu koşul alt sorguyu dıştaki satıra bağlar.",
            tuzak: [
              [
                0,
                [`b.${c[4]} = b.${c[4]}`, "1 = 1"],
                "Koşul dıştaki satıra bağlanmazsa cevap her satırda aynı olur.",
              ],
            ],
          };
        },
      ),
      bIki(
        "NOT IN ile NOT EXISTS",
        "Alt sorgunun sütununda NULL var mı?",
        (r) => {
          const c = pick(r, pick(r, [NULLU, NULLSUZ]));
          const dolu = pick(r, [true, false]);
          const [a, k, g] = c;
          const kisa = inSor(c, true, dolu);
          return {
            a: { ...kisa, kaynak: { tablo: a }, sec: [g] },
            b: S({
              t: a,
              takma: "a",
              sec: [o(`a.${g}`, g)],
              kosul: vardir(c[3], "b", c[4], `a.${k}`, undefined, true),
            }),
            neden:
              "NOT IN listesinde NULL varsa sonuç boş kalır. NULL yoksa ya da IS NOT NULL ile elenmişse iki sorgu aynı sonucu verir.",
          };
        },
      ),
      bAdet(
        "Koşullu varlık",
        "Alt sorgu iki koşulu birlikte sağlayan satır arıyor.",
        (r) => {
          const [c, s, op, d, yaz] = pick(r, [
            [CIFTLER[1], "Durum", "=", "Teslim edildi", "N'Teslim edildi'"],
            [CIFTLER[1], "Durum", "=", "Hazırlanıyor", "N'Hazırlanıyor'"],
            [CIFTLER[4], "Sinif", ">=", 3, "3"],
            [CIFTLER[5], "Vize", ">=", 70, "70"],
            [CIFTLER[5], "Final", "<", 70, "70"],
            [CIFTLER[10], "Adet", ">", 2, "2"],
            [CIFTLER[11], "Miktar", "<", 0, "0"],
            [CIFTLER[0], "Stok", "=", 0, "0"],
            [CIFTLER[14], "Maas", ">", 60000, "60000"],
          ] as [Cift, string, Islec, string | number, string][]);
          return {
            q: S({
              t: c[0],
              takma: "a",
              sec: [`a.${c[2]}`],
              kosul: vardir(
                c[3],
                "b",
                c[4],
                `a.${c[1]}`,
                { s, op, d, yaz },
                pick(r, [true, false]),
              ),
            }),
          };
        },
      ),
    ],
    zor: [
      bIki(
        "Birleştirme satırı çoğaltır mı?",
        "Bir ana kaydın kaç eşi var?",
        (r) => {
          const c = pick(r, CIFTLER);
          const dis = pick(r, [true, false]);
          return {
            a: varSor(c),
            b: S({
              t: c[0],
              takma: "a",
              farkli: dis,
              sec: [`a.${c[2]}`],
              birlesim: [
                {
                  tur: "INNER",
                  tablo: c[3],
                  ad: "b",
                  sol: `a.${c[1]}`,
                  sag: `b.${c[4]}`,
                },
              ],
            }),
            neden:
              "INNER JOIN her eş için bir satır yazar. DISTINCT aynı görünen satırları birleştirir, fakat aynı adlı iki farklı kaydı da teke indirebilir.",
          };
        },
      ),
      bHavuz("Yanlış boş sonuç", "NULL ve bağ koşulunu denetle.", [
        {
          soru: "Dört numaralı müşterinin siparişi yok; sorgu yine de boş dönüyor. Neden?",
          kod: [
            "SELECT AdSoyad",
            "FROM Musteri",
            "WHERE MusteriId NOT IN (SELECT MusteriId FROM Siparis);",
          ],
          tablolar: [Musteri, Siparis],
          dogru:
            "Alt sorgu NULL içeriyor; NOT IN hiçbir satırda doğru olamıyor.",
          yanlis: {
            "NOT IN yalnız sayılarla çalışır.": "MusteriId zaten sayı.",
            "Siparis tablosu daha kalabalık.": "Satır sayısının etkisi yok.",
          },
          neden: "NOT EXISTS ya da WHERE MusteriId IS NOT NULL kullanılır.",
        },
        {
          soru: "Bütün müşteriler listelendi; siparişi olmayanlar da var. Hata nerede?",
          kod: [
            "SELECT m.AdSoyad",
            "FROM Musteri AS m",
            "WHERE EXISTS (SELECT 1 FROM Siparis AS s);",
          ],
          tablolar: [Musteri, Siparis],
          dogru:
            "Alt sorgu müşteriye bağlanmamış; tabloda herhangi bir sipariş olması yetiyor.",
          yanlis: {
            "SELECT 1 yerine SELECT * gerekir.": "EXISTS sütunlara bakmaz.",
            "EXISTS yerine IN yazılmalı.":
              "Bağ koşulu eklenince EXISTS doğru çalışır.",
          },
          neden: "WHERE s.MusteriId = m.MusteriId eklenmelidir.",
        },
        {
          soru: "EXISTS içindeki SELECT listesinde ne yazdığı sonucu değiştirir mi?",
          dogru: "Hayır; yalnız satır bulunup bulunmadığına bakılır.",
          yanlis: {
            "Evet; NULL seçilirse koşul yanlış olur.":
              "SELECT NULL bile satır döndürür ve EXISTS doğru olur.",
            "Evet; birincil anahtar seçilmelidir.": "Böyle bir kural yok.",
          },
          neden: "Alışılmış yazım SELECT 1’dir.",
        },
      ]),
      bAdet(
        "İki varlık koşulu",
        "Her koşul için ayrı liste çıkar, sonra ortaklarını al.",
        (r) => {
          const [a, k, g, x, xf, y, yf] = pick(r, [
            [
              Calisan,
              "CalisanId",
              "AdSoyad",
              ProjeCalisan,
              "CalisanId",
              Izin,
              "CalisanId",
            ],
            [
              Urun,
              "UrunId",
              "Ad",
              SiparisDetay,
              "UrunId",
              StokHareketi,
              "UrunId",
            ],
            [
              Bolum,
              "BolumId",
              "Ad",
              Ogrenci,
              "BolumId",
              OgretimGorevlisi,
              "BolumId",
            ],
            [Uye, "UyeId", "AdSoyad", Odunc, "UyeId", Kitap, "OduncAlan"],
          ] as [Tablo, string, string, Tablo, string, Tablo, string][]);
          return {
            q: S({
              t: a,
              takma: "a",
              sec: [`a.${g}`],
              kosul: ve(
                vardir(x, "x", xf, `a.${k}`, undefined, pick(r, [true, false])),
                vardir(y, "y", yf, `a.${k}`, undefined, pick(r, [true, false])),
              ),
            }),
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/language-elements/exists-transact-sql",
        "EXISTS",
        "Kullanım ve NOT EXISTS",
      ),
      ms(
        "t-sql/language-elements/in-transact-sql",
        "IN",
        "NULL değerlerle NOT IN uyarısı",
      ),
    ],
  }),
  ders({
    mod: "T07",
    ad: "kume-islemleri",
    why: "Öğrencilerin ve müşterilerin şehirleri iki ayrı tablodadır. İkisini tek liste yapmak, ortakları bulmak ya da farkı almak için sonuçları alt alta karşılaştırırsın.",
    use: "Listeleri birleştirme, iki dönemin farkı ve ortak kayıtlar.",
    terms: [
      [
        "UNION",
        "union",
        "İki sonucu birleştirir, yinelenen satırları teke indirir.",
      ],
      ["INTERSECT", "intersect", "İki sonuçta da bulunan satırlar."],
      ["EXCEPT", "except", "Birincide olup ikincide olmayan satırlar."],
    ],
    intro: [
      {
        h: "Sonuçları alt alta koy",
        p: [
          "UNION ALL iki sonucun bütün satırlarını verir. UNION aynı satırı bir kez yazar.",
          "Birleştirme (JOIN) sütunları yan yana, küme işlemleri satırları alt alta getirir.",
        ],
        b: kume(sut(Musteri, "Sehir"), "UNION", sut(Tedarikci, "Sehir")),
      },
      {
        h: "Ortak ve fark",
        p: [
          "INTERSECT ortak satırları, EXCEPT yalnız ilk sorguda olanları verir. EXCEPT’te sorguların yeri önemlidir.",
        ],
        b: kume(sut(Kitap, "KitapId"), "EXCEPT", sut(Odunc, "KitapId")),
      },
    ],
    sahne: kume(sut(Musteri, "Sehir"), "INTERSECT", sut(Ogrenci, "Sehir")),
    details: [
      {
        h: "Sütunlar uyuşmalı",
        p: [
          "İki sorguda da aynı sayıda sütun olmalı ve sıradaki sütunların türleri birbirine dönüştürülebilmelidir. Sonuçtaki sütun adları ilk sorgudan gelir.",
        ],
      },
      {
        h: "NULL burada eşit sayılır",
        p: [
          "WHERE içinde NULL = NULL bilinmiyordur. UNION, INTERSECT ve EXCEPT ise satırları karşılaştırırken iki NULL’u aynı değer kabul eder.",
        ],
      },
      {
        h: "ORDER BY en sonda",
        p: [
          "Sıralama birleşmiş sonuca uygulanır ve yalnız son sorgudan sonra yazılır.",
        ],
        b: kume(sut(Ogrenci, "Sehir"), "UNION", sut(Musteri, "Sehir"), [
          { sutun: "Sehir" },
        ]),
      },
      {
        h: "Hangisi daha hızlı?",
        p: [
          "UNION yinelenenleri bulmak için ek iş yapar. Yinelenen satır olamayacağını biliyorsan ya da hepsini istiyorsan UNION ALL yaz.",
        ],
      },
    ],
    realWorld: [
      "Eski ve yeni müşteri listesi UNION ile tek listeye indirilir.",
      "Stok sayımında olup sistemde olmayan ürünler EXCEPT ile bulunur.",
    ],
    mistakes: [
      [
        "Toplam için UNION kullanmak",
        "İki listeyi birleştirmenin tek yolu sanılır.",
        "Aynı tutardaki iki satış teke iner. Toplam alacaksan UNION ALL kullan.",
      ],
      [
        "EXCEPT’te sorguları ters yazmak",
        "Fark iki yönde aynı sanılır.",
        "A EXCEPT B ile B EXCEPT A farklıdır. Aradığın listeyi ilk sıraya koy.",
      ],
    ],
    kolay: [
      bAdet(
        "Kaç satır?",
        "Önce işlemin yinelenenleri silip silmediğini düşün.",
        (r) => {
          const [a, b] = pick(r, UYUMLU);
          const op = pick(r, KUME);
          const hepsi = genis(a).sonuc?.satirlar.length ?? 0;
          return {
            q: kume(a, op, b),
            tablolar: [a.kaynak.tablo, b.kaynak.tablo],
            tuzak: [
              [
                hepsi + (genis(b).sonuc?.satirlar.length ?? 0),
                "Bu, UNION ALL’un satır sayısıdır; diğerleri yinelenen satırı tek yazar.",
              ],
            ],
          };
        },
      ),
      bSonuc(
        "Hangi işlem?",
        "Bir değerin iki listede de olup olmadığına bak.",
        (r) => {
          const [a, b] = pick(r, UYUMLU);
          const op = pick(r, KUME);
          const NE = {
            UNION: "UNION iki listedeki bütün farklı satırları verir.",
            "UNION ALL": "UNION ALL yinelenenleri silmez.",
            INTERSECT: "INTERSECT yalnız ortak satırları verir.",
            EXCEPT: "EXCEPT yalnız ilk listede olanları verir.",
          };
          return {
            dogru: kume(a, op, b),
            yanlis: KUME.filter((x) => x !== op).map((x) => [
              kume(a, x, b),
              NE[x],
            ]),
            tablolar: [a.kaynak.tablo, b.kaynak.tablo],
          };
        },
      ),
      siniflaSor(
        "İsteği işleme çevir",
        "Her istek için küme işlemini seç.",
        "Hepsi mi, ortaklar mı, fark mı?",
        () => ({
          siniflar: ["UNION", "UNION ALL", "INTERSECT", "EXCEPT"],
          durumlar: [
            [
              "İki şubenin müşteri şehirleri, her şehir bir kez",
              "UNION",
              "Yinelenenler teke iner.",
            ],
            [
              "İki ayın bütün satış satırları, toplam almak için",
              "UNION ALL",
              "Eşit satırlar kaybolmamalı.",
            ],
            [
              "Hem öğrenci hem müşteri olan e-postalar",
              "INTERSECT",
              "Ortaklar isteniyor.",
            ],
            [
              "Geçen yıl alışveriş yapıp bu yıl yapmayanlar",
              "EXCEPT",
              "İlk listede olup ikincide olmayanlar.",
            ],
            [
              "Depoda sayılmış ama sistemde kayıtlı olmayan ürünler",
              "EXCEPT",
              "Fark isteniyor.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bBosluk("İşlemi yaz", "Yinelenen satırlar korunacak mı?", (r) => {
        const [a, b] = pick(r, UYUMLU);
        const op = pick(r, KUME);
        const ISTEK = {
          UNION: "İki listedeki bütün değerleri, her birini bir kez getir.",
          "UNION ALL":
            "İki listedeki bütün satırları, yinelenenleri silmeden getir.",
          INTERSECT: "Yalnız iki listede de bulunan değerleri getir.",
          EXCEPT: "İlk listede olup ikincide olmayan değerleri getir.",
        };
        return {
          q: kume(a, op, b),
          bosluk: [[op]],
          istek: ISTEK[op],
          neden: `${op} bu isteğe karşılık gelir.`,
          tuzak:
            op === "UNION ALL"
              ? [[0, ["UNION"], "UNION yinelenen satırları siler."]]
              : op === "UNION"
                ? [[0, ["UNION ALL"], "UNION ALL yinelenen satırları bırakır."]]
                : [],
          tablolar: [a.kaynak.tablo, b.kaynak.tablo],
        };
      }),
      bIki("Sorguların yeri", "Hangi işlemde sıra sonucu değiştirir?", (r) => {
        const [a, b] = pick(r, UYUMLU);
        const op = pick(r, KUME);
        return {
          a: kume(a, op, b),
          b: kume(b, op, a),
          tablolar: [a.kaynak.tablo, b.kaynak.tablo],
          neden:
            "UNION, UNION ALL ve INTERSECT’te iki sorgunun yeri satırları değiştirmez. EXCEPT hangi listeden çıkarıldığına bağlıdır.",
        };
      }),
      bHavuz(
        "Hatalı birleştirme",
        "Sütun sayısını, türleri ve ORDER BY’ın yerini denetle.",
        [
          {
            soru: "Sorgu neden hata verir?",
            kod: [
              "SELECT AdSoyad, Sehir",
              "FROM Musteri",
              "UNION",
              "SELECT Ad",
              "FROM Tedarikci;",
            ],
            tablolar: [Musteri, Tedarikci],
            dogru: "İki sorguda sütun sayısı farklı.",
            yanlis: {
              "Sütun adları aynı değil.":
                "Adların aynı olması gerekmez; ilk sorgununki kullanılır.",
              "Tablolar arasında yabancı anahtar yok.":
                "Küme işlemleri ilişki istemez.",
            },
            neden: "SELECT Ad, Sehir yazılırsa sütun sayısı eşitlenir.",
          },
          {
            soru: "İki şubenin cirosu 100 + 100 = 200 olmalıyken 100 çıktı. Neden?",
            kod: [
              "SELECT SUM(Tutar) AS Ciro",
              "FROM (",
              "    SELECT Tutar FROM SubeA",
              "    UNION",
              "    SELECT Tutar FROM SubeB",
              ") AS x;",
            ],
            dogru: "UNION, eşit tutarlı iki satırı teke indirdi.",
            yanlis: {
              "SUM yalnız ilk tabloyu topladı.": "SUM birleşmiş sonucu toplar.",
              "Alt sorguda SUM kullanılamaz.": "SUM zaten dıştadır.",
            },
            neden: "UNION ALL iki satırı da korur.",
          },
          {
            soru: "İki sorgunun da NULL şehir döndürdüğü yerde INTERSECT ne yapar?",
            dogru: "NULL satırını ortak sayar ve sonuca yazar.",
            yanlis: {
              "NULL = NULL bilinmiyor olduğu için atlar.":
                "Bu kural WHERE ve ON için geçerlidir.",
              "Hata verir.": "NULL küme işlemlerinde kullanılabilir.",
            },
            neden: "Küme işlemleri iki NULL’u aynı değer kabul eder.",
          },
        ],
      ),
    ],
    zor: [
      bIki(
        "Aynı soruya iki yol",
        "NULL ve yinelenen satırlar iki yazımda aynı mı işleniyor?",
        (r) => {
          const c = pick(r, CIFTLER);
          const f = pick(r, [true, false]);
          return {
            a: kume(
              sut(c[0], c[1]),
              f ? "EXCEPT" : "INTERSECT",
              sut(c[3], c[4], c[1]),
            ),
            b: S({
              t: c[0],
              sec: [c[1]],
              kosul: icindeSor(c[1], S({ t: c[3], sec: [c[4]] }), f),
            }),
            tablolar: [c[0], c[3]],
            neden:
              "Alt sorguda NULL yoksa iki yol aynı sonucu verir. NULL varsa NOT IN boş kalır, EXCEPT ise doğru farkı bulur.",
          };
        },
      ),
      bAdet(
        "Süzülmüş kümeler",
        "Her sorgunun WHERE koşulunu ayrı uygula.",
        (r) => {
          const n = int(r, 1, 3);
          const [a, b] = pick(r, [
            [
              S({ t: Ogrenci, sec: ["Sehir"], kosul: kk("Sinif", ">=", n) }),
              sut(Musteri, "Sehir"),
            ],
            [
              S({
                t: Siparis,
                sec: ["MusteriId"],
                kosul: kk("SiparisId", "<=", 100 + 2 * n),
              }),
              sut(Musteri, "MusteriId"),
            ],
            [
              sut(Urun, "UrunId"),
              S({
                t: SiparisDetay,
                sec: ["UrunId"],
                kosul: kk("Adet", ">", n),
              }),
            ],
            [
              sut(Calisan, "CalisanId"),
              S({
                t: ProjeCalisan,
                sec: ["CalisanId"],
                kosul: kk("Saat", ">", 40 * n),
              }),
            ],
          ] as [Genis, Genis][]);
          return {
            q: kume(a, pick(r, KUME), b),
            tablolar: [a.kaynak.tablo, b.kaynak.tablo],
          };
        },
      ),
      bSonuc("Farkın yönü", "Sonuçtaki değer hangi listede yok?", (r) => {
        const [a, b] = pick(
          r,
          UYUMLU.map(([x, y]) =>
            pick(r, [
              [x, y],
              [y, x],
            ]),
          ) as [Genis, Genis][],
        );
        return {
          dogru: kume(a, "EXCEPT", b),
          yanlis: [
            [kume(b, "EXCEPT", a), "Çıkarma ters yönde yapılmış."],
            [kume(a, "INTERSECT", b), "Ortaklar gelmiş."],
            [kume(a, "UNION", b), "Bütün değerler gelmiş."],
          ],
          tablolar: [a.kaynak.tablo, b.kaynak.tablo],
        };
      }),
    ],
    sources: [
      ms(
        "t-sql/language-elements/set-operators-union-transact-sql",
        "UNION",
        "Kurallar ve UNION ALL",
      ),
      ms(
        "t-sql/language-elements/set-operators-except-and-intersect-transact-sql",
        "EXCEPT and INTERSECT",
        "NULL değerler ve sütun kuralları",
      ),
    ],
  }),
  ders({
    mod: "T07",
    ad: "with-ile-cte",
    why: "İç içe üç parantezli bir sorguyu bir hafta sonra okumak zordur. WITH, ara sonuca bir ad verir; sorguyu yukarıdan aşağıya, adım adım okursun.",
    use: "Önce özetleyip sonra birleştirme, çok adımlı raporlar ve hiyerarşiler.",
    terms: [
      [
        "Ortak tablo ifadesi",
        "common table expression, CTE",
        "Tek bir komut boyunca geçerli olan adlandırılmış sorgu.",
      ],
      ["WITH", "with", "CTE tanımını başlatan sözcük."],
      [
        "Özyinelemeli CTE",
        "recursive CTE",
        "Kendi sonucunu kullanarak ilerleyen CTE.",
      ],
    ],
    intro: [
      {
        h: "Ara sonuca ad ver",
        p: [
          "Satis adlı CTE ürün başına toplamı bulur. Ana sorgu bu sonucu tablo gibi kullanır. Önce topladığın için birleştirmede satırlar çoğalmaz.",
        ],
        b: cte(TOPLAM[1] as [Cift, string, string]),
      },
      {
        h: "Ne kadar yaşar?",
        p: [
          "CTE yalnız hemen ardından gelen komutta geçerlidir. Veritabanına kaydedilmez. İkinci bir SELECT aynı adı bulamaz.",
        ],
      },
    ],
    sahne: cte(TOPLAM[0] as [Cift, string, string], "LEFT"),
    details: [
      {
        h: "Birden çok CTE",
        p: [
          "WITH bir kez yazılır, tanımlar virgülle ayrılır. Sonraki CTE öncekini kullanabilir.",
        ],
        kod: [
          "WITH Satis AS (",
          "    SELECT UrunId, SUM(Adet) AS Satilan",
          "    FROM SiparisDetay",
          "    GROUP BY UrunId",
          "),",
          "CokSatan AS (",
          "    SELECT UrunId, Satilan",
          "    FROM Satis",
          "    WHERE Satilan >= 4",
          ")",
          "SELECT u.Ad, c.Satilan",
          "FROM CokSatan AS c",
          "INNER JOIN Urun AS u ON u.UrunId = c.UrunId;",
        ],
      },
      {
        h: "Özete süzgeç uygulamak",
        p: [
          "CTE’de verdiğin takma adı ana sorgunun WHERE bölümünde kullanabilirsin.",
        ],
        b: cte(TOPLAM[2] as [Cift, string, string], "INNER", {
          kosul: kk("z.Kalan", ">", 20),
        }),
      },
      {
        h: "Kendini çağıran CTE",
        p: [
          "Özyinelemeli CTE, basamak sayısı bilinmeyen yönetici zinciri gibi yapıları izler. İlk sorgu başlangıcı, UNION ALL’dan sonraki sorgu bir sonraki basamağı verir. SQL Server varsayılan olarak 100 basamaktan sonra durur.",
        ],
        kod: ZINCIR,
      },
      {
        h: "CTE hız sağlar mı?",
        p: [
          "CTE öncelikle okunurluk içindir. Sonucu ayrıca saklamaz; iki kez kullanırsan sorgu iki kez çalışabilir.",
        ],
      },
    ],
    realWorld: [
      "Aylık rapor; aylık toplamlar, hedefler ve fark adlı üç CTE ile yazılır.",
      "Şirket şeması özyinelemeli CTE ile basamak basamak çıkarılır.",
    ],
    mistakes: [
      [
        "CTE’yi iki ayrı SELECT’te kullanmak",
        "Tanım betik boyunca geçerli sanılır.",
        "Tek komutta geçerlidir. Tekrar gerekiyorsa geçici tablo ya da görünüm kullan.",
      ],
      [
        "WITH’ten önceki komutu ; ile bitirmemek",
        "Noktalı virgül çoğu yerde isteğe bağlıdır.",
        "WITH’ten önce başka komut varsa onu ; ile bitir; yoksa yazım hatası alırsın.",
      ],
    ],
    kolay: [
      bAdet(
        "Ana sorgu kaç satır verir?",
        "Önce CTE’nin satırlarını yaz, sonra birleştir.",
        (r) => {
          const t = pick(r, TOPLAM);
          return { q: cte(t, pick(r, ["INNER", "LEFT"] as const)) };
        },
      ),
      bHucre(
        "CTE’nin değerini bul",
        "Adı verilen kaydın satırlarını topla ya da say.",
        (r) => {
          const t = pick(r, TOPLAM);
          const s = genis(cte(t)).sonuc?.satirlar ?? [];
          return {
            q: cte(t, "INNER", {
              kosul: kk(`a.${t[0][2]}`, "=", pick(r, s)[0] ?? null),
            }),
            yer: [[0, 1]],
          };
        },
      ),
      bHavuz(
        "CTE’nin ömrü",
        "CTE yalnız hemen ardından gelen komutta vardır.",
        [
          {
            soru: "İkinci SELECT neden “Invalid object name 'Ozet'” hatası verir?",
            kod: [
              "WITH Ozet AS (",
              "    SELECT KategoriId, COUNT(*) AS Adet",
              "    FROM Urun",
              "    GROUP BY KategoriId",
              ")",
              "SELECT Adet FROM Ozet;",
              "SELECT KategoriId FROM Ozet;",
            ],
            tablolar: [Urun],
            dogru: "CTE yalnız ilk SELECT için geçerliydi.",
            yanlis: {
              "KategoriId sütunu CTE’de yok.":
                "Sütun CTE’de var; ad artık tanınmıyor.",
              "CTE’de GROUP BY kullanılamaz.": "Kullanılabilir.",
            },
            neden:
              "Aynı ara sonucu birkaç komutta kullanmak için geçici tablo gerekir.",
          },
          {
            soru: "İki CTE nasıl tanımlanır?",
            dogru: "WITH A AS (…), B AS (…) SELECT …",
            yanlis: {
              "WITH A AS (…) WITH B AS (…) SELECT …":
                "WITH bir kez yazılır; tanımlar virgülle ayrılır.",
              "WITH A AS (…); B AS (…) SELECT …":
                "Noktalı virgül komutu bitirir.",
            },
            neden: "B, kendinden önce tanımlanan A’yı kullanabilir.",
          },
          {
            soru: "CTE nerede saklanır?",
            dogru: "Kalıcı olarak saklanmaz; tek komutun parçasıdır.",
            yanlis: {
              "Veritabanında yeni bir tablo olarak": "CREATE TABLE çalışmaz.",
              "Kullanıcının bilgisayarında dosya olarak":
                "Böyle bir dosya oluşmaz.",
            },
            neden: "Kalıcı ad vermek istersen görünüm (view) oluşturursun.",
          },
        ],
      ),
    ],
    orta: [
      bBosluk(
        "CTE’yi tamamla",
        "CTE’nin GROUP BY sütunu, birleştirmede kullanılan sütundur.",
        (r) => {
          const t = pick(r, TOPLAM);
          const [[a, k, , , f], oz, ad] = t;
          const tur = pick(r, [0, 1]);
          return tur
            ? {
                q: cte(t),
                bosluk: [[`a.${k} = z.${f}`, `z.${f} = a.${k}`]],
                istek: `${a.ad} satırlarını, CTE’de hesaplanan özetle eşle.`,
                neden:
                  "CTE her anahtar için tek satır verdiğinden satır çoğalmaz.",
                tuzak: [
                  [
                    0,
                    [`a.${k} = z.${ad}`],
                    "Özet değeriyle değil, anahtarla eşle.",
                  ],
                ],
              }
            : {
                q: cte(t),
                bosluk: [[`GROUP BY ${f}`]],
                istek: `Ozet adlı CTE her ${f} için ${oz} hesaplasın.`,
                neden: "Her anahtar için tek satır oluşur.",
                tuzak: [
                  [
                    0,
                    [`GROUP BY ${ad}`],
                    "Takma ad GROUP BY içinde kullanılamaz.",
                  ],
                ],
              };
        },
      ),
      bSonuc(
        "Süzülmüş özet",
        "Sınırın hangi yanında kalan değerler gelmiş?",
        (r) => {
          const t = pick(r, TOPLAM);
          const n = pick(r, cteDeger(t));
          const y = (op: Islec) =>
            cte(t, "INNER", { kosul: kk(`z.${t[2]}`, op, n) });
          const op = pick(r, [">=", "<"] as const);
          return {
            dogru: y(op),
            yanlis: [
              [y(op === "<" ? ">=" : "<"), "Karşılaştırma ters."],
              [y(op === "<" ? "<=" : ">"), "Sınır değer yanlış tarafta."],
              [cte(t), "Süzgeç uygulanmamış."],
            ],
          };
        },
      ),
      bIki(
        "INNER mi, LEFT mi?",
        "Özette hiç satırı olmayan ana kayıt var mı?",
        (r) => {
          const t = pick(r, TOPLAM);
          const n = pick(r, [undefined, ...cteDeger(t)]);
          const k = n === undefined ? undefined : kk(`z.${t[2]}`, ">=", n);
          return {
            a: cte(t, "INNER", { kosul: k }),
            b: cte(t, "LEFT", { kosul: k }),
            neden:
              "LEFT JOIN, özeti olmayan kaydı NULL ile tutar; özet sütununa yazılan WHERE koşulu bu satırları yine eler.",
          };
        },
      ),
    ],
    zor: [
      bHucre(
        "Özetin özeti",
        "Önce her grubun değerini, sonra bu değerlerin özetini bul.",
        (r) => {
          const [[, , , c, f], oz, ad] = pick(r, TOPLAM);
          const ic = S({ t: c, sec: [f, o(oz, ad)], grup: [f] });
          return {
            q: S({
              t: tabloOlarak("Ozet", ic),
              ile: [{ ad: "Ozet", sorgu: ic }],
              sec: [
                o(
                  pick(r, [
                    `MAX(${ad})`,
                    `MIN(${ad})`,
                    `SUM(${ad})`,
                    "COUNT(*)",
                  ]),
                  "Sonuc",
                ),
              ],
            }),
          };
        },
      ),
      bHavuz(
        "Özyinelemeyi izle",
        "Başlangıç satırlarını yaz, sonra her turda bir basamak ekle.",
        [
          {
            soru: "Zincir’de Kerem Uçar’ın Basamak değeri kaçtır?",
            kod: ZINCIR,
            tablolar: [Calisan],
            dogru: "2",
            yanlis: {
              "1": "Basamak 1, Nur Aksoy’a doğrudan bağlı olanlardır.",
              "3": "Yönetici numarası basamak değildir.",
            },
            neden: "Nur Aksoy 0, Derya Polat 1, ona bağlı Kerem Uçar 2.",
          },
          {
            soru: "İlk SELECT’teki WHERE YoneticiId IS NULL ne işe yarar?",
            kod: ZINCIR,
            tablolar: [Calisan],
            dogru: "Zincirin başlayacağı en üst kişiyi seçer.",
            yanlis: {
              "Yöneticisi olmayanları sonuçtan çıkarır.":
                "Tam tersine, onlarla başlar.",
              "Döngünün 100 basamakta durmasını sağlar.":
                "Bu sınır SQL Server’ın varsayılan ayarıdır.",
            },
            neden:
              "UNION ALL’dan sonraki sorgu her turda bir önceki turun kişilerine bağlı olanları ekler.",
          },
          {
            soru: "Özyineleme ne zaman biter?",
            kod: ZINCIR,
            tablolar: [Calisan],
            dogru: "Bir tur hiç yeni satır üretmeyince",
            yanlis: {
              "Tablodaki satır sayısı kadar tur dönünce":
                "Tur sayısı basamak sayısına bağlıdır.",
              "Yalnız BREAK yazılınca": "BREAK, WHILE döngüsünde kullanılır.",
            },
            neden:
              "Veride döngü varsa (A, B’ye; B, A’ya bağlı) bitmez ve 100 basamak sınırında hata alınır.",
          },
        ],
      ),
      bIki(
        "CTE mi, doğrudan mı?",
        "İki yazım aynı grupları mı kuruyor?",
        (r) => {
          const t = pick(r, TOPLAM);
          const [[a, k, g, c, f], oz] = t;
          const b2 = oz.replace(/\((\w+)\)/, "(b.$1)");
          const grup = pick(r, [[`a.${k}`, `a.${g}`], [`a.${g}`]]);
          return {
            a: cte(t),
            b: S({
              t: a,
              takma: "a",
              birlesim: [
                {
                  tur: pick(r, ["INNER", "LEFT"] as const),
                  tablo: c,
                  ad: "b",
                  sol: `a.${k}`,
                  sag: `b.${f}`,
                },
              ],
              sec: [o(`a.${g}`, g), o(b2, t[2])],
              grup,
            }),
            neden:
              "Tek birleştirme varsa önce gruplamak ile sonra gruplamak aynı sonucu verir. LEFT JOIN eşsiz kaydı da ekler.",
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/queries/with-common-table-expression-transact-sql",
        "WITH common_table_expression",
        "Kurallar ve özyineleme",
      ),
    ],
  }),
];

export const LESSONS = listele(LISTE);
