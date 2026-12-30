/** T12: değişken, akış denetimi, görünüm, yordam, fonksiyon ve tetikleyici. */
import { int, type LessonContent, pick } from "../types.ts";
import {
  akis,
  ata,
  bildir,
  type Durum,
  dongu,
  eger,
  ifade,
  type Komut,
  tek,
  yaz,
} from "./akis.ts";
import {
  bAdet,
  bBosluk,
  bHavuz,
  bHucre,
  bIleti,
  bSec,
  bSirala,
} from "./betikSor.ts";
import type { Betik } from "./genis.ts";
import { ham, icinde } from "./ham.ts";
import { ders, listele, o, S } from "./kisa.ts";
import { kk, ms, siniflaSor } from "./ortak.ts";
import type { Tablo } from "./tablo.ts";
import {
  Calisan,
  Kategori,
  Ogrenci,
  ProjeCalisan,
  SiparisDetay,
  StokHareketi,
  Urun,
} from "./veri.ts";

const v = (d: Durum, ad: string) => Number(d.v[ad]);
/** SET @ad = @ad op n */
const hesap = (ad: string, op: "+" | "-" | "*", n: number | string) =>
  ata(
    ad,
    ifade(`@${ad} ${op} ${typeof n === "string" ? `@${n}` : n}`, (d) => {
      const [a, b] = [v(d, ad), typeof n === "string" ? v(d, n) : n];
      return op === "+" ? a + b : op === "-" ? a - b : a * b;
    }),
  );
const sbt = (n: number) => ifade(`${n}`, () => n);
const say = (ad: string, n: number) => bildir(ad, "int", sbt(n));
const oku = (ad: string) => yaz(ifade(`@${ad}`, (d) => d.v[ad] ?? null));
const kos = (ad: string, op: "<" | "<=" | ">" | ">=" | "=", n: number) =>
  ifade(`@${ad} ${op} ${n}`, (d) => {
    const a = v(d, ad);
    return op === "<"
      ? a < n
      : op === "<="
        ? a <= n
        : op === ">"
          ? a > n
          : op === ">="
            ? a >= n
            : a === n;
  });
const kalan = (ad: string, m: number, k = 0) =>
  ifade(`@${ad} % ${m} = ${k}`, (d) => v(d, ad) % m === k);
/** Betiğin sonunda değişkeni SELECT ile okur. */
const sonunda = (k: Komut[], ad: string, tablolar: Tablo[] = []): Betik => {
  const b = akis([...k], tablolar);
  const t = b.adimlar.at(-1)?.tablolar.find((x) => x.ad === "Değişkenler");
  const d = t?.satirlar.find((x) => x[0] === `@${ad}`)?.[2] ?? null;
  return {
    ...b,
    degisen: undefined,
    iletiler: undefined,
    sql: [...b.sql, `SELECT @${ad} AS Sonuc;`],
    sonuc: {
      sutunlar: [{ ad: "Sonuc", tur: "int" }],
      satirlar: [[d === null ? null : Number(d)]],
      kaynak: [],
    },
  };
};
const urun = (d: Durum, id: number) =>
  (d.tablolar.Urun as Tablo).satirlar.find((x) => x[0] === id);
const stokOku = (id: number) =>
  ata(
    "Stok",
    ifade(
      `Stok FROM Urun WHERE UrunId = ${id}`,
      (d) => urun(d, id)?.[4] ?? d.v.Stok ?? null,
    ),
    true,
  );

/** Ürünlerden hesap yapan yordamlar için ortak süzme. */
const katUrun = (k: number, alt = 0) =>
  Urun.satirlar.filter((x) => x[2] === k && Number(x[3]) >= alt);
const YORDAM = (ilk: number) => [
  "CREATE PROCEDURE UrunSay",
  "    @KategoriId int,",
  `    @AltFiyat decimal(10,2) = ${ilk}`,
  "AS",
  "BEGIN",
  "    SET NOCOUNT ON;",
  "    SELECT COUNT(*) AS Adet",
  "    FROM Urun",
  "    WHERE KategoriId = @KategoriId",
  "      AND Fiyat >= @AltFiyat;",
  "END;",
  "GO",
];
const kurus = (x: number) => Math.round(x * 100 + 1e-9) / 100;
const KDV = (oran: number) => [
  "CREATE FUNCTION dbo.KdvliFiyat (@Fiyat decimal(10,2))",
  "RETURNS decimal(10,2)",
  "AS",
  "BEGIN",
  `    RETURN @Fiyat * ${(1 + oran / 100).toFixed(2)};`,
  "END;",
  "GO",
];
const HARF = (a: number, b: number) => [
  "CREATE FUNCTION dbo.Durum (@Puan int)",
  "RETURNS nvarchar(10)",
  "AS",
  "BEGIN",
  "    IF @Puan IS NULL",
  "        RETURN N'Girmedi';",
  `    IF @Puan >= ${a}`,
  "        RETURN N'Geçti';",
  `    IF @Puan >= ${b}`,
  "        RETURN N'Bütünleme';",
  "    RETURN N'Kaldı';",
  "END;",
  "GO",
];
const TETIK = [
  "CREATE TRIGGER trg_Urun_Fiyat ON Urun",
  "AFTER UPDATE",
  "AS",
  "BEGIN",
  "    SET NOCOUNT ON;",
  "    INSERT INTO FiyatGunlugu (UrunId, Eski, Yeni)",
  "    SELECT i.UrunId, d.Fiyat, i.Fiyat",
  "    FROM inserted AS i",
  "    INNER JOIN deleted AS d ON d.UrunId = i.UrunId",
  "    WHERE d.Fiyat <> i.Fiyat;",
  "END;",
  "GO",
];
const GUNLUK = [
  "CREATE TABLE FiyatGunlugu (",
  "    GunlukId int IDENTITY(1,1) PRIMARY KEY,",
  "    UrunId int NOT NULL,",
  "    Eski decimal(10,2) NOT NULL,",
  "    Yeni decimal(10,2) NOT NULL",
  ");",
  "GO",
];

