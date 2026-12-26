// 0.9.5 gerçek EXE kabulü: web laboratuvarının önizlemesi üretimdeki güvenlik kuralı (CSP) altında çizilir, öğrencinin
// JavaScript kodu sayfayı değiştirir, sayfa uygulamaya ve internete ulaşamaz, yazılanlar yeniden açılışta durur.
// Profil ve geçici klasörler yapaydır.
// Kullanım: node tools/acceptance/web-masaustu.mjs <praxbyte.exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { PROJELER } from "../../apps/desktop/src/weblab/projeler.ts";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-web-masaustu-"));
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
const sayfada = (ifade) => `(() => { const d = document.querySelector(".pb-web .pb-onizleme iframe")?.contentDocument; return d?.body ? (${ifade}) : null; })()`;
const dil = async (ad) => {
	await tikla(`[...document.querySelectorAll(".pb-web-sol .pb-js-sekme button")].find((b) => b.innerText.trim() === "${ad}")`);
	await bekle(`document.querySelector('.pb-web-sol .pb-js-sekme [aria-pressed="true"]').innerText.trim() === "${ad}"`);
};
/** Önizlemedeki öğeye gerçek tarayıcı olayıyla tıklar; yalnız gizli WebView'e gider. */
const bas = async (secici) => {
	const p = await d(`(() => { const f = document.querySelector(".pb-web .pb-onizleme iframe"), r = f.getBoundingClientRect(), o = r.width / f.clientWidth; const e = f.contentDocument.querySelector(${JSON.stringify(secici)}); e.scrollIntoView({ block: "nearest" }); const k = e.getBoundingClientRect(); return { x: r.x + (k.x + k.width / 2) * o, y: r.y + (k.y + k.height / 2) * o }; })()`);
	for (const type of ["mousePressed", "mouseReleased"]) await a.gonder("Input.dispatchMouseEvent", { type, ...p, button: "left", clickCount: 1 });
	await sleep(200);
};

