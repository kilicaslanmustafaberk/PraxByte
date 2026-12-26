/**
 * SQL etkileşimli konuları, dördüncü bölüm (0.9.4): temel kavramlar, sorgular ve tablo yapısı.
 * Sonuçlar burada hesaplanır; SQL Server çalışmaz. SQLite ile denenebilenler sınamada karşılaştırılır.
 */
import { Musteri, Ogrenci, Siparis, SiparisDetay, Urun } from "../tsql/veri.ts";
import { konuYap, onay, sec, tam, yollar } from "./konuYap.ts";
import type { Hucre, Parca, SatirIsareti } from "./parca.ts";
import { yazHucre } from "./sql.ts";
import { al, kutu, NOT, type Satir, T, tablo } from "./sql-ek.ts";
import { type Degerler, sayi as S } from "./tip.ts";

/** Kod içinde metnin geçtiği ilk satırın sırası. */
export const no = (kod: string[], x: string) => {
  const i = kod.findIndex((s) => s.includes(x));
  if (i < 0) throw new Error(`Kod satırı yok: ${x}`);
  return i;
};
/** Ondalık hesabı ikili kesir artığı bırakmadan yuvarlar. */
export const yuv = (v: number, h = 2) => {
  const k = 10 ** h;
  return (Math.sign(v) * Math.round(Math.abs(v) * k + 1e-7)) / k;
};
const isaret = (l: Satir[], f: (r: Satir) => boolean): SatirIsareti[] =>
  l.map((r) => (f(r) ? "gecti" : "elendi"));

/* ---------- T00 ---------- */
const URUN3: Satir[] = [
  [1, "Ayran", 12.5],
  [2, "Süt", 34.25],
  [3, "Pirinç", 64.9],
];
const vtSonuc = (p: Degerler) => {
  if (p.i === "oku") return { sorun: "", l: URUN3 };
  if (URUN3.some((r) => r[0] === p.n)) return { sorun: "anahtar", l: URUN3 };
  if (p.f === "metin") return { sorun: "tur", l: URUN3 };
  return { sorun: "", l: [...URUN3, [S(p, "n"), "Çay", 90] as Satir] };
};
const veritabani = konuYap({
  ad: "İsteği yönetim sistemine gönder",
  not: NOT,
  girdiler: [
    sec(
      "i",
      "İstek",
      "ekle",
      ["oku", "Ürünleri oku"],
      ["ekle", "Yeni ürün ekle"],
    ),
    tam("n", "Yeni ürünün numarası", 2, 1, 6),
    sec(
      "f",
      "Yeni ürünün fiyatı",
      "sayi",
      ["sayi", "90"],
      ["metin", "'pahalı'"],
    ),
  ],
  soru: "İstekten sonra tabloda kaç ürün olur?",
  cevap: (p) => vtSonuc(p).l.length,
  neden: (p) =>
    p.i === "oku"
      ? "Okumak tabloyu değiştirmez."
      : vtSonuc(p).sorun
        ? "Yönetim sistemi kurala uymayan isteği geri çevirir; tablo eski hâlinde kalır."
        : "İstek bütün denetimlerden geçti, bir satır eklendi.",
  gorev: [
    [
      "Yeni ürün tabloya girsin.",
      "Kullanılmayan bir numara ve sayı olan bir fiyat seç.",
      (p) => vtSonuc(p).l.length === 4,
    ],
    [
      "Numara uygun olsun ama istek türü yüzünden geri çevrilsin.",
      "Fiyat sütunu yalnız sayı kabul eder.",
      (p) => p.i === "ekle" && vtSonuc(p).sorun === "tur",
    ],
  ],
  kod: (p) =>
    p.i === "oku"
      ? ["SELECT UrunId, Ad, Fiyat", "FROM Urun;"]
      : [
          "INSERT INTO Urun (UrunId, Ad, Fiyat)",
          `VALUES (${p.n}, N'Çay', ${p.f === "metin" ? "'pahalı'" : 90});`,
        ],
  anlat(p, ek) {
    const { sorun, l } = vtSonuc(p);
    const oku = p.i === "oku";
    const s = ["UrunId", "Ad", "Fiyat"];
    const asama = oku
      ? [
          "Uygulama isteği yollar",
          "Yönetim sistemi isteği okur",
          "Satırlar getirilir",
        ]
      : [
          "Uygulama isteği yollar",
          "Tür denetlenir",
          "Anahtar denetlenir",
          "Veri dosyasına yazılır",
        ];
    const y = (n: number, d?: "elendi", yazi?: string): Parca =>
      yollar(
        "İsteğin yolu",
        asama.map((m, i) => [
          m,
          i < n ? "gecti" : i === n ? (d ?? "etkin") : null,
          i === n ? yazi : i < n ? "tamam" : undefined,
        ]),
      );
    ek(
      0,
      "Uygulama veri dosyasına kendisi dokunmaz. İsteğini **SQL ile yazar** ve yönetim sistemine (DBMS) yollar.",
      [y(0), T(tablo("Urun", s, URUN3))],
    );
    if (oku) {
      ek(
        1,
        "Yönetim sistemi, istenen tablonun nerede durduğunu **kendisi bilir**. Sen dosya adı ya da konum yazmazsın.",
        [y(1), T(tablo("Urun", s, URUN3))],
      );
      ek(
        [0, 1],
        "Üç satır döner. Tablo **değişmedi**: okuma isteği veriyi değiştirmez.",
        [
          y(2),
          T(
            tablo(
              "Sonuç",
              s,
              URUN3,
              isaret(URUN3, () => true),
            ),
          ),
        ],
      );
      return { sonuc: URUN3 };
    }
    // Tür dönüşümü satır eklenirken, anahtar denetimi satır yerleştirilirken yapılır.
    if (p.f === "metin") {
      ek(
        1,
        "Fiyat sütunu sayı tutar. **'pahalı' sayıya çevrilemez**; istek burada durur. Düz bir dosyada bu yazım yanlışı fark edilmeden kalırdı.",
        [y(1, "elendi", "geri çevrildi"), T(tablo("Urun", s, URUN3))],
      );
    } else {
      ek(1, "Fiyat sayı, ad metin. **Türler uyuyor.**", [
        y(1),
        T(tablo("Urun", s, URUN3)),
      ]);
      ek(
        1,
        sorun
          ? `**${p.n}** numarası zaten kullanılıyor. Aynı numara iki ürünü gösteremez, istek geri çevrilir.`
          : `**${p.n}** numarası boşta. Anahtar kuralı bozulmuyor.`,
        [
          y(
            2,
            sorun ? "elendi" : undefined,
            sorun ? "geri çevrildi" : undefined,
          ),
          T(
            tablo(
              "Urun",
              s,
              URUN3,
              isaret(URUN3, (r) => r[0] !== p.n),
            ),
          ),
        ],
      );
    }
    ek(
      0,
      sorun || p.f === "metin"
        ? "Tablo **eski hâlinde** kaldı. Veriyi koruyan kurallar her uygulama için aynı yerde, veritabanında durur."
        : "Satır **kalıcı** olarak yazıldı. Bundan sonra bütün uygulamalar aynı dört ürünü görür.",
      [
        T(
          tablo(
            "Urun",
            s,
            l,
            l.map((r) => (l.length > 3 && r[0] === p.n ? "gecti" : null)),
          ),
        ),
      ],
    );
    return { sonuc: l };
  },
});

const HS = ["OgrenciNo", "Ad", "BolumId", "Sinif", "Sehir"];
const HV = al(Ogrenci, ...HS);
const hucreDeger = (p: Degerler): Hucre =>
  HV.find((r) => r[0] === p.r)?.[HS.indexOf(String(p.s))] ?? null;
