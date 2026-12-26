/**
 * SQL etkileşimli konuları, beşinci bölüm (0.9.4): işlemler, T-SQL programlama, plan ve hata yönetimi.
 * SQL Server’a özgü davranışlar küçük modellerle anlatılır; burada SQL Server çalışmaz.
 */
import { Urun } from "../tsql/veri.ts";
import { konuYap, onay, sec, tam, yollar } from "./konuYap.ts";
import type { Hucre, Parca, SatirIsareti } from "./parca.ts";
import { al, kutu, NOT, type Satir, T, tablo } from "./sql-ek.ts";
import { no, yuv } from "./sql-ek3.ts";
import { type Degerler, sayi as S } from "./tip.ts";

const cikti = (l: string[]): Parca => ({ t: "cikti", v: l.join("\n") });
const isaret = (l: Satir[], f: (r: Satir) => boolean): SatirIsareti[] =>
  l.map((r) => (f(r) ? "gecti" : "elendi"));

/* ---------- T11 ---------- */
export const DUZEY: Record<string, { n: string; bekler: string }> = {
  "READ UNCOMMITTED": { n: "Onaylanmamış değişikliği de okur.", bekler: "" },
  "READ COMMITTED": {
    n: "Yalnız onaylanmış veriyi okur. (Sunucunun varsayılan ayarıyla; satır sürümleme açık değilken.)",
    bekler: "",
  },
  "REPEATABLE READ": {
    n: "Okuduğu satırı işlem bitene kadar başkasına değiştirtmez.",
    bekler: "B",
  },
  SERIALIZABLE: {
    n: "Okuduğu satırı ve koşula uyacak yeni satırları işlem bitene kadar korur.",
    bekler: "B",
  },
  SNAPSHOT: {
    n: "İşlemin başındaki sürümü okur; kimseyi bekletmez.",
    bekler: "",
  },
};
/** A’nın ikinci okumada gördüğü değer ve kimin beklediği. */
export const yalitSonuc = (p: Degerler) => {
  const d = String(p.d);
  const onayli = p.b === "commit";
  if (d === "READ UNCOMMITTED")
    return { deger: 50, bekleyen: "", kirli: !onayli };
  if (d === "READ COMMITTED")
    return {
      deger: onayli ? 50 : 100,
      bekleyen: onayli ? "" : "A",
      kirli: false,
    };
  if (d === "SNAPSHOT") return { deger: 100, bekleyen: "", kirli: false };
  return { deger: 100, bekleyen: "B", kirli: false };
};
const yalitim = konuYap({
  ad: "İki oturum, aynı satır",
  not: NOT,
  girdiler: [
    sec(
      "d",
      "A’nın yalıtım düzeyi",
      "READ COMMITTED",
      ...Object.keys(DUZEY).map((x): [string, string] => [x, x]),
    ),
    sec(
      "b",
      "B’nin değişikliği",
      "commit",
      ["commit", "Hemen onaylandı (COMMIT)"],
      ["rollback", "Açık kaldı, sonra geri alındı"],
    ),
  ],
  soru: "A ikinci okumada hangi stok değerini görür?",
  cevap: (p) => yalitSonuc(p).deger,
  neden: (p) => (DUZEY[String(p.d)] as { n: string }).n,
  gorev: [
    [
      "A, sonradan geri alınacak bir değeri okusun (kirli okuma).",
      "Onaylanmamış veriyi okuyan düzeyi seç; B geri alsın.",
      (p) => yalitSonuc(p).kirli,
    ],
    [
      "A iki okumada aynı değeri görsün ve kimse beklemesin.",
      "Satır kilitlemek yerine eski sürümü okuyan düzey.",
      (p) => p.d === "SNAPSHOT",
    ],
  ],
  kod: (p) => [
    `SET TRANSACTION ISOLATION LEVEL ${p.d};`,
    "BEGIN TRANSACTION;  -- A",
    "SELECT Stok FROM Urun WHERE UrunId = 1;  -- A, birinci okuma",
    "UPDATE Urun SET Stok = 50 WHERE UrunId = 1;  -- B, başka oturum",
    "SELECT Stok FROM Urun WHERE UrunId = 1;  -- A, ikinci okuma",
    "COMMIT;  -- A",
  ],
  anlat(p, ek) {
    const { deger, bekleyen, kirli } = yalitSonuc(p);
    const onayli = p.b === "commit";
    const k = (a: Hucre, b: string, sat: Hucre, bek = "") => [
      kutu(
        {
          ad: "A’nın gördüğü",
          v: a,
          rol: a === null ? null : "hedef",
          alt: bek === "A" ? "bekliyor" : undefined,
        },
        { ad: "Tablodaki stok", v: sat, rol: "kaynak" },
        { ad: "B oturumu", v: b, alt: bek === "B" ? "bekliyor" : undefined },
      ),
    ];
    ek(
      [0, 1],
      `**${p.d}**: ${(DUZEY[String(p.d)] as { n: string }).n}`,
      k(null, "başlamadı", 100),
    );
    ek(2, "A stoku okur: **100**.", k(100, "başlamadı", 100));
    ek(
      3,
      bekleyen === "B"
        ? "B stoku değiştirmek ister ama A’nın okuma kilidi durur. **B bekler**; tablo değişmez."
        : `B stoku **50** yapar${onayli ? " ve hemen onaylar." : ", ama henüz **onaylamaz**."}${p.d === "SNAPSHOT" ? " Eski değer 100, sürüm deposunda saklanır." : ""}`,
      k(
        100,
        bekleyen === "B" ? "kilit bekler" : onayli ? "onayladı" : "açık işlem",
        bekleyen === "B" ? 100 : 50,
        bekleyen === "B" ? "B" : "",
      ),
    );
    if (bekleyen === "A")
      ek(
        4,
        "A yalnız onaylı veriyi okuyabilir. B’nin işlemi açık olduğu için **A bekler**.",
        k(null, "açık işlem", 50, "A"),
      );
    ek(
      4,
      kirli
        ? "A **50** okur. Bu değer onaylanmadı: B birazdan geri alacak. A, hiç geçerli olmamış bir değerle iş yapar (**kirli okuma**)."
        : deger === 50
          ? "A bu kez **50** okur. Aynı işlem içinde iki okuma farklı sonuç verdi (**yinelenemeyen okuma**)."
          : bekleyen === "A"
            ? "B değişikliği geri aldı. A beklemeyi bitirir ve **100** okur."
            : p.d === "SNAPSHOT"
              ? "A, işlem başındaki sürümü okur: yine **100**. B beklemedi."
              : "Satır korunduğu için A yine **100** okur.",
      k(
        deger,
        bekleyen === "B"
          ? "kilit bekler"
          : onayli
            ? "onayladı"
            : kirli
              ? "açık işlem"
              : p.d === "SNAPSHOT"
                ? "açık işlem"
                : "geri aldı",
        bekleyen === "B" ? 100 : bekleyen === "A" ? 100 : 50,
        bekleyen === "B" ? "B" : "",
      ),
    );
    const sonStok = onayli ? 50 : 100;
    ek(
      5,
      `A bitti.${bekleyen === "B" ? " Kilit kalktı, B devam etti." : ""} Tablodaki son değer: **${sonStok}**. Düzey yükseldikçe tutarlılık artar; karşılığında bekleme ya da sürüm saklama maliyeti gelir.`,
      k(deger, onayli ? "onayladı" : "geri aldı", sonStok),
    );
    return {
      kayit: {
        deger,
        beklemeA: bekleyen === "A" ? 1 : 0,
        beklemeB: bekleyen === "B" ? 1 : 0,
        sonStok,
      },
    };
  },
});

