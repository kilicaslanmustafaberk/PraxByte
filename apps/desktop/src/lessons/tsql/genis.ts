/**
 * Birden çok tablolu, gruplu ve pencereli sorguların tanımı (0.8.1). tablo.ts gibi bu dosya da T-SQL
 * metni okumaz: yazarın verdiği tanımdan sorgu metnini, beklenen sonucu ve mantıksal işlem adımlarını
 * birlikte üretir. Ara tablo bir `Tablo`dur; toplama ve hesap sütunlarının adı T-SQL yazımının kendisidir
 * (ör. "COUNT(*)"), bu yüzden süzme kuralları (NULL, üç değerli mantık) yeniden yazılmaz.
 * Adımlar mantıksal sıradır; SQL Server'ın fiziksel çalışma planı değildir.
 */
import {
  anahtarla,
  type Deger,
  hucre,
  islecle,
  type Kosul,
  karsilastir,
  kosulMetni,
  kosulSonucu,
  olcek,
  type SonucTablosu,
  type Sutun,
  sutunNo,
  type Tablo,
} from "./tablo.ts";

export type SatirDurumu =
  | "bekliyor"
  | "inceleniyor"
  | "kaldi"
  | "elendi"
  | "eklendi"
  | "silindi"
  | "degisti";

/** Bir adımda ekranda duran tablo. */
export interface Gorunen {
  ad: string;
  sutunlar: Sutun[];
  satirlar: Deger[][];
  durum?: SatirDurumu[];
  /** Satırın neden kaldığı ya da elendiği; incelenmemiş satırda boştur. */
  neden?: string[];
  /** Satırın grubu (renk ve ad için); 0'dan başlar. */
  grup?: number[];
  vurgu?: number[];
  sutunVurgu?: string[];
}

export interface Adim {
  asama: string;
  /** Vurgulanan sorgu satırları (0 tabanlı). */
  satir: number[];
  not: string;
  tablolar: Gorunen[];
}

/** Gösterilecek T-SQL metni, adımları ve sonucu. */
export interface Betik {
  sql: string[];
  adimlar: Adim[];
  sonuc: SonucTablosu | null;
  /** Veri değiştiren komuttan sonra tablonun son hâli. */
  degisen?: Tablo;
  /** Yalnız gerçek SQL Server'da denenebilir (ör. TRY…CATCH); SQLite karşılaştırmasına girmez. */
  yalnizSunucu?: boolean;
  /** Sonuç yerine gösterilen iletiler (PRINT, hata). */
  iletiler?: string[];
}

export type Birlesim = {
  tur: "INNER" | "LEFT" | "RIGHT" | "FULL" | "CROSS";
  tablo: Tablo;
  ad: string;
  sol?: string;
  sag?: string;
};

/** T-SQL yazımıyla adlandırılmış satır hesabı, ör. LEN(Ad). */
export interface Hesap {
  sql: string;
  tur: string;
  f: (al: (sutun: string) => Deger) => Deger;
}
export type Olcut = { sutun: string; azalan?: boolean };
export interface Pencere {
  f:
    | "ROW_NUMBER"
    | "RANK"
    | "DENSE_RANK"
    | "SUM"
    | "AVG"
    | "COUNT"
    | "MIN"
    | "MAX"
    | "LAG";
  s?: string;
  bol?: string[];
  sirala?: Olcut[];
  /** Eşit değerlerde satır satır ilerleyen çerçeve. */
  satirSatir?: boolean;
}

export interface Genis {
  kaynak: { tablo: Tablo; ad?: string };
  birlesim?: Birlesim[];
  /** WITH ile önceden adlandırılan sorgular; ana sorguda aynı adla kullanılır. */
  ile?: { ad: string; sorgu: Genis }[];
  ek?: Hesap[];
  kosul?: Kosul;
  grup?: string[];
  having?: Kosul;
  /** Gruplamadan sonra yapılan hesap, ör. CAST(AVG(Maas) AS int). */
  son?: Hesap[];
  pencere?: Pencere[];
  sec: "*" | (string | { ifade: string; ad: string })[];
  farkli?: boolean;
  sirala?: Olcut[];
  ust?: { n: number; esitlerle?: boolean };
  sayfa?: { atla: number; al: number };
}

const olcutMetni = (o: Olcut[]) =>
  o.map((s) => s.sutun + (s.azalan ? " DESC" : "")).join(", ");

export const pencereAdi = (p: Pencere): string => {
  const ic = [
    p.bol?.length ? `PARTITION BY ${p.bol.join(", ")}` : "",
    p.sirala?.length ? `ORDER BY ${olcutMetni(p.sirala)}` : "",
    p.satirSatir ? "ROWS UNBOUNDED PRECEDING" : "",
  ].filter(Boolean);
  return `${p.f}(${p.s ?? ""}) OVER (${ic.join(" ")})`;
};

const OZET = /^(COUNT|SUM|AVG|MIN|MAX)\((DISTINCT )?(.+)\)$/;
const ondalik = (d: number, basamak: number) =>
  Math.round(d * 10 ** basamak) / 10 ** basamak;

