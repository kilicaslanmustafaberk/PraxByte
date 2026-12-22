/** T04 ve sonrası dersler için kısa yazım: ders iskeleti ve T-SQL fonksiyonlarının metin + hesap çiftleri. */
import type { Family, LessonContent, Section, Source } from "../types.ts";
import { type Betik, type Genis, genis, type Hesap } from "./genis.ts";
import { uygulama } from "./pekistirme.ts";
import {
  type Deger,
  type Islec,
  islecle,
  type Kosul,
  olcek,
  sabit,
  type Tablo,
} from "./tablo.ts";

export interface Bolum {
  h: string;
  p: string[];
  /** Sorgu ya da betik; metni ve son durumu gösterilir. */
  b?: Genis | Betik;
  tablolar?: Tablo[];
  turler?: boolean;
  iliski?: { cocuk: Tablo; fk: string; ana: Tablo };
  kod?: string[];
  tablo?: { head: string[]; rows: string[][] };
}
const bolum = (x: Bolum): Section => ({
  heading: x.h,
  paragraphs: x.p,
  code: x.kod,
  table: x.tablo,
  ...(x.b || x.tablolar || x.iliski
    ? {
        sql: {
          betik: x.b && ("sql" in x.b ? x.b : genis(x.b)),
          tablolar: x.tablolar,
          turler: x.turler,
          iliski: x.iliski,
        },
      }
    : {}),
});

/** Ders kaydı. Kimlik ve konu, modül kodu ile addan türetilir. */
export const ders = (x: {
  mod: string;
  ad: string;
  why: string;
  use: string;
  terms: [string, string, string][];
  intro: Bolum[];
  sahne?: Genis | Betik;
  details: Bolum[];
  realWorld: string[];
  mistakes: [string, string, string][];
  kolay: Family[];
  orta: Family[];
  zor: Family[];
  sources: Source[];
}): LessonContent => ({
  id: `tsql.${x.mod.toLowerCase()}-${x.ad}`,
  topic: `tsql.${x.mod}.${x.ad}`,
  why: x.why,
  use: x.use,
  terms: x.terms.map(([tr, en, meaning]) => ({ tr, en, meaning })),
  intro: x.intro.map(bolum),
  betik: x.sahne && ("sql" in x.sahne ? x.sahne : genis(x.sahne)),
  details: x.details.map(bolum),
  realWorld: x.realWorld,
  mistakes: x.mistakes.map(([mistake, why, fix]) => ({ mistake, why, fix })),
  exercises: uygulama(x.ad, x.kolay, x.orta, x.zor),
  sources: x.sources,
});

type Al = (sutun: string) => Deger;
export type Arg = string | Hesap;
const coz = (a: Arg): Hesap =>
  typeof a === "string" ? { sql: a, tur: "", f: (al) => al(a) } : a;
/** Bir bağımsız değişken NULL ise sonuç NULL olan fonksiyon. */
const fn = (
  sql: string,
  tur: string,
  arg: Arg[],
  f: (...d: (string | number)[]) => Deger,
): Hesap => {
  const c = arg.map(coz);
  return {
    sql,
    tur,
    f: (al) => {
      const d = c.map((x) => x.f(al));
      return d.some((x) => x === null)
        ? null
        : f(...(d as (string | number)[]));
    },
  };
};
const q = (a: Arg) => coz(a).sql;
const M = "nvarchar(100)";
const tr = "tr";

export const lit = (d: Deger, tur = typeof d === "number" ? "int" : M) => ({
  sql: sabit(d, tur),
  tur,
  f: () => d,
});
/** Ondalıklı bölme için yazılan tam sayı: 6.0 */
export const LON = (n: number): Hesap => ({
  sql: `${n}.0`,
  tur: "decimal(10,1)",
  f: () => n,
});
export const LEN = (a: Arg) =>
  fn(`LEN(${q(a)})`, "int", [a], (s) => String(s).replace(/ +$/, "").length);
export const UPPER = (a: Arg) =>
  fn(`UPPER(${q(a)})`, M, [a], (s) => String(s).toLocaleUpperCase(tr));
export const LOWER = (a: Arg) =>
  fn(`LOWER(${q(a)})`, M, [a], (s) => String(s).toLocaleLowerCase(tr));
export const LEFT = (a: Arg, n: number) =>
  fn(`LEFT(${q(a)}, ${n})`, M, [a], (s) => String(s).slice(0, n));
export const RIGHT = (a: Arg, n: number) =>
  fn(`RIGHT(${q(a)}, ${n})`, M, [a], (s) => String(s).slice(-n));
