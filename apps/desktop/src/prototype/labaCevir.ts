/** Laboratuvara aktarılan örneğin yazımı ve yeri (0130); arayüzden bağımsızdır. */
import { SEKME_EN_COK, sekmeler, sekmeYeri } from "../sqlortam/duzen.ts";
import * as K from "../sqlortam/kayit.ts";

/** Örnek kendi tablolarını kurar; tablo adları bu veritabanındakilerle çakışmaz. */
export const SQL_VT = "universite";

/**
 * Editördeki örnek MASM yazımındadır, laboratuvar NASM kullanır. Yalnız OFFSET sözcüğü ve
 * programın başı ile sonu uyarlanır; yorumlara dokunulmaz.
 */
export function nasmYazimi(kod: string): string {
  const satirlar = kod.split("\n").map((s) => {
    const y = s.indexOf(";");
    const [k, yorum] = y < 0 ? [s, ""] : [s.slice(0, y), s.slice(y)];
    return k.replace(/\bOFFSET\s+/gi, "") + yorum;
  });
  const metin = satirlar.join("\n");
  if (satirlar.some((s) => /^\s*org\b/i.test(s))) return metin;
  return `        ORG 100h\n${metin.trimEnd()}\nHLT\n`;
}

/** Sorguyu boş bir sekmeye taslak olarak yazar; aynı sorgu zaten açıksa o sekmeyi kullanır. */
export function sqlSekmesi(
  k: K.SqlKaydi,
  sql: string,
): { kayit: K.SqlKaydi; no: number } | null {
  const acik = sekmeler(k.taslak, SQL_VT);
  const ayni = acik.find((n) => k.taslak[sekmeYeri(SQL_VT, n)] === sql);
  if (ayni) return { kayit: k, no: ayni };
  for (let no = 2; no <= SEKME_EN_COK; no++)
    if (!acik.includes(no))
      return { kayit: K.taslakYaz(k, sekmeYeri(SQL_VT, no), sql), no };
  return null;
}
