/** Görsel tablo tasarımının veri biçimi ve SQL üretimi (0.9.6). */
import { cev } from "../dil/index.ts";
import type { MotorId } from "./motorFarklari.ts";

export type Tur = "tam" | "ondalik" | "metin" | "tarih" | "mantik";
export const TUR_ADI: Record<Tur, string> = {
  tam: cev("Tam sayı"),
  ondalik: cev("Para ya da ondalık"),
  metin: cev("Metin"),
  tarih: cev("Tarih"),
  mantik: cev("Evet ya da hayır"),
};
export interface Sutun {
  ad: string;
  tur: Tur;
  birincil: boolean;
  zorunlu: boolean;
  /** Yabancı anahtarın bağlandığı tablo. */
  hedef: string | null;
}
export interface Tablo {
  ad: string;
  sutunlar: Sutun[];
}
const s = (ad: string, tur: Tur, ek: Partial<Sutun> = {}): Sutun => ({
  ad,
  tur,
  birincil: false,
  zorunlu: true,
  hedef: null,
  ...ek,
});
export const BOS_TASARIM: Tablo = {
  ad: "",
  sutunlar: [s("Id", "tam", { birincil: true })],
};
export const ORNEK_TASARIM: Tablo[] = [
  {
    ad: "Yazar",
    sutunlar: [s("Id", "tam", { birincil: true }), s("Ad", "metin")],
  },
  {
    ad: "Kitap",
    sutunlar: [
      s("Id", "tam", { birincil: true }),
      s("Baslik", "metin"),
      s("YazarId", "tam", { hedef: "Yazar" }),
      s("Fiyat", "ondalik", { zorunlu: false }),
    ],
  },
];

const TURLER: Record<MotorId, Record<Tur, string>> = {
  sqlite: {
    tam: "INTEGER",
    ondalik: "NUMERIC",
    metin: "TEXT",
    tarih: "TEXT",
    mantik: "INTEGER",
  },
  sqlserver: {
    tam: "INT",
    ondalik: "DECIMAL(10,2)",
    metin: "NVARCHAR(100)",
    tarih: "DATE",
    mantik: "BIT",
  },
  mysql: {
    tam: "INT",
    ondalik: "DECIMAL(10,2)",
    metin: "VARCHAR(100)",
    tarih: "DATE",
    mantik: "BOOLEAN",
  },
};
const tirnak = (ad: string, m: MotorId) =>
  m === "mysql"
    ? `\`${ad.replaceAll("`", "``")}\``
    : m === "sqlserver"
      ? `[${ad.replaceAll("]", "]]")}]`
      : `"${ad.replaceAll('"', '""')}"`;
/** Sade adlar tırnaksız yazılır; boşluklu ya da ayrılmış sözcük tırnaklanır. */
const AYRILMIS =
  /^(order|group|select|from|where|table|index|key|user|check|default|values|column|primary|foreign|references|limit|desc|rank|condition|trigger|union|join|like|set|add|all|and|or|not|null|in|is|on|to|by|as)$/i;
const adYaz = (ad: string, m: MotorId) =>
  /^[A-Za-z_][A-Za-z0-9_]*$/.test(ad) && !AYRILMIS.test(ad)
    ? ad
    : tirnak(ad, m);

export function tasarimSorunlari(l: readonly Tablo[]): string[] {
  const y: string[] = [];
  const kucuk = (x: string) => x.trim().toLocaleLowerCase("tr");
  const yinelenen = (x: string[]) =>
    x.find((a, i) => a && x.indexOf(a) !== i) ?? null;
  if (l.some((t) => !t.ad.trim())) y.push(cev("Her tablonun bir adı olmalı."));
  const t2 = yinelenen(l.map((t) => kucuk(t.ad)));
  if (t2) y.push(cev("“{0}” adı iki tabloda birden var.", t2));
  for (const t of l) {
    const ad = t.ad.trim() || "?";
    if (!t.sutunlar.length) y.push(cev("{0}: en az bir sütun gerekir.", ad));
    if (t.sutunlar.some((x) => !x.ad.trim()))
      y.push(cev("{0}: adı yazılmamış sütun var.", ad));
    const s2 = yinelenen(t.sutunlar.map((x) => kucuk(x.ad)));
    if (s2) y.push(cev("{0}: “{1}” sütunu iki kez yazılmış.", ad, s2));
    if (t.sutunlar.length && !t.sutunlar.some((x) => x.birincil))
      y.push(cev("{0}: birincil anahtar seçilmemiş.", ad));
    for (const x of t.sutunlar) {
      if (!x.hedef) continue;
      const h = l.find((k) => k.ad === x.hedef);
      const pk = h?.sutunlar.find((k) => k.birincil);
      if (!h || !pk)
        y.push(
          cev("{0}.{1}: bağlandığı tablonun birincil anahtarı yok.", ad, x.ad),
        );
      else if (pk.tur !== x.tur)
        y.push(
          cev(
            "{0}.{1}: türü, bağlandığı {2}.{3} ile aynı olmalı.",
            ad,
            x.ad,
            h.ad,
            pk.ad,
          ),
        );
    }
  }
  if (!sirala(l))
    y.push(
      cev(
        "Tablolar birbirine döngüsel bağlı; önce hangisinin kurulacağı belli değil.",
      ),
    );
  return y;
}
/** Bağlanılan tablo önce kurulur. Döngü varsa null. */
function sirala(l: readonly Tablo[]): Tablo[] | null {
  const kalan = [...l];
  const y: Tablo[] = [];
  while (kalan.length) {
    const i = kalan.findIndex((t) =>
      t.sutunlar.every(
        (x) =>
          !x.hedef || x.hedef === t.ad || !kalan.some((k) => k.ad === x.hedef),
      ),
    );
    if (i < 0) return null;
    y.push(...kalan.splice(i, 1));
  }
  return y;
}

export function tasarimSql(l: readonly Tablo[], m: MotorId): string {
  return (sirala(l) ?? l)
    .map((t) => {
      const govde = t.sutunlar.map((x) => {
        const otomatik = x.birincil && x.tur === "tam" && !x.hedef;
        return `  ${adYaz(x.ad, m)} ${TURLER[m][x.tur]}${
          otomatik && m === "sqlserver"
            ? " IDENTITY(1,1)"
            : otomatik && m === "mysql"
              ? " AUTO_INCREMENT"
              : ""
        }${x.birincil ? " PRIMARY KEY" : x.zorunlu ? " NOT NULL" : ""}`;
      });
      for (const x of t.sutunlar) {
        const h = l.find((k) => k.ad === x.hedef);
        const pk = h?.sutunlar.find((k) => k.birincil);
        if (h && pk)
          govde.push(
            `  FOREIGN KEY (${adYaz(x.ad, m)}) REFERENCES ${adYaz(h.ad, m)} (${adYaz(pk.ad, m)})`,
          );
      }
      return `CREATE TABLE ${adYaz(t.ad, m)} (\n${govde.join(",\n")}\n);`;
    })
    .join("\n\n");
}
