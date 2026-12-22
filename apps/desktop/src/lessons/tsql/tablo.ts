/**
 * T-SQL derslerinin tablo ve sorgu tanımları (0.8.0A). Bu dosya bir SQL motoru değildir ve T-SQL metni
 * okumaz: yazarın hazırladığı sorgu tanımından hem gösterilecek T-SQL metnini hem de beklenen sonucu
 * üretir; böylece ikisi birbirinden ayrışamaz. Öğrencinin yazdığı sorgu burada çalıştırılmaz.
 * Sonuçlar gerçek SQL Server'da henüz denenmedi; arayüz bunu açıkça yazar.
 */
export type Deger = string | number | null;

export interface Sutun {
  ad: string;
  /** SQL Server veri türü, ör. decimal(10,2). */
  tur: string;
  anahtar?: "PK" | "FK";
  /** FK sütununun gösterdiği tablo ve sütun. */
  hedef?: { tablo: string; sutun: string };
  /** NULL kabul eder mi? */
  bos?: boolean;
}

export interface Tablo {
  ad: string;
  sutunlar: Sutun[];
  satirlar: Deger[][];
}

export type Islec = "=" | "<>" | ">" | "<" | ">=" | "<=";

export type Kosul =
  | { t: "karsi"; s: string; op: Islec; d: Deger }
  | { t: "arasi"; s: string; alt: Deger; ust: Deger; degil?: boolean }
  | { t: "icinde"; s: string; liste: Deger[]; degil?: boolean }
  | { t: "benzer"; s: string; desen: string; degil?: boolean }
  | { t: "bos"; s: string; degil?: boolean }
  | { t: "ve"; a: Kosul; b: Kosul }
  | { t: "veya"; a: Kosul; b: Kosul }
  | { t: "degil"; a: Kosul }
  /** Metni ve hesabı ayrı verilen koşul: sütunla sütun, alt sorgu, EXISTS gibi (0.8.1). */
  | {
      t: "ham";
      /** Alt sorguda okunan tablolar; soruda gösterilir. */
      tablolar?: Tablo[];
      metin: string;
      f: (al: (sutun: string) => Deger) => Mantik;
      acik: (al: (sutun: string) => Deger) => string;
    };

/** Seçilen sütun ya da "sütun işlem sayı" biçiminde hesap (sayı, yazıldığı basamaklarla metindir). */
export type Secim =
  string | { sol: string; op: "+" | "-" | "*"; sag: string; ad: string };

export interface Sorgu {
  tablo: Tablo;
  sutunlar: "*" | Secim[];
  farkli?: boolean;
  ust?: { n: number; esitlerle?: boolean };
  kosul?: Kosul;
  sirala?: { sutun: string; azalan?: boolean }[];
}

/** Üç değerli mantık: null, UNKNOWN (bilinmiyor) demektir. */
export type Mantik = boolean | null;

export const mantikAdi = (m: Mantik) =>
  m === null ? "bilinmiyor" : m ? "doğru" : "yanlış";

export const sutunNo = (t: Tablo, ad: string) => {
  const i = t.sutunlar.findIndex((s) => s.ad === ad);
  if (i < 0) throw new Error(`${t.ad} tablosunda ${ad} sütunu yok`);
  return i;
};

/** decimal(p,s) sütununda virgülden sonraki basamak sayısı; diğer türlerde 0. */
export const olcek = (tur: string) =>
  Number(/^decimal\(\d+,(\d+)\)$/.exec(tur)?.[1] ?? 0);

const metinMi = (tur: string) => /char/.test(tur);

/** Sonuç tablosunda görünen biçim: decimal sütun kendi ölçeğiyle yazılır. */
export const hucre = (d: Deger, tur: string): string =>
  d === null ? "NULL" : typeof d === "number" ? d.toFixed(olcek(tur)) : d;