/** Toplama fonksiyonunun türü ve değeri; COUNT(*) dışında NULL atlanır. */
export function ozet(
  f: string,
  farkli: boolean,
  tur: string,
  degerler: Deger[],
): { tur: string; deger: Deger } {
  let d = degerler.filter((x) => x !== null);
  if (farkli)
    d = d.filter((x, i) => d.findIndex((y) => karsilastir(x, y) === 0) === i);
  if (f === "COUNT") return { tur: "int", deger: d.length };
  const sirali = [...d].sort(karsilastir);
  if (f === "MIN") return { tur, deger: sirali[0] ?? null };
  if (f === "MAX") return { tur, deger: sirali.at(-1) ?? null };
  const o = olcek(tur);
  const toplam = d.length
    ? ondalik(
        (d as number[]).reduce((a, b) => a + b, 0),
        o,
      )
    : null;
  if (f === "SUM")
    return { tur: o ? `decimal(38,${o})` : "int", deger: toplam };
  // Tam sayı ortalaması tam sayıdır; decimal ortalamasında fazla basamak kesilir.
  if (!o)
    return {
      tur: "int",
      deger: toplam === null ? null : Math.trunc(toplam / d.length),
    };
  const b = Math.max(o, 6);
  return {
    tur: `decimal(38,${b})`,
    deger:
      toplam === null
        ? null
        : Math.trunc(ondalik((toplam / d.length) * 10 ** b, 3)) / 10 ** b,
  };
}

const metneGore = (metin: string, ad: string) =>
  new RegExp(
    `(?<![\\wçğıöşüÇĞİÖŞÜ.])${ad.replace(/[.*+?()[\]]/g, "\\$&")}(?![\\wçğıöşüÇĞİÖŞÜ])`,
  ).test(metin);

const cizgiler = (q: Genis): { bolum: string; metin: string }[] => {
  const sec =
    q.sec === "*"
      ? "*"
      : q.sec
          .map((s) => (typeof s === "string" ? s : `${s.ifade} AS ${s.ad}`))
          .join(", ");
  const ust = q.ust
    ? `TOP (${q.ust.n}) ${q.ust.esitlerle ? "WITH TIES " : ""}`
    : "";
  const kaynak = (t: Tablo, ad?: string) =>
    ad && ad !== t.ad ? `${t.ad} AS ${ad}` : t.ad;
  // Koşul metni için sütun türleri: hesap ve toplama sütunları da adlarıyla bulunur.
  const bos = calisma(q, true);
  const out = [
    {
      bolum: "SELECT",
      metin: `SELECT ${q.farkli ? "DISTINCT " : ""}${ust}${sec}`,
    },
    { bolum: "FROM", metin: `FROM ${kaynak(q.kaynak.tablo, q.kaynak.ad)}` },
    ...(q.birlesim ?? []).map((b, i) => ({
      bolum: `JOIN${i}`,
      metin:
        b.tur === "CROSS"
          ? `CROSS JOIN ${kaynak(b.tablo, b.ad)}`
          : `${b.tur} JOIN ${kaynak(b.tablo, b.ad)} ON ${b.sol} = ${b.sag}`,
    })),
  ];
  if (q.kosul)
    out.push({
      bolum: "WHERE",
      metin: `WHERE ${kosulMetni(bos.once, q.kosul)}`,
    });
  if (q.grup?.length)
    out.push({ bolum: "GROUP BY", metin: `GROUP BY ${q.grup.join(", ")}` });
  if (q.having)
    out.push({
      bolum: "HAVING",
      metin: `HAVING ${kosulMetni(bos.sonra, q.having)}`,
    });
  if (q.sirala?.length)
    out.push({ bolum: "ORDER BY", metin: `ORDER BY ${olcutMetni(q.sirala)}` });
  if (q.sayfa)
    out.push({
      bolum: "OFFSET",
      metin: `OFFSET ${q.sayfa.atla} ROWS FETCH NEXT ${q.sayfa.al} ROWS ONLY`,
    });
  return out;
};

/** Sorgu metni; WITH bölümü varsa başta girintili durur. */
export function genisMetni(q: Genis): string[] {
  const ana = cizgiler(q).map((x) => x.metin);
  const on = (q.ile ?? []).flatMap((c, i, hepsi) => [
    `${i ? "" : "WITH "}${c.ad} AS (`,
    ...cizgiler(c.sorgu).map((x) => `    ${x.metin}`),
    i < hepsi.length - 1 ? ")," : ")",
  ]);
  const out = [...on, ...ana];
  out[out.length - 1] += ";";
  return out;
}

const hesapla = (t: Tablo, h: Hesap[]): Tablo => ({
  ...t,
  sutunlar: [...t.sutunlar, ...h.map((x) => ({ ad: x.sql, tur: x.tur }))],
  satirlar: t.satirlar.map((r) => {
    const yeni = [...r];
    h.forEach((x) => {
      yeni.push(x.f((s) => r[sutunNo(t, s)] ?? null));
    });
    return yeni;
  }),
});

