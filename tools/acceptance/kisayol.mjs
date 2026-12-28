// Laboratuvarların ortak kısayolları (0.9.8, taklit arka uç, görünmez Edge, gerçek tuş olayları): Ctrl+S hemen
// kaydeder, F5 programı çalıştırır ve sayfayı yenilemez, Ctrl+H değiştir alanını açar, Ctrl+Z / Ctrl+Y geri alır.
// Kullanım: node tools/acceptance/kisayol.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await taklitAc({ gorunum: { screen: "lessons" }, w: 1366, h: 900 });
const tus = async (key, kod, modifiers = 0) => {
	for (const type of ["rawKeyDown", "keyUp"])
		await t.gonder("Input.dispatchKeyEvent", { type, key, code: kod === key.toUpperCase().charCodeAt(0) ? `Key${key.toUpperCase()}` : key, windowsVirtualKeyCode: kod, modifiers });
	await bekle(60);
};
const CTRL = 2;
const editor = `document.querySelector(".cm-content")`;
const metin = () => t.d(`${editor}.innerText`);
const depo = `Object.entries(localStorage).filter(([k]) => /-kayit-/.test(k)).map(([, v]) => v).join("\\n")`;
const ekle = (m) => t.d(`(() => { const e = ${editor}; e.focus(); getSelection().selectAllChildren(e); getSelection().collapseToEnd(); document.execCommand("insertText", false, ${JSON.stringify(m)}); })()`);
try {
	const eksik = [];
	for (const [ad, onek, calisti] of [
		["pylab", "#", `/Merhaba|Adın|çalış/i.test(document.body.innerText)`],
		["clab", "//", null],
		["jslab", "//", null],
		["weblab", "", null],
		["devrelab", "//", null],
		["sqllab", "--", null],
	]) {
		await t.git({ screen: ad });
		if (ad === "devrelab") {
			await t.bekle(`document.querySelector(".pb-dv-sol select")`);
			await t.d(`(() => { const e = document.querySelector(".pb-dv-sol select"); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, "s:led-yak"); e.dispatchEvent(new Event("change", { bubbles: true })); })()`);
		}
		if (ad === "sqllab") await t.tikla(t.metin("Kendi sorgunu yaz"));
		await t.bekle(editor);
		await bekle(250);
		const im = `kisayol_${ad}`;
		const hataDene = ["pylab", "clab", "jslab", "weblab"].includes(ad);
		if (hataDene) await t.d(`(() => {
			const yaz = Storage.prototype.setItem;
			__taklit.profilHatasi = true;
			window.yazimiAc = () => { __taklit.profilHatasi = false; Storage.prototype.setItem = yaz; };
			Storage.prototype.setItem = function(k, v) {
				if (this === localStorage && k.includes("-kayit-")) throw new DOMException("Dolu", "QuotaExceededError");
				return yaz.call(this, k, v);
			};
		})()`);
		await ekle(`${onek} ${im}`);
		if (hataDene) {
			await tus("s", 83, CTRL);
			assert.ok(!(await t.d(depo)).includes(im), ad);
			assert.ok(!(await t.d(`document.querySelector(".pb-statusbar").innerText`)).includes("Kaydedildi"), ad);
			await t.bekle(`document.querySelector(".pb-statusbar").innerText.includes("Kaydedilemedi")`);
			await t.d("window.yazimiAc()");
		}
		await bekle(40);
		await tus("s", 83, CTRL);
		if (!(await t.d(depo)).includes(im)) eksik.push(`${ad}: Ctrl+S yazmadı`);
		if (!(await t.d(`document.querySelector(".pb-statusbar").innerText`)).includes("Kaydedildi")) eksik.push(`${ad}: Ctrl+S haber vermedi`);
		await tus("z", 90, CTRL);
		if ((await metin()).includes(im)) eksik.push(`${ad}: Ctrl+Z geri almadı`);
		await tus("y", 89, CTRL);
		if (!(await metin()).includes(im)) eksik.push(`${ad}: Ctrl+Y yinelemedi`);
		await tus("h", 72, CTRL);
		if ((await t.d(`document.activeElement?.name`)) !== "replace") eksik.push(`${ad}: Ctrl+H değiştir alanını açmadı`);
		if (ad === "pylab") await t.cek(join(ekran, "kisayol-degistir.png"));
		await tus("Escape", 27);
		if (!(await t.d(`!!${editor}`))) eksik.push(`${ad}: ESC bul panelini değil ekranı kapattı`);
		// Sayfa yenilenirse bu işaret kaybolur; çalıştırma düğmesine basılmış olması tıklamayla değil durumla anlaşılır.
		await t.d(`(window.yenilenmedi = true, window.onceki = document.querySelector("main").innerText)`);
		await t.d(`${editor}.focus()`);
		await tus("F5", 116);
		if (calisti) await t.bekle(calisti);
		for (let i = 0; i < (ad === "sqllab" ? 3 : 30) && (await t.d(`document.querySelector("main")?.innerText === window.onceki`)); i++) await bekle(100);
		if (!(await t.d(`window.yenilenmedi === true`))) eksik.push(`${ad}: F5 sayfayı yeniledi`);
		// SQL motoru taklit arka uçta yoktur; orada F5 gerçek uygulamada denenir (ortamlar-masaustu.mjs).
		else if (ad !== "sqllab" && (await t.d(`document.querySelector("main").innerText === window.onceki`))) eksik.push(`${ad}: F5 çalıştırmadı`);
		await tus("F5", 116, 8);
	}
	// Düzen: dosya listesi kapanır, sınır klavyeyle taşınır, ikisi de yeniden açılınca durur; sıfırlanabilir.
	await t.gonder("Emulation.setDeviceMetricsOverride", { width: 1700, height: 950, deviceScaleFactor: 1, mobile: false });
	for (const ad of ["pylab", "jslab"]) {
		await t.git({ screen: ad });
		await t.bekle(editor);
		const en = () => t.d(`Math.round(document.querySelector("#pb-lab-editor").getBoundingClientRect().width)`);
		await t.tikla(t.metin("Dosyaları gizle"));
		const genis = await en();
		await t.d(`document.querySelector(".pb-js-iki [role=separator]").focus()`);
		for (let i = 0; i < 4; i++) await tus("ArrowRight", 39, 8);
		await bekle(100);
		const buyuk = await en();
		if (buyuk < genis + 100) eksik.push(`${ad}: sınır taşınmadı (${genis} → ${buyuk})`);
		await t.cek(join(ekran, `kisayol-duzen-${ad}.png`));
		await t.git({ screen: "start" });
		await t.git({ screen: ad });
		await t.bekle(editor);
		await bekle(150);
		if ((await en()) !== buyuk || (await t.d(`document.querySelector(".pb-js > aside").offsetWidth > 0`))) eksik.push(`${ad}: düzen hatırlanmadı`);
		await t.tikla(t.metin("Editörü büyüt"));
		if ((await en()) < 1500) eksik.push(`${ad}: editör büyümedi`);
		await t.d(`document.activeElement.blur()`);
		await tus("Escape", 27);
		if ((await en()) !== buyuk) eksik.push(`${ad}: ESC editörü küçültmedi`);
		await t.tikla(t.metin("Düzeni sıfırla"));
		if (!(await t.d(`document.querySelector(".pb-js > aside").offsetWidth > 0`))) eksik.push(`${ad}: düzen sıfırlanmadı`);
	}
	// Laboratuvar dışında da F5 sayfayı yenilemez.
	await t.git({ screen: "start" });
	await t.d(`(window.yenilenmedi = true)`);
	await tus("F5", 116);
	await tus("r", 82, CTRL);
	await bekle(300);
	if (!(await t.d(`window.yenilenmedi === true`))) eksik.push("ana sayfa yenilendi");
	assert.deepEqual(eksik, []);
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await t.cek(join(ekran, "kisayol-99-hata.png"));
	throw e;
} finally {
	await t.kapat();
}
console.log("GEÇTİ: altı laboratuvarda ortak kısayollar");
