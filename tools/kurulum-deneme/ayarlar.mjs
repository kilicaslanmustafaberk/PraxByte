// Ayarlar sekmelerinin yazılarını internetsiz Windows'ta okur (0134). Yalnız Sandbox içinde çalışır.
import { writeFileSync } from "node:fs";
if (process.env.USERNAME !== "WDAGUtilityAccount") throw Error("Yalnız Windows Sandbox içinde çalışır.");
const s = (await (await fetch("http://127.0.0.1:9333/json/list")).json()).find((x) => x.type === "page");
const ws = new WebSocket(s.webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let id = 0;
const g = (method, params) => new Promise((r) => { const n = ++id; const f = (m) => { const v = JSON.parse(m.data); if (v.id === n) { ws.removeEventListener("message", f); r(v.result); } }; ws.addEventListener("message", f); ws.send(JSON.stringify({ id: n, method, params })); });
const d = async (e) => (await g("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }))?.result?.value;
const uyku = (ms) => new Promise((r) => setTimeout(r, ms));
await d(`!!document.querySelector('[aria-label="Ayarları kapat"]') || document.querySelector('.pb-rail-item[aria-label="Ayarlar"]').click()`);
await uyku(900);
for (const ad of await d(`[...document.querySelectorAll("[role=tab][id^=pb-set-tab-]")].map((x) => x.id)`)) {
	await d(`document.getElementById("${ad}").click()`);
	await uyku(900);
	if (/gunc|guncel|update|zeka|ai|help|yard/i.test(ad)) {
		const metin = () => d(`document.querySelector("[aria-labelledby=${ad}]")?.innerText`);
		console.log(`== ${ad}\n${await metin()}`);
		for (const b of await d(`[...document.querySelectorAll("[aria-labelledby=${ad}] button")].filter((x) => !x.disabled && /denetle|Sistemi kontrol|Geri bildirim/i.test(x.innerText)).map((x) => x.innerText.trim())`)) {
			await d(`[...document.querySelectorAll("[aria-labelledby=${ad}] button")].find((x) => x.innerText.trim() === ${JSON.stringify(b)})?.click()`);
			await uyku(2500);
			console.log(`-- ${b}:\n${(await d(`[...document.querySelectorAll("[role=dialog]")].at(-1).innerText`)).slice(0, 1500)}`);
		}
		const r = await g("Page.captureScreenshot", { format: "png" });
		writeFileSync(`C:\\cikti\\ekran\\ayar-${ad}.png`, Buffer.from(r.data, "base64"));
	} else console.log(ad);
}
ws.close();
