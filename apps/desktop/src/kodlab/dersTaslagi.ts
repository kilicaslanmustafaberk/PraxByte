/**
 * Ders örneğinde yazılan, henüz laboratuvara saklanmamış metin (0137). Yazdıkça profil kaydına yazılır; ders
 * değişince ya da uygulama kapanınca kaybolmaz. "Denememi sakla" ise laboratuvarda ayrı bir dosya açar.
 */
import { kayitDeposu } from "../profile/ogrenciKaydi.ts";

type Depo = Pick<Storage, "getItem" | "setItem" | "removeItem">;
/** En çok bu kadar örneğin taslağı tutulur; yeri dolunca en eskisi bırakılır. */
export const TASLAK_EN_COK = 60;
export const TASLAK_UZUNLUK = 100_000;

const AILE = "ders-deneme";
const liste = (profil: string, depo: Depo): string[] => {
  try {
    const l = JSON.parse(depo.getItem(`${AILE}-${profil}`) ?? "[]");
    return Array.isArray(l)
      ? l.filter((x) => typeof x === "string" && /^[\w-]{1,40}$/.test(x))
      : [];
  } catch {
    return [];
  }
};

export function taslakOku(
  profil: string,
  kimlik: string,
  depo: Depo = kayitDeposu,
): string | null {
  if (!profil) return null;
  try {
    const d = JSON.parse(depo.getItem(`${AILE}-${profil}/${kimlik}`) ?? "null");
    return typeof d?.kod === "string" && d.kod.length <= TASLAK_UZUNLUK
      ? d.kod
      : null;
  } catch {
    return null;
  }
}

/** Yazılamazsa false; metin ekranda durduğu için öğrenci uyarılır. */
export function taslakYaz(
  profil: string,
  kimlik: string,
  kod: string,
  depo: Depo = kayitDeposu,
): boolean {
  if (!profil || kod.length > TASLAK_UZUNLUK) return false;
  const eski = liste(profil, depo);
  const yeni = [kimlik, ...eski.filter((x) => x !== kimlik)];
  try {
    depo.setItem(`${AILE}-${profil}/${kimlik}`, JSON.stringify({ kod }));
    for (const x of yeni.slice(TASLAK_EN_COK))
      depo.removeItem(`${AILE}-${profil}/${x}`);
    if (eski[0] !== kimlik)
      depo.setItem(
        `${AILE}-${profil}`,
        JSON.stringify(yeni.slice(0, TASLAK_EN_COK)),
      );
    return true;
  } catch {
    return false;
  }
}

export function taslakSil(
  profil: string,
  kimlik: string,
  depo: Depo = kayitDeposu,
) {
  const eski = liste(profil, depo);
  if (!eski.includes(kimlik)) return;
  try {
    depo.setItem(
      `${AILE}-${profil}`,
      JSON.stringify(eski.filter((x) => x !== kimlik)),
    );
    depo.removeItem(`${AILE}-${profil}/${kimlik}`);
  } catch {
    // Silinemeyen taslak zararsızdır; sonraki yazmada üzerine yazılır.
  }
}
