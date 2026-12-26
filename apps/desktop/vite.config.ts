// @ts-expect-error Node türleri kurulu değil; bu dosya yalnız derlemede çalışır.
import { createReadStream, readFileSync } from "node:fs";
// @ts-expect-error aynı neden
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

/**
 * Python laboratuvarı (0.9.7): Pyodide dosyaları npm paketinden /pyodide/ altına konur, depoya kopyalanmaz.
 * İşçinin güvenlik kuralı üründe Rust'tan (main.rs), geliştirme sunucusunda buradan gelir.
 */
const PYODIDE = [
  "pyodide.asm.mjs",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
];
const TUR: Record<string, string> = {
  mjs: "text/javascript",
  wasm: "application/wasm",
  zip: "application/zip",
  json: "application/json",
};
function pyodideDosyalari(): Plugin {
  const yol = (ad: string) =>
    fileURLToPath(new URL(`node_modules/pyodide/${ad}`, import.meta.url));
  return {
    name: "praxbyte-pyodide",
    configureServer(sunucu) {
      sunucu.middlewares.use((istek, yanit, sonra) => {
        const adres =
          ((istek as { url?: string }).url ?? "").split("?")[0] ?? "";
        const ad = adres.replace("/pyodide/", "");
        if (adres.startsWith("/pyodide/") && PYODIDE.includes(ad)) {
          yanit.setHeader(
            "Content-Type",
            TUR[ad.split(".").at(-1) ?? ""] ?? "",
          );
          createReadStream(yol(ad)).pipe(yanit);
          return;
        }
        if (adres.endsWith("/pylab/pythonIsci.ts"))
          yanit.setHeader(
            "Content-Security-Policy",
            "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'",
          );
        sonra();
      });
    },
    generateBundle() {
      for (const ad of PYODIDE)
        this.emitFile({
          type: "asset",
          fileName: `pyodide/${ad}`,
          source: readFileSync(yol(ad)),
        });
    },
  };
}

export default defineConfig({
  plugins: [pyodideDosyalari()],
  server: {
    host: "127.0.0.1",
    port: 1420,
    strictPort: true,
    cors: false,
    fs: { allow: [".", "../../Marka/PraxByte.svg"] },
    watch: { ignored: ["**/src-tauri/**"] },
  },
  // JavaScript laboratuvarının motoru işçide yüklenir; içe aktarımları ayrı parçalardır.
  worker: {
    format: "es",
    // Güvenlik kuralı dosya adına göre verilir (main.rs).
    rollupOptions: { output: { entryFileNames: "assets/[name]-[hash].js" } },
  },
  // Geliştirme sunucusu bu iki paketi işçi açılınca keşfederse sayfayı yeniden yükler; baştan hazırlanır.
  optimizeDeps: {
    include: [
      "quickjs-emscripten-core",
      "@jitl/quickjs-ng-wasmfile-release-sync",
      "pyodide",
    ],
  },
  build: {
    target: "es2022",
    // İki belge: index.html (başlangıç ve CodeMirror, katı stil politikası) ve monaco.html.
    rollupOptions: {
      input: { index: "index.html", monaco: "monaco.html" },
    },
  },
});