const LISTE: LessonContent[] = [
  ders({
    mod: "T12",
    ad: "degisken-ve-if",
    why: "Aynı sayıyı beş yere yazdıysan ve değişti, beş yeri düzeltirsin. Değişken değeri tek yerde tutar. IF ise betiğin duruma göre farklı davranmasını sağlar.",
    use: "Parametreli betikler, stok denetimi ve bakım işleri.",
    terms: [
      [
        "Yerel değişken",
        "local variable",
        "Adı @ ile başlayan, yalnız o yığında yaşayan değer.",
      ],
      [
        "Yığın",
        "batch",
        "Sunucuya birlikte gönderilen komutlar. GO ile ayrılır.",
      ],
      ["Blok", "BEGIN…END", "Tek komut gibi davranan komut grubu."],
    ],
    intro: [
      {
        h: "Tanımla, değiştir, oku",
        p: [
          "DECLARE değişkeni ve türünü bildirir. İlk değer vermezsen NULL olur. SET yeni değer yazar. PRINT ileti bölümüne yazar; sonuç tablosu üretmez.",
        ],
        b: akis([say("Adet", 3), hesap("Adet", "+", 4), oku("Adet")]),
      },
      {
        h: "Koşula göre dallan",
        p: [
          "IF’ten sonraki koşul doğruysa ilk blok çalışır. Yanlış ya da bilinmiyorsa ELSE bloğu çalışır.",
        ],
        b: akis(
          [
            bildir("Stok", "int"),
            stokOku(2),
            eger(kos("Stok", ">", 0), [yaz("Satışa uygun")], [yaz("Stok yok")]),
          ],
          [Urun],
        ),
      },
    ],
    sahne: akis([
      say("Puan", 72),
      eger(
        kos("Puan", ">=", 85),
        [yaz("Pekiyi")],
        [eger(kos("Puan", ">=", 60), [yaz("Geçti")], [yaz("Kaldı")])],
      ),
    ]),
    details: [
      {
        h: "SET mi, SELECT mi?",
        p: [
          "SELECT @Stok = Stok FROM Urun WHERE … tablodan değer okur. Satır bulunmazsa değişken eski değerini korur. Birden çok satır gelirse hangisinin kalacağına güvenemezsin.",
          "SET @Stok = (SELECT Stok FROM …) yazımında satır yoksa değişken NULL olur, birden çok satırda hata alırsın. Hatanın görünmesi çoğu zaman daha güvenlidir.",
        ],
      },
      {
        h: "BEGIN ve END’i neden yazarız?",
        p: [
          "IF yalnız kendinden sonraki tek komutu etkiler. Birden çok komut için BEGIN…END gerekir. Girinti SQL Server için bir anlam taşımaz.",
        ],
        kod: [
          "IF @Stok = 0",
          "    PRINT N'Stok yok';",
          "    PRINT N'Sipariş ver'; -- Koşuldan bağımsız, her zaman çalışır",
        ],
      },
      {
        h: "Değişken tablo ya da sütun adı olamaz",
        p: [
          "SELECT * FROM @TabloAdi bir metni tablo adı gibi kullanmaz. Bunun için dinamik SQL gerekir ve adı kullanıcıdan alıyorsan enjeksiyon riskini ayrıca önlemelisin (QUOTENAME, sp_executesql).",
        ],
      },
    ],
    realWorld: [
      "Bakım betiği, kaç gün geriye gidileceğini en üstte tek değişkende tutar.",
      "Satış yordamı stoğu değişkene okur; yetersizse satışı durdurur.",
    ],
    mistakes: [
      [
        "IF @Ad = NULL yazmak",
        "NULL bir değer gibi düşünülür.",
        "Koşul bilinmiyor olur ve ELSE çalışır. IF @Ad IS NULL yaz.",
      ],
      [
        "GO’dan sonra değişkeni kullanmak",
        "Betik tek parça görünür.",
        "Değişken yığın bitince kaybolur. GO’yu kaldır ya da yeniden tanımla.",
      ],
    ],
    kolay: [
      bIleti(
        "Değişkenin son değeri",
        "Her SET’ten sonra yeni değeri yaz.",
        (r) => {
          const k: Komut[] = [say("Sayi", int(r, 2, 9))];
          for (let i = 0; i < int(r, 2, 3); i++)
            k.push(
              hesap("Sayi", pick(r, ["+", "-", "*"] as const), int(r, 2, 5)),
            );
          return { b: akis([...k, oku("Sayi")]) };
        },
      ),
      bIleti("Hangi ileti?", "Koşulda sınır değer dahil mi?", (r) => {
        const s = pick(r, [50, 60, 70]);
        const n = s + pick(r, [-10, -1, 0, 1, 15]);
        const op = pick(r, [">", ">=", "<", "<="] as const);
        const [a, b] = op.startsWith(">")
          ? ["Geçti", "Kaldı"]
          : ["Kaldı", "Geçti"];
        return {
          b: akis([
            say("Puan", n),
            eger(kos("Puan", op, s), [yaz(a)], [yaz(b)]),
            yaz("Bitti"),
          ]),
        };
      }),
      siniflaSor(
        "Hangi komut?",
        "Her iş için komutu seç.",
        "Tanımlama mı, atama mı, koşul mu, ileti mi?",
        () => ({
          siniflar: ["DECLARE", "SET", "IF", "PRINT"],
          durumlar: [
            [
              "Yeni bir değişken bildirmek",
              "DECLARE",
              "Adını ve türünü belirtir.",
            ],
            ["Var olan değişkene yeni değer yazmak", "SET", "Atama yapar."],
            ["Stok sıfırsa farklı davranmak", "IF", "Koşula göre dallanır."],
            ["İleti bölümüne metin yazmak", "PRINT", "Sonuç tablosu üretmez."],
            [
              "@Oran için decimal(5,2) türünü seçmek",
              "DECLARE",
              "Tür bildirimde yazılır.",
            ],
            ["Sayacı bir artırmak", "SET", "SET @i = @i + 1 yazılır."],
          ],
        }),
      ),
    ],
    orta: [
      bIleti(
        "Tablodan oku, karar ver",
        "Ürünün stoğunu bul ve koşula koy.",
        (r) => {
          const id = int(r, 1, 8);
          const n = pick(r, [5, 15, 20, 40]);
          return {
            b: akis(
              [
                bildir("Stok", "int"),
                stokOku(id),
                say("Istenen", n),
                eger(
                  ifade(
                    "@Stok >= @Istenen",
                    (d) => v(d, "Stok") >= v(d, "Istenen"),
                  ),
                  [hesap("Stok", "-", "Istenen"), yaz("Satıldı")],
                  [yaz("Yetersiz")],
                ),
                oku("Stok"),
              ],
              [Urun],
            ),
            tablolar: [Urun],
          };
        },
      ),
      bBosluk(
        "Atamayı yaz",
        "Değişkeni hem solda hem sağda kullanabilirsin.",
        (r) => {
          const [ad, ilk, n] = [
            pick(r, ["Toplam", "Adet", "Puan"]),
            int(r, 5, 20),
            int(r, 2, 9),
          ];
          const op = pick(r, ["+", "-", "*"] as const);
          const p = `SET @${ad} = @${ad} ${op} ${n}`;
          const is = { "+": "artır", "-": "azalt", "*": "katına çıkar" }[op];
          return {
            q: sonunda([say(ad, ilk), hesap(ad, op, n)], ad),
            bosluk: [
              op === "-"
                ? [p, `SET @${ad} -= ${n}`]
                : [
                    p,
                    `SET @${ad} ${op}= ${n}`,
                    `SET @${ad} = ${n} ${op} @${ad}`,
                  ],
            ],
            istek: `@${ad} değerini ${op === "*" ? `${n} ${is}` : `${n} ${is}`}.`,
            neden: "SET, sağ taraftaki hesabı yapıp sonucu değişkene yazar.",
            tuzak: [
              [
                0,
                [`SET ${ad} = ${ad} ${op} ${n}`],
                "Değişken adı @ ile başlar.",
              ],
              [0, [`@${ad} = @${ad} ${op} ${n}`], "Atama SET ile başlar."],
            ],
          };
        },
      ),
      bHavuz(
        "Betik neden böyle davrandı?",
        "NULL’u, blokları ve yığını düşün.",
        [
          {
            soru: "Hangi ileti ya da iletiler yazılır?",
            kod: [
              "DECLARE @Stok int = 5;",
              "IF @Stok = 0",
              "    PRINT N'Stok yok';",
              "    PRINT N'Sipariş ver';",
            ],
            dogru: "Yalnız Sipariş ver",
            yanlis: {
              Hiçbiri: "İkinci PRINT, IF’in içinde değil.",
              "Stok yok ve Sipariş ver":
                "Koşul yanlış olduğu için ilki çalışmaz.",
            },
            neden: "BEGIN…END yok; IF yalnız ilk PRINT’i etkiler.",
            denetim: { iletiler: ["Sipariş ver"] },
          },
          {
            soru: "Hangi ileti yazılır?",
            kod: [
              "DECLARE @Ad nvarchar(20);",
              "IF @Ad = NULL",
              "    PRINT N'Boş';",
              "ELSE",
              "    PRINT N'Dolu';",
            ],
            dogru: "Dolu",
            yanlis: {
              Boş: "= NULL karşılaştırması bilinmiyordur.",
              "Hata verir": "Yazım geçerlidir, ama beklenen denetimi yapmaz.",
            },
            neden:
              "Koşul doğru olmadığı için ELSE çalışır. Doğrusu IS NULL yazmaktır.",
            denetim: { iletiler: ["Dolu"] },
          },
          {
            soru: "PRINT N'Adet: ' + @Adet neden hata verir? @Adet int türünde.",
            dogru: "+ işareti metni sayıya çevirmeye çalışır.",
            yanlis: {
              "PRINT değişken yazamaz.": "Yazabilir.",
              "Metin N ile başlamamalı.": "N doğru kullanımdır.",
            },
            neden:
              "int’in tür önceliği metinden yüksektir. CONCAT(N'Adet: ', @Adet) kullan.",
          },
        ],
      ),
    ],
    zor: [
      bHucre(
        "Satır bulunmazsa?",
        "SELECT eski değeri korur, SET ile alt sorgu NULL yazar.",
        (r) => {
          const ilk = int(r, 1, 9) * 10;
          const id = pick(r, [1, 4, 5, 20, 30, 40]);
          const s = Urun.satirlar.find((x) => x[0] === id)?.[4] as
            | number
            | undefined;
          const set = pick(r, [true, false]);
          const d = s ?? (set ? -1 : ilk);
          return {
            q: ham(
              [
                `DECLARE @Stok int = ${ilk};`,
                set
                  ? `SET @Stok = (SELECT Stok FROM Urun WHERE UrunId = ${id});`
                  : `SELECT @Stok = Stok FROM Urun WHERE UrunId = ${id};`,
                "SELECT ISNULL(@Stok, -1) AS Sonuc;",
              ],
              { Sonuc: d },
              [
                s === undefined
                  ? set
                    ? "Alt sorgu satır bulamadı; değişken NULL oldu ve ISNULL -1 verdi."
                    : `Satır bulunmadığı için atama yapılmadı; değişken ${ilk} kaldı.`
                  : `Ürün bulundu; değişken ${s} oldu.`,
              ],
            ),
            tablolar: [Urun],
            tuzak: [
              [
                set ? ilk : -1,
                "SET ile SELECT, satır bulunmayınca farklı davranır.",
              ],
            ],
          };
        },
      ),
      bIleti(
        "İç içe koşullar",
        "Yalnız çalışan dalın içindeki koşulu değerlendir.",
        (r) => {
          const [a, b] = [int(r, 1, 10), int(r, 1, 10)];
          return {
            b: akis([
              say("A", a),
              say("B", b),
              eger(
                ifade("@A > @B", (d) => v(d, "A") > v(d, "B")),
                [
                  hesap("A", "-", "B"),
                  eger(
                    kos("A", ">", 3),
                    [yaz("Büyük fark")],
                    [yaz("Küçük fark")],
                  ),
                ],
                [
                  eger(
                    ifade("@A = @B", (d) => v(d, "A") === v(d, "B")),
                    [yaz("Eşit")],
                    [hesap("B", "-", "A")],
                  ),
                ],
              ),
              oku("A"),
              oku("B"),
            ]),
          };
        },
      ),
      bSec(
        "NULL hangi dala gider?",
        "Koşul bilinmiyorsa IF dalı çalışmaz. ELSE varsa o çalışır, yoksa hiçbiri çalışmaz.",
        (r) => {
          const n = pick(r, [null, null, int(r, 1, 20)]);
          const s = int(r, 5, 15);
          const op = pick(r, [">", "<", "<>", "="]);
          const d =
            n === null
              ? null
              : op === ">"
                ? n > s
                : op === "<"
                  ? n < s
                  : op === "="
                    ? n === s
                    : n !== s;
          const e = pick(r, [true, false]);
          const c = d ? "Doğru dal" : e ? "Öteki dal" : "Hiçbir ileti yazılmaz";
          return {
            soru: "Hangi ileti yazılır?",
            kod: [
              `DECLARE @N int${n === null ? "" : ` = ${n}`};`,
              `IF @N ${op} ${s}`,
              "    PRINT N'Doğru dal';",
              ...(e ? ["ELSE", "    PRINT N'Öteki dal';"] : []),
            ],
            dogru: c,
            yanlis: Object.fromEntries(
              ["Doğru dal", "Öteki dal", "Hiçbir ileti yazılmaz"]
                .filter((x) => x !== c)
                .map((x) => [
                  x,
                  "Koşulun sonucunu ve ELSE olup olmadığını denetle.",
                ]),
            ),
            neden:
              n === null
                ? "@N NULL olduğu için karşılaştırma bilinmiyordur."
                : `${n} ${op} ${s} koşulu ${d ? "doğru" : "yanlış"}.`,
            denetim: { iletiler: c.startsWith("Hiç") ? [] : [c] },
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/language-elements/variables-transact-sql",
        "Variables",
        "DECLARE, SET ve yığın kapsamı",
      ),
      ms(
        "t-sql/language-elements/if-else-transact-sql",
        "IF...ELSE",
        "Koşul ve bloklar",
      ),
    ],
  }),
  ders({
    mod: "T12",
    ad: "while-dongusu",
    why: "Milyonlarca eski kaydı tek seferde silmek tabloyu uzun süre kilitler. WHILE ile biner biner silersin. Çoğu iş için ise döngüye hiç gerek yoktur; tek bir UPDATE daha hızlıdır.",
    use: "Parça parça silme, bakım ve deneme verisi üretme.",
    terms: [
      ["Döngü", "WHILE", "Koşul doğru olduğu sürece yinelenen blok."],
      ["Döngüden çıkma", "BREAK", "Döngüyü hemen bitirir."],
      [
        "Sonraki tura geçme",
        "CONTINUE",
        "Bloğun kalanını atlayıp koşula döner.",
      ],
      [
        "Küme temelli",
        "set-based",
        "Satırları tek tek değil, tek komutla birlikte işleme.",
      ],
    ],
    intro: [
      {
        h: "Koşul her turdan önce denetlenir",
        p: [
          "Sayacı değiştirmeyi unutursan koşul hep doğru kalır ve döngü bitmez.",
        ],
        b: akis([
          say("i", 1),
          dongu(kos("i", "<=", 3), [oku("i"), hesap("i", "+", 1)]),
          yaz("Bitti"),
        ]),
      },
      {
        h: "Atla ya da çık",
        p: [
          "CONTINUE bu turun kalanını atlar. BREAK döngüyü bitirir. CONTINUE’dan önce sayacı artırdığına dikkat et.",
        ],
        b: akis([
          say("i", 0),
          dongu(kos("i", "<", 6), [
            hesap("i", "+", 1),
            eger(kos("i", "=", 2), [tek("gec")]),
            eger(kos("i", "=", 4), [tek("kes")]),
            oku("i"),
          ]),
        ]),
      },
    ],
    sahne: akis([
      say("i", 1),
      say("Toplam", 0),
      dongu(kos("i", "<=", 4), [hesap("Toplam", "+", "i"), hesap("i", "+", 1)]),
      oku("Toplam"),
    ]),
    details: [
      {
        h: "Döngü yerine tek komut",
        p: [
          "Bütün fiyatlara zam yapmak için ürünleri tek tek dolaşma. UPDATE Urun SET Fiyat = Fiyat * 1.10; aynı işi bir kerede yapar. SQL Server kümeyle çalışmak için tasarlanmıştır.",
        ],
      },
      {
        h: "Parça parça silme",
        p: [
          "Her turda en çok 1000 satır silinir. Silinecek satır kalmayınca @@ROWCOUNT 0 olur ve döngü biter.",
        ],
        kod: [
          "DECLARE @Silinen int = 1;",
          "WHILE @Silinen > 0",
          "BEGIN",
          "    DELETE TOP (1000) FROM StokHareketi",
          "    WHERE Tarih < '2020-01-01';",
          "    SET @Silinen = @@ROWCOUNT;",
          "END;",
        ],
      },
      {
        h: "İmleç (cursor)",
        p: [
          "Bir sorgunun satırlarını tek tek dolaşmak için imleç de kullanılır. Genellikle yavaştır. Her satır için yordam çağırmak gibi zorunlu durumlara sakla.",
        ],
      },
    ],
    realWorld: [
      "Gece çalışan iş, eski günlük kayıtlarını küçük parçalarla siler; kullanıcılar beklemez.",
      "Test ekibi 1000 deneme kaydını döngüyle üretir.",
    ],
    mistakes: [
      [
        "Sayacı artırmayı unutmak",
        "Döngü koşulu yeterli sanılır.",
        "SET @i = @i + 1; ekle. SSMS’te çalışan sorguyu durdurmak için İptal düğmesini kullan.",
      ],
      [
        "Her satırı döngüyle güncellemek",
        "Diğer dillerde alışkanlıktır.",
        "Önce tek UPDATE ile yazılıp yazılamadığına bak.",
      ],
    ],
    kolay: [
      bIleti("Döngü ne yazar?", "Koşulu her turdan önce denetle.", (r) => {
        const [a, d, n] = [int(r, 1, 4), int(r, 1, 3), int(r, 2, 4)];
        const son = a + d * n - pick(r, [0, 1]);
        return {
          b: akis([
            say("i", a),
            dongu(kos("i", pick(r, ["<", "<="] as const), son), [
              oku("i"),
              hesap("i", "+", d),
            ]),
          ]),
        };
      }),
      bHucre(
        "Döngüden sonra sayaç",
        "Koşulu ilk kez bozan değeri bul.",
        (r) => {
          const [a, d, s] = [int(r, 0, 5), int(r, 1, 4), int(r, 8, 15)];
          return {
            q: sonunda(
              [
                say("i", a),
                dongu(kos("i", pick(r, ["<", "<="] as const), s), [
                  hesap("i", "+", d),
                ]),
              ],
              "i",
            ),
            tuzak: [
              [
                s,
                "Döngü, koşul yanlış olunca biter; sayaç sınırı aşmış olabilir.",
              ],
            ],
          };
        },
      ),
      bSec(
        "Döngü biter mi?",
        "Sayaç koşulu bozacak yönde mi değişiyor?",
        (r) => {
          const op = pick(r, ["<", ">"]);
          const y = pick(r, ["+", "-", ""]);
          const biter = (op === "<" && y === "+") || (op === ">" && y === "-");
          const [a, b] =
            op === "<"
              ? [int(r, 1, 4), int(r, 6, 9)]
              : [int(r, 6, 9), int(r, 1, 4)];
          const n = int(r, 1, 3);
          const D = "Biter.";
          const Y = "Koşul hep doğru kalır; döngü kendiliğinden bitmez.";
          return {
            soru: "Bu döngü için hangisi doğrudur? (Çok büyük sayılarda taşma hatası olasılığını sayma.)",
            kod: [
              `DECLARE @i int = ${a};`,
              `WHILE @i ${op} ${b}`,
              "BEGIN",
              "    PRINT @i;",
              ...(y ? [`    SET @i = @i ${y} ${n};`] : []),
              "END;",
            ],
            dogru: biter ? D : Y,
            yanlis: {
              [biter ? Y : D]: "Sayacın her turda nasıl değiştiğine bak.",
              "Hiç çalışmaz.": "İlk denetimde koşul doğrudur.",
            },
            neden: y
              ? `Sayaç ${a} ile başlar, her turda ${n} ${y === "+" ? "artar" : "azalır"}.`
              : "Sayaç hiç değişmiyor.",
            denetim: biter
              ? {
                  iletiler: Array.from(
                    { length: Math.ceil(Math.abs(b - a) / n) },
                    (_, i) => `${a + (y === "+" ? 1 : -1) * n * i}`,
                  ),
                }
              : { yalnizSunucu: true },
          };
        },
      ),
    ],
    orta: [
      bIleti(
        "BREAK ve CONTINUE",
        "CONTINUE’dan sonraki satırlar o turda çalışmaz.",
        (r) => {
          const [g, k, s] = [int(r, 1, 3), int(r, 4, 6), int(r, 5, 8)];
          return {
            b: akis([
              say("i", 0),
              dongu(kos("i", "<", s), [
                hesap("i", "+", 1),
                eger(kos("i", "=", g), [tek("gec")]),
                eger(kos("i", "=", k), [tek("kes")]),
                oku("i"),
              ]),
              yaz("Bitti"),
            ]),
          };
        },
      ),
      bBosluk("Döngüyü tamamla", "Sayaç koşula doğru ilerlemeli.", (r) => {
        const s = int(r, 4, 9);
        const n = int(r, 1, 3);
        const yon = pick(r, ["+", "-"] as const);
        const [a, op, son] =
          yon === "+" ? ([0, "<", s] as const) : ([s, ">", 0] as const);
        const p = `SET @i = @i ${yon} ${n}`;
        return {
          q: sonunda(
            [
              say("i", a),
              say("Tur", 0),
              dongu(kos("i", op, son), [
                hesap("Tur", "+", 1),
                hesap("i", yon, n),
              ]),
            ],
            "Tur",
          ),
          bosluk: [[p, `SET @i ${yon}= ${n}`]],
          istek: `@i her turda ${n} ${yon === "+" ? "artsın" : "azalsın"}.`,
          neden: "Sayaç değişmezse döngü bitmez.",
          tuzak: [
            [
              0,
              [`SET @i = @i ${yon === "+" ? "-" : "+"} ${n}`],
              "Bu yönde koşul hiç bozulmaz.",
            ],
            [
              0,
              [`SET i = i ${yon} ${n}`, "@i++"],
              "T-SQL’de ++ yoktur ve değişken @ ile başlar.",
            ],
          ],
        };
      }),
      bHucre(
        "Koşullu toplam",
        "Yalnız koşula uyan turlarda toplama ekle.",
        (r) => {
          const [n, m] = [int(r, 5, 9), pick(r, [2, 3])];
          return {
            q: sonunda(
              [
                say("i", 1),
                say("Toplam", 0),
                dongu(kos("i", "<=", n), [
                  eger(kalan("i", m), [hesap("Toplam", "+", "i")]),
                  hesap("i", "+", 1),
                ]),
              ],
              "Toplam",
            ),
            tuzak: [
              [
                (n * (n + 1)) / 2,
                "Bu bütün sayıların toplamı; koşula uymayanları çıkar.",
              ],
            ],
          };
        },
      ),
    ],
    zor: [
      bHucre("Kaç tur döner?", "Son turda hiç satır etkilenmez.", (r) => {
        const n = int(r, 15, 95);
        const p = pick(r, [10, 20, 25]);
        // Son turda 0 satır silinir ve döngü ancak o zaman biter.
        const tur = Math.ceil(n / p) + 1;
        return {
          q: ham(
            [
              "DECLARE @Silinen int = 1, @Tur int = 0;",
              "WHILE @Silinen > 0",
              "BEGIN",
              `    DELETE TOP (${p}) FROM EskiKayit;`,
              "    SET @Silinen = @@ROWCOUNT;",
              "    SET @Tur = @Tur + 1;",
              "END;",
              "SELECT @Tur AS Tur;",
            ],
            { Tur: tur },
            [
              `${n} satır ${p}’lik parçalarla silinir. Döngü ancak 0 satır silinen turdan sonra biter.`,
            ],
            true,
          ),
          soru: `EskiKayit tablosunda ${n} satır var. Kaç tur döner?`,
          tuzak: [
            [Math.ceil(n / p), "Döngü, 0 satır silinen bir tur daha döner."],
          ],
        };
      }),
      bIleti("İç içe iş", "İki değişkeni ayrı sütunlarda izle.", (r) => {
        const [a, n] = [int(r, 1, 5), int(r, 3, 5)];
        const m = pick(r, [2, 3]);
        return {
          b: akis([
            say("i", 1),
            say("Deger", a),
            dongu(kos("i", "<=", n), [
              eger(
                kalan("i", m),
                [hesap("Deger", "*", 2)],
                [hesap("Deger", "+", "i")],
              ),
              oku("Deger"),
              hesap("i", "+", 1),
            ]),
          ]),
        };
      }),
      bHavuz(
        "Döngüyü değerlendir",
        "Her turda ne değişiyor? Aynı işi tek komut yapabilir mi?",
        [
          {
            soru: "Bütün ürünlerin fiyatı %10 artacak. En uygun yol nedir?",
            tablolar: [Urun],
            dogru: "Tek UPDATE",
            yanlis: {
              "Ürün numaraları üzerinde WHILE":
                "Her satır için ayrı komut çalışır; daha yavaştır.",
              "Her ürün için ayrı betik": "Tek komut yeter.",
            },
            neden: "Kural bütün satırlar için aynıdır.",
          },
          {
            soru: "50 milyon eski kayıt, kullanıcılar çalışırken silinecek. En uygun yol nedir?",
            dogru: "DELETE TOP (n) ile küçük parçalar hâlinde döngü",
            yanlis: {
              "Koşullu tek DELETE":
                "Doğrudur ama kilitleri uzun süre tutar ve günlüğü büyütür.",
              "Satır satır imleç": "Milyonlarca komut çok yavaş olur.",
            },
            neden:
              "Her parça kısa bir işlem olur; aradaki kullanıcılar ilerler.",
          },
          {
            soru: "CONTINUE eklendi ve döngü bitmez oldu. Neden?",
            kod: [
              "WHILE @i <= 5",
              "BEGIN",
              "    IF @i = 3",
              "        CONTINUE;",
              "    PRINT @i;",
              "    SET @i = @i + 1;",
              "END;",
            ],
            dogru: "@i 3 olunca artırma satırı atlanıyor.",
            yanlis: {
              "CONTINUE @i değerini sıfırlıyor.": "Değişkeni değiştirmez.",
              "WHILE içinde IF kullanılamaz.": "Kullanılabilir.",
            },
            neden: "Artırmayı CONTINUE’dan önceye taşı.",
          },
        ],
      ),
    ],
    sources: [
      ms(
        "t-sql/language-elements/while-transact-sql",
        "WHILE",
        "BREAK ve CONTINUE",
      ),
      ms("t-sql/statements/delete-transact-sql", "DELETE", "TOP ile sınırlama"),
    ],
  }),
  ders({
    mod: "T12",
    ad: "gecici-tablo-ve-tablo-degiskeni",
    why: "Uzun bir raporda aynı ara sonucu üç kez hesaplamak yerine bir kez hesaplayıp saklayabilirsin. Geçici tablo, bağlantın kapanınca kendiliğinden silinen bir çalışma kâğıdıdır.",
    use: "Raporun ara adımları, veri temizleme ve deneme.",
    terms: [
      [
        "Geçici tablo",
        "temporary table",
        "Adı # ile başlayan, oturuma özel tablo.",
      ],
      [
        "Tablo değişkeni",
        "table variable",
        "DECLARE @Ad TABLE (…) ile kurulan, yığına özel tablo.",
      ],
      ["tempdb", "tempdb", "Geçici nesnelerin tutulduğu sistem veritabanı."],
    ],
    intro: [
      {
        h: "Sorgudan geçici tablo",
        p: [
          "SELECT … INTO, tabloyu sütun türleriyle birlikte oluşturur ve doldurur. Sonraki komutlar onu olağan tablo gibi kullanır.",
        ],
        kod: [
          "SELECT UrunId, Ad, Stok",
          "INTO #AzKalan",
          "FROM Urun",
          "WHERE Stok < 20;",
          "",
          "SELECT COUNT(*) AS Adet",
          "FROM #AzKalan;",
        ],
      },
      {
        h: "Tablo değişkeni",
        p: ["Az satırlı ara sonuçlar için uygundur. Yığın bitince kaybolur."],
        kod: [
          "DECLARE @Secilen TABLE (UrunId int PRIMARY KEY);",
          "INSERT INTO @Secilen (UrunId)",
          "SELECT UrunId",
          "FROM Urun",
          "WHERE KategoriId = 1;",
        ],
      },
    ],
    details: [
      {
        h: "Hangisini seçmeli?",
        p: [
          "Satır çoksa ya da ara tabloya dizin gerekiyorsa geçici tabloyla başla. Birkaç yüz satır için tablo değişkeni yeterlidir.",
        ],
        tablo: {
          head: ["Özellik", "#GeciciTablo", "@TabloDegiskeni"],
          rows: [
            [
              "Yaşam süresi",
              "Oturum ya da yordam bitene kadar",
              "Yığın ya da yordam bitene kadar",
            ],
            ["İstatistik", "Var", "Yok"],
            ["ROLLBACK", "Değişiklik geri alınır", "İçerik geri alınmaz"],
            [
              "Sonradan dizin",
              "CREATE INDEX kullanılabilir",
              "Yalnız tanım sırasında",
            ],
            ["Bulunduğu yer", "tempdb", "tempdb"],
          ],
        },
      },
      {
        h: "“Tablo değişkeni bellektedir” doğru mu?",
        p: [
          "Yaygın bir yanılgıdır. Tablo değişkeni de tempdb’de saklanır. Fark, kapsamı ve istatistik tutmamasıdır.",
        ],
      },
      {
        h: "CTE ile farkı",
        p: [
          "CTE bir sonuç saklamaz; yalnız ardından gelen tek komutta kullanılan adlandırılmış sorgudur. Ara sonucu birkaç komutta kullanacaksan geçici tablo gerekir.",
        ],
      },
      {
        h: "## ile başlayanlar",
        p: [
          "##Ad genel geçici tablodur ve başka oturumlar da görür. Ad çakışması ve veri sızması riski taşıdığı için nadiren gerekir.",
        ],
      },
    ],
    realWorld: [
      "Aylık rapor önce ilgili siparişleri #Siparisler tablosuna alır, sonra üç farklı özet çıkarır.",
      "Veri aktarımında satırlar önce geçici tabloya yüklenir, denetlenir, sonra asıl tabloya eklenir.",
    ],
    mistakes: [
      [
        "Betiği ikinci kez çalıştırınca “zaten var” hatası almak",
        "Pencere kapanmadığı için #tablo yaşıyordur.",
        "Başa DROP TABLE IF EXISTS #AzKalan; yaz.",
      ],
      [
        "Milyonlarca satırı tablo değişkenine koymak",
        "Daha hızlı sanılır.",
        "İstatistik olmadığından plan kötü olabilir. Geçici tablo dene ve ölç.",
      ],
    ],
    kolay: [
      bHucre(
        "Ara tabloda kaç satır var?",
        "WHERE’e uyan satırları say.",
        (r) => {
          const [s, op, n] = pick(r, [
            ["Stok", "<", int(r, 10, 40)],
            ["Stok", ">=", int(r, 10, 40)],
            ["Fiyat", ">", int(r, 12, 60)],
            ["Fiyat", "<", int(r, 12, 60)],
          ] as [string, string, number][]);
          const j = s === "Stok" ? 4 : 3;
          const c = Urun.satirlar.filter((x) =>
            op === "<"
              ? Number(x[j]) < n
              : op === ">"
                ? Number(x[j]) > n
                : Number(x[j]) >= n,
          ).length;
          return {
            q: ham(
              [
                `SELECT UrunId, ${s}`,
                "INTO #Secilen",
                "FROM Urun",
                `WHERE ${s} ${op} ${n};`,
                "SELECT COUNT(*) AS Adet",
                "FROM #Secilen;",
              ],
              { Adet: c },
              [`Koşula uyan ${c} ürün #Secilen tablosuna yazılır.`],
            ),
            tablolar: [Urun],
          };
        },
      ),
      siniflaSor(
        "# mi, @ mi, CTE mi?",
        "Her ihtiyaç için uygun yapıyı seç.",
        "Kaç komutta kullanılacak, satır çok mu?",
        () => ({
          siniflar: ["#Geçici tablo", "@Tablo değişkeni", "CTE"],
          durumlar: [
            [
              "500 bin satırlık ara sonuç üç raporda kullanılacak",
              "#Geçici tablo",
              "İstatistik ve dizin yararlıdır.",
            ],
            [
              "Yalnız hemen ardından gelen SELECT’i okunur yapmak",
              "CTE",
              "Tek komutluk adlandırma yeter.",
            ],
            [
              "Yordam içinde 10 numaralık küçük bir liste tutmak",
              "@Tablo değişkeni",
              "Küçük ve kısa ömürlüdür.",
            ],
            [
              "Ara sonuca sonradan CREATE INDEX eklemek",
              "#Geçici tablo",
              "Tablo değişkenine sonradan eklenemez.",
            ],
            [
              "Yönetici zincirini özyinelemeli gezmek",
              "CTE",
              "Özyineleme CTE ile yazılır.",
            ],
            [
              "ROLLBACK’ten sonra da kalması gereken birkaç hata kaydı",
              "@Tablo değişkeni",
              "İçeriği geri alınmaz.",
            ],
          ],
        }),
      ),
      bBosluk("Ara tabloyu oluştur", "INTO, FROM’dan önce yazılır.", (r) => {
        const ad = pick(r, ["AzKalan", "Secilen", "Rapor", "Ara"]);
        const k = pick(r, [1, 2, 3]);
        return {
          q: ham(
            [
              "SELECT UrunId, Ad",
              `INTO #${ad}`,
              "FROM Urun",
              `WHERE KategoriId = ${k};`,
              "SELECT COUNT(*) AS Adet",
              `FROM #${ad};`,
            ],
            { Adet: katUrun(k).length },
          ),
          bosluk: [[`INTO #${ad}`]],
          istek: `Sonucu ${ad} adlı oturuma özel geçici tabloya yaz.`,
          neden: "# işareti tabloyu oturuma özel geçici tablo yapar.",
          tuzak: [
            [0, [`INTO ${ad}`], "# olmadan kalıcı bir tablo oluşur."],
            [0, [`INTO @${ad}`], "SELECT … INTO tablo değişkeni oluşturamaz."],
          ],
          tablolar: [Urun],
        };
      }),
    ],
    orta: [
      bHucre(
        "Ara tablodan özet",
        "Önce ara tabloyu yaz, sonra özetle.",
        (r) => {
          const s = pick(r, [1, 2, 3, 4]);
          const m = new Map<number, number>();
          for (const x of SiparisDetay.satirlar)
            m.set(x[1] as number, (m.get(x[1] as number) ?? 0) + Number(x[3]));
          const l = [...m.values()].filter((x) => x >= s);
          const f = pick(r, [
            "COUNT(*)",
            "MAX(Toplam)",
            "SUM(Toplam)",
            "MIN(Toplam)",
          ]);
          const d =
            f[0] === "C"
              ? l.length
              : f.startsWith("MAX")
                ? Math.max(...l)
                : f.startsWith("MIN")
                  ? Math.min(...l)
                  : l.reduce((a, x) => a + x, 0);
          return {
            q: ham(
              [
                "SELECT SiparisId, SUM(Adet) AS Toplam",
                "INTO #Ozet",
                "FROM SiparisDetay",
                "GROUP BY SiparisId;",
                `SELECT ${f} AS Sonuc`,
                "FROM #Ozet",
                `WHERE Toplam >= ${s};`,
              ],
              { Sonuc: d },
              [
                `Sipariş toplamları: ${[...m].map(([a, b]) => `${a}: ${b}`).join(", ")}.`,
              ],
            ),
            tablolar: [SiparisDetay],
          };
        },
      ),
      bHavuz("Tablo nerede kayboldu?", "Kapsam yığın mı, oturum mu?", [
        {
          soru: "Neden hata verir?",
          kod: [
            "DECLARE @Liste TABLE (Id int);",
            "INSERT INTO @Liste (Id) VALUES (1), (2);",
            "GO",
            "SELECT COUNT(*) FROM @Liste;",
          ],
          dogru: "Tablo değişkeni GO ile biten yığında kaldı.",
          yanlis: {
            "Tablo değişkeninden SELECT yapılamaz.":
              "Aynı yığında yapılabilir.",
            "INSERT’te iki satır yazılamaz.": "Yazılabilir.",
          },
          neden: "Geçici tablo (#Liste) GO’dan sonra da yaşardı.",
        },
        {
          soru: "Sen #Rapor oluşturdun. Arkadaşın kendi bağlantısında SELECT * FROM #Rapor; yazınca ne olur?",
          dogru: "Tablo bulunamadı hatası alır.",
          yanlis: {
            "Senin satırlarını görür.": "Yerel geçici tablo oturuma özeldir.",
            "Boş tablo görür.": "Onun oturumunda böyle bir tablo yok.",
          },
          neden: "Aynı adlı iki #Rapor, iki oturumda çakışmadan yaşayabilir.",
        },
        {
          soru: "Yordamın içinde oluşturulan #Ara tablosu yordam bitince ne olur?",
          dogru: "Kendiliğinden silinir.",
          yanlis: {
            "Oturum kapanana kadar kalır.":
              "Oturum düzeyinde oluşturulsaydı kalırdı.",
            "Kalıcı tabloya dönüşür.": "Böyle bir dönüşüm yok.",
          },
          neden:
            "Yordam içinde kurulan yerel geçici tablonun kapsamı yordamdır.",
        },
      ]),
      bBosluk(
        "Tablo değişkenini tanımla",
        "Ad, TABLE sözcüğü ve parantez içinde sütunlar.",
        (r) => {
          const [ad, sut] = [
            pick(r, ["Liste", "Secilen", "Numara"]),
            pick(r, ["Id", "UrunId", "No"]),
          ];
          const l = Array.from({ length: int(r, 2, 4) }, (_, i) => i * 2 + 1);
          const p = `DECLARE @${ad} TABLE (${sut} int)`;
          return {
            q: ham(
              [
                `${p};`,
                `INSERT INTO @${ad} (${sut})`,
                `VALUES ${l.map((x) => `(${x})`).join(", ")};`,
                `SELECT SUM(${sut}) AS Toplam`,
                `FROM @${ad};`,
              ],
              { Toplam: l.reduce((a, x) => a + x, 0) },
            ),
            bosluk: [[p, `DECLARE @${ad} AS TABLE (${sut} int)`]],
            istek: `${ad} adında, int türünde tek ${sut} sütunu olan bir tablo değişkeni tanımla.`,
            neden: "DECLARE @Ad TABLE (…) biçimi kullanılır.",
            tuzak: [
              [
                0,
                [`CREATE TABLE @${ad} (${sut} int)`],
                "Tablo değişkeni CREATE TABLE ile kurulmaz.",
              ],
            ],
          };
        },
      ),
    ],
    zor: [
      bHucre(
        "ROLLBACK’ten sonra",
        "Geçici tablo işleme katılır; tablo değişkeninin içeriği geri alınmaz.",
        (r) => {
          const [a, b] = [int(r, 1, 3), int(r, 1, 4)];
          const deg = pick(r, [true, false]);
          const ad = deg ? "@Liste" : "#Liste";
          const val = (n: number, bas: number) =>
            Array.from({ length: n }, (_, i) => `(${bas + i})`).join(", ");
          return {
            q: ham(
              [
                deg
                  ? "DECLARE @Liste TABLE (Id int);"
                  : "CREATE TABLE #Liste (Id int);",
                `INSERT INTO ${ad} (Id) VALUES ${val(a, 1)};`,
                "BEGIN TRANSACTION;",
                `INSERT INTO ${ad} (Id) VALUES ${val(b, 10)};`,
                "ROLLBACK TRANSACTION;",
                "SELECT COUNT(*) AS Adet",
                `FROM ${ad};`,
              ],
              { Adet: deg ? a + b : a },
              [
                deg
                  ? "Tablo değişkenine eklenen satırlar ROLLBACK ile geri alınmaz."
                  : "Geçici tablodaki değişiklik de geri alınır.",
              ],
              deg,
            ),
            tuzak: [[deg ? a : a + b, "# ile @ burada farklı davranır."]],
          };
        },
      ),
      bHucre(
        "Listeyle süz",
        "Önce tablo değişkenindeki numaraları bul.",
        (r) => {
          const k = pick(r, [1, 2, 3]);
          const id = katUrun(k).map((x) => x[0]);
          const t = SiparisDetay.satirlar.filter((x) =>
            id.includes(x[2] as number),
          );
          const f = pick(r, ["SUM(Adet)", "COUNT(*)"]);
          return {
            q: ham(
              [
                "DECLARE @Secilen TABLE (UrunId int PRIMARY KEY);",
                "INSERT INTO @Secilen (UrunId)",
                "SELECT UrunId",
                "FROM Urun",
                `WHERE KategoriId = ${k};`,
                `SELECT ${f} AS Sonuc`,
                "FROM SiparisDetay",
                "WHERE UrunId IN (SELECT UrunId FROM @Secilen);",
              ],
              {
                Sonuc:
                  f[0] === "C"
                    ? t.length
                    : t.reduce((a, x) => a + Number(x[3]), 0),
              },
              [`Seçilen ürünler: ${id.join(", ")}.`],
            ),
            tablolar: [Urun, SiparisDetay],
          };
        },
      ),
      bHavuz(
        "Doğru yapıyı seç",
        "Satır sayısını, dizini ve yaşam süresini düşün.",
        [
          {
            soru: "2 milyon satırlık ara sonuç tablo değişkeninde; ardından gelen JOIN çok yavaş. İlk ne denersin?",
            dogru: "Aynı veriyi #geçici tabloya alıp uygun dizin eklemeyi",
            yanlis: {
              "Tablo değişkenini iki kez doldurmayı":
                "Satır sayısı artar, sorun kalır.",
              "JOIN yerine CROSS JOIN’i": "Sonuç büyür ve yanlış olur.",
            },
            neden:
              "Geçici tabloda istatistik ve sonradan eklenen dizin plan seçimine yardım eder. Sonucu ölçerek doğrula.",
          },
          {
            soru: "SELECT … INTO #Kopya FROM Urun kısıtları da kopyalar mı?",
            tablolar: [Urun],
            dogru:
              "Hayır; sütun adları, türleri ve satırlar gelir, birincil anahtar ve CHECK gelmez.",
            yanlis: {
              "Evet; tablo birebir kopyalanır.":
                "Anahtarlar, dizinler ve denetim kısıtları kopyalanmaz.",
              "Yalnız sütun adları gelir.": "Satırlar ve türler de gelir.",
            },
            neden: "Gerekiyorsa anahtarı ve dizini ayrıca oluşturursun.",
          },
          {
            soru: "Yalnız yapıyı (sütunları) boş olarak almak için hangi koşul kullanılır?",
            kod: ["SELECT *", "INTO #Bos", "FROM Urun", "WHERE …;"],
            tablolar: [Urun],
            dogru: "1 = 0",
            yanlis: {
              "1 = 1": "Bütün satırları kopyalar.",
              "UrunId IS NOT NULL": "Bütün satırları kopyalar.",
            },
            neden: "Hiçbir satır uymaz, ama tablo sütunlarıyla oluşur.",
          },
        ],
      ),
    ],
    sources: [
      ms(
        "t-sql/data-types/table-transact-sql",
        "table",
        "Tablo değişkeni, sınırları ve öneriler",
      ),
      ms("relational-databases/tables/tables", "Tables", "Geçici tablolar"),
    ],
  }),
  ders({
    mod: "T12",
    ad: "gorunum-view",
    why: "Dört tabloyu birleştiren sorguyu her raporda yeniden yazmak hem yorucu hem hataya açıktır. Görünüm, sorguya ad verir; sonra onu tablo gibi okursun.",
    use: "Sık kullanılan birleştirmeler ve kullanıcıya yalnız izinli sütunları gösterme.",
    terms: [
      [
        "Görünüm",
        "view",
        "Adı olan, veritabanında tanımı saklanan SELECT sorgusu.",
      ],
      ["Temel tablo", "base table", "Görünümün verisini okuduğu gerçek tablo."],
    ],
    intro: [
      {
        h: "Sorguya ad ver",
        p: [
          "Görünüm veriyi kopyalamaz; yalnız sorgunun tanımını saklar. Okunduğunda güncel tablolara bakar. CREATE VIEW yığındaki ilk komut olmalıdır, bu yüzden araya GO yazılır.",
        ],
        b: icinde(
          [
            "CREATE VIEW StoktakiUrun",
            "AS",
            "SELECT UrunId, Ad, Stok",
            "FROM Urun",
            "WHERE Stok > 0;",
            "GO",
            "SELECT UrunId, Ad, Stok",
            "FROM StoktakiUrun;",
          ],
          S({
            t: Urun,
            sec: ["UrunId", "Ad", "Stok"],
            kosul: kk("Stok", ">", 0),
          }),
        ),
      },
      {
        h: "Tablo gibi oku",
        p: ["Görünümün üzerinde WHERE, JOIN ve GROUP BY kullanabilirsin."],
        kod: ["SELECT Ad", "FROM StoktakiUrun", "WHERE Stok < 20;"],
      },
    ],
    details: [
      {
        h: "Veri değişirse",
        p: [
          "Urun tablosuna yeni ürün eklenince görünüm bunu hemen gösterir; yenilemek gerekmez. Bir istisna dizinli görünümdür: SQL Server sonucu saklar ve tablo değiştikçe günceller.",
        ],
      },
      {
        h: "Sıralamayı dışarıda yaz",
        p: [
          "Görünüm tanımında ORDER BY, TOP ya da OFFSET olmadan kullanılamaz. Kullanılsa bile dıştaki sorgunun sırasını garanti etmez. Sıralamayı görünümü okuyan SELECT’e yaz.",
        ],
      },
      {
        h: "Değiştirmek ve kaldırmak",
        p: [
          "CREATE OR ALTER VIEW, varsa değiştirir, yoksa oluşturur. DROP VIEW yalnız tanımı siler; tablodaki veri kalır.",
        ],
      },
      {
        h: "SELECT * kullanma",
        p: [
          "Görünüm oluşturulduktan sonra tabloya sütun eklenirse SELECT * yazan görünüm bunu kendiliğinden göstermez. Sütunları tek tek yaz.",
        ],
      },
    ],
    realWorld: [
      "İnsan kaynakları, maaş sütunu olmayan bir çalışan görünümünü öteki birimlere açar.",
      "Satış raporları aynı SatisDetay görünümünü kullanır; hesap tek yerde tanımlıdır.",
    ],
    mistakes: [
      [
        "Görünümün sorguyu hızlandırdığını sanmak",
        "Sonucun saklandığı düşünülür.",
        "Olağan görünüm yalnız tanımdır; sorgu her seferinde çalışır.",
      ],
      [
        "Görünümü görünümün üstüne kurmak",
        "Yeniden kullanım güzel görünür.",
        "Birkaç katmandan sonra hangi tabloların okunduğu anlaşılmaz. Katmanı az tut.",
      ],
    ],
    kolay: [
      bHucre(
        "Görünümden say",
        "Önce görünümün, sonra dış sorgunun koşulunu uygula.",
        (r) => {
          const [a, b] = [int(r, 0, 20), int(r, 25, 70)];
          const l = Urun.satirlar.filter((x) => Number(x[4]) > a);
          const c = l.filter((x) => Number(x[4]) < b).length;
          return {
            q: ham(
              [
                "CREATE VIEW StoktakiUrun",
                "AS",
                "SELECT UrunId, Ad, Stok",
                "FROM Urun",
                `WHERE Stok > ${a};`,
                "GO",
                "SELECT COUNT(*) AS Adet",
                "FROM StoktakiUrun",
                `WHERE Stok < ${b};`,
              ],
              { Adet: c },
              [`Görünümde ${l.length} satır var; dış koşula ${c} satır uyar.`],
            ),
            tablolar: [Urun],
            tuzak: [
              [
                Urun.satirlar.filter((x) => Number(x[4]) < b).length,
                "Görünümün kendi koşulunu da uygula.",
              ],
            ],
          };
        },
      ),
      siniflaSor(
        "Doğru mu?",
        "Görünüm için doğru mu, yanlış mı?",
        "Olağan görünüm yalnız sorgu tanımı saklar.",
        () => ({
          siniflar: ["Doğru", "Yanlış"],
          durumlar: [
            [
              "Tablo gibi SELECT ile okunur",
              "Doğru",
              "FROM’dan sonra adı yazılır.",
            ],
            ["Satırların kopyasını saklar", "Yanlış", "Yalnız tanımı saklar."],
            [
              "Silinince tablodaki satırlar da silinir",
              "Yanlış",
              "DROP VIEW yalnız tanımı kaldırır.",
            ],
            [
              "Bazı sütunları gizlemek için kullanılabilir",
              "Doğru",
              "Kullanıcıya yalnız görünüm için izin verilir.",
            ],
            [
              "Tablo değişince güncel veriyi gösterir",
              "Doğru",
              "Her okumada tabloya bakar.",
            ],
            [
              "İçine yazılan ORDER BY dış sorgunun sırasını garanti eder",
              "Yanlış",
              "Sıra dış SELECT’te yazılır.",
            ],
          ],
        }),
      ),
      bBosluk("Görünümü oluştur", "CREATE VIEW, ad ve AS.", (r) => {
        const [ad, k] = pick(r, [
          ["Icecek", 1],
          ["TemelGida", 2],
          ["Temizlik", 3],
        ] as [string, number][]);
        return {
          q: ham(
            [
              `CREATE VIEW ${ad}`,
              "AS",
              "SELECT UrunId, Ad",
              "FROM Urun",
              `WHERE KategoriId = ${k};`,
              "GO",
              "SELECT COUNT(*) AS Adet",
              `FROM ${ad};`,
            ],
            { Adet: katUrun(k).length },
          ),
          bosluk: [[`CREATE VIEW ${ad}`, `CREATE OR ALTER VIEW ${ad}`]],
          istek: `Sorguya ${ad} adını veren görünümü oluştur.`,
          neden:
            "CREATE VIEW ad AS ile başlayan komut sorgunun tanımını saklar.",
          tuzak: [
            [
              0,
              [`CREATE TABLE ${ad}`],
              "Tablo değil, sorgu tanımı saklanacak.",
            ],
            [0, [`VIEW ${ad}`], "CREATE sözcüğü eksik."],
          ],
          tablolar: [Urun],
        };
      }),
    ],
    orta: [
      bHucre(
        "Tablo değişince",
        "Görünüm okunduğu andaki veriyi gösterir.",
        (r) => {
          const id = pick(r, [1, 3, 4, 5, 7, 8]);
          const s0 = Urun.satirlar.filter((x) => Number(x[4]) > 0).length;
          const n = pick(r, [0, 0, 5]);
          return {
            q: ham(
              [
                "CREATE VIEW StoktakiUrun",
                "AS",
                "SELECT UrunId, Stok",
                "FROM Urun",
                "WHERE Stok > 0;",
                "GO",
                "UPDATE Urun",
                `SET Stok = ${n}`,
                `WHERE UrunId IN (2, ${id});`,
                "SELECT COUNT(*) AS Adet",
                "FROM StoktakiUrun;",
              ],
              { Adet: n ? s0 + 1 : s0 - 1 },
              [
                n
                  ? "2 numaralı ürünün stoğu artık 0’dan büyük; görünüme girer."
                  : `${id} numaralı ürün stoksuz kalır ve görünümden çıkar.`,
              ],
            ),
            tablolar: [Urun],
            tuzak: [[s0, "Görünüm eski sonucu saklamaz."]],
          };
        },
      ),
      bAdet(
        "Birleştirmeli görünüm",
        "Görünüm okunduğunda içindeki JOIN çalışır.",
        (r) => {
          const k = pick(r, Kategori.satirlar);
          const sol = pick(r, [true, false]);
          const l = Urun.satirlar.filter((x) => x[2] === k[0]);
          const satirlar = l.length
            ? l.map((x) => [x[1] ?? null])
            : sol
              ? [[null]]
              : [];
          return {
            q: {
              sql: [
                "CREATE VIEW KategoriUrun",
                "AS",
                "SELECT k.Ad AS Kategori, u.Ad AS Urun",
                "FROM Kategori AS k",
                `${sol ? "LEFT" : "INNER"} JOIN Urun AS u ON u.KategoriId = k.KategoriId;`,
                "GO",
                "SELECT Urun",
                "FROM KategoriUrun",
                `WHERE Kategori = N'${k[1]}';`,
              ],
              sonuc: {
                sutunlar: [{ ad: "Urun", tur: "nvarchar(40)" }],
                satirlar,
                kaynak: [],
              },
              adimlar: [
                {
                  asama: "Görünüm",
                  satir: [3, 4],
                  not: l.length
                    ? `${k[1]} kategorisinde ${l.length} ürün eşleşir.`
                    : sol
                      ? "Ürünü olmayan kategori, LEFT JOIN ile NULL ürünle kalır."
                      : "INNER JOIN, ürünü olmayan kategoriyi eler.",
                  tablolar: [],
                },
              ],
            },
            tablolar: [Kategori, Urun],
          };
        },
      ),
      bHavuz(
        "Görünüm oluşturulamadı",
        "Yığını, sıralamayı ve sütun adlarını denetle.",
        [
          {
            soru: "Neden hata verir?",
            kod: [
              "CREATE VIEW Pahali",
              "AS",
              "SELECT Ad, Fiyat",
              "FROM Urun",
              "ORDER BY Fiyat DESC;",
            ],
            tablolar: [Urun],
            dogru: "Görünümde ORDER BY tek başına kullanılamaz.",
            yanlis: {
              "Görünümde WHERE zorunludur.": "Zorunlu değildir.",
              "Fiyat sütunu görünümde kullanılamaz.": "Kullanılabilir.",
            },
            neden: "Sıralamayı görünümü okuyan SELECT’e yaz.",
          },
          {
            soru: "Neden hata verir?",
            kod: [
              "CREATE VIEW ZamliFiyat",
              "AS",
              "SELECT Ad, Fiyat * 1.10",
              "FROM Urun;",
            ],
            tablolar: [Urun],
            dogru: "Hesaplanan sütunun adı yok.",
            yanlis: {
              "Görünümde hesap yapılamaz.": "Yapılabilir; adını vermelisin.",
              "CREATE VIEW’da AS bir kez yazılabilir.":
                "Sütun takma adlarında da kullanılır.",
            },
            neden: "Fiyat * 1.10 AS ZamliFiyat yazılır.",
          },
          {
            soru: "Betikte önce SELECT, ardından GO olmadan CREATE VIEW var. Ne olur?",
            dogru: "Hata: CREATE VIEW yığının ilk komutu olmalıdır.",
            yanlis: {
              "İki komut da çalışır.":
                "CREATE VIEW yığında tek başına başlamalıdır.",
              "Yalnız SELECT çalışır.":
                "Yığın derlenirken hata verdiği için hiçbiri çalışmaz.",
            },
            neden: "Araya GO yaz.",
          },
        ],
      ),
    ],
    zor: [
      bHucre(
        "Özet görünümü",
        "Görünüm gruplar, dış sorgu özetleri süzer.",
        (r) => {
          const e = pick(r, [40, 45, 50, 60]);
          const f = pick(r, ["COUNT(*)", "SUM(Kisi)", "MAX(Kisi)"]);
          const m = new Map<number, number>();
          for (const x of ProjeCalisan.satirlar)
            if (Number(x[3]) >= e)
              m.set(x[1] as number, (m.get(x[1] as number) ?? 0) + 1);
          const l = [...m.values()];
          return {
            q: ham(
              [
                "CREATE VIEW ProjeKisi",
                "AS",
                `SELECT ${ProjeCalisan.sutunlar[1]?.ad}, COUNT(*) AS Kisi`,
                "FROM ProjeCalisan",
                `WHERE Saat >= ${e}`,
                `GROUP BY ${ProjeCalisan.sutunlar[1]?.ad};`,
                "GO",
                `SELECT ${f} AS Sonuc`,
                "FROM ProjeKisi;",
              ],
              {
                Sonuc:
                  f[0] === "C"
                    ? l.length
                    : f[0] === "S"
                      ? l.reduce((a, x) => a + x, 0)
                      : l.length
                        ? Math.max(...l)
                        : null,
              },
              ["Önce görünümün gruplarını yaz, sonra dış toplamı al."],
            ),
            tablolar: [ProjeCalisan],
          };
        },
      ),
      bSec(
        "Görünümden güncelleme",
        "Komut tek bir temel tablodaki sütunu mu değiştiriyor?",
        (r) => {
          const [sec, komut, ok, neden] = pick(r, [
            [
              "SELECT UrunId, Ad, Fiyat\nFROM Urun;",
              "UPDATE V SET Fiyat = 20 WHERE UrunId = 1;",
              true,
              "Tek tablonun gerçek sütunu değişir.",
            ],
            [
              "SELECT KategoriId, COUNT(*) AS Adet\nFROM Urun\nGROUP BY KategoriId;",
              "UPDATE V SET Adet = 5 WHERE KategoriId = 1;",
              false,
              "Adet hesaplanmış bir değerdir; hangi satırın değişeceği belli değildir.",
            ],
            [
              "SELECT UrunId, Fiyat * 1.20 AS Kdvli\nFROM Urun;",
              "UPDATE V SET Kdvli = 20 WHERE UrunId = 1;",
              false,
              "Kdvli bir ifadedir, saklanan sütun değildir.",
            ],
            [
              "SELECT DISTINCT Fiyat\nFROM Urun;",
              "UPDATE V SET Fiyat = 20 WHERE Fiyat = 12.50;",
              false,
              "DISTINCT içeren görünüm güncellenemez.",
            ],
            [
              "SELECT u.UrunId, u.Stok, k.Ad\nFROM Urun AS u\nINNER JOIN Kategori AS k ON k.KategoriId = u.KategoriId;",
              "UPDATE V SET Stok = 3 WHERE UrunId = 1;",
              true,
              "JOIN’li görünümde de tek temel tablonun sütunu değiştirilebilir.",
            ],
          ] as [string, string, boolean, string][]);
          const [E, H] = [
            "Güncellenebilir.",
            "Güncellenemez; komut hata verir.",
          ];
          return {
            soru: "Bu görünüm üzerinden yazılan UPDATE çalışır mı?",
            kod: ["CREATE VIEW V", "AS", ...sec.split("\n"), "GO", komut],
            tablolar: [Urun],
            dogru: ok ? E : H,
            yanlis: {
              [ok ? H : E]:
                "Değişen sütun temel tablodaki gerçek bir sütun mu?",
              "Yalnız görünüm değişir, tablo aynı kalır.":
                "Görünümün kendi satırları yoktur.",
            },
            neden,
            denetim: { yalnizSunucu: true },
          };
        },
      ),
      bHavuz("Görünüm tasarımı", "Tanım nerede, veri nerede?", [
        {
          soru: "Tabloya Telefon sütunu eklendi. SELECT * ile yazılmış görünümde görünmüyor. Neden?",
          dogru: "Sütun listesi görünüm oluşturulurken kaydedildi.",
          yanlis: {
            "Görünümler yeni sütunları gizler.":
              "Bilinçli bir gizleme değildir.",
            "Tablo boş olduğu için.": "Sütun satırdan bağımsızdır.",
          },
          neden:
            "sp_refreshview çalıştır ya da sütunları tek tek yazıp görünümü değiştir.",
        },
        {
          soru: "Muhasebe, çalışan adlarını görmeli ama maaşı görmemeli. Nasıl yaparsın?",
          tablolar: [Calisan],
          dogru: "Maaşsız bir görünüm oluşturup yalnız ona okuma izni veririm.",
          yanlis: {
            "Maaş sütununu NULL yaparım.": "Veri kaybolur.",
            "Sorguda maaşı yazmamalarını isterim.":
              "Tabloya izinleri varsa yine okuyabilirler.",
          },
          neden: "Tabloya izin vermeden yalnız görünüme izin verilebilir.",
        },
        {
          soru: "Görünümü okuyan sorgu yavaş. İlk nereye bakarsın?",
          dogru: "İçindeki sorgunun planına ve temel tabloların dizinlerine",
          yanlis: {
            "Görünümü silip yeniden oluşturmaya":
              "Tanım aynıysa çalışma biçimi aynıdır.",
            "Görünüme ORDER BY eklemeye":
              "Hem kurala aykırıdır hem hızlandırmaz.",
          },
          neden: "Görünüm, içindeki sorgu kadar hızlıdır.",
        },
      ]),
    ],
    sources: [
      ms(
        "t-sql/statements/create-view-transact-sql",
        "CREATE VIEW",
        "Tanım, güncellenebilir görünümler ve ORDER BY",
      ),
    ],
  }),
  ders({
    mod: "T12",
    ad: "sakli-yordam-stored-procedure",
    why: "Bir satışın bütün adımlarını sunucuda tek ad altında toplarsan her uygulama aynı kuralı kullanır. Saklı yordam, parametre alan ve EXEC ile çağrılan kayıtlı bir T-SQL betiğidir.",
    use: "Satış kaydetme, rapor hazırlama ve uygulamaya sınırlı yetki verme.",
    terms: [
      [
        "Saklı yordam",
        "stored procedure",
        "Sunucuda adıyla saklanan T-SQL betiği.",
      ],
      ["Parametre", "parameter", "Yordama çağrılırken verilen değer."],
      [
        "Çıkış parametresi",
        "OUTPUT parameter",
        "Yordamın çağırana değer döndürdüğü parametre.",
      ],
    ],
    intro: [
      {
        h: "Yaz ve çağır",
        p: [
          "Parametreler addan sonra yazılır. = ile varsayılan değer verilebilir. EXEC çağrısında parametre adlarını yazmak sıralama hatasını önler.",
        ],
        b: icinde(
          [...YORDAM(0), "EXEC UrunSay @KategoriId = 1, @AltFiyat = 10;"],
          S({
            t: Urun,
            sec: [o("COUNT(*)", "Adet")],
            kosul: {
              t: "ve",
              a: kk("KategoriId", "=", 1),
              b: kk("Fiyat", ">=", 10),
            },
          }),
        ),
      },
      {
        h: "Değer döndürmek",
        p: [
          "OUTPUT parametresi sonucu bir değişkene yazar. OUTPUT sözcüğünü hem tanımda hem çağrıda yazmalısın.",
        ],
        kod: [
          "CREATE PROCEDURE StokOku",
          "    @UrunId int,",
          "    @Stok int OUTPUT",
          "AS",
          "BEGIN",
          "    SELECT @Stok = Stok FROM Urun WHERE UrunId = @UrunId;",
          "END;",
          "GO",
          "DECLARE @S int;",
          "EXEC StokOku @UrunId = 4, @Stok = @S OUTPUT;",
          "PRINT @S;",
        ],
      },
    ],
    details: [
      {
        h: "SET NOCOUNT ON",
        p: [
          "Her komuttan sonra gönderilen “(n rows affected)” iletisini kapatır. @@ROWCOUNT çalışmayı sürdürür. Yordamların başına yazılması yaygın bir alışkanlıktır.",
        ],
      },
      {
        h: "RETURN ne işe yarar?",
        p: [
          "Yordamı hemen bitirir ve isteğe bağlı bir tam sayı döndürür. Bu sayı genellikle durum kodudur (0 başarı). Veri döndürmek için SELECT ya da OUTPUT kullan.",
        ],
      },
      {
        h: "Güvenlik",
        p: [
          "Parametreler değer olarak işlenir; SQL metnine karışmaz. Yordamın içinde metin birleştirip EXEC(@sql) yazarsan bu korumayı kaybedersin. Kullanıcıya tablo yerine yalnız yordamı çalıştırma izni verebilirsin.",
        ],
      },
      {
        h: "sp_ öneki",
        p: [
          "Kendi yordamlarına sp_ ile başlayan ad verme. SQL Server bu adı önce sistem yordamları arasında arar; adın çakışabilir.",
        ],
      },
    ],
    realWorld: [
      "Kasa uygulaması yalnız SatisKaydet yordamını çalıştırır; tablolara doğrudan yazamaz.",
      "Gece işi, tarih parametresiyle aynı rapor yordamını çalıştırır.",
    ],
    mistakes: [
      [
        "OUTPUT sözcüğünü çağrıda unutmak",
        "Tanımda yazıldığı için yeterli sanılır.",
        "Hata almazsın, ama değişken değişmeden kalır. EXEC satırına da OUTPUT yaz.",
      ],
      [
        "Adsız parametrelerin sırasını karıştırmak",
        "İki int parametre birbirine benzer.",
        "EXEC UrunSay @KategoriId = 1, @AltFiyat = 10; biçimini kullan.",
      ],
    ],
    kolay: [
      bHucre(
        "Yordam ne döndürür?",
        "Parametreleri sorgudaki yerlerine koy.",
        (r) => {
          const k = pick(r, [1, 2, 3]);
          const f = pick(r, [10, 20, 30, 50, 60]);
          return {
            q: ham(
              [
                ...YORDAM(0),
                `EXEC UrunSay @KategoriId = ${k}, @AltFiyat = ${f};`,
              ],
              { Adet: katUrun(k, f).length },
              [
                `${k} numaralı kategoride fiyatı en az ${f} olan ürünler sayılır.`,
              ],
            ),
            tablolar: [Urun],
          };
        },
      ),
      bBosluk("Yordamı çağır", "EXEC, ad ve parametreler.", (r) => {
        const k = pick(r, [1, 2, 3]);
        const f = pick(r, [10, 20, 60]);
        const p = `EXEC UrunSay @KategoriId = ${k}, @AltFiyat = ${f}`;
        return {
          q: ham([...YORDAM(0), `${p};`], { Adet: katUrun(k, f).length }),
          bosluk: [
            [
              p,
              `EXECUTE UrunSay @KategoriId = ${k}, @AltFiyat = ${f}`,
              `EXEC UrunSay ${k}, ${f}`,
              `EXEC dbo.UrunSay @KategoriId = ${k}, @AltFiyat = ${f}`,
              `EXEC UrunSay @AltFiyat = ${f}, @KategoriId = ${k}`,
            ],
          ],
          istek: `UrunSay yordamını kategori ${k} ve en düşük fiyat ${f} için çağır.`,
          neden: "Yordam EXEC ile çağrılır; parametreler virgülle ayrılır.",
          tuzak: [
            [
              0,
              [`EXEC UrunSay(${k}, ${f})`],
              "Yordam çağrısında parantez kullanılmaz.",
            ],
            [
              0,
              [`EXEC UrunSay ${f}, ${k}`],
              "Adsız parametreler tanımdaki sırayla verilir.",
            ],
            [
              0,
              [`SELECT UrunSay(${k}, ${f})`],
              "SELECT ile fonksiyon çağrılır; yordam EXEC ister.",
            ],
          ],
          tablolar: [Urun],
        };
      }),
      siniflaSor(
        "Yordamın parçaları",
        "Her parçanın görevi nedir?",
        "Giriş mi, çıkış mı, gövde mi?",
        () => ({
          siniflar: ["Giriş değeri", "Çıkış değeri", "Çağrı", "İleti ayarı"],
          durumlar: [
            ["@KategoriId int", "Giriş değeri", "Çağıran verir."],
            ["@Stok int OUTPUT", "Çıkış değeri", "Yordam doldurur."],
            ["EXEC UrunSay @KategoriId = 1;", "Çağrı", "Yordamı çalıştırır."],
            [
              "SET NOCOUNT ON;",
              "İleti ayarı",
              "Satır sayısı iletisini kapatır.",
            ],
            [
              "@AltFiyat decimal(10,2) = 0",
              "Giriş değeri",
              "Verilmezse 0 kullanılır.",
            ],
            [
              "@Hata nvarchar(200) OUTPUT",
              "Çıkış değeri",
              "Çağırana metin döndürür.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bHucre(
        "Varsayılan parametre",
        "Verilmeyen parametre tanımdaki değeri alır.",
        (r) => {
          const ilk = pick(r, [5, 12, 20, 50]);
          const k = pick(r, [1, 2, 3]);
          const f = pick(r, [null, null, 0, 40]);
          return {
            q: ham(
              [
                ...YORDAM(ilk),
                f === null
                  ? `EXEC UrunSay @KategoriId = ${k};`
                  : `EXEC UrunSay @KategoriId = ${k}, @AltFiyat = ${f};`,
              ],
              { Adet: katUrun(k, f ?? ilk).length },
              [
                f === null
                  ? `@AltFiyat verilmediği için ${ilk} kullanılır.`
                  : `Verilen ${f} değeri varsayılanın yerine geçer.`,
              ],
            ),
            tablolar: [Urun],
            tuzak: [
              [
                katUrun(k, f === null ? 0 : ilk).length,
                f === null
                  ? "@AltFiyat boş kalmaz; varsayılanı alır."
                  : "Değer verildiği için varsayılan kullanılmaz.",
              ],
            ],
          };
        },
      ),
      bHucre(
        "OUTPUT unutulursa",
        "Değer ancak çağrıda da OUTPUT yazılırsa geri gelir.",
        (r) => {
          const id = pick(r, [1, 3, 4, 5, 7, 8]);
          const ilk = int(r, 100, 200);
          const c = pick(r, [true, false]);
          const s = Urun.satirlar.find((x) => x[0] === id)?.[4] as number;
          return {
            q: ham(
              [
                "CREATE PROCEDURE StokOku",
                "    @UrunId int,",
                "    @Stok int OUTPUT",
                "AS",
                "BEGIN",
                "    SELECT @Stok = Stok FROM Urun WHERE UrunId = @UrunId;",
                "END;",
                "GO",
                `DECLARE @S int = ${ilk};`,
                `EXEC StokOku @UrunId = ${id}, @Stok = @S${c ? " OUTPUT" : ""};`,
                "SELECT @S AS Sonuc;",
              ],
              { Sonuc: c ? s : ilk },
              [
                c
                  ? `Yordam ${s} değerini @S değişkenine yazar.`
                  : `Çağrıda OUTPUT yok; @S ${ilk} olarak kalır.`,
              ],
            ),
            tablolar: [Urun],
            tuzak: [[c ? ilk : s, "EXEC satırında OUTPUT yazıyor mu?"]],
          };
        },
      ),
      bHavuz(
        "Çağrı neden hata verdi?",
        "Parametre adını, sayısını ve yazımı denetle.",
        [
          {
            soru: "EXEC UrunSay; hata verdi. Neden?",
            kod: YORDAM(0),
            dogru: "@KategoriId verilmedi ve varsayılanı yok.",
            yanlis: {
              "@AltFiyat verilmedi.": "Onun varsayılanı 0’dır.",
              "EXEC parantez ister.": "İstemez.",
            },
            neden: "Varsayılanı olmayan parametre zorunludur.",
          },
          {
            soru: "SELECT * FROM UrunSay; neden çalışmaz?",
            kod: YORDAM(0),
            dogru: "Yordam tablo gibi FROM’da kullanılamaz.",
            yanlis: {
              "SELECT * yasaktır.": "Yasak değildir; FROM’da yordam bulunamaz.",
              "Yordamda SELECT yoktur.": "Vardır; ama sonucu EXEC ile alınır.",
            },
            neden:
              "FROM’da kullanılacak parametreli yapı, tablo döndüren fonksiyondur.",
          },
          {
            soru: "Yordam değiştirilmek isteniyor. CREATE PROCEDURE “zaten var” hatası verdi. Ne yazılır?",
            dogru: "CREATE OR ALTER PROCEDURE",
            yanlis: {
              "UPDATE PROCEDURE": "Böyle bir komut yok.",
              "INSERT PROCEDURE": "Böyle bir komut yok.",
            },
            neden:
              "Yoksa oluşturur, varsa izinleri koruyarak tanımı değiştirir (SQL Server 2016 SP1 ve sonrası).",
          },
        ],
      ),
    ],
    zor: [
      bIleti(
        "Yordamın içinde karar",
        "RETURN’den sonraki satırlar çalışmaz.",
        (r) => {
          const id = int(r, 1, 8);
          const n = pick(r, [5, 15, 20, 38]);
          const s = Urun.satirlar.find((x) => x[0] === id)?.[4] as number;
          const cikti = s < n ? ["Yetersiz", `${s}`] : ["Satıldı", `${s - n}`];
          return {
            tablolar: [Urun],
            b: {
              sql: [
                "CREATE PROCEDURE Sat",
                "    @UrunId int,",
                "    @Adet int",
                "AS",
                "BEGIN",
                "    SET NOCOUNT ON;",
                "    UPDATE Urun",
                "    SET Stok = Stok - @Adet",
                "    WHERE UrunId = @UrunId AND Stok >= @Adet;",
                "    IF @@ROWCOUNT = 0",
                "    BEGIN",
                "        PRINT N'Yetersiz';",
                "        RETURN;",
                "    END;",
                "    PRINT N'Satıldı';",
                "END;",
                "GO",
                `EXEC Sat @UrunId = ${id}, @Adet = ${n};`,
                "DECLARE @S int;",
                `SELECT @S = Stok FROM Urun WHERE UrunId = ${id};`,
                "PRINT @S;",
              ],
              sonuc: null,
              iletiler: cikti,
              adimlar: [
                {
                  asama: "UPDATE",
                  satir: [],
                  not: `Stok ${s}, istenen ${n}: ${s < n ? "satır uymaz; Yetersiz yazılır ve RETURN yordamı bitirir" : `stok ${s - n} olur, Satıldı yazılır`}.`,
                  tablolar: [],
                },
              ],
            },
          };
        },
      ),
      bHucre(
        "Art arda çağrı",
        "Her EXEC tabloyu bir öncekinin bıraktığı yerden değiştirir.",
        (r) => {
          const id = pick(r, [1, 3, 4, 8]);
          const l = Array.from({ length: 3 }, () => int(r, 5, 25));
          let s = Urun.satirlar.find((x) => x[0] === id)?.[4] as number;
          const ilk = s;
          const not = l.map((n) => {
            if (s >= n) {
              s -= n;
              return `${n} satıldı, ${s} kaldı.`;
            }
            return `${n} için stok yetmedi, ${s} kaldı.`;
          });
          return {
            q: ham(
              [
                "CREATE PROCEDURE Sat",
                "    @UrunId int,",
                "    @Adet int",
                "AS",
                "BEGIN",
                "    SET NOCOUNT ON;",
                "    UPDATE Urun",
                "    SET Stok = Stok - @Adet",
                "    WHERE UrunId = @UrunId AND Stok >= @Adet;",
                "END;",
                "GO",
                ...l.map((n) => `EXEC Sat @UrunId = ${id}, @Adet = ${n};`),
                `SELECT Stok FROM Urun WHERE UrunId = ${id};`,
              ],
              { Stok: s },
              not,
            ),
            tablolar: [Urun],
            tuzak: [
              [
                ilk - l.reduce((a, x) => a + x, 0),
                "Stok yetmeyince satır güncellenmez.",
              ],
            ],
          };
        },
      ),
      bHavuz(
        "Güvenli yordam",
        "Gelen değeri, izinleri ve saklanan planı ayrı ayrı düşün.",
        [
          {
            soru: "Hangi yazım SQL enjeksiyonuna açıktır?",
            dogru:
              "EXEC(N'SELECT * FROM Uye WHERE AdSoyad = ''' + @Ad + N'''');",
            yanlis: {
              "SELECT * FROM Uye WHERE AdSoyad = @Ad;":
                "Değer parametre olarak kalır.",
              "EXEC sp_executesql N'SELECT * FROM Uye WHERE AdSoyad = @p', N'@p nvarchar(60)', @p = @Ad;":
                "Dinamik SQL parametreyle çalışır.",
            },
            neden:
              "Metin birleştirince kullanıcının yazdığı tırnak, komutun parçası olabilir.",
          },
          {
            soru: "Uygulama hesabına yalnız yordamı çalıştırma izni verildi. Yararı nedir?",
            dogru: "Uygulama tabloları kural dışı değiştiremez.",
            yanlis: {
              "Yordam daha hızlı çalışır.": "İzin hızı değiştirmez.",
              "Parametre denetimi gereksiz olur.":
                "Yordam yine kendi denetimini yapmalıdır.",
            },
            neden:
              "Aynı sahibin nesnelerinde yordam, tablo izni olmadan da tablolara erişebilir (sahiplik zinciri).",
          },
          {
            soru: "Aynı yordam küçük kategoride hızlı, büyük kategoride çok yavaş. Olası neden nedir?",
            dogru:
              "İlk çağrının değerine göre seçilen plan yeniden kullanılıyor.",
            yanlis: {
              "EXEC her çağrıda yavaşlar.": "Böyle bir kural yok.",
              "Parametreler saklanıp birikir.":
                "Her çağrının parametreleri ayrıdır.",
            },
            neden:
              "Buna parametre koklama (parameter sniffing) denir. Önce planı ve istatistikleri incele.",
          },
        ],
      ),
    ],
    sources: [
      ms(
        "t-sql/statements/create-procedure-transact-sql",
        "CREATE PROCEDURE",
        "Parametreler, OUTPUT ve öneriler",
      ),
      ms(
        "t-sql/language-elements/execute-transact-sql",
        "EXECUTE",
        "Çağırma biçimleri",
      ),
    ],
  }),
  ders({
    mod: "T12",
    ad: "kullanici-tanimli-fonksiyon",
    why: "KDV’li fiyat hesabı on sorguda ayrı ayrı yazılıysa oran değişince birini unutabilirsin. Fonksiyon hesabı bir kez tanımlar; SELECT içinde sütun gibi kullanırsın.",
    use: "Tekrarlanan hesaplar ve parametreli, tablo döndüren sorgular.",
    terms: [
      ["Skaler fonksiyon", "scalar function", "Tek değer döndüren fonksiyon."],
      [
        "Tablo döndüren fonksiyon",
        "table-valued function, TVF",
        "FROM’da kullanılabilen, satırlar döndüren fonksiyon.",
      ],
      [
        "Yan etki",
        "side effect",
        "Değer döndürmenin yanında veritabanını değiştirmek.",
      ],
    ],
    intro: [
      {
        h: "Tek değer döndür",
        p: [
          "RETURNS dönüş türünü, RETURN dönen değeri belirtir. Çağırırken şema adını da yazmalısın: dbo.KdvliFiyat.",
        ],
        kod: [
          ...KDV(20),
          "SELECT Ad, dbo.KdvliFiyat(Fiyat) AS Kdvli",
          "FROM Urun;",
        ],
      },
      {
        h: "Satırlar döndür",
        p: [
          "Tablo döndüren fonksiyon parametreli bir görünüme benzer. RETURNS TABLE yazılır ve tek bir SELECT döner.",
        ],
        kod: [
          "CREATE FUNCTION dbo.KategoriUrunleri (@KategoriId int)",
          "RETURNS TABLE",
          "AS",
          "RETURN (",
          "    SELECT UrunId, Ad",
          "    FROM Urun",
          "    WHERE KategoriId = @KategoriId",
          ");",
          "GO",
          "SELECT Ad",
          "FROM dbo.KategoriUrunleri(1);",
        ],
      },
    ],
    details: [
      {
        h: "Fonksiyon mu, yordam mı?",
        p: [
          "SELECT içinde kullanacaksan fonksiyon, veri değiştireceksen yordam yaz.",
        ],
        tablo: {
          head: ["Özellik", "Fonksiyon", "Saklı yordam"],
          rows: [
            ["SELECT içinde kullanma", "Evet", "Hayır"],
            ["Tablodaki veriyi değiştirme", "Hayır", "Evet"],
            ["TRY…CATCH", "Hayır", "Evet"],
            ["Çağırma", "SELECT dbo.F(…)", "EXEC P …"],
          ],
        },
      },
      {
        h: "Başarım",
        p: [
          "Skaler fonksiyon, eski sürümlerde her satır için ayrı ayrı çalışır ve büyük tablolarda yavaştır. SQL Server 2019 ve sonrası, uygun olanları sorgunun içine açabilir. Basit hesabı doğrudan sorguya yazmak ya da tek SELECT’li tablo fonksiyonu kullanmak çoğu zaman daha hızlıdır.",
        ],
      },
      {
        h: "Her yol RETURN’e çıkmalı",
        p: [
          "Skaler fonksiyonun son komutu RETURN olmalıdır. NULL gelebilecek parametreyi ayrıca düşün: NULL * 1.20 yine NULL’dur.",
        ],
        kod: HARF(60, 45),
      },
    ],
    realWorld: [
      "Muhasebe, vergi hesabını tek fonksiyonda tutar; oran değişince bir yer düzeltilir.",
      "Rapor ekranı, müşterinin siparişlerini tablo döndüren fonksiyondan okur.",
    ],
    mistakes: [
      [
        "SELECT KdvliFiyat(Fiyat) yazmak",
        "LEN gibi hazır fonksiyonlar şemasız çağrılır.",
        "Kendi skaler fonksiyonunu dbo. önekiyle çağır.",
      ],
      [
        "WHERE dbo.F(Tarih) = 2026 yazmak",
        "Okunaklı görünür.",
        "Fonksiyon her satırda çalışır, dizin kullanılamaz. Sütunu yalın bırakıp aralık yaz (T13).",
      ],
    ],
    kolay: [
      bHucre(
        "Fonksiyonun değeri",
        "Parametreyi RETURN’deki hesaba koy.",
        (r) => {
          const n = pick(r, [1, 10, 20]);
          const u = pick(r, Urun.satirlar);
          return {
            q: ham(
              [
                ...KDV(n),
                "SELECT dbo.KdvliFiyat(Fiyat) AS Kdvli",
                "FROM Urun",
                `WHERE UrunId = ${u[0]};`,
              ],
              { Kdvli: kurus(Number(u[3]) * (1 + n / 100)) },
              [
                `${u[3]} × ${(1 + n / 100).toFixed(2)}, iki basamağa yuvarlanır.`,
              ],
            ),
            tablolar: [Urun],
            tuzak: [[Number(u[3]), "Vergiyi eklemeyi unuttun."]],
          };
        },
      ),
      siniflaSor(
        "Fonksiyon mu, yordam mı?",
        "Her iş için uygun yapıyı seç.",
        "Veri değişecek mi, SELECT içinde kullanılacak mı?",
        () => ({
          siniflar: ["Fonksiyon", "Saklı yordam"],
          durumlar: [
            [
              "Her satırda KDV’li fiyatı göstermek",
              "Fonksiyon",
              "SELECT içinde kullanılır.",
            ],
            ["Satışı kaydedip stoğu düşürmek", "Saklı yordam", "Veri değişir."],
            [
              "Doğum tarihinden yaş hesaplamak",
              "Fonksiyon",
              "Tek değer döndürür.",
            ],
            ["Eski kayıtları silmek", "Saklı yordam", "Veri değişir."],
            [
              "Kategorinin ürünlerini FROM’da kullanmak",
              "Fonksiyon",
              "Tablo döndüren fonksiyon yazılır.",
            ],
            [
              "Hatayı TRY…CATCH ile yakalayıp günlüğe yazmak",
              "Saklı yordam",
              "Fonksiyonda TRY…CATCH kullanılamaz.",
            ],
          ],
        }),
      ),
      bBosluk("Dönüş satırını yaz", "RETURN hesabı döndürür.", (r) => {
        const [ad, p, tur, ifd, istek, f] = pick(r, [
          [
            "Iki",
            "Sayi",
            "int",
            "@Sayi * 2",
            "@Sayi değerinin iki katını döndür",
            (x: number) => x * 2,
          ],
          [
            "Kare",
            "Sayi",
            "int",
            "@Sayi * @Sayi",
            "@Sayi değerinin karesini (kendisiyle çarpımını) döndür",
            (x: number) => x * x,
          ],
          [
            "Artir",
            "Sayi",
            "int",
            "@Sayi + 1",
            "@Sayi değerinin bir fazlasını döndür",
            (x: number) => x + 1,
          ],
        ] as [string, string, string, string, string, (x: number) => number][]);
        const n = int(r, 2, 12);
        const b = `RETURN ${ifd}`;
        const ters = ifd.split(" ").reverse().join(" ");
        return {
          q: ham(
            [
              `CREATE FUNCTION dbo.${ad} (@${p} ${tur})`,
              `RETURNS ${tur}`,
              "AS",
              "BEGIN",
              `    ${b};`,
              "END;",
              "GO",
              `SELECT dbo.${ad}(${n}) AS Sonuc;`,
            ],
            { Sonuc: f(n) },
          ),
          bosluk: [
            [b, ...(ters === ifd ? [] : [`RETURN ${ters}`]), `RETURN (${ifd})`],
          ],
          istek: `${istek}.`,
          neden: "RETURN fonksiyonu bitirir ve değeri çağırana verir.",
          tuzak: [
            [
              0,
              [`RETURNS ${ifd}`],
              "RETURNS dönüş türünü belirtir; değer RETURN ile döner.",
            ],
            [
              0,
              [`SELECT ${ifd}`],
              "Fonksiyon sonucu SELECT ile değil RETURN ile döndürür.",
            ],
          ],
        };
      }),
    ],
    orta: [
      bSec(
        "Hangi metin döner?",
        "İlk çalışan RETURN fonksiyonu bitirir.",
        (r) => {
          const [a, b] = [pick(r, [60, 70, 80]), pick(r, [40, 45, 50])];
          const n = pick(r, [null, a, a - 1, b, b - 1, 100]);
          const d =
            n === null
              ? "Girmedi"
              : n >= a
                ? "Geçti"
                : n >= b
                  ? "Bütünleme"
                  : "Kaldı";
          return {
            soru: "PRINT ne yazar?",
            kod: [
              ...HARF(a, b),
              `PRINT dbo.Durum(${n === null ? "NULL" : n});`,
            ],
            dogru: d,
            yanlis: Object.fromEntries(
              ["Girmedi", "Geçti", "Bütünleme", "Kaldı"]
                .filter((x) => x !== d)
                .map((x) => [
                  x,
                  "Koşulları yukarıdan aşağı dene; ilk doğru olanda dur.",
                ]),
            ),
            neden:
              n === null
                ? "İlk koşul NULL değeri yakalar."
                : `${n} değeri sınırlarla (${a} ve ${b}) karşılaştırılır; >= sınırı içerir.`,
            denetim: { iletiler: [d] },
          };
        },
      ),
      bHucre("Koşulda fonksiyon", "Fonksiyonu her satır için hesapla.", (r) => {
        const n = pick(r, [10, 20]);
        const s = pick(r, [15, 25, 40, 60, 75]);
        const c = Urun.satirlar.filter(
          (x) => kurus(Number(x[3]) * (1 + n / 100)) > s,
        ).length;
        return {
          q: ham(
            [
              ...KDV(n),
              "SELECT COUNT(*) AS Adet",
              "FROM Urun",
              `WHERE dbo.KdvliFiyat(Fiyat) > ${s};`,
            ],
            { Adet: c },
            ["KDV’li fiyatı her satır için hesapla ve sınırla karşılaştır."],
          ),
          tablolar: [Urun],
          tuzak: [
            [
              Urun.satirlar.filter((x) => Number(x[3]) > s).length,
              "Koşul KDV’siz fiyata değil, fonksiyonun sonucuna bakıyor.",
            ],
          ],
        };
      }),
      bHavuz(
        "Fonksiyon neden kabul edilmedi?",
        "Fonksiyonun sınırlarını düşün.",
        [
          {
            soru: "Neden oluşturulamaz?",
            kod: [
              "CREATE FUNCTION dbo.StokDus (@UrunId int)",
              "RETURNS int",
              "AS",
              "BEGIN",
              "    UPDATE Urun SET Stok = Stok - 1 WHERE UrunId = @UrunId;",
              "    RETURN 1;",
              "END;",
            ],
            tablolar: [Urun],
            dogru: "Fonksiyon tablodaki veriyi değiştiremez.",
            yanlis: {
              "Fonksiyon int parametre alamaz.": "Alabilir.",
              "RETURN sayı döndüremez.": "Döndürebilir.",
            },
            neden: "Veri değiştiren iş için saklı yordam yazılır.",
          },
          {
            soru: "SELECT KdvliFiyat(10); “is not a recognized built-in function name” hatası verdi. Neden?",
            dogru: "Şema adı yazılmadı: dbo.KdvliFiyat(10)",
            yanlis: {
              "Fonksiyon yalnız tablo sütunuyla çalışır.":
                "Sabit değerle de çalışır.",
              "SELECT yerine EXEC gerekir.":
                "Skaler fonksiyon SELECT içinde kullanılır.",
            },
            neden: "Şemasız ad, hazır fonksiyonlar arasında aranır.",
          },
          {
            soru: "Fonksiyonda RETURNS ile RETURN arasındaki fark nedir?",
            dogru: "RETURNS türü bildirir, RETURN değeri döndürür.",
            yanlis: {
              "İkisi aynıdır; biri çoğuldur.": "Görevleri farklıdır.",
              "RETURN türü, RETURNS değeri belirtir.": "Tam tersidir.",
            },
            neden: "RETURNS başlıkta, RETURN gövdede yazılır.",
          },
        ],
      ),
    ],
    zor: [
      bHucre(
        "Tablo döndüren fonksiyon",
        "Fonksiyonun satırlarını yaz, sonra dış sorguyu uygula.",
        (r) => {
          const k = pick(r, [1, 2, 3]);
          const f = pick(r, [10, 30, 50]);
          const l = katUrun(k).filter((x) => Number(x[3]) > f);
          return {
            q: ham(
              [
                "CREATE FUNCTION dbo.KategoriUrunleri (@KategoriId int)",
                "RETURNS TABLE",
                "AS",
                "RETURN (",
                "    SELECT UrunId, Ad, Fiyat",
                "    FROM Urun",
                "    WHERE KategoriId = @KategoriId",
                ");",
                "GO",
                "SELECT COUNT(*) AS Adet",
                `FROM dbo.KategoriUrunleri(${k})`,
                `WHERE Fiyat > ${f};`,
              ],
              { Adet: l.length },
              [
                `Fonksiyon ${katUrun(k).length} satır döndürür; ${l.length} tanesi dış koşula uyar.`,
              ],
              true,
            ),
            tablolar: [Urun],
          };
        },
      ),
      bHucre(
        "NULL ile çağırmak",
        "NULL içeren hesap NULL’dur; SUM ve COUNT onu saymaz.",
        (r) => {
          const b = pick(r, [0.5, 1]);
          const koru = pick(r, [true, false]);
          const l = Ogrenci.satirlar.map((x) =>
            x[6] === null || x[6] === undefined
              ? koru
                ? 0
                : null
              : Math.min(4, kurus(Number(x[6]) + b)),
          );
          const f = pick(r, ["COUNT", "MIN", "MAX"]);
          const d = l.filter((x): x is number => x !== null);
          return {
            q: ham(
              [
                "CREATE FUNCTION dbo.EkPuan (@Ortalama decimal(3,2))",
                "RETURNS decimal(4,2)",
                "AS",
                "BEGIN",
                ...(koru
                  ? ["    IF @Ortalama IS NULL", "        RETURN 0;"]
                  : []),
                `    IF @Ortalama + ${b.toFixed(2)} > 4`,
                "        RETURN 4;",
                `    RETURN @Ortalama + ${b.toFixed(2)};`,
                "END;",
                "GO",
                `SELECT ${f}(dbo.EkPuan(Ortalama)) AS Sonuc`,
                "FROM Ogrenci;",
              ],
              {
                Sonuc:
                  f === "COUNT"
                    ? d.length
                    : f === "MIN"
                      ? Math.min(...d)
                      : Math.max(...d),
              },
              [
                koru
                  ? "Ortalaması NULL olanlar 0 döndürür ve hesaba girer."
                  : "NULL olan ortalamalar NULL döndürür; toplama fonksiyonu onları atlar.",
              ],
            ),
            tablolar: [Ogrenci],
          };
        },
      ),
      bHavuz("Yavaş fonksiyon", "Fonksiyon kaç kez çalışıyor?", [
        {
          soru: "WHERE dbo.Yil(Tarih) = 2026 bir milyon satırda yavaş. Neden?",
          dogru:
            "Her satırın tarihi fonksiyondan geçiyor ve dizinde arama yapılamıyor.",
          yanlis: {
            "Fonksiyon tabloyu kilitliyor.":
              "Asıl sorun satır satır hesap ve dizinin kullanılamamasıdır.",
            "2026 sayısı metne çevriliyor.":
              "Fonksiyon sayı döndürüyorsa çevrim yok.",
          },
          neden: "Tarih >= '2026-01-01' AND Tarih < '2027-01-01' yaz.",
        },
        {
          soru: "Parametre alan, tek SELECT’lik bir rapor FROM’da kullanılacak. En uygun yapı nedir?",
          dogru: "RETURNS TABLE ile tek SELECT’li tablo fonksiyonu",
          yanlis: {
            "Skaler fonksiyon": "Tek değer döndürür.",
            Görünüm: "Parametre alamaz.",
          },
          neden:
            "SQL Server bu fonksiyonun sorgusunu dış sorguyla birlikte en iyileştirir.",
        },
        {
          soru: "Fonksiyon, müşterinin toplam siparişini tablodan okuyor ve 10 bin satırlık listede kullanılıyor. Ne denersin?",
          dogru: "Hesabı GROUP BY’lı bir alt sorgu ya da JOIN olarak yazmayı",
          yanlis: {
            "Fonksiyonu iki kez çağırmayı": "İş ikiye katlanır.",
            "Listeyi ORDER BY ile sıralamayı": "Çağrı sayısı değişmez.",
          },
          neden: "Toplam bir kez, bütün müşteriler için birlikte hesaplanır.",
        },
      ]),
    ],
    sources: [
      ms(
        "t-sql/statements/create-function-transact-sql",
        "CREATE FUNCTION",
        "Skaler ve tablo döndüren fonksiyonlar",
      ),
      ms(
        "relational-databases/user-defined-functions/scalar-udf-inlining",
        "Scalar UDF inlining",
        "SQL Server 2019 davranışı",
      ),
    ],
  }),
  ders({
    mod: "T12",
    ad: "tetikleyici",
    why: "Fiyatı kim, ne zaman değiştirdi? Her uygulamanın günlük yazmasına güvenmek yerine tablo kendisi kayıt tutabilir. Tetikleyici, bir değişiklik olunca kendiliğinden çalışan betiktir.",
    use: "Değişiklik günlüğü ve başka biçimde yazılamayan kurallar.",
    terms: [
      [
        "Tetikleyici",
        "trigger",
        "Tabloda ekleme, güncelleme ya da silme olunca kendiliğinden çalışan betik.",
      ],
      [
        "inserted ve deleted",
        "inserted, deleted",
        "Komutun yeni ve eski satırlarını taşıyan sözde tablolar.",
      ],
      [
        "AFTER",
        "AFTER trigger",
        "Değişiklik yapıldıktan sonra, aynı işlem içinde çalışan tetikleyici.",
      ],
    ],
    intro: [
      {
        h: "Komut başına bir kez",
        p: [
          "Tetikleyici satır başına değil, komut başına bir kez çalışır. Üç satır değişirse inserted ve deleted içinde üçer satır bulunur. Bu yüzden sorguyu tek satır varmış gibi yazma.",
        ],
        kod: TETIK.slice(0, -1),
      },
      {
        h: "Aynı işlemin parçası",
        p: [
          "Tetikleyici hata verirse ya da ROLLBACK çalıştırırsa, onu başlatan komut da geri alınır.",
        ],
      },
    ],
    details: [
      {
        h: "Hangi sözde tablo dolu?",
        p: [
          "INSERT’te yalnız inserted, DELETE’te yalnız deleted, UPDATE’te ikisi de doludur.",
        ],
        tablo: {
          head: ["Komut", "inserted", "deleted"],
          rows: [
            ["INSERT", "Yeni satırlar", "Boş"],
            ["DELETE", "Boş", "Silinen satırlar"],
            ["UPDATE", "Yeni hâl", "Eski hâl"],
          ],
        },
      },
      {
        h: "Önce kısıtı düşün",
        p: [
          "Stok eksi olamaz gibi kurallar için CHECK daha basit ve hızlıdır. Tetikleyici, başka tabloya bakan ya da günlük tutan işlere kalsın.",
        ],
      },
      {
        h: "Gizli çalışır",
        p: [
          "Tetikleyici çağıran kodda görünmez. Yavaş ya da beklenmeyen bir değişiklikte tablodaki tetikleyicileri de incele. Kısa tut; içinde e-posta göndermek gibi bekleten işler yapma.",
        ],
      },
      {
        h: "INSTEAD OF",
        p: [
          "Bu tür tetikleyici, komutun yerine çalışır. Genellikle birden çok tablodan oluşan görünümleri güncellenebilir yapmak için kullanılır.",
        ],
      },
    ],
    realWorld: [
      "Maaş değişiklikleri, eski ve yeni değerleriyle ayrı bir günlük tablosuna yazılır.",
      "Denetim gereken sistemlerde kimin ne zaman değiştirdiği tetikleyiciyle saklanır.",
    ],
    mistakes: [
      [
        "SELECT @Id = UrunId FROM inserted yazmak",
        "Her komutun tek satır değiştirdiği varsayılır.",
        "Çok satırlı UPDATE’te yalnız biri işlenir. inserted’ı tablo gibi kullan: INSERT … SELECT … FROM inserted.",
      ],
      [
        "Her kuralı tetikleyiciyle yazmak",
        "Her şeyi yapabildiği için çekicidir.",
        "Önce CHECK, UNIQUE, FOREIGN KEY ve DEFAULT’a bak.",
      ],
    ],
    kolay: [
      siniflaSor(
        "Hangi tablo dolu?",
        "Her komutta hangi sözde tablo satır içerir?",
        "Eski hâl deleted, yeni hâl inserted.",
        () => ({
          siniflar: ["Yalnız inserted", "Yalnız deleted", "İkisi de"],
          durumlar: [
            ["INSERT INTO Urun …", "Yalnız inserted", "Eski hâl yoktur."],
            ["DELETE FROM Urun …", "Yalnız deleted", "Yeni hâl yoktur."],
            [
              "UPDATE Urun SET Fiyat = …",
              "İkisi de",
              "Eski ve yeni hâl vardır.",
            ],
            [
              "INSERT INTO Urun … SELECT …",
              "Yalnız inserted",
              "Ekleme komutudur.",
            ],
            [
              "UPDATE Urun SET Stok = 0",
              "İkisi de",
              "Güncellenen her satırın iki hâli vardır.",
            ],
          ],
        }),
      ),
      siniflaSor(
        "Kısıt mı, tetikleyici mi?",
        "Her kural için en basit aracı seç.",
        "Tek satıra bakmak yetiyorsa kısıt yeter.",
        () => ({
          siniflar: ["Kısıt", "Tetikleyici"],
          durumlar: [
            ["Stok eksi olamaz", "Kısıt", "CHECK yeter."],
            [
              "Fiyatın eski değeri günlüğe yazılsın",
              "Tetikleyici",
              "Başka tabloya kayıt düşülür.",
            ],
            ["E-posta yinelenemez", "Kısıt", "UNIQUE yeter."],
            ["Kategori var olmalı", "Kısıt", "FOREIGN KEY yeter."],
            [
              "Silinen sipariş arşiv tablosuna kopyalansın",
              "Tetikleyici",
              "Silinen satırlar deleted içindedir.",
            ],
            ["Durum yazılmazsa “Yeni” olsun", "Kısıt", "DEFAULT yeter."],
          ],
        }),
      ),
      bHucre(
        "Günlüğe kaç satır yazılır?",
        "Her değişen satır inserted ve deleted içinde bir kez bulunur.",
        (r) => {
          const k = pick(r, [1, 2, 3, null]);
          const l = k === null ? Urun.satirlar : katUrun(k);
          return {
            q: ham(
              [
                ...GUNLUK,
                ...TETIK,
                "UPDATE Urun",
                `SET Fiyat = Fiyat + ${int(r, 1, 9)}${k === null ? ";" : ""}`,
                ...(k === null ? [] : [`WHERE KategoriId = ${k};`]),
                "SELECT COUNT(*) AS Kayit",
                "FROM FiyatGunlugu;",
              ],
              { Kayit: l.length },
              [
                `${l.length} ürünün fiyatı değişir; tetikleyici bir kez çalışır ve ${l.length} satır yazar.`,
              ],
              true,
            ),
            tablolar: [Urun],
            tuzak: [
              [
                1,
                "Tetikleyici bir kez çalışır, ama inserted bütün değişen satırları içerir.",
              ],
            ],
          };
        },
      ),
    ],
    orta: [
      bHucre(
        "Fiyat değişmezse",
        "Günlüğe yalnız eski ve yeni fiyatı farklı satırlar yazılır.",
        (r) => {
          const f = pick(r, Urun.satirlar)[3] as number;
          const k = pick(r, [1, 2, 3]);
          const c = katUrun(k).filter((x) => x[3] !== f).length;
          return {
            q: ham(
              [
                ...GUNLUK,
                ...TETIK,
                "UPDATE Urun",
                `SET Fiyat = ${f.toFixed(2)}`,
                `WHERE KategoriId = ${k};`,
                "SELECT COUNT(*) AS Kayit",
                "FROM FiyatGunlugu;",
              ],
              { Kayit: c },
              [
                `${katUrun(k).length} satır güncellenir; fiyatı gerçekten değişen ${c} satır yazılır.`,
              ],
              true,
            ),
            tablolar: [Urun],
            tuzak: [
              [
                katUrun(k).length,
                "d.Fiyat <> i.Fiyat koşulu, fiyatı aynı kalan satırı eler.",
              ],
            ],
          };
        },
      ),
      bBosluk(
        "Satırları arşivle",
        "Silinen satırlar deleted, eklenen satırlar inserted içindedir.",
        (r) => {
          const [olay, t, istek] = pick(r, [
            [
              "DELETE",
              "deleted",
              "Silinen hareketlerin numarasını arşive yaz.",
            ],
            [
              "INSERT",
              "inserted",
              "Yeni eklenen hareketlerin numarasını arşive yaz.",
            ],
          ] as [string, string, string][]);
          const kom =
            olay === "DELETE"
              ? [
                  "DELETE FROM StokHareketi",
                  `WHERE HareketId = ${int(r, 1, 7)};`,
                ]
              : [
                  "INSERT INTO StokHareketi (UrunId, Tarih, Miktar)",
                  `VALUES (${int(r, 1, 8)}, '2026-12-20', 5);`,
                ];
          return {
            q: ham(
              [
                "CREATE TABLE HareketArsivi (HareketId int NOT NULL);",
                "GO",
                "CREATE TRIGGER trg_Hareket ON StokHareketi",
                `AFTER ${olay}`,
                "AS",
                "BEGIN",
                "    INSERT INTO HareketArsivi (HareketId)",
                "    SELECT HareketId",
                `    FROM ${t};`,
                "END;",
                "GO",
                ...kom,
                "SELECT COUNT(*) AS Kayit FROM HareketArsivi;",
              ],
              { Kayit: 1 },
              [],
              true,
            ),
            bosluk: [[`FROM ${t}`]],
            istek,
            neden: `AFTER ${olay} tetikleyicisinde satırlar ${t} içindedir.`,
            tuzak: [
              [
                0,
                [`FROM ${t === "deleted" ? "inserted" : "deleted"}`],
                `${olay} sırasında bu tablo boştur.`,
              ],
              [
                0,
                ["FROM StokHareketi"],
                "Bu, yalnız etkilenen değil tablodaki bütün satırları okur.",
              ],
            ],
            tablolar: [StokHareketi],
          };
        },
      ),
      bHavuz(
        "Tetikleyicinin davranışı",
        "Komut, işlem ve satır sayısını düşün.",
        [
          {
            soru: "UPDATE hiçbir satır etkilemedi. AFTER UPDATE tetikleyicisi çalışır mı?",
            dogru: "Evet; inserted ve deleted boş olarak çalışır.",
            yanlis: {
              "Hayır; satır yoksa çalışmaz.":
                "Komut tamamlanınca satır sayısından bağımsız çalışır.",
              "Hata verir.": "Boş küme hata değildir.",
            },
            neden:
              "Bu yüzden tetikleyicinin başında satır olup olmadığı denetlenebilir.",
          },
          {
            soru: "Tetikleyici ROLLBACK TRANSACTION çalıştırdı. Onu başlatan UPDATE ne olur?",
            dogru: "Geri alınır.",
            yanlis: {
              "Kalıcı olur; yalnız günlük silinir.": "İkisi aynı işlemdedir.",
              "Yarısı kalır.": "Bölünmezlik buna izin vermez.",
            },
            neden: "AFTER tetikleyicisi, komutun işlemi içinde çalışır.",
          },
          {
            soru: "TRUNCATE TABLE, AFTER DELETE tetikleyicisini çalıştırır mı?",
            dogru: "Hayır",
            yanlis: {
              "Evet; satırlar silinir.": "TRUNCATE satırları tek tek silmez.",
              "Evet, ama deleted boş olur.": "Tetikleyici hiç başlamaz.",
            },
            neden: "Denetim günlüğü gereken tabloda DELETE kullan.",
          },
        ],
      ),
    ],
    zor: [
      bHucre(
        "Tek satır varsayımı",
        "Değişken yalnız bir değer taşır; inserted bütün satırları taşır.",
        (r) => {
          const k = pick(r, [1, 2, 3]);
          const n = katUrun(k).length;
          const dogru = pick(r, [true, false]);
          const g = dogru
            ? [
                "    INSERT INTO Gunluk (UrunId)",
                "    SELECT UrunId",
                "    FROM inserted;",
              ]
            : [
                "    DECLARE @Id int;",
                "    SELECT @Id = UrunId FROM inserted;",
                "    INSERT INTO Gunluk (UrunId) VALUES (@Id);",
              ];
          return {
            q: ham(
              [
                "CREATE TABLE Gunluk (UrunId int NOT NULL);",
                "GO",
                "CREATE TRIGGER trg_Urun ON Urun",
                "AFTER UPDATE",
                "AS",
                "BEGIN",
                ...g,
                "END;",
                "GO",
                "UPDATE Urun",
                "SET Stok = Stok + 1",
                `WHERE KategoriId = ${k};`,
                "SELECT COUNT(*) AS Kayit FROM Gunluk;",
              ],
              { Kayit: dogru ? n : 1 },
              [
                dogru
                  ? `inserted içindeki ${n} satırın hepsi yazılır.`
                  : `inserted ${n} satır içerir, ama @Id yalnız birini taşır.`,
              ],
              true,
            ),
            tablolar: [Urun],
            tuzak: [
              [
                dogru ? 1 : n,
                "Tetikleyici inserted’ı küme olarak mı, tek değişkenle mi kullanıyor?",
              ],
            ],
          };
        },
      ),
      bSirala(
        "Olay sırası",
        "Günlük tutan AFTER UPDATE tetikleyicisinde olaylar hangi sırayla olur?",
        "Kısıtlar AFTER tetikleyicisinden önce denetlenir.",
        (r) =>
          pick(r, [
            [
              "UPDATE komutu başlar",
              "Kısıtlar denetlenir",
              "AFTER tetikleyicisi çalışır",
              "İşlem onaylanır",
            ],
            [
              "UPDATE satırları değiştirir",
              "inserted ve deleted tetikleyicide okunur",
              "Günlük satırları yazılır",
              "İşlem onaylanır",
            ],
          ]),
      ),
      bHavuz("Beklenmeyen etki", "Tabloda görünmeden çalışan ne olabilir?", [
        {
          soru: "Tek satırlık UPDATE 8 saniye sürüyor; planı basit. İlk nereye bakarsın?",
          dogru: "Tabloda uzun iş yapan bir tetikleyici olup olmadığına",
          yanlis: {
            "Sütunun adına": "Ad süreyi etkilemez.",
            "SELECT listesine": "Komut UPDATE; SELECT yok.",
          },
          neden: "sys.triggers görünümü tetikleyicileri listeler.",
        },
        {
          soru: "Günlük tetikleyicisi, günlük tablosu silindiği için hata veriyor. Fiyat güncellenebilir mi?",
          dogru: "Hayır; hata UPDATE’i de geri alır.",
          yanlis: {
            "Evet; tetikleyici ayrı çalışır.": "Aynı işlemdedir.",
            "Evet; ama günlük boş kalır.":
              "Hata komutun tamamını geri aldırır.",
          },
          neden:
            "Tetikleyicinin bağlı olduğu nesneler de canlı sistemin parçasıdır.",
        },
        {
          soru: "SCOPE_IDENTITY() yerine @@IDENTITY kullanan uygulama, tetikleyici eklenince yanlış numara almaya başladı. Neden?",
          dogru:
            "@@IDENTITY, tetikleyicinin günlük tablosuna eklediği satırın numarasını verir.",
          yanlis: {
            "Tetikleyici ana tablonun numarasını değiştirir.": "Değiştirmez.",
            "IDENTITY tetikleyiciyle birlikte çalışmaz.": "Çalışır.",
          },
          neden:
            "SCOPE_IDENTITY() yalnız kendi kapsamındaki son numarayı döndürür.",
        },
      ]),
    ],
    sources: [
      ms(
        "t-sql/statements/create-trigger-transact-sql",
        "CREATE TRIGGER",
        "AFTER, INSTEAD OF ve sınırlar",
      ),
      ms(
        "relational-databases/triggers/use-the-inserted-and-deleted-tables",
        "Use the inserted and deleted tables",
        "Sözde tablolar",
      ),
    ],
  }),
];
export const LESSONS = listele(LISTE);
