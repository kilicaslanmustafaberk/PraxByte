/** T03: ORDER BY ile sıralama ve TOP ile ilk satırlar. */
import { int, type LessonContent, pick } from "../types.ts";
import {
  adetSor,
  adSutunlari,
  bos,
  boslukSor,
  dersler,
  ilkSatirSor,
  kk,
  ms,
  secSor,
} from "./ortak.ts";
import { uygulama } from "./pekistirme.ts";
import { sorguSonucu, type Tablo } from "./tablo.ts";
import { Calisan, Kitap, Ogrenci, Urun } from "./veri.ts";

/** Değerleri birbirinden farklı sütunlar: ilk ve son satır tektir. */
const TEKIL: [Tablo, string][] = [
  [Urun, "Stok"],
  [Kitap, "Sayfa"],
  [Kitap, "Ad"],
  [Ogrenci, "Soyad"],
  [Calisan, "IseGiris"],
  [Calisan, "AdSoyad"],
  [Urun, "Ad"],
];
const goster = (t: Tablo, s: string) => [
  ...new Set([adSutunlari(t).at(-1) as string, s]),
];

const LISTE: LessonContent[] = [
  {
    id: "tsql.t03-order-by",
    topic: "tsql.T03.order-by",
    why: "Fiyat listesini ucuzdan pahalıya, haberleri yeniden eskiye görmek istersin. Sorguda sıralama yazmazsan SQL Server hangi sırayla vereceğine söz vermez.",
    use: "Listeler, raporlar, sıralama başlığı olan tablolar ve “en yeni” ya da “en pahalı” istekleri.",
    terms: [
      {
        tr: "ORDER BY",
        en: "order by",
        meaning: "Sonuç satırlarını verilen sütunlara göre dizer.",
      },
      {
        tr: "Artan sıra",
        en: "ascending, ASC",
        meaning:
          "Küçükten büyüğe, A’dan Z’ye, eskiden yeniye. Yazılmazsa bu geçerlidir.",
      },
      {
        tr: "Azalan sıra",
        en: "descending, DESC",
        meaning: "Büyükten küçüğe, Z’den A’ya, yeniden eskiye.",
      },
    ],
    intro: [
      {
        heading: "Sorgunun sonuna yazılır",
        paragraphs: [
          "ORDER BY en sona yazılır. Yön belirtmezsen küçükten büyüğe sıralar. Tersi için sütunun yanına DESC yaz.",
        ],
        sql: {
          sorgu: {
            tablo: Urun,
            sutunlar: ["Ad", "Fiyat"],
            sirala: [{ sutun: "Fiyat", azalan: true }, { sutun: "Ad" }],
          },
        },
      },
      {
        heading: "Eşitlikte ikinci ölçüt",
        paragraphs: [
          "Pirinç ile çamaşır suyunun fiyatı aynı. Yukarıdaki sorgu bu eşitliği ada bakarak bozar. İkinci ölçüt yalnız birincisi eşit olduğunda işe karışır.",
          "DESC yalnız yanına yazıldığı sütunu etkiler. ORDER BY Fiyat DESC, Ad yazımında fiyat azalan, ad artan sıradadır.",
        ],
      },
    ],
    sahne: {
      tablo: Kitap,
      sutunlar: ["Ad", "Yil", "Sayfa"],
      kosul: kk("Sayfa", ">", 100),
      sirala: [{ sutun: "Yil", azalan: true }, { sutun: "Sayfa" }],
    },
    details: [
      {
        heading: "Sıralama yazmazsan sıra garanti değildir",
        paragraphs: [
          "Bugün satırlar eklenme sırasıyla geliyor gibi görünebilir. Yeni bir dizin eklenince ya da tablo büyüyünce bu sıra değişebilir. Sıra önemliyse ORDER BY yaz.",
        ],
      },
      {
        heading: "NULL nerede durur?",
        paragraphs: [
          "SQL Server sıralarken NULL değeri en küçük kabul eder: artan sırada en başta, azalan sırada en sonda görünür.",
        ],
        sql: {
          sorgu: {
            tablo: Ogrenci,
            sutunlar: ["Ad", "Ortalama"],
            sirala: [{ sutun: "Ortalama" }, { sutun: "Ad" }],
          },
        },
      },
      {
        heading: "Türkçe harflerin sırası",
        paragraphs: [
          "Metin sırasını harmanlama belirler. Turkish_CI_AS alfabeyi Türkçe sıralar: Ç harfi C ile D arasında, İ harfi I harfinden sonra gelir. Başka bir harmanlamada sıra farklı olabilir.",
        ],
        sql: {
          sorgu: { tablo: Urun, sutunlar: ["Ad"], sirala: [{ sutun: "Ad" }] },
        },
      },
    ],
    realWorld: [
      "Banka hesap hareketleri yeniden eskiye dizilir; aynı saniyedeki iki işlem için işlem numarası ikinci ölçüt olur.",
      "Sınıf listesi önce soyada, sonra ada göre sıralanır.",
    ],
    mistakes: [
      {
        mistake: "ORDER BY Fiyat, Ad DESC yazıp ikisinin de azalacağını sanmak",
        why: "DESC en sonda durduğu için hepsini etkiler gibi görünür.",
        fix: "Her sütuna ayrı yaz: ORDER BY Fiyat DESC, Ad DESC.",
      },
      {
        mistake: "ORDER BY satırını WHERE satırından önce yazmak",
        why: "Önce sıralamak gerekir sanılır.",
        fix: "Yazım sırası: SELECT, FROM, WHERE, ORDER BY.",
      },
    ],
    exercises: uygulama(
      "order",
      [
        ilkSatirSor(
          "İlk satır",
          "Yön yazmıyorsa küçükten büyüğe sıralanır.",
          (r) => {
            const [t, s] = pick(r, TEKIL);
            return {
              tablo: t,
              sutunlar: goster(t, s),
              sirala: [{ sutun: s, azalan: pick(r, [true, false]) }],
            };
          },
        ),
        boslukSor(
          "Sıralamayı yaz",
          "Büyükten küçüğe için sütunun yanına bir sözcük daha gerekir.",
          (r) => {
            const [istek, t, s, az] = pick(r, [
              ["Ürünleri pahalıdan ucuza", Urun, "Fiyat", true],
              ["Ürünleri ucuzdan pahalıya", Urun, "Fiyat", false],
              ["Kitapları yeniden eskiye", Kitap, "Yil", true],
              ["Kitapları kısadan uzuna", Kitap, "Sayfa", false],
              [
                "Çalışanları işe ilk girenden son girene",
                Calisan,
                "IseGiris",
                false,
              ],
              [
                "Çalışanları maaşı yüksek olandan düşük olana",
                Calisan,
                "Maas",
                true,
              ],
              ["Öğrencileri soyadına göre alfabetik", Ogrenci, "Soyad", false],
            ] as [string, Tablo, string, boolean][]);
            return {
              soru: `${istek} sırala.`,
              tablo: t,
              kod: [
                `SELECT ${goster(t, s).join(", ")}`,
                `FROM ${t.ad}`,
                "___;",
              ],
              kabul: [
                az
                  ? [`ORDER BY ${s} DESC`]
                  : [`ORDER BY ${s}`, `ORDER BY ${s} ASC`],
              ],
              tuzak: [
                {
                  blank: 0,
                  values: az
                    ? [`ORDER BY ${s}`, `ORDER BY ${s} ASC`]
                    : [`ORDER BY ${s} DESC`],
                  message: "Yön ters.",
                },
                {
                  blank: 0,
                  values: [`ORDER ${s}`, `SORT BY ${s}`],
                  message: "Sıralama sözcüğü iki parçadır: ORDER BY.",
                },
              ],
              neden: az
                ? "DESC büyükten küçüğe sıralar."
                : "Yön yazılmazsa ASC geçerlidir.",
            };
          },
        ),
      ],
      [
        ilkSatirSor(
          "İki ölçütle ilk satır",
          "İkinci sütuna yalnız ilk sütunu eşit olanlarda bak.",
          (r) => {
            const [t, a, b] = pick(r, [
              [Urun, "Fiyat", "Ad"],
              [Urun, "KategoriId", "Fiyat"],
              [Kitap, "Yazar", "Yil"],
              [Kitap, "Yil", "Sayfa"],
              [Ogrenci, "Sinif", "Soyad"],
              [Ogrenci, "BolumId", "Sinif"],
              [Calisan, "Maas", "AdSoyad"],
            ] as [Tablo, string, string][]);
            return {
              tablo: t,
              sutunlar: [...new Set([adSutunlari(t).at(-1) as string, a, b])],
              sirala: [
                { sutun: a, azalan: pick(r, [true, false]) },
                { sutun: b, azalan: pick(r, [true, false]) },
              ],
            };
          },
        ),
        ilkSatirSor(
          "Son satır ve NULL",
          "SQL Server sıralarken NULL değeri en küçük sayar.",
          (r) => {
            const [t, s] = pick(r, [
              [Ogrenci, "Ortalama"],
              [Ogrenci, "Sehir"],
              [Urun, "SonKullanma"],
              [Urun, "KategoriId"],
              [Kitap, "OduncAlan"],
              [Calisan, "DepartmanId"],
            ] as [Tablo, string][]);
            const ad = t === Ogrenci ? "Soyad" : (adSutunlari(t)[0] as string);
            return {
              tablo: t,
              sutunlar: [ad, s],
              sirala: [
                { sutun: s, azalan: pick(r, [true, false]) },
                { sutun: ad },
              ],
            };
          },
          "son",
        ),
      ],
      [
        boslukSor(
          "İki yönlü sıralama",
          "Yön her sütunun yanına ayrı yazılır.",
          (r) => {
            const [istek, t, a, b, aD, bD] = pick(r, [
              [
                "fiyatı yüksek olandan başlayarak, fiyatı eşit olanları ada göre alfabetik",
                Urun,
                "Fiyat",
                "Ad",
                true,
                false,
              ],
              [
                "yeniden eskiye, aynı yılda uzun kitap önce",
                Kitap,
                "Yil",
                "Sayfa",
                true,
                true,
              ],
              [
                "sınıfı küçük olandan başlayarak, aynı sınıfta ortalaması yüksek olan önce",
                Ogrenci,
                "Sinif",
                "Ortalama",
                false,
                true,
              ],
              [
                "departman numarası artan, aynı departmanda maaşı yüksek olan önce",
                Calisan,
                "DepartmanId",
                "Maas",
                false,
                true,
              ],
            ] as [string, Tablo, string, string, boolean, boolean][]);
            const y = (s: string, d: boolean) =>
              d ? [`${s} DESC`] : [s, `${s} ASC`];
            return {
              soru: `Kayıtları şöyle sırala: ${istek}.`,
              tablo: t,
              kod: ["SELECT *", `FROM ${t.ad}`, "ORDER BY ___;"],
              kabul: [
                y(a, aD).flatMap((x) => y(b, bD).map((z) => `${x}, ${z}`)),
              ],
              tuzak:
                aD && bD
                  ? [
                      {
                        blank: 0,
                        values: [`${a}, ${b} DESC`],
                        message:
                          "DESC yalnız son sütunu etkiler; ilk sütun artan kalır.",
                      },
                    ]
                  : [
                      {
                        blank: 0,
                        values: [
                          `${b}${bD ? " DESC" : ""}, ${a}${aD ? " DESC" : ""}`,
                        ],
                        message:
                          "Ölçütlerin sırası ters; önce asıl ölçüt yazılır.",
                      },
                    ],
              neden: `Önce ${a}, eşitlikte ${b} karşılaştırılır.`,
            };
          },
        ),
        secSor(
          "Sıra garantisi",
          "Sorguda ORDER BY var mı, takma ad ne zaman oluşur?",
          [
            {
              soru: "Bu sorgu her çalıştığında ürünleri aynı sırayla mı verir?",
              dogru: "Garanti yoktur; ORDER BY yazılmamış.",
              yanlis: {
                "Evet, eklenme sırasıyla verir.":
                  "Böyle görünebilir, ama SQL Server bunun için söz vermez.",
                "Evet, birincil anahtara göre verir.":
                  "Sık görülür, garanti değildir.",
              },
              neden: "Sıra yalnız ORDER BY ile garanti edilir.",
              tablo: Urun,
              kod: ["SELECT Ad", "FROM Urun;"],
            },
            {
              soru: "Bu sorguda Yil hangi yönde sıralanır?",
              dogru: "Artan; DESC yalnız Sayfa sütununa aittir.",
              yanlis: {
                "Azalan; DESC ikisini de etkiler.":
                  "DESC yalnız yanındaki sütunu etkiler.",
              },
              neden: "Yönü yazılmayan sütun ASC kabul edilir.",
              tablo: Kitap,
              kod: [
                "SELECT Ad, Yil, Sayfa",
                "FROM Kitap",
                "ORDER BY Yil, Sayfa DESC;",
              ],
            },
            {
              soru: "Bu sorgu neden hata verir?",
              dogru: "WHERE, ORDER BY satırından önce yazılmalıdır.",
              yanlis: {
                "Sıralanan sütun süzülemez.":
                  "Aynı sütun hem süzülür hem sıralanır.",
                "DESC eksik.": "DESC zorunlu değildir.",
              },
              neden: "Yazım sırası SELECT, FROM, WHERE, ORDER BY biçimindedir.",
              tablo: Urun,
              kod: [
                "SELECT Ad, Fiyat",
                "FROM Urun",
                "ORDER BY Fiyat",
                "WHERE Fiyat > 20;",
              ],
            },
          ],
        ),
      ],
    ),
    sources: [
      ms(
        "t-sql/queries/select-order-by-clause-transact-sql",
        "ORDER BY clause",
        "Yön, NULL ve sıra garantisi",
      ),
    ],
  },
  {
    id: "tsql.t03-top",
    topic: "tsql.T03.top",
    why: "“En pahalı üç ürün” için bütün listeyi indirip kendin seçmen gerekmez. TOP, sonucun yalnız ilk satırlarını alır.",
    use: "En çok satanlar, son beş sipariş, en yüksek üç not ve büyük bir tabloya kısa bir bakış.",
    terms: [
      {
        tr: "TOP",
        en: "top",
        meaning: "Sonuçtan baştan belirtilen sayıda satır alır.",
      },
      {
        tr: "WITH TIES",
        en: "with ties",
        meaning: "Son sıradaki satırla eşit olanları da ekler.",
      },
    ],
    intro: [
      {
        heading: "Önce sırala, sonra al",
        paragraphs: [
          "TOP (3), sıralanmış sonucun ilk üç satırını alır. Sayı parantez içinde yazılır. “En pahalı” için azalan, “en ucuz” için artan sıralama gerekir.",
        ],
        sql: {
          sorgu: {
            tablo: Urun,
            sutunlar: ["Ad", "Fiyat"],
            ust: { n: 3 },
            sirala: [{ sutun: "Fiyat", azalan: true }, { sutun: "Ad" }],
          },
        },
      },
      {
        heading: "ORDER BY olmadan TOP",
        paragraphs: [
          "ORDER BY yazmazsan TOP hangi satırları vereceğine söz vermez. “Rastgele üç satır” da demek değildir; yalnız tanımsızdır. Tabloya kısaca bakmak için uygundur, “en” sözcüğü geçen istekler için değildir.",
        ],
      },
    ],
    sahne: {
      tablo: Calisan,
      sutunlar: ["AdSoyad", "Maas"],
      ust: { n: 3, esitlerle: true },
      sirala: [{ sutun: "Maas", azalan: true }],
    },
    details: [
      {
        heading: "Eşitlik varsa: WITH TIES",
        paragraphs: [
          "Maaşı en yüksek üç kişiyi isterken üçüncü ve dördüncü kişinin maaşı aynıysa TOP (3) birini dışarıda bırakır. WITH TIES eşit olanları da ekler; sonuç üçten çok satır olabilir. WITH TIES için ORDER BY zorunludur.",
          "Diğer çözüm, eşitliği bozacak ikinci bir ölçüt yazmaktır. O zaman tam üç satır gelir ve hangilerinin geleceği bellidir.",
        ],
        sql: {
          sorgu: {
            tablo: Calisan,
            sutunlar: ["AdSoyad", "Maas"],
            ust: { n: 3 },
            sirala: [{ sutun: "Maas", azalan: true }, { sutun: "AdSoyad" }],
          },
        },
      },
      {
        heading: "Mantıksal işlem sırası",
        paragraphs: [
          "Yazım sırası ile işlem sırası farklıdır. TOP en üstte yazılır, ama en son uygulanır: önce satırlar süzülür, sütunlar seçilir, sıralanır, sonra ilk satırlar alınır.",
        ],
        table: {
          head: ["Sıra", "Adım", "Ne olur?"],
          rows: [
            ["1", "FROM", "Tablo alınır"],
            ["2", "WHERE", "Satırlar süzülür"],
            ["3", "SELECT", "Sütunlar ve hesaplar oluşur"],
            ["4", "DISTINCT", "Tekrarlar kaldırılır"],
            ["5", "ORDER BY", "Satırlar dizilir"],
            ["6", "TOP", "İlk satırlar alınır"],
          ],
        },
      },
      {
        heading: "Sayfalama",
        paragraphs: [
          "“2. sayfadaki 10 ürün” gibi isteklerde TOP yetmez. T-SQL bunun için ORDER BY içinde OFFSET … FETCH yazımını sunar; ayrı bir derste işlenecek.",
        ],
      },
    ],
    realWorld: [
      "Ana sayfadaki “son eklenen 5 ürün” kutusu, ekleme tarihine göre azalan sıralı bir TOP (5) sorgusudur.",
      "Yarışma sonuçlarında üçüncülüğü iki kişi paylaşıyorsa WITH TIES ikisini de gösterir.",
    ],
    mistakes: [
      {
        mistake: "“En pahalı 3 ürün” için ORDER BY yazmamak",
        why: "TOP sözcüğü “en üst” gibi anlaşılır.",
        fix: "TOP büyüklüğe değil sıraya bakar. ORDER BY Fiyat DESC ekle.",
      },
      {
        mistake: "En ucuzu ararken DESC bırakmak",
        why: "Hazır sorgu kopyalanır.",
        fix: "En küçük için artan, en büyük için azalan sıra kullan.",
      },
    ],
    exercises: uygulama(
      "top",
      [
        boslukSor("İlk satırları al", "Sayı parantez içinde yazılır.", (r) => {
          const n = int(r, 2, 5);
          const [t, s, istek] = pick(r, [
            [Urun, "Fiyat", "En pahalı"],
            [Kitap, "Sayfa", "En uzun"],
            [Kitap, "Yil", "En yeni"],
            [Calisan, "Maas", "Maaşı en yüksek"],
            [Ogrenci, "Ortalama", "Ortalaması en yüksek"],
          ] as [Tablo, string, string][]);
          return {
            soru: `${istek} ${n} kaydı getir.`,
            tablo: t,
            kod: [
              `SELECT ___ ${goster(t, s).join(", ")}`,
              `FROM ${t.ad}`,
              `ORDER BY ${s} DESC;`,
            ],
            kabul: [[`TOP (${n})`, `TOP ${n}`]],
            tuzak: [
              {
                blank: 0,
                values: [`LIMIT ${n}`, `FIRST ${n}`],
                message: "Bu yazım başka bir ürüne ait; T-SQL TOP kullanır.",
              },
            ],
            neden: `Sonuç ${s} sütununa göre büyükten küçüğe dizilir, sonra ilk ${n} satır alınır.`,
          };
        }),
        ilkSatirSor(
          "TOP sonucunun son satırı",
          "Önce sırala, sonra yalnız istenen sayıda satırı bırak.",
          (r) => {
            const [t, s] = pick(r, TEKIL);
            return {
              tablo: t,
              sutunlar: goster(t, s),
              ust: { n: int(r, 2, 4) },
              sirala: [{ sutun: s, azalan: pick(r, [true, false]) }],
            };
          },
          "son",
        ),
      ],
      [
        adetSor(
          "Kaç satır gelir?",
          "Önce süz, sonra TOP sınırını uygula. Süzmeden az satır kalabilir.",
          (r) => {
            const [t, s, k] = pick(r, [
              [Urun, "Fiyat", kk("Stok", "=", 0)],
              [Urun, "Fiyat", kk("KategoriId", "=", 1)],
              [Ogrenci, "Soyad", kk("BolumId", "=", 1)],
              [Kitap, "Sayfa", kk("Yil", ">=", 2019)],
              [Calisan, "Maas", kk("DepartmanId", "=", 2)],
              [Ogrenci, "Soyad", bos("Ortalama")],
            ] as [Tablo, string, ReturnType<typeof kk>][]);
            return {
              tablo: t,
              sutunlar: goster(t, s),
              kosul: k,
              ust: { n: int(r, 1, 5) },
              sirala: [{ sutun: s }],
            };
          },
          (q) => ({
            n: q.ust?.n ?? 0,
            ileti:
              "TOP bir üst sınırdır; koşula uyan satır daha azsa sonuç da az olur.",
          }),
        ),
        adetSor(
          "WITH TIES ile kaç satır?",
          "Son alınan satırla sıralama değeri eşit olanlar da gelir.",
          (r) => {
            const [t, s, n, az] = pick(r, [
              [Calisan, "Maas", 3, true],
              [Calisan, "Maas", 2, true],
              [Urun, "Fiyat", 1, true],
              [Urun, "Stok", 1, false],
              [Urun, "Stok", 2, false],
              [Kitap, "Yil", 2, true],
              [Kitap, "Yil", 1, true],
              [Ogrenci, "Sinif", 1, false],
              [Ogrenci, "Sinif", 3, false],
              [Ogrenci, "Sinif", 2, true],
              [Ogrenci, "BolumId", 1, true],
            ] as [Tablo, string, number, boolean][]);
            return {
              tablo: t,
              sutunlar: goster(t, s),
              ust: { n, esitlerle: true },
              sirala: [{ sutun: s, azalan: az }],
            };
          },
          (q) => ({
            n: q.ust?.n ?? 0,
            ileti: "Son sıradakiyle eşit değerleri de say.",
          }),
        ),
      ],
      [
        ilkSatirSor(
          "Süz, sırala, al",
          "WHERE, ORDER BY ve TOP sırasıyla uygulanır.",
          (r) => {
            const [t, s, k] = pick(r, [
              [Urun, "Fiyat", kk("Stok", ">", 0)],
              [Urun, "Stok", kk("Fiyat", ">", 20)],
              [Kitap, "Sayfa", kk("Yil", ">", 2000)],
              [Calisan, "IseGiris", kk("Maas", "<", 60000)],
              [Ogrenci, "Soyad", kk("Sinif", "<=", 2)],
            ] as [Tablo, string, ReturnType<typeof kk>][]);
            const q = {
              tablo: t,
              sutunlar: goster(t, s),
              kosul: k,
              sirala: [{ sutun: s, azalan: pick(r, [true, false]) }],
            };
            return {
              ...q,
              ust: {
                n: int(r, 2, Math.max(2, sorguSonucu(q).satirlar.length - 1)),
              },
            };
          },
          "son",
        ),
        secSor("Sorguyu değerlendir", "TOP büyüklüğe değil sıraya bakar.", [
          {
            soru: "“En ucuz üç ürün” isteniyor. Bu sorgunun hatası nedir?",
            dogru: "Sıralama ters; DESC en pahalıları getirir.",
            yanlis: {
              "TOP parantezsiz yazılmalı.":
                "Parantezli yazım önerilen biçimdir.",
              "WHERE eksik.": "Bu istek için süzme gerekmez.",
            },
            neden: "En ucuz için ORDER BY Fiyat yazılır.",
            tablo: Urun,
            kod: [
              "SELECT TOP (3) Ad, Fiyat",
              "FROM Urun",
              "ORDER BY Fiyat DESC;",
            ],
          },
          {
            soru: "“En kıdemli iki çalışan” isteniyor. Bu sorgu neden güvenilir değildir?",
            dogru: "ORDER BY yok; hangi iki satırın geleceği tanımsızdır.",
            yanlis: {
              "TOP yalnız sayılarla çalışır.":
                "TOP satır sayısını sınırlar; sütun türü önemli değildir.",
              "IseGiris gösterilmiyor.":
                "Gösterilmesi zorunlu değildir; asıl sorun sıralama.",
            },
            neden: "En kıdemli için ORDER BY IseGiris eklenmelidir.",
            tablo: Calisan,
            kod: ["SELECT TOP (2) AdSoyad", "FROM Calisan;"],
          },
          {
            soru: "Bu sorgu neden hata verir?",
            dogru: "WITH TIES için ORDER BY gerekir.",
            yanlis: {
              "WITH TIES yalnız metin sütunlarında kullanılır.":
                "Böyle bir kural yok.",
              "TOP en az 5 olmalı.": "Sayı için böyle bir alt sınır yoktur.",
            },
            neden:
              "Eşitlik, sıralama ölçütüne göre belirlenir; ölçüt yoksa eşitlik de yoktur.",
            tablo: Kitap,
            kod: ["SELECT TOP (2) WITH TIES Ad, Yil", "FROM Kitap;"],
          },
        ]),
      ],
    ),
    sources: [
      ms(
        "t-sql/queries/top-transact-sql",
        "TOP",
        "ORDER BY, WITH TIES ve parantez",
      ),
      ms(
        "t-sql/queries/select-transact-sql",
        "SELECT",
        "Mantıksal işlem sırası",
      ),
    ],
  },
];

export const LESSONS = dersler(LISTE);
