import { readSession, removeSession, writeSession } from "../session.ts";
import type { Depo } from "./depo.ts";

const ANAHTAR = "praxbyte.gitlab-istek";
/** Dersteki depoyu laboratuvara bırakır; laboratuvar açılınca bununla başlar. */
export const depoTasi = (d: Depo) => writeSession(ANAHTAR, d);
export function tasinanDepo(): Depo | null {
  const d = readSession<Depo>(ANAHTAR);
  removeSession(ANAHTAR);
  return depoOku(d);
}
/** Kayıttan okunan değer gerçekten depo mu? Bozuk kayıt laboratuvarı durdurmaz. */
export const depoMu = (d: unknown): d is Depo => {
  const x = d as Partial<Depo> | null;
  return (
    !!x &&
    typeof x === "object" &&
    typeof x.kurulu === "boolean" &&
    typeof x.saat === "number" &&
    !!x.bas &&
    [x.dosyalar, x.hazirlik, x.commitler, x.dallar, x.uzakDallar].every(
      (y) => !!y && typeof y === "object",
    )
  );
};
/** Kayıtlı depoyu okur. 0.9.6 ve 0.9.7 kayıtlarında etiket ile stash alanları yoktur; boş eklenir. */
export const depoOku = (d: unknown): Depo | null =>
  depoMu(d)
    ? {
        ...d,
        etiketler: d.etiketler ?? {},
        zula: Array.isArray(d.zula) ? d.zula : [],
        sunucu: d.sunucu
          ? { ...d.sunucu, etiketler: d.sunucu.etiketler ?? {} }
          : d.sunucu,
      }
    : null;
