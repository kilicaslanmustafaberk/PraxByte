/** Veri değiştiren komutlar için kısa yazım ve "son hâl" sorusu (0.8.2). */
import { type Family, pick } from "../types.ts";
import { type Betik, ekle, type Genis, genis } from "./genis.ts";
import { choice } from "./ortak.ts";
import { type Deger, olcek, sabit, type Tablo } from "./tablo.ts";

type R = () => number;
export const ekleS = (t: Tablo, sutunlar: string[], yeni: Deger[][]): Betik =>
  ekle(t, sutunlar, yeni, (d, s) => sabit(d, s.tur));

/** SET s = sabit */
export const yap = (t: Tablo, s: string, d: Deger) => ({
  s,
  sql: sabit(d, t.sutunlar.find((x) => x.ad === s)?.tur ?? "int"),
  f: () => d,
});
/** SET s = s op n */
export const oynat = (t: Tablo, s: string, op: "+" | "-" | "*", n: number) => {
  const k = 10 ** olcek(t.sutunlar.find((x) => x.ad === s)?.tur ?? "int");
  return {
    s,
    sql: `${s} ${op} ${op === "*" ? n.toFixed(2) : n}`,
    f: (al: (s: string) => Deger) => {
      const d = al(s);
      if (d === null) return null;
      const y = op === "+" ? +d + n : op === "-" ? +d - n : +d * n;
      return Math.round(y * k + 1e-9) / k;
    },
  };
};

/** Komuttan sonra değişen tabloyu sorgular. */
export const ardindan = (b: Betik, q: (t: Tablo) => Genis): Betik => {
  const s = genis(q(b.degisen as Tablo));
  return {
    sql: [...b.sql, ...s.sql],
    sonuc: s.sonuc,
    degisen: b.degisen,
    adimlar: [
      ...b.adimlar,
      ...s.adimlar.map((a) => ({
        ...a,
        satir: a.satir.map((x) => x + b.sql.length),
      })),
    ],
  };
};
/** Komutun etkilediği satır sayısını okur. */
export const etkilenen = (b: Betik, n: number): Betik => ({
  sql: [...b.sql, "SELECT @@ROWCOUNT AS Etkilenen;"],
  degisen: b.degisen,
  sonuc: {
    sutunlar: [{ ad: "Etkilenen", tur: "int" }],
    satirlar: [[n]],
    kaynak: [],
  },
  adimlar: b.adimlar,
});
/** Değişen satır sayısı: silmede fark, güncellemede koşula uyan satır. */
export const uyanSayisi = (b: Betik) =>
  b.adimlar
    .flatMap((a) => a.tablolar.flatMap((t) => t.durum ?? []))
    .filter((d) => d === "degisti" || d === "silindi").length;

const satirlar = (b: Betik) =>
  JSON.stringify(
    (b.degisen?.satirlar ?? []).map((r) => JSON.stringify(r)).sort(),
  );

/** "Tablonun son hâlini hangi komut verdi?" */
export const bSonHal = (
  ad: string,
  ipucu: string,
  uret: (r: R) => { t: Tablo; dogru: Betik; yanlis: [Betik, string][] },
): Family => ({
  name: ad,
  make: (r) => {
    let u = uret(r);
    let y: Record<string, string> = {};
    const metin = (b: Betik) => b.sql.map((x) => x.trim()).join(" ");
    for (let i = 0; i < 40; i++) {
      const h = satirlar(u.dogru);
      y = Object.fromEntries(
        u.yanlis
          .filter(([b]) => satirlar(b) !== h)
          .map(([b, n]) => [metin(b), n]),
      );
      if (
        Object.keys(y).length > 1 &&
        // Boş kalan tablo, komutu ayırt ettirmez.
        u.dogru.degisen?.satirlar.length &&
        h !== JSON.stringify(u.t.satirlar.map((x) => JSON.stringify(x)).sort())
      )
        break;
      u = uret(r);
    }
    const son = u.dogru.degisen as Tablo;
    return {
      kind: "choice",
      title: ad,
      prompt: `${u.t.ad} tablosunun ilk ve son hâli aşağıda. Hangi komut çalıştırıldı?`,
      code: [],
      tablolar: [u.t],
      sonuc: { sutunlar: son.sutunlar, satirlar: son.satirlar, kaynak: [] },
      questions: [choice(r, "Komut", metin(u.dogru), y)],
      hints: [ipucu],
      solution: [
        `Doğru komut: ${metin(u.dogru)}`,
        ...u.dogru.adimlar.map((a) => `${a.asama}: ${a.not}`),
      ],
      denetim: { sonHal: u.t.ad },
    };
  },
});
export const birSatir = (r: R, t: Tablo) => pick(r, t.satirlar);
