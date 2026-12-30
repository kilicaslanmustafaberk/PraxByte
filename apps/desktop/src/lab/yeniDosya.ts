import { loadWorkspace, type SessionKey, saveDraft } from "../profile/api";
import {
  adTemizle,
  bosAd,
  LAB_DOSYA_EN_COK,
  LAB_KOD_EN_COK,
  LAB_ONEK,
  labKimligi,
} from "./dosyalar.ts";

const bas = { line: 1, column: 1 };
const DILLER = {
  cpp: { onek: "cpp-", language: "cpp" },
  asm8086: { onek: LAB_ONEK, language: "asm8086" },
} as const;
export type LabDili = keyof typeof DILLER;

/**
 * Kodu dilin laboratuvarında yeni bir dosyaya yazar ve kimliğini döndürür; var olan dosyanın üzerine yazmaz.
 * `ayniyiAc`: bu adla açılmış bir dosyanın kodu zaten aynıysa onu döndürür, kopya biriktirmez.
 */
export async function yeniLabDosyasi(
  session: SessionKey,
  dil: LabDili,
  temelAd: string,
  kod: string,
  ayniyiAc = false,
): Promise<string | "dolu" | "uzun"> {
  if (kod.length > LAB_KOD_EN_COK) return "uzun";
  const { onek, language } = DILLER[dil];
  const w = await loadWorkspace(session);
  const dosyalar = w.drafts.filter((x) => x.id.startsWith(onek));
  const ayni = dosyalar.find(
    (x) =>
      ayniyiAc && x.id.startsWith(onek + adTemizle(temelAd)) && x.code === kod,
  );
  if (ayni) return ayni.id;
  if (dosyalar.length >= LAB_DOSYA_EN_COK) return "dolu";
  const id =
    onek +
    bosAd(
      temelAd,
      dosyalar.map((x) => labKimligi(x.id.slice(onek.length))),
    );
  await saveDraft(session, w.revision, {
    id,
    code: kod,
    context: {
      language,
      view: { anchor: bas, head: bas, scrollTop: 0 },
      step: 0,
    },
  });
  return id;
}
