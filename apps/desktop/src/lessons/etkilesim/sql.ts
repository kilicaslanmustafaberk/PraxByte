/**
 * SQL etkileşimli konuları (0.9.1). Tablolar derslerdeki Üniversite veritabanıdır. Adımlar sorgunun
 * anlamını gösterir; SQL Server çalışmaz ve gerçek çalışma sırasını izlemez.
 */
import { Bolum, Ogrenci } from "../tsql/veri.ts";
import { adimlayici, type Konu, sayi } from "./tip.ts";

const NOT =
  "Hazır anlatım: adımlar sorgunun anlamını gösterir. SQL Server burada çalışmaz.";

export type Hucre = string | number | null;
const sira = (ad: string) => Ogrenci.sutunlar.findIndex((s) => s.ad === ad);
const al = (...adlar: string[]) =>
  Ogrenci.satirlar.map((r) => adlar.map((a) => r[sira(a)] as Hucre));

export const SELECT_SUTUNLARI = ["OgrenciNo", "Ad", "Sehir", "Ortalama"];
export const SELECT_SATIRLARI = al(...SELECT_SUTUNLARI);

export interface SelectDurumu {
  /** Sonuca eklenen sütunların sırası. */
  secili: number[];
}
const select: Konu<SelectDurumu> = {
  ad: "SELECT ve FROM",
  not: `${NOT} Tablonun Soyad, BolumId ve Sinif sütunları yer kazanmak için gösterilmiyor.`,
  girdiler: SELECT_SUTUNLARI.map((s, i) => ({
    id: s,
    ad: s,
    tur: "kutu" as const,
    v: i === 1 || i === 3,
  })),
  denetle: (p) =>
    SELECT_SUTUNLARI.some((s) => p[s]) ? null : "En az bir sütun seç.",
  tahmin: () => ({
    soru: "Sonuç kaç satır olur?",
    cevap: String(SELECT_SATIRLARI.length),
    neden:
      "SELECT sütun seçer, satır elemez. WHERE olmadığı için bütün satırlar gelir.",
  }),
  gorevler: [
    {
      metin: "Yalnız öğrencilerin şehirlerini getir.",
      ipucu: "Tek sütun seçili kalmalı.",
      tamam: (p) => SELECT_SUTUNLARI.every((s) => p[s] === (s === "Sehir")),
    },
    {
      metin:
        "Aynı adlı iki öğrenciyi ayırt ettiren en az sütunla ad listesi al.",
      ipucu: "Her öğrencide farklı olan sütun hangisi?",
      tamam: (p) =>
        SELECT_SUTUNLARI.every(
          (s) => p[s] === (s === "OgrenciNo" || s === "Ad"),
        ),
    },
  ],
  hesapla(p) {
    const secili = SELECT_SUTUNLARI.map((_, i) => i).filter(
      (i) => p[SELECT_SUTUNLARI[i] as string],
    );
    const d: SelectDurumu = { secili: [] };
    const { adimlar, ek } = adimlayici(d);
    ek(
      1,
      "Anlamak için **FROM** ile başla: Ogrenci tablosunun bütün satırları ele alınır.",
    );
    for (const i of secili) {
      d.secili.push(i);
      const ad = SELECT_SUTUNLARI[i] as string;
      ek(0, `**${ad}** sütunu seçilir ve sonuca eklenir.`, {
        kaynak: `s${i}`,
        hedef: `r${d.secili.length - 1}`,
        yazi: ad,
      });
    }
    ek(
      [0, 1],
      `Sonuç ${secili.length} sütun ve ${SELECT_SATIRLARI.length} satırdır. Tablonun kendisi **değişmez**; SELECT yalnız okur.`,
    );
    return {
      kod: [
        `SELECT ${secili.map((i) => SELECT_SUTUNLARI[i]).join(", ")}`,
        "FROM Ogrenci;",
      ],
      adimlar,
    };
  },
};

export const WHERE_SATIRLARI = al("OgrenciNo", "Ad", "Ortalama");
export const yazHucre = (v: Hucre) =>
  v === null
    ? "NULL"
    : typeof v === "number" && !Number.isInteger(v)
      ? v.toFixed(2)
      : String(v);