/** T-SQL sabiti: metin N'…', tarih '…', sayı sütunun ölçeğiyle. */
export function sabit(d: Deger, tur: string): string {
  if (d === null) return "NULL";
  if (typeof d === "number")
    return Number.isInteger(d) ? String(d) : d.toFixed(olcek(tur));
  return `${metinMi(tur) ? "N" : ""}'${d.replaceAll("'", "''")}'`;
}

const buyuk = (s: string) => s.toLocaleUpperCase("tr");

/** Eğitim veritabanı Turkish_CI_AS varsayar: büyük-küçük harf ayrılmaz, Türk alfabesiyle sıralanır. */
export function karsilastir(a: Deger, b: Deger): number {
  if (a === null || b === null) return a === b ? 0 : a === null ? -1 : 1; // sıralamada NULL en küçüktür
  if (typeof a === "number" && typeof b === "number") return a - b;
  return buyuk(String(a)).localeCompare(buyuk(String(b)), "tr");
}

export function islecle(op: Islec, a: Deger, b: Deger): Mantik {
  if (a === null || b === null) return null;
  const c = karsilastir(a, b);
  switch (op) {
    case "=":
      return c === 0;
    case "<>":
      return c !== 0;
    case ">":
      return c > 0;
    case "<":
      return c < 0;
    case ">=":
      return c >= 0;
    case "<=":
      return c <= 0;
  }
}

const degil = (m: Mantik): Mantik => (m === null ? null : !m);
const veMantik = (a: Mantik, b: Mantik): Mantik =>
  a === false || b === false ? false : a === null || b === null ? null : true;
const veyaMantik = (a: Mantik, b: Mantik): Mantik =>
  a === true || b === true ? true : a === null || b === null ? null : false;

