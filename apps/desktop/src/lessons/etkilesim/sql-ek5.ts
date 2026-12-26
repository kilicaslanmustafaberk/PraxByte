/** SQL etkileşimli konuları, altıncı bölüm (0.9.4): eskiden komşu dersin anlatımını paylaşan dersler. */
import { Musteri, Siparis, Urun } from "../tsql/veri.ts";
import { konuYap, onay, sec, tam, yollar } from "./konuYap.ts";
import type { Cizgi, Hucre, SatirIsareti } from "./parca.ts";
import { al, kutu, NOT, type Satir, T, tablo } from "./sql-ek.ts";
import { type Degerler, sayi as S } from "./tip.ts";

const MS = ["MusteriId", "AdSoyad", "Sehir"];
const MUS = al(Musteri, ...MS);
type B3 = boolean | null;
const isaretle = (b: B3): SatirIsareti =>
  b ? "gecti" : b === null ? "bilinmez" : "elendi";
const isaret = (l: Satir[], f: (r: Satir) => B3): SatirIsareti[] =>
  l.map((r) => isaretle(f(r)));
const uc = (b: B3) => (b === null ? "UNKNOWN" : b ? "TRUE" : "FALSE");

/* ---------- T02: IS NULL ---------- */
const farkli = (r: Satir): B3 => (r[2] === null ? null : r[2] !== "Ankara");
export const NDEG: Record<
  string,
  { ad: string; sart: string; f: (r: Satir) => B3; not: string }
> = {
  fark: {
    ad: "Sehir <> N'Ankara'",
    sart: "Sehir <> N'Ankara'",
    f: farkli,
    not: "Şehri bilinmeyen müşteri sessizce kaybolur.",
  },
  veya: {
    ad: "<> ya da IS NULL",
    sart: "Sehir <> N'Ankara' OR Sehir IS NULL",
    f: (r) => (r[2] === null ? true : farkli(r)),
    not: "Bilinmeyenler açıkça istenmiştir.",
  },
  not: {
    ad: "NOT (Sehir = N'Ankara')",
    sart: "NOT (Sehir = N'Ankara')",
    f: farkli,
    not: "NOT, UNKNOWN sonucunu TRUE yapmaz; yine UNKNOWN kalır.",
  },
  bos: {
    ad: "Sehir IS NULL",
    sart: "Sehir IS NULL",
    f: (r) => r[2] === null,
    not: "Yalnız şehri girilmemiş olanlar gelir.",
  },
};
const nd = (p: Degerler) => NDEG[String(p.k)] as (typeof NDEG)[string];
const ankaradegil = konuYap({
  ad: "Ankara’da olmayanlar: NULL nereye gider?",
  not: NOT,
  girdiler: [
    sec(
      "k",
      "Koşul",
      "fark",
      ...Object.entries(NDEG).map(([k, v]): [string, string] => [k, v.ad]),
    ),
  ],
  soru: "Sonuç kaç satır olur?",
  cevap: (p) => MUS.filter((r) => nd(p).f(r) === true).length,
  neden: (p) => `WHERE yalnız TRUE olan satırı alır. ${nd(p).not}`,
  gorev: [
    [
      "Ankara dışındakiler ile şehri bilinmeyenler birlikte gelsin.",
      "NULL için ayrı bir koşul ekle.",
      (p) => p.k === "veya",
    ],
    [
      "Yalnız şehri girilmemiş müşteriler gelsin.",
      "NULL, = ile değil IS ile aranır.",
      (p) => p.k === "bos",
    ],
  ],
  kod: (p) => [
    "SELECT MusteriId, AdSoyad, Sehir",
    "FROM Musteri",
    `WHERE ${nd(p).sart}`,
    "ORDER BY MusteriId;",
  ],
  anlat(p, ek) {
    const f = nd(p).f;
    ek(
      1,
      "5 müşteri var. 4 numaralı müşterinin şehri **NULL**: yani bilinmiyor.",
      [T(tablo("Musteri", MS, MUS))],
    );
    MUS.forEach((r, i) => {
      const s = f(r);
      ek(
        2,
        `${r[1]}, şehir ${r[2] ?? "NULL"}: koşul **${uc(s)}**. ${s === null ? "“Bilinmeyen, Ankara’dan farklı mı?” sorusunun yanıtı da bilinmez; satır **alınmaz**." : s ? "Satır alınır." : "Satır alınmaz."}`,
        [
          T(
            tablo(
              "Musteri",
              MS,
              MUS,
              MUS.map((x, n) =>
                n === i ? "etkin" : n < i ? isaretle(f(x)) : null,
              ),
            ),
          ),
        ],
      );
    });
    const son = MUS.filter((r) => f(r) === true);
    ek([0, 3], `Sonuç **${son.length}** satır. ${nd(p).not}`, [
      T(tablo("Sonuç", MS, son)),
    ]);
    return { sonuc: son };
  },
});

