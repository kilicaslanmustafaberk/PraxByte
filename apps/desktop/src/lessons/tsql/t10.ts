/** T10: tablo tasarımı, kısıtlar, ilişkiler ve normalleştirme. */
import { int, type LessonContent, pick } from "../types.ts";
import { bBosluk, bHavuz, bHucre, bSec, bSirala } from "./betikSor.ts";
import { ham, type Kisit, kisitSor } from "./ham.ts";
import { ders, listele } from "./kisa.ts";
import { ms, siniflaSor } from "./ortak.ts";
import {
  Bolum,
  Ders,
  DersKaydi,
  Ogrenci,
  Siparis,
  SiparisDetay,
  Urun,
} from "./veri.ts";

type R = () => number;
/** Tanımı ve kuralları değişen örnek tablo: tohum sınırları, denenen değeri ve yazılmayan sütunu seçer. */
interface Sablon {
  ddl: string[];
  /** [komut, beklenen kısıt hatası, açıklama] */
  dene: [string[], Kisit, string][];
}
const etkinlik = (r: R): Sablon => {
  const n = pick(r, [50, 100, 200]);
  const k = pick(r, [0, 1, n, n + 1, n - 10]);
  return {
    ddl: [
      "CREATE TABLE Etkinlik (",
      "    EtkinlikId int IDENTITY(1,1) PRIMARY KEY,",
      "    Ad nvarchar(50) NOT NULL UNIQUE,",
      `    Kontenjan int NOT NULL CHECK (Kontenjan BETWEEN 1 AND ${n}),`,
      "    Aciklama nvarchar(200) NULL",
      ");",
      "INSERT INTO Etkinlik (Ad, Kontenjan)",
      "VALUES (N'Satranç', 20);",
    ],
    dene: [
      [
        ["INSERT INTO Etkinlik (Ad, Kontenjan)", `VALUES (N'Müzik', ${k});`],
        k < 1 || k > n ? "CHECK" : null,
        `Kontenjan 1 ile ${n} arasında olmalı; ${k} ${k < 1 || k > n ? "aralığın dışında" : "aralığın içinde, sınırlar da dahildir"}.`,
      ],
      [
        [
          "INSERT INTO Etkinlik (Ad, Kontenjan)",
          `VALUES (N'Satranç', ${n - 5});`,
        ],
        "UNIQUE",
        "Satranç adı zaten var ve Ad sütunu UNIQUE.",
      ],
      [
        ["INSERT INTO Etkinlik (Ad)", "VALUES (N'Resim');"],
        "NOT NULL",
        "Kontenjan NOT NULL ve varsayılanı yok.",
      ],
      [
        [
          "INSERT INTO Etkinlik (Ad, Kontenjan, Aciklama)",
          `VALUES (N'Dans', ${n}, NULL);`,
        ],
        null,
        "Aciklama NULL olabilir, Kontenjan sınırdadır.",
      ],
    ],
  };
};
const urunKodu = (r: R): Sablon => {
  const f = pick(r, [-1, 0, 5, 120]);
  return {
    ddl: [
      "CREATE TABLE Malzeme (",
      "    MalzemeId int IDENTITY(1,1) PRIMARY KEY,",
      "    Kod nvarchar(10) NOT NULL UNIQUE,",
      "    Fiyat decimal(10,2) NULL CHECK (Fiyat > 0),",
      "    Stok int NOT NULL DEFAULT 0 CHECK (Stok >= 0)",
      ");",
      "INSERT INTO Malzeme (Kod, Fiyat, Stok)",
      "VALUES (N'M-1', 40.00, 3);",
    ],
    dene: [
      [
        ["INSERT INTO Malzeme (Kod, Fiyat)", `VALUES (N'M-2', ${f}.00);`],
        f > 0 ? null : "CHECK",
        f > 0
          ? "Fiyat 0’dan büyük; Stok yazılmadığı için varsayılan 0 gelir."
          : "Fiyat 0’dan büyük olmalı.",
      ],
      [
        ["INSERT INTO Malzeme (Kod, Fiyat)", "VALUES (N'M-3', NULL);"],
        null,
        "CHECK yalnız yanlış sonucu geri çevirir. NULL > 0 bilinmiyordur ve kabul edilir.",
      ],
      [
        [
          "INSERT INTO Malzeme (Kod, Stok)",
          `VALUES (N'M-1', ${int(r, 1, 9)});`,
        ],
        "UNIQUE",
        "M-1 kodu zaten kullanılmış.",
      ],
      [
        [
          "UPDATE Malzeme",
          `SET Stok = Stok - ${pick(r, [3, 4, 5])}`,
          "WHERE Kod = N'M-1';",
        ],
        null,
        "",
      ],
      [
        ["INSERT INTO Malzeme (Fiyat, Stok)", "VALUES (12.50, 1);"],
        "NOT NULL",
        "Kod NOT NULL ve varsayılanı yok.",
      ],
    ],
  };
};
const oda = (r: R): Sablon => {
  const id = pick(r, [1, 2, 3, 5]);
  return {
    ddl: [
      "CREATE TABLE Kat (",
      "    KatNo int PRIMARY KEY,",
      "    Ad nvarchar(20) NOT NULL",
      ");",
      "CREATE TABLE Oda (",
      "    OdaId int IDENTITY(1,1) PRIMARY KEY,",
      "    KatNo int NULL REFERENCES Kat (KatNo),",
      "    Kapasite int NOT NULL CHECK (Kapasite > 0)",
      ");",
      "INSERT INTO Kat (KatNo, Ad)",
      "VALUES (1, N'Giriş'), (2, N'Birinci kat');",
      "INSERT INTO Oda (KatNo, Kapasite)",
      "VALUES (1, 4);",
    ],
    dene: [
      [
        ["INSERT INTO Oda (KatNo, Kapasite)", `VALUES (${id}, 2);`],
        id > 2 ? "FOREIGN KEY" : null,
        id > 2
          ? `Kat tablosunda ${id} numarası yok.`
          : `Kat tablosunda ${id} numarası var.`,
      ],
      [
        ["INSERT INTO Oda (KatNo, Kapasite)", "VALUES (NULL, 3);"],
        null,
        "KatNo NULL olabilir; NULL için yabancı anahtar denetimi yapılmaz.",
      ],
      [
        ["DELETE FROM Kat", `WHERE KatNo = ${pick(r, [1, 1])};`],
        "FOREIGN KEY",
        "1 numaralı katı gösteren bir oda var.",
      ],
      [
        ["DELETE FROM Kat", "WHERE KatNo = 2;"],
        null,
        "2 numaralı katı gösteren oda yok.",
      ],
      [
        ["INSERT INTO Kat (KatNo, Ad)", "VALUES (2, N'İkinci kat');"],
        "UNIQUE",
        "Birincil anahtar 2 zaten kullanılmış.",
      ],
      [
        [
          "INSERT INTO Oda (KatNo, Kapasite)",
          `VALUES (1, ${pick(r, [0, -2])});`,
        ],
        "CHECK",
        "Kapasite 0’dan büyük olmalı.",
      ],
    ],
  };
};
const kabul = (
  ad: string,
  ipucu: string,
  sab: ((r: R) => Sablon)[],
  suz: (k: Kisit) => boolean = () => true,
) =>
  bSec(ad, ipucu, (r) => {
    const s = pick(r, sab)(r);
    // UPDATE örneğinde sonuç eksiye düşebilir; beklenti komuttan hesaplanır.
    const l = s.dene
      .map(([k, h, n]): [string[], Kisit, string] => {
        const m = /Stok - (\d+)/.exec(k.join(" "));
        return m
          ? [
              k,
              Number(m[1]) > 3 ? "CHECK" : null,
              `Stok 3 iken ${m[1]} düşülünce ${3 - Number(m[1])} olur.`,
            ]
          : [k, h, n];
      })
      .filter(([, h]) => suz(h));
    const [k, h, n] = pick(r, l);
    return {
      soru: "Tablo kurulduktan sonra çalıştırılan son komut kabul edilir mi?",
      kod: [...s.ddl, "-- Denenen komut", ...k],
      neden: n,
      ...kisitSor(h),
    };
  });

/** IDENTITY sayacı: başlangıç, artış ve eklenen satır sayısı. */
const sayac = (r: R, sabit: boolean) => {
  const [b, a] = sabit
    ? [1, 1]
    : (pick(r, [
        [100, 1],
        [10, 10],
        [1000, 5],
        [1, 2],
        [50, 5],
      ]) as [number, number]);
  const n = int(r, 2, 5);
  const son = b + a * (n - 1);
  const adlar = ["Ada", "Baran", "Cansu", "Doruk", "Eylül"].slice(0, n);
  return ham(
    [
      "CREATE TABLE Kayit (",
      `    KayitId int IDENTITY(${b},${a}) PRIMARY KEY,`,
      "    Ad nvarchar(30) NOT NULL",
      ");",
      "INSERT INTO Kayit (Ad)",
      `VALUES ${adlar.map((x) => `(N'${x}')`).join(", ")};`,
      "SELECT MAX(KayitId) AS SonNumara",
      "FROM Kayit;",
    ],
    { SonNumara: son },
    [
      `Sayaç ${b} ile başlar, her satırda ${a} artar: ${adlar.map((_, i) => b + a * i).join(", ")}.`,
    ],
    !sabit,
  );
};
/** DEFAULT ile yazılan değer. */
const varsayilan = (r: R) => {
  const d = pick(r, [0, 1, 5, 10]);
  const v = pick(r, [20, 30, 40]);
  const [deger, son, neden] = pick(r, [
    ["(N'A')", d, `Puan listede yok; varsayılan ${d} yazılır.`],
    [`(N'A', ${v})`, v, "Değer verildiği için varsayılan kullanılmaz."],
    [
      "(N'A', NULL)",
      null,
      "Açıkça yazılan NULL, varsayılanın yerine geçmez; sütun NULL kalır.",
    ],
    ["(N'A', DEFAULT)", d, "DEFAULT sözcüğü varsayılan değeri yazdırır."],
  ] as [string, number | null, string][]);
  const sut = deger.includes(",") ? "(Ad, Puan)" : "(Ad)";
  return {
    d,
    son,
    neden,
    kod: [
      "CREATE TABLE Oyuncu (",
      "    Ad nvarchar(20) NOT NULL,",
      `    Puan int NULL DEFAULT ${d}`,
      ");",
      `INSERT INTO Oyuncu ${sut}`,
      `VALUES ${deger};`,
    ],
  };
};

