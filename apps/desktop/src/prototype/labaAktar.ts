/** Kod editöründeki örneği ilgili laboratuvarda yeni bir çalışma olarak açar (0130). */
import { ornekIste } from "../app/labOrnek.ts";
import { sonCppDosyasi } from "../cpplab/dersBagi.ts";
import type { LanguageId } from "../editor/types";
import { laboratuvaraTasi } from "../jslab/tasi.ts";
import { kodLabaTasi } from "../kodlab/tasi.ts";
import { yeniLabDosyasi } from "../lab/yeniDosya.ts";
import type { SessionKey } from "../profile/api";
import { writeSession } from "../session.ts";
import * as K from "../sqlortam/kayit.ts";
import { nasmYazimi, SQL_VT, sqlSekmesi } from "./labaCevir.ts";

export type HedefLab = "lab" | "cpplab" | "jslab" | "pylab" | "sqllab";
export const DIL_LABI: Partial<Record<LanguageId, HedefLab>> = {
  asm8086: "lab",
  cpp: "cpplab",
  javascript: "jslab",
  python: "pylab",
  sql: "sqllab",
};

export async function labaAktar(
  session: SessionKey,
  dil: LanguageId,
  ad: string,
  kod: string,
): Promise<HedefLab | "dolu" | "uzun" | "yazilamadi"> {
  const hedef = DIL_LABI[dil];
  if (hedef === "cpplab" || hedef === "lab") {
    const asm = hedef === "lab";
    const id = await yeniLabDosyasi(
      session,
      asm ? "asm8086" : "cpp",
      ad,
      asm ? nasmYazimi(kod) : kod,
      true,
    );
    if (id === "dolu" || id === "uzun") return id;
    if (asm) ornekIste("lab", id);
    else sonCppDosyasi(session.profileId, id);
    return hedef;
  }
  if (hedef === "jslab") laboratuvaraTasi({ ad, kod, html: "", girdi: "" });
  else if (hedef === "pylab") kodLabaTasi("python", { ad, kod, girdi: "" });
  else {
    const y = sqlSekmesi(K.oku(session.profileId), kod);
    if (!y) return "dolu";
    if (!K.yaz(session.profileId, y.kayit)) return "yazilamadi";
    writeSession("praxbyte.sqlkip", { kip: "kendi" });
    writeSession("praxbyte.sqlortam", { vt: SQL_VT, gorev: null, no: y.no });
    return "sqllab";
  }
  return hedef;
}