const hucre = konuYap({
  ad: "Satır ile sütunun kesiştiği hücre",
  not: NOT,
  girdiler: [
    tam("r", "Öğrenci no", 103, 101, 107),
    sec(
      "s",
      "Sütun",
      "Sehir",
      ...HS.slice(1).map((s): [string, string] => [s, s]),
    ),
  ],
  soru: "Sorgu hangi değeri getirir?",
  cevap: (p) => hucreDeger(p) ?? "NULL",
  neden:
    "WHERE satırı, SELECT sütunu seçer. İkisinin kesiştiği tek hücre döner.",
  gorev: [
    [
      "Deniz’in sınıfını getir.",
      "Önce Deniz’in numarasını tabloda bul.",
      (p) => p.r === 107 && p.s === "Sinif",
    ],
    [
      "Bilinmeyen (NULL) bir hücreye rastla.",
      "Şehir sütununa yukarıdan aşağıya bak.",
      (p) => hucreDeger(p) === null,
    ],
  ],
  kod: (p) => [`SELECT ${p.s}`, "FROM Ogrenci", `WHERE OgrenciNo = ${p.r};`],
  anlat(p, ek) {
    const j = HS.indexOf(String(p.s));
    const r = HV.find((x) => x[0] === p.r) as Satir;
    const v = hucreDeger(p);
    ek(
      1,
      "Tablo adı, **hangi tür kayıtlara** bakıldığını söyler. Her satır bir öğrencidir.",
      [T(tablo("Ogrenci", HS, HV))],
    );
    ek(
      2,
      `**OgrenciNo = ${p.r}** yalnız bir satırda doğrudur. Bu sütun birincil anahtardır, değeri yinelenmez.`,
      [
        T(
          tablo(
            "Ogrenci",
            HS,
            HV,
            isaret(HV, (x) => x[0] === p.r),
          ),
        ),
      ],
    );
    ek(
      0,
      `Seçilen satırdan yalnız **${p.s}** sütunu alınır. Satır bir kaydı, sütun onun bir özelliğini anlatır.`,
      [
        kutu(
          ...HS.map((s, i) => ({
            ad: s,
            v: yazHucre(r[i] ?? null),
            rol: i === j ? ("kaynak" as const) : null,
          })),
        ),
      ],
    );
    ek(
      0,
      v === null
        ? "Hücrede **NULL** var: şehir bilinmiyor. Bu, boş metinle aynı şey değildir."
        : `Sonuç bir satır ve bir sütundur: **${v}**.`,
      [T(tablo("Sonuç", [String(p.s)], [[v]], ["gecti"]))],
    );
    return { sonuc: [[v]] };
  },
});

export const TUR_SINIR: Record<
  string,
  { en: number; ust: number; h: number; not: string }
> = {
  tinyint: { en: 0, ust: 255, h: 0, not: "0 ile 255 arasında tam sayı" },
  smallint: {
    en: -32768,
    ust: 32767,
    h: 0,
    not: "−32768 ile 32767 arasında tam sayı",
  },
  int: {
    en: -2147483648,
    ust: 2147483647,
    h: 0,
    not: "yaklaşık ±2,1 milyar arasında tam sayı",
  },
  "decimal(5,2)": {
    en: -999.99,
    ust: 999.99,
    h: 2,
    not: "toplam 5 basamak, 2’si virgülden sonra",
  },
};
/** Ondalıklı sayı tam sayı türüne çevrilirken kesir atılır; decimal’e çevrilirken yuvarlanır. */
export const turSonuc = (v: number, t: string): number | null => {
  const b = TUR_SINIR[t];
  if (!b) return null;
  const y = b.h ? yuv(v, b.h) : Math.trunc(v);
  return y < b.en || y > b.ust ? null : y;
};
const turler = konuYap({
  ad: "Değer türe sığar mı?",
  not: NOT,
  girdiler: [
    sec(
      "v",
      "Değer",
      "300",
      ["12.75", "12.75"],
      ["-5", "-5"],
      ["255", "255"],
      ["300", "300"],
      ["40000", "40000"],
      ["999.994", "999.994"],
      ["1234.5", "1234.5"],
    ),
    sec(
      "t",
      "Tür",
      "tinyint",
      ...Object.keys(TUR_SINIR).map((t): [string, string] => [t, t]),
    ),
  ],
  soru: "Sonuç ne olur? Sığmıyorsa “hata” yaz.",
  cevap: (p) => {
    const s = turSonuc(Number(p.v), String(p.t));
    return s === null ? "hata" : s;
  },
  neden:
    "Tam sayı türü kesri atar, decimal yuvarlar. Sonuç türün sınırını aşarsa taşma hatası çıkar.",
  gorev: [
    [
      "12.75 değerini hiç kayıp olmadan sakla.",
      "Virgülden sonrasını tutan türü seç.",
      (p) => p.v === "12.75" && p.t === "decimal(5,2)",
    ],
    [
      "40000 sığsın ama en küçük uygun tür kullanılsın.",
      "smallint 32767’de biter.",
      (p) => p.v === "40000" && p.t === "int",
    ],
  ],
  kod: (p) => [
    `DECLARE @deger ${p.t};`,
    `SET @deger = ${p.v};`,
    "SELECT @deger AS Sonuc;",
  ],
  anlat(p, ek) {
    const t = String(p.t);
    const b = TUR_SINIR[t] as (typeof TUR_SINIR)[string];
    const v = Number(p.v);
    const s = turSonuc(v, t);
    const y = b.h ? yuv(v, b.h) : Math.trunc(v);
    const k = (d: Hucre, alt?: string) =>
      kutu(
        { ad: "gelen", v: String(p.v), rol: "kaynak" },
        { ad: "@deger", v: d, alt: alt ?? t, rol: "hedef" },
      );
    ek(0, `**${t}**: ${b.not}. Değişken henüz NULL’dır.`, [
      k("NULL"),
      kutu({ ad: "en küçük", v: b.en }, { ad: "en büyük", v: b.ust }),
    ]);
    ek(
      1,
      b.h
        ? y === v
          ? "Virgülden sonrası türün izin verdiği kadar; **kayıp yok**."
          : `Virgülden sonra ${b.h} basamak kalabilir. Değer **yuvarlanır**: ${y}.`
        : Number.isInteger(v)
          ? "Değer zaten tam sayı; kesir kaybı yok."
          : `Tam sayı türü kesri tutamaz. **Kesir atılır**, yuvarlama yapılmaz: ${y}.`,
      [k(y, "sınır denetimi bekliyor")],
    );
    ek(
      1,
      s === null
        ? `**${y}** bu türün sınırları dışında. SQL Server değeri kırpmaz, **taşma hatası** verir.`
        : `**${y}** sınırların içinde; değişkene yazılır.`,
      [
        kutu(
          { ad: "en küçük", v: b.en },
          { ad: "değer", v: y, rol: s === null ? null : "hedef" },
          { ad: "en büyük", v: b.ust },
        ),
      ],
    );
    ek(
      s === null ? 1 : 2,
      s === null
        ? "Atama yapılmadı. Bir sütunun türünü seçerken bugünkü değeri değil, **gelebilecek en büyük değeri** düşün."
        : s === v
          ? "Sonuç gelen değerle aynı. Gereğinden büyük tür seçmek de her satırda fazladan yer harcar."
          : "Sonuç gelen değerden **farklı** ve uyarı yok. Para gibi değerlerde bu yüzden decimal seçilir.",
      [k(s === null ? "NULL" : s)],
    );
    return { sonuc: [[s]] };
  },
});

