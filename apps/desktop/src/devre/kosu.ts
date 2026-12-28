/**
 * Arduino programını ekransız, bir devreye bağlı çalıştırır (0.9.8). Bitirme projelerinin denetimi ile
 * tools/egitim/arduino-arac.mjs aynı sınıfı kullanır. Zaman beklenmez: program her eşitlemede hemen yanıt alır.
 */
import { IletiCozucu, yanit } from "./arduinoKaynak.ts";
import { coz, yankilar } from "./cozucu.ts";
import type { Olay } from "./sahneler.ts";
import type { Bacaklar, Cozum, Devre } from "./tip.ts";

export interface KosuAni {
  ms: number;
  bacaklar: Bacaklar;
  cozum: Cozum;
}
const SERI_EN_COK = 50_000;

export class DevreKosusu {
  seri = "";
  seriYok = false;
  esitleme = 0;
  readonly izler: KosuAni[] = [];
  private durdu = false;
  private readonly d: Devre;
  private readonly kart: string;
  private readonly cozucu = new IletiCozucu();
  private readonly onceki: Record<number, string> = {};
  private readonly kuyruk: Olay[];
  private readonly sure: number;
  private readonly gonder: (metin: string | null) => void;

  /** `gonder(null)` girdiyi kapatır; program orada biter. */
  constructor(
    devre: Devre,
    sure: number,
    olaylar: Olay[],
    gonder: (metin: string | null) => void,
  ) {
    this.d = structuredClone(devre);
    this.kart = this.d.parcalar.find((x) => x.tur === "arduino")?.id ?? "u1";
    this.kuyruk = [...olaylar].sort((a, b) => a.ms - b.ms);
    this.sure = sure;
    this.gonder = gonder;
  }

  ver(metin: string) {
    this.cozucu.ver(
      metin,
      (s) => {
        if (!this.durdu && this.seri.length < SERI_EN_COK) this.seri += s;
      },
      (i) => {
        if (this.durdu) return;
        this.esitleme++;
        this.seriYok ||= i.seriYok;
        let yazi = "";
        while (this.kuyruk[0] && this.kuyruk[0].ms <= i.ms) {
          const o = this.kuyruk.shift() as Olay;
          if (o.seri) yazi += o.seri;
          const h = this.d.parcalar.find((y) => y.id === o.parca);
          if (h && o.basili !== undefined) h.basili = o.basili;
          if (h && o.deger !== undefined) h.deger = o.deger;
        }
        const c = coz(this.d, { bacaklar: i.bacaklar });
        this.izler.push({ ms: i.ms, bacaklar: i.bacaklar, cozum: c });
        if (i.ms >= this.sure) {
          this.durdu = true;
          this.gonder(null);
          return;
        }
        this.gonder(
          yanit(
            this.kart,
            i.bacaklar,
            c.uclar,
            c.bosta,
            this.onceki,
            yazi,
            yankilar(this.d, this.kart, c),
          ),
        );
      },
    );
  }

  /** O anda geçerli olan son durum. */
  an(ms: number): KosuAni | undefined {
    let son: KosuAni | undefined;
    for (const x of this.izler) {
      if (x.ms > ms) break;
      son = x;
    }
    return son;
  }
}
