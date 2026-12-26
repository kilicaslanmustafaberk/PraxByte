// 0.9.5 gerçek EXE kabulü: JavaScript motoru (ayrı Worker ve WebAssembly) uygulamanın kendi CSP'si altında çalışır,
// kullanıcı kodu uygulamaya, ağa ve dosyalara ulaşamaz; SQL çalışma ortamı gerçek komutla çalışır; kayıtlar
// yeniden açılışta korunur; dil seçeneği yayında görünmez. Profil, ayar ve geçici klasörler yapaydır.
// Kullanım: node tools/acceptance/js-masaustu.mjs <praxbyte.exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { UYGULAMALAR } from "../../apps/desktop/src/uygulamalar/js.ts";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-js-masaustu-"));
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const metin = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
let a;
async function ac() {
	a = await cdpBaslat(exe, {
		env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), TEMP: work, TMP: work },
		udf: join(work, "web"),
	});
	await a.gonder("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
}
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
async function bekle(s, tur = 200) { for (let i = 0; i < tur; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(80); } throw Error(`Beklenen durum yok: ${s}\n${await d("document.querySelector('main')?.innerText.slice(0, 1500)").catch(() => "")}`); }
async function tikla(s) { await bekle(`${s} && !${s}.disabled`); await d(`(${s}.click(), true)`).catch(() => {}); await sleep(150); }
async function cek(ad) { await sleep(300); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); }
async function git(g) { await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(g))}), location.reload(), true)`).catch(() => {}); await bekle("!window.__eski && document.readyState === 'complete'"); }
/** Editörün metnini klavye gibi değiştirir; yalnız gizli WebView'e gider. */
async function yaz(kod, alan = ".pb-js-editor") {
	await bekle(q(`${alan} .cm-content`));
	await d(`(${q(`${alan} .cm-content`)}.focus(), true)`);
	for (const type of ["keyDown", "keyUp"]) await a.gonder("Input.dispatchKeyEvent", { type, key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: 2, ...(type === "keyDown" ? { commands: ["selectAll"] } : {}) });
	await a.gonder("Input.insertText", { text: kod });
	await sleep(150);
}
const konsol = () => d(`${q(".pb-js-konsol")}?.innerText ?? ""`);
const durum = (t) => bekle(`${q(".pb-js-durum[role=status]")}?.innerText.includes(${JSON.stringify(t)})`);
const calistir = () => tikla(metin("Çalıştır"));

try {
	await ac();
	await bekle(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Deneme" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));

	await git({ screen: "labs" });
	await tikla(`document.querySelector('[aria-label="Örnekle başla: JavaScript"]')`);
	await yaz("const l = [1, 2, 3, 4, 5];\nconsole.log('Toplam:', l.reduce((t, x) => t + x, 0));\nPromise.resolve('sonra').then((x) => console.log(x));");
	const t = performance.now();
	await calistir();
	await durum("Program bitti.");
	const ilkMs = Math.round(performance.now() - t);
	assert.match(await konsol(), /Toplam: 15[\s\S]*sonra/);
	await cek("js-lab");
	gecti(`JavaScript gerçek uygulamada CSP altında çalışır (ilk çalıştırma ${ilkMs} ms)`);

	// Uygulama köprüsü, ağ, dosya ve sayfa dışı nesneler görünmez.
	await yaz("console.log(['__TAURI__', '__TAURI_INTERNALS__', 'require', 'process', 'XMLHttpRequest', 'WebSocket', 'importScripts', 'postMessage', 'indexedDB', 'WebAssembly'].map((x) => x + '=' + (typeof globalThis[x])).join(' '));\ntry { console.log(typeof (0, eval)('this').__TAURI_INTERNALS__); } catch (e) { console.log(e.name); }\nfetch('https://example.com/').then((r) => console.log('YANIT', r.status), (e) => console.log('ağ yok', e.name));");
	await calistir();
	await bekle(`/Program (bitti|hazır)|hatayla durdu/.test(${q(".pb-js-durum[role=status]")}?.innerText ?? "")`);
	const cikti = await konsol();
	assert.doesNotMatch(cikti, /=(?!undefined)\w+/, cikti);
	assert.match(cikti, /ağ yok|YANIT 404/, cikti);
	gecti("kullanıcı kodu uygulama köprüsüne, ağa ve dosyalara ulaşamaz");

	await yaz("while (true) { }");
	await calistir();
	const b = Date.now();
	assert.equal(await d("1 + 1"), 2);
	assert.ok(Date.now() - b < 1000, "arayüz döngü sırasında dondu");
	await durum("çok uzun süre çalıştı");
	await yaz("const d = []; for (;;) d.push(new Array(10000).fill('x'));");
	await calistir();
	await bekle(`/belle[kğ]|uzun süre|hatayla/.test(${q(".pb-js-durum[role=status]")}?.innerText ?? "")`);
	await yaz("console.log('yeniden');");
	await calistir();
	await durum("Program bitti.");
	assert.match(await konsol(), /yeniden/);
	gecti("sonsuz döngü ve bellek tüketen kod durur, motor sonra yeniden çalışır");
	await sleep(1200);

	await git({ screen: "lessons", egitim: "javascript", sekme: "uygulamalar" });
	const u = UYGULAMALAR[0];
	await tikla(`document.querySelector('[data-uygulama="${u.id}"] button')`);
	await bekle(q(".pb-uyg-alan"));
	await d(`(() => { const e = ${q(".pb-uyg-alan")}; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(u.cozum.join("\n"))}); e.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`);
	await tikla(metin("Kodumu denetle"));
	await bekle(`${q(".pb-uyg-sonuc")} && !${q(".pb-uyg-sonuc [data-durum=kaldi]")}`);
	await cek("js-uygulama");
	gecti("uygulamalı çalışmanın çözümü denetimden geçer");

	await git({ screen: "sqllab" });
	await tikla(metin("Kendi sorgunu yaz"));
	await yaz("SELECT Ad, COUNT(*) AS Sayi FROM Ogrenci GROUP BY Ad ORDER BY Ad;", ".pb-so-editor");
	await calistir();
	await bekle(`/Sonuç · \\d+ satır/i.test(${q(".pb-so")}.innerText)`);
	await cek("sql-ortam");
	await yaz("ATTACH DATABASE 'C:/Windows/win.ini' AS x;", ".pb-so-editor");
	await calistir();
	await bekle(`!/Sonuç · \\d+ satır/i.test(${q(".pb-so")}.innerText)`);
	gecti("SQL çalışma ortamı kendi sorgunu çalıştırır; başka dosya bağlanamaz");

	await tikla(q('.pb-rail-item[aria-label="Ayarlar"]'));
	await bekle(q('[id^="pb-set-tab-"]'));
	const sekmeler = await d(`document.querySelectorAll('[id^="pb-set-tab-"]').length`);
	for (let i = 0; i < sekmeler; i++) {
		await d(`(document.querySelectorAll('[id^="pb-set-tab-"]')[${i}].click(), true)`);
		await sleep(150);
		assert.ok(!(await d(`/Language|English|İngilizce/.test(${q('[role="dialog"], .pb-settings, main')}.innerText)`)), "yayında dil seçeneği görünmemeli");
	}
	await d(`(localStorage.setItem("praxbyte.dil", "en"), true)`);
	await git({ screen: "home" });
	await bekle(q(".pb-home"));
	assert.ok(await d(`/Ana sayfa/.test(document.body.innerHTML)`), "yayında saklı dil değeri etkisizdir");
	gecti("yayında dil seçeneği yoktur ve saklı değer etkisizdir");

	await cdpCikis(a);
	await ac();
	await bekle(`/Kim çalışıyor/.test(document.body.innerText)`);
	await tikla(`[...document.querySelectorAll("button")].find((b) => b.innerText.includes("Deneme"))`);
	await bekle(q(".pb-home"));
	await git({ screen: "labs" });
	await tikla(`document.querySelector('[aria-label="Laboratuvarı aç: JavaScript"], [aria-label="Örnekle başla: JavaScript"]')`);
	await bekle(`/yeniden/.test(${q(".pb-js")}?.innerText ?? document.body.innerText)`);
	gecti("yazılan kod yeniden açılışta duruyor");
	console.log("çıkış ms", await cdpCikis(a));
} catch (e) {
	await cek("hata").catch(() => {});
	console.error(e);
	process.exitCode = 1;
	await cdpCikis(a).catch(() => {});
} finally {
	rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
