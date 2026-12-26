import { readSession, removeSession, writeSession } from "../session";
import type { Kaynak } from "./sina";

export type TasinanSayfa = Kaynak & { ad: string };
const ANAHTAR = "praxbyte.weblab-istek";
const PROJE = "praxbyte.weblab-proje";
/** Dersteki sayfayı laboratuvara bırakır; laboratuvar açılınca yeni dosya olarak alır. */
export const webLabaTasi = (s: TasinanSayfa) => writeSession(ANAHTAR, s);
export function tasinanSayfa(): TasinanSayfa | null {
  const s = readSession<TasinanSayfa>(ANAHTAR);
  removeSession(ANAHTAR);
  return s && [s.ad, s.html, s.css, s.js].every((x) => typeof x === "string")
    ? s
    : null;
}
/** Laboratuvar açılınca başlanacak proje. */
export const projeIste = (id: string) => writeSession(PROJE, id);
export function istenenProje(): string | null {
  const s = readSession<string>(PROJE);
  removeSession(PROJE);
  return typeof s === "string" ? s : null;
}