/* ---------- T06: LEFT JOIN ve koşulun yeri ---------- */
const SIP = al(Siparis, "SiparisId", "MusteriId", "Durum");
const SS = ["SiparisId", "MusteriId", "Durum"];
const DURUMLAR = ["Teslim edildi", "Hazırlanıyor", "İptal"];
const onSonuc = (p: Degerler): Satir[] => {
  const on = p.y === "on";
  return MUS.flatMap((m) => {
    const es = SIP.filter((s) => s[1] === m[0] && (!on || s[2] === p.d));
    const l: Satir[] = es.length
      ? es.map((s) => [m[1] ?? null, s[0] ?? null, s[2] ?? null])
      : [[m[1] ?? null, null, null]];
    return on ? l : l.filter((r) => r[2] === p.d);
  });
};
const kosulyeri = konuYap({
  ad: "LEFT JOIN’de koşul ON’da mı, WHERE’de mi?",
  not: NOT,
  girdiler: [
    sec(
      "y",
      "Durum koşulunun yeri",
      "where",
      ["on", "ON içinde"],
      ["where", "WHERE içinde"],
    ),
    sec(
      "d",
      "Sipariş durumu",
      "Hazırlanıyor",
      ...DURUMLAR.map((x): [string, string] => [x, x]),
    ),
  ],
  soru: "Sonuç kaç satır olur?",
  cevap: (p) => onSonuc(p).length,
  neden: (p) =>
    p.y === "on"
      ? "ON eşleşmeyi seçer. Eşi kalmayan müşteri, sağ tarafı NULL olarak listede kalır."
      : "WHERE birleştirmeden sonra çalışır. Sağ tarafı NULL olan satırda koşul TRUE olmaz ve müşteri düşer.",
  gorev: [
    [
      "Bütün müşteriler görünsün; yanlarında yalnız hazırlanan siparişler olsun.",
      "Müşteriyi silmeyen yer hangisi?",
      (p) => p.y === "on" && p.d === "Hazırlanıyor",
    ],
    [
      "Yalnız iptal edilmiş siparişi olan müşteri görünsün.",
      "Bu kez elemek istiyorsun.",
      (p) => p.y === "where" && p.d === "İptal",
    ],
  ],
  kod: (p) => [
    "SELECT m.AdSoyad, s.SiparisId, s.Durum",
    "FROM Musteri AS m",
    "LEFT JOIN Siparis AS s",
    p.y === "on"
      ? `  ON s.MusteriId = m.MusteriId AND s.Durum = N'${p.d}'`
      : "  ON s.MusteriId = m.MusteriId",
    ...(p.y === "where" ? [`WHERE s.Durum = N'${p.d}'`] : []),
    "ORDER BY m.MusteriId, s.SiparisId;",
  ],
  anlat(p, ek) {
    const on = p.y === "on";
    const son = onSonuc(p);
    const A = ["AdSoyad", "SiparisId", "Durum"];
    ek(
      [1, 2],
      "Soldaki tablo **Musteri**. LEFT JOIN her müşteriyi en az bir satırla korur.",
      [T(tablo("Musteri", MS, MUS), tablo("Siparis", SS, SIP))],
    );
    ek(
      3,
      on
        ? `ON iki şey ister: müşteri numarası aynı olacak **ve** durum “${p.d}” olacak. Uymayan siparişler eşleşmeye hiç girmez.`
        : "ON yalnız müşteri numarasına bakar. Bu aşamada bütün siparişler eşleşir.",
      [
        {
          t: "esle",
          sol: tablo("Musteri", MS, MUS),
          sag: tablo(
            "Siparis",
            ["MusteriId", "SiparisId", "Durum"],
            SIP.map((s) => [s[1] ?? null, s[0] ?? null, s[2] ?? null]),
            isaret(SIP, (s) => s[1] !== null && (!on || s[2] === p.d)),
          ),
          c: MUS.flatMap((m, a): Cizgi[] => {
            const es = SIP.flatMap((s, b) =>
              s[1] === m[0] && (!on || s[2] === p.d) ? [{ a, b }] : [],
            );
            return es.length ? es : [{ a, b: null, e: true }];
          }),
        },
      ],
    );
    const ara: Satir[] = on
      ? son
      : MUS.flatMap((m) => {
          const es = SIP.filter((s) => s[1] === m[0]);
          return es.length
            ? es.map((s): Satir => [m[1] ?? null, s[0] ?? null, s[2] ?? null])
            : [[m[1] ?? null, null, null] as Satir];
        });
    ek(
      [2, 3],
      `Birleştirme sonrası ara sonuç **${ara.length}** satır. Eşi bulunmayan müşterinin sipariş sütunları **NULL** olur.`,
      [T(tablo("Ara sonuç", A, ara))],
    );
    if (!on)
      ek(
        4,
        `Şimdi WHERE çalışır. NULL = '${p.d}' karşılaştırması UNKNOWN verir; siparişi olmayan müşteri **düşer**. LEFT JOIN burada INNER JOIN gibi davranmış olur.`,
        [
          T(
            tablo(
              "Ara sonuç",
              A,
              ara,
              isaret(ara, (r) => r[2] === p.d),
            ),
          ),
        ],
      );
    ek(
      [0, on ? 4 : 5],
      `Sonuç **${son.length}** satır. ${on ? "Beş müşterinin hepsi listede." : "Yalnız koşula uyan siparişler kaldı."}`,
      [T(tablo("Sonuç", A, son))],
    );
    return { sonuc: son };
  },
});

