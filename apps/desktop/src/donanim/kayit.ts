/**
 * Donanım laboratuvarının kaydı (0132): seçilen parçalar ve bulunan arızalar. Profil dosyasına da yazılır,
 * yedeğe girer. Tanınmayan parça ve arıza kimlikleri yok sayılır.
 */
import { kayitDeposu } from "../profile/ogrenciKaydi.ts";
import { ARIZALAR, PARCALAR, type Secim } from "./parcalar.ts";

export interface DonanimKaydi {
  secim: Secim;
  /** Nedeni doğru bulunan arızaların kimlikleri. */
  bulunan: string[];
}
type Depo = Pick<Storage, "getItem" | "setItem">;
const anahtar = (profil: string) => `donanim-kayit-${profil}`;

export function kayitOku(
  profil: string,
  depo: Depo = kayitDeposu,
): DonanimKaydi {
  try {
    const v = JSON.parse(depo.getItem(anahtar(profil)) ?? "null");
    return {
      secim: Object.fromEntries(
        PARCALAR.filter((x) => v?.secim?.[x.yer] === x.id).map((x) => [
          x.yer,
          x.id,
        ]),
      ),
      bulunan: ARIZALAR.map((x) => x.id).filter(
        (id) => Array.isArray(v?.bulunan) && v.bulunan.includes(id),
      ),
    };
  } catch {
    return { secim: {}, bulunan: [] };
  }
}
/** Kayıt yazılamadıysa false. */
export function kayitYaz(
  profil: string,
  k: DonanimKaydi,
  depo: Depo = kayitDeposu,
): boolean {
  try {
    depo.setItem(anahtar(profil), JSON.stringify(k));
    return true;
  } catch {
    return false;
  }
}
