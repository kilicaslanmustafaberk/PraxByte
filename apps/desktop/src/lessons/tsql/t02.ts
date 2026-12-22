/** T02: WHERE ile satır süzme. */
import { type LessonContent, pick } from "../types.ts";
import {
  adetSor,
  adSutunlari,
  bos,
  boslukSor,
  dersler,
  kk,
  metinYazimlari,
  ms,
  rastgeleKarsi,
  sabit,
  satirSor,
  secSor,
  ve,
  veya,
} from "./ortak.ts";
import { uygulama } from "./pekistirme.ts";
import {
  type Deger,
  type Islec,
  type Kosul,
  kosulMetni,
  sorguSonucu,
  type Tablo,
} from "./tablo.ts";
import { Calisan, Kitap, Ogrenci, Urun, Uye } from "./veri.ts";

const ISLEC_ADI: Record<Islec, string> = {
  "=": "eşit olanları",
  "<>": "farklı olanları",
  ">": "büyük olanları",
  "<": "küçük olanları",
  ">=": "büyük ya da eşit olanları",
  "<=": "küçük ya da eşit olanları",
};
const tur = (t: Tablo, s: string) =>
  t.sutunlar.find((x) => x.ad === s)?.tur ?? "";

/** Tarih ve metin sabitinin kabul edilen yazımları. */
const yazimlar = (t: Tablo, s: string, d: Deger): string[] =>
  typeof d === "number"
    ? [...new Set([sabit(d, tur(t, s)), String(d)])]
    : tur(t, s) === "date"
      ? [`'${d}'`]
      : metinYazimlari(String(d));

/** İki koşullu sorular için hazır eşler. */
const CIFT: [Tablo, Kosul, Kosul][] = [
  [Urun, kk("KategoriId", "=", 1), kk("Stok", ">", 0)],
  [Urun, kk("Fiyat", "<", 40), kk("Stok", ">=", 35)],
  [Urun, kk("Fiyat", ">", 45), kk("Stok", "=", 0)],
  [Ogrenci, kk("Sehir", "=", "Ankara"), kk("Sinif", "=", 2)],
  [Ogrenci, kk("BolumId", "=", 1), kk("Ortalama", ">", 3)],
  [Ogrenci, kk("Sinif", ">=", 3), kk("Sehir", "=", "İzmir")],
  [Kitap, kk("Yazar", "=", "Orhan Tek"), kk("Sayfa", "<", 200)],
  [Kitap, kk("Yil", ">=", 2011), kk("Sayfa", ">", 170)],
  [Calisan, kk("DepartmanId", "=", 2), kk("Maas", ">", 60000)],
  [Calisan, kk("Maas", "<", 50000), kk("IseGiris", ">=", "2023-01-01")],
];

const BENZER: [Tablo, string, string, string][] = [
  [Urun, "Ad", "S%", "S harfiyle başlayan"],
  [Urun, "Ad", "%suyu", "“suyu” ile biten"],
  [Urun, "Ad", "%ama%", "içinde “ama” geçen"],
  [Urun, "Ad", "M%", "M harfiyle başlayan"],
  [Kitap, "Ad", "Deniz%", "“Deniz” ile başlayan"],
  [Kitap, "Ad", "%e%", "içinde “e” harfi geçen"],
  [Kitap, "Yazar", "%Tek", "“Tek” ile biten"],
  [Ogrenci, "Soyad", "K%", "K harfiyle başlayan"],
  [Ogrenci, "Ad", "%e", "“e” harfiyle biten"],
  [Calisan, "AdSoyad", "%al%", "içinde “al” geçen"],
  [Uye, "Eposta", "%@ornek.test", "“@ornek.test” ile biten"],
];

const NULLU: [Tablo, string, string][] = [
  [Ogrenci, "Ortalama", "ortalaması girilmemiş öğrencileri"],
  [Ogrenci, "Sehir", "şehri bilinmeyen öğrencileri"],
  [Urun, "SonKullanma", "son kullanma tarihi olmayan ürünleri"],
  [Urun, "KategoriId", "kategorisi belirlenmemiş ürünleri"],
  [Kitap, "OduncAlan", "ödünç verilmemiş kitapları"],
  [Calisan, "DepartmanId", "departmanı olmayan çalışanları"],
  [Uye, "Eposta", "e-postası olmayan üyeleri"],
];

/** En az bir satır döndüren karşılaştırma: doğru cevabın sonucu boş kalmasın. */
function doluKarsi(r: () => number) {
  for (;;) {
    const x = rastgeleKarsi(r);
    if (sorguSonucu({ ...x, sutunlar: "*" }).satirlar.length) return x;
  }
}