/* ---------- T12 ---------- */
export const ifCikti = (p: Degerler) => {
  const s = S(p, "s");
  const l: string[] = [];
  if (s === 0) l.push("Stok bitti");
  if (s === 0 || !p.b) l.push("Sipariş ver");
  l.push(`Stok: ${s}`);
  return l;
};
const degisken = konuYap({
  ad: "IF neyi kapsar?",
  not: NOT,
  girdiler: [tam("s", "@stok", 5, 0, 20), onay("b", "BEGIN … END yaz", false)],
  soru: "Ekrana kaç satır yazılır?",
  cevap: (p) => ifCikti(p).length,
  neden: (p) =>
    p.b
      ? "BEGIN … END arasındaki iki komut koşula bağlıdır."
      : "BEGIN … END yoksa IF yalnız hemen ardındaki tek komutu kapsar.",
  gorev: [
    [
      "Stok 0’dan büyükken yalnız stok bilgisi yazılsın.",
      "İki komutu koşula birlikte bağla.",
      (p) => p.b === true && S(p, "s") > 0,
    ],
    ["Üç satırın üçü de yazılsın.", "Koşulu doğru yap.", (p) => p.s === 0],
  ],
  kod: (p) => [
    `DECLARE @stok int = ${p.s};`,
    "IF @stok = 0",
    ...(p.b
      ? ["BEGIN", "  PRINT N'Stok bitti';", "  PRINT N'Sipariş ver';", "END;"]
      : ["  PRINT N'Stok bitti';", "  PRINT N'Sipariş ver';"]),
    "PRINT CONCAT(N'Stok: ', @stok);",
  ],
  anlat(p, ek, kod) {
    const s = S(p, "s");
    const o = s === 0;
    const l: string[] = [];
    const g = (r = false): Parca[] => [
      kutu({ ad: "@stok", v: s, rol: r ? "kaynak" : null }),
      cikti(l.length ? l : ["(henüz çıktı yok)"]),
    ];
    ek(0, `Değişken **@** ile başlar, türü yazılır. Değeri **${s}**.`, g(true));
    ek(1, `Koşul: ${s} = 0 → **${o ? "doğru" : "yanlış"}**.`, [
      ...g(),
      yollar("Koşul", [
        ["@stok = 0", o ? "gecti" : "elendi", o ? "doğru" : "yanlış"],
      ]),
    ]);
    if (o) l.push("Stok bitti");
    ek(
      no(kod, "bitti"),
      o
        ? "Koşul doğru, ilk PRINT çalışır."
        : `Koşul yanlış, ${p.b ? "BEGIN … END arasının **tamamı** atlanır." : "yalnız **bu satır** atlanır."}`,
      g(),
    );
    if (o || !p.b) l.push("Sipariş ver");
    ek(
      no(kod, "ver"),
      p.b
        ? o
          ? "Blok sürüyor, ikinci PRINT de çalışır."
          : "Bu satır da blokta olduğu için atlandı."
        : o
          ? "Bu satır IF’e bağlı **değil**; koşul doğru olduğu için fark göze çarpmaz."
          : "Satır içeri kaydırılmış ama IF’e bağlı **değil**, yine çalışır. Stok varken “Sipariş ver” yazılması mantık hatasıdır.",
      g(),
    );
    l.push(`Stok: ${s}`);
    ek(
      no(kod, "CONCAT"),
      "Son satır her durumda çalışır. CONCAT sayıyı metne kendisi çevirir.",
      g(),
    );
    return { cikti: l.join("\n") };
  },
});

export const whileToplam = (p: Degerler) => {
  const l: [number, number][] = [];
  let t = 0;
  for (let i = 1; i <= S(p, "n"); i += S(p, "a")) {
    if (p.b && t + i > 20) break;
    t += i;
    l.push([i, t]);
  }
  return { l, t };
};
const whileK = konuYap({
  ad: "WHILE: koşul doğru oldukça",
  not: NOT,
  girdiler: [
    tam("n", "@n", 5, 0, 10),
    tam("a", "Artış", 1, 1, 4),
    onay("b", "20’yi aşacaksa BREAK ile çık", false),
  ],
  soru: "Döngüden sonra @toplam kaçtır?",
  cevap: (p) => whileToplam(p).t,
  neden:
    "Koşul her turun başında denetlenir. Toplama @i eklenir, sonra @i artar.",
  gorev: [
    [
      "Döngü gövdesi hiç çalışmasın.",
      "Koşul daha ilk denetimde yanlış olmalı.",
      (p) => p.n === 0,
    ],
    [
      "BREAK gerçekten çalışsın.",
      "Toplamı 20’yi aşacak kadar tur gerekir.",
      (p) =>
        p.b === true && whileToplam(p).t !== whileToplam({ ...p, b: false }).t,
    ],
  ],
  kod: (p) => [
    `DECLARE @i int = 1, @n int = ${p.n}, @toplam int = 0;`,
    "WHILE @i <= @n",
    "BEGIN",
    ...(p.b ? ["  IF @toplam + @i > 20 BREAK;"] : []),
    "  SET @toplam = @toplam + @i;",
    `  SET @i = @i + ${p.a};`,
    "END;",
    "SELECT @toplam AS Toplam;",
  ],
  anlat(p, ek, kod) {
    const { l, t } = whileToplam(p);
    const n = S(p, "n");
    const a = S(p, "a");
    const g = (i: number, x: number, r = false): Parca =>
      kutu(
        { ad: "@i", v: i },
        { ad: "@n", v: n },
        { ad: "@toplam", v: x, rol: r ? "hedef" : null },
      );
    ek(
      0,
      "Sayaç 1, toplam 0 ile başlar. Başlangıç değeri verilmeyen değişken **NULL** olurdu ve toplam hep NULL kalırdı.",
      [g(1, 0)],
    );
    l.forEach(([i, x]) => {
      ek(
        [1, no(kod, "SET @toplam")],
        `${i} ≤ ${n} doğru. Toplam: ${x - i} + ${i} = **${x}**.`,
        [g(i, x, true)],
      );
    });
    const sonI = l.length ? (l.at(-1)?.[0] ?? 0) + a : 1;
    const kirildi = sonI <= n;
    ek(
      kirildi ? no(kod, "BREAK") : 1,
      kirildi
        ? `${t} + ${sonI} = ${t + sonI}, 20’yi aşar. **BREAK** döngüyü hemen bitirir.`
        : `${sonI} ≤ ${n} **yanlış**. Döngü biter.`,
      [g(sonI, t)],
    );
    ek(
      no(kod, "SELECT"),
      `Sonuç **${t}**. Tablodaki satırları toplamak için döngü kurma; **SUM** aynı işi tek komutla ve çok daha hızlı yapar.`,
      [T(tablo("Sonuç", ["Toplam"], [[t]], ["gecti"]))],
    );
    return { sonuc: [[t]] };
  },
});

