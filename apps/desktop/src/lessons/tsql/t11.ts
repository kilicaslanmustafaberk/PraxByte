/** T11: işlem (transaction), yalıtım düzeyleri ve kilitlenme. */
import { int, type LessonContent, pick } from "../types.ts";
import {
  akis,
  ata,
  bildir,
  eger,
  ifade,
  type Komut,
  tek,
  yaz,
} from "./akis.ts";
import { bBosluk, bHavuz, bHucre, bIleti, bSec, bSirala } from "./betikSor.ts";
import { ardindan, ekleS, oynat } from "./dml.ts";
import { guncelle } from "./genis.ts";
import { ham, uygula } from "./ham.ts";
import { ders, listele, S } from "./kisa.ts";
import { kk, ms, siniflaSor } from "./ortak.ts";
import type { Tablo } from "./tablo.ts";
import { StokHareketi, Urun } from "./veri.ts";

type R = () => number;
const stokla = (id: number, op: "+" | "-", n: number) =>
  uygula(Urun, (t) =>
    guncelle(t, [oynat(t, "Stok", op, n)], kk("UrunId", "=", id)),
  );
const hareket = (id: number, n: number) =>
  uygula(StokHareketi, (t) =>
    ekleS(
      t,
      ["UrunId", "TedarikciId", "Tarih", "Miktar"],
      [[id, null, "2026-12-20", n]],
    ),
  );
const stok = (t: Tablo, id: number) =>
  t.satirlar.find((x) => x[0] === id)?.[4] as number;
const stokOku = (id: number) =>
  ata(
    "Stok",
    ifade(`Stok FROM Urun WHERE UrunId = ${id}`, (d) =>
      stok(d.tablolar.Urun as Tablo, id),
    ),
    true,
  );
const DOLU = [1, 3, 4, 5, 7, 8];
const sonStok = (k: Komut[], id: number) =>
  ardindan(akis(k, [Urun]), (t) =>
    S({ t, sec: ["Stok"], kosul: kk("UrunId", "=", id) }),
  );

/** İki oturumlu zaman çizelgesi: yalıtım düzeyine göre A oturumunun son okuduğu değer. */
const DUZEY = [
  "READ UNCOMMITTED",
  "READ COMMITTED",
  "REPEATABLE READ",
  "SNAPSHOT",
  "SERIALIZABLE",
] as const;
type Duzey = (typeof DUZEY)[number];
interface Zaman {
  kod: string[];
  cevap: number;
  neden: string;
  diger: number;
}
const oturum = (no: number, kim: "A" | "B", ...s: string[]) => [
  `-- ${no}. adım, oturum ${kim}`,
  ...s,
];
const kirli = (r: R, d: Duzey): Zaman => {
  const id = pick(r, DOLU);
  const p = stok(Urun, id);
  const y = p + pick(r, [10, 20, 50]);
  const oku = [`SELECT Stok FROM Urun WHERE UrunId = ${id};`];
  return {
    kod: [
      ...oturum(
        1,
        "B",
        "BEGIN TRANSACTION;",
        `UPDATE Urun SET Stok = ${y} WHERE UrunId = ${id};`,
      ),
      ...oturum(2, "A", `SET TRANSACTION ISOLATION LEVEL ${d};`, ...oku),
      ...oturum(3, "B", "ROLLBACK TRANSACTION;"),
    ],
    cevap: d === "READ UNCOMMITTED" ? y : p,
    diger: d === "READ UNCOMMITTED" ? p : y,
    neden:
      d === "READ UNCOMMITTED"
        ? `A, onaylanmamış ${y} değerini okur. B geri aldığı için bu değer hiç var olmamış sayılır: kirli okuma.`
        : d === "SNAPSHOT"
          ? `A beklemeden, son onaylanmış ${p} değerini okur.`
          : `A, B bitene kadar bekler; B geri alınca ${p} değerini okur.`,
  };
};
const tekrar = (r: R, d: Duzey): Zaman => {
  const id = pick(r, DOLU);
  const p = stok(Urun, id);
  const y = p + pick(r, [5, 15, 30]);
  const oku = [`SELECT Stok FROM Urun WHERE UrunId = ${id};`];
  const yeni = d === "READ UNCOMMITTED" || d === "READ COMMITTED";
  return {
    kod: [
      ...oturum(
        1,
        "A",
        `SET TRANSACTION ISOLATION LEVEL ${d};`,
        "BEGIN TRANSACTION;",
        ...oku,
      ),
      ...oturum(2, "B", `UPDATE Urun SET Stok = ${y} WHERE UrunId = ${id};`),
      ...oturum(3, "A", ...oku, "COMMIT TRANSACTION;"),
    ],
    cevap: yeni ? y : p,
    diger: yeni ? p : y,
    neden: yeni
      ? `Bu düzeyde B araya girip değeri değiştirebilir. A ikinci okumada ${y} görür: tekrarlanamayan okuma.`
      : d === "SNAPSHOT"
        ? `A, işleminin başındaki sürümü görmeyi sürdürür: ${p}. B beklemez.`
        : `A okuduğu satırın kilidini işlem bitene kadar tutar. B bekler, A yine ${p} okur.`,
  };
};
const hayalet = (r: R, d: Duzey): Zaman => {
  const k = pick(r, [1, 2, 3]);
  const n = Urun.satirlar.filter((x) => x[2] === k).length;
  const oku = [`SELECT COUNT(*) AS Adet FROM Urun WHERE KategoriId = ${k};`];
  const ek = int(r, 1, 3);
  const yeni = d !== "SNAPSHOT" && d !== "SERIALIZABLE";
  return {
    kod: [
      ...oturum(
        1,
        "A",
        `SET TRANSACTION ISOLATION LEVEL ${d};`,
        "BEGIN TRANSACTION;",
        ...oku,
      ),
      ...oturum(
        2,
        "B",
        "INSERT INTO Urun (Ad, KategoriId, Fiyat, Stok)",
        `VALUES ${Array.from({ length: ek }, (_, i) => `(N'Yeni ${i + 1}', ${k}, 10.00, 5)`).join(", ")};`,
      ),
      ...oturum(3, "A", ...oku, "COMMIT TRANSACTION;"),
    ],
    cevap: yeni ? n + ek : n,
    diger: yeni ? n : n + ek,
    neden: yeni
      ? `Bu düzey yeni satır eklenmesini engellemez. A ikinci sayımda ${n + ek} görür: hayalet satır.`
      : d === "SNAPSHOT"
        ? `A, işleminin başındaki sürümü sayar: ${n}.`
        : `A okuduğu aralığı kilitler; B bekler ve A yine ${n} sayar.`,
  };
};
const zaman = (
  ad: string,
  ipucu: string,
  uret: (r: R) => Zaman,
  soru: string,
) =>
  bHucre(ad, ipucu, (r) => {
    const z = uret(r);
    return {
      q: ham(z.kod, { Okunan: z.cevap }, [z.neden], true),
      tablolar: [Urun],
      soru: `${soru} Oturumlar numaralı sırayla ilerler; READ_COMMITTED_SNAPSHOT kapalıdır.`,
      tuzak: [
        [
          z.diger,
          "Bu düzeyde B’nin değişikliği A’ya görünür mü, yoksa A bekler ya da eski sürümü mü okur?",
        ],
      ],
    };
  });