/** Koşulun üç değerli sonucu; null "bilinmiyor" demektir. */
export function kosulSonucu(
  op: string,
  deger: number,
  v: number | null,
): boolean | null {
  if (op === "null") return v === null;
  if (op === "=null" || v === null) return null;
  return op === "<" ? v < deger : v >= deger;
}
export interface WhereDurumu {
  i: number | null;
  sonuclar: (boolean | null)[];
}
const kosulMetni = (op: string, v: number) =>
  op === "null"
    ? "Ortalama IS NULL"
    : op === "=null"
      ? "Ortalama = NULL"
      : `Ortalama ${op} ${v}`;
const kalan = (op: string, v: number) =>
  WHERE_SATIRLARI.filter((r) => kosulSonucu(op, v, r[2] as number | null))
    .length;
const where: Konu<WhereDurumu> = {
  ad: "WHERE ve NULL",
  not: NOT,
  girdiler: [
    {
      id: "op",
      ad: "Koşul",
      tur: "sec",
      v: ">=",
      sec: [
        [">=", "Ortalama >= değer"],
        ["<", "Ortalama < değer"],
        ["null", "Ortalama IS NULL"],
        ["=null", "Ortalama = NULL"],
      ],
    },
    { id: "v", ad: "Değer (0-4)", tur: "sayi", v: 3, min: 0, max: 4 },
  ],
  tahmin: (p) => ({
    soru: "Sonuçta kaç satır kalır?",
    cevap: String(kalan(String(p.op), sayi(p, "v"))),
    neden:
      p.op === "null"
        ? "IS NULL, değeri olmayan satırları bulur."
        : p.op === "=null"
          ? "Bir değerin NULL ile eşitliği her zaman “bilinmiyor” olur; hiçbir satır geçemez."
          : "Ortalaması NULL olan satır, büyük ya da küçük karşılaştırmasından geçemez.",
  }),
  gorevler: [
    {
      metin: "Ortalaması olmayan öğrencileri bul.",
      ipucu: "Eşittir işareti NULL’da işe yaramaz.",
      tamam: (p) => p.op === "null",
    },
    {
      metin: "Koşul, ortalaması olan herkesi getirsin.",
      ipucu: "En düşük ortalamadan küçük bir sınır seç.",
      tamam: (p) =>
        (p.op === ">=" || p.op === "<") && kalan(p.op, sayi(p, "v")) === 5,
    },
  ],
  hesapla(p) {
    const op = String(p.op);
    const deger = sayi(p, "v");
    const kosul = kosulMetni(op, deger);
    const d: WhereDurumu = { i: null, sonuclar: [] };
    const { adimlar, ek } = adimlayici(d);
    ek(
      1,
      "Ogrenci tablosunun satırları ele alınır. **WHERE** her satıra aynı soruyu sorar.",
    );
    WHERE_SATIRLARI.forEach((r, i) => {
      const v = r[2] as number | null;
      const s = kosulSonucu(op, deger, v);
      d.i = i;
      d.sonuclar.push(s);
      const kim = `${r[1]} (${r[0]})`;
      ek(
        2,
        op === "null"
          ? `${kim}: ortalama ${yazHucre(v)}. ${s ? "Değer yok, satır **kalır**." : "Değer var, satır **elenir**."}`
          : s === null
            ? `${kim}: ${v === null ? "ortalaması NULL, yani bilinmiyor" : `ortalaması ${yazHucre(v)}`}. ${op === "=null" ? "NULL ile eşitlik" : "Karşılaştırma"} **bilinmiyor** sonucunu verir ve satır elenir.`
            : `${kim}: ${yazHucre(v)} ${op} ${deger} ${s ? "**doğru**, satır kalır" : "**yanlış**, satır elenir"}.`,
      );
    });
    d.i = null;
    const n = d.sonuclar.filter((x) => x === true).length;
    ek(
      [0, 1, 2],
      `${n ? `Koşulu sağlayan ${n} satır döner.` : "Hiçbir satır dönmez."} Elenen satırlar tablodan silinmez.`,
    );
    return {
      kod: [
        "SELECT OgrenciNo, Ad, Ortalama",
        "FROM Ogrenci",
        `WHERE ${kosul};`,
      ],
      adimlar,
    };
  },
};