/** SELECT, HAVING ve ORDER BY içinde geçen toplama ifadeleri. */
const ozetler = (q: Genis): string[] => {
  const metin = [
    ...(q.sec === "*"
      ? []
      : q.sec.map((s) => (typeof s === "string" ? s : s.ifade))),
    ...(q.sirala ?? []).map((s) => s.sutun),
  ];
  const gez = (k?: Kosul) => {
    if (!k) return;
    if (k.t === "ve" || k.t === "veya") {
      gez(k.a);
      gez(k.b);
    } else if (k.t === "degil") gez(k.a);
    else if (k.t !== "ham") metin.push(k.s);
  };
  gez(q.having);
  // Gruplama sonrası hesapların içinde geçenler.
  for (const h of q.son ?? [])
    metin.push(...(h.sql.match(/(COUNT|SUM|AVG|MIN|MAX)\([^()]*\)/g) ?? []));
  for (const p of q.pencere ?? [])
    metin.push(
      ...(pencereAdi(p).match(/(COUNT|SUM|AVG|MIN|MAX)\([^()]+\)(?! OVER)/g) ??
        []),
    );
  return [...new Set(metin)].filter((m) => OZET.test(m) && !/ OVER /.test(m));
};

/** Pencere fonksiyonu her satıra kendi bölümünden bir değer ekler; satır sayısı değişmez. */
function pencereEkle(t: Tablo, p: Pencere): Tablo {
  const bol = (p.bol ?? []).map((s) => sutunNo(t, s));
  const sira = (p.sirala ?? []).map((o) => ({ n: sutunNo(t, o.sutun), o }));
  const kiyas = (a: Deger[], b: Deger[]) => {
    for (const { n, o } of sira) {
      const c = karsilastir(a[n] ?? null, b[n] ?? null);
      if (c) return o.azalan ? -c : c;
    }
    return 0;
  };
  const no = p.s && p.s !== "*" ? sutunNo(t, p.s) : -1;
  const tur = no >= 0 ? (t.sutunlar[no]?.tur ?? "int") : "int";
  let sonTur = "int";
  const satirlar = t.satirlar.map((r) => {
    const bolum = t.satirlar
      .filter(
        (x) =>
          anahtarla(bol.map((n) => x[n] ?? null)) ===
          anahtarla(bol.map((n) => r[n] ?? null)),
      )
      .sort(kiyas);
    const yer = bolum.indexOf(r);
    const once = bolum.filter((x) => kiyas(x, r) < 0);
    if (p.f === "ROW_NUMBER") return [...r, yer + 1];
    if (p.f === "RANK") return [...r, once.length + 1];
    if (p.f === "DENSE_RANK")
      return [
        ...r,
        new Set(once.map((x) => anahtarla(sira.map(({ n }) => x[n] ?? null))))
          .size + 1,
      ];
    if (p.f === "LAG") {
      sonTur = tur;
      return [...r, bolum[yer - 1]?.[no] ?? null];
    }
    const cerceve = !sira.length
      ? bolum
      : p.satirSatir
        ? bolum.slice(0, yer + 1)
        : bolum.filter((x) => kiyas(x, r) <= 0);
    const o = ozet(
      p.f,
      false,
      tur,
      cerceve.map((x) => (p.s === "*" ? 1 : (x[no] ?? null))),
    );
    sonTur = o.tur;
    return [...r, o.deger];
  });
  return {
    ...t,
    sutunlar: [...t.sutunlar, { ad: pencereAdi(p), tur: sonTur }],
    satirlar,
  };
}

interface Calisma {
  once: Tablo;
  sonra: Tablo;
  adimlar: { asama: string; bolum: string; not: string; tablolar: Gorunen[] }[];
}

