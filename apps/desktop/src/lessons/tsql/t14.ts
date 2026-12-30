/** T14: TRY…CATCH, THROW, XACT_ABORT ve XACT_STATE. */
import { int, type LessonContent, pick } from "../types.ts";
import {
  akis,
  ata,
  bildir,
  type Durum,
  dene,
  dongu,
  eger,
  ifade,
  type Komut,
  tek,
  yaz,
} from "./akis.ts";
import { bBosluk, bHavuz, bHucre, bIleti, bSec, bSirala } from "./betikSor.ts";
import { ekleS, oynat } from "./dml.ts";
import { type Betik, guncelle } from "./genis.ts";
import { ham, uygula } from "./ham.ts";
import { ders, listele } from "./kisa.ts";
import { kk, ms, siniflaSor, ve } from "./ortak.ts";
import type { Tablo } from "./tablo.ts";
import { StokHareketi, Urun } from "./veri.ts";

type R = () => number;
const DOLU = [1, 3, 4, 5, 7, 8];
const stok = (t: Tablo, id: number) =>
  t.satirlar.find((x) => x[0] === id)?.[4] as number;
const dusur = (id: number, n: number, kosullu = false) =>
  uygula(Urun, (t) =>
    guncelle(
      t,
      [oynat(t, "Stok", "-", n)],
      kosullu
        ? ve(kk("UrunId", "=", id), kk("Stok", ">=", n))
        : kk("UrunId", "=", id),
    ),
  );
/** Var olmayan ürün için hareket, FOREIGN KEY hatası (547) verir. */
const hareket = (id: number, n: number) =>
  uygula(
    StokHareketi,
    (t) =>
      ekleS(
        t,
        ["UrunId", "TedarikciId", "Tarih", "Miktar"],
        [[id, null, "2026-12-20", n]],
      ),
    id > 8 ? { no: 547, ileti: "FOREIGN KEY kısıtı" } : undefined,
  );
const hataNo = yaz(ifade("ERROR_NUMBER()", (d) => d.hata?.no ?? null));
const durumYaz = yaz(
  ifade("XACT_STATE()", (d) => (d.bozuk ? -1 : d.acik ? 1 : 0)),
);
const acikSayi = yaz(ifade("@@TRANCOUNT", (d) => d.acik));
const acikVar = ifade("@@TRANCOUNT > 0", (d) => d.acik > 0);
const satirYok = ifade("@@ROWCOUNT = 0", (d) => d.satir === 0);
const n = (d: Durum, ad: string) => Number(d.v[ad]);
/** Betik biter; ayrı yığında ürünün stoğu okunur. */
const sonStok = (k: Komut[], id: number): Betik => {
  const b = akis(k, [Urun, StokHareketi]);
  return ham(
    [...b.sql, "GO", `SELECT Stok FROM Urun WHERE UrunId = ${id};`],
    { Stok: stok(b.degisen as Tablo, id) },
    b.adimlar.map((a) => `${a.asama}: ${a.not}`),
  );
};
const satis = (id: number, adet: number, hid: number): Komut[] => [
  tek("basla"),
  dusur(id, adet),
  hareket(hid, -adet),
  tek("onayla"),
];
/** Tek satırlık eklemelerin kısıt hataları. */
const EKLER: [string[], string, string][] = [
  [
    [
      "INSERT INTO StokHareketi (UrunId, Tarih, Miktar)",
      "VALUES (99, '2026-12-20', 5);",
    ],
    "547",
    "99 numaralı ürün yok; FOREIGN KEY hatası.",
  ],
  [
    [
      "INSERT INTO Ogrenci (OgrenciNo, Ad, Soyad, BolumId, Sinif)",
      "VALUES (101, N'Ece', N'Tan', 1, 1);",
    ],
    "2627",
    "101 zaten var; PRIMARY KEY yinelenemez.",
  ],
  [
    [
      "INSERT INTO StokHareketi (UrunId, Tarih, Miktar)",
      "VALUES (1, NULL, 5);",
    ],
    "515",
    "Tarih boş bırakılamaz.",
  ],
  [
    [
      "INSERT INTO SiparisDetay (SiparisId, UrunId, Adet, BirimFiyat)",
      "VALUES (900, 1, 1, 12.50);",
    ],
    "547",
    "900 numaralı sipariş yok; FOREIGN KEY hatası.",
  ],
  [
    [
      "INSERT INTO Ogrenci (OgrenciNo, Ad, Soyad, BolumId, Sinif)",
      "VALUES (120, NULL, N'Tan', 1, 1);",
    ],
    "515",
    "Ad boş bırakılamaz.",
  ],
  [
    [
      "INSERT INTO Ogrenci (OgrenciNo, Ad, Soyad, BolumId, Sinif)",
      "VALUES (105, N'Ali', N'Us', 2, 1);",
    ],
    "2627",
    "105 zaten var; PRIMARY KEY yinelenemez.",
  ],
];
const uret = (r: R) => {
  const id = pick(r, DOLU);
  return { id, adet: int(r, 1, 10) };
};

