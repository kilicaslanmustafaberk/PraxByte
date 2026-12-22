/** Elle yazılan T-SQL betikleri için kısa yazım (0.8.3). Sonuç yazarın hesabıdır; denetim aracı betiği ayrıca yürütür. */
import type { Komut } from "./akis.ts";
import { uyanSayisi } from "./dml.ts";
import { type Betik, type Genis, genis } from "./genis.ts";
import type { Deger, Tablo } from "./tablo.ts";

/** Hazır INSERT, UPDATE ya da DELETE'i izlenen betiğin (akis.ts) bir adımına çevirir. */
export const uygula = (
  t: Tablo,
  yap: (t: Tablo) => Betik,
  hata?: { no: number; ileti: string },
): Komut => ({
  k: "degis",
  sql: yap(t).sql,
  tablo: t.ad,
  f: (x) => hata ?? (yap(x).degisen as Tablo).satirlar,
  ...(yap(t).sql[0]?.startsWith("INSERT")
    ? {}
    : { etki: (x: Tablo) => uyanSayisi(yap(x)) }),
});

/** Görünüm ya da yordam içindeki sorguyu, betiğin tamamını göstererek adım adım izletir. */
export const icinde = (
  sql: string[],
  q: Genis,
  yalnizSunucu = false,
): Betik => {
  const b = genis(q);
  const sade = (s: string) => s.trim().replace(/;$/, "");
  const yer = b.sql.map((s) => sql.findIndex((x) => sade(x) === sade(s)));
  return {
    sql,
    sonuc: b.sonuc,
    yalnizSunucu,
    adimlar: b.adimlar.map((a) => ({
      ...a,
      satir: a.satir.map((i) => yer[i] ?? -1).filter((i) => i >= 0),
    })),
  };
};

/** Son SELECT'in tek satırlık beklenen sonucu olan betik. */
export const ham = (
  sql: string[],
  sonuc: Record<string, Deger>,
  neden: string[] = [],
  yalnizSunucu = false,
): Betik => ({
  sql,
  sonuc: {
    sutunlar: Object.entries(sonuc).map(([ad, d]) => ({
      ad,
      tur:
        typeof d === "string"
          ? "nvarchar(100)"
          : Number.isInteger(d)
            ? "int"
            : "decimal(10,2)",
    })),
    satirlar: [Object.values(sonuc)],
    kaynak: [],
  },
  adimlar: neden.map((not) => ({
    asama: "Açıklama",
    satir: [],
    not,
    tablolar: [],
  })),
  yalnizSunucu,
});
export type Kisit = "CHECK" | "UNIQUE" | "NOT NULL" | "FOREIGN KEY" | null;
export const KISIT_CEVABI: Record<string, string> = {
  yok: "Kabul edilir.",
  CHECK: "Kabul edilmez: CHECK koşulu sağlanmıyor.",
  UNIQUE: "Kabul edilmez: benzersiz olması gereken değer yineleniyor.",
  "NOT NULL": "Kabul edilmez: boş bırakılamayan sütunun değeri yok.",
  "FOREIGN KEY": "Kabul edilmez: gösterilen satır yok.",
};
/** Kısıt sorusunun seçenekleri: doğru cevap dışındakiler nedenleriyle. */
export const kisitSor = (h: Kisit) => {
  const d = KISIT_CEVABI[h ?? "yok"] as string;
  return {
    dogru: d,
    yanlis: Object.fromEntries(
      Object.values(KISIT_CEVABI)
        .filter((x) => x !== d)
        .map((x) => [x, "Tablo tanımındaki kuralları sırayla denetle."]),
    ),
    denetim: { hata: h },
  };
};
