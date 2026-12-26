/**
 * Soru bankasının yerel kaydı (0.9.4): soruların son sonucu, yarım kalan sınav ve sınav özetleri. Profil ve
 * eğitim başına ayrı durur; bozuk kayıt yok sayılır. Yerel depodan okunur, profil dosyasına da yazılır ve yedeğe girer (0.9.5).
 */
import { kayitDeposu } from "../profile/ogrenciKaydi.ts";
import type { SinavOturumu } from "./sinav.ts";

export interface SoruSonucu {
  ders: string;
  /** Vakti gelince art arda ilk denemede doğru çözülme sayısı; yanlışta sıfırlanır, aynı gün yinelemek artırmaz. */
  dogru: number;
  yanlis: number;
  /** Son çözüm, ms. */
  zaman: number;
}
export interface SinavOzeti {
  zaman: number;
  toplam: number;
  dogru: number;
  yanlis: number;
  bos: number;
  /** Denetleyicinin değerlendiremediği yanıtlar; eski kayıtlarda yoktur (0.9.7). */
  belirsiz?: number;
  /** Yanlışlardan kurulan sınav (0.9.5); sonucu ilk denemeyle karıştırılmasın. */
  tekrar?: boolean;
}
export interface SoruKaydi {
  sonuc: Record<string, SoruSonucu>;
  sinav: SinavOturumu | null;
  gecmis: SinavOzeti[];
}
type Depo = Pick<Storage, "getItem" | "setItem">;

export const BOS: SoruKaydi = { sonuc: {}, sinav: null, gecmis: [] };
const SINAV_EN_COK = 20;
const GUN = 86_400_000;
/** Art arda doğru sayısına göre yeniden sorma aralığı (gün). */
const ARALIK = [0, 3, 7, 21];

export const anahtar = (profil: string, dil: string) =>
  `soru-kayit-${profil}/${dil}`;

const sayi = (x: unknown): x is number =>
  typeof x === "number" && Number.isFinite(x) && x >= 0;

export function sinavGecerli(v: unknown): v is SinavOturumu {
  const o = v as SinavOturumu | null;
  return (
    !!o &&
    Array.isArray(o.sorular) &&
    o.sorular.length > 0 &&
    Array.isArray(o.yanitlar) &&
    o.yanitlar.length === o.sorular.length &&
    o.yanitlar.every((y) => !!y && typeof y === "object") &&
    o.sorular.every((s) =>
      s?.tip === "ders"
        ? typeof s.ders === "string" &&
          typeof s.soru === "string" &&
          Number.isInteger(s.seed)
        : typeof (s as { id?: unknown })?.id === "string",
    ) &&
    Number.isInteger(o.yer) &&
    o.yer >= 0 &&
    o.yer < o.sorular.length &&
    (o.kalan === null || sayi(o.kalan)) &&
    typeof o.bitti === "boolean"
  );
}

export function oku(
  profil: string,
  dil: string,
  depo: Depo = kayitDeposu,
): SoruKaydi {
  try {
    const v = JSON.parse(depo.getItem(anahtar(profil, dil)) ?? "null");
    if (!v || typeof v !== "object") return BOS;
    return {
      sonuc: Object.fromEntries(
        Object.entries(v.sonuc ?? {}).filter((x): x is [string, SoruSonucu] => {
          const s = x[1] as SoruSonucu | null;
          return (
            !!s &&
            typeof s.ders === "string" &&
            sayi(s.dogru) &&
            sayi(s.yanlis) &&
            sayi(s.zaman)
          );
        }),
      ),
      sinav: sinavGecerli(v.sinav) ? v.sinav : null,
      gecmis: Array.isArray(v.gecmis)
        ? v.gecmis.filter(
            (g: SinavOzeti | null) =>
              !!g && [g.zaman, g.toplam, g.dogru, g.yanlis, g.bos].every(sayi),
          )
        : [],
    };
  } catch {
    return BOS;
  }
}

/** Kaydedildiyse true. */
export function yaz(
  profil: string,
  dil: string,
  k: SoruKaydi,
  depo: Depo = kayitDeposu,
): boolean {
  try {
    depo.setItem(anahtar(profil, dil), JSON.stringify(k));
    return true;
  } catch {
    return false;
  }
}

export function sonucIsle(
  k: SoruKaydi,
  id: string,
  ders: string,
  ok: boolean,
  simdi: number,
): SoruKaydi {
  const e = k.sonuc[id];
  return {
    ...k,
    sonuc: {
      ...k.sonuc,
      [id]: {
        ders,
        dogru: ok ? (e?.dogru ?? 0) + (!e || vaktiGeldi(e, simdi) ? 1 : 0) : 0,
        yanlis: (e?.yanlis ?? 0) + (ok ? 0 : 1),
        zaman: simdi,
      },
    },
  };
}

export const ozetEkle = (k: SoruKaydi, o: SinavOzeti): SoruKaydi => ({
  ...k,
  gecmis: [...k.gecmis, o].slice(-SINAV_EN_COK),
});

/** Soru yeniden sorulmalı mı? Yanlışlar hemen, doğrular her seferinde daha uzun arayla döner. */
export function vaktiGeldi(s: SoruSonucu, simdi: number): boolean {
  const gun = ARALIK[Math.min(s.dogru, ARALIK.length - 1)] ?? 0;
  return simdi - s.zaman >= gun * GUN;
}

export const bekleyenler = (k: SoruKaydi, simdi: number): string[] =>
  Object.entries(k.sonuc)
    .filter(([, s]) => vaktiGeldi(s, simdi))
    .sort(([, a], [, b]) => a.dogru - b.dogru || a.zaman - b.zaman)
    .map(([id]) => id);
