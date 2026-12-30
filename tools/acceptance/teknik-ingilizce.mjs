// Teknik İngilizce modülleri: soru, açıklama, modül geçişi, derse geçiş ve dar ekran (0137; görünmez Edge).
// Kullanım: node tools/acceptance/teknik-ingilizce.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const t = await taklitAc({ gorunum: { screen: "lessons" }, w: 1366, h: 768 });
const bolum = `document.querySelector('[aria-labelledby="pb-ileti-dersleri"]')`;
const metin = () => t.d(`${bolum}.innerText`);
const sec = (n) => t.d(`${bolum}.querySelectorAll('input[type="radio"]')[${n}].click()`);
try {
	await t.tikla(`[...document.querySelectorAll(".pb-egitim-bolumleri button")].find((b) => b.innerText === "Sözlük")`);
	await t.tikla(t.metin("Teknik İngilizce"));
	await t.bekle(bolum);
	assert.match(await metin(), /İleti 1 \/ 6/);
	assert.doesNotMatch(await metin(), /Türkçesi/, "çeviri yanıttan önce görünmez");
	await sec(0);
	await t.bekle(`/Bu değil\\. Doğrusu: Bildirimin sonuna noktalı virgül eklerim\\./.test(${bolum}.innerText)`);
	await sec(1);
	await t.bekle(`/Doğru\\. /.test(${bolum}.innerText) && /Türkçesi/.test(${bolum}.innerText)`);
	await t.d(`${bolum}.scrollIntoView()`);
	await t.cek(join(ekran, "ingilizce-yanit.png"));
	await t.tikla(t.metin("Sonraki ileti"));
	await t.bekle(`/İleti 2 \\/ 6/.test(${bolum}.innerText)`);
	assert.equal(await t.d(`${bolum}.querySelectorAll("input:checked").length`), 0);
	await t.d(`(() => { const s = ${bolum}.querySelector("select"); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, "1"); s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
	await t.bekle(`/NameError/.test(${bolum}.innerText)`);
	console.log("GEÇTİ  soru önce, çeviri sonra; ileti ve modül geçişi yanıtı temizler");
	for (const [w, h] of [[900, 640], [1920, 1080]]) {
		await t.boyut(w, h);
		assert.ok(await t.d(`document.documentElement.scrollWidth <= innerWidth`), `${w}x${h} yana taşıyor`);
	}
	await t.tikla(`[...${bolum}.querySelectorAll("button")].find((b) => b.innerText.startsWith("Ders: "))`);
	await t.bekle(`!${bolum} && /hata/i.test(document.querySelector("h1")?.innerText ?? "")`);
	console.log("GEÇTİ  ekran sığar; ilgili ders açılır");
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await t.cek(join(ekran, "ingilizce-hata.png")).catch(() => {});
	throw e;
} finally {
	await t.kapat().catch(() => {});
}
