/** T08: pencere fonksiyonları ve sayfalama. */
import { int, type LessonContent, pick } from "../types.ts";
import { bAdet, bBosluk, bHavuz, bHucre, bIki, bSonuc } from "./betikSor.ts";
import {
  type Genis,
  genis,
  type Pencere,
  pencereAdi,
  tabloOlarak,
} from "./genis.ts";
import { ders, listele, o, S } from "./kisa.ts";
import { kk, ms, siniflaSor } from "./ortak.ts";
import type { Tablo } from "./tablo.ts";
import {
  Calisan,
  DersKaydi,
  Kitap,
  Ogrenci,
  ProjeCalisan,
  Siparis,
  SiparisDetay,
  StokHareketi,
  Urun,
} from "./veri.ts";

/** Pencere sütunu eklenmiş sorgu. */
const pen = (
  t: Tablo,
  sec: string[],
  l: [Pencere, string][],
  x: Partial<Genis> = {},
): Genis =>
  S({
    t,
    sec: [...sec, ...l.map(([p, ad]) => o(pencereAdi(p), ad))],
    pencere: l.map(([p]) => p),
    ...(x as object),
  });
type SiraF = "ROW_NUMBER" | "RANK" | "DENSE_RANK";
/** Sıralanabilir sütunlar: [tablo, sıralanan, bölüm, gösterilen, anahtar] */
const SIRA: [Tablo, string, string, string, string][] = [
  [Urun, "Fiyat", "KategoriId", "Ad", "UrunId"],
  [Calisan, "Maas", "DepartmanId", "AdSoyad", "CalisanId"],
  [Kitap, "Yil", "Yazar", "Ad", "KitapId"],
  [Ogrenci, "Sinif", "BolumId", "Soyad", "OgrenciNo"],
  [Urun, "Stok", "KategoriId", "Ad", "UrunId"],
  [Kitap, "Sayfa", "Yazar", "Ad", "KitapId"],
  [ProjeCalisan, "Saat", "ProjeId", "AtamaId", "AtamaId"],
  [SiparisDetay, "Adet", "UrunId", "DetayId", "DetayId"],
];
const w = (
  f: SiraF,
  [, s, b, , k]: [Tablo, string, string, string, string],
  bol: boolean,
  azalan = true,
): Pencere => ({
  f,
  bol: bol ? [b] : undefined,
  // ROW_NUMBER eşitlikte hangi satırın önce geleceğini bilemez; anahtar sırayı kesinleştirir.
  sirala: [{ sutun: s, azalan }, ...(f === "ROW_NUMBER" ? [{ sutun: k }] : [])],
});
const siraSor = (
  x: [Tablo, string, string, string, string],
  f: SiraF,
  bol: boolean,
  azalan = true,
) =>
  pen(
    x[0],
    [x[3], ...(bol ? [x[2]] : []), x[1]],
    [[w(f, x, bol, azalan), "Sira"]],
  );
/** Her grupta ilk n satır: sıra CTE'de hesaplanır, ana sorguda süzülür. */
const ilkler = (
  x: [Tablo, string, string, string, string],
  f: SiraF,
  n: number,
  bol = true,
  azalan = true,
): Genis => {
  const ic = siraSor(x, f, bol, azalan);
  return S({
    t: tabloOlarak("Sirali", ic),
    ile: [{ ad: "Sirali", sorgu: ic }],
    sec: [x[3], ...(bol ? [x[2]] : []), x[1]],
    kosul: kk("Sira", "<=", n),
  });
};

/** Ara toplam alınabilecekler: [tablo, değer, bölüm, sıra, gösterilen] */
const TOP: [Tablo, string, string, string, string][] = [
  [StokHareketi, "Miktar", "UrunId", "HareketId", "HareketId"],
  [SiparisDetay, "Adet", "SiparisId", "DetayId", "DetayId"],
  [SiparisDetay, "Adet", "UrunId", "DetayId", "DetayId"],
  [Calisan, "Maas", "DepartmanId", "CalisanId", "AdSoyad"],
  [Kitap, "Sayfa", "Yazar", "KitapId", "Ad"],
  [Urun, "Stok", "KategoriId", "UrunId", "Ad"],
  [ProjeCalisan, "Saat", "ProjeId", "AtamaId", "AtamaId"],
];
const ara = (
  [t, s, b, k, g]: [Tablo, string, string, string, string],
  f: "SUM" | "AVG" | "COUNT" | "MAX" | "MIN",
  bol: boolean,
  sira: boolean,
  x: Partial<Genis> = {},
) =>
  pen(
    t,
    [g, ...(bol ? [b] : []), s],
    [
      [
        {
          f,
          s,
          bol: bol ? [b] : undefined,
          sirala: sira ? [{ sutun: k }] : undefined,
        },
        "Sonuc",
      ],
    ],
    x,
  );
/** Sonucu anahtara göre sıralar ve değeri sorulacak satırı seçer. Metne göre sıralanmaz: sıra harmanlamaya bağlı olurdu. */
const anahtarla = (q: Genis, k: string, r: () => number) => {
  const sec = q.sec as Exclude<Genis["sec"], "*">;
  const y = {
    ...q,
    sec: sec.includes(k) ? sec : [k, ...sec],
    sirala: [{ sutun: k }],
  };
  return { q: y, yer: [satirNo(y, r)] };
};
const satirNo = (q: Genis, r: () => number) => {
  const l = genis(q).sonuc?.satirlar ?? [];
  const dolu = l.flatMap((x, i) => (typeof x.at(-1) === "number" ? [i] : []));
  return [pick(r, dolu), (l[0]?.length ?? 1) - 1] as [number, number];
};

