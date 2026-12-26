/**
 * Uygulamalı çalışmaların yerel kaydı (0.9.4): taslak, açılan ipuçları, biten adımlar ve öz değerlendirme.
 * Profil ve çalışma başına ayrı anahtarla durur; bozuk kayıt yok sayılır. Kayıt sığmazsa öğrenciye söylenir.
 * Yerel depodan okunur, profil dosyasına da yazılır ve yedeğe girer (0.9.5).
 */
import { kayitDeposu } from "../profile/ogrenciKaydi.ts";
export interface UygulamaKaydi {
  taslak: string | null;
  /** Adım adı → açılan ipucu sayısı. */
  ipucu: Record<string, number>;
  /** Öğrencinin bitirdim dediği adımların adları. */
  adim: string[];
  oz: string[];
  /** Meslek görevindeki teslim notu (0.9.5). */
  not: string;
  /** Son denetimin sonucu; taslak değişince null olur (0.9.5). */
  gecti: boolean | null;
  /** Kodun kaç kez denendiği (0.9.5). */
  deneme: number;
  /** Örnek çözüm, kod denetimden geçmeden açıldıysa true (0.9.5). */
  cozum: boolean;
  /** Son değişiklik, ms. 0: henüz dokunulmadı. */
  zaman: number;
}
type Depo = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** Bir taslak en çok bu kadar karakter saklanır. */
export const TASLAK_EN_COK = 60_000;
export const BOS_KAYIT: UygulamaKaydi = {
  taslak: null,
  ipucu: {},
  adim: [],
  oz: [],
  not: "",
  gecti: null,
  deneme: 0,
  cozum: false,
  zaman: 0,
};

const ONEK = "uygulama-kayit-";
export const kayitAnahtari = (profilId: string, uygulamaId: string) =>
  `${ONEK}${profilId}/${uygulamaId}`;

const yazilar = (x: unknown) =>
  Array.isArray(x) ? x.filter((y): y is string => typeof y === "string") : [];

export function oku(
  profilId: string,
  uygulamaId: string,
  depo: Depo = kayitDeposu,
): UygulamaKaydi {
  try {
    const v = JSON.parse(
      depo.getItem(kayitAnahtari(profilId, uygulamaId)) ?? "null",
    );
    if (!v || typeof v !== "object") return BOS_KAYIT;
    return {
      taslak: typeof v.taslak === "string" ? v.taslak : null,
      ipucu: Object.fromEntries(
        Object.entries(v.ipucu ?? {}).filter(
          (x): x is [string, number] =>
            Number.isInteger(x[1]) && Number(x[1]) > 0,
        ),
      ),
      adim: yazilar(v.adim),
      oz: yazilar(v.oz),
      not: typeof v.not === "string" ? v.not : "",
      gecti: typeof v.gecti === "boolean" ? v.gecti : null,
      deneme: Number.isSafeInteger(v.deneme) && v.deneme > 0 ? v.deneme : 0,
      cozum: v.cozum === true,
      zaman: typeof v.zaman === "number" ? v.zaman : 0,
    };
  } catch {
    return BOS_KAYIT;
  }
}

/** Kaydedildiyse true. Sığmayan taslakta önceki kayıt yerinde kalır. */
export function yaz(
  profilId: string,
  uygulamaId: string,
  k: UygulamaKaydi,
  depo: Depo = kayitDeposu,
): boolean {
  if ((k.taslak?.length ?? 0) > TASLAK_EN_COK) return false;
  try {
    depo.setItem(kayitAnahtari(profilId, uygulamaId), JSON.stringify(k));
    return true;
  } catch {
    return false;
  }
}

export function sil(
  profilId: string,
  uygulamaId: string,
  depo: Depo = kayitDeposu,
) {
  depo.removeItem(kayitAnahtari(profilId, uygulamaId));
}
