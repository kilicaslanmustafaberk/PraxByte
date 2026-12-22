/** T13: dizin, sorgu planı ve aranabilir koşul. Sayfa sayıları basitleştirilmiş bir modelden hesaplanır. */
import { int, type LessonContent, pick } from "../types.ts";
import {
  bAdet,
  bBosluk,
  bHavuz,
  bHucre,
  bIki,
  bSec,
  bSirala,
} from "./betikSor.ts";
import type { Betik } from "./genis.ts";
import { ham } from "./ham.ts";
import { ders, listele, S } from "./kisa.ts";
import { kk, ms, siniflaSor, ve } from "./ortak.ts";
import type { Deger, Kosul } from "./tablo.ts";
import { Calisan, Kitap, Siparis, StokHareketi, Urun } from "./veri.ts";

const SUNUCU = { yalnizSunucu: true } as const;
/** SQL olmayan hesap sorusu: veriler yorum satırı olarak gösterilir. */
const hesapla = (veri: string[], d: number, neden: string[]): Betik =>
  ham(
    veri.map((x) => `-- ${x}`),
    { Sonuc: d },
    neden,
    true,
  );
/** Fonksiyondan geçen sütunla yazılmış koşul; metni ve hesabı birlikte. */
const hamKosul = (
  metin: string,
  s: string,
  f: (d: Deger) => boolean | null,
): Kosul => ({
  t: "ham",
  metin,
  f: (al) => (al(s) === null ? null : f(al(s))),
  acik: (al) => `${s} = ${al(s) ?? "NULL"}`,
});
const TARIHLI = [
  [Siparis, "SiparisId"],
  [StokHareketi, "HareketId"],
] as const;
const ayBasi = (a: number) =>
  a > 12 ? "2027-01-01" : `2026-${String(a).padStart(2, "0")}-01`;
const ayKosul = (a: number) =>
  hamKosul(
    `MONTH(Tarih) = ${a}`,
    "Tarih",
    (d) => Number(String(d).slice(5, 7)) === a,
  );
const aralik = (a: number) =>
  ve(kk("Tarih", ">=", ayBasi(a)), kk("Tarih", "<", ayBasi(a + 1)));

/** Yazılı plan: girintisi çok olan işleç önce çalışır. */
const plan = (l: [number, string, number, number][]) => [
  "İşleç                                     Tahmini satır   Gerçek satır",
  ...l.map(
    ([d, ad, t, g]) =>
      `${`${"   ".repeat(d)}${d ? "└─ " : ""}${ad}`.padEnd(42)}${String(t).padStart(13)}${String(g).padStart(15)}`,
  ),
];

