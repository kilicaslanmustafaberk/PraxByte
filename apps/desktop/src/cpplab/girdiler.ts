/**
 * Program girdilerinin belge başına defteri (0.7.8A). Her hazır örneğin ve çalışma dosyasının
 * girdisi ayrıdır; örnek değişince öncekinin girdisi taşınmaz, geri dönülünce yazılan metin
 * yerindedir. Profil başına ayrı anahtarla yerel depoda durur; programların sonucu saklanmaz.
 */
import { kayitDeposu } from "../profile/ogrenciKaydi.ts";

interface Kayit {
  metin: string;
  onceki: string[];
}
type Depo = Pick<Storage, "getItem" | "setItem">;

const ONCEKI_EN_COK = 5;
const BELGE_EN_COK = 100;
/** Bir girdi en çok 16 KiB olabilir; defterin bütünü bundan büyümez. */
const TOPLAM_EN_COK = 400_000;

export const girdiAnahtari = (profilId: string) => `cpp-girdi-${profilId}`;

export class GirdiDefteri {
  private readonly kayitlar = new Map<string, Kayit>();
  private readonly anahtar: string | null;
  private readonly depo: Depo | null;

  constructor(
    profilId: string | null,
    depo: Depo | null = globalThis.localStorage ? kayitDeposu : null,
  ) {
    this.anahtar = profilId ? girdiAnahtari(profilId) : null;
    this.depo = depo;
    try {
      const ham = this.anahtar ? depo?.getItem(this.anahtar) : null;
      for (const [k, v] of JSON.parse(ham ?? "[]"))
        if (
          typeof k === "string" &&
          typeof v?.metin === "string" &&
          Array.isArray(v.onceki)
        )
          this.kayitlar.set(k, {
            metin: v.metin,
            onceki: v.onceki.filter((x: unknown) => typeof x === "string"),
          });
    } catch {
      // Bozuk kayıt yalnız kolaylık verisidir; boş defterle sürer.
    }
  }

  oku(belge: string, varsayilan: string): string {
    return this.kayitlar.get(belge)?.metin ?? varsayilan;
  }
  oncekiler(belge: string): string[] {
    return this.kayitlar.get(belge)?.onceki ?? [];
  }
  yaz(belge: string, metin: string) {
    this.koy(belge, { metin, onceki: this.oncekiler(belge) });
  }
  /** Çalıştırılan ya da yerine başkası konan girdi; boş metin ve yineleme eklenmez. */
  gecmiseEkle(belge: string, metin: string) {
    if (!metin.trim()) return;
    const onceki = [
      metin,
      ...this.oncekiler(belge).filter((x) => x !== metin),
    ].slice(0, ONCEKI_EN_COK);
    this.koy(belge, { metin: this.oku(belge, metin), onceki });
  }
  tasi(eski: string, yeni: string) {
    const k = this.kayitlar.get(eski);
    if (!k || eski === yeni) return;
    this.kayitlar.delete(eski);
    this.koy(yeni, k);
  }
  sil(belge: string) {
    if (this.kayitlar.delete(belge)) this.sakla();
  }

  private koy(belge: string, k: Kayit) {
    // Son kullanılan sona geçer; sınır aşılırsa en eskiden başlanarak atılır.
    this.kayitlar.delete(belge);
    this.kayitlar.set(belge, k);
    this.sakla();
  }
  private sakla() {
    if (!this.anahtar) return;
    let ham = JSON.stringify([...this.kayitlar]);
    while (
      this.kayitlar.size > 1 &&
      (this.kayitlar.size > BELGE_EN_COK || ham.length > TOPLAM_EN_COK)
    ) {
      const [ilk] = this.kayitlar.keys();
      if (ilk !== undefined) this.kayitlar.delete(ilk);
      ham = JSON.stringify([...this.kayitlar]);
    }
    try {
      this.depo?.setItem(this.anahtar, ham);
    } catch {
      // Depo doluysa girdi bu oturumda bellekte kalır.
    }
  }
}
