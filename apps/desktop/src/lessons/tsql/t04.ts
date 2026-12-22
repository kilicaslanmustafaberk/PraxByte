/** T04: metin, sayı ve tarih fonksiyonları, tür dönüşümü, NULL yerine değer ve CASE. */
import { int, type LessonContent, pick } from "../types.ts";
import { bAdet, bBosluk, bHavuz, bHucre, bIki, bSonuc } from "./betikSor.ts";
import type { Hesap } from "./genis.ts";
import {
  ABS,
  ARTI,
  as,
  CASE,
  CAST,
  CEILING,
  CHARINDEX,
  COALESCE,
  CONCAT,
  DATEADD,
  DATEDIFF,
  DAY,
  ders,
  EOMONTH,
  FLOOR,
  HESAP,
  ISNULL,
  LEFT,
  LEN,
  LON,
  LOWER,
  listele,
  lit,
  MONTH,
  REPLACE,
  RIGHT,
  ROUND,
  S,
  SUBSTRING,
  T,
  UPPER,
  YEAR,
} from "./kisa.ts";
import { bos, kk, ms, siniflaSor } from "./ortak.ts";
import type { Tablo } from "./tablo.ts";
import {
  Bolum,
  Calisan,
  Ders,
  DersKaydi,
  Izin,
  Kategori,
  Kitap,
  Odunc,
  Ogrenci,
  Proje,
  Siparis,
  SiparisDetay,
  StokHareketi,
  Tedarikci,
  Urun,
  Uye,
} from "./veri.ts";

const ADLI: [Tablo, string][] = [
  [Urun, "Ad"],
  [Kitap, "Ad"],
  [Ogrenci, "Soyad"],
  [Calisan, "AdSoyad"],
  [Ders, "Kod"],
  [Tedarikci, "Ad"],
];
const pk = (t: Tablo) => t.sutunlar[0]?.ad as string;
const idler = (t: Tablo) => t.satirlar.map((x) => x[0] as number);