const LISTE: LessonContent[] = [
  {
    id: "tsql.t02-where",
    topic: "tsql.T02.karsilastirma",
    why: "Bin ürünlük bir tabloda yalnız stoku bitenleri görmek istersin. WHERE, koşula uymayan satırları sonuçtan çıkarır.",
    use: "Arama kutuları, fiyat aralığı süzgeçleri, “bugünkü siparişler” listesi: neredeyse her gerçek sorguda WHERE vardır.",
    terms: [
      { tr: "WHERE", en: "where", meaning: "Satırları koşula göre süzer." },
      {
        tr: "Koşul",
        en: "search condition, predicate",
        meaning:
          "Her satır için doğru, yanlış ya da bilinmiyor sonucu veren ifade.",
      },
      {
        tr: "Karşılaştırma işleci",
        en: "comparison operator",
        meaning: "=, <>, >, <, >= ve <= işaretleri.",
      },
    ],
    intro: [
      {
        heading: "Her satıra aynı soru sorulur",
        paragraphs: [
          "WHERE, FROM satırından sonra yazılır. SQL Server koşulu her satır için ayrı değerlendirir. Yalnız cevabı “doğru” olan satırlar sonuca girer.",
        ],
        sql: {
          sorgu: {
            tablo: Urun,
            sutunlar: ["Ad", "Fiyat"],
            kosul: kk("Fiyat", ">", 40),
          },
        },
      },
      {
        heading: "Altı karşılaştırma işareti",
        paragraphs: [
          "Eşitlik için tek = kullanılır; C++ dilindeki gibi == yazılmaz. “Farklı” için <> yazılır. SQL Server != yazımını da kabul eder, ancak standart olan <> yazımıdır.",
        ],
        table: {
          head: ["İşaret", "Anlamı", "Örnek"],
          rows: [
            ["=", "eşit", "Sinif = 2"],
            ["<>", "farklı", "Sinif <> 2"],
            [">", "büyük", "Fiyat > 40"],
            ["<", "küçük", "Fiyat < 40"],
            [">=", "büyük ya da eşit", "Stok >= 10"],
            ["<=", "küçük ya da eşit", "Stok <= 10"],
          ],
        },
      },
    ],
    sahne: {
      tablo: Urun,
      sutunlar: ["Ad", "Fiyat"],
      kosul: kk("Fiyat", ">=", 48),
    },
    details: [
      {
        heading: "Metin ve tarih karşılaştırma",
        paragraphs: [
          "Metinler N'…', tarihler '…' içinde yazılır. Tarihlerde “büyük” daha sonraki gün demektir.",
          "Metinlerde büyük-küçük harf ayrımı veritabanının harmanlama (collation) ayarına bağlıdır. Bu derslerin eğitim veritabanı Turkish_CI_AS varsayar. CI, büyük-küçük harf ayrımının olmadığını söyler: N'ANKARA' ile N'Ankara' eşit sayılır.",
        ],
        sql: {
          sorgu: {
            tablo: Calisan,
            sutunlar: ["AdSoyad", "IseGiris"],
            kosul: kk("IseGiris", "<", "2020-01-01"),
          },
        },
      },
      {
        heading: "Süzülen sütunu göstermek zorunda değilsin",
        paragraphs: [
          "WHERE içinde Stok kullanıp SELECT içinde yalnız Ad yazabilirsin. Süzme, sütunlar seçilmeden önce yapılır.",
        ],
        sql: {
          sorgu: { tablo: Urun, sutunlar: ["Ad"], kosul: kk("Stok", "=", 0) },
        },
      },
    ],
    realWorld: [
      "Depo görevlisi her sabah stoku 10 altına düşen ürünleri listeler: WHERE Stok < 10.",
      "Bir uygulama giriş yapan kullanıcının siparişlerini gösterirken müşteri numarasına göre süzer. Bu koşul unutulursa herkesin siparişi görünür.",
    ],
    mistakes: [
      {
        mistake: "Sınır değerini unutmak: “en az 48” için Fiyat > 48 yazmak",
        why: "“En az” sınırı da içerir.",
        fix: "“En az” için >=, “en çok” için <= kullan. Sınırdaki değeri tek tek dene.",
      },
      {
        mistake: "Metni tırnaksız yazmak: WHERE Sehir = Ankara",
        why: "SQL Server Ankara adında bir sütun arar.",
        fix: "Metni N'Ankara' biçiminde yaz.",
      },
      {
        mistake: "WHERE yan tümcesini FROM satırından önce yazmak",
        why: "Konuşurken koşul önce gelebilir.",
        fix: "Yazım sırası sabittir: SELECT, FROM, WHERE.",
      },
    ],
    exercises: uygulama(
      "where",
      [
        satirSor(
          "Hangi satırlar döner?",
          "Sınırdaki değere dikkat et: > sınırı almaz, >= alır.",
          (r) => {
            const { tablo, kosul } = rastgeleKarsi(r);
            return { tablo, sutunlar: adSutunlari(tablo), kosul };
          },
        ),
        boslukSor("Koşulu yaz", "Sütun, işaret, değer sırasıyla yaz.", (r) => {
          const { tablo, kosul } = doluKarsi(r);
          const { s, op, d } = kosul;
          return {
            soru: `${s} değeri ${sabit(d, tur(tablo, s))} değerinden ${ISLEC_ADI[op]} göster.`.replace(
              "değerinden eşit",
              "değerine eşit",
            ),
            tablo,
            kod: [
              `SELECT ${adSutunlari(tablo).join(", ")}`,
              `FROM ${tablo.ad}`,
              "WHERE ___;",
            ],
            kabul: [yazimlar(tablo, s, d).map((x) => `${s} ${op} ${x}`)],
            tuzak: [
              {
                blank: 0,
                values: yazimlar(tablo, s, d).map((x) => `${s} == ${x}`),
                message: "T-SQL eşitlik için tek = kullanır.",
              },
              ...(tur(tablo, s) === "date"
                ? [
                    {
                      blank: 0,
                      values: [`${s} ${op} ${d}`],
                      message: "Tarih tek tırnak içinde yazılmalıdır.",
                    },
                  ]
                : []),
              ...(op === ">=" || op === "<="
                ? [
                    {
                      blank: 0,
                      values: yazimlar(tablo, s, d).map(
                        (x) => `${s} ${op[0]} ${x}`,
                      ),
                      message: "Sınırdaki değer de isteniyor.",
                    },
                  ]
                : []),
            ],
            neden: `Koşul: ${kosulMetni(tablo, kosul)}`,
          };
        }),
      ],
      [
        satirSor(
          "Metin ve tarih koşulu",
          "Tarihte “küçük” daha önceki gündür. Metinde büyük-küçük harf farkı sayılmaz.",
          (r) => {
            const [t, s, op, d] = pick(r, [
              [Ogrenci, "Sehir", "=", "Ankara"],
              [Ogrenci, "Sehir", "=", "İzmir"],
              [Ogrenci, "Ad", "=", "Ayşe"],
              [Kitap, "Yazar", "=", "Selin Acar"],
              [Kitap, "Yazar", "<>", "Orhan Tek"],
              [Calisan, "IseGiris", ">=", "2021-09-01"],
              [Calisan, "IseGiris", "<", "2020-11-23"],
              [Urun, "SonKullanma", "<", "2027-08-01"],
              [Urun, "SonKullanma", ">", "2027-11-20"],
            ] as [Tablo, string, Islec, Deger][]);
            return { tablo: t, sutunlar: adSutunlari(t), kosul: kk(s, op, d) };
          },
        ),
        adetSor(
          "Kaç satır döner?",
          "Koşulu her satırda dene; sınırdaki değeri atlama.",
          (r) => {
            const { tablo, kosul } = rastgeleKarsi(r, [">=", "<=", "<>"]);
            return { tablo, sutunlar: adSutunlari(tablo), kosul };
          },
          (q) => {
            const k = q.kosul;
            if (k?.t !== "karsi" || k.op === "<>") return null;
            const n = q.tablo.sutunlar.findIndex((x) => x.ad === k.s);
            const esit = q.tablo.satirlar.filter((x) => x[n] === k.d).length;
            const hepsi = q.tablo.satirlar.filter((x) => {
              const v = x[n] as string | number;
              const d = k.d as string | number;
              return k.op === ">=" ? v >= d : v <= d;
            }).length;
            return {
              n: hepsi - esit,
              ileti: "Sınıra eşit olan satırı saymadın.",
            };
          },
        ),
      ],
      [
        boslukSor(
          "İsteği koşula çevir",
          "“En az”, “en çok”, “önce”, “sonra” sözcüklerine dikkat et.",
          (r) => {
            const [istek, t, s, op, d, yanlis] = pick(r, [
              [
                "Fiyatı en az 48 lira olan ürünler",
                Urun,
                "Fiyat",
                ">=",
                48,
                ">",
              ],
              [
                "Fiyatı en çok 30 lira olan ürünler",
                Urun,
                "Fiyat",
                "<=",
                30,
                "<",
              ],
              [
                "2021 yılının ilk gününden önce işe girenler",
                Calisan,
                "IseGiris",
                "<",
                "2021-01-01",
                "<=",
              ],
              [
                "Maaşı 54000 liradan fazla olanlar",
                Calisan,
                "Maas",
                ">",
                54000,
                ">=",
              ],
              [
                "2019 ve sonrasında basılmış kitaplar",
                Kitap,
                "Yil",
                ">=",
                2019,
                ">",
              ],
              ["200 sayfadan kısa kitaplar", Kitap, "Sayfa", "<", 200, "<="],
              [
                "Bursa’da yaşayan öğrenciler",
                Ogrenci,
                "Sehir",
                "=",
                "Bursa",
                "<>",
              ],
              [
                "Şehri İzmir olan öğrenciler",
                Ogrenci,
                "Sehir",
                "=",
                "İzmir",
                "<>",
              ],
            ] as [string, Tablo, string, Islec, Deger, Islec][]);
            const y = yazimlar(t, s, d);
            return {
              soru: `${istek} isteniyor. Koşulu yaz.`,
              tablo: t,
              kod: [
                `SELECT ${adSutunlari(t).join(", ")}`,
                `FROM ${t.ad}`,
                "WHERE ___;",
              ],
              kabul: [y.map((x) => `${s} ${op} ${x}`)],
              tuzak: [
                {
                  blank: 0,
                  values: y.map((x) => `${s} ${yanlis} ${x}`),
                  message:
                    yanlis === "<>"
                      ? "Bu, istenenin tersidir."
                      : "Sınırdaki değeri düşün: isteğe dâhil mi?",
                },
                ...(typeof d === "string"
                  ? [
                      {
                        blank: 0,
                        values: [`${s} ${op} ${d}`],
                        message: "Metin ve tarih değerleri tırnak ister.",
                      },
                    ]
                  : []),
                ...(d === "İzmir"
                  ? [
                      {
                        blank: 0,
                        values: [`${s} ${op} 'İzmir'`],
                        message: "Türkçe harf içeren metnin önüne N yaz.",
                      },
                    ]
                  : []),
              ],
              neden: `Koşul: ${s} ${op} ${y[0]}`,
            };
          },
        ),
        secSor("Hatayı bul", "Tırnaklara, işaretlere ve yazım sırasına bak.", [
          {
            soru: "Bu sorgu neden hata verir?",
            dogru: "Ankara tırnaksız yazıldığı için sütun adı sanılır.",
            yanlis: {
              "Sehir sütunu SELECT içinde yok.":
                "Süzülen sütunu göstermek zorunlu değildir.",
              "Metinler = ile karşılaştırılamaz.": "Karşılaştırılabilir.",
            },
            neden: "Doğrusu: WHERE Sehir = N'Ankara'.",
            tablo: Ogrenci,
            kod: ["SELECT Ad", "FROM Ogrenci", "WHERE Sehir = Ankara;"],
          },
          {
            soru: "Bu sorgu neden hata verir?",
            dogru: "WHERE, FROM satırından sonra gelmelidir.",
            yanlis: {
              "Fiyat sütunu gösterilmiyor.": "Gösterilmesi gerekmez.",
              "40 tırnak içinde olmalı.": "Sayılar tırnaksız yazılır.",
            },
            neden: "Yazım sırası SELECT, FROM, WHERE biçimindedir.",
            tablo: Urun,
            kod: ["SELECT Ad", "WHERE Fiyat > 40", "FROM Urun;"],
          },
          {
            soru: "“Stoku biten ürünler” istendi, ama sonuç boş geliyor. Neden?",
            dogru:
              "Stok hiçbir üründe 0 altında değildir; koşul Stok = 0 olmalı.",
            yanlis: {
              "Stok sütunu metindir.": "Stok tam sayıdır.",
              "WHERE sayı sütunlarında çalışmaz.": "Her türde çalışır.",
            },
            neden: "Biten stok 0 ile gösterilir; < işareti 0 değerini almaz.",
            tablo: Urun,
            kod: ["SELECT Ad", "FROM Urun", "WHERE Stok < 0;"],
          },
        ]),
      ],
    ),
    sources: [
      ms("t-sql/queries/where-transact-sql", "WHERE", "Koşul ve örnekler"),
      ms(
        "t-sql/language-elements/comparison-operators-transact-sql",
        "Comparison operators",
        "Karşılaştırma işleçleri",
      ),
    ],
  },
  {
    id: "tsql.t02-and-or-not",
    topic: "tsql.T02.and-or-not",
    why: "Gerçek istekler çoğu zaman tek koşuldan oluşmaz: “stokta olan içecekler” ya da “Ankara veya İzmir’deki öğrenciler”. AND, OR ve NOT koşulları birleştirir.",
    use: "Birden çok süzgecin birlikte seçildiği arama ekranlarında ve raporlarda.",
    terms: [
      { tr: "AND", en: "and", meaning: "İki koşul da doğruysa doğru." },
      { tr: "OR", en: "or", meaning: "Koşullardan en az biri doğruysa doğru." },
      {
        tr: "NOT",
        en: "not",
        meaning:
          "Doğruyu yanlışa, yanlışı doğruya çevirir; bilinmiyor aynı kalır.",
      },
      {
        tr: "Öncelik",
        en: "precedence",
        meaning: "Parantez yoksa hangi işlecin önce uygulanacağı.",
      },
    ],
    intro: [
      {
        heading: "AND daraltır, OR genişletir",
        paragraphs: [
          "AND ile her yeni koşul sonucu daraltır: satır hepsini sağlamalıdır. OR ile her yeni koşul sonucu genişletebilir: birini sağlamak yeter.",
        ],
        sql: {
          sorgu: {
            tablo: Urun,
            sutunlar: ["Ad", "KategoriId", "Stok"],
            kosul: ve(kk("KategoriId", "=", 1), kk("Stok", ">", 0)),
          },
        },
      },
      {
        heading: "Önce NOT, sonra AND, en son OR",
        paragraphs: [
          "Parantez yoksa AND, OR işlecinden önce uygulanır. Matematikte çarpmanın toplamadan önce yapılması gibidir. Karışık koşullarda parantez yaz; hem doğru sonucu alırsın hem de okuyan kişi niyetini anlar.",
        ],
        sql: {
          sorgu: {
            tablo: Ogrenci,
            sutunlar: ["Ad", "Sinif", "Sehir"],
            kosul: ve(
              veya(kk("Sehir", "=", "Ankara"), kk("Sehir", "=", "İzmir")),
              kk("Sinif", ">=", 2),
            ),
          },
        },
      },
    ],
    sahne: {
      tablo: Urun,
      sutunlar: ["Ad", "Fiyat", "Stok"],
      kosul: ve(kk("Fiyat", "<", 50), kk("Stok", ">", 20)),
    },
    details: [
      {
        heading: "Parantezin farkı",
        paragraphs: [
          "Yukarıdaki sorgudan parantezi kaldırırsan koşul şöyle okunur: Ankara’da yaşayanlar (sınıfı ne olursa olsun) ya da İzmir’de yaşayıp en az 2. sınıfta olanlar. Aynı sözcükler, farklı soru.",
        ],
        code: [
          "-- AND önce uygulanır:",
          "WHERE Sehir = N'Ankara' OR Sehir = N'İzmir' AND Sinif >= 2",
          "",
          "-- Şununla aynıdır:",
          "WHERE Sehir = N'Ankara' OR (Sehir = N'İzmir' AND Sinif >= 2)",
        ],
      },
      {
        heading: "Üç değerli mantık",
        paragraphs: [
          "Koşullardan biri NULL yüzünden “bilinmiyor” olabilir. AND için bir taraf yanlışsa sonuç kesin yanlıştır. OR için bir taraf doğruysa sonuç kesin doğrudur. Diğer durumlarda bilinmiyor kalır.",
        ],
        table: {
          head: ["A", "B", "A AND B", "A OR B"],
          rows: [
            ["doğru", "doğru", "doğru", "doğru"],
            ["doğru", "yanlış", "yanlış", "doğru"],
            ["yanlış", "yanlış", "yanlış", "yanlış"],
            ["doğru", "bilinmiyor", "bilinmiyor", "doğru"],
            ["yanlış", "bilinmiyor", "yanlış", "bilinmiyor"],
          ],
        },
      },
      {
        heading: "NOT ile tersini almak",
        paragraphs: [
          "NOT (Sehir = N'Ankara') ile Sehir <> N'Ankara' aynı satırları döndürür. Şehri NULL olan öğrenci ikisinde de elenir; çünkü bilinmeyenin tersi de bilinmez.",
        ],
        sql: {
          sorgu: {
            tablo: Ogrenci,
            sutunlar: ["Ad", "Sehir"],
            kosul: { t: "degil", a: kk("Sehir", "=", "Ankara") },
          },
        },
      },
    ],
    realWorld: [
      "Alışveriş sitesinde “kırmızı” ve “mavi” işaretlenince ikisi OR ile, renk ile beden ise AND ile birleşir.",
      "“Acil ya da gecikmiş, ama iptal edilmemiş siparişler” isteğinde parantez unutulursa iptal edilen acil siparişler de listeye girer.",
    ],
    mistakes: [
      {
        mistake: "WHERE Sehir = N'Ankara' OR N'İzmir' yazmak",
        why: "Konuşurken sütunu tekrarlamayız.",
        fix: "Her koşul tam yazılır: Sehir = N'Ankara' OR Sehir = N'İzmir'.",
      },
      {
        mistake: "“Ankara ve İzmir’dekiler” için AND kullanmak",
        why: "Türkçedeki “ve” sözcüğü yanıltır.",
        fix: "Bir öğrencinin şehri aynı anda ikisi birden olamaz. Birini sağlayan yetiyorsa OR gerekir.",
      },
      {
        mistake: "Karışık koşulda parantez koymamak",
        why: "Soldan sağa okunduğu sanılır.",
        fix: "AND önce uygulanır. OR ile AND bir aradaysa parantez yaz.",
      },
    ],
    exercises: uygulama(
      "mantik",
      [
        satirSor("AND ile süz", "Satır iki koşulu da sağlamalı.", (r) => {
          const [t, a, b] = pick(r, CIFT);
          return { tablo: t, sutunlar: adSutunlari(t), kosul: ve(a, b) };
        }),
        satirSor("OR ile süz", "Koşullardan birini sağlamak yeter.", (r) => {
          const [t, a, b] = pick(r, CIFT);
          return { tablo: t, sutunlar: adSutunlari(t), kosul: veya(a, b) };
        }),
      ],
      [
        boslukSor(
          "Bağlacı seç",
          "İkisi birden mi gerekli, biri yeter mi?",
          (r) => {
            const [istek, t, a, b, bag] = pick(r, [
              [
                "Stokta olan içecekler (kategori 1)",
                Urun,
                "KategoriId = 1",
                "Stok > 0",
                "AND",
              ],
              [
                "Ankara ya da Bursa’daki öğrenciler",
                Ogrenci,
                "Sehir = N'Ankara'",
                "Sehir = N'Bursa'",
                "OR",
              ],
              [
                "1. ve 3. bölümün bütün öğrencileri",
                Ogrenci,
                "BolumId = 1",
                "BolumId = 3",
                "OR",
              ],
              [
                "2015 sonrasında basılmış, 200 sayfadan kısa kitaplar",
                Kitap,
                "Yil > 2015",
                "Sayfa < 200",
                "AND",
              ],
              [
                "Maaşı 60000 üstünde olan 2. departman çalışanları",
                Calisan,
                "DepartmanId = 2",
                "Maas > 60000",
                "AND",
              ],
              [
                "Selin Acar ve Ece Tan’ın kitapları",
                Kitap,
                "Yazar = N'Selin Acar'",
                "Yazar = N'Ece Tan'",
                "OR",
              ],
            ] as [string, Tablo, string, string, string][]);
            return {
              soru: `${istek} isteniyor. İki koşulu bağlayan sözcüğü yaz.`,
              tablo: t,
              kod: [
                `SELECT ${adSutunlari(t).join(", ")}`,
                `FROM ${t.ad}`,
                `WHERE ${a} ___ ${b};`,
              ],
              kabul: [[bag]],
              tuzak: [
                {
                  blank: 0,
                  values: [bag === "AND" ? "OR" : "AND"],
                  message:
                    bag === "AND"
                      ? "Bu, koşullardan yalnız birini sağlayanları da getirir."
                      : "Bir satırda bu sütun aynı anda iki farklı değer olamaz.",
                },
              ],
              neden:
                bag === "AND"
                  ? "Satır iki koşulu birden sağlamalıdır."
                  : "Bir satırın bu sütununda tek değer vardır; iki değerden biri yeterlidir.",
            };
          },
        ),
        satirSor(
          "NOT ile ters çevir",
          "Önce içteki koşulu değerlendir, sonra ters çevir. Bilinmiyor ters çevrilince de bilinmiyor kalır.",
          (r) => {
            const [t, a, b] = pick(r, CIFT);
            return {
              tablo: t,
              sutunlar: adSutunlari(t),
              kosul: { t: "degil", a: pick(r, [a, b, ve(a, b), veya(a, b)]) },
            };
          },
        ),
      ],
      [
        satirSor(
          "Parantezli koşul",
          "Önce parantezin içini değerlendir.",
          (r) => {
            const [t, a, b, c] = pick(r, [
              [
                Ogrenci,
                kk("Sehir", "=", "Ankara"),
                kk("Sehir", "=", "İzmir"),
                kk("Sinif", ">=", 2),
              ],
              [
                Ogrenci,
                kk("BolumId", "=", 1),
                kk("BolumId", "=", 3),
                kk("Sinif", "<=", 2),
              ],
              [
                Urun,
                kk("KategoriId", "=", 1),
                kk("KategoriId", "=", 2),
                kk("Fiyat", "<", 30),
              ],
              [
                Urun,
                kk("Stok", "=", 0),
                kk("Fiyat", "<", 15),
                kk("KategoriId", "=", 1),
              ],
              [
                Kitap,
                kk("Yazar", "=", "Orhan Tek"),
                kk("Yazar", "=", "Selin Acar"),
                kk("Yil", ">", 2010),
              ],
              [
                Calisan,
                kk("DepartmanId", "=", 1),
                kk("DepartmanId", "=", 3),
                kk("Maas", ">=", 54000),
              ],
            ] as [Tablo, Kosul, Kosul, Kosul][]);
            return {
              tablo: t,
              sutunlar: adSutunlari(t),
              kosul: ve(veya(a, b), c),
            };
          },
        ),
        satirSor(
          "Karışık koşul",
          "AND, OR işlecinden önce uygulanır. Parantez, sonucu göstermek için yazılmıştır.",
          (r) => {
            const [t, a, b] = pick(r, CIFT);
            const [, c] = pick(
              r,
              CIFT.filter((x) => x[0] === t && x[1] !== a),
            );
            return {
              tablo: t,
              sutunlar: adSutunlari(t),
              kosul: veya(c, ve(a, b)),
            };
          },
        ),
        secSor("Parantez gerekli mi?", "AND önce uygulanır.", [
          {
            soru: "“1. ya da 2. kategoriden, stokta olan ürünler” isteniyor. Bu sorgu neden yanlış sonuç verir?",
            dogru:
              "Stok koşulu yalnız 2. kategoriye uygulanır; maden suyu da listeye girer.",
            yanlis: {
              "OR yalnız metin sütunlarında kullanılır.":
                "Her koşulda kullanılabilir.",
              "KategoriId iki kez yazılamaz.": "Yazılabilir ve yazılmalıdır.",
            },
            neden:
              "AND önce uygulanır. Doğrusu: (KategoriId = 1 OR KategoriId = 2) AND Stok > 0.",
            tablo: Urun,
            kod: [
              "SELECT Ad",
              "FROM Urun",
              "WHERE KategoriId = 1 OR KategoriId = 2 AND Stok > 0;",
            ],
          },
          {
            soru: "Bu sorgu neden hata verir?",
            dogru: "OR işlecinden sonra tam bir koşul yok.",
            yanlis: {
              "N harfi yalnız bir kez yazılabilir.":
                "Her metin sabitinde yazılır.",
              "OR yerine virgül gerekir.": "Virgül koşulları bağlamaz.",
            },
            neden: "Doğrusu: Sehir = N'Ankara' OR Sehir = N'İzmir'.",
            tablo: Ogrenci,
            kod: [
              "SELECT Ad",
              "FROM Ogrenci",
              "WHERE Sehir = N'Ankara' OR N'İzmir';",
            ],
          },
          {
            soru: "Bu sorgu kaç satır döndürür?",
            dogru: "Hiç; bir öğrencinin şehri iki farklı değer olamaz.",
            yanlis: {
              Dört: "Bu, OR kullanılsaydı dönecek satır sayısıdır.",
              "Hata verir.": "Yazım doğrudur; sonuç boştur.",
            },
            neden:
              "AND iki koşulun aynı satırda birlikte doğru olmasını ister.",
            tablo: Ogrenci,
            kod: [
              "SELECT Ad",
              "FROM Ogrenci",
              "WHERE Sehir = N'Ankara' AND Sehir = N'İzmir';",
            ],
          },
        ]),
      ],
    ),
    sources: [
      ms("t-sql/language-elements/and-transact-sql", "AND", "Doğruluk tablosu"),
      ms("t-sql/language-elements/or-transact-sql", "OR", "Doğruluk tablosu"),
      ms(
        "t-sql/language-elements/operator-precedence-transact-sql",
        "Operator precedence",
        "NOT, AND, OR sırası",
      ),
    ],
  },
  {
    id: "tsql.t02-in-between",
    topic: "tsql.T02.in-between",
    why: "“Ankara, İzmir ya da Bursa” için üç eşitliği OR ile bağlamak uzundur. IN ve BETWEEN aynı isteği kısa ve okunur yazar.",
    use: "Birden çok kategori seçilen süzgeçlerde, fiyat ve tarih aralıklarında.",
    terms: [
      {
        tr: "IN",
        en: "in",
        meaning: "Değerin verilen listede olup olmadığına bakar.",
      },
      {
        tr: "BETWEEN",
        en: "between",
        meaning:
          "Değerin iki sınır arasında olup olmadığına bakar; sınırlar dâhildir.",
      },
    ],
    intro: [
      {
        heading: "IN: listede var mı?",
        paragraphs: [
          "Değerler parantez içinde, virgülle ayrılarak yazılır. Listedeki herhangi birine eşit olan satır döner.",
        ],
        sql: {
          sorgu: {
            tablo: Ogrenci,
            sutunlar: ["Ad", "Sehir"],
            kosul: { t: "icinde", s: "Sehir", liste: ["Ankara", "Bursa"] },
          },
        },
      },
      {
        heading: "BETWEEN: aralıkta mı?",
        paragraphs: [
          "BETWEEN 20 AND 40, “20 ve üstü, aynı zamanda 40 ve altı” demektir. İki sınır da aralığın içindedir. Buradaki AND, iki koşulu değil iki sınırı ayırır.",
        ],
        sql: {
          sorgu: {
            tablo: Urun,
            sutunlar: ["Ad", "Fiyat"],
            kosul: { t: "arasi", s: "Fiyat", alt: 12.5, ust: 34.25 },
          },
        },
      },
    ],
    sahne: {
      tablo: Kitap,
      sutunlar: ["Ad", "Yil"],
      kosul: { t: "arasi", s: "Yil", alt: 2005, ust: 2019 },
    },
    details: [
      {
        heading: "Aynı anlama gelen yazımlar",
        paragraphs: [
          "IN bir OR kısaltmasıdır, BETWEEN de iki karşılaştırmanın kısaltması. Sonuç aynıdır, okunması kolaydır.",
        ],
        table: {
          head: ["Kısa yazım", "Uzun yazım"],
          rows: [
            ["Sinif IN (1, 3)", "Sinif = 1 OR Sinif = 3"],
            ["Stok BETWEEN 10 AND 20", "Stok >= 10 AND Stok <= 20"],
            ["Sinif NOT IN (1, 3)", "Sinif <> 1 AND Sinif <> 3"],
          ],
        },
      },
      {
        heading: "NOT IN ve NULL tuzağı",
        paragraphs: [
          "Listede NULL varsa NOT IN hiçbir satır döndürmez. Çünkü “bu değer bilinmeyen değerden farklı mı?” sorusunun cevabı hep bilinmiyor olur. Listeye elle NULL yazmazsın, ama liste başka bir sorgudan gelirse bu durum oluşabilir.",
        ],
        sql: {
          sorgu: {
            tablo: Ogrenci,
            sutunlar: ["Ad", "Sinif"],
            kosul: { t: "icinde", s: "Sinif", liste: [1, null], degil: true },
          },
        },
      },
      {
        heading: "Saat içeren tarihler",
        paragraphs: [
          "BETWEEN '2027-01-01' AND '2027-01-31' yalnız gün tutan date sütununda ocak ayının tamamını verir. Sütun saati de tutuyorsa (datetime2) ikinci sınır 31 Ocak 00:00 olur ve o günün satışları kaçar. Bu durumda >= '2027-01-01' AND < '2027-02-01' yaz.",
        ],
      },
    ],
    realWorld: [
      "“1000 ile 2000 lira arası telefonlar” süzgeci BETWEEN ile yazılır.",
      "Bir raporda ay seçildiğinde başlangıç ve bitiş günleri sınır olarak verilir.",
    ],
    mistakes: [
      {
        mistake: "Sınırları ters yazmak: BETWEEN 40 AND 20",
        why: "Aralık iki yönlü sanılır.",
        fix: "Önce küçük, sonra büyük sınır yazılır. Ters yazılırsa hiçbir değer iki koşulu birden sağlamaz ve sonuç boş gelir.",
      },
      {
        mistake: "BETWEEN sınırlarının dışarıda kaldığını sanmak",
        why: "“Arasında” sözcüğü Türkçede belirsizdir.",
        fix: "T-SQL içinde sınırlar dâhildir. Hariç tutmak istiyorsan > ve < kullan.",
      },
    ],
    exercises: uygulama(
      "in",
      [
        satirSor("IN ile süz", "Değer listede geçiyorsa satır döner.", (r) => {
          const [t, s, l] = pick(r, [
            [Ogrenci, "Sehir", ["Ankara", "Konya"]],
            [Ogrenci, "Sehir", ["İzmir", "Bursa"]],
            [Ogrenci, "Sinif", [1, 3]],
            [Ogrenci, "BolumId", [2, 3]],
            [Urun, "KategoriId", [1, 3]],
            [Urun, "UrunId", [2, 5, 8]],
            [Kitap, "Yil", [1998, 2019]],
            [Kitap, "Yazar", ["Ece Tan", "Orhan Tek"]],
            [Calisan, "DepartmanId", [1, 3]],
          ] as [Tablo, string, Deger[]][]);
          return {
            tablo: t,
            sutunlar: adSutunlari(t),
            kosul: { t: "icinde", s, liste: l },
          };
        }),
        satirSor("BETWEEN ile süz", "İki sınır da dâhildir.", (r) => {
          const [t, s, alt, ust] = pick(r, [
            [Urun, "Fiyat", 21.5, 48],
            [Urun, "Fiyat", 9.75, 30],
            [Urun, "Stok", 12, 35],
            [Kitap, "Sayfa", 158, 212],
            [Kitap, "Yil", 2005, 2011],
            [Calisan, "Maas", 47500, 68000],
            [Calisan, "IseGiris", "2019-01-01", "2020-12-31"],
            [Ogrenci, "Sinif", 2, 3],
          ] as [Tablo, string, Deger, Deger][]);
          return {
            tablo: t,
            sutunlar: adSutunlari(t),
            kosul: { t: "arasi", s, alt, ust },
          };
        }),
      ],
      [
        boslukSor(
          "Kısa yazıma çevir",
          "Aynı sütun birden çok kez yazılıyorsa kısaltılabilir.",
          (r) => {
            const [t, s, uzun, kisa] = pick(r, [
              [
                Ogrenci,
                "Sinif",
                "Sinif = 1 OR Sinif = 4",
                ["Sinif IN (1, 4)", "Sinif IN (4, 1)"],
              ],
              [
                Ogrenci,
                "BolumId",
                "BolumId = 1 OR BolumId = 2",
                [
                  "BolumId IN (1, 2)",
                  "BolumId IN (2, 1)",
                  "BolumId BETWEEN 1 AND 2",
                ],
              ],
              [
                Urun,
                "Stok",
                "Stok >= 10 AND Stok <= 40",
                ["Stok BETWEEN 10 AND 40"],
              ],
              [
                Kitap,
                "Sayfa",
                "Sayfa >= 100 AND Sayfa <= 300",
                ["Sayfa BETWEEN 100 AND 300"],
              ],
              [
                Calisan,
                "Maas",
                "Maas >= 45000 AND Maas <= 70000",
                ["Maas BETWEEN 45000 AND 70000"],
              ],
              [
                Urun,
                "KategoriId",
                "KategoriId = 1 OR KategoriId = 3",
                ["KategoriId IN (1, 3)", "KategoriId IN (3, 1)"],
              ],
            ] as [Tablo, string, string, string[]][]);
            return {
              soru: `WHERE ${uzun} koşulunu IN ya da BETWEEN ile, ${s} sütununu bir kez yazarak kısalt.`,
              tablo: t,
              kod: [
                `SELECT ${adSutunlari(t).join(", ")}`,
                `FROM ${t.ad}`,
                "WHERE ___;",
              ],
              kabul: [kisa],
              tuzak: [
                {
                  blank: 0,
                  values: [uzun],
                  message: "Bu doğru ama uzun yazım; kısa yazım isteniyor.",
                },
              ],
              neden: `${kisa[0]} aynı satırları döndürür.`,
            };
          },
        ),
        satirSor(
          "NOT IN ve NOT BETWEEN",
          "Önce olumlu hâlini değerlendir, sonra ters çevir. NULL yine elenir.",
          (r) => {
            const [t, k] = pick(r, [
              [
                Urun,
                { t: "icinde", s: "KategoriId", liste: [1, 2], degil: true },
              ],
              [
                Ogrenci,
                {
                  t: "icinde",
                  s: "Sehir",
                  liste: ["Ankara", "İzmir"],
                  degil: true,
                },
              ],
              [Kitap, { t: "icinde", s: "OduncAlan", liste: [1], degil: true }],
              [
                Calisan,
                { t: "icinde", s: "DepartmanId", liste: [2, 3], degil: true },
              ],
              [Urun, { t: "arasi", s: "Fiyat", alt: 20, ust: 50, degil: true }],
              [
                Ogrenci,
                { t: "arasi", s: "Ortalama", alt: 2.5, ust: 3.5, degil: true },
              ],
              [
                Kitap,
                { t: "arasi", s: "Yil", alt: 2005, ust: 2019, degil: true },
              ],
            ] as [Tablo, Kosul][]);
            return { tablo: t, sutunlar: adSutunlari(t), kosul: k };
          },
        ),
      ],
      [
        secSor("Neden boş geldi?", "Sınır sırasını ve NULL değerini düşün.", [
          {
            soru: "Bu sorgu neden hiçbir satır döndürmez?",
            dogru: "Sınırlar ters; önce küçük değer yazılmalı.",
            yanlis: {
              "Fiyat ondalıklı olduğu için.":
                "BETWEEN ondalıklı sayılarla çalışır.",
              "Bu aralıkta ürün yok.": "20 ile 50 arasında birkaç ürün var.",
            },
            neden:
              "Koşul Fiyat >= 50 AND Fiyat <= 20 demektir; hiçbir sayı ikisini sağlamaz.",
            tablo: Urun,
            kod: ["SELECT Ad", "FROM Urun", "WHERE Fiyat BETWEEN 50 AND 20;"],
          },
          {
            soru: "Bu sorgu neden hiçbir satır döndürmez?",
            dogru: "Listedeki NULL yüzünden koşul hiçbir satırda doğru olamaz.",
            yanlis: {
              "Sinif sütunu tinyint olduğu için.": "IN bütün türlerde çalışır.",
              "Bütün öğrenciler 1. sınıfta.": "2, 3 ve 4. sınıflar da var.",
            },
            neden:
              "Sinif <> NULL her zaman bilinmiyor verir; AND ile birleşince sonuç doğru olamaz.",
            tablo: Ogrenci,
            kod: ["SELECT Ad", "FROM Ogrenci", "WHERE Sinif NOT IN (1, NULL);"],
          },
          {
            soru: "SatisZamani sütunu saat de tutuyor. Bu koşul neden 31 Ocak saat 14:00 satışını almaz?",
            dogru: "İkinci sınır 31 Ocak 00:00 anıdır.",
            yanlis: {
              "BETWEEN ikinci sınırı almaz.":
                "Sınır dâhildir; ama sınır gün değil andır.",
              "Ocak 30 gün sayılır.": "Tarih geçerlidir.",
            },
            neden:
              "Saat verilmezse 00:00 kabul edilir. >= '2027-01-01' AND < '2027-02-01' güvenlidir.",
            kod: [
              "WHERE SatisZamani",
              "  BETWEEN '2027-01-01' AND '2027-01-31'",
            ],
          },
        ]),
        satirSor(
          "Birlikte kullan",
          "IN ve BETWEEN de birer koşuldur; AND ile ikisi de sağlanmalı.",
          (r) => {
            const [t, a, b] = pick(r, [
              [
                Urun,
                { t: "icinde", s: "KategoriId", liste: [1, 2] },
                { t: "arasi", s: "Fiyat", alt: 10, ust: 40 },
              ],
              [
                Urun,
                { t: "icinde", s: "KategoriId", liste: [2, 3] },
                { t: "arasi", s: "Stok", alt: 1, ust: 30 },
              ],
              [
                Ogrenci,
                {
                  t: "icinde",
                  s: "Sehir",
                  liste: ["Ankara", "İzmir", "Bursa"],
                },
                { t: "arasi", s: "Ortalama", alt: 2.5, ust: 3.4 },
              ],
              [
                Kitap,
                { t: "icinde", s: "Yazar", liste: ["Selin Acar", "Orhan Tek"] },
                { t: "arasi", s: "Sayfa", alt: 150, ust: 220 },
              ],
              [
                Calisan,
                { t: "icinde", s: "DepartmanId", liste: [1, 3] },
                {
                  t: "arasi",
                  s: "IseGiris",
                  alt: "2020-01-01",
                  ust: "2023-12-31",
                },
              ],
            ] as [Tablo, Kosul, Kosul][]);
            return { tablo: t, sutunlar: adSutunlari(t), kosul: ve(a, b) };
          },
        ),
      ],
    ),
    sources: [
      ms(
        "t-sql/language-elements/in-transact-sql",
        "IN",
        "Liste ve NULL uyarısı",
      ),
      ms(
        "t-sql/language-elements/between-transact-sql",
        "BETWEEN",
        "Sınırların dâhil olması",
      ),
    ],
  },
  {
    id: "tsql.t02-like",
    topic: "tsql.T02.like",
    why: "Kullanıcı aradığı ürünün tam adını bilmeyebilir. LIKE, metnin yalnız bir bölümü bilindiğinde eşleşen satırları bulur.",
    use: "Arama kutuları, “adı S ile başlayanlar” listesi ve belli bir uzantıyla biten e-posta adresleri için.",
    terms: [
      {
        tr: "Desen",
        en: "pattern",
        meaning: "Aranan metnin biçimini anlatan yazı.",
      },
      {
        tr: "Joker karakter",
        en: "wildcard",
        meaning: "Desende başka karakterlerin yerini tutan işaret: % ve _.",
      },
    ],
    intro: [
      {
        heading: "Yüzde işareti: sıfır ya da daha çok karakter",
        paragraphs: [
          "% işareti, bulunduğu yerde herhangi bir metnin gelebileceğini söyler; hiç karakter gelmemesi de olur. N'S%' “S ile başlayan”, N'%suyu' “suyu ile biten”, N'%an%' “içinde an geçen” demektir.",
        ],
        sql: {
          sorgu: {
            tablo: Urun,
            sutunlar: ["Ad"],
            kosul: { t: "benzer", s: "Ad", desen: "%suyu" },
          },
        },
      },
      {
        heading: "Alt çizgi: tam bir karakter",
        paragraphs: [
          "_ işareti yalnız tek bir karakterin yerini tutar. N'S_t' deseni “Süt” ve “Set” ile eşleşir, “Suat” ile eşleşmez.",
        ],
        sql: {
          sorgu: {
            tablo: Urun,
            sutunlar: ["Ad"],
            kosul: { t: "benzer", s: "Ad", desen: "S_t" },
          },
        },
      },
    ],
    sahne: {
      tablo: Kitap,
      sutunlar: ["Ad"],
      kosul: { t: "benzer", s: "Ad", desen: "Deniz%" },
    },
    details: [
      {
        heading: "Harf kümesi",
        paragraphs: [
          "Köşeli parantez, tek bir karakter için izin verilen harfleri listeler. N'[KS]%' K ya da S ile başlayanları bulur. [^KS] ise bu harfler dışındakileri anlatır. Bu yazım T-SQL lehçesine özgüdür.",
        ],
        sql: {
          sorgu: {
            tablo: Kitap,
            sutunlar: ["Ad"],
            kosul: { t: "benzer", s: "Ad", desen: "[KV]%" },
          },
        },
      },
      {
        heading: "İşaretin kendisini aramak",
        paragraphs: [
          "Metnin içinde gerçekten % arıyorsan onu köşeli paranteze al: N'%[%]%'. ESCAPE sözcüğüyle bir kaçış karakteri seçmek de mümkündür.",
        ],
      },
      {
        heading: "Büyük-küçük harf ve hız",
        paragraphs: [
          "Harf ayrımı harmanlama ayarına bağlıdır; eğitim veritabanı büyük-küçük harfi ayırmaz. Türkçe harmanlamada i ile İ, ı ile I eşleşir; i ile I eşleşmez.",
          "Desen % ile başlıyorsa SQL Server çoğu zaman bütün satırlara bakmak zorunda kalır. Küçük tablolarda fark etmez, milyonlarca satırda yavaştır.",
        ],
      },
    ],
    realWorld: [
      "Rehberde “Yıl” yazınca Yılmaz ve Yıldız’ın çıkması N'Yıl%' desenine benzer.",
      "Bir kurumun çalışanlarını e-posta adresinin sonundan bulmak için N'%@ornek.test' kullanılır.",
    ],
    mistakes: [
      {
        mistake: "LIKE yerine = ile % kullanmak: Ad = N'S%'",
        why: "Joker karakter her yerde çalışır sanılır.",
        fix: "= işareti % karakterini düz yazı sayar. Desen için LIKE gerekir.",
      },
      {
        mistake: "Yüzdeyi unutmak: Ad LIKE N'Deniz'",
        why: "LIKE kendiliğinden “içinde ara” sanılır.",
        fix: "Joker yoksa metnin tamamı eşleşmelidir. “Deniz ile başlayan” için N'Deniz%' yaz.",
      },
    ],
    exercises: uygulama(
      "like",
      [
        satirSor(
          "Desene uyanlar",
          "% bulunduğu yerde her metnin yerini tutar.",
          (r) => {
            const [t, s, d] = pick(r, BENZER);
            return {
              tablo: t,
              sutunlar: [s],
              kosul: { t: "benzer", s, desen: d },
            };
          },
        ),
        secSor(
          "Deseni oku",
          "Yüzde nerede? Başta mı, sonda mı, iki yanda mı?",
          [
            {
              soru: "LIKE N'%ay%' koşulu neyi arar?",
              dogru: "İçinde “ay” geçenleri",
              yanlis: {
                "Yalnız “ay” ile başlayanları":
                  "Baştaki % önüne başka harf gelmesine izin verir.",
                "Yalnız “ay” ile bitenleri":
                  "Sondaki % arkasına başka harf gelmesine izin verir.",
              },
              neden: "İki yanda da herhangi bir metin olabilir.",
            },
            {
              soru: "LIKE N'_a%' koşulu neyi arar?",
              dogru: "İkinci harfi “a” olanları",
              yanlis: {
                "“a” ile başlayanları": "Önünde tam bir karakter olmalıdır.",
                "“a” ile bitenleri": "Sonda % var; metin devam edebilir.",
              },
              neden: "_ tek bir karakterin yerini tutar, ardından a gelir.",
            },
            {
              soru: "LIKE N'K%' koşulu yalnız “K” yazan bir değeri bulur mu?",
              dogru: "Evet; % sıfır karakter de olabilir.",
              yanlis: {
                "Hayır; K harfinden sonra en az bir harf gerekir.":
                  "En az bir harf için K_% yazılır.",
              },
              neden: "% sıfır ya da daha çok karakterdir.",
            },
          ],
        ),
      ],
      [
        boslukSor(
          "Deseni yaz",
          "Bilinen kısım nerede duruyor? Diğer yana % koy.",
          (r) => {
            const [t, s, d, ne] = pick(r, BENZER);
            const sade = d.replaceAll("%", "");
            return {
              soru: `${s} değeri ${ne} kayıtları bulan deseni yaz (N ve tırnaklarla birlikte).`,
              tablo: t,
              kod: [`SELECT ${s}`, `FROM ${t.ad}`, `WHERE ${s} LIKE ___;`],
              kabul: [metinYazimlari(d)],
              tuzak: [
                {
                  blank: 0,
                  values: metinYazimlari(sade),
                  message: "Joker karakter yok; bu yalnız tam eşleşmeyi bulur.",
                },
                {
                  blank: 0,
                  values: [d],
                  message: "Desen de bir metindir; tek tırnak içinde yazılır.",
                },
                ...(d.startsWith("%") && d.endsWith("%")
                  ? []
                  : [
                      {
                        blank: 0,
                        values: metinYazimlari(`%${sade}%`),
                        message:
                          "Bu desen metnin ortasında geçenleri de bulur.",
                      },
                    ]),
              ],
              neden: `Desen: N'${d}'`,
            };
          },
        ),
        satirSor(
          "Alt çizgi ve harf kümesi",
          "_ tam bir karakterdir; köşeli parantezin tamamı tek bir karakteri anlatır.",
          (r) => {
            const [t, s, d] = pick(r, [
              [Ogrenci, "Ad", "_a%"],
              [Ogrenci, "Ad", "[ACD]%"],
              [Ogrenci, "Soyad", "[KD]%"],
              [Ogrenci, "Soyad", "___"],
              [Urun, "Ad", "[AMP]%"],
              [Urun, "Ad", "_a%"],
              [Kitap, "Ad", "[^DK]%"],
              [Kitap, "Yazar", "[SM]%"],
              [Calisan, "AdSoyad", "_e%"],
              [Ogrenci, "Ad", "____"],
            ] as [Tablo, string, string][]);
            return {
              tablo: t,
              sutunlar: [s],
              kosul: { t: "benzer", s, desen: d },
            };
          },
        ),
      ],
      [
        satirSor(
          "LIKE ile başka koşul",
          "İki koşulu ayrı değerlendir, sonra birleştir.",
          (r) => {
            const [t, s, d, k] = pick(r, [
              [Urun, "Ad", "S%", kk("Fiyat", "<", 40)],
              [Urun, "Ad", "%a%", kk("Stok", ">", 20)],
              [Kitap, "Ad", "%e%", kk("Yil", ">=", 2005)],
              [Ogrenci, "Ad", "%e%", kk("Sinif", "<=", 2)],
              [Calisan, "AdSoyad", "%a%", kk("Maas", ">=", 54000)],
            ] as [Tablo, string, string, Kosul][]);
            return {
              tablo: t,
              sutunlar: adSutunlari(t),
              kosul: ve(
                { t: "benzer", s, desen: d, degil: pick(r, [false, true]) },
                k,
              ),
            };
          },
        ),
        secSor("Neden bulamadı?", "LIKE mı, eşitlik mi? Joker var mı?", [
          {
            soru: "“Deniz” ile başlayan kitaplar istendi, sonuç boş geldi. Neden?",
            dogru: "Desende % yok; yalnız adı tam “Deniz” olan aranıyor.",
            yanlis: {
              "LIKE metinlerde çalışmaz.": "LIKE metinler içindir.",
              "Ad sütunu birincil anahtar değil.":
                "LIKE için anahtar gerekmez.",
            },
            neden: "Doğrusu: LIKE N'Deniz%'.",
            tablo: Kitap,
            kod: ["SELECT Ad", "FROM Kitap", "WHERE Ad LIKE N'Deniz';"],
          },
          {
            soru: "S ile başlayan ürünler istendi, sonuç boş geldi. Neden?",
            dogru: "= işareti % karakterini joker saymaz.",
            yanlis: {
              "S ile başlayan ürün yok.": "Süt ve Sıvı sabun var.",
              "N harfi fazla.": "N, Unicode metin için doğru yazımdır.",
            },
            neden:
              "= tam olarak “S%” yazan bir ürün arar. LIKE kullanılmalıdır.",
            tablo: Urun,
            kod: ["SELECT Ad", "FROM Urun", "WHERE Ad = N'S%';"],
          },
          {
            soru: "Eposta LIKE N'%@ornek.test' koşulu Selma Ok adlı üyeyi neden getirmez?",
            dogru: "E-postası NULL; LIKE sonucu bilinmiyor olur.",
            yanlis: {
              "Adında @ yok.": "Koşul ada değil Eposta sütununa bakıyor.",
              "Desen yalnız ilk kaydı bulur.": "Eşleşen bütün kayıtlar gelir.",
            },
            neden: "NULL bir metinle eşleştirilemez.",
            tablo: Uye,
          },
        ]),
      ],
    ),
    sources: [
      ms(
        "t-sql/language-elements/like-transact-sql",
        "LIKE",
        "Joker karakterler ve ESCAPE",
      ),
    ],
  },
  {
    id: "tsql.t02-is-null",
    topic: "tsql.T02.is-null",
    why: "“Notu girilmemiş öğrenciler” ya da “ödünç verilmemiş kitaplar” gibi istekler NULL aramaktır. Eşitlikle bulunamaz; kendi yazımı vardır.",
    use: "Eksik bilgi raporlarında, tamamlanmamış işlerin listesinde ve bağlı kaydı olmayan satırları bulurken.",
    terms: [
      {
        tr: "IS NULL",
        en: "is null",
        meaning:
          "Değer NULL ise doğru, değilse yanlış verir; hiçbir zaman bilinmiyor vermez.",
      },
      {
        tr: "IS NOT NULL",
        en: "is not null",
        meaning: "Değer varsa doğru verir.",
      },
    ],
    intro: [
      {
        heading: "NULL aramanın doğru yolu",
        paragraphs: [
          "= NULL her satırda bilinmiyor verir ve hiçbir şey bulmaz. IS NULL ise “burada değer yok mu?” diye sorar; cevabı her zaman doğru ya da yanlıştır.",
        ],
        sql: {
          sorgu: {
            tablo: Ogrenci,
            sutunlar: ["Ad", "Soyad"],
            kosul: bos("Ortalama"),
          },
        },
      },
      {
        heading: "Değeri olanları seçmek",
        paragraphs: [
          "Tersi için IS NOT NULL yazılır. Aşağıda yalnız ödünç verilmiş kitaplar var.",
        ],
        sql: {
          sorgu: {
            tablo: Kitap,
            sutunlar: ["Ad", "OduncAlan"],
            kosul: bos("OduncAlan", true),
          },
        },
      },
    ],
    sahne: {
      tablo: Urun,
      sutunlar: ["Ad", "SonKullanma"],
      kosul: veya(kk("SonKullanma", "<", "2027-02-01"), bos("SonKullanma")),
    },
    details: [
      {
        heading: "NULL satırlarını da listeye katmak",
        paragraphs: [
          "“1 numaralı kategoride olmayan ürünler” isteğinde kategorisi bilinmeyen ürün de listelensin istiyorsan bunu ayrıca söylemen gerekir. Yalnız KategoriId <> 1 yazarsan Bez çanta kaybolur.",
        ],
        sql: {
          sorgu: {
            tablo: Urun,
            sutunlar: ["Ad", "KategoriId"],
            kosul: veya(kk("KategoriId", "<>", 1), bos("KategoriId")),
          },
        },
      },
      {
        heading: "Eski bir ayar: ANSI_NULLS",
        paragraphs: [
          "Bazı eski kodlarda = NULL yazımının çalıştığını görebilirsin. Bu, ANSI_NULLS ayarının kapatılmasına dayanır. Microsoft bu ayarı kapatmayı önermiyor. Yeni kodda her zaman IS NULL kullan.",
        ],
      },
    ],
    realWorld: [
      "Kargo firması teslim tarihi NULL olan gönderileri “yolda” diye listeler.",
      "Toplu e-posta gönderilmeden önce Eposta IS NOT NULL koşuluyla adresi olmayan üyeler çıkarılır.",
    ],
    mistakes: [
      {
        mistake: "WHERE Ortalama = NULL yazmak",
        why: "Eşitlik diğer değerlerde çalışır.",
        fix: "Hata çıkmaz, sonuç sessizce boş gelir. IS NULL yaz.",
      },
      {
        mistake: "WHERE Sehir = N'NULL' yazmak",
        why: "Ekranda NULL yazısı görünür.",
        fix: "Bu, dört harfli bir metin arar. NULL bir metin değildir.",
      },
      {
        mistake: "<> koşulunun NULL satırlarını da getireceğini sanmak",
        why: "Boş olan zaten farklıdır diye düşünülür.",
        fix: "Gerekiyorsa OR … IS NULL ekle.",
      },
    ],
    exercises: uygulama(
      "isnull",
      [
        boslukSor("Eksikleri bul", "NULL için = kullanılmaz.", (r) => {
          const [t, s, ne] = pick(r, NULLU);
          return {
            soru: `${ne[0]?.toLocaleUpperCase("tr")}${ne.slice(1)} listele.`,
            tablo: t,
            kod: [
              `SELECT ${adSutunlari(t).join(", ")}`,
              `FROM ${t.ad}`,
              "WHERE ___;",
            ],
            kabul: [[`${s} IS NULL`]],
            tuzak: [
              {
                blank: 0,
                values: [`${s} = NULL`],
                message:
                  "= NULL her satırda bilinmiyor verir; sonuç boş gelir.",
              },
              {
                blank: 0,
                values: [`${s} = 0`, `${s} = ''`, `${s} = N''`],
                message: "0 ya da boş metin, NULL ile aynı şey değildir.",
              },
              {
                blank: 0,
                values: [`${s} IS NOT NULL`],
                message: "Bu, değeri olanları getirir.",
              },
            ],
            neden: `${s} IS NULL yalnız değeri olmayan satırlarda doğrudur.`,
          };
        }),
        satirSor(
          "IS NULL ve IS NOT NULL",
          "Yalnız sorulan sütunda NULL yazıp yazmadığına bak.",
          (r) => {
            const [t, s] = pick(r, NULLU);
            return {
              tablo: t,
              sutunlar: adSutunlari(t),
              kosul: bos(s, pick(r, [true, false])),
            };
          },
        ),
      ],
      [
        satirSor(
          "Karşılaştırma ya da NULL",
          "NULL satırında ilk koşul bilinmiyor, ikincisi doğru olur.",
          (r) => {
            const [t, s, op, d] = pick(r, [
              [Ogrenci, "Ortalama", "<", 3],
              [Ogrenci, "Sehir", "<>", "Ankara"],
              [Urun, "KategoriId", "<>", 1],
              [Urun, "KategoriId", "=", 3],
              [Urun, "SonKullanma", "<", "2027-08-01"],
              [Kitap, "OduncAlan", "<>", 2],
              [Calisan, "DepartmanId", "=", 1],
            ] as [Tablo, string, Islec, Deger][]);
            return {
              tablo: t,
              sutunlar: adSutunlari(t),
              kosul: veya(kk(s, op, d), bos(s)),
            };
          },
        ),
        adetSor(
          "Kaç satır döner?",
          "Önce NULL satırlarını işaretle.",
          (r) => {
            const [t, s] = pick(r, NULLU);
            const n = t.sutunlar.findIndex((x) => x.ad === s);
            const d = pick(
              r,
              t.satirlar.filter((x) => x[n] !== null),
            )[n] as Deger;
            return {
              tablo: t,
              sutunlar: adSutunlari(t),
              kosul: pick(r, [
                kk(s, "<>", d),
                veya(kk(s, "=", d), bos(s)),
                bos(s, true),
              ]),
            };
          },
          (q) => {
            const k = q.kosul;
            if (k?.t !== "karsi") return null;
            const n = q.tablo.sutunlar.findIndex((x) => x.ad === k.s);
            return {
              n: q.tablo.satirlar.filter((x) => x[n] !== k.d).length,
              ileti:
                "NULL satırlarını da saydın; <> koşulu onlarda bilinmiyor verir.",
            };
          },
        ),
      ],
      [
        boslukSor(
          "NULL satırlarını da kat",
          "İlk koşula OR ile ikinci bir koşul ekle.",
          (r) => {
            const [istek, t, s, k] = pick(r, [
              [
                "Ankara’da yaşamayan ya da şehri bilinmeyen öğrenciler",
                Ogrenci,
                "Sehir",
                "Sehir <> N'Ankara'",
              ],
              [
                "1 numaralı kategoride olmayan ya da kategorisi belirsiz ürünler",
                Urun,
                "KategoriId",
                "KategoriId <> 1",
              ],
              [
                "Ortalaması 3 altında olan ya da notu girilmemiş öğrenciler",
                Ogrenci,
                "Ortalama",
                "Ortalama < 3",
              ],
              [
                "2 numaralı departmanda olmayan ya da departmanı belirsiz çalışanlar",
                Calisan,
                "DepartmanId",
                "DepartmanId <> 2",
              ],
            ] as [string, Tablo, string, string][]);
            return {
              soru: `${istek} isteniyor. Koşulun devamını yaz.`,
              tablo: t,
              kod: [
                `SELECT ${adSutunlari(t).join(", ")}`,
                `FROM ${t.ad}`,
                `WHERE ${k}`,
                "   ___;",
              ],
              kabul: [[`OR ${s} IS NULL`]],
              tuzak: [
                {
                  blank: 0,
                  values: [`AND ${s} IS NULL`],
                  message:
                    "NULL satırında ilk koşul bilinmiyor verir; AND ile sonuç doğru olamaz.",
                },
                {
                  blank: 0,
                  values: [`OR ${s} = NULL`],
                  message: "= NULL hiçbir zaman doğru vermez.",
                },
                {
                  blank: 0,
                  values: [`${s} IS NULL`],
                  message: "İki koşulu bağlayan sözcük eksik.",
                },
              ],
              neden:
                "IS NULL, NULL satırında doğru verir; OR ile satır sonuca girer.",
            };
          },
        ),
        secSor("Sonuç neden eksik?", "NULL satırını koşulda tek tek dene.", [
          {
            soru: "Bu sorgu hata vermiyor, ama sonuç boş. Neden?",
            dogru: "= NULL her satırda bilinmiyor verir.",
            yanlis: {
              "Tabloda ortalaması girilmemiş öğrenci yok.":
                "İki öğrencinin ortalaması NULL.",
              "Ortalama sütunu SELECT içinde yok.":
                "Süzülen sütunu göstermek gerekmez.",
            },
            neden: "Doğrusu: WHERE Ortalama IS NULL.",
            tablo: Ogrenci,
            kod: ["SELECT Ad", "FROM Ogrenci", "WHERE Ortalama = NULL;"],
          },
          {
            soru: "İki sorgunun satır sayıları toplanıyor: Ortalama >= 3 ve Ortalama < 3. Toplam neden 7 değil?",
            dogru: "Ortalaması NULL olan iki öğrenci iki sorguda da elenir.",
            yanlis: {
              "3.00 iki sorguda da sayılmaz.":
                ">= sınırı alır; ayrıca tabloda 3.00 yok.",
              "Aynı adlı öğrenciler bir kez sayılır.": "DISTINCT kullanılmadı.",
            },
            neden:
              "NULL ile karşılaştırma bilinmiyor verir. Üçüncü grup Ortalama IS NULL ile bulunur.",
            tablo: Ogrenci,
          },
        ]),
      ],
    ),
    sources: [
      ms(
        "t-sql/queries/is-null-transact-sql",
        "IS NULL",
        "Söz dizimi ve dönüş değeri",
      ),
      ms(
        "t-sql/language-elements/null-and-unknown-transact-sql",
        "NULL and UNKNOWN",
        "Karşılaştırma kuralı",
      ),
      ms(
        "t-sql/statements/set-ansi-nulls-transact-sql",
        "SET ANSI_NULLS",
        "Eski ayar",
      ),
    ],
  },
];

export const LESSONS = dersler(LISTE);
