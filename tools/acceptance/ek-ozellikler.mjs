// Gerçek EXE, gizli masaüstü (0131): açılış geçişi, geri bildirimin gerçek dosyaya yazılması, hızlı gezinme, Güncellemeler.
// GitHub sayfası açılmaz: o düğmeye basılmaz, yalnız serbest adresin reddedildiği denetlenir. Bütün veri geçici klasördedir.
// Kullanım: node tools/acceptance/ek-ozellikler.mjs <exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const is = mkdtempSync(join(tmpdir(), "pb-ek-ozellik-"));
const env = { ...process.env, PRAXBYTE_VERI_KLASORU: join(is, "veri"), PRAXBYTE_AYAR_KLASORU: join(is, "ayar"), PRAXBYTE_MODEL_KLASORU: join(is, "yz"), PRAXBYTE_SQL_KLASORU: join(is, "sql"), TEMP: is, TMP: is };
delete env.PRAXBYTE_GORUNUR_TEST;
let a;
const ac = async () => { a = await cdpBaslat(exe, { env, udf: join(is, "web") }); await a.gonder("Emulation.setDeviceMetricsOverride", { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false }); };
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(`${s}: ${JSON.stringify(r.hata)}`); return r.ok; };
const btn = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
async function bekle(s, ms = 20000) { for (const son = Date.now() + ms; Date.now() < son; await sleep(30)) if (await d(`!!(${s})`).catch(() => false)) return; throw Error(`Beklenen durum yok: ${s}`); }
async function tik(s) { await bekle(`${s} && !${s}.disabled`); await d(`(${s}.click(), true)`).catch(() => {}); await sleep(80); }
const alan = (id, v) => d(`(() => { const e = document.getElementById("pb-bildirim-${id}"); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`);
const cek = async (ad) => { const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `ek-${ad}.png`), Buffer.from(r.result.data, "base64")); };
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
const secici = (yol) => promisify(execFile)("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(import.meta.dirname, "secici-doldur.ps1"), "-Surec", String(a.pid), "-Baslik", "Geri bildirimi kaydet", ...(yol ? ["-Yol", yol] : [])], { windowsHide: true, timeout: 40000 });
const secili = `${q('.pb-rail [aria-current="page"]')}?.innerText.trim()`;
const ortanca = (x) => x.toSorted((p, r) => p - r)[x.length >> 1];

try {
	await ac();
	await bekle(q("form .pb-input"));
	const p = await a.inv("profile_create", { name: "Şule", avatar: 1 });
	assert.ok(p.ok, JSON.stringify(p));
	await d(`(setTimeout(() => location.reload(), 60), true)`);
	await sleep(500);
	await tik(q(".pb-profile-card"));
	await bekle(q(".pb-home"));
	await bekle(`!document.querySelector("dialog[open]")`);

	// 1. Açılış geçişi: kapalıyken ve açıkken hazır olma süresi.
	await a.gonder("Page.enable");
	await a.gonder("Page.addScriptToEvaluateOnNewDocument", { source: `window.__acilis = { katman: null, hazir: null, bitti: null }; new MutationObserver(() => { const a = __acilis, k = document.querySelector(".pb-acilis"), s = performance.now(); if (k && a.katman === null) { a.katman = s; a.renk = getComputedStyle(k).backgroundColor; a.logo = k.querySelector("img").src.slice(0, 20); } if (a.hazir === null && document.querySelector(".pb-rail")) a.hazir = s; if (!k && a.katman !== null && a.bitti === null) a.bitti = s; }).observe(document, { childList: true, subtree: true });` });
	const olc = async (gecis) => {
		await d(`(window.__eski = true, ${gecis ? `sessionStorage.removeItem("praxbyte.acildi")` : `sessionStorage.setItem("praxbyte.acildi", "true")`}, setTimeout(() => location.reload(), 40), true)`);
		await bekle(`!window.__eski && document.querySelector(".pb-rail")`);
		if (gecis) await bekle(`__acilis.bitti !== null`, 5000);
		return d("__acilis");
	};
	const acik = [], kapali = [];
	await olc(true);
	for (let i = 0; i < 7; i++) { acik.push(await olc(true)); kapali.push(await olc(false)); }
	// Açılış katmanı sayfanın zeminiyle aynı renktedir; geçişte ton değişmez (0136).
	const zemin = await d(`(() => { const e = document.body.appendChild(document.createElement("i")); e.style.background = "var(--bg)"; const r = getComputedStyle(e).backgroundColor; e.remove(); return r; })()`);
	for (const x of acik) {
		assert.equal(x.renk, zemin);
		const sure = x.bitti - x.katman;
		assert.ok(sure >= 400 && sure <= 950, `geçiş ${sure} ms`);
		assert.ok(x.hazir < x.bitti);
	}
	assert.ok(kapali.every((x) => x.katman === null), "yenilemede geçiş yinelendi");
	const olcum = { gecisliHazirMs: Math.round(ortanca(acik.map((x) => x.hazir))), gecissizHazirMs: Math.round(ortanca(kapali.map((x) => x.hazir))), gecisMs: Math.round(ortanca(acik.map((x) => x.bitti - x.katman))) };
	writeFileSync(join(ekran, "acilis.json"), JSON.stringify({ ...olcum, acik, kapali }, null, 2));
	assert.ok(olcum.gecisliHazirMs - olcum.gecissizHazirMs < 80, JSON.stringify(olcum));
	gecti(`açılış geçişi hazır olmayı bekletmez ${JSON.stringify(olcum)}`);

	// 2. Geri bildirim: gerçek kaydetme penceresi, UTF-8 içerik, iptal ve reddedilen istekler.
	await tik(q('.pb-rail-ikincil[aria-label^="Yardım"]'));
	await tik(btn("Geri bildirim gönder"));
	await bekle(q("dialog.pb-bildirim[open]"));
	await alan("ad", "Deneme bildirimi");
	await alan("aciklama", "Yapay metin: ğüşıöç ĞÜŞİÖÇ");
	await tik(btn("Bildirimi önizle"));
	await bekle(q("#pb-bildirim-metin"));
	const metin = await d(`${q("#pb-bildirim-metin")}.value`);
	assert.match(metin, /PraxByte sürümü: 0\.9\.9/);
	assert.ok(!metin.includes("Şule"), "profil adı metinde");
	await cek("bildirim");
	const yol = join(is, "bildirim ğş.txt");
	await tik(btn("Dosyaya kaydet"));
	await secici();
	await bekle(`/vazgeçildi/.test(${q(".pb-bildirim-durum")}?.innerText)`);
	assert.ok(!existsSync(yol));
	await tik(btn("Dosyaya kaydet"));
	await secici(yol);
	await bekle(`/dosyaya kaydedildi/.test(${q(".pb-bildirim-durum")}?.innerText)`);
	assert.equal(readFileSync(yol, "utf8").replaceAll("\r\n", "\n").trim(), metin.trim());
	for (const [k, v] of [["bildirim_kaydet", { metin: "" }], ["bildirim_kaydet", { metin: "x".repeat(240_001) }], ["bildirim_sayfasi", { sablon: "guvenlik" }], ["bildirim_sayfasi", { sablon: "https://ornek.invalid" }]])
		assert.notEqual((await a.inv(k, v)).hata, undefined, `${k} kabul edildi`);
	gecti("geri bildirim gerçek dosyaya yazılır, iptal ve geçersiz istek dosya ya da sayfa açmaz");
	await d(`(${q("dialog.pb-bildirim")}.querySelector('[aria-label="Kapat"]').click(), true)`);

	await bekle(`!document.querySelector("dialog[open]")`);

	// 3. Güncellemeler bölümü gerçek durumu söyler.
	await tik(q('.pb-rail-ikincil[aria-label^="Ayarlar"]'));
	await tik(`[...document.querySelectorAll("dialog[open] [role=tab]")].find((b) => b.innerText.trim() === "Güncellemeler")`);
	await bekle(`/henüz açık değil/.test(${q("dialog[open]")}.innerText) && /0\\.9\\.9/.test(${q("dialog[open]")}.innerText)`);
	await cek("guncellemeler");
	gecti("güncellemeler bölümü özelliğin kapalı olduğunu söyler");

	// 4. Ayarlarda arama ve çevrimdışı notu. İndirme başlatılmaz; yalnız onay kutusu açılır.
	await d(`(() => { const e = ${q(".pb-settings-yan input")}; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, "yapay zeka"); e.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`);
	await bekle(`${q("#pb-set-tab-yapayzeka")}?.getAttribute("aria-selected") === "true" && document.querySelectorAll(".pb-settings-tabs [role=tab]").length === 1`);
	await tik(`[...document.querySelectorAll(".pb-settings-panel button")].find((b) => b.innerText.trim() === "İndir…")`);
	const not = `/İnternet bağlantısı görünmüyor/.test(${q(".pb-settings-panel")}.innerText)`;
	const ag = (offline) => a.gonder("Network.emulateNetworkConditions", { offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
	await bekle(q(".pb-yz-onay"));
	assert.equal(await d(not), false);
	await ag(true);
	await bekle(not);
	await cek("cevrimdisi");
	await ag(false);
	await bekle(`!${not}`);
	await tik(`[...document.querySelectorAll(".pb-yz-onay button")].find((b) => b.innerText.trim() === "Vazgeç")`);
	await tik(btn("Kapat"));
	gecti("ayar araması bölümü açar, indirme onayında çevrimdışı durumu görünür");

	// 5. Yüklenen ekrandan vazgeçme ve son basılan ekran.
	const rail = (ad) => `[...document.querySelectorAll(".pb-rail button")].find((x) => x.innerText.trim() === ${JSON.stringify(ad)})`;
	for (const ad of ["Not defterim", "Harita", "Ana sayfa"]) {
		await tik(rail(ad));
		await bekle(`${secili} === ${JSON.stringify(ad)}`);
		await sleep(150);
		await d(`(${rail("Laboratuvarlar")}.click(), ${rail(ad)}.click(), true)`);
		await sleep(500);
		assert.equal(await d(secili), ad);
	}
	gecti("yüklenen ekrandan vazgeçilebilir");
	await cdpCikis(a);
	await sleep(500);
	assert.ok(a.cikti(), "süreç kapanmadı");
	gecti("uygulama kapanır");
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	if (a && !a.cikti()) a.proc.kill();
	await sleep(500);
	rmSync(is, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
