import type { CppOlay } from "./types.ts";

/**
 * Eski oturum ve eski istek sonuçlarını eler (0.7.3A). Rust tarafı aynı denetimi ayrıca
 * yapar; bu katman gecikmiş bir olayın ya da yanıtın arayüze ulaşmasını önler.
 * İstek numaraları Rust'ta oturum içinde artarak verilir.
 */
export class CppTutarlilik {
  private _oturum: number | null = null;
  private enYeni = 0;

  get oturum(): number | null {
    return this._oturum;
  }

  oturumAyarla(id: number | null) {
    this._oturum = id;
    this.enYeni = 0;
  }

  /** Olay etkin oturuma ve şimdiye kadarki en yeni isteğe aitse kabul edilir. */
  olay(o: CppOlay): boolean {
    if (this._oturum === null || o.oturum !== this._oturum) return false;
    if (o.istek < this.enYeni) return false;
    this.enYeni = o.istek;
    return true;
  }

  /** Yanıt etkin oturuma ait ve daha yeni bir istek başlamamışsa kabul edilir. */
  yanit(y: { oturum: number; istek: number }): boolean {
    if (this._oturum === null || y.oturum !== this._oturum) return false;
    if (y.istek < this.enYeni) return false;
    this.enYeni = y.istek;
    return true;
  }
}
