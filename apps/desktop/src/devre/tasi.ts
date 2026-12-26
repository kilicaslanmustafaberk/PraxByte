import { readSession, removeSession, writeSession } from "../session";

export interface DevreIstegi {
  sahne: string;
  /** Dersteki taslak; verilmezse sahnenin kendi programı açılır. */
  kod?: string;
}
const YER = "praxbyte.devrelab-istek";
export const devreTasi = (i: DevreIstegi) => writeSession(YER, i);
export function tasinanDevre(): DevreIstegi | null {
  const i = readSession<DevreIstegi>(YER);
  removeSession(YER);
  return i && typeof i.sahne === "string" ? i : null;
}
