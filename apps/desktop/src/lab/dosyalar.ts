import { cev } from "../dil/index.ts";
/**
 * Laboratuvar çalışma dosyaları (0.6C.14H): profil taslak tablosunda `lab-<ad>` kimliğiyle
 * tutulur. Ad doğrulaması Rust tarafındakiyle (storage/drafts.rs `is_lab_file`) aynıdır;
 * Rust ayrıca denetler, bu yalnız kullanıcıya erken ve açık ileti içindir.
 */
export const LAB_ONEK = "lab-";
export const LAB_DOSYA_EN_COK = 64;
/** Taslak tablosundaki kod sınırı (karakter). */
export const LAB_KOD_EN_COK = 20000;

const AD = /^[\p{L}\p{N}_-]{1,40}$/u;

export const labKimligi = (ad: string) => `${LAB_ONEK}${ad}`;
export const labAdi = (id: string) =>
  id.startsWith(LAB_ONEK) ? id.slice(LAB_ONEK.length) : id;
export const labDosyasiMi = (id: string) =>
  id.startsWith(LAB_ONEK) && AD.test(id.slice(LAB_ONEK.length));

/** Dosya adını denetler; sorun varsa Türkçe neden döner. */
export function adDenetle(
  ad: string,
  mevcut: readonly string[],
): string | null {
  const t = ad.trim();
  if (!t) return cev("Dosya adı boş olamaz.");
  if (t.length > 40) return cev("Dosya adı en çok 40 karakter olabilir.");
  if (!AD.test(t))
    return cev(
      "Yalnız harf, rakam, tire (-) ve alt çizgi (_) kullanılabilir; boşluk ve nokta kullanılamaz.",
    );
  if (mevcut.includes(labKimligi(t)))
    return cev("Bu adla bir dosya zaten var.");
  return null;
}

/** Adı dosya adında kullanılabilen karakterlere indirir. */
export const adTemizle = (temel: string) =>
  temel.replace(/[^\p{L}\p{N}_-]+/gu, "-").slice(0, 36) || "dosya";

/**
 * Var olan adlarla çakışmayan bir ad önerir (ör. dongu, dongu-2). Büyük küçük harf farkı ayrı ad sayılmaz;
 * yoksa "Dongu" için var olan dosya görülmez ve üzerine yazılırdı.
 */
export function bosAd(temel: string, mevcut: readonly string[]): string {
  const k = adTemizle(temel);
  const dolu = new Set(mevcut.map((x) => x.toLowerCase()));
  const bos = (ad: string) => !dolu.has(labKimligi(ad).toLowerCase());
  if (bos(k)) return k;
  for (let i = 2; i < 1000; i++) {
    const ad = `${k}-${i}`;
    if (bos(ad)) return ad;
  }
  return `${k}-${Date.now() % 10000}`;
}
