import { cev } from "../dil/index.ts";
import { enYakin, maskele, satirNo } from "./metin.ts";
import type { SqlHatasi, TabloBilgisi } from "./motor.ts";
import { tsqlFarklari } from "./tsqlFarki.ts";
import { yazimNedeni } from "./yazimHatasi.ts";

export interface Aciklama {
  baslik: string;
  /** Neyin neden olduğu. */
  neden: string;
  /** Ne yapılabileceği. */
  oneri: string;
  /** Konuyu anlatan ders. */
  ders?: string;
}

type Kural = [
  RegExp,
  (m: RegExpMatchArray, t: readonly TabloBilgisi[]) => Aciklama,
];
const a = (
  baslik: string,
  neden: string,
  oneri: string,
  ders?: string,
): Aciklama => ({
  baslik,
  neden,
  oneri,
  ...(ders ? { ders: `tsql.${ders}` } : {}),
});

const KURALLAR: Kural[] = [
  [
    /^no such table: (?:main\.)?(.+)$/,
    (m, t) => {
      const y = enYakin(
        m[1] as string,
        t.map((x) => x.ad),
      );
      return a(
        cev("{0} adında tablo yok", m[1]),
        cev("Sorguda adı geçen tablo bu veritabanında bulunmuyor."),
        y
          ? cev(
              "{0} demek istemiş olabilirsin. Soldaki tablo listesinden adı denetle.",
              y,
            )
          : cev(
              "Soldaki listeden tablo adlarına bak. Tabloyu sen oluşturduysan CREATE TABLE komutunu önce çalıştır.",
            ),
        "t01-select-from",
      );
    },
  ],
  [
    /^no such column: (.+?)(?: - should this be a string literal in single-quotes\?)?$/,
    (m, t) => {
      const ham = (m[1] as string).replace(/^"|"$/g, "");
      const ad = ham.split(".").at(-1) as string;
      const y = enYakin(
        ad,
        t.flatMap((x) => x.sutunlar.map((s) => s.ad)),
      );
      return a(
        cev("{0} adında sütun yok", ham),
        cev(
          "Bu ad, sorgudaki tabloların sütunları ya da takma adları arasında bulunamadı.",
        ),
        y && y !== ad
          ? cev("{0} demek istemiş olabilirsin.", y)
          : y
            ? cev(
                "{0} sütunu başka bir tabloda var. O tabloyu FROM ya da JOIN ile sorguya kat, tablo takma adını da denetle.",
                y,
              )
            : cev(
                "Metin yazmak istediysen tek tırnak kullan: '{0}'. Çift tırnak ad belirtir, metin değil.",
                ad,
              ),
        "t01-select-from",
      );
    },
  ],
  [
    /^ambiguous column name: (.+)$/,
    (m) =>
      a(
        cev("{0} birden çok tabloda var", m[1]),
        cev(
          "Birleştirilen tabloların ikisinde de bu sütun olduğu için hangisinin istendiği anlaşılmıyor.",
        ),
        cev(
          "Sütunun önüne tablo takma adını yaz: örneğin o.{0}.",
          (m[1] as string).split(".").at(-1),
        ),
        "t06-inner-join",
      ),
  ],
  [
    /^near "(.+)": syntax error$/s,
    (m) =>
      a(
        cev("“{0}” yakınında yazım hatası", m[1]),
        cev("Komut buraya kadar okunabildi, bu sözcük beklenen yerde değil."),
        cev(
          "Hemen öncesine bak: eksik virgül, fazladan virgül, kapanmamış ayraç ya da bölümlerin yanlış sırası olabilir. Sıra SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY biçimindedir.",
        ),
        "t01-select-from",
      ),
  ],
  [
    /^incomplete input$/,
    () =>
      a(
        cev("Komut yarım kalmış"),
        cev("Betik, komut tamamlanmadan bitti."),
        cev("Kapanmamış ayracı, tırnağı ya da sonu yazılmamış koşulu tamamla."),
      ),
  ],
  [
    /^unrecognized token: "(.+)"$/s,
    () =>
      a(
        cev("Tanınmayan karakter"),
        cev("Bu yazım SQL'de bir sözcük, sayı ya da işleç değil."),
        cev(
          "Çoğu zaman kapanmamış tek tırnaktan olur. Metin içindeki kesme işareti iki kez yazılır: 'Ankara''da'.",
        ),
      ),
  ],
  [
    /^no such function: (.+)$/,
    (m) =>
      a(
        cev("{0} fonksiyonu yok", m[1]),
        cev("SQLite bu adla bir fonksiyon tanımıyor."),
        cev(
          "Yazımı denetle. SQL Server'a özgü bir fonksiyonsa sağdaki SQL Server farkları bölümünde karşılığına bak.",
        ),
      ),
  ],
  [
    /^wrong number of arguments to function (\w+)/,
    (m) =>
      a(
        cev("{0} fonksiyonuna yanlış sayıda değer verildi", m[1]),
        cev("Fonksiyon daha az ya da daha çok değer bekliyor."),
        cev("Ayraç içindeki virgülle ayrılmış değerleri say."),
      ),
  ],
  [
    /^misuse of (?:aggregate(?: function)?:? ?)(.*)$/,
    () =>
      a(
        cev("Özet fonksiyonu yanlış yerde"),
        cev(
          "WHERE, satırlar gruplanmadan önce çalışır; COUNT ya da SUM gibi değerler o sırada henüz bilinmez.",
        ),
        cev("Gruba bağlı koşulu GROUP BY'dan sonra HAVING bölümüne yaz."),
        "t05-having",
      ),
  ],
  [
    /^misuse of window function/,
    () =>
      a(
        cev("Pencere fonksiyonu burada kullanılamaz"),
        cev(
          "OVER ile yazılan fonksiyonlar WHERE ve HAVING'den sonra hesaplanır.",
        ),
        cev("Önce CTE içinde hesapla, sonra dış sorguda WHERE ile süz."),
        "t08-row-number-ve-rank",
      ),
  ],
  [
    /^UNIQUE constraint failed: (.+)$/,
    (m) =>
      a(
        cev("Bu değer zaten var"),
        cev(
          "{0} için aynı değerin ikinci kez yazılmasına izin verilmiyor.",
          m[1],
        ),
        cev(
          "Birincil anahtar ya da UNIQUE sütunda kullanılmamış bir değer ver. Var olan satırı değiştirmek istiyorsan UPDATE kullan.",
        ),
        "t00-birincil-anahtar",
      ),
  ],
  [
    /^NOT NULL constraint failed: (.+)$/,
    (m) =>
      a(
        cev("{0} boş bırakılamaz", m[1]),
        cev("Sütun NOT NULL olarak tanımlanmış ve komut ona değer vermiyor."),
        cev("INSERT sütun listesine bu sütunu ekle ve bir değer yaz."),
        "t10-check-unique-ve-default",
      ),
  ],
  [
    /^CHECK constraint failed: (.+)$/s,
    (m) =>
      a(
        cev("Değer tablonun kuralına uymuyor"),
        cev("Tablodaki CHECK koşulu sağlanmadı: {0}", m[1]),
        cev("Koşulu oku ve ona uyan bir değer yaz."),
        "t10-check-unique-ve-default",
      ),
  ],
  [
    /^FOREIGN KEY constraint failed$/,
    () =>
      a(
        cev("Bağlı satır yok ya da hâlâ kullanılıyor"),
        cev(
          "Yabancı anahtar, var olmayan bir satırı gösteriyor ya da silinen satıra bağlı başka satırlar var.",
        ),
        cev(
          "Eklerken önce bağlı olunan tabloya satır ekle. Silerken önce ona bağlı satırları sil.",
        ),
        "t00-yabanci-anahtar",
      ),
  ],
  [
    /^table (\w+) has (\d+) columns but (\d+) values were supplied$/,
    (m) =>
      a(
        cev("Değer sayısı sütun sayısıyla aynı değil"),
        cev(
          "{0} tablosunda {1} sütun var, komut {2} değer veriyor.",
          m[1],
          m[2],
          m[3],
        ),
        cev(
          "INSERT INTO Tablo (Sutun1, Sutun2) biçiminde sütun listesini yazıp her sütuna bir değer ver.",
        ),
        "t09-insert",
      ),
  ],
  [
    /^(\d+) values for (\d+) columns$/,
    (m) =>
      a(
        cev("Değer sayısı sütun listesiyle aynı değil"),
        cev("{0} sütun yazılmış, {1} değer verilmiş.", m[2], m[1]),
        cev("Sütun listesi ile VALUES içindeki değerleri tek tek eşleştir."),
        "t09-insert",
      ),
  ],
  [
    /^table (.+) already exists$/,
    (m) =>
      a(
        cev("{0} tablosu zaten var", m[1]),
        cev("Aynı adla ikinci bir tablo oluşturulamaz."),
        cev(
          "Başka bir ad ver ya da Başlangıç durumuna dön düğmesiyle veritabanını yenile.",
        ),
        "t10-create-table",
      ),
  ],
  [
    /^SELECTs to the left and right of (.+) do not have the same number of result columns$/,
    (m) =>
      a(
        cev("Sütun sayıları farklı"),
        cev(
          "{0} ile birleştirilen iki sorgu aynı sayıda sütun vermelidir.",
          m[1],
        ),
        cev("İki SELECT listesini eşitle."),
        "t07-kume-islemleri",
      ),
  ],
  [
    /^sub-select returns \d+ columns - expected \d+$|^row value misused$/,
    () =>
      a(
        cev("Alt sorgu tek sütun vermeli"),
        cev(
          "Bir değerle karşılaştırılan alt sorgu birden çok sütun döndürüyor.",
        ),
        cev(
          "Alt sorgunun SELECT listesinde yalnız karşılaştırılacak sütunu bırak.",
        ),
        "t07-alt-sorgular",
      ),
  ],
  [
    /^cannot start a transaction within a transaction$/,
    () =>
      a(
        cev("Zaten açık bir işlem var"),
        cev("Önceki BEGIN henüz COMMIT ya da ROLLBACK ile kapanmadı."),
        cev("Önce COMMIT; ile kaydet ya da ROLLBACK; ile geri al."),
        "t11-begin-commit-ve-rollback",
      ),
  ],
  [
    /^cannot (?:commit|rollback) - no transaction is active$/,
    () =>
      a(
        cev("Açık işlem yok"),
        cev("COMMIT ve ROLLBACK, BEGIN ile başlatılmış bir işlemi bitirir."),
        cev("Komutların başına BEGIN; ekle."),
        "t11-begin-commit-ve-rollback",
      ),
  ],
  [
    /^GROUP BY clause is required before HAVING$|^HAVING clause on a non-aggregate query$/,
    () =>
      a(
        cev("HAVING için gruplama gerekli"),
        cev("HAVING grupları süzer; sorguda grup yok."),
        cev(
          "Satırları süzmek istiyorsan WHERE yaz, grupları süzmek istiyorsan önce GROUP BY ekle.",
        ),
        "t05-having",
      ),
  ],
  [
    /^datatype mismatch$/,
    () =>
      a(
        cev("Değerin türü uygun değil"),
        cev(
          "INTEGER PRIMARY KEY sütununa tam sayı olmayan bir değer yazılmak istendi.",
        ),
        cev("Bu sütuna tam sayı ver ya da sütunu listeden çıkar."),
        "t00-veri-turleri",
      ),
  ],
];