const LISTE: LessonContent[] = [
  ders({
    mod: "T04",
    ad: "metin-fonksiyonlari",
    why: "Veriler her zaman istediğin biçimde durmaz: ad büyük harfle istenir, ders kodunun yalnız harfleri gerekir, iki sütun tek yazıda birleşir. Metin fonksiyonları tabloyu değiştirmeden sonucu biçimlendirir.",
    use: "Etiket ve belge hazırlama, arama, kod parçalama ve veri temizleme.",
    terms: [
      [
        "Fonksiyon",
        "function",
        "Verdiğin değerden yeni bir değer üreten hazır işlem.",
      ],
      [
        "Bağımsız değişken",
        "argument",
        "Fonksiyona parantez içinde verilen değer.",
      ],
      ["Metin birleştirme", "concatenation", "Metinleri uç uca ekleme."],
    ],
    intro: [
      {
        h: "Her satır için bir değer üretir",
        p: [
          "LEN metnin uzunluğunu verir. UPPER büyük, LOWER küçük harfe çevirir. LEFT baştan, RIGHT sondan istediğin kadar karakter alır.",
          "Fonksiyon yalnız sonucu etkiler; tablodaki değer aynı kalır.",
        ],
        b: S({
          t: Ders,
          sec: [
            "Kod",
            as(LEFT("Kod", 3), "Bolum"),
            as(RIGHT("Kod", 3), "Numara"),
            as(LEN("Ad"), "AdUzunlugu"),
          ],
        }),
      },
      {
        h: "Metinleri birleştir",
        p: [
          "CONCAT parçaları uç uca ekler. Aradaki boşluğu da bir parça olarak yazarsın: N' '.",
        ],
        b: S({
          t: Ogrenci,
          sec: [
            "OgrenciNo",
            as(CONCAT("Ad", lit(" "), UPPER("Soyad")), "TamAd"),
          ],
          kosul: kk("Sinif", ">=", 3),
        }),
      },
    ],
    sahne: S({
      t: Urun,
      sec: ["Ad", as(LEN("Ad"), "Uzunluk"), as(UPPER("Ad"), "Buyuk")],
      kosul: kk("LEN(Ad)", ">", 6),
      ek: [LEN("Ad")],
      sirala: [{ sutun: "Uzunluk", azalan: true }, { sutun: "Ad" }],
    }),
    details: [
      {
        h: "Parça bul ve değiştir",
        p: [
          "SUBSTRING(metin, başlangıç, adet) ortadan parça alır; ilk karakterin yeri 1’dir. CHARINDEX aranan metnin kaçıncı karakterde başladığını verir, bulamazsa 0 döndürür. REPLACE geçen her yeri değiştirir.",
        ],
        b: S({
          t: Uye,
          sec: [
            "AdSoyad",
            as(CHARINDEX(" ", "AdSoyad"), "BoslukYeri"),
            as(SUBSTRING("AdSoyad", 1, 3), "IlkUc"),
            as(REPLACE("AdSoyad", " ", "_"), "KullaniciAdi"),
          ],
        }),
      },
      {
        h: "NULL varsa + ile CONCAT ayrılır",
        p: [
          "+ ile birleştirirken parçalardan biri NULL ise sonucun tamamı NULL olur. CONCAT ise NULL parçayı boş metin sayar.",
        ],
        b: S({
          t: Tedarikci,
          sec: [
            "Ad",
            as(ARTI("Ad", lit(" / "), "Sehir"), "ArtiIle"),
            as(CONCAT("Ad", lit(" / "), "Sehir"), "ConcatIle"),
          ],
        }),
      },
      {
        h: "LEN sondaki boşluğu saymaz",
        p: [
          "LEN(N'ab  ') sonucu 2’dir. Baştaki boşluklar ise sayılır. Baştaki ve sondaki boşlukları TRIM siler.",
          "Türkçe’de i harfinin büyüğü İ, ı harfinin büyüğü I’dır. UPPER’ın hangisini vereceğini harmanlama belirler; dersteki sonuçlar Turkish_CI_AS içindir.",
        ],
      },
      {
        h: "Başka veritabanlarında",
        p: [
          "Aynı iş için adlar değişebilir. Burada yalnız SQL Server yazımı kullanılır.",
        ],
        tablo: {
          head: ["İş", "SQL Server", "MySQL", "SQLite"],
          rows: [
            ["Uzunluk", "LEN", "CHAR_LENGTH", "length"],
            ["Yer bulma", "CHARINDEX", "LOCATE", "instr"],
          ],
        },
      },
    ],
    realWorld: [
      "Kargo etiketinde ad ve soyad tek satırda, soyad büyük harfle basılır.",
      "Ders kodunun ilk üç harfinden bölüm bulunur.",
    ],
    mistakes: [
      [
        "Ad + Soyad yazıp arada boşluk beklemek",
        "+ yalnız verilen parçaları ekler.",
        "Boşluğu ayrı parça yaz: Ad + N' ' + Soyad.",
      ],
      [
        "SUBSTRING’de ilk karakteri 0 saymak",
        "C++ gibi dillerde sayma 0’dan başlar.",
        "T-SQL’de ilk karakterin yeri 1’dir.",
      ],
    ],
    kolay: [
      bHucre("Uzunluğu hesapla", "Harfleri ve aradaki boşlukları say.", (r) => {
        const [t, s] = pick(r, ADLI);
        const id = pick(r, idler(t));
        const n = LEN(s).f(
          () =>
            t.satirlar.find((x) => x[0] === id)?.[
              t.sutunlar.findIndex((y) => y.ad === s)
            ] ?? null,
        ) as number;
        return {
          q: S({
            t,
            sec: [as(LEN(s), "Uzunluk")],
            kosul: kk(pk(t), "=", id),
          }),
          tuzak: [[n - 1, "Aradaki boşluk da bir karakterdir; onu saydın mı?"]],
        };
      }),
      bSonuc(
        "Fonksiyonu seç",
        "Sonuçtaki metin değerin başından mı, sonundan mı alınmış?",
        (r) => {
          const [t, s] = pick(r, ADLI);
          const n = int(r, 2, 4);
          const y = (h: Hesap) => S({ t, sec: [pk(t), as(h, "Parca")] });
          const [a, b, c] = pick(r, [
            [LEFT(s, n), RIGHT(s, n), SUBSTRING(s, 2, n)],
            [RIGHT(s, n), LEFT(s, n), SUBSTRING(s, 2, n)],
            [SUBSTRING(s, 2, n), LEFT(s, n), SUBSTRING(s, 3, n)],
          ] as [Hesap, Hesap, Hesap][]);
          return {
            dogru: y(a),
            yanlis: [
              [y(b), "Bu fonksiyon metnin başka ucundan karakter alır."],
              [y(c), "Başlangıç yeri farklı. İlk karakterin yeri 1’dir."],
              [y(UPPER(s)), "UPPER metni kısaltmaz, büyük harfe çevirir."],
            ],
          };
        },
      ),
      siniflaSor(
        "İşe göre fonksiyon",
        "Her iş için uygun fonksiyonu seç.",
        "Önce sonucun sayı mı, metin mi olacağını düşün.",
        () => ({
          siniflar: ["LEN", "UPPER", "REPLACE", "CHARINDEX"],
          durumlar: [
            [
              "Adı 20 karakterden uzun ürünleri bulmak",
              "LEN",
              "Karakter sayısını LEN verir.",
            ],
            [
              "Soyadı belgede büyük harfle yazmak",
              "UPPER",
              "Harfleri UPPER büyütür.",
            ],
            [
              "Telefon numarasındaki tireleri kaldırmak",
              "REPLACE",
              "Tire yerine boş metin konur.",
            ],
            [
              "E-postada @ işaretinin yerini bulmak",
              "CHARINDEX",
              "Aranan metnin yerini CHARINDEX verir.",
            ],
            [
              "En çok 5 karakterli açıklamaları bulmak",
              "LEN",
              "Uzunluğu küçük olanlar aranır.",
            ],
            [
              "“Cad.” kısaltmasını “Caddesi” yapmak",
              "REPLACE",
              "Bir metin başka metinle değiştirilir.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bBosluk("Parçayı al", "Sıra: metin, başlangıç yeri ya da adet.", (r) => {
        const n = int(r, 2, 3);
        const [t, h, istek, yaz] = pick(r, [
          [
            Ders,
            LEFT("Kod", 3),
            "Ders kodunun baştaki üç harfini göster.",
            ["LEFT(Kod, 3)", "SUBSTRING(Kod, 1, 3)"],
          ],
          [
            Ders,
            RIGHT("Kod", 3),
            "Ders kodunun sondaki üç rakamını göster.",
            ["RIGHT(Kod, 3)", "SUBSTRING(Kod, 4, 3)"],
          ],
          [
            Urun,
            LEFT("Ad", n),
            `Ürün adının ilk ${n} karakterini göster.`,
            [`LEFT(Ad, ${n})`, `SUBSTRING(Ad, 1, ${n})`],
          ],
          [
            Calisan,
            UPPER("AdSoyad"),
            "Çalışan adlarını büyük harfle göster.",
            ["UPPER(AdSoyad)"],
          ],
          [
            Bolum,
            LEN("Ad"),
            "Bölüm adlarının karakter sayısını göster.",
            ["LEN(Ad)"],
          ],
        ] as [Tablo, Hesap, string, [string, ...string[]]][]);
        return {
          q: S({ t, sec: [as(h, "Sonuc")] }),
          bosluk: [yaz],
          istek,
          neden: `${h.sql} istenen değeri her satır için ayrı üretir.`,
          tuzak: [
            [
              0,
              [h.sql.replace("LEFT", "RIGHT"), "RIGHT(Ad, 2)"].filter(
                (x) => !yaz.includes(x),
              ),
              "Metnin hangi ucu isteniyor?",
            ],
          ],
        };
      }),
      bAdet(
        "Uzunluğa göre süz",
        "WHERE içinde fonksiyonun sonucu karşılaştırılır.",
        (r) => {
          const [t, s] = pick(r, ADLI.slice(0, 4));
          const n = int(r, 4, 12);
          return {
            q: S({
              t,
              sec: [s],
              ek: [LEN(s)],
              kosul: kk(`LEN(${s})`, pick(r, [">", "<="]), n),
            }),
          };
        },
      ),
      bHavuz(
        "Hatalı sonucu açıkla",
        "İlk karakterin yeri 1’dir; NULL’u da düşün.",
        [
          {
            soru: "Sorgu ilk üç harfi vermeliydi, ama yalnız iki harf geldi. Neden?",
            kod: ["SELECT SUBSTRING(Kod, 0, 3) AS Bolum", "FROM Ders;"],
            tablolar: [Ders],
            dogru: "Başlangıç 0 yazılmış; ilk karakterin yeri 1’dir.",
            yanlis: {
              "SUBSTRING en çok iki karakter verir.": "Böyle bir sınır yoktur.",
              "Kod sütunu metin değildir.": "Kod nvarchar türündedir.",
            },
            neden:
              "0’dan başlayan üç karakterlik parçanın ilki metnin dışında kalır. SUBSTRING(Kod, 1, 3) yazılmalıdır.",
          },
          {
            soru: "Temiz Ev firması için sonuç neden NULL?",
            kod: ["SELECT Ad + N' / ' + Sehir AS Etiket", "FROM Tedarikci;"],
            tablolar: [Tedarikci],
            dogru: "Şehir NULL; + ile birleştirmede sonuç da NULL olur.",
            yanlis: {
              "Firma adında boşluk var.": "Boşluk birleştirmeyi bozmaz.",
              "Eğik çizgi özel karakterdir.":
                "Tırnak içindeki eğik çizgi düz metindir.",
            },
            neden: "CONCAT kullanılırsa NULL parça boş metin sayılır.",
          },
          {
            soru: "Bu sorgudan sonra Urun tablosundaki adlar ne olur?",
            kod: ["SELECT UPPER(Ad) AS Ad", "FROM Urun;"],
            tablolar: [Urun],
            dogru: "Değişmez; yalnız sonuç büyük harfle görünür.",
            yanlis: {
              "Hepsi kalıcı olarak büyük harf olur.":
                "SELECT tabloyu değiştirmez.",
              "Yalnız ilk harfler büyür.": "UPPER bütün harfleri büyütür.",
            },
            neden: "Kalıcı değişiklik için UPDATE gerekir.",
          },
          {
            soru: "CHARINDEX(N'z', N'Kaya') sonucu nedir?",
            dogru: "0; aranan harf metinde yok.",
            yanlis: {
              "NULL; harf bulunamadı.":
                "NULL, bağımsız değişkenlerden biri NULL ise gelir.",
              "-1; arama başarısız.": "C++ ve JavaScript alışkanlığıdır.",
            },
            neden: "CHARINDEX bulamadığında 0 döndürür.",
          },
        ],
      ),
    ],
    zor: [
      bIki(
        "+ ile CONCAT’i karşılaştır",
        "NULL olan satırlara ayrıca bak.",
        (r) => {
          const [t, a, b] = pick(r, [
            [Tedarikci, "Ad", "Sehir"],
            [Ogrenci, "Soyad", "Sehir"],
            [Ogrenci, "Ad", "Soyad"],
            [Kategori, "Ad", "Ad"],
          ] as [Tablo, string, string][]);
          const ayrac = pick(r, [" / ", " - ", ", "]);
          return {
            a: S({ t, sec: [as(ARTI(a, lit(ayrac), b), "Etiket")] }),
            b: S({ t, sec: [as(CONCAT(a, lit(ayrac), b), "Etiket")] }),
            neden:
              "Bütün parçalar doluysa iki yazım aynıdır. Parçalardan biri NULL ise + NULL, CONCAT eksik parçasız metni verir.",
          };
        },
      ),
      bHucre(
        "İç içe fonksiyon",
        "En içteki parantezden dışarı doğru hesapla.",
        (r) => {
          const [t, s] = pick(r, ADLI);
          const id = pick(r, idler(t));
          const h = pick(r, [
            LEN(CONCAT(s, lit(pick(r, ["!", "---", " (yeni)"])))),
            LEN(REPLACE(s, "a", "")),
            LEN(LEFT(s, 5)),
            CHARINDEX("a", LOWER(s)),
          ]);
          return {
            q: S({ t, sec: [as(h, "Sonuc")], kosul: kk(pk(t), "=", id) }),
          };
        },
      ),
      bSonuc(
        "Etiketi üreten sorgu",
        "Sonuçta hangi parçalar var, NULL satırda ne görünüyor?",
        (r) => {
          const ayrac = pick(r, [" - ", ", ", " / "]);
          const y = (h: Hesap) => S({ t: Tedarikci, sec: [as(h, "Etiket")] });
          const l = lit(ayrac);
          const [d, ...k] = pick(r, [
            [
              CONCAT("Ad", l, "Sehir"),
              ARTI("Ad", l, "Sehir"),
              CONCAT("Sehir", l, "Ad"),
              CONCAT("Ad", l, UPPER("Sehir")),
            ],
            [
              ARTI("Ad", l, "Sehir"),
              CONCAT("Ad", l, "Sehir"),
              ARTI("Sehir", l, "Ad"),
              ARTI("Ad", l, LEFT("Sehir", 3)),
            ],
          ] as Hesap[][]) as [Hesap, ...Hesap[]];
          return {
            dogru: y(d),
            yanlis: k.map((x, i) => [
              y(x),
              [
                "Şehri bilinmeyen firmanın satırına bak: + ve CONCAT orada ayrılır.",
                "Parçaların sırası ters.",
                "Şehrin yazımı sonuçtakinden farklı olur.",
              ][i] as string,
            ]),
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/functions/string-functions-transact-sql",
        "String Functions",
        "Fonksiyon listesi",
      ),
      ms("t-sql/functions/len-transact-sql", "LEN", "Sondaki boşluklar"),
      ms("t-sql/functions/concat-transact-sql", "CONCAT", "NULL davranışı"),
    ],
  }),
  ders({
    mod: "T04",
    ad: "sayi-fonksiyonlari",
    why: "Koli sayısı 3,2 olamaz, fiyat iki basamakla yazılmalıdır, 7 öğrenci 2 kişilik sıralara bölünecektir. Bu işler için yuvarlama ve bölme kurallarını bilmen gerekir.",
    use: "Fiyat hesabı, paketleme, ortalama gösterme ve tek-çift ayırma.",
    terms: [
      ["Yuvarlama", "rounding", "Sayıyı istenen basamağa getirme."],
      [
        "Tam sayı bölmesi",
        "integer division",
        "İki tam sayı bölününce ondalık kısmın atılması.",
      ],
      ["Kalan", "modulo, %", "Bölmeden artan sayı."],
    ],
    intro: [
      {
        h: "Yuvarla, yukarı ya da aşağı çek",
        p: [
          "ROUND(sayı, basamak) en yakına yuvarlar. CEILING bir üst tam sayıya, FLOOR bir alt tam sayıya gider. ABS eksi işaretini kaldırır.",
        ],
        b: S({
          t: Urun,
          sec: [
            "Ad",
            "Fiyat",
            as(ROUND("Fiyat", 0, "decimal(10,2)"), "Yuvarlak"),
            as(CEILING("Fiyat"), "Yukari"),
            as(FLOOR("Fiyat"), "Asagi"),
          ],
          kosul: kk("Fiyat", "<", 50),
        }),
      },
      {
        h: "Tam sayı bölmesi ondalığı atar",
        p: [
          "İki int değeri bölersen sonuç da int olur: 7 / 2 sonucu 3’tür. Kalanı % verir: 7 % 2 sonucu 1’dir. Ondalık istiyorsan sayılardan birini 2.0 gibi ondalıklı yaz.",
        ],
        b: S({
          t: Urun,
          sec: [
            "Ad",
            "Stok",
            as(HESAP("Stok", "/", lit(6)), "DoluKoli"),
            as(HESAP("Stok", "%", lit(6)), "Artan"),
          ],
        }),
      },
    ],
    sahne: S({
      t: Urun,
      sec: ["Ad", "Stok", as(HESAP("Stok", "/", lit(6)), "Koli")],
      ek: [HESAP("Stok", "%", lit(6))],
      kosul: kk("Stok % 6", "=", 0),
      sirala: [{ sutun: "Koli", azalan: true }, { sutun: "Ad" }],
    }),
    details: [
      {
        h: "ROUND basamağı silmez",
        p: [
          "ROUND(64.90, 0) sonucu 65.00 olarak görünür; değer yuvarlanır ama sütunun basamak sayısı kalır. Basamak sayısını değiştirmek için CAST kullanılır.",
          "Basamak yerine eksi sayı yazarsan virgülün soluna yuvarlar: ROUND(148, -1) sonucu 150’dir.",
        ],
      },
      {
        h: "Eksi sayılarda yön",
        p: [
          "CEILING sayı doğrusunda sağa, FLOOR sola gider: CEILING(-2.5) sonucu -2, FLOOR(-2.5) sonucu -3’tür.",
        ],
        b: S({
          t: StokHareketi,
          sec: ["HareketId", "Miktar", as(ABS("Miktar"), "Adet")],
          kosul: kk("Miktar", "<", 0),
        }),
      },
      {
        h: "Sıfıra bölme",
        p: [
          "Bölen 0 ise sorgu hata verir ve durur. NULLIF(bölen, 0) sıfırı NULL yapar; o satırın sonucu NULL olur, diğer satırlar hesaplanır.",
        ],
        kod: ["SELECT Ad, 1000 / NULLIF(Stok, 0) AS Oran", "FROM Urun;"],
      },
    ],
    realWorld: [
      "Depoda 13 şişe için 6’lık 3 koli gerekir: CEILING(13 / 6.0).",
      "Kasada kuruşu olmayan ödeme için tutar yuvarlanır.",
    ],
    mistakes: [
      [
        "Vize ve finalin ortalamasını (Vize + Final) / 2 ile hesaplayıp ondalık beklemek",
        "Sütunlar int, 2 de int; ondalık kısım atılır.",
        "2.0’a böl: (Vize + Final) / 2.0.",
      ],
      [
        "Gereken koli sayısını Stok / 6 ile bulmak",
        "Bölme aşağı doğru keser; artan ürünler için koli kalmaz.",
        "CEILING(Stok / 6.0) kullan.",
      ],
    ],
    kolay: [
      bHucre(
        "Yuvarlama sonucu",
        "CEILING yukarı, FLOOR aşağı, ROUND en yakına gider.",
        (r) => {
          const id = pick(r, [1, 2, 3, 4, 7, 8]);
          const h = pick(r, [
            CEILING("Fiyat"),
            FLOOR("Fiyat"),
            ROUND("Fiyat", 0, "decimal(10,2)"),
            ROUND("Fiyat", 1, "decimal(10,2)"),
          ]);
          return {
            q: S({
              t: Urun,
              sec: [as(h, "Sonuc")],
              kosul: kk("UrunId", "=", id),
            }),
          };
        },
      ),
      bHucre(
        "Bölüm ve kalan",
        "Önce tam kaç kez sığdığını, sonra artanı bul.",
        (r) => {
          const n = int(r, 3, 9);
          const [t, s] = pick(r, [
            [Urun, "Stok"],
            [Kitap, "Sayfa"],
            [Ders, "Kredi"],
            [SiparisDetay, "Adet"],
          ] as [Tablo, string][]);
          return {
            q: S({
              t,
              sec: [
                as(HESAP(s, "/", lit(n)), "Bolum"),
                as(HESAP(s, "%", lit(n)), "Kalan"),
              ],
              kosul: kk(pk(t), "=", pick(r, idler(t))),
            }),
            yer: [
              [0, 0],
              [0, 1],
            ],
          };
        },
      ),
      siniflaSor(
        "Doğru fonksiyonu seç",
        "Her iş için uygun işlemi seç.",
        "Sonuç yukarı mı, aşağı mı, en yakına mı gitmeli?",
        () => ({
          siniflar: ["CEILING", "FLOOR", "ROUND", "%"],
          durumlar: [
            [
              "Bütün ürünler sığacak kadar koli sayısı",
              "CEILING",
              "Artan ürün için de koli gerekir.",
            ],
            [
              "Eldeki parayla alınabilecek tam ürün sayısı",
              "FLOOR",
              "Yarım ürün alınamaz; aşağı inilir.",
            ],
            [
              "Ortalamayı bir ondalık basamakla göstermek",
              "ROUND",
              "En yakın değere yuvarlanır.",
            ],
            [
              "Numarası çift olan sıraları bulmak",
              "%",
              "2 ile bölümünden kalan 0 olmalıdır.",
            ],
            [
              "Takımlar kurulunca açıkta kalan kişi sayısı",
              "%",
              "Açıkta kalan, bölmeden artandır.",
            ],
            [
              "Yarım saati tam saat sayan otopark ücreti",
              "CEILING",
              "Başlayan saat tam sayılır.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bBosluk("Hesabı yaz", "Tam sayı bölmesi ondalığı atar.", (r) => {
        const n = pick(r, [4, 5, 6, 8, 10, 12]);
        const [h, istek, yaz, tuzak, neden] = pick(r, [
          [
            CEILING(HESAP("Stok", "/", LON(n), "decimal(20,6)")),
            `Her ürünün ${n} adetlik kolilere tamamen sığması için gereken koli sayısını bul.`,
            [`CEILING(Stok / ${n}.0)`, `CEILING(Stok * 1.0 / ${n})`],
            [`CEILING(Stok / ${n})`, `Stok / ${n}`],
            "Bölme ondalıklı yapılmazsa artan ürünler CEILING’e ulaşmadan atılır.",
          ],
          [
            HESAP("Stok", "%", lit(n)),
            `${n} adetlik koliler dolunca artan ürün sayısını bul.`,
            [`Stok % ${n}`],
            [`Stok / ${n}`],
            "% bölmeden kalanı verir.",
          ],
          [
            ROUND("Fiyat", 1, "decimal(10,2)"),
            "Fiyatı bir ondalık basamağa yuvarla.",
            ["ROUND(Fiyat, 1)"],
            ["ROUND(Fiyat)", "CEILING(Fiyat)"],
            "ROUND’un ikinci bağımsız değişkeni basamak sayısıdır ve yazılması zorunludur.",
          ],
        ] as [Hesap, string, [string, ...string[]], string[], string][]);
        const sql = h.sql.startsWith("CEILING") ? yaz[0] : h.sql;
        return {
          q: S({ t: Urun, sec: ["Ad", as({ ...h, sql }, "Sonuc")] }),
          bosluk: [yaz],
          istek,
          neden,
          tuzak: [[0, tuzak, "Ondalık kısma ya da istenen değere ne oldu?"]],
        };
      }),
      bAdet("Kalanla süz", "Koşul her satırın kalanına bakar.", (r) => {
        const n = int(r, 2, 5);
        const [t, s] = pick(r, [
          [Urun, "Stok"],
          [Kitap, "Sayfa"],
          [Kitap, "Yil"],
          [Ogrenci, "OgrenciNo"],
          [Siparis, "SiparisId"],
        ] as [Tablo, string][]);
        return {
          q: S({
            t,
            sec: [pk(t)],
            ek: [HESAP(s, "%", lit(n))],
            kosul: kk(`${s} % ${n}`, pick(r, ["=", "<>"]), 0),
          }),
        };
      }),
      bHavuz("Bölme hatası", "Bölünen ve bölenin türüne bak.", [
        {
          soru: "Vize 55, final 60 olan öğrencinin ortalaması neden 57 çıkıyor?",
          kod: [
            "SELECT (Vize + Final) / 2 AS Ortalama",
            "FROM DersKaydi",
            "WHERE KayitId = 2;",
          ],
          tablolar: [DersKaydi],
          dogru: "Toplam ve 2 tam sayı; ondalık kısım atılıyor.",
          yanlis: {
            "SQL Server en yakına yuvarlıyor.":
              "57,5 yuvarlansaydı 58 olurdu; burada kesiliyor.",
            "Final notu eksik sayılıyor.": "Toplam 115 doğru hesaplanıyor.",
          },
          neden: "(Vize + Final) / 2.0 yazılırsa 57.500000 gelir.",
        },
        {
          soru: "Stokta 0 olan ürün eklenince 1000 / Stok ne yapar?",
          dogru: "Sorgu sıfıra bölme hatası verir ve durur.",
          yanlis: {
            "O satırda 0 yazar.": "Sıfıra bölmenin sonucu 0 değildir.",
            "O satırda NULL yazar, diğerlerini gösterir.":
              "Bu, NULLIF(Stok, 0) kullanırsan olur.",
          },
          neden: "NULLIF(Stok, 0) sıfırı NULL’a çevirerek hatayı önler.",
        },
        {
          soru: "CEILING(13 / 6) sonucu neden 3 değil 2?",
          dogru: "13 / 6 önce 2 olur; CEILING’e ondalık kısım ulaşmaz.",
          yanlis: {
            "CEILING aşağı yuvarlar.": "Aşağı yuvarlayan FLOOR’dur.",
            "CEILING yalnız eksi sayılarda çalışır.":
              "Her sayıda bir üst tam sayıya gider.",
          },
          neden: "13 / 6.0 yazılırsa 2,16… olur ve CEILING 3 verir.",
        },
      ]),
    ],
    zor: [
      bIki(
        "İki hesabı karşılaştır",
        "Tam bölünen ve bölünmeyen birer değerle dene.",
        (r) => {
          const n = int(r, 3, 8);
          const y = (h: Hesap) => S({ t: Urun, sec: [as(h, "Sonuc")] });
          const [a, b, neden] = pick(r, [
            [
              HESAP("Stok", "/", lit(n)),
              CAST(FLOOR(HESAP("Stok", "/", LON(n), "decimal(20,6)")), "int"),
              "Artı sayılarda tam sayı bölmesi, ondalıklı sonucu aşağı yuvarlamakla aynıdır.",
            ],
            [
              CEILING("Fiyat"),
              FLOOR("Fiyat"),
              "Fiyat zaten tam sayıysa ikisi aynı, değilse CEILING bir büyüktür.",
            ],
            [
              ROUND("Fiyat", 0, "decimal(10,2)"),
              FLOOR("Fiyat"),
              "Ondalık kısmı yarımdan küçük olan fiyatlarda ikisi aynıdır.",
            ],
          ] as [Hesap, Hesap, string][]);
          const duzelt = (h: Hesap): Hesap => ({
            ...h,
            sql: h.sql.replace(/\/ (\d+)\)/, `/ $1.0)`),
          });
          return { a: y(a), b: y(duzelt(b)), neden };
        },
      ),
      bSonuc(
        "Tabloyu üreten hesap",
        "Bir satırı elle hesapla, seçenekleri onunla ele.",
        (r) => {
          const n = int(r, 4, 9);
          const y = (h: Hesap) =>
            S({
              t: Urun,
              sec: ["Ad", as(h, "Sonuc")],
              kosul: kk("Stok", ">", 0),
            });
          const [d, a, b, c] = pick(r, [
            [
              HESAP("Stok", "%", lit(n)),
              HESAP("Stok", "/", lit(n)),
              HESAP("Stok", "-", lit(n)),
              HESAP("Stok", "%", lit(n + 1)),
            ],
            [
              HESAP("Stok", "/", lit(n)),
              HESAP("Stok", "%", lit(n)),
              HESAP("Stok", "/", lit(n + 1)),
              HESAP("Stok", "-", lit(n)),
            ],
          ] as [Hesap, Hesap, Hesap, Hesap][]);
          return {
            dogru: y(d),
            yanlis: [
              [y(a), "Bölüm ile kalan karıştırılmış."],
              [y(b), "İlk satırı bu işlemle hesapla; sonuç tutmuyor."],
              [y(c), "Bölen ya da işlem farklı."],
            ],
          };
        },
      ),
      bHucre(
        "Kaç koli, kaç boş yer?",
        "Önce gereken koliyi yukarı yuvarla, sonra boş yeri bul.",
        (r) => {
          const n = pick(r, [6, 8, 10, 12, 24]);
          const koli: Hesap = {
            ...CEILING(HESAP("Stok", "/", LON(n), "decimal(20,6)")),
            sql: `CEILING(Stok / ${n}.0)`,
          };
          const yer: Hesap = {
            sql: `CEILING(Stok / ${n}.0) * ${n} - Stok`,
            tur: "decimal(10,0)",
            f: (al) => (koli.f(al) as number) * n - (al("Stok") as number),
          };
          return {
            q: S({
              t: Urun,
              sec: [as(koli, "Koli"), as(yer, "BosYer")],
              kosul: kk(
                "UrunId",
                "=",
                pick(
                  r,
                  Urun.satirlar
                    .filter((x) => Number(x[4]) % n)
                    .map((x) => x[0] as number),
                ),
              ),
            }),
            yer: [
              [0, 0],
              [0, 1],
            ],
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/functions/mathematical-functions-transact-sql",
        "Mathematical Functions",
        "ROUND, CEILING, FLOOR ve ABS",
      ),
      ms(
        "t-sql/language-elements/divide-transact-sql",
        "/ (Division)",
        "Tam sayı bölmesi",
      ),
      ms("t-sql/language-elements/nullif-transact-sql", "NULLIF", "Örnekler"),
    ],
  }),
  ders({
    mod: "T04",
    ad: "tarih-fonksiyonlari",
    why: "“Geciken kitaplar”, “bu ayın siparişleri”, “üç yılını dolduranlar” gibi istekler tarih hesabı ister. Ayların uzunluğu farklı olduğundan bu hesabı elle yapmak hataya açıktır.",
    use: "Vade, gecikme, kıdem, aylık rapor ve hatırlatma.",
    terms: [
      ["Tarih parçası", "datepart", "Yıl, ay ya da gün gibi birim."],
      [
        "DATEADD",
        "date add",
        "Tarihe belirtilen birimden ekler; eksi sayı geri götürür.",
      ],
      [
        "DATEDIFF",
        "date difference",
        "İki tarih arasında geçilen birim sınırlarını sayar.",
      ],
    ],
    intro: [
      {
        h: "Parçayı al, gün ekle",
        p: [
          "YEAR, MONTH ve DAY tarihin parçasını sayı olarak verir. DATEADD(birim, miktar, tarih) ileri ya da geri gider.",
        ],
        b: S({
          t: Odunc,
          sec: [
            "OduncId",
            "AlisTarihi",
            as(MONTH("AlisTarihi"), "Ay"),
            as(DATEADD("day", 15, "AlisTarihi"), "SonGun"),
          ],
        }),
      },
      {
        h: "İki tarihin farkı",
        p: [
          "DATEDIFF(birim, başlangıç, bitiş) farkı verir. Önce eski, sonra yeni tarihi yaz; ters yazarsan sonuç eksi çıkar.",
        ],
        b: S({
          t: Odunc,
          sec: [
            "OduncId",
            as(DATEDIFF("day", "AlisTarihi", "IadeTarihi"), "Gun"),
          ],
        }),
      },
    ],
    sahne: S({
      t: Odunc,
      sec: [
        "OduncId",
        "AlisTarihi",
        as(DATEDIFF("day", "AlisTarihi", T("2026-12-22")), "GecenGun"),
      ],
      ek: [DATEDIFF("day", "AlisTarihi", T("2026-12-22"))],
      kosul: {
        t: "ve",
        a: bos("IadeTarihi"),
        b: kk("DATEDIFF(day, AlisTarihi, '2026-12-22')", ">", 13),
      },
    }),
    details: [
      {
        h: "DATEDIFF sınır sayar",
        p: [
          "31 Aralık 2025 ile 1 Ocak 2026 arasında bir gün vardır, ama DATEDIFF(year, …) sonucu 1’dir; çünkü yılbaşı sınırı bir kez geçilmiştir. Yaş ve kıdem hesabında doğum günü henüz gelmediyse sonuç bir fazla çıkar.",
        ],
        b: S({
          t: Calisan,
          sec: [
            "AdSoyad",
            "IseGiris",
            as(DATEDIFF("year", "IseGiris", T("2026-06-01")), "YilSiniri"),
          ],
        }),
      },
      {
        h: "Ay sonu",
        p: [
          "31 Ocak’a bir ay eklersen 28 ya da 29 Şubat gelir; olmayan gün ayın son gününe çekilir. EOMONTH ayın son gününü verir.",
        ],
        b: S({
          t: Siparis,
          sec: [
            "SiparisId",
            "Tarih",
            as(EOMONTH("Tarih"), "AySonu"),
            as(DAY("Tarih"), "Gun"),
          ],
          kosul: kk("SiparisId", "<=", 104),
        }),
      },
      {
        h: "Bugünün tarihi",
        p: [
          "GETDATE() sunucunun o anki tarih ve saatini verir. Yalnız tarih için CAST(GETDATE() AS date) yazılır. Sonuç her gün değişeceği için derslerde bugün yerine sabit bir tarih kullanılır.",
        ],
        kod: [
          "SELECT OduncId",
          "FROM Odunc",
          "WHERE IadeTarihi IS NULL",
          "  AND AlisTarihi < DATEADD(day, -15, CAST(GETDATE() AS date));",
        ],
      },
      {
        h: "Bir ayın kayıtlarını süzmek",
        p: [
          "WHERE YEAR(Tarih) = 2026 AND MONTH(Tarih) = 11 doğru sonuç verir. Büyük tablolarda aralık yazmak daha iyidir: Tarih >= '20261101' AND Tarih < '20261201'. Nedenini dizin konusunda göreceksin.",
        ],
      },
    ],
    realWorld: [
      "Kütüphane, 15 günü geçen ve dönmeyen kitaplar için hatırlatma gönderir.",
      "Muhasebe faturanın son ödeme gününü DATEADD ile hesaplar.",
    ],
    mistakes: [
      [
        "DATEDIFF(year, DogumTarihi, bugün) sonucunu yaş sanmak",
        "Fonksiyon tamamlanan yılı değil, geçilen yılbaşını sayar.",
        "Doğum günü gelmediyse sonuçtan 1 çıkar.",
      ],
      [
        "Tarihleri DATEDIFF’e ters sırayla vermek",
        "Türkçede “bugünden doğum gününe” demek doğal gelir.",
        "Sıra: birim, başlangıç, bitiş.",
      ],
    ],
    kolay: [
      bHucre("Tarih farkı", "Önce ay sonuna, sonra kalan güne say.", (r) => {
        const [t, a, b, id] = pick(r, [
          [Odunc, "AlisTarihi", "IadeTarihi", int(r, 1, 3)],
          [Izin, "Baslangic", "Bitis", int(r, 1, 4)],
          [Proje, "Baslangic", "Bitis", 2],
        ] as [Tablo, string, string, number][]);
        return {
          q: S({
            t,
            sec: [as(DATEDIFF("day", a, b), "Gun")],
            kosul: kk(pk(t), "=", id),
          }),
        };
      }),
      bSonuc(
        "Yeni tarihi üret",
        "Eklenen birim gün mü, hafta mı, ay mı?",
        (r) => {
          const n = int(r, 1, 6);
          const [t, s] = pick(r, [
            [Odunc, "AlisTarihi"],
            [Siparis, "Tarih"],
            [Proje, "Baslangic"],
          ] as [Tablo, string][]);
          const y = (h: Hesap) => S({ t, sec: [pk(t), as(h, "YeniTarih")] });
          const BIRIM = ["day", "week", "month", "year"] as const;
          const b = pick(r, BIRIM);
          return {
            dogru: y(DATEADD(b, n, s)),
            yanlis: [
              ...BIRIM.filter((x) => x !== b)
                .slice(0, 2)
                .map(
                  (x) =>
                    [
                      y(DATEADD(x, n, s)),
                      `Bu sorgu ${{ day: "gün", week: "hafta", month: "ay", year: "yıl" }[x]} ekler.`,
                    ] as [ReturnType<typeof y>, string],
                ),
              [y(DATEADD(b, -n, s)), "Eksi sayı geriye götürür."],
            ],
          };
        },
      ),
      siniflaSor(
        "Tarih işi",
        "Her iş için uygun fonksiyonu seç.",
        "Sonuç tarih mi, sayı mı olacak?",
        () => ({
          siniflar: ["DATEADD", "DATEDIFF", "MONTH", "EOMONTH"],
          durumlar: [
            [
              "Kitabın son teslim gününü bulmak",
              "DATEADD",
              "Alış tarihine gün eklenir.",
            ],
            [
              "Kitabın kaç gündür dışarıda olduğunu bulmak",
              "DATEDIFF",
              "İki tarihin farkı sayılır.",
            ],
            [
              "Siparişin kaçıncı ayda verildiğini yazmak",
              "MONTH",
              "Tarihin yalnız ay parçası alınır.",
            ],
            [
              "Kiranın ödeneceği ayın son gününü bulmak",
              "EOMONTH",
              "Ayın son gününü verir.",
            ],
            [
              "Garantinin iki yıl sonraki bitişini bulmak",
              "DATEADD",
              "Tarihe yıl eklenir.",
            ],
            [
              "Projenin kaç gün sürdüğünü bulmak",
              "DATEDIFF",
              "Başlangıç ile bitiş arası sayılır.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bBosluk(
        "Tarih hesabını yaz",
        "Fonksiyonun ilk bağımsız değişkeni birimdir.",
        (r) => {
          const n = int(r, 5, 30);
          const [t, h, istek, tuzak, neden] = pick(r, [
            [
              Odunc,
              DATEADD("day", n, "AlisTarihi"),
              `Alış tarihinden ${n} gün sonrasını göster.`,
              [`AlisTarihi + ${n}`, `DATEADD(AlisTarihi, ${n}, day)`],
              "Sıra: birim, miktar, tarih. date türüne + ile gün eklenmez.",
            ],
            [
              Odunc,
              DATEDIFF("day", "AlisTarihi", "IadeTarihi"),
              "Kitabın kaç gün dışarıda kaldığını göster.",
              [
                "DATEDIFF(day, IadeTarihi, AlisTarihi)",
                "IadeTarihi - AlisTarihi",
              ],
              "Önce başlangıç, sonra bitiş yazılır.",
            ],
            [
              Siparis,
              MONTH("Tarih"),
              "Siparişin verildiği ayı sayı olarak göster.",
              ["DAY(Tarih)"],
              "MONTH 1 ile 12 arasında sayı verir.",
            ],
            [
              Izin,
              DATEDIFF("day", "Baslangic", "Bitis"),
              "İznin başlangıcı ile bitişi arasındaki gün farkını göster.",
              ["DATEDIFF(day, Bitis, Baslangic)"],
              "Fark bitişten başlangıcı çıkarır; ilk günü de saymak istersen 1 eklersin.",
            ],
          ] as [Tablo, Hesap, string, string[], string][]);
          return {
            q: S({ t, sec: [as(h, "Sonuc")] }),
            bosluk: [
              /DATEDIFF|DATEADD/.test(h.sql)
                ? [
                    h.sql,
                    h.sql.replace("(day", "(dd"),
                    h.sql.replace("(day", "(d"),
                  ]
                : [h.sql],
            ],
            istek,
            neden,
            tuzak: [
              [0, tuzak, "Birim, sıra ve fonksiyon adını yeniden düşün."],
            ],
          };
        },
      ),
      bAdet(
        "Döneme göre süz",
        "Yıl ve ay parçalarını satır satır yaz.",
        (r) => {
          const [t, s] = pick(r, [
            [Siparis, "Tarih"],
            [Odunc, "AlisTarihi"],
            [StokHareketi, "Tarih"],
            [Calisan, "IseGiris"],
          ] as [Tablo, string][]);
          const h = t === Calisan ? YEAR(s) : MONTH(s);
          const n = t.sutunlar.findIndex((x) => x.ad === s);
          const v = pick(r, t.satirlar)[n];
          return {
            q: S({
              t,
              sec: [pk(t), s],
              ek: [h],
              kosul: kk(
                h.sql,
                pick(r, ["=", "<>"]),
                h.f(() => v ?? null),
              ),
            }),
          };
        },
      ),
      bHucre(
        "Yıl sınırını say",
        "Kaç kez 1 Ocak geçildiğini say; gün ve ay önemli değil.",
        (r) => {
          const g = `${int(r, 2025, 2027)}-${pick(r, ["01-02", "03-01", "12-30"])}`;
          const b = pick(r, ["year", "month"] as const);
          const id = int(r, 1, 6);
          return {
            q: S({
              t: Calisan,
              sec: [as(DATEDIFF(b, "IseGiris", T(g)), "Fark")],
              kosul: kk("CalisanId", "=", id),
            }),
          };
        },
      ),
    ],
    zor: [
      bIki(
        "İki süzgeci karşılaştır",
        "Ayın ilk ve son gününü ayrıca dene.",
        (r) => {
          const ay = pick(r, [11, 12]);
          const ilk = `2026-${ay}-01`;
          const son = ay === 11 ? "2026-12-01" : "2027-01-01";
          const t = pick(r, [Siparis, StokHareketi]);
          const sec = [pk(t), "Tarih"];
          const a = S({
            t,
            sec,
            ek: [MONTH("Tarih")],
            kosul: kk("MONTH(Tarih)", "=", ay),
          });
          const [ust, neden] = pick(r, [
            [
              kk("Tarih", "<", son),
              "Ayın ilk günü dahil, sonraki ayın ilk günü hariç aralık, ayın tamamını kapsar.",
            ],
            [
              kk("Tarih", "<=", son),
              "<= yazılınca sonraki ayın ilk günü de sonuca girebilir.",
            ],
          ] as const);
          const alt = kk("Tarih", pick(r, [">=", ">"]), ilk);
          return {
            a,
            b: S({ t, sec, kosul: { t: "ve", a: alt, b: ust } }),
            neden: `${neden} Alt sınırda > yazılırsa ayın ilk günü dışarıda kalır.`,
          };
        },
      ),
      bHavuz("Beklenmeyen tarih", "Fonksiyonun neyi saydığını düşün.", [
        {
          soru: "DATEDIFF(year, '2025-12-31', '2026-01-01') sonucu nedir?",
          dogru: "1; yıl sınırı bir kez geçildi.",
          yanlis: {
            "0; arada yalnız bir gün var.":
              "Fonksiyon tamamlanan yılı değil, geçilen sınırı sayar.",
            "365; gün sayısı verilir.": "Birim year yazılmış.",
          },
          neden: "Gün farkı 1, ay farkı 1, yıl farkı da 1’dir.",
        },
        {
          soru: "DATEADD(month, 1, '2026-01-31') sonucu nedir?",
          dogru: "2026-02-28",
          yanlis: {
            "2026-03-03":
              "Taşan günler sonraki aya eklenmez; ayın son gününe çekilir.",
            "Hata verir.": "Olmayan gün için hata oluşmaz.",
          },
          neden: "2026 artık yıl değildir; Şubat’ın son günü 28’dir.",
        },
        {
          soru: "İadesi olmayan kitapta DATEDIFF(day, AlisTarihi, IadeTarihi) ne verir?",
          dogru: "NULL",
          yanlis: {
            "0": "NULL, 0 demek değildir.",
            "Bugüne kadar geçen gün sayısı":
              "Bugünün tarihi sorguda hiç yazılmadı.",
          },
          neden:
            "Tarihlerden biri bilinmiyorsa fark da bilinmez. Bugüne kadar saymak için ISNULL(IadeTarihi, GETDATE()) gibi bir değer verilir.",
        },
        {
          soru: "15 Mayıs 2000 doğumlu kişi için DATEDIFF(year, DogumTarihi, '2026-02-01') 26 verdi. Kişinin yaşı kaçtır?",
          dogru: "25; doğum günü henüz gelmedi.",
          yanlis: {
            "26; fonksiyon yaşı verir.":
              "Fonksiyon yılbaşı sayısını verir, yaşı değil.",
            "27; başlangıç yılı da sayılır.": "Başlangıç yılı ayrıca eklenmez.",
          },
          neden: "Doğum günü geçmediyse sonuçtan 1 çıkarılır.",
        },
      ]),
      bSonuc(
        "Gecikenleri bul",
        "İadesi olmayanlar için bugüne kadar geçen güne bak.",
        (r) => {
          const bugun = pick(r, ["2026-12-20", "2026-12-22", "2026-12-28"]);
          const n = pick(r, [10, 14, 16]);
          const h = DATEDIFF("day", "AlisTarihi", T(bugun));
          const y = (kosul: Parameters<typeof S>[0]["kosul"]) =>
            S({ t: Odunc, sec: ["OduncId", "KitapId"], ek: [h], kosul });
          const gec = kk(h.sql, ">", n);
          return {
            dogru: y({ t: "ve", a: bos("IadeTarihi"), b: gec }),
            yanlis: [
              [y(gec), "Geri getirilen kitaplar da listeye girer."],
              [y(bos("IadeTarihi")), "Süresi dolmamış ödünçler de gelir."],
              [
                y({
                  t: "ve",
                  a: bos("IadeTarihi"),
                  b: kk(h.sql, "<=", n),
                }),
                "Karşılaştırmanın yönü ters.",
              ],
            ],
          };
        },
      ),
    ],
    sources: [
      ms("t-sql/functions/datediff-transact-sql", "DATEDIFF", "Sınır sayma"),
      ms("t-sql/functions/dateadd-transact-sql", "DATEADD", "Ay sonu kuralı"),
      ms("t-sql/functions/eomonth-transact-sql", "EOMONTH", "Sözdizimi"),
    ],
  }),
  ders({
    mod: "T04",
    ad: "cast-ve-convert",
    why: "Sayıyı metne eklemek, ondalıklı sayıyı kısa göstermek ya da metin olarak gelen değeri sayıya çevirmek için veri türünü değiştirmen gerekir. SQL Server bunu bazen kendiliğinden yapar ve sonuç şaşırtabilir.",
    use: "Rapor biçimi, dosyadan gelen verinin temizlenmesi ve metin birleştirme.",
    terms: [
      [
        "Açık dönüşüm",
        "explicit conversion",
        "Türü CAST ya da CONVERT ile senin değiştirmen.",
      ],
      [
        "Örtük dönüşüm",
        "implicit conversion",
        "Türü SQL Server’ın kendiliğinden değiştirmesi.",
      ],
      [
        "Tür önceliği",
        "data type precedence",
        "İki farklı tür karşılaşınca hangisine dönüleceğini belirleyen sıra.",
      ],
    ],
    intro: [
      {
        h: "CAST(değer AS tür)",
        p: [
          "CAST değeri yazdığın türe çevirir. decimal türüne çevirirken yuvarlar, int türüne çevirirken ondalık kısmı atar.",
        ],
        b: S({
          t: Urun,
          sec: [
            "Ad",
            "Fiyat",
            as(CAST("Fiyat", "int"), "TamSayi"),
            as(CAST("Fiyat", "decimal(10,1)"), "BirBasamak"),
          ],
          kosul: kk("Fiyat", "<", 70),
        }),
      },
      {
        h: "Metne sayı eklemek",
        p: [
          "Sayıyı + ile metne eklemeden önce metne çevir. CONCAT kullanırsan dönüşümü o yapar.",
        ],
        b: S({
          t: Urun,
          sec: [
            as(
              ARTI("Ad", lit(": "), CAST("Stok", "nvarchar(10)"), lit(" adet")),
              "Etiket",
            ),
          ],
          kosul: kk("Stok", ">", 50),
        }),
      },
    ],
    sahne: S({
      t: Kitap,
      sec: [
        "Ad",
        "Sayfa",
        as(
          CAST(HESAP("Sayfa", "/", LON(30), "decimal(20,6)"), "decimal(5,1)"),
          "Gun",
        ),
      ],
      kosul: kk("Sayfa", ">", 150),
    }),
    details: [
      {
        h: "CONVERT ve biçim numarası",
        p: [
          "CONVERT(tür, değer, biçim) aynı işi yapar ve tarih için biçim numarası alır. 104, gün.ay.yıl yazımıdır. CAST standart SQL’dir; biçim gerekmiyorsa onu seç.",
        ],
        kod: [
          "SELECT CONVERT(nvarchar(10), Tarih, 104) AS Tarih",
          "FROM Siparis",
          "WHERE SiparisId = 101;",
          "-- 02.11.2026",
        ],
      },
      {
        h: "Çevrilemeyen değer",
        p: [
          "CAST(N'12 kg' AS int) hata verir ve sorgu durur. TRY_CAST ise çeviremediği değer için NULL döndürür, sorgu sürer.",
        ],
        tablo: {
          head: ["Yazım", "Sonuç"],
          rows: [
            ["CAST(N'12' AS int)", "12"],
            ["CAST(N'12 kg' AS int)", "Hata"],
            ["TRY_CAST(N'12 kg' AS int)", "NULL"],
          ],
        },
      },
      {
        h: "Metin mi karşılaştırılıyor, sayı mı?",
        p: [
          "N'10' < N'9' doğrudur; metinler harf harf karşılaştırılır ve 1, 9’dan önce gelir. Taraflardan biri sayıysa SQL Server metni sayıya çevirir: N'10' < 9 yanlıştır.",
          "N'5' + 3 sonucu 8’dir; int, nvarchar’dan öncelikli olduğu için metin sayıya döner. N'5' + N'3' ise 53 metnidir.",
        ],
      },
    ],
    realWorld: [
      "Excel’den gelen fiyat sütunu metindir; TRY_CAST ile çevrilir, NULL kalanlar elle incelenir.",
      "Raporda ortalama iki ondalık basamakla gösterilir.",
    ],
    mistakes: [
      [
        "CAST(64.90 AS int) sonucunu 65 beklemek",
        "Yuvarlama yapılır sanılır.",
        "int’e çevirme keser. Yuvarlamak için önce ROUND kullan.",
      ],
      [
        "Uzunluğu yazmadan CAST(x AS nvarchar) demek",
        "Uzunluk kendiliğinden ayarlanır sanılır.",
        "Uzunluğu yaz: nvarchar(20). Yazılmazsa CAST içinde 30 karakter kullanılır ve uzun metin kesilir.",
      ],
    ],
    kolay: [
      bHucre("Dönüşüm sonucu", "int keser, decimal yuvarlar.", (r) => {
        const id = pick(r, [1, 2, 3, 4, 7, 8]);
        const h = CAST(
          "Fiyat",
          pick(r, ["int", "decimal(10,1)", "decimal(10,0)"]),
        );
        return {
          q: S({
            t: Urun,
            sec: [as(h, "Sonuc")],
            kosul: kk("UrunId", "=", id),
          }),
          soru: "Dönüşümün sonucunu hesapla.",
        };
      }),
      siniflaSor(
        "Çalışır mı?",
        "Her dönüşümün sonucunu seç.",
        "Metnin tamamı sayıya ya da tarihe benziyor mu?",
        () => ({
          siniflar: ["Değer döner", "NULL döner", "Hata verir"],
          durumlar: [
            [
              "CAST(N'250' AS int)",
              "Değer döner",
              "Metin yalnız rakamlardan oluşuyor.",
            ],
            [
              "CAST(N'250 TL' AS int)",
              "Hata verir",
              "“TL” sayıya çevrilemez; CAST hata verir.",
            ],
            [
              "TRY_CAST(N'250 TL' AS int)",
              "NULL döner",
              "TRY_CAST çeviremediğinde NULL verir.",
            ],
            [
              "CAST(NULL AS int)",
              "NULL döner",
              "NULL’un dönüşümü NULL’dur; hata değildir.",
            ],
            [
              "CAST('2026-02-30' AS date)",
              "Hata verir",
              "Şubat’ın 30. günü yoktur.",
            ],
            [
              "TRY_CAST('2026-02-28' AS date)",
              "Değer döner",
              "Geçerli bir tarihtir.",
            ],
          ],
        }),
      ),
      bSonuc(
        "Türü bul",
        "Ondalık basamakları ve yuvarlamayı karşılaştır.",
        (r) => {
          const alt = int(r, 10, 21);
          const y = (tur: string) =>
            S({
              t: Urun,
              sec: ["Ad", as(CAST("Fiyat", tur), "Sonuc")],
              kosul: kk("Fiyat", ">", alt),
            });
          const T3 = ["int", "decimal(10,1)", "decimal(10,0)", "decimal(10,2)"];
          const d = pick(r, T3.slice(0, 3));
          return {
            dogru: y(d),
            yanlis: T3.filter((x) => x !== d).map((x) => [
              y(x),
              x === "int"
                ? "int ondalık kısmı yuvarlamadan atar."
                : `${x} farklı sayıda ondalık basamak bırakır ya da yuvarlar.`,
            ]),
          };
        },
      ),
    ],
    orta: [
      bBosluk("Dönüşümü yaz", "Yazım: CAST(değer AS tür).", (r) => {
        const [t, h, istek, ek, tuzak] = pick(r, [
          [
            Urun,
            CAST("Fiyat", "decimal(10,1)"),
            "Fiyatı bir ondalık basamakla göster.",
            ["CONVERT(decimal(10,1), Fiyat)"],
            ["CAST(Fiyat, decimal(10,1))", "CAST(Fiyat AS int)"],
          ],
          [
            Urun,
            CAST("Fiyat", "int"),
            "Fiyatın ondalık kısmını at.",
            ["CONVERT(int, Fiyat)"],
            ["CAST(Fiyat, int)", "CAST(int AS Fiyat)"],
          ],
          [
            Kitap,
            CAST("Yil", "nvarchar(4)"),
            "Basım yılını dört karakterlik metne çevir.",
            ["CONVERT(nvarchar(4), Yil)", "CAST(Yil AS varchar(4))"],
            ["CAST(Yil AS int)"],
          ],
          [
            Ogrenci,
            CAST("Ortalama", "decimal(4,1)"),
            "Ortalamayı decimal(4,1) türüyle göster.",
            ["CONVERT(decimal(4,1), Ortalama)"],
            ["ROUND(Ortalama, 1)"],
          ],
        ] as [Tablo, Hesap, string, string[], string[]][]);
        return {
          q: S({ t, sec: [as(h, "Sonuc")] }),
          bosluk: [[h.sql, ...ek]],
          istek,
          neden: "CAST’te önce değer, sonra AS ve tür yazılır.",
          tuzak: [[0, tuzak, "Yazım sırasını ya da istenen türü kontrol et."]],
        };
      }),
      bHavuz("Örtük dönüşüm", "Taraflardan biri sayı mı?", [
        {
          soru: "SELECT N'5' + 3; ne verir?",
          dogru: "8",
          yanlis: {
            "N'53'": "İki taraf da metin olsaydı 53 olurdu.",
            "Hata verir": "“5” sayıya çevrilebildiği için hata oluşmaz.",
          },
          neden: "int türünün önceliği yüksektir; metin sayıya çevrilir.",
        },
        {
          soru: "SELECT N'Stok: ' + 3; ne verir?",
          dogru: "Hata verir; “Stok: ” sayıya çevrilemez.",
          yanlis: {
            "Stok: 3": "Bunun için CONCAT ya da CAST gerekir.",
            NULL: "Çevrilemeyen metin NULL yapmaz.",
          },
          neden:
            "+ işleminde taraflardan biri int olduğu için metin int’e çevrilmek istenir.",
        },
        {
          soru: "Metin sütununda saklanan 9, 10 ve 100 değerleri ORDER BY ile nasıl dizilir?",
          dogru: "10, 100, 9",
          yanlis: {
            "9, 10, 100": "Bu sayı sırasıdır; sütun metin.",
            "100, 10, 9": "Azalan sıra istenmedi.",
          },
          neden:
            "Metinler soldan sağa karşılaştırılır; 1, 9’dan önce gelir. Sayı sırası için türü int olmalıdır.",
        },
        {
          soru: "WHERE Kod = 101 koşulunda Kod nvarchar türünde ve değerlerden biri N'A7'. Ne olabilir?",
          dogru: "Sorgu dönüşüm hatası verebilir.",
          yanlis: {
            "101 metne çevrilir, sorun olmaz.":
              "Öncelik int’tedir; çevrilen taraf metindir.",
            "N'A7' satırı 0 sayılır.": "Çevrilemeyen metin 0 olmaz.",
          },
          neden: "Metin sütununu metinle karşılaştır: WHERE Kod = N'101'.",
        },
      ]),
      bAdet(
        "Dönüştür ve süz",
        "Önce her satırın dönüşmüş değerini yaz.",
        (r) => {
          const h = CAST("Fiyat", "int");
          return {
            q: S({
              t: Urun,
              sec: ["Ad"],
              ek: [h],
              kosul: kk(
                h.sql,
                pick(r, ["=", "<", ">"]),
                pick(r, [12, 21, 34, 48, 64]),
              ),
            }),
          };
        },
      ),
    ],
    zor: [
      bIki(
        "CAST mı, ROUND mu?",
        "Ondalık kısmı yarımdan büyük ve küçük olan satırları dene.",
        (r) => {
          const alt = pick(r, [0, 20, 40]);
          const y = (h: Hesap) =>
            S({
              t: Urun,
              sec: ["Ad", as(h, "Sonuc")],
              kosul: kk("Fiyat", ">", alt),
            });
          const [a, b, neden] = pick(r, [
            [
              CAST("Fiyat", "int"),
              CAST(ROUND("Fiyat", 0, "decimal(10,2)"), "int"),
              "int’e çevirme keser; önce ROUND yazılırsa en yakına gider.",
            ],
            [
              CAST("Fiyat", "decimal(10,0)"),
              CAST(ROUND("Fiyat", 0, "decimal(10,2)"), "int"),
              "decimal türüne çevirme yuvarlar; bu yüzden iki sonuç aynıdır.",
            ],
            [
              CAST("Fiyat", "int"),
              CAST(FLOOR("Fiyat"), "int"),
              "Artı sayılarda kesmek ile aşağı yuvarlamak aynıdır.",
            ],
          ] as [Hesap, Hesap, string][]);
          return { a: y(a), b: y(b), neden };
        },
      ),
      bHucre(
        "Dönüşümün yeri",
        "Bölmeden önce mi, sonra mı çevrildiğine bak.",
        (r) => {
          const n = int(r, 3, 7);
          const id = int(r, 1, 6);
          const once: Hesap = HESAP(
            CAST("Sayfa", "decimal(10,1)"),
            "/",
            lit(n),
            "decimal(20,6)",
          );
          const h = pick(r, [
            CAST(HESAP("Sayfa", "/", lit(n)), "decimal(10,1)"),
            CAST(once, "decimal(10,1)"),
          ]);
          return {
            q: S({
              t: Kitap,
              sec: [as(h, "Sonuc")],
              kosul: kk("KitapId", "=", id),
            }),
            soru: "Sonucu bir ondalık basamakla hesapla.",
          };
        },
      ),
      bHavuz(
        "Uygun dönüşümü seç",
        "Hatalı satır olabilir mi, biçim gerekli mi?",
        [
          {
            soru: "Dosyadan metin olarak gelen 5000 fiyatın birkaçı bozuk. Bozukları bulmak için hangisi uygundur?",
            dogru: "WHERE TRY_CAST(Fiyat AS decimal(10,2)) IS NULL",
            yanlis: {
              "WHERE CAST(Fiyat AS decimal(10,2)) IS NULL":
                "CAST ilk bozuk değerde hata verip durur.",
              "WHERE Fiyat IS NULL": "Bozuk metin NULL değildir.",
            },
            neden:
              "TRY_CAST çevrilemeyen satırda NULL verir. Zaten NULL olan fiyatlar da listelenir.",
          },
          {
            soru: "Faturada tarih 05.11.2026 biçiminde yazılacak. Hangisi uygundur?",
            dogru: "CONVERT(nvarchar(10), Tarih, 104)",
            yanlis: {
              "CAST(Tarih AS nvarchar(10))": "CAST biçim numarası almaz.",
              "CONVERT(nvarchar(10), Tarih, 112)": "112 biçimi 20261105 yazar.",
            },
            neden: "104 numaralı biçim gün.ay.yıl yazımıdır.",
          },
          {
            soru: "CAST(N'Bilgisayar' AS nvarchar(5)) ne verir?",
            dogru: "Bilgi",
            yanlis: {
              "Hata verir.":
                "Kısa metin türüne dönüşümde fazlası sessizce kesilir.",
              Bilgisayar: "Tür en çok 5 karakter tutar.",
            },
            neden:
              "Dönüşümde metin kesilir. Kısa sütuna uzun metin eklemek ise hata verir.",
          },
        ],
      ),
    ],
    sources: [
      ms(
        "t-sql/functions/cast-and-convert-transact-sql",
        "CAST and CONVERT",
        "Kesme ve yuvarlama, biçim numaraları",
      ),
      ms("t-sql/functions/try-cast-transact-sql", "TRY_CAST", "Örnekler"),
      ms(
        "t-sql/data-types/data-type-precedence-transact-sql",
        "Data type precedence",
        "Öncelik sırası",
      ),
    ],
  }),
  ders({
    mod: "T04",
    ad: "coalesce-ve-case",
    why: "Raporda NULL yerine “Belirtilmemiş” yazmak, notu “Geçti” ya da “Kaldı” diye göstermek istersin. İlkini ISNULL ve COALESCE, ikincisini CASE yapar.",
    use: "Okunur raporlar, kademeli fiyat, durum etiketleri ve eksik değer yönetimi.",
    terms: [
      ["ISNULL", "is null", "Değer NULL ise yerine ikinci değeri verir."],
      ["COALESCE", "coalesce", "Listedeki NULL olmayan ilk değeri verir."],
      [
        "CASE ifadesi",
        "case expression",
        "Koşullara göre farklı değerlerden birini üretir.",
      ],
    ],
    intro: [
      {
        h: "NULL yerine değer",
        p: [
          "ISNULL(Sehir, N'Bilinmiyor') şehir doluysa şehri, NULL ise yazdığın metni verir. COALESCE ikiden çok aday alabilir ve NULL olmayan ilkini seçer.",
        ],
        b: S({
          t: Ogrenci,
          sec: [
            "Ad",
            "Sehir",
            as(ISNULL("Sehir", lit("Bilinmiyor"), M()), "Yazi"),
          ],
        }),
      },
      {
        h: "Koşula göre değer",
        p: [
          "CASE, WHEN koşullarını yukarıdan aşağı dener ve ilk doğru olanın THEN değerini verir. Hiçbiri doğru değilse ELSE geçerlidir. Sonuna END yazılır.",
        ],
        b: S({
          t: Urun,
          sec: [
            "Ad",
            "Stok",
            as(
              CASE(
                M(),
                [
                  ["Stok", "=", 0, lit("Tükendi")],
                  ["Stok", "<", 30, lit("Az")],
                ],
                lit("Yeterli"),
              ),
              "Durum",
            ),
          ],
        }),
      },
    ],
    sahne: S({
      t: Ogrenci,
      sec: [
        "Ad",
        "Ortalama",
        as(
          CASE(
            M(),
            [
              ["Ortalama", "IS NULL", null, lit("Not yok")],
              ["Ortalama", ">=", 2.5, lit("Geçti")],
            ],
            lit("Kaldı"),
          ),
          "Sonuc",
        ),
      ],
      kosul: kk("Sinif", "<=", 2),
    }),
    details: [
      {
        h: "Koşulların sırası sonucu değiştirir",
        p: [
          "Önce Ortalama >= 2.50, sonra Ortalama >= 3.50 yazarsan ortalaması 3.75 olan da ilk koşula takılır ve ikinciye hiç ulaşmaz. En dar koşulu en üste yaz.",
        ],
      },
      {
        h: "ELSE yazılmazsa NULL",
        p: [
          "Hiçbir WHEN doğru değilse ve ELSE yoksa sonuç NULL olur. NULL değer hiçbir karşılaştırmada doğru çıkmadığından ELSE bölümüne düşer; “Not yok” demek için ayrı bir IS NULL koşulu yaz.",
        ],
        b: S({
          t: Ogrenci,
          sec: [
            "Ad",
            as(
              CASE(M(), [["Ortalama", ">=", 2.5, lit("Geçti")]], lit("Kaldı")),
              "Yaniltici",
            ),
          ],
          kosul: bos("Ortalama"),
        }),
      },
      {
        h: "ISNULL ile COALESCE farkı",
        p: [
          "ISNULL yalnız SQL Server’a özgüdür, iki değer alır ve sonucun türünü ilk değerden belirler. İlk değer nvarchar(3) ise yerine yazılan uzun metin 3 karaktere kesilir. COALESCE standart SQL’dir, çok değer alır ve türü en öncelikli değerden belirler.",
        ],
      },
      {
        h: "Sıralamada kullanmak",
        p: [
          "CASE, ORDER BY içinde de kullanılabilir. NULL olanları sona almak için önce CASE WHEN Ortalama IS NULL THEN 1 ELSE 0 END ile sırala.",
        ],
      },
    ],
    realWorld: [
      "Mağaza listesinde stok sayısı yerine “Tükendi” etiketi gösterilir.",
      "İletişim listesinde iş telefonu yoksa cep, o da yoksa e-posta yazılır.",
    ],
    mistakes: [
      [
        "ISNULL(Ortalama, N'Yok') yazmak",
        "Sonuç metin olur sanılır.",
        "İlk değer sayı olduğundan “Yok” sayıya çevrilmek istenir ve hata çıkar. Önce Ortalama’yı metne çevir.",
      ],
      [
        "CASE WHEN Sehir = NULL yazmak",
        "= her değerde çalışır sanılır.",
        "NULL eşitlikle bulunmaz: WHEN Sehir IS NULL.",
      ],
    ],
    kolay: [
      bSonuc("NULL yerine ne yazılmış?", "NULL olan satırlara bak.", (r) => {
        const [t, s, ad] = pick(r, [
          [Ogrenci, "Sehir", "Soyad"],
          [Tedarikci, "Sehir", "Ad"],
        ] as [Tablo, string, string][]);
        const y1 = pick(r, ["Bilinmiyor", "Belirtilmemiş", "-"]);
        const y = (h: Hesap) => S({ t, sec: [ad, as(h, "Yazi")] });
        return {
          dogru: y(ISNULL(s, lit(y1), M())),
          yanlis: [
            [
              y(CASE(M(), [[s, "IS NULL", null, lit(y1)]])),
              "ELSE yok; şehri dolu olan satırlarda NULL çıkar.",
            ],
            [y(ISNULL(ad, lit(y1), M())), "Yanlış sütunun NULL’u aranıyor."],
            [y(ISNULL(s, lit(""), M())), "NULL yerine boş metin yazılır."],
          ],
        };
      }),
      bHucre(
        "İlk dolu değer",
        "COALESCE soldan sağa ilk NULL olmayanı alır.",
        (r) => {
          const id = pick(r, [2, 3, 4, 6, 9]);
          const n = pick(r, [0, -1, 100]);
          const [a, b] = pick(r, [
            ["Final", "Vize"],
            ["Vize", "Final"],
          ]) as [string, string];
          return {
            q: S({
              t: DersKaydi,
              sec: [as(COALESCE("int", a, b, lit(n)), "Not1")],
              kosul: kk("KayitId", "=", id),
            }),
          };
        },
      ),
      siniflaSor(
        "CASE sonucu",
        "Her ürün için CASE hangi değeri verir?",
        "Yukarıdan aşağı ilk doğru koşulda dur.",
        (r) => {
          const a = pick(r, [13, 20, 24]);
          const b = pick(r, [30, 40, 60]);
          const c = CASE(
            M(),
            [
              ["Stok", "=", 0, lit("Tükendi")],
              ["Stok", "<", a, lit("Az")],
              ["Stok", "<", b, lit("Orta")],
            ],
            lit("Bol"),
          );
          return {
            tablo: Urun,
            kod: [`SELECT Ad, ${c.sql} AS Durum`, "FROM Urun;"],
            siniflar: ["Tükendi", "Az", "Orta", "Bol"],
            durumlar: Urun.satirlar.map((x) => {
              const d = c.f((s) => (s === "Stok" ? (x[4] ?? null) : null));
              return [
                `${x[1]} (stok ${x[4]})`,
                String(d),
                `${x[4]} için ilk doğru koşul “${d}” değerini verir.`,
              ];
            }),
          };
        },
      ),
    ],
    orta: [
      bBosluk(
        "CASE’i tamamla",
        "NULL için IS NULL, diğerleri için karşılaştırma gerekir.",
        (r) => {
          const n = pick(r, [2.5, 3, 3.4]);
          const [q1, bosluk, istek, neden, tuzak] = pick(r, [
            [
              S({
                t: Ogrenci,
                sec: [
                  "Ad",
                  as(
                    CASE(
                      M(),
                      [["Ortalama", "IS NULL", null, lit("Not yok")]],
                      lit("Not var"),
                    ),
                    "Durum",
                  ),
                ],
              }),
              ["Ortalama IS NULL"],
              "Notu girilmemiş öğrencilerde “Not yok” yazsın.",
              "NULL yalnız IS NULL ile bulunur.",
              ["Ortalama = NULL", "Ortalama = 0"],
            ],
            [
              S({
                t: Ogrenci,
                sec: [
                  "Ad",
                  as(
                    CASE(
                      M(),
                      [["Ortalama", ">=", n, lit("Geçti")]],
                      lit("Diğer"),
                    ),
                    "Durum",
                  ),
                ],
              }),
              [`Ortalama >= ${sayi(n)}`],
              `Ortalaması en az ${sayi(n)} olanlarda “Geçti” yazsın.`,
              "“En az” eşitliği de kapsar.",
              [`Ortalama > ${sayi(n)}`],
            ],
            [
              S({
                t: Ogrenci,
                sec: ["Ad", as(ISNULL("Sehir", lit("Yok"), M()), "Sehir")],
              }),
              [
                "ISNULL(Sehir, N'Yok')",
                "COALESCE(Sehir, N'Yok')",
                "ISNULL(Sehir, 'Yok')",
                "COALESCE(Sehir, 'Yok')",
              ],
              "Şehri bilinmeyenlerde “Yok” yazsın.",
              "ISNULL önce sütunu, sonra yerine geçecek değeri alır.",
              ["ISNULL(N'Yok', Sehir)", "NULLIF(Sehir, N'Yok')"],
            ],
          ] as [
            ReturnType<typeof S>,
            [string, ...string[]],
            string,
            string,
            string[],
          ][]);
          return {
            q: q1,
            bosluk: [bosluk],
            istek,
            neden,
            tuzak: [
              [0, tuzak, "Bu yazım NULL ya da sınır değerinde ne verir?"],
            ],
          };
        },
      ),
      bIki(
        "Koşul sırasını karşılaştır",
        "En yüksek ortalamayı iki sorguda da dene.",
        (r) => {
          const [alt, ust] = pick(r, [
            [2, 3],
            [2.5, 3.5],
            [2.5, 3.4],
            [3, 3.7],
          ]) as [number, number];
          const y = (dallar: Parameters<typeof CASE>[1]) =>
            S({
              t: Ogrenci,
              sec: ["Ad", as(CASE(M(), dallar, lit("Diğer")), "Derece")],
            });
          const A = ["Ortalama", ">=", ust, lit("Yüksek")] as const;
          const B = ["Ortalama", ">=", alt, lit("Yeterli")] as const;
          return {
            a: y([[...A], [...B]]),
            b: y(
              pick(r, [true, false])
                ? [[...B], [...A]]
                : [[...A], [...B], ["Ortalama", "IS NULL", null, lit("Diğer")]],
            ),
            neden:
              "CASE ilk doğru koşulda durur. Geniş koşul önce yazılırsa dar koşula hiç sıra gelmez.",
          };
        },
      ),
      bHavuz("CASE ve NULL", "Doğru çıkan koşul var mı?", [
        {
          soru: "Ortalaması NULL olan öğrenci bu sorguda ne görünür?",
          kod: [
            "SELECT Ad,",
            "    CASE WHEN Ortalama >= 2.50 THEN N'Geçti' ELSE N'Kaldı' END AS Sonuc",
            "FROM Ogrenci;",
          ],
          tablolar: [Ogrenci],
          dogru: "Kaldı",
          yanlis: {
            NULL: "ELSE yazılmış; hiçbir koşul doğru değilse ELSE geçerlidir.",
            Geçti: "NULL >= 2.50 doğru değil, bilinmiyordur.",
          },
          neden:
            "Karşılaştırma bilinmiyor çıkar, ELSE çalışır. Notu olmayana “Kaldı” demek yanıltıcıdır.",
        },
        {
          soru: "ISNULL(Ortalama, N'Yok') neden hata verir?",
          dogru: "Sonuç türü Ortalama’nın türüdür; “Yok” sayıya çevrilemez.",
          yanlis: {
            "ISNULL metin kabul etmez.":
              "Metin sütunlarında rahatça kullanılır.",
            "Ortalama sütununda NULL yoktur.": "NULL olan satır vardır.",
          },
          neden: "ISNULL(CAST(Ortalama AS nvarchar(10)), N'Yok') yazılabilir.",
        },
        {
          soru: "Hiçbir WHEN doğru değil ve ELSE yazılmamış. CASE ne verir?",
          dogru: "NULL",
          yanlis: {
            "0": "Sayı bile olmayabilir; varsayılan değer 0 değildir.",
            "Boş metin": "Boş metin ile NULL farklıdır.",
          },
          neden: "Eksik ELSE, ELSE NULL yazmakla aynıdır.",
        },
      ]),
    ],
    zor: [
      bSonuc(
        "Etiketleri üreten sorgu",
        "Sınır değerlerini ve NULL satırını dene.",
        (r) => {
          const n = pick(r, [2.5, 2.85, 3, 3.4]);
          const y = (d: Parameters<typeof CASE>[1], e?: Hesap) =>
            S({ t: Ogrenci, sec: ["Soyad", as(CASE(M(), d, e), "Durum")] });
          const nul = ["Ortalama", "IS NULL", null, lit("Bekliyor")] as const;
          const gec = ["Ortalama", ">=", n, lit("Geçti")] as const;
          return {
            dogru: y([[...nul], [...gec]], lit("Kaldı")),
            yanlis: [
              [
                y([[...gec]], lit("Kaldı")),
                "Notu olmayan öğrenci “Kaldı” görünür.",
              ],
              [
                y([[...nul], [...gec]]),
                "ELSE olmadığı için kalanlarda NULL çıkar.",
              ],
              [
                y([[...nul], ["Ortalama", "<", n, lit("Geçti")]], lit("Kaldı")),
                "Karşılaştırmanın yönü ters.",
              ],
            ],
          };
        },
      ),
      bHucre(
        "Kademeli fiyat",
        "Önce hangi kademeye girdiğini bul, sonra hesapla.",
        (r) => {
          const id = int(r, 1, 8);
          const [a, b] = pick(r, [
            [20, 60],
            [15, 50],
            [30, 100],
          ]) as [number, number];
          const h = CASE(
            "decimal(10,2)",
            [
              ["Fiyat", ">=", b, HESAP("Fiyat", "-", lit(10), "decimal(10,2)")],
              ["Fiyat", ">=", a, HESAP("Fiyat", "-", lit(5), "decimal(10,2)")],
            ],
            "Fiyat",
            "decimal(10,0)",
          );
          return {
            q: S({
              t: Urun,
              sec: [as(h, "YeniFiyat")],
              kosul: kk("UrunId", "=", id),
            }),
          };
        },
      ),
      bAdet(
        "NULL’a değer verip süz",
        "Önce NULL yerine geçen değeri yaz, sonra karşılaştır.",
        (r) => {
          const y = pick(r, [0, 2, 4]);
          const h = ISNULL("Ortalama", lit(y), "decimal(3,2)");
          return {
            q: S({
              t: Ogrenci,
              sec: ["Ad"],
              ek: [h],
              kosul: kk(h.sql, pick(r, ["<", ">="]), pick(r, [50, 60, 70])),
            }),
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/language-elements/case-transact-sql",
        "CASE",
        "Değerlendirme sırası ve ELSE",
      ),
      ms(
        "t-sql/language-elements/coalesce-transact-sql",
        "COALESCE",
        "COALESCE ile ISNULL karşılaştırması",
      ),
      ms(
        "t-sql/functions/isnull-transact-sql",
        "ISNULL",
        "Dönüş türü ve kesme",
      ),
    ],
  }),
];

const sayi = (n: number) => (Number.isInteger(n) ? `${n}` : n.toFixed(2));
function M() {
  return "nvarchar(100)";
}

export const LESSONS = listele(LISTE);