export const geciciSonuc = (p: Degerler): number | "hata" => {
  if (p.d === "ayni") return 3;
  if (p.d === "go") return p.t === "#" ? 3 : "hata";
  if (p.d === "baska") return "hata";
  return p.t === "#" ? 0 : 3;
};
const gecici = konuYap({
  ad: "Ara sonuç nerede, ne kadar yaşar?",
  not: NOT,
  girdiler: [
    sec(
      "t",
      "Saklama biçimi",
      "@",
      ["#", "Geçici tablo (#)"],
      ["@", "Tablo değişkeni (@)"],
    ),
    sec(
      "d",
      "Okuma anı",
      "go",
      ["ayni", "Aynı toplu işte"],
      ["go", "GO satırından sonra"],
      ["baska", "Başka bir oturumda"],
      ["geri", "ROLLBACK sonrasında"],
    ),
  ],
  soru: "Son sorgu kaç satır sayar? Çalışmıyorsa “hata” yaz.",
  cevap: (p) => geciciSonuc(p),
  neden: (p) =>
    p.t === "#"
      ? "Geçici tablo, onu açan oturum boyunca yaşar ve işlemlere katılır."
      : "Tablo değişkeni yalnız kendi toplu işinde yaşar; ROLLBACK içindeki satırları geri almaz.",
  gorev: [
    [
      "GO satırından sonra da okunabilen biçimi bul.",
      "Oturum boyunca yaşayan biçim.",
      (p) => p.t === "#" && p.d === "go",
    ],
    [
      "ROLLBACK’ten sonra bile satırları duran biçimi bul.",
      "İşlemlere katılmayan biçim.",
      (p) => p.t === "@" && p.d === "geri",
    ],
  ],
  kod: (p) => {
    const ad = `${p.t}Ucuz`;
    const kur =
      p.t === "#"
        ? "CREATE TABLE #Ucuz (UrunId int, Fiyat decimal(10,2));"
        : "DECLARE @Ucuz TABLE (UrunId int, Fiyat decimal(10,2));";
    const ekle = `INSERT INTO ${ad} SELECT UrunId, Fiyat FROM Urun WHERE Fiyat < 25;`;
    const say = `SELECT COUNT(*) AS Satir FROM ${ad};`;
    if (p.d === "geri")
      return [kur, "BEGIN TRANSACTION;", ekle, "ROLLBACK;", say];
    return [
      kur,
      ekle,
      ...(p.d === "go"
        ? ["GO"]
        : p.d === "baska"
          ? ["-- Başka bir pencere, yeni bağlantı:"]
          : []),
      say,
    ];
  },
  anlat(p, ek, kod) {
    const g = p.t === "#";
    const ad = `${p.t}Ucuz`;
    const veri = al(Urun, "UrunId", "Fiyat").filter((r) => Number(r[1]) < 25);
    const s = ["UrunId", "Fiyat"];
    const r = geciciSonuc(p);
    ek(
      0,
      g
        ? "**#** ile başlayan tablo, bu **oturuma** özel bir tablodur. tempdb içinde tutulur."
        : "**@** ile başlayan, tablo türünde bir **değişkendir**. O da tempdb’yi kullanabilir; “yalnız bellekte” değildir.",
      [T(tablo(ad, s, [], [], "Boş"))],
    );
    ek(
      no(kod, "INSERT"),
      "Fiyatı 25’in altındaki üç ürün ara sonuca yazılır.",
      [
        T(
          tablo(
            ad,
            s,
            veri,
            veri.map(() => "gecti"),
          ),
        ),
      ],
    );
    if (p.d === "geri")
      ek(
        no(kod, "ROLLBACK"),
        g
          ? "ROLLBACK, geçici tabloya yapılan eklemeyi de **geri alır**."
          : "ROLLBACK tablo değişkenine **dokunmaz**. Bu özellik, geri almadan önce hata kaydı tutmak için işe yarar.",
        [T(tablo(ad, s, g ? [] : veri, [], "Boş"))],
      );
    if (p.d === "go")
      ek(
        no(kod, "GO"),
        g
          ? "**GO** toplu işi bitirir ama oturum sürer. Geçici tablo yerinde."
          : "**GO** toplu işi bitirir. Değişkenin ömrü de burada **biter**.",
        [g ? T(tablo(ad, s, veri)) : kutu({ ad, v: null, alt: "artık yok" })],
      );
    if (p.d === "baska")
      ek(
        no(kod, "-- Başka"),
        "Yeni bağlantı **ayrı bir oturumdur**. Öteki oturumun geçici nesnelerini göremez.",
        [kutu({ ad, v: null, alt: "bu oturumda yok" })],
      );
    ek(
      kod.length - 1,
      r === "hata"
        ? g
          ? "Sorgu **hata** verir: bu oturumda #Ucuz adında bir nesne yok."
          : "Sorgu **hata** verir: @Ucuz bu toplu işte tanımlanmadı."
        : `Sayım sonucu **${r}**.`,
      [
        r === "hata"
          ? cikti([`Hata: ${ad} bulunamadı`])
          : T(tablo("Sonuç", ["Satir"], [[r]], ["gecti"])),
      ],
    );
    return { kayit: { satir: r === "hata" ? null : r } };
  },
});

