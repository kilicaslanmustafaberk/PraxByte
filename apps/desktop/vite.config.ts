import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: "127.0.0.1",
    port: 1420,
    strictPort: true,
    cors: false,
    fs: { allow: [".", "../../Marka/PraxByte.svg"] },
    watch: { ignored: ["**/src-tauri/**"] },
  },
  build: {
    target: "es2022",
    // İki belge: index.html (başlangıç ve CodeMirror, katı stil politikası) ve monaco.html.
    rollupOptions: {
      input: { index: "index.html", monaco: "monaco.html" },
    },
  },
});