export const BOLUM_SATIRLARI = Bolum.satirlar as [number, string][];
/** Felsefe bölümünün öğrencisi yok; öğrenci bu satırı ekleyip farkı görebilir. */
export const YENI_OGRENCI: Hucre[] = [108, "Bora", 4];
export const joinOgrencileri = (ekli: boolean): Hucre[][] => [
  ...al("OgrenciNo", "Ad", "BolumId"),
  ...(ekli ? [YENI_OGRENCI] : []),
];
export interface JoinDurumu {
  ogrenciler: Hucre[][];
  /** İncelenen bölümün sırası. */
  i: number | null;
  /** Şu ana kadar bakılan bölüm sayısı; bu bölümlerin çizgileri ekranda kalır (0.9.5). */
  bakilan: number;
  sonuc: Hucre[][];
  /** Bu adımda eklenen satır sayısı. */
  yeni: number;
}
const join: Konu<JoinDurumu> = {
  ad: "INNER JOIN ve LEFT JOIN",
  not: NOT,
  girdiler: [
    {
      id: "tur",
      ad: "Birleştirme",
      tur: "sec",
      v: "INNER",
      sec: [
        ["INNER", "INNER JOIN"],
        ["LEFT", "LEFT JOIN"],
      ],
    },
    {
      id: "ek",
      ad: "Felsefe bölümüne bir öğrenci ekle",
      tur: "kutu",
      v: false,
    },
  ],
  tahmin: (p) => {
    const o = joinOgrencileri(p.ek === true);
    const bos = BOLUM_SATIRLARI.filter(
      (b) => !o.some((x) => x[2] === b[0]),
    ).length;
    return {
      soru: "Sonuç kaç satır olur?",
      cevap: String(o.length + (p.tur === "LEFT" ? bos : 0)),
      neden:
        p.tur === "LEFT"
          ? "LEFT JOIN soldaki her bölümü korur; öğrencisi olmayan bölüm de bir satır getirir."
          : "INNER JOIN yalnız eşi bulunan satırları alır; her eşleşme bir satırdır.",
    };
  },
  gorevler: [
    {
      metin: "Felsefe sonuçta görünsün ama öğrenci adı NULL olsun.",
      ipucu: "Soldaki tabloyu koruyan birleştirme hangisi?",
      tamam: (p) => p.tur === "LEFT" && p.ek === false,
    },
    {
      metin: "INNER JOIN ile de bütün bölümler görünsün.",
      ipucu: "Her bölümün en az bir öğrencisi olmalı.",
      tamam: (p) => p.tur === "INNER" && p.ek === true,
    },
  ],
  hesapla(p) {
    const sol = p.tur === "LEFT";
    const ogrenciler = joinOgrencileri(p.ek === true);
    const d: JoinDurumu = {
      ogrenciler,
      i: null,
      bakilan: 0,
      sonuc: [],
      yeni: 0,
    };
    const { adimlar, ek } = adimlayici(d);
    ek(
      [1, 2],
      "Soldaki tablo Bolum, sağdaki Ogrenci. Ortak bilgi **BolumId**; satırlar bu numarayla eşleştirilir.",
    );
    BOLUM_SATIRLARI.forEach(([id, ad], i) => {
      const es = ogrenciler.filter((o) => o[2] === id);
      d.i = i;
      d.bakilan = i + 1;
      d.yeni = es.length || (sol ? 1 : 0);
      if (es.length) {
        for (const o of es) d.sonuc.push([ad, o[1] as Hucre]);
        ek(
          3,
          `${ad} (BolumId ${id}): **${es.length} öğrenci** eşleşti. Sonuca ${es.length} satır eklenir.`,
        );
      } else if (sol) {
        d.sonuc.push([ad, null]);
        ek(
          2,
          `${ad} (BolumId ${id}): eşleşen öğrenci yok. **LEFT JOIN** bölümü yine de alır ve öğrenci yerine NULL koyar.`,
        );
      } else
        ek(
          3,
          `${ad} (BolumId ${id}): eşleşen öğrenci yok. **INNER JOIN** bu bölümü sonuca almaz.`,
        );
    });
    d.i = null;
    d.yeni = 0;
    ek(
      [0, 1, 2, 3],
      `Sonuç ${d.sonuc.length} satır. ORDER BY yazılmadıkça satırların sırası garanti değildir.`,
    );
    return {
      kod: [
        "SELECT b.Ad AS Bolum, o.Ad AS Ogrenci",
        "FROM Bolum AS b",
        `${sol ? "LEFT" : "INNER"} JOIN Ogrenci AS o`,
        "    ON o.BolumId = b.BolumId;",
      ],
      adimlar,
    };
  },
};

export const SQL_KONULARI = { select, where, join };