/**
 * SQLite bazı hatalarda yalnız komutun başını bildirir. İletide adı geçen tablo, sütun ya da fonksiyon
 * o komuttan sonra metinde bulunursa yeri ondan alınır.
 */
export function yeriBul(h: SqlHatasi, sql: string): SqlHatasi {
  if (h.sutun !== null || h.satir === null) return h;
  const ad = h.ileti
    .match(
      /^(?:no such (?:table|column|function)|ambiguous column name): "?(?:main\.)?([^" ]+)/,
    )?.[1]
    ?.split(".")
    .at(-1);
  if (!ad) return h;
  const m = maskele(sql);
  const bas = m
    .split("\n")
    .slice(0, h.satir - 1)
    .reduce((n, x) => n + x.length + 1, 0);
  const guvenli = ad.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const i = m
    .slice(bas)
    .search(new RegExp(`(?<![\\p{L}\\d_])${guvenli}(?![\\p{L}\\d_])`, "iu"));
  if (i < 0) return h;
  const yer = bas + i;
  return {
    ...h,
    satir: satirNo(m, yer),
    sutun: yer - m.lastIndexOf("\n", yer - 1),
  };
}

/** Okunamayan sözcüğün yerini bulup öncesindeki yazıma baktırır. Sütun bilinmiyorsa satırdaki ilk geçişi alınır. */
function sozdizimiNedeni(h: SqlHatasi, sql: string, sozcuk: string) {
  if (h.satir === null) return null;
  const m = maskele(sql);
  const bas = m
    .split("\n")
    .slice(0, h.satir - 1)
    .reduce((n, x) => n + x.length + 1, 0);
  const yer =
    h.sutun === null ? m.indexOf(sozcuk, bas) : bas + Math.max(0, h.sutun - 1);
  // Yer tutmuyorsa yanlış nedeni söylemektense genel açıklama kalır.
  return m.startsWith(sozcuk, yer) ? yazimNedeni(m, sozcuk, yer) : null;
}

