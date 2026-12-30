/** T01: SELECT ile sütun seçme, hesaplama ve tekrarları kaldırma. */
import { int, type LessonContent, pick } from "../types.ts";
import {
  adetSor,
  adSutunlari,
  boslukSor,
  dersler,
  kk,
  ms,
  rastgeleKarsi,
  secSor,
} from "./ortak.ts";
import { uygulama } from "./pekistirme.ts";
import {
  type Secim,
  type Sorgu,
  sorguMetni,
  sorguSonucu,
  type Tablo,
} from "./tablo.ts";
import {
  Bolum,
  Calisan,
  Departman,
  Kategori,
  Kitap,
  Ogrenci,
  Urun,
  Uye,
} from "./veri.ts";

const SECILECEK: [Tablo, string[]][] = [
  [Urun, ["Ad", "Fiyat"]],
  [Urun, ["Ad", "Stok"]],
  [Ogrenci, ["Ad", "Soyad"]],
  [Ogrenci, ["OgrenciNo", "Sinif"]],
  [Kitap, ["Ad", "Yazar"]],
  [Kitap, ["Ad", "Sayfa"]],
  [Calisan, ["AdSoyad", "Maas"]],
  [Uye, ["AdSoyad", "Eposta"]],
];

const HESAP: { t: Tablo; s: Exclude<Secim, string>; ne: string; ad: string }[] =
  [
    {
      t: Urun,
      s: { sol: "Fiyat", op: "*", sag: "1.20", ad: "YeniFiyat" },
      ne: "yüzde 20 artırılmış fiyatı",
      ad: "Ad",
    },
    {
      t: Urun,
      s: { sol: "Fiyat", op: "-", sag: "5", ad: "Indirimli" },
      ne: "5 lira indirimli fiyatı",
      ad: "Ad",
    },
    {
      t: Urun,
      s: { sol: "Stok", op: "+", sag: "10", ad: "YeniStok" },
      ne: "10 ürün eklenmiş stoku",
      ad: "Ad",
    },
    {
      t: Kitap,
      s: { sol: "Sayfa", op: "-", sag: "20", ad: "Kalan" },
      ne: "ilk 20 sayfası okunmuş kitaplarda kalan sayfa sayısını",
      ad: "Ad",
    },
    {
      t: Calisan,
      s: { sol: "Maas", op: "*", sag: "12", ad: "Yillik" },
      ne: "12 aylık maaş toplamını",
      ad: "AdSoyad",
    },
    {
      t: Calisan,
      s: { sol: "Maas", op: "+", sag: "3000", ad: "Zamli" },
      ne: "3000 lira zamlı maaşı",
      ad: "AdSoyad",
    },
  ];

