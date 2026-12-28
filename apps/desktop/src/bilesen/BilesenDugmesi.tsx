import { cev } from "../dil";
import { bilesenleriAc } from "./olay";

/** Eksik ya da bozuk paket uyarısının yanında durur; öğrenci bölümü menüde aramaz. */
export const BilesenDugmesi = () => (
  <button type="button" className="pb-button" onClick={bilesenleriAc}>
    {cev("Bileşenler bölümünü aç")}
  </button>
);
