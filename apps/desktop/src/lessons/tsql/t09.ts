/** T09: veri ekleme, değiştirme ve silme. */
import { int, type LessonContent, pick } from "../types.ts";
import {
  bAdet,
  bBosluk,
  bHavuz,
  bHucre,
  bSatirlar,
  bSec,
  bSirala,
} from "./betikSor.ts";
import {
  ardindan,
  birSatir,
  bSonHal,
  ekleS,
  etkilenen,
  oynat,
  uyanSayisi,
  yap,
} from "./dml.ts";
import { type Betik, guncelle, sil } from "./genis.ts";
import { ders, listele, o, S } from "./kisa.ts";
import { bos, kk, ms, siniflaSor } from "./ortak.ts";
import { type Deger, type Kosul, kosulSonucu, type Tablo } from "./tablo.ts";
import {
  Calisan,
  DersKaydi,
  Izin,
  Kategori,
  Kitap,
  Musteri,
  Odunc,
  Ogrenci,
  ProjeCalisan,
  Siparis,
  SiparisDetay,
  StokHareketi,
  Urun,
  Uye,
} from "./veri.ts";

type R = () => number;
const sno = (t: Tablo, s: string) => t.sutunlar.findIndex((x) => x.ad === s);
/** Değiştirilebilir sayılar: [tablo, sütun, artış seçenekleri] */
const SAYI: [Tablo, string, number[]][] = [
  [Urun, "Stok", [5, 10, 20]],
  [SiparisDetay, "Adet", [1, 2, 3]],
  [ProjeCalisan, "Saat", [5, 10, 20]],
  [Calisan, "Maas", [1000, 2000, 5000]],
  [Ogrenci, "Sinif", [1]],
];
/** Hiçbir tablonun göstermediği satırları olan tablolar silme için güvenlidir. */
const YAPRAK: [Tablo, string][] = [
  [SiparisDetay, "Adet"],
  [StokHareketi, "Miktar"],
  [ProjeCalisan, "Saat"],
  [SiparisDetay, "SiparisId"],
  [StokHareketi, "UrunId"],
  [Izin, "CalisanId"],
  [Odunc, "UyeId"],
];
const kosulSec = (r: R, t: Tablo, s: string): Kosul => {
  const v = birSatir(r, t)[sno(t, s)] ?? null;
  if (v === null) return bos(s);
  return kk(
    s,
    /Id$|No$/.test(s) ? pick(r, ["=", "<>"]) : pick(r, [">=", "<=", "="]),
    v,
  );
};
const pkSu = (t: Tablo) => t.sutunlar[0]?.ad as string;
const uyanlar = (t: Tablo, k: Kosul) =>
  t.satirlar.flatMap((x, i) =>
    kosulSonucu(t, k, x).sonuc === true ? [i] : [],
  );

/** Eklenebilir örnek kayıtlar. Numara sütunları sunucu tarafından verilir. */
const YENI: { t: Tablo; s: string[]; d: Deger[][] }[] = [
  {
    t: Kategori,
    s: ["Ad"],
    d: [["Oyuncak"], ["Elektronik"], ["Kişisel bakım"], ["Bahçe"]],
  },
  {
    t: Uye,
    s: ["AdSoyad", "Eposta"],
    d: [
      ["Gül Er", "gul@ornek.test"],
      ["Mert Ay", null],
      ["Ezgi Can", "ezgi@ornek.test"],
    ],
  },
  {
    t: Musteri,
    s: ["AdSoyad", "Sehir"],
    d: [
      ["Yasin Bal", "Rize"],
      ["Ceren Ak", null],
      ["Umut Ilgaz", "Van"],
    ],
  },
  {
    t: Urun,
    s: ["Ad", "KategoriId", "Fiyat", "Stok"],
    d: [
      ["Defter", 4, 22.5, 50],
      ["Kalem", 4, 9.9, 120],
      ["Ayraç", null, 15, 30],
    ],
  },
  {
    t: StokHareketi,
    s: ["UrunId", "TedarikciId", "Tarih", "Miktar"],
    d: [
      [2, 2, "2026-12-15", 48],
      [6, 3, "2026-12-16", 20],
      [4, null, "2026-12-16", -5],
    ],
  },
];

