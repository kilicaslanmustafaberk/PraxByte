/**
 * SQL etkileşimli konuları, ikinci bölüm (0.9.2). Sorgular derslerdeki örnek tablolar üzerinde burada
 * hesaplanır; SQL Server çalışmaz. Sonuçlar sınamada bağımsız bir sorgu motoruyla karşılaştırılır.
 */
import type { Tablo } from "../tsql/tablo.ts";
import { Bolum, Calisan, Ogrenci } from "../tsql/veri.ts";
import {
  type Cizgi,
  type Hucre,
  type Kutucuk,
  type Parca,
  type ParcaDurumu,
  type SatirIsareti,
  sahneci,
  type TabloParcasi,
} from "./parca.ts";
import { yazHucre } from "./sql.ts";
import { type Degerler, type Konu, sayi } from "./tip.ts";

export const NOT =
  "Hazır anlatım: adımlar sorgunun anlamını gösterir. SQL Server burada çalışmaz.";
export type K = Konu<ParcaDurumu>;
export type Satir = Hucre[];

export const al = (t: Tablo, ...adlar: string[]): Satir[] =>
  t.satirlar.map((r) =>
    adlar.map((a) => r[t.sutunlar.findIndex((s) => s.ad === a)] as Hucre),
  );
export const tablo = (
  ad: string,
  s: string[],
  r: Satir[],
  d?: (SatirIsareti | null)[],
  bos?: string,
): TabloParcasi => ({ ad, s, r, d, bos });
export const T = (...l: TabloParcasi[]): Parca => ({ t: "tablo", l });
export const kutu = (...k: Kutucuk[]): Parca => ({ t: "kutu", k });
export const yol = (ad: string, asama: string[], n: number): Parca => ({
  t: "yol",
  ad,
  o: asama.map((m, i) => ({
    m,
    d: i < n ? ("gecti" as const) : i === n ? ("etkin" as const) : null,
    yazi: i < n ? "bitti" : undefined,
  })),
});
/** Türkçe metinde sayı; ondalık ayırıcı derslerdeki gibi noktadır. */
const yaz = yazHucre;
const OGR = al(Ogrenci, "OgrenciNo", "Ad", "Sehir", "Ortalama", "Sinif");
const OS = ["OgrenciNo", "Ad", "Sehir", "Ortalama"];
const kisa = (l: Satir[]) => l.map((r) => r.slice(0, 4));

/* Üç değerli mantık: null "bilinmiyor". */
export type B3 = boolean | null;
const ve = (a: B3, b: B3): B3 =>
  a === false || b === false ? false : a === null || b === null ? null : true;
const veya = (a: B3, b: B3): B3 =>
  a === true || b === true ? true : a === null || b === null ? null : false;
const degil = (a: B3): B3 => (a === null ? null : !a);
const y3 = (b: B3) => (b === null ? "bilinmiyor" : b ? "doğru" : "yanlış");
/** Satır satır süzme adımlarını üretir; geçen satırları döndürür. */
export function suz(
  ek: ReturnType<typeof sahneci>["ek"],
  satirNo: number,
  ad: string,
  s: string[],
  veri: Satir[],
  f: (r: Satir) => B3,
  acikla: (r: Satir, b: B3) => string,
) {
  const d: (SatirIsareti | null)[] = veri.map(() => null);
  veri.forEach((r, i) => {
    const b = f(r);
    d[i] = "etkin";
    const once = structuredClone(d);
    d[i] = b ? "gecti" : b === null ? "bilinmez" : "elendi";
    ek(satirNo, acikla(r, b), [T(tablo(ad, s, veri, once))]);
  });
  const kalan = veri.filter((r) => f(r) === true);
  return { kalan, d };
}

