/**
 * Python'u taşıyan işçi (0.9.7). Her program yeni bir işçide çalışır; durdurmak işçiyi kapatmaktır.
 * Asıl sınır bu dosyanın yanıtındaki güvenlik kuralıdır (main.rs, PYTHON_CSP): internete ve uygulama
 * komutlarına bağlantı ile metinden JavaScript üretme tarayıcı tarafından engellenir. Aşağıda ağ ve depo
 * nesnelerinin kaldırılması ikinci bir önlemdir.
 */
import { loadPyodide } from "pyodide";
import KONUK from "./konuk.py?raw";
import {
  BELLEK_EN_COK,
  CIKTI_EN_COK,
  type IsciIletisi,
  type PyIstegi,
  type PySonucu,
  type SatirTuru,
} from "./tip.ts";

const gonder = (i: IsciIletisi) => postMessage(i);
const g = globalThis as unknown as Record<string, unknown>;

// Bellek bitince Python MemoryError verir; uygulamanın kendisi etkilenmez.
const buyut = WebAssembly.Memory.prototype.grow;
WebAssembly.Memory.prototype.grow = function (n) {
  if (this.buffer.byteLength + n * 65536 > BELLEK_EN_COK)
    throw new RangeError("bellek sınırı");
  return buyut.call(this, n);
};

const hazirla = (async () => {
  const py = await loadPyodide({
    indexURL: new URL("/pyodide/", self.location.origin).href,
    env: { HOME: "/home/ogrenci", PYTHONDONTWRITEBYTECODE: "1" },
    // Öğrenci `import js` yazsa da tarayıcının nesnelerini göremez.
    jsglobals: {
      Object,
      setTimeout,
      clearTimeout,
      setInterval,
      clearInterval,
    },
  });
  const alan = py.globals.get("dict")();
  py.runPython(KONUK, { globals: alan });
  const canliGirdi = py.runPython(
    "from pyodide.ffi import can_run_sync; can_run_sync",
  );
  const calistir = alan.get("calistir");
  const runSync = py.runPython("from pyodide.ffi import run_sync; run_sync");
  for (const ad of [
    "fetch",
    "XMLHttpRequest",
    "WebSocket",
    "WebSocketStream",
    "WebTransport",
    "EventSource",
    "importScripts",
    "indexedDB",
    "caches",
    "Worker",
    "SharedWorker",
    "BroadcastChannel",
    "Notification",
  ])
    try {
      let p: object | null = globalThis;
      while (p) {
        delete (p as Record<string, unknown>)[ad];
        p = Object.getPrototypeOf(p);
      }
      if (ad in g) Object.defineProperty(g, ad, { value: undefined });
    } catch {
      // Silinemeyen ad güvenlik kuralıyla zaten etkisizdir.
    }
  return { py, calistir, runSync, canliGirdi };
})();
hazirla.then(
  ({ py }) =>
    gonder({
      t: "hazir",
      surum: py.runPython("import sys; sys.version.split()[0]"),
      canliGirdi: "Suspending" in WebAssembly,
    }),
  (x) => gonder({ t: "acilmadi", neden: String(x) }),
);

let yanitla: ((s: string | null) => void) | null = null;
let biriken: [SatirTuru, string][] = [];
let sonGonderim = 0;
let toplam = 0;
let doldu = false;
function bosalt() {
  if (biriken.length) gonder({ t: "yaz", parcalar: biriken });
  biriken = [];
  sonGonderim = performance.now();
}
function yaz(tur: SatirTuru, metin: string) {
  if (doldu) return;
  toplam += metin.length;
  const son = biriken.at(-1);
  if (son?.[0] === tur) son[1] += metin;
  else biriken.push([tur, metin]);
  if (toplam > CIKTI_EN_COK) {
    doldu = true;
    bosalt();
    // Ekran bu iletiyi alınca işçiyi kapatır; program döngüde olsa da durur.
    gonder({
      t: "son",
      sonuc: { bitis: "cikti", hata: null, degiskenler: [], dosyalar: {} },
    });
  } else if (performance.now() - sonGonderim > 60) bosalt();
}

addEventListener(
  "message",
  async (e: MessageEvent<{ istek: PyIstegi } | { yanit: string | null }>) => {
    if ("yanit" in e.data) {
      yanitla?.(e.data.yanit);
      yanitla = null;
      return;
    }
    try {
      const { calistir, runSync } = await hazirla;
      const sor = () => {
        bosalt();
        gonder({ t: "sor" });
        return new Promise<string | null>((r) => {
          yanitla = r;
        });
      };
      const metin = await calistir.callPromising(
        JSON.stringify(e.data.istek),
        yaz,
        sor,
        runSync,
      );
      bosalt();
      const sonuc = JSON.parse(metin) as PySonucu;
      if (sonuc.hata?.ad === "MemoryError") sonuc.bitis = "bellek";
      gonder({ t: "son", sonuc });
    } catch (x) {
      bosalt();
      gonder({ t: "acilmadi", neden: String(x) });
    }
  },
);