/** Kilit sırası: iki oturumun ikişer satırı güncellemesi. */
const kilit = (r: R) => {
  const [x, y, z, w] = [...DOLU].sort(() => r() - 0.5) as [
    number,
    number,
    number,
    number,
  ];
  const tur = pick(r, ["olu", "bekler", "bagimsiz", "zincir"] as const);
  const a = [x, y];
  const b = { olu: [y, x], bekler: [x, y], bagimsiz: [z, w], zincir: [y, z] }[
    tur
  ];
  const u = (id: number) =>
    `UPDATE Urun SET Stok = Stok - 1 WHERE UrunId = ${id};`;
  return {
    tur,
    a,
    b,
    kod: [
      ...oturum(1, "A", "BEGIN TRANSACTION;", u(a[0] as number)),
      ...oturum(2, "B", "BEGIN TRANSACTION;", u(b[0] as number)),
      ...oturum(3, "A", u(a[1] as number), "COMMIT TRANSACTION;"),
      ...oturum(4, "B", u(b[1] as number), "COMMIT TRANSACTION;"),
    ],
    neden: {
      olu: `A, ${x} numaralı satırı tutarken ${y} numaralıyı ister; B tam tersini yapar. İkisi de birbirini bekler.`,
      bekler: `İki oturum da önce ${x} numaralı satırı ister. B baştan bekler, A bitince devam eder.`,
      bagimsiz:
        "Oturumlar farklı satırları günceller; birbirlerini beklemezler.",
      zincir: `A, ${y} numaralı satır için B’yi bekler. B, A’nın tuttuğu bir satırı istemez; bitince A devam eder.`,
    }[tur],
  };
};
const KILIT = {
  olu: "Kilitlenme oluşur; oturumlardan biri 1205 hatası alır.",
  bekler: "Bir oturum ötekini bekler, sonra ikisi de tamamlanır.",
  bagimsiz: "Hiçbir oturum beklemez.",
};
const secenek = (dogru: string, hepsi: string[], neden: string) =>
  Object.fromEntries(hepsi.filter((x) => x !== dogru).map((x) => [x, neden]));