const orderBy: K = {
  ad: "ORDER BY ile sıralama",
  not: NOT,
  girdiler: [
    {
      id: "s",
      ad: "Sıralama sütunu",
      tur: "sec",
      v: "Ad",
      sec: [
        ["Ad", "Ad"],
        ["Ortalama", "Ortalama"],
        ["OgrenciNo", "OgrenciNo"],
      ],
    },
    {
      id: "y",
      ad: "Yön",
      tur: "sec",
      v: "ASC",
      sec: [
        ["ASC", "ASC (küçükten büyüğe)"],
        ["DESC", "DESC (büyükten küçüğe)"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru: "Sonucun ilk satırındaki OgrenciNo kaçtır?",
    cevap: String(sirala(p)[0]?.[0]),
    neden:
      p.s === "Ortalama" && p.y === "ASC"
        ? "SQL Server artan sırada NULL değerleri en başa koyar. Eşitlikte ikinci ölçüt olan OgrenciNo belirler."
        : "Satırlar seçilen sütuna göre dizilir; eşitlik olursa ikinci ölçüt olan OgrenciNo belirler.",
  }),
  gorevler: [
    {
      metin: "Ortalaması en yüksek öğrenci en üstte olsun.",
      ipucu: "Büyükten küçüğe sırala.",
      tamam: (p) => p.s === "Ortalama" && p.y === "DESC",
    },
    {
      metin: "Ortalaması NULL olanlar en üste gelsin.",
      ipucu: "SQL Server’da NULL, sıralamada en küçük sayılır.",
      tamam: (p) => p.s === "Ortalama" && p.y === "ASC",
    },
  ],
  hesapla(p) {
    const veri = kisa(OGR);
    const son = sirala(p);
    const { ek, bitir } = sahneci();
    const i = OS.indexOf(String(p.s));
    ek(
      1,
      "ORDER BY yazılmazsa satırların sırası **garanti değildir**; aynı sorgu başka gün başka sırada gelebilir.",
      [T(tablo("Ogrenci", OS, veri))],
    );
    ek(2, `Karşılaştırılacak değerler **${p.s}** sütunundan alınır.`, [
      kutu(...veri.map((r) => ({ ad: `No ${r[0]}`, v: yaz(r[i] ?? null) }))),
    ]);
    for (let n = 1; n <= son.length; n += n === 1 ? 1 : 2) {
      const simdi = son.slice(0, n);
      const r = simdi.at(-1) as Satir;
      ek(
        2,
        n === 1
          ? `İlk sıraya **${yaz(r[i] ?? null)}** gelir. ${r[i] === null ? "SQL Server NULL’ı sıralamada en küçük sayar." : ""}`.trim()
          : `Sıradaki satırlar eklenir. Son eklenen: **${yaz(r[i] ?? null)}**. Eşit değerlerde küçük OgrenciNo önce yazılır.`,
        [
          T(
            tablo(
              "Sonuç",
              OS,
              simdi,
              simdi.map((_, x) => (x === n - 1 ? "etkin" : null)),
            ),
          ),
        ],
      );
    }
    ek(
      [0, 1, 2],
      "Sıralama yalnız **sonucu** etkiler. Tablodaki kayıtların yeri ya da içeriği değişmez.",
      [
        // Her çizgi bir satırın eski yerinden yeni yerine gider.
        {
          t: "esle",
          sol: tablo(
            "Ogrenci (saklanan)",
            ["No", String(p.s)],
            veri.map((r) => [r[0] ?? null, r[i] ?? null]),
          ),
          sag: tablo(
            "Sonuç (sıralı)",
            ["No", String(p.s)],
            son.map((r) => [r[0] ?? null, r[i] ?? null]),
          ),
          c: veri.map((r, a) => {
            const b = son.findIndex((x) => x[0] === r[0]);
            return { a, b, e: a !== b };
          }),
        },
      ],
    );
    return {
      kod: [
        "SELECT OgrenciNo, Ad, Sehir, Ortalama",
        "FROM Ogrenci",
        `ORDER BY ${p.s} ${p.y}${p.s === "OgrenciNo" ? "" : ", OgrenciNo"};`,
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};
function sirala(p: Degerler): Satir[] {
  const i = OS.indexOf(String(p.s));
  const yon = p.y === "DESC" ? -1 : 1;
  const kars = (a: Hucre, b: Hucre) =>
    a === b
      ? 0
      : a === null
        ? -1
        : b === null
          ? 1
          : typeof a === "string"
            ? a.localeCompare(String(b), "tr")
            : a - Number(b);
  return kisa(OGR).sort(
    (a, b) =>
      yon * kars(a[i] ?? null, b[i] ?? null) || Number(a[0]) - Number(b[0]),
  );
}

const DISTINCT_SUTUN: Record<string, string[]> = {
  Sehir: ["Sehir"],
  Ad: ["Ad"],
  ikisi: ["Ad", "Sehir"],
};
const tekil = (l: Satir[]) => {
  const g = new Set<string>();
  return l.filter((r) => {
    const a = JSON.stringify(r);
    return g.has(a) ? false : g.add(a);
  });
};
const distinct: K = {
  ad: "DISTINCT ile tekrarı kaldırma",
  not: NOT,
  girdiler: [
    {
      id: "s",
      ad: "Seçilen sütunlar",
      tur: "sec",
      v: "Sehir",
      sec: [
        ["Sehir", "Sehir"],
        ["Ad", "Ad"],
        ["ikisi", "Ad ve Sehir"],
      ],
    },
    { id: "d", ad: "DISTINCT kullan", tur: "kutu", v: true },
  ],
  tahmin: (p) => ({
    soru: "Sonuç kaç satır olur?",
    cevap: String(distinctSonuc(p).length),
    neden: p.d
      ? "DISTINCT satırın tamamına bakar. Seçilen sütunların hepsi aynıysa tekrar sayılır; NULL’lar da birbirinin tekrarıdır."
      : "DISTINCT yoksa tekrarlar kalır; her öğrenci bir satır verir.",
  }),
  gorevler: [
    {
      metin: "Her adı yalnız bir kez listele.",
      ipucu: "Tek sütun seç.",
      tamam: (p) => p.s === "Ad" && p.d === true,
    },
    {
      metin: "DISTINCT açıkken bile 7 satır kalsın.",
      ipucu: "İki Ayşe farklı şehirlerde yaşıyor.",
      tamam: (p) => p.s === "ikisi" && p.d === true,
    },
  ],
  hesapla(p) {
    const s = DISTINCT_SUTUN[String(p.s)] as string[];
    const veri = al(Ogrenci, ...s);
    const { ek, bitir } = sahneci();
    ek(1, "Önce bütün satırlardan seçilen sütunlar alınır.", [
      T(tablo("Seçilen sütunlar", s, veri)),
    ]);
    if (p.d) {
      const gorulen: Satir[] = [];
      const d: (SatirIsareti | null)[] = veri.map(() => null);
      veri.forEach((r, i) => {
        const var_ = gorulen.some(
          (x) => JSON.stringify(x) === JSON.stringify(r),
        );
        d[i] = var_ ? "elendi" : "gecti";
        if (!var_) gorulen.push(r);
        ek(
          0,
          var_
            ? `**${r.map(yaz).join(", ")}** daha önce görüldü; tekrar eklenmez.`
            : `**${r.map(yaz).join(", ")}** ilk kez görülüyor; sonuca eklenir.`,
          [
            T(
              tablo("Seçilen sütunlar", s, veri, d),
              tablo("Sonuç", s, gorulen),
            ),
          ],
        );
      });
    } else
      ek(0, "DISTINCT yok. Aynı değer kaç kez geçiyorsa o kadar yazılır.", [
        T(tablo("Sonuç", s, veri)),
      ]);
    const son = distinctSonuc(p);
    ek(
      [0, 1],
      `Sonuç ${son.length} satırdır. ${s.length > 1 ? "Karşılaştırılan şey tek sütun değil, **sütunların birlikte oluşturduğu satırdır**." : "DISTINCT tablodan kayıt silmez, yalnız sonucu sadeleştirir."}`,
      [T(tablo("Sonuç", s, son))],
    );
    return {
      kod: [`SELECT ${p.d ? "DISTINCT " : ""}${s.join(", ")}`, "FROM Ogrenci;"],
      adimlar: bitir({ sonuc: son }),
    };
  },
};
const distinctSonuc = (p: Degerler) => {
  const v = al(Ogrenci, ...(DISTINCT_SUTUN[String(p.s)] as string[]));
  return p.d ? tekil(v) : v;
};

const kosulA = (r: Satir): B3 => (r[2] === null ? null : r[2] === "Ankara");
const kosulB = (r: Satir, n: number): B3 =>
  r[3] === null || r[3] === undefined ? null : Number(r[3]) >= n;
const MANTIK_TUR: Record<string, (a: B3, b: B3) => B3> = {
  AND: ve,
  OR: veya,
  NOT: (a) => degil(a),
};
const mantikF = (p: Degerler) => (r: Satir) =>
  (MANTIK_TUR[String(p.op)] as (a: B3, b: B3) => B3)(
    kosulA(r),
    kosulB(r, sayi(p, "n")),
  );
const mantik: K = {
  ad: "AND, OR ve NOT",
  not: NOT,
  girdiler: [
    {
      id: "op",
      ad: "Bağlaç",
      tur: "sec",
      v: "AND",
      sec: [
        ["AND", "AND (ikisi de)"],
        ["OR", "OR (en az biri)"],
        ["NOT", "NOT (şehri Ankara olmayan)"],
      ],
    },
    { id: "n", ad: "Ortalama en az (0-4)", tur: "sayi", v: 3, min: 0, max: 4 },
  ],
  tahmin: (p) => ({
    soru: "Sonuçta kaç satır kalır?",
    cevap: String(OGR.filter((r) => mantikF(p)(r)).length),
    neden:
      p.op === "NOT"
        ? "Şehri NULL olan öğrenci için koşul “bilinmiyor”dur. NOT bunu doğruya çevirmez; satır gelmez."
        : p.op === "AND"
          ? "AND için iki koşul da doğru olmalıdır."
          : "OR için bir koşulun doğru olması yeter; diğeri bilinmiyor olsa bile.",
  }),
  gorevler: [
    {
      metin: "Ankara’da yaşayan ya da ortalaması en az 3 olanları getir.",
      ipucu: "“ya da” hangi bağlaçtır?",
      tamam: (p) => p.op === "OR" && p.n === 3,
    },
    {
      metin: "Ankara’daki iki öğrenci de AND ile gelsin.",
      ipucu: "Ortalama sınırını 2.10’un altına indir.",
      tamam: (p) => p.op === "AND" && sayi(p, "n") <= 2,
    },
  ],
  hesapla(p) {
    const n = sayi(p, "n");
    const op = String(p.op);
    const { ek, bitir } = sahneci();
    const veri = kisa(OGR);
    ek(1, "Koşul her satır için ayrı ayrı değerlendirilir.", [
      T(tablo("Ogrenci", OS, veri)),
    ]);
    const { kalan } = suz(ek, 2, "Ogrenci", OS, veri, mantikF(p), (r, b) => {
      const a = y3(kosulA(r));
      return op === "NOT"
        ? `Şehir ${yaz(r[2] ?? null)}: “Ankara mı?” ${a}. NOT ile **${y3(b)}**. ${b ? "Satır kalır." : "Satır gelmez."}`
        : `Şehir ${yaz(r[2] ?? null)}: ${a}. Ortalama ${yaz(r[3] ?? null)}: ${y3(kosulB(r, n))}. ${op} sonucu **${y3(b)}**. ${b ? "Satır kalır." : "Satır gelmez."}`;
    });
    ek(
      [0, 1, 2],
      `${kalan.length} satır kaldı. WHERE yalnız sonucu **doğru** olan satırı alır; yanlış da bilinmiyor da elenir.`,
      [T(tablo("Sonuç", OS, kalan, undefined, "Hiç satır kalmadı."))],
    );
    return {
      kod: [
        "SELECT OgrenciNo, Ad, Sehir, Ortalama",
        "FROM Ogrenci",
        op === "NOT"
          ? "WHERE NOT Sehir = N'Ankara';"
          : `WHERE Sehir = N'Ankara' ${op} Ortalama >= ${n};`,
      ],
      adimlar: bitir({ sonuc: kalan }),
    };
  },
};

/** T-SQL’deki % ve _ kuralları; harf büyüklüğü Türkçe kurala göre önemsizdir. */
export function likeUyar(metin: string, kalip: string): boolean {
  const m = metin.toLocaleLowerCase("tr");
  const k = kalip.toLocaleLowerCase("tr");
  const dp = Array.from({ length: k.length + 1 }, () =>
    Array<boolean>(m.length + 1).fill(false),
  );
  (dp[0] as boolean[])[0] = true;
  for (let i = 1; i <= k.length; i++)
    for (let j = 0; j <= m.length; j++) {
      const ust = dp[i - 1] as boolean[];
      const su = dp[i] as boolean[];
      su[j] =
        k[i - 1] === "%"
          ? (ust[j] as boolean) || (j > 0 && (su[j - 1] as boolean))
          : j > 0 &&
            (ust[j - 1] as boolean) &&
            (k[i - 1] === "_" || k[i - 1] === m[j - 1]);
    }
  return (dp[k.length] as boolean[])[m.length] as boolean;
}
const like: K = {
  ad: "LIKE ile metin arama",
  not: `${NOT} Büyük ve küçük harf ayrımı veritabanının harf kuralına (collation) bağlıdır; burada ayrım yapılmaz.`,
  girdiler: [
    {
      id: "k",
      ad: "Kalıp",
      tur: "metin",
      v: "%e%",
      enCok: 10,
      izin: "[A-Za-zÇĞİÖŞÜçğıöşü%_]+",
      kural: "1 ile 10 arasında karakter yaz; harf, % ve _ kullan.",
    },
  ],
  tahmin: (p) => ({
    soru: "Sonuçta kaç öğrenci kalır?",
    cevap: String(
      OGR.filter((r) => likeUyar(String(r[1]), String(p.k))).length,
    ),
    neden:
      "% yerine hiç ya da istediğin kadar karakter, _ yerine tam bir karakter gelir. Kalıp metnin tamamına uymalıdır.",
  }),
  gorevler: [
    {
      metin: "Yalnız adı tam üç harfli öğrenciyi bul.",
      ipucu: "Her _ tam bir karakterdir.",
      tamam: (p) => p.k === "___",
    },
    {
      metin: "Yalnız Z ile başlayan adları bul.",
      ipucu: "Önce harf, sonra “gerisi ne olursa olsun”.",
      tamam: (p) => String(p.k).toLocaleLowerCase("tr") === "z%",
    },
  ],
  hesapla(p) {
    const k = String(p.k);
    const { ek, bitir } = sahneci();
    const s = ["OgrenciNo", "Ad"];
    const veri = al(Ogrenci, ...s);
    ek(
      2,
      `Kalıp karakter karakter okunur. **%** sıfır ya da daha çok karakter, **_** tam bir karakter demektir.`,
      [
        {
          t: "sira",
          ad: "Kalıp",
          o: [...k].map((c) => ({
            v: c,
            alt: c === "%" ? "0 veya çok" : c === "_" ? "tam 1" : "aynı harf",
          })),
        },
      ],
    );
    const { kalan } = suz(
      ek,
      2,
      "Ogrenci",
      s,
      veri,
      (r) => likeUyar(String(r[1]), k),
      (r, b) =>
        `**${r[1]}** (${[...String(r[1])].length} harf) kalıba ${b ? "**uyar**. Satır kalır." : "**uymaz**. Satır gelmez."}`,
    );
    ek(
      [0, 1, 2],
      /[%_]/.test(k)
        ? `${kalan.length} satır kaldı. Kalıp metnin tamamına uymalıdır. % sıfır veya daha çok karakteri, _ tam bir karakteri karşılar.`
        : `${kalan.length} satır kaldı. Kalıpta % ya da _ yok; LIKE bu durumda metnin **tamamını** arar.`,
      [T(tablo("Sonuç", s, kalan, undefined, "Kalıba uyan ad yok."))],
    );
    return {
      kod: ["SELECT OgrenciNo, Ad", "FROM Ogrenci", `WHERE Ad LIKE N'${k}';`],
      adimlar: bitir({ sonuc: kalan }),
    };
  },
};

const aralik: K = {
  ad: "BETWEEN ve IN",
  not: NOT,
  girdiler: [
    {
      id: "t",
      ad: "Koşul türü",
      tur: "sec",
      v: "BETWEEN",
      sec: [
        ["BETWEEN", "BETWEEN (aralık)"],
        ["IN", "IN (liste)"],
      ],
    },
    { id: "a", ad: "Birinci değer (1-4)", tur: "sayi", v: 1, min: 1, max: 4 },
    { id: "b", ad: "İkinci değer (1-4)", tur: "sayi", v: 3, min: 1, max: 4 },
  ],
  tahmin: (p) => ({
    soru: "Sonuçta kaç satır kalır?",
    cevap: String(aralikSonuc(p).length),
    neden:
      p.t === "IN"
        ? "IN yalnız listede yazan değerleri alır; aradakiler gelmez."
        : sayi(p, "a") > sayi(p, "b")
          ? "BETWEEN’de önce küçük, sonra büyük değer yazılır. Ters yazılırsa hiçbir değer uymaz."
          : "BETWEEN iki ucu da kapsar: küçük değere eşit ya da büyük, büyük değere eşit ya da küçük.",
  }),
  gorevler: [
    {
      metin: "Yalnız 1. ve 4. sınıfları getir, aradakiler gelmesin.",
      ipucu: "Bu bir aralık değil, listedir.",
      tamam: (p) =>
        p.t === "IN" &&
        sayi(p, "a") + sayi(p, "b") === 5 &&
        p.a !== 2 &&
        p.a !== 3,
    },
    {
      metin: "BETWEEN hiçbir satır getirmesin.",
      ipucu: "Uçları ters yaz.",
      tamam: (p) => p.t === "BETWEEN" && sayi(p, "a") > sayi(p, "b"),
    },
  ],
  hesapla(p) {
    const s = ["OgrenciNo", "Ad", "Sinif"];
    const veri = al(Ogrenci, ...s);
    const [a, b] = [sayi(p, "a"), sayi(p, "b")];
    const ara = p.t === "BETWEEN";
    const { ek, bitir } = sahneci();
    ek(
      2,
      ara
        ? `BETWEEN ${a} AND ${b}, **Sinif >= ${a} AND Sinif <= ${b}** yazmanın kısa yoludur.`
        : `IN (${a}, ${b}), **Sinif = ${a} OR Sinif = ${b}** yazmanın kısa yoludur.`,
      [
        {
          t: "sira",
          ad: "Uyan sınıflar",
          o: [1, 2, 3, 4].map((n) => {
            const u = ara ? n >= a && n <= b : n === a || n === b;
            return { v: n, rol: u ? "hedef" : null, alt: u ? "uyar" : "uymaz" };
          }),
        },
      ],
    );
    const f = (r: Satir) => {
      const v = Number(r[2]);
      return ara ? v >= a && v <= b : v === a || v === b;
    };
    const { kalan } = suz(
      ek,
      2,
      "Ogrenci",
      s,
      veri,
      f,
      (r, u) =>
        `${r[1]}, ${r[2]}. sınıf: ${u ? "**uyar**, satır kalır." : "**uymaz**, satır gelmez."}`,
    );
    ek(
      [0, 1, 2],
      ara && a > b
        ? `Hiçbir sayı hem ${a} değerinden büyük ya da eşit hem ${b} değerinden küçük ya da eşit olamaz. SQL hata vermez, **boş sonuç** döner.`
        : `${kalan.length} satır kaldı. ${ara ? "İki uç da **dahildir**." : "Listedeki sıranın önemi yoktur."}`,
      [T(tablo("Sonuç", s, kalan, undefined, "Hiç satır kalmadı."))],
    );
    return {
      kod: [
        "SELECT OgrenciNo, Ad, Sinif",
        "FROM Ogrenci",
        ara
          ? `WHERE Sinif BETWEEN ${a} AND ${b};`
          : `WHERE Sinif IN (${a}, ${b});`,
      ],
      adimlar: bitir({ sonuc: kalan }),
    };
  },
};
const aralikSonuc = (p: Degerler) => {
  const [a, b] = [sayi(p, "a"), sayi(p, "b")];
  return al(Ogrenci, "Sinif").filter(([v]) =>
    p.t === "BETWEEN" ? Number(v) >= a && Number(v) <= b : v === a || v === b,
  );
};

const OZET: Record<string, string> = {
  yildiz: "COUNT(*)",
  sutun: "COUNT(Ortalama)",
  sum: "SUM(Ortalama)",
  avg: "AVG(Ortalama)",
  min: "MIN(Ortalama)",
  max: "MAX(Ortalama)",
};
/** decimal(3,2) toplamı kayan nokta hatası olmadan, yüzde birlik tam sayıyla yapılır. */
const yuzluk = (l: Satir[]) =>
  l.flatMap((r) => (r[0] === null ? [] : [Math.round(Number(r[0]) * 100)]));
const ozetDeger = (f: string, l: Satir[]): Hucre => {
  const v = yuzluk(l);
  if (f === "yildiz") return l.length;
  if (f === "sutun") return v.length;
  if (!v.length) return null;
  const t = v.reduce((a, b) => a + b, 0);
  if (f === "sum") return t / 100;
  if (f === "avg") return t / v.length / 100;
  return (f === "min" ? Math.min(...v) : Math.max(...v)) / 100;
};
/** SQL Server decimal ortalamasını en az altı basamakla ve kalanı keserek gösterir. */
const ozetYaz = (f: string, h: Hucre) =>
  f === "avg" && h !== null
    ? (Math.trunc(Number(h) * 1e6 + 1e-6) / 1e6).toFixed(6)
    : f === "yildiz" || f === "sutun"
      ? String(h)
      : h === null
        ? "NULL"
        : Number(h).toFixed(2);
const ozetVeri = (p: Degerler) =>
  OGR.filter((r) => p.sehir === "hepsi" || r[2] === p.sehir).map((r) => [
    r[3] ?? null,
  ]);
const ozet: K = {
  ad: "COUNT, SUM, AVG, MIN ve MAX",
  not: NOT,
  girdiler: [
    {
      id: "f",
      ad: "İşlev",
      tur: "sec",
      v: "sutun",
      sec: Object.entries(OZET),
    },
    {
      id: "sehir",
      ad: "Hangi öğrenciler",
      tur: "sec",
      v: "hepsi",
      sec: [
        ["hepsi", "Hepsi"],
        ["İzmir", "İzmir’dekiler"],
        ["Konya", "Konya’dakiler"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru:
      p.f === "avg"
        ? "Hesaba kaç değer girer?"
        : "Sonuç ne olur? (sonuç yoksa NULL yaz)",
    cevap:
      p.f === "avg"
        ? String(yuzluk(ozetVeri(p)).length)
        : ozetYaz(String(p.f), ozetDeger(String(p.f), ozetVeri(p))),
    neden:
      p.f === "yildiz"
        ? "COUNT(*) satırları sayar; içindeki NULL’a bakmaz."
        : "Sütun adı verilen özet fonksiyonları NULL değerleri atlar.",
  }),
  gorevler: [
    {
      metin: "NULL olsa da bütün öğrencileri say: 7.",
      ipucu: "Sütunu değil, satırı say.",
      tamam: (p) => p.f === "yildiz" && p.sehir === "hepsi",
    },
    {
      metin: "Toplamı NULL çıkar.",
      ipucu: "Ortalaması girilmemiş tek öğrencinin olduğu şehri seç.",
      tamam: (p) => p.f === "sum" && p.sehir === "Konya",
    },
  ],
  hesapla(p) {
    const f = String(p.f);
    const veri = ozetVeri(p);
    const h = ozetDeger(f, veri);
    const { ek, bitir } = sahneci();
    const s = ["Ortalama"];
    ek(
      [1, ...(p.sehir === "hepsi" ? [] : [2])],
      `Hesaba girecek ${veri.length} satır belirlenir. Özet fonksiyonu bu satırlardan **tek değer** üretir.`,
      [T(tablo("Satırlar", s, veri))],
    );
    const d: (SatirIsareti | null)[] = veri.map(() => null);
    let sayac = 0;
    let top = 0;
    let uc: number | null = null;
    veri.forEach((r, i) => {
      const at = f !== "yildiz" && r[0] === null;
      d[i] = at ? "elendi" : "gecti";
      const v = Math.round(Number(r[0]) * 100);
      if (!at) {
        sayac++;
        top += v;
        uc = uc === null ? v : f === "min" ? Math.min(uc, v) : Math.max(uc, v);
      }
      const ara: Kutucuk[] =
        f === "yildiz" || f === "sutun"
          ? [{ ad: "sayaç", v: sayac }]
          : f === "min" || f === "max"
            ? [
                {
                  ad: f === "min" ? "en küçük" : "en büyük",
                  v: uc === null ? null : (uc / 100).toFixed(2),
                },
              ]
            : [
                { ad: "toplam", v: (top / 100).toFixed(2) },
                ...(f === "avg" ? [{ ad: "değer sayısı", v: sayac }] : []),
              ];
      ek(
        0,
        at
          ? "Değer **NULL**: atlanır. Sıfır sayılmaz."
          : f === "yildiz"
            ? `${i + 1}. satır sayılır.${r[0] === null ? " Ortalaması NULL olsa da satır vardır." : ""}`
            : `**${yaz(r[0] ?? null)}** hesaba katılır.`,
        [T(tablo("Satırlar", s, veri, d)), kutu(...ara)],
      );
    });
    ek(
      0,
      h === null
        ? "Hesaba katılacak hiç değer yok. Sonuç 0 değil, **NULL** olur."
        : f === "avg"
          ? `Toplam ${(top / 100).toFixed(2)}, değer sayısı ${sayac}. Ortalama **${ozetYaz(f, h)}**. Bölme satır sayısına değil, NULL olmayan değer sayısına yapılır.`
          : `Sonuç tek satır ve tek sütundur: **${ozetYaz(f, h)}**.`,
      [T(tablo("Sonuç", ["Sonuc"], [[h === null ? null : ozetYaz(f, h)]]))],
    );
    return {
      kod: [
        `SELECT ${OZET[f]} AS Sonuc`,
        p.sehir === "hepsi" ? "FROM Ogrenci;" : "FROM Ogrenci",
        ...(p.sehir === "hepsi" ? [] : [`WHERE Sehir = N'${p.sehir}';`]),
      ],
      adimlar: bitir({ sonuc: [[h]] }),
    };
  },
};

const GS = ["BolumId", "Ortalama"];
const gruplar = (min: number, enAz: number) => {
  const l = al(Ogrenci, "BolumId", "Ortalama", "Sinif").filter(
    (r) => Number(r[2]) >= min,
  );
  const m = new Map<Hucre, Satir[]>();
  for (const r of l) m.set(r[0] ?? null, [...(m.get(r[0] ?? null) ?? []), r]);
  const hepsi = [...m]
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([k, v]) => [k, v.length, v.filter((r) => r[1] !== null).length]);
  return { l, m, hepsi, son: hepsi.filter((r) => Number(r[1]) >= enAz) };
};
const groupBy: K = {
  ad: "GROUP BY ile gruplama",
  not: NOT,
  girdiler: [
    {
      id: "min",
      ad: "WHERE: en küçük sınıf (1-4)",
      tur: "sayi",
      v: 1,
      min: 1,
      max: 4,
    },
  ],
  tahmin: (p) => ({
    soru: "Sonuç kaç satır olur?",
    cevap: String(gruplar(sayi(p, "min"), 0).hepsi.length),
    neden:
      "Her farklı BolumId için bir grup, her grup için tek bir sonuç satırı oluşur.",
  }),
  gorevler: [
    {
      metin: "Üç grup dursun ama her grupta tek öğrenci kalsın.",
      ipucu:
        "WHERE, gruplar kurulmadan önce satır eler. Sınıf alt sınırını artır.",
      tamam: (p) =>
        gruplar(sayi(p, "min"), 0)
          .hepsi.map((r) => r[1])
          .join() === "1,1,1",
    },
    {
      metin: "Tek grup kalsın.",
      ipucu: "4. sınıfta kaç öğrenci var?",
      tamam: (p) => gruplar(sayi(p, "min"), 0).hepsi.length === 1,
    },
  ],
  hesapla(p) {
    const min = sayi(p, "min");
    const { l, m, hepsi } = gruplar(min, 0);
    const { ek, bitir } = sahneci();
    const S = ["BolumId", "OgrenciSayisi"];
    const g = (n: number): TabloParcasi[] =>
      hepsi.slice(0, n).map(([k]) =>
        tablo(
          `Grup: BolumId ${k}`,
          GS,
          (m.get(k ?? null) ?? []).map((r) => r.slice(0, 2)),
        ),
      );
    ek(
      [1, 2],
      `WHERE önce çalışır: sınıfı en az ${min} olan ${l.length} satır kalır.`,
      [
        T(
          tablo(
            "Kalan satırlar",
            GS,
            l.map((r) => r.slice(0, 2)),
          ),
        ),
      ],
    );
    hepsi.forEach(([k, n], i) => {
      ek(
        3,
        `BolumId değeri **${k}** olan satırlar tek grupta toplanır: ${n} satır.`,
        [T(...g(i + 1))],
      );
    });
    const son = hepsi.map((r) => r.slice(0, 2));
    ek(
      0,
      "Her grup **tek satıra** iner. COUNT(*) grubun içindeki satırları sayar.",
      [T(tablo("Sonuç", S, son))],
    );
    ek(
      0,
      "Bu sorguda **Ad** gruplama sütunu değildir. Onu SELECT’e tek başına eklersen SQL Server hata verir. Bir grupta birden çok ad olabilir.",
      [T(tablo("Sonuç", S, son))],
    );
    return {
      kod: [
        "SELECT BolumId, COUNT(*) AS OgrenciSayisi",
        "FROM Ogrenci",
        `WHERE Sinif >= ${min}`,
        "GROUP BY BolumId;",
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

const having: K = {
  ad: "WHERE ve HAVING farkı",
  not: NOT,
  girdiler: [
    {
      id: "min",
      ad: "WHERE: en küçük sınıf (1-4)",
      tur: "sayi",
      v: 1,
      min: 1,
      max: 4,
    },
    {
      id: "n",
      ad: "HAVING: en az kişi (1-4)",
      tur: "sayi",
      v: 2,
      min: 1,
      max: 4,
    },
  ],
  tahmin: (p) => ({
    soru: "Sonuç kaç satır olur?",
    cevap: String(gruplar(sayi(p, "min"), sayi(p, "n")).son.length),
    neden:
      "WHERE satırları gruplamadan önce, HAVING ise grupları gruplamadan sonra eler.",
  }),
  gorevler: [
    {
      metin: "Yalnız üç öğrencisi olan bölüm kalsın.",
      ipucu: "Satır eleme; grubu ele.",
      tamam: (p) => p.min === 1 && p.n === 3,
    },
    {
      metin: "WHERE satır bıraksın ama HAVING bütün grupları elesin.",
      ipucu: "Önce satır sayısını azalt, sonra grupta çok kişi iste.",
      tamam: (p) => {
        const g = gruplar(sayi(p, "min"), sayi(p, "n"));
        return g.l.length > 0 && g.son.length === 0;
      },
    },
  ],
  hesapla(p) {
    const [min, n] = [sayi(p, "min"), sayi(p, "n")];
    const { l, hepsi, son } = gruplar(min, n);
    const { ek, bitir } = sahneci();
    const A = ["FROM", "WHERE", "GROUP BY", "HAVING", "SELECT"];
    const y = (i: number) => yol("Anlam sırası", A, i);
    const S = ["BolumId", "OgrenciSayisi"];
    const satir = al(Ogrenci, "OgrenciNo", "BolumId", "Sinif");
    const SS = ["OgrenciNo", "BolumId", "Sinif"];
    ek(
      1,
      "Yazılış sırası ile anlam sırası farklıdır. Anlamak için FROM ile başla.",
      [y(0), T(tablo("Ogrenci", SS, satir))],
    );
    ek(
      2,
      `**WHERE satır eler.** Sınıfı ${min} değerinden küçük olanlar gruplara hiç girmez. ${l.length} satır kaldı.`,
      [
        y(1),
        T(
          tablo(
            "Ogrenci",
            SS,
            satir,
            satir.map((r) => (Number(r[2]) >= min ? "gecti" : "elendi")),
          ),
        ),
      ],
    );
    const grup = hepsi.map((r) => r.slice(0, 2));
    // Satırlar grup sırasına dizilir; hangi satırın hangi sayıya girdiği böyle izlenir.
    const dizili = satir
      .filter((r) => Number(r[2]) >= min)
      .sort((a, b) => Number(a[1]) - Number(b[1]));
    const gNo = (r: Satir) => grup.findIndex((x) => x[0] === r[1]);
    const satirlar = (kalan: (g: number) => boolean): TabloParcasi => ({
      ...tablo(
        "Gruplanan satırlar",
        SS,
        dizili,
        dizili.map((r) => (kalan(gNo(r)) ? null : "elendi")),
      ),
      g: dizili.map(gNo),
    });
    const numarali = (d?: (SatirIsareti | null)[]): TabloParcasi => ({
      ...tablo("Gruplar", S, grup, d),
      g: grup.map((_, n) => n),
    });
    ek(3, "Kalan satırlar BolumId değerine göre gruplanır ve sayılır.", [
      y(2),
      T(
        satirlar(() => true),
        numarali(),
      ),
    ]);
    ek(
      4,
      `**HAVING grup eler.** Kişi sayısı en az ${n} olmayan grup sonuca girmez.`,
      [
        y(3),
        T(
          satirlar((g) => Number(grup[g]?.[1]) >= n),
          numarali(grup.map((r) => (Number(r[1]) >= n ? "gecti" : "elendi"))),
        ),
      ],
    );
    const sonuc = son.map((r) => r.slice(0, 2));
    ek(
      0,
      `Sonuç ${sonuc.length} satırdır. COUNT(*) WHERE içine yazılamaz; WHERE çalışırken **gruplar daha oluşmamıştır**.`,
      [y(4), T(tablo("Sonuç", S, sonuc, undefined, "Koşula uyan grup yok."))],
    );
    return {
      kod: [
        "SELECT BolumId, COUNT(*) AS OgrenciSayisi",
        "FROM Ogrenci",
        `WHERE Sinif >= ${min}`,
        "GROUP BY BolumId",
        `HAVING COUNT(*) >= ${n};`,
      ],
      adimlar: bitir({ sonuc }),
    };
  },
};

const birlesim = (tur: string): Satir[] => {
  const c = al(Calisan, "AdSoyad", "DepartmanId");
  const d: Satir[] = [
    [1, "Satış"],
    [2, "Yazılım"],
    [3, "İnsan Kaynakları"],
    [4, "Hukuk"],
  ];
  const r: Satir[] = [];
  for (const [ad, id] of c) {
    const e = d.find((x) => x[0] === id && id !== null);
    if (e) r.push([ad ?? null, e[1] ?? null]);
    else if (tur === "LEFT" || tur === "FULL") r.push([ad ?? null, null]);
  }
  if (tur === "RIGHT" || tur === "FULL")
    for (const e of d)
      if (!c.some((x) => x[1] === e[0])) r.push([null, e[1] ?? null]);
  return r;
};
const disBirlesim: K = {
  ad: "RIGHT ve FULL JOIN",
  not: `${NOT} Örnek için Departman tablosuna çalışanı olmayan “Hukuk” eklendi.`,
  girdiler: [
    {
      id: "tur",
      ad: "Birleştirme türü",
      tur: "sec",
      v: "RIGHT",
      sec: [
        ["INNER", "INNER JOIN"],
        ["LEFT", "LEFT JOIN"],
        ["RIGHT", "RIGHT JOIN"],
        ["FULL", "FULL OUTER JOIN"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru: "Sonuç kaç satır olur?",
    cevap: String(birlesim(String(p.tur)).length),
    neden:
      "5 çalışanın departmanı var. Tolga Bal’ın departmanı yok, Hukuk’un çalışanı yok. Hangilerinin geleceğini birleştirme türü belirler.",
  }),
  gorevler: [
    {
      metin: "Hem departmansız çalışan hem çalışansız departman görünsün.",
      ipucu: "İki tarafın da eşleşmeyenleri gelmeli.",
      tamam: (p) => p.tur === "FULL",
    },
    {
      metin: "Eşleşmeyen hiç kimse görünmesin.",
      ipucu: "Yalnız iki tarafta da karşılığı olanlar.",
      tamam: (p) => p.tur === "INNER",
    },
  ],
  hesapla(p) {
    const tur = String(p.tur);
    const c = al(Calisan, "AdSoyad", "DepartmanId");
    const d: Satir[] = [
      [1, "Satış"],
      [2, "Yazılım"],
      [3, "İnsan Kaynakları"],
      [4, "Hukuk"],
    ];
    const CS = ["AdSoyad", "DepartmanId"];
    const DSu = ["DepartmanId", "Ad"];
    const S = ["Calisan", "Departman"];
    const { ek, bitir } = sahneci();
    ek(
      [1, 2],
      "**Sol** tablo FROM’da, **sağ** tablo JOIN’de yazılandır. İki tarafta da eşi olmayan birer kayıt var.",
      [T(tablo("Sol: Calisan", CS, c), tablo("Sağ: Departman", DSu, d))],
    );
    const son = birlesim(tur);
    const ic = birlesim("INNER");
    /** 0: yalnız eşleşenler, 1: eşi olmayan sol satır, 2: eşi olmayan sağ satır belirgin. */
    const bag = (asama: 0 | 1 | 2): Parca => ({
      t: "esle",
      sol: tablo("Sol: Calisan", CS, c),
      sag: tablo("Sağ: Departman", DSu, d),
      c: [
        ...c.flatMap((r, a): Cizgi[] => {
          const b = d.findIndex((x) => x[0] === r[1]);
          if (b >= 0) return [{ a, b, e: asama === 0 }];
          return asama === 1 ? [{ a, b: null, e: true }] : [];
        }),
        ...(asama === 2 ? [{ a: null, b: 3, e: true }] : []),
      ],
    });
    ek(
      3,
      `ON koşulu eşleşen çiftleri bulur: **${ic.length} satır**. INNER JOIN burada durur.`,
      [bag(0), T(tablo("Eşleşenler", S, ic))],
    );
    ek(
      2,
      tur === "LEFT" || tur === "FULL"
        ? "Soldaki eşleşmeyen kayıt korunur: **Tolga Bal** gelir, Departman **NULL** olur."
        : "Soldaki eşleşmeyen kayıt (Tolga Bal) **alınmaz**.",
      [
        bag(1),
        T(
          tablo(
            "Şu ana kadar",
            S,
            tur === "LEFT" || tur === "FULL" ? birlesim("LEFT") : ic,
          ),
        ),
      ],
    );
    ek(
      2,
      tur === "RIGHT" || tur === "FULL"
        ? "Sağdaki eşleşmeyen kayıt korunur: **Hukuk** gelir, Calisan **NULL** olur."
        : "Sağdaki eşleşmeyen kayıt (Hukuk) **alınmaz**.",
      [bag(2), T(tablo("Şu ana kadar", S, son))],
    );
    ek(
      0,
      `Sonuç ${son.length} satır. ${tur === "RIGHT" ? "Tabloların yerini değiştirip LEFT JOIN yazmak **aynı satırları** verir; okuması daha kolaydır." : "Tablodaki NULL ile birleştirmenin eklediği NULL aynı görünür; ikisini karıştırma."}`,
      [T(tablo("Sonuç", S, son))],
    );
    return {
      kod: [
        "SELECT c.AdSoyad AS Calisan, d.Ad AS Departman",
        "FROM Calisan AS c",
        `${tur === "FULL" ? "FULL OUTER" : tur} JOIN Departman AS d`,
        "  ON c.DepartmanId = d.DepartmanId;",
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

const CM = al(Calisan, "AdSoyad", "DepartmanId", "Maas");
const altF = (p: Degerler) => {
  const ic = p.kap === "hepsi" ? CM : CM.filter((r) => r[1] === 1);
  const v = ic.map((r) => Number(r[2]));
  const o =
    p.f === "MAX"
      ? Math.max(...v)
      : p.f === "MIN"
        ? Math.min(...v)
        : v.reduce((a, b) => a + b, 0) / v.length;
  return {
    ic,
    o,
    son: CM.filter((r) =>
      p.f === "AVG" ? Number(r[2]) > o : Number(r[2]) === o,
    ).map((r) => [r[0], r[2]] as Satir),
  };
};
const altSorgu: K = {
  ad: "Alt sorgu",
  not: NOT,
  girdiler: [
    {
      id: "f",
      ad: "Aranan",
      tur: "sec",
      v: "AVG",
      sec: [
        ["AVG", "Ortalamadan yüksek maaşlar"],
        ["MAX", "En yüksek maaş"],
        ["MIN", "En düşük maaş"],
      ],
    },
    {
      id: "kap",
      ad: "İç sorgunun kapsamı",
      tur: "sec",
      v: "hepsi",
      sec: [
        ["hepsi", "Bütün çalışanlar"],
        ["satis", "Yalnız Satış (DepartmanId 1)"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru: "Dış sorgu kaç satır getirir?",
    cevap: String(altF(p).son.length),
    neden:
      "İç sorgu tek bir sayı üretir. Dış sorgu her çalışanın maaşını bu sayıyla karşılaştırır.",
  }),
  gorevler: [
    {
      metin: "En çok maaş alan çalışanı bul.",
      ipucu: "İç sorgu bütün çalışanlara bakmalı.",
      tamam: (p) => p.f === "MAX" && p.kap === "hepsi",
    },
    {
      metin: "Satış’ın en yüksek maaşını iki kişinin aldığını göster.",
      ipucu: "İç sorgu daralınca dış sorgu yine herkese bakar.",
      tamam: (p) => p.f === "MAX" && p.kap === "satis",
    },
  ],
  hesapla(p) {
    const { ic, o, son } = altF(p);
    const f = String(p.f);
    const { ek, bitir } = sahneci();
    const S = ["AdSoyad", "Maas"];
    const veri = CM.map((r) => [r[0], r[2]] as Satir);
    const icKod = `SELECT ${f}(Maas) FROM Calisan${p.kap === "hepsi" ? "" : " WHERE DepartmanId = 1"}`;
    const okunur = Number.isInteger(o) ? String(o) : o.toFixed(2);
    ek(3, "Önce **parantezin içindeki** sorguyu tek başına düşün.", [
      T(
        tablo(
          "İç sorgunun okuduğu satırlar",
          S,
          ic.map((r) => [r[0], r[2]] as Satir),
        ),
      ),
    ]);
    ek(3, `İç sorgu tek değer üretir: **${okunur}**.`, [
      kutu({ ad: `${f}(Maas)`, v: okunur, rol: "kaynak" }),
    ]);
    ek(
      2,
      `Bu değer parantezin yerine konmuş gibi düşün: Maas ${f === "AVG" ? ">" : "="} ${okunur}. Dış sorgu **bütün** çalışanlara bakar.`,
      [
        T(
          tablo(
            "Calisan",
            S,
            veri,
            veri.map((r) =>
              son.some((x) => x[0] === r[0]) ? "gecti" : "elendi",
            ),
          ),
        ),
      ],
    );
    ek(
      [0, 1, 2, 3],
      `${son.length} satır geldi. Alt sorgu karşılaştırma değerini güncel verilerden bulur. Elle yazılan sabit değer zamanla geçersiz kalabilir.`,
      [T(tablo("Sonuç", S, son))],
    );
    return {
      kod: [
        "SELECT AdSoyad, Maas",
        "FROM Calisan",
        `WHERE Maas ${f === "AVG" ? ">" : "="}`,
        `  (${icKod});`,
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

/* Veri değiştiren konular: tablonun son hâli `sonuc` içinde verilir. */
const BS = ["BolumId", "Ad"];
const BV = al(Bolum, ...BS);
const bolumEkle: K = {
  ad: "INSERT ile kayıt ekleme",
  not: `${NOT} Buradaki tablo yalnız ekrandaki örnektir; hiçbir veritabanı değişmez.`,
  girdiler: [
    { id: "id", ad: "BolumId (1-9)", tur: "sayi", v: 5, min: 1, max: 9 },
    {
      id: "ad",
      ad: "Bölüm adı",
      tur: "metin",
      v: "Tarih",
      enCok: 20,
      izin: "[A-Za-zÇĞİÖŞÜçğıöşü ]+",
      kural: "yalnız harf ve boşluk kullan, boş bırakma.",
    },
  ],
  tahmin: (p) => ({
    soru: "Komuttan sonra tabloda kaç satır olur?",
    cevap: String(sayi(p, "id") <= 4 ? 4 : 5),
    neden:
      sayi(p, "id") <= 4
        ? "Bu BolumId zaten var. Birincil anahtar tekrar edemez; ekleme bütünüyle reddedilir."
        : "INSERT tabloya bir satır ekler; eski satırlar aynı kalır.",
  }),
  gorevler: [
    {
      metin: "Birincil anahtar hatası oluştur.",
      ipucu: "Tabloda olan bir numara dene.",
      tamam: (p) => sayi(p, "id") <= 4,
    },
    {
      metin: "7 numaralı Fizik bölümünü ekle.",
      ipucu: "Değerler sütunlarla aynı sırada yazılır.",
      tamam: (p) =>
        p.id === 7 && String(p.ad).trim().toLocaleLowerCase("tr") === "fizik",
    },
  ],
  hesapla(p) {
    const id = sayi(p, "id");
    const ad = String(p.ad);
    const cakisma = BV.some((r) => r[0] === id);
    const { ek, bitir } = sahneci();
    ek(0, "Hangi tabloya ve **hangi sütunlara** yazılacağı söylenir.", [
      T(tablo("Bolum", BS, BV)),
    ]);
    ek(
      1,
      "Değerler sütunlarla **aynı sırada** eşleşir. Metnin önündeki N, Türkçe harflerin bozulmadan saklanmasını sağlar.",
      [kutu({ ad: "BolumId", v: id }, { ad: "Ad", v: ad })],
    );
    ek(
      1,
      cakisma
        ? `**${id}** numarası tabloda zaten var. Birincil anahtar tekrar edemez.`
        : `Birincil anahtar denetlenir: **${id}** tabloda yok, kullanılabilir.`,
      [
        T(
          tablo(
            "Bolum",
            BS,
            BV,
            BV.map((r) => (r[0] === id ? "elendi" : null)),
          ),
        ),
      ],
    );
    const son = cakisma ? BV : [...BV, [id, ad]];
    ek(
      [0, 1],
      cakisma
        ? "Komut hata verir ve **hiçbir satır eklenmez**. Var olan satır da değişmez."
        : "Yeni satır eklendi. Satırların sorgudaki sırası garanti değildir; sıra istiyorsan ORDER BY yaz.",
      [
        T(
          tablo(
            "Bolum (sonra)",
            BS,
            son,
            son.map((r) => (!cakisma && r[0] === id ? "gecti" : null)),
          ),
        ),
      ],
    );
    return {
      kod: ["INSERT INTO Bolum (BolumId, Ad)", `VALUES (${id}, N'${ad}');`],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

const US = ["UrunId", "Ad", "Stok"];
const UV: Satir[] = [
  [1, "Ayran", 40],
  [2, "Maden suyu", 0],
  [3, "Pirinç", 25],
  [4, "Makarna", 60],
];
const UK: Record<string, { sql: string | null; f: (r: Satir) => boolean }> = {
  bir: { sql: "UrunId = 1", f: (r) => r[0] === 1 },
  bos: { sql: "Stok = 0", f: (r) => r[2] === 0 },
  yok: { sql: "UrunId = 99", f: () => false },
  hepsi: { sql: null, f: () => true },
};
const US_GIRDI = {
  id: "w",
  ad: "WHERE koşulu",
  tur: "sec" as const,
  v: "bir",
  sec: [
    ["bir", "UrunId = 1"],
    ["bos", "Stok = 0"],
    ["yok", "UrunId = 99 (böyle ürün yok)"],
    ["hepsi", "WHERE yazılmamış"],
  ] as [string, string][],
};
const etki = (p: Degerler) => UV.filter((r) => UK[String(p.w)]?.f(r)).length;
const update: K = {
  ad: "UPDATE ile güncelleme",
  not: `${NOT} Buradaki tablo yalnız ekrandaki örnektir; hiçbir veritabanı değişmez.`,
  girdiler: [
    { id: "n", ad: "Yeni stok (0-99)", tur: "sayi", v: 10, min: 0, max: 99 },
    US_GIRDI,
  ],
  tahmin: (p) => ({
    soru: "Kaç satır güncellenir?",
    cevap: String(etki(p)),
    neden:
      p.w === "hepsi"
        ? "WHERE yoksa UPDATE tablodaki her satırı değiştirir."
        : "Yalnız WHERE koşuluna uyan satırlar güncellenir.",
  }),
  gorevler: [
    {
      metin: "Yalnız stoğu biten ürünlerin stoğunu 20 yap.",
      ipucu: "Koşul ürün numarasına değil, stoğa bakmalı.",
      tamam: (p) => p.w === "bos" && p.n === 20,
    },
    {
      metin: "Unutulan WHERE’in ne yaptığını gör.",
      ipucu: "Koşulu kaldır.",
      tamam: (p) => p.w === "hepsi",
    },
  ],
  hesapla(p) {
    const k = UK[String(p.w)] as (typeof UK)[string];
    const n = sayi(p, "n");
    const { ek, bitir } = sahneci();
    const isaret = UV.map((r) => (k.f(r) ? ("etkin" as const) : null));
    const ws = k.sql ? 2 : 1;
    const adet = etki(p);
    ek(0, "UPDATE hangi tablonun değişeceğini söyler.", [
      T(tablo("Urun (önce)", US, UV)),
    ]);
    ek(
      ws,
      k.sql
        ? `WHERE uyan satırları bulur: **${adet} satır**. Alışkanlık edin: aynı WHERE’i önce SELECT ile dene.`
        : "**WHERE yok.** Bu yüzden bütün satırlar seçildi.",
      [T(tablo("Urun (önce)", US, UV, isaret))],
    );
    const son = UV.map((r) => (k.f(r) ? [r[0], r[1], n] : r) as Satir);
    ek(
      1,
      `Seçilen satırlarda Stok **${n}** yapılır. Diğer sütunlara dokunulmaz.`,
      [
        T(
          tablo("Urun (önce)", US, UV, isaret),
          tablo(
            "Urun (sonra)",
            US,
            son,
            UV.map((r) => (k.f(r) ? "gecti" : null)),
          ),
        ),
      ],
    );
    ek(
      ws,
      adet === 0
        ? "Hiç satır uymadı. Bu bir hata değildir; SQL “0 satır etkilendi” der ve tablo aynı kalır."
        : k.sql
          ? `${adet} satır güncellendi. Eski değerler tabloda **saklanmaz**.`
          : "Bütün stoklar aynı sayı oldu ve eski değerler kayboldu. Geri dönüş için **işlem (transaction)** ya da yedek gerekir.",
      [T(tablo("Urun (sonra)", US, son))],
    );
    return {
      kod: [
        "UPDATE Urun",
        `SET Stok = ${n}${k.sql ? "" : ";"}`,
        ...(k.sql ? [`WHERE ${k.sql};`] : []),
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};
const sil: K = {
  ad: "DELETE ile silme",
  not: `${NOT} Buradaki tablo yalnız ekrandaki örnektir; hiçbir veritabanı değişmez.`,
  girdiler: [US_GIRDI],
  tahmin: (p) => ({
    soru: "Komuttan sonra tabloda kaç satır kalır?",
    cevap: String(UV.length - etki(p)),
    neden:
      p.w === "hepsi"
        ? "WHERE yoksa DELETE bütün satırları siler. Boş tablo yerinde kalır."
        : "Yalnız koşula uyan satırlar silinir.",
  }),
  gorevler: [
    {
      metin: "Stoğu biten ürünü sil.",
      ipucu: "Stok sütununa bakan koşulu seç.",
      tamam: (p) => p.w === "bos",
    },
    {
      metin: "Tabloyu yanlışlıkla boşalt ve ne kaldığına bak.",
      ipucu: "En tehlikeli DELETE hangisi?",
      tamam: (p) => p.w === "hepsi",
    },
  ],
  hesapla(p) {
    const k = UK[String(p.w)] as (typeof UK)[string];
    const { ek, bitir } = sahneci();
    const adet = etki(p);
    const ws = k.sql ? 1 : 0;
    const once = UV.map((r) => (k.f(r) ? ("etkin" as const) : null));
    ek(
      0,
      "DELETE **satırın tamamını** siler. Tek bir hücreyi boşaltmak için UPDATE kullanılır.",
      [T(tablo("Urun (önce)", US, UV))],
    );
    ek(
      ws,
      k.sql
        ? `Koşula uyan satırlar bulunur: **${adet} satır**.`
        : "**WHERE yok.** Bütün satırlar silinmek üzere seçildi.",
      [T(tablo("Urun (önce)", US, UV, once))],
    );
    const son = UV.filter((r) => !k.f(r));
    ek(ws, `${adet} satır silinir, ${son.length} satır kalır.`, [
      T(
        tablo(
          "Silinen satırlar",
          US,
          UV,
          UV.map((r) => (k.f(r) ? "elendi" : null)),
        ),
        tablo("Urun (sonra)", US, son, undefined, "Tablo boş."),
      ),
    ]);
    ek(
      ws,
      k.sql
        ? "Silmeden önce aynı koşulu **SELECT** ile çalıştır; gelen satırlar silinecek olanlardır."
        : "Tablonun kendisi durur ama içi boştur. İşlem açık değilse bu satırlar **geri gelmez**.",
      [T(tablo("Urun (sonra)", US, son, undefined, "Tablo boş."))],
    );
    return {
      kod: [
        `DELETE FROM Urun${k.sql ? "" : ";"}`,
        ...(k.sql ? [`WHERE ${k.sql};`] : []),
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

const FS = ["OgrenciNo", "Ad", "BolumId"];
const FV: Satir[] = [
  [101, "Ayşe", 1],
  [102, "Mehmet", 2],
];
const anahtar: K = {
  ad: "Birincil ve yabancı anahtar",
  not: `${NOT} Yabancı anahtarın denetlendiği (FOREIGN KEY kısıtı tanımlı) kabul edilir.`,
  girdiler: [
    {
      id: "no",
      ad: "OgrenciNo (101-109)",
      tur: "sayi",
      v: 103,
      min: 101,
      max: 109,
    },
    { id: "b", ad: "BolumId (1-9)", tur: "sayi", v: 7, min: 1, max: 9 },
  ],
  tahmin: (p) => ({
    soru: "Kayıt eklenir mi? (evet / hayır)",
    cevap: sayi(p, "no") > 102 && sayi(p, "b") <= 4 ? "evet" : "hayır",
    neden:
      "OgrenciNo tabloda olmamalı (birincil anahtar), BolumId ise Bolum tablosunda olmalı (yabancı anahtar).",
  }),
  gorevler: [
    {
      metin: "Kaydı sorunsuz ekle.",
      ipucu: "Numara yeni, bölüm gerçek olmalı.",
      tamam: (p) => sayi(p, "no") > 102 && sayi(p, "b") <= 4,
    },
    {
      metin: "Bölüm doğru olsun ama birincil anahtar kuralı bozulsun.",
      ipucu: "Tabloda olan bir öğrenci numarası kullan.",
      tamam: (p) => sayi(p, "no") <= 102 && sayi(p, "b") <= 4,
    },
  ],
  hesapla(p) {
    const [no, b] = [sayi(p, "no"), sayi(p, "b")];
    const pk = FV.some((r) => r[0] === no);
    const fk = !BV.some((r) => r[0] === b);
    const { ek, bitir } = sahneci();
    const Bt = (d?: (SatirIsareti | null)[]) =>
      tablo("Bolum (PK: BolumId)", BS, BV, d);
    const Ot = (r: Satir[], d?: (SatirIsareti | null)[]) =>
      tablo("Ogrenci (PK: OgrenciNo, FK: BolumId)", FS, r, d);
    ek(
      0,
      "**Birincil anahtar (PK)** satırı tek başına tanıtır. **Yabancı anahtar (FK)** başka tablodaki bir satırı gösterir.",
      [T(Ot(FV), Bt())],
    );
    ek(
      1,
      pk
        ? `OgrenciNo **${no}** tabloda zaten var. PK tekrar edemez: **kural bozuldu**.`
        : `OgrenciNo **${no}** tabloda yok. PK kuralı sağlandı.`,
      [
        T(
          Ot(
            FV,
            FV.map((r) => (r[0] === no ? "elendi" : null)),
          ),
        ),
      ],
    );
    ek(
      1,
      fk
        ? `BolumId **${b}**, Bolum tablosunda aranır ve **bulunamaz**. Olmayan bir bölüme öğrenci bağlanamaz.`
        : `BolumId **${b}**, Bolum tablosunda bulundu: ${BV.find((r) => r[0] === b)?.[1]}.`,
      [
        T(Bt(BV.map((r) => (r[0] === b ? "gecti" : null)))),
        kutu({ ad: "aranan BolumId", v: b, rol: "kaynak" }),
      ],
    );
    const tamam = !pk && !fk;
    const son = tamam ? [...FV, [no, "Elif", b]] : FV;
    ek(
      [0, 1],
      tamam
        ? "İki kural da sağlandı; kayıt eklendi. Aynı BolumId birçok öğrencide **tekrar edebilir**."
        : "SQL Server komutu hata iletisiyle reddeder. Kural uygulamada değil **veritabanında** durduğu için bozuk veri hiçbir yoldan giremez.",
      [
        T(
          Ot(
            son,
            son.map((_, i) => (i > 1 ? "gecti" : null)),
          ),
        ),
      ],
    );
    return {
      kod: [
        "INSERT INTO Ogrenci (OgrenciNo, Ad, BolumId)",
        `VALUES (${no}, N'Elif', ${b});`,
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

const islem: K = {
  ad: "COMMIT ve ROLLBACK",
  not: `${NOT} Örnekte iki UPDATE da hatasız çalışır.`,
  girdiler: [
    {
      id: "t",
      ad: "Aktarılan tutar (1-500)",
      tur: "sayi",
      v: 200,
      min: 1,
      max: 500,
    },
    {
      id: "son",
      ad: "İşlem nasıl bitsin?",
      tur: "sec",
      v: "ROLLBACK",
      sec: [
        ["COMMIT", "COMMIT (kalıcı yap)"],
        ["ROLLBACK", "ROLLBACK (geri al)"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru: "Sonda 1 numaralı hesapta kaç lira olur?",
    cevap: String(p.son === "COMMIT" ? 500 - sayi(p, "t") : 500),
    neden:
      p.son === "COMMIT"
        ? "COMMIT iki değişikliği birlikte kalıcı yapar."
        : "ROLLBACK, BEGIN’den sonra yapılan her şeyi geri alır.",
  }),
  gorevler: [
    {
      metin: "Parayı kalıcı olarak aktar ve iki hesabı eşitle.",
      ipucu: "500 ve 100 lira var; toplamın yarısını düşün.",
      tamam: (p) => p.son === "COMMIT" && p.t === 200,
    },
    {
      metin: "Bütün parayı aktar, sonra vazgeç.",
      ipucu: "Tutar 500; ama değişiklik kalmasın.",
      tamam: (p) => p.son === "ROLLBACK" && p.t === 500,
    },
  ],
  hesapla(p) {
    const t = sayi(p, "t");
    const c = p.son === "COMMIT";
    const { ek, bitir } = sahneci();
    const S = ["HesapNo", "Bakiye"];
    const ilk: Satir[] = [
      [1, 500],
      [2, 100],
    ];
    const orta: Satir[] = [
      [1, 500 - t],
      [2, 100],
    ];
    const yeni: Satir[] = [
      [1, 500 - t],
      [2, 100 + t],
    ];
    const asama = [
      "BEGIN TRANSACTION",
      `1. hesap: −${t}`,
      `2. hesap: +${t}`,
      String(p.son),
    ];
    const g = (
      n: number,
      a: Satir[],
      k: Satir[],
      d?: (SatirIsareti | null)[],
    ) => [
      yol("İşlemin aşamaları", asama, n),
      T(tablo("İşlemin içinden görünen", S, a, d), tablo("Kalıcı veri", S, k)),
      kutu({
        ad: "iki bakiyenin toplamı",
        v: Number(a[0]?.[1]) + Number(a[1]?.[1]),
      }),
    ];
    ek(
      0,
      "**BEGIN TRANSACTION** ile işlem başlar. Bundan sonraki değişiklikler birlikte kabul edilir ya da birlikte geri alınır.",
      g(0, ilk, ilk),
    );
    ek(
      [1, 2],
      `1 numaralı hesaptan **${t}** lira düşülür. Bu anda para eksik görünür: tek başına kalırsa veri yanlış olur.`,
      g(1, orta, ilk, ["etkin", null]),
    );
    ek(
      [3, 4],
      `2 numaralı hesaba **${t}** lira eklenir. Toplam yeniden 600.`,
      g(2, yeni, ilk, [null, "etkin"]),
    );
    const son = c ? yeni : ilk;
    ek(
      5,
      c
        ? "**COMMIT**: iki değişiklik birlikte kalıcı oldu. Artık ROLLBACK ile geri alınamaz."
        : "**ROLLBACK**: iki değişiklik de geri alındı. Veri, işlem başlamadan önceki hâlindedir.",
      g(3, son, son),
    );
    ek(
      5,
      "İki UPDATE arasında hata olursa işlem kendiliğinden doğru bitmez. Bu yüzden hata yakalanıp **ROLLBACK** yapılır.",
      g(4, son, son),
    );
    return {
      kod: [
        "BEGIN TRANSACTION;",
        `UPDATE Hesap SET Bakiye = Bakiye - ${t}`,
        "WHERE HesapNo = 1;",
        `UPDATE Hesap SET Bakiye = Bakiye + ${t}`,
        "WHERE HesapNo = 2;",
        `${p.son};`,
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

const durum: K = {
  ad: "CASE ve COALESCE",
  not: NOT,
  girdiler: [
    { id: "e", ad: "Geçme sınırı (0-4)", tur: "sayi", v: 3, min: 0, max: 4 },
    {
      id: "x",
      ad: "Karşılaştırılan ifade",
      tur: "sec",
      v: "Ortalama",
      sec: [
        ["Ortalama", "Ortalama"],
        ["COALESCE(Ortalama, 0)", "COALESCE(Ortalama, 0)"],
      ],
    },
  ],
  tahmin: (p) => ({
    soru: "Kaç satırda “Kaldı” yazar?",
    cevap: String(durumlar(p).filter((r) => r[1] === "Kaldı").length),
    neden:
      p.x === "Ortalama"
        ? "Ortalama NULL ise iki karşılaştırma da bilinmiyor olur; o satır ELSE’e düşer."
        : "COALESCE, NULL yerine 0 koyar; notu olmayan öğrenci 0 almış gibi değerlendirilir.",
  }),
  gorevler: [
    {
      metin: "Notu girilmemiş öğrenciler de “Kaldı” görünsün.",
      ipucu: "NULL yerine 0 koyan ifadeyi seç; sınır 0’dan büyük olsun.",
      tamam: (p) => p.x !== "Ortalama" && sayi(p, "e") > 0,
    },
    {
      metin:
        "Hiç kimse “Kaldı” görünmesin ama “Not yok” yazan satırlar dursun.",
      ipucu: "NULL’a dokunma, sınırı düşür.",
      tamam: (p) =>
        p.x === "Ortalama" && durumlar(p).every((r) => r[1] !== "Kaldı"),
    },
  ],
  hesapla(p) {
    const e = sayi(p, "e");
    const c = p.x !== "Ortalama";
    const kaynak = OGR.map((r) => [r[1], r[3]] as Satir);
    const son = durumlar(p);
    const { ek, bitir } = sahneci();
    const g = (i: number): Parca =>
      T(
        tablo(
          "Ogrenci",
          ["Ad", "Ortalama"],
          kaynak,
          kaynak.map((_, k) => (k < i ? "gecti" : k === i ? "etkin" : null)),
        ),
        tablo("Sonuç", ["Ad", "Durum"], son.slice(0, i + 1)),
      );
    ek(
      [1, 2, 3, 4],
      "**CASE** her satırda yukarıdan aşağı bakar. İlk doğru olan WHEN’in değerini alır, gerisine bakmaz.",
      [g(-1)],
    );
    kaynak.forEach(([ad, o], i) => {
      const s = `**${son[i]?.[1]}**`;
      const v = o ?? 0;
      const deger = o === null ? "NULL" : yaz(o as Hucre);
      ek(
        o === null && !c ? 3 : Number(v) >= e ? 1 : [1, 2],
        o === null && !c
          ? `${ad}: Ortalama NULL. NULL ile karşılaştırma ne doğru ne yanlıştır, **bilinmiyor** olur. İki WHEN de tutmaz: ${s}.`
          : `${ad}: ${o === null ? "Ortalama NULL, COALESCE yerine **0** koyar. 0" : deger} >= ${e} ${Number(v) >= e ? "doğru" : `yanlış, < ${e} doğru`}: ${s}.`,
        [g(i)],
      );
    });
    ek(
      0,
      c
        ? "**COALESCE**, verilen değerlerin ilk NULL olmayanını döndürür. Dikkat: “not girilmedi” ile “0 aldı” artık aynı görünür. Tablodaki veri değişmedi."
        : "CASE yalnız sonuçta yeni bir sütun üretir; tablodaki veri değişmedi. ELSE olmasaydı yalnız hiçbir WHEN koşulunu sağlamayan satırlarda NULL görünürdü.",
      [T(tablo("Sonuç", ["Ad", "Durum"], son))],
    );
    return {
      kod: [
        "SELECT Ad, CASE",
        `  WHEN ${p.x} >= ${e} THEN N'Geçti'`,
        `  WHEN ${p.x} < ${e} THEN N'Kaldı'`,
        "  ELSE N'Not yok'",
        "END AS Durum",
        "FROM Ogrenci;",
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};
function durumlar(p: Degerler): Satir[] {
  return OGR.map((r) => {
    const o = r[3] ?? (p.x === "Ortalama" ? null : 0);
    return [
      r[1] as Hucre,
      o === null ? "Not yok" : Number(o) >= sayi(p, "e") ? "Geçti" : "Kaldı",
    ];
  });
}

const sirano: K = {
  ad: "ROW_NUMBER, RANK ve DENSE_RANK",
  not: NOT,
  girdiler: [
    {
      id: "f",
      ad: "Sıra fonksiyonu",
      tur: "sec",
      v: "RANK",
      sec: [
        ["ROW_NUMBER", "ROW_NUMBER"],
        ["RANK", "RANK"],
        ["DENSE_RANK", "DENSE_RANK"],
      ],
    },
    {
      id: "min",
      ad: "WHERE: en küçük sınıf (1-4)",
      tur: "sayi",
      v: 1,
      min: 1,
      max: 4,
    },
  ],
  tahmin: (p) => ({
    soru: "En büyük sıra numarası kaçtır?",
    cevap: String(siraNolari(p).at(-1)?.[2]),
    neden:
      p.f === "ROW_NUMBER"
        ? "Her satır ayrı numara alır; en büyük numara satır sayısıdır."
        : p.f === "RANK"
          ? "Eşitler aynı numarayı alır. Örneğin iki satır 1. sırayı paylaşırsa sonraki satır 3. olur."
          : "Eşitler aynı numarayı alır ve numara atlanmaz.",
  }),
  gorevler: [
    {
      metin: "Eşitler aynı numarayı alsın ama hiçbir numara atlanmasın.",
      ipucu: "Dense “sıkışık” demektir.",
      tamam: (p) => p.f === "DENSE_RANK",
    },
    {
      metin: "Her satır farklı numara alsın ve en büyük numara 3 olsun.",
      ipucu: "ROW_NUMBER seç; WHERE’den üç satır geçmeli.",
      tamam: (p) => p.f === "ROW_NUMBER" && siraNolari(p).length === 3,
    },
  ],
  hesapla(p) {
    const son = siraNolari(p);
    const f = String(p.f);
    const tek = f === "ROW_NUMBER";
    const { ek, bitir } = sahneci();
    const S = ["Ad", "Sinif", "Sira"];
    const g = (n: number): Parca =>
      T(
        tablo(
          "Sıralanmış satırlar",
          S,
          son.map((r, i) => (i <= n ? r : [r[0], r[1], ""]) as Satir),
          son.map((_, i) => (i === n ? "etkin" : null)),
        ),
      );
    ek(
      [1, 2, 3],
      `WHERE’den ${son.length} satır geçer. **OVER** içindeki ORDER BY bu satırları sınıfa göre büyükten küçüğe dizer.${tek ? " Eşitlikte OgrenciNo belirler; o yazılmasaydı eşitlerin sırası **garanti olmazdı**." : ""}`,
      [g(-1)],
    );
    son.forEach((r, i) => {
      const once = son[i - 1];
      const esit = once?.[1] === r[1];
      const k = r[2];
      ek(
        1,
        tek
          ? `${r[0]}: sıradaki satır, numara **${k}**.${esit ? " Sınıfı bir öncekiyle eşit ama numarası yine farklı." : ""}`
          : esit
            ? `${r[0]}: sınıfı bir öncekiyle **eşit**, numara yine **${k}**.`
            : i === 0
              ? `${r[0]}: ilk satır, numara **1**.`
              : f === "RANK"
                ? `${r[0]}: sınıf değişti. Önünde ${i} satır var, numara **${k}**.${Number(k) - Number(once?.[2]) > 1 ? " Aradaki numara **atlandı**." : ""}`
                : `${r[0]}: sınıf değişti, numara bir artar: **${k}**. Atlama yok.`,
        [g(i)],
      );
    });
    ek(
      0,
      "GROUP BY’dan farkı: satırlar **birleşmez**. Her satır yerinde kalır, yanına bir sütun eklenir. Sonucun ekrana geliş sırası için sorgunun sonuna ayrıca ORDER BY yazılır.",
      [T(tablo("Sonuç", S, son))],
    );
    return {
      kod: [
        "SELECT Ad, Sinif,",
        `  ${f}() OVER (ORDER BY Sinif DESC${tek ? ", OgrenciNo" : ""}) AS Sira`,
        "FROM Ogrenci",
        `WHERE Sinif >= ${p.min};`,
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};
function siraNolari(p: Degerler): Satir[] {
  const l = OGR.filter((r) => Number(r[4]) >= sayi(p, "min")).sort(
    (a, b) => Number(b[4]) - Number(a[4]) || Number(a[0]) - Number(b[0]),
  );
  const farkli = [...new Set(l.map((r) => r[4]))];
  return l.map((r, i) => [
    r[1] as Hucre,
    r[4] as Hucre,
    p.f === "ROW_NUMBER"
      ? i + 1
      : p.f === "RANK"
        ? l.findIndex((x) => x[4] === r[4]) + 1
        : farkli.indexOf(r[4] as Hucre) + 1,
  ]);
}

const araToplam: K = {
  ad: "OVER ile ara toplam",
  not: NOT,
  girdiler: [
    {
      id: "b",
      ad: "PARTITION BY DepartmanId (her departman ayrı)",
      tur: "kutu",
      v: false,
    },
    {
      id: "n",
      ad: "WHERE: en büyük CalisanId (1-6)",
      tur: "sayi",
      v: 5,
      min: 1,
      max: 6,
    },
  ],
  tahmin: (p) => ({
    soru: "Sonuçtaki en büyük ara toplam kaçtır?",
    cevap: String(Math.max(...araToplamlar(p).map((r) => Number(r[3])))),
    neden: p.b
      ? "Toplam her departmanda sıfırdan başlar."
      : "Her satır, kendisinden önceki maaşları da toplar; en büyük değer son satırdadır.",
  }),
  gorevler: [
    {
      metin: "Her departmanın toplamı kendi içinde baştan başlasın.",
      ipucu: "Satırları departmana göre bölümlere ayır.",
      tamam: (p) => p.b === true && sayi(p, "n") > 2,
    },
    {
      metin: "Bölümlere ayırmadan en büyük ara toplamı 160000 yap.",
      ipucu: "92000 + 68000 = 160000. Kaç satır kalmalı?",
      tamam: (p) => p.b === false && p.n === 2,
    },
  ],
  hesapla(p) {
    const son = araToplamlar(p);
    const { ek, bitir } = sahneci();
    const S = ["CalisanId", "DepartmanId", "Maas", "AraToplam"];
    const g = (n: number): Parca =>
      T(
        tablo(
          p.b ? "Departmana, sonra CalisanId’ye göre" : "CalisanId sırasıyla",
          S,
          son.map((r, i) => (i <= n ? r : [...r.slice(0, 3), ""]) as Satir),
          son.map((r, i) =>
            i === n
              ? "etkin"
              : i < n && (!p.b || r[1] === son[n]?.[1])
                ? "gecti"
                : null,
          ),
        ),
      );
    ek(
      [1, 2, 3],
      p.b
        ? "**PARTITION BY** satırları departmanlara ayırır. Her bölümde toplam ayrı tutulur. DepartmanId’si NULL olanlar da tek bölüm sayılır."
        : "OVER içindeki **ORDER BY** toplamın hangi sırayla ilerleyeceğini belirler.",
      [g(-1)],
    );
    son.forEach((r, i) => {
      const yeni = i === 0 || (p.b === true && son[i - 1]?.[1] !== r[1]);
      ek(
        1,
        yeni
          ? `${p.b ? `Departman **${r[1] ?? "NULL"}** başlar. ` : ""}İlk satır: ara toplam **${r[3]}**.`
          : `${son[i - 1]?.[3]} + ${r[2]} = **${r[3]}**.`,
        [g(i)],
      );
    });
    ek(
      0,
      "**OVER** sayesinde her satır kendi ara toplamını taşır. Sonucun ekrandaki sırasını garanti etmek için sorgunun sonuna ayrıca ORDER BY yazılır.",
      [T(tablo("Sonuç", S, son))],
    );
    return {
      kod: [
        "SELECT CalisanId, DepartmanId, Maas,",
        `  SUM(Maas) OVER (${p.b ? "PARTITION BY DepartmanId " : ""}ORDER BY CalisanId) AS AraToplam`,
        "FROM Calisan",
        `WHERE CalisanId <= ${p.n};`,
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};
function araToplamlar(p: Degerler): Satir[] {
  const l = al(Calisan, "CalisanId", "DepartmanId", "Maas").filter(
    (r) => Number(r[0]) <= sayi(p, "n"),
  );
  if (p.b)
    l.sort(
      (a, b) =>
        Number(a[1] ?? 0) - Number(b[1] ?? 0) || Number(a[0]) - Number(b[0]),
    );
  let t = 0;
  return l.map((r, i) => {
    t = (p.b && l[i - 1]?.[1] !== r[1] ? 0 : t) + Number(r[2]);
    return [...r, t];
  });
}

export const SQL_EK = {
  orderby: orderBy,
  distinct,
  sqlmantik: mantik,
  like,
  aralik,
  ozet,
  groupby: groupBy,
  having,
  disbirlesim: disBirlesim,
  altsorgu: altSorgu,
  insert: bolumEkle,
  update,
  delete: sil,
  anahtar,
  islem,
  durum,
  sirano,
  aratoplam: araToplam,
};