const GV = al(Urun, "UrunId", "Ad", "Stok");
const gvSonra = (p: Degerler): Satir[] =>
  GV.map((r) => (r[0] === p.u ? [r[0] ?? null, r[1] ?? null, S(p, "s")] : r));
const gorunum = konuYap({
  ad: "Görünüm verinin kopyası değildir",
  not: NOT,
  girdiler: [
    tam("u", "Stoku değişen ürün no", 2, 1, 8),
    tam("s", "Yeni stok", 0, 0, 99),
  ],
  soru: "Görünüm son sorguda kaç satır verir?",
  cevap: (p) => gvSonra(p).filter((r) => Number(r[2]) > 0).length,
  neden:
    "Görünüm her okunduğunda sorgusu yeniden çalışır; tablodaki son değerleri gösterir.",
  gorev: [
    [
      "Stoku biten Maden suyu listeye girsin.",
      "2 numaralı ürüne stok ver.",
      (p) => p.u === 2 && S(p, "s") > 0,
    ],
    [
      "Stokta olan bir ürün listeden çıksın.",
      "Stoku 0 yap.",
      (p) => p.s === 0 && Number(GV.find((r) => r[0] === p.u)?.[2]) > 0,
    ],
  ],
  kod: (p) => [
    "CREATE VIEW dbo.StoktaOlan AS",
    "SELECT UrunId, Ad, Stok FROM dbo.Urun WHERE Stok > 0;",
    "GO",
    `UPDATE dbo.Urun SET Stok = ${p.s} WHERE UrunId = ${p.u};`,
    "SELECT UrunId, Ad, Stok FROM dbo.StoktaOlan;",
  ],
  anlat(p, ek) {
    const s = ["UrunId", "Ad", "Stok"];
    const var1 = GV.filter((r) => Number(r[2]) > 0);
    const y = gvSonra(p);
    const son = y.filter((r) => Number(r[2]) > 0);
    ek(
      [0, 1],
      "CREATE VIEW yalnız **sorguyu bir adla saklar**. Satırlar kopyalanmaz.",
      [
        T(
          tablo(
            "Urun",
            s,
            GV,
            isaret(GV, (r) => Number(r[2]) > 0),
          ),
        ),
      ],
    );
    ek(1, `Görünüm şu an okunsa ${var1.length} satır verirdi.`, [
      T(tablo("StoktaOlan", s, var1)),
    ]);
    ek(
      3,
      `Tabloda **${p.u}** numaralı ürünün stoku **${p.s}** oldu. Görünüme hiç dokunulmadı.`,
      [
        T(
          tablo(
            "Urun",
            s,
            y,
            y.map((r) => (r[0] === p.u ? "etkin" : null)),
          ),
        ),
      ],
    );
    ek(
      4,
      `Görünüm okunduğunda sorgusu **yeniden** çalışır: ${son.length} satır.`,
      [
        T(
          tablo(
            "Urun",
            s,
            y,
            isaret(y, (r) => Number(r[2]) > 0),
          ),
          tablo("StoktaOlan", s, son),
        ),
      ],
    );
    ek(
      4,
      "Görünüm sorguyu kendiliğinden hızlandırmaz. Yararı, aynı sorguyu tek yerde tutmak ve kullanıcıya yalnız gereken sütunları göstermektir.",
      [
        T(
          tablo(
            "StoktaOlan",
            s,
            son,
            son.map((r) => (r[0] === p.u ? "gecti" : null)),
          ),
        ),
      ],
    );
    return { sonuc: son };
  },
});

const YV = al(Urun, "Ad", "Fiyat", "KategoriId");
const yrUy = (p: Degerler) => (r: Satir) =>
  Number(r[1]) <= S(p, "e") && (p.k === 0 || r[2] === p.k);
const yordam = konuYap({
  ad: "Yordamı parametreyle çağır",
  not: NOT,
  girdiler: [
    tam("e", "@enCok", 40, 1, 70),
    tam("k", "@kategori (0: hiç yazma)", 0, 0, 4),
  ],
  soru: "Yordam kaç satır döndürür?",
  cevap: (p) => YV.filter(yrUy(p)).length,
  neden: (p) =>
    p.k === 0
      ? "@kategori verilmedi, varsayılanı NULL oldu; kategori koşulu herkes için doğru sayıldı."
      : "Satır hem fiyat hem kategori koşulunu sağlamalıdır.",
  gorev: [
    [
      "Yalnız 40 liraya kadar olan içecekleri getir.",
      "İçecek kategorisi 1 numaradır; fiyat sınırı 40 kalsın.",
      (p) => p.e === 40 && p.k === 1,
    ],
    [
      "Hiç satır dönmesin.",
      "Ürünü olmayan bir kategori var.",
      (p) => YV.filter(yrUy(p)).length === 0,
    ],
  ],
  kod: (p) => [
    "CREATE PROCEDURE dbo.UrunAra",
    "  @enCok decimal(10,2),",
    "  @kategori int = NULL",
    "AS",
    "SELECT Ad, Fiyat, KategoriId FROM dbo.Urun",
    "WHERE Fiyat <= @enCok",
    "  AND (@kategori IS NULL OR KategoriId = @kategori);",
    "GO",
    `EXEC dbo.UrunAra @enCok = ${p.e}${p.k === 0 ? "" : `, @kategori = ${p.k}`};`,
  ],
  anlat(p, ek) {
    const s = ["Ad", "Fiyat", "KategoriId"];
    const k0 = p.k === 0;
    const par = kutu(
      { ad: "@enCok", v: S(p, "e"), rol: "kaynak" },
      {
        ad: "@kategori",
        v: k0 ? "NULL" : S(p, "k"),
        rol: "kaynak",
        alt: k0 ? "varsayılan" : "çağrıdan geldi",
      },
    );
    const f = (r: Satir) => Number(r[1]) <= S(p, "e");
    const son = YV.filter(yrUy(p));
    ek(
      [0, 1, 2],
      "Yordam sunucuda **saklanır**; bu satırlar henüz ürün listelemez. **= NULL**, parametrenin yazılmasını zorunlu olmaktan çıkarır.",
      [
        kutu(
          { ad: "@enCok", v: null, alt: "zorunlu" },
          { ad: "@kategori", v: null, alt: "isteğe bağlı" },
        ),
      ],
    );
    ek(
      8,
      `**EXEC** yordamı çağırır. Değerler parametrelere yazılır.${k0 ? " @kategori yazılmadı, **NULL** oldu." : ""}`,
      [par],
    );
    ek(5, `Önce fiyat koşulu: ${YV.filter(f).length} ürün geçer.`, [
      par,
      T(tablo("Urun", s, YV, isaret(YV, f))),
    ]);
    ek(
      6,
      k0
        ? "@kategori NULL olduğu için ayraç içi **her satırda doğru**; kategoriye göre eleme yapılmaz."
        : `Kategori koşulu: yalnız **${p.k}** numaralı kategori kalır. Kategorisi NULL olan ürün geçmez.`,
      [par, T(tablo("Urun", s, YV, isaret(YV, yrUy(p))))],
    );
    ek(
      4,
      `Sonuç **${son.length}** satır. Aynı yordam, sorgu metni değişmeden başka değerlerle yeniden çağrılabilir.`,
      [T(tablo("Sonuç", s, son, [], "Hiç satır dönmedi"))],
    );
    return { sonuc: son };
  },
});

