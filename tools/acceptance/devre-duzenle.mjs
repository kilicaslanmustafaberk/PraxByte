// Devre laboratuvarı düzenleme araçları, osiloskop ekranı ve üç boyutlu robot el (0128; taklit arka uç, görünmez Edge).
// Kullanım: node tools/acceptance/devre-duzenle.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const ara = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await taklitAc({ gorunum: { screen: "devrelab" }, w: 1600, h: 1000 });
const cek = (ad) => t.cek(join(ekran, `devre-${ad}.png`));
/** Şema koordinatında gerçek işaretçi olayları; yalnız görünmez sayfaya gider. */
const isaretci = (tur, x, y, ek = {}) => t.d(`(() => { const s = document.querySelector(".pb-dv-sema"); const p = new DOMPoint(${x}, ${y}).matrixTransform(s.getScreenCTM()); const h = ${tur === "pointerdown" ? "document.elementFromPoint(p.x, p.y)" : "s"}; h.dispatchEvent(new PointerEvent("${tur}", { bubbles: true, clientX: p.x, clientY: p.y, pointerId: 1, ...${JSON.stringify(ek)} })); return h.getAttribute("class") ?? h.tagName; })()`);
const surukle = async (a, b) => { await isaretci("pointerdown", ...a); for (let i = 1; i <= 4; i++) { await isaretci("pointermove", a[0] + ((b[0] - a[0]) * i) / 4, a[1] + ((b[1] - a[1]) * i) / 4); await ara(30); } await isaretci("pointerup", ...b); await ara(60); };
const yerler = () => t.d(`[...document.querySelectorAll(".pb-dv-parca")].map((g) => g.getAttribute("transform").match(/-?[\\d.]+/g).map(Number))`);
const secili = `document.querySelectorAll(".pb-dv-parca[data-secili]").length`;
const kablolar = () => t.d(`[...document.querySelectorAll(".pb-dv-kablo-ekle li > span")].map((x) => x.textContent)`);
const sahne = (ad) => t.d(`(() => { const s = document.querySelector(".pb-dv-sol select"); const o = [...s.options].find((x) => x.text === ${JSON.stringify(ad)}); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, o.value); s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
try {
	await t.bekle(`document.querySelectorAll(".pb-dv-parca").length > 2`);
	const [ilk, bag] = [await yerler(), await kablolar()];
	// Boş yerden çekilen dikdörtgen bütün devreyi seçer.
	await surukle([5, 5], [775, 555]);
	await t.bekle(`${secili} === ${ilk.length}`);
	const [px, py] = ilk[1];
	await surukle([px + 20, py + 20], [px + 60, py + 60]);
	const sonra = await yerler();
	const [dx, dy] = [sonra[0][0] - ilk[0][0], sonra[0][1] - ilk[0][1]];
	assert.ok(dx || dy, "parçalar taşınmadı");
	for (const [i, y] of sonra.entries()) assert.deepEqual([y[0] - ilk[i][0], y[1] - ilk[i][1]], [dx, dy], "hepsi aynı kadar kayar");
	assert.deepEqual(await kablolar(), bag, "taşımak bağlantıyı değiştirmez");
	await t.tikla(t.metin("Geri al"));
	assert.deepEqual(await yerler(), ilk, "bütün sürükleme tek adımda geri alınır");
	console.log("GEÇTİ  seçim dikdörtgeni, birlikte taşıma ve tek adımda geri alma");

	await surukle([5, 5], [775, 555]);
	await t.tikla(t.metin("Çoğalt"));
	await t.bekle(`document.querySelectorAll(".pb-dv-parca").length === ${ilk.length * 2} && ${secili} === ${ilk.length}`);
	assert.equal((await kablolar()).length, bag.length * 2);
	await cek("cogalt");
	await t.tikla(t.metin("Seçilenleri kaldır"));
	await t.bekle(`document.querySelectorAll(".pb-dv-parca").length === ${ilk.length}`);
	assert.deepEqual(await kablolar(), bag);
	console.log("GEÇTİ  çoğaltma ve toplu kaldırma asıl devreyi bozmaz");

	// Kablo seçilir, güzergâhı klavyeyle ve sürükleyerek değişir, bağlantı aynı kalır.
	await t.d(`document.querySelector(".pb-dv-kablo-alan").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))`);
	await t.bekle(`document.querySelector(".pb-dv-tutamak")`);
	const yol = `document.querySelector(".pb-dv-kablo").getAttribute("d")`;
	const once = await t.d(yol);
	for (let i = 0; i < 4; i++) await t.d(`document.querySelector(".pb-dv-tutamak").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }))`);
	await t.bekle(`${yol} !== ${JSON.stringify(once)}`);
	await cek("guzergah");
	assert.deepEqual(await kablolar(), bag);
	await t.tikla(t.metin("Güzergâhı kendiliğinden çiz"));
	await t.bekle(`${yol} === ${JSON.stringify(once)}`);
	console.log("GEÇTİ  kablo güzergâhı değişir ve geri döner");

	// Kablo görünümü (0130): renk iki görünümde aynıdır, seçim uçları gösterir, geri alma tek adımdır.
	const stil = (s) => t.d(`[...document.querySelectorAll(${JSON.stringify(s)})].map((x) => x.style.stroke)`);
	const basla = await stil(".pb-dv-sema .pb-dv-kablo");
	const kutu = (n) => `document.querySelectorAll(".pb-dv-kablo-ekle li input[type=checkbox]")[${n}]`;
	const renk = (grup, ad) => t.d(`document.querySelectorAll(".pb-dv-renkler")[${grup}].querySelector('input[aria-label="${ad}"]').click()`);
	assert.ok(await t.d(`document.querySelectorAll(".pb-dv-renkler")[0].querySelectorAll("input[type=radio]").length`) >= 17, "en az 16 renk ve kendiliğinden");
	await t.bekle(`document.querySelector(".pb-dv-sema[data-kablo-secili] .pb-dv-uc-halka")`);
	assert.equal(await t.d(`document.querySelectorAll(".pb-dv-uc-halka").length`), 2, "iki uç da gösterilir");
	assert.ok(await t.d(`[...document.querySelectorAll(".pb-dv-hat:not([data-secili])")].every((x) => Number(getComputedStyle(x).opacity) < 0.5)`), "öteki kablolar soluklaşır");
	await t.d(`document.querySelector(".pb-dv-kablo-ekle").open = true`);
	await t.d(`${kutu(1)}.click()`);
	await t.bekle(`document.querySelectorAll(".pb-dv-hat[data-secili]").length === 2`);
	await renk(1, "pembe");
	await t.bekle(`[...document.querySelectorAll(".pb-dv-sema .pb-dv-kablo")].filter((x) => x.style.stroke === "rgb(245, 163, 199)").length === 2`);
	await cek("renk");
	assert.deepEqual(await kablolar(), bag, "renk bağlantıyı değiştirmez");
	const sema = await stil(".pb-dv-sema .pb-dv-kablo");
	await t.tikla(t.metin("Breadboard"));
	await t.bekle(`document.querySelector(".pb-tb-kablo .pb-dv-kablo")`);
	const tahta = await stil(".pb-tb-kablo .pb-dv-kablo");
	// Her şema kablosu tahtada aynı renkte bir kez vardır; artan yalnız besleme köprüsüdür.
	const artan = [...tahta];
	for (const r of sema) { const i = artan.indexOf(r); assert.notEqual(i, -1, `breadboard aynı rengi kullanır: ${r} yok, tahtada ${tahta}`); artan.splice(i, 1); }
	assert.ok(artan.every((r) => r === "rgb(229, 72, 77)" || r === "rgb(38, 41, 47)"), `köprüler besleme ve toprak rengindedir: ${artan}`);
	await cek("renk-tahta");
	await t.tikla(t.metin("Şema"));
	await t.tikla(t.metin("Geri al"));
	await t.bekle(`[...document.querySelectorAll(".pb-dv-sema .pb-dv-kablo")].every((x) => x.style.stroke !== "rgb(245, 163, 199)")`);
	assert.deepEqual(await stil(".pb-dv-sema .pb-dv-kablo"), basla);
	console.log("GEÇTİ  kablo rengi, uç vurgusu, toplu seçim ve geri alma");

	assert.deepEqual(t.hatalar, []);
	await sahne("Robot el: tutuş hareketleri");
	await t.bekle(`document.querySelector(".pb-el3b canvas")`);
	const resim = () => t.d(`document.querySelector(".pb-el3b canvas").toDataURL().length + document.querySelector(".pb-el3b canvas").toDataURL().slice(3000, 9000)`);
	const acik = await resim();
	await t.d(`document.querySelector(".pb-el3b").scrollIntoView({ block: "center" })`);
	await cek("el-acik");
	await t.tikla(t.metin("Kıskaç"));
	await ara(900);
	assert.notEqual(await resim(), acik);
	assert.match(await t.d(`document.querySelector(".pb-el3b-elle code").innerText`), /basparmak\.write\(100\); parmaklar\.write\(90\);/);
	await cek("el-kiskac");
	await t.tikla(t.metin("Yumruk"));
	await ara(900);
	await cek("el-yumruk");
	await t.tikla(t.metin("Yan"));
	await ara(200);
	await cek("el-yan");
	await t.tikla(t.metin("Osiloskop"));
	await t.bekle(`document.querySelector(".pb-dv-osilo")`);
	console.log("GEÇTİ  üç boyutlu el: duruşlar, kamera ve program karşılığı");
	for (const [w, h] of [[1024, 640], [1366, 768], [2560, 1600]]) {
		await t.boyut(w, h);
		await ara(200);
		assert.ok(await t.d(`document.documentElement.scrollWidth <= innerWidth`), `${w}x${h} yana taşıyor`);
	}
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	await t.kapat();
}