/** FROM'dan HAVING'e ve pencere fonksiyonlarına kadar ara tablo. `kuru` yalnız sütun yapısını kurar. */
function calisma(q: Genis, kuru = false): Calisma {
  const adimlar: Calisma["adimlar"] = [];
  // Kuru kurulumda sorgu metni henüz yoktur; sütun kısaltması yalnız adımlar için gerekir.
  const metin = kuru ? "" : genisMetni(q).join(" ");
  const kisalt = (t: Tablo) => {
    if (q.sec === "*" || kuru) return t;
    const i = t.sutunlar.flatMap((s, n) =>
      metneGore(metin, s.ad) || /\(/.test(s.ad) ? [n] : [],
    );
    return {
      ...t,
      sutunlar: i.map((n) => t.sutunlar[n] as Sutun),
      satirlar: t.satirlar.map((r) => i.map((n) => r[n] ?? null)),
    };
  };
  const goster = (t: Tablo, ek: Partial<Gorunen> = {}): Gorunen => ({
    ...kisalt(t),
    ...ek,
  });
  const adli = (t: Tablo, ad?: string): Tablo =>
    ad
      ? {
          ...t,
          sutunlar: t.sutunlar.map((s) => ({ ...s, ad: `${ad}.${s.ad}` })),
        }
      : t;

  let t = adli(q.kaynak.tablo, q.kaynak.ad);
  adimlar.push({
    asama: "FROM",
    bolum: "FROM",
    not: `${q.kaynak.tablo.ad} tablosunun ${t.satirlar.length} satırı ele alınır.`,
    tablolar: [
      {
        ...q.kaynak.tablo,
        sutunVurgu: q.kaynak.tablo.sutunlar
          .filter((s) =>
            metneGore(metin, q.kaynak.ad ? `${q.kaynak.ad}.${s.ad}` : s.ad),
          )
          .map((s) => s.ad),
      },
    ],
  });

  (q.birlesim ?? []).forEach((b, bi) => {
    const sag = adli(b.tablo, b.ad);
    const sn = b.sol ? sutunNo(t, b.sol) : -1;
    const gn = b.sag ? sutunNo(sag, b.sag) : -1;
    const bolum = `JOIN${bi}`;
    const ara: Deger[][] = [];
    const eslesen = new Set<number>();
    const birlesik: Tablo = {
      ad: "Birleştirilen satırlar",
      sutunlar: [...t.sutunlar, ...sag.sutunlar],
      satirlar: [],
    };
    const solGor = { ...t, ad: bi ? "Önceki adımın sonucu" : t.ad };
    const ciz = (i: number | null, es: number[], not: string) =>
      adimlar.push({
        asama: `${b.tur} JOIN`,
        bolum,
        not,
        tablolar: [
          goster(solGor, {
            vurgu: i === null ? [] : [i],
            sutunVurgu: b.sol ? [b.sol] : [],
          }),
          goster(sag, { vurgu: es, sutunVurgu: b.sag ? [b.sag] : [] }),
          goster({ ...birlesik, satirlar: [...ara] }),
        ],
      });
    t.satirlar.forEach((r, i) => {
      const es = sag.satirlar.flatMap((x, k) =>
        b.tur === "CROSS" || islecle("=", r[sn] ?? null, x[gn] ?? null) === true
          ? [k]
          : [],
      );
      for (const k of es) {
        eslesen.add(k);
        ara.push([...r, ...(sag.satirlar[k] as Deger[])]);
      }
      const tut = !es.length && (b.tur === "LEFT" || b.tur === "FULL");
      if (tut) ara.push([...r, ...sag.sutunlar.map(() => null)]);
      const v = sn >= 0 ? hucre(r[sn] ?? null, t.sutunlar[sn]?.tur ?? "") : "";
      ciz(
        i,
        es,
        b.tur === "CROSS"
          ? `Soldaki ${i + 1}. satır, sağdaki ${es.length} satırın her biriyle eşleştirilir.`
          : `${b.sol} = ${v}. ${b.tablo.ad} tablosunda ${es.length ? `${es.length} satır eşleşti${es.length > 1 ? "; soldaki satır bu yüzden birden çok kez yazılır" : ""}.` : v === "NULL" ? "eşleşme aranamaz: NULL hiçbir değere eşit değildir." : "eşleşen satır yok."}${es.length ? "" : tut ? ` ${b.tur} JOIN satırı korur, sağ taraf NULL olur.` : " Satır sonuca girmez."}`,
      );
    });
    if (b.tur === "RIGHT" || b.tur === "FULL") {
      const kalan = sag.satirlar.flatMap((_, k) => (eslesen.has(k) ? [] : [k]));
      for (const k of kalan)
        ara.push([
          ...t.sutunlar.map(() => null),
          ...(sag.satirlar[k] as Deger[]),
        ]);
      ciz(
        null,
        kalan,
        kalan.length
          ? `${b.tablo.ad} tablosunda eşleşmeyen ${kalan.length} satır da korunur; sol taraf NULL olur.`
          : `${b.tablo.ad} tablosunda eşleşmeyen satır kalmadı.`,
      );
    }
    t = { ...birlesik, satirlar: ara };
  });

  if (q.ek) t = hesapla(t, q.ek);
  const once = t;
  if (q.kosul && !kuru) {
    const durum: SatirDurumu[] = t.satirlar.map(() => "bekliyor");
    const kalan: Deger[][] = [];
    const neden = t.satirlar.map(() => "");
    const kullanilan = t.sutunlar
      .filter((s) => metneGore(kosulMetni(t, q.kosul as Kosul), s.ad))
      .map((s) => s.ad);
    t.satirlar.forEach((r, i) => {
      const s = kosulSonucu(t, q.kosul as Kosul, r);
      neden[i] = s.adimlar.join("; ");
      durum[i] = s.sonuc === true ? "kaldi" : "elendi";
      if (s.sonuc === true) kalan.push(r);
      const d = [...durum];
      d[i] = "inceleniyor";
      adimlar.push({
        asama: "WHERE",
        bolum: "WHERE",
        not: `${i + 1}. satır: ${s.adimlar.join("; ")}. ${s.sonuc === true ? "Satır kalır." : s.sonuc === null ? "Sonuç bilinmiyor; satır elenir." : "Satır elenir."}`,
        tablolar: [
          goster(t, { durum: d, neden: [...neden], sutunVurgu: kullanilan }),
        ],
      });
    });
    adimlar.push({
      asama: "WHERE",
      bolum: "WHERE",
      not: `Süzme bitti: ${t.satirlar.length} satırdan ${kalan.length} satır kaldı.`,
      tablolar: [
        goster(t, { durum: [...durum], neden, sutunVurgu: kullanilan }),
      ],
    });
    t = { ...t, satirlar: kalan };
  }

  const oz = ozetler(q);
  if (q.grup?.length || oz.length) {
    const g = (q.grup ?? []).map((s) => sutunNo(t, s));
    const gruplar: Deger[][][] = [];
    const nerede = t.satirlar.map((r) => {
      const a = anahtarla(g.map((n) => r[n] ?? null));
      let k = gruplar.findIndex(
        (x) => anahtarla(g.map((n) => x[0]?.[n] ?? null)) === a,
      );
      if (k < 0) k = gruplar.push([]) - 1;
      gruplar[k]?.push(r);
      return k;
    });
    // GROUP BY yoksa satır kalmasa da tek grup vardır.
    if (!g.length && !gruplar.length) gruplar.push([]);
    const turler: string[] = [];
    const hesap = (x: Deger[][]) =>
      oz.map((m, i) => {
        const [, f, farkli, s] = OZET.exec(m) as unknown as string[];
        const n = s === "*" ? -1 : sutunNo(t, s as string);
        const o = ozet(
          f as string,
          !!farkli,
          t.sutunlar[n]?.tur ?? "int",
          x.map((r) => (n < 0 ? 1 : (r[n] ?? null))),
        );
        turler[i] = o.tur;
        return o.deger;
      });
    const satirlar = gruplar.map((x) => [
      ...g.map((n) => x[0]?.[n] ?? null),
      ...hesap(x),
    ]);
    if (kuru) hesap([]);
    const gruplu: Tablo = {
      ad: g.length ? "Gruplar" : "Özet satırı",
      sutunlar: [
        ...g.map((n) => ({ ...(t.sutunlar[n] as Sutun), anahtar: undefined })),
        ...oz.map((m, i) => ({ ad: m, tur: turler[i] ?? "int" })),
      ],
      satirlar,
    };
    if (!kuru) {
      const ad = (k: number) =>
        g
          .map((n, j) =>
            hucre(satirlar[k]?.[j] ?? null, t.sutunlar[n]?.tur ?? ""),
          )
          .join(", ");
      if (g.length)
        adimlar.push({
          asama: "GROUP BY",
          bolum: "GROUP BY",
          not: `${q.grup?.join(" ve ")} değeri aynı olan satırlar bir araya gelir: ${gruplar.length} grup.`,
          tablolar: [
            goster(t, {
              ad: "Gruplanan satırlar",
              grup: nerede,
              sutunVurgu: q.grup,
            }),
          ],
        });
      gruplar.forEach((x, k) => {
        adimlar.push({
          asama: "Özetleme",
          bolum: g.length ? "GROUP BY" : "SELECT",
          not: `${g.length ? `${ad(k)} grubu` : "Bütün satırlar tek grup"}: ${x.length} satır.${oz.length ? ` ${oz.map((m, i) => `${m} = ${hucre(satirlar[k]?.[g.length + i] ?? null, turler[i] ?? "")}`).join(", ")}.` : ""}`,
          tablolar: [
            goster(t, {
              ad: "Gruplanan satırlar",
              grup: nerede,
              vurgu: nerede.flatMap((z, i) => (z === k ? [i] : [])),
            }),
            { ...gruplu, satirlar: satirlar.slice(0, k + 1), vurgu: [k] },
          ],
        });
      });
    }
    t = gruplu;
  }
  if (q.son) t = hesapla(t, q.son);
  if (q.having && !kuru) {
    const durum: SatirDurumu[] = t.satirlar.map(() => "bekliyor");
    const kalan: Deger[][] = [];
    const neden = t.satirlar.map(() => "");
    t.satirlar.forEach((r, i) => {
      const s = kosulSonucu(t, q.having as Kosul, r);
      neden[i] = s.adimlar.join("; ");
      durum[i] = s.sonuc === true ? "kaldi" : "elendi";
      if (s.sonuc === true) kalan.push(r);
      const d = [...durum];
      d[i] = "inceleniyor";
      adimlar.push({
        asama: "HAVING",
        bolum: "HAVING",
        not: `${i + 1}. grup: ${s.adimlar.join("; ")}. ${s.sonuc === true ? "Grup kalır." : "Grup elenir."}`,
        tablolar: [{ ...t, durum: d, neden: [...neden] }],
      });
    });
    t = { ...t, satirlar: kalan };
  }
  for (const p of q.pencere ?? []) {
    t = pencereEkle(t, p);
    if (kuru) continue;
    const bol = (p.bol ?? []).map((s) => sutunNo(t, s));
    const anah = t.satirlar.map((r) => anahtarla(bol.map((n) => r[n] ?? null)));
    const tek = [...new Set(anah)];
    adimlar.push({
      asama: "OVER",
      bolum: "SELECT",
      not: `${pencereAdi(p)}: ${p.bol?.length ? `satırlar ${p.bol.join(", ")} değerine göre ${tek.length} bölüme ayrılır` : "bütün satırlar tek bölümdür"}${p.sirala ? `, bölüm içinde ${olcutMetni(p.sirala)} sırası kullanılır` : ""}. Her satıra bir değer yazılır; satırlar birleşmez.`,
      tablolar: [
        goster(t, {
          ad: "Pencere hesabı",
          grup: p.bol?.length ? anah.map((a) => tek.indexOf(a)) : undefined,
          sutunVurgu: [pencereAdi(p)],
        }),
      ],
    });
  }
  return { once, sonra: t, adimlar };
}

/** Sorgu tanımından metni, adımları ve sonucu üretir. */
export function genis(q: Genis): Betik {
  const sql = genisMetni(q);
  const ilk = sql.length - cizgiler(q).length;
  const bolumler = cizgiler(q).map((x) => x.bolum);
  const adimlar: Adim[] = [];
  let bas = 0;
  for (const c of q.ile ?? []) {
    const b = genis(c.sorgu);
    const cocuk = cizgiler(c.sorgu).length;
    for (const a of b.adimlar)
      adimlar.push({
        ...a,
        asama: `${c.ad} · ${a.asama}`,
        satir: a.satir.map((x) => x + bas + 1),
      });
    bas += cocuk + 2;
  }
  const c = calisma(q);
  let t = c.sonra;
  const ekle = (
    asama: string,
    bolum: string,
    not: string,
    tablolar: Gorunen[],
  ) =>
    adimlar.push({
      asama,
      satir: [ilk + Math.max(0, bolumler.indexOf(bolum))],
      not,
      tablolar,
    });
  for (const a of c.adimlar) ekle(a.asama, a.bolum, a.not, a.tablolar);

  const sec =
    q.sec === "*"
      ? t.sutunlar.map((s) => ({ ifade: s.ad, ad: s.ad }))
      : q.sec.map((s) =>
          typeof s === "string"
            ? { ifade: s, ad: s.replace(/^\w+\.(?=\w+$)/, "") }
            : s,
        );
  const no = sec.map((s) => sutunNo(t, s.ifade));
  let satirlar = t.satirlar.map((r) => ({
    r,
    d: no.map((n) => r[n] ?? null),
  }));
  const sutunlar = sec.map((s, i) => ({
    ad: s.ad,
    tur: t.sutunlar[no[i] as number]?.tur ?? "",
  }));
  const tablo = (ad: string): Gorunen => ({
    ad: `${ad} · ${satirlar.length} satır`,
    sutunlar,
    satirlar: satirlar.map((x) => x.d),
  });
  ekle(
    "SELECT",
    "SELECT",
    `Sonuçta şu sütunlar kalır: ${sutunlar.map((s) => s.ad).join(", ")}.`,
    [tablo("Ara sonuç")],
  );
  if (q.farkli) {
    const gorulen = new Set<string>();
    const once = satirlar.length;
    satirlar = satirlar.filter((x) => {
      const k = anahtarla(x.d);
      return !gorulen.has(k) && !!gorulen.add(k);
    });
    ekle(
      "DISTINCT",
      "SELECT",
      `Aynı olan sonuç satırlarından biri kalır: ${once} satırdan ${satirlar.length} satır.`,
      [tablo("Ara sonuç")],
    );
  }
  const olc = (q.sirala ?? []).map((o) => {
    const n = sutunlar.findIndex((s) => s.ad === o.sutun);
    return {
      o,
      al: (x: (typeof satirlar)[0]) =>
        (n >= 0 ? x.d[n] : x.r[sutunNo(t, o.sutun)]) ?? null,
    };
  });
  const kiyas = (a: (typeof satirlar)[0], b: (typeof satirlar)[0]) => {
    for (const { o, al } of olc) {
      const c = karsilastir(al(a), al(b));
      if (c) return o.azalan ? -c : c;
    }
    return 0;
  };
  if (olc.length) {
    satirlar = [...satirlar].sort(kiyas);
    ekle(
      "ORDER BY",
      "ORDER BY",
      `Satırlar ${(q.sirala as Olcut[]).map((o) => `${o.sutun} değerine göre ${o.azalan ? "büyükten küçüğe" : "küçükten büyüğe"}`).join(", eşitlikte ")} dizilir.`,
      [tablo("Ara sonuç")],
    );
  }
  if (q.sayfa) {
    const { atla, al } = q.sayfa;
    satirlar = satirlar.slice(atla, atla + al);
    ekle(
      "OFFSET ve FETCH",
      "OFFSET",
      `İlk ${atla} satır atlanır, sonraki en çok ${al} satır alınır.`,
      [tablo("Ara sonuç")],
    );
  }
  if (q.ust) {
    const { n, esitlerle } = q.ust;
    const sinir = satirlar[n - 1];
    satirlar = satirlar.filter(
      (x, i) => i < n || (esitlerle && sinir && kiyas(sinir, x) === 0),
    );
    ekle(
      "TOP",
      "SELECT",
      `Baştan ${n} satır alınır${esitlerle ? "; son sıradakiyle eşit olanlar da eklenir" : ""}.`,
      [tablo("Ara sonuç")],
    );
  }
  t = { ...t, satirlar: satirlar.map((x) => x.r) };
  const sonAdim = adimlar.at(-1);
  if (sonAdim) sonAdim.tablolar = [tablo("Beklenen sonuç")];
  return {
    sql,
    adimlar,
    sonuc: { sutunlar, satirlar: satirlar.map((x) => x.d), kaynak: [] },
  };
}

/** Sorgu sonucunu adlı bir tabloya çevirir (CTE ve türetilmiş tablo için). */
export const tabloOlarak = (ad: string, q: Genis): Tablo => {
  const s = genis(q).sonuc as SonucTablosu;
  return {
    ad,
    sutunlar: s.sutunlar.map((x) => ({
      ad: x.ad,
      tur: x.tur,
      bos: s.satirlar.some((r) => r[s.sutunlar.indexOf(x)] === null),
    })),
    satirlar: s.satirlar,
  };
};

export type KumeIslemi = "UNION" | "UNION ALL" | "INTERSECT" | "EXCEPT";

/** İki sorgunun sonucunu küme işlemiyle birleştirir. */
export function kume(
  sol: Genis,
  op: KumeIslemi,
  sag: Genis,
  sirala?: Olcut[],
): Betik {
  const a = genis(sol);
  const b = genis(sag);
  const sa = a.sonuc as SonucTablosu;
  const sb = b.sonuc as SonucTablosu;
  const iste = (l: Deger[][], r: Deger[]) =>
    l.some((x) => anahtarla(x) === anahtarla(r));
  const tekil = (l: Deger[][]) => l.filter((r, i) => !iste(l.slice(0, i), r));
  let satirlar =
    op === "UNION ALL"
      ? [...sa.satirlar, ...sb.satirlar]
      : op === "UNION"
        ? tekil([...sa.satirlar, ...sb.satirlar])
        : tekil(
            sa.satirlar.filter(
              (r) => iste(sb.satirlar, r) === (op === "INTERSECT"),
            ),
          );
  if (sirala)
    satirlar = [...satirlar].sort((x, y) => {
      for (const o of sirala) {
        const n = sa.sutunlar.findIndex((s) => s.ad === o.sutun);
        const c = karsilastir(x[n] ?? null, y[n] ?? null);
        if (c) return o.azalan ? -c : c;
      }
      return 0;
    });
  const kes = (l: string[]) => l.map((x) => x.replace(/;$/, ""));
  const sql = [...kes(a.sql), op, ...kes(b.sql)];
  if (sirala) sql.push(`ORDER BY ${olcutMetni(sirala)}`);
  sql[sql.length - 1] += ";";
  const T = (ad: string, s: SonucTablosu, ek: Partial<Gorunen> = {}) => ({
    ad: `${ad} · ${s.satirlar.length} satır`,
    sutunlar: s.sutunlar,
    satirlar: s.satirlar,
    ...ek,
  });
  const sonuc = { sutunlar: sa.sutunlar, satirlar, kaynak: [] };
  const ANLAM: Record<KumeIslemi, string> = {
    "UNION ALL": "İki sonuç alt alta eklenir; tekrarlar kalır.",
    UNION: "İki sonuç alt alta eklenir, aynı satırlar teke iner.",
    INTERSECT: "Yalnız iki sonuçta da bulunan satırlar kalır.",
    EXCEPT: "Üstteki sonuçtan, alttakinde de bulunan satırlar çıkarılır.",
  };
  const n = a.sql.length;
  return {
    sql,
    sonuc,
    adimlar: [
      {
        asama: "Üstteki sorgu",
        satir: a.sql.map((_, i) => i),
        not: `Üstteki sorgu ${sa.satirlar.length} satır verir.`,
        tablolar: [T("Üstteki sonuç", sa)],
      },
      {
        asama: "Alttaki sorgu",
        satir: b.sql.map((_, i) => n + 1 + i),
        not: `Alttaki sorgu ${sb.satirlar.length} satır verir. Sütun sayısı ve türleri üsttekiyle uyumludur.`,
        tablolar: [T("Üstteki sonuç", sa), T("Alttaki sonuç", sb)],
      },
      {
        asama: op,
        satir: [n],
        not: `${ANLAM[op]} Sonuç ${satirlar.length} satırdır.`,
        tablolar: [
          T("Üstteki sonuç", sa, {
            vurgu: sa.satirlar.flatMap((r, i) =>
              iste(sb.satirlar, r) ? [i] : [],
            ),
          }),
          T("Alttaki sonuç", sb, {
            vurgu: sb.satirlar.flatMap((r, i) =>
              iste(sa.satirlar, r) ? [i] : [],
            ),
          }),
          T("Beklenen sonuç", sonuc),
        ],
      },
    ],
  };
}

/** Veri değiştiren komutun önce/sonra anlatımı. */
function degisimBetigi(
  sql: string[],
  t: Tablo,
  adimlar: Adim[],
  sonra: Deger[][],
): Betik {
  return {
    sql,
    adimlar,
    sonuc: null,
    degisen: { ...t, satirlar: sonra },
  };
}

/** INSERT INTO … VALUES. Yazılmayan sütun NULL olur; kimlik sütunu verilmezse sıradaki numara gelir. */
export function ekle(
  t: Tablo,
  sutunlar: string[],
  yeni: Deger[][],
  yaz: (d: Deger, s: Sutun) => string,
): Betik {
  const s = sutunlar.map((x) => t.sutunlar[sutunNo(t, x)] as Sutun);
  const sql = [
    `INSERT INTO ${t.ad} (${sutunlar.join(", ")})`,
    ...yeni.map(
      (r, i) =>
        `${i ? "       " : "VALUES "}(${r.map((d, k) => yaz(d, s[k] as Sutun)).join(", ")})${i < yeni.length - 1 ? "," : ";"}`,
    ),
  ];
  const adimlar: Adim[] = [
    {
      asama: "Önce",
      satir: [0],
      not: `${t.ad} tablosunda ${t.satirlar.length} satır var. ${sutunlar.join(", ")} sütunlarına değer verilecek.`,
      tablolar: [{ ...t, sutunVurgu: sutunlar }],
    },
  ];
  let son = t.satirlar;
  yeni.forEach((r, i) => {
    const id = Math.max(0, ...son.map((x) => Number(x[0]))) + 1;
    const satir = t.sutunlar.map((x, k) => {
      const j = sutunlar.indexOf(x.ad);
      return j >= 0 ? (r[j] ?? null) : k === 0 ? id : null;
    });
    son = [...son, satir];
    adimlar.push({
      asama: "INSERT",
      satir: [i + 1],
      not: `${i + 1}. değer listesi yeni bir satır olur.${sutunlar.includes(t.sutunlar[0]?.ad ?? "") ? "" : ` ${t.sutunlar[0]?.ad} yazılmadığı için sıradaki numarayı (${id}) sunucu verir.`}`,
      tablolar: [
        {
          ...t,
          satirlar: son,
          durum: son.map((_, k) =>
            k < t.satirlar.length ? "kaldi" : "eklendi",
          ),
        },
      ],
    });
  });
  return degisimBetigi(sql, t, adimlar, son);
}

/** UPDATE … SET … WHERE. `ata` her sütun için T-SQL yazımını ve yeni değeri verir. */
export function guncelle(
  t: Tablo,
  ata: { s: string; sql: string; f: (al: (s: string) => Deger) => Deger }[],
  kosul?: Kosul,
): Betik {
  const sql = [
    `UPDATE ${t.ad}`,
    `SET ${ata.map((a) => `${a.s} = ${a.sql}`).join(", ")}`,
    ...(kosul ? [`WHERE ${kosulMetni(t, kosul)}`] : []),
  ];
  sql[sql.length - 1] += ";";
  const uyar = t.satirlar.map(
    (r) => !kosul || kosulSonucu(t, kosul, r).sonuc === true,
  );
  const son = t.satirlar.map((r, i) => {
    if (!uyar[i]) return r;
    const y = [...r];
    for (const a of ata)
      y[sutunNo(t, a.s)] = a.f((s) => r[sutunNo(t, s)] ?? null);
    return y;
  });
  const n = uyar.filter(Boolean).length;
  const alan = ata.map((a) => a.s);
  return degisimBetigi(
    sql,
    t,
    [
      {
        asama: "Önce",
        satir: [0],
        not: `${t.ad} tablosunun şimdiki hâli.`,
        tablolar: [{ ...t, sutunVurgu: alan }],
      },
      {
        asama: "WHERE",
        satir: [kosul ? 2 : 0],
        not: kosul
          ? `Koşula uyan ${n} satır değişecek; diğerlerine dokunulmaz.`
          : `WHERE yok: ${n} satırın hepsi değişecek.`,
        tablolar: [
          {
            ...t,
            durum: uyar.map((x) => (x ? "kaldi" : "elendi")),
            sutunVurgu: alan,
          },
        ],
      },
      {
        asama: "UPDATE",
        satir: [1],
        not: `Yeni değerler yazıldı. Etkilenen satır sayısı: ${n}.`,
        tablolar: [
          {
            ...t,
            satirlar: son,
            durum: uyar.map((x) => (x ? "degisti" : "kaldi")),
            sutunVurgu: alan,
          },
        ],
      },
    ],
    son,
  );
}

/** DELETE FROM … WHERE. */
export function sil(t: Tablo, kosul?: Kosul): Betik {
  const sql = [
    `DELETE FROM ${t.ad}`,
    ...(kosul ? [`WHERE ${kosulMetni(t, kosul)}`] : []),
  ];
  sql[sql.length - 1] += ";";
  const uyar = t.satirlar.map(
    (r) => !kosul || kosulSonucu(t, kosul, r).sonuc === true,
  );
  const n = uyar.filter(Boolean).length;
  const son = t.satirlar.filter((_, i) => !uyar[i]);
  return degisimBetigi(
    sql,
    t,
    [
      {
        asama: "Önce",
        satir: [0],
        not: `${t.ad} tablosunda ${t.satirlar.length} satır var.`,
        tablolar: [t],
      },
      {
        asama: "WHERE",
        satir: [kosul ? 1 : 0],
        not: kosul
          ? `Koşula uyan ${n} satır silinecek.`
          : `WHERE yok: ${n} satırın hepsi silinecek.`,
        tablolar: [{ ...t, durum: uyar.map((x) => (x ? "silindi" : "kaldi")) }],
      },
      {
        asama: "Sonra",
        satir: [0],
        not: `Tabloda ${son.length} satır kaldı. Etkilenen satır sayısı: ${n}.`,
        tablolar: [{ ...t, satirlar: son }],
      },
    ],
    son,
  );
}
