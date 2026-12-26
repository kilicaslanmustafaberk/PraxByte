/** Arayüzün motorla konuştuğu tek yer: işçiyi açar, izler ve kapatır. */
import {
  type Bitis,
  type JsHatasi,
  type JsIstegi,
  type JsOlayi,
  type JsSonucu,
  type SatirTuru,
  type SayfaDugumu,
  SINIR,
} from "./motor.ts";

export type IsciIletisi =
  | { t: "satir"; satirlar: { tur: SatirTuru; metin: string }[] }
  | { t: "sayfa"; sayfa: SayfaDugumu[]; yerel: Record<string, string> }
  | { t: "yerel"; yerel: Record<string, string> }
  | { t: "is" }
  | { t: "bekliyor" }
  /** Yapacak iş kalmadı; sayfa olay bekleyebilir. */
  | { t: "bos" }
  | { t: "son"; bitis: Bitis; hata: JsHatasi | null }
  | { t: "acilmadi"; neden: string }
  /** Adım adım izleme bitti; zamanlayıcılar beklenmeden sonuna kadar çalıştırıldı. */
  | { t: "izlendi"; sonuc: JsSonucu };

export interface Kosu {
  olay(o: JsOlayi): void;
  durdur(): void;
}

export function kosuBaslat(
  istek: JsIstegi,
  dinle: (i: IsciIletisi) => void,
): Kosu {
  const w = new Worker(new URL("./isci.ts", import.meta.url), {
    type: "module",
  });
  let bekci: ReturnType<typeof setTimeout> | undefined;
  let acik = true;
  const kapat = () => {
    acik = false;
    clearTimeout(bekci);
    w.terminate();
  };
  // Motorun kendi süre denetimi çalışmazsa işçi dışarıdan kapatılır.
  const izle = (ms: number) => {
    clearTimeout(bekci);
    bekci = setTimeout(() => {
      if (!acik) return;
      kapat();
      dinle({ t: "son", bitis: "sure", hata: null });
    }, ms);
  };
  w.onmessage = (e: MessageEvent<IsciIletisi>) => {
    if (!acik) return;
    const i = e.data;
    if (i.t === "is") izle(SINIR.kesintisizMs + 4000);
    else if (i.t === "bos" || i.t === "bekliyor") clearTimeout(bekci);
    if (i.t === "son" || i.t === "acilmadi" || i.t === "izlendi") kapat();
    dinle(i);
  };
  w.onerror = (e) => {
    if (!acik) return;
    e.preventDefault();
    kapat();
    dinle({ t: "acilmadi", neden: e.message || "İşçi açılamadı." });
  };
  izle(20_000);
  w.postMessage({ istek });
  return {
    olay: (olay) => acik && w.postMessage({ olay }),
    durdur: kapat,
  };
}

/** Programı adım kaydıyla çalıştırır; `istek.kod` iz.ts ile hazırlanmış olmalıdır. */
export const izlemeBaslat = kosuBaslat;