const SAYFA: [Tablo, string, string, string][] = [
  [Urun, "Ad", "Fiyat", "UrunId"],
  [Calisan, "AdSoyad", "Maas", "CalisanId"],
  [Kitap, "Ad", "Yil", "KitapId"],
  [Ogrenci, "Soyad", "Sinif", "OgrenciNo"],
  [SiparisDetay, "DetayId", "Adet", "DetayId"],
  [Siparis, "SiparisId", "Tarih", "SiparisId"],
  [DersKaydi, "KayitId", "OgrenciNo", "KayitId"],
];
const sayfa = (
  [t, g, s, k]: [Tablo, string, string, string],
  atla: number,
  al: number,
  azalan = false,
) =>
  S({
    t,
    sec: [...new Set([g, s])],
    sirala: [{ sutun: s, azalan }, { sutun: k }],
    sayfa: { atla, al },
  });

const LISTE: LessonContent[] = [
  ders({
    mod: "T08",
    ad: "row-number-ve-rank",
    why: "“Her kategorinin en pahalı ürünü” isteğinde TOP (1) yetmez; o bütün tabloya bakar. Pencere fonksiyonu her grupta ayrı sıra verir ve satırları birleştirmez.",
    use: "Sıralama listeleri, grup başına ilk üç kayıt ve yinelenen kayıtları temizleme.",
    terms: [
      [
        "Pencere fonksiyonu",
        "window function",
        "Satırları birleştirmeden, her satır için ilişkili satırlara bakan fonksiyon.",
      ],
      [
        "Bölüm",
        "PARTITION BY",
        "Hesabın her grupta baştan başlamasını sağlar.",
      ],
      [
        "Pencere tanımı",
        "OVER",
        "Fonksiyonun hangi satırlara, hangi sırayla bakacağı.",
      ],
    ],
    intro: [
      {
        h: "Her satıra bir sıra",
        p: [
          "RANK, OVER içindeki sıraya göre numara verir. Satır sayısı değişmez; GROUP BY gibi teke indirmez.",
        ],
        b: siraSor(SIRA[0] as never, "RANK", false),
      },
      {
        h: "Eşitlikte ne olur?",
        p: [
          "Pirinç ile Çamaşır suyu aynı fiyatta. ROW_NUMBER yine farklı numara verir. RANK ikisine de 1 verip 2’yi atlar. DENSE_RANK ikisine de 1 verir, sonraki 2 olur.",
        ],
        b: pen(
          Urun,
          ["Ad", "Fiyat"],
          [
            [w("ROW_NUMBER", SIRA[0] as never, false), "SatirNo"],
            [w("RANK", SIRA[0] as never, false), "Sira"],
            [w("DENSE_RANK", SIRA[0] as never, false), "SikiSira"],
          ],
        ),
      },
    ],
    sahne: siraSor(SIRA[0] as never, "DENSE_RANK", true),
    details: [
      {
        h: "Her grupta baştan başlat",
        p: [
          "PARTITION BY KategoriId her kategoride sırayı 1’den başlatır. NULL kategoriler de tek bir bölüm sayılır.",
        ],
        b: siraSor(SIRA[0] as never, "RANK", true),
      },
      {
        h: "Sıraya göre süzmek",
        p: [
          "WHERE, pencere fonksiyonundan önce işlenir; WHERE RANK() OVER (…) = 1 yazılamaz. Sırayı CTE’de hesapla, dışarıda süz.",
        ],
        b: ilkler(SIRA[0] as never, "RANK", 1),
      },
      {
        h: "ROW_NUMBER ve belirsizlik",
        p: [
          "Eşit değerlerde hangi satırın önce geleceği belli değildir ve çalıştırmadan çalıştırmaya değişebilir. OVER içindeki ORDER BY’a birincil anahtarı eklersen sıra kesinleşir.",
        ],
      },
      {
        h: "OVER sıralaması sonucu sıralamaz",
        p: [
          "OVER içindeki ORDER BY yalnız numarayı belirler. Sonucun sırası için sorgunun sonuna ayrıca ORDER BY yaz.",
        ],
      },
    ],
    realWorld: [
      "Her müşterinin son siparişi, tarihe göre azalan ROW_NUMBER ile bulunur.",
      "Yarışma sıralamasında eşit puan alanlar RANK ile aynı dereceyi paylaşır.",
    ],
    mistakes: [
      [
        "WHERE Sira = 1 yazmak",
        "Sira SELECT’te görünüyor.",
        "Aynı SELECT’in WHERE bölümünde kullanılamaz. CTE’ye al.",
      ],
      [
        "Eşitlerin hepsini isterken ROW_NUMBER kullanmak",
        "Üç fonksiyon aynı sanılır.",
        "Eşitleri korumak için RANK ya da DENSE_RANK kullan.",
      ],
    ],
    kolay: [
      bHucre(
        "Sırayı bul",
        "Eşit değerleri birlikte yaz, sonra fonksiyonun kuralını uygula.",
        (r) => {
          const x = pick(r, SIRA);
          const q = siraSor(
            x,
            pick(r, ["RANK", "DENSE_RANK"] as const),
            false,
            pick(r, [true, false]),
          );
          return anahtarla(q, x[4], r);
        },
      ),
      bSonuc("Fonksiyonu tanı", "Eşitlikten sonra numara atlanmış mı?", (r) => {
        const F = ["ROW_NUMBER", "RANK", "DENSE_RANK"] as const;
        const x = pick(r, SIRA);
        const f = pick(r, F);
        const NE = {
          ROW_NUMBER: "ROW_NUMBER eşit değerlere de farklı numara verir.",
          RANK: "RANK eşitlikten sonra numara atlar.",
          DENSE_RANK: "DENSE_RANK numara atlamaz.",
        };
        const a = pick(r, [true, false]);
        return {
          dogru: siraSor(x, f, false, a),
          yanlis: [
            ...F.filter((y) => y !== f).map(
              (y) => [siraSor(x, y, false, a), NE[y]] as [Genis, string],
            ),
            [siraSor(x, f, false, !a), "Sıralama yönü ters."],
          ],
        };
      }),
      siniflaSor(
        "Hangi sıra fonksiyonu?",
        "Puanlar 90, 90, 80. Üçüncü satırın numarasına göre seç.",
        "ROW_NUMBER hep artar, RANK atlar, DENSE_RANK atlamaz.",
        () => ({
          siniflar: ["ROW_NUMBER", "RANK", "DENSE_RANK"],
          durumlar: [
            ["Numaralar 1, 1, 3", "RANK", "Eşitler 1 alır, 2 atlanır."],
            [
              "Numaralar 1, 1, 2",
              "DENSE_RANK",
              "Eşitler 1 alır, numara atlanmaz.",
            ],
            ["Numaralar 1, 2, 3", "ROW_NUMBER", "Eşitler de ayrı numara alır."],
            [
              "Her gruptan tam bir satır seçilecek",
              "ROW_NUMBER",
              "1 numara tek satırdadır.",
            ],
            [
              "Kaçıncı farklı fiyat olduğu isteniyor",
              "DENSE_RANK",
              "Farklı değerleri sayar.",
            ],
            [
              "İki birinci varsa ikinci olmasın",
              "RANK",
              "Yarışma sıralaması böyledir.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bAdet(
        "Her grubun ilkleri",
        "Her bölümde sırayı 1’den başlat, eşitliklere dikkat et.",
        (r) => ({
          q: ilkler(
            pick(r, SIRA),
            pick(r, ["ROW_NUMBER", "RANK", "DENSE_RANK"] as const),
            int(r, 1, 2),
            true,
            pick(r, [true, false]),
          ),
        }),
      ),
      bBosluk(
        "Pencereyi tanımla",
        "Grup için PARTITION BY, sıra için ORDER BY yazılır.",
        (r) => {
          const x = pick(r, SIRA);
          const f = pick(r, ["RANK", "DENSE_RANK"] as const);
          const [t, s, b] = x;
          return pick(r, [true, false])
            ? {
                q: siraSor(x, f, true),
                bosluk: [[`PARTITION BY ${b}`]],
                istek: `${t.ad} satırlarını her ${b} içinde ayrı sırala.`,
                neden: "PARTITION BY sırayı her grupta baştan başlatır.",
                tuzak: [
                  [
                    0,
                    [`GROUP BY ${b}`],
                    "OVER içinde GROUP BY yazılmaz; satırlar birleşmeyecek.",
                  ],
                ],
              }
            : {
                q: siraSor(x, f, true),
                bosluk: [[`ORDER BY ${s} DESC`]],
                istek: `Her ${b} içinde en yüksek ${s} değeri 1 numarayı alsın.`,
                neden: "En büyüğün 1 olması için azalan sıra gerekir.",
                tuzak: [
                  [
                    0,
                    [`ORDER BY ${s}`, `ORDER BY ${s} ASC`],
                    "Artan sırada en küçük değer 1 olur.",
                  ],
                ],
              };
        },
      ),
      bIki(
        "Eşitlikte kaç satır kalır?",
        "Sınırdaki eşit değerleri incele.",
        (r) => {
          const x = pick(r, SIRA);
          const n = int(r, 1, 3);
          const [a, b] = pick(r, [
            ["RANK", "ROW_NUMBER"],
            ["DENSE_RANK", "RANK"],
            ["DENSE_RANK", "ROW_NUMBER"],
          ] as [SiraF, SiraF][]);
          const bol = pick(r, [true, false]);
          return {
            a: ilkler(x, a, n, bol),
            b: ilkler(x, b, n, bol),
            neden:
              "Eşit değer yoksa üç fonksiyon aynı numarayı verir. Eşitlik varsa ROW_NUMBER en az, DENSE_RANK en çok satır bırakır.",
          };
        },
      ),
    ],
    zor: [
      bHavuz(
        "Neden çalışmıyor?",
        "Pencere fonksiyonu hangi aşamada hesaplanır?",
        [
          {
            soru: "Sorgu neden hata verir?",
            kod: [
              "SELECT Ad, RANK() OVER (ORDER BY Fiyat DESC) AS Sira",
              "FROM Urun",
              "WHERE RANK() OVER (ORDER BY Fiyat DESC) = 1;",
            ],
            tablolar: [Urun],
            dogru:
              "Pencere fonksiyonu yalnız SELECT ve ORDER BY içinde yazılabilir.",
            yanlis: {
              "RANK için PARTITION BY zorunludur.":
                "Yazılmazsa bütün satırlar tek bölümdür.",
              "Sira yerine 1 yazılmalıdır.": "Sabit değer sıralamayı süzmez.",
            },
            neden:
              "Sıra CTE’de hesaplanır, dış sorguda WHERE Sira = 1 yazılır.",
          },
          {
            soru: "Aynı sorgu iki çalıştırmada farklı ürünü 1 numara yaptı. Neden?",
            kod: [
              "SELECT Ad, ROW_NUMBER() OVER (ORDER BY Fiyat DESC) AS SatirNo",
              "FROM Urun;",
            ],
            tablolar: [Urun],
            dogru:
              "En yüksek fiyat iki üründe aynı; aralarındaki sıra belirtilmemiş.",
            yanlis: {
              "ROW_NUMBER rastgele numara verir.":
                "Sıraya göre numara verir; belirsiz olan eşitlerin sırasıdır.",
              "Tabloda birincil anahtar yok.":
                "UrunId var, ama ORDER BY’da kullanılmamış.",
            },
            neden: "ORDER BY Fiyat DESC, UrunId yazılırsa sonuç kesinleşir.",
          },
          {
            soru: "Her e-postanın yalnız en yeni kaydı kalsın isteniyor. Hangi tanım doğrudur?",
            dogru:
              "ROW_NUMBER() OVER (PARTITION BY Eposta ORDER BY KayitTarihi DESC, Id DESC)",
            yanlis: {
              "ROW_NUMBER() OVER (ORDER BY Eposta)":
                "Numara e-posta başına baştan başlamaz.",
              "RANK() OVER (PARTITION BY KayitTarihi ORDER BY Eposta)":
                "Tarih başına bölmek istenen değildir.",
            },
            neden:
              "1 numaralı satır her e-postanın en yeni kaydıdır; diğerleri yinelenendir.",
          },
        ],
      ),
      bSonuc("Grup başına rapor", "Bölüm var mı, sıra hangi yönde?", (r) => {
        const x = pick(r, SIRA);
        const n = int(r, 1, 2);
        return {
          dogru: ilkler(x, "RANK", n),
          yanlis: [
            [
              S({ ...ilklerS(x, n) }),
              "Bölüm yok; bütün tablonun ilkleri gelir.",
            ],
            [
              ilkler(x, "RANK", n, true, false),
              "Sıra ters; en küçükler gelir.",
            ],
            [siraSor(x, "RANK", true), "Süzme yapılmamış."],
          ],
        };
      }),
      bHucre(
        "Bölüm içindeki sıra",
        "Önce satırın bölümünü, sonra o bölümdeki daha büyük değerleri bul.",
        (r) => {
          const x = pick(r, SIRA);
          const q = siraSor(
            x,
            pick(r, ["ROW_NUMBER", "RANK", "DENSE_RANK"] as const),
            true,
            pick(r, [true, false]),
          );
          return anahtarla(q, x[4], r);
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/functions/ranking-functions-transact-sql",
        "Ranking Functions",
        "Sıralama fonksiyonları",
      ),
      ms(
        "t-sql/functions/row-number-transact-sql",
        "ROW_NUMBER",
        "Belirsiz sıra uyarısı",
      ),
      ms(
        "t-sql/queries/select-over-clause-transact-sql",
        "OVER",
        "PARTITION BY ve ORDER BY",
      ),
    ],
  }),
  ders({
    mod: "T08",
    ad: "over-ile-ara-toplam",
    why: "Banka ekstresinde her hareketin yanında o ana kadarki bakiye yazar. Satırları kaybetmeden birikimli toplam almak için toplama fonksiyonuna OVER eklersin.",
    use: "Bakiye, stok durumu, önceki kayıtla fark ve grup ortalamasıyla karşılaştırma.",
    terms: [
      [
        "Birikimli toplam",
        "running total",
        "Baştan o satıra kadar olan değerlerin toplamı.",
      ],
      ["Çerçeve", "frame", "Bölüm içinde hesaba giren satır aralığı."],
      ["LAG", "lag", "Sıradaki önceki satırın değerini getirir."],
    ],
    intro: [
      {
        h: "Grup toplamını satırın yanına yaz",
        p: [
          "OVER (PARTITION BY UrunId) her satıra kendi ürününün toplamını ekler. GROUP BY’dan farkı, satırların kaybolmamasıdır.",
        ],
        b: ara(TOP[0] as never, "SUM", true, false),
      },
      {
        h: "Sıra ekle, toplam biriksin",
        p: [
          "ORDER BY eklenince hesap baştan o satıra kadar yapılır. Aşağıda her hareketten sonraki stok görünür.",
        ],
        b: ara(TOP[0] as never, "SUM", true, true),
      },
    ],
    sahne: ara(TOP[0] as never, "SUM", true, true),
    details: [
      {
        h: "Eşit sırada varsayılan çerçeve",
        p: [
          "ORDER BY yazıp çerçeve belirtmezsen RANGE UNBOUNDED PRECEDING kullanılır: sıra değeri eşit olan satırlar birlikte eklenir. Satır satır ilerlemesi için ROWS UNBOUNDED PRECEDING yaz ya da sırayı benzersiz yap.",
        ],
        b: pen(
          Siparis,
          ["SiparisId", "Tarih"],
          [
            [{ f: "COUNT", s: "*", sirala: [{ sutun: "Tarih" }] }, "Birlikte"],
            [
              {
                f: "COUNT",
                s: "*",
                sirala: [{ sutun: "Tarih" }, { sutun: "SiparisId" }],
                satirSatir: true,
              },
              "SatirSatir",
            ],
          ],
        ),
      },
      {
        h: "Önceki satırla karşılaştır",
        p: [
          "LAG bir önceki satırın değerini verir; ilk satırda NULL döner. LEAD ise sonraki satıra bakar.",
        ],
        b: pen(
          StokHareketi,
          ["HareketId", "UrunId", "Miktar"],
          [
            [
              {
                f: "LAG",
                s: "Miktar",
                bol: ["UrunId"],
                sirala: [{ sutun: "HareketId" }],
              },
              "Onceki",
            ],
          ],
        ),
      },
      {
        h: "GROUP BY ile birlikte",
        p: [
          "Pencere fonksiyonu WHERE, GROUP BY ve HAVING’den sonra hesaplanır. Yani yalnız kalan satırları görür.",
        ],
      },
    ],
    realWorld: [
      "Depo, her hareketten sonra kalan miktarı birikimli toplamla gösterir.",
      "Satış raporu, bu ayı önceki ayla LAG kullanarak karşılaştırır.",
    ],
    mistakes: [
      [
        "Birikimli toplam beklerken ORDER BY yazmamak",
        "Satırlar zaten sıralı görünür.",
        "ORDER BY yoksa her satıra bölümün tamamının toplamı yazılır.",
      ],
      [
        "WHERE ile son ayı süzüp yıl başından beri toplam beklemek",
        "OVER bütün tabloya bakar sanılır.",
        "WHERE önce çalışır. Birikimi CTE’de hesapla, sonra süz.",
      ],
    ],
    kolay: [
      bHucre("Bölüm toplamı", "Aynı bölümdeki bütün satırları kat.", (r) => {
        const x = pick(r, TOP);
        const q = ara(
          x,
          pick(r, ["SUM", "MAX", "COUNT", "MIN"] as const),
          true,
          false,
        );
        return anahtarla(q, x[3], r);
      }),
      bAdet(
        "Satır sayısı değişir mi?",
        "OVER satırları birleştirir mi?",
        (r) => {
          const x = pick(r, TOP);
          const i = x[0].sutunlar.findIndex((s) => s.ad === x[2]);
          const n = pick(r, x[0].satirlar)[
            x[0].sutunlar.findIndex((s) => s.ad === x[1])
          ] as number;
          return {
            q: ara(x, "SUM", true, pick(r, [true, false]), {
              kosul: kk(x[1], pick(r, [">=", "<="]), n),
            }),
            tuzak: [
              [
                new Set(x[0].satirlar.map((s) => s[i])).size,
                "Bu grup sayısıdır; OVER satırları teke indirmez.",
              ],
            ],
          };
        },
      ),
      siniflaSor(
        "GROUP BY mi, OVER mı?",
        "Her istek için yolu seç.",
        "Ayrıntı satırları sonuçta kalacak mı?",
        () => ({
          siniflar: ["GROUP BY", "OVER"],
          durumlar: [
            [
              "Her departmanın toplam maaşı, departman başına tek satır",
              "GROUP BY",
              "Satırlar birleşir.",
            ],
            [
              "Her çalışanın yanında departman ortalaması",
              "OVER",
              "Çalışan satırları kalır.",
            ],
            [
              "Her hareketten sonra kalan stok",
              "OVER",
              "Birikimli toplam gerekir.",
            ],
            [
              "Kategorilere göre ürün sayısı",
              "GROUP BY",
              "Kategori başına tek satır yeter.",
            ],
            [
              "Her siparişin önceki siparişle arasındaki gün",
              "OVER",
              "LAG bir pencere fonksiyonudur.",
            ],
            [
              "Yazar başına en uzun kitabın sayfa sayısı",
              "GROUP BY",
              "Tek özet satırı isteniyor.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bHucre(
        "Birikimli değer",
        "Bölümün başından işaretli satıra kadar ilerle.",
        (r) => {
          const x = pick(r, TOP);
          const q = ara(
            x,
            pick(r, ["SUM", "SUM", "MAX", "COUNT"] as const),
            pick(r, [true, false]),
            true,
          );
          return anahtarla(q, x[3], r);
        },
      ),
      bSonuc(
        "Pencereyi tanı",
        "Değer satır satır mı büyüyor, bölümde sabit mi?",
        (r) => {
          const x = pick(r, TOP);
          const [b, s] = pick(r, [
            [true, true],
            [true, false],
            [false, true],
            [false, false],
          ] as [boolean, boolean][]);
          const y = (bb: boolean, ss: boolean) => {
            const q = ara(x, "SUM", bb, ss);
            return {
              ...q,
              sec: [
                x[4],
                x[2],
                x[1],
                q.sec.at(-1) as { ifade: string; ad: string },
              ],
            };
          };
          return {
            dogru: y(b, s),
            yanlis: [
              [
                y(b, !s),
                "ORDER BY birikimi başlatır; yokluğunda toplam sabittir.",
              ],
              [y(!b, s), "PARTITION BY hesabı her grupta baştan başlatır."],
              [y(!b, !s), "Hem bölüm hem sıra farklı."],
            ],
          };
        },
      ),
      bBosluk("OVER’ı tamamla", "Birikim için sıra gerekir.", (r) => {
        const x = pick(r, TOP);
        const [t, s, b, k] = x;
        const p = `OVER (PARTITION BY ${b} ORDER BY ${k})`;
        return {
          q: ara(x, "SUM", true, true),
          bosluk: [[p]],
          istek: `${t.ad} tablosunda ${s} değerini, her ${b} için ayrı ve ${k} sırasıyla biriktir.`,
          neden: "PARTITION BY bölümü, ORDER BY birikimin sırasını belirler.",
          tuzak: [
            [
              0,
              [`OVER (PARTITION BY ${b})`],
              "Sıra olmayınca her satıra bölüm toplamı yazılır.",
            ],
            [
              0,
              [`OVER (ORDER BY ${k})`],
              "Bölüm olmayınca bütün tablo birlikte birikir.",
            ],
          ],
        };
      }),
    ],
    zor: [
      bHucre(
        "Önceki satırı bul",
        "Aynı bölümde bir önceki satıra git.",
        (r) => {
          const [t, s, b, k, g] = pick(r, TOP);
          const q = pen(
            t,
            [g, b, s],
            [
              [
                {
                  f: "LAG",
                  s,
                  bol: pick(r, [[b], undefined]),
                  sirala: [{ sutun: k }],
                },
                "Onceki",
              ],
            ],
          );
          return anahtarla(q, k, r);
        },
      ),
      bIki(
        "Çerçevenin etkisi",
        "Sıralama sütununda eşit değer var mı?",
        (r) => {
          const [t, sir, g, s] = pick(r, [
            [Siparis, "Tarih", "SiparisId", "*"],
            [Urun, "Fiyat", "UrunId", "Stok"],
            [Calisan, "Maas", "CalisanId", "Maas"],
            [Kitap, "Yil", "KitapId", "Sayfa"],
            [StokHareketi, "Tarih", "HareketId", "Miktar"],
            [Kitap, "Sayfa", "KitapId", "Sayfa"],
            [Urun, "Stok", "UrunId", "Stok"],
          ] as [Tablo, string, string, string][]);
          const f = s === "*" ? "COUNT" : "SUM";
          const y = (kesin: boolean) =>
            pen(
              t,
              [g, sir],
              [
                [
                  {
                    f,
                    s,
                    sirala: [{ sutun: sir }, ...(kesin ? [{ sutun: g }] : [])],
                    satirSatir: kesin,
                  },
                  "Birikim",
                ],
              ],
            );
          return {
            a: y(false),
            b: y(true),
            neden:
              "A’da eşit sıradaki satırlar aynı birikimi alır. Sıralama sütununda eşitlik yoksa iki sorgu aynı sonucu verir.",
          };
        },
      ),
      bHavuz("Raporu düzelt", "Hesaba hangi satırlar giriyor?", [
        {
          soru: "Aralık raporunda stok birikimi eksi çıkıyor. Neden?",
          kod: [
            "SELECT HareketId, SUM(Miktar) OVER (PARTITION BY UrunId ORDER BY HareketId) AS Kalan",
            "FROM StokHareketi",
            "WHERE Tarih >= '2026-12-01';",
          ],
          tablolar: [StokHareketi],
          dogru: "WHERE önceki girişleri eledi; birikim aralıktan başlıyor.",
          yanlis: {
            "SUM eksi sayıları toplayamaz.": "Toplayabilir.",
            "PARTITION BY tarih sütunuyla yazılmalı.":
              "Ürün başına birikim için UrunId doğrudur.",
          },
          neden:
            "Birikim CTE’de bütün hareketlerle hesaplanır, tarih dışarıda süzülür.",
        },
        {
          soru: "LAG ilk satırda ne verir?",
          dogru: "Önceki satır olmadığı için NULL",
          yanlis: {
            "0": "Varsayılan değer üçüncü bağımsız değişkenle verilebilir; yazılmazsa NULL’dur.",
            "Son satırın değeri": "Pencere başa sarmaz.",
          },
          neden: "LAG(Miktar, 1, 0) yazılırsa ilk satırda 0 gelir.",
        },
        {
          soru: "Maaşı departman ortalamasından yüksek çalışanlar isteniyor. AVG(Maas) OVER (…) nasıl süzülür?",
          dogru:
            "Ortalama CTE’de hesaplanır, dışarıda Maas > Ortalama yazılır.",
          yanlis: {
            "HAVING Maas > AVG(Maas) OVER (…) yazılır.":
              "Pencere fonksiyonu HAVING içinde kullanılamaz.",
            "WHERE Maas > AVG(Maas) OVER (…) yazılır.":
              "Pencere fonksiyonu WHERE içinde kullanılamaz.",
          },
          neden: "Pencere değerleri SELECT aşamasında oluşur.",
        },
      ]),
    ],
    sources: [
      ms(
        "t-sql/queries/select-over-clause-transact-sql",
        "OVER",
        "Varsayılan çerçeve, ROWS ve RANGE",
      ),
      ms(
        "t-sql/functions/lag-transact-sql",
        "LAG",
        "Söz dizimi ve varsayılan değer",
      ),
    ],
  }),
  ders({
    mod: "T08",
    ad: "sayfalama-offset-ve-fetch",
    why: "Bin ürünü tek ekranda gösteremezsin. OFFSET baştan kaç satır atlanacağını, FETCH kaç satır alınacağını söyler; böylece her sayfa ayrı istenir.",
    use: "Web sitelerindeki sayfa numaraları, uzun listeler ve “daha fazla göster” düğmesi.",
    terms: [
      [
        "Sayfalama",
        "paging, pagination",
        "Sonucu eşit parçalara bölerek gösterme.",
      ],
      ["OFFSET", "offset", "Baştan atlanacak satır sayısı."],
      ["FETCH NEXT", "fetch", "Atlamadan sonra alınacak satır sayısı."],
    ],
    intro: [
      {
        h: "Atla ve al",
        p: [
          "ORDER BY’dan sonra yazılır. Aşağıda fiyata göre sıralı listenin ikinci üçlüsü alınır.",
        ],
        b: sayfa(SAYFA[0] as never, 3, 3),
      },
      {
        h: "Sayfa numarasından OFFSET bulmak",
        p: [
          "Atlanacak satır = (sayfa numarası - 1) × sayfa boyutu. Üçüncü sayfa, sayfa boyutu 3 ise 6 satır atlar.",
        ],
        tablo: {
          head: ["Sayfa", "OFFSET", "FETCH NEXT"],
          rows: [
            ["1", "0", "3"],
            ["2", "3", "3"],
            ["3", "6", "3"],
          ],
        },
      },
    ],
    sahne: sayfa(SAYFA[1] as never, 2, 2, true),
    details: [
      {
        h: "ORDER BY zorunludur",
        p: [
          "OFFSET ve FETCH, ORDER BY bölümünün parçasıdır. FETCH yazmadan OFFSET kullanılabilir; o zaman kalan bütün satırlar gelir. FETCH ise OFFSET olmadan yazılamaz.",
        ],
      },
      {
        h: "Sıra kesin olmalı",
        p: [
          "Aynı fiyatta iki ürün varsa ve yalnız Fiyat’a göre sıralarsan, bir ürün iki sayfada da görünebilir ya da hiç görünmeyebilir. Sona birincil anahtarı ekle.",
        ],
      },
      {
        h: "Büyük OFFSET yavaşlar",
        p: [
          "SQL Server atlanan satırları da sırayla geçer. Çok ileri sayfalarda, son görülen kayıttan devam etmek daha hızlıdır: WHERE UrunId > @SonId ORDER BY UrunId.",
        ],
      },
      {
        h: "Diğer veritabanlarında",
        p: [
          "Aynı iş farklı yazılır. Bu kursta SQL Server yazımını kullanıyoruz.",
        ],
        tablo: {
          head: ["Veritabanı", "3 satır atla, 3 satır al"],
          rows: [
            ["SQL Server", "OFFSET 3 ROWS FETCH NEXT 3 ROWS ONLY"],
            ["MySQL, SQLite", "LIMIT 3 OFFSET 3"],
          ],
        },
      },
    ],
    realWorld: [
      "Alışveriş sitesi her sayfada 24 ürün ister.",
      "Raporlama ekranı, son görülen kayıttan devam ederek hızlı kalır.",
    ],
    mistakes: [
      [
        "OFFSET’e sayfa numarasını yazmak",
        "OFFSET 2 ikinci sayfa sanılır.",
        "OFFSET satır sayar. (sayfa - 1) × boyut hesabını yap.",
      ],
      [
        "TOP ile OFFSET’i birlikte kullanmak",
        "İkisi de satır sınırlar.",
        "Aynı sorguda birlikte kullanılamazlar; FETCH yeter.",
      ],
    ],
    kolay: [
      bAdet("Sayfada kaç satır var?", "Son sayfa eksik kalabilir.", (r) => {
        const x = pick(r, SAYFA);
        const n = int(r, 2, 4);
        const k = int(r, 1, Math.ceil(x[0].satirlar.length / n));
        return {
          q: sayfa(x, (k - 1) * n, n),
          tuzak: [
            [
              n,
              "FETCH en çok bu kadar satır alır; geriye daha az satır kalmış olabilir.",
            ],
          ],
        };
      }),
      bSonuc(
        "Hangi sayfa?",
        "Sıralı listede ilk görünen satır kaçıncı?",
        (r) => {
          const x = pick(r, SAYFA);
          const n = int(r, 2, 3);
          const k = int(r, 2, 3);
          return {
            dogru: sayfa(x, (k - 1) * n, n),
            yanlis: [
              [sayfa(x, k, n), "OFFSET’e sayfa numarası yazılmış."],
              [sayfa(x, (k - 2) * n, n), "Bir önceki sayfa."],
              [sayfa(x, (k - 1) * n, n, true), "Sıralama yönü ters."],
            ],
          };
        },
      ),
      siniflaSor(
        "OFFSET kaç olmalı?",
        "Sayfa boyutu 10. Her sayfa için OFFSET değerini seç.",
        "(sayfa - 1) × 10",
        () => ({
          siniflar: ["0", "10", "20", "40", "90"],
          durumlar: [
            ["1. sayfa", "0", "Hiç satır atlanmaz."],
            ["2. sayfa", "10", "İlk 10 satır atlanır."],
            ["3. sayfa", "20", "İlk iki sayfa atlanır."],
            ["5. sayfa", "40", "Dört sayfa atlanır."],
            ["10. sayfa", "90", "Dokuz sayfa atlanır."],
          ],
        }),
      ),
    ],
    orta: [
      bBosluk("Sayfa sorgusunu yaz", "Önce atlanacak satırı hesapla.", (r) => {
        const x = pick(r, SAYFA);
        const n = int(r, 2, 3);
        const k = int(r, 2, 3);
        const p = `OFFSET ${(k - 1) * n} ROWS FETCH NEXT ${n} ROWS ONLY`;
        return {
          q: sayfa(x, (k - 1) * n, n),
          bosluk: [
            [p, `OFFSET ${(k - 1) * n} ROWS FETCH FIRST ${n} ROWS ONLY`],
          ],
          istek: `Sayfa boyutu ${n}. ${k}. sayfayı getir.`,
          neden: `(${k} - 1) × ${n} = ${(k - 1) * n} satır atlanır.`,
          tuzak: [
            ...(k === (k - 1) * n
              ? []
              : [
                  [
                    0,
                    [`OFFSET ${k} ROWS FETCH NEXT ${n} ROWS ONLY`],
                    "OFFSET sayfa değil, satır sayar.",
                  ] as [number, string[], string],
                ]),
            [
              0,
              [`LIMIT ${n} OFFSET ${(k - 1) * n}`],
              "LIMIT, SQL Server’da yoktur.",
            ],
          ],
        };
      }),
      bHucre(
        "Sayfanın ilk satırı",
        "Listeyi sırala, istenen kadar atla.",
        (r) => {
          const x = pick(
            r,
            SAYFA.filter((y) => y[2] !== "Tarih"),
          );
          const n = int(r, 1, x[0].satirlar.length - 2);
          const q = sayfa(x, n, 2, pick(r, [true, false]));
          return { q, yer: [[0, q.sec.length - 1]] };
        },
      ),
      bHavuz("Kaybolan kayıt", "Sıralama her satır için kesin mi?", [
        {
          soru: "Çamaşır suyu hem 1. hem 2. sayfada, Pirinç ise hiç görünmedi. Neden?",
          kod: [
            "SELECT Ad, Fiyat",
            "FROM Urun",
            "ORDER BY Fiyat DESC",
            "OFFSET 0 ROWS FETCH NEXT 1 ROWS ONLY;",
          ],
          tablolar: [Urun],
          dogru:
            "İkisinin fiyatı eşit; sıraları sayfadan sayfaya değişebiliyor.",
          yanlis: {
            "FETCH aynı satırı iki kez okur.":
              "Her sorgu kendi sırasına göre okur.",
            "OFFSET 0 kullanılamaz.": "İlk sayfa için doğru değerdir.",
          },
          neden: "ORDER BY Fiyat DESC, UrunId yazılırsa sıra kesinleşir.",
        },
        {
          soru: "ORDER BY yazmadan OFFSET kullanılırsa ne olur?",
          dogru: "Yazım hatası alınır.",
          yanlis: {
            "Satırlar birincil anahtara göre gelir.":
              "Böyle bir varsayılan yoktur; sorgu çalışmaz.",
            "OFFSET yok sayılır.": "SQL Server komutu reddeder.",
          },
          neden: "OFFSET ve FETCH, ORDER BY’ın parçasıdır.",
        },
        {
          soru: "Kullanıcı 2. sayfaya geçerken listenin başına yeni ürün eklendi. Ne olabilir?",
          dogru: "1. sayfanın son satırı 2. sayfada yeniden görünür.",
          yanlis: {
            "Yeni ürün 2. sayfanın sonuna yazılır.":
              "Yeri sıralamaya bağlıdır.",
            "Sorgu hata verir.": "Yeni satır sorguyu bozmaz.",
          },
          neden:
            "Her satır bir kaydı. Son görülen kayıttan devam eden yöntemde bu olmaz.",
        },
      ]),
    ],
    zor: [
      bIki("Aynı sayfa mı?", "Sıra numarasıyla OFFSET’i karşılaştır.", (r) => {
        const x = pick(
          r,
          SAYFA.filter(([, g, s, k]) => g !== s && s !== k && g !== k),
        );
        const n = int(r, 1, 3);
        const at = int(r, 1, 3);
        const kay = pick(r, [0, 0, 1]);
        const [t, g, s, k] = x;
        const ic = pen(
          t,
          [g, s],
          [
            [
              { f: "ROW_NUMBER", sirala: [{ sutun: s }, { sutun: k }] },
              "SatirNo",
            ],
          ],
        );
        return {
          a: sayfa(x, at, n),
          b: S({
            t: tabloOlarak("Sirali", ic),
            ile: [{ ad: "Sirali", sorgu: ic }],
            sec: [g, s],
            kosul: {
              t: "arasi",
              s: "SatirNo",
              alt: at + 1 - kay,
              ust: at + n - kay,
            },
          }),
          neden: `OFFSET ${at} ROWS FETCH NEXT ${n}, ${at + 1} ile ${at + n} arasındaki satır numaralarına karşılık gelir.`,
        };
      }),
      bAdet("Son sayfa", "Önce süz, sonra atla.", (r) => {
        const x = pick(
          r,
          SAYFA.filter((y) => y[2] !== "Tarih"),
        );
        const i = x[0].sutunlar.findIndex((s) => s.ad === x[2]);
        const n = int(r, 2, 4);
        return {
          q: {
            ...sayfa(x, n, n),
            kosul: kk(
              x[2],
              pick(r, [">=", "<="]),
              pick(r, x[0].satirlar)[i] ?? null,
            ),
          },
          tuzak: [[n, "Süzmeden sonra yeterli satır kalmamış olabilir."]],
        };
      }),
      bSonuc("Süzgeç ve sayfa", "WHERE sayfalamadan önce işlenir.", (r) => {
        const n = pick(r, [10, 20, 30]);
        const at = int(r, 1, 3);
        const al = int(r, 1, 2);
        const y = (k: boolean, a: number, l: number, az2 = false) => ({
          ...sayfa(SAYFA[0] as never, a, l, az2),
          kosul: k ? kk("Fiyat", ">", n) : undefined,
        });
        return {
          dogru: y(true, at, al),
          yanlis: [
            [y(false, at, al), "Fiyat süzgeci yok."],
            [y(true, 0, al), "Satır atlanmamış."],
            [y(true, at, al, true), "Sıralama ters."],
          ],
        };
      }),
    ],
    sources: [
      ms(
        "t-sql/queries/select-order-by-clause-transact-sql",
        "ORDER BY",
        "OFFSET, FETCH ve sayfalama",
      ),
    ],
  }),
];

/** Bölümsüz ilk n: gösterilen sütunlar bölümlü sorguyla aynı kalır. */
function ilklerS(x: [Tablo, string, string, string, string], n: number) {
  const ic = pen(x[0], [x[3], x[2], x[1]], [[w("RANK", x, false), "Sira"]]);
  return {
    t: tabloOlarak("Sirali", ic),
    ile: [{ ad: "Sirali", sorgu: ic }],
    sec: [x[3], x[2], x[1]],
    kosul: kk("Sira", "<=", n),
  };
}

export const LESSONS = listele(LISTE);