/** LIKE deseni: % (sıfır ya da daha çok), _ (tek karakter), [..] ve [^..] (küme). */
export function benzerMi(metin: string, desen: string): boolean {
  let re = "";
  for (let i = 0; i < desen.length; i++) {
    const c = desen[i] as string;
    const son = c === "[" ? desen.indexOf("]", i + 1) : -1;
    if (c === "%") re += "[\\s\\S]*";
    else if (c === "_") re += "[\\s\\S]";
    else if (son > 0) {
      re += `[${buyuk(desen.slice(i + 1, son)).replaceAll("\\", "\\\\")}]`;
      i = son;
    } else re += buyuk(c).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`, "u").test(buyuk(metin));
}

/** Koşulun bir satırdaki sonucu ve değerler yerine konmuş hâli. */
export function kosulSonucu(
  t: Tablo,
  k: Kosul,
  satir: Deger[],
): { sonuc: Mantik; adimlar: string[] } {
  if (k.t === "ve" || k.t === "veya") {
    const a = kosulSonucu(t, k.a, satir);
    const b = kosulSonucu(t, k.b, satir);
    const sonuc = (k.t === "ve" ? veMantik : veyaMantik)(a.sonuc, b.sonuc);
    return {
      sonuc,
      adimlar: [
        ...a.adimlar,
        ...b.adimlar,
        `${mantikAdi(a.sonuc)} ${k.t === "ve" ? "AND" : "OR"} ${mantikAdi(b.sonuc)} → ${mantikAdi(sonuc)}`,
      ],
    };
  }
  if (k.t === "degil") {
    const a = kosulSonucu(t, k.a, satir);
    const sonuc = degil(a.sonuc);
    return {
      sonuc,
      adimlar: [
        ...a.adimlar,
        `NOT ${mantikAdi(a.sonuc)} → ${mantikAdi(sonuc)}`,
      ],
    };
  }
  if (k.t === "ham") {
    const al = (s: string) => satir[sutunNo(t, s)] ?? null;
    const sonuc = k.f(al);
    return { sonuc, adimlar: [`${k.acik(al)} → ${mantikAdi(sonuc)}`] };
  }
  const i = sutunNo(t, k.s);
  const tur = t.sutunlar[i]?.tur ?? "";
  const v = satir[i] ?? null;
  const yazi = sabit(v, tur);
  let sonuc: Mantik;
  if (k.t === "bos") sonuc = (v === null) !== !!k.degil;
  else {
    if (k.t === "karsi") sonuc = islecle(k.op, v, k.d);
    else if (k.t === "arasi")
      sonuc = veMantik(islecle(">=", v, k.alt), islecle("<=", v, k.ust));
    else if (k.t === "icinde")
      sonuc = k.liste
        .map((d) => islecle("=", v, d))
        .reduce(veyaMantik, false as Mantik);
    else sonuc = v === null ? null : benzerMi(String(v), k.desen);
    if (k.t !== "karsi" && k.degil) sonuc = degil(sonuc);
  }
  return {
    sonuc,
    adimlar: [`${kosulMetni(t, k, yazi)} → ${mantikAdi(sonuc)}`],
  };
}

/** Koşulun T-SQL metni. `yerine` verilirse sütun adının yerine o değer yazılır. */
export function kosulMetni(t: Tablo, k: Kosul, yerine?: string): string {
  if (k.t === "ve" || k.t === "veya") {
    const parca = (x: Kosul) =>
      (k.t === "ve" && x.t === "veya") || (k.t === "veya" && x.t === "ve")
        ? `(${kosulMetni(t, x)})`
        : kosulMetni(t, x);
    return `${parca(k.a)} ${k.t === "ve" ? "AND" : "OR"} ${parca(k.b)}`;
  }
  if (k.t === "degil") {
    const ic = kosulMetni(t, k.a);
    return `NOT ${k.a.t === "ve" || k.a.t === "veya" ? `(${ic})` : ic}`;
  }
  if (k.t === "ham") return k.metin;
  const tur = t.sutunlar[sutunNo(t, k.s)]?.tur ?? "";
  const s = yerine ?? k.s;
  const n = "degil" in k && k.degil ? "NOT " : "";
  switch (k.t) {
    case "karsi":
      return `${s} ${k.op} ${sabit(k.d, tur)}`;
    case "arasi":
      return `${s} ${n}BETWEEN ${sabit(k.alt, tur)} AND ${sabit(k.ust, tur)}`;
    case "icinde":
      return `${s} ${n}IN (${k.liste.map((d) => sabit(d, tur)).join(", ")})`;
    case "benzer":
      return `${s} ${n}LIKE ${sabit(k.desen, tur)}`;
    case "bos":
      return `${s} IS ${n}NULL`;
  }
}

export interface Satir {
  bolum: "SELECT" | "FROM" | "WHERE" | "ORDER BY";
  metin: string;
}

/** Sorgunun T-SQL metni, yan tümce başına bir satır. */
export function sorguSatirlari(q: Sorgu): Satir[] {
  const liste =
    q.sutunlar === "*"
      ? "*"
      : q.sutunlar
          .map((s) =>
            typeof s === "string" ? s : `${s.sol} ${s.op} ${s.sag} AS ${s.ad}`,
          )
          .join(", ");
  const ust = q.ust
    ? `TOP (${q.ust.n}) ${q.ust.esitlerle ? "WITH TIES " : ""}`
    : "";
  const out: Satir[] = [
    {
      bolum: "SELECT",
      metin: `SELECT ${q.farkli ? "DISTINCT " : ""}${ust}${liste}`,
    },
    { bolum: "FROM", metin: `FROM ${q.tablo.ad}` },
  ];
  if (q.kosul)
    out.push({
      bolum: "WHERE",
      metin: `WHERE ${kosulMetni(q.tablo, q.kosul)}`,
    });
  if (q.sirala?.length)
    out.push({
      bolum: "ORDER BY",
      metin: `ORDER BY ${q.sirala.map((s) => s.sutun + (s.azalan ? " DESC" : "")).join(", ")}`,
    });
  const son = out.at(-1);
  if (son) son.metin += ";";
  return out;
}

export const sorguMetni = (q: Sorgu) => sorguSatirlari(q).map((s) => s.metin);

/** decimal toplama/çıkarma ölçeği büyük olanınki, çarpma ölçekleri toplamıdır (precision, scale, length). */
function hesapla(d: Deger, tur: string, s: Exclude<Secim, string>): Deger {
  if (d === null) return null;
  const a = olcek(tur);
  const b = s.sag.split(".")[1]?.length ?? 0;
  const x = Math.round(Number(d) * 10 ** a);
  const y = Math.round(Number(s.sag) * 10 ** b);
  if (s.op === "*") return (x * y) / 10 ** (a + b);
  const m = Math.max(a, b);
  const p = x * 10 ** (m - a);
  const q = y * 10 ** (m - b);
  return (s.op === "+" ? p + q : p - q) / 10 ** m;
}

export interface SonucTablosu {
  sutunlar: Sutun[];
  satirlar: Deger[][];
  /** Her sonuç satırının geldiği kaynak satır (0 tabanlı); DISTINCT'te ilk görüleni. */
  kaynak: number[];
}

export interface SorguAdimi {
  asama: "FROM" | "WHERE" | "SELECT" | "DISTINCT" | "ORDER BY" | "TOP";
  not: string;
  /** Kaynak satırların durumu. */
  durum: ("bekliyor" | "inceleniyor" | "kaldi" | "elendi")[];
  sonuc: SonucTablosu | null;
}

export const anahtarla = (satir: Deger[]) =>
  JSON.stringify(satir.map((d) => (typeof d === "string" ? buyuk(d) : d)));

/** Sorgunun mantıksal işlem sırasındaki adımları: FROM, WHERE, SELECT, DISTINCT, ORDER BY, TOP. */
export function sorguAdimlari(q: Sorgu): SorguAdimi[] {
  const { tablo: t } = q;
  const adimlar: SorguAdimi[] = [];
  const durum: SorguAdimi["durum"] = t.satirlar.map(() => "kaldi");
  const ekle = (
    asama: SorguAdimi["asama"],
    not: string,
    sonuc: SonucTablosu | null = null,
  ) => adimlar.push({ asama, not, durum: [...durum], sonuc });

  ekle("FROM", `${t.ad} tablosunun ${t.satirlar.length} satırı ele alınır.`);
  if (q.kosul) {
    durum.fill("bekliyor");
    t.satirlar.forEach((satir, i) => {
      const r = kosulSonucu(t, q.kosul as Kosul, satir);
      durum[i] = r.sonuc === true ? "kaldi" : "elendi";
      const goster: SorguAdimi["durum"] = [...durum];
      goster[i] = "inceleniyor";
      adimlar.push({
        asama: "WHERE",
        not: `${i + 1}. satır: ${r.adimlar.join("; ")}. ${
          r.sonuc === true
            ? "Satır kalır."
            : r.sonuc === null
              ? "Koşul doğru olmadığı için satır elenir (NULL ile karşılaştırma)."
              : "Satır elenir."
        }`,
        durum: goster,
        sonuc: null,
      });
    });
    const kalan = durum.filter((d) => d === "kaldi").length;
    ekle(
      "WHERE",
      `Süzme bitti: ${t.satirlar.length} satırdan ${kalan} satır kaldı.`,
    );
  }

  const secimler: Secim[] =
    q.sutunlar === "*" ? t.sutunlar.map((s) => s.ad) : q.sutunlar;
  const sutunlar = secimler.map((s): Sutun => {
    if (typeof s === "string") return t.sutunlar[sutunNo(t, s)] as Sutun;
    const tur = t.sutunlar[sutunNo(t, s.sol)]?.tur ?? "int";
    const a = olcek(tur);
    const b = s.sag.split(".")[1]?.length ?? 0;
    const o = s.op === "*" ? a + b : Math.max(a, b);
    return { ad: s.ad, tur: o ? `decimal(38,${o})` : "int" };
  });
  let satirlar = t.satirlar
    .map((satir, i) => ({
      i,
      kaynak: satir,
      deger: secimler.map((s) => {
        const n = sutunNo(t, typeof s === "string" ? s : s.sol);
        const d = satir[n] ?? null;
        return typeof s === "string"
          ? d
          : hesapla(d, t.sutunlar[n]?.tur ?? "", s);
      }),
    }))
    .filter((x) => durum[x.i] === "kaldi");
  const tablo = (): SonucTablosu => ({
    sutunlar,
    satirlar: satirlar.map((x) => x.deger),
    kaynak: satirlar.map((x) => x.i),
  });
  ekle(
    "SELECT",
    q.sutunlar === "*"
      ? "Yıldız bütün sütunları alır."
      : `Kalan satırlardan ${secimler.map((s) => (typeof s === "string" ? s : s.ad)).join(", ")} ${secimler.length > 1 ? "sütunları" : "sütunu"} alınır.`,
    tablo(),
  );
  if (q.farkli) {
    const once = satirlar.length;
    const gorulen = new Set<string>();
    satirlar = satirlar.filter((x) => {
      const k = anahtarla(x.deger);
      return !gorulen.has(k) && !!gorulen.add(k);
    });
    ekle(
      "DISTINCT",
      `Aynı olan sonuç satırlarından biri kalır: ${once} satırdan ${satirlar.length} satır.`,
      tablo(),
    );
  }
  const olcut = q.sirala ?? [];
  const sirala = (a: (typeof satirlar)[0], b: (typeof satirlar)[0]) => {
    for (const o of olcut) {
      // ORDER BY önce sonuçtaki ada (takma ad), yoksa tablonun sütununa bakar.
      const n = sutunlar.findIndex((s) => s.ad === o.sutun);
      const al = (x: typeof a) =>
        (n >= 0 ? x.deger[n] : x.kaynak[sutunNo(t, o.sutun)]) ?? null;
      const c = karsilastir(al(a), al(b));
      if (c) return o.azalan ? -c : c;
    }
    return 0;
  };
  if (olcut.length) {
    satirlar = [...satirlar].sort(sirala);
    ekle(
      "ORDER BY",
      `Satırlar ${olcut.map((o) => `${o.sutun} sütununa göre ${o.azalan ? "büyükten küçüğe" : "küçükten büyüğe"}`).join(", eşitlikte ")} dizilir.`,
      tablo(),
    );
  }
  if (q.ust) {
    const n = q.ust.n;
    const sinir = satirlar[n - 1];
    satirlar = satirlar.filter(
      (x, i) => i < n || (q.ust?.esitlerle && sinir && sirala(sinir, x) === 0),
    );
    ekle(
      "TOP",
      `Baştan ${n} satır alınır${q.ust.esitlerle ? "; son sıradakiyle eşit olanlar da eklenir" : ""}. Sonuç ${satirlar.length} satırdır.`,
      tablo(),
    );
  }
  return adimlar;
}

/** Sorgunun beklenen sonucu. */
export function sorguSonucu(q: Sorgu): SonucTablosu {
  return sorguAdimlari(q).at(-1)?.sonuc as SonucTablosu;
}

/** FK satırının gösterdiği satır; FK boşsa ya da karşılığı yoksa null. */
export function hedefSatir(
  cocuk: Tablo,
  fk: string,
  satir: number,
  ana: Tablo,
): number | null {
  const s = cocuk.sutunlar[sutunNo(cocuk, fk)];
  const d = cocuk.satirlar[satir]?.[sutunNo(cocuk, fk)] ?? null;
  if (d === null || !s?.hedef) return null;
  const n = sutunNo(ana, s.hedef.sutun);
  const i = ana.satirlar.findIndex((r) => r[n] === d);
  return i < 0 ? null : i;
}