/* ---------- T05: AVG ve tam sayı ---------- */
const STOK = al(Urun, "UrunId", "Ad", "Stok");
const ortVeri = (p: Degerler) => STOK.filter((r) => Number(r[2]) >= S(p, "m"));
const ortSonuc = (p: Degerler) => {
  const l = ortVeri(p);
  const t = l.reduce((a, r) => a + Number(r[2]), 0);
  return {
    l,
    t,
    n: l.length,
    o: p.t ? t / l.length : Math.trunc(t / l.length),
  };
};
const ortYaz = (x: number) => String(Number(x.toFixed(4)));
const ortalamatur = konuYap({
  ad: "Ortalama neden kesirsiz çıkıyor?",
  not: `${NOT} Sonuç dört basamağa yuvarlanarak gösterilir; SQL Server daha çok sıfır yazabilir.`,
  girdiler: [
    tam("m", "En az stok", 1, 0, 40),
    onay("t", "Stok önce ondalıklı türe çevrilsin", false),
  ],
  soru: "Ortalama sütununda hangi sayı görünür? (en çok dört ondalık)",
  cevap: (p) => ortYaz(ortSonuc(p).o),
  neden: (p) =>
    p.t
      ? "Değerler ondalıklı olduğu için toplam da bölüm de kesirli hesaplanır."
      : "Stok sütunu int olduğu için AVG de int döndürür; kesir atılır, yuvarlanmaz.",
  gorev: [
    [
      "Aynı ürünlerde ortalamanın kesirli hâlini gör.",
      "AVG’ye verilen değerin türünü değiştir.",
      (p) => p.t === true && p.m === 1,
    ],
    [
      "Stoku 0 olan ürünleri de ortalamaya kat.",
      "En az stok sınırını indir.",
      (p) => p.m === 0,
    ],
  ],
  kod: (p) => [
    "SELECT COUNT(*) AS Adet, SUM(Stok) AS Toplam,",
    p.t
      ? "       AVG(CAST(Stok AS decimal(10,4))) AS Ortalama"
      : "       AVG(Stok) AS Ortalama",
    "FROM Urun",
    `WHERE Stok >= ${p.m};`,
  ],
  anlat(p, ek) {
    const { l, t, n, o } = ortSonuc(p);
    const s = ["UrunId", "Ad", "Stok"];
    ek(
      [2, 3],
      `Önce satırlar seçilir: stoku en az ${p.m} olan **${n}** ürün.`,
      [
        T(
          tablo(
            "Urun",
            s,
            STOK,
            isaret(STOK, (r) => l.includes(r)),
          ),
        ),
      ],
    );
    ek(
      0,
      `**COUNT(*)** satırları sayar: ${n}. **SUM(Stok)** değerleri toplar: ${t}.`,
      [kutu({ ad: "Adet", v: n }, { ad: "Toplam", v: t })],
    );
    ek(
      1,
      p.t
        ? "CAST her stoku **decimal** türüne çevirir. Bundan sonraki hesap kesirli yapılır."
        : "Stok sütununun türü **int**. AVG, tam sayı alınca sonucu da **int** olarak verir.",
      [
        kutu(
          { ad: "Toplam", v: t, rol: "kaynak" },
          { ad: "Adet", v: n, rol: "kaynak" },
          { ad: "Bölümün gerçeği", v: ortYaz(t / n) },
        ),
      ],
    );
    ek(
      1,
      p.t
        ? `Ortalama **${ortYaz(o)}**.`
        : t % n
          ? `Gerçek bölüm ${ortYaz(t / n)} ama ekranda **${o}** görünür. Kesir atıldı; yuvarlama yapılmadı.`
          : `Bölüm tam çıktı: **${o}**. Bu veride kesir kaybı görünmüyor, ama tür yine int.`,
      [
        T(
          tablo(
            "Sonuç",
            ["Adet", "Toplam", "Ortalama"],
            [[n, t, Number(ortYaz(o))]],
          ),
        ),
      ],
    );
    return { sonuc: [[n, t, Number(ortYaz(o))]] };
  },
});

