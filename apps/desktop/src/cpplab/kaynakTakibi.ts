import { cev } from "../dil/index.ts";
import type { CppHata, DosyaDerlemeSonucu } from "./types.ts";

/**
 * Editördeki metnin sürüm takibi (0.7.7B). Her derleme sonucu, başlatıldığı andaki belge ve
 * metin sürümüne (damga) bağlanır; metin ya da belge değişince o sonuç artık güncel sayılmaz.
 * Kayıt sürümünden ayrıdır: kaydetmek metni değiştirmez, yazmak kaydı beklemeden değiştirir.
 */
export interface Damga {
  belge: string | null;
  metin: number;
}

export class KaynakTakibi {
  private belge: string | null = null;
  private metin = 0;

  /** Başka belge (ya da hazır örnek için `null`) açıldı. */
  ac(belge: string | null) {
    this.belge = belge;
    this.metin += 1;
  }

  /** Açık dosyanın adı değişti; metin aynıdır, yeni derleme yeni adla istenir. */
  adlandir(eski: string, yeni: string) {
    if (this.belge === eski) this.belge = yeni;
  }

  /** Öğrenci metni değiştirdi. */
  degisti() {
    this.metin += 1;
  }

  damga(): Damga {
    return { belge: this.belge, metin: this.metin };
  }

  guncel(d: Damga | null): boolean {
    return d !== null && d.belge === this.belge && d.metin === this.metin;
  }
}

export interface DosyaDerlemeAraclari {
  takip: KaynakTakibi;
  /** Açık belgeyi kaydeder; yazılamazsa `false`. Metin her durumda editörde kalır. */
  kaydet: () => Promise<boolean>;
  /** Son kaydın sürümü. */
  surum: () => number | null;
  derle: (belge: string, revizyon: number) => Promise<DosyaDerlemeSonucu>;
}

/**
 * Açık dosyayı derler: önce kaydeder, sonra yalnız kaydedilen sürümü derletir. Kayıt
 * başarısızsa ya da kayıt sırasında metin değiştiyse derleme başlamaz.
 */
export async function dosyayiDerle(
  a: DosyaDerlemeAraclari,
): Promise<{ sonuc: DosyaDerlemeSonucu; damga: Damga }> {
  const damga = a.takip.damga();
  const belge = damga.belge;
  if (belge === null)
    throw {
      tur: "dosyaYok",
      mesaj: cev("Derlenecek çalışma dosyası açık değil."),
    } satisfies CppHata;
  const kaydedildi = await a.kaydet();
  if (!a.takip.guncel(damga))
    throw {
      tur: "eskiSurum",
      mesaj: cev("Kaydedilirken kod değişti; eski metin derlenmedi."),
    } satisfies CppHata;
  const revizyon = a.surum();
  if (!kaydedildi || revizyon === null)
    throw {
      tur: "kayit",
      mesaj: cev(
        "Dosya kaydedilemediği için derlenmedi. Yazdığın kod editörde duruyor.",
      ),
    } satisfies CppHata;
  const sonuc = await a.derle(belge, revizyon);
  if (sonuc.belge !== belge || sonuc.revizyon !== revizyon)
    throw {
      tur: "eskiSonuc",
      mesaj: cev("Yanıt başka bir dosya sürümüne ait; atıldı."),
    } satisfies CppHata;
  return { sonuc, damga };
}
