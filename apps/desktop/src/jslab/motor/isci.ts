/** Öğrenci programını taşıyan işçi. Her çalıştırma yeni bir işçide başlar; durdurmak işçiyi kapatmaktır. */

import type { IsciIletisi } from "./calistir.ts";
import {
  type JsIstegi,
  type JsOlayi,
  Oturum,
  type SatirTuru,
  SINIR,
  sonunaKadar,
} from "./motor.ts";
import { motorYukle } from "./yukle.ts";

const gonder = (i: IsciIletisi) => postMessage(i);
let oturum: Oturum | null = null;
let satirlar: { tur: SatirTuru; metin: string }[] = [];
let surum = -1;
let bekleyen: ReturnType<typeof setTimeout> | undefined;
let basladi = 0;
let sayac = 0;
let bitti = false;
let saat = 0;
/** Motorun saatine eklenecek süre: son bakıştan beri geçen gerçek zaman. */
const gecen = () => {
  const simdi = Date.now();
  const g = simdi - saat;
  saat = simdi;
  return g;
};

function bildir() {
  if (satirlar.length) gonder({ t: "satir", satirlar });
  satirlar = [];
  const o = oturum;
  if (!o || (o.bitis && o.bitis !== "hata")) return;
  const s = o.bitis ? surum : o.surum();
  if (s !== surum) {
    surum = s;
    gonder({ t: "sayfa", sayfa: o.sayfa(), yerel: o.yerel() });
  } else gonder({ t: "yerel", yerel: o.yerel() });
}

/** Bir parça iş yapar ve sıradaki zamanlayıcıyı gerçek saatle bekler. */
function tur(is: () => void) {
  const o = oturum;
  if (!o || bitti) return;
  clearTimeout(bekleyen);
  gonder({ t: "is" });
  try {
    is();
  } catch {
    o.bitis = "bellek";
  }
  bildir();
  const b = o.bekleme();
  if (o.bitis) return son();
  if (b === null) return gonder({ t: "bos" });
  if (Date.now() - basladi > SINIR.toplamMs || ++sayac > SINIR.zamanlayici) {
    o.bitis = "sure";
    return son();
  }
  gonder({ t: "bekliyor" });
  bekleyen = setTimeout(() => tur(() => o.zamanla(gecen())), b);
}
function son() {
  bitti = true;
  gonder({
    t: "son",
    bitis: oturum?.bitis ?? "bitti",
    hata: oturum?.hata ?? null,
  });
}

addEventListener(
  "message",
  async (e: MessageEvent<{ istek: JsIstegi } | { olay: JsOlayi }>) => {
    if ("olay" in e.data) {
      const { olay } = e.data;
      // Öğrenci sayfayla ilgilendikçe toplam süre yeniden başlar.
      basladi = Date.now();
      sayac = 0;
      tur(() => {
        oturum?.gecir(gecen());
        oturum?.olay(olay);
      });
      return;
    }
    const { istek } = e.data;
    try {
      const motor = await motorYukle();
      if (istek.iz) {
        gonder({ t: "izlendi", sonuc: sonunaKadar(motor, istek) });
        return;
      }
      oturum = new Oturum(motor, istek, {
        satir: (tur, metin) => satirlar.push({ tur, metin }),
      });
    } catch (x) {
      gonder({ t: "acilmadi", neden: String(x) });
      return;
    }
    basladi = saat = Date.now();
    tur(() => oturum?.baslat());
  },
);
