/** Arayüzün Python işçisiyle konuştuğu tek yer. Bir sonraki çalıştırma için hazır bir işçi bekletilir. */
import type { IsciIletisi, PyIstegi } from "./tip.ts";

interface Hazir {
  w: Worker;
  ilk: IsciIletisi | null;
}
const ac = (): Hazir => {
  const w = new Worker(new URL("./pythonIsci.ts", import.meta.url), {
    type: "module",
    name: "python",
  });
  const h: Hazir = { w, ilk: null };
  w.onmessage = (e: MessageEvent<IsciIletisi>) => {
    h.ilk = e.data;
  };
  return h;
};
let bekleyen: Hazir | null = null;
/** Yalnız laboratuvar açıkken işçi bekletilir; dersteki tek çalıştırma geride bellek bırakmaz. */
let labAcik = false;
const yenile = () => {
  if (labAcik) bekleyen ??= ac();
};
/** Laboratuvar açılınca çağrılır; ilk çalıştırma Python'un açılmasını beklemez. */
export const pythonHazirla = () => {
  labAcik = true;
  yenile();
};
/** Laboratuvar kapanınca bekleyen işçinin belleği bırakılır. */
export const pythonBirak = () => {
  labAcik = false;
  bekleyen?.w.terminate();
  bekleyen = null;
};

export interface PyKosu {
  yanitla(s: string | null): void;
  durdur(): void;
}
export function pythonCalistir(
  istek: PyIstegi,
  dinle: (i: IsciIletisi) => void,
): PyKosu {
  const { w, ilk } = bekleyen ?? ac();
  bekleyen = null;
  let acik = true;
  const kapat = () => {
    acik = false;
    w.terminate();
  };
  const isle = (i: IsciIletisi) => {
    if (!acik) return;
    if (i.t === "son" || i.t === "acilmadi") {
      kapat();
      // Yenisi, ekran sonucu gösterdikten sonra hazırlanır.
      setTimeout(yenile, 50);
    }
    dinle(i);
  };
  w.onmessage = (e: MessageEvent<IsciIletisi>) => isle(e.data);
  w.onerror = (e) => {
    e.preventDefault();
    isle({ t: "acilmadi", neden: e.message || "işçi açılamadı" });
  };
  if (ilk) isle(ilk);
  if (acik) w.postMessage({ istek });
  return {
    yanitla: (yanit) => acik && w.postMessage({ yanit }),
    durdur: () => {
      if (!acik) return;
      kapat();
      setTimeout(yenile, 50);
    },
  };
}