const LISTE: LessonContent[] = [
  ders({
    mod: "T14",
    ad: "try-ve-catch",
    why: "Stok düştü, ama hareket kaydı eklenemedi. Hata yakalanmazsa veri yarım kalabilir ve kimse fark etmez. TRY…CATCH, hata çıkınca ne yapılacağını sana bırakır.",
    use: "Birden çok adımı olan kayıt işlemleri ve gece çalışan betikler.",
    terms: [
      [
        "Hata yakalama",
        "TRY…CATCH",
        "TRY bloğundaki hatada denetimin CATCH bloğuna geçmesi.",
      ],
      [
        "Hata numarası",
        "ERROR_NUMBER()",
        "Yakalanan hatanın numarası; yalnız CATCH içinde doludur.",
      ],
      [
        "Önem derecesi",
        "severity",
        "Hatanın ağırlığı. TRY…CATCH 10’dan büyük ve bağlantıyı koparmayan hataları yakalar.",
      ],
    ],
    intro: [
      {
        h: "Hata çıkınca CATCH’e geç",
        p: [
          "TRY içindeki hatalı komuttan sonraki satırlar atlanır ve CATCH çalışır. Hata yoksa CATCH hiç çalışmaz. Ardından END CATCH’ten sonraki komutla devam edilir.",
        ],
        b: akis(
          [
            dene([yaz("Başladı"), hareket(99, 5), yaz("Eklendi")], [hataNo]),
            yaz("Bitti"),
          ],
          [StokHareketi],
        ),
      },
      {
        h: "Yarım işi geri al",
        p: [
          "CATCH işlemi kendiliğinden geri almaz. Açık işlem varsa ROLLBACK yazmalısın. Aşağıda 99 numaralı ürün olmadığı için ekleme hata verir; düşen stok da eski hâline döner.",
        ],
        b: akis(
          [
            dene(
              [...satis(1, 5, 99), yaz("Satıldı")],
              [eger(acikVar, [tek("geri")]), hataNo],
            ),
          ],
          [Urun, StokHareketi],
        ),
      },
    ],
    details: [
      {
        h: "Hata bilgisi",
        p: ["Bu fonksiyonlar CATCH dışında NULL döndürür."],
        tablo: {
          head: ["Fonksiyon", "Verdiği bilgi"],
          rows: [
            ["ERROR_NUMBER()", "Hata numarası"],
            ["ERROR_MESSAGE()", "Hata metni"],
            ["ERROR_SEVERITY()", "Önem derecesi"],
            ["ERROR_LINE()", "Hatanın satırı"],
            ["ERROR_PROCEDURE()", "Hatanın çıktığı yordam ya da tetikleyici"],
          ],
        },
      },
      {
        h: "Sık görülen numaralar",
        p: [
          "Numara, iletinin dilinden bağımsızdır; karar verirken metin yerine numaraya bak.",
        ],
        tablo: {
          head: ["Numara", "Neden"],
          rows: [
            ["515", "Boş bırakılamayan sütuna NULL"],
            ["547", "FOREIGN KEY ya da CHECK ihlali"],
            ["2627", "PRIMARY KEY ya da UNIQUE kısıtı ihlali"],
            ["2601", "Benzersiz dizinde yinelenen değer"],
            ["8134", "Sıfıra bölme"],
            ["1205", "Kilitlenmede kurban seçilme"],
          ],
        },
      },
      {
        h: "Yakalanmayan hatalar",
        p: [
          "Aynı düzeydeki söz dizimi hataları yakalanmaz; yığın hiç başlamaz. Olmayan tabloya başvuru da aynı düzeyde yakalanmaz. Ancak hata, TRY içinden çağrılan bir yordamda ya da dinamik SQL’de oluşursa dıştaki CATCH yakalar.",
          "İstemcinin sorguyu iptal etmesi ve bağlantının kopması da CATCH’e düşmez.",
        ],
      },
      {
        h: "Hatayı yutma",
        p: [
          "Boş bir CATCH bloğu hatayı gizler; çağıran işin başarılı olduğunu sanır. En azından günlüğe yaz ve THROW ile yeniden ilet.",
        ],
      },
    ],
    realWorld: [
      "Gece aktarımı, bozuk satırı hata tablosuna yazar ve sıradaki dosyayla devam eder.",
      "Kasa yordamı hatada satışı geri alır ve uygulamaya anlaşılır bir ileti gönderir.",
    ],
    mistakes: [
      [
        "CATCH’in işlemi kendiliğinden geri aldığını sanmak",
        "Hata yakalanınca iş bitti gibi görünür.",
        "IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION; yaz.",
      ],
      [
        "COMMIT’i END CATCH’ten sonra yazmak",
        "Her durumda çalışsın istenir.",
        "Hatadan sonra da çalışır. COMMIT, TRY bloğunun son komutu olsun.",
      ],
    ],
    kolay: [
      bIleti(
        "Hangi satırlar çalışır?",
        "Hatadan sonra TRY’ın kalanı atlanır.",
        (r) => {
          const kotu = pick(r, [true, false]);
          const [a, b, c] = pick(r, [
            ["Başladı", "Eklendi", "Bitti"],
            ["Adım 1", "Adım 2", "Adım 3"],
            ["Hazır", "Yazıldı", "Kapandı"],
          ]) as [string, string, string];
          const once = pick(r, [true, false]);
          return {
            b: akis(
              [
                dene(
                  [
                    ...(once ? [yaz(a)] : []),
                    hareket(kotu ? int(r, 90, 99) : int(r, 1, 8), int(r, 1, 9)),
                    yaz(b),
                  ],
                  [yaz("Hata yakalandı")],
                ),
                yaz(c),
              ],
              [StokHareketi],
            ),
            tablolar: [Urun, StokHareketi],
            tuzak: [
              [
                [...(once ? [a] : []), b, "Hata yakalandı", c],
                "Hatadan sonra TRY’ın kalanı çalışmaz; hata yoksa CATCH çalışmaz.",
              ],
            ],
          };
        },
      ),
      bSec(
        "Hangi hata numarası?",
        "Eklenen değerleri anahtarlarla ve boş bırakılamayan sütunlarla karşılaştır.",
        (r) => {
          const [k, no, neden] = pick(r, EKLER);
          return {
            soru: "PRINT ne yazar?",
            kod: [
              "BEGIN TRY",
              ...k.map((x) => `    ${x}`),
              "END TRY",
              "BEGIN CATCH",
              "    PRINT ERROR_NUMBER();",
              "END CATCH;",
            ],
            dogru: no,
            yanlis: Object.fromEntries(
              Object.entries({
                "515": "Boş bırakılamayan sütuna NULL yazılmıyor.",
                "547": "Gösterilen bütün satırlar var.",
                "2627": "Anahtar değeri yinelenmiyor.",
                "8134": "Sıfıra bölme yok.",
              }).filter(([x]) => x !== no),
            ),
            neden,
            denetim: { iletiler: [no] },
          };
        },
      ),
      siniflaSor(
        "Hangi fonksiyon?",
        "Hata bilgisini hangi fonksiyon verir?",
        "Ad, verdiği bilgiyi söyler.",
        () => ({
          siniflar: [
            "ERROR_NUMBER()",
            "ERROR_MESSAGE()",
            "ERROR_LINE()",
            "ERROR_PROCEDURE()",
          ],
          durumlar: [
            [
              "2627 mi, 547 mi olduğunu ayırmak",
              "ERROR_NUMBER()",
              "Karar numarayla verilir.",
            ],
            [
              "Kullanıcı destek kaydına hata metnini yazmak",
              "ERROR_MESSAGE()",
              "Açıklamayı metin olarak verir.",
            ],
            [
              "Hatanın betiğin kaçıncı satırında çıktığını bulmak",
              "ERROR_LINE()",
              "Satır numarasını verir.",
            ],
            [
              "Hatanın hangi saklı yordamdan geldiğini bulmak",
              "ERROR_PROCEDURE()",
              "Yordam dışında NULL döner.",
            ],
            [
              "Kilitlenmeyi (1205) tanıyıp yeniden denemek",
              "ERROR_NUMBER()",
              "Numara 1205 ile karşılaştırılır.",
            ],
          ],
        }),
      ),
    ],
    orta: [
      bHucre(
        "Hatadan sonra stok",
        "Hata oldu mu, olduysa ROLLBACK çalıştı mı?",
        (r) => {
          const { id, adet } = uret(r);
          const kotu = pick(r, [true, true, false]);
          const geri = pick(r, [true, false]);
          return {
            q: sonStok(
              [
                dene(satis(id, adet, kotu ? 99 : id), [
                  geri ? tek("geri") : tek("onayla"),
                  yaz("Hata"),
                ]),
              ],
              id,
            ),
            tablolar: [Urun, StokHareketi],
            tuzak: [
              [
                kotu && geri ? stok(Urun, id) - adet : stok(Urun, id),
                "CATCH içindeki komuta bak: geri mi alıyor, onaylıyor mu?",
              ],
            ],
          };
        },
      ),
      bBosluk(
        "CATCH bloğunu tamamla",
        "Yarım kalan stok düşüşü ne olmalı?",
        (r) => {
          const { id, adet } = uret(r);
          return {
            q: sonStok(
              [
                dene(satis(id, adet, 99), [
                  tek("geri"),
                  yaz("Satış yapılamadı"),
                ]),
              ],
              id,
            ),
            bosluk: [["ROLLBACK TRANSACTION", "ROLLBACK", "ROLLBACK TRAN"]],
            istek: "Hata olursa işlemdeki bütün değişiklikleri geri al.",
            neden: "Hareket eklenemediği için stok düşüşü de kalmamalıdır.",
            tuzak: [
              [
                0,
                ["COMMIT TRANSACTION", "COMMIT"],
                "Yarım kalan stok düşüşünü kalıcı yapar.",
              ],
              [0, ["THROW"], "Hatayı iletir, ama işlemi geri almaz."],
            ],
            tablolar: [Urun, StokHareketi],
          };
        },
      ),
      bHavuz(
        "CATCH neden çalışmadı?",
        "Hata çalışırken mi, derlenirken mi oluştu?",
        [
          {
            soru: "Ne olur?",
            kod: [
              "BEGIN TRY",
              "    SELEC Ad FROM Urun;",
              "END TRY",
              "BEGIN CATCH",
              "    PRINT N'Yakalandı';",
              "END CATCH;",
            ],
            dogru: "Söz dizimi hatası verir; CATCH çalışmaz.",
            yanlis: {
              "Yakalandı yazar.": "Yığın derlenemediği için hiç başlamaz.",
              "Hiçbir şey olmaz.": "İstemci söz dizimi hatasını görür.",
            },
            neden: "TRY…CATCH çalışma sırasındaki hatalar içindir.",
          },
          {
            soru: "TRY içinde yalnız PRINT ve bir uyarı iletisi (önem derecesi 10) var. CATCH çalışır mı?",
            dogru: "Hayır; 10 ve altı bilgi iletisidir.",
            yanlis: {
              "Evet; her ileti hatadır.": "Bilgi iletileri hata sayılmaz.",
              "Yalnız ilk iletide çalışır.": "Derece belirleyicidir.",
            },
            neden: "CATCH, önem derecesi 10’dan büyük hatalarda çalışır.",
          },
          {
            soru: "CATCH bloğu boş. Gece işi her sabah “başarılı” görünüyor, ama kayıtlar eksik. Neden?",
            dogru: "Hata yakalanıp yutuluyor.",
            yanlis: {
              "TRY blokları kayıt eklemez.": "Ekleyebilir.",
              "Boş CATCH söz dizimi hatasıdır.":
                "Geçerlidir; bu yüzden tehlikelidir.",
            },
            neden: "Hatayı günlüğe yaz ve THROW ile yeniden ilet.",
          },
        ],
      ),
    ],
    zor: [
      bIleti(
        "Döngüde hata yakalama",
        "CATCH döngünün içindeyse sonraki tur çalışır, dışındaysa döngü biter.",
        (r) => {
          const s = int(r, 6, 8);
          const son = pick(r, [9, 10]);
          const disarida = pick(r, [true, false]);
          const ekle: Komut = {
            k: "degis",
            sql: [
              "INSERT INTO StokHareketi (UrunId, Tarih, Miktar)",
              "VALUES (@Id, '2026-12-20', 1);",
            ],
            tablo: "StokHareketi",
            f: (t, d) =>
              n(d, "Id") > 8
                ? { no: 547, ileti: "FOREIGN KEY kısıtı" }
                : [
                    ...t.satirlar,
                    [t.satirlar.length + 1, n(d, "Id"), null, "2026-12-20", 1],
                  ],
          };
          const kosul = ifade(`@Id <= ${son}`, (d) => n(d, "Id") <= son);
          const art = ata(
            "Id",
            ifade("@Id + 1", (d) => n(d, "Id") + 1),
          );
          const id = yaz(ifade("@Id", (d) => d.v.Id ?? null));
          const ilk = bildir(
            "Id",
            "int",
            ifade(`${s}`, () => s),
          );
          return {
            b: akis(
              disarida
                ? [
                    ilk,
                    dene([dongu(kosul, [ekle, id, art])], [yaz("Hata")]),
                    yaz("Bitti"),
                  ]
                : [
                    ilk,
                    dongu(kosul, [dene([ekle, id], [yaz("Hata")]), art]),
                    yaz("Bitti"),
                  ],
              [StokHareketi],
            ),
            tablolar: [Urun],
          };
        },
      ),
      bIleti(
        "Satış denemesi",
        "@@ROWCOUNT 0 ise stok yetmemiştir; bu bir hata değildir.",
        (r) => {
          const id = pick(r, DOLU);
          const s = stok(Urun, id);
          const adet = s + pick(r, [-3, -1, 1, 5]);
          const hid = pick(r, [id, 99]);
          return {
            b: akis(
              [
                dene(
                  [
                    tek("basla"),
                    dusur(id, adet, true),
                    eger(
                      satirYok,
                      [tek("geri"), yaz("Stok yetersiz")],
                      [hareket(hid, -adet), tek("onayla"), yaz("Satıldı")],
                    ),
                  ],
                  [eger(acikVar, [tek("geri")]), hataNo],
                ),
                acikSayi,
              ],
              [Urun, StokHareketi],
            ),
            tablolar: [Urun, StokHareketi],
          };
        },
      ),
      bHavuz(
        "Hata yakalamayı düzelt",
        "İşlem açık kalıyor mu, hata duyuluyor mu?",
        [
          {
            soru: "Betikteki sorun nedir?",
            kod: [
              "BEGIN TRY",
              "    BEGIN TRANSACTION;",
              "    UPDATE Urun SET Stok = Stok - 1 WHERE UrunId = 1;",
              "    INSERT INTO StokHareketi (UrunId, Tarih, Miktar)",
              "    VALUES (99, '2026-12-20', -1);",
              "    COMMIT TRANSACTION;",
              "END TRY",
              "BEGIN CATCH",
              "    PRINT ERROR_MESSAGE();",
              "END CATCH;",
            ],
            dogru: "Hatada işlem açık kalır ve kilitler tutulur.",
            yanlis: {
              "PRINT, CATCH içinde kullanılamaz.": "Kullanılabilir.",
              "UPDATE kendiliğinden geri alınır.":
                "Yalnız hatalı INSERT geri alınır.",
            },
            neden: "CATCH içine IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION; ekle.",
          },
          {
            soru: "CATCH içinde önce ROLLBACK, sonra hata günlüğüne INSERT yazıldı. Günlük kaydı kalır mı?",
            dogru: "Evet; ROLLBACK’ten sonra eklendi.",
            yanlis: {
              "Hayır; ROLLBACK her şeyi siler.":
                "ROLLBACK yalnız kendinden önceki işlemi geri alır.",
              "Hayır; CATCH içinde INSERT yasaktır.": "Yazılabilir.",
            },
            neden: "Sıra tersine olsaydı günlük satırı da geri alınırdı.",
          },
          {
            soru: "Yalnız yinelenen anahtar hatasında “Zaten kayıtlı” demek, ötekileri yeniden iletmek istiyorsun. Koşul ne olmalı?",
            dogru: "IF ERROR_NUMBER() IN (2601, 2627)",
            yanlis: {
              "IF ERROR_MESSAGE() LIKE N'%duplicate%'":
                "Sunucu dili değişirse çalışmaz.",
              "IF @@ERROR > 0": "Hangi hata olduğunu ayırmaz.",
            },
            neden: "2627 kısıtı, 2601 benzersiz dizini gösterir.",
          },
        ],
      ),
    ],
    sources: [
      ms(
        "t-sql/language-elements/try-catch-transact-sql",
        "TRY...CATCH",
        "Yakalanan ve yakalanmayan hatalar",
      ),
      ms(
        "t-sql/functions/error-number-transact-sql",
        "ERROR_NUMBER",
        "Hata bilgisi",
      ),
    ],
  }),
  ders({
    mod: "T14",
    ad: "throw",
    why: "Stok yetmiyorsa SQL Server bunu hata saymaz; UPDATE yalnız 0 satır etkiler. THROW ile kendi kuralını hataya çevirir, çağıranın durumu görmesini sağlarsın.",
    use: "İş kurallarını denetleyen yordamlar ve hatayı çağırana iletme.",
    terms: [
      [
        "Hata fırlatma",
        "THROW",
        "Bilinçli olarak hata üretmek ya da yakalanan hatayı yeniden iletmek.",
      ],
      [
        "Durum",
        "state",
        "Aynı numaralı hatanın nereden çıktığını ayırmaya yarayan 0–255 arası sayı.",
      ],
    ],
    intro: [
      {
        h: "Kendi hatanı üret",
        p: [
          "Üç değer yazılır: numara (en az 50000), ileti ve durum. Önem derecesi her zaman 16’dır. Aşağıdaki ürünün stoğu olmadığı için THROW çalışır ve denetim CATCH’e geçer.",
        ],
        b: akis(
          [
            dene(
              [
                dusur(2, 5, true),
                eger(satirYok, [
                  { k: "firlat", no: 50001, ileti: "Stok yetersiz." },
                ]),
                yaz("Satıldı"),
              ],
              [hataNo],
            ),
          ],
          [Urun],
        ),
      },
      {
        h: "Yakalananı yeniden ilet",
        p: [
          "CATCH içinde tek başına THROW; yazınca özgün hata; numarası, iletisi ve satırıyla çağırana gider.",
        ],
        kod: [
          "BEGIN CATCH",
          "    IF @@TRANCOUNT > 0",
          "        ROLLBACK TRANSACTION;",
          "    THROW;",
          "END CATCH;",
        ],
      },
    ],
    details: [
      {
        h: "Önceki komut noktalı virgülle bitmeli",
        p: [
          "ROLLBACK TRANSACTION’dan sonra ; yazmayıp THROW yazarsan SQL Server THROW’u işlem adı sanabilir ve hata iletilmez. Bütün komutları ; ile bitir.",
        ],
        kod: [
          "ROLLBACK TRANSACTION -- ; eksik",
          "THROW;               -- işlem adı sanılır",
        ],
      },
      {
        h: "RAISERROR ile farkı",
        p: [
          "Yeni kodda THROW önerilir. RAISERROR eski betiklerde ve özel biçimlendirmede karşına çıkar.",
        ],
        tablo: {
          head: ["Özellik", "THROW", "RAISERROR"],
          rows: [
            ["Sonraki komut", "Çalışmaz", "Çalışır (TRY dışında)"],
            ["Önem derecesi", "Yeni hatada hep 16", "Seçilir"],
            ["XACT_ABORT’a uyar", "Evet", "Hayır"],
            [
              "Özgün hatayı iletme",
              "THROW;",
              "Bilgileri yeniden yazman gerekir",
            ],
          ],
        },
      },
      {
        h: "Değişkenli ileti",
        p: [
          "THROW’un ileti yerine ifade yazılamaz, ama değişken yazılabilir. Metni önce hazırla.",
        ],
        kod: [
          "DECLARE @Ileti nvarchar(200) =",
          "    CONCAT(N'Stok yetersiz. Ürün: ', @UrunId);",
          "THROW 50001, @Ileti, 1;",
        ],
      },
    ],
    realWorld: [
      "Banka uygulaması 50010 numarasını “bakiye yetersiz” diye tanır ve kullanıcının dilinde ileti gösterir.",
      "Alt yordam hatayı yeniden iletir; işlemi başlatan üst yordam geri alır.",
    ],
    mistakes: [
      [
        "THROW 100, N'…', 1 yazmak",
        "Numara serbest sanılır.",
        "50000’den küçük numaralar sisteme ayrılmıştır. 50000 ya da üstünü kullan.",
      ],
      [
        "THROW’dan sonra temizlik komutu yazmak",
        "Sırayla çalışacağı düşünülür.",
        "THROW’dan sonrası çalışmaz. ROLLBACK’i önce yaz.",
      ],
    ],
    kolay: [
      bIleti(
        "THROW’dan sonra ne çalışır?",
        "Koşul doğruysa denetim hemen CATCH’e geçer.",
        (r) => {
          const s = int(r, 1, 9);
          const a = int(r, 0, 10);
          const no = 50000 + int(r, 1, 30);
          return {
            b: akis([
              bildir(
                "Adet",
                "int",
                ifade(`${a}`, () => a),
              ),
              dene(
                [
                  eger(
                    ifade(`@Adet < ${s}`, (d) => n(d, "Adet") < s),
                    [{ k: "firlat", no, ileti: "Adet az." }],
                  ),
                  yaz("Uygun"),
                ],
                [hataNo],
              ),
              yaz("Bitti"),
            ]),
            tuzak: [
              [
                [`${no}`, "Uygun", "Bitti"],
                "THROW’dan sonra TRY’ın kalanı atlanır.",
              ],
            ],
          };
        },
      ),
      bBosluk("Hatayı fırlat", "Numara, ileti, durum.", (r) => {
        const no = 50000 + int(r, 1, 40);
        const m = pick(r, [
          "Stok yetersiz.",
          "Kayıt bulunamadı.",
          "Tarih geçersiz.",
        ]);
        const p = `THROW ${no}, N'${m}', 1`;
        return {
          q: ham(
            [
              "DECLARE @No int;",
              "BEGIN TRY",
              `    ${p};`,
              "END TRY",
              "BEGIN CATCH",
              "    SET @No = ERROR_NUMBER();",
              "END CATCH;",
              "SELECT @No AS Hata;",
            ],
            { Hata: no },
          ),
          bosluk: [[p]],
          istek: `${no} numaralı, “${m}” iletili ve durumu 1 olan hatayı üret.`,
          neden: "THROW’a parantez yazılmaz; değerler virgülle ayrılır.",
          tuzak: [
            [0, [`THROW (${no}, N'${m}', 1)`], "Parantez kullanılmaz."],
            [0, [`THROW N'${m}', ${no}, 1`], "Önce numara yazılır."],
            [
              0,
              [`RAISERROR(N'${m}', 16, 1)`],
              "Bu da hata üretir, ama numarası 50000 olur; istenen numara verilmez.",
            ],
          ],
        };
      }),
      bSec(
        "Bu THROW geçerli mi?",
        "Numara en az 50000, durum 0–255 olmalı. Parametresiz biçim yalnız CATCH’te yazılır.",
        (r) => {
          const t = int(r, 0, 4);
          const no = 50000 + int(r, 0, 90);
          const kucuk = int(r, 1, 499) * 100;
          const x = [
            [
              [`THROW ${no}, N'Uygun değil.', 1;`],
              "Geçerli",
              "Üç değer de sınırlar içinde.",
            ],
            [
              [`THROW ${kucuk}, N'Uygun değil.', 1;`],
              "Geçersiz: numara 50000’den küçük",
              `${kucuk} sisteme ayrılan aralıktadır.`,
            ],
            [
              [
                "BEGIN TRY",
                "    THROW;",
                "END TRY",
                "BEGIN CATCH",
                "    PRINT N'Hata';",
                "END CATCH;",
              ],
              "Geçersiz: parametresiz THROW, CATCH dışında",
              "TRY içinde yeniden iletilecek hata yoktur.",
            ],
            [
              [
                "BEGIN TRY",
                `    THROW ${no}, N'Deneme', 1;`,
                "END TRY",
                "BEGIN CATCH",
                "    THROW;",
                "END CATCH;",
              ],
              "Geçerli",
              "CATCH içinde parametresiz THROW özgün hatayı iletir.",
            ],
            [
              [`THROW ${no}, N'Uygun değil.', ${int(r, 256, 900)};`],
              "Geçersiz: durum 255’ten büyük",
              "Durum tinyint’tir.",
            ],
          ][t] as [string[], string, string];
          return {
            soru: "Yazım için hangisi doğrudur?",
            kod: x[0],
            dogru: x[1],
            yanlis: Object.fromEntries(
              [
                "Geçerli",
                "Geçersiz: numara 50000’den küçük",
                "Geçersiz: parametresiz THROW, CATCH dışında",
                "Geçersiz: durum 255’ten büyük",
              ]
                .filter((y) => y !== x[1])
                .map((y) => [
                  y,
                  "Numarayı, durumu ve THROW’un yerini denetle.",
                ]),
            ),
            neden: x[2],
            denetim: { yalnizSunucu: true },
          };
        },
      ),
    ],
    orta: [
      bIleti(
        "Kuralı hataya çevir",
        "UPDATE’in etkilediği satır sayısını bul.",
        (r) => {
          const id = pick(r, [...DOLU, 2, 40]);
          const s = id === 40 ? 0 : stok(Urun, id);
          const adet = Math.max(1, s + pick(r, [-4, 0, 1, 6]));
          return {
            b: akis(
              [
                dene(
                  [
                    tek("basla"),
                    dusur(id, adet, true),
                    eger(satirYok, [
                      { k: "firlat", no: 50001, ileti: "Stok yetersiz." },
                    ]),
                    tek("onayla"),
                    yaz("Satıldı"),
                  ],
                  [eger(acikVar, [tek("geri"), yaz("Geri alındı")]), hataNo],
                ),
              ],
              [Urun],
            ),
            tablolar: [Urun],
          };
        },
      ),
      siniflaSor(
        "THROW mu, RAISERROR mı?",
        "Her özelliği komutuna bağla.",
        "Hangisi yeni kodda önerilir?",
        () => ({
          siniflar: ["THROW", "RAISERROR"],
          durumlar: [
            [
              "Parametresiz yazılınca yakalanan hatayı özgün hâliyle iletir",
              "THROW",
              "Yalnız CATCH içinde kullanılır.",
            ],
            [
              "TRY dışında kendinden sonraki komut çalışmayı sürdürür",
              "RAISERROR",
              "THROW yığını bitirir.",
            ],
            [
              "Önem derecesi seçilebilir",
              "RAISERROR",
              "THROW yeni hatada 16 kullanır.",
            ],
            [
              "SET XACT_ABORT ON ayarına uyar",
              "THROW",
              "RAISERROR bu ayardan etkilenmez.",
            ],
            [
              "Yeni uygulamalarda önerilen komuttur",
              "THROW",
              "Microsoft belgeleri THROW’u önerir.",
            ],
            [
              "%s gibi yer tutucularla ileti biçimlendirir",
              "RAISERROR",
              "THROW’da metni önce hazırlarsın.",
            ],
          ],
        }),
      ),
      bHavuz(
        "Hata neden iletilmedi?",
        "Noktalı virgülü, sırayı ve CATCH’i denetle.",
        [
          {
            soru: "Çağıran hata almıyor. Neden?",
            kod: [
              "BEGIN CATCH",
              "    ROLLBACK TRANSACTION",
              "    THROW;",
              "END CATCH;",
            ],
            dogru: "ROLLBACK’ten sonra ; yok; THROW işlem adı sanılıyor.",
            yanlis: {
              "THROW, CATCH içinde kullanılamaz.": "Asıl kullanım yeridir.",
              "ROLLBACK hatayı siler.": "THROW özgün hatayı yine iletir.",
            },
            neden: "ROLLBACK TRANSACTION; yaz.",
          },
          {
            soru: "Temizlik satırı neden çalışmıyor?",
            kod: [
              "BEGIN CATCH",
              "    THROW;",
              "    ROLLBACK TRANSACTION;",
              "END CATCH;",
            ],
            dogru: "THROW’dan sonraki komuta geçilmez.",
            yanlis: {
              "ROLLBACK yalnız TRY’da çalışır.": "CATCH’te kullanılabilir.",
              "THROW işlemi onaylar.": "Onaylamaz; işlem açık kalabilir.",
            },
            neden: "Önce ROLLBACK, sonra THROW yazılır.",
          },
          {
            soru: "THROW 50001, CONCAT(N'Ürün ', @Id), 1; söz dizimi hatası veriyor. Çözüm nedir?",
            dogru: "Metni önce değişkene yazıp THROW’a değişkeni vermek",
            yanlis: {
              "CONCAT yerine + yazmak": "O da bir ifadedir; kabul edilmez.",
              "Numarayı tırnak içine almak": "Sorun ileti bölümünde.",
            },
            neden: "THROW yalnız sabit ya da değişken kabul eder.",
          },
        ],
      ),
    ],
    zor: [
      bIleti(
        "İç içe yakalama",
        "İçteki THROW; hatayı dıştaki CATCH’e gönderir.",
        (r) => {
          const ilet = pick(r, [true, false]);
          const no = 50000 + int(r, 1, 60);
          const kosullu = pick(r, [true, false]);
          const h: Komut = kosullu
            ? hareket(99, 5)
            : { k: "firlat", no, ileti: "İç hata" };
          return {
            b: akis(
              [
                dene(
                  [
                    dene(
                      [h, yaz("İç tamam")],
                      [yaz("İç yakaladı"), ...(ilet ? [tek("yeniden")] : [])],
                    ),
                    yaz("Dış tamam"),
                  ],
                  [yaz("Dış yakaladı"), hataNo],
                ),
                yaz(pick(r, ["Bitti", "Kapandı"])),
              ],
              kosullu ? [StokHareketi] : [],
            ),
          };
        },
      ),
      bHucre(
        "Hata iletildikten sonra stok",
        "ROLLBACK, THROW’dan önce mi?",
        (r) => {
          const { id, adet } = uret(r);
          const kotu = pick(r, [true, true, false]);
          return {
            q: sonStok(
              [
                dene(satis(id, adet, kotu ? 99 : id), [
                  tek("geri"),
                  tek("yeniden"),
                ]),
              ],
              id,
            ),
            tablolar: [Urun, StokHareketi],
            tuzak: [
              [
                kotu ? stok(Urun, id) - adet : stok(Urun, id),
                "Hata oluştu mu? Oluştuysa ROLLBACK, THROW’dan önce çalışır.",
              ],
            ],
          };
        },
      ),
      bSec(
        "Çağıran hangi numarayı görür?",
        "Parametresiz THROW numarayı korur; yeni THROW değiştirir.",
        (r) => {
          const [k, no] = pick(r, EKLER);
          const yeni = 50000 + int(r, 1, 80);
          const t = int(r, 0, 2);
          const y = "Hata görmez";
          const d = [no, `${yeni}`, y][t] as string;
          return {
            soru: "Betiği çalıştıran uygulama hangi hata numarasını görür?",
            kod: [
              "BEGIN TRY",
              ...k.map((x) => `    ${x}`),
              "END TRY",
              "BEGIN CATCH",
              [
                `    THROW;`,
                `    THROW ${yeni}, N'Kayıt eklenemedi.', 1;`,
                "    PRINT N'Kayıt eklenemedi.';",
              ][t] as string,
              "END CATCH;",
            ],
            dogru: d,
            yanlis: Object.fromEntries(
              [no, `${yeni}`, y]
                .filter((x) => x !== d)
                .map((x) => [
                  x,
                  "CATCH içindeki komut hatayı iletiyor mu, değiştiriyor mu, yutuyor mu?",
                ]),
            ),
            neden: [
              "THROW; özgün hatayı iletir.",
              "Yeni hata, özgün numaranın yerine geçer; özgün bilgiyi günlüğe yazmak iyi olur.",
              "PRINT hata üretmez; uygulama işi başarılı sanabilir.",
            ][t] as string,
            denetim: { yalnizSunucu: true },
          };
        },
      ),
    ],
    sources: [
      ms(
        "t-sql/language-elements/throw-transact-sql",
        "THROW",
        "Kurallar ve RAISERROR ile farkı",
      ),
      ms(
        "t-sql/language-elements/raiserror-transact-sql",
        "RAISERROR",
        "Eski biçim",
      ),
    ],
  }),
  ders({
    mod: "T14",
    ad: "xact-abort-ve-xact-state",
    why: "Bazı hatalar yalnız tek komutu, bazıları bütün işlemi bozar. XACT_ABORT ile hatada işlemin tamamının bozulmasını seçer, XACT_STATE ile işlemin hâlini güvenle öğrenirsin.",
    use: "İşlem yürüten her yordamın güvenli iskeleti.",
    terms: [
      [
        "İşlemi iptal ayarı",
        "XACT_ABORT",
        "Açıkken çalışma hatası işlemin tamamını geri aldırır.",
      ],
      [
        "İşlem durumu",
        "XACT_STATE()",
        "0: işlem yok, 1: onaylanabilir, -1: yalnız geri alınabilir.",
      ],
      [
        "Onaylanamayan işlem",
        "uncommittable (doomed) transaction",
        "Açık olan ama yalnız ROLLBACK yapılabilen işlem.",
      ],
    ],
    intro: [
      {
        h: "Kapalıyken yarım kalır",
        p: [
          "XACT_ABORT varsayılan olarak kapalıdır. TRY…CATCH yokken kısıt hatası yalnız o komutu iptal eder; sonraki komutlar ve COMMIT çalışır. Aşağıda hareket eklenemez, ama stok düşer.",
        ],
        b: akis([...satis(1, 5, 99)], [Urun, StokHareketi]),
      },
      {
        h: "Açıkken tamamı geri alınır",
        p: [
          "SET XACT_ABORT ON ile aynı hata yığını durdurur ve işlemi geri alır.",
        ],
        b: akis([tek("abort"), ...satis(1, 5, 99)], [Urun, StokHareketi]),
      },
    ],
    details: [
      {
        h: "TRY içinde ne değişir?",
        p: [
          "XACT_ABORT açıkken TRY içindeki hata işlemi hemen geri almaz; onaylanamaz duruma getirir ve CATCH’e geçer. Bu durumda okuma yapabilirsin, ama yazamazsın. Önce ROLLBACK gerekir.",
        ],
        tablo: {
          head: ["XACT_STATE()", "Anlamı", "Yapılacak"],
          rows: [
            ["1", "Açık ve onaylanabilir", "COMMIT ya da ROLLBACK"],
            ["0", "Açık işlem yok", "Hiçbiri"],
            ["-1", "Açık ama bozuk", "Yalnız ROLLBACK"],
          ],
        },
      },
      {
        h: "Güvenli iskelet",
        p: ["İşlem yürüten yordamlar için iyi bir başlangıç şablonudur."],
        kod: [
          "SET NOCOUNT, XACT_ABORT ON;",
          "BEGIN TRY",
          "    BEGIN TRANSACTION;",
          "    -- Değişiklikler",
          "    COMMIT TRANSACTION;",
          "END TRY",
          "BEGIN CATCH",
          "    IF XACT_STATE() <> 0",
          "        ROLLBACK TRANSACTION;",
          "    THROW;",
          "END CATCH;",
        ],
      },
      {
        h: "XACT_ABORT kapalıyken de bozulabilir",
        p: [
          "Tür dönüştürme hatası (245) gibi bazı hatalar, ayar kapalı olsa da işlemi onaylanamaz yapar. Bu yüzden CATCH içinde COMMIT’ten önce XACT_STATE()’e bak.",
        ],
      },
      {
        h: "Zaman aşımı",
        p: [
          "Uygulama beklemekten vazgeçip sorguyu iptal ederse CATCH çalışmaz. XACT_ABORT kapalıysa işlem açık kalıp kilit tutabilir. Açıkken iptal, işlemi geri alır.",
        ],
      },
      {
        h: "@@TRANCOUNT ile farkı",
        p: [
          "@@TRANCOUNT kaç BEGIN TRANSACTION açık olduğunu sayar, işlemin bozuk olup olmadığını söylemez. XACT_STATE() bozuk olduğunu söyler, ama iç içe sayıyı vermez.",
        ],
      },
    ],
    realWorld: [
      "Ekip kuralı: işlem açan her yordam SET XACT_ABORT ON ile başlar.",
      "Uygulamanın zaman aşımı sonrası açık kalan işlem bütün kasaları bekletebilir; bu ayar riski azaltır.",
    ],
    mistakes: [
      [
        "CATCH içinde doğrudan COMMIT yazmak",
        "Başarılı adımlar kalsın istenir.",
        "İşlem -1 durumundaysa COMMIT hata verir. Yarım iş bırakmak yerine geri al.",
      ],
      [
        "Hata günlüğünü ROLLBACK’ten önce yazmak",
        "Hata kaybolmasın istenir.",
        "-1 durumunda yazma hata verir, 1 durumunda kayıt da geri alınır. Önce ROLLBACK, sonra günlük.",
      ],
    ],
    kolay: [
      siniflaSor(
        "XACT_STATE() kaç döner?",
        "Her durumda dönen değeri seç.",
        "İşlem açık mı, açıksa sağlam mı?",
        () => ({
          siniflar: ["1", "0", "-1"],
          durumlar: [
            [
              "BEGIN TRANSACTION çalıştı, hata olmadı",
              "1",
              "Açık ve onaylanabilir.",
            ],
            ["Hiç işlem başlatılmadı", "0", "Açık işlem yok."],
            [
              "XACT_ABORT açık; TRY içindeki işlemde kısıt hatası oldu, CATCH’teyiz",
              "-1",
              "Yalnız geri alınabilir.",
            ],
            ["COMMIT TRANSACTION çalıştı", "0", "İşlem bitti."],
            ["ROLLBACK TRANSACTION çalıştı", "0", "İşlem bitti."],
            [
              "XACT_ABORT kapalı; TRY içindeki işlemde FOREIGN KEY hatası oldu, CATCH’teyiz",
              "1",
              "Kısıt hatası bu durumda yalnız komutu iptal eder.",
            ],
          ],
        }),
      ),
      bIleti(
        "Durumu izle",
        "Her BEGIN, COMMIT ve ROLLBACK’ten sonra durumu yeniden yaz.",
        (r) => {
          const { id, adet } = uret(r);
          const son = pick(r, ["onayla", "geri"] as const);
          const k = pick(r, [
            [
              durumYaz,
              tek("basla"),
              durumYaz,
              dusur(id, adet),
              tek(son),
              durumYaz,
            ],
            [tek("basla"), dusur(id, adet), durumYaz, tek(son), durumYaz],
            [tek("basla"), acikSayi, durumYaz, tek(son), acikSayi, durumYaz],
          ]);
          return { b: akis(k, [Urun]) };
        },
      ),
      bHucre(
        "Hatadan sonra stok ne olur?",
        "TRY yok. XACT_ABORT açık mı?",
        (r) => {
          const { id, adet } = uret(r);
          const abort = pick(r, [true, false]);
          const kotu = pick(r, [true, true, true, false]);
          return {
            q: sonStok(
              [
                ...(abort ? [tek("abort")] : []),
                ...satis(id, adet, kotu ? 99 : id),
              ],
              id,
            ),
            tablolar: [Urun, StokHareketi],
            tuzak: [
              [
                abort && kotu ? stok(Urun, id) - adet : stok(Urun, id),
                "Ayar kapalıysa sonraki komutlar ve COMMIT çalışır; açıksa işlem geri alınır.",
              ],
            ],
          };
        },
      ),
    ],
    orta: [
      bIleti(
        "CATCH’teki durum",
        "XACT_ABORT açıkken TRY’daki hata işlemi bozuk yapar.",
        (r) => {
          const { id, adet } = uret(r);
          const abort = pick(r, [true, false]);
          const once = pick(r, [true, false]);
          // İşlem dışındaki kısıt hatasında XACT_STATE belgede açık değil; orada yalnız THROW kullanılır.
          const h: Komut =
            once && pick(r, [true, false])
              ? hareket(99, -adet)
              : { k: "firlat", no: 50001, ileti: "İptal" };
          return {
            b: akis(
              [
                ...(abort ? [tek("abort")] : []),
                dene(
                  once
                    ? [tek("basla"), dusur(id, adet), h, tek("onayla")]
                    : [h, tek("basla"), tek("onayla")],
                  [durumYaz, hataNo, eger(acikVar, [tek("geri")])],
                ),
                durumYaz,
              ],
              [Urun, StokHareketi],
            ),
          };
        },
      ),
      bBosluk(
        "Güvenli geri alma",
        "0 dışındaki iki durumda da açık işlem vardır.",
        (r) => {
          const { id, adet } = uret(r);
          const k = ifade("XACT_STATE() <> 0", (d) => d.acik > 0 || d.bozuk);
          return {
            q: sonStok(
              [
                tek("abort"),
                dene(satis(id, adet, pick(r, [99, id])), [
                  eger(k, [tek("geri")]),
                  yaz("Satış yapılamadı"),
                ]),
              ],
              id,
            ),
            bosluk: [
              [
                "XACT_STATE() <> 0",
                "XACT_STATE() != 0",
                "0 <> XACT_STATE()",
                "@@TRANCOUNT > 0",
                "@@TRANCOUNT <> 0",
              ],
            ],
            istek:
              "İşlem onaylanabilir ya da bozuk olarak açıksa koşul doğru olsun.",
            neden: "XACT_STATE() 1 ve -1 değerlerinde açık işlem vardır.",
            tuzak: [
              [
                0,
                ["XACT_STATE() = 1"],
                "Bozuk işlem (-1) geri alınmadan kalır.",
              ],
              [0, ["XACT_STATE() > 0"], "-1 durumunu kaçırır."],
              [0, ["XACT_STATE() = 0"], "Bu, açık işlem yok demektir."],
            ],
            tablolar: [Urun, StokHareketi],
          };
        },
      ),
      bHavuz("Hangi komut çalışır?", "-1 durumunda yazma ve COMMIT yasaktır.", [
        {
          soru: "XACT_STATE() -1 iken CATCH içinde COMMIT TRANSACTION çalıştırılırsa ne olur?",
          dogru: "Hata verir; işlem yalnız geri alınabilir.",
          yanlis: {
            "Hatasız adımlar kalıcı olur.":
              "Bozuk işlemin hiçbir bölümü onaylanamaz.",
            "Hiçbir şey olmaz.": "Yeni bir hata üretir.",
          },
          neden: "Önce ROLLBACK gerekir.",
        },
        {
          soru: "XACT_STATE() -1 iken hata günlüğüne INSERT yazıldı. Ne olur?",
          dogru: "INSERT hata verir; önce ROLLBACK gerekir.",
          yanlis: {
            "Satır eklenir ve kalır.": "Bozuk işlemde yazma yapılamaz.",
            "Satır eklenir, işlem onaylanır.": "İşlem onaylanamaz.",
          },
          neden:
            "ROLLBACK’ten sonra ERROR_NUMBER() ve ERROR_MESSAGE() CATCH içinde hâlâ okunabilir.",
        },
        {
          soru: "SET XACT_ABORT ON hangi bağlantıları etkiler?",
          dogru:
            "Yalnız yazıldığı oturumu; yordam içinde yazıldıysa yordam bitene kadar",
          yanlis: {
            "Sunucudaki bütün oturumları": "Oturum ayarıdır.",
            "Yalnız sonraki tek komutu":
              "Kapatılana ya da kapsam bitene kadar geçerlidir.",
          },
          neden: "Bu yüzden işlem açan her yordamın başına yazılır.",
        },
      ]),
    ],
    zor: [
      bIleti(
        "Tam satış yordamı",
        "Durumu, hata numarasını ve son satırı sırayla izle.",
        (r) => {
          const id = pick(r, DOLU);
          const adet = stok(Urun, id) + pick(r, [-5, -1, 2]);
          const hid = pick(r, [id, 99]);
          const abort = pick(r, [true, false]);
          return {
            b: akis(
              [
                ...(abort ? [tek("abort")] : []),
                dene(
                  [
                    tek("basla"),
                    dusur(id, adet, true),
                    eger(satirYok, [
                      { k: "firlat", no: 50001, ileti: "Stok yetersiz." },
                    ]),
                    hareket(hid, -adet),
                    tek("onayla"),
                    yaz("Satıldı"),
                  ],
                  [durumYaz, tek("geri"), hataNo],
                ),
                acikSayi,
              ],
              [Urun, StokHareketi],
            ),
            tablolar: [Urun, StokHareketi],
          };
        },
      ),
      bSirala(
        "Güvenli iskeleti sırala",
        "Güvenli bir yordamda adımlar hangi sırayla gelir?",
        "Ayar en başta, COMMIT TRY’ın sonunda, THROW en sonda.",
        (r) =>
          pick(r, [
            [
              "SET XACT_ABORT ON;",
              "BEGIN TRY ve BEGIN TRANSACTION;",
              "Değişiklikler ve COMMIT TRANSACTION;",
              "BEGIN CATCH içinde ROLLBACK TRANSACTION;",
              "THROW;",
            ],
            [
              "Hata oluşur",
              "CATCH bloğu başlar",
              "XACT_STATE() denetlenir",
              "ROLLBACK çalışır",
              "Hata günlüğe yazılır",
              "THROW hatayı çağırana iletir",
            ],
          ]),
      ),
      bHavuz(
        "Olayı açıkla",
        "Ayarı, TRY’ı ve istemcinin davranışını birlikte düşün.",
        [
          {
            soru: "Uygulama 30 saniyede zaman aşımına uğradı. TRY…CATCH vardı, XACT_ABORT kapalıydı. Kilitler neden duruyor olabilir?",
            dogru: "İptal CATCH’e düşmez; işlem açık kalmıştır.",
            yanlis: {
              "Zaman aşımı her zaman COMMIT yapar.": "Onaylamaz.",
              "CATCH ROLLBACK’i yavaş çalıştırıyor.": "CATCH hiç çalışmadı.",
            },
            neden:
              "XACT_ABORT ON iptalde işlemi geri alır. Bağlantı havuzundaki açık işlem de böylece kapanır.",
          },
          {
            soru: "XACT_ABORT kapalı. TRY içindeki işlemde CAST(N'12a' AS int) hata verdi. CATCH içinde XACT_STATE() kaç olur?",
            dogru: "-1",
            yanlis: {
              "1": "Dönüştürme hatası kısıt hatasından farklıdır; işlemi bozar.",
              "0": "İşlem hâlâ açıktır.",
            },
            neden:
              "Dönüştürme hatası (245), ayardan bağımsız olarak işlemi onaylanamaz yapar.",
          },
          {
            soru: "TRY yok, XACT_ABORT açık. İlk INSERT kısıt hatası verdi. Sonraki PRINT satırı çalışır mı?",
            dogru: "Hayır; yığın durur ve işlem geri alınır.",
            yanlis: {
              "Evet; yalnız INSERT iptal olur.":
                "Bu, ayar kapalıyken geçerlidir.",
              "Evet; ama işlem açık kalır.": "İşlem geri alınır.",
            },
            neden: "GO’dan sonraki yığınlar ise çalışmayı sürdürür.",
          },
        ],
      ),
    ],
    sources: [
      ms(
        "t-sql/statements/set-xact-abort-transact-sql",
        "SET XACT_ABORT",
        "Ayarın etkisi",
      ),
      ms(
        "t-sql/functions/xact-state-transact-sql",
        "XACT_STATE",
        "Dönen değerler",
      ),
      ms(
        "t-sql/language-elements/try-catch-transact-sql",
        "TRY...CATCH",
        "Onaylanamayan işlemler",
      ),
    ],
  }),
];
export const LESSONS = listele(LISTE);