export const kdvli = (f: number, o: number) => yuv((f * (100 + o)) / 100);
const FV = (p: Degerler) =>
  al(Urun, "Ad", "Fiyat", "KategoriId").filter((r) => r[2] === S(p, "k"));
const fonksiyon = konuYap({
  ad: "Kendi fonksiyonunu SELECT içinde kullan",
  not: NOT,
  girdiler: [
    tam("o", "KDV oranı (%)", 10, 0, 20),
    tam("k", "KategoriId", 1, 1, 3),
  ],
  soru: "Fonksiyon kaç kez çağrılır?",
  cevap: (p) => FV(p).length,
  neden:
    "Skaler fonksiyon tek değer döndürür ve sonuçtaki her satır için hesaplanır. (Yeni sürümler bazı fonksiyonları sorgunun içine açabilir.)",
  gorev: [
    [
      "Fonksiyon sonucu fiyatla aynı olsun.",
      "Hangi oran hiçbir şey eklemez?",
      (p) => p.o === 0,
    ],
    [
      "Pirincin KDV’li fiyatı 77.88 olsun.",
      "Temel gıda kategorisi 2’dir. 64.9’a 12.98 eklenmeli.",
      (p) => p.k === 2 && kdvli(64.9, S(p, "o")) === 77.88,
    ],
  ],
  kod: (p) => [
    "CREATE FUNCTION dbo.Kdvli (@fiyat decimal(10,2), @oran int)",
    "RETURNS decimal(10,2)",
    "AS",
    "BEGIN",
    "  RETURN @fiyat * (100 + @oran) / 100;",
    "END;",
    "GO",
    `SELECT Ad, Fiyat, dbo.Kdvli(Fiyat, ${p.o}) AS Kdvli`,
    `FROM dbo.Urun WHERE KategoriId = ${p.k};`,
  ],
  anlat(p, ek) {
    const o = S(p, "o");
    const v = FV(p);
    const cik: Satir[] = [];
    const s = ["Ad", "Fiyat", "Kdvli"];
    ek(
      [0, 1],
      "Fonksiyon iki değer alır ve **RETURNS** satırında yazan türde **tek değer** döndürür.",
      [
        kutu(
          { ad: "@fiyat", v: null },
          { ad: "@oran", v: null },
          { ad: "dönen", v: null },
        ),
      ],
    );
    ek(
      8,
      `Sorgu ${v.length} ürün bulur. Fonksiyon adının önüne şema adı (**dbo.**) yazılır.`,
      [
        T(
          tablo(
            "Urun",
            ["Ad", "Fiyat"],
            v.map((r) => r.slice(0, 2)),
          ),
        ),
      ],
    );
    for (const r of v) {
      const f = Number(r[1]);
      const y = kdvli(f, o);
      cik.push([r[0] ?? null, f, y]);
      ek(
        [4, 7],
        `**${r[0]}**: ${f} × ${100 + o} / 100 = **${y}**. Sonuç iki basamağa yuvarlanır.`,
        [
          kutu(
            { ad: "@fiyat", v: f, rol: "kaynak" },
            { ad: "@oran", v: o, rol: "kaynak" },
            { ad: "dönen", v: y, rol: "hedef" },
          ),
          T(tablo("Sonuç", s, cik)),
        ],
      );
    }
    ek(
      7,
      "Oran hesabı tek yerde durur; kural değişirse yalnız fonksiyon değişir. Çok büyük tablolarda satır başına çağrının süresini ölç.",
      [T(tablo("Sonuç", s, cik))],
    );
    return { sonuc: cik };
  },
});

const TV = (p: Degerler) =>
  al(Urun, "UrunId", "Fiyat", "KategoriId").filter((r) => r[2] === S(p, "k"));
export const tetikKayit = (p: Degerler): number =>
  p.a === 0 ? 0 : p.y === "tek" ? 1 : TV(p).length;