try {
	await ac();
	await bekle(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Deneme" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));

	await git({ screen: "weblab" });
	await yaz('<h1 id="b">Merhaba</h1>\n<img src="kahve.svg" alt="Fincan" width="80">\n<div class="iki"><p>A</p><p style="color: rgb(1, 2, 3)">B</p></div>\n<button id="e">Ekle</button>\n<ul id="l"></ul>');
	await dil("CSS");
	await yaz(".iki {\n  display: grid;\n  grid-template-columns: 100px 200px;\n}");
	await bekle(sayfada(`d.querySelectorAll(".iki p")[1]?.getBoundingClientRect().width === 200`));
	await bekle(sayfada(`d.querySelector("img")?.naturalWidth > 0`));
	// Üretimde nonce taşımayan <style> ve style niteliği engellenir; ikisi de yine de görünmelidir.
	assert.equal(await d(sayfada(`getComputedStyle(d.querySelectorAll(".iki p")[1]).color`)), "rgb(1, 2, 3)");
	gecti("HTML, CSS ve hazır resim gerçek uygulamanın güvenlik kuralı altında çizilir");

	await dil("JavaScript");
	await yaz('let n = 0;\ndocument.querySelector("#e").addEventListener("click", () => {\n  const li = document.createElement("li");\n  li.textContent = "Satır " + ++n;\n  li.style.color = "rgb(4, 5, 6)";\n  document.querySelector("#l").append(li);\n  console.log("eklendi", n);\n});');
	await tikla(metin("JavaScript ile çalıştır"));
	await bekle(metin("Durdur"));
	await sleep(700);
	await bas("#e");
	await bas("#e");
	await bekle(sayfada(`d.querySelectorAll("li").length === 2`));
	assert.equal(await d(sayfada(`getComputedStyle(d.querySelector("li")).color`)), "rgb(4, 5, 6)");
	await cek("web-lab");
	gecti("JavaScript sayfayı değiştirir ve düğmeye yanıt verir");
	await sleep(1200);

	// Ders içindeki canlı örnek de aynı kuralla çizilir.
	await git({ screen: "lessons", lesson: "web.w05-flexbox" });
	await bekle(`[...document.querySelectorAll(".pb-onizleme iframe")].some((f) => [...(f.contentDocument?.querySelectorAll("body *") ?? [])].some((e) => getComputedStyle(e).display === "flex"))`);
	await cek("web-ders");
	gecti("dersin canlı örneği CSS ile çizilir");

	// Her projenin başlangıcı eksik, örnek çözümü tamam çıkar: ölçüm ve olaylar da bu kural altında çalışır.
	await git({ screen: "weblab" });
	const panel = q(".pb-web-sag .pb-js-panel");
	for (const p of PROJELER) {
		await tikla(`[...document.querySelectorAll(".pb-web aside button")].find((b) => b.innerText.includes(${JSON.stringify(p.ad)}))`);
		await bekle(`document.querySelector(".pb-web h1")?.innerText.includes(${JSON.stringify(p.ad)})`);
		await tikla(metin("Görevleri denetle"));
		await bekle(`/görevden \\d+ tanesi/.test(${panel}.innerText)`);
		for (const [ad, kod] of [["HTML", p.cozum.html], ["CSS", p.cozum.css], ["JavaScript", p.cozum.js]]) {
			if (!kod.trim()) continue;
			await dil(ad);
			await yaz(kod);
		}
		await sleep(600);
		await tikla(metin("Görevleri denetle"));
		await bekle(`/Bütün görevler tamam/.test(${panel}.innerText)`);
	}
	await cek("web-proje");
	gecti(`${PROJELER.length} web projesinin çözümü denetimden geçer`);
	await cdpCikis(a);
	await ac();
	await bekle(`/Kim çalışıyor/.test(document.body.innerText)`);
	await tikla(`[...document.querySelectorAll("button")].find((b) => b.innerText.includes("Deneme"))`);
	await bekle(q(".pb-home"));
	await git({ screen: "weblab" });
	// Yeniden açılışta en son değiştirilen sayfa gelir; ilk sayfa listeden seçilir.
	await tikla(`[...document.querySelectorAll(".pb-web aside button")].find((b) => b.innerText.trim() === "ilk-sayfam")`);
	await bekle(sayfada(`d.querySelector("#b")?.textContent === "Merhaba"`));
	gecti("yazılan sayfa yeniden açılışta duruyor");

	await dil("HTML");
	await yaz([
		"<script>parent.KACTI = 'betik'</script>",
		"<img src='yok.png' alt='' onerror=\"parent.KACTI = 'onerror'\">",
		"<button id='b' onclick=\"parent.KACTI = 'onclick'\">Bas</button>",
		"<a id='j' href=\"javascript:parent.KACTI='baglanti'\">Bağlantı</a>",
		"<a id='u' href='https://ornek.invalid/' target='_top'>Dış</a>",
		"<iframe src='https://ornek.invalid/'></iframe>",
		"<form action='https://ornek.invalid/'><button id='g'>Gönder</button></form>",
	].join("\n"));
	await bekle(sayfada(`d.querySelector("#g")`));
	const adres = await d("location.href");
	for (const s of ["#b", "#j", "#u", "#g"]) await bas(s);
	assert.equal(await d("typeof window.KACTI"), "undefined");
	assert.equal(await d("location.href"), adres);
	assert.equal(await d(sayfada(`d.querySelectorAll("script, iframe").length`)), 0);
	assert.equal(await d(`performance.getEntriesByType("resource").some((x) => /invalid/.test(x.name))`), false);
	gecti("öğrencinin sayfası uygulamaya ve internete ulaşamaz");
	console.log("çıkış ms", await cdpCikis(a));
} catch (e) {
	await cek("hata").catch(() => {});
	console.error(e);
	process.exitCode = 1;
	await cdpCikis(a).catch(() => {});
} finally {
	rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