/* ---------- T09: WHERE unutmanın sonucu ---------- */
const etkilenen = (p: Degerler) => (p.w ? 1 : STOK.length);
const kalir = (p: Degerler) => !p.k || etkilenen(p) === 1;
const onaydanonce = konuYap({
  ad: "Değişikliği onaylamadan önce say",
  not: NOT,
  girdiler: [
    onay("w", "WHERE UrunId = 3 yazıldı", true),
    onay("k", "Satır sayısı denetleniyor", false),
  ],
  soru: "İşlemden sonra kaç ürünün stoku 0 olur?",
  cevap: (p) =>
    kalir(p)
      ? STOK.filter((r) => !p.w || r[0] === 3 || r[2] === 0).length
      : STOK.filter((r) => r[2] === 0).length,
  neden: (p) =>
    kalir(p)
      ? p.w
        ? "Yalnız 3 numaralı ürün değişti; iki ürünün stoku zaten 0’dı."
        : "WHERE yok ve denetim de yok: bütün satırlar değişti ve onaylandı."
      : "Denetim beklenenden çok satır gördü ve değişikliği geri aldı. Yalnız önceden 0 olan iki ürün kaldı.",
  gorev: [
    [
      "WHERE unutulsun ve bütün stoklar kaybolsun.",
      "İki kutuyu da boş bırak.",
      (p) => !p.w && !p.k,
    ],
    [
      "WHERE unutulsun ama veri kurtulsun.",
      "COMMIT’ten önce @@ROWCOUNT’a bak.",
      (p) => !p.w && p.k === true,
    ],
  ],
  kod: (p) => [
    "BEGIN TRANSACTION;",
    `UPDATE Urun SET Stok = 0${p.w ? " WHERE UrunId = 3" : ""};`,
    ...(p.k
      ? ["IF @@ROWCOUNT = 1", "    COMMIT;", "ELSE", "    ROLLBACK;"]
      : ["COMMIT;"]),
  ],
  anlat(p, ek) {
    const s = ["UrunId", "Ad", "Stok"];
    const n = etkilenen(p);
    const yeni = STOK.map(
      (r): Satir => [
        r[0] ?? null,
        r[1] ?? null,
        !p.w || r[0] === 3 ? 0 : (r[2] ?? null),
      ],
    );
    const son = kalir(p) ? yeni : STOK;
    ek(
      0,
      "İşlem açılır. Buradan COMMIT’e kadar yapılanlar **geri alınabilir**.",
      [T(tablo("Urun", s, STOK))],
    );
    ek(
      1,
      p.w
        ? "WHERE yalnız 3 numaralı ürünü seçer. **1 satır** değişir."
        : `WHERE yok. Komut hatalı değildir; SQL Server **${n} satırın hepsini** değiştirir ve uyarmaz.`,
      [
        T(
          tablo(
            "Urun (onaylanmadı)",
            s,
            yeni,
            STOK.map((r) => (!p.w || r[0] === 3 ? "etkin" : null)),
          ),
        ),
        kutu({ ad: "@@ROWCOUNT", v: n, rol: "hedef" }),
      ],
    );
    ek(
      p.k ? (n === 1 ? [2, 3] : [2, 4, 5]) : 2,
      p.k
        ? n === 1
          ? "Beklenen sayı 1, gelen de **1**. Değişiklik onaylanır."
          : `Beklenen sayı 1, gelen **${n}**. ROLLBACK bütün satırları eski hâline döndürür.`
        : `Sayıya bakılmadan **COMMIT** yapıldı. ${n === 1 ? "Bu kez sorun yok." : "Eski stoklar artık yalnız yedekten geri gelir."}`,
      [
        yollar("İşlem nasıl bitti?", [
          ["COMMIT", kalir(p) ? "etkin" : "elendi"],
          ["ROLLBACK", kalir(p) ? "elendi" : "etkin"],
        ]),
      ],
    );
    ek(
      1,
      "Alışkanlık: önce aynı WHERE ile **SELECT** yaz ve satırlara bak, sonra UPDATE’e çevir.",
      [T(tablo("Urun (son hâli)", s, son))],
    );
    return { sonuc: son };
  },
});

