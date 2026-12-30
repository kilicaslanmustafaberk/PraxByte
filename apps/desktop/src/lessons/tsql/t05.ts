/** T05: toplama fonksiyonları, GROUP BY, HAVING ve özetlerde NULL. */
import { int, type LessonContent, pick } from "../types.ts";
import {
  bAdet,
  bBosluk,
  bHavuz,
  bHucre,
  bIki,
  bSirala,
  bSonuc,
} from "./betikSor.ts";
import { genis } from "./genis.ts";
import {
  as,
  CAST,
  ders,
  HESAP,
  ISNULL,
  listele,
  lit,
  MONTH,
  o,
  S,
  sonra,
} from "./kisa.ts";
import { bos, kk, ms, siniflaSor } from "./ortak.ts";
import type { Tablo } from "./tablo.ts";
import {
  Calisan,
  Ders,
  DersKaydi,
  Devamsizlik,
  Kitap,
  Odunc,
  Ogrenci,
  ProjeCalisan,
  Siparis,
  SiparisDetay,
  StokHareketi,
  Urun,
} from "./veri.ts";

type R = () => number;
/** Gruplanabilir tablolar: [tablo, grup sütunu, sayı sütunu, "ne" ] */
const GRUP: [Tablo, string, string][] = [
  [Urun, "KategoriId", "Stok"],
  [Urun, "KategoriId", "Fiyat"],
  [Ogrenci, "BolumId", "Sinif"],
  [Ogrenci, "Sehir", "Sinif"],
  [Calisan, "DepartmanId", "Maas"],
  [SiparisDetay, "UrunId", "Adet"],
  [SiparisDetay, "SiparisId", "Adet"],
  [Kitap, "Yazar", "Sayfa"],
  [Kitap, "Yil", "Sayfa"],
  [DersKaydi, "DersId", "Vize"],
  [Odunc, "UyeId", "KitapId"],
  [ProjeCalisan, "ProjeId", "Saat"],
  [StokHareketi, "UrunId", "Miktar"],
];
const SAYI: [Tablo, string][] = [
  [Urun, "Stok"],
  [Kitap, "Sayfa"],
  [SiparisDetay, "Adet"],
  [ProjeCalisan, "Saat"],
  [Ders, "Kredi"],
  [Devamsizlik, "Saat"],
];
const NULLU: [Tablo, string][] = [
  [Ogrenci, "Ortalama"],
  [Ogrenci, "Sehir"],
  [DersKaydi, "Final"],
  [DersKaydi, "Vize"],
  [Kitap, "OduncAlan"],
  [Urun, "SonKullanma"],
  [Urun, "KategoriId"],
  [Odunc, "IadeTarihi"],
  [StokHareketi, "TedarikciId"],
  [Siparis, "MusteriId"],
  [Calisan, "DepartmanId"],
];
const satirSayisi = (t: Tablo) => t.satirlar.length;
const grupSor = (r: R, f: string) => {
  const [t, g, s] = pick(r, GRUP);
  return { t, g, s, ifade: f === "COUNT" ? "COUNT(*)" : `${f}(${s})` };
};

