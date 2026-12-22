// Prototipin ekran görüntülerini alır ve taşma, hata ve temel etkileşimleri denetler.
// Kullanım: node research/egitim-merkezi/cek.mjs <çıktı-klasörü> [--hizli]
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const cikis = resolve(process.argv[2]);
const hizli = process.argv.includes("--hizli");
const sayfa = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "prototip.html")).href;
const edge = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
const udf = mkdtempSync(join(tmpdir(), "pb-prototip-"));
const p = spawn(edge, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${udf}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
process.on("exit", () => { if (p.exitCode === null) try { execFileSync("taskkill", ["/pid", String(p.pid), "/t", "/f"], { stdio: "ignore" }); } catch {} });
const uc = await new Promise((c) => { let s = ""; p.stderr.on("data", (v) => { s += v; const m = s.match(/ws:\/\/[^\s]+/); if (m) c(m[0]); }); });
const liste = await (await fetch(`http://${new URL(uc).host}/json`)).json();
const ws = new WebSocket(liste.find((x) => x.type === "page").webSocketDebuggerUrl);
await new Promise((c) => ws.addEventListener("open", c));
let no = 0;
const bek = new Map(), hatalar = [];
ws.addEventListener("message", (e) => {
	const m = JSON.parse(e.data);
	if (m.id) { bek.get(m.id)?.(m); bek.delete(m.id); }
	if (m.method === "Runtime.exceptionThrown") hatalar.push(m.params.exceptionDetails.exception?.description ?? "hata");
	if (m.method === "Network.requestWillBeSent" && !m.params.request.url.startsWith("file:") && !m.params.request.url.startsWith("data:")) hatalar.push(`ağ isteği ${m.params.request.url}`);
});
const gonder = (method, params = {}) => new Promise((c) => { const id = ++no; bek.set(id, c); ws.send(JSON.stringify({ id, method, params })); });
const d = async (expression) => { const r = await gonder("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw Error(r.result.exceptionDetails.exception.description); return r.result.result.value; };
const uyku = (ms) => new Promise((c) => setTimeout(c, ms));
await gonder("Runtime.enable"); await gonder("Page.enable"); await gonder("Network.enable");
let sira = 0;
async function ac(adres, w, h, temiz = true) {
	const sorgu = `?${temiz ? "temiz" : "tam"}${++sira}`; // her görünüm sıfırdan açılır
	await gonder("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
	await gonder("Page.navigate", { url: `${sayfa}${sorgu}#${adres}` });
	const hazir = `location.hash === ${JSON.stringify(`#${adres}`)} && location.search === "${sorgu}" && document.readyState === 'complete' && !!document.querySelector('#ana')`;
	for (let i = 0; i < 100 && !(await d(hazir)); i++) await uyku(30);
	await uyku(120);
}
async function cek(yol) {
	const r = await gonder("Page.captureScreenshot", { format: "png" });
	mkdirSync(dirname(yol), { recursive: true });
	writeFileSync(yol, Buffer.from(r.result.data, "base64"));
}
const EKRAN = { "01-egitimler": "egitimler/cpp", "02-merkez-cpp": "merkez/cpp", "03-ders-for-dongusu": "ders/cpp" };
const KLASOR = { A: "A-Sade", B: "B-Profesyonel", C: "C-Gorsel" };
const DERS = "cpp.c05-for-dongusu";
let sorun = 0;
const denetle = async (ad) => {
	const s = await d(`(() => {
		const m = document.querySelector("#ana"), g = innerWidth;
		const tasan = [...document.querySelectorAll("#kok button, #kok h1, #kok h2, #kok input, #kok textarea")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest(".c-harita, .kod") && (r.right > g + 1 || r.left < -1); }).map((e) => e.innerText.slice(0, 40));
		const kesik = [...document.querySelectorAll("#kok button, #kok summary")].filter((e) => e.offsetWidth && !e.closest(".gizli") && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== "visible").map((e) => e.innerText.slice(0, 40));
		const kucuk = [...document.querySelectorAll("#kok .uyg *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !e.closest("svg") && parseFloat(getComputedStyle(e).fontSize) < 13).map((e) => e.innerText.slice(0, 30));
		return { yatay: document.documentElement.scrollWidth > g || m.scrollWidth > m.clientWidth + 1, tasan, kesik, kucuk };
	})()`);
	if (s.yatay || s.tasan.length || s.kesik.length || s.kucuk.length) { sorun++; console.log("SORUN", ad, JSON.stringify(s)); }
};
for (const t of ["A", "B", "C"]) for (const [ad, e] of Object.entries(EKRAN)) for (const [w, h] of hizli ? [[1920, 1080]] : [[1920, 1080], [2560, 1600], [1100, 760]]) {
	await ac(`${t}/${e}/${DERS}/genel/devam`, w, h);
	await denetle(`${t} ${ad} ${w}`);
	await cek(join(cikis, KLASOR[t], `${ad}-${w}x${h}.png`));
}
if (!hizli) for (const t of ["A", "B", "C"]) {
	await ac(`${t}/egitimler/cpp/${DERS}/genel/yeni`, 1920, 1080); await denetle(`${t} yeni`); await cek(join(cikis, KLASOR[t], "04-yeni-ogrenci-1920x1080.png"));
	await ac(`${t}/egitimler/cpp/${DERS}/genel/devam/gelecek`, 1920, 1080); await denetle(`${t} gelecek`); await cek(join(cikis, KLASOR[t], "05-cok-egitim-YAPAY-VERI-1920x1080.png"));
}
// Etkileşimler: her tasarımda eğitimden derse, adım izleme, alıştırma, not, yer imi, arama ve geri.
const bas = (metin, kok = "#kok") => d(`(() => { const b = [...document.querySelectorAll(${JSON.stringify(kok)} + " button")].find((x) => x.innerText.trim().startsWith(${JSON.stringify(metin)}) && !x.disabled); if (!b) throw Error("düğme yok: " + ${JSON.stringify(metin)}); b.click(); })()`);
const iddia = async (ifade, ad) => { if (!(await d(ifade))) { sorun++; console.log("KALDI", ad); } };
for (const t of ["A", "B", "C"]) {
	await ac(`${t}/egitimler/cpp/${DERS}/genel/devam`, 1920, 1080, false);
	for (const id of ["asm8086", "cpp", "tsql"]) {
		await d(`(() => { const e = document.querySelector('#ana [data-git*="merkez"][data-git*="${id}"]'); if (!e) throw Error("${t} ${id} yok: " + location.hash + document.querySelector("#ana").innerText.slice(0, 200)); e.click(); })()`);
		await iddia(`document.querySelector("h1").innerText.startsWith(${JSON.stringify({ asm8086: "Assembly", cpp: "C++", tsql: "SQL" }[id])})`, `${t} ${id} merkezi`);
		await d("history.back()"); await uyku(80);
		await iddia(`document.querySelector("h1").innerText === "Eğitimler"`, `${t} geri`);
	}
	await d(`document.querySelector('#ana [data-git*="${DERS}"]').click()`);
	await iddia(`document.querySelector("h1").innerText === "for döngüsü"`, `${t} ders`);
	for (let i = 0; i < 12; i++) await bas("Sonraki adım");
	await iddia(`document.querySelector(".izleme").innerText.includes("4! = 24") && [...document.querySelectorAll(".izleme button")].some((b) => b.disabled && b.innerText.includes("Sonraki"))`, `${t} izleme sonu`);
	await d(`(() => { const e = document.querySelector(".cevap"); e.value = "3"; })()`); await bas("Yanıtı denetle");
	await iddia(`document.querySelector(".geri").innerText.includes("tur sayılmaz")`, `${t} yanlış yanıt açıklaması`);
	await d(`(() => { const e = document.querySelector(".cevap"); e.value = "2"; })()`); await bas("Yanıtı denetle");
	await iddia(`document.querySelector(".geri.iyi") !== null`, `${t} doğru yanıt`);
	await bas("Yer imi ekle"); await iddia(`document.body.innerText.includes("Yer imini kaldır")`, `${t} yer imi`);
	await d(`(() => { const e = document.querySelector("#not"); e.value = "deneme"; e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
	await bas("Dersi tamamla"); await iddia(`document.querySelector("#not").value === "deneme"`, `${t} not kalır`);
	await d(`document.querySelector(".komsu.sag").click()`);
	await iddia(`document.querySelector("h1").innerText !== "for döngüsü"`, `${t} sonraki ders`);
	await bas("1 Eğitimler");
	await d(`(() => { const e = document.querySelector("#ara"); e.value = "dongu"; e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
	await iddia(`document.querySelectorAll(".sonuc .satir").length > 2 && document.activeElement.id === "ara"`, `${t} arama`);
}
if (hatalar.length) { sorun += hatalar.length; console.log("HATA", hatalar.slice(0, 5)); }
console.log(sorun ? `${sorun} sorun` : "GEÇTİ  bütün görünümler ve etkileşimler; ağ isteği yok");
await gonder("Browser.close");
await uyku(400);
if (p.exitCode === null) execFileSync("taskkill", ["/pid", String(p.pid), "/t", "/f"], { stdio: "ignore" });
await uyku(300);
try { rmSync(udf, { recursive: true, force: true }); } catch {}
process.exit(sorun ? 1 : 0);
