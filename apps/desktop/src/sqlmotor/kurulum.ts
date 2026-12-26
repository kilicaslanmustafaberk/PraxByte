/** Örnek veritabanlarını MySQL ve SQL Server yazımıyla kurar. Veri, derslerdeki tablolarla aynıdır. */
import type { Deger, Tablo } from "../lessons/tsql/tablo.ts";
import { VERITABANLARI } from "../lessons/tsql/veri.ts";
import type { GercekMotor } from "./api.ts";

const tur = (t: string, m: GercekMotor) =>
  m === "sqlserver"
    ? t
    : t
        .replace(/^nvarchar\(max\)$/i, "text")
        .replace(/^nvarchar/i, "varchar")
        .replace(/^nchar/i, "char")
        .replace(/^datetime2?(\(\d\))?$/i, "datetime")
        .replace(/^bit$/i, "boolean");
const deger = (d: Deger, m: GercekMotor) =>
  d === null
    ? "NULL"
    : typeof d === "number"
      ? String(d)
      : `${m === "sqlserver" ? "N" : ""}'${d.replaceAll("'", "''")}'`;

function tabloKur(t: Tablo, m: GercekMotor): string {
  const pk = t.sutunlar.filter((s) => s.anahtar === "PK").map((s) => s.ad);
  const satir = t.sutunlar.map(
    (s) => `  ${s.ad} ${tur(s.tur, m)}${s.bos ? " NULL" : " NOT NULL"}`,
  );
  if (pk.length) satir.push(`  PRIMARY KEY (${pk.join(", ")})`);
  for (const s of t.sutunlar)
    if (s.hedef)
      satir.push(
        `  FOREIGN KEY (${s.ad}) REFERENCES ${s.hedef.tablo} (${s.hedef.sutun})`,
      );
  const ekle = t.satirlar.length
    ? `\nINSERT INTO ${t.ad} (${t.sutunlar.map((s) => s.ad).join(", ")}) VALUES\n${t.satirlar
        .map((r) => `  (${r.map((d) => deger(d, m)).join(", ")})`)
        .join(",\n")};`
    : "";
  return `CREATE TABLE ${t.ad} (\n${satir.join(",\n")}\n);${ekle}`;
}

export const kurulumBetigi = (vt: string, m: GercekMotor): string =>
  (VERITABANLARI.find((v) => v.kimlik === vt)?.tablolar ?? [])
    .map((t) => tabloKur(t, m))
    .join("\n\n");