/* ---------- T00: birincil anahtar ---------- */
const KS = ["OgrenciNo", "DersKodu", "Not"];
const KVERI: Satir[] = [
  [101, "SQL", 80],
  [101, "CPP", 65],
  [102, "SQL", 90],
];
const ANAHTAR: Record<string, { ad: string; s: number[] }> = {
  no: { ad: "OgrenciNo", s: [0] },
  ders: { ad: "DersKodu", s: [1] },
  iki: { ad: "OgrenciNo, DersKodu", s: [0, 1] },
};
const an = (p: Degerler) => ANAHTAR[String(p.a)] as { ad: string; s: number[] };
const yeniKayit = (p: Degerler): Satir => [S(p, "n"), String(p.d), 70];
const cakisan = (p: Degerler) => {
  const y = yeniKayit(p);
  return KVERI.findIndex((r) => an(p).s.every((i) => r[i] === y[i]));
};
/** Var olan üç satır bu anahtarla zaten çakışıyor mu? */
const kurulur = (p: Degerler) =>
  new Set(
    KVERI.map((r) =>
      an(p)
        .s.map((i) => r[i])
        .join("|"),
    ),
  ).size === 3;
const pkKabul = (p: Degerler) => kurulur(p) && cakisan(p) < 0;
const anahtarsec = konuYap({
  ad: "Hangi sütun satırı tek başına gösterir?",
  not: `${NOT} Not sütununun adı SQL Server’da köşeli ayraçla yazılır.`,
  girdiler: [
    sec(
      "a",
      "Birincil anahtar",
      "no",
      ...Object.entries(ANAHTAR).map(([k, v]): [string, string] => [k, v.ad]),
    ),
    tam("n", "Yeni kaydın OgrenciNo değeri", 102, 101, 103),
    sec("d", "Yeni kaydın dersi", "CPP", ["SQL", "SQL"], ["CPP", "CPP"]),
  ],
  soru: "Tabloda en son kaç satır bulunur? (Anahtar kurulamazsa üç satır kalır.)",
  cevap: (p) => (pkKabul(p) ? 4 : 3),
  neden: (p) =>
    !kurulur(p)
      ? "Var olan satırlarda bu değer yineleniyor; SQL Server anahtarı kurmaz ve sonraki ekleme yapılmaz."
      : cakisan(p) >= 0
        ? "Aynı öğrenci ve ders çifti zaten var; birincil anahtar yinelemeyi reddeder."
        : "Çift tabloda yok; satır eklenir.",
  gorev: [
    [
      "Yeni kayıt eklensin.",
      "Bir öğrenci çok ders alır, bir dersi çok öğrenci alır. Satırı ikisi birlikte belirler.",
      (p) => pkKabul(p),
    ],
    [
      "Doğru anahtar, aynı dersin ikinci kez yazılmasını engellesin.",
      "İki sütunlu anahtarı seç ve var olan bir çifti yaz.",
      (p) => p.a === "iki" && cakisan(p) >= 0,
    ],
  ],
  kod: (p) => [
    "ALTER TABLE DersNotu",
    `ADD CONSTRAINT PK_DersNotu PRIMARY KEY (${an(p).ad});`,
    "INSERT INTO DersNotu (OgrenciNo, DersKodu, [Not])",
    `VALUES (${p.n}, N'${p.d}', 70);`,
  ],
  anlat(p, ek) {
    const k = kurulur(p);
    const c = cakisan(p);
    const say = new Map<string, number>();
    const deger = (r: Satir) =>
      an(p)
        .s.map((i) => r[i])
        .join(" + ");
    for (const r of KVERI) say.set(deger(r), (say.get(deger(r)) ?? 0) + 1);
    ek(
      [0, 1],
      `Birincil anahtar, her satırı **tek başına** göstermelidir. Aday: **${an(p).ad}**.`,
      [T(tablo("DersNotu", KS, KVERI))],
    );
    ek(
      1,
      k
        ? "Üç satırın anahtar değerleri birbirinden farklı. Anahtar **kurulur**."
        : `**${[...say].find(([, n]) => n > 1)?.[0]}** değeri iki satırda var. Bu sütun satırı tek başına göstermiyor; SQL Server anahtarı **kurmaz**.`,
      [
        T(
          tablo(
            "DersNotu",
            KS,
            KVERI,
            KVERI.map((r) =>
              (say.get(deger(r)) ?? 0) > 1 ? "elendi" : "gecti",
            ),
          ),
        ),
        kutu(...KVERI.map((r, i) => ({ ad: `${i + 1}. satır`, v: deger(r) }))),
      ],
    );
    ek(
      [2, 3],
      !k
        ? "Anahtar kurulamadığı için burada duruyoruz. Yeni kaydı eklemeden önce tasarımı düzeltmek gerekir."
        : c >= 0
          ? `Yeni kayıt **${deger(yeniKayit(p))}**; bu anahtar ${c + 1}. satırda var. Ekleme **reddedilir**.`
          : `Yeni kayıt **${deger(yeniKayit(p))}**; bu çift tabloda yok. Satır **eklenir**.`,
      [
        T(
          tablo("DersNotu", KS, pkKabul(p) ? [...KVERI, yeniKayit(p)] : KVERI, [
            ...KVERI.map((_, i): SatirIsareti | null =>
              k && i === c ? "elendi" : null,
            ),
            "gecti",
          ]),
        ),
      ],
    );
    return { sonuc: pkKabul(p) ? [...KVERI, yeniKayit(p)] : KVERI };
  },
});

