import type { LabOlay, LabYanit } from "./types.ts";

/**
 * Olay ve yanıt tutarlılığı (0.6C.14G). Tauri'siz, saf mantık; birim sınamalarıyla denetlenir.
 *
 * - Başka (eski) oturumun olayı ve yanıtı atılır.
 * - Aynı oturumda sırası geriye giden ya da tekrar eden olay atılır.
 * - Nesli bilinen nesilden eski olan olay atılır (eski derleme ya da sıfırlama öncesi).
 * - Olayın `kayip` sayısı arttıysa ya da sıra numarasında boşluk varsa yeniden okuma gerekir.
 * - Derleme yanıtı, en son istenen kaynak sürümüne ait değilse atılır.
 */
export interface OlayKarari {
  kabul: boolean;
  /** Arada olay kaçtı: güncel durum `registers` ile yeniden okunmalı. */
  yenidenOku: boolean;
}

export class LabTutarlilik {
  oturum: number | null = null;
  private nesil = 0;
  private sira = 0;
  private kayip = 0;
  /** En son derleme isteğinin kaynak sürümü. */
  private istenenSurum = 0;

  /** Yeni oturum açıldı ya da oturum kapandı (null). */
  oturumAyarla(oturum: number | null) {
    this.oturum = oturum;
    this.nesil = 0;
    this.sira = 0;
    this.kayip = 0;
    this.istenenSurum = 0;
  }

  /** Derleme isteği gönderilirken çağrılır; dönen değer isteğin sürümüdür. */
  derlemeIstendi(surum: number): number {
    this.istenenSurum = surum;
    return surum;
  }

  olay(o: LabOlay): OlayKarari {
    if (this.oturum === null || o.oturum !== this.oturum) {
      return { kabul: false, yenidenOku: false };
    }
    if (o.sira <= this.sira || o.nesil < this.nesil) {
      return { kabul: false, yenidenOku: false };
    }
    const bosluk = this.sira > 0 && o.sira > this.sira + 1;
    const yenidenOku = o.kayip > this.kayip || bosluk;
    this.sira = o.sira;
    this.nesil = o.nesil;
    this.kayip = o.kayip;
    return { kabul: true, yenidenOku };
  }

  /**
   * Yanıt hâlâ geçerli mi. Derleme yanıtında sürüm, en son istenen sürüm olmalı; diğer
   * yanıtlarda program yüklüyse sürümü en son derlenen sürümden eski olmamalı.
   */
  yanit(y: LabYanit, derleme: boolean): boolean {
    if (this.oturum === null || y.oturum !== this.oturum) return false;
    if (derleme && y.surum !== this.istenenSurum) return false;
    if (!derleme && y.surum !== 0 && y.surum < this.istenenSurum) return false;
    if (y.nesil > this.nesil) this.nesil = y.nesil;
    return true;
  }
}
