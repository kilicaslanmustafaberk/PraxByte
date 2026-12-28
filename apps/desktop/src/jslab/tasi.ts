import { readSession, removeSession, writeSession } from "../session.ts";

export interface TasinanOrnek {
  ad: string;
  kod: string;
  html: string;
  girdi: string;
}
const ANAHTAR = "praxbyte.jslab-istek";
/** Dersteki örneği laboratuvara bırakır; laboratuvar açılınca yeni dosya olarak alır. */
export const laboratuvaraTasi = (o: TasinanOrnek) => writeSession(ANAHTAR, o);
export function tasinanOrnek(): TasinanOrnek | null {
  const o = readSession<TasinanOrnek>(ANAHTAR);
  removeSession(ANAHTAR);
  return o && typeof o.kod === "string" ? o : null;
}