/* ---------- T13: aranabilir koşul ---------- */
const ADLAR: Satir[] = al(Urun, "Ad", "UrunId").sort((a, b) =>
  String(a[0]).localeCompare(String(b[0]), "tr"),
);
const AR: Record<
  string,
  { sart: string; f: (a: string) => boolean; atlar: boolean; neden: string }
> = {
  icinde: {
    sart: "Ad LIKE N'%su%'",
    f: (a) => a.includes("su"),
    atlar: false,
    neden:
      "Aranan parça adın her yerinde olabilir; sıralı listede atlanacak bir yer yoktur.",
  },
  basi: {
    sart: "Ad LIKE N'S%'",
    f: (a) => a.startsWith("S"),
    atlar: true,
    neden: "Baştaki harf belli. S ile başlayanlar listede yan yanadır.",
  },
  sol: {
    sart: "LEFT(Ad, 1) = N'S'",
    f: (a) => a.startsWith("S"),
    atlar: false,
    neden:
      "Sütun fonksiyonun içinde. Liste Ad’a göre sıralı, LEFT sonucuna göre değil; her satırda hesap gerekir.",
  },
  esit: {
    sart: "Ad = N'Süt'",
    f: (a) => a === "Süt",
    atlar: true,
    neden: "Aranan değer tam olarak belli; doğrudan yerine gidilir.",
  },
};
const arama = (p: Degerler) => AR[String(p.k)] as (typeof AR)[string];
const arOkunan = (p: Degerler) =>
  arama(p).atlar
    ? ADLAR.filter((r) => arama(p).f(String(r[0]))).length
    : ADLAR.length;
