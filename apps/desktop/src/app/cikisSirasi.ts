/**
 * Ekrandan ayrılma sırası (0132). Kayıt yazılırken menüde başka yere basılırsa son geçerli seçim uygulanır.
 * Kayıt başarısızsa ekrandan çıkılmaz ve bekleyen seçimler bırakılır.
 *
 * - "ayrilis": başka ekrana geçiş. Yenisi, henüz başlamamış öncekinin yerine geçer.
 * - "kesin": uygulamadan çıkış ya da profil değişimi. Sonraki basış bunu bozmaz.
 * - "yerinde": ekranda kalan iş (not silme, dosya değiştirme). Başka iş sürerken başlamaz; başladıysa ardından
 *   gelen ayrılış onu atlatmaz.
 */
export type IsTuru = "ayrilis" | "kesin" | "yerinde";
export interface CikisAdimlari<T> {
  /** Bekleyen kaydı yazar; yazamazsa hata verir. */
  hazirla: () => Promise<unknown>;
  calistir: (is: T) => Promise<unknown>;
  kaydedilemedi: (is: T, tur: IsTuru, hata: unknown) => void;
}

export class CikisSirasi<T> {
  private isler: { is: T; tur: IsTuru }[] = [];
  private suruyor = false;
  private kapali = false;

  get mesgul() {
    return this.suruyor || this.kapali;
  }

  async iste(is: T, tur: IsTuru, a: CikisAdimlari<T>): Promise<void> {
    if (this.kapali || (tur === "yerinde" && this.suruyor)) return;
    if (tur === "kesin") this.kapali = true;
    this.isler = [
      ...this.isler.filter((x) => x.tur === "yerinde"),
      { is, tur },
    ];
    if (this.suruyor) return;
    this.suruyor = true;
    try {
      for (let ilk = this.isler[0]; ilk; ilk = this.isler[0]) {
        try {
          await a.hazirla();
        } catch (h) {
          this.kapali = false;
          // Beklerken seçim değiştiyse sonuncusu geçerlidir.
          const son = this.isler[0] ?? ilk;
          a.kaydedilemedi(son.is, son.tur, h);
          return;
        }
        const x = this.isler.shift() ?? ilk;
        try {
          await a.calistir(x.is);
        } catch (h) {
          if (x.tur === "kesin") this.kapali = false;
          if (!this.isler.length) throw h;
        }
      }
    } finally {
      this.isler = [];
      this.suruyor = false;
    }
  }
}