const LISTE: LessonContent[] = [
  {
    id: "tsql.t01-select-from",
    topic: "tsql.T01.select-from",
    why: "Veritabanından bilgi okumanın yolu SELECT komutudur. Yazacağın hemen her sorgu bu iki sözcükle başlar: neyi göstereyim, nereden alayım?",
    use: "Ürün listesi, öğrenci adları, telefon rehberi: bir tablonun bazı sütunlarını görmek istediğin her yerde.",
    terms: [
      {
        tr: "SELECT",
        en: "select",
        meaning: "Sonuçta hangi sütunların görüneceğini belirler.",
      },
      {
        tr: "FROM",
        en: "from",
        meaning: "Verinin hangi tablodan alınacağını belirler.",
      },
      {
        tr: "Sonuç kümesi",
        en: "result set",
        meaning:
          "Sorgunun döndürdüğü satır ve sütunlar. Tablonun kendisi değildir.",
      },
      {
        tr: "Yan tümce",
        en: "clause",
        meaning: "Sorgunun SELECT, FROM, WHERE gibi her bir parçası.",
      },
    ],
    intro: [
      {
        heading: "Sütun seç, tablo söyle",
        paragraphs: [
          "SELECT sözcüğünden sonra görmek istediğin sütunları virgülle ayırarak yaz. FROM sözcüğünden sonra tablonun adını yaz. Sorgunun sonuna noktalı virgül koy.",
          "Türkçe okunuşu şöyledir: Urun tablosundan Ad ve Fiyat sütunlarını göster.",
        ],
        sql: { sorgu: { tablo: Urun, sutunlar: ["Ad", "Fiyat"] } },
      },
      {
        heading: "Yıldız bütün sütunları getirir",
        paragraphs: [
          "SELECT * “bütün sütunlar” demektir. Tanımadığın bir tabloya ilk bakışta kullanışlıdır. Bir programa yazacağın sorguda ise sütunları tek tek yaz.",
        ],
        sql: { sorgu: { tablo: Kategori, sutunlar: "*" } },
      },
    ],
    sahne: { tablo: Urun, sutunlar: ["Ad", "Stok"] },
    details: [
      {
        heading: "SELECT tabloyu değiştirmez",
        paragraphs: [
          "Sorgu iki sütun gösterdiğinde diğer sütunlar silinmez. Sonuç yalnız o anda üretilen bir görünümdür; tablo olduğu gibi kalır.",
          "Sütunlar sonuçta senin yazdığın sırayla görünür. SELECT Fiyat, Ad yazarsan önce fiyat gelir.",
        ],
      },
      {
        heading: "Yazım kuralları",
        paragraphs: [
          "SELECT, select ve Select aynı sözcüktür. Anahtar sözcükleri büyük yazmak yalnız okumayı kolaylaştıran bir alışkanlıktır. Satırlara bölmek de sonucu değiştirmez.",
          "Tablo ve sütun adlarında büyük-küçük harf ayrımı veritabanının harmanlama (collation) ayarına bağlıdır. Adları tanımlandığı gibi yazarsan bu ayarı düşünmen gerekmez.",
        ],
        code: [
          "select Ad, Fiyat from Urun;",
          "",
          "SELECT Ad, Fiyat",
          "FROM Urun;",
        ],
      },
      {
        heading: "Neden yıldızdan kaçınılır?",
        paragraphs: [
          "Tabloya sonradan yeni bir sütun eklenirse SELECT * sonucu da değişir ve programın beklemediği bir sütun gelir. Ayrıca ihtiyacın olmayan büyük sütunları da taşırsın.",
        ],
      },
    ],
    realWorld: [
      "Bir mağaza sayfası ürün kartı için yalnız ad, fiyat ve stok ister; alış fiyatı ya da tedarikçi bilgisi gönderilmez.",
      "Rapor hazırlayan kişi önce tabloya bakar, sonra yalnız raporda görünecek sütunları seçer.",
    ],
    mistakes: [
      {
        mistake: "Sütunların arasına virgül koymamak: SELECT Ad Fiyat",
        why: "Virgül unutulunca SQL Server ikinci sözcüğü ilk sütunun takma adı sayar. Hata çıkmaz; tek sütun gelir ve başlığı Fiyat olur.",
        fix: "Beklediğinden az sütun görüyorsan önce virgüllere bak.",
      },
      {
        mistake: "Son sütundan sonra virgül bırakmak: SELECT Ad, FROM Urun",
        why: "Virgülden sonra yeni bir sütun beklenir.",
        fix: "FROM sözcüğünden önceki virgülü sil.",
      },
    ],
    exercises: uygulama(
      "select",
      [
        boslukSor(
          "Sütunları yaz",
          "İstenen sütunları verilen sırayla, araya virgül koyarak yaz.",
          (r) => {
            const [t, s] = pick(r, SECILECEK);
            return {
              soru: `${t.ad} tablosundan ${s.join(" ve ")} sütunlarını bu sırayla göster.`,
              tablo: t,
              kod: ["SELECT ___", `FROM ${t.ad};`],
              kabul: [[s.join(", ")]],
              tuzak: [
                {
                  blank: 0,
                  values: [s.join(" ")],
                  message:
                    "Virgül yok: ikinci sözcük ilk sütunun takma adı sayılır.",
                },
                {
                  blank: 0,
                  values: ["*"],
                  message:
                    "Yıldız bütün sütunları getirir; yalnız iki sütun isteniyor.",
                },
                {
                  blank: 0,
                  values: [[...s].reverse().join(", ")],
                  message: "Sütunların sırası istenenden farklı.",
                },
              ],
              neden:
                "Sütunlar virgülle ayrılır ve sonuçta yazıldıkları sırayla görünür.",
            };
          },
        ),
        boslukSor(
          "Tabloyu söyle",
          "FROM sözcüğünden sonra tablonun adı gelir.",
          (r) => {
            const [t, s] = pick(r, SECILECEK);
            return {
              soru: `${s.join(" ve ")} sütunları aşağıdaki tablodan alınacak. Eksik satırı tamamla.`,
              tablo: t,
              kod: [`SELECT ${s.join(", ")}`, "___;"],
              kabul: [[`FROM ${t.ad}`]],
              tuzak: [
                {
                  blank: 0,
                  values: [t.ad],
                  message:
                    "Yalnız tablo adı yetmez; önüne hangi sözcük gelmeli?",
                },
              ],
              neden: "FROM, verinin alınacağı tabloyu belirtir.",
            };
          },
        ),
      ],
      [
        {
          name: "Sonucun boyutu",
          make: (r) => {
            const t = pick(r, [
              Urun,
              Ogrenci,
              Kitap,
              Calisan,
              Bolum,
              Departman,
            ]);
            const yildiz = int(r, 0, 1) === 1;
            const say = int(r, 1, Math.min(3, t.sutunlar.length));
            const q: Sorgu = {
              tablo: t,
              sutunlar: yildiz
                ? "*"
                : t.sutunlar.slice(0, say).map((s) => s.ad),
            };
            const s = sorguSonucu(q);
            return {
              kind: "predict" as const,
              title: "Sonucun boyutu",
              prompt: "Bu sorgunun sonucunda kaç satır ve kaç sütun olur?",
              code: sorguMetni(q),
              tablo: t,
              fields: [
                {
                  key: "satir",
                  label: "Satır sayısı",
                  answer: s.satirlar.length,
                },
                {
                  key: "sutun",
                  label: "Sütun sayısı",
                  answer: s.sutunlar.length,
                },
              ],
              hints: [
                "WHERE yoksa bütün satırlar gelir. Sütun sayısını SELECT belirler.",
              ],
              solution: [
                `Süzme yok: ${s.satirlar.length} satırın hepsi gelir.`,
                yildiz
                  ? `Yıldız tablonun ${s.sutunlar.length} sütununu da getirir.`
                  : `SELECT yanında ${s.sutunlar.length} sütun yazıyor.`,
              ],
            };
          },
        },
        secSor("Sorguyu oku", "Virgüle ve sütun sırasına dikkat et.", [
          {
            soru: "Bu sorgunun sonucunda kaç sütun görünür?",
            dogru: "Bir sütun; başlığı Fiyat olur.",
            yanlis: {
              "İki sütun: Ad ve Fiyat": "Arada virgül yok.",
              "Sorgu hata verir.":
                "Yazım geçerlidir: ikinci sözcük takma ad sayılır.",
            },
            neden:
              "Virgül olmadığı için Fiyat, Ad sütununun takma adıdır. Değerler ürün adlarıdır.",
            tablo: Urun,
            kod: ["SELECT Ad Fiyat", "FROM Urun;"],
          },
          {
            soru: "Bu sorgu çalıştıktan sonra Urun tablosunda ne değişir?",
            dogru: "Hiçbir şey değişmez.",
            yanlis: {
              "Ad dışındaki sütunlar silinir.": "SELECT yalnız okur.",
              "Tablo ada göre sıralanır.":
                "Sorguda sıralama yok; tablo da değişmez.",
            },
            neden: "SELECT veri okur, tabloyu değiştirmez.",
            tablo: Urun,
            kod: ["SELECT Ad", "FROM Urun;"],
          },
          {
            soru: "Sonuçtaki ilk sütun hangisidir?",
            dogru: "Soyad",
            yanlis: {
              Ad: "Tablodaki sıra değil, SELECT içindeki sıra geçerlidir.",
              OgrenciNo: "Bu sütun sorguda yazmıyor.",
            },
            neden: "Sütunlar SELECT içinde yazıldıkları sırayla gelir.",
            tablo: Ogrenci,
            kod: ["SELECT Soyad, Ad", "FROM Ogrenci;"],
          },
        ]),
      ],
      [
        boslukSor(
          "İsteği sorguya çevir",
          "Önce hangi sütunlar, sonra hangi tablo.",
          (r) => {
            const [istek, t, s] = pick(r, [
              [
                "Kitapların adını ve sayfa sayısını listele.",
                Kitap,
                ["Ad", "Sayfa"],
              ],
              [
                "Çalışanların adını ve işe giriş tarihini listele.",
                Calisan,
                ["AdSoyad", "IseGiris"],
              ],
              [
                "Öğrencilerin numarasını ve şehrini listele.",
                Ogrenci,
                ["OgrenciNo", "Sehir"],
              ],
              [
                "Ürünlerin adını ve son kullanma tarihini listele.",
                Urun,
                ["Ad", "SonKullanma"],
              ],
              [
                "Üyelerin adını ve e-postasını listele.",
                Uye,
                ["AdSoyad", "Eposta"],
              ],
            ] as [string, Tablo, string[]][]);
            return {
              soru: `${istek} İki satırı da tamamla.`,
              tablo: t,
              kod: ["SELECT ___", "___;"],
              kabul: [[s.join(", ")], [`FROM ${t.ad}`]],
              neden: `Sorgu: SELECT ${s.join(", ")} FROM ${t.ad};`,
            };
          },
        ),
        secSor("Hatayı bul", "Virgüllere ve sözcüklerin sırasına bak.", [
          {
            soru: "Bu sorgu neden hata verir?",
            dogru: "FROM sözcüğünden önce fazla bir virgül var.",
            yanlis: {
              "SELECT içinde en az üç sütun olmalı.":
                "Tek sütun da seçilebilir.",
              "Ad sütunu tırnak içinde olmalı.":
                "Sütun adları tek tırnakla yazılmaz.",
            },
            neden:
              "Virgülden sonra yeni bir sütun beklenir, onun yerine FROM geliyor.",
            tablo: Urun,
            kod: ["SELECT Ad, Fiyat,", "FROM Urun;"],
          },
          {
            soru: "Bu sorgu neden hata verir?",
            dogru: "Yan tümcelerin sırası yanlış; SELECT önce yazılır.",
            yanlis: {
              "Tablo adı küçük harfle yazılmalı.": "Sorun ad değil, sıradır.",
              "Yıldız kullanılmalı.": "Tek sütun seçmek geçerlidir.",
            },
            neden: "T-SQL yazımında SELECT, FROM yan tümcesinden önce gelir.",
            tablo: Kitap,
            kod: ["FROM Kitap", "SELECT Ad;"],
          },
          {
            soru: "Bu sorgu neden hata verir?",
            dogru: "Urun tablosunda Yazar sütunu yok.",
            yanlis: {
              "Metin sütunları seçilemez.": "Her türden sütun seçilebilir.",
              "WHERE eksik.": "WHERE zorunlu değildir.",
            },
            neden: "SELECT yalnız FROM ile verilen tablonun sütunlarını tanır.",
            tablo: Urun,
            kod: ["SELECT Ad, Yazar", "FROM Urun;"],
          },
        ]),
      ],
    ),
    sources: [
      ms(
        "t-sql/queries/select-transact-sql",
        "SELECT",
        "Söz dizimi ve mantıksal işlem sırası",
      ),
      ms(
        "t-sql/queries/select-clause-transact-sql",
        "SELECT clause",
        "Sütun listesi ve *",
      ),
    ],
  },
  {
    id: "tsql.t01-hesap-ve-takma-ad",
    topic: "tsql.T01.hesap-ve-takma-ad",
    why: "İstediğin bilgi her zaman tabloda hazır durmaz. KDV dâhil fiyatı ya da yıllık maaşı sorgu sırasında hesaplayıp anlaşılır bir başlıkla gösterebilirsin.",
    use: "Fiyat listelerinde, maaş raporlarında ve başlıkların Türkçe ya da daha açık olması gereken çıktılarda.",
    terms: [
      {
        tr: "Takma ad",
        en: "alias",
        meaning: "Sonuçtaki sütuna AS ile verilen geçici ad.",
      },
      {
        tr: "İfade",
        en: "expression",
        meaning: "Hesaplanıp tek bir değer veren yazım: Fiyat * 1.20.",
      },
    ],
    intro: [
      {
        heading: "SELECT içinde hesap",
        paragraphs: [
          "Sütun adının yanına işlem yazabilirsin: + toplama, - çıkarma, * çarpma, / bölme. Hesap her satır için ayrı yapılır.",
          "AS sözcüğü sonuçtaki sütuna ad verir. Ad vermezsen hesaplanan sütunun başlığı boş kalır.",
        ],
        sql: {
          sorgu: {
            tablo: Calisan,
            sutunlar: [
              "AdSoyad",
              { sol: "Maas", op: "*", sag: "12", ad: "YillikMaas" },
            ],
          },
        },
      },
      {
        heading: "Tablodaki değer değişmez",
        paragraphs: [
          "Fiyat * 1.20 yazmak ürünlere zam yapmaz. Hesap yalnız sonuçta görünür. Tabloyu değiştirmek için UPDATE komutu gerekir; onu veri değiştirme modülünde göreceksin.",
        ],
      },
    ],
    sahne: {
      tablo: Urun,
      sutunlar: [
        "Ad",
        { sol: "Fiyat", op: "*", sag: "1.20", ad: "KdvliFiyat" },
      ],
      kosul: kk("KategoriId", "=", 1),
    },
    details: [
      {
        heading: "Neden 15.0000 yazıyor?",
        paragraphs: [
          "Fiyat iki ondalık basamaklı bir decimal. 1.20 sabiti de iki basamaklı. SQL Server çarpmada bu basamakları toplar: sonuç dört basamaklı olur. 12.50 * 1.20 işlemi 15.0000 görünür. Değer 15 ile aynıdır, yalnız gösterilen basamak sayısı farklıdır.",
          "Toplama ve çıkarmada ise iki sayıdan ondalık basamağı çok olan esas alınır.",
        ],
        table: {
          head: ["İşlem", "Sonuç"],
          rows: [
            ["12.50 * 1.20", "15.0000"],
            ["12.50 + 5", "17.50"],
            ["40 + 10", "50"],
          ],
        },
      },
      {
        heading: "Tam sayı bölmesi",
        paragraphs: [
          "İki tam sayı bölünürse sonuç da tam sayıdır ve küsurat atılır: 7 / 2 işlemi 3 verir. Küsurat gerekiyorsa taraflardan birini ondalıklı yaz: 7 / 2.0. C++ dersindeki tamsayı bölmesiyle aynı mantıktır.",
        ],
      },
      {
        heading: "Takma ad nerede kullanılabilir?",
        paragraphs: [
          "Önce iki yeni sözcük: WHERE Fiyat > 50, yalnız fiyatı 50 üstünde olan satırları bırakır. ORDER BY Fiyat, sonucu fiyata göre sıralar. Bu derste ikisini tanıman yeterli; ayrıntıları T02 ve T03 bölümlerinde.",
          "SQL Server sorguyu mantıksal olarak şu sırayla işler: FROM, WHERE, SELECT, ORDER BY. Takma ad SELECT adımında doğar. Bu yüzden WHERE içinde kullanılamaz, ORDER BY içinde kullanılabilir.",
          "Takma adda boşluk istiyorsan köşeli parantez kullan: AS [Yıllık maaş].",
        ],
      },
    ],
    realWorld: [
      "Muhasebe raporu tabloda duran net tutardan KDV dâhil tutarı hesaplar; ikisini de saklamak gerekmez.",
      "Bir uygulama Türkçe başlık isterken tablodaki ad UrunId olabilir. AS bu farkı kapatır.",
    ],
    mistakes: [
      {
        mistake: "WHERE içinde takma ad kullanmak: WHERE KdvliFiyat > 50",
        why: "WHERE, SELECT adımından önce işlenir; o anda takma ad henüz yoktur.",
        fix: "Hesabı WHERE içinde yeniden yaz: WHERE Fiyat * 1.20 > 50.",
      },
      {
        mistake: "Yüzde 20 artış için Fiyat * 0.20 yazmak",
        why: "Bu yalnız artış miktarını verir.",
        fix: "Yeni fiyat için Fiyat * 1.20 yaz.",
      },
    ],
    exercises: uygulama(
      "hesap",
      [
        {
          name: "Hesabın sonucu",
          make: (r) => {
            const h = pick(r, HESAP);
            const satir = pick(r, h.t.satirlar);
            const q: Sorgu = {
              tablo: h.t,
              sutunlar: [h.ad, h.s],
              kosul: kk(h.t.sutunlar[0]?.ad as string, "=", satir[0] as number),
            };
            const cevap = Number(sorguSonucu(q).satirlar[0]?.[1]);
            const n = h.t.sutunlar.findIndex((s) => s.ad === h.s.sol);
            return {
              kind: "predict" as const,
              title: "Hesabın sonucu",
              prompt: `Sonuçtaki ${h.s.ad} değeri kaçtır? Sondaki sıfırları yazmak zorunda değilsin.`,
              code: sorguMetni(q),
              tablo: h.t,
              fields: [
                {
                  key: "sonuc",
                  label: h.s.ad,
                  answer: cevap,
                  format: "real" as const,
                },
              ],
              hints: [`Önce ${h.s.sol} değerini tablodan oku.`],
              solution: [
                `Bu satırda ${h.s.sol} = ${satir[n]}.`,
                `${satir[n]} ${h.s.op} ${h.s.sag} = ${cevap}`,
              ],
            };
          },
        },
        boslukSor(
          "Başlık ver",
          "Takma ad vermek için kullanılan sözcüğü hatırla.",
          (r) => {
            const h = pick(r, HESAP);
            return {
              soru: `Hesaplanan sütunun başlığı ${h.s.ad} olsun.`,
              tablo: h.t,
              kod: [
                `SELECT ${h.ad}, ${h.s.sol} ${h.s.op} ${h.s.sag} ___`,
                `FROM ${h.t.ad};`,
              ],
              kabul: [[`AS ${h.s.ad}`, h.s.ad]],
              tuzak: [
                {
                  blank: 0,
                  values: [`= ${h.s.ad}`, `, ${h.s.ad}`],
                  message: "Takma ad için AS kullanılır.",
                },
              ],
              neden:
                "AS yazmadan da takma ad verilebilir, ama AS okumayı kolaylaştırır.",
            };
          },
        ),
      ],
      [
        boslukSor("Hesabı yaz", "Sütun, işlem işareti ve sayı.", (r) => {
          const h = pick(r, HESAP);
          const { sol, op, sag, ad } = h.s;
          const sayi = sag === "1.20" ? ["1.20", "1.2"] : [sag];
          return {
            soru: `${h.ad} ile birlikte ${h.ne} ${ad} başlığıyla göster.`,
            tablo: h.t,
            kod: [`SELECT ${h.ad}, ___ AS ${ad}`, `FROM ${h.t.ad};`],
            kabul: [
              sayi.flatMap((x) =>
                op === "-"
                  ? [`${sol} - ${x}`]
                  : [`${sol} ${op} ${x}`, `${x} ${op} ${sol}`],
              ),
            ],
            tuzak:
              sag === "1.20"
                ? [
                    {
                      blank: 0,
                      values: ["Fiyat * 0.20", "Fiyat * 0.2"],
                      message:
                        "Bu yalnız artış miktarıdır; yeni fiyat isteniyor.",
                    },
                    {
                      blank: 0,
                      values: ["Fiyat * 1,20"],
                      message: "Ondalık ayırıcı nokta olmalıdır.",
                    },
                  ]
                : [],
            neden: "Hesap her satır için ayrı yapılır, tablo değişmez.",
          };
        }),
        secSor(
          "Kaç basamak?",
          "Çarpmada ondalık basamaklar toplanır; tam sayı bölmesinde küsurat atılır.",
          [
            {
              soru: "SELECT 9 / 2; sorgusunun sonucu nedir?",
              dogru: "4",
              yanlis: {
                "4.5": "İki taraf da tam sayı; sonuç da tam sayıdır.",
                "5": "Yuvarlanmaz, küsurat atılır.",
              },
              neden: "Tam sayı bölmesinde küsurat atılır.",
            },
            {
              soru: "SELECT 10.50 + 2; sorgusunun sonucu nasıl görünür?",
              dogru: "12.50",
              yanlis: {
                "12.5000": "Basamak toplama çarpmada olur.",
                "12": "Ondalıklı taraf küsuratı korur.",
              },
              neden: "Toplamada ondalık basamağı çok olan esas alınır.",
            },
            {
              soru: "decimal(10,2) türündeki 10.00 değeri 1.20 ile çarpılıyor. Sonuç nasıl görünür?",
              dogru: "12.0000",
              yanlis: {
                "12.00": "Çarpmada iki tarafın ondalık basamakları toplanır.",
                "12": "decimal sonuç ondalık basamaklarını gösterir.",
              },
              neden: "2 + 2 = 4 ondalık basamak.",
            },
          ],
        ),
      ],
      [
        secSor(
          "Takma ad geçerli mi?",
          "FROM, WHERE, SELECT, ORDER BY sırasını düşün.",
          [
            {
              soru: "Bu sorgu neden hata verir?",
              dogru: "WHERE işlenirken Kdvli adı henüz yoktur.",
              yanlis: {
                "1.20 tırnak içinde olmalı.": "Sayılar tırnaksız yazılır.",
                "Takma ad AS olmadan yazılmalı.": "AS doğru kullanılmış.",
              },
              neden:
                "WHERE, SELECT adımından önce işlenir. Hesap WHERE içinde yeniden yazılmalıdır.",
              tablo: Urun,
              kod: [
                "SELECT Ad, Fiyat * 1.20 AS Kdvli",
                "FROM Urun",
                "WHERE Kdvli > 50;",
              ],
            },
            {
              soru: "Bu sorgu çalışır mı?",
              dogru: "Evet; ORDER BY, SELECT adımından sonra işlenir.",
              yanlis: {
                "Hayır; takma ad yalnız başlıktır.":
                  "ORDER BY takma adı tanır.",
                "Hayır; ORDER BY yalnız tablodaki sütunu kabul eder.":
                  "Sonuçtaki sütun adıyla da sıralanabilir.",
              },
              neden: "ORDER BY işlenirken takma ad oluşmuştur.",
              tablo: Urun,
              kod: [
                "SELECT Ad, Fiyat * 1.20 AS Kdvli",
                "FROM Urun",
                "ORDER BY Kdvli;",
              ],
            },
            {
              soru: "Bu sorgu çalışınca tablodaki maaşlara ne olur?",
              dogru: "Değişmez; hesap yalnız sonuçta görünür.",
              yanlis: {
                "Herkesin maaşı yüzde 10 artar.":
                  "Tabloyu değiştirmek için UPDATE gerekir.",
              },
              neden: "SELECT yalnız okur.",
              tablo: Calisan,
              kod: ["SELECT AdSoyad, Maas * 1.10 AS Zamli", "FROM Calisan;"],
            },
          ],
        ),
        boslukSor(
          "Süzmeyi düzelt",
          "Takma ad yerine hesabın kendisini yaz.",
          (r) => {
            const h = pick(r, HESAP);
            const { sol, op, sag, ad } = h.s;
            const sinir = pick(
              r,
              sol === "Maas"
                ? op === "*"
                  ? [600000, 700000]
                  : [50000, 60000]
                : sol === "Sayfa"
                  ? [150, 200]
                  : [20, 30, 40],
            );
            return {
              soru: `Yalnız ${ad} değeri ${sinir} üstünde olanlar istensin. WHERE içinde takma ad kullanılamaz; koşulun sol tarafını yaz.`,
              tablo: h.t,
              kod: [
                `SELECT ${h.ad}, ${sol} ${op} ${sag} AS ${ad}`,
                `FROM ${h.t.ad}`,
                `WHERE ___ > ${sinir};`,
              ],
              kabul: [
                [
                  `${sol} ${op} ${sag}`,
                  ...(op === "-" ? [] : [`${sag} ${op} ${sol}`]),
                  ...(sag === "1.20" ? ["Fiyat * 1.2"] : []),
                ],
              ],
              tuzak: [
                {
                  blank: 0,
                  values: [ad],
                  message: "Takma ad WHERE işlendiğinde henüz yoktur.",
                },
                {
                  blank: 0,
                  values: [sol],
                  message: "Bu, hesaplanmamış değeri süzer.",
                },
              ],
              neden:
                "WHERE, SELECT adımından önce işlenir; bu yüzden hesap yeniden yazılır.",
            };
          },
        ),
      ],
    ),
    sources: [
      ms(
        "t-sql/queries/select-transact-sql",
        "SELECT",
        "Mantıksal işlem sırası ve takma adlar",
      ),
      ms(
        "t-sql/data-types/precision-scale-and-length-transact-sql",
        "Precision, scale, and length",
        "Aritmetik sonuçların ölçeği",
      ),
      ms(
        "t-sql/language-elements/divide-transact-sql",
        "Divide (/)",
        "Tam sayı bölmesi",
      ),
    ],
  },
  {
    id: "tsql.t01-distinct",
    topic: "tsql.T01.distinct",
    why: "“Kitaplığımızda hangi yazarlar var?” sorusuna aynı adı üç kez gösteren bir liste iyi bir cevap değildir. DISTINCT tekrar eden sonuç satırlarını teke indirir.",
    use: "Şehir, yazar, kategori gibi seçim listelerini doldururken ve “kaç farklı değer var?” sorusunda.",
    terms: [
      {
        tr: "DISTINCT",
        en: "distinct",
        meaning:
          "Sonuçtaki birbirinin aynısı olan satırlardan yalnız birini bırakır.",
      },
    ],
    intro: [
      {
        heading: "Tekrarları kaldır",
        paragraphs: [
          "Kitap tablosunda altı kitap, ama dört farklı yazar var. DISTINCT, SELECT sözcüğünden hemen sonra yazılır.",
        ],
        sql: { sorgu: { tablo: Kitap, sutunlar: ["Yazar"], farkli: true } },
      },
      {
        heading: "Satırın tamamına bakar",
        paragraphs: [
          "Birden çok sütun seçersen DISTINCT hepsine birlikte bakar. Aşağıda Selin Acar iki kez görünüyor; çünkü yıllar farklı. Yalnız bütün seçilen sütunları aynı olan satırlar tekrar sayılır.",
        ],
        sql: {
          sorgu: { tablo: Kitap, sutunlar: ["Yazar", "Yil"], farkli: true },
        },
      },
    ],
    sahne: { tablo: Ogrenci, sutunlar: ["Sehir"], farkli: true },
    details: [
      {
        heading: "NULL değerler DISTINCT içinde",
        paragraphs: [
          "Karşılaştırmada iki NULL eşit sayılmaz, ama DISTINCT onları aynı kabul eder. Birden çok NULL varsa sonuçta tek bir NULL satırı kalır.",
        ],
        sql: { sorgu: { tablo: Kitap, sutunlar: ["OduncAlan"], farkli: true } },
      },
      {
        heading: "Sonucun sırası",
        paragraphs: [
          "DISTINCT kullanınca sonuç bazen sıralı görünür. Buna güvenme: sıra yalnız ORDER BY yazınca garanti edilir. Bu ekrandaki sonuçlar kaynak tablodaki ilk görülme sırasıyla gösteriliyor.",
        ],
      },
    ],
    realWorld: [
      "Bir alışveriş sitesindeki “şehir seç” listesi, adres tablosundaki farklı şehirlerden oluşur.",
      "Hatalı veri ararken de işe yarar: “İzmir”, “Izmir” ve “İzmir/Bornova” ayrı satırlar olarak çıkıyorsa kayıtlar düzensizdir.",
    ],
    mistakes: [
      {
        mistake: "DISTINCT sözcüğünün yalnız ilk sütunu etkilediğini sanmak",
        why: "İlk sütunun hemen önünde yazılır.",
        fix: "DISTINCT satırın tamamına uygulanır. Yalnız farklı yazarları istiyorsan yalnız Yazar sütununu seç.",
      },
      {
        mistake: "Her sorguya alışkanlıkla DISTINCT eklemek",
        why: "Tekrarları hızla gizler.",
        fix: "Beklemediğin tekrar çoğunlukla sorgudaki bir hatayı gösterir. Önce tekrarın nedenini bul.",
      },
    ],
    exercises: uygulama(
      "distinct",
      [
        adetSor(
          "Farklı değer say",
          "Aynı değerleri bir kez say; NULL değerlerin hepsi tek satırdır.",
          (r) => {
            const [t, s] = pick(r, [
              [Kitap, "Yazar"],
              [Kitap, "Yil"],
              [Ogrenci, "Ad"],
              [Ogrenci, "Sehir"],
              [Ogrenci, "Sinif"],
              [Urun, "KategoriId"],
              [Urun, "Fiyat"],
              [Calisan, "Maas"],
              [Calisan, "DepartmanId"],
              [Kitap, "OduncAlan"],
            ] as [Tablo, string][]);
            return { tablo: t, sutunlar: [s], farkli: true };
          },
          (q) => ({
            n: q.tablo.satirlar.length,
            ileti: "Bu, DISTINCT olmadan dönecek satır sayısıdır.",
          }),
        ),
        boslukSor(
          "Tekrarları kaldır",
          "Sözcük SELECT ile sütunun arasına yazılır.",
          (r) => {
            const [t, s, ne] = pick(r, [
              [Kitap, "Yazar", "yazarları"],
              [Ogrenci, "Sehir", "şehirleri"],
              [Ogrenci, "Sinif", "sınıfları"],
              [Calisan, "DepartmanId", "departman numaralarını"],
            ] as [Tablo, string, string][]);
            return {
              soru: `${t.ad} tablosundaki farklı ${ne} birer kez listele.`,
              tablo: t,
              kod: ["SELECT ___", `FROM ${t.ad};`],
              kabul: [[`DISTINCT ${s}`]],
              tuzak: [
                {
                  blank: 0,
                  values: [s],
                  message: "Bu yazım tekrarları da getirir.",
                },
                {
                  blank: 0,
                  values: [`${s} DISTINCT`],
                  message: "DISTINCT sütun adından önce yazılır.",
                },
              ],
              neden: "DISTINCT aynı sonuç satırlarından birini bırakır.",
            };
          },
        ),
      ],
      [
        adetSor(
          "İki sütunla DISTINCT",
          "Yalnız iki değeri de aynı olan satırlar tekrar sayılır.",
          (r) => {
            const [t, s] = pick(r, [
              [Kitap, ["Yazar", "Yil"]],
              [Ogrenci, ["BolumId", "Sehir"]],
              [Ogrenci, ["Ad", "BolumId"]],
              [Ogrenci, ["Sinif", "Sehir"]],
              [Ogrenci, ["BolumId", "Sinif"]],
              [Urun, ["KategoriId", "Stok"]],
              [Kitap, ["Yazar", "OduncAlan"]],
            ] as [Tablo, string[]][]);
            return { tablo: t, sutunlar: s, farkli: true };
          },
          (q) => ({
            n: sorguSonucu({
              ...q,
              sutunlar: (q.sutunlar as string[]).slice(0, 1),
            }).satirlar.length,
            ileti:
              "Yalnız ilk sütuna baktın; DISTINCT iki sütunu birlikte karşılaştırır.",
          }),
        ),
        adetSor(
          "Önce süz, sonra teke indir",
          "WHERE önce, DISTINCT sonra işlenir.",
          (r) => {
            const [t, s, k] = pick(r, [
              [Kitap, "Yazar", kk("Yil", ">=", 2005)],
              [Kitap, "Yazar", kk("Sayfa", ">", 170)],
              [Ogrenci, "BolumId", kk("Sinif", "<=", 2)],
              [Ogrenci, "Sehir", kk("BolumId", "<>", 2)],
              [Urun, "KategoriId", kk("Stok", ">", 15)],
              [Calisan, "DepartmanId", kk("Maas", ">=", 54000)],
            ] as [Tablo, string, ReturnType<typeof kk>][]);
            return { tablo: t, sutunlar: [s], farkli: true, kosul: k };
          },
          (q) => ({
            n: sorguSonucu({ ...q, farkli: false }).satirlar.length,
            ileti:
              "Süzmeyi doğru yaptın, ama tekrar eden değerleri teke indirmedin.",
          }),
        ),
      ],
      [
        secSor(
          "DISTINCT ne yapar?",
          "Seçilen bütün sütunları birlikte düşün.",
          [
            {
              soru: "Yalnız farklı yazarlar isteniyor, ama bu sorgu Selin Acar adını iki kez gösteriyor. Neden?",
              dogru: "Kitap adları farklı olduğu için satırlar aynı değildir.",
              yanlis: {
                "DISTINCT metin sütunlarında çalışmaz.":
                  "Metinlerde de çalışır.",
                "Yazar ilk sütun olmadığı için.":
                  "Sütun sırası DISTINCT sonucunu değiştirmez.",
              },
              neden:
                "DISTINCT satırın tamamını karşılaştırır. Yalnız Yazar seçilmelidir.",
              tablo: Kitap,
              kod: ["SELECT DISTINCT Ad, Yazar", "FROM Kitap;"],
            },
            {
              soru: "Birincil anahtar sütunu seçilirse DISTINCT kaç satır eler?",
              dogru: "Hiçbirini; her satırın anahtarı farklıdır.",
              yanlis: {
                "Aynı adlı öğrencileri eler.":
                  "OgrenciNo farklı olduğu için satırlar farklıdır.",
                "Yalnız NULL satırları eler.":
                  "Birincil anahtarda NULL bulunmaz.",
              },
              neden: "Benzersiz bir sütun varsa bütün satırlar farklıdır.",
              tablo: Ogrenci,
              kod: ["SELECT DISTINCT OgrenciNo, Ad", "FROM Ogrenci;"],
            },
            {
              soru: "OduncAlan sütununda üç NULL var. DISTINCT sonucunda kaç NULL satırı görünür?",
              dogru: "Bir",
              yanlis: {
                Üç: "DISTINCT, NULL değerleri birbirine eşit kabul eder.",
                Hiç: "DISTINCT NULL satırını silmez, teke indirir.",
              },
              neden: "DISTINCT için NULL değerler aynı sayılır.",
              tablo: Kitap,
              kod: ["SELECT DISTINCT OduncAlan", "FROM Kitap;"],
            },
          ],
        ),
        adetSor(
          "DISTINCT gerekli mi?",
          "Önce süzülen satırları, sonra seçilen sütundaki tekrarları say.",
          (r) => {
            const { tablo, kosul } = rastgeleKarsi(r);
            const s = pick(
              r,
              tablo.sutunlar
                .slice(1)
                .filter((x) => !adSutunlari(tablo).includes(x.ad)),
            ).ad;
            return { tablo, sutunlar: [s], farkli: true, kosul };
          },
          (q) => ({
            n: sorguSonucu({ ...q, farkli: false }).satirlar.length,
            ileti: "Tekrar eden değerleri teke indirmedin.",
          }),
        ),
      ],
    ),
    sources: [
      ms(
        "t-sql/queries/select-clause-transact-sql",
        "SELECT clause",
        "DISTINCT ve NULL",
      ),
    ],
  },
];

export const LESSONS = dersler(LISTE);
