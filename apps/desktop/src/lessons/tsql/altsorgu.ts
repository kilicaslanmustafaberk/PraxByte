/** Alt sorgulu koşullar: metin, NULL'a duyarlı sonuç ve okunan tablolar birlikte üretilir (0.8.2). */
import { metni, tablolari } from "./betikSor.ts";
import { type Genis, genis } from "./genis.ts";
import {
  type Deger,
  type Islec,
  islecle,
  type Kosul,
  type Tablo,
} from "./tablo.ts";

const icMetin = (q: Genis) =>
  metni(q)
    .replace(/;$/, "")
    .replace(/ AS X\b/, "");
const ilkSutun = (q: Genis): Deger[] =>
  (genis(q).sonuc?.satirlar ?? []).map((r) => r[0] ?? null);
const goster = (d: Deger) => (d === null ? "NULL" : String(d));

/** s IN (SELECT …). Listede NULL varsa eşleşmeyen değer için sonuç bilinmiyordur. */
export const icindeSor = (s: string, q: Genis, degil = false): Kosul => {
  const l = ilkSutun(q);
  return {
    t: "ham",
    tablolar: tablolari(q),
    metin: `${s}${degil ? " NOT" : ""} IN (${icMetin(q)})`,
    f: (al) => {
      const v = al(s);
      if (!l.length) return degil;
      if (v !== null && l.includes(v)) return !degil;
      return v === null || l.includes(null) ? null : degil;
    },
    acik: (al) =>
      `${goster(al(s))}${degil ? " NOT" : ""} IN (${[...new Set(l)].map(goster).join(", ")})`,
  };
};

/** s op (SELECT tek değer). */
export const tekDeger = (s: string, op: Islec, q: Genis): Kosul => {
  const d = ilkSutun(q)[0] ?? null;
  return {
    t: "ham",
    tablolar: tablolari(q),
    metin: `${s} ${op} (${icMetin(q)})`,
    f: (al) => islecle(op, al(s), d),
    acik: (al) => `${goster(al(s))} ${op} ${goster(d)}`,
  };
};

const no = (t: Tablo, s: string) => t.sutunlar.findIndex((x) => x.ad === s);
type Ek = { s: string; op: Islec; d: Deger; yaz: string };
/** EXISTS (SELECT 1 FROM t AS a WHERE a.ic = dis [AND a.s op d]). */
export const vardir = (
  t: Tablo,
  a: string,
  ic: string,
  dis: string,
  ek?: Ek,
  degil = false,
): Kosul => {
  const bul = (v: Deger) =>
    t.satirlar.filter(
      (r) =>
        islecle("=", r[no(t, ic)] ?? null, v) === true &&
        (!ek || islecle(ek.op, r[no(t, ek.s)] ?? null, ek.d) === true),
    ).length;
  return {
    t: "ham",
    tablolar: [t],
    metin: `${degil ? "NOT " : ""}EXISTS (SELECT 1 FROM ${t.ad} AS ${a} WHERE ${a}.${ic} = ${dis}${ek ? ` AND ${a}.${ek.s} ${ek.op} ${ek.yaz}` : ""})`,
    f: (al) => bul(al(dis)) > 0 !== degil,
    acik: (al) =>
      `${dis} = ${goster(al(dis))} için alt sorgu ${bul(al(dis))} satır buldu`,
  };
};

/** s op (SELECT F(a.o) FROM t AS a WHERE a.ic = dis): dış satıra bağlı özet. */
export const iliskiliOzet = (
  s: string,
  op: Islec,
  f: "AVG" | "MAX" | "MIN",
  t: Tablo,
  a: string,
  o: string,
  ic: string,
  dis: string,
): Kosul => {
  // AVG, tam sayı sütununda tam sayı verir.
  const tam = /int/.test(t.sutunlar[no(t, o)]?.tur ?? "");
  const bul = (v: Deger): number | null => {
    const l = t.satirlar
      .filter((r) => islecle("=", r[no(t, ic)] ?? null, v) === true)
      .map((r) => r[no(t, o)])
      .filter((x): x is number => typeof x === "number");
    if (!l.length) return null;
    return f === "MAX"
      ? Math.max(...l)
      : f === "MIN"
        ? Math.min(...l)
        : tam
          ? Math.trunc(l.reduce((x, y) => x + y, 0) / l.length)
          : l.reduce((x, y) => x + y, 0) / l.length;
  };
  const kisalt = (d: number | null) =>
    d === null ? "NULL" : `${Math.round(d * 100) / 100}`;
  return {
    t: "ham",
    tablolar: [t],
    metin: `${s} ${op} (SELECT ${f}(${a}.${o}) FROM ${t.ad} AS ${a} WHERE ${a}.${ic} = ${dis})`,
    f: (al) => islecle(op, al(s), bul(al(dis))),
    acik: (al) => `${goster(al(s))} ${op} ${kisalt(bul(al(dis)))}`,
  };
};
