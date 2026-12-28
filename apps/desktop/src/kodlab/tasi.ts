import { readSession, removeSession, writeSession } from "../session.ts";

export interface Tasinan {
  ad: string;
  kod: string;
  girdi: string;
  /** Programın okuduğu veri dosyaları. */
  yerel?: Record<string, string>;
}
export type KodDili = "python" | "c";
const anahtar = (dil: KodDili) => `praxbyte.${dil}lab-istek`;
/** Dersteki örneği laboratuvara bırakır; laboratuvar açılınca yeni dosya olarak alır. */
export const kodLabaTasi = (dil: KodDili, o: Tasinan) =>
  writeSession(anahtar(dil), o);
export function tasinan(dil: KodDili): Tasinan | null {
  const o = readSession<Tasinan>(anahtar(dil));
  removeSession(anahtar(dil));
  return o && typeof o.kod === "string" ? o : null;
}