const tetik = konuYap({
  ad: "Tetikleyici komut başına bir kez çalışır",
  not: NOT,
  girdiler: [
    tam("k", "Güncellenen kategori", 1, 1, 3),
    tam("a", "Fiyata eklenen", 5, 0, 20),
    sec(
      "y",
      "Tetikleyicinin yazımı",
      "tek",
      ["tek", "Tek değişkenle"],
      ["kume", "inserted ve deleted birleştirilerek"],
    ),
  ],
  soru: "FiyatGecmisi tablosuna kaç satır yazılır?",
  cevap: (p) => tetikKayit(p),
  neden: (p) =>
    p.a === 0
      ? "Tetikleyici çalıştı ama eski ve yeni fiyat aynı olduğu için kayıt yazmadı."
      : p.y === "tek"
        ? "Bir UPDATE komutu tetikleyiciyi bir kez çalıştırır. Tek değişken yalnız bir satırın değerini tutabilir."
        : "inserted ve deleted, değişen bütün satırları içerir; hepsi kaydedilir.",
  gorev: [
    [
      "İçecek kategorisindeki üç değişikliğin üçü de kaydedilsin.",
      "Değişken yerine tabloların birleşimini kullan.",
      (p) => p.k === 1 && tetikKayit(p) === 3,
    ],
    [
      "Güncelleme yapılsın ama geçmişe hiçbir kayıt düşmesin.",
      "Fiyat gerçekten değişmiş olmamalı.",
      (p) => p.a === 0,
    ],
  ],
  kod: (p) => [
    "CREATE TRIGGER dbo.FiyatIzle ON dbo.Urun AFTER UPDATE AS",
    "BEGIN",
    "  SET NOCOUNT ON;",
    ...(p.y === "tek"
      ? [
          "  DECLARE @id int, @eski decimal(10,2), @yeni decimal(10,2);",
          "  SELECT @id = i.UrunId, @eski = d.Fiyat, @yeni = i.Fiyat",
          "  FROM inserted AS i JOIN deleted AS d ON d.UrunId = i.UrunId;",
          "  IF @eski <> @yeni",
          "    INSERT INTO dbo.FiyatGecmisi VALUES (@id, @eski, @yeni);",
        ]
      : [
          "  INSERT INTO dbo.FiyatGecmisi (UrunId, Eski, Yeni)",
          "  SELECT i.UrunId, d.Fiyat, i.Fiyat",
          "  FROM inserted AS i JOIN deleted AS d ON d.UrunId = i.UrunId",
          "  WHERE d.Fiyat <> i.Fiyat;",
        ]),
    "END;",
    "GO",
    `UPDATE dbo.Urun SET Fiyat = Fiyat + ${p.a} WHERE KategoriId = ${p.k};`,
  ],
  anlat(p, ek, kod) {
    const v = TV(p);
    const a = S(p, "a");
    const s = ["UrunId", "Fiyat"];
    const d = v.map((r) => r.slice(0, 2));
    const i = d.map((r): Satir => [r[0] ?? null, yuv(Number(r[1]) + a)]);
    const tum = d.map(
      (r, j): Satir => [r[0] ?? null, r[1] ?? null, i[j]?.[1] ?? null],
    );
    const n = tetikKayit(p);
    const iki = T(
      tablo("deleted (eski)", s, d),
      tablo("inserted (yeni)", s, i),
    );
    ek(
      kod.length - 1,
      `Tek bir UPDATE **${v.length}** satırı değiştirir. Tetikleyici satır başına değil, **komut başına bir kez** çalışır.`,
      [
        T(
          tablo(
            "Urun",
            s,
            i,
            i.map(() => "etkin"),
          ),
        ),
      ],
    );
    ek(
      no(kod, "FROM inserted"),
      "Tetikleyicinin içinde iki özel tablo vardır: **deleted** eski, **inserted** yeni değerleri taşır.",
      [iki],
    );
    if (p.y === "tek") {
      ek(
        no(kod, "SELECT @id"),
        "Değişken tek değer tutar. Satırlar sırayla yazılır, **yalnız sonuncusu kalır**. Hangi satırın sona kalacağı garanti değildir; burada bir örnek gösteriliyor.",
        [
          iki,
          kutu(
            { ad: "@id", v: tum.at(-1)?.[0] ?? null, rol: "hedef" },
            { ad: "@eski", v: tum.at(-1)?.[1] ?? null },
            { ad: "@yeni", v: tum.at(-1)?.[2] ?? null },
          ),
        ],
      );
    } else {
      ek(
        no(kod, "WHERE d.Fiyat"),
        a === 0
          ? "Eski ve yeni fiyat her satırda aynı; hiçbiri geçmez."
          : "Fiyatı gerçekten değişen **bütün** satırlar seçilir.",
        [
          T(
            tablo(
              "Birleşim",
              ["UrunId", "Eski", "Yeni"],
              tum,
              tum.map(() => (a ? "gecti" : "elendi")),
            ),
          ),
        ],
      );
    }
    const son = n === 0 ? [] : n === 1 && p.y === "tek" ? tum.slice(-1) : tum;
    ek(
      no(kod, "INSERT INTO"),
      n < v.length && a > 0
        ? `Geçmişe yalnız **${n}** kayıt düştü; ${v.length - n} değişiklik **sessizce kayboldu**. Tetikleyiciyi hep çok satırlı güncellemeyle dene.`
        : a === 0
          ? "Geçmişe kayıt yazılmadı. UPDATE yine de tetikleyiciyi çalıştırdı."
          : `Geçmişe **${n}** kayıt yazıldı.`,
      [
        T(
          tablo(
            "FiyatGecmisi",
            ["UrunId", "Eski", "Yeni"],
            son,
            son.map(() => "gecti"),
            "Kayıt yok",
          ),
        ),
      ],
    );
    return p.y === "tek"
      ? { kayit: { satir: n } }
      : { sonuc: son, kayit: { satir: n } };
  },
});