const LISTE: LessonContent[] = [
  ders({
    mod: "T05",
    ad: "count-sum-ve-avg",
    why: "“Kaç ürünümüz var, depoda toplam kaç adet bulunuyor, en pahalısı kaç lira?” soruları satır listesi değil, tek sayı ister. Bu sayıyı toplama fonksiyonları üretir.",
    use: "Gösterge ekranları, raporların toplam satırı ve günlük özetler.",
    terms: [
      [
        "Toplama fonksiyonu",
        "aggregate function",
        "Birçok satırdan tek değer üreten fonksiyon.",
      ],
      ["COUNT(*)", "count", "Satır sayısı."],
      [
        "Ortalama",
        "average, AVG",
        "Toplamın, NULL olmayan değer sayısına bölümü.",
      ],
    ],
    intro: [
      {
        h: "Çok satırdan tek satır",
        p: [
          "COUNT satırları sayar, SUM toplar, AVG ortalar, MIN en küçüğü, MAX en büyüğü verir. Tabloda kaç satır olursa olsun sonuç tek satırdır.",
        ],
        b: S({
          t: Urun,
          sec: [
            o("COUNT(*)", "UrunSayisi"),
            o("SUM(Stok)", "ToplamStok"),
            o("MIN(Fiyat)", "EnUcuz"),
            o("MAX(Fiyat)", "EnPahali"),
          ],
        }),
      },
      {
        h: "Önce süz, sonra hesapla",
        p: [
          "WHERE varsa hesap yalnız kalan satırlarla yapılır. Aşağıda stokta olmayanlar sayılmaz.",
        ],
        b: S({
          t: Urun,
          sec: [
            o("COUNT(*)", "Cesit"),
            sonra(CAST("AVG(Fiyat)", "decimal(10,2)"), "OrtalamaFiyat"),
          ],
          kosul: kk("Stok", ">", 0),
        }),
      },
    ],
    sahne: S({
      t: Urun,
      sec: [o("COUNT(*)", "Cesit"), o("SUM(Stok)", "ToplamStok")],
      kosul: kk("Fiyat", ">", 30),
    }),
    details: [
      {
        h: "Tam sayıların ortalaması tam sayıdır",
        p: [
          "AVG(Sinif) sütun tam sayı olduğu için ondalık kısmı atar. Ondalık istiyorsan önce türü değiştir: AVG(CAST(Sinif AS decimal(5,2))).",
        ],
        b: S({
          t: Ogrenci,
          sec: [
            o("AVG(Sinif)", "Kesik"),
            o("AVG(CAST(Sinif AS decimal(5,2)))", "Ondalikli"),
          ],
          ek: [CAST("Sinif", "decimal(5,2)")],
        }),
      },
      {
        h: "Farklı değerleri saymak",
        p: ["COUNT(DISTINCT sütun) her değeri bir kez sayar. NULL sayılmaz."],
        b: S({
          t: Kitap,
          sec: [o("COUNT(*)", "Kitap"), o("COUNT(DISTINCT Yazar)", "Yazar")],
        }),
      },
      {
        h: "Hesabın toplamı",
        p: [
          "SUM içine hesap yazabilirsin. Her satır için çarpım bulunur, sonra çarpımlar toplanır.",
        ],
        b: S({
          t: SiparisDetay,
          ek: [HESAP("Adet", "*", "BirimFiyat", "decimal(10,2)")],
          sec: [o("SUM(Adet * BirimFiyat)", "Tutar")],
          kosul: kk("SiparisId", "=", 101),
        }),
      },
      {
        h: "Hiç satır kalmazsa",
        p: [
          "WHERE bütün satırları elerse COUNT 0, SUM, AVG, MIN ve MAX ise NULL döndürür. Sonuç yine tek satırdır.",
        ],
        b: S({
          t: Urun,
          sec: [o("COUNT(*)", "Adet"), o("SUM(Stok)", "Toplam")],
          kosul: kk("Fiyat", ">", 1000),
        }),
      },
    ],
    realWorld: [
      "Kasa kapanışında günün satış sayısı ve toplam tutarı tek satırda çıkar.",
      "Kütüphane, elindeki farklı yazar sayısını COUNT(DISTINCT …) ile bulur.",
    ],
    mistakes: [
      [
        "SELECT Ad, MAX(Fiyat) FROM Urun yazmak",
        "En pahalı ürünün adını da getirir sanılır.",
        "Ad gruplanmadığı için hata alırsın. En pahalı ürün için ORDER BY Fiyat DESC ile TOP (1) kullan.",
      ],
      [
        "WHERE Fiyat = MAX(Fiyat) yazmak",
        "En büyüğü süzmek doğal görünür.",
        "Toplama fonksiyonu WHERE içinde kullanılamaz; WHERE satırlar gruplanmadan önce çalışır.",
      ],
    ],
    kolay: [
      bHucre(
        "Özeti hesapla",
        "Koşula uyan satırları işaretle, sonra hesapla.",
        (r) => {
          const [t, s] = pick(r, SAYI);
          const f = pick(r, ["SUM", "MIN", "MAX"]);
          const n = pick(r, t.satirlar)[
            t.sutunlar.findIndex((x) => x.ad === s)
          ] as number;
          return {
            q: S({
              t,
              sec: [o(`${f}(${s})`, "Sonuc")],
              kosul: kk(s, pick(r, [">=", "<="]), n),
            }),
          };
        },
      ),
      bHucre("Kaç satır, kaç farklı?", "Yinelenen değeri bir kez say.", (r) => {
        const [t, s] = pick(r, [
          [Kitap, "Yazar"],
          [Kitap, "Yil"],
          [Ogrenci, "BolumId"],
          [SiparisDetay, "UrunId"],
          [Siparis, "Durum"],
          [Calisan, "Maas"],
          [Urun, "Fiyat"],
          [ProjeCalisan, "ProjeId"],
        ] as [Tablo, string][]);
        return {
          q: S({
            t,
            sec: [o("COUNT(*)", "Satir"), o(`COUNT(DISTINCT ${s})`, "Farkli")],
          }),
          yer: [
            [0, 0],
            [0, 1],
          ],
        };
      }),
      siniflaSor(
        "Hangi fonksiyon?",
        "Her soru için uygun fonksiyonu seç.",
        "Sayı mı isteniyor, toplam mı, uç değer mi?",
        () => ({
          siniflar: ["COUNT", "SUM", "AVG", "MIN", "MAX"],
          durumlar: [
            ["Bugün kaç sipariş geldi?", "COUNT", "Satırlar sayılır."],
            ["Depoda toplam kaç ürün adedi var?", "SUM", "Stoklar toplanır."],
            ["En yüksek maaş ne kadar?", "MAX", "En büyük değer istenir."],
            [
              "İlk işe alınan kişinin işe giriş tarihi nedir?",
              "MIN",
              "Tarihlerde en küçük, en eskidir.",
            ],
            ["Bir kitap ortalama kaç sayfa?", "AVG", "Ortalama istenir."],
            [
              "En son sipariş hangi gün verildi?",
              "MAX",
              "Tarihlerde en büyük, en yenidir.",
            ],
            [
              "Kaç farklı şehirden müşteri var?",
              "COUNT",
              "DISTINCT ile sayılır.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bBosluk(
        "Özet sorgusunu tamamla",
        "Parantez içine sütun adı yazılır.",
        (r) => {
          const [t, ifade, istek, tuzak, ek] = pick(r, [
            [
              Urun,
              "SUM(Stok)",
              "Depodaki toplam ürün adedini bul.",
              "COUNT(Stok)",
            ],
            [Urun, "MAX(Fiyat)", "En yüksek fiyatı bul.", "TOP(Fiyat)"],
            [Kitap, "COUNT(*)", "Kütüphanedeki kitap sayısını bul.", "SUM(*)"],
            [
              Kitap,
              "COUNT(DISTINCT Yazar)",
              "Kaç farklı yazar olduğunu bul.",
              "COUNT(Yazar)",
            ],
            [
              Calisan,
              "MIN(IseGiris)",
              "En eski işe giriş tarihini bul.",
              "MAX(IseGiris)",
            ],
            [
              ProjeCalisan,
              "SUM(Saat)",
              "Projelerde çalışılan toplam saati bul.",
              "COUNT(Saat)",
            ],
            [
              SiparisDetay,
              "SUM(Adet * BirimFiyat)",
              "Bütün satırların toplam tutarını bul.",
              "SUM(Adet) * SUM(BirimFiyat)",
              "SUM(BirimFiyat * Adet)",
            ],
          ] as [Tablo, string, string, string, string?][]);
          return {
            q: S({
              t,
              sec: [o(ifade, "Sonuc")],
              ek: ifade.includes("* B")
                ? [HESAP("Adet", "*", "BirimFiyat", "decimal(10,2)")]
                : [],
            }),
            bosluk: [ek ? [ifade, ek] : [ifade]],
            istek,
            neden: `${ifade} bütün satırlardan tek değer üretir.`,
            tuzak: [[0, [tuzak], "Bu yazım istenen değeri vermez."]],
          };
        },
      ),
      bSonuc(
        "Özeti üreten sorgu",
        "Her sayıyı tablodan ayrı ayrı doğrula.",
        (r) => {
          const [t, s] = pick(r, SAYI);
          const n = pick(r, t.satirlar)[
            t.sutunlar.findIndex((x) => x.ad === s)
          ] as number;
          const f = pick(r, ["SUM", "MAX", "MIN"]);
          const y = (g: string, k: boolean) =>
            S({
              t,
              sec: [o("COUNT(*)", "Adet"), o(`${g}(${s})`, "Sonuc")],
              kosul: k ? kk(s, ">=", n) : undefined,
            });
          const [b, c] = ["SUM", "MAX", "MIN"].filter((x) => x !== f) as [
            string,
            string,
          ];
          return {
            dogru: y(f, true),
            yanlis: [
              [y(f, false), "WHERE yok; bütün satırlar hesaba girer."],
              [y(b, true), `${b} başka bir özettir.`],
              [y(c, true), `${c} başka bir özettir.`],
            ],
          };
        },
      ),
      bHavuz(
        "Neden hata, neden bu sayı?",
        "Satır değeri ile özet yan yana durabilir mi?",
        [
          {
            soru: "Bu sorgu neden hata verir?",
            kod: ["SELECT Ad, MAX(Fiyat)", "FROM Urun;"],
            tablolar: [Urun],
            dogru: "Ad ne gruplanmış ne de bir toplama fonksiyonunun içinde.",
            yanlis: {
              "MAX yalnız tam sayılarda çalışır.":
                "decimal ve tarihte de çalışır.",
              "En pahalı ürün iki tane olduğu için.":
                "Eşitlik olmasa da aynı hata gelirdi.",
            },
            neden:
              "Sonuç tek satır olacak; sekiz addan hangisinin yazılacağı belli değildir.",
          },
          {
            soru: "Sınıfların gerçek ortalaması 2,28 iken AVG(Sinif) neden 2 verir?",
            tablolar: [Ogrenci],
            kod: ["SELECT AVG(Sinif) AS Ortalama", "FROM Ogrenci;"],
            dogru:
              "Sütun tam sayı; ortalama da tam sayı türünde, kesilerek gelir.",
            yanlis: {
              "NULL olan sınıflar sayılmamış.": "Sinif sütununda NULL yok.",
              "AVG her zaman aşağı yuvarlar.":
                "decimal sütunlarda ondalıklı sonuç verir.",
            },
            neden:
              "CAST(Sinif AS decimal(5,2)) ortalaması alınırsa ondalık kısım korunur.",
          },
          {
            soru: "Koşula hiçbir satır uymuyor. COUNT(*) ve SUM(Stok) ne verir?",
            dogru: "0 ve NULL",
            yanlis: {
              "0 ve 0": "Toplanacak değer yoksa SUM NULL verir.",
              "Hiç satır dönmez.":
                "GROUP BY yoksa sonuç her zaman tek satırdır.",
            },
            neden: "Toplamı 0 göstermek için ISNULL(SUM(Stok), 0) yazılır.",
          },
          {
            soru: "WHERE Maas = MAX(Maas) neden kullanılamaz?",
            dogru:
              "WHERE satır satır çalışır; o sırada özet henüz hesaplanmamıştır.",
            yanlis: {
              "MAX yalnız SELECT içinde yazılır.":
                "HAVING ve ORDER BY içinde de yazılabilir.",
              "= yerine LIKE gerekir.": "Sorun karşılaştırma işleci değildir.",
            },
            neden:
              "Bunu alt sorgu konusunda WHERE Maas = (SELECT MAX(Maas) …) ile çözeceksin.",
          },
        ],
      ),
    ],
    zor: [
      bHucre("Tutarı hesapla", "Her satırda çarp, sonra topla.", (r) => ({
        q: S({
          t: SiparisDetay,
          ek: [HESAP("Adet", "*", "BirimFiyat", "decimal(10,2)")],
          sec: [o("SUM(Adet * BirimFiyat)", "Tutar")],
          kosul: pick(r, [
            kk("SiparisId", "=", int(r, 101, 106)),
            kk("UrunId", "=", pick(r, [1, 3, 4, 7])),
            kk("Adet", ">=", int(r, 2, 4)),
          ]),
        }),
      })),
      bIki(
        "Özetleri karşılaştır",
        "Yinelenen ve sınırdaki değerlere bak.",
        (r) => {
          const [t, s] = pick(r, [
            [Kitap, "Yil"],
            [Ogrenci, "BolumId"],
            [SiparisDetay, "UrunId"],
            [Urun, "Stok"],
            [Kitap, "Sayfa"],
            [Calisan, "Maas"],
            [Calisan, "IseGiris"],
          ] as [Tablo, string][]);
          const [a, b, neden] = pick(r, [
            [
              `COUNT(${s})`,
              `COUNT(DISTINCT ${s})`,
              "Yinelenen değer varsa DISTINCT daha küçük sayı verir; yoksa ikisi aynıdır.",
            ],
            ["COUNT(*)", `COUNT(${s})`, "Sütunda NULL yoksa ikisi aynıdır."],
          ] as [string, string, string][]);
          return {
            a: S({ t, sec: [o(a, "Sonuc")] }),
            b: S({ t, sec: [o(b, "Sonuc")] }),
            neden,
          };
        },
      ),
      bHucre(
        "Kesik ortalama",
        "Sütun tam sayıysa ondalık kısım atılır.",
        (r) => {
          const [t, s] = pick(r, SAYI);
          const k = pick(r, t.satirlar)[
            t.sutunlar.findIndex((x) => x.ad === s)
          ] as number;
          return {
            q: S({
              t,
              sec: [o(`AVG(${s})`, "Ortalama")],
              kosul: kk(s, pick(r, [">=", "<=", "<>"]), k),
            }),
            soru: "Sorgunun sonucunu hesapla. Sütunun türüne dikkat et.",
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/functions/aggregate-functions-transact-sql",
        "Aggregate Functions",
        "Kullanılabildiği yerler ve NULL",
      ),
      ms("t-sql/functions/avg-transact-sql", "AVG", "Dönüş türleri"),
      ms("t-sql/functions/count-transact-sql", "COUNT", "DISTINCT ve *"),
    ],
  }),
  ders({
    mod: "T05",
    ad: "group-by",
    why: "Toplam ürün sayısını buldun. Şimdi “her kategoride kaç ürün var?” diye soruyorsun. Bunun için satırları kategoriye göre ayırıp her grubu ayrı saymak gerekir.",
    use: "Bölüm, ay, şehir ya da ürün bazında rapor.",
    terms: [
      [
        "Gruplama",
        "GROUP BY",
        "Aynı değeri taşıyan satırları bir araya getirme.",
      ],
      ["Grup", "group", "Gruplama sütununda aynı değeri taşıyan satırlar."],
      ["Özet satırı", "summary row", "Her grup için sonuçta oluşan tek satır."],
    ],
    intro: [
      {
        h: "Her grup bir satır olur",
        p: [
          "GROUP BY KategoriId, aynı kategorideki ürünleri bir araya getirir. Toplama fonksiyonu her grup için ayrı hesaplanır.",
        ],
        b: S({
          t: Urun,
          sec: [
            "KategoriId",
            o("COUNT(*)", "UrunSayisi"),
            o("SUM(Stok)", "Stok"),
          ],
          grup: ["KategoriId"],
          sirala: [{ sutun: "KategoriId" }],
        }),
      },
      {
        h: "SELECT’te ne yazılabilir?",
        p: [
          "Gruplama sütunları ve toplama fonksiyonları yazılabilir. Ad gibi grupta farklı değerler alan bir sütunu yazarsan hata alırsın; grubun tek satırına hangi adın yazılacağı belli değildir.",
        ],
      },
    ],
    sahne: S({
      t: Ogrenci,
      sec: ["BolumId", o("COUNT(*)", "Ogrenci"), o("MAX(Sinif)", "EnUstSinif")],
      kosul: kk("Sinif", ">", 1),
      grup: ["BolumId"],
      sirala: [{ sutun: "BolumId" }],
    }),
    details: [
      {
        h: "NULL değerler tek gruptur",
        p: [
          "Kategorisi NULL olan ürünler kaybolmaz; hepsi bir grupta toplanır.",
        ],
      },
      {
        h: "İki sütuna göre gruplamak",
        p: [
          "GROUP BY BolumId, Sinif yazarsan her bölüm ve sınıf çifti ayrı grup olur. Grup sayısı artar, gruplar küçülür.",
        ],
        b: S({
          t: Ogrenci,
          sec: ["BolumId", "Sinif", o("COUNT(*)", "Ogrenci")],
          grup: ["BolumId", "Sinif"],
          sirala: [{ sutun: "BolumId" }, { sutun: "Sinif" }],
        }),
      },
      {
        h: "Hesaba göre gruplamak",
        p: [
          "Aylık rapor için ay parçasına göre gruplarsın. SELECT’te kullandığın hesabı GROUP BY içinde de aynen yaz; takma adı orada kullanamazsın.",
        ],
        b: S({
          t: Siparis,
          sec: [as(MONTH("Tarih"), "Ay"), o("COUNT(*)", "Siparis")],
          grup: ["MONTH(Tarih)"],
          sirala: [{ sutun: "Ay" }],
        }),
      },
      {
        h: "Gruplamak sıralamak değildir",
        p: [
          "Grupların sonuçta hangi sırada geleceği garanti edilmez. Sıra önemliyse ORDER BY ekle.",
        ],
      },
    ],
    realWorld: [
      "Okul, bölümlere göre öğrenci sayısını dönem başında yayımlar.",
      "Depo, ürün bazında giriş ve çıkışları toplayarak kalan miktarı bulur.",
    ],
    mistakes: [
      [
        "SELECT KategoriId, Ad, COUNT(*) … GROUP BY KategoriId yazmak",
        "Ürün adları da görünsün istenir.",
        "Ad’ı çıkar ya da MIN(Ad) gibi bir özet kullan. Adları tek tek istiyorsan gruplama yapma.",
      ],
      [
        "GROUP BY satırını WHERE’den önce yazmak",
        "Önce gruplamak gerekir sanılır.",
        "Yazım sırası: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY.",
      ],
    ],
    kolay: [
      bAdet(
        "Kaç grup oluşur?",
        "Sütundaki farklı değerleri say; NULL da bir gruptur.",
        (r) => {
          const { t, g, ifade } = grupSor(r, pick(r, ["COUNT", "SUM", "MAX"]));
          return {
            q: S({ t, sec: [g, o(ifade, "Ozet")], grup: [g] }),
            tuzak: [
              [
                satirSayisi(t),
                "Bu, tablonun satır sayısı. Aynı değerler tek satır olur.",
              ],
            ],
          };
        },
      ),
      bSonuc(
        "Özet tablosunu üret",
        "Sonuçtaki ilk sütun neye göre gruplandığını gösterir.",
        (r) => {
          const [t, g, s] = pick(r, GRUP);
          const y = (f: string) => S({ t, sec: [g, o(f, "Ozet")], grup: [g] });
          const [d, a, b] = pick(r, [
            ["COUNT(*)", `SUM(${s})`, `MAX(${s})`],
            [`SUM(${s})`, "COUNT(*)", `MIN(${s})`],
            [`MAX(${s})`, `SUM(${s})`, "COUNT(*)"],
          ]) as [string, string, string];
          return {
            dogru: y(d),
            yanlis: [
              [y(a), `${a} farklı bir özet verir.`],
              [y(b), `${b} farklı bir özet verir.`],
              [
                S({ t, sec: [o(d, "Ozet")] }),
                "GROUP BY yok; bütün tablo tek satıra iner.",
              ],
            ],
          };
        },
      ),
      siniflaSor(
        "SELECT’e yazılabilir mi?",
        "Sorguda GROUP BY BolumId var. Her ifade SELECT’te kullanılabilir mi?",
        "Grubun içinde tek değer alan ifadeler yazılabilir.",
        () => ({
          tablo: Ogrenci,
          kod: ["SELECT ...", "FROM Ogrenci", "GROUP BY BolumId;"],
          siniflar: ["Yazılabilir", "Hata verir"],
          durumlar: [
            ["BolumId", "Yazılabilir", "Gruplama sütunudur."],
            ["COUNT(*)", "Yazılabilir", "Toplama fonksiyonudur."],
            ["Ad", "Hata verir", "Grupta birden çok ad var."],
            ["MAX(Ortalama)", "Yazılabilir", "Grup başına tek değer üretir."],
            ["Sinif", "Hata verir", "Grupta farklı sınıflar olabilir."],
            [
              "MIN(Ad)",
              "Yazılabilir",
              "Alfabede ilk ad, grup için tek değerdir.",
            ],
            ["Sehir", "Hata verir", "Ne gruplanmış ne özetlenmiş."],
          ],
        }),
      ),
    ],
    orta: [
      bBosluk(
        "Gruplamayı yaz",
        "“Her … için” sözündeki sütun gruplanır.",
        (r) => {
          const [t, g, ifade, istek] = pick(r, [
            [
              Urun,
              "KategoriId",
              "COUNT(*)",
              "Her kategorideki ürün sayısını bul.",
            ],
            [
              Ogrenci,
              "Sehir",
              "COUNT(*)",
              "Her şehirden gelen öğrenci sayısını bul.",
            ],
            [
              Calisan,
              "DepartmanId",
              "MAX(Maas)",
              "Her departmandaki en yüksek maaşı bul.",
            ],
            [
              Kitap,
              "Yazar",
              "SUM(Sayfa)",
              "Her yazarın toplam sayfa sayısını bul.",
            ],
            [
              SiparisDetay,
              "UrunId",
              "SUM(Adet)",
              "Her üründen kaç adet satıldığını bul.",
            ],
            [
              Odunc,
              "UyeId",
              "COUNT(*)",
              "Her üyenin kaç kez kitap aldığını bul.",
            ],
            [
              ProjeCalisan,
              "ProjeId",
              "SUM(Saat)",
              "Her projede harcanan saati bul.",
            ],
          ] as [Tablo, string, string, string][]);
          const digeri = t.sutunlar.find(
            (x) => x.ad !== g && x.anahtar !== "PK",
          )?.ad as string;
          return {
            q: S({ t, sec: [g, o(ifade, "Ozet")], grup: [g] }),
            bosluk: [[`GROUP BY ${g}`]],
            istek,
            neden: `Sonuçta her ${g} değeri için bir satır oluşur.`,
            tuzak: [
              [
                0,
                [`GROUP BY ${digeri}`],
                "Yanlış sütun; “her … için” sözüne bak.",
              ],
              [
                0,
                [`ORDER BY ${g}`],
                "ORDER BY yalnız sıralar, satırları birleştirmez.",
              ],
            ],
          };
        },
      ),
      bHucre("Grubun değeri", "Önce WHERE ile ele, sonra grupla.", (r) => {
        const [t, g, s] = pick(
          r,
          GRUP.filter(([, , x]) => x !== "Vize"),
        );
        const gi = t.sutunlar.findIndex((x) => x.ad === g);
        const satir = t.satirlar.filter((x) => x[gi] !== null);
        const v = pick(r, satir)[gi] ?? null;
        const f = pick(r, ["COUNT(*)", `SUM(${s})`, `MIN(${s})`, `MAX(${s})`]);
        return {
          q: S({ t, sec: [g, o(f, "Ozet")], kosul: kk(g, "=", v), grup: [g] }),
          yer: [[0, 1]],
        };
      }),
      bIki(
        "Süzmenin etkisi",
        "Süzme bir grubu tamamen yok edebilir mi?",
        (r) => {
          const [t, g, s] = pick(r, GRUP.slice(0, 10));
          const si = t.sutunlar.findIndex((x) => x.ad === s);
          const n = pick(
            r,
            t.satirlar.filter((x) => x[si] !== null),
          )[si] as number;
          const f = pick(r, ["COUNT(*)", `MAX(${s})`]);
          return {
            a: S({ t, sec: [g, o(f, "Ozet")], grup: [g] }),
            b: S({
              t,
              sec: [g, o(f, "Ozet")],
              kosul: kk(s, ">=", n),
              grup: [g],
            }),
            neden:
              "WHERE gruplamadan önce çalışır. Elenen satırlar özeti değiştirebilir; bütün satırları elenen grup sonuçta hiç görünmez.",
          };
        },
      ),
    ],
    zor: [
      bAdet("İki sütunla gruplama", "Farklı değer çiftlerini listele.", (r) => {
        const [t, a, b] = pick(r, [
          [Ogrenci, "BolumId", "Sinif"],
          [Ogrenci, "Sinif", "Sehir"],
          [Kitap, "Yazar", "Yil"],
          [Odunc, "UyeId", "KitapId"],
          [Siparis, "MusteriId", "Durum"],
          [Siparis, "Durum", "Tarih"],
          [Calisan, "DepartmanId", "YoneticiId"],
          [SiparisDetay, "UrunId", "Adet"],
        ] as [Tablo, string, string][]);
        const tek = genis(S({ t, sec: [a], grup: [a] })).sonuc?.satirlar.length;
        return {
          q: S({ t, sec: [a, b, o("COUNT(*)", "Adet")], grup: [a, b] }),
          tuzak: [[tek ?? 0, `Bu, yalnız ${a} sütununa göre grup sayısıdır.`]],
        };
      }),
      bHavuz(
        "Hatalı gruplamayı bul",
        "Yazım sırasını ve SELECT listesini kontrol et.",
        [
          {
            soru: "Her kategorinin ürün sayısı isteniyor. Sorgudaki hata nedir?",
            kod: [
              "SELECT KategoriId, Ad, COUNT(*) AS Adet",
              "FROM Urun",
              "GROUP BY KategoriId;",
            ],
            tablolar: [Urun],
            dogru: "Ad gruplanmadığı hâlde SELECT’te yazılmış.",
            yanlis: {
              "COUNT(*) yerine COUNT(Ad) yazılmalı.": "Hata COUNT’ta değildir.",
              "GROUP BY, FROM’dan önce gelmeli.": "Sırası doğru.",
            },
            neden: "Ad listeden çıkarılınca sorgu çalışır.",
          },
          {
            soru: "Ad, GROUP BY’a da eklenirse kategori başına sayı çıkar mı?",
            kod: [
              "SELECT KategoriId, Ad, COUNT(*) AS Adet",
              "FROM Urun",
              "GROUP BY KategoriId, Ad;",
            ],
            tablolar: [Urun],
            dogru: "Hayır; her ürün ayrı grup olur ve sayılar 1 çıkar.",
            yanlis: {
              "Evet; hata giderildiği için sonuç doğrudur.":
                "Hatanın gitmesi sonucun istenen sonuç olduğunu göstermez.",
              "Hayır; sorgu yine hata verir.": "Yazım artık geçerlidir.",
            },
            neden: "Grup, iki sütunun birlikte aynı olduğu satırlardan oluşur.",
          },
          {
            soru: "GROUP BY Ay yazınca neden hata gelir?",
            kod: [
              "SELECT MONTH(Tarih) AS Ay, COUNT(*) AS Adet",
              "FROM Siparis",
              "GROUP BY Ay;",
            ],
            tablolar: [Siparis],
            dogru: "Takma ad SELECT’te oluşur; GROUP BY ondan önce işlenir.",
            yanlis: {
              "MONTH gruplamada kullanılamaz.":
                "GROUP BY MONTH(Tarih) geçerlidir.",
              "Ay ayrılmış bir sözcüktür.":
                "Ay özel bir T-SQL sözcüğü değildir.",
            },
            neden:
              "GROUP BY MONTH(Tarih) yazılır. ORDER BY ise takma adı kullanabilir.",
          },
        ],
      ),
      bSonuc(
        "Hareketleri özetle",
        "Artı ve eksi miktarların toplamına bak.",
        (r) => {
          const y = (f: string, kosul?: ReturnType<typeof kk>) =>
            S({
              t: StokHareketi,
              sec: ["UrunId", o(f, "Sonuc")],
              kosul,
              grup: ["UrunId"],
            });
          const [d, a, b, c] = pick(r, [
            [
              y("SUM(Miktar)"),
              y("COUNT(*)"),
              y("SUM(Miktar)", kk("Miktar", ">", 0)),
              y("MAX(Miktar)"),
            ],
            [
              y("SUM(Miktar)", kk("Miktar", ">", 0)),
              y("SUM(Miktar)"),
              y("SUM(Miktar)", kk("Miktar", "<", 0)),
              y("COUNT(*)"),
            ],
            [
              y("SUM(Miktar)", kk("Miktar", "<", 0)),
              y("SUM(Miktar)"),
              y("MIN(Miktar)"),
              y("COUNT(*)", kk("Miktar", "<", 0)),
            ],
          ]) as [
            ReturnType<typeof y>,
            ReturnType<typeof y>,
            ReturnType<typeof y>,
            ReturnType<typeof y>,
          ];
          return {
            dogru: d,
            yanlis: [
              [a, "Çıkışlar ve girişler farklı ele alınmış."],
              [b, "Süzgeç ya da özet farklı."],
              [c, "Bu özet toplam vermez."],
            ],
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/queries/select-group-by-transact-sql",
        "GROUP BY",
        "Sütun ifadeleri, NULL ve sıralama",
      ),
      ms(
        "t-sql/queries/select-transact-sql",
        "SELECT",
        "Mantıksal işlem sırası",
      ),
    ],
  }),
  ders({
    mod: "T05",
    ad: "having",
    why: "“İkiden çok ürünü olan kategoriler” isteğinde koşul tek ürüne değil, grubun sayısına bağlıdır. WHERE satırları süzer; grupları HAVING süzer.",
    use: "Sık alışveriş yapan müşteriler, yüksek toplamlı ürünler ve yinelenen kayıtları bulma.",
    terms: [
      ["HAVING", "having", "Grupları, hesaplanan özete göre süzer."],
      ["WHERE", "WHERE", "Gruplamadan önce tek tek satırları eler."],
      [
        "Mantıksal işlem sırası",
        "logical processing order",
        "Sorgu bölümlerinin sonucu belirlerken izlediği sıra.",
      ],
    ],
    intro: [
      {
        h: "Grup kurulduktan sonra ele",
        p: [
          "HAVING, GROUP BY’dan sonra yazılır ve toplama fonksiyonu kullanabilir. Koşula uymayan grup sonuçtan çıkar.",
        ],
        b: S({
          t: Urun,
          sec: ["KategoriId", o("COUNT(*)", "UrunSayisi")],
          grup: ["KategoriId"],
          having: kk("COUNT(*)", ">=", 2),
        }),
      },
      {
        h: "WHERE ile birlikte",
        p: [
          "Önce WHERE satırları eler, kalanlar gruplanır, sonra HAVING grupları eler. Tek satıra bakarak karar verebiliyorsan koşulu WHERE’e yaz.",
        ],
      },
    ],
    sahne: S({
      t: Ogrenci,
      sec: [
        "BolumId",
        sonra(CAST("AVG(Ortalama)", "decimal(3,2)"), "BolumOrtalamasi"),
      ],
      kosul: bos("Ortalama", true),
      grup: ["BolumId"],
      having: kk("AVG(Ortalama)", ">=", 3),
      sirala: [{ sutun: "BolumId" }],
    }),
    details: [
      {
        h: "Bölümlerin işlenme sırası",
        p: [
          "Sorguyu SELECT ile başlatırsın, ama sonuç bu sırayla belirlenir: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY. Bu yüzden HAVING içinde SELECT’teki takma adı kullanamazsın; ORDER BY içinde kullanabilirsin.",
        ],
        tablo: {
          head: ["Sıra", "Bölüm", "Neyle çalışır?"],
          rows: [
            ["1", "FROM", "Tablonun satırları"],
            ["2", "WHERE", "Tek tek satırlar"],
            ["3", "GROUP BY", "Kalan satırlar"],
            ["4", "HAVING", "Gruplar"],
            ["5", "SELECT", "Kalan gruplar"],
            ["6", "ORDER BY", "Sonuç satırları"],
          ],
        },
      },
      {
        h: "Yinelenen kayıtları bulmak",
        p: [
          "Aynı değeri birden çok kez taşıyan kayıtlar COUNT(*) > 1 ile bulunur.",
        ],
        b: S({
          t: Ogrenci,
          sec: ["Ad", o("COUNT(*)", "Kisi")],
          grup: ["Ad"],
          having: kk("COUNT(*)", ">", 1),
        }),
      },
      {
        h: "GROUP BY olmadan HAVING",
        p: [
          "GROUP BY yoksa bütün tablo tek grup sayılır; HAVING ya o tek satırı bırakır ya da boş sonuç verir. Uygulamada az kullanılır.",
        ],
      },
    ],
    realWorld: [
      "Banka, bir günde beşten çok işlem yapılan hesapları inceler.",
      "Aynı e-posta ile açılmış birden çok üyelik COUNT(*) > 1 ile bulunur.",
    ],
    mistakes: [
      [
        "WHERE COUNT(*) > 2 yazmak",
        "Koşul olduğu için WHERE beklenir.",
        "Grubun sayısı için HAVING COUNT(*) > 2 yaz.",
      ],
      [
        "HAVING UrunSayisi >= 2 yazmak",
        "Takma ad SELECT’te görünüyor.",
        "Fonksiyonu yeniden yaz: HAVING COUNT(*) >= 2.",
      ],
    ],
    kolay: [
      bAdet(
        "Kaç grup kalır?",
        "Önce her grubun özetini yaz, sonra koşulu uygula.",
        (r) => {
          const { t, g, ifade } = grupSor(r, pick(r, ["COUNT", "MAX", "SUM"]));
          const oz = genis(S({ t, sec: [g, o(ifade, "X")], grup: [g] })).sonuc
            ?.satirlar as (number | null)[][];
          const dolu = oz.filter((x) => x[1] !== null);
          return {
            q: S({
              t,
              sec: [g, o(ifade, "Ozet")],
              grup: [g],
              having: kk(
                ifade,
                pick(r, [">", ">=", "<"]),
                pick(r, dolu)[1] as number,
              ),
            }),
            tuzak: [[oz.length, "Bu, süzmeden önceki grup sayısıdır."]],
          };
        },
      ),
      siniflaSor(
        "WHERE mi, HAVING mi?",
        "Her koşul nereye yazılır?",
        "Karar için tek satıra bakmak yetiyor mu?",
        () => ({
          siniflar: ["WHERE", "HAVING"],
          durumlar: [
            [
              "Fiyatı 50 liradan yüksek ürünler",
              "WHERE",
              "Tek ürüne bakarak karar verilir.",
            ],
            [
              "En az üç öğrencisi olan bölümler",
              "HAVING",
              "Grubun sayısı gerekir.",
            ],
            [
              "Toplam satışı 100 adedi geçen ürünler",
              "HAVING",
              "Toplam, gruptan sonra bilinir.",
            ],
            [
              "Kasım ayında verilen siparişler",
              "WHERE",
              "Her siparişin kendi tarihi yeter.",
            ],
            [
              "Ortalama maaşı 60.000’i geçen departmanlar",
              "HAVING",
              "Ortalama bir özettir.",
            ],
            [
              "İadesi yapılmamış ödünçler",
              "WHERE",
              "Her satırın kendi iade tarihi yeter.",
            ],
            [
              "Aynı adı taşıyan birden çok kişi",
              "HAVING",
              "COUNT(*) > 1 gerekir.",
            ],
          ],
        }),
      ),
      bSonuc(
        "Kalan grupları üret",
        "Sonuçta olmayan grupların özetine bak.",
        (r) => {
          const [t, g, s] = pick(r, GRUP.slice(0, 9));
          const n = int(r, 1, 2);
          const y = (
            having?: ReturnType<typeof kk>,
            kosul?: ReturnType<typeof kk>,
          ) =>
            S({ t, sec: [g, o("COUNT(*)", "Adet")], grup: [g], having, kosul });
          return {
            dogru: y(kk("COUNT(*)", ">", n)),
            yanlis: [
              [y(kk("COUNT(*)", "<=", n)), "Karşılaştırmanın yönü ters."],
              [y(), "HAVING yok; bütün gruplar gelir."],
              [
                y(undefined, kk(s, ">", n)),
                "Bu koşul grupları değil, satırları süzer.",
              ],
            ],
          };
        },
      ),
    ],
    orta: [
      bBosluk(
        "Grup koşulunu yaz",
        "Koşulda toplama fonksiyonunun kendisini yaz.",
        (r) => {
          const n = int(r, 2, 3);
          const [t, g, f, op, d, istek] = pick(r, [
            [
              Ogrenci,
              "BolumId",
              "COUNT(*)",
              ">=",
              n,
              `En az ${n} öğrencisi olan bölümler kalsın.`,
            ],
            [
              Kitap,
              "Yazar",
              "COUNT(*)",
              ">",
              1,
              "Birden çok kitabı olan yazarlar kalsın.",
            ],
            [
              SiparisDetay,
              "UrunId",
              "SUM(Adet)",
              ">",
              n + 1,
              `Toplam ${n + 1} adetten çok satılan ürünler kalsın.`,
            ],
            [
              Calisan,
              "DepartmanId",
              "MAX(Maas)",
              ">",
              60000,
              "En yüksek maaşı 60000’i geçen departmanlar kalsın.",
            ],
            [
              Odunc,
              "UyeId",
              "COUNT(*)",
              ">=",
              n,
              `En az ${n} kez kitap alan üyeler kalsın.`,
            ],
            [
              Urun,
              "KategoriId",
              "SUM(Stok)",
              "<",
              60,
              "Toplam stoğu 60’ın altında kalan kategoriler kalsın.",
            ],
          ] as [Tablo, string, string, ">" | ">=" | "<", number, string][]);
          const p = `HAVING ${f} ${op} ${d}`;
          return {
            q: S({
              t,
              sec: [g, o(f, "Ozet")],
              grup: [g],
              having: kk(f, op, d),
            }),
            bosluk: [
              op === ">="
                ? [p, `HAVING ${f} > ${d - 1}`]
                : op === ">" && d < 10
                  ? [p, `HAVING ${f} >= ${d + 1}`]
                  : [p],
            ],
            istek,
            neden: "Koşul grubun özetine bağlı olduğu için HAVING gerekir.",
            tuzak: [
              [
                0,
                [`WHERE ${f} ${op} ${d}`],
                "WHERE satırları süzer ve toplama fonksiyonu alamaz.",
              ],
              [
                0,
                [`HAVING Ozet ${op} ${d}`],
                "Takma ad HAVING içinde kullanılamaz.",
              ],
            ],
          };
        },
      ),
      bIki(
        "Koşulun yerini değiştir",
        "Koşul gruplama sütununda mı, başka sütunda mı?",
        (r) => {
          const [t, g, s] = pick(r, GRUP.slice(0, 9));
          const gi = t.sutunlar.findIndex((x) => x.ad === g);
          const v =
            pick(
              r,
              t.satirlar.filter((x) => x[gi] !== null),
            )[gi] ?? null;
          if (pick(r, [true, false])) {
            const k = kk(g, pick(r, ["=", "<>"]), v);
            return {
              a: S({ t, sec: [g, o("COUNT(*)", "Adet")], kosul: k, grup: [g] }),
              b: S({
                t,
                sec: [g, o("COUNT(*)", "Adet")],
                grup: [g],
                having: k,
              }),
              neden:
                "Koşul yalnız gruplama sütununu kullanıyorsa iki yazım aynı sonucu verir. WHERE daha açıktır ve satırları baştan eler.",
            };
          }
          const si = t.sutunlar.findIndex((x) => x.ad === s);
          const n = pick(r, t.satirlar)[si] as number;
          return {
            a: S({
              t,
              sec: [g, o(`MAX(${s})`, "EnBuyuk")],
              kosul: kk(s, ">=", n),
              grup: [g],
            }),
            b: S({
              t,
              sec: [g, o(`MAX(${s})`, "EnBuyuk")],
              grup: [g],
              having: kk(`MAX(${s})`, ">=", n),
            }),
            neden:
              "En büyük değeri sınırı geçen grup iki sorguda da kalır ve en büyük değer aynı bulunur. COUNT ya da SUM ile sonuçlar ayrılırdı.",
          };
        },
      ),
      bSirala(
        "İşlem sırası",
        "Bölümler sonucu belirlerken hangi sırayla işlenir?",
        "Satırlar gruplanmadan önce elenmelidir; sıralama en sondadır.",
        (r) =>
          pick(r, [
            ["FROM", "WHERE", "GROUP BY", "HAVING", "SELECT", "ORDER BY"],
            ["FROM", "WHERE", "GROUP BY", "HAVING"],
            ["WHERE", "GROUP BY", "SELECT", "ORDER BY"],
            ["FROM", "GROUP BY", "HAVING", "ORDER BY"],
          ]),
      ),
    ],
    zor: [
      bAdet(
        "WHERE ve HAVING birlikte",
        "WHERE’den sonra grupları yeniden kur.",
        (r) => {
          const [t, g, s] = pick(
            r,
            GRUP.filter(([, , x]) => x !== "Vize"),
          );
          const si = t.sutunlar.findIndex((x) => x.ad === s);
          const n = pick(r, t.satirlar)[si] as number;
          const m = int(r, 1, 2);
          const y = (k: boolean) =>
            S({
              t,
              sec: [g, o("COUNT(*)", "Adet")],
              kosul: k ? kk(s, pick(r, [">=", "<="]), n) : undefined,
              grup: [g],
              having: kk("COUNT(*)", ">=", m),
            });
          return {
            q: y(true),
            tuzak: [
              [
                genis(y(false)).sonuc?.satirlar.length ?? 0,
                "WHERE koşulunu uygulamadan grupladın.",
              ],
            ],
          };
        },
      ),
      bSonuc(
        "İki koşullu rapor",
        "Hangi koşul satırı, hangisi grubu eliyor?",
        (r) => {
          const n = pick(r, [12, 20, 30]);
          const m = pick(r, [1, 2]);
          const y = (k: boolean, h: boolean) =>
            S({
              t: Urun,
              sec: [
                "KategoriId",
                o("COUNT(*)", "Adet"),
                o("SUM(Stok)", "Stok"),
              ],
              kosul: k ? kk("Fiyat", ">", n) : undefined,
              grup: ["KategoriId"],
              having: h ? kk("COUNT(*)", ">=", m) : undefined,
            });
          const ters = S({
            t: Urun,
            sec: ["KategoriId", o("COUNT(*)", "Adet"), o("SUM(Stok)", "Stok")],
            grup: ["KategoriId"],
            having: kk("MAX(Fiyat)", ">", n),
          });
          return {
            dogru: y(true, true),
            yanlis: [
              [y(false, true), "Ucuz ürünler de sayıya girmiş."],
              [y(true, false), "Küçük gruplar elenmemiş."],
              [ters, "Bu koşul ürünü değil, grubun en pahalısını sınar."],
            ],
          };
        },
      ),
      bHavuz("Koşulu düzelt", "Koşul satıra mı, gruba mı ait?", [
        {
          soru: "Teslim edilen siparişler arasında birden çok siparişi olan müşteriler isteniyor. Hangi yazım doğrudur?",
          tablolar: [Siparis],
          dogru:
            "WHERE Durum = N'Teslim edildi' GROUP BY MusteriId HAVING COUNT(*) > 1",
          yanlis: {
            "WHERE COUNT(*) > 1 GROUP BY MusteriId HAVING Durum = N'Teslim edildi'":
              "İki koşulun yeri de ters.",
            "GROUP BY MusteriId HAVING COUNT(*) > 1 WHERE Durum = N'Teslim edildi'":
              "WHERE, GROUP BY’dan önce yazılır.",
          },
          neden:
            "Durum tek satırın bilgisidir, sipariş sayısı grubun bilgisidir.",
        },
        {
          soru: "HAVING Sinif > 2 neden hata verir?",
          kod: [
            "SELECT BolumId, COUNT(*) AS Adet",
            "FROM Ogrenci",
            "GROUP BY BolumId",
            "HAVING Sinif > 2;",
          ],
          tablolar: [Ogrenci],
          dogru: "Sinif gruplanmamış; grupta tek bir sınıf değeri yok.",
          yanlis: {
            "HAVING yalnız COUNT ile çalışır.":
              "SUM, AVG, MIN ve MAX da kullanılabilir.",
            "Sinif tinyint olduğu için karşılaştırılamaz.":
              "tinyint karşılaştırılabilir.",
          },
          neden: "Koşul tek öğrenciye aitse WHERE Sinif > 2 yazılır.",
        },
        {
          soru: "Koşul hem WHERE hem HAVING ile yazılabiliyorsa (ör. BolumId = 1) hangisini seçmelisin?",
          dogru:
            "WHERE; satırlar gruplanmadan önce elenir ve amaç daha açıktır.",
          yanlis: {
            "HAVING; daha sonra çalıştığı için daha doğrudur.":
              "Bu durumda sonuç aynıdır, doğruluk farkı yoktur.",
            "Fark etmez; ikisi de her koşulda aynıdır.":
              "Yalnız gruplama sütununa bağlı koşullarda aynıdır.",
          },
          neden: "HAVING’i özet gerektiren koşullara ayır.",
        },
      ]),
    ],
    sources: [
      ms(
        "t-sql/queries/select-having-transact-sql",
        "HAVING",
        "Kullanım ve örnek",
      ),
      ms(
        "t-sql/queries/select-transact-sql",
        "SELECT",
        "Mantıksal işlem sırası",
      ),
    ],
  }),
  ders({
    mod: "T05",
    ad: "ozet-fonksiyonlarinda-null",
    why: "Yedi öğrenciden ikisinin notu girilmemişse ortalama beşe mi, yediye mi bölünür? Bu soruyu yanlış cevaplayan rapor, sayıları doğru toplasa da yanlış karar verdirir.",
    use: "Not ortalaması, anket sonuçları, doluluk oranı ve eksik veri denetimi.",
    terms: [
      ["COUNT(sütun)", "count of values", "NULL olmayan değerlerin sayısı."],
      ["Yok sayma", "ignore nulls", "NULL değerin hesaba hiç alınmaması."],
      [
        "Doluluk oranı",
        "completeness",
        "Dolu değer sayısının satır sayısına oranı.",
      ],
    ],
    intro: [
      {
        h: "Özetler NULL’u atlar",
        p: [
          "COUNT(*) satırları, COUNT(sütun) dolu değerleri sayar. SUM, AVG, MIN ve MAX NULL değerleri yok sayar.",
        ],
        b: S({
          t: Ogrenci,
          sec: [
            o("COUNT(*)", "Ogrenci"),
            o("COUNT(Ortalama)", "NotuOlan"),
            sonra(CAST("AVG(Ortalama)", "decimal(3,2)"), "Ortalama"),
          ],
        }),
      },
      {
        h: "NULL yerine 0 koyarsan ortalama değişir",
        p: [
          "AVG(ISNULL(Ortalama, 0)) notu olmayanı 0 almış sayar ve toplamı yediye böler. İkisi farklı sorulardır; hangisinin istendiğini raporu isteyene sor.",
        ],
        b: S({
          t: Ogrenci,
          ek: [ISNULL("Ortalama", lit(0), "decimal(3,2)")],
          sec: [
            sonra(CAST("AVG(Ortalama)", "decimal(3,2)"), "NotuOlanlar"),
            o("AVG(ISNULL(Ortalama, 0))", "SifirSayarak"),
          ],
        }),
      },
    ],
    sahne: S({
      t: DersKaydi,
      sec: [
        "DersId",
        o("COUNT(*)", "Kayit"),
        o("COUNT(Final)", "FinaleGiren"),
        o("AVG(Final)", "Ortalama"),
      ],
      grup: ["DersId"],
      sirala: [{ sutun: "DersId" }],
    }),
    details: [
      {
        h: "Eksik sayısını bulmak",
        p: ["Eksik değer sayısı COUNT(*) - COUNT(sütun) farkıdır."],
      },
      {
        h: "Bir grubun bütün değerleri NULL ise",
        p: [
          "O grup için COUNT(sütun) 0, SUM ve AVG NULL olur. Grup yine sonuçta görünür.",
        ],
        b: S({
          t: Ogrenci,
          sec: [
            "Sinif",
            o("COUNT(Ortalama)", "NotuOlan"),
            o("MAX(Ortalama)", "EnYuksek"),
          ],
          grup: ["Sinif"],
          sirala: [{ sutun: "Sinif" }],
        }),
      },
      {
        h: "Uyarı iletisi",
        p: [
          "SQL Server, NULL atlanan özetlerde “Null value is eliminated by an aggregate or other SET operation.” uyarısını gösterebilir. Bu bir hata değildir; sonuç doğrudur.",
        ],
      },
    ],
    realWorld: [
      "Anket raporunda ortalama puanın yanında kaç kişinin cevapladığı da yazılır.",
      "Veri kalitesi denetiminde her sütunun dolu satır sayısı izlenir.",
    ],
    mistakes: [
      [
        "Üye sayısını COUNT(Eposta) ile bulmak",
        "Her üyenin e-postası var sanılır.",
        "Satır saymak için COUNT(*) kullan.",
      ],
      [
        "SUM(Ortalama) / COUNT(*) ile ortalama almak",
        "Ortalama, toplam bölü satır sayısı diye öğrenilir.",
        "Bu hesap NULL’ları 0 sayar. AVG ya da COUNT(Ortalama) kullan.",
      ],
    ],
    kolay: [
      bHucre(
        "COUNT(*) ile COUNT(sütun)",
        "NULL hücreleri say ve çıkar.",
        (r) => {
          const [t, s] = pick(r, NULLU);
          return {
            q: S({
              t,
              sec: [o("COUNT(*)", "Satir"), o(`COUNT(${s})`, "Dolu")],
            }),
            yer: [
              [0, 0],
              [0, 1],
            ],
          };
        },
      ),
      bSonuc("Hangi sayım?", "Eksik değer sayılmış mı?", (r) => {
        const [t, s] = pick(r, NULLU);
        const y = (f: string) => S({ t, sec: [o(f, "Sayi")] });
        const l = ["COUNT(*)", `COUNT(${s})`, `COUNT(DISTINCT ${s})`];
        const d = pick(r, l);
        return {
          dogru: y(d),
          yanlis: [
            ...l
              .filter((x) => x !== d)
              .map(
                (x) =>
                  [
                    y(x),
                    "NULL ve yinelenen değerlerin nasıl sayıldığını karşılaştır.",
                  ] as [ReturnType<typeof y>, string],
              ),
            [
              S({ t, sec: [o("COUNT(*)", "Sayi")], kosul: bos(s) }),
              "Yalnız eksik olanlar sayılıyor.",
            ],
          ],
        };
      }),
      siniflaSor(
        "NULL ne yapar?",
        "Üç değer var: 10, NULL, 20. Her ifadenin sonucunu seç.",
        "NULL’u listeden çıkarıp hesapla; COUNT(*) satır sayar.",
        () => ({
          siniflar: ["2", "3", "15", "30"],
          durumlar: [
            ["COUNT(*)", "3", "Üç satır vardır."],
            ["COUNT(Deger)", "2", "İki değer doludur."],
            ["SUM(Deger)", "30", "10 + 20."],
            ["AVG(Deger)", "15", "30 / 2; bölen dolu değer sayısıdır."],
            ["COUNT(DISTINCT Deger)", "2", "NULL sayılmaz."],
          ],
        }),
      ),
    ],
    orta: [
      bHucre(
        "Eksikli ortalama",
        "ISNULL yazılıysa NULL yerine 0 toplama girer ve satır sayıya katılır; yazılmamışsa NULL ne toplanır ne sayılır.",
        (r) => {
          const s = pick(r, ["Vize", "Final"]);
          const id = pick(r, [1, 2, 3]);
          const sifirla = pick(r, [true, false]) && id !== 3;
          const ifade = sifirla ? `AVG(ISNULL(${s}, 0))` : `AVG(${s})`;
          return {
            q: S({
              t: DersKaydi,
              ek: sifirla ? [ISNULL(s, lit(0), "int")] : [],
              sec: [o(ifade, "Ortalama")],
              kosul: kk("DersId", "=", id),
            }),
            soru: "Ortalamayı hesapla. Sütunlar tam sayıdır; ondalık kısım atılır.",
          };
        },
      ),
      bBosluk(
        "Eksikleri say",
        "COUNT’un iki biçimi arasındaki fark ne verir?",
        (r) => {
          const [t, s, ad] = pick(r, [
            [Ogrenci, "Ortalama", "notu girilmemiş öğrenci"],
            [Ogrenci, "Sehir", "şehri bilinmeyen öğrenci"],
            [DersKaydi, "Final", "finale girmemiş kayıt"],
            [Kitap, "OduncAlan", "rafta duran kitap"],
            [Urun, "SonKullanma", "son kullanma tarihi olmayan ürün"],
            [Odunc, "IadeTarihi", "henüz dönmemiş ödünç"],
          ] as [Tablo, string, string][]);
          const tur = pick(r, [0, 1]);
          return tur
            ? {
                q: S({ t, sec: [o(`COUNT(${s})`, "Dolu")] }),
                bosluk: [[`COUNT(${s})`]],
                istek: `${s} değeri dolu olan satırları, WHERE yazmadan say.`,
                neden: "COUNT(sütun) NULL değerleri saymaz.",
                tuzak: [
                  [0, ["COUNT(*)"], "COUNT(*) NULL olan satırı da sayar."],
                ],
              }
            : {
                q: S({ t, sec: [o("COUNT(*)", "Eksik")], kosul: bos(s) }),
                bosluk: [[`${s} IS NULL`]],
                istek: `Kaç ${ad} olduğunu bul.`,
                neden: "Önce eksik satırlar süzülür, sonra sayılır.",
                tuzak: [
                  [0, [`${s} = NULL`, `${s} = 0`], "NULL eşitlikle bulunmaz."],
                ],
              };
        },
      ),
      bHavuz("Raporu yorumla", "Hangi satırlar hesaba girdi?", [
        {
          soru: "On kişilik ankette 4 kişi puan vermiş ve ortalama 9 çıkmış. En doğru yorum hangisi?",
          dogru:
            "Puan veren 4 kişinin ortalaması 9; diğer 6 kişinin görüşü bilinmiyor.",
          yanlis: {
            "On kişinin ortalaması 9.": "NULL cevaplar ortalamaya girmedi.",
            "Diğer 6 kişi 0 vermiş.": "Cevap vermemek 0 vermek değildir.",
          },
          neden: "Ortalamanın yanında COUNT(Puan) da yazılmalıdır.",
        },
        {
          soru: "AVG(Final) ile SUM(Final) / COUNT(*) neden farklı çıktı?",
          tablolar: [DersKaydi],
          kod: ["SELECT AVG(Final), SUM(Final) / COUNT(*)", "FROM DersKaydi;"],
          dogru: "Final sütununda NULL var; COUNT(*) onları da sayıyor.",
          yanlis: {
            "SUM, NULL olunca 0 döndürür.": "SUM NULL’ları atlar, 0 döndürmez.",
            "AVG en yüksek ve en düşük notu atar.":
              "Böyle bir davranış yoktur.",
          },
          neden: "SUM(Final) / COUNT(Final) yazılırsa AVG ile aynı olur.",
        },
        {
          soru: "Bir grupta SUM(Final) NULL çıktı. Ne anlama gelir?",
          dogru: "Gruptaki bütün Final değerleri NULL’dur.",
          yanlis: {
            "Gruptaki değerlerden en az biri NULL’dur.":
              "Tek bir NULL toplamı bozmaz; atlanır.",
            "Toplam 0’dır.": "0 ile NULL farklıdır.",
          },
          neden: "Toplanacak hiçbir değer olmadığında SUM NULL verir.",
        },
      ]),
    ],
    zor: [
      bIki(
        "Sıfırlamak neyi değiştirir?",
        "Özet NULL’u atlıyor mu, sayıyor mu?",
        (r) => {
          const s = pick(r, ["Vize", "Final"]);
          const f = pick(r, ["AVG", "SUM", "COUNT", "MIN", "MAX"]);
          const id = pick(r, [1, 2, 3]);
          const k = kk("DersId", pick(r, ["=", "<>"]), id);
          return {
            a: S({ t: DersKaydi, sec: [o(`${f}(${s})`, "Sonuc")], kosul: k }),
            b: S({
              t: DersKaydi,
              ek: [ISNULL(s, lit(0), "int")],
              sec: [o(`${f}(ISNULL(${s}, 0))`, "Sonuc")],
              kosul: k,
            }),
            neden:
              "0 eklemek toplamı ve en büyüğü değiştirmez; sayıyı, ortalamayı ve en küçüğü değiştirebilir. Eksik değer yoksa hiçbiri değişmez.",
          };
        },
      ),
      bAdet("Eksik sayısıyla süz", "Her grupta dolu değerleri say.", (r) => {
        const [t, g, s] = pick(r, [
          [Ogrenci, "Sinif", "Ortalama"],
          [Ogrenci, "BolumId", "Ortalama"],
          [DersKaydi, "DersId", "Final"],
          [DersKaydi, "OgrenciNo", "Final"],
          [Kitap, "Yazar", "OduncAlan"],
          [Urun, "KategoriId", "SonKullanma"],
          [StokHareketi, "UrunId", "TedarikciId"],
        ] as [Tablo, string, string][]);
        const f = `COUNT(${s})`;
        return {
          q: S({
            t,
            sec: [g, o(f, "Dolu")],
            grup: [g],
            having: kk(f, pick(r, ["=", ">", ">="]), int(r, 0, 1)),
          }),
        };
      }),
      bHucre(
        "Kayıt ve not",
        "Aynı grupta satır sayısı ile dolu değer sayısı farklı olabilir.",
        (r) => {
          const [t, g, s] = pick(r, [
            [Ogrenci, "BolumId", "Ortalama"],
            [DersKaydi, "DersId", "Final"],
            [Kitap, "Yazar", "OduncAlan"],
            [StokHareketi, "UrunId", "TedarikciId"],
          ] as [Tablo, string, string][]);
          const gi = t.sutunlar.findIndex((x) => x.ad === g);
          return {
            q: S({
              t,
              sec: [g, o("COUNT(*)", "Satir"), o(`COUNT(${s})`, "Dolu")],
              kosul: kk(g, "=", pick(r, t.satirlar)[gi] ?? null),
              grup: [g],
            }),
            yer: [
              [0, 1],
              [0, 2],
            ],
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/functions/aggregate-functions-transact-sql",
        "Aggregate Functions",
        "NULL değerlerin yok sayılması",
      ),
      ms(
        "t-sql/functions/count-transact-sql",
        "COUNT",
        "COUNT(*) ve COUNT(ifade)",
      ),
    ],
  }),
];

export const LESSONS = listele(LISTE);