const NL = al(Ogrenci, "OgrenciNo", "Ad", "Sehir");
const NK: Record<string, { k: string; f: (v: Hucre) => boolean | null }> = {
  esit: {
    k: "Sehir = N'Ankara'",
    f: (v) => (v === null ? null : v === "Ankara"),
  },
  degil: {
    k: "Sehir <> N'Ankara'",
    f: (v) => (v === null ? null : v !== "Ankara"),
  },
  esitnull: { k: "Sehir = NULL", f: () => null },
  isnull: { k: "Sehir IS NULL", f: (v) => v === null },
  isnot: { k: "Sehir IS NOT NULL", f: (v) => v !== null },
};
const nk = (p: Degerler) => NK[String(p.k)] as (typeof NK)[string];
const nulltest = konuYap({
  ad: "NULL’ı aramak: = mi, IS mi?",
  not: NOT,
  girdiler: [
    sec(
      "k",
      "Koşul",
      "degil",
      ...Object.entries(NK).map(([a, b]): [string, string] => [a, b.k]),
    ),
  ],
  soru: "Kaç öğrenci listelenir?",
  cevap: (p) => NL.filter((r) => nk(p).f(r[2] ?? null) === true).length,
  neden:
    "Yalnız koşulu doğru olan satırlar geçer. NULL ile yapılan = ve <> karşılaştırmasının sonucu “bilinmiyor”dur, doğru sayılmaz.",
  gorev: [
    [
      "Şehri bilinmeyen öğrenciyi bul.",
      "NULL için özel yazım gerekir.",
      (p) => p.k === "isnull",
    ],
    [
      "Hiç satır döndürmeyen koşulu bul.",
      "NULL ile eşitlik hiçbir zaman doğru olmaz.",
      (p) => p.k === "esitnull",
    ],
  ],
  kod: (p) => [
    "SELECT OgrenciNo, Ad, Sehir",
    "FROM Ogrenci",
    `WHERE ${nk(p).k};`,
  ],
  anlat(p, ek) {
    const s = ["OgrenciNo", "Ad", "Sehir"];
    const d: (SatirIsareti | null)[] = NL.map(() => null);
    ek(
      1,
      "Yedi öğrenci var. Zeynep’in şehri **NULL**: girilmemiş, yani bilinmiyor.",
      [T(tablo("Ogrenci", s, NL))],
    );
    NL.forEach((r, i) => {
      const v = r[2] ?? null;
      const b = nk(p).f(v);
      d[i] = b ? "gecti" : "elendi";
      if (i % 2 && v !== null) return;
      ek(
        2,
        `**${r[1]}**, şehir ${v === null ? "NULL" : v}: koşul **${b === null ? "bilinmiyor" : b ? "doğru" : "yanlış"}**. ${b === null ? (v === null ? "Bilinmeyen bir şehrin eşit olup olmadığı söylenemez; satır elenir." : "NULL ile karşılaştırma hiçbir değer için doğru olmaz.") : b ? "Satır geçer." : "Satır elenir."}`,
        [T(tablo("Ogrenci", s, NL, [...d]))],
      );
    });
    const son = NL.filter((r) => nk(p).f(r[2] ?? null) === true);
    ek(
      0,
      p.k === "degil"
        ? "Zeynep **Ankaralı olmayanlar** listesinde de yok. Onu da istiyorsan `OR Sehir IS NULL` eklemelisin."
        : p.k === "esitnull"
          ? "Sonuç boş ve hata iletisi yok. Bu yüzden `= NULL` yanlışı kolay fark edilmez; **IS NULL** yazılır."
          : `Sonuçta **${son.length}** satır var.`,
      [
        T(
          tablo(
            "Sonuç",
            s,
            son,
            son.map(() => "gecti"),
            "Hiç satır dönmedi",
          ),
        ),
      ],
    );
    return { sonuc: son };
  },
});

export const LEHCE: Record<
  string,
  { ad: string; ts: string[]; my: string[]; n: string; iz: string }