const LISTE: LessonContent[] = [
  ders({
    mod: "T09",
    ad: "insert",
    why: "Yeni bir müşteri kaydolduğunda ya da depoya ürün geldiğinde tabloya satır eklenir. INSERT hangi sütuna hangi değerin yazılacağını söyler.",
    use: "Kayıt formları, sipariş oluşturma ve toplu veri aktarma.",
    terms: [
      ["Satır ekleme", "INSERT", "Tabloya yeni kayıt yazan komut."],
      ["Kimlik sütunu", "IDENTITY", "Numarasını SQL Server’ın verdiği sütun."],
      [
        "Kısıt",
        "constraint",
        "Tablonun kabul edeceği değerleri sınırlayan kural.",
      ],
    ],
    intro: [
      {
        h: "Sütunları ve değerleri eşleştir",
        p: [
          "Sütun listesindeki sıra ile VALUES içindeki sıra aynı olmalı. UyeId yazılmadı; örnek veritabanında bu sütun IDENTITY olduğu için numarayı sunucu verir.",
        ],
        b: ekleS(Uye, ["AdSoyad", "Eposta"], [["Gül Er", "gul@ornek.test"]]),
      },
      {
        h: "Birden çok satır",
        p: [
          "Değer listelerini virgülle ayırırsın. Listelerden biri kurala uymazsa komutun tamamı geri çevrilir; hiçbir satır eklenmez.",
        ],
      },
    ],
    sahne: ekleS(
      Musteri,
      ["AdSoyad", "Sehir"],
      [
        ["Yasin Bal", "Rize"],
        ["Ceren Ak", null],
      ],
    ),
    details: [
      {
        h: "Yazılmayan sütuna ne olur?",
        p: [
          "Sütunun varsayılan değeri (DEFAULT) varsa o yazılır. Yoksa ve sütun NULL kabul ediyorsa NULL yazılır. NULL kabul etmiyorsa komut hata verir.",
        ],
      },
      {
        h: "Sütun listesini her zaman yaz",
        p: [
          "INSERT INTO Uye VALUES (…) yazımı tabloya yeni sütun eklendiğinde bozulur ya da değerleri yanlış sütuna yazar.",
        ],
      },
      {
        h: "Sorgudan eklemek",
        p: [
          "VALUES yerine SELECT yazarak başka bir tablonun satırlarını ekleyebilirsin.",
        ],
        kod: [
          "INSERT INTO Musteri (AdSoyad, Sehir)",
          "SELECT Ad, Sehir",
          "FROM Tedarikci",
          "WHERE Sehir IS NOT NULL;",
        ],
      },
      {
        h: "Verilen numarayı öğrenmek",
        p: [
          "Aynı oturumda ve aynı kapsamda son verilen kimlik değeri SCOPE_IDENTITY() ile okunur. Birden çok satırda OUTPUT daha uygundur.",
        ],
      },
    ],
    realWorld: [
      "Kayıt formu gönderilince Uye tablosuna bir satır eklenir.",
      "Ay sonunda tedarikçiden gelen liste INSERT … SELECT ile aktarılır.",
    ],
    mistakes: [
      [
        "Türkçe metni N öneki olmadan yazmak",
        "Tek tırnak yeterli sanılır.",
        "Veritabanının kod sayfasında olmayan harfler bozulabilir. nvarchar sütuna N'Şule' yaz.",
      ],
      [
        "IDENTITY sütununa elle değer vermek",
        "Her sütun yazılmalı sanılır.",
        "Sütunu listeden çıkar. Elle vermek ancak SET IDENTITY_INSERT ile olur ve olağan işlerde kullanılmaz.",
      ],
    ],
    kolay: [
      bHucre(
        "Eklemeden sonra kaç satır?",
        "Her değer listesi bir satır ekler.",
        (r) => {
          const y = pick(r, YENI);
          const n = int(r, 1, y.d.length);
          const b = ekleS(y.t, y.s, y.d.slice(0, n));
          return {
            q: ardindan(b, (t) => S({ t, sec: [o("COUNT(*)", "Satir")] })),
            tablolar: [y.t],
            tuzak: [
              [n, "Bu yalnız eklenen satır sayısı; tablodakileri de say."],
            ],
          };
        },
      ),
      bSonHal(
        "Hangi INSERT?",
        "Yeni satırdaki değerleri sütunlarıyla karşılaştır.",
        (r) => {
          const y = pick(
            r,
            YENI.filter((x) => x.d.length > 1),
          );
          const [a, b] = pick(r, [
            [0, 1],
            [1, 0],
            [2, 0],
            [0, 2],
          ]) as [number, number];
          const d = (i: number) => (y.d[i] ?? y.d[0]) as Deger[];
          const bosla = d(a).map((x, i) =>
            y.t.sutunlar[sno(y.t, y.s[i] as string)]?.bos
              ? x === null
                ? (d(b)[i] ?? null)
                : null
              : x,
          );
          return {
            t: y.t,
            dogru: ekleS(y.t, y.s, [d(a)]),
            yanlis: [
              [ekleS(y.t, y.s, [d(b)]), "Başka bir kaydın değerleri yazılmış."],
              [ekleS(y.t, y.s, [d(a), d(b)]), "İki satır ekler."],
              [
                ekleS(y.t, y.s, [bosla]),
                "Boş bırakılabilen sütundaki değer farklı.",
              ],
            ],
          };
        },
      ),
      siniflaSor(
        "Yazılmayan sütun",
        "INSERT’te yazılmayan sütuna ne olur?",
        "Önce IDENTITY ve DEFAULT’a, sonra NULL kabul edip etmediğine bak.",
        () => ({
          siniflar: ["Sunucu değer verir", "NULL yazılır", "Hata olur"],
          durumlar: [
            [
              "int IDENTITY(1,1) NOT NULL",
              "Sunucu değer verir",
              "Sıradaki numara verilir.",
            ],
            [
              "nvarchar(30) NULL, DEFAULT yok",
              "NULL yazılır",
              "Boş bırakılabilir.",
            ],
            [
              "nvarchar(60) NOT NULL, DEFAULT yok",
              "Hata olur",
              "Değer zorunludur.",
            ],
            [
              "int NOT NULL DEFAULT 0",
              "Sunucu değer verir",
              "Varsayılan 0 yazılır.",
            ],
            ["date NULL, DEFAULT yok", "NULL yazılır", "Boş bırakılabilir."],
            [
              "decimal(10,2) NOT NULL, DEFAULT yok",
              "Hata olur",
              "Değer zorunludur.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bBosluk(
        "INSERT’i tamamla",
        "Sütunların sırası ile değerlerin sırası aynıdır.",
        (r) => {
          const y = pick(r, YENI);
          const b = ekleS(y.t, y.s, [pick(r, y.d)]);
          if (pick(r, [true, false]))
            return {
              q: b,
              bosluk: [[`INSERT INTO ${y.t.ad}`]],
              istek: `${y.t.ad} tablosuna yeni bir kayıt ekle.`,
              neden:
                "INSERT INTO’dan sonra tablo adı, ardından sütun listesi yazılır.",
              tuzak: [
                [
                  0,
                  [`INSERT ${y.t.ad} INTO`, `UPDATE ${y.t.ad}`],
                  "Ekleme INSERT INTO ile başlar.",
                ],
              ],
            };
          const v = (b.sql[1] ?? "").replace(/^VALUES /, "").replace(/;$/, "");
          return {
            q: b,
            bosluk: [[v]],
            istek: `Şu değerleri sütun sırasına göre yaz: ${v.slice(1, -1).split(", ").reverse().join(" · ")}.`,
            neden: "Her değer, listede aynı sıradaki sütuna yazılır.",
            tuzak: [
              [
                0,
                [`(${v.slice(1, -1).split(", ").reverse().join(", ")})`],
                "Değerler sütunların sırasıyla yazılmalı.",
              ],
            ].filter(() => y.s.length > 1) as [number, string[], string][],
          };
        },
      ),
      bSec(
        "INSERT kabul edilir mi?",
        "Boş bırakılamayan sütunlara ve anahtarlara bak.",
        (r) => {
          const no = pick(r, [101, 104, 107]);
          const [kod, hata, dogru, neden] = pick(r, [
            [
              ["INSERT INTO Urun (Ad, Stok)", "VALUES (N'Defter', 10);"],
              "NOT NULL",
              "Kabul edilmez: Fiyat boş bırakılamaz.",
              "Fiyat NOT NULL ve varsayılanı yok.",
            ],
            [
              [
                "INSERT INTO Urun (Ad, Fiyat, Stok)",
                "VALUES (N'Defter', 22.50, 10);",
              ],
              null,
              "Kabul edilir.",
              "KategoriId ve SonKullanma NULL olabilir.",
            ],
            [
              [
                "INSERT INTO Uye (AdSoyad)",
                `VALUES (N'${pick(r, ["Gül Er", "Mert Ay", "Ezgi Can"])}');`,
              ],
              null,
              "Kabul edilir.",
              "Eposta NULL olabilir, UyeId’yi sunucu verir.",
            ],
            [
              [
                "INSERT INTO Ogrenci (OgrenciNo, Ad, Soyad, BolumId, Sinif)",
                `VALUES (${no}, N'Seda', N'Bal', 1, 1);`,
              ],
              "UNIQUE",
              `Kabul edilmez: ${no} numaralı öğrenci zaten var.`,
              "Birincil anahtar yinelenemez.",
            ],
            [
              [
                "INSERT INTO Urun (Ad, KategoriId, Fiyat, Stok)",
                `VALUES (N'Top', ${pick(r, [7, 8, 9])}, 80.00, 5);`,
              ],
              "FOREIGN KEY",
              "Kabul edilmez: böyle bir kategori yok.",
              "Yabancı anahtar, var olan bir KategoriId ister.",
            ],
            [
              [
                "INSERT INTO Ogrenci (OgrenciNo, Ad, Soyad, BolumId, Sinif)",
                "VALUES (108, N'Seda', N'Bal', 9, 1);",
              ],
              "FOREIGN KEY",
              "Kabul edilmez: 9 numaralı bölüm yok.",
              "BolumId var olan bir bölümü göstermelidir.",
            ],
            [
              ["INSERT INTO Uye (Eposta)", "VALUES (N'yeni@ornek.test');"],
              "NOT NULL",
              "Kabul edilmez: AdSoyad boş bırakılamaz.",
              "AdSoyad NOT NULL ve varsayılanı yok.",
            ],
          ] as [
            string[],
            "NOT NULL" | "UNIQUE" | "FOREIGN KEY" | null,
            string,
            string,
          ][]);
          const HEPSI = {
            "Kabul edilir.": "Tablonun kurallarını tek tek denetle.",
            "Kabul edilmez: metinler N ile yazılmış.":
              "N öneki doğru kullanımdır.",
            "Kabul edilmez: bütün sütunlar yazılmalı.":
              "NULL ya da varsayılan alabilen sütunlar yazılmayabilir.",
          };
          const tablo = kod[0]?.includes("Urun")
            ? [Kategori, Urun]
            : kod[0]?.includes("Uye")
              ? [Uye]
              : [Ogrenci];
          return {
            soru: "Bu komut kabul edilir mi?",
            kod,
            tablolar: tablo,
            dogru,
            yanlis: Object.fromEntries(
              Object.entries(HEPSI).filter(([x]) => x !== dogru),
            ),
            neden,
            denetim: { hata },
          };
        },
      ),
      bHavuz("INSERT hatasını oku", "Sütun sayısı, sırası ve türü uyuyor mu?", [
        {
          soru: "Komut neden hata verir?",
          kod: [
            "INSERT INTO Musteri (AdSoyad, Sehir)",
            "VALUES (N'Yasin Bal');",
          ],
          tablolar: [Musteri],
          dogru: "İki sütun yazılmış, tek değer verilmiş.",
          yanlis: {
            "MusteriId verilmemiş.": "Onu sunucu verir.",
            "Sehir NULL olamaz.":
              "Olabilir; ama yine de listede karşılığı yazılmalıdır.",
          },
          neden: "Ya Sehir listeden çıkarılır ya da NULL yazılır.",
        },
        {
          soru: "Üç değer listeli INSERT’in ikincisi yabancı anahtara takıldı. Kaç satır eklenir?",
          dogru: "Hiçbiri; tek komut bir bütündür.",
          yanlis: {
            "Bir; hatadan öncekiler kalır.":
              "Tek INSERT komutu kısmen uygulanmaz.",
            "İki; yalnız hatalı satır atlanır.":
              "SQL Server hatalı satırı kendiliğinden atlamaz.",
          },
          neden: "Üç ayrı INSERT yazılsaydı her biri ayrı değerlendirilirdi.",
        },
        {
          soru: "Sorgu çalıştı ama şehirler ad sütununda. Neden?",
          kod: [
            "INSERT INTO Musteri (AdSoyad, Sehir)",
            "SELECT Sehir, Ad",
            "FROM Tedarikci",
            "WHERE Sehir IS NOT NULL;",
          ],
          tablolar: [Musteri],
          dogru: "SELECT’in sütun sırası, INSERT listesiyle aynı değil.",
          yanlis: {
            "Sütunlar adlarına göre eşleşir.":
              "Eşleşme ada değil, sıraya göredir.",
            "INSERT … SELECT yalnız aynı tabloyla çalışır.":
              "Başka tablodan da eklenebilir.",
          },
          neden: "İkisi de metin olduğu için tür hatası da çıkmaz.",
        },
      ]),
    ],
    zor: [
      bHucre(
        "Ekle ve özetle",
        "Yeni satırları tabloya ekleyip hesabı yeniden yap.",
        (r) => {
          const y = pick(r, [YENI[3], YENI[4]] as typeof YENI);
          const n = int(r, 1, 3);
          const b = ekleS(y.t, y.s, y.d.slice(3 - n));
          const s = y.t === Urun ? pick(r, ["Stok", "Fiyat"]) : "Miktar";
          return {
            q: ardindan(b, (t) =>
              S({
                t,
                sec: [o(`${pick(r, ["SUM", "MAX", "MIN"])}(${s})`, "Sonuc")],
              }),
            ),
            tablolar: [y.t],
          };
        },
      ),
      bAdet(
        "Eklenen satır sorguda görünür mü?",
        "Yeni satırın koşula uyup uymadığını denetle.",
        (r) => {
          const y = pick(r, YENI.slice(1));
          const b = ekleS(y.t, y.s, y.d.slice(0, int(r, 1, 3)));
          const [s, k] = pick(
            r,
            y.t === Uye
              ? [
                  ["Eposta", bos("Eposta")],
                  ["Eposta", bos("Eposta", true)],
                ]
              : y.t === Musteri
                ? [
                    ["Sehir", bos("Sehir")],
                    ["Sehir", kk("Sehir", "=", "Ankara")],
                  ]
                : y.t === Urun
                  ? [
                      ["KategoriId", kk("KategoriId", "=", 4)],
                      ["Fiyat", kk("Fiyat", "<", 20)],
                      ["KategoriId", bos("KategoriId")],
                    ]
                  : [
                      ["Miktar", kk("Miktar", "<", 0)],
                      ["TedarikciId", bos("TedarikciId")],
                    ],
          ) as [string, Kosul];
          return {
            q: ardindan(b, (t) => S({ t, sec: [pkSu(t), s], kosul: k })),
            tablolar: [y.t],
          };
        },
      ),
      bSirala(
        "Kayıt sırası",
        "Birbirine bağlı yeni kayıtlar hangi sırayla eklenir?",
        "Yabancı anahtarın gösterdiği satır önce var olmalı.",
        (r) =>
          pick(r, [
            ["Musteri satırı", "Siparis satırı", "SiparisDetay satırı"],
            ["Kategori satırı", "Urun satırı", "SiparisDetay satırı"],
            [
              "Bolum satırı",
              "Ogrenci satırı",
              "DersKaydi satırı",
              "Devamsizlik satırı",
            ],
            ["Departman satırı", "Calisan satırı", "ProjeCalisan satırı"],
          ]),
      ),
    ],
    sources: [
      ms(
        "t-sql/statements/insert-transact-sql",
        "INSERT",
        "Sütun listesi, çoklu satır ve SELECT ile ekleme",
      ),
    ],
  }),
  ders({
    mod: "T09",
    ad: "update",
    why: "Fiyat değişti, müşteri taşındı, stok azaldı. Var olan satırı silip yeniden eklemek yerine yalnız değişen sütunu güncellersin.",
    use: "Fiyat güncelleme, stok düşme, durum değiştirme.",
    terms: [
      [
        "Güncelleme",
        "UPDATE",
        "Var olan satırların sütunlarını değiştiren komut.",
      ],
      ["Atama", "SET", "Hangi sütuna ne yazılacağını söyleyen bölüm."],
      [
        "Etkilenen satır sayısı",
        "rows affected",
        "Komutun değiştirdiği satır sayısı.",
      ],
    ],
    intro: [
      {
        h: "Hangi satır, hangi değer?",
        p: [
          "UPDATE tabloyu, SET yeni değeri, WHERE ise satırları seçer. WHERE’e uymayan satırlara dokunulmaz.",
        ],
        b: guncelle(Urun, [yap(Urun, "Fiyat", 14)], kk("UrunId", "=", 1)),
      },
      {
        h: "Eski değerden hesapla",
        p: [
          "SET’in sağ tarafında sütunun komuttan önceki değerini kullanabilirsin.",
        ],
        b: guncelle(
          Urun,
          [oynat(Urun, "Stok", "-", 5)],
          kk("KategoriId", "=", 1),
        ),
      },
    ],
    sahne: guncelle(
      Urun,
      [oynat(Urun, "Fiyat", "*", 1.1)],
      kk("KategoriId", "=", 3),
    ),
    details: [
      {
        h: "Önce SELECT ile dene",
        p: [
          "Aynı WHERE ile önce SELECT çalıştır. Gelen satırlar değiştirmek istediklerinse UPDATE yaz.",
        ],
        b: S({
          t: Urun,
          sec: ["UrunId", "Ad", "Fiyat"],
          kosul: kk("KategoriId", "=", 3),
        }),
      },
      {
        h: "Birden çok sütun",
        p: [
          "Atamalar virgülle ayrılır. Sağ taraftaki bütün sütunlar komuttan önceki değerleriyle okunur; bir atama diğerini etkilemez.",
        ],
        b: guncelle(
          Urun,
          [oynat(Urun, "Fiyat", "+", 5), yap(Urun, "Stok", 0)],
          kk("UrunId", "=", 8),
        ),
      },
      {
        h: "Başka tabloya bakarak güncellemek",
        p: [
          "T-SQL’de UPDATE’e FROM ve JOIN eklenebilir. Bir satır birden çok eşle birleşirse hangisinin kullanılacağı belirsizdir; önce eşlerin tekil olduğunu doğrula.",
        ],
        kod: [
          "UPDATE u",
          "SET u.Fiyat = u.Fiyat * 1.10",
          "FROM Urun AS u",
          "INNER JOIN Kategori AS k ON k.KategoriId = u.KategoriId",
          "WHERE k.Ad = N'Temizlik';",
        ],
      },
    ],
    realWorld: [
      "Satış tamamlanınca ürünün stoğu düşülür.",
      "Yıl sonunda bir departmanın maaşlarına aynı oranda zam uygulanır.",
    ],
    mistakes: [
      [
        "SET Fiyat = 50 AND Stok = 10 yazmak",
        "WHERE’deki AND ile karıştırılır.",
        "Atamalar virgülle ayrılır: SET Fiyat = 50, Stok = 10.",
      ],
      [
        "NULL olan sütunu artırmaya çalışmak",
        "NULL sıfır sanılır.",
        "NULL + 5 yine NULL’dur. Gerekirse ISNULL(Sutun, 0) + 5 yaz.",
      ],
    ],
    kolay: [
      bHucre(
        "Kaç satır etkilenir?",
        "WHERE koşuluna uyan satırları say.",
        (r) => {
          const [t, s, l] = pick(r, SAYI);
          const b = guncelle(
            t,
            [oynat(t, s, "+", pick(r, l))],
            kosulSec(r, t, s),
          );
          return {
            q: etkilenen(b, uyanSayisi(b)),
            tablolar: [t],
            tuzak: [
              [t.satirlar.length, "WHERE koşuluna uymayan satırlar değişmez."],
            ],
          };
        },
      ),
      bHucre("Yeni değeri bul", "Eski değeri SET’teki hesaba koy.", (r) => {
        const [t, s, l] = pick(r, SAYI);
        const x = birSatir(r, t);
        const b = guncelle(
          t,
          [oynat(t, s, pick(r, ["+", "-"]), pick(r, l))],
          kosulSec(r, t, s),
        );
        return {
          q: ardindan(b, (y) =>
            S({ t: y, sec: [s], kosul: kk(pkSu(t), "=", x[0] ?? null) }),
          ),
          tablolar: [t],
          soru: "Güncellemeden sonra SELECT ne verir? Satır koşula uymuyorsa eski değer kalır.",
        };
      }),
      bSatirlar(
        "Değişecek satırları işaretle",
        "WHERE koşulunu her satırda dene.",
        (r) => {
          const [t, s, l] = pick(r, SAYI);
          const k = kosulSec(r, t, s);
          const b = guncelle(t, [oynat(t, s, "+", pick(r, l))], k);
          return {
            soru: "Bu komut hangi satırları değiştirir?",
            kod: b.sql,
            tablo: t,
            cevap: uyanlar(t, k),
            degisen: b.degisen,
            neden: t.satirlar.map(
              (x, i) =>
                `${i + 1}. satır: ${kosulSonucu(t, k, x).adimlar.join("; ")}.`,
            ),
          };
        },
      ),
    ],
    orta: [
      bSonHal("Hangi UPDATE?", "Kaç satır, hangi yönde değişmiş?", (r) => {
        const [t, s, l] = pick(r, SAYI);
        const n = pick(r, l);
        const k = kosulSec(r, t, s);
        return {
          t,
          dogru: guncelle(t, [oynat(t, s, "+", n)], k),
          yanlis: [
            [
              guncelle(t, [yap(t, s, n)], k),
              "Değer artırılmamış, sabit yazılmış.",
            ],
            [
              guncelle(t, [oynat(t, s, "+", n)]),
              "WHERE yok; bütün satırlar değişir.",
            ],
            [guncelle(t, [oynat(t, s, "-", n)], k), "Değer azaltılmış."],
          ],
        };
      }),
      bBosluk(
        "SET bölümünü yaz",
        "Sütunun eski değerini sağ tarafta kullan.",
        (r) => {
          const [t, s, l] = pick(r, SAYI);
          const n = pick(r, l);
          const op = pick(r, ["+", "-"] as const);
          const k = kk(pkSu(t), "=", birSatir(r, t)[0] ?? null);
          const p = `SET ${s} = ${s} ${op} ${n}`;
          return {
            q: guncelle(t, [oynat(t, s, op, n)], k),
            bosluk: [
              op === "+"
                ? [p, `SET ${s} = ${n} + ${s}`, `SET ${s} += ${n}`]
                : [p, `SET ${s} -= ${n}`],
            ],
            istek: `Seçilen satırın ${s} değerini ${n} ${op === "+" ? "artır" : "azalt"}.`,
            neden: "Sağ taraftaki sütun, komuttan önceki değeri verir.",
            tuzak: [
              [
                0,
                [`SET ${s} = ${n}`],
                "Bu, değeri değiştirmez; doğrudan yerine yazar.",
              ],
            ],
          };
        },
      ),
      bHavuz(
        "UPDATE’i düzelt",
        "Atamalar arasında ne yazılır, koşul nerede durur?",
        [
          {
            soru: "Komut neden hata verir?",
            kod: [
              "UPDATE Urun",
              "SET Fiyat = 50 AND Stok = 10",
              "WHERE UrunId = 5;",
            ],
            tablolar: [Urun],
            dogru: "Atamalar AND ile değil, virgülle ayrılır.",
            yanlis: {
              "Tek komutta iki sütun değiştirilemez.":
                "Virgülle istenen kadar sütun yazılabilir.",
              "WHERE, SET’ten önce gelmeli.": "Sıra UPDATE, SET, WHERE’dir.",
            },
            neden: "SET Fiyat = 50, Stok = 10 yazılır.",
          },
          {
            soru: "UPDATE çalıştı, ama “0 rows affected” yazdı. En olası neden nedir?",
            dogru: "WHERE koşuluna uyan satır yok.",
            yanlis: {
              "Tablo salt okunurdur.": "O zaman hata alınırdı.",
              "Yeni değer eskisiyle aynıdır.":
                "Aynı değer yazılsa da satır etkilenmiş sayılır.",
            },
            neden:
              "Hata olmaması, değişiklik yapıldığını göstermez. Etkilenen satır sayısını her zaman denetle.",
          },
          {
            soru: "UPDATE DersKaydi SET Vize = Final, Final = Vize ne yapar?",
            dogru: "İki sütunun değerleri yer değiştirir.",
            yanlis: {
              "İkisi de Final değerini alır.":
                "Sağ taraflar komuttan önceki değerlerle okunur.",
              "Döngüye girer.": "Her satır bir kez güncellenir.",
            },
            neden: "T-SQL’de atamalar aynı anda yapılmış gibi değerlendirilir.",
          },
        ],
      ),
    ],
    zor: [
      bHucre("Güncelle ve özetle", "Önce tablonun son hâlini yaz.", (r) => {
        const [t, s, l] = pick(r, SAYI);
        const b = guncelle(
          t,
          [oynat(t, s, pick(r, ["+", "-"]), pick(r, l))],
          kosulSec(r, t, s),
        );
        return {
          q: ardindan(b, (y) =>
            S({
              t: y,
              sec: [o(`${pick(r, ["SUM", "MAX", "MIN"])}(${s})`, "Sonuc")],
            }),
          ),
          tablolar: [t],
        };
      }),
      bAdet(
        "Koşula sonradan uyanlar",
        "Güncelleme bir satırı koşulun dışına çıkarabilir.",
        (r) => {
          const [t, s, l] = pick(r, SAYI);
          const v = birSatir(r, t)[sno(t, s)] as number;
          const k = kk(s, pick(r, [">=", "<="]), v);
          const b = guncelle(
            t,
            [oynat(t, s, pick(r, ["+", "-"]), pick(r, l))],
            k,
          );
          return {
            q: ardindan(b, (y) => S({ t: y, sec: [pkSu(t), s], kosul: k })),
            tablolar: [t],
            tuzak: [
              [
                uyanSayisi(b),
                "Bu, güncellenen satır sayısı. SELECT yeni değerlere bakar.",
              ],
            ],
          };
        },
      ),
      bHucre("NULL’u güncellemek", "NULL + sayı yine NULL’dur.", (r) => {
        const s = pick(r, ["Vize", "Final"]);
        const n = pick(r, [5, 10]);
        const duz = pick(r, [true, false]);
        const b = guncelle(DersKaydi, [
          duz
            ? oynat(DersKaydi, s, "+", n)
            : {
                s,
                sql: `ISNULL(${s}, 0) + ${n}`,
                f: (al) => Number(al(s) ?? 0) + n,
              },
        ]);
        return {
          q: ardindan(b, (y) =>
            S({
              t: y,
              sec: [o(`COUNT(${s})`, "Dolu"), o(`SUM(${s})`, "Toplam")],
            }),
          ),
          yer: [
            [0, 0],
            [0, 1],
          ],
          tablolar: [DersKaydi],
        };
      }),
    ],
    sources: [
      ms(
        "t-sql/queries/update-transact-sql",
        "UPDATE",
        "SET, WHERE ve FROM kullanımı",
      ),
    ],
  }),
  ders({
    mod: "T09",
    ad: "delete",
    why: "Yanlış girilen bir hareket ya da süresi geçmiş kayıtlar tablodan kaldırılır. DELETE satırın tamamını siler; tek bir hücreyi boşaltmaz.",
    use: "Hatalı kayıt düzeltme, eski kayıt temizliği ve üyelik iptali.",
    terms: [
      ["Silme", "DELETE", "Koşula uyan satırları tablodan kaldıran komut."],
      [
        "Başvuru bütünlüğü",
        "referential integrity",
        "Yabancı anahtarın var olan bir satırı göstermesi kuralı.",
      ],
      [
        "Yumuşak silme",
        "soft delete",
        "Satırı silmek yerine pasif olarak işaretleme.",
      ],
    ],
    intro: [
      {
        h: "Satırı kaldır",
        p: [
          "WHERE koşuluna uyan satırlar silinir. Bir hücreyi boşaltmak istiyorsan DELETE değil, UPDATE … SET sütun = NULL kullanırsın.",
        ],
        b: sil(StokHareketi, kk("Miktar", "<", 0)),
      },
      {
        h: "Bağlı kayıt varsa silinmez",
        p: [
          "1 numaralı kategoriyi gösteren ürünler var. Kategoriyi silmek ürünleri sahipsiz bırakacağı için SQL Server hata verir. Önce bağlı satırları taşı ya da sil.",
        ],
        iliski: { cocuk: Urun, fk: "KategoriId", ana: Kategori },
      },
    ],
    sahne: sil(ProjeCalisan, kk("Saat", "<", 50)),
    details: [
      {
        h: "Önce SELECT",
        p: [
          "DELETE yerine SELECT * yazıp aynı koşulu çalıştır. Silinecek satırları gör, sonra sil.",
        ],
        b: S({ t: StokHareketi, sec: "*", kosul: kk("Miktar", "<", 0) }),
      },
      {
        h: "Zincirleme silme",
        p: [
          "Yabancı anahtar ON DELETE CASCADE ile kurulduysa ana satır silinince bağlı satırlar da silinir. Kolaydır ama beklenmeyen kayıtları da götürebilir; bilerek kullan.",
        ],
      },
      {
        h: "Silmek yerine işaretlemek",
        p: [
          "Geçmişi korumak gerekiyorsa satırı silmeyip Aktif = 0 yazabilirsin. Sorgularında WHERE Aktif = 1 koşulunu unutmamalısın.",
        ],
      },
    ],
    realWorld: [
      "Üyelik iptalinde önce bağlı kayıtlar incelenir, çoğu zaman hesap pasif yapılır.",
      "Günlük kayıtları, saklama süresi dolunca tarihe göre silinir.",
    ],
    mistakes: [
      [
        "DELETE Fiyat FROM Urun WHERE … yazmak",
        "Tek sütun silinebilir sanılır.",
        "Hücreyi boşaltmak için UPDATE kullan.",
      ],
      [
        "Yabancı anahtar hatasını kısıtı kaldırarak geçmek",
        "Hata engel gibi görünür.",
        "Kısıt seni sahipsiz kayıtlardan korur. Önce bağlı satırları çöz.",
      ],
    ],
    kolay: [
      bSatirlar("Silinecek satırlar", "Koşulu her satırda dene.", (r) => {
        const [t, s] = pick(r, YAPRAK);
        const k = kosulSec(r, t, s);
        const b = sil(t, k);
        return {
          soru: "Bu komut hangi satırları siler?",
          kod: b.sql,
          tablo: t,
          cevap: uyanlar(t, k),
          degisen: b.degisen,
          neden: t.satirlar.map(
            (x, i) =>
              `${i + 1}. satır: ${kosulSonucu(t, k, x).adimlar.join("; ")}.`,
          ),
        };
      }),
      bHucre("Geriye kaç satır kalır?", "Silinenleri toplamdan çıkar.", (r) => {
        const [t, s] = pick(r, YAPRAK);
        const b = sil(t, kosulSec(r, t, s));
        return {
          q: ardindan(b, (y) => S({ t: y, sec: [o("COUNT(*)", "Kalan")] })),
          tablolar: [t],
          tuzak: [
            [uyanSayisi(b), "Bu silinen satır sayısı; kalanlar soruluyor."],
          ],
        };
      }),
      siniflaSor(
        "DELETE mi, UPDATE mi?",
        "Her iş için komutu seç.",
        "Satır tamamen mi gidecek?",
        () => ({
          siniflar: ["DELETE", "UPDATE", "INSERT"],
          durumlar: [
            [
              "Yanlış girilen stok hareketini kaldırmak",
              "DELETE",
              "Satır tamamen gider.",
            ],
            [
              "Müşterinin şehrini boşaltmak",
              "UPDATE",
              "SET Sehir = NULL yazılır.",
            ],
            [
              "Üyeyi pasif olarak işaretlemek",
              "UPDATE",
              "Satır kalır, bir sütun değişir.",
            ],
            [
              "İptal edilen izni listeden çıkarmak",
              "DELETE",
              "Kayıt kaldırılır.",
            ],
            ["Yeni gelen ürünü kaydetmek", "INSERT", "Yeni satır gerekir."],
            [
              "Kitabın iade tarihini yazmak",
              "UPDATE",
              "Var olan satır değişir.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bSec(
        "Silinebilir mi?",
        "Silinecek satırı gösteren yabancı anahtar var mı?",
        (r) => {
          const x = pick(r, [
            {
              t: Kategori,
              ad: "Kategori",
              pk: "KategoriId",
              v: 1,
              c: Urun,
              h: true,
            },
            {
              t: Kategori,
              ad: "Kategori",
              pk: "KategoriId",
              v: 4,
              c: Urun,
              h: false,
            },
            {
              t: Musteri,
              ad: "Musteri",
              pk: "MusteriId",
              v: 4,
              c: null,
              h: false,
            },
            { t: Uye, ad: "Uye", pk: "UyeId", v: 3, c: Odunc, h: false },
            { t: Uye, ad: "Uye", pk: "UyeId", v: 1, c: Odunc, h: true },
            { t: Kitap, ad: "Kitap", pk: "KitapId", v: 2, c: Odunc, h: false },
            { t: Kitap, ad: "Kitap", pk: "KitapId", v: 4, c: Odunc, h: true },
          ]);
          const evet = "Evet; bu satırı gösteren kayıt yok.";
          const hayir =
            "Hayır; bağlı kayıt olduğu için yabancı anahtar hatası verir.";
          return {
            soru: "Bu komut çalışır mı?",
            kod: [`DELETE FROM ${x.ad}`, `WHERE ${x.pk} = ${x.v};`],
            tablolar: x.c ? [x.t, x.c] : [x.t, Siparis],
            dogru: x.h ? hayir : evet,
            yanlis: {
              [x.h ? evet : hayir]: "Bağlı tabloda bu numarayı ara.",
              "Evet; bağlı kayıtlar da kendiliğinden silinir.":
                "Bu yalnız ON DELETE CASCADE ile kurulmuş anahtarlarda olur; örnek veritabanında yok.",
            },
            neden: x.h
              ? `${x.c?.ad} tablosunda ${x.v} numarasını gösteren satır var.`
              : "Yabancı anahtar kuralı bozulmaz.",
            denetim: { hata: x.h ? "FOREIGN KEY" : null },
          };
        },
      ),
      bSonHal("Hangi DELETE?", "Hangi satırlar kaybolmuş?", (r) => {
        const [t, s] = pick(r, YAPRAK);
        const v = birSatir(r, t)[sno(t, s)] ?? null;
        const l = (["=", "<>", ">", "<", ">=", "<="] as const).map((op) =>
          sil(t, kk(s, op, v)),
        );
        const i = int(r, 0, 5);
        return {
          t,
          dogru: l[i] as Betik,
          yanlis: l
            .filter((_, j) => j !== i)
            .slice(0, 3)
            .map((b) => [b, "Koşulu tabloda dene; başka satırlar silinir."]),
        };
      }),
      bBosluk(
        "Silme koşulu",
        "Önce hangi satırların gideceğini söyle.",
        (r) => {
          const [t, k, p, istek, tuzak] = pick(r, [
            [
              StokHareketi,
              bos("TedarikciId"),
              "TedarikciId IS NULL",
              "Tedarikçisi olmayan hareketleri sil.",
              "TedarikciId = NULL",
            ],
            [
              Odunc,
              bos("IadeTarihi", true),
              "IadeTarihi IS NOT NULL",
              "İadesi tamamlanmış ödünç kayıtlarını sil.",
              "IadeTarihi <> NULL",
            ],
            [
              ProjeCalisan,
              kk("Saat", "<", 50),
              "Saat < 50",
              "50 saatten az çalışılan atamaları sil.",
              "Saat > 50",
            ],
            [
              Izin,
              kk("Tur", "=", "Hastalık"),
              "Tur = N'Hastalık'",
              "Hastalık izinlerini sil.",
              "Tur <> N'Hastalık'",
            ],
            [
              SiparisDetay,
              kk("SiparisId", "=", 103),
              "SiparisId = 103",
              "103 numaralı siparişin satırlarını sil.",
              "DetayId = 103",
            ],
          ] as [Tablo, Kosul, string, string, string][]);
          return {
            q: sil(t, k),
            bosluk: [[p]],
            istek,
            neden: "Yalnız bu koşula uyan satırlar silinir.",
            tuzak: [[0, [tuzak], "Bu koşul istenen satırları seçmez."]],
          };
        },
      ),
    ],
    zor: [
      bSirala(
        "Silme sırası",
        "Yabancı anahtar hatası almadan hangi sırayla silersin?",
        "Önce gösteren satırlar, sonra gösterilen satır silinir.",
        (r) =>
          pick(r, [
            ["SiparisDetay satırları", "Siparis satırı", "Musteri satırı"],
            ["Devamsizlik satırları", "DersKaydi satırları", "Ogrenci satırı"],
            ["Odunc satırları", "Kitap satırı"],
            [
              "ProjeCalisan ve Izin satırları",
              "Calisan satırı",
              "Departman satırı",
            ],
          ]),
      ),
      bHucre("Sil ve özetle", "Kalan satırlarla hesabı yeniden yap.", (r) => {
        const [t, s] = pick(r, YAPRAK.slice(0, 5));
        const h =
          t === StokHareketi ? "Miktar" : t === ProjeCalisan ? "Saat" : "Adet";
        const b = sil(t, kosulSec(r, t, s));
        const kalan = (b.degisen?.satirlar.length ?? 0) > 0;
        return {
          q: ardindan(kalan ? b : sil(t, kk(pkSu(t), "=", 1)), (y) =>
            S({
              t: y,
              sec: [o(`${pick(r, ["SUM", "MAX", "MIN"])}(${h})`, "Sonuc")],
            }),
          ),
          tablolar: [t],
        };
      }),
      bHavuz("Silme kararı", "Veriye sonradan ihtiyaç olabilir mi?", [
        {
          soru: "İşten ayrılan çalışanın geçmiş proje kayıtları raporlarda kalmalı. Ne yaparsın?",
          dogru:
            "Çalışanı silmem; pasif olduğunu gösteren bir sütunu güncellerim.",
          yanlis: {
            "Proje kayıtlarını silip çalışanı silerim.":
              "Geçmiş raporlar değişir.",
            "Yabancı anahtarı kaldırıp çalışanı silerim.":
              "Proje kayıtları sahipsiz kalır.",
          },
          neden: "Bu yönteme yumuşak silme denir.",
        },
        {
          soru: "DELETE … WHERE Tarih < '2026-11-05' ayın 5’indeki kaydı siler mi?",
          dogru: "Hayır; yalnız ondan önceki tarihler silinir.",
          yanlis: {
            "Evet; belirtilen gün dahildir.": "< işareti sınırı içermez.",
            "Sütun date olduğu için hata verir.":
              "Tarih metni date türüne dönüştürülür.",
          },
          neden: "Sınırı katmak için <= yazılır.",
        },
        {
          soru: "Koşul sütununda NULL olan satırlar, WHERE Final < 50 ile silinir mi?",
          tablolar: [DersKaydi],
          dogru: "Hayır; karşılaştırma bilinmiyor çıkar.",
          yanlis: {
            "Evet; NULL 0 kabul edilir.": "NULL sayı değildir.",
            "Evet; NULL her koşula uyar.":
              "NULL hiçbir karşılaştırmada doğru vermez.",
          },
          neden: "Onları da silmek istersen OR Final IS NULL eklersin.",
        },
      ]),
    ],
    sources: [
      ms(
        "t-sql/statements/delete-transact-sql",
        "DELETE",
        "WHERE ve yabancı anahtar",
      ),
      ms(
        "relational-databases/tables/primary-and-foreign-key-constraints",
        "Primary and Foreign Key Constraints",
        "Zincirleme silme",
      ),
    ],
  }),
  ders({
    mod: "T09",
    ad: "where-unutmanin-sonucu",
    why: "UPDATE Calisan SET Maas = 50000; komutu hata vermez. Bütün çalışanların maaşını aynı yapar. Veritabanında en pahalı hatalardan biri, unutulmuş bir WHERE’dir.",
    use: "Canlı veritabanında elle yapılan her değişiklik.",
    terms: [
      [
        "Ön denetim",
        "dry check",
        "Değişiklikten önce aynı koşulla SELECT çalıştırma.",
      ],
      [
        "İşlem",
        "transaction",
        "Birlikte onaylanan ya da geri alınan komutlar.",
      ],
      ["Geri alma", "ROLLBACK", "Açık işlemdeki değişiklikleri iptal etme."],
    ],
    intro: [
      {
        h: "WHERE yoksa bütün tablo",
        p: [
          "SQL Server uyarı vermez, onay istemez. Komut geçerlidir ve altı satırın altısını da değiştirir.",
        ],
        b: guncelle(Calisan, [yap(Calisan, "Maas", 50000)]),
      },
      {
        h: "Güvenli değişiklik sırası",
        p: [
          "1. Aynı WHERE ile SELECT çalıştır ve satırları say. 2. BEGIN TRANSACTION ile işlem aç. 3. UPDATE ya da DELETE çalıştır. 4. Etkilenen satır sayısını karşılaştır. 5. Doğruysa COMMIT, değilse ROLLBACK yaz.",
        ],
        kod: [
          "BEGIN TRANSACTION;",
          "UPDATE Calisan",
          "SET Maas = 50000",
          "WHERE CalisanId = 4;",
          "SELECT @@ROWCOUNT AS Etkilenen;",
          "-- 1 bekliyorduk: doğruysa COMMIT, değilse ROLLBACK",
          "ROLLBACK TRANSACTION;",
        ],
      },
    ],
    sahne: guncelle(
      Calisan,
      [yap(Calisan, "Maas", 50000)],
      kk("CalisanId", "=", 4),
    ),
    details: [
      {
        h: "Eksik koşul da aynı kadar tehlikeli",
        p: [
          "WHERE yazılmış olması yetmez. Aşağıdaki koşul 101 numaralı siparişi değil, 101’den büyük bütün siparişlerin satırlarını siler.",
        ],
        b: sil(SiparisDetay, kk("SiparisId", ">", 101)),
      },
      {
        h: "Birincil anahtar en güvenli koşuldur",
        p: [
          "Tek kaydı değiştiriyorsan koşula birincil anahtarı yaz. AdSoyad ile yazarsan aynı adlı iki kişiyi birden değiştirebilirsin.",
        ],
        b: guncelle(
          Musteri,
          [yap(Musteri, "Sehir", "Eskişehir")],
          kk("AdSoyad", "=", "Ayla Demir"),
        ),
      },
      {
        h: "İşlem açık değilse",
        p: [
          "SQL Server varsayılan olarak her komutu kendiliğinden onaylar. Komut bittikten sonra ROLLBACK yazmak bir şey geri getirmez; yedekten dönmek gerekir.",
        ],
      },
    ],
    realWorld: [
      "Ekipler, canlı veride değişiklik komutunu ikinci bir kişiye okutur.",
      "Kritik değişikliklerden önce yedek ya da etkilenecek satırların kopyası alınır.",
    ],
    mistakes: [
      [
        "Betiğin yalnız ilk satırlarını seçip çalıştırmak",
        "Editör seçili metni çalıştırır.",
        "WHERE seçimin dışında kalırsa bütün tablo değişir. Komutun tamamını seç; önce BEGIN TRANSACTION yaz.",
      ],
      [
        "Etkilenen satır sayısına bakmamak",
        "Hata yoksa iş doğru sanılır.",
        "SELECT ile saydığın sayıyla karşılaştır.",
      ],
    ],
    kolay: [
      bHucre(
        "WHERE’li mi, WHERE’siz mi?",
        "Koşul yoksa bütün satırlar etkilenir.",
        (r) => {
          const [t, s, l] = pick(r, SAYI);
          const b = guncelle(
            t,
            [oynat(t, s, "+", pick(r, l))],
            pick(r, [
              undefined,
              undefined,
              kk(pkSu(t), "=", birSatir(r, t)[0] ?? null),
              kosulSec(r, t, s),
            ]),
          );
          return {
            q: etkilenen(b, uyanSayisi(b)),
            tablolar: [t],
            tuzak: [
              [1, "Yalnız birincil anahtara eşitlik tek satırı garanti eder."],
            ],
          };
        },
      ),
      siniflaSor(
        "Kaç kayıt değişebilir?",
        "Koşul, en çok bir satırı mı seçer?",
        "Birincil anahtara eşitlik tek satırı garanti eder.",
        () => ({
          siniflar: ["En çok bir satır", "Birden çok olabilir"],
          durumlar: [
            [
              "WHERE MusteriId = 3",
              "En çok bir satır",
              "Birincil anahtar benzersizdir.",
            ],
            [
              "WHERE AdSoyad = N'Ayla Demir'",
              "Birden çok olabilir",
              "Aynı adlı iki müşteri var.",
            ],
            ["WHERE yazılmamış", "Birden çok olabilir", "Bütün tablo değişir."],
            [
              "WHERE CalisanId = 4",
              "En çok bir satır",
              "Birincil anahtar benzersizdir.",
            ],
            [
              "WHERE CalisanId > 4",
              "Birden çok olabilir",
              "Aralık birden çok satır içerir.",
            ],
            [
              "WHERE CalisanId = 4 OR Maas < 50000",
              "Birden çok olabilir",
              "OR koşulu genişletir.",
            ],
          ],
        }),
      ),
      bSirala(
        "Güvenli sıra",
        "Canlı veride güvenli değişiklik sırası nedir?",
        "Önce bak, sonra değiştir, sayıyı denetle, en son onayla.",
        (r) =>
          pick(r, [
            [
              "Aynı koşulla SELECT çalıştır",
              "BEGIN TRANSACTION",
              "UPDATE … WHERE …",
              "Etkilenen satır sayısını denetle",
              "COMMIT TRANSACTION",
            ],
            [
              "Aynı koşulla SELECT çalıştır",
              "BEGIN TRANSACTION",
              "DELETE … WHERE …",
              "Sayı beklenenden çok",
              "ROLLBACK TRANSACTION",
            ],
          ]),
      ),
    ],
    orta: [
      bSonHal("Ne ters gitti?", "Değişen satır sayısı kaç?", (r) => {
        const [t, s, l] = pick(r, SAYI);
        const n = pick(r, l);
        const id = birSatir(r, t)[0] ?? null;
        const l2: [Betik, string][] = [
          [
            guncelle(t, [oynat(t, s, "+", n)]),
            "Bu komut bütün satırları değiştirir.",
          ],
          [
            guncelle(t, [oynat(t, s, "+", n)], kk(pkSu(t), "=", id)),
            "Bu komut tek satırı değiştirir.",
          ],
          [
            guncelle(t, [oynat(t, s, "+", n)], kk(pkSu(t), ">=", id)),
            "Bu komut numaradan başlayarak sonrakileri de değiştirir.",
          ],
          [
            guncelle(t, [oynat(t, s, "+", n)], kk(pkSu(t), "<>", id)),
            "Bu komut o satır dışındakileri değiştirir.",
          ],
        ];
        const d = int(r, 0, 3);
        return {
          t,
          dogru: (l2[d] as [Betik, string])[0],
          yanlis: l2.filter((_, i) => i !== d),
        };
      }),
      bHucre(
        "Ön denetim kaç satır gösterir?",
        "UPDATE ile aynı WHERE kullanılır.",
        (r) => {
          const [t, s] = pick(r, [
            ...SAYI.map(([a, b]) => [a, b]),
            ...YAPRAK,
          ] as [Tablo, string][]);
          const k = kosulSec(r, t, s);
          return { q: S({ t, sec: [o("COUNT(*)", "Etkilenecek")], kosul: k }) };
        },
      ),
      bBosluk("Koşulu güvenli yaz", "Tek kaydı en kesin biçimde seç.", (r) => {
        const [t, s, d, ad] = pick(r, [
          [Musteri, "Sehir", "Adana", 1],
          [Calisan, "Pozisyon", "Uzman", 1],
          [Ogrenci, "Sehir", "Mersin", 1],
          [Kitap, "Yazar", "Selin Acar", 1],
        ] as [Tablo, string, string, number][]);
        const satir = birSatir(r, t);
        const p = `WHERE ${pkSu(t)} = ${satir[0]}`;
        return {
          q: guncelle(t, [yap(t, s, d)], kk(pkSu(t), "=", satir[0] ?? null)),
          bosluk: [[p]],
          istek: `Yalnız “${satir[ad]}${t === Ogrenci ? ` ${satir[2]}` : ""}” kaydını değiştir (numarası ${satir[0]}). Koşulu birincil anahtarla yaz.`,
          neden: "Birincil anahtar tek satırı garanti eder; ad yinelenebilir.",
          tuzak: [
            [
              0,
              [`WHERE ${t.sutunlar[1]?.ad} = N'${satir[1]}'`],
              "Aynı adı taşıyan başka kayıt da değişebilir. Birincil anahtarı kullan.",
            ],
          ],
        };
      }),
    ],
    zor: [
      bHavuz("Kaza anı", "İşlem açık mı, onaylandı mı?", [
        {
          soru: "Açık bir işlemde DELETE çalıştırdın; 1 satır beklerken 640 satır etkilendi. İlk adım nedir?",
          dogru: "ROLLBACK TRANSACTION çalıştırmak",
          yanlis: {
            "COMMIT edip satırları yeniden eklemek":
              "Silinen veriler elinde olmayabilir.",
            "Pencereyi açık bırakıp yardım aramak":
              "Açık işlem kilit tutar ve başkalarını bekletir.",
          },
          neden: "İşlem onaylanmadığı için değişiklik tamamen geri alınır.",
        },
        {
          soru: "İşlem açmadan UPDATE çalıştırdın ve WHERE’i unuttun. ROLLBACK işe yarar mı?",
          dogru: "Hayır; komut bitince kendiliğinden onaylandı.",
          yanlis: {
            "Evet; son komut her zaman geri alınabilir.":
              "Yalnız açık işlem geri alınır.",
            "Evet; pencere kapatılmadıysa.":
              "Pencerenin açık olması işlem açmaz.",
          },
          neden:
            "Eski değerler yedekten ya da daha önce alınan kopyadan getirilir.",
        },
        {
          soru: "SELECT 1 satır gösterdi, UPDATE 3 satır etkiledi. En olası neden nedir?",
          dogru: "İki komutun WHERE koşulu aynı değildi.",
          yanlis: {
            "UPDATE her satırı üç kez yazar.": "Her satır bir kez güncellenir.",
            "SELECT yinelenen satırları gizler.":
              "DISTINCT yazılmadıkça gizlemez.",
          },
          neden:
            "Koşulu kopyalayıp aynen kullan; araya veri eklenmiş olma olasılığını da denetle.",
        },
      ]),
      bHucre(
        "Yanlış koşulun bedeli",
        "Yanlış komuttan sonra toplamı hesapla, sonra doğrusuyla farkını düşün.",
        (r) => {
          const [t, s, l] = pick(r, SAYI.slice(0, 4));
          const n = pick(r, l);
          const k = pick(r, [
            undefined,
            kk(pkSu(t), ">=", birSatir(r, t)[0] ?? null),
          ]);
          return {
            q: ardindan(guncelle(t, [oynat(t, s, "+", n)], k), (y) =>
              S({ t: y, sec: [o(`SUM(${s})`, "Toplam")] }),
            ),
            tablolar: [t],
            tuzak: [
              [
                t.satirlar.reduce((a, x) => a + Number(x[sno(t, s)]), n),
                "Bu, yalnız tek satır değişseydi çıkacak toplam.",
              ],
            ],
          };
        },
      ),
      bSatirlar(
        "OR koşulu genişletir",
        "Koşullardan biri doğruysa satır silinir.",
        (r) => {
          const [t, s] = pick(r, YAPRAK.slice(0, 3));
          const k: Kosul = {
            t: pick(r, ["veya", "ve"]),
            a: kk(pkSu(t), "=", birSatir(r, t)[0] ?? null),
            b: kk(s, pick(r, [">=", "<"]), birSatir(r, t)[sno(t, s)] ?? null),
          };
          const b = sil(t, k);
          return {
            soru: "Bu komut hangi satırları siler?",
            kod: b.sql,
            tablo: t,
            cevap: uyanlar(t, k),
            degisen: b.degisen,
            neden: t.satirlar.map(
              (x, i) =>
                `${i + 1}. satır: ${kosulSonucu(t, k, x).adimlar.join("; ")}.`,
            ),
          };
        },
      ),
    ],
    sources: [
      ms("t-sql/queries/update-transact-sql", "UPDATE", "WHERE yazılmadığında"),
      ms(
        "t-sql/language-elements/begin-transaction-transact-sql",
        "BEGIN TRANSACTION",
        "Geri alma",
      ),
    ],
  }),
  ders({
    mod: "T09",
    ad: "output-ve-truncate",
    why: "Bin kaydı güncelledin. Hangilerinin değiştiğini ve eski değerlerini ayrıca sorgulamak yerine komutun kendisinden isteyebilirsin. OUTPUT bunu yapar. TRUNCATE ise tabloyu tek seferde boşaltır.",
    use: "Değişiklik günlüğü, verilen kimlik numaralarını okuma ve deneme tablolarını boşaltma.",
    terms: [
      [
        "OUTPUT",
        "output clause",
        "Komutun etkilediği satırları sonuç olarak döndüren bölüm.",
      ],
      [
        "inserted ve deleted",
        "inserted, deleted",
        "Satırın yeni ve eski hâlini gösteren sözde tablolar.",
      ],
      [
        "TRUNCATE TABLE",
        "truncate",
        "Tablonun bütün satırlarını kaldıran, WHERE kabul etmeyen komut.",
      ],
    ],
    intro: [
      {
        h: "Eski ve yeni değeri birlikte gör",
        p: [
          "deleted satırın komuttan önceki, inserted sonraki hâlidir. UPDATE’te ikisi de, INSERT’te yalnız inserted, DELETE’te yalnız deleted doludur.",
        ],
        b: ciktili(Urun, "Fiyat", 5, 3),
      },
      {
        h: "Tabloyu boşalt",
        p: [
          "TRUNCATE TABLE bütün satırları kaldırır ve IDENTITY sayacını başa alır. WHERE yazılamaz.",
        ],
        kod: ["TRUNCATE TABLE GunlukGecici;"],
      },
    ],
    sahne: ciktili(Urun, "Stok", 10, 1),
    details: [
      {
        h: "DELETE ile TRUNCATE farkı",
        p: ["İkisi de tabloyu boşaltabilir, ama farklı davranırlar."],
        tablo: {
          head: ["Özellik", "DELETE", "TRUNCATE TABLE"],
          rows: [
            ["WHERE", "Yazılabilir", "Yazılamaz"],
            [
              "IDENTITY sayacı",
              "Kaldığı yerden sürer",
              "Başlangıç değerine döner",
            ],
            ["DELETE tetikleyicisi", "Çalışır", "Çalışmaz"],
            [
              "Yabancı anahtarın gösterdiği tablo",
              "Bağlı satır yoksa silinir",
              "Kullanılamaz",
            ],
            ["İşlem içinde ROLLBACK", "Geri alınır", "Geri alınır"],
          ],
        },
      },
      {
        h: "Çıktıyı saklamak",
        p: [
          "OUTPUT … INTO ile etkilenen satırları başka bir tabloya yazabilirsin. Böylece değişiklik günlüğü tutulur.",
        ],
        kod: [
          "DELETE FROM StokHareketi",
          "OUTPUT deleted.HareketId, deleted.Miktar",
          "INTO SilinenHareket (HareketId, Miktar)",
          "WHERE Tarih < '2026-11-05';",
        ],
      },
      {
        h: "OUTPUT nereye yazılır?",
        p: [
          "INSERT’te VALUES’tan önce, UPDATE’te SET’ten sonra, DELETE’te FROM’dan sonra ve WHERE’den önce gelir.",
        ],
      },
    ],
    realWorld: [
      "Uygulama, toplu eklenen siparişlerin yeni numaralarını OUTPUT inserted.SiparisId ile alır.",
      "Gece çalışan aktarım, geçici tabloyu TRUNCATE ile boşaltıp yeniden doldurur.",
    ],
    mistakes: [
      [
        "TRUNCATE’in geri alınamayacağını sanmak",
        "Çok hızlı olduğu için günlüğe yazılmaz denir.",
        "Açık bir işlem içindeyse ROLLBACK ile geri alınır. İşlem yoksa alınamaz.",
      ],
      [
        "DELETE’te inserted kullanmak",
        "İki ad karıştırılır.",
        "Silinen satır için deleted kullan; yeni hâli yoktur.",
      ],
    ],
    kolay: [
      siniflaSor(
        "inserted mı, deleted mı?",
        "Her değer hangi sözde tablodan okunur?",
        "Yeni hâl inserted, eski hâl deleted.",
        () => ({
          siniflar: ["inserted", "deleted"],
          durumlar: [
            [
              "Yeni eklenen satırın numarası",
              "inserted",
              "Yeni satır oradadır.",
            ],
            ["Silinen ürünün adı", "deleted", "Silinen satır oradadır."],
            ["Güncellemeden önceki fiyat", "deleted", "Eski hâl."],
            ["Güncellemeden sonraki fiyat", "inserted", "Yeni hâl."],
            ["Kaldırılan hareketin miktarı", "deleted", "Silinen satır."],
            [
              "Sunucunun verdiği kimlik değeri",
              "inserted",
              "Yeni satırla birlikte oluşur.",
            ],
          ],
        }),
      ),
      siniflaSor(
        "DELETE mi, TRUNCATE mi?",
        "Her durum için uygun komutu seç.",
        "Koşul var mı, tablo başka tablolarca gösteriliyor mu?",
        () => ({
          siniflar: ["DELETE", "TRUNCATE TABLE"],
          durumlar: [
            [
              "Yalnız geçen yılın kayıtları silinecek",
              "DELETE",
              "Koşul gerekir.",
            ],
            [
              "Geçici tablo tümüyle boşaltılıp sayaç sıfırlanacak",
              "TRUNCATE TABLE",
              "Bütün satırlar gider, sayaç başa döner.",
            ],
            [
              "Yabancı anahtarın gösterdiği tablo boşaltılacak",
              "DELETE",
              "TRUNCATE böyle tabloda kullanılamaz.",
            ],
            [
              "Her silinen satır için tetikleyici çalışacak",
              "DELETE",
              "TRUNCATE, DELETE tetikleyicisini çalıştırmaz.",
            ],
            [
              "Kimsenin göstermediği milyonluk deneme tablosu boşaltılacak",
              "TRUNCATE TABLE",
              "Daha az günlük kaydı üretir.",
            ],
          ],
        }),
      ),
      bHucre(
        "OUTPUT’un değeri",
        "deleted eski, inserted yeni değeri gösterir.",
        (r) => {
          const [t, s, l] = pick(r, SAYI.slice(0, 4));
          const n = pick(r, l);
          const id = birSatir(r, t)[0] as number;
          return {
            q: ciktiliId(t, s, n, id),
            yer: pick(r, [
              [[0, 1]],
              [[0, 2]],
              [
                [0, 1],
                [0, 2],
              ],
            ]) as [number, number][],
            tablolar: [t],
          };
        },
      ),
    ],
    orta: [
      bBosluk(
        "OUTPUT’u yaz",
        "Eski değer için deleted, yeni değer için inserted.",
        (r) => {
          const [t, s, l] = pick(r, SAYI.slice(0, 4));
          const q = ciktiliId(t, s, pick(r, l), birSatir(r, t)[0] as number);
          const p = `deleted.${s} AS Eski, inserted.${s} AS Yeni`;
          return {
            q,
            bosluk: [[p]],
            istek: `Komut ${s} sütununun önce eski değerini Eski, sonra yeni değerini Yeni adıyla döndürsün.`,
            neden: "UPDATE’te iki sözde tablo da doludur.",
            tuzak: [
              [
                0,
                [`inserted.${s} AS Eski, deleted.${s} AS Yeni`],
                "Eski değer deleted içindedir.",
              ],
            ],
          };
        },
      ),
      bHavuz("Sayaç ne olur?", "TRUNCATE sayacı başa alır, DELETE almaz.", [
        {
          soru: "Id sütunu IDENTITY(1,1). Tabloda 1–5 var. DELETE FROM T; sonrası eklenen ilk satırın numarası kaçtır?",
          dogru: "6",
          yanlis: {
            "1": "DELETE sayacı başa almaz.",
            "5": "Kullanılmış numara yeniden verilmez.",
          },
          neden: "Sayaç son verilen değerden devam eder.",
        },
        {
          soru: "Id sütunu IDENTITY(1,1). Tabloda 1–5 var. TRUNCATE TABLE T; sonrası eklenen ilk satırın numarası kaçtır?",
          dogru: "1",
          yanlis: {
            "6": "TRUNCATE sayacı başlangıç değerine döndürür.",
            "0": "Başlangıç değeri 1’dir.",
          },
          neden: "Sayaç başlangıç değerine döner.",
        },
        {
          soru: "Id sütunu IDENTITY(1,1). 3 numaralı satır silindi. Sonraki INSERT 3’ü kullanır mı?",
          dogru: "Hayır; numaralarda boşluk kalır.",
          yanlis: {
            "Evet; boş numara doldurulur.": "SQL Server boşluk aramaz.",
            "Evet; tablo yeniden numaralanır.": "Var olan numaralar değişmez.",
          },
          neden:
            "Bu yüzden kimlik sütunu sıra numarası ya da sayaç olarak kullanılmamalıdır.",
        },
      ]),
      bHavuz("OUTPUT’un yeri", "Komutta hangi bölümden sonra geliyor?", [
        {
          soru: "Hangi yazım doğrudur?",
          dogru: "DELETE FROM Izin OUTPUT deleted.IzinId WHERE CalisanId = 3;",
          yanlis: {
            "DELETE FROM Izin WHERE CalisanId = 3 OUTPUT deleted.IzinId;":
              "OUTPUT, WHERE’den önce yazılır.",
            "DELETE FROM Izin OUTPUT inserted.IzinId WHERE CalisanId = 3;":
              "Silmede inserted kullanılamaz.",
          },
          neden: "Sıra: DELETE FROM, OUTPUT, WHERE.",
        },
        {
          soru: "Yeni üyenin numarasını döndüren yazım hangisidir?",
          dogru:
            "INSERT INTO Uye (AdSoyad) OUTPUT inserted.UyeId VALUES (N'Gül Er');",
          yanlis: {
            "INSERT INTO Uye (AdSoyad) VALUES (N'Gül Er') OUTPUT inserted.UyeId;":
              "OUTPUT, VALUES’tan önce yazılır.",
            "INSERT INTO Uye (AdSoyad) OUTPUT deleted.UyeId VALUES (N'Gül Er');":
              "Yeni satırın eski hâli yoktur.",
          },
          neden: "Sıra: INSERT INTO, OUTPUT, VALUES.",
        },
        {
          soru: "UPDATE’te OUTPUT nereye yazılır?",
          dogru: "SET’ten sonra, WHERE’den önce",
          yanlis: {
            "UPDATE’ten hemen sonra": "Önce SET gelir.",
            "Komutun en sonuna": "WHERE en sonda kalır.",
          },
          neden: "UPDATE Urun SET … OUTPUT … WHERE …",
        },
      ]),
    ],
    zor: [
      bHucre(
        "Çıktıdan fark",
        "Etkilenen her satır için iki değer yazılır.",
        (r) => {
          const g = pick(r, [1, 2, 3]);
          const s = pick(r, ["Fiyat", "Stok"]);
          const n = pick(r, [5, 10, 20]);
          const q = ciktili(Urun, s, n, g);
          const i = int(r, 0, (q.sonuc?.satirlar.length ?? 1) - 1);
          return {
            q,
            yer: [
              [i, 1],
              [i, 2],
            ],
            tablolar: [Urun],
            soru: "OUTPUT sonucunun istenen satırını yaz. Satırların UrunId sırasıyla geldiğini varsay; gerçek SQL Server’da bu sıra garanti edilmez.",
          };
        },
      ),
      bHavuz(
        "TRUNCATE nasıl davranır?",
        "Yabancı anahtarı, işlemi ve tetikleyiciyi ayrı ayrı düşün.",
        [
          {
            soru: "TRUNCATE TABLE Kategori hata verdi. Neden?",
            tablolar: [Kategori, Urun],
            dogru: "Urun tablosundaki yabancı anahtar bu tabloyu gösteriyor.",
            yanlis: {
              "Tabloda 4 satır var.": "Satır sayısı engel değildir.",
              "WHERE yazılmamış.": "TRUNCATE’te WHERE zaten yazılamaz.",
            },
            neden:
              "Bağlı satır olmasa bile, tabloyu gösteren yabancı anahtar varsa TRUNCATE kullanılamaz.",
          },
          {
            soru: "Açık işlemde TRUNCATE çalıştırıldı, sonra ROLLBACK yazıldı. Ne olur?",
            dogru: "Satırlar geri gelir.",
            yanlis: {
              "Satırlar gelmez; TRUNCATE geri alınamaz.":
                "İşlem içindeyse geri alınır.",
              "Yalnız IDENTITY sayacı geri gelir.": "Veriler de geri gelir.",
            },
            neden:
              "TRUNCATE de işleme katılır; ayrılan sayfaların bilgisi günlüğe yazılır.",
          },
          {
            soru: "DELETE tetikleyicisi ile silinenler günlüğe yazılıyor. TRUNCATE kullanılırsa ne olur?",
            dogru: "Satırlar gider, günlüğe kayıt düşmez.",
            yanlis: {
              "Tetikleyici her satır için çalışır.":
                "TRUNCATE, DELETE tetikleyicisini çalıştırmaz.",
              "Komut hata verir.": "Tetikleyici olması TRUNCATE’i engellemez.",
            },
            neden: "Denetim kaydı gereken tablolarda DELETE kullanılır.",
          },
        ],
      ),
      bSatirlar(
        "OUTPUT hangi satırları döndürür?",
        "OUTPUT yalnız etkilenen satırları verir.",
        (r) => {
          const [t, s] = pick(r, YAPRAK);
          const k = kosulSec(r, t, s);
          const b = sil(t, k);
          return {
            soru: "OUTPUT hangi satırların bilgisini döndürür?",
            kod: [
              b.sql[0] as string,
              `OUTPUT deleted.${pkSu(t)}`,
              b.sql[1] as string,
            ],
            tablo: t,
            cevap: uyanlar(t, k),
            degisen: b.degisen,
            neden: [
              "OUTPUT, WHERE koşuluna uyup silinen satırları döndürür.",
              ...t.satirlar.map(
                (x, i) =>
                  `${i + 1}. satır: ${kosulSonucu(t, k, x).adimlar.join("; ")}.`,
              ),
            ],
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/queries/output-clause-transact-sql",
        "OUTPUT",
        "inserted, deleted ve INTO",
      ),
      ms(
        "t-sql/statements/truncate-table-transact-sql",
        "TRUNCATE TABLE",
        "Sınırlamalar ve IDENTITY",
      ),
    ],
  }),
];

/** Etkilenen satırların eski ve yeni değerini döndüren UPDATE. */
function ciktiKur(t: Tablo, s: string, n: number, k: Kosul): Betik {
  const b = guncelle(t, [oynat(t, s, "+", n)], k);
  const j = sno(t, s);
  const pk = pkSu(t);
  const cikti = `OUTPUT inserted.${pk}, deleted.${s} AS Eski, inserted.${s} AS Yeni`;
  const sutunlar = [pk, "Eski", "Yeni"].map((ad, i) => ({
    ad,
    tur: i ? (t.sutunlar[j]?.tur ?? "int") : "int",
  }));
  const satirlar = uyanlar(t, k).map((i) => [
    t.satirlar[i]?.[0] ?? null,
    t.satirlar[i]?.[j] ?? null,
    b.degisen?.satirlar[i]?.[j] ?? null,
  ]);
  return {
    ...b,
    sql: [b.sql[0] as string, b.sql[1] as string, cikti, b.sql[2] as string],
    sonuc: { sutunlar, satirlar, kaynak: [] },
    yalnizSunucu: true,
    adimlar: [
      ...b.adimlar.map((a) => ({
        ...a,
        satir: a.satir.map((x) => (x === 2 ? 3 : x)),
      })),
      {
        asama: "OUTPUT",
        satir: [2],
        not: "Etkilenen her satır için eski (deleted) ve yeni (inserted) değer döner.",
        tablolar: [{ ad: "Beklenen sonuç", sutunlar, satirlar }],
      },
    ],
  };
}
function ciktili(t: Tablo, s: string, n: number, kategori: number) {
  return ciktiKur(t, s, n, kk("KategoriId", "=", kategori));
}
function ciktiliId(t: Tablo, s: string, n: number, id: number) {
  return ciktiKur(t, s, n, kk(pkSu(t), "=", id));
}

export const LESSONS = listele(LISTE);