const aranabilir = konuYap({
  ad: "Koşul dizini kullanabiliyor mu?",
  not: `${NOT} Okunan satır sayısı yalnız mantığı gösterir; küçük tabloda SQL Server taramayı seçebilir.`,
  girdiler: [
    sec(
      "k",
      "Koşul",
      "icinde",
      ...Object.entries(AR).map(([k, v]): [string, string] => [k, v.sart]),
    ),
  ],
  soru: "Ad dizininde kaç satır okunur?",
  cevap: arOkunan,
  neden: (p) => arama(p).neden,
  gorev: [
    [
      "S ile başlayanları, bütün listeyi okumadan bul.",
      "Sütunu fonksiyona sokma.",
      (p) => p.k === "basi",
    ],
    ["Tek satır okunsun.", "Adın tamamını yaz.", (p) => p.k === "esit"],
  ],
  kod: (p) => ["SELECT Ad, UrunId", "FROM Urun", `WHERE ${arama(p).sart};`],
  anlat(p, ek) {
    const { f, atlar, neden } = arama(p);
    const s = ["Ad", "UrunId"];
    const son = ADLAR.filter((r) => f(String(r[0])));
    const g = (d: (SatirIsareti | null)[]) =>
      T(tablo("Ad dizini (sıralı)", s, ADLAR, d));
    const uy = (r: Satir) => son.includes(r);
    const n: Hucre = arOkunan(p);
    ek(
      [0, 1],
      "Ad sütununda bir **dizin** var: adlar sözlükteki gibi sıralı durur, yanlarında satırın yeri yazar.",
      [g(ADLAR.map(() => null))],
    );
    ek(2, neden, [
      yollar("Dizinde ne yapılabilir?", [
        ["doğru yere atla (seek)", atlar ? "etkin" : "elendi"],
        ["baştan sona oku (scan)", atlar ? "elendi" : "etkin"],
      ]),
    ]);
    ek(
      2,
      atlar
        ? "İlk uygun satıra atlanır, uygun satırlar bitince durulur. Öbür satırlara **bakılmaz**."
        : "Sekiz satırın hepsi okunur ve koşul her birinde denenir.",
      [
        g(ADLAR.map((r) => (uy(r) ? "gecti" : atlar ? null : "elendi"))),
        kutu({ ad: "okunan satır", v: n, rol: "hedef" }),
      ],
    );
    ek(
      [0, 2],
      `Sonuç **${son.length}** satır. ${p.k === "sol" ? "LIKE N'S%' aynı satırları getirir ama dizini kullanabilir." : p.k === "icinde" ? "Büyük tabloda böyle aramalar için tam metin araması düşünülür." : "Koşul **aranabilir** (sargable) yazılmış."}`,
      [T(tablo("Sonuç", s, son))],
    );
    return { sonuc: son, kayit: { okunan: Number(n) } };
  },
});

export const SQL_EK5 = {
  ankaradegil,
  kosulyeri,
  ortalamatur,
  onaydanonce,
  anahtarsec,
  aranabilir,
};
