// Öğretmen paneli açıkken hızlı gezinme (0131 bağımsız incelemesi; taklit arka uç, görünmez Edge).
// Beklemeden art arda basılan menülerde son basılan ekran açılır, panel kapanmaz ve hata oluşmaz.
// Kullanım: node tools/acceptance/hizli-gezinme.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const t = await taklitAc({ izin: true, gorunum: { screen: "home" }, w: 1366, h: 768 });
const MENU = ["Ana sayfa", "Eğitimler", "Harita", "Laboratuvarlar", "Kod editörü", "Not defterim"];
const dugme = (ad) => `[...document.querySelectorAll(".pb-rail button")].find((x) => x.innerText.trim() === ${JSON.stringify(ad)})`;
// Editörden çıkarken sayfa yenilenir; o kısa anda menü yoktur, öğrenci de basamaz.
const bas = async (ad) => { for (let i = 0; i < 100; i++) { if (await t.d(`(() => { const b = ${dugme(ad)}; b?.click(); return !!b; })()`).catch(() => false)) return; await sleep(20); } throw Error(`${ad} düğmesi yok`); };
const secili = `document.querySelector('.pb-rail [aria-current="page"]')?.innerText.trim()`;
const panel = `document.querySelector(".pb-og")`;
try {
	await t.bekle(`document.querySelector(".pb-rail")`);
	await t.tikla(`[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === "Yardımcı")`);
	await t.bekle(panel);
	for (const ad of MENU) {
		await bas(ad);
		await t.bekle(`${secili} === ${JSON.stringify(ad)}`);
		assert.ok(await t.d(`!!${panel}`), `${ad}: panel kapandı`);
	}
	await t.cek(join(ekran, "gezinme-panel.png"));
	// Yüklenen ekrandan vazgeçmek: açık ekranın düğmesine basınca olduğu yerde kalınır.
	for (const ad of ["Not defterim", "Harita", "Ana sayfa"]) {
		await bas(ad);
		await t.bekle(`${secili} === ${JSON.stringify(ad)}`);
		await sleep(150);
		await t.d(`(() => { ${dugme("Laboratuvarlar")}.click(); ${dugme(ad)}.click(); })()`);
		await sleep(600);
		assert.equal(await t.d(secili), ad, "vazgeçme basışı yok sayıldı");
	}
	// Açık editörün düğmesi sayfayı yenilemez.
	await bas("Kod editörü");
	await t.bekle(`${secili} === "Kod editörü" && document.querySelector(".cm-editor, .monaco-editor")`);
	await t.d("window.__ayni = true");
	await bas("Kod editörü");
	await sleep(500);
	assert.equal(await t.d("window.__ayni"), true, "açık editör yeniden yüklendi");
	// Çok kısa aralıkla 60 geçiş; her turda son basılan kazanır.
	for (let tur = 0; tur < 10; tur++) {
		const son = MENU[(tur * 5 + 5) % 6];
		for (let i = 0; i < 6; i++) await bas(MENU[(tur * 5 + i) % 6]);
		await t.bekle(`${secili} === ${JSON.stringify(son)}`);
		await sleep(120);
		assert.equal(await t.d(secili), son, "geç gelen ekran sonrakinin yerine geçti");
	}
	await t.d(`(() => { const b = [...document.querySelectorAll(".pb-rail button")]; for (const ad of ${JSON.stringify([...MENU, "Eğitimler"])}) b.find((x) => x.innerText.trim() === ad)?.click(); })()`);
	await t.bekle(`${secili} === "Eğitimler"`);
	await sleep(400);
	assert.equal(await t.d(secili), "Eğitimler");
	assert.ok(await t.d(`!!${panel}`));
	assert.deepEqual(t.hatalar, []);
	console.log("GEÇTİ  hızlı gezinme");
} catch (e) {
	await t.cek(join(ekran, "gezinme-hata.png")).catch(() => {});
	throw e;
} finally {
	await t.kapat();
}