const LISTE: LessonContent[] = [
  ders({
    mod: "T13",
    ad: "dizin-index",
    why: "500 sayfalık kitapta bir kavramı bulmak için bütün sayfaları okumazsın; arkadaki dizine bakarsın. Veritabanı dizini de aranan satırın yerini gösterir ve okunacak sayfayı azaltır.",
    use: "Sık aranan, birleştirilen ve sıralanan sütunlar.",
    terms: [
      [
        "Dizin",
        "index",
        "Sütun değerlerini sıralı tutan ve satırın yerini gösteren yapı.",
      ],
      ["Sayfa", "page", "SQL Server’ın okuma birimi; 8 KB."],
      ["Arama", "seek", "Dizin ağacından doğrudan ilgili yere inme."],
      ["Tarama", "scan", "Dizinin ya da tablonun baştan sona okunması."],
    ],
    intro: [
      {
        h: "Aranan sütuna dizin",
        p: [
          "Müşterinin siparişlerini sık arıyorsan MusteriId sütununa dizin ekle. FOREIGN KEY, SQL Server’da kendiliğinden dizin oluşturmaz.",
        ],
        kod: [
          "CREATE INDEX IX_Siparis_MusteriId",
          "ON Siparis (MusteriId);",
          "",
          "SELECT SiparisId, MusteriId",
          "FROM Siparis",
          "WHERE MusteriId = 5;",
        ],
      },
      {
        h: "Kazancı ve bedeli",
        p: [
          "Dizin okumayı hızlandırır. Karşılığında yer kaplar; her INSERT, DELETE ve ilgili UPDATE dizini de günceller. Bu yüzden her sütuna dizin eklenmez.",
        ],
      },
    ],
    details: [
      {
        h: "Kümelenmiş ve kümelenmemiş",
        p: [
          "Kümelenmiş dizin tablonun kendisidir: satırlar anahtar sırasına göre ağacın yapraklarında durur. Bu yüzden tabloda yalnız bir tane olabilir. PRIMARY KEY, aksini yazmazsan ve tabloda başka kümelenmiş dizin yoksa kümelenmiş oluşturulur.",
        ],
        tablo: {
          head: [
            "Özellik",
            "Kümelenmiş (clustered)",
            "Kümelenmemiş (nonclustered)",
          ],
          rows: [
            [
              "Yaprağında",
              "Satırın tamamı",
              "Dizin sütunları ve satırın adresi",
            ],
            ["Tablo başına", "En çok 1", "Birden çok"],
            [
              "Benzetme",
              "Alfabetik telefon rehberi",
              "Kitabın arkasındaki dizin",
            ],
          ],
        },
      },
      {
        h: "Bileşik dizinde sıra önemlidir",
        p: [
          "(MusteriId, Tarih) dizini önce müşteriye, sonra tarihe göre sıralıdır. MusteriId ile ya da ikisiyle arama yapılabilir. Yalnız Tarih verilirse o tarihler dizinin her yerine dağılmıştır; doğrudan inilemez.",
          "Eşitlikle aranan sütunu öne, aralıkla aranan sütunu arkaya koymak iyi bir başlangıçtır.",
        ],
      },
      {
        h: "Kapsayan dizin",
        p: [
          "Sorgunun istediği bütün sütunlar dizinde varsa tabloya gidilmez. Aranmayan ama gösterilen sütunlar INCLUDE ile yaprağa eklenir.",
        ],
        kod: [
          "CREATE INDEX IX_Siparis_Musteri_Tarih",
          "ON Siparis (MusteriId, Tarih)",
          "INCLUDE (Durum);",
        ],
      },
      {
        h: "Dizin varken neden tarama yapılıyor?",
        p: [
          "Kümelenmemiş dizinde bulunan her satırın eksik sütunları için tabloya bir kez daha gidilir (key lookup). Çok satır dönecekse bu, tabloyu baştan sona okumaktan pahalı olabilir. Küçük tabloda da tarama yeterince ucuzdur.",
        ],
      },
    ],
    realWorld: [
      "Kargo takip ekranı takip numarasındaki benzersiz dizin sayesinde milyonlarca kayıttan birini hemen bulur.",
      "Hiç okunmayan dizinler düzenli olarak incelenir; yazmayı yavaşlatıyorsa kaldırılır.",
    ],
    mistakes: [
      [
        "Her sütuna ayrı dizin eklemek",
        "Dizin hep hızlandırır sanılır.",
        "Sık çalışan sorguları listele; onların WHERE, JOIN ve ORDER BY sütunlarına göre az sayıda dizin tasarla.",
      ],
      [
        "Dizinin sonucu sıralı döndüreceğine güvenmek",
        "Veri sıralı saklanır.",
        "Sıra gerekiyorsa ORDER BY yaz. Dizin yalnız sıralamayı ucuzlatabilir.",
      ],
    ],
    kolay: [
      siniflaSor(
        "Hangi dizin?",
        "Her ihtiyaç için dizin türünü seç.",
        "Satırın kendisi mi, ek bir sıralı kopya mı?",
        () => ({
          siniflar: [
            "Kümelenmiş",
            "Kümelenmemiş",
            "Benzersiz (unique)",
            "Filtreli",
          ],
          durumlar: [
            [
              "Tablonun satırları anahtar sırasıyla dizinin içinde dursun",
              "Kümelenmiş",
              "Tablo başına yalnız bir tanedir.",
            ],
            [
              "Aynı e-posta iki kez girilemesin",
              "Benzersiz (unique)",
              "Hem kuralı korur hem aramayı hızlandırır.",
            ],
            [
              "Yalnız Durum = N'Hazırlanıyor' olan az sayıda sipariş dizine girsin",
              "Filtreli",
              "CREATE INDEX … WHERE … ile yazılır.",
            ],
            [
              "Birincil anahtar dışında, sık aranan MusteriId sütunu",
              "Kümelenmemiş",
              "Ek dizin olarak oluşturulur.",
            ],
            [
              "Tabloda ikinci, üçüncü sıralama düzeni gerekiyor",
              "Kümelenmemiş",
              "Birden çok olabilir.",
            ],
          ],
        }),
      ),
      bBosluk("Dizini oluştur", "ON tablo (sütun).", (r) => {
        const [t, s] = pick(r, [
          ["Siparis", "MusteriId"],
          ["Siparis", "Tarih"],
          ["Urun", "KategoriId"],
          ["Calisan", "DepartmanId"],
          ["SiparisDetay", "UrunId"],
          ["StokHareketi", "UrunId"],
        ]);
        const p = `ON ${t} (${s})`;
        return {
          q: ham([`CREATE INDEX IX_${t}_${s}`, `${p};`, "SELECT 1 AS Tamam;"], {
            Tamam: 1,
          }),
          bosluk: [[p, `ON dbo.${t} (${s})`, `ON ${t} (${s} ASC)`]],
          istek: `${t} tablosunun ${s} sütununa dizin ekle.`,
          neden: "CREATE INDEX ad ON tablo (sütun) biçimi kullanılır.",
          tuzak: [
            [
              0,
              [`ON ${s} (${t})`],
              "Önce tablo adı, parantez içinde sütun yazılır.",
            ],
            [0, [`FROM ${t} (${s})`], "Dizin tanımında ON kullanılır."],
          ],
        };
      }),
      bHucre(
        "Kaç sayfa okunur?",
        "Tarama bütün sayfaları, arama ağacın düzeyi kadar sayfayı okur.",
        (r) => {
          const say = int(r, 20, 900) * 100;
          const h = pick(r, [3, 4]);
          const ara = pick(r, [true, false]);
          return {
            q: hesapla(
              [
                `Tablo: ${say} sayfa`,
                `Kümelenmiş dizin ağacı: ${h} düzey`,
                `Sorgu: ${ara ? "birincil anahtarla tek satır arıyor (seek)" : "dizini olmayan sütunda arıyor (scan)"}`,
              ],
              ara ? h : say,
              [
                ara
                  ? `Her düzeyde bir sayfa okunur: ${h}.`
                  : `Uygun dizin olmadığı için ${say} sayfanın tamamı okunur.`,
              ],
            ),
            soru: "Basitleştirilmiş modelde en fazla kaç sayfa okunur? Taramada ağacın üst düzeylerini sayma.",
            tuzak: [
              [
                ara ? say : h,
                "Sorgu ağaçtan mı iniyor, bütün tabloyu mu okuyor?",
              ],
            ],
          };
        },
      ),
    ],
    orta: [
      bSec(
        "Bileşik dizin kullanılır mı?",
        "Dizin soldaki sütundan başlayarak sıralıdır.",
        (r) => {
          const [t, a, b, va, vb] = pick(r, [
            [
              "Siparis",
              "MusteriId",
              "Tarih",
              "MusteriId = 5",
              "Tarih = '2026-12-10'",
            ],
            [
              "Calisan",
              "DepartmanId",
              "Maas",
              "DepartmanId = 2",
              "Maas = 68000",
            ],
            ["Urun", "KategoriId", "Fiyat", "KategoriId = 1", "Fiyat = 12.50"],
          ] as [string, string, string, string, string][]);
          const n = int(r, 0, 3);
          const k = [
            va,
            vb,
            `${vb} AND ${va}`,
            `${va} AND ${vb.replace("=", ">=")}`,
          ][n] as string;
          const [E, H] = [
            "Dizinde ilgili yere doğrudan inilebilir (seek).",
            "Dizinde doğrudan inilecek yer yoktur; sol sütun koşulda değil.",
          ];
          const d = n === 1 ? H : E;
          return {
            soru: "Bu koşul dizinde arama yapmaya elverişli mi?",
            kod: [
              `CREATE INDEX IX ON ${t} (${a}, ${b});`,
              "",
              `SELECT ${a}, ${b}`,
              `FROM ${t}`,
              `WHERE ${k};`,
            ],
            dogru: d,
            yanlis: {
              [d === E ? H : E]: `Dizinin ilk sütunu ${a}. Koşulda var mı?`,
              "Dizin yalnız ORDER BY varsa kullanılır.":
                "Dizin aramada da kullanılır.",
            },
            neden:
              n === 1
                ? `${b} değerleri her ${a} grubunun içinde ayrı ayrı sıralıdır.`
                : n === 2
                  ? "AND ile bağlanan koşulların yazılış sırası önemli değildir; önemli olan dizindeki sütun sırasıdır."
                  : `Koşul dizinin ilk sütunu ${a} ile başlar.`,
            denetim: SUNUCU,
          };
        },
      ),
      bHucre(
        "Eksik sütunun bedeli",
        "Bulunan her satır için kümelenmiş ağaçtan bir kez daha inilir.",
        (r) => {
          const [s, h] = [int(r, 5, 200), pick(r, [3, 4])];
          return {
            q: hesapla(
              [
                `Kümelenmemiş dizinde arama: ${h} sayfa`,
                `Bulunan satır: ${s}`,
                `Her satır için tabloya dönüş (key lookup): ${h} sayfa`,
              ],
              h + s * h,
              [`${h} + ${s} × ${h} = ${h + s * h}`],
            ),
            soru: "Basitleştirilmiş modelde toplam kaç sayfa okunur?",
            tuzak: [
              [2 * h, "Tabloya dönüş her satır için yinelenir."],
              [s * h, "Dizindeki ilk aramayı da ekle."],
            ],
          };
        },
      ),
      bBosluk(
        "Kapsayan dizin",
        "Aranmayan ama gösterilen sütun yaprakta durabilir.",
        (r) => {
          const [t, a, b] = pick(r, [
            ["Siparis", "MusteriId", "Durum"],
            ["Urun", "KategoriId", "Fiyat"],
            ["Calisan", "DepartmanId", "AdSoyad"],
            ["Kitap", "Yazar", "Sayfa"],
          ]);
          return {
            q: ham(
              [
                `CREATE INDEX IX_${t}_${a}`,
                `ON ${t} (${a})`,
                `INCLUDE (${b});`,
              ],
              {},
              [],
              true,
            ),
            bosluk: [[`INCLUDE (${b})`]],
            istek: `Sorgu ${a} ile arayıp yalnız ${b} gösteriyor. ${b} sütununu anahtar yapmadan dizinin yaprağına ekle.`,
            neden:
              "INCLUDE sütunları sıralamaya katılmaz, ama tabloya dönmeyi önler.",
            tuzak: [
              [
                0,
                [`AND (${b})`, `, (${b})`],
                "Yaprağa sütun eklemek için INCLUDE kullanılır.",
              ],
            ],
          };
        },
      ),
    ],
    zor: [
      bSec(
        "Arama mı, tarama mı ucuz?",
        "İki yolun sayfa sayısını hesapla ve karşılaştır.",
        (r) => {
          const h = 3;
          const say = int(r, 3, 30) * 100;
          const s = Math.max(
            2,
            Math.round((say / h) * pick(r, [0.05, 0.3, 2, 6])),
          );
          const ara = h + s * h;
          const [A, T] = ["Dizinde arama ve tabloya dönüş", "Tabloyu taramak"];
          const d = ara < say ? A : T;
          return {
            soru: "Yalnız sayfa sayısına bakan bu modelde hangi yol daha az okur?",
            kod: [
              `-- Tablo: ${say} sayfa`,
              `-- Koşula uyan satır: ${s}`,
              `-- Dizinde arama: ${h} sayfa`,
              `-- Her satır için tabloya dönüş: ${h} sayfa`,
            ],
            dogru: d,
            yanlis: {
              [d === A ? T : A]: `Arama yolu ${ara}, tarama ${say} sayfa okur.`,
              "İkisi her zaman eşittir": "Uyan satır sayısı sonucu değiştirir.",
            },
            neden: `Arama: ${h} + ${s} × ${h} = ${ara}. Tarama: ${say}. Gerçek iyileştirici, sıralı ve dağınık okuma gibi başka etkenlere de bakar.`,
            denetim: SUNUCU,
          };
        },
      ),
      bSec(
        "Sütun sırasını seç",
        "Eşitlikle aranan önce, aralıkla aranan sonra.",
        (r) => {
          const [t, e, a, k] = pick(r, [
            [
              "Siparis",
              "MusteriId",
              "Tarih",
              "MusteriId = 5 AND Tarih >= '2026-12-01'",
            ],
            [
              "Calisan",
              "DepartmanId",
              "Maas",
              "Maas > 50000 AND DepartmanId = 2",
            ],
            ["Urun", "KategoriId", "Stok", "Stok < 20 AND KategoriId = 1"],
            ["Kitap", "Yazar", "Yil", "Yazar = N'Selin Acar' AND Yil >= 2000"],
          ] as [string, string, string, string][]);
          const d = `ON ${t} (${e}, ${a})`;
          return {
            soru: "Bu sorgu için en uygun anahtar sırası hangisidir?",
            kod: [`SELECT ${e}, ${a}`, `FROM ${t}`, `WHERE ${k};`],
            dogru: d,
            yanlis: {
              [`ON ${t} (${a}, ${e})`]: `${a} aralığındaki bütün satırlar okunur, ${e} sonradan süzülür.`,
              [`ON ${t} (${a}) INCLUDE (${e})`]: `${e} ile arama daraltılamaz.`,
            },
            neden: `Önce ${e} değerine inilir; o bölümde ${a} sıralı olduğu için yalnız aralık okunur.`,
            denetim: SUNUCU,
          };
        },
      ),
      bHavuz("Dizin kararı", "Okuma kazancını yazma bedeliyle karşılaştır.", [
        {
          soru: "Günlük tablosuna saniyede 5000 satır ekleniyor, ayda bir kez okunuyor. 8 dizini var. Ne önerirsin?",
          dogru: "Kullanılmayan dizinleri belirleyip kaldırmayı",
          yanlis: {
            "Her sütuna bir dizin daha eklemeyi":
              "Her ekleme daha da yavaşlar.",
            "Birincil anahtarı kaldırmayı":
              "Bütünlük bozulur; asıl yük öteki dizinlerdir.",
          },
          neden:
            "Her INSERT sekiz dizine de yazar. Kullanım, sys.dm_db_index_usage_stats ile izlenebilir; sunucu yeniden başlayınca sayaçların sıfırlandığını unutma.",
        },
        {
          soru: "(MusteriId) ve (MusteriId, Tarih) dizinleri birlikte var. Hangisi genellikle gereksizdir?",
          dogru: "(MusteriId)",
          yanlis: {
            "(MusteriId, Tarih)":
              "Bu dizin müşteri ve tarih aramasını birlikte destekler.",
            "İkisi de": "Müşteri araması dizinsiz kalır.",
          },
          neden:
            "Geniş dizinin sol sütunu aynı aramayı karşılar. Benzersizlik gibi ek görevi olmadığını denetle.",
        },
        {
          soru: "Cinsiyet gibi iki değerli bir sütuna tek başına dizin eklendi, ama plan tabloyu tarıyor. Neden?",
          dogru: "Koşul satırların çok büyük bölümünü getiriyor.",
          yanlis: {
            "SQL Server metin sütununda dizin kullanamaz.": "Kullanabilir.",
            "Dizin oluşturulduktan bir gün sonra etkinleşir.":
              "Hemen kullanılabilir.",
          },
          neden:
            "Seçiciliği düşük koşulda tabloya dönüşlerin toplamı taramadan pahalı olur.",
        },
      ]),
    ],
    sources: [
      ms(
        "relational-databases/sql-server-index-design-guide",
        "Index architecture and design guide",
        "Kümelenmiş, kümelenmemiş ve kapsayan dizinler",
      ),
      ms(
        "t-sql/statements/create-index-transact-sql",
        "CREATE INDEX",
        "Söz dizimi, INCLUDE ve filtre",
      ),
    ],
  }),
  ders({
    mod: "T13",
    ad: "sorgu-plani-okuma",
    why: "Sorgu yavaşsa tahmin yürütme; SQL Server’ın hangi yolu izlediğine bak. Sorgu planı, tabloların nasıl okunduğunu ve satırların nerede çoğaldığını gösterir.",
    use: "Yavaş sorguyu inceleme ve dizin kararını sınama.",
    terms: [
      [
        "Sorgu planı",
        "execution plan",
        "Sorgunun hangi işleçlerle, hangi sırayla çalışacağını gösteren ağaç.",
      ],
      [
        "İşleç",
        "operator",
        "Plandaki tek iş: tarama, arama, birleştirme, sıralama.",
      ],
      [
        "İyileştirici",
        "query optimizer",
        "Olası planlardan tahmini maliyeti düşük olanı seçen bölüm.",
      ],
      [
        "İstatistik",
        "statistics",
        "Sütundaki değerlerin dağılım özeti; satır tahmininde kullanılır.",
      ],
    ],
    intro: [
      {
        h: "Planı açmak",
        p: [
          "SSMS’te Ctrl+L tahmini planı gösterir ve sorguyu çalıştırmaz. Ctrl+M’den sonra sorguyu çalıştırırsan gerçek plan gelir. STATISTICS IO, okunan sayfaları ileti bölümüne yazar.",
        ],
        kod: [
          "SET STATISTICS IO ON;",
          "SELECT Ad, Fiyat",
          "FROM Urun",
          "WHERE Fiyat > 50;",
        ],
      },
      {
        h: "Veriyi izle",
        p: [
          "Grafik planda veri sağdan sola akar. Aşağıdaki yazılı planda en içteki işleçler önce satır üretir. Önce çok satır okuyan yere, sonra tahminle gerçeğin ayrıldığı yere bak. Bu plan, öğretmek için hazırlanmış bir örnektir.",
        ],
        kod: plan([
          [0, "SELECT", 6, 6],
          [1, "Nested Loops (Inner Join)", 6, 6],
          [2, "Index Seek: IX_Siparis_MusteriId", 6, 6],
          [2, "Key Lookup: PK_Siparis", 6, 6],
        ]),
      },
    ],
    details: [
      {
        h: "Sık görülen işleçler",
        p: [
          "Tek başına hiçbiri kötü değildir. Küçük tabloda tarama, çok satırda Hash Match doğru seçim olabilir.",
        ],
        tablo: {
          head: ["İşleç", "Ne yapar?"],
          rows: [
            ["Index Seek", "Dizinde ilgili bölüme iner."],
            ["Clustered Index Scan", "Tabloyu baştan sona okur."],
            ["Key Lookup", "Dizinde olmayan sütunlar için tabloya döner."],
            ["Nested Loops", "Dıştan gelen her satır için iç tarafa bakar."],
            [
              "Hash Match",
              "Bir taraftan karma tablo kurar, öteki tarafı onunla eşler.",
            ],
            ["Merge Join", "İki sıralı girdiyi yan yana ilerletir."],
            ["Sort", "Satırları sıralar; bellek ister."],
          ],
        },
      },
      {
        h: "Tahmin neden sapar?",
        p: [
          "İyileştirici satır sayısını istatistikten kestirir. İstatistik eskiyse, sütun fonksiyondan geçiyorsa ya da tablo değişkeni kullanılıyorsa tahmin sapabilir. Yanlış tahmin, yanlış birleştirme ve az bellek seçtirebilir.",
        ],
      },
      {
        h: "Yüzdeler tahmindir",
        p: [
          "Plandaki “maliyet yüzdesi”, gerçek planda bile tahmini değerdir. Karar verirken gerçek satır sayısına, mantıksal okumaya (logical reads) ve süreye bak.",
        ],
      },
      {
        h: "Mantıksal sıra ile plan aynı şey değil",
        p: [
          "FROM, WHERE, GROUP BY, SELECT sırası sonucun anlamını tanımlar. İyileştirici aynı sonucu veren başka bir çalışma sırası seçebilir; tabloları farklı sırayla birleştirebilir.",
        ],
      },
    ],
    realWorld: [
      "Rapor bir gecede yavaşladı; planda 1 satır beklenirken 2 milyon satır geldiği görüldü ve istatistik güncellendi.",
      "Geliştirici dizin eklemeden önce ve sonra logical reads sayısını karşılaştırır.",
    ],
    mistakes: [
      [
        "Yalnız en yüksek yüzdeli işlece bakmak",
        "Yüzdeler kesin ölçüm sanılır.",
        "Gerçek satır sayısını ve STATISTICS IO çıktısını da oku.",
      ],
      [
        "Her Scan’i hata saymak",
        "Seek hep daha iyi sanılır.",
        "Kaç sayfa okunduğuna bak. Küçük tabloda ya da satırların çoğu gerekiyorsa tarama uygundur.",
      ],
    ],
    kolay: [
      siniflaSor(
        "İşleç ne yapıyor?",
        "Her açıklamayı işlecine bağla.",
        "Adındaki Seek, Scan, Lookup sözcüklerine bak.",
        () => ({
          siniflar: [
            "Index Seek",
            "Clustered Index Scan",
            "Key Lookup",
            "Sort",
          ],
          durumlar: [
            [
              "Dizinde yalnız ilgili bölüme iner",
              "Index Seek",
              "Seek, aranan yere doğrudan gitmektir.",
            ],
            [
              "Tablonun bütün satırlarını okur",
              "Clustered Index Scan",
              "Kümelenmiş dizin tablonun kendisidir.",
            ],
            [
              "Dizinde olmayan sütunu almak için tabloya döner",
              "Key Lookup",
              "Kapsayan dizin bunu önleyebilir.",
            ],
            [
              "ORDER BY için satırları düzenler",
              "Sort",
              "Uygun sıralı dizin varsa gerekmeyebilir.",
            ],
            [
              "WHERE SiparisId = 104 için birincil anahtardan ilgili satıra iner",
              "Index Seek",
              "Birincil anahtar dizininde aranır (planda Clustered Index Seek).",
            ],
            [
              "Dizini olmayan sütunda arama yapılırken görülür",
              "Clustered Index Scan",
              "Her satır denetlenir.",
            ],
          ],
        }),
      ),
      bHucre(
        "En çok satırı kim okudu?",
        "Gerçek satır sütununa bak; tahmine değil.",
        (r) => {
          const [a, b, c] = [
            int(r, 1, 9) * 100,
            int(r, 20, 90) * 1000,
            int(r, 10, 90),
          ];
          const ters = pick(r, [true, false]);
          const d = Math.max(a, b);
          const kod = plan([
            [0, "SELECT", c, c],
            [1, "Hash Match (Inner Join)", c, c],
            [2, "Clustered Index Scan: Urun", ters ? b : a, a],
            [2, "Clustered Index Scan: SiparisDetay", ters ? a : b, b],
          ]);
          return {
            q: ham(
              kod,
              { Satir: d },
              [
                `En çok gerçek satır üreten işleç SiparisDetay taramasıdır: ${d}.`,
              ],
              true,
            ),
            soru: "Plandaki işleçlerin en yüksek gerçek satır sayısı kaçtır?",
          };
        },
      ),
      bSec("Plan ne söylüyor?", "Tablodan önce işlecin adına bak.", (r) => {
        const [t, s] = pick(r, [
          ["Siparis", "Tarih"],
          ["Urun", "Fiyat"],
          ["Calisan", "Maas"],
          ["Kitap", "Yazar"],
        ]);
        const n = int(r, 2, 80) * 10000;
        const ara = pick(r, [true, false]);
        const c = int(r, 2, 40);
        const [A, T] = [
          `${s} dizininde yalnız ilgili bölüm okundu.`,
          `${t} tablosunun bütün satırları denetlendi.`,
        ];
        return {
          soru: `${t} tablosunda ${n} satır var. Hangisi doğrudur?`,
          kod: plan([
            [0, "SELECT", c, c],
            [
              1,
              ara
                ? `Index Seek: IX_${t}_${s}`
                : `Clustered Index Scan: PK_${t}`,
              c,
              c,
            ],
          ]),
          dogru: ara ? A : T,
          yanlis: {
            [ara ? T : A]: "Seek ilgili bölüme iner, Scan baştan sona okur.",
            "Sorgu hiç satır okumadı.": "Sonuçta satır var.",
          },
          neden: ara
            ? "Index Seek doğrudan aranan değere iner."
            : `Scan ${n} satırı okur, koşula uymayanları eler ve ${c} satır döndürür.`,
          denetim: SUNUCU,
        };
      }),
    ],
    orta: [
      bSec(
        "Tahmin nerede saptı?",
        "Her işleçte gerçek ile tahmini satırı böl.",
        (r) => {
          const L = [
            "Index Seek: Siparis",
            "Clustered Index Scan: Urun",
            "Index Scan: SiparisDetay",
          ];
          const k = int(r, 0, 2);
          const l = L.map((ad, i): [number, string, number, number] => {
            const t = int(r, 2, 60) * (i === k ? 1 : 100);
            return [
              2,
              ad,
              t,
              i === k ? t * int(r, 60, 400) : t + int(r, 0, 20),
            ];
          });
          const x = l[k] as (typeof l)[0];
          return {
            soru: "Tahmin ile gerçek arasındaki oran en çok hangi işleçte bozulmuş?",
            kod: plan([
              [0, "SELECT", 100, 100],
              [1, "Hash Match (Inner Join)", 100, 100],
              ...l,
            ]),
            dogru: x[1],
            yanlis: Object.fromEntries(
              L.filter((_, i) => i !== k).map((y) => [
                y,
                "Burada tahmin ile gerçek birbirine yakın.",
              ]),
            ),
            neden: `${x[1]}: ${x[2]} satır beklenmiş, ${x[3]} satır gelmiş (${x[3] / x[2]} kat).`,
            denetim: SUNUCU,
          };
        },
      ),
      bHucre(
        "İç taraf kaç kez çalışır?",
        "Nested Loops, dıştan gelen her satır için iç tarafa bir kez bakar.",
        (r) => {
          const [a, f] = [int(r, 3, 90), int(r, 2, 4)];
          return {
            q: ham(
              [
                ...plan([
                  [0, "SELECT", a, a],
                  [1, "Nested Loops (Inner Join)", a, a],
                  [2, "Index Seek: IX_Siparis_Tarih", a, a],
                  [2, "Key Lookup: PK_Siparis", a, a],
                ]),
                "",
                `Her Key Lookup: ${f} sayfa`,
              ],
              { Sayfa: a * f },
              [
                `Index Seek ${a} satır verir; Key Lookup ${a} kez çalışır: ${a} × ${f} = ${a * f}.`,
              ],
              true,
            ),
            soru: "Yalnız Key Lookup işleci toplam kaç sayfa okur?",
            tuzak: [
              [f, "Key Lookup bir kez değil, her satır için çalışır."],
              [a, "Bu çalışma sayısı; sayfa sayısıyla çarp."],
            ],
          };
        },
      ),
      bHavuz("Planı yorumla", "Kesin ölçüm ile tahmini ayır.", [
        {
          soru: "Tahmini plan (Ctrl+L) ile gerçek plan arasındaki temel fark nedir?",
          dogru:
            "Tahmini planda sorgu çalışmaz; gerçek satır sayıları bulunmaz.",
          yanlis: {
            "Tahmini plan rastgele üretilir.": "İstatistikle hesaplanır.",
            "Gerçek plan yalnız yöneticilerde açılır.":
              "Plan görme izni (SHOWPLAN) yeterlidir.",
          },
          neden: "Saatler süren sorguda önce tahmini plana bakmak güvenlidir.",
        },
        {
          soru: "Planda Sort işleci belleğe sığmayıp uyarı verdi (spill to tempdb). Ne oldu?",
          dogru: "Sıralama için ayrılan bellek yetmedi, tempdb kullanıldı.",
          yanlis: {
            "Sonuç yanlış sıralandı.": "Sonuç doğrudur; yalnız yavaşlar.",
            "Bazı satırlar atıldı.": "Hiçbir satır atılmaz.",
          },
          neden: "Çoğunlukla satır sayısı eksik tahmin edilmiştir.",
        },
        {
          soru: "Yeşil “Missing Index” önerisi çıktı. En doğru davranış nedir?",
          dogru: "Var olan dizinlerle birleştirip denemek ve ölçmek",
          yanlis: {
            "Her öneriyi hemen oluşturmak":
              "Birbirine benzeyen çok sayıda dizin oluşur ve yazma yavaşlar.",
            "Öneriyi her zaman yok saymak": "Yararlı bir ipucudur.",
          },
          neden:
            "Öneri yalnız o sorguya bakar; yazma bedelini ve öteki dizinleri hesaba katmaz.",
        },
      ]),
    ],
    zor: [
      siniflaSor(
        "Hangi birleştirme?",
        "Verilen duruma en uygun fiziksel birleştirmeyi seç.",
        "Satır sayısını, dizini ve sırayı düşün.",
        () => ({
          siniflar: ["Nested Loops", "Hash Match", "Merge Join"],
          durumlar: [
            [
              "Dışta 5 satır var, içte aranan sütun dizinli",
              "Nested Loops",
              "Beş kısa arama yeter.",
            ],
            [
              "İki büyük tablo var; dizin ve sıra yok, koşul eşitlik",
              "Hash Match",
              "Bir taraftan karma tablo kurulur.",
            ],
            [
              "İki büyük girdi birleştirme sütununa göre zaten sıralı",
              "Merge Join",
              "İkisi yan yana bir kez okunur.",
            ],
            [
              "Tek siparişin 3 kalemi için ürün adı birincil anahtarla bulunuyor",
              "Nested Loops",
              "Az satır ve hazır dizin var.",
            ],
            [
              "Milyonlarca satırlık sırasız günlük, büyük bir listeyle eşleniyor",
              "Hash Match",
              "Sıra ve dizin gerektirmez.",
            ],
          ],
        }),
      ),
      bSirala(
        "Planı çözüm sırasıyla oku",
        "Yavaş sorguyu incelerken adımları sırala.",
        "Önce ölç, sonra değiştir, sonra yeniden ölç.",
        (r) =>
          pick(r, [
            [
              "Süreyi ve logical reads sayısını ölç",
              "Gerçek planı aç",
              "Tahminin saptığı ya da çok satır okuyan işleci bul",
              "Tek değişiklik yap ve yeniden ölç",
            ],
            [
              "Yavaş sorguyu ayır",
              "Gerçek planı kaydet",
              "Uygun dizini dene",
              "Eski ve yeni okumaları karşılaştır",
            ],
          ]),
      ),
      bHavuz("İlk düzeltme", "Neden ile belirtiyi ayır.", [
        {
          soru: "Bu plan için ilk hangisini denersin?",
          kod: plan([
            [0, "SELECT", 1, 48000],
            [1, "Nested Loops (Inner Join)", 1, 48000],
            [2, "Index Seek: IX_Siparis_Durum", 1, 48000],
            [2, "Key Lookup: PK_Siparis", 1, 48000],
          ]),
          dogru:
            "İstatistiği güncellemek ve tahminin neden 1 olduğunu incelemek",
          yanlis: {
            "Sonucu ORDER BY ile sıralamak": "Bir iş daha ekler.",
            "SELECT DISTINCT yazmak":
              "Satırları okuduktan sonra eler; okuma azalmaz.",
          },
          neden:
            "İyileştirici 1 satır beklediği için tabloya dönüşü seçti; gerçekte 48000 kez döndü.",
        },
        {
          soru: "SELECT * yazan sorguda Key Lookup var. Ekranda yalnız Tarih ve Durum gösteriliyor. İlk adım nedir?",
          dogru: "Yalnız gereken sütunları seçmek",
          yanlis: {
            "Bütün sütunları dizine eklemek": "Tablonun ikinci kopyası oluşur.",
            "Dizini silmek": "Sorgu bu kez tabloyu tarar.",
          },
          neden: "Sütun listesi kısalınca küçük bir kapsayan dizin yetebilir.",
        },
        {
          soru: "120 satırlık Sehir tablosunda Clustered Index Scan görünüyor, sorgu 1 ms sürüyor. Ne yaparsın?",
          dogru: "Bir şey yapmam",
          yanlis: {
            "Hemen dizin eklerim": "Birkaç sayfalık tabloda kazanç yok.",
            "Tabloyu bölerim": "Sorun olmayan yerde karmaşıklık eklenir.",
          },
          neden: "Scan sözcüğü tek başına sorun değildir.",
        },
      ]),
    ],
    sources: [
      ms(
        "relational-databases/performance/execution-plans",
        "Execution plan overview",
        "Tahmini ve gerçek plan",
      ),
      ms(
        "relational-databases/showplan-logical-and-physical-operators-reference",
        "Showplan operators reference",
        "İşleçlerin görevleri",
      ),
      ms(
        "t-sql/statements/set-statistics-io-transact-sql",
        "SET STATISTICS IO",
        "Mantıksal okuma",
      ),
    ],
  }),
  ders({
    mod: "T13",
    ad: "aranabilir-sargable-kosul",
    why: "Dizin var, ama koşulu yanlış yazdığın için kullanılamıyor olabilir. Sütunu fonksiyonun içine koyarsan SQL Server dizinde ineceği yeri bulamaz. Koşulu yeniden yazmak çoğu zaman yeni dizinden kolaydır.",
    use: "Tarih, metin ve hesap içeren WHERE koşulları.",
    terms: [
      [
        "Aranabilir koşul",
        "sargable predicate",
        "Dizinde doğrudan aranabilen koşul; sütun yalın durur.",
      ],
      [
        "Yarı açık aralık",
        "half-open range",
        "Başı dahil, sonu hariç aralık: >= baş AND < son.",
      ],
      [
        "Örtük dönüşüm",
        "implicit conversion",
        "Türler farklıyken SQL Server’ın kendiliğinden yaptığı tür çevrimi.",
      ],
    ],
    intro: [
      {
        h: "Sütunu yalın bırak",
        p: [
          "MONTH(Tarih) = 12 her satırda fonksiyon çalıştırır. Aynı isteği tarih aralığıyla yazarsan sonuç aynı kalır ve Tarih dizininde arama yapılabilir. Bu örnekte bütün siparişler 2026 yılındadır.",
        ],
        b: S({
          t: Siparis,
          sec: ["SiparisId", "Tarih"],
          kosul: aralik(12),
          sirala: [{ sutun: "SiparisId" }],
        }),
      },
      {
        h: "Hesabı değere taşı",
        p: [
          "Stok + 10 > 50 yerine Stok > 40 yaz. Sütunun yanında işlem kalmaz.",
        ],
        kod: [
          "-- Aranamaz",
          "WHERE Stok + 10 > 50",
          "",
          "-- Aranabilir",
          "WHERE Stok > 40",
        ],
      },
    ],
    details: [
      {
        h: "Karşılıklar",
        p: [
          "Yeniden yazarken sonucu değiştirmediğinden emin ol; NULL ve sınır değerlerini ayrıca dene.",
        ],
        tablo: {
          head: ["Aranamaz", "Aranabilir"],
          rows: [
            [
              "YEAR(Tarih) = 2026",
              "Tarih >= '2026-01-01' AND Tarih < '2027-01-01'",
            ],
            ["LEFT(Ad, 2) = N'Ma'", "Ad LIKE N'Ma%'"],
            ["ISNULL(Stok, 0) = 0", "Stok = 0 OR Stok IS NULL"],
            ["Fiyat * 2 > 100", "Fiyat > 50"],
            [
              "DATEDIFF(day, Tarih, GETDATE()) <= 7",
              "Tarih >= DATEADD(day, -7, CAST(GETDATE() AS date))",
            ],
          ],
        },
      },
      {
        h: "BETWEEN ile ay sonu tuzağı",
        p: [
          "Sütunun türü datetime2 ise BETWEEN '2026-12-01' AND '2026-12-31' son günün yalnız gece yarısını içerir; 31 Aralık 14.30’daki kayıt düşer. >= ve < ile yazılan yarı açık aralık bu hatayı önler.",
        ],
      },
      {
        h: "Baştaki % işareti",
        p: [
          "LIKE N'Ma%' dizinde M harfine iner. LIKE N'%suyu' için başlangıç bilinmediğinden bütün değerler okunur. Metin içinde çok arama yapılıyorsa tam metin araması (full-text search) düşünülür.",
        ],
      },
      {
        h: "Tür uyumu",
        p: [
          "Sütun varchar, karşılaştırılan değer nvarchar ise dönüştürülen taraf sütun olur. Harmanlamaya göre arama pahalılaşır ya da taramaya döner. Parametreyi sütunla aynı türde tanımla.",
          "Bilinen bir istisna: datetime sütununda CAST(Tarih AS date) = '2026-12-01' koşulunu SQL Server çoğu zaman aralığa çevirip arayabilir. Yine de satır tahmini zayıf olabilir; aralık yazımı daha güvenlidir.",
        ],
      },
    ],
    realWorld: [
      "Ay sonu raporu YEAR ve MONTH yerine tarih aralığıyla yazılınca okunan sayfa sayısı büyük ölçüde düşebilir.",
      "Uygulama nvarchar parametre gönderdiği için yavaşlayan varchar kod araması, parametre türü düzeltilerek çözülür.",
    ],
    mistakes: [
      [
        "Ayı MONTH(Tarih) = 12 ile süzmek",
        "Kısa ve okunaklıdır.",
        "Hem bütün yılların Aralık ayını getirir hem dizinde aranamaz. Yılı da içeren aralık yaz.",
      ],
      [
        "ISNULL ile sütunu sarmak",
        "NULL’dan korunmak istenir.",
        "NULL’ı ayrı koşulla yaz: Stok = 0 OR Stok IS NULL.",
      ],
    ],
    kolay: [
      siniflaSor(
        "Aranabilir mi?",
        "Sütun yalın mı duruyor?",
        "Fonksiyon ya da hesap sütunun üstünde mi, değerin üstünde mi?",
        () => ({
          siniflar: ["Aranabilir", "Aranamaz"],
          durumlar: [
            [
              "WHERE Fiyat > 50 * 1.2",
              "Aranabilir",
              "Hesap değer tarafındadır; bir kez yapılır.",
            ],
            [
              "WHERE Fiyat * 1.2 > 50",
              "Aranamaz",
              "Hesap her satırda yapılır.",
            ],
            [
              "WHERE YEAR(Tarih) = 2026",
              "Aranamaz",
              "Sütun fonksiyonun içindedir.",
            ],
            ["WHERE Tarih >= '2026-01-01'", "Aranabilir", "Sütun yalındır."],
            ["WHERE Ad LIKE N'Ma%'", "Aranabilir", "Başlangıç bellidir."],
            ["WHERE Ad LIKE N'%su'", "Aranamaz", "Başlangıç bilinmez."],
            [
              "WHERE Tarih >= DATEADD(day, -7, CAST(GETDATE() AS date))",
              "Aranabilir",
              "Fonksiyon değer tarafındadır.",
            ],
            [
              "WHERE ISNULL(Stok, 0) = 0",
              "Aranamaz",
              "Sütun ISNULL içindedir.",
            ],
          ],
        }),
      ),
      bBosluk(
        "Hesabı karşıya taşı",
        "İki taraftan aynı sayıyı çıkar ya da ekle.",
        (r) => {
          const s = int(r, 5, 35);
          const n = pick(r, [5, 10, 15]);
          const arti = pick(r, [true, false]);
          const op = pick(r, [">", "<", ">="] as const);
          const p = `Stok ${op} ${s}`;
          return {
            q: S({
              t: Urun,
              sec: ["UrunId", "Stok"],
              kosul: kk("Stok", op, s),
            }),
            bosluk: [[p]],
            istek: `Stok ${arti ? "+" : "-"} ${n} ${op} ${arti ? s + n : s - n} koşulunu, sütun yalın kalacak biçimde yaz.`,
            neden: `İki tarafa ${n} ${arti ? "çıkarma" : "ekleme"} uygulanır: Stok ${op} ${s}.`,
            tuzak: [
              [
                0,
                [`Stok ${op} ${arti ? s + 2 * n : s - 2 * n}`],
                "Karşıya geçen işlemin yönü ters çevrilir.",
              ],
            ],
          };
        },
      ),
      bSec(
        "Aynı isteğin aranabilir yazımı",
        "Sınırları tek tek karşılaştır.",
        (r) => {
          const y = int(r, 2020, 2026);
          const n = pick(r, [0, 1, 2]);
          const [soru, dogru, yanlis] = (
            [
              [
                `YEAR(Tarih) = ${y}`,
                `Tarih >= '${y}-01-01' AND Tarih < '${y + 1}-01-01'`,
                {
                  [`Tarih > '${y}-01-01' AND Tarih < '${y + 1}-01-01'`]:
                    "1 Ocak dışarıda kalır.",
                  [`Tarih >= '${y}-01-01' AND Tarih <= '${y + 1}-01-01'`]:
                    "Sonraki yılın ilk günü de gelir.",
                },
              ],
              [
                `YEAR(Tarih) >= ${y}`,
                `Tarih >= '${y}-01-01'`,
                {
                  [`Tarih > '${y}-01-01'`]: "1 Ocak dışarıda kalır.",
                  [`Tarih >= '${y + 1}-01-01'`]: `${y} yılı dışarıda kalır.`,
                },
              ],
              [
                `YEAR(Tarih) < ${y}`,
                `Tarih < '${y}-01-01'`,
                {
                  [`Tarih <= '${y}-01-01'`]: `${y} yılının ilk günü de gelir.`,
                  [`Tarih < '${y - 1}-12-31'`]:
                    "Önceki yılın son günü dışarıda kalır.",
                },
              ],
            ] as [string, string, Record<string, string>][]
          )[n] as [string, string, Record<string, string>];
          return {
            soru: "Hangi koşul aynı satırları getirir ve dizinde aranabilir?",
            kod: [`WHERE ${soru}`],
            dogru,
            yanlis,
            neden:
              "Sütun yalın kalır; başlangıç dahil, sonraki dönemin ilk günü hariçtir.",
            denetim: SUNUCU,
          };
        },
      ),
    ],
    orta: [
      bBosluk(
        "Ayı aralıkla yaz",
        "Son sınır, sonraki ayın ilk günüdür.",
        (r) => {
          const [t, id] = pick(r, TARIHLI);
          const a = pick(r, [11, 12]);
          return {
            q: S({ t, sec: [id, "Tarih"], kosul: aralik(a) }),
            bosluk: [[`< '${ayBasi(a + 1)}'`]],
            istek: `${a === 11 ? "Kasım" : "Aralık"} 2026 kayıtlarını getir. Bitiş sınırını sonraki ayın ilk günüyle yaz.`,
            neden:
              "Yarı açık aralık saat bilgisi olan sütunda da doğru çalışır.",
            tuzak: [
              [0, [`<= '${ayBasi(a + 1)}'`], "Sonraki ayın ilk günü de gelir."],
              [
                0,
                [`<= '2026-${a}-${a === 11 ? 30 : 31}'`],
                "date sütununda aynı sonucu verir; saat içeren sütunda son günün kayıtlarını düşürür. Yarı açık aralık yaz.",
              ],
            ],
          };
        },
      ),
      bIki(
        "Yeniden yazım aynı sonucu veriyor mu?",
        "Sınır tarihleri iki sorguda da dene.",
        (r) => {
          const [t, id] = pick(r, TARIHLI);
          const a = pick(r, [11, 12]);
          const [b, neden] = pick(r, [
            [
              aralik(a),
              "Başlangıç dahil, sonraki ayın ilk günü hariç; bütün kayıtlar 2026 yılında olduğu için aynı satırlar gelir.",
            ],
            [
              ve(kk("Tarih", ">", ayBasi(a)), kk("Tarih", "<", ayBasi(a + 1))),
              `${ayBasi(a)} tarihli kayıt B’ye girmez; o gün kayıt varsa sonuçlar ayrılır.`,
            ],
            [
              ve(
                kk("Tarih", ">=", ayBasi(a)),
                kk("Tarih", "<=", ayBasi(a + 1)),
              ),
              `${ayBasi(a + 1)} tarihli kayıt B’ye fazladan girer; o gün kayıt varsa sonuçlar ayrılır.`,
            ],
          ] as [Kosul, string][]);
          const sec = [id, "Tarih"];
          return {
            a: S({ t, sec, kosul: ayKosul(a) }),
            b: S({ t, sec, kosul: b }),
            neden,
          };
        },
      ),
      bAdet(
        "LEFT yerine LIKE",
        "Yalnız baştaki harflere bak; harmanlama büyük küçük harf ayırmaz.",
        (r) => {
          const [t, s, x] = pick(r, [
            [Urun, "Ad", "Ma"],
            [Urun, "Ad", "S"],
            [Kitap, "Ad", "De"],
            [Kitap, "Yazar", "Orhan"],
            [Kitap, "Yazar", "Selin"],
            [Calisan, "AdSoyad", "K"],
            [Calisan, "AdSoyad", "T"],
          ] as const);
          return {
            q: S({ t, sec: [s], kosul: { t: "benzer", s, desen: `${x}%` } }),
            tablolar: [t],
          };
        },
      ),
    ],
    zor: [
      bIki(
        "Hesabı taşımak sonucu değiştirir mi?",
        "Birkaç satırda iki koşulu da hesapla.",
        (r) => {
          const n = pick(r, [2, 5, 10]);
          const s = int(r, 10, 45);
          const op = pick(r, [">", "<", ">=", "<="] as const);
          const kar = (x: number, y: number) =>
            op === ">"
              ? x > y
              : op === "<"
                ? x < y
                : op === ">="
                  ? x >= y
                  : x <= y;
          const d = pick(r, [s, s, s + 2 * n]);
          return {
            a: S({
              t: Urun,
              sec: ["UrunId", "Stok"],
              kosul: hamKosul(`Stok + ${n} ${op} ${s + n}`, "Stok", (x) =>
                kar(Number(x) + n, s + n),
              ),
            }),
            b: S({
              t: Urun,
              sec: ["UrunId", "Stok"],
              kosul: kk("Stok", op, d),
            }),
            neden:
              d === s
                ? `İki taraftan ${n} çıkarılınca Stok ${op} ${s} kalır; koşullar denktir.`
                : `Doğru karşılık Stok ${op} ${s} olmalıydı. B’de ${n} çıkarılacağına eklenmiş.`,
          };
        },
      ),
      bHucre(
        "Gün sonu kaç kayıt kaçırır?",
        "'2026-12-31', gece yarısı 00.00 demektir.",
        (r) => {
          const [a, b, c] = [int(r, 2, 40), int(r, 0, 1), int(r, 2, 30)];
          const yari = pick(r, [true, false]);
          return {
            q: ham(
              [
                `-- 1–30 Aralık: ${a} kayıt`,
                `-- 31 Aralık saat 00.00.00: ${b} kayıt`,
                `-- 31 Aralık gün içinde: ${c} kayıt`,
                "-- Zaman sütununun türü datetime2",
                "SELECT COUNT(*) AS Adet",
                "FROM Olay",
                ...(yari
                  ? [
                      "WHERE Zaman >= '2026-12-01'",
                      "  AND Zaman < '2027-01-01';",
                    ]
                  : [
                      "WHERE Zaman BETWEEN '2026-12-01'",
                      "                AND '2026-12-31';",
                    ]),
              ],
              { Adet: yari ? a + b + c : a + b },
              [
                yari
                  ? "Yarı açık aralık son günün tamamını içerir."
                  : `BETWEEN son günün yalnız 00.00.00 anını içerir; gün içindeki ${c} kayıt düşer.`,
              ],
              true,
            ),
            tuzak: [
              [
                yari ? a + b : a + b + c,
                "Bitiş sınırının hangi anı gösterdiğine bak.",
              ],
            ],
          };
        },
      ),
      bHavuz(
        "Neden hâlâ taranıyor?",
        "Sütunun, değerin ve satır sayısının etkisini ayır.",
        [
          {
            soru: "Kod sütunu varchar(20) ve dizinli. Bu sorgu neden pahalı olabilir?",
            kod: [
              "DECLARE @Kod nvarchar(20) = N'TR-104';",
              "SELECT KargoId",
              "FROM Kargo",
              "WHERE Kod = @Kod;",
            ],
            dogru: "Sütun nvarchar türüne dönüştürülerek karşılaştırılıyor.",
            yanlis: {
              "Eşitlik koşulu dizin kullanamaz.": "En uygun koşuldur.",
              "Değişken adı sütunla aynı.": "@ işareti ikisini ayırır.",
            },
            neden:
              "nvarchar’ın tür önceliği yüksektir. @Kod’u varchar(20) tanımla.",
          },
          {
            soru: "WHERE Tarih >= '2020-01-01' aranabilir, ama plan tabloyu tarıyor. Satırların %98’i 2020’den sonra. Ne dersin?",
            dogru: "Tarama doğru seçim olabilir; satırların çoğu isteniyor.",
            yanlis: {
              "Koşul aranamaz.": "Sütun yalın duruyor.",
              "Dizin bozulmuş.": "Bunun kanıtı yok.",
            },
            neden:
              "Aranabilirlik gerekli bir olanaktır; iyileştirici yine de ucuz yolu seçer.",
          },
          {
            soru: "Raporda her zaman Fiyat * Adet > 1000 koşulu gerekiyor. İki sütun da değişken olduğu için hesap taşınamıyor. Ne yapılabilir?",
            dogru: "Hesaplanan bir sütun ekleyip ona dizin oluşturmak",
            yanlis: {
              "Koşulu HAVING’e taşımak": "Okunacak satır sayısı azalmaz.",
              "SELECT DISTINCT eklemek": "Süzme maliyetini artırır.",
            },
            neden:
              "Tutar AS Fiyat * Adet gibi belirlenimci bir hesaplanan sütun dizinlenebilir.",
          },
        ],
      ),
    ],
    sources: [
      ms(
        "relational-databases/sql-server-index-design-guide",
        "Index architecture and design guide",
        "Dizin tasarımında sorgu koşulları",
      ),
      ms(
        "t-sql/data-types/data-type-precedence-transact-sql",
        "Data type precedence",
        "Örtük dönüşümde yön",
      ),
      ms(
        "t-sql/language-elements/between-transact-sql",
        "BETWEEN",
        "Tarih ve saat içeren aralıklar",
      ),
    ],
  }),
];
export const LESSONS = listele(LISTE);