const LISTE: LessonContent[] = [
  ders({
    mod: "T10",
    ad: "create-table",
    why: "Veriyi saklamadan önce ona yer hazırlarsın. Hangi sütunlar olacak, hangisi boş kalabilir, hangisi satırı tanıtacak? İyi kurulmuş tablo yanlış verinin çoğunu daha girerken durdurur.",
    use: "Yeni bir uygulamanın veri tabanını kurarken ve var olan sisteme yeni bir bölüm eklerken.",
    terms: [
      [
        "Veri tanımlama dili",
        "data definition language, DDL",
        "Tablo gibi yapıları oluşturan, değiştiren ve silen komutlar.",
      ],
      ["Şema", "schema", "Nesneleri gruplayan ad alanı. Varsayılanı dbo’dur."],
      [
        "Kimlik sütunu",
        "IDENTITY",
        "IDENTITY(başlangıç, artış) ile kendiliğinden numaralanan sütun.",
      ],
    ],
    intro: [
      {
        h: "Sütun, tür ve boşluk",
        p: [
          "Her satırda bir sütun tanımlanır: adı, türü ve NULL kabul edip etmediği. PRIMARY KEY sütunu hem benzersiz hem dolu olmak zorundadır.",
        ],
        kod: [
          "CREATE TABLE Etkinlik (",
          "    EtkinlikId int IDENTITY(1,1) PRIMARY KEY,",
          "    Ad nvarchar(50) NOT NULL,",
          "    Tarih date NOT NULL,",
          "    Ucret decimal(8,2) NULL",
          ");",
        ],
      },
      {
        h: "Türü veriye göre seç",
        p: [
          "Tür, sütuna neyin girebileceğini ve ne kadar yer tutacağını belirler. Para için float kullanma; küçük yuvarlama hataları birikir.",
        ],
        tablo: {
          head: ["Veri", "Uygun tür", "Neden?"],
          rows: [
            ["Adet, numara", "int", "Tam sayı"],
            ["Para", "decimal(10,2)", "Ondalığı kesin saklar"],
            ["Türkçe metin", "nvarchar(n)", "Bütün harfleri saklar"],
            ["Yalnız gün", "date", "Saat taşımaz"],
            ["Tarih ve saat", "datetime2", "Geniş aralık, kesin saat"],
            ["Evet/hayır", "bit", "0, 1 ya da NULL"],
          ],
        },
      },
    ],
    details: [
      {
        h: "Tür adından sonraki ekler",
        p: [
          "IDENTITY(1,1), numarayı SQL Server’ın 1’den başlayıp birer artırarak vermesini sağlar. UNIQUE, aynı değerin ikinci kez yazılmasını engeller. DEFAULT, INSERT içinde değer verilmezse kullanılacak değeri belirler. CHECK, parantezdeki koşula uymayan değeri geri çevirir. Kısıtları sonraki derste ayrıntılı göreceksin.",
        ],
        kod: [
          "CREATE TABLE Malzeme (",
          "    MalzemeId int IDENTITY(1,1) PRIMARY KEY,",
          "    Kod nvarchar(10) NOT NULL UNIQUE,",
          "    Stok int NOT NULL DEFAULT 0 CHECK (Stok >= 0)",
          ");",
        ],
      },
      {
        h: "Veritabanını oluşturmak",
        p: [
          "Tablolar bir veritabanının içinde durur. USE, sonraki komutların hangi veritabanında çalışacağını seçer. GO bir T-SQL komutu değildir; SSMS gibi araçlara komutları buraya kadar tek yığın (batch) olarak göndermelerini söyler.",
        ],
        kod: [
          "CREATE DATABASE EtkinlikDeneme;",
          "GO",
          "USE EtkinlikDeneme;",
          "GO",
          "CREATE TABLE dbo.Salon (",
          "    SalonId int IDENTITY(1,1) PRIMARY KEY,",
          "    Ad nvarchar(40) NOT NULL",
          ");",
        ],
      },
      {
        h: "Yabancı anahtar eklemek",
        p: [
          "REFERENCES, sütundaki değerin başka tabloda bulunmasını zorunlu kılar. Gösterilen tablo önce oluşturulmalıdır. Kısıta ad verirsen hata iletisini okumak ve kısıtı sonra değiştirmek kolaylaşır.",
        ],
        kod: [
          "CREATE TABLE Oturum (",
          "    OturumId int IDENTITY(1,1) PRIMARY KEY,",
          "    SalonId int NOT NULL,",
          "    CONSTRAINT FK_Oturum_Salon FOREIGN KEY (SalonId)",
          "        REFERENCES Salon (SalonId)",
          ");",
        ],
      },
      {
        h: "İki sütunlu birincil anahtar",
        p: [
          "Ara tablolarda satırı iki sütun birlikte tanıtabilir: PRIMARY KEY (OgrenciNo, DersId). Böylece aynı öğrenci aynı derse iki kez yazılamaz.",
        ],
      },
    ],
    realWorld: [
      "Etkinlik uygulaması; etkinlik, salon ve bilet tablolarıyla başlar.",
      "Geliştiriciler tablo betiklerini projenin kaynak kodunda saklar; aynı yapı her bilgisayarda yeniden kurulur.",
    ],
    mistakes: [
      [
        "Telefon numarasını int yapmak",
        "Rakamlardan oluştuğu için sayı sanılır.",
        "Baştaki 0 kaybolur ve büyük numaralar sığmaz. nvarchar(20) kullan; hesap yapılmayan rakamlar metindir.",
      ],
      [
        "Bütün metinlere nvarchar(max) vermek",
        "Sınır koymak zahmetli görünür.",
        "Anlamlı bir üst sınır seç. Sınır, hatalı veriyi durdurur ve dizin oluşturmayı kolaylaştırır.",
      ],
    ],
    kolay: [
      siniflaSor(
        "Türünü seç",
        "Her bilgi için en uygun türü seç.",
        "Hesap yapılacak mı, ondalık var mı, saat gerekir mi?",
        () => ({
          siniflar: ["int", "decimal(10,2)", "nvarchar(50)", "date", "bit"],
          durumlar: [
            ["Stoktaki adet", "int", "Tam sayıdır."],
            ["Ürün fiyatı", "decimal(10,2)", "Kuruş kesin saklanmalı."],
            ["Müşterinin adı", "nvarchar(50)", "Türkçe harfli metin."],
            [
              "Telefon numarası",
              "nvarchar(50)",
              "Hesap yapılmaz, baştaki 0 korunur.",
            ],
            ["Doğum günü", "date", "Saat gerekmez."],
            ["Üyelik etkin mi?", "bit", "İki durumludur."],
            ["Posta kodu", "nvarchar(50)", "Baştaki 0 korunmalıdır."],
          ],
        }),
      ),
      bHucre("Sıradaki numara", "İlk satır başlangıç değerini alır.", (r) => ({
        q: sayac(r, pick(r, [true, false])),
      })),
      bBosluk(
        "Sütunu tanımla",
        "Ad, tür, sonra NULL ya da NOT NULL gelir.",
        (r) => {
          const [ad, tur, bosluk, istek, veri] = pick(r, [
            [
              "Ad",
              "nvarchar(50)",
              "NOT NULL",
              "Ad sütunu en çok 50 karakterlik Unicode metin olsun ve boş bırakılamasın.",
              "N'Örnek'",
            ],
            [
              "Fiyat",
              "decimal(8,2)",
              "NOT NULL",
              "Fiyat sütunu toplam 8, ondalık 2 basamaklı kesin sayı olsun ve boş bırakılamasın.",
              "12.50",
            ],
            [
              "Tarih",
              "date",
              "NULL",
              "Tarih sütunu yalnız günü saklasın ve boş bırakılabilsin.",
              "'2026-05-01'",
            ],
            [
              "Adet",
              "int",
              "NOT NULL",
              "Adet sütunu tam sayı olsun ve boş bırakılamasın.",
              "7",
            ],
            [
              "Kod",
              "nvarchar(10)",
              "NOT NULL",
              "Kod sütunu en çok 10 karakterlik Unicode metin olsun ve boş bırakılamasın.",
              "N'A1'",
            ],
          ] as [string, string, string, string, string][]);
          const p = `${ad} ${tur} ${bosluk}`;
          return {
            q: ham(
              [
                "CREATE TABLE Deneme (",
                "    DenemeId int IDENTITY(1,1) PRIMARY KEY,",
                `    ${p}`,
                ");",
                `INSERT INTO Deneme (${ad})`,
                `VALUES (${veri});`,
                "SELECT COUNT(*) AS Satir",
                "FROM Deneme;",
              ],
              { Satir: 1 },
            ),
            bosluk: [[p]],
            istek: `${istek} NULL ya da NOT NULL’u açıkça yaz.`,
            neden: "Tanımın sırası sütun adı, tür ve boşluk kuralıdır.",
            tuzak: [
              [
                0,
                [`${tur} ${ad} ${bosluk}`],
                "T-SQL’de önce sütun adı, sonra tür yazılır.",
              ],
            ],
          };
        },
      ),
    ],
    orta: [
      kabul(
        "Tablo bu satırı kabul eder mi?",
        "Tanımdaki NOT NULL, UNIQUE ve CHECK bölümlerini oku.",
        [etkinlik, oda],
        (k) => k !== "CHECK",
      ),
      bHavuz(
        "Tanımdaki hatayı bul",
        "Virgülleri, tür sınırlarını ve anahtarı denetle.",
        [
          {
            soru: "Komut neden çalışmaz?",
            kod: [
              "CREATE TABLE Bilet (",
              "    BiletId int IDENTITY(1,1) PRIMARY KEY",
              "    Fiyat decimal(8,2) NOT NULL",
              ");",
            ],
            dogru: "İki sütun tanımı arasında virgül yok.",
            yanlis: {
              "decimal için iki sayı yazılamaz.":
                "decimal(8,2) doğru yazımdır.",
              "IDENTITY birincil anahtarla kullanılamaz.":
                "Sık kullanılan bir eşleşmedir.",
            },
            neden:
              "Her sütun tanımı virgülle ayrılır; sonuncudan sonra virgül gerekmez.",
          },
          {
            soru: "Posta kodu 01330 olarak girildi, 1330 göründü. Tanımdaki sorun nedir?",
            kod: [
              "CREATE TABLE Adres (",
              "    AdresId int IDENTITY(1,1) PRIMARY KEY,",
              "    PostaKodu int NOT NULL",
              ");",
            ],
            dogru: "PostaKodu metin olmalıydı; int baştaki 0’ı saklamaz.",
            yanlis: {
              "NOT NULL baştaki 0’ı siler.":
                "NOT NULL yalnız boş değeri engeller.",
              "IDENTITY numarayı değiştirmiş.": "IDENTITY başka sütunda.",
            },
            neden: "Hesap yapılmayan kodlar nvarchar ile saklanır.",
          },
          {
            soru: "nvarchar(3) sütununa N'Ankara' eklemek istenirse ne olur?",
            dogru:
              "SQL Server varsayılan ayarlarla hata verir; satır eklenmez.",
            yanlis: {
              "Ank olarak kısaltılıp eklenir.":
                "INSERT sırasında kendiliğinden kısaltma yapılmaz; CAST ile açıkça istenirse yapılır.",
              "Sütun kendiliğinden genişler.":
                "Uzunluk yalnız ALTER TABLE ile değişir.",
            },
            neden:
              "İleti, metnin kesileceğini söyler (String or binary data would be truncated).",
          },
        ],
      ),
      bSirala(
        "Oluşturma sırası",
        "Tabloları yabancı anahtar hatası almadan hangi sırayla oluşturursun?",
        "Gösterilen tablo önce gelir.",
        (r) =>
          pick(r, [
            ["Salon", "Oturum (Salon’u gösterir)", "Bilet (Oturum’u gösterir)"],
            [
              "Bolum",
              "Ogrenci (Bolum’u gösterir)",
              "DersKaydi (Ogrenci’yi gösterir)",
            ],
            [
              "Marka",
              "Model (Marka’yı gösterir)",
              "Arac (Model’i gösterir)",
              "Kiralama (Arac’ı gösterir)",
            ],
            ["Ulke", "Sehir (Ulke’yi gösterir)", "Adres (Sehir’i gösterir)"],
          ]),
      ),
    ],
    zor: [
      bBosluk(
        "Yabancı anahtarı yaz",
        "REFERENCES gösterilen tablo ve sütunu adlandırır.",
        (r) => {
          const [ana, pk, cocuk] = pick(r, [
            ["Salon", "SalonId", "Oturum"],
            ["Marka", "MarkaId", "Arac"],
            ["Takim", "TakimId", "Sporcu"],
            ["Ulke", "UlkeId", "Sehir"],
          ]) as [string, string, string];
          const p = `FOREIGN KEY (${pk}) REFERENCES ${ana} (${pk})`;
          return {
            q: ham(
              [
                `CREATE TABLE ${ana} (`,
                `    ${pk} int PRIMARY KEY`,
                ");",
                `CREATE TABLE ${cocuk} (`,
                `    ${cocuk}Id int IDENTITY(1,1) PRIMARY KEY,`,
                `    ${pk} int NOT NULL,`,
                `    ${p}`,
                ");",
                `INSERT INTO ${ana} (${pk})`,
                "VALUES (1);",
                `INSERT INTO ${cocuk} (${pk})`,
                "VALUES (1);",
                "SELECT COUNT(*) AS Satir",
                `FROM ${cocuk};`,
              ],
              { Satir: 1 },
            ),
            bosluk: [[p, `FOREIGN KEY (${pk}) REFERENCES ${ana}(${pk})`]],
            istek: `${cocuk}.${pk} sütunu ${ana} tablosunun ${pk} sütununu göstersin. FOREIGN KEY ile başla.`,
            neden:
              "Parantezde önce bu tablonun sütunu, REFERENCES’tan sonra gösterilen tablo ve sütun yazılır.",
            tuzak: [
              [
                0,
                [`FOREIGN KEY (${pk}) REFERENCES ${cocuk} (${pk})`],
                "Gösterilen tablo, numaranın birincil anahtar olduğu tablodur.",
              ],
            ],
          };
        },
      ),
      kabul("Kuralların hepsini denetle", "Bütün kısıtları sırayla uygula.", [
        etkinlik,
        urunKodu,
        oda,
      ]),
      bHavuz(
        "GO ve USE",
        "Komutlar hangi veritabanına, hangi yığında gidiyor?",
        [
          {
            soru: "GO için hangisi doğrudur?",
            dogru:
              "Aracın komutları yığınlara ayırmasını sağlar; SQL Server’a gönderilmez.",
            yanlis: {
              "Önceki komutları kalıcı olarak onaylar.":
                "Onaylama COMMIT’in işidir.",
              "Veritabanını değiştirir.": "Bu USE’un işidir.",
            },
            neden:
              "Bu yüzden kendi uygulamandan SQL gönderirken GO yazarsan hata alırsın.",
          },
          {
            soru: "Tablo oluşturuldu, ama beklenen veritabanında görünmüyor. En olası neden nedir?",
            dogru: "Komut başka bir veritabanı seçiliyken çalıştırıldı.",
            yanlis: {
              "CREATE TABLE’dan sonra SELECT gerekir.":
                "Tablo komut bitince oluşur.",
              "Boş tablolar listelenmez.": "Boş tablo da listelenir.",
            },
            neden:
              "USE ile veritabanını seç ya da adını yaz: EtkinlikDeneme.dbo.Salon.",
          },
          {
            soru: "GO’dan önce tanımlanan @Sayi değişkeni sonra neden bulunamaz?",
            kod: ["DECLARE @Sayi int = 5;", "GO", "SELECT @Sayi AS Sayi;"],
            dogru: "Değişken yalnız tanımlandığı yığında yaşar.",
            yanlis: {
              "Değişkenler tabloda saklanmalıdır.":
                "Yerel değişken bellekte durur.",
              "SELECT değişken okuyamaz.": "Aynı yığında okuyabilir.",
            },
            neden: "GO yeni yığın başlatır.",
          },
        ],
      ),
    ],
    sources: [
      ms(
        "t-sql/statements/create-table-transact-sql",
        "CREATE TABLE",
        "Sütun tanımı ve kısıtlar",
      ),
      ms(
        "t-sql/statements/create-database-transact-sql",
        "CREATE DATABASE",
        "Temel yazım",
      ),
      ms(
        "t-sql/data-types/data-types-transact-sql",
        "Data types",
        "Tür seçimi",
      ),
    ],
  }),
  ders({
    mod: "T10",
    ad: "check-unique-ve-default",
    why: "Uygulamadaki bir hata eksi stok ya da aynı e-postayla iki üye yazabilir. Kural tablonun içinde olursa, hangi program yazarsa yazsın hatalı veri giremez.",
    use: "Fiyat sınırları, benzersiz e-posta ve başlangıç değerleri.",
    terms: [
      ["Denetim kısıtı", "CHECK", "Satırın sağlaması gereken koşul."],
      [
        "Benzersizlik kısıtı",
        "UNIQUE",
        "Aynı değerin iki satırda bulunmasını engeller.",
      ],
      ["Varsayılan değer", "DEFAULT", "Değer verilmediğinde yazılacak değer."],
    ],
    intro: [
      {
        h: "Kuralı tabloya yaz",
        p: [
          "Kod yinelenemez, fiyat sıfırdan büyük olmalıdır. Stok yazılmazsa 0 kabul edilir.",
        ],
        kod: [
          "CREATE TABLE Malzeme (",
          "    MalzemeId int IDENTITY(1,1) PRIMARY KEY,",
          "    Kod nvarchar(10) NOT NULL UNIQUE,",
          "    Fiyat decimal(10,2) NULL CHECK (Fiyat > 0),",
          "    Stok int NOT NULL DEFAULT 0 CHECK (Stok >= 0)",
          ");",
        ],
      },
      {
        h: "Kural bozulursa",
        p: [
          "Komut hata verir ve o komutun hiçbir satırı yazılmaz. Kısıta ad verirsen iletide o adı görürsün: CONSTRAINT CK_Malzeme_Fiyat CHECK (Fiyat > 0).",
        ],
      },
    ],
    details: [
      {
        h: "CHECK ve NULL",
        p: [
          "CHECK yalnız sonucu yanlış olan satırı geri çevirir. NULL > 0 bilinmiyor olduğundan kabul edilir. Boş değeri de engellemek için NOT NULL ekle.",
        ],
      },
      {
        h: "UNIQUE ve NULL",
        p: [
          "SQL Server’da UNIQUE sütun yalnız bir tane NULL kabul eder. Birçok başka veritabanı birden çok NULL’a izin verir. Birden çok boş e-posta gerekiyorsa süzgeçli benzersiz dizin kullanılır.",
        ],
        kod: [
          "CREATE UNIQUE INDEX UX_Uye_Eposta",
          "ON Uye (Eposta)",
          "WHERE Eposta IS NOT NULL;",
        ],
      },
      {
        h: "DEFAULT ne zaman kullanılır?",
        p: [
          "Sütun listede yoksa ya da DEFAULT sözcüğü yazılırsa. Açıkça NULL yazarsan varsayılan devreye girmez.",
        ],
      },
      {
        h: "Birden çok sütuna bakan kural",
        p: [
          "Bitişin başlangıçtan önce olmaması gibi kurallar tablo düzeyinde yazılır: CONSTRAINT CK_Izin_Tarih CHECK (Bitis >= Baslangic).",
        ],
      },
    ],
    realWorld: [
      "Rezervasyon tablosu, çıkış gününün girişten önce yazılmasını CHECK ile engeller.",
      "Üyelikte aynı e-posta ikinci kez kaydedilemez.",
    ],
    mistakes: [
      [
        "CHECK (Fiyat > 0) boş fiyatı da engeller sanmak",
        "Kural bütün değerlere uygulanır diye düşünülür.",
        "NULL kabul edilir. NOT NULL ekle.",
      ],
      [
        "Kuralı yalnız uygulamada denetlemek",
        "Form zaten doğruluyor.",
        "İçe aktarma ve elle çalıştırılan komutlar formdan geçmez. Kısıtı tabloya da koy.",
      ],
    ],
    kolay: [
      siniflaSor(
        "Hangi kısıt?",
        "Her kural için kısıtı seç.",
        "Yinelenme mi, koşul mu, boşluk mu, başlangıç değeri mi?",
        () => ({
          siniflar: ["CHECK", "UNIQUE", "DEFAULT", "NOT NULL"],
          durumlar: [
            ["Aynı plaka iki kez girilemez", "UNIQUE", "Yinelenme engellenir."],
            ["Yaş 18’den küçük olamaz", "CHECK", "Koşul sınanır."],
            [
              "Durum yazılmazsa “Yeni” olsun",
              "DEFAULT",
              "Verilmeyen değer doldurulur.",
            ],
            ["Soyadı boş bırakılamaz", "NOT NULL", "Boş değer engellenir."],
            ["İndirim 0 ile 100 arasında olmalı", "CHECK", "Aralık koşuludur."],
            [
              "Üyelik tarihi yazılmazsa bugün olsun",
              "DEFAULT",
              "DEFAULT GETDATE() gibi bir ifade kullanılır.",
            ],
            [
              "Her öğrenci numarası tek kişiye ait",
              "UNIQUE",
              "Yinelenme engellenir.",
            ],
          ],
        }),
      ),
      bSec(
        "Hangi değer yazılır?",
        "Sütun listede var mı, NULL açıkça yazılmış mı?",
        (r) => {
          const v = varsayilan(r);
          const s = (x: number | null) => (x === null ? "NULL" : `${x}`);
          const d = s(v.son);
          const aday = [
            ...new Set([s(v.d), "NULL", "20", "30", "40", "0"]),
          ].filter((x) => x !== d);
          return {
            soru: "Eklenen satırda Puan ne olur?",
            kod: v.kod,
            dogru: d,
            yanlis: Object.fromEntries(
              aday
                .slice(0, 3)
                .map((x) => [
                  x,
                  "Değer verilmiş mi, NULL açıkça yazılmış mı, yoksa sütun hiç anılmamış mı?",
                ]),
            ),
            neden: v.neden,
            denetim: v.kod.join(" ").includes("DEFAULT)")
              ? { yalnizSunucu: true }
              : { tablolar: { Oyuncu: [["A", v.son]] } },
          };
        },
      ),
      kabul(
        "Kural izin verir mi?",
        "Değeri CHECK koşuluna koy.",
        [urunKodu, etkinlik],
        (k) => k === null || k === "CHECK",
      ),
    ],
    orta: [
      bBosluk("Kısıtı yaz", "Koşul parantez içine alınır.", (r) => {
        const [sut, p, istek, veri, tuzak] = pick(r, [
          [
            "Yas int NOT NULL",
            "CHECK (Yas >= 18)",
            "Yas 18 ya da daha büyük olsun.",
            "20",
            "CHECK Yas >= 18",
          ],
          [
            "Indirim int NOT NULL",
            "CHECK (Indirim BETWEEN 0 AND 100)",
            "Indirim 0 ile 100 arasında olsun (sınırlar dahil; BETWEEN kullan).",
            "50",
            "CHECK (0 <= Indirim <= 100)",
          ],
          [
            "Plaka nvarchar(12) NOT NULL",
            "UNIQUE",
            "Aynı plaka ikinci kez girilemesin.",
            "N'06 AB 12'",
            "DISTINCT",
          ],
          [
            "Durum nvarchar(10) NOT NULL",
            "DEFAULT N'Yeni'",
            "Durum yazılmazsa N'Yeni' olsun.",
            "N'Eski'",
            "DEFAULT = N'Yeni'",
          ],
          [
            "Fiyat decimal(8,2) NOT NULL",
            "CHECK (Fiyat > 0)",
            "Fiyat 0’dan büyük olsun.",
            "5.00",
            "CHECK (Fiyat >= 0)",
          ],
        ] as [string, string, string, string, string][]);
        const ad = sut.split(" ")[0];
        return {
          q: ham(
            [
              "CREATE TABLE Deneme (",
              "    DenemeId int IDENTITY(1,1) PRIMARY KEY,",
              `    ${sut} ${p}`,
              ");",
              `INSERT INTO Deneme (${ad})`,
              `VALUES (${veri});`,
              "SELECT COUNT(*) AS Satir",
              "FROM Deneme;",
            ],
            { Satir: 1 },
          ),
          bosluk: [
            p.startsWith("CHECK (Indirim")
              ? [p, "CHECK (Indirim >= 0 AND Indirim <= 100)"]
              : [p],
          ],
          istek,
          neden: "Kısıt, sütun tanımının sonuna eklenir.",
          tuzak: [[0, [tuzak], "Yazımı ya da sınırı kuralla karşılaştır."]],
        };
      }),
      kabul(
        "Hangi kural engeller?",
        "Yinelenen değer, boş değer ve koşulları ayrı ayrı denetle.",
        [urunKodu, etkinlik],
      ),
      bHucre(
        "Kaç satır girer?",
        "Her INSERT ayrı komuttur; hatalı olan eklenmez, diğerleri kalır.",
        (r) => {
          const n = pick(r, [10, 20, 30]);
          const d = [
            int(r, 1, n),
            n + int(r, 1, 5),
            pick(r, [n, 0, -1]),
            int(r, 1, n),
          ];
          const gecer = d.filter((x) => x >= 1 && x <= n).length;
          return {
            q: ham(
              [
                "CREATE TABLE Olcum (",
                `    Deger int NULL CHECK (Deger BETWEEN 1 AND ${n})`,
                ");",
                ...d.map((x) => `INSERT INTO Olcum (Deger) VALUES (${x});`),
                "INSERT INTO Olcum (Deger) VALUES (NULL);",
                "SELECT COUNT(*) AS Satir",
                "FROM Olcum;",
              ],
              { Satir: gecer + 1 },
              [
                `Aralığa uyan ${gecer} değer ve NULL kabul edilir. CHECK, bilinmiyor sonucunu geri çevirmez.`,
              ],
            ),
            soru: "Her INSERT ayrı çalışır; hata veren komuttan sonra betik sürer. Sonuçta kaç satır olur?",
            tuzak: [[gecer, "NULL değer CHECK koşulundan geçer."]],
          };
        },
      ),
    ],
    zor: [
      bHavuz("Kısıt neden yetmedi?", "NULL ve birden çok sütunu düşün.", [
        {
          soru: "CHECK (Fiyat > 0) varken fiyatı boş ürün eklendi. Neden?",
          dogru: "NULL > 0 bilinmiyordur; CHECK yalnız yanlış sonucu engeller.",
          yanlis: {
            "CHECK yalnız UPDATE’te çalışır.": "INSERT’te de çalışır.",
            "NULL 0’dan büyük sayılır.":
              "NULL hiçbir değerden büyük ya da küçük değildir.",
          },
          neden: "Sütuna NOT NULL eklenmelidir.",
        },
        {
          soru: "UNIQUE Eposta sütununda birinci boş e-posta kabul edildi, ikincisi hata verdi. Neden?",
          dogru: "SQL Server UNIQUE kısıtında yalnız bir NULL’a izin verir.",
          yanlis: {
            "NULL hiçbir UNIQUE sütuna yazılamaz.": "İlki kabul edildi.",
            "İki NULL eşit olduğu için WHERE’de de eşleşir.":
              "WHERE’de NULL = NULL bilinmiyordur; UNIQUE farklı davranır.",
          },
          neden:
            "WHERE Eposta IS NOT NULL süzgeçli benzersiz dizin bu kuralı yalnız dolu değerlere uygular.",
        },
        {
          soru: "Çıkış tarihinin girişten önce olmaması isteniyor. Kural nereye yazılır?",
          dogru: "Tablo düzeyinde: CHECK (Cikis >= Giris)",
          yanlis: {
            "Giris sütununa DEFAULT olarak": "DEFAULT koşul denetlemez.",
            "Cikis sütununa UNIQUE olarak": "UNIQUE sırayı denetlemez.",
          },
          neden:
            "Kural iki sütuna bakar; sütun listesinden sonra ayrı bir satır olarak yazılır.",
        },
      ]),
      bSec(
        "İki sütunlu kural",
        "Tarihleri karşılaştır, NULL’a dikkat et.",
        (r) => {
          const g = int(r, 5, 20);
          const c = pick(r, [g - 2, g, g + 3, null]);
          const t = (x: number | null) =>
            x === null ? "NULL" : `'2026-06-${String(x).padStart(2, "0")}'`;
          return {
            soru: "Son komut kabul edilir mi?",
            kod: [
              "CREATE TABLE Konaklama (",
              "    KonaklamaId int IDENTITY(1,1) PRIMARY KEY,",
              "    Giris date NOT NULL,",
              "    Cikis date NULL,",
              "    CONSTRAINT CK_Konaklama_Tarih CHECK (Cikis >= Giris)",
              ");",
              "INSERT INTO Konaklama (Giris, Cikis)",
              `VALUES (${t(g)}, ${t(c)});`,
            ],
            neden:
              c === null
                ? "NULL ile karşılaştırma bilinmiyordur; CHECK geri çevirmez."
                : c < g
                  ? "Çıkış girişten önce."
                  : "Çıkış girişle aynı gün ya da sonra.",
            ...kisitSor(c !== null && c < g ? "CHECK" : null),
          };
        },
      ),
      bHucre(
        "Güncellemede kısıt",
        "UPDATE bir satırda kuralı bozarsa komutun tamamı geri çevrilir.",
        (r) => {
          const s = [int(r, 1, 4), int(r, 5, 9), int(r, 10, 15)];
          const d = pick(r, [1, 3, 5]);
          const olur = Math.min(...s) >= d;
          const top = s.reduce((a, x) => a + x, 0);
          return {
            q: ham(
              [
                "CREATE TABLE Raf (",
                "    RafId int IDENTITY(1,1) PRIMARY KEY,",
                "    Adet int NOT NULL CHECK (Adet >= 0)",
                ");",
                "INSERT INTO Raf (Adet)",
                `VALUES (${s.join("), (")});`,
                "UPDATE Raf",
                `SET Adet = Adet - ${d};`,
                "SELECT SUM(Adet) AS Toplam",
                "FROM Raf;",
              ],
              { Toplam: olur ? top - 3 * d : top },
              [
                olur
                  ? "Hiçbir raf eksiye düşmüyor; üç satır da değişir."
                  : "En az bir raf eksiye düşeceği için UPDATE hata verir ve hiçbir satır değişmez.",
              ],
            ),
            tuzak: [
              [
                top - 3 * d,
                "Bir satır CHECK kuralını bozuyor; UPDATE’in tamamı geri çevrilir.",
              ],
            ],
          };
        },
      ),
    ],
    sources: [
      ms(
        "relational-databases/tables/unique-constraints-and-check-constraints",
        "Unique constraints and check constraints",
        "NULL davranışı",
      ),
      ms(
        "relational-databases/tables/specify-default-values-for-columns",
        "Specify default values for columns",
        "DEFAULT",
      ),
    ],
  }),
  ders({
    mod: "T10",
    ad: "alter-table-ve-drop",
    why: "Uygulama büyüdükçe tablo da değişir: telefon sütunu eklenir, bir alan genişletilir, eski bir tablo kaldırılır. Bunu içindeki veriyi kaybetmeden yapman gerekir.",
    use: "Yeni sürüme geçerken veritabanını güncelleme.",
    terms: [
      [
        "Tabloyu değiştirme",
        "ALTER TABLE",
        "Var olan tablonun sütun ya da kısıtlarını değiştiren komut.",
      ],
      [
        "Kaldırma",
        "DROP",
        "Tablo, sütun ya da kısıtı tanımıyla birlikte siler.",
      ],
      [
        "Şema geçişi",
        "migration",
        "Veritabanı yapısını sürümler arasında değiştiren betik.",
      ],
    ],
    intro: [
      {
        h: "Sütun ekle",
        p: [
          "Var olan satırlar yeni sütunda NULL alır. Dolu tabloya NOT NULL sütun ekleyeceksen DEFAULT da vermelisin.",
        ],
        kod: [
          "ALTER TABLE Uye",
          "ADD Telefon nvarchar(20) NULL;",
          "",
          "ALTER TABLE Uye",
          "ADD Aktif bit NOT NULL DEFAULT 1;",
        ],
      },
      {
        h: "DELETE, TRUNCATE ve DROP",
        p: [
          "DELETE satır siler. TRUNCATE bütün satırları kaldırır. DROP TABLE tabloyu tanımıyla birlikte yok eder; sonraki SELECT tabloyu bulamaz.",
        ],
        tablo: {
          head: ["Komut", "Satırlar", "Tablo tanımı"],
          rows: [
            ["DELETE", "Koşula uyanlar gider", "Kalır"],
            ["TRUNCATE TABLE", "Hepsi gider", "Kalır"],
            ["DROP TABLE", "Hepsi gider", "Gider"],
          ],
        },
      },
    ],
    details: [
      {
        h: "Sütunun türünü değiştirmek",
        p: [
          "ALTER COLUMN türü ve boşluk kuralını yeniden tanımlar. NULL ya da NOT NULL’u açıkça yaz. Var olan veri yeni türe sığmıyorsa komut hata verir.",
        ],
        kod: [
          "ALTER TABLE Uye",
          "ALTER COLUMN AdSoyad nvarchar(100) NOT NULL;",
        ],
      },
      {
        h: "Kısıt eklemek ve kaldırmak",
        p: [
          "Var olan satırlardan biri kurala uymuyorsa kısıt eklenemez; önce veriyi düzeltirsin.",
        ],
        kod: [
          "ALTER TABLE Urun",
          "ADD CONSTRAINT CK_Urun_Stok CHECK (Stok >= 0);",
          "",
          "ALTER TABLE Urun",
          "DROP CONSTRAINT CK_Urun_Stok;",
        ],
      },
      {
        h: "Bağlı tabloyu silmek",
        p: [
          "Başka bir tablonun yabancı anahtarı bu tabloyu gösteriyorsa DROP TABLE hata verir. Önce gösteren tablo ya da yabancı anahtar kaldırılır.",
          "DROP TABLE IF EXISTS Deneme; tablo yoksa hata vermeden geçer. Deneme betiklerinde kullanışlıdır.",
        ],
      },
    ],
    realWorld: [
      "Yeni sürümle birlikte gelen geçiş betiği, tabloya sütun ekler ve eski satırları doldurur.",
      "Büyük tabloda tür değişikliği bakım saatinde yapılır; tablo bu sırada kilitlenebilir.",
    ],
    mistakes: [
      [
        "Dolu tabloya varsayılansız NOT NULL sütun eklemek",
        "Yeni satırlarda dolduracağız diye düşünülür.",
        "Eski satırlar kuralı bozar. DEFAULT ver ya da önce NULL ekle, doldur, sonra NOT NULL yap.",
      ],
      [
        "Yanlış veritabanında DROP TABLE çalıştırmak",
        "Aynı adlı tablo deneme ortamında da var.",
        "Önce SELECT DB_NAME(); ile nerede olduğuna bak.",
      ],
    ],
    kolay: [
      siniflaSor(
        "Hangi komut?",
        "Her iş için komutu seç.",
        "Veri mi değişiyor, yapı mı?",
        () => ({
          siniflar: ["ALTER TABLE", "UPDATE", "DELETE", "DROP TABLE"],
          durumlar: [
            [
              "Uye tablosuna Telefon sütunu eklemek",
              "ALTER TABLE",
              "Yapı değişir.",
            ],
            ["Bir üyenin telefonunu yazmak", "UPDATE", "Veri değişir."],
            [
              "Kullanılmayan deneme tablosunu yok etmek",
              "DROP TABLE",
              "Tanım da silinir.",
            ],
            [
              "Süresi dolmuş kayıtları kaldırmak",
              "DELETE",
              "Bazı satırlar silinir.",
            ],
            [
              "Ad sütununu 50’den 100 karaktere çıkarmak",
              "ALTER TABLE",
              "Tür değişir.",
            ],
            [
              "Stok için CHECK kuralı eklemek",
              "ALTER TABLE",
              "Kısıt yapının parçasıdır.",
            ],
          ],
        }),
      ),
      bSec(
        "Eski satırlarda ne yazar?",
        "DEFAULT verilmiş mi, sütun NULL kabul ediyor mu?",
        (r) => {
          const d = pick(r, [0, 1, 5, 10]);
          const [ek, son, neden] = pick(r, [
            [
              "Puan int NULL",
              "NULL",
              "Varsayılan yok; eski satırlar NULL alır.",
            ],
            [
              `Puan int NOT NULL DEFAULT ${d}`,
              `${d}`,
              "NOT NULL sütunda eski satırlar varsayılanla doldurulur.",
            ],
            [
              `Puan int NULL DEFAULT ${d}`,
              "NULL",
              "NULL kabul eden sütunda WITH VALUES yazılmadıkça eski satırlar NULL kalır.",
            ],
          ] as [string, string, string][]);
          const aday = [`${d}`, "NULL", "0", "1"].filter(
            (x, i, l) => x !== son && l.indexOf(x) === i,
          );
          return {
            soru: "Komuttan sonra var olan A satırında Puan nedir?",
            kod: [
              "CREATE TABLE Oyuncu (Ad nvarchar(20) NOT NULL);",
              "INSERT INTO Oyuncu (Ad) VALUES (N'A');",
              "ALTER TABLE Oyuncu",
              `ADD ${ek};`,
            ],
            dogru: son,
            yanlis: Object.fromEntries(
              aday.map((x) => [
                x,
                "NULL / NOT NULL ile DEFAULT’u birlikte değerlendir.",
              ]),
            ),
            neden,
            // SQLite, NULL kabul eden sütunda da varsayılanı eski satırlara yazar; bu kural yalnız SQL Server'da sınanır.
            denetim:
              ek.includes("NULL DEFAULT") && !ek.includes("NOT")
                ? { yalnizSunucu: true }
                : {
                    tablolar: {
                      Oyuncu: [["A", son === "NULL" ? null : Number(son)]],
                    },
                  },
          };
        },
      ),
      bHavuz("DROP’tan sonra", "Tanım kaldı mı, veri kaldı mı?", [
        {
          soru: "DELETE FROM Deneme; çalıştıktan sonra SELECT * FROM Deneme; ne verir?",
          dogru: "Sütun başlıkları görünen boş bir sonuç",
          yanlis: {
            "Tablo bulunamadı hatası": "Tablo duruyor, yalnız satırları gitti.",
            "Eski satırlar": "Komut kendiliğinden onaylandı.",
          },
          neden: "DELETE tanımı silmez.",
        },
        {
          soru: "DROP TABLE Deneme; çalıştıktan sonra SELECT * FROM Deneme; ne verir?",
          dogru: "Tablo bulunamadı hatası (Invalid object name)",
          yanlis: {
            "Boş bir sonuç":
              "Tanım da silindiği için sütun başlıkları bile yok.",
            NULL: "Tablo olmadan sonuç oluşmaz.",
          },
          neden: "DROP TABLE hem veriyi hem tanımı kaldırır.",
        },
        {
          soru: "DROP TABLE IF EXISTS Deneme; tablo yokken ne yapar?",
          dogru: "Hata vermeden geçer.",
          yanlis: {
            "Boş bir Deneme tablosu oluşturur.": "Yalnız varsa siler.",
            "Bütün tabloları siler.": "Yalnız adı yazılan tabloya bakar.",
          },
          neden: "Betiği yeniden çalıştırılabilir yapar.",
        },
      ]),
    ],
    orta: [
      bBosluk(
        "ALTER’ı tamamla",
        "Yeni sütun için ADD, var olan için ALTER COLUMN.",
        (r) => {
          const [bas, p, istek, tuzak, son] = pick(r, [
            [
              "ALTER TABLE Arac",
              "ADD Renk nvarchar(20) NULL",
              "Araca, boş bırakılabilen, en çok 20 karakterlik Unicode Renk sütunu ekle. NULL’u açıkça yaz.",
              "ADD COLUMN Renk nvarchar(20) NULL",
              "Renk",
            ],
            [
              "ALTER TABLE Arac",
              "ADD Kapi int NOT NULL DEFAULT 4",
              "Araca boş bırakılamayan int Kapi sütunu ekle; varsayılanı 4 olsun. Önce NOT NULL, sonra DEFAULT yaz.",
              "ADD Kapi int NOT NULL",
              "Kapi",
            ],
            [
              "ALTER TABLE Arac",
              "ADD Km int NULL",
              "Araca, boş bırakılabilen int Km sütunu ekle. NULL’u açıkça yaz.",
              "ADD COLUMN Km int NULL",
              "Km",
            ],
            [
              "ALTER TABLE Arac",
              "ADD MuayeneTarihi date NULL",
              "Araca, boş bırakılabilen MuayeneTarihi (yalnız gün) sütunu ekle. NULL’u açıkça yaz.",
              "INSERT MuayeneTarihi date NULL",
              "MuayeneTarihi",
            ],
          ] as [string, string, string, string, string][]);
          return {
            q: ham(
              [
                "CREATE TABLE Arac (Plaka nvarchar(12) NOT NULL PRIMARY KEY);",
                "INSERT INTO Arac (Plaka) VALUES (N'06 AB 12');",
                bas,
                `${p};`,
                `SELECT COUNT(*) AS Satir, COUNT(${son}) AS Dolu`,
                "FROM Arac;",
              ],
              { Satir: 1, Dolu: p.includes("DEFAULT") ? 1 : 0 },
            ),
            bosluk: [[p]],
            istek,
            neden: "SQL Server’da ADD’den sonra COLUMN yazılmaz.",
            tuzak: [
              [
                0,
                [tuzak],
                "Dolu tabloda çalışacak ve SQL Server yazımına uyacak biçimi seç.",
              ],
            ],
          };
        },
      ),
      bHavuz(
        "Değişiklik neden reddedildi?",
        "Var olan satırlar yeni kurala uyuyor mu?",
        [
          {
            soru: "Tabloda 3 satır var. Komut neden hata verir?",
            kod: ["ALTER TABLE Uye", "ADD DogumTarihi date NOT NULL;"],
            dogru: "Var olan satırlar için değer yok; NOT NULL kuralı bozulur.",
            yanlis: {
              "date türü sonradan eklenemez.": "Eklenebilir.",
              "ADD COLUMN yazılmalıydı.": "SQL Server’da COLUMN yazılmaz.",
            },
            neden:
              "DEFAULT ver ya da sütunu NULL ekleyip doldurduktan sonra NOT NULL yap.",
          },
          {
            soru: "CHECK (Stok >= 0) eklenirken hata alındı. Neden?",
            kod: [
              "ALTER TABLE Urun",
              "ADD CONSTRAINT CK_Urun_Stok CHECK (Stok >= 0);",
            ],
            dogru: "Tabloda eksi stoklu en az bir satır var.",
            yanlis: {
              "CHECK yalnız CREATE TABLE’da yazılır.": "Sonradan eklenebilir.",
              "Stok NULL kabul etmiyor.":
                "Bu, CHECK eklenmesine engel değildir.",
            },
            neden: "Önce WHERE Stok < 0 ile hatalı satırları bul ve düzelt.",
          },
          {
            soru: "nvarchar(100) sütun nvarchar(20) yapılırken hata alındı. Neden?",
            dogru: "20 karakterden uzun değerler var.",
            yanlis: {
              "Sütun yalnız genişletilebilir.":
                "Veri sığıyorsa daraltılabilir.",
              "ALTER COLUMN metinlerde çalışmaz.": "Çalışır.",
            },
            neden: "WHERE LEN(Sutun) > 20 ile uzun değerleri bul.",
          },
        ],
      ),
      bSirala(
        "Güvenli geçiş",
        "Aşağıdaki yapı değişikliği hangi sırayla güvenle yapılır?",
        "Son adımı engelleyecek durumu önce gider.",
        (r) =>
          pick(r, [
            [
              "Sütunu NULL kabul edecek biçimde ekle",
              "Eski satırları UPDATE ile doldur",
              "NULL kalan satır olmadığını denetle",
              "ALTER COLUMN ile NOT NULL yap",
            ],
            [
              "Hatalı satırları SELECT ile bul",
              "Hatalı satırları UPDATE ile düzelt",
              "CHECK kısıtını ekle",
            ],
            [
              "Gösteren tablonun yabancı anahtarını kaldır",
              "Tabloyu DROP TABLE ile sil",
            ],
          ]),
      ),
    ],
    zor: [
      bHucre(
        "Yapı ve veri birlikte",
        "Yeni sütun hangi satırlarda dolu?",
        (r) => {
          const n = int(r, 2, 4);
          const d = pick(r, [5, 10, 20]);
          const e = int(r, 1, 3);
          const v = int(r, 30, 60);
          const top = (n + e - 1) * d + v;
          return {
            q: ham(
              [
                "CREATE TABLE Oyuncu (",
                "    OyuncuId int IDENTITY(1,1) PRIMARY KEY,",
                "    Ad nvarchar(20) NOT NULL",
                ");",
                "INSERT INTO Oyuncu (Ad)",
                `VALUES ${Array.from({ length: n }, (_, i) => `(N'E${i + 1}')`).join(", ")};`,
                "ALTER TABLE Oyuncu",
                `ADD Puan int NOT NULL DEFAULT ${d};`,
                "INSERT INTO Oyuncu (Ad)",
                `VALUES ${Array.from({ length: e }, (_, i) => `(N'Y${i + 1}')`).join(", ")};`,
                "UPDATE Oyuncu",
                `SET Puan = ${v}`,
                "WHERE OyuncuId = 1;",
                "SELECT SUM(Puan) AS Toplam",
                "FROM Oyuncu;",
              ],
              { Toplam: top },
              [
                `${n} eski ve ${e} yeni satır varsayılan ${d} alır; 1 numaralı satır ${v} olur: ${n + e - 1} × ${d} + ${v} = ${top}.`,
              ],
            ),
            tuzak: [
              [(n + e) * d, "1 numaralı satırın değeri sonradan değişti."],
            ],
          };
        },
      ),
      bHavuz("Silinemeyen tablo", "Bu tabloyu kim gösteriyor?", [
        {
          soru: "DROP TABLE Bolum; hata verdi. Doğru sıra nedir?",
          tablolar: [Bolum, Ogrenci],
          dogru:
            "Önce Ogrenci’deki yabancı anahtar kaldırılır, sonra Bolum silinir.",
          yanlis: {
            "Önce Bolum’un satırları silinir, sonra DROP çalışır.":
              "Yabancı anahtar durduğu sürece boş tablo da silinemez.",
            "DROP TABLE IF EXISTS Bolum; yazılır.":
              "IF EXISTS bu denetimi kaldırmaz.",
          },
          neden: "Yabancı anahtar, gösterdiği tablonun var olmasını ister.",
        },
        {
          soru: "Canlı sistemde bir sütunu kaldırmadan önce en önemli adım nedir?",
          dogru: "Sütunu kullanan sorgu, görünüm ve programları bulmak",
          yanlis: {
            "Sütunu NULL yapmak": "Kullanan kod yine bozulur.",
            "Tabloyu TRUNCATE etmek": "Bütün veri kaybolur.",
          },
          neden:
            "Önce kod sütunu kullanmayı bırakır, sonraki sürümde sütun kaldırılır.",
        },
        {
          soru: "Geçiş betiği yarıda hata verdi; tablonun yarısı eski, yarısı yeni durumda. Nasıl önlenirdi?",
          dogru: "Adımları bir işlem içinde çalıştırıp hatada geri alarak",
          yanlis: {
            "Her adımdan sonra GO yazarak": "GO geri alma sağlamaz.",
            "Betiği iki kez çalıştırarak":
              "Yapılmış adımlar ikinci kez hata verir.",
          },
          neden:
            "SQL Server’da çoğu DDL komutu işleme katılır ve ROLLBACK ile geri alınır.",
        },
      ]),
      bSec(
        "Kısıt eklenebilir mi?",
        "Var olan bütün değerleri yeni kurala koy.",
        (r) => {
          const s = [int(r, 0, 5), int(r, 6, 20), int(r, 0, 20)];
          const n = pick(r, [0, 1, 5]);
          const ok = s.every((x) => x >= n);
          return {
            soru: "Son komut çalışır mı?",
            kod: [
              "CREATE TABLE Raf (Adet int NOT NULL);",
              "INSERT INTO Raf (Adet)",
              `VALUES (${s.join("), (")});`,
              "ALTER TABLE Raf",
              `ADD CONSTRAINT CK_Raf_Adet CHECK (Adet >= ${n});`,
            ],
            dogru: ok
              ? "Çalışır; bütün satırlar kurala uyuyor."
              : "Hata verir; kurala uymayan satır var.",
            yanlis: {
              [ok
                ? "Hata verir; kurala uymayan satır var."
                : "Çalışır; bütün satırlar kurala uyuyor."]:
                "Üç değeri kuralla tek tek karşılaştır.",
              "Çalışır; uymayan satırlar silinir.":
                "Kısıt eklemek veri silmez.",
            },
            neden: `Değerler: ${s.join(", ")}. Kural: Adet >= ${n}.`,
            denetim: { yalnizSunucu: true },
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/statements/alter-table-transact-sql",
        "ALTER TABLE",
        "ADD, ALTER COLUMN ve kısıtlar",
      ),
      ms(
        "t-sql/statements/drop-table-transact-sql",
        "DROP TABLE",
        "Yabancı anahtar sınırı ve IF EXISTS",
      ),
    ],
  }),
  ders({
    mod: "T10",
    ad: "iliski-turleri-ve-er",
    why: "Bir öğrencinin çok dersi, bir dersin çok öğrencisi olur. Bunu iki tabloyla doğru saklayamazsın. İlişkinin türünü önce kâğıt üzerinde belirlersen hangi tabloya hangi anahtarın gideceği kendiliğinden ortaya çıkar.",
    use: "Yeni bir veritabanı tasarlarken ve var olan şemayı okurken.",
    terms: [
      [
        "Varlık ilişki çizimi",
        "entity relationship diagram, ER",
        "Tabloları ve aralarındaki ilişkileri gösteren çizim.",
      ],
      [
        "Bire çok",
        "one-to-many, 1:N",
        "Bir ana kaydın çok çocuğu, her çocuğun tek ana kaydı olması.",
      ],
      [
        "Çoka çok",
        "many-to-many, N:M",
        "İki tarafın da birden çok karşılığı olması; ara tablo gerektirir.",
      ],
    ],
    intro: [
      {
        h: "Bire çok: anahtar “çok” tarafına gider",
        p: [
          "Bir bölümde çok öğrenci vardır, öğrenci tek bölümdedir. BolumId sütunu bu yüzden Ogrenci tablosundadır.",
        ],
        iliski: { cocuk: Ogrenci, fk: "BolumId", ana: Bolum },
      },
      {
        h: "Çoka çok: ara tablo kur",
        p: [
          "Öğrenci ile ders arasında DersKaydi durur. Her satırı bir öğrenci ile bir dersin eşleşmesidir. Not gibi yalnız bu eşleşmeye ait bilgiler de ara tabloya yazılır.",
        ],
        tablolar: [Ders, DersKaydi],
      },
    ],
    details: [
      {
        h: "Bire bir",
        p: [
          "Bir çalışanın tek şirket kartı varsa iki tablo bire bir ilişkilidir. Yabancı anahtar sütununa UNIQUE eklenir; böylece aynı çalışana ikinci kart yazılamaz. Çoğu zaman tek tablo yeter; ayırmanın nedeni gizlilik ya da seyrek kullanılan alanlar olabilir.",
        ],
        kod: [
          "CREATE TABLE CalisanKarti (",
          "    KartId int IDENTITY(1,1) PRIMARY KEY,",
          "    CalisanId int NOT NULL UNIQUE,",
          "    FOREIGN KEY (CalisanId) REFERENCES Calisan (CalisanId)",
          ");",
        ],
      },
      {
        h: "İsteğe bağlı mı, zorunlu mu?",
        p: [
          "Yabancı anahtar NULL kabul ediyorsa ilişki isteğe bağlıdır: kasada yapılan satışın müşterisi olmayabilir. NOT NULL ise her satır bir ana kayda bağlı olmak zorundadır.",
        ],
      },
      {
        h: "Çizimi okumak",
        p: [
          "ER çiziminde her kutu bir tablodur. Çizginin çok tarafı genellikle kaz ayağına benzer bir işaretle, tek tarafı kısa bir çizgiyle gösterilir.",
        ],
        kod: [
          "Bolum     1 ───< N  Ogrenci",
          "Ogrenci   1 ───< N  DersKaydi  N >─── 1  Ders",
          "Calisan   1 ─── 1   CalisanKarti",
        ],
      },
    ],
    realWorld: [
      "Yazar ile kitap çoka çok ilişkilidir; ortak yazılan kitaplar için ara tablo gerekir.",
      "Sipariş ile ürün arasındaki SiparisDetay, adet ve satış fiyatını da taşır.",
    ],
    mistakes: [
      [
        "Ogrenci tablosuna Ders1, Ders2, Ders3 sütunları eklemek",
        "Üç ders yeter sanılır.",
        "Dördüncü derste tablo değişir, dersi aramak zorlaşır. Ara tablo kur.",
      ],
      [
        "Yabancı anahtarı “bir” tarafına koymak",
        "Hangi tablonun ana olduğu karıştırılır.",
        "Bir hücreye tek numara sığar. Anahtar, tek karşılığı olan (çok) tarafa yazılır.",
      ],
    ],
    kolay: [
      siniflaSor(
        "İlişkinin türü",
        "Her örnek için ilişki türünü seç.",
        "İki yönde de “bir tanesinin kaç karşılığı olur?” diye sor.",
        () => ({
          siniflar: ["Bire bir", "Bire çok", "Çoka çok"],
          durumlar: [
            [
              "Bölüm ve öğrenci (öğrencinin tek bölümü var)",
              "Bire çok",
              "Bölümde çok öğrenci var.",
            ],
            ["Öğrenci ve ders", "Çoka çok", "İki yönde de çok karşılık var."],
            [
              "Kişi ve pasaport (kişinin tek geçerli pasaportu saklanıyor)",
              "Bire bir",
              "İki yönde de tek karşılık.",
            ],
            [
              "Sipariş ve ürün",
              "Çoka çok",
              "Siparişte çok ürün, ürün çok siparişte.",
            ],
            ["Müşteri ve sipariş", "Bire çok", "Sipariş tek müşteriye aittir."],
            [
              "Oyuncu ve film",
              "Çoka çok",
              "Oyuncu çok filmde, filmde çok oyuncu.",
            ],
            [
              "Araç ve ruhsat belgesi",
              "Bire bir",
              "Her aracın tek ruhsatı var.",
            ],
          ],
        }),
      ),
      siniflaSor(
        "Anahtar nereye?",
        "Yabancı anahtar hangi tabloya yazılır?",
        "“Çok” tarafına ya da ara tabloya.",
        () => ({
          siniflar: ["İlk tablo", "İkinci tablo", "Ara tablo"],
          durumlar: [
            [
              "Kategori – Urun (ürünün tek kategorisi var)",
              "İkinci tablo",
              "Ürün çok taraftır.",
            ],
            [
              "Siparis – Musteri (siparişin tek müşterisi var)",
              "İlk tablo",
              "Sipariş çok taraftır.",
            ],
            ["Ogrenci – Ders", "Ara tablo", "İki yön de çok."],
            [
              "Yazar – Kitap (ortak yazarlık var)",
              "Ara tablo",
              "İki yön de çok.",
            ],
            [
              "Departman – Calisan (çalışanın tek departmanı var)",
              "İkinci tablo",
              "Çalışan çok taraftır.",
            ],
            ["Oda – Bina (oda tek binada)", "İlk tablo", "Oda çok taraftır."],
          ],
        }),
      ),
      bHavuz(
        "Şemayı oku",
        "Yabancı anahtarın bulunduğu taraf “çok” taraftır.",
        [
          {
            soru: "Şemaya göre bir siparişin kaç müşterisi olabilir?",
            tablolar: [Siparis],
            dogru: "En çok bir; MusteriId tek değer taşır.",
            yanlis: {
              Sınırsız: "Bir hücrede tek numara durur.",
              "Tam olarak bir":
                "MusteriId NULL olabilir; 105 numaralı sipariş buna örnektir.",
            },
            neden:
              "NULL kabul eden yabancı anahtar ilişkiyi isteğe bağlı yapar.",
          },
          {
            soru: "SiparisDetay hangi ilişkiyi kurar?",
            tablolar: [SiparisDetay],
            dogru: "Sipariş ile ürün arasındaki çoka çok ilişkiyi",
            yanlis: {
              "Sipariş ile müşteri arasındaki bire çok ilişkiyi":
                "Müşteri numarası bu tabloda yok.",
              "Ürün ile kategori arasındaki bire bir ilişkiyi":
                "Kategori numarası bu tabloda yok.",
            },
            neden: "İki yabancı anahtar taşır: SiparisId ve UrunId.",
          },
          {
            soru: "Not bilgisi neden Ogrenci ya da Ders tablosunda değil?",
            tablolar: [DersKaydi],
            dogru: "Not, bir öğrenci ile bir dersin eşleşmesine aittir.",
            yanlis: {
              "Ogrenci tablosunda yer kalmadığı için":
                "Yer sorunu yok; öğrencinin her dersi için ayrı not gerekir.",
              "Sayılar ara tabloda saklandığı için":
                "Tür belirleyici değildir.",
            },
            neden:
              "Ders tablosuna yazılsaydı bütün öğrenciler aynı notu alırdı.",
          },
        ],
      ),
    ],
    orta: [
      bSec(
        "Aynı eşleşme iki kez yazılabilir mi?",
        "Birincil anahtar hangi sütunlardan oluşuyor?",
        (r) => {
          const a = int(r, 1, 3);
          const b = int(r, 1, 3);
          const [x, y] = pick(r, [
            [a, b],
            [a, (b % 3) + 1],
            [(a % 3) + 1, b],
          ]) as [number, number];
          const ayni = x === a && y === b;
          return {
            soru: "Son INSERT kabul edilir mi?",
            kod: [
              "CREATE TABLE FilmOyuncu (",
              "    FilmId int NOT NULL,",
              "    OyuncuId int NOT NULL,",
              "    PRIMARY KEY (FilmId, OyuncuId)",
              ");",
              "INSERT INTO FilmOyuncu (FilmId, OyuncuId)",
              `VALUES (${a}, ${b});`,
              "INSERT INTO FilmOyuncu (FilmId, OyuncuId)",
              `VALUES (${x}, ${y});`,
            ],
            neden: ayni
              ? "İki sütunun birlikte değeri zaten var."
              : "Anahtar iki sütunun birleşimidir; yalnız biri aynı olunca yinelenme sayılmaz.",
            ...kisitSor(ayni ? "UNIQUE" : null),
          };
        },
      ),
      bSec(
        "Bire bir kuralı",
        "Yabancı anahtar sütununda UNIQUE yazıyor mu, iki değer aynı mı?",
        (r) => {
          const u = pick(r, [true, false]);
          const a = int(r, 1, 3);
          const b = pick(r, [a, a, (a % 3) + 1]);
          return {
            soru: "Son INSERT kabul edilir mi?",
            kod: [
              "CREATE TABLE Kisi (KisiId int PRIMARY KEY);",
              "INSERT INTO Kisi (KisiId) VALUES (1), (2), (3);",
              "CREATE TABLE Kart (",
              "    KartId int IDENTITY(1,1) PRIMARY KEY,",
              `    KisiId int NOT NULL${u ? " UNIQUE" : ""} REFERENCES Kisi (KisiId)`,
              ");",
              `INSERT INTO Kart (KisiId) VALUES (${a});`,
              `INSERT INTO Kart (KisiId) VALUES (${b});`,
            ],
            neden: u
              ? a === b
                ? "UNIQUE, aynı kişiye ikinci kartı engeller; ilişki bire birdir."
                : "Farklı kişilere birer kart yazılabilir."
              : "UNIQUE yok; bir kişinin çok kartı olabilir, ilişki bire çoktur.",
            ...kisitSor(u && a === b ? "UNIQUE" : null),
          };
        },
      ),
      bBosluk(
        "Ara tabloyu kur",
        "İki yabancı anahtar birlikte satırı tanıtır.",
        (r) => {
          const [a, b, ara] = pick(
            r,
            [
              ["Film", "Oyuncu", "FilmOyuncu"],
              ["Kitap2", "Yazar", "KitapYazar"],
              ["Takim", "Turnuva", "TakimTurnuva"],
              ["Tarif", "Malzeme", "TarifMalzeme"],
            ].map((x) => x.map((y) => y.replace("2", ""))),
          ) as [string, string, string];
          const p = `PRIMARY KEY (${a}Id, ${b}Id)`;
          return {
            q: ham(
              [
                `CREATE TABLE ${ara} (`,
                `    ${a}Id int NOT NULL,`,
                `    ${b}Id int NOT NULL,`,
                `    ${p}`,
                ");",
                `INSERT INTO ${ara} (${a}Id, ${b}Id)`,
                "VALUES (1, 1), (1, 2), (2, 1);",
                "SELECT COUNT(*) AS Satir",
                `FROM ${ara};`,
              ],
              { Satir: 3 },
            ),
            bosluk: [[p, `PRIMARY KEY (${b}Id, ${a}Id)`]],
            istek: `Aynı ${a} ile aynı ${b} ikinci kez eşleştirilemesin. İki sütunlu birincil anahtarı yaz.`,
            neden:
              "İki sütunun birleşimi benzersiz olur; her biri tek başına yinelenebilir.",
            tuzak: [
              [
                0,
                [`PRIMARY KEY (${a}Id)`, `PRIMARY KEY (${b}Id)`],
                "Tek sütunlu anahtar, ikinci eşleşmeyi tümüyle engeller.",
              ],
            ],
          };
        },
      ),
    ],
    zor: [
      bHavuz(
        "Tasarım kararı",
        "“Bir tanesinin kaç karşılığı olur?” sorusunu iki yönde de sor.",
        [
          {
            soru: "Hastane randevu sistemi: hasta çok doktora, doktor çok hastaya randevu verir; her randevunun saati var. Hangi tasarım uygundur?",
            dogru:
              "Hasta, Doktor ve iki yabancı anahtarla saat taşıyan Randevu tablosu",
            yanlis: {
              "Hasta tablosunda DoktorId ve Saat sütunları":
                "Hasta yalnız bir randevu alabilirdi.",
              "Doktor tablosunda Hasta1…Hasta20 sütunları":
                "Sayı sınırlı kalır, arama zorlaşır.",
            },
            neden:
              "Çoka çok ilişki ara tabloyla kurulur; saat eşleşmeye aittir.",
          },
          {
            soru: "Aynı hasta aynı doktora farklı günlerde gelebilir. Randevu için hangi birincil anahtar uygundur?",
            dogru: "Ayrı bir RandevuId",
            yanlis: {
              "(HastaId, DoktorId)":
                "Aynı hasta aynı doktora ikinci kez yazılamazdı.",
              HastaId: "Hasta tek randevu alabilirdi.",
            },
            neden: "Aynı ikili yineleneceği için ayrı bir numara gerekir.",
          },
          {
            soru: "Üyenin birden çok telefonu olabilir. Nasıl saklarsın?",
            dogru: "UyeTelefon tablosunda, her telefon için bir satır",
            yanlis: {
              "Tek sütunda virgülle ayırarak":
                "Aramak ve tek numarayı değiştirmek zorlaşır.",
              "Telefon1, Telefon2, Telefon3 sütunlarıyla":
                "Üçten fazlası sığmaz, çoğu boş kalır.",
            },
            neden: "Bu bire çok ilişkidir; UyeId telefon tablosuna yazılır.",
          },
        ],
      ),
      bHucre("Ara tablodan say", "Her satır bir eşleşmedir.", (r) => {
        const l: [number, number][] = [];
        for (let f = 1; f <= 3; f++)
          for (let y = 1; y <= 3; y++) if (r() < 0.55) l.push([f, y]);
        if (l.length < 3)
          l.push(
            ...(
              [
                [1, 1],
                [2, 2],
                [3, 1],
              ] as [number, number][]
            ).filter(([a, b]) => !l.some((x) => x[0] === a && x[1] === b)),
          );
        const no = pick(r, l)[0];
        const f = pick(r, [true, false]);
        return {
          q: ham(
            [
              "CREATE TABLE FilmOyuncu (",
              "    FilmId int NOT NULL,",
              "    OyuncuId int NOT NULL,",
              "    PRIMARY KEY (FilmId, OyuncuId)",
              ");",
              "INSERT INTO FilmOyuncu (FilmId, OyuncuId)",
              `VALUES ${l.map((x) => `(${x.join(", ")})`).join(", ")};`,
              f
                ? "SELECT COUNT(*) AS Sonuc"
                : "SELECT COUNT(DISTINCT OyuncuId) AS Sonuc",
              "FROM FilmOyuncu",
              f ? `WHERE FilmId = ${no};` : `WHERE FilmId <> ${no};`,
            ],
            {
              Sonuc: f
                ? l.filter((x) => x[0] === no).length
                : new Set(l.filter((x) => x[0] !== no).map((x) => x[1])).size,
            },
            [
              f
                ? `${no} numaralı filmin satırları sayılır.`
                : "Koşula uyan satırlardaki farklı oyuncular sayılır.",
            ],
          ),
        };
      }),
      bSirala(
        "Tasarım adımları",
        "Yeni bir veritabanı hangi sırayla tasarlanır?",
        "Tablo yazmadan önce neyi sakladığını ve ilişkileri bil.",
        (r) =>
          pick(r, [
            [
              "Hangi varlıkların saklanacağını belirle",
              "Varlıklar arasındaki ilişkileri bul",
              "Çoka çok ilişkiler için ara tablo ekle",
              "CREATE TABLE komutlarını yaz",
            ],
            [
              "Tabloları ve sütunları yaz",
              "Birincil anahtarları seç",
              "Yabancı anahtarları yerleştir",
              "Örnek veriyle dene",
            ],
          ]),
      ),
    ],
    sources: [
      ms(
        "relational-databases/tables/primary-and-foreign-key-constraints",
        "Primary and Foreign Key Constraints",
        "Anahtarlar ve ilişkiler",
      ),
      {
        title:
          "E. F. Codd: A Relational Model of Data for Large Shared Data Banks",
        where: "Communications of the ACM 13(6), 1970",
        url: "https://dl.acm.org/doi/10.1145/362384.362685",
      },
    ],
  }),
  ders({
    mod: "T10",
    ad: "normallestirme",
    why: "Her siparişin yanında müşterinin adresi de yazıyorsa, müşteri taşındığında on ayrı satırı düzeltirsin. Birini unutursan veritabanı iki farklı adres söyler. Normalleştirme her bilgiyi tek yerde tutar.",
    use: "Elektronik tablodan veritabanına geçiş ve tekrar eden sütunları temizleme.",
    terms: [
      [
        "Normalleştirme",
        "normalization",
        "Tekrarı azaltmak için bilgiyi doğru tablolara ayırma.",
      ],
      [
        "Güncelleme aykırılığı",
        "update anomaly",
        "Aynı bilginin bir yerde değişip başka yerde eski kalması.",
      ],
      [
        "İşlevsel bağımlılık",
        "functional dependency",
        "Bir değerin başka bir değeri belirlemesi; ör. ürün numarası ürün adını belirler.",
      ],
    ],
    intro: [
      {
        h: "Birinci adım: hücrede tek değer (1NF)",
        p: [
          "“Ayran, Makarna” gibi bir hücre tek değer değildir. Her ürün ayrı satıra yazılır.",
        ],
        tablo: {
          head: ["SiparisId", "Urunler (yanlış)", "Doğrusu"],
          rows: [
            ["101", "Ayran, Makarna", "101 – Ayran"],
            ["", "", "101 – Makarna"],
          ],
        },
      },
      {
        h: "İkinci ve üçüncü adım",
        p: [
          "2NF: Sütunlar anahtarın tamamına bağlı olmalı. (SiparisId, UrunId) anahtarlı tabloda ürün adı yalnız UrunId’ye bağlıdır; Urun tablosuna gider.",
          "3NF: Anahtar olmayan bir sütun başka bir sütunu belirlememeli. Ogrenci tablosundaki bölüm adını BolumId belirler; Bolum tablosuna gider.",
        ],
      },
    ],
    details: [
      {
        h: "Adım adım örnek",
        p: ["Tek tabloda duran satış listesi üç adımda ayrılır."],
        tablo: {
          head: ["Adım", "Sorun", "Çözüm"],
          rows: [
            [
              "Başlangıç",
              "Bir hücrede birden çok ürün",
              "Her ürün için ayrı satır",
            ],
            ["1NF", "UrunAd yalnız UrunId’ye bağlı", "Urun tablosu"],
            ["2NF", "MusteriSehir, MusteriId’ye bağlı", "Musteri tablosu"],
            [
              "3NF",
              "Her bilgi tek yerde",
              "Siparis, SiparisDetay, Urun, Musteri",
            ],
          ],
        },
      },
      {
        h: "Satış fiyatı neden hâlâ detayda?",
        p: [
          "SiparisDetay.BirimFiyat tekrar gibi görünür, ama ürünün bugünkü fiyatı değildir. O satışın yapıldığı andaki fiyattır ve ürün fiyatı değişince değişmemelidir.",
        ],
        tablolar: [SiparisDetay, Urun],
      },
      {
        h: "Bilerek tekrar etmek",
        p: [
          "Raporlama tablolarında hız için bazı bilgiler bilerek tekrarlanabilir (denormalization). Bu, önce doğru tasarımı kurup sonra ölçüme bakarak verilen bir karardır.",
        ],
      },
    ],
    realWorld: [
      "Elektronik tabloda tutulan sipariş listesi, müşteri ve ürün tablolarına ayrılarak veritabanına alınır.",
      "Şehir adının üç farklı yazımı (Izmir, İzmir, IZMIR), ayrı bir Sehir tablosuyla önlenir.",
    ],
    mistakes: [
      [
        "Her sütunu ayrı tabloya koymak",
        "Daha çok tablo daha iyi sanılır.",
        "Aynı anahtara bağlı sütunlar birlikte kalır. Amaç tablo sayısı değil, tekrarın kalkmasıdır.",
      ],
      [
        "Satış anındaki fiyatı silip ürün fiyatını kullanmak",
        "Fiyat iki yerde yazıyor.",
        "İkisi farklı bilgidir. Eski faturalar bugünkü fiyatla değişmemelidir.",
      ],
    ],
    kolay: [
      siniflaSor(
        "Hangi kural bozuluyor?",
        "Her tablodaki sorunu seç.",
        "Hücrede tek değer mi var, sütun neye bağlı?",
        () => ({
          siniflar: ["1NF", "2NF", "3NF"],
          durumlar: [
            [
              "Telefonlar sütununda “0312…, 0555…” yazıyor",
              "1NF",
              "Hücrede birden çok değer var.",
            ],
            [
              "Anahtar (SiparisId, UrunId); UrunAd sütunu da var",
              "2NF",
              "UrunAd anahtarın yalnız UrunId bölümüne bağlı.",
            ],
            [
              "Anahtar OgrenciNo; BolumId ve BolumAd sütunları var",
              "3NF",
              "BolumAd’ı BolumId belirler.",
            ],
            [
              "Anahtar CalisanId; PostaKodu ve Sehir var, kod şehri belirliyor",
              "3NF",
              "Şehri, anahtar olmayan bir sütun belirler.",
            ],
            [
              "Etiketler sütununda “yeni;indirim;yaz” yazıyor",
              "1NF",
              "Hücrede birden çok değer var.",
            ],
            [
              "Anahtar (OgrenciNo, DersId); DersKredi sütunu var",
              "2NF",
              "Kredi yalnız DersId’ye bağlı.",
            ],
          ],
        }),
      ),
      siniflaSor(
        "Hangi tabloya yazılır?",
        "Her bilgi hangi tabloya ait?",
        "Bu bilgiyi hangi numara tek başına belirler?",
        () => ({
          siniflar: ["Musteri", "Siparis", "Urun", "SiparisDetay"],
          durumlar: [
            ["Müşterinin şehri", "Musteri", "MusteriId belirler."],
            ["Siparişin tarihi", "Siparis", "SiparisId belirler."],
            ["Ürünün adı", "Urun", "UrunId belirler."],
            [
              "Siparişte o üründen kaç adet alındığı",
              "SiparisDetay",
              "Sipariş ve ürün birlikte belirler.",
            ],
            [
              "Satış anındaki birim fiyat",
              "SiparisDetay",
              "O satış satırına aittir.",
            ],
            ["Ürünün bugünkü fiyatı", "Urun", "UrunId belirler."],
            ["Teslimat durumu", "Siparis", "SiparisId belirler."],
          ],
        }),
      ),
      bHucre("Tekrarın bedeli", "Aynı bilgi kaç satırda yazıyor?", (r) => {
        const s = ["Ankara", "Bursa", "İzmir"];
        const l = Array.from({ length: int(r, 5, 7) }, () => int(r, 1, 3));
        const h = pick(r, l);
        const eski = s[h - 1] as string;
        return {
          q: ham(
            [
              "CREATE TABLE SatisListesi (",
              "    SatisId int IDENTITY(1,1) PRIMARY KEY,",
              "    MusteriId int NOT NULL,",
              "    MusteriSehir nvarchar(20) NOT NULL",
              ");",
              "INSERT INTO SatisListesi (MusteriId, MusteriSehir)",
              `VALUES ${l.map((x) => `(${x}, N'${s[x - 1]}')`).join(", ")};`,
              "UPDATE SatisListesi",
              "SET MusteriSehir = N'Adana'",
              `WHERE MusteriId = ${h};`,
              "SELECT @@ROWCOUNT AS Degisen;",
            ],
            { Degisen: l.filter((x) => x === h).length },
            [
              `${h} numaralı müşterinin ${eski} bilgisi her satışta yinelenmiş. Musteri tablosu olsaydı tek satır değişirdi.`,
            ],
          ),
        };
      }),
    ],
    orta: [
      bHavuz(
        "Aykırılığı tanı",
        "Ekleme, silme ya da güncelleme sırasında ne bozuluyor?",
        [
          {
            soru: "Öğrenci tablosunda bölüm adı da yazıyor. Son mimarlık öğrencisi silinince ne kaybolur?",
            dogru: "Mimarlık bölümünün varlığı bilgisi",
            yanlis: {
              "Diğer bölümlerin adları": "Onların öğrencileri duruyor.",
              "Hiçbir şey": "Bölüm yalnız öğrenci satırında yazılıydı.",
            },
            neden:
              "Buna silme aykırılığı denir. Bolum tablosu ayrı olsaydı bölüm kalırdı.",
          },
          {
            soru: "Yeni açılan, henüz öğrencisi olmayan bölüm tabloya yazılamıyor. Neden?",
            dogru:
              "Bölüm bilgisi ancak bir öğrenci satırıyla birlikte saklanabiliyor.",
            yanlis: {
              "Bölüm adı çok uzun.": "Uzunlukla ilgisi yok.",
              "Birincil anahtar bölüm adıdır.": "Anahtar OgrenciNo’dur.",
            },
            neden: "Buna ekleme aykırılığı denir.",
          },
          {
            soru: "Aynı müşterinin iki satırında farklı şehir yazıyor. Bu nasıl oluşur?",
            dogru: "Tekrarlanan bilginin yalnız bir kısmı güncellenmiştir.",
            yanlis: {
              "JOIN şehirleri karıştırmıştır.":
                "JOIN saklanan veriyi değiştirmez.",
              "SQL Server şehirleri kendiliğinden düzeltir.":
                "Böyle bir düzeltme yoktur.",
            },
            neden: "Buna güncelleme aykırılığı denir.",
          },
        ],
      ),
      bSirala(
        "Adımları sırala",
        "Karışık bir satış listesi hangi sırayla düzenlenir?",
        "Önce hücreleri tek değerli yap.",
        (r) =>
          pick(r, [
            [
              "Hücredeki birden çok değeri ayrı satırlara böl",
              "Anahtarın bir bölümüne bağlı sütunları ayır",
              "Anahtar olmayan sütuna bağlı sütunları ayır",
              "Yabancı anahtarlarla tabloları bağla",
            ],
            [
              "Hangi sütunun neyi belirlediğini yaz",
              "Her belirleyici için bir tablo kur",
              "Birincil anahtarları seç",
              "Yabancı anahtarlarla tabloları bağla",
            ],
          ]),
      ),
      bHucre(
        "Ayrıldıktan sonra kaç satır?",
        "Yeni tabloda her değer bir kez yazılır.",
        (r) => {
          const b = ["Yazılım", "Satış", "Depo", "Finans"];
          const l = Array.from({ length: int(r, 5, 8) }, () => pick(r, b));
          const n = new Set(l).size;
          return {
            q: ham(
              [
                "CREATE TABLE Liste (",
                "    KisiId int IDENTITY(1,1) PRIMARY KEY,",
                "    BirimAd nvarchar(20) NOT NULL",
                ");",
                "INSERT INTO Liste (BirimAd)",
                `VALUES ${l.map((x) => `(N'${x}')`).join(", ")};`,
                "CREATE TABLE Birim (",
                "    BirimId int IDENTITY(1,1) PRIMARY KEY,",
                "    Ad nvarchar(20) NOT NULL UNIQUE",
                ");",
                "INSERT INTO Birim (Ad)",
                "SELECT DISTINCT BirimAd",
                "FROM Liste;",
                "SELECT COUNT(*) AS BirimSayisi",
                "FROM Birim;",
              ],
              { BirimSayisi: n },
              [`Farklı birimler: ${[...new Set(l)].join(", ")}.`],
            ),
            tuzak: [
              [
                l.length,
                "Bu kişi sayısı; her birim yeni tabloda bir kez yazılır.",
              ],
            ],
          };
        },
      ),
    ],
    zor: [
      bHavuz("Tasarımı eleştir", "Her sütun hangi anahtara bağlı?", [
        {
          soru: "Kitap(KitapId, Ad, YazarAd, YazarDogumYili) tablosunda sorun nedir?",
          dogru: "Doğum yılı kitaba değil yazara bağlı; Yazar tablosu gerekir.",
          yanlis: {
            "Birincil anahtar yok.": "KitapId var.",
            "Hücrelerde birden çok değer var.":
              "Verilen sütunlar tek değerlidir.",
          },
          neden: "Üç kitabı olan yazarın doğum yılı üç kez yazılır.",
        },
        {
          soru: "SiparisDetay’daki BirimFiyat’ı kaldırıp Urun.Fiyat kullanmak neden yanlıştır?",
          tablolar: [SiparisDetay, Urun],
          dogru: "Eski siparişlerin tutarı, ürün fiyatı değişince değişir.",
          yanlis: {
            "JOIN fiyat okuyamaz.": "Okuyabilir; ama bugünkü fiyatı okur.",
            "2NF iki fiyat sütunu ister.": "Böyle bir kural yok.",
          },
          neden: "Satış fiyatı o satırın kendi bilgisidir, tekrar değildir.",
        },
        {
          soru: "Yas sütunu DogumTarihi ile birlikte saklanıyor. Sorun nedir?",
          dogru: "Yaş, doğum tarihinden hesaplanır ve zamanla yanlış olur.",
          yanlis: {
            "int türü yaş için küçüktür.": "Yeterlidir.",
            "İki sütun da NULL olabilir.":
              "Asıl sorun hesaplanabilir ve eskiyen bilgidir.",
          },
          neden: "Hesaplanabilen değeri saklamak yerine sorguda hesapla.",
        },
      ]),
      bHucre(
        "Bağımlılığı sına",
        "Aynı KodId farklı ad taşıyorsa bağımlılık bozulmuştur.",
        (r) => {
          const ad = ["Ankara", "Bursa", "Çorum"];
          const l = Array.from({ length: 6 }, () => int(r, 1, 3));
          const y = int(r, 0, 5);
          const sat = l.map(
            (x, i) =>
              [x, i === y ? `${ad[x - 1]} ili` : ad[x - 1]] as [number, string],
          );
          const m = new Map<number, Set<string>>();
          for (const [k, a] of sat) m.set(k, (m.get(k) ?? new Set()).add(a));
          const n = [...m.values()].filter((x) => x.size > 1).length;
          return {
            q: ham(
              [
                "CREATE TABLE Adres (",
                "    KodId int NOT NULL,",
                "    SehirAd nvarchar(20) NOT NULL",
                ");",
                "INSERT INTO Adres (KodId, SehirAd)",
                `VALUES ${sat.map(([k, a]) => `(${k}, N'${a}')`).join(", ")};`,
                "SELECT COUNT(*) AS TutarsizKod",
                "FROM (",
                "    SELECT KodId",
                "    FROM Adres",
                "    GROUP BY KodId",
                "    HAVING COUNT(DISTINCT SehirAd) > 1",
                ") AS x;",
              ],
              { TutarsizKod: n },
              [
                n
                  ? "Bir kod iki farklı adla yazılmış."
                  : "Farklı yazılan kod başka satırda geçmediği için tutarsızlık görünmez.",
              ],
            ),
          };
        },
      ),
      siniflaSor(
        "Tekrar mı, ayrı bilgi mi?",
        "Her sütun gereksiz tekrar mı, yoksa kendi başına bilgi mi?",
        "Ana tablodaki değer değişince bu değer de değişmeli mi?",
        () => ({
          siniflar: ["Gereksiz tekrar", "Ayrı bilgi"],
          durumlar: [
            [
              "Siparis’te müşterinin güncel telefonu",
              "Gereksiz tekrar",
              "Musteri tablosundan okunur.",
            ],
            [
              "SiparisDetay’da satış anındaki fiyat",
              "Ayrı bilgi",
              "Sonradan değişmemelidir.",
            ],
            [
              "Faturada, kesildiği gündeki adres",
              "Ayrı bilgi",
              "Belgenin o günkü hâlidir.",
            ],
            [
              "Ogrenci’de bölüm adı (BolumId de var)",
              "Gereksiz tekrar",
              "Bolum tablosundan okunur.",
            ],
            [
              "Kullanıcı tablosunda toplam sipariş sayısı",
              "Gereksiz tekrar",
              "Siparis tablosundan sayılır.",
            ],
            [
              "Sınav kaydında o günkü geçme notu",
              "Ayrı bilgi",
              "Sonradan kural değişse de o sınava aittir.",
            ],
          ],
        }),
      ),
    ],
    sources: [
      {
        title: "Microsoft Learn: Database normalization description",
        where: "1NF, 2NF ve 3NF",
        url: "https://learn.microsoft.com/en-us/troubleshoot/microsoft-365-apps/access/database-normalization-description",
      },
      ms(
        "relational-databases/tables/primary-and-foreign-key-constraints",
        "Primary and Foreign Key Constraints",
        "Tabloları bağlama",
      ),
    ],
  }),
];

export const LESSONS = listele(LISTE);