/* ---------- T13, T14 ---------- */
export const PLAN_SATIR = 1000;
export const PLAN_ESIK = 50;
export const planSonuc = (p: Degerler) => {
  const m = S(p, "m");
  if (p.d === "yok")
    return { yol: "tarama" as const, okunan: PLAN_SATIR, arama: 0 };
  if (p.d === "kapsar") return { yol: "arama" as const, okunan: m, arama: 0 };
  return m > PLAN_ESIK
    ? { yol: "tarama" as const, okunan: PLAN_SATIR, arama: 0 }
    : { yol: "arama" as const, okunan: m, arama: m };
};
const plan = konuYap({
  ad: "Planda okunan ve dönen satırlar",
  not: "Hazır anlatım: 1000 satırlık örnek tablo için sadeleştirilmiş bir modeldir. SQL Server burada çalışmaz; gerçek planı SSMS’te gör.",
  girdiler: [
    tam("m", "Müşterinin sipariş sayısı", 8, 1, 200),
    sec(
      "d",
      "MusteriId dizini",
      "yok",
      ["yok", "Yok"],
      ["dar", "Var, yalnız MusteriId"],
      ["kapsar", "Var, Tarih de içinde (INCLUDE)"],
    ),
  ],
  soru: "Tablodan ya da dizinden ilk adımda kaç satır okunur?",
  cevap: (p) => planSonuc(p).okunan,
  neden: (p) =>
    planSonuc(p).yol === "tarama"
      ? "Tarama (scan) bütün satırları okur, uymayanları sonra eler."
      : "Arama (seek) dizinde doğrudan ilgili satırlara gider.",
  gorev: [
    [
      "Fazladan arama (Key Lookup) olmadan yalnız gereken satırlar okunsun.",
      "Sorgunun istediği bütün sütunlar dizinde olmalı.",
      (p) => p.d === "kapsar",
    ],
    [
      "Dizin olduğu hâlde taramanın seçildiği durumu bul.",
      `Dar dizinle satır sayısını ${PLAN_ESIK}’nin üstüne çıkar.`,
      (p) => p.d === "dar" && planSonuc(p).yol === "tarama",
    ],
  ],
  kod: (p) => [
    ...(p.d === "yok"
      ? []
      : [
          `CREATE INDEX IX_Siparis_Musteri ON dbo.Siparis (MusteriId)${p.d === "kapsar" ? " INCLUDE (Tarih)" : ""};`,
        ]),
    "SELECT SiparisId, Tarih",
    "FROM dbo.Siparis",
    "WHERE MusteriId = 7;",
  ],
  anlat(p, ek, kod) {
    const m = S(p, "m");
    const r = planSonuc(p);
    const w = kod.length - 1;
    const o: [string, string][] =
      r.yol === "tarama"
        ? [["Clustered Index Scan", `${r.okunan} satır okundu`]]
        : [
            ["Index Seek", `${r.okunan} satır okundu`],
            ...(r.arama
              ? ([["Key Lookup", `${r.arama} kez çalıştı`]] as [
                  string,
                  string,
                ][])
              : []),
          ];
    const y = (n: number): Parca =>
      yollar(
        "Planın adımları",
        [...o, ["SELECT", `${m} satır döndü`] as [string, string]].map(
          ([a, b], i) => [
            a,
            i < n ? "gecti" : i === n ? "etkin" : null,
            i <= n ? b : undefined,
          ],
        ),
      );
    ek(
      w - 2,
      "Plan, **hangi yoldan** gidildiğini gösterir. Önce şunu sor: kaç satır okundu, kaç satır döndü?",
      [
        kutu(
          { ad: "tablodaki satır", v: PLAN_SATIR },
          { ad: "aranan müşterinin satırı", v: m },
        ),
      ],
    );
    ek(
      w,
      r.yol === "tarama"
        ? p.d === "yok"
          ? "MusteriId için dizin yok. **Tarama**: bütün satırlar okunur, uymayanlar elenir."
          : `Dizin var ama Tarih içinde değil. ${m} satır için tek tek asıl tabloya dönmek pahalı bulundu; iyileştirici **taramayı** seçti. (Modeldeki sınır ${PLAN_ESIK} satırdır; gerçekte sayfa sayısına ve istatistiklere bağlıdır.)`
        : "**Arama**: dizin sıralı olduğu için doğrudan 7 numaralı müşterinin satırlarına gidilir.",
      [
        y(0),
        kutu(
          { ad: "okunan", v: r.okunan, rol: "kaynak" },
          { ad: "işe yarayan", v: m, rol: "hedef" },
        ),
      ],
    );
    if (r.arama)
      ek(
        w - 2,
        `Tarih dizinde yok. Her satır için asıl tabloya bir kez dönülür: **${m} Key Lookup**. Az satırda sorun olmaz, satır arttıkça pahalılaşır.`,
        [y(1), kutu({ ad: "ek dönüş", v: r.arama, rol: "kaynak" })],
      );
    ek(
      w - 2,
      r.okunan > m * 5
        ? `${r.okunan} satır okunup ${m} satır döndü. Bu fark, **iyileştirilecek yeri** gösterir.`
        : r.arama
          ? "Tarih sütununu INCLUDE ile dizine eklersen ek dönüşler kalkar. Her dizin yazma işini yavaşlatır; gerekmeyeni ekleme."
          : "Okunan ve dönen satır sayısı birbirine yakın.",
      [
        y(o.length),
        kutu(
          { ad: "okunan", v: r.okunan },
          { ad: "ek dönüş", v: r.arama },
          { ad: "dönen", v: m, rol: "hedef" },
        ),
      ],
    );
    return { kayit: { okunan: r.okunan, arama: r.arama } };
  },
});

export const throwCikti = (p: Degerler) => {
  const hata = S(p, "i") > S(p, "s");
  if (!hata) return ["Satış yapıldı", "Betik sürdü"];
  return [
    "Kayıt: Stok yetersiz.",
    p.y ? "Msg 50001: Stok yetersiz." : "Betik sürdü",
  ];
};
const throwK = konuYap({
  ad: "Kuralı hataya çevir, hatayı ilet",
  not: NOT,
  girdiler: [
    tam("s", "@stok", 5, 0, 20),
    tam("i", "@istek", 8, 1, 20),
    onay("y", "CATCH içinde yeniden THROW", false),
  ],
  soru: "“Betik sürdü” yazılır mı? (evet / hayır)",
  cevap: (p) => (throwCikti(p).includes("Betik sürdü") ? "evet" : "hayır"),
  neden: (p) =>
    S(p, "i") <= S(p, "s")
      ? "Kural bozulmadı, hata oluşmadı."
      : p.y
        ? "CATCH içindeki THROW hatayı çağırana iletir ve toplu iş durur."
        : "Hata CATCH’te yakalandı ve iletilmedi; betik sonraki satırdan sürdü.",
  gorev: [
    [
      "Hata, betiği çağıran uygulamaya da ulaşsın.",
      "Yakaladıktan sonra hatayı yeniden yükselt.",
      (p) => p.y === true && S(p, "i") > S(p, "s"),
    ],
    ["Satış yapılsın.", "İstek stoku aşmamalı.", (p) => S(p, "i") <= S(p, "s")],
  ],
  kod: (p) => [
    `DECLARE @stok int = ${p.s}, @istek int = ${p.i};`,
    "BEGIN TRY",
    "  IF @istek > @stok",
    "  BEGIN",
    "    THROW 50001, N'Stok yetersiz.', 1;",
    "  END;",
    "  PRINT N'Satış yapıldı';",
    "END TRY",
    "BEGIN CATCH",
    "  PRINT N'Kayıt: ' + ERROR_MESSAGE();",
    ...(p.y ? ["  THROW;"] : []),
    "END CATCH;",
    "PRINT N'Betik sürdü';",
  ],
  anlat(p, ek, kod) {
    const hata = S(p, "i") > S(p, "s");
    const c = throwCikti(p);
    const g = (n: number): Parca[] => [
      kutu({ ad: "@stok", v: S(p, "s") }, { ad: "@istek", v: S(p, "i") }),
      cikti(n ? c.slice(0, n) : ["(henüz çıktı yok)"]),
    ];
    ek(
      0,
      "SQL Server için stoktan fazla satış bir hata değildir. **Bu kuralı sen koyarsın.**",
      g(0),
    );
    ek(2, `${p.i} > ${p.s} → **${hata ? "doğru" : "yanlış"}**.`, g(0));
    if (hata) {
      ek(
        4,
        "**THROW** kendi hatanı oluşturur: numara (50000 ve üstü), ileti ve durum. TRY’ın kalanı atlanır, “Satış yapıldı” yazılmaz.",
        g(0),
      );
      ek(9, "CATCH hatayı yakalar ve iletisini kaydeder.", g(1));
      ek(
        p.y ? 10 : no(kod, "Betik"),
        p.y
          ? "Parametresiz **THROW**, yakalanan hatayı aynı numara ve iletiyle yeniden yükseltir. Toplu iş burada **durur**."
          : "Hata iletilmedi. Betik hiçbir şey olmamış gibi **sürer**; çağıran uygulama satışın yapılmadığını öğrenemez.",
        g(2),
      );
    } else {
      ek(6, "Kural bozulmadı. TRY bloğu sonuna kadar çalışır.", g(1));
      ek(no(kod, "Betik"), "CATCH atlanır, betik sürer.", g(2));
    }
    ek(
      p.y && hata ? 10 : 2,
      "THROW’dan önceki komutun **;** ile bitmesi gerekir. Kural denetimi TRY içinde, geri alma ve kayıt CATCH içinde durur.",
      g(2),
    );
    return { cikti: c.join("\n") };
  },
});