export const SUBSTRING = (a: Arg, b: number, n: number) =>
  fn(`SUBSTRING(${q(a)}, ${b}, ${n})`, M, [a], (s) =>
    String(s).slice(b - 1, b - 1 + n),
  );
export const CHARINDEX = (ara: string, a: Arg) =>
  fn(
    `CHARINDEX(N'${ara}', ${q(a)})`,
    "int",
    [a],
    (s) =>
      String(s).toLocaleUpperCase(tr).indexOf(ara.toLocaleUpperCase(tr)) + 1,
  );
export const REPLACE = (a: Arg, eski: string, yeni: string) =>
  fn(`REPLACE(${q(a)}, N'${eski}', N'${yeni}')`, M, [a], (s) =>
    String(s).replaceAll(eski, yeni),
  );
/** CONCAT, NULL yerine boş metin koyar. */
export const CONCAT = (...a: Arg[]): Hesap => ({
  sql: `CONCAT(${a.map(q).join(", ")})`,
  tur: M,
  f: (al) =>
    a
      .map(coz)
      .map((x) => x.f(al) ?? "")
      .join(""),
});
/** + ile birleştirme: parçalardan biri NULL ise sonuç NULL. */
export const ARTI = (...a: Arg[]) =>
  fn(a.map(q).join(" + "), M, a, (...d) => d.join(""));

const yuvarla = (x: number, b: number) => {
  const k = 10 ** b;
  return (Math.sign(x) * Math.round(Math.abs(x) * k + 1e-9)) / k;
};
export const ROUND = (a: Arg, b: number, tur: string) =>
  fn(`ROUND(${q(a)}, ${b})`, tur, [a], (x) => yuvarla(Number(x), b));
export const CEILING = (a: Arg) =>
  fn(`CEILING(${q(a)})`, "decimal(10,0)", [a], (x) => Math.ceil(Number(x)));
export const FLOOR = (a: Arg) =>
  fn(`FLOOR(${q(a)})`, "decimal(10,0)", [a], (x) => Math.floor(Number(x)));
export const ABS = (a: Arg, tur = "int") =>
  fn(`ABS(${q(a)})`, tur, [a], (x) => Math.abs(Number(x)));
/** İki taraflı hesap; int / int bölmesi tam sayıdır. */
export const HESAP = (
  a: Arg,
  op: "+" | "-" | "*" | "/" | "%",
  b: Arg,
  tur = "int",
) =>
  fn(`${q(a)} ${op} ${q(b)}`, tur, [a, b], (x, y) => {
    const [m, n] = [Number(x), Number(y)];
    const c =
      op === "+"
        ? m + n
        : op === "-"
          ? m - n
          : op === "*"
            ? m * n
            : op === "%"
              ? m % n
              : m / n;
    return tur === "int" ? Math.trunc(c) : yuvarla(c, olcek(tur) || 6);
  });
export const PAR = (a: Hesap): Hesap => ({ ...a, sql: `(${a.sql})` });

