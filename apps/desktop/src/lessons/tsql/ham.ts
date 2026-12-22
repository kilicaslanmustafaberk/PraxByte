/** Elle yazılan T-SQL betikleri için kısa yazım (0.8.3). Sonuç yazarın hesabıdır; denetim aracı betiği ayrıca yürütür. */
import type { Betik } from "./genis.ts";
import type { Deger } from "./tablo.ts";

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