/** Hatanın Türkçe açıklaması. `sql` verilirse nedenin bir T-SQL yazımı olup olmadığına da bakılır. */
export function hataAcikla(
  h: SqlHatasi,
  tablolar: readonly TabloBilgisi[] = [],
  sql = "",
): Aciklama {
  switch (h.kod) {
    case "iptal":
      return a(
        "Sorgu durduruldu",
        cev("Çalışan sorguyu sen durdurdun."),
        cev("Tamamlanan önceki komutların sonucu geçerlidir."),
      );
    case "sure":
      return a(
        cev("Süre sınırı doldu"),
        cev("Sorgu 5 saniyede bitmedi ve durduruldu."),
        cev(
          "Birleştirme koşulu eksikse her satır her satırla eşleşir. Özyinelemeli sorguda durma koşulunu denetle.",
        ),
        "t06-cogalan-satir-hatasi",
      );
    case "bellek":
      return a(
        cev("Bellek sınırı doldu"),
        cev("Sorgu, çalışma ortamına ayrılan belleği aştı."),
        cev("Daha az satır üretecek biçimde koşul ya da LIMIT ekle."),
      );
    case "yasak":
      return a(
        cev("Bu komut kapalı"),
        cev(
          "Çalışma ortamı yalnız kendi örnek veritabanını kullanır. Dosya açan, eklenti yükleyen ya da motorun ayarını değiştiren komutlar çalışmaz.",
        ),
        cev(
          "ATTACH, VACUUM INTO, PRAGMA ayarları ve CREATE VIRTUAL TABLE dışında SQL komutlarını kullanabilirsin.",
        ),
      );
    case "sinir":
      return a(
        cev("Çalışma ortamının sınırı aşıldı"),
        cev(
          "Betik en çok 32 KB ve 100 komut, tek değer en çok 100.000 bayt olabilir.",
        ),
        cev("Betiği daha küçük parçalarla çalıştır."),
      );
    case "oturum":
      return a(
        cev("Çalışma oturumu kapanmış"),
        cev("Örnek veritabanı yeniden açılmalı."),
        cev("Başlangıç durumuna dön düğmesini kullan."),
      );
  }
  const satir = h.satir;
  // Aynı satırda T-SQL'e özgü bir yazım varsa asıl neden büyük olasılıkla odur.
  const fark = /syntax error|no such (?:function|column)|unrecognized/.test(
    h.ileti,
  )
    ? tsqlFarklari(sql).find(
        (f) => !f.calisir && (satir === null || Math.abs(f.satir - satir) <= 1),
      )
    : undefined;
  if (fark)
    return a(
      cev("{0} SQLite'ta yok", fark.ad),
      fark.aciklama,
      cev("SQLite karşılığı: {0}", fark.sqlite),
      "t00-sql-ve-araclar",
    );
  const sozcuk = h.ileti.match(/^near "(.+)": syntax error$/s)?.[1];
  const ozel = sozcuk && sozdizimiNedeni(h, sql, sozcuk);
  if (ozel)
    return {
      baslik: cev("“{0}” yakınında yazım hatası", sozcuk),
      ...ozel,
    };
  for (const [desen, f] of KURALLAR) {
    const m = h.ileti.match(desen);
    if (m) return f(m, tablolar);
  }
  return a(
    cev("SQLite komutu çalıştıramadı"),
    cev(
      "Bu hata için hazır bir açıklama yok; motorun özgün iletisi aşağıdadır.",
    ),
    cev("İşaretlenen satırı ve hemen öncesini denetle."),
  );
}