/** CATCH bloğundaki XACT_STATE() değeri; hata yoksa CATCH çalışmaz. */
export const xactDurum = (p: Degerler): number | null =>
  p.h === "yok" ? null : p.x || p.h === "donusum" ? -1 : 1;
export const xactSonuc = (p: Degerler) => {
  const d = xactDurum(p);
  if (d === null) return { satir: 2, son: "COMMIT" };
  return d === 1 && p.k
    ? { satir: 1, son: "COMMIT" }
    : { satir: 0, son: "ROLLBACK" };
};
const xact = konuYap({
  ad: "Hatadan sonra işlem kurtarılabilir mi?",
  not: NOT,
  girdiler: [
    onay("x", "SET XACT_ABORT ON", false),
    sec(
      "h",
      "İkinci ekleme",
      "anahtar",
      ["yok", "Sorunsuz"],
      ["anahtar", "Yinelenen anahtar"],
      ["donusum", "Metin sayıya çevrilemez"],
    ),
    onay("k", "XACT_STATE() = 1 ise yarım işi onayla", false),
  ],
  soru: "İşlem kapandıktan sonra Odeme tablosunda kaç satır kalır?",
  cevap: (p) => xactSonuc(p).satir,
  neden: (p) => {
    const d = xactDurum(p);
    return d === null
      ? "Hata yok; iki ekleme birlikte onaylandı."
      : d === -1
        ? "XACT_STATE() −1: işlem onaylanamaz, yalnız geri alınabilir."
        : p.k
          ? "XACT_STATE() 1: işlem hâlâ onaylanabilir durumdaydı, ilk ekleme onaylandı."
          : "İşlem onaylanabilirdi ama kod geri almayı seçti.";
  },
  gorev: [
    [
      "Yinelenen anahtar hatasında bile işlem onaylanamaz duruma gelsin.",
      "Her çalışma hatasını işlemi bozan hataya çeviren ayar.",
      (p) => p.x === true && p.h === "anahtar",
    ],
    [
      "Yarım işin onaylandığı durumu gör: tabloda tek satır kalsın.",
      "Durum 1 olmalı ve kod COMMIT seçmeli.",
      (p) => xactSonuc(p).satir === 1,
    ],
  ],
  kod: (p) => [
    `SET XACT_ABORT ${p.x ? "ON" : "OFF"};`,
    "BEGIN TRY",
    "  BEGIN TRANSACTION;",
    "  INSERT INTO dbo.Odeme (OdemeId, Tutar) VALUES (1, 100);",
    `  INSERT INTO dbo.Odeme (OdemeId, Tutar) VALUES (${p.h === "yok" ? "2, 50" : p.h === "anahtar" ? "1, 50" : "2, 'elli'"});`,
    "  COMMIT;",
    "END TRY",
    "BEGIN CATCH",
    ...(p.k
      ? [
          "  IF XACT_STATE() = 1 COMMIT;",
          "  ELSE IF XACT_STATE() = -1 ROLLBACK;",
        ]
      : ["  IF XACT_STATE() <> 0 ROLLBACK;"]),
    "END CATCH;",
  ],
  anlat(p, ek, kod) {
    const d = xactDurum(p);
    const { satir } = xactSonuc(p);
    const s = ["OdemeId", "Tutar"];
    const bir: Satir[] = [[1, 100]];
    const iki: Satir[] = [
      [1, 100],
      [2, 50],
    ];
    const g = (l: Satir[], x: Hucre, alt: string): Parca[] => [
      kutu({ ad: "XACT_STATE()", v: x, alt, rol: "hedef" }),
      T(tablo("Odeme", s, l, [], "Boş")),
    ];
    const ACIK = "açık, onaylanabilir";
    ek(
      0,
      p.x
        ? "**XACT_ABORT ON**: çalışma hatası işlemi onaylanamaz duruma getirir."
        : "**XACT_ABORT OFF**: bazı hatalar yalnız o komutu bozar, işlem açık ve sağlam kalır.",
      g([], 0, "açık işlem yok"),
    );
    ek(
      [2, 3],
      "İşlem açıldı, ilk ödeme eklendi. Henüz **onaylanmadı**.",
      g(bir, 1, ACIK),
    );
    if (d === null) {
      ek(4, "İkinci ödeme de eklendi.", g(iki, 1, ACIK));
      ek(
        5,
        "**COMMIT** iki satırı birlikte kalıcı yapar. CATCH hiç çalışmaz.",
        g(iki, 0, "açık işlem yok"),
      );
      return { kayit: { satir, durum: null } };
    }
    ek(
      4,
      p.h === "anahtar"
        ? "1 numaralı ödeme zaten var: **anahtar hatası**. Denetim CATCH’e geçer."
        : "'elli' sayıya çevrilemez: **dönüşüm hatası**. Bu hata TRY içinde, ayar OFF olsa bile işlemi onaylanamaz yapar.",
      g(bir, d, d === 1 ? ACIK : "açık, onaylanamaz"),
    );
    const son = satir ? bir : [];
    const c = no(kod, d === 1 && p.k ? "COMMIT;" : "ROLLBACK");
    ek(
      satir ? no(kod, "= 1 COMMIT") : c,
      satir
        ? "Durum **1**, kod COMMIT seçti. Tek ödeme kalıcı oldu: **iş yarım kaldı**. Bunu yalnız yarım sonucun kabul edilebildiği yerde yap."
        : d === -1
          ? "Durum **−1**. COMMIT denense ikinci bir hata çıkardı; tek yol **ROLLBACK**."
          : "Durum **1**, yine de geri alındı. “Ya hepsi ya hiçbiri” isteniyorsa doğru seçim budur.",
      g(son, 0, "açık işlem yok"),
    );
    ek(
      0,
      "Çoğu yordamda **SET XACT_ABORT ON** ile CATCH içinde ROLLBACK ve THROW birlikte kullanılır. Böylece açık kalmış işlem unutulmaz.",
      g(son, 0, "açık işlem yok"),
    );
    return { kayit: { satir, durum: d } };
  },
});

export const SQL_EK4 = {
  yalitim,
  sqldegisken: degisken,
  whilek: whileK,
  gecici,
  gorunum,
  yordam,
  sqlfonksiyon: fonksiyon,
  tetik,
  plan,
  throwk: throwK,
  xact,
};