const LISTE: LessonContent[] = [
  ders({
    mod: "T11",
    ad: "begin-commit-ve-rollback",
    why: "Satışta iki iş yapılır: ürünün stoğu düşer ve stok hareketi yazılır. Elektrik tam arada kesilirse stok azalmış ama kayıt yazılmamış olur. İşlem, bu iki değişikliği ayrılmaz bir bütün yapar.",
    use: "Para aktarma, satış, rezervasyon ve birden çok tabloyu değiştiren her iş.",
    terms: [
      [
        "İşlem",
        "transaction",
        "Ya tamamı uygulanan ya da tamamı geri alınan komut grubu.",
      ],
      ["Onaylama", "COMMIT", "İşlemdeki değişiklikleri kalıcı yapma."],
      ["Geri alma", "ROLLBACK", "Tabloları işlemin başındaki hâline döndürme."],
    ],
    intro: [
      {
        h: "İkisi birlikte ya da hiçbiri",
        p: [
          "BEGIN TRANSACTION işlemi açar. İki değişiklik de başarılıysa COMMIT kalıcı yapar. Aşağıdaki sahnede iki tablonun nasıl değiştiğini adım adım izle.",
        ],
        b: akis(
          [tek("basla"), stokla(1, "-", 5), hareket(1, -5), tek("onayla")],
          [Urun, StokHareketi],
        ),
      },
      {
        h: "Vazgeçmek",
        p: [
          "ROLLBACK işlemdeki bütün değişiklikleri geri alır. Yalnız son komut değil, BEGIN TRANSACTION’dan beri yapılanların hepsi gider.",
        ],
        b: akis(
          [tek("basla"), stokla(1, "-", 5), stokla(4, "-", 10), tek("geri")],
          [Urun],
        ),
      },
    ],
    sahne: akis(
      [
        tek("basla"),
        stokla(5, "-", 2),
        eger(
          ifade("@@ROWCOUNT = 1", (d) => d.satir === 1),
          [hareket(5, -2), tek("onayla")],
          [tek("geri")],
        ),
      ],
      [Urun, StokHareketi],
    ),
    details: [
      {
        h: "Kendiliğinden onay",
        p: [
          "BEGIN TRANSACTION yazmazsan SQL Server her komutu ayrı bir işlem sayar ve biter bitmez onaylar (autocommit). O komut artık ROLLBACK ile geri alınamaz.",
        ],
      },
      {
        h: "ACID: işlemin dört sözü",
        p: ["Veritabanları işlemler için dört özellik sağlar."],
        tablo: {
          head: ["Özellik", "Anlamı", "Satış örneği"],
          rows: [
            [
              "Bölünmezlik (atomicity)",
              "Hepsi ya da hiçbiri",
              "Stok düştüyse hareket de yazılmıştır",
            ],
            [
              "Tutarlılık (consistency)",
              "Kurallar bozulmaz",
              "Olmayan ürüne hareket yazılamaz",
            ],
            [
              "Yalıtım (isolation)",
              "Yarım iş başkasını etkilemez",
              "Aynı anda iki satış birbirini bozmaz",
            ],
            [
              "Kalıcılık (durability)",
              "Onaylanan kaybolmaz",
              "COMMIT’ten sonra elektrik kesilse de kalır",
            ],
          ],
        },
      },
      {
        h: "İç içe işlem sayacı",
        p: [
          "@@TRANCOUNT açık işlem sayısını verir. İkinci BEGIN TRANSACTION yeni ve bağımsız bir işlem açmaz, yalnız sayacı artırır. İçteki COMMIT sayacı azaltır; değişiklik ancak sayaç 0’a inince kalıcı olur. ROLLBACK ise tek seferde sayacı 0 yapar ve her şeyi geri alır.",
        ],
        b: akis(
          [
            tek("basla"),
            tek("basla"),
            stokla(3, "+", 5),
            tek("onayla"),
            yaz(ifade("@@TRANCOUNT", (d) => d.acik)),
            tek("geri"),
          ],
          [Urun],
          { yalnizSunucu: true },
        ),
      },
      {
        h: "İşlemi kısa tut",
        p: [
          "Açık işlem, değiştirdiği satırların kilidini bırakmaz. Kullanıcıdan onay beklerken ya da uzun bir hesap sırasında işlemi açık bırakma.",
        ],
      },
    ],
    realWorld: [
      "Banka havalesinde bir hesaptan düşülen para öteki hesaba eklenmeden işlem onaylanmaz.",
      "Bilet sitesi koltuğu ayırma ile ödeme kaydını aynı işlemde yazar.",
    ],
    mistakes: [
      [
        "Hata olunca işlemin kendiliğinden geri alınacağını sanmak",
        "İşlem hepsi ya da hiçbiri diye öğrenilir.",
        "Kısıt hatasında varsayılan olarak yalnız o komut geri alınır; işlem açık kalır. SET XACT_ABORT ON ve TRY…CATCH kullan (T14).",
      ],
      [
        "COMMIT’i unutmak",
        "Kendi pencerende değişiklik görünür.",
        "Başkaları bekler ve bağlantı kapanınca değişiklik geri alınır. SELECT @@TRANCOUNT ile denetle.",
      ],
    ],
    kolay: [
      bHucre(
        "Stok kaç oldu?",
        "İşlem COMMIT ile mi, ROLLBACK ile mi bitti?",
        (r) => {
          const id = pick(r, DOLU);
          const n = int(r, 2, 9);
          const op = pick(r, ["+", "-"] as const);
          const k = pick(r, ["onayla", "geri"] as const);
          const s = stok(Urun, id);
          return {
            q: sonStok([tek("basla"), stokla(id, op, n), tek(k)], id),
            tablolar: [Urun],
            tuzak: [
              [
                k === "onayla" ? s : op === "+" ? s + n : s - n,
                k === "onayla"
                  ? "COMMIT değişikliği kalıcı yapar."
                  : "ROLLBACK değişikliği geri alır.",
              ],
            ],
          };
        },
      ),
      siniflaSor(
        "ACID özelliği",
        "Her durum hangi özelliği anlatır?",
        "Hepsi ya da hiçbiri mi, kural mı, eşzamanlılık mı, kalıcılık mı?",
        () => ({
          siniflar: ["Bölünmezlik", "Tutarlılık", "Yalıtım", "Kalıcılık"],
          durumlar: [
            [
              "Stok düştü, hareket yazılamadı; ikisi de geri alındı",
              "Bölünmezlik",
              "Yarım iş kalmaz.",
            ],
            [
              "COMMIT’ten sonra sunucu kapandı, kayıt duruyor",
              "Kalıcılık",
              "Onaylanan veri korunur.",
            ],
            [
              "Onaylanmamış fiyat başka oturuma görünmedi",
              "Yalıtım",
              "Yarım iş sızmaz.",
            ],
            [
              "CHECK kuralını bozan satır kabul edilmedi",
              "Tutarlılık",
              "Kurallar korunur.",
            ],
            [
              "Havalenin iki yarısı birlikte onaylandı",
              "Bölünmezlik",
              "İki değişiklik tek iştir.",
            ],
            [
              "Aynı koltuğu isteyen iki kişiden biri bekledi",
              "Yalıtım",
              "Eşzamanlı işler birbirini bozmaz.",
            ],
          ],
        }),
      ),
      bSirala(
        "Satışın adımları",
        "Satışı güvenle kaydetmenin adımları nedir?",
        "İşlem, ilk değişiklikten önce açılır.",
        (r) =>
          pick(r, [
            [
              "BEGIN TRANSACTION",
              "Ürünün stoğunu düşür",
              "Stok hareketini yaz",
              "COMMIT TRANSACTION",
            ],
            [
              "BEGIN TRANSACTION",
              "Siparis satırını ekle",
              "SiparisDetay satırlarını ekle",
              "Stokları düşür",
              "COMMIT TRANSACTION",
            ],
            [
              "BEGIN TRANSACTION",
              "Stoğu düşür",
              "Etkilenen satır sayısının 0 olduğunu gör",
              "ROLLBACK TRANSACTION",
            ],
          ]),
      ),
    ],
    orta: [
      bHucre("Ne kalıcı oldu?", "Her işlemi ayrı değerlendir.", (r) => {
        const id = pick(r, DOLU);
        const [a, b, c] = [int(r, 1, 4), int(r, 5, 8), int(r, 10, 15)];
        const [x, y] = pick(r, [
          ["onayla", "geri"],
          ["geri", "onayla"],
          ["geri", "geri"],
          ["onayla", "onayla"],
        ] as const);
        return {
          q: sonStok(
            [
              tek("basla"),
              stokla(id, "+", a),
              stokla(id, "+", b),
              tek(x),
              tek("basla"),
              stokla(id, "-", c),
              tek(y),
            ],
            id,
          ),
          tablolar: [Urun],
          tuzak: [
            [
              stok(Urun, id) + a + b - c,
              "Geri alınan işlemin değişikliklerini sayma.",
            ],
          ],
        };
      }),
      bHucre(
        "Koşula göre onay",
        "@@ROWCOUNT son komutun etkilediği satır sayısıdır.",
        (r) => {
          const id = pick(r, DOLU);
          const var_ = pick(r, [true, false]);
          const n = int(r, 2, 8);
          const baska = var_ ? id : pick(r, [20, 30, 99]);
          return {
            q: sonStok(
              [
                tek("basla"),
                stokla(id, "-", n),
                stokla(baska, "+", 1),
                eger(
                  ifade("@@ROWCOUNT = 1", (d) => d.satir === 1),
                  [tek("onayla")],
                  [tek("geri")],
                ),
              ],
              id,
            ),
            tablolar: [Urun],
            tuzak: [
              [
                stok(Urun, id) - n,
                var_
                  ? "İkinci UPDATE de bu ürünü değiştiriyor."
                  : "İkinci UPDATE satır bulamadı; işlem geri alınır.",
              ],
            ],
          };
        },
      ),
      bBosluk("İşlemi tamamla", "Kalıcı mı olacak, vazgeçilecek mi?", (r) => {
        const id = pick(r, DOLU);
        const n = int(r, 1, 9);
        const [k, p, kisa, istek, yanlis] = pick(r, [
          [
            "onayla",
            "COMMIT TRANSACTION",
            "COMMIT",
            "Değişikliği kalıcı yap.",
            "ROLLBACK TRANSACTION",
          ],
          [
            "geri",
            "ROLLBACK TRANSACTION",
            "ROLLBACK",
            "Değişikliği geri al.",
            "COMMIT TRANSACTION",
          ],
        ] as const);
        return {
          q: sonStok([tek("basla"), stokla(id, "-", n), tek(k)], id),
          bosluk: [[p, kisa, `${kisa} TRAN`]],
          istek,
          neden:
            k === "onayla"
              ? "COMMIT işlemi onaylar."
              : "ROLLBACK işlemin başına döndürür.",
          tuzak: [[0, [yanlis], "Bu komut istenenin tersini yapar."]],
          tablolar: [Urun],
        };
      }),
    ],
    zor: [
      bIleti(
        "Sayaç ne yazar?",
        "BEGIN artırır, COMMIT azaltır, ROLLBACK 0 yapar.",
        (r) => {
          const say = yaz(ifade("@@TRANCOUNT", (d) => d.acik));
          const k: Komut[] = [tek("basla"), say];
          if (r() < 0.7) k.push(tek("basla"), say);
          if (k.length > 2 && r() < 0.6) k.push(tek("onayla"), say);
          k.push(tek(pick(r, ["geri", "geri", "onayla"] as const)), say);
          // Açık işlem kalmasın.
          const acik = k.reduce(
            (a, x) =>
              x.k === "basla"
                ? a + 1
                : x.k === "onayla"
                  ? a - 1
                  : x.k === "geri"
                    ? 0
                    : a,
            0,
          );
          for (let i = 0; i < acik; i++) k.push(tek("onayla"));
          return {
            b: akis(k, [], {
              yalnizSunucu: k.filter((x) => x.k === "basla").length > 1,
            }),
          };
        },
      ),
      bHavuz(
        "Yarım kalan iş",
        "Hangi değişiklik onaylandı, işlem hâlâ açık mı?",
        [
          {
            soru: "İşlem içinde UPDATE başarılı oldu, ardından INSERT yabancı anahtar hatası verdi. XACT_ABORT kapalı ve betik COMMIT ile sürüyor. Ne olur?",
            kod: [
              "BEGIN TRANSACTION;",
              "UPDATE Urun SET Stok = Stok - 5 WHERE UrunId = 1;",
              "INSERT INTO StokHareketi (UrunId, Tarih, Miktar)",
              "VALUES (99, '2026-12-20', -5);",
              "COMMIT TRANSACTION;",
            ],
            tablolar: [Urun],
            dogru: "Stok düşer ama hareket yazılmaz; yarım iş onaylanır.",
            yanlis: {
              "Hata işlemi kendiliğinden geri alır.":
                "Kısıt hatası varsayılan olarak yalnız kendi komutunu geri alır.",
              "COMMIT hata olduğu için çalışmaz.":
                "Hata betiği durdurmaz; COMMIT çalışır.",
            },
            neden: "SET XACT_ABORT ON ya da TRY…CATCH ile ROLLBACK gerekir.",
          },
          {
            soru: "İşlemi açtın, UPDATE çalıştırdın ve öğle yemeğine çıktın. Arkadaşın aynı satırı güncelleyemiyor. Neden?",
            dogru: "Açık işlemin o satırda yazma kilidini tutuyor.",
            yanlis: {
              "SQL Server tabloyu gün boyu kapattı.":
                "Kilit yalnız işlem bitene kadar sürer.",
              "Arkadaşının yetkisi yok.":
                "Yetki sorunu hemen hata verirdi; burada bekliyor.",
            },
            neden: "COMMIT ya da ROLLBACK kilidi bırakır.",
          },
          {
            soru: "COMMIT başarıyla bittikten bir saniye sonra sunucu kapandı. Açılınca ne görürsün?",
            dogru: "Değişiklik yerindedir.",
            yanlis: {
              "Değişiklik kaybolmuştur; diske yazılmamıştı.":
                "COMMIT, günlük kaydı diske yazılınca tamamlanır.",
              "Yarısı uygulanmıştır.": "Bölünmezlik buna izin vermez.",
            },
            neden:
              "Sunucu açılırken işlem günlüğünü okuyup onaylanan işleri tamamlar (varsayılan, tam kalıcı işlemlerde).",
          },
        ],
      ),
      bHucre(
        "Ara değere aldanma",
        "PRINT anındaki değer ile son değeri ayır.",
        (r) => {
          const id = pick(r, DOLU);
          const [a, b] = [int(r, 2, 6), int(r, 7, 12)];
          const geri = pick(r, [true, false]);
          return {
            q: sonStok(
              [
                stokla(id, "+", a),
                tek("basla"),
                stokla(id, "+", b),
                bildir("Stok", "int"),
                stokOku(id),
                yaz(ifade("@Stok", (d) => d.v.Stok ?? null)),
                tek(geri ? "geri" : "onayla"),
              ],
              id,
            ),
            tablolar: [Urun],
            soru: "PRINT’in değil, en sondaki SELECT’in verdiği değeri yaz.",
            tuzak: [
              [
                geri ? stok(Urun, id) + a + b : stok(Urun, id) + a,
                "İlk UPDATE işlemden önce kendiliğinden onaylandı. İşlemin nasıl bittiğine bak.",
              ],
              [stok(Urun, id), "İşlemden önceki UPDATE geri alınmaz."],
            ],
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/language-elements/transactions-transact-sql",
        "Transactions",
        "Onaylama biçimleri",
      ),
      ms(
        "t-sql/language-elements/rollback-transaction-transact-sql",
        "ROLLBACK TRANSACTION",
        "Geri alma ve @@TRANCOUNT",
      ),
    ],
  }),
  ders({
    mod: "T11",
    ad: "yalitim-duzeyleri",
    why: "Sen rapor çekerken başka biri aynı satırları değiştirebilir. Raporun iki yerinde farklı toplam görmek ister misin? Yalıtım düzeyi, başkasının değişikliğini ne kadar ve ne zaman göreceğini belirler.",
    use: "Eşzamanlı çalışan uygulamalar, stok ayırma ve uzun raporlar.",
    terms: [
      [
        "Yalıtım düzeyi",
        "isolation level",
        "Bir işlemin başka işlemlerden ne kadar korunacağını belirleyen ayar.",
      ],
      ["Kirli okuma", "dirty read", "Henüz onaylanmamış değeri okuma."],
      [
        "Tekrarlanamayan okuma",
        "non-repeatable read",
        "Aynı satırı ikinci okuyuşta farklı değer görme.",
      ],
      [
        "Hayalet satır",
        "phantom read",
        "Aynı koşulla ikinci okuyuşta yeni satır görme.",
      ],
    ],
    intro: [
      {
        h: "Üç sorun",
        p: [
          "B oturumu değeri değiştirdi ama onaylamadı. A bu değeri okur ve B vazgeçerse A hiç var olmamış bir değerle iş yapmış olur. Buna kirli okuma denir.",
        ],
        kod: kirli(() => 0, "READ UNCOMMITTED").kod,
      },
      {
        h: "Hangi düzey neyi engeller?",
        p: [
          "SQL Server’ın varsayılanı READ COMMITTED’dır. Düzey yükseldikçe sürprizler azalır, ama oturumlar birbirini daha çok bekler.",
        ],
        tablo: {
          head: [
            "Düzey",
            "Kirli okuma",
            "Tekrarlanamayan okuma",
            "Hayalet satır",
          ],
          rows: [
            ["READ UNCOMMITTED", "Olabilir", "Olabilir", "Olabilir"],
            ["READ COMMITTED", "Olmaz", "Olabilir", "Olabilir"],
            ["REPEATABLE READ", "Olmaz", "Olmaz", "Olabilir"],
            ["SERIALIZABLE", "Olmaz", "Olmaz", "Olmaz"],
            ["SNAPSHOT", "Olmaz", "Olmaz", "Olmaz"],
          ],
        },
      },
    ],
    details: [
      {
        h: "Beklemek ya da eski sürümü okumak",
        p: [
          "READ COMMITTED, REPEATABLE READ ve SERIALIZABLE kilitle çalışır: çakışan oturum bekler. SNAPSHOT ise satırın eski sürümünü okur; okuyan yazanı, yazan okuyanı bekletmez.",
          "SNAPSHOT’ı kullanmak için veritabanında ALLOW_SNAPSHOT_ISOLATION açılmış olmalıdır.",
        ],
      },
      {
        h: "READ_COMMITTED_SNAPSHOT",
        p: [
          "Bu veritabanı ayarı açıksa READ COMMITTED de kilit beklemek yerine son onaylanmış sürümü okur. SQL Server’da varsayılan olarak kapalı, Azure SQL Database’de açıktır. Bu dersteki sorular kapalı olduğunu varsayar.",
        ],
      },
      {
        h: "SNAPSHOT’ta güncelleme çakışması",
        p: [
          "SNAPSHOT işlemi, okuduğundan sonra başkasının değiştirdiği satırı güncellemeye kalkarsa 3960 hatası alır ve geri alınır. İşlem baştan denenmelidir. İki işlem aynı görüntüye bakıp farklı satırları değiştirirse bu hata oluşmaz; ikisinin birlikte bozduğu bir kural fark edilmeyebilir. Tablodaki üç sorunu engellese de SNAPSHOT, SERIALIZABLE ile aynı değildir.",
        ],
      },
      {
        h: "NOLOCK bir hızlandırma düğmesi değildir",
        p: [
          "WITH (NOLOCK), o tabloyu READ UNCOMMITTED gibi okutur. Geri alınacak değerleri görebilir; tarama sırasında satırları atlayabilir ya da iki kez okuyabilir.",
        ],
      },
    ],
    realWorld: [
      "Gün sonu raporu SNAPSHOT ile çalışır; satışlar durmadan sürer, rapor tek bir ana bakar.",
      "Son kalan koltuk SERIALIZABLE ya da uygun kilitle ayrılır; iki kişiye satılmaz.",
    ],
    mistakes: [
      [
        "Her yere NOLOCK yazmak",
        "Bekleme azalınca sorun çözüldü sanılır.",
        "Rapor hiç var olmamış değerler içerebilir. Önce uzun işlemleri kısalt, sürümlü okumayı değerlendir.",
      ],
      [
        "Her yerde SERIALIZABLE kullanmak",
        "En güvenli düzey en iyisi sanılır.",
        "Bekleme ve kilitlenme artar. Sorunu engelleyen en düşük düzeyi seç.",
      ],
    ],
    kolay: [
      zaman(
        "Kirli okuma var mı?",
        "B henüz onaylamadı. Düzey bunu gösterir mi?",
        (r) =>
          kirli(r, pick(r, ["READ UNCOMMITTED", "READ COMMITTED", "SNAPSHOT"])),
        "A’nın SELECT komutu hangi Stok değerini verir?",
      ),
      siniflaSor(
        "Sorunun adı",
        "Her durumda hangi okuma sorunu var?",
        "Onaylanmamış değer mi, değişen satır mı, yeni satır mı?",
        () => ({
          siniflar: ["Kirli okuma", "Tekrarlanamayan okuma", "Hayalet satır"],
          durumlar: [
            [
              "Okunan fiyat, sahibi vazgeçince yok oldu",
              "Kirli okuma",
              "Onaylanmamış değer okunmuş.",
            ],
            [
              "Aynı ürünün fiyatı aynı işlemde önce 20, sonra 25 geldi",
              "Tekrarlanamayan okuma",
              "Okunan satır değişmiş.",
            ],
            [
              "Aynı koşulla önce 3, sonra 4 satır geldi",
              "Hayalet satır",
              "Koşula uyan yeni satır eklenmiş.",
            ],
            [
              "Onaylanmamış stokla sipariş kabul edildi",
              "Kirli okuma",
              "Onaylanmamış değer kullanılmış.",
            ],
            [
              "Maaş toplamı alınırken yeni çalışan eklendi, ikinci toplam arttı",
              "Hayalet satır",
              "Aralığa yeni satır girmiş.",
            ],
            [
              "İki kez okunan müşterinin şehri değişti",
              "Tekrarlanamayan okuma",
              "Aynı satır farklı okunmuş.",
            ],
          ],
        }),
      ),
      siniflaSor(
        "Engeller mi?",
        "REPEATABLE READ bu sorunu engeller mi?",
        "Okuduğu satırları kilitler, ama aralığı kilitlemez.",
        () => ({
          siniflar: ["Engeller", "Engellemez"],
          durumlar: [
            [
              "Onaylanmamış değeri okumak",
              "Engeller",
              "READ COMMITTED’ın sağladığını o da sağlar.",
            ],
            [
              "Okunan satırın başkasınca değiştirilmesi",
              "Engeller",
              "Kilit işlem sonuna kadar tutulur.",
            ],
            [
              "Koşula uyan yeni satır eklenmesi",
              "Engellemez",
              "Bunun için SERIALIZABLE gerekir.",
            ],
            [
              "Okunan satırın başkasınca silinmesi",
              "Engeller",
              "Silmek için de o satırın kilidi gerekir.",
            ],
            [
              "İkinci sayımda satır sayısının artması",
              "Engellemez",
              "Hayalet satır oluşabilir.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      zaman(
        "İkinci okuma",
        "A, okuduğu satırı koruyor mu?",
        (r) => tekrar(r, pick(r, DUZEY)),
        "3. adımda A hangi Stok değerini okur?",
      ),
      zaman(
        "İkinci sayım",
        "Yeni satır eklenmesini hangi düzeyler engeller?",
        (r) => hayalet(r, pick(r, DUZEY)),
        "3. adımda A hangi sayıyı görür?",
      ),
      bSec(
        "En düşük yeterli düzey",
        "Sorunu engelleyen ilk düzeyi seç.",
        (r) => {
          const [soru, d, neden] = pick(r, [
            [
              "Yalnız onaylanmış değerler okunmalı; iki okuma arasında değişmesi sorun değil.",
              "READ COMMITTED",
              "Kirli okumayı engeller; fazlası gerekmez.",
            ],
            [
              "Okunan satırlar işlem bitene kadar değişmemeli; yeni satır eklenebilir.",
              "REPEATABLE READ",
              "Okunan satırları kilitli tutar.",
            ],
            [
              "Aynı koşulla iki kez sayınca aynı sayı çıkmalı ve yazanlar beklemeli.",
              "SERIALIZABLE",
              "Aralığı da kilitler.",
            ],
            [
              "Yaklaşık bir gösterge yeterli; onaylanmamış değer görünse de olur.",
              "READ UNCOMMITTED",
              "Beklemez, ama kirli okuma yapabilir.",
            ],
          ] as [string, string, string][]);
          const l = [
            "READ UNCOMMITTED",
            "READ COMMITTED",
            "REPEATABLE READ",
            "SERIALIZABLE",
          ];
          return {
            soru: `İhtiyaç: ${soru} Kilitle çalışan düzeylerden en düşük yeterli olanı hangisidir?`,
            dogru: d,
            yanlis: Object.fromEntries(
              l
                .filter((x) => x !== d)
                .map((x) => [
                  x,
                  l.indexOf(x) < l.indexOf(d)
                    ? "Bu düzey anlatılan sorunu engellemez."
                    : "Yeterli, ama gerekenden çok bekletir.",
                ]),
            ),
            neden,
          };
        },
      ),
    ],
    zor: [
      zaman(
        "Karışık çizelge",
        "Önce sorunun türünü, sonra düzeyi belirle.",
        (r) => pick(r, [kirli, tekrar, hayalet])(r, pick(r, DUZEY)),
        "A’nın son SELECT komutu hangi değeri verir?",
      ),
      bSec(
        "Kim bekler?",
        "Kilitli düzeylerde çakışan bekler; SNAPSHOT’ta okuyan ile yazan beklemez.",
        (r) => {
          const d = pick(r, DUZEY);
          const f = pick(r, [kirli, tekrar, hayalet]);
          const z = f(r, d);
          const kim =
            d === "SNAPSHOT" || d === "READ UNCOMMITTED"
              ? "Kimse beklemez."
              : f === kirli
                ? "A bekler."
                : (f === tekrar && d !== "READ COMMITTED") ||
                    (f === hayalet && d === "SERIALIZABLE")
                  ? "B bekler."
                  : "Kimse beklemez.";
          return {
            soru: "Bu çizelgede hangi oturum ötekini bekler? READ_COMMITTED_SNAPSHOT kapalıdır.",
            kod: z.kod,
            tablolar: [Urun],
            dogru: kim,
            yanlis: secenek(
              kim,
              ["A bekler.", "B bekler.", "Kimse beklemez."],
              "Hangi oturum, ötekinin tuttuğu satırı ya da aralığı istiyor?",
            ),
            neden: z.neden,
            denetim: { yalnizSunucu: true },
          };
        },
      ),
      bHavuz(
        "Düzey seçimi",
        "Doğruluk, bekleme ve yeniden deneme arasındaki dengeyi düşün.",
        [
          {
            soru: "Rapor 5 dakika sürüyor; satışlar beklememeli ve rapor tek bir ana ait olmalı. Hangisi uygundur?",
            dogru: "SNAPSHOT",
            yanlis: {
              SERIALIZABLE:
                "Tek ana benzer sonuç verir, ama satışları bekletir.",
              "READ UNCOMMITTED": "Beklemez, ama onaylanmamış değerleri okur.",
            },
            neden: "SNAPSHOT işlemin başındaki sürümü okur.",
          },
          {
            soru: "SNAPSHOT işlemi 3960 hatası aldı. Ne yapılmalı?",
            dogru: "İşlem baştan denenmeli.",
            yanlis: {
              "Aynı UPDATE tek başına yinelenmeli.":
                "İşlem geri alındı; okuma dahil baştan başlamak gerekir.",
              "Düzey READ UNCOMMITTED yapılmalı.":
                "Çakışmayı çözmez, güvenliği düşürür.",
            },
            neden: "Hata, okunan satırı başkasının değiştirdiğini bildirir.",
          },
          {
            soru: "SET TRANSACTION ISOLATION LEVEL komutu neyi etkiler?",
            dogru: "Yalnız o bağlantının sonraki okumalarını",
            yanlis: {
              "Bütün kullanıcıları": "Ayar oturuma özeldir.",
              "Yalnız sonraki tek SELECT’i":
                "Yeniden değiştirilene kadar bağlantıda geçerli kalır.",
            },
            neden: "Tek tablo için tablo ipucu da kullanılabilir.",
          },
        ],
      ),
    ],
    sources: [
      ms(
        "t-sql/statements/set-transaction-isolation-level-transact-sql",
        "SET TRANSACTION ISOLATION LEVEL",
        "Düzeyler ve davranışları",
      ),
      ms(
        "relational-databases/sql-server-transaction-locking-and-row-versioning-guide",
        "Transaction locking and row versioning guide",
        "Kilit ve sürümlü okuma",
      ),
    ],
  }),
  ders({
    mod: "T11",
    ad: "kilitlenme-deadlock",
    why: "Biri kapıyı, öteki anahtarı tutuyor ve ikisi de karşısındakini bekliyor. Veritabanında buna kilitlenme denir. SQL Server birini seçip durdurur; uygulaman bunu beklemeli ve doğru yönetmelidir.",
    use: "Yoğun çalışan sistemlerde 1205 hatasını anlama ve azaltma.",
    terms: [
      [
        "Kilit",
        "lock",
        "Bir satırın aynı anda çakışan biçimde değiştirilmesini önleyen işaret.",
      ],
      [
        "Bekleme",
        "blocking",
        "Bir oturumun, ötekinin kilidi bırakmasını beklemesi.",
      ],
      [
        "Kilitlenme",
        "deadlock",
        "Oturumların birbirini halka biçiminde beklemesi.",
      ],
    ],
    intro: [
      {
        h: "Ters sırada kilit istemek",
        p: [
          "A önce 1, sonra 4 numaralı ürünü günceller. B ise önce 4, sonra 1 numaralı ürünü. Üçüncü adımda A, B’yi; dördüncü adımda B, A’yı bekler. İkisi de ilerleyemez.",
        ],
        kod: [
          ...oturum(
            1,
            "A",
            "BEGIN TRANSACTION;",
            "UPDATE Urun SET Stok = Stok - 1 WHERE UrunId = 1;",
          ),
          ...oturum(
            2,
            "B",
            "BEGIN TRANSACTION;",
            "UPDATE Urun SET Stok = Stok - 1 WHERE UrunId = 4;",
          ),
          ...oturum(
            3,
            "A",
            "UPDATE Urun SET Stok = Stok - 1 WHERE UrunId = 4; -- B'yi bekler",
          ),
          ...oturum(
            4,
            "B",
            "UPDATE Urun SET Stok = Stok - 1 WHERE UrunId = 1; -- A'yı bekler",
          ),
        ],
      },
      {
        h: "SQL Server ne yapar?",
        p: [
          "Halkayı fark eder, oturumlardan birini kurban seçer, işlemini geri alır ve 1205 hatası verir. Öteki oturum devam eder. Kurbanın yapması gereken, işlemi baştan denemektir.",
        ],
      },
    ],
    details: [
      {
        h: "Bekleme her zaman kilitlenme değildir",
        p: [
          "B yalnız A’yı bekliyorsa A bitince B sürer. Bu olağandır. Kilitlenme için beklemelerin bir halka oluşturması gerekir.",
        ],
        tablo: {
          head: ["Durum", "Kendiliğinden çözülür mü?"],
          rows: [
            ["B, A’yı bekliyor", "Evet, A bitince"],
            ["A, B’yi; B, A’yı bekliyor", "Hayır, biri durdurulmalı"],
          ],
        },
      },
      {
        h: "Azaltmanın yolları",
        p: [
          "Tablolara ve satırlara her yerde aynı sırayla eriş. İşlemi kısa tut. Uygun dizin oluştur; dizin yoksa gereğinden çok satır kilitlenir. Yine de olabilir; yeniden deneme yaz.",
        ],
      },
      {
        h: "Yeniden deneme",
        p: [
          "CATCH bölümünde hata numarası 1205 ise işlem kısa bir beklemeden sonra baştan çalıştırılır. Deneme sayısını sınırla.",
        ],
        kod: [
          "BEGIN CATCH",
          "    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;",
          "    IF ERROR_NUMBER() = 1205 AND @Deneme < 3",
          "    BEGIN",
          "        SET @Deneme = @Deneme + 1;",
          "        WAITFOR DELAY '00:00:01';",
          "    END;",
          "    ELSE THROW;",
          "END CATCH;",
        ],
      },
      {
        h: "Kurban nasıl seçilir?",
        p: [
          "Öncelik farklıysa düşük öncelikli, eşitse geri alınması daha ucuz olan oturum seçilir. SET DEADLOCK_PRIORITY LOW ile bir rapor kendini kurban adayı yapabilir.",
        ],
      },
    ],
    realWorld: [
      "İki kasa aynı iki ürünü ters sırayla okutur; ürünler numara sırasıyla güncellenince sorun kaybolur.",
      "Uygulama 1205 alınca satışı bir iki kez yeniden dener; müşteri hatayı görmez.",
    ],
    mistakes: [
      [
        "Kilitlenmeyi sunucu arızası sanmak",
        "Hata iletisi korkutucudur.",
        "Eşzamanlı sistemlerde beklenen bir durumdur. Erişim sırasını düzelt ve yeniden denemeyi ekle.",
      ],
      [
        "Yalnız son komutu yinelemek",
        "Hata o satırda çıktı.",
        "Kurbanın bütün işlemi geri alınmıştır. BEGIN TRANSACTION’dan başla.",
      ],
    ],
    kolay: [
      bSec(
        "Bekleme mi, kilitlenme mi?",
        "Her oturum hangi satırı tutuyor, hangisini istiyor?",
        (r) => {
          const k = kilit(r);
          const d = KILIT[k.tur === "zincir" ? "bekler" : k.tur];
          return {
            soru: "Oturumlar bu sırayla ilerlemeye çalışırsa ne olur?",
            kod: k.kod,
            tablolar: [Urun],
            dogru: d,
            yanlis: secenek(
              d,
              Object.values(KILIT),
              "Kimin neyi tuttuğunu ve istediğini iki sütuna yaz.",
            ),
            neden: k.neden,
            denetim: { yalnizSunucu: true },
          };
        },
      ),
      siniflaSor(
        "Kilitlenme mi?",
        "Her durum için karar ver.",
        "Beklemeler halka oluşturuyor mu?",
        () => ({
          siniflar: ["Yalnız bekleme", "Kilitlenme"],
          durumlar: [
            [
              "B, A’nın işlemi bitince devam etti",
              "Yalnız bekleme",
              "Tek yönlü bekleme.",
            ],
            ["A, B’yi; B, A’yı bekliyor", "Kilitlenme", "İki oturumluk halka."],
            [
              "A, B’yi; B, C’yi; C, A’yı bekliyor",
              "Kilitlenme",
              "Üç oturumluk halka.",
            ],
            [
              "A, B’yi; B, C’yi bekliyor; C çalışıyor",
              "Yalnız bekleme",
              "C bitince sıra çözülür.",
            ],
            [
              "Oturum 1205 hatası aldı",
              "Kilitlenme",
              "1205, kilitlenme kurbanının hatasıdır.",
            ],
            [
              "Uzun rapor bitince güncelleme sürdü",
              "Yalnız bekleme",
              "Bekleme kendiliğinden çözüldü.",
            ],
          ],
        }),
      ),
      bSirala(
        "Kilitlenmeden sonra",
        "Kurban seçilen oturumda ne olur, uygulama ne yapar?",
        "Geri alma, hatadan sonra senin yapacağın bir seçim değildir.",
        (r) =>
          pick(r, [
            [
              "SQL Server halkayı fark eder",
              "Bir oturumu kurban seçer",
              "Kurbanın işlemi geri alınır ve 1205 döner",
              "Uygulama işlemi baştan dener",
            ],
            [
              "1205 hatası yakalanır",
              "Kısa süre beklenir",
              "BEGIN TRANSACTION ile baştan başlanır",
              "Başarılıysa COMMIT yapılır",
            ],
          ]),
      ),
    ],
    orta: [
      bSec(
        "Hangi sıra güvenli?",
        "İki oturum da satırları aynı sırayla istemeli.",
        (r) => {
          const [x, y] = [...DOLU].sort(() => r() - 0.5) as [number, number];
          const s = (l: number[]) =>
            l.map((i) => `UrunId = ${i}`).join(", sonra ");
          return {
            soru: `A işlemi önce ${x}, sonra ${y} numaralı ürünü güncelliyor. B de aynı iki ürünü güncelleyecek. Kilitlenmeyi önleyen B sırası hangisidir?`,
            dogru: `Önce ${s([x, y])}`,
            yanlis: {
              [`Önce ${s([y, x])}`]: "Ters sıra halka oluşturabilir.",
              "Sıra önemli değildir":
                "Kilit sırası kilitlenmenin başlıca nedenidir.",
            },
            neden:
              "Aynı sıra kullanılınca ikinci oturum baştan bekler; elinde ötekinin istediği satır bulunmaz.",
          };
        },
      ),
      bSec(
        "Halkayı bul",
        "Okları izle; başladığın oturuma dönüyor musun?",
        (r) => {
          const ad = ["A", "B", "C", "D"];
          const ok = ad.map((_, i) => {
            const h = pick(
              r,
              [0, 1, 2, 3, -1].filter((x) => x !== i),
            );
            return h;
          });
          const halkada = ad.filter((_, i) => {
            let j = ok[i] ?? -1;
            for (let n = 0; n < 4 && j >= 0; n++) {
              if (j === i) return true;
              j = ok[j] ?? -1;
            }
            return false;
          });
          const m = (l: string[]) =>
            l.length
              ? `Var; halkadaki oturumlar: ${l.join(", ")}`
              : "Yok; beklemeler sırayla çözülür";
          const d = m(halkada);
          const aday = [
            m([]),
            m(["A", "B"]),
            m(["A", "B", "C"]),
            m(["B", "D"]),
            m(["A", "B", "C", "D"]),
          ]
            .filter((x) => x !== d)
            .slice(0, 3);
          return {
            soru: `Kilitlenme halkası var mı? ${ad.map((a, i) => ((ok[i] ?? -1) < 0 ? `${a} çalışıyor` : `${a}, ${ad[ok[i] as number]} oturumunu bekliyor`)).join("; ")}.`,
            dogru: d,
            yanlis: Object.fromEntries(
              aday.map((x) => [
                x,
                "Her oturumdan başlayıp bekleme okunu izle.",
              ]),
            ),
            neden: halkada.length
              ? `Kendine geri dönülen oturumlar: ${halkada.join(", ")}. Halkaya bağlı bekleyen başka oturumlar halkanın parçası değildir.`
              : "Okları izleyince çalışan bir oturuma ulaşılır.",
          };
        },
      ),
      bHavuz(
        "Neden kilitlendi?",
        "İşlem süresi, dizin ve sıra üzerinde düşün.",
        [
          {
            soru: "Tek satırı güncelleyen iki komut birbirini kilitliyor; WHERE sütununda dizin yok. Dizin neden işe yarayabilir?",
            dogru:
              "Dizin yoksa bütün satırlar taranır ve daha çok satırda kilit istenir.",
            yanlis: {
              "Dizin kilitleri tümüyle kaldırır.":
                "Kilitler kalır; ilgisiz satırlara dokunma azalır.",
              "Dizin COMMIT’i hızlandırır.":
                "Asıl etki aramada okunan satır sayısıdır.",
            },
            neden: "Doğrudan hedef satıra gitmek çakışma alanını daraltır.",
          },
          {
            soru: "Kurban olan oturumda hangi değişiklikler kalır?",
            dogru: "Hiçbiri; işlemin tamamı geri alınır.",
            yanlis: {
              "Hata veren komuttan öncekiler kalır.":
                "1205 bütün işlemi geri aldırır.",
              "Yalnız INSERT’ler kalır.": "Komut türü fark etmez.",
            },
            neden: "Bu yüzden işlem baştan denenir.",
          },
          {
            soru: "İşlem açıkken dış bir ödeme servisi bekleniyor. Bu neden risklidir?",
            dogru: "Kilitler servis yanıt verene kadar tutulur.",
            yanlis: {
              "SQL Server dış servisi engeller.":
                "Engellemez; sorun sürenin uzamasıdır.",
              "COMMIT ödeme yapılmadan çalışmaz.": "SQL Server ödemeyi bilmez.",
            },
            neden: "Dış çağrıyı işlemden önce ya da sonra yap.",
          },
        ],
      ),
    ],
    zor: [
      bSec(
        "Kurbandan sonra stok",
        "Kurbanın bütün değişiklikleri geri alınır; öteki tamamlanır.",
        (r) => {
          const [x, y] = [...DOLU].sort(() => r() - 0.5) as [number, number];
          const [a, b] = [int(r, 1, 4), int(r, 5, 9)];
          const k = pick(r, ["A", "B"]);
          const u = (id: number, n: number) =>
            `UPDATE Urun SET Stok = Stok - ${n} WHERE UrunId = ${id};`;
          const s = stok(Urun, x);
          const kalan = s - (k === "A" ? b : a);
          const aday = [s, s - a, s - b, s - a - b].filter(
            (v, i, l) => v !== kalan && l.indexOf(v) === i,
          );
          return {
            soru: `Kilitlenmede ${k} kurban seçildi ve yeniden denenmedi. Öteki oturum tamamlandı. ${x} numaralı ürünün stoğu kaç olur?`,
            kod: [
              ...oturum(1, "A", "BEGIN TRANSACTION;", u(x, a)),
              ...oturum(2, "B", "BEGIN TRANSACTION;", u(y, b)),
              ...oturum(3, "A", u(y, a), "COMMIT TRANSACTION;"),
              ...oturum(4, "B", u(x, b), "COMMIT TRANSACTION;"),
            ],
            tablolar: [Urun],
            dogru: `${kalan}`,
            yanlis: Object.fromEntries(
              aday.map((v) => [
                `${v}`,
                `Yalnız ${k === "A" ? "B" : "A"} oturumunun değişiklikleri kalır.`,
              ]),
            ),
            neden: `Başlangıç ${s}; tamamlanan oturum ${k === "A" ? b : a} düşürür.`,
            denetim: { yalnizSunucu: true },
          };
        },
      ),
      bBosluk(
        "Yalnız kilitlenmede yeniden dene",
        "Hata numarasını denetle.",
        (r) => {
          const n = int(r, 2, 5);
          const p = "ERROR_NUMBER() = 1205";
          return {
            q: ham(
              [
                "BEGIN CATCH",
                "    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;",
                `    IF ${p} AND @Deneme < ${n}`,
                "        SET @Deneme = @Deneme + 1;",
                "    ELSE",
                "        THROW;",
                "END CATCH;",
              ],
              { Deneme: 1 },
              [],
              true,
            ),
            bosluk: [[p, "1205 = ERROR_NUMBER()"]],
            istek: `Yalnız kilitlenme hatasında, en çok ${n} kez yeniden denensin. Hata numarasını denetleyen koşulu yaz.`,
            neden:
              "Başka hatalar yeniden denenmez, THROW ile çağırana iletilir.",
            tuzak: [
              [
                0,
                ["ERROR_MESSAGE() = 1205", "@@ERROR = 1205"],
                "CATCH içinde hata numarasını ERROR_NUMBER() ile oku.",
              ],
            ],
          };
        },
      ),
      bHavuz("Çözümü seç", "Kalıcı çözüm ile belirtiyi gizlemeyi ayır.", [
        {
          soru: "Satış yordamı Urun–Siparis, iade yordamı Siparis–Urun sırasıyla güncelliyor. İlk düzeltme ne olmalı?",
          dogru: "İki yordamda da aynı tablo sırasını kullanmak",
          yanlis: {
            "İki yordama da NOLOCK eklemek":
              "Yazma kilitlerini kaldırmaz ve okuma hatası getirir.",
            "Sunucuyu her gece yeniden başlatmak": "Neden ortadan kalkmaz.",
          },
          neden: "Ters sıra halkanın nedenidir.",
        },
        {
          soru: "Yeniden deneme döngüsünde sınır yok. Ne olabilir?",
          dogru: "Sürekli çakışan işlem uygulamayı sonsuza kadar meşgul eder.",
          yanlis: {
            "SQL Server üçüncü denemede başarıyı garanti eder.":
              "Böyle bir garanti yok.",
            "1205 artık oluşmaz.": "Deneme sayısı nedeni kaldırmaz.",
          },
          neden: "Birkaç denemeden sonra hata iletilmelidir.",
        },
        {
          soru: "Önce okuyup sonra aynı satırı güncelleyen iki REPEATABLE READ işlemi kilitleniyor. Hangi tablo ipucu yardımcı olur?",
          dogru:
            "Okumada UPDLOCK; satır baştan güncelleme niyetiyle kilitlenir.",
          yanlis: {
            "Okumada NOLOCK":
              "Eski ya da onaylanmamış değere göre güncelleme yapılabilir.",
            "Okumada READPAST": "Kilitli satırı atlar; gereken satır görülmez.",
          },
          neden:
            "İki işlem de paylaşımlı kilit alıp sonra yazma kilidine geçmek isterse birbirini bekler. UPDLOCK’u aynı anda yalnız biri alabilir.",
        },
      ]),
    ],
    sources: [
      ms(
        "relational-databases/sql-server-deadlocks-guide",
        "Deadlocks guide",
        "Nedenler, kurban seçimi ve azaltma",
      ),
      ms(
        "t-sql/statements/set-deadlock-priority-transact-sql",
        "SET DEADLOCK_PRIORITY",
        "Öncelik",
      ),
    ],
  }),
];
export const LESSONS = listele(LISTE);