> = {
  ilk: {
    ad: "İlk üç satır",
    ts: ["SELECT TOP (3) Ad", "FROM Urun", "ORDER BY Fiyat;"],
    my: ["SELECT Ad", "FROM Urun", "ORDER BY Fiyat LIMIT 3;"],
    iz: "TOP / LIMIT",
    n: "T-SQL satır sayısını başta TOP ile, MySQL sonda LIMIT ile sınırlar.",
  },
  simdi: {
    ad: "Şu anki tarih ve saat",
    ts: ["SELECT GETDATE() AS Simdi;"],
    my: ["SELECT NOW() AS Simdi;"],
    iz: "GETDATE / NOW",
    n: "GETDATE SQL Server’ın, NOW MySQL’in fonksiyonudur.",
  },
  yedek: {
    ad: "NULL yerine değer",
    ts: ["SELECT ISNULL(Sehir, N'yok') AS Sehir", "FROM Ogrenci;"],
    my: ["SELECT IFNULL(Sehir, 'yok') AS Sehir", "FROM Ogrenci;"],
    iz: "ISNULL / IFNULL",
    n: "İki sunucuda da çalışan yazım COALESCE fonksiyonudur.",
  },
  ad: {
    ad: "Boşluklu sütun adı",
    ts: ["SELECT Ad AS [Ürün Adı]", "FROM Urun;"],
    my: ["SELECT Ad AS `Ürün Adı`", "FROM Urun;"],
    iz: "[ ] / ` `",
    n: "T-SQL köşeli ayraç, MySQL ters tırnak kullanır.",
  },
  no: {
    ad: "Kendiliğinden artan numara",
    ts: ["CREATE TABLE Notlar (", "  Id int IDENTITY(1,1) PRIMARY KEY", ");"],
    my: ["CREATE TABLE Notlar (", "  Id int AUTO_INCREMENT PRIMARY KEY", ");"],
    iz: "IDENTITY / AUTO_INCREMENT",
    n: "Aynı işi yapan sütun özelliğinin adı farklıdır.",
  },
};
const lh = (p: Degerler) => LEHCE[String(p.k)] as (typeof LEHCE)[string];
const lehce = konuYap({
  ad: "Aynı istek, iki lehçe",
  not: NOT,
  girdiler: [
    sec(
      "k",
      "İstek",
      "ilk",
      ...Object.entries(LEHCE).map(([a, b]): [string, string] => [a, b.ad]),
    ),
    sec("y", "Yazım", "my", ["ts", "T-SQL"], ["my", "MySQL"]),
    sec("u", "Bağlanılan sunucu", "ts", ["ts", "SQL Server"], ["my", "MySQL"]),
  ],
  soru: "Sunucu bu yazımı kabul eder mi? (evet / hayır)",
  cevap: (p) => (p.y === p.u ? "evet" : "hayır"),
  neden: (p) =>
    p.y === p.u
      ? "Yazım, sunucunun anladığı lehçeyle aynı."
      : "Bu yazım öteki ürüne özgü; sunucu söz dizimi ya da bilinmeyen fonksiyon hatası verir.",
  gorev: [
    [
      "MySQL yazımını çalışacağı sunucuya gönder.",
      "Yazım ile sunucu aynı üründen olmalı.",
      (p) => p.y === "my" && p.u === "my",
    ],
    [
      "NULL yerine değer koyan sorguyu SQL Server’da çalıştır.",
      "İsteği ve iki seçimi birlikte ayarla.",
      (p) => p.k === "yedek" && p.y === "ts" && p.u === "ts",
    ],
  ],
  kod: (p) => (p.y === "ts" ? lh(p).ts : lh(p).my),
  anlat(p, ek, kod) {
    const o = lh(p);
    const uyar = p.y === p.u;
    const sun = p.u === "ts" ? "SQL Server" : "MySQL";
    const oz = kod.findIndex((s) =>
      /TOP|LIMIT|GETDATE|NOW|ISNULL|IFNULL|\[|`|IDENTITY|AUTO_/.test(s),
    );
    const y = (n: number, son?: "gecti" | "elendi"): Parca =>
      yollar("Sorgunun yolu", [
        ["Araç (SSMS gibi) metni yollar", n > 0 ? "gecti" : "etkin"],
        [
          `${sun} yazımı okur`,
          n > 1 ? (son ?? "gecti") : n === 1 ? "etkin" : null,
          n > 1 ? (son === "elendi" ? "anlamadı" : "anladı") : undefined,
        ],
        ["Sorgu çalışır", n > 1 && son !== "elendi" ? "gecti" : null],
      ]);
    ek(
      0,
      "**SQL** ortak dildir. **T-SQL** onun SQL Server’daki lehçesidir. SSMS sunucu değil, metni sunucuya yollayan araçtır.",
      [y(0)],
    );
    ek(oz, `Bu satırda ürüne özgü yazım var: **${o.iz}**. ${o.n}`, [
      y(1),
      T(
        tablo(
          "İki yazım",
          ["Ürün", "Satır"],
          [
            ["SQL Server", (o.ts[Math.min(oz, o.ts.length - 1)] ?? "").trim()],
            ["MySQL", (o.my[Math.min(oz, o.my.length - 1)] ?? "").trim()],
          ],
          [p.y === "ts" ? "etkin" : null, p.y === "my" ? "etkin" : null],
        ),
      ),
    ]);
    ek(
      oz,
      uyar
        ? `${sun} bu yazımı tanır ve sorguyu çalıştırır.`
        : `${sun} bu yazımı **tanımaz**. Hata, sorgunun mantığında değil lehçesindedir.`,
      [y(2, uyar ? "gecti" : "elendi")],
    );
    ek(
      oz,
      "İnternette bulduğun sorgunun hangi ürün için yazıldığına önce bak. Bu derslerdeki sorgular **SQL Server** içindir.",
      [y(2, uyar ? "gecti" : "elendi")],
    );
    return {};
  },
});

/* ---------- T01, T04, T06 ---------- */
const HU = al(Urun, "Ad", "Fiyat", "KategoriId").filter((r) => r[2] === 1);
const tutar = (f: number, p: Degerler) =>
  yuv((f * S(p, "a") * (100 - S(p, "y"))) / 100, 4);
const hesap = konuYap({
  ad: "Hesaplanan sütun",
  not: NOT,
  girdiler: [
    tam("a", "Adet", 2, 1, 12),
    tam("y", "İndirim (%)", 10, 0, 50),
    onay("t", "AS ile ad ver", false),
  ],
  soru: "Ayran satırındaki hesap sonucu kaçtır?",
  cevap: (p) => tutar(12.5, p),
  neden:
    "Hesap her satırda o satırın kendi fiyatıyla yapılır: fiyat × adet × (100 − indirim) / 100.",
  gorev: [
    [
      "Ayran satırı tam 100 olsun.",
      "12.5 kaç kez toplanınca 100 eder? İndirimi kaldırmayı unutma.",
      (p) => tutar(12.5, p) === 100,
    ],
    [
      "Sonuç sütununa anlaşılır bir ad ver.",
      "AS sözcüğünü aç.",
      (p) => p.t === true,
    ],
  ],
  kod: (p) => [
    `SELECT Ad, Fiyat * ${p.a} * (100 - ${p.y}) / 100${p.t ? " AS Tutar" : ""}`,
    "FROM Urun",
    "WHERE KategoriId = 1;",
  ],
  anlat(p, ek) {
    const s = ["Ad", "Fiyat"];
    const bas = p.t ? "Tutar" : "(sütun adı yok)";
    const veri = HU.map((r) => r.slice(0, 2));
    const cik: Satir[] = [];
    ek(
      [1, 2],
      "WHERE, içecekleri (KategoriId = 1) bırakır. Tabloda “tutar” diye bir sütun **yok**; sorgu onu hesaplayacak.",
      [T(tablo("Kalan satırlar", s, veri))],
    );
    veri.forEach((r, i) => {
      const f = Number(r[1]);
      const t = tutar(f, p);
      cik.push([r[0] ?? null, t]);
      ek(0, `**${r[0]}**: ${f} × ${p.a} × (100 − ${p.y}) / 100 = **${t}**.`, [
        T(
          tablo(
            "Kalan satırlar",
            s,
            veri,
            veri.map((_, j) => (j === i ? "etkin" : null)),
          ),
          tablo("Sonuç", ["Ad", bas], cik),
        ),
      ]);
    });
    ek(
      0,
      `${p.t ? "**AS Tutar** başlığı verdi." : "Sütunun başlığı boş kaldı; raporu okuyan kişi neyin hesaplandığını anlayamaz."} Urun tablosundaki fiyatlar **değişmedi**. (Sondaki gereksiz sıfırlar burada gösterilmez.)`,
      [T(tablo("Urun", s, veri), tablo("Sonuç", ["Ad", bas], cik))],
    );
    return { sonuc: cik };
  },
});

export const SF: Record<
  string,
  {
    k: (a: number, b: number) => string;
    f: (a: number, b: number) => number;
    n: string;
  }
> = {
  tam: {
    k: (a, b) => `${a} / ${b}`,
    f: (a, b) => Math.trunc(a / b),
    n: "İki taraf da tam sayı olduğu için **kesir atılır**.",
  },
  ondalik: {
    k: (a, b) => `${a} * 1.0 / ${b}`,
    f: (a, b) => a / b,
    n: "1.0 ile çarpmak hesabı **ondalıklı** yapar; kesir korunur.",
  },
  kalan: {
    k: (a, b) => `${a} % ${b}`,
    f: (a, b) => a % b,
    n: "% işlemi **kalanı** verir. Kalanın işareti bölünen sayınınkidir.",
  },
  round: {
    k: (a, b) => `ROUND(${a} * 1.0 / ${b}, 0)`,
    f: (a, b) => yuv(a / b, 0),
    n: "ROUND **en yakın** tam sayıya gider; tam ortadaki değer sıfırdan uzağa yuvarlanır.",
  },
  ceil: {
    k: (a, b) => `CEILING(${a} * 1.0 / ${b})`,
    f: (a, b) => Math.ceil(a / b),
    n: "CEILING, değerden **küçük olmayan** ilk tam sayıyı verir.",
  },
  floor: {
    k: (a, b) => `FLOOR(${a} * 1.0 / ${b})`,
    f: (a, b) => Math.floor(a / b),
    n: "FLOOR, değerden **büyük olmayan** ilk tam sayıyı verir.",
  },
};
const sf = (p: Degerler) => SF[String(p.f)] as (typeof SF)[string];
const sfDeger = (p: Degerler) => sf(p).f(S(p, "a"), S(p, "b")) + 0;
const sayifonk = konuYap({
  ad: "Bölme, kalan ve yuvarlama",
  not: NOT,
  girdiler: [
    tam("a", "Bölünen", 7, -20, 20),
    tam("b", "Bölen", 2, 1, 9),
    sec(
      "f",
      "İşlem",
      "tam",
      ["tam", "Tam sayı bölmesi"],
      ["ondalik", "Ondalıklı bölme"],
      ["kalan", "Kalan (%)"],
      ["round", "ROUND"],
      ["ceil", "CEILING"],
      ["floor", "FLOOR"],
    ),
  ],
  soru: "Sonuç kaçtır? Kesirliyse iki basamağa yuvarla.",
  cevap: (p) => yuv(sfDeger(p)) + 0,
  neden: (p) => sf(p).n.replaceAll("**", ""),
  gorev: [
    [
      "7 kişi 2’şerli oturuyor. Gereken masa sayısını (4) bul.",
      "Artan kişiye de masa gerekir: yukarı yuvarla.",
      (p) => p.a === 7 && p.b === 2 && (p.f === "ceil" || p.f === "round"),
    ],
    [
      "Negatif bir sayıda FLOOR ile tam sayı bölmesinin farkını gör: sonuç −4 olsun.",
      "−7 / 2 = −3.5. Hangi yön −4’e gider?",
      (p) => S(p, "a") < 0 && p.f === "floor" && sfDeger(p) === -4,
    ],
  ],
  kod: (p) => ["SELECT", `  ${sf(p).k(S(p, "a"), S(p, "b"))} AS Sonuc;`],
  anlat(p, ek) {
    const [a, b] = [S(p, "a"), S(p, "b")];
    const g = a / b;
    const s = sfDeger(p);
    const y = (v: number) =>
      Number.isInteger(yuv(v)) && !Number.isInteger(v)
        ? `${v.toFixed(2)}…`
        : `${yuv(v)}${yuv(v) === v ? "" : "…"}`;
    const [alt, ust] = [Math.floor(g), Math.ceil(g)];
    ek(1, `Kâğıt üzerinde ${a} ÷ ${b} = **${y(g)}**.`, [
      kutu(
        { ad: "bölünen", v: a, rol: "kaynak" },
        { ad: "bölen", v: b, rol: "kaynak" },
        { ad: "gerçek bölüm", v: y(g) },
      ),
    ]);
    ek(1, sf(p).n, [
      kutu(
        {
          ad: "altındaki tam sayı",
          v: alt,
          rol: s === alt && p.f !== "kalan" ? "hedef" : null,
        },
        { ad: "bölüm", v: y(g) },
        {
          ad: "üstündeki tam sayı",
          v: ust,
          rol: s === ust && alt !== ust && p.f !== "kalan" ? "hedef" : null,
        },
      ),
    ]);
    ek(
      1,
      p.f === "kalan"
        ? `${a} = ${b} × ${Math.trunc(g)} + **${s}**.`
        : `Sonuç: **${y(s)}**.${p.f === "tam" && !Number.isInteger(g) ? " Kesir uyarı verilmeden kayboldu." : ""}`,
      [kutu({ ad: "Sonuc", v: y(s), rol: "hedef" })],
    );
    ek(
      1,
      "Oran ve ortalama hesaplarken tam sayı bölmesine dikkat et: 1 / 2 sonucu 0.5 değil, **0** olur.",
      [
        kutu(
          { ad: "1 / 2", v: 0 },
          { ad: "1 * 1.0 / 2", v: 0.5 },
          { ad: "Sonuc", v: y(s), rol: "hedef" },
        ),
      ],
    );
    return { sonuc: [[s]] };
  },
});

const cbSatir = (p: Degerler) => {
  const n = S(p, "n");
  const adlar = [
    "DetayId",
    "SiparisId",
    ...(n > 1 ? ["Durum"] : []),
    ...(n > 2 ? ["AdSoyad"] : []),
    ...(n > 3 ? ["Urun"] : []),
  ];
  const asama: Satir[][] = [];
  let l: { r: Satir; ur: Hucre; m: Hucre }[] = al(
    SiparisDetay,
    "DetayId",
    "SiparisId",
    "UrunId",
  ).map((r) => ({ r: r.slice(0, 2), ur: r[2] ?? null, m: null }));
  asama.push(l.map((x) => x.r));
  if (n > 1) {
    l = l.map((x) => {
      const s = al(Siparis, "SiparisId", "Durum", "MusteriId").find(
        (r) => r[0] === x.r[1],
      ) as Satir;
      return { ...x, r: [...x.r, s[1] ?? null], m: s[2] ?? null };
    });
    asama.push(l.map((x) => x.r));
  }
  if (n > 2) {
    l = l.flatMap((x) => {
      const m = al(Musteri, "MusteriId", "AdSoyad").find((r) => r[0] === x.m);
      return m || p.t === "LEFT" ? [{ ...x, r: [...x.r, m?.[1] ?? null] }] : [];
    });
    asama.push(l.map((x) => x.r));
  }
  if (n > 3) {
    l = l.map((x) => ({
      ...x,
      r: [
        ...x.r,
        al(Urun, "UrunId", "Ad").find((r) => r[0] === x.ur)?.[1] ?? null,
      ],
    }));
    asama.push(l.map((x) => x.r));
  }
  return { adlar, asama, son: asama.at(-1) as Satir[] };
};
const cokbirles = konuYap({
  ad: "Dört tabloyu zincirle",
  not: NOT,
  girdiler: [
    tam("n", "Tablo sayısı", 2, 2, 4),
    sec(
      "t",
      "Musteri birleştirmesi",
      "INNER",
      ["INNER", "INNER JOIN"],
      ["LEFT", "LEFT JOIN"],
    ),
  ],
  soru: "Sonuçta kaç satır olur?",
  cevap: (p) => cbSatir(p).son.length,
  neden: (p) =>
    S(p, "n") > 2 && p.t === "INNER"
      ? "105 numaralı siparişin müşterisi yok (NULL). INNER JOIN onun satırını düşürür."
      : "Her sipariş satırının eşi bulunduğu ya da LEFT JOIN kullanıldığı için on satır da kalır.",
  gorev: [
    [
      "Dört tabloyu birleştir ve kasadan yapılan satışı da koru.",
      "Müşterisi olmayan sipariş için birleştirme türünü değiştir.",
      (p) => p.n === 4 && p.t === "LEFT",
    ],
    [
      "Bir satırın kaybolduğu birleştirmeyi gör.",
      "Musteri tablosunu INNER JOIN ile ekle.",
      (p) => cbSatir(p).son.length < 10,
    ],
  ],
  kod: (p) => {
    const n = S(p, "n");
    const s = [
      "d.DetayId",
      "d.SiparisId",
      "s.Durum",
      "m.AdSoyad",
      "u.Ad AS Urun",
    ].slice(0, n + 1);
    const l = [
      `SELECT ${s.join(", ")}`,
      "FROM SiparisDetay AS d",
      "INNER JOIN Siparis AS s ON s.SiparisId = d.SiparisId",
      `${p.t} JOIN Musteri AS m ON m.MusteriId = s.MusteriId`,
      "INNER JOIN Urun AS u ON u.UrunId = d.UrunId",
    ].slice(0, n + 1);
    return l.map((x, i) => (i === l.length - 1 ? `${x};` : x));
  },
  anlat(p, ek) {
    const { adlar, asama, son } = cbSatir(p);
    const ANLAT = [
      "Zincir **SiparisDetay** ile başlar: on satış satırı var. Her satır bir siparişe ve bir ürüne bağlıdır.",
      "Her satır **SiparisId** ile siparişini bulur. Yeni sütun geldi, satır sayısı değişmedi.",
      p.t === "LEFT"
        ? "**MusteriId** ile müşteri bulunur. 105 numaralı siparişin müşterisi yok; LEFT JOIN satırı korur, ada **NULL** yazar."
        : "**MusteriId** ile müşteri bulunur. 105 numaralı siparişin müşterisi yok; INNER JOIN o satırı **düşürür**.",
      "**UrunId** ile ürün adı gelir. Bu bağ ilk tablodaki sütundan kurulur; zincir hep son tabloya bağlanmak zorunda değildir.",
    ];
    asama.forEach((r, i) => {
      ek(i + 1, ANLAT[i] as string, [
        T(
          tablo(
            `${i + 1} tablo sonrası: ${r.length} satır`,
            adlar.slice(0, i + 2),
            r,
            r.map((x) => (i > 1 && x[3] === null ? "etkin" : null)),
          ),
        ),
      ]);
    });
    ek(
      0,
      `Sonuç **${son.length}** satır. Beklediğinden az satır görürsen birleştirmeleri tek tek ekleyip sayıyı izle.`,
      [
        yollar(
          "Satır sayısı",
          asama.map((r, i) => [`${i + 1} tablo`, "gecti", `${r.length} satır`]),
        ),
        T(tablo("Sonuç", adlar, son)),
      ],
    );
    return { sonuc: son };
  },
});

/* ---------- T09, T10 ---------- */
const OL: Satir[] = [
  [1, "Ayran", 40],
  [2, "Süt", 0],
  [3, "Pirinç", 25],
  [4, "Makarna", 0],
];
const oSonuc = (p: Degerler) => {
  const uy = (r: Satir) => Number(r[2]) <= S(p, "s");
  const etki = OL.filter((r) => p.y === "TRUNCATE" || uy(r));
  const kalan: Satir[] =
    p.y === "UPDATE"
      ? OL.map((r) =>
          uy(r) ? [r[0] ?? null, r[1] ?? null, Number(r[2]) + 10] : r,
        )
      : OL.filter((r) => !etki.includes(r));
  return {
    etki,
    kalan,
    doner: p.y === "TRUNCATE" ? 0 : etki.length,
    sirada: p.y === "TRUNCATE" ? 1 : 5,
  };
};
const cikan = konuYap({
  ad: "OUTPUT ile değişeni gör, TRUNCATE ile boşalt",
  not: NOT,
  girdiler: [
    sec(
      "y",
      "Komut",
      "DELETE",
      ["DELETE", "DELETE … OUTPUT"],
      ["UPDATE", "UPDATE … OUTPUT"],
      ["TRUNCATE", "TRUNCATE TABLE"],
    ),
    tam("s", "Stok sınırı", 0, 0, 40),
  ],
  soru: "Komut ekrana kaç satır döndürür?",
  cevap: (p) => oSonuc(p).doner,
  neden: (p) =>
    p.y === "TRUNCATE"
      ? "TRUNCATE satır döndürmez; OUTPUT ile birlikte yazılamaz."
      : "OUTPUT, komutun etkilediği her satır için bir satır döndürür.",
  gorev: [
    [
      "Stoku 25 ve altında olanlara 10 ekle, eski ve yeni değeri gör.",
      "UPDATE seç, sınırı 25 yap.",
      (p) => p.y === "UPDATE" && p.s === 25,
    ],
    [
      "Tabloyu boşalt ve numaralar yeniden 1’den başlasın.",
      "Numara sayacını sıfırlayan komutu seç.",
      (p) => p.y === "TRUNCATE",
    ],
  ],
  kod: (p) =>
    p.y === "DELETE"
      ? [
          "DELETE FROM Urun",
          "OUTPUT deleted.UrunId, deleted.Ad, deleted.Stok",
          `WHERE Stok <= ${p.s};`,
        ]
      : p.y === "UPDATE"
        ? [
            "UPDATE Urun",
            "SET Stok = Stok + 10",
            "OUTPUT inserted.UrunId, deleted.Stok AS Eski, inserted.Stok AS Yeni",
            `WHERE Stok <= ${p.s};`,
          ]
        : ["TRUNCATE TABLE Urun;"],
  anlat(p, ek, kod) {
    const s = ["UrunId", "Ad", "Stok"];
    const { etki, kalan, sirada } = oSonuc(p);
    const bas = "Urun (UrunId: IDENTITY)";
    ek(0, "**UrunId** değerini SQL Server kendisi verir. Sıradaki numara 5.", [
      T(tablo(bas, s, OL)),
      kutu({ ad: "sıradaki numara", v: 5 }),
    ]);
    if (p.y === "TRUNCATE") {
      ek(
        0,
        "**TRUNCATE** WHERE almaz ve satırları tek tek silmez; tablonun veri sayfalarını topluca bırakır. Bu yüzden hangi satırların gittiğini göstermez.",
        [
          T(
            tablo(
              bas,
              s,
              OL,
              OL.map(() => "elendi"),
            ),
          ),
        ],
      );
      ek(
        0,
        "Tablo boş, sayaç **başa döndü**. Tabloya bağlı bir yabancı anahtar varsa TRUNCATE çalışmaz. Açık bir işlem içindeyse ROLLBACK ile geri alınabilir.",
        [
          T(tablo(bas, s, [], [], "Hiç satır yok")),
          kutu({ ad: "sıradaki numara", v: 1, rol: "hedef" }),
        ],
      );
      return { sonuc: kalan, kayit: { doner: 0, sirada } };
    }
    ek(
      no(kod, "WHERE"),
      `**Stok <= ${p.s}** koşulu ${etki.length} satırda doğru.`,
      [
        T(
          tablo(
            bas,
            s,
            OL,
            isaret(OL, (r) => etki.includes(r)),
          ),
        ),
      ],
    );
    const o: Satir[] =
      p.y === "UPDATE"
        ? etki.map((r) => [r[0] ?? null, r[2] ?? null, Number(r[2]) + 10])
        : etki;
    ek(
      no(kod, "OUTPUT"),
      p.y === "UPDATE"
        ? "**deleted** satırın eski hâlini, **inserted** yeni hâlini taşır. İkisini yan yana görmek için ayrıca SELECT gerekmez."
        : "**deleted**, silinen satırların kopyasıdır. Yanlış satır silindiyse hemen burada görürsün.",
      [
        T(
          tablo(
            "OUTPUT sonucu",
            p.y === "UPDATE" ? ["UrunId", "Eski", "Yeni"] : s,
            o,
            o.map(() => "gecti"),
            "Hiç satır etkilenmedi",
          ),
        ),
      ],
    );
    ek(
      0,
      `Tablonun son hâli. DELETE ya da UPDATE numara sayacını **değiştirmez**: sıradaki numara hâlâ ${sirada}.`,
      [
        T(tablo(bas, s, kalan, [], "Hiç satır yok")),
        kutu({ ad: "sıradaki numara", v: sirada }),
      ],
    );
    return { sonuc: kalan, kayit: { doner: etki.length, sirada } };
  },
});

const CT_EK: Satir[] = [
  [1, "Deniz Feneri", 1998],
  [2, null, 2005],
  [2, "Yol Notları", 2022],
];
const ctGir = (p: Degerler) => {
  const l: Satir[] = [];
  const neden = CT_EK.map((r) => {
    if (p.k && l.some((x) => x[0] === r[0])) return "anahtar";
    if (p.n && r[1] === null) return "bos";
    l.push(p.v ? [...r, 0] : r);
    return "";
  });
  return { l, neden };
};
const tablokur = konuYap({
  ad: "Tabloyu kur, kuralları dene",
  not: NOT,
  girdiler: [
    onay("k", "KitapId birincil anahtar", true),
    onay("n", "Ad boş bırakılamaz", false),
    onay("v", "Sayfa sütunu (varsayılan 0)", false),
  ],
  soru: "Üç ekleme denemesinden kaçı başarılı olur?",
  cevap: (p) => ctGir(p).l.length,
  neden:
    "Tablo tanımındaki her kural her ekleme için denetlenir. Kurala uymayan satır girmez, ötekiler etkilenmez.",
  gorev: [
    [
      "Yalnız ilk kitap ile “Yol Notları” girsin.",
      "Adı boş olan satırı hangi kural durdurur?",
      (p) => p.k === true && p.n === true,
    ],
    [
      "Sayfa yazılmadığında 0 girilsin.",
      "Varsayılanı olan sütunu ekle.",
      (p) => p.v === true,
    ],
  ],
  kod: (p) => {
    const s = [
      `  KitapId int NOT NULL${p.k ? " PRIMARY KEY" : ""}`,
      `  Ad nvarchar(80) ${p.n ? "NOT NULL" : "NULL"}`,
      "  Yil smallint NULL",
      ...(p.v ? ["  Sayfa int NOT NULL DEFAULT 0"] : []),
    ];
    return [
      "CREATE TABLE Kitap (",
      ...s.map((x, i) => (i < s.length - 1 ? `${x},` : x)),
      ");",
      ...CT_EK.map(
        (r) =>
          `INSERT INTO Kitap (KitapId, Ad, Yil) VALUES (${r[0]}, ${r[1] === null ? "NULL" : `N'${r[1]}'`}, ${r[2]});`,
      ),
    ];
  },
  anlat(p, ek, kod) {
    const s = ["KitapId", "Ad", "Yil", ...(p.v ? ["Sayfa"] : [])];
    const { neden } = ctGir(p);
    ek(
      0,
      "**CREATE TABLE** boş bir tablo kurar: sütun adları, türleri ve kuralları. Henüz veri yok.",
      [T(tablo("Kitap", s, [], [], "Boş tablo"))],
    );
    ek(
      1,
      p.k
        ? "**PRIMARY KEY**: KitapId ne boş kalabilir ne de yinelenebilir."
        : "Birincil anahtar **yok**: aynı numara iki kez girebilir ve bir kitabı tek başına gösteren sütun kalmaz.",
      [T(tablo("Kitap", s, [], [], "Boş tablo"))],
    );
    const ilk = no(kod, "INSERT");
    const l: Satir[] = [];
    CT_EK.forEach((r, i) => {
      if (!neden[i]) l.push(p.v ? [...r, 0] : r);
      ek(
        ilk + i,
        neden[i] === "anahtar"
          ? `KitapId **${r[0]}** zaten var. Bu ekleme hata verir; önceki satırlar yerinde kalır.`
          : neden[i] === "bos"
            ? "Ad NULL ama sütun **NOT NULL**. Bu ekleme hata verir."
            : `Satır girdi.${r[1] === null ? " Adı bilinmeyen bir kitap oldu; bunu istemiyorsan NOT NULL gerekir." : ""}${p.v ? " Sayfa yazılmadı, **varsayılan 0** kondu." : ""}`,
        [
          T(
            tablo(
              "Kitap",
              s,
              l,
              l.map((_, j) =>
                !neden[i] && j === l.length - 1 ? "gecti" : null,
              ),
              "Boş tablo",
            ),
          ),
        ],
      );
    });
    ek(
      ilk - 1,
      `Tabloda **${l.length}** satır var. Kuralı tabloya yazmak, onu her uygulamada ayrı ayrı denetlemekten güvenlidir.`,
      [T(tablo("Kitap", s, l))],
    );
    return { sonuc: l };
  },
});

const AK: Satir[] = [
  [1, "Burak Ak", "burak@ornek.test"],
  [2, "Selma Ok", null],
];
export const DEGIS: Record<
  string,
  { ad: string; k: string; ok: (dolu: boolean) => boolean }
> = {
  ekle: {
    ad: "Boş kalabilen sütun ekle",
    k: "ALTER TABLE Uye ADD Telefon nvarchar(20) NULL;",
    ok: () => true,
  },
  zorunlu: {
    ad: "Zorunlu sütun ekle",
    k: "ALTER TABLE Uye ADD Puan int NOT NULL;",
    ok: (d) => !d,
  },
  varsayilan: {
    ad: "Zorunlu ve varsayılanlı sütun ekle",
    k: "ALTER TABLE Uye ADD Puan int NOT NULL DEFAULT 0;",
    ok: () => true,
  },
  cikar: {
    ad: "Sütunu kaldır",
    k: "ALTER TABLE Uye DROP COLUMN Eposta;",
    ok: () => true,
  },
  drop: { ad: "Tabloyu kaldır", k: "DROP TABLE Uye;", ok: () => true },
};
const dg = (p: Degerler) => DEGIS[String(p.k)] as (typeof DEGIS)[string];
const tablodegis = konuYap({
  ad: "Dolu tablonun yapısını değiştir",
  not: NOT,
  girdiler: [
    sec(
      "k",
      "Değişiklik",
      "zorunlu",
      ...Object.entries(DEGIS).map(([a, b]): [string, string] => [a, b.ad]),
    ),
    onay("d", "Tabloda satır var", true),
  ],
  soru: "Komut başarılı olur mu? (evet / hayır)",
  cevap: (p) => (dg(p).ok(p.d === true) ? "evet" : "hayır"),
  neden: (p) =>
    p.k === "zorunlu"
      ? p.d
        ? "Var olan satırlara ne yazılacağı belli değil; NOT NULL kuralı hemen bozulurdu."
        : "Tablo boş olduğu için kuralı bozan satır yok."
      : "Komut var olan satırlar için ne yapılacağını belirsiz bırakmıyor.",
  gorev: [
    [
      "Dolu tabloya zorunlu Puan sütununu ekle.",
      "Eski satırlara yazılacak değeri de ver.",
      (p) => p.k === "varsayilan" && p.d === true,
    ],
    [
      "Yalnız e-posta bilgisini kalıcı olarak kaldır.",
      "Tablo kalsın, sütun gitsin.",
      (p) => p.k === "cikar",
    ],
  ],
  kod: (p) => [dg(p).k, ...(p.k === "drop" ? [] : ["SELECT * FROM Uye;"])],
  anlat(p, ek) {
    const s = ["UyeId", "AdSoyad", "Eposta"];
    const v = p.d ? AK : [];
    const ok = dg(p).ok(p.d === true);
    const once = tablo("Uye (önce)", s, v, [], "Boş tablo");
    ek(
      0,
      p.d
        ? "Tabloda iki üye var. Yapı değişirken bu satırların ne olacağı düşünülmelidir."
        : "Tablo boş. Yapıyı değiştirmek bu durumda kolaydır.",
      [T(once)],
    );
    if (p.k === "drop") {
      ek(
        0,
        `**DROP TABLE** yapıyı da verileri de siler.${p.d ? " İki satır da gider." : ""}`,
        [
          T(
            tablo(
              "Uye",
              s,
              v,
              v.map(() => "elendi"),
              "Boş tablo",
            ),
          ),
        ],
      );
      ek(
        0,
        "Artık **Uye adında bir tablo yok**. Açık bir işlem içinde değilsen tek dönüş yolu yedektir. Yalnız satırları silmek istiyorsan DELETE yeterlidir.",
        [kutu({ ad: "Uye", v: null, alt: "tablo yok" })],
      );
      return { sonuc: [] };
    }
    if (!ok) {
      ek(
        0,
        "Yeni sütun **NOT NULL**, ama iki üyenin puanı belli değil. SQL Server uydurma değer yazmaz ve komutu **geri çevirir**.",
        [
          T(
            tablo(
              "Uye",
              [...s, "Puan"],
              v.map((r) => [...r, "?"]),
              v.map(() => "elendi"),
            ),
          ),
        ],
      );
      ek(
        1,
        "Tablo eski hâlinde. Çözüm: **DEFAULT** ile değer ver ya da sütunu önce NULL kabul edecek biçimde ekle, doldur, sonra kuralı sıkılaştır.",
        [T(tablo("Uye", s, v))],
      );
      return { sonuc: v };
    }
    const cik = p.k === "cikar";
    const ys = cik
      ? s.slice(0, 2)
      : [...s, p.k === "ekle" ? "Telefon" : "Puan"];
    const r = v.map(
      (x): Satir => (cik ? x.slice(0, 2) : [...x, p.k === "ekle" ? null : 0]),
    );
    ek(
      0,
      cik
        ? "Sütun, içindeki **bütün değerlerle** gider. Sütuna bağlı kısıt ya da dizin varsa önce onlar kaldırılmalıdır."
        : p.k === "ekle"
          ? "Var olan satırlarda yeni sütun **NULL** olur: telefon henüz bilinmiyor."
          : p.d
            ? "Var olan satırlara **varsayılan 0** yazılır; NOT NULL kuralı bozulmaz."
            : "Sütun ve varsayılanı eklendi. Doldurulacak eski satır yok.",
      [
        T(
          once,
          tablo(
            "Uye (sonra)",
            ys,
            r,
            r.map(() => "gecti"),
            "Boş tablo",
          ),
        ),
      ],
    );
    ek(
      1,
      "Satır sayısı değişmedi; değişen tablonun **yapısı**. Gerçek bir tabloda önce yedek al ve komutu deneme ortamında çalıştır.",
      [T(tablo("Uye (sonra)", ys, r, [], "Boş tablo"))],
    );
    return { sonuc: r };
  },
});

export const ILISKI: Record<
  string,
  {
    ad: string;
    sol: string;
    sag: string;
    ddl: string;
    ekle: (a: number, b: number) => string;
    ayni: [number, number][];
    farkli: [number, number][];
    fk: string;
    n: string;
  }
> = {
  "1-1": {
    ad: "Bire bir: öğrenci ve kartı",
    sol: "Ogrenci",
    sag: "Kart",
    ddl: "CREATE TABLE Kart (KartNo int PRIMARY KEY, OgrenciNo int NOT NULL UNIQUE);",
    ekle: (a, b) => `INSERT INTO Kart (OgrenciNo, KartNo) VALUES (${a}, ${b});`,
    ayni: [
      [101, 1],
      [101, 1],
    ],
    farkli: [
      [101, 1],
      [101, 2],
    ],
    fk: "Kart",
    n: "Bağlayan sütun **UNIQUE**: bir öğrencinin yalnız bir kartı olabilir.",
  },
  "1-N": {
    ad: "Bire çok: bölüm ve öğrencileri",
    sol: "Bolum",
    sag: "Ogrenci",
    ddl: "CREATE TABLE Ogrenci (OgrenciNo int PRIMARY KEY, BolumId int NOT NULL);",
    ekle: (a, b) =>
      `INSERT INTO Ogrenci (BolumId, OgrenciNo) VALUES (${a}, ${b});`,
    ayni: [
      [1, 101],
      [1, 101],
    ],
    farkli: [
      [1, 101],
      [1, 102],
    ],
    fk: "Ogrenci",
    n: "Yabancı anahtar **çok olan tarafta** durur: her öğrenci satırı kendi bölümünü yazar.",
  },
  "N-N": {
    ad: "Çoka çok: öğrenci ve dersleri",
    sol: "Ogrenci",
    sag: "Ders",
    ddl: "CREATE TABLE Kayit (OgrenciNo int, DersId int, PRIMARY KEY (OgrenciNo, DersId));",
    ekle: (a, b) =>
      `INSERT INTO Kayit (OgrenciNo, DersId) VALUES (${a}, ${b});`,
    ayni: [
      [101, 1],
      [101, 1],
    ],
    farkli: [
      [101, 1],
      [101, 2],
    ],
    fk: "Kayit",
    n: "İki taraf da çok olduğu için araya bir **bağlantı tablosu** girer. Anahtarı iki sütunun birleşimidir.",
  },
};
const il = (p: Degerler) => ILISKI[String(p.t)] as (typeof ILISKI)[string];
const iliskiOk = (p: Degerler) => p.i === "farkli" && p.t !== "1-1";
const iliski = konuYap({
  ad: "İlişkinin türü neye izin verir?",
  not: NOT,
  girdiler: [
    sec(
      "t",
      "İlişki",
      "1-1",
      ...Object.entries(ILISKI).map(([a, b]): [string, string] => [a, b.ad]),
    ),
    sec(
      "i",
      "İkinci kayıt",
      "farkli",
      ["farkli", "Aynı kaydı başka bir eşe bağla"],
      ["ayni", "Aynı ikiliyi yinele"],
    ),
  ],
  soru: "İkinci ekleme kabul edilir mi? (evet / hayır)",
  cevap: (p) => (iliskiOk(p) ? "evet" : "hayır"),
  neden: (p) =>
    iliskiOk(p)
      ? "Bu ilişkide soldaki bir kayıt sağda birden çok eşe bağlanabilir."
      : p.i === "ayni"
        ? "Aynı ikili ikinci kez yazılamaz; anahtar bunu engeller."
        : "Bire bir ilişkide her kaydın yalnız bir eşi olur; UNIQUE bunu sağlar.",
  gorev: [
    [
      "Bir bölüme ikinci öğrenciyi ekle.",
      "Bire çok ilişkide farklı bir öğrenci seç.",
      (p) => p.t === "1-N" && p.i === "farkli",
    ],
    [
      "Bağlantı tablosunun aynı kaydı iki kez almadığını gör.",
      "Çoka çok ilişkide ikiliyi yinele.",
      (p) => p.t === "N-N" && p.i === "ayni",
    ],
  ],
  kod: (p) => {
    const o = il(p);
    return [
      o.ddl,
      ...(p.i === "ayni" ? o.ayni : o.farkli).map(([a, b]) => o.ekle(a, b)),
    ];
  },
  anlat(p, ek) {
    const o = il(p);
    const [[a, b], [c, d]] = (p.i === "ayni" ? o.ayni : o.farkli) as [
      [number, number],
      [number, number],
    ];
    const id = (x: string) =>
      x === "Ogrenci" ? "OgrenciNo" : x === "Kart" ? "KartNo" : `${x}Id`;
    const nn = p.t === "N-N";
    const sema: Parca = {
      t: "sema",
      ad: o.ad,
      l: nn
        ? [
            { ad: "Ogrenci", s: [{ ad: "OgrenciNo", a: "PK" }, { ad: "Ad" }] },
            {
              ad: "Kayit",
              s: [
                { ad: "OgrenciNo", a: "FK" },
                { ad: "DersId", a: "FK" },
              ],
              e: true,
            },
            { ad: "Ders", s: [{ ad: "DersId", a: "PK" }, { ad: "Ad" }] },
          ]
        : [
            { ad: o.sol, s: [{ ad: id(o.sol), a: "PK" }, { ad: "Ad" }] },
            {
              ad: o.sag,
              s: [
                { ad: id(o.sag), a: "PK" },
                { ad: id(o.sol), a: "FK" },
              ],
              e: true,
            },
          ],
      b: nn
        ? ["Kayit.OgrenciNo → Ogrenci.OgrenciNo", "Kayit.DersId → Ders.DersId"]
        : [`${o.sag}.${id(o.sol)} → ${o.sol}.${id(o.sol)}`],
    };
    const s = [id(o.sol), id(o.sag)];
    ek(
      0,
      `${o.n} (Örneği kısa tutmak için FOREIGN KEY satırları yazılmadı; şemada görünüyor.)`,
      [sema],
    );
    ek(1, `İlk kayıt: ${o.sol} **${a}** ile ${o.sag} **${b}** bağlandı.`, [
      sema,
      T(tablo(o.fk, s, [[a, b]], ["gecti"])),
    ]);
    const ok = iliskiOk(p);
    ek(
      2,
      ok
        ? `${o.sol} ${c}, ikinci bir eşe bağlandı: **${d}**. Kural bozulmadı.`
        : p.i === "ayni"
          ? "Aynı ikili yeniden geldi. **Anahtar** yinelenmeyi engeller, ekleme hata verir."
          : `${o.sol} ${c} zaten bir eşe bağlı. **UNIQUE** kuralı ikinci bağı engeller.`,
      [
        T(
          tablo(
            o.fk,
            s,
            [
              [a, b],
              [c, d],
            ],
            [null, ok ? "gecti" : "elendi"],
          ),
        ),
      ],
    );
    const son: Satir[] = ok
      ? [
          [a, b],
          [c, d],
        ]
      : [[a, b]];
    ek(
      [1, 2],
      "Türü bulmak için iki yönde de sor: **“Birinin kaç eşi olabilir?”** İki yanıt da “çok” ise bağlantı tablosu gerekir.",
      [sema, T(tablo(o.fk, s, son))],
    );
    return { sonuc: son };
  },
});

export const SQL_EK3 = {
  veritabani,
  hucre,
  turler,
  nulltest,
  lehce,
  hesap,
  sayifonk,
  cokbirles,
  cikan,
  tablokur,
  tablodegis,
  iliski,
};
