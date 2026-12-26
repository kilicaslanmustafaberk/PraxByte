// Editör sözleşme testlerini yerel Vite sunucusu ve başsız (headless) Microsoft Edge ile çalıştırır.
// Yeni paket gerektirmez. Edge, geçici ve yalıtılmış bir profil klasörüyle açılır; testten sonra silinir.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../..", import.meta.url));
const edgeCandidates = [
  process.env.PRAXBYTE_TEST_EDGE,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
].filter(Boolean);
const edge = edgeCandidates.find((p) => existsSync(p));
if (!edge) {
  console.error(
    "Microsoft Edge bulunamadı. PRAXBYTE_TEST_EDGE ile yol verilebilir.",
  );
  process.exit(2);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runSuite(baseUrl, suite) {
  const profile = mkdtempSync(join(tmpdir(), "praxbyte-edge-test-"));
  const browser = spawn(
    edge,
    [
      "--headless=new",
      `--user-data-dir=${profile}`,
      "--remote-debugging-port=0",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--disable-background-networking",
      "--disable-component-update",
      "--disable-sync",
      "--window-size=1200,800",
      "about:blank",
    ],
    { stdio: "ignore", windowsHide: true },
  );
  try {
    let port;
    for (let i = 0; i < 100 && !port; i++) {
      await sleep(100);
      const file = join(profile, "DevToolsActivePort");
      if (existsSync(file)) port = readFileSync(file, "utf8").split("\n")[0];
    }
    if (!port) throw new Error("Edge hata ayıklama portu açılmadı");
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const page = targets.find((t) => t.type === "page");
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener("open", r, { once: true }));
    let id = 0;
    const pending = new Map();
    ws.addEventListener("message", (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
      }
    });
    const send = (method, params = {}) =>
      new Promise((r) => {
        const n = ++id;
        pending.set(n, r);
        ws.send(JSON.stringify({ id: n, method, params }));
      });
    // Başsız pencerede odak yoktur; editörlerin odak davranışı için öykünülür.
    await send("Emulation.setFocusEmulationEnabled", { enabled: true });
    await send("Page.navigate", {
      url: `${baseUrl}tests/browser/contract.html?suite=${suite}`,
    });
    for (let i = 0; i < 600; i++) {
      await sleep(100);
      const res = await send("Runtime.evaluate", {
        expression:
          "(() => { const r = document.getElementById('result'); if (!r) return null; if (r.dataset.done) return { done: r.textContent }; if (r.dataset.input !== undefined && !window.__pbInputDone) return { input: r.dataset.input }; return null; })()",
        returnByValue: true,
      });
      const value = res.result?.result?.value;
      if (value?.input !== undefined) {
        await send("Input.insertText", { text: value.input });
        await send("Runtime.evaluate", {
          expression: "window.__pbInputDone = true",
        });
      } else if (value?.done) {
        ws.close();
        return JSON.parse(value.done);
      }
    }
    throw new Error("zaman aşımı");
  } finally {
    // Windows'ta Edge başlatıcısı tarayıcıdan erken çıkabilir.
    const portFile = join(profile, "DevToolsActivePort");
    if (existsSync(portFile)) {
      const [port, path] = readFileSync(portFile, "utf8").trim().split(/\r?\n/);
      if (/^\d+$/.test(port) && path?.startsWith("/devtools/browser/")) {
        const control = new WebSocket(`ws://127.0.0.1:${port}${path}`);
        control.addEventListener(
          "open",
          () =>
            control.send(JSON.stringify({ id: 1, method: "Browser.close" })),
          { once: true },
        );
        await Promise.race([
          new Promise((r) =>
            control.addEventListener("close", r, { once: true }),
          ),
          sleep(1200),
        ]);
        control.close();
      }
    }
    if (browser.exitCode === null) browser.kill();
    // Edge'in alt süreçleri profil kilidini kapanıştan sonra kısa süre tutar; kilit kalkınca silinir.
    for (let i = 0; i < 50 && existsSync(join(profile, "lockfile")); i++)
      await sleep(100);
    // Klasörün silinememesi sınanan ekranın hatası değildir; görünür olsun diye bildirilir.
    try {
      rmSync(profile, {
        recursive: true,
        force: true,
        maxRetries: 10,
        retryDelay: 200,
      });
    } catch (e) {
      console.warn(`UYARI: geçici klasör silinemedi (${e.code}): ${profile}`);
    }
  }
}

const server = await createServer({
  root,
  logLevel: "error",
  server: { host: "127.0.0.1", port: 0, strictPort: false },
});
await server.listen();
const address = server.httpServer.address();
const baseUrl = `http://127.0.0.1:${address.port}/`;

let failed = 0;
for (const suite of [
  "samples",
  "codemirror",
  "monaco",
  "recovery",
  "projects",
  "cpp",
]) {
  try {
    const result = await runSuite(baseUrl, suite);
    for (const c of result.checks) {
      if (!c.ok) failed++;
      console.log(
        `${c.ok ? "geçti " : "KALDI "} [${suite}] ${c.name}${c.ok ? "" : ` → ${c.detail}`}`,
      );
    }
    if (result.undoSteps !== undefined) {
      console.log(
        `bilgi  [${suite}] " eklendi ğş" yazımı ${result.undoSteps} geri alma adımında geri döndü`,
      );
    }
    if (result.projectMs !== undefined) {
      console.log(`bilgi  [${suite}] proje sınamaları ${result.projectMs} ms`);
    }
    if (result.workers) {
      console.log(
        `bilgi  [${suite}] işçi: ${result.workers.created} başlatıldı, ${result.workers.active} açık`,
      );
    }
  } catch (error) {
    failed++;
    console.log(`KALDI  [${suite}] ${error}`);
  }
}
await server.close();
console.log(
  failed === 0 ? "Tüm tarayıcı testleri geçti." : `${failed} denetim kaldı.`,
);
process.exit(failed === 0 ? 0 : 1);