const gun = (d: string) => Date.parse(`${d}T00:00:00Z`) / 864e5;
const tarih = (g: number) => new Date(g * 864e5).toISOString().slice(0, 10);
const ayEkle = (d: string, n: number) => {
  const [y, m, g] = d.split("-").map(Number) as [number, number, number];
  const ilk = new Date(Date.UTC(y, m - 1 + n, 1));
  const son = new Date(
    Date.UTC(ilk.getUTCFullYear(), ilk.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return tarih(ilk.getTime() / 864e5 + Math.min(g, son) - 1);
};
type Parca = "day" | "week" | "month" | "year";
export const YEAR = (a: Arg) =>
  fn(`YEAR(${q(a)})`, "int", [a], (d) => Number(String(d).slice(0, 4)));
export const MONTH = (a: Arg) =>
  fn(`MONTH(${q(a)})`, "int", [a], (d) => Number(String(d).slice(5, 7)));
export const DAY = (a: Arg) =>
  fn(`DAY(${q(a)})`, "int", [a], (d) => Number(String(d).slice(8, 10)));
export const DATEADD = (p: Parca, n: number, a: Arg) =>
  fn(`DATEADD(${p}, ${n}, ${q(a)})`, "date", [a], (d) =>
    p === "day" || p === "week"
      ? tarih(gun(String(d)) + n * (p === "week" ? 7 : 1))
      : ayEkle(String(d), p === "year" ? 12 * n : n),
  );
/** Geçilen takvim sınırlarını sayar; tamamlanmış yıl ya da ay sayısı değildir. */
export const DATEDIFF = (p: "day" | "month" | "year", a: Arg, b: Arg) =>
  fn(`DATEDIFF(${p}, ${q(a)}, ${q(b)})`, "int", [a, b], (x, y) => {
    const [s, t] = [String(x), String(y)];
    if (p === "day") return gun(t) - gun(s);
    const yil = Number(t.slice(0, 4)) - Number(s.slice(0, 4));
    return p === "year"
      ? yil
      : yil * 12 + Number(t.slice(5, 7)) - Number(s.slice(5, 7));
  });
export const EOMONTH = (a: Arg) =>
  fn(`EOMONTH(${q(a)})`, "date", [a], (d) =>
    tarih(gun(ayEkle(`${String(d).slice(0, 7)}-01`, 1)) - 1),
  );
/** Tarih sabiti. */
export const T = (d: string): Hesap => lit(d, "date");

export const CAST = (a: Arg, tur: string) =>
  fn(`CAST(${q(a)} AS ${tur})`, tur, [a], (x) => {
    if (tur === "int") return Math.trunc(Number(x));
    if (/^decimal/.test(tur)) return yuvarla(Number(x), olcek(tur));
    const n = Number(/\((\d+)\)/.exec(tur)?.[1] ?? 0);
    return n ? String(x).slice(0, n) : x;
  });
export const ISNULL = (a: Arg, b: Arg, tur: string): Hesap => ({
  sql: `ISNULL(${q(a)}, ${q(b)})`,
  tur,
  f: (al) => coz(a).f(al) ?? coz(b).f(al),
});
export const COALESCE = (tur: string, ...a: Arg[]): Hesap => ({
  sql: `COALESCE(${a.map(q).join(", ")})`,
  tur,
  f: (al) => a.map((x) => coz(x).f(al)).find((x) => x !== null) ?? null,
});

type Dal = [Arg, Islec | "IS NULL", Deger, Arg];
/** Aranan CASE: ilk doğru WHEN geçerlidir; hiçbiri değilse ELSE, o da yoksa NULL. */
export const CASE = (
  tur: string,
  dallar: Dal[],
  degilse?: Arg,
  kosulTuru = "int",
): Hesap => ({
  sql: `CASE ${dallar
    .map(
      ([a, op, d, s]) =>
        `WHEN ${q(a)} ${op === "IS NULL" ? op : `${op} ${sabit(d, a === "Ortalama" ? "decimal(3,2)" : kosulTuru)}`} THEN ${q(s)}`,
    )
    .join(" ")}${degilse === undefined ? "" : ` ELSE ${q(degilse)}`} END`,
  tur,
  f: (al) => {
    for (const [a, op, d, s] of dallar) {
      const v = coz(a).f(al);
      if (op === "IS NULL" ? v === null : islecle(op, v, d) === true)
        return coz(s).f(al);
    }
    return degilse === undefined ? null : coz(degilse).f(al);
  },
});

type Secim =
  | string
  | { ifade: string; ad: string }
  | { h: Hesap; ad: string; son?: boolean };
export const as = (h: Hesap, ad: string) => ({ h, ad });
/** Gruplamadan sonra yapılan hesap, ör. CAST(AVG(Fiyat) AS decimal(10,2)). */
export const sonra = (h: Hesap, ad: string) => ({ h, ad, son: true });
/** Toplama ya da pencere ifadesi, ör. COUNT(*). */
export const o = (ifade: string, ad: string) => ({ ifade, ad });
/** Sorgu tanımı; SELECT içindeki hesaplar `ek` listesine kendiliğinden eklenir. */
export const S = (
  x: Omit<Genis, "sec" | "kaynak"> & {
    t: Tablo;
    takma?: string;
    sec: "*" | Secim[];
  },
): Genis => {
  const { t, takma, sec, ...kalan } = x;
  const ek = new Map((x.ek ?? []).map((h) => [h.sql, h]));
  const son = new Map((x.son ?? []).map((h) => [h.sql, h]));
  const s =
    sec === "*"
      ? sec
      : sec.map((y) => {
          if (typeof y === "string" || "ifade" in y) return y;
          (y.son ? son : ek).set(y.h.sql, y.h);
          return { ifade: y.h.sql, ad: y.ad };
        });
  return {
    ...kalan,
    kaynak: { tablo: t, ad: takma },
    sec: s,
    ek: ek.size ? [...ek.values()] : undefined,
    son: son.size ? [...son.values()] : undefined,
  };
};
/** Sütunu sütunla karşılaştıran koşul. */
export const ks = (a: string, op: Islec, b: string): Kosul => ({
  t: "ham",
  metin: `${a} ${op} ${b}`,
  f: (al: Al) => islecle(op, al(a), al(b)),
  acik: (al: Al) => `${al(a) ?? "NULL"} ${op} ${al(b) ?? "NULL"}`,
});
export const listele = (l: LessonContent[]) =>
  Object.fromEntries(l.map((x) => [x.id, x]));
