/**
 * İsteğe bağlı oturum hedefi (0.9.4). Yalnız öğrenci koyar; bildirim, seri ya da süre baskısı yoktur.
 * Yerel depodan okunur, profil dosyasına da yazılır ve yedeğe girer (0.9.5).
 */
import { kayitDeposu } from "../profile/ogrenciKaydi.ts";
import type { OgrenmeDurumu } from "./durum.ts";

export type HedefTuru = "ders" | "soru" | "uygulama";
export const HEDEF_TURLERI: HedefTuru[] = ["ders", "soru", "uygulama"];
export interface Hedef {
  tur: HedefTuru;
  sayi: number;
  /** Hedefin konduğu an, ms. */
  bas: number;
  /** Hedef konurken zaten tamamlanmış dersler; bunlar sayılmaz. */
  onceki: string[];
}
type Oku = Pick<Storage, "getItem" | "key" | "length">;
type Yaz = Pick<Storage, "setItem" | "removeItem">;

const anahtar = (profil: string) => `hedef-${profil}`;
export const HEDEF_EN_COK = 50;

export const tamamlananlar = (d: OgrenmeDurumu): string[] =>
  d.progress.filter((p) => p.completed).map((p) => p.lessonId);

export function hedefOku(profil: string, depo: Oku = kayitDeposu) {
  try {
    const v = JSON.parse(depo.getItem(anahtar(profil)) ?? "null");
    return v &&
      HEDEF_TURLERI.includes(v.tur) &&
      Number.isInteger(v.sayi) &&
      v.sayi >= 1 &&
      v.sayi <= HEDEF_EN_COK &&
      Number.isFinite(v.bas) &&
      Array.isArray(v.onceki)
      ? (v as Hedef)
      : null;
  } catch {
    return null;
  }
}
/** Yazılamazsa false; hedef yine bu ekranda sürer. */
export function hedefYaz(
  profil: string,
  h: Hedef | null,
  depo: Yaz = kayitDeposu,
): boolean {
  try {
    if (h) depo.setItem(anahtar(profil), JSON.stringify(h));
    else depo.removeItem(anahtar(profil));
    return true;
  } catch {
    return false;
  }
}

const kayitlar = (onek: string, depo: Oku): unknown[] => {
  const l: unknown[] = [];
  for (let i = 0; i < depo.length; i++) {
    const k = depo.key(i);
    if (!k?.startsWith(onek)) continue;
    try {
      l.push(JSON.parse(depo.getItem(k) ?? "null"));
    } catch {
      // Bozuk kayıt sayılmaz.
    }
  }
  return l;
};

/** Hedeften beri yapılan iş. Aynı soruyu yeniden çözmek bir kez sayılır. */
export function hedefIlerlemesi(
  h: Hedef,
  d: OgrenmeDurumu,
  profil: string,
  depo: Oku = kayitDeposu,
): number {
  if (h.tur === "ders") {
    const eski = new Set(h.onceki);
    return tamamlananlar(d).filter((x) => !eski.has(x)).length;
  }
  if (h.tur === "soru") {
    const ders = d.history.filter((x) => Date.parse(x.lastAt) >= h.bas).length;
    const banka = kayitlar(`soru-kayit-${profil}/`, depo).flatMap((k) =>
      Object.values((k as { sonuc?: object } | null)?.sonuc ?? {}),
    ) as { zaman?: number }[];
    return ders + banka.filter((x) => Number(x?.zaman) >= h.bas).length;
  }
  return (
    kayitlar(`uygulama-kayit-${profil}/`, depo) as {
      zaman?: number;
      adim?: unknown[];
    }[]
  ).filter((k) => Number(k?.zaman) >= h.bas && (k?.adim?.length ?? 0) > 0)
    .length;
}
