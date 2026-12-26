// Breadboard görünümü (0.9.8, taklit arka uç, görünmez Edge): görünüm değişince veri değişmez; kablo, taşıma,
// çevirme, geri al ve yinele çalışır; deliğin bağlı olduğu şerit gösterilir.
// Kullanım: node tools/acceptance/breadboard.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await taklitAc({ gorunum: { screen: "lessons" }, w: 1366, h: 900 });
const cek = (ad) => t.cek(join(ekran, `breadboard-${ad}.png`));
/** Kayıtlı devrelerin tamamı: görünümden bağımsız asıl veri. */
const kayit = `Object.entries(localStorage).filter(([k]) => k.includes("devre")).map(([, v]) => v).join("|")`;
const kabloSayisi = `document.querySelector(".pb-dv-kablo-ekle summary").innerText`;
const not = `document.querySelector(".pb-tb-not").innerText`;
const sec = (id) =>
	t.d(`(() => { const e = document.querySelector(".pb-dv-sol select"); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, "s:${id}"); e.dispatchEvent(new Event("change", { bubbles: true })); })()`);
/** Bacağın tahtadaki deliği üzerinde işaretçi olayı. Tahta koordinatı ekrana çevrilir. */
const olay = (tur, x, y, hedef = "svg") =>
	t.d(`(() => { const s = document.querySelector(".pb-tb-svg"); const p = new DOMPoint(${x}, ${y}).matrixTransform(s.getScreenCTM()); const h = ${hedef === "svg" ? "s" : `document.querySelector(${JSON.stringify(hedef)})`}; h.dispatchEvent(new PointerEvent("pointer${tur}", { bubbles: true, clientX: p.x, clientY: p.y, button: 0, pointerId: 1 })); })()`);
const X = (sutun) => 46 + (sutun - 1) * 20;
const Y = (satir) => 70 + "abcdefghij".indexOf(satir) * 20 + (satir > "e" ? 22 : 0);
const delik = async (ad) => {
	await olay("move", X(Number(ad.slice(1))), Y(ad[0]));
	await olay("down", X(Number(ad.slice(1))), Y(ad[0]));
	await bekle(60);
};
try {
	await t.git({ screen: "devrelab" });
	await t.bekle(`document.querySelector(".pb-dv-sema")`);
	const once = await t.d(kayit);
	await t.tikla(t.metin("Breadboard"));
	await t.bekle(`document.querySelector(".pb-tb-svg")`);
	await bekle(200);
	assert.equal(await t.d(kayit), once, "görünüm değişince kayıt değişti");
	await cek("01-ilk-devre");
	await t.tikla(t.metin("Şema"));
	await t.bekle(`!document.querySelector(".pb-tb-svg")`);
	assert.equal(await t.d(kayit), once);
	await t.tikla(t.metin("Breadboard"));
	await t.bekle(`document.querySelector(".pb-tb-svg")`);

	// Deliğin üzerine gelince aynı şerit gösterilir.
	await olay("move", X(20), Y("h"));
	await t.bekle(`/h20: f20–j20/.test(${not})`);
	assert.ok(await t.d(`document.querySelectorAll(".pb-tb-serit").length >= 1`));

	for (const [id, ad] of [["trafik", "02-trafik"], ["yedi-parca", "03-gosterge"], ["rgb-renk", "04-rgb"], ["iki-giris-el", "05-el"], ["park", "06-park"], ["transistor", "07-transistor"], ["gerilim-bolucu", "08-bolucu"]]) {
		await sec(id);
		await bekle(250);
		assert.ok(await t.d(`document.querySelector(".pb-tb-svg") && !/sığmayan/.test(document.querySelector(".pb-tb").innerText)`), id);
		await cek(ad);
	}

	// Kablo: iki delik seçilince eklenir, geri alınır, yinelenir.
	await sec("seri");
	await bekle(200);
	const ilk = await t.d(kabloSayisi);
	const bacak = (uc) => t.d(`document.querySelector('.pb-tb-svg [aria-label*="${uc.split(".")[0]},"]').getAttribute("aria-label").match(/\\b${uc.split(".")[1]} ([a-j]\\d+)/)[1]`);
	const bos = (ad) => (ad[0] < "f" ? "a" : "j") + ad.slice(1);
	const [d1, d2] = [await bacak("r1.a"), await bacak("r2.b")];
	await delik(bos(d1));
	await delik(bos(d2));
	assert.notEqual(await t.d(kabloSayisi), ilk, `${d1} ${d2}`);
	await t.tikla(t.metin("Geri al"));
	await t.bekle(`${kabloSayisi} === ${JSON.stringify(ilk)}`);
	await t.tikla(t.metin("Yinele"));
	await t.bekle(`${kabloSayisi} !== ${JSON.stringify(ilk)}`);
	await t.tikla(t.metin("Geri al"));

	// Taşıma: parça boş sütuna gider, bağlantı sayısı aynı kalır.
	const parca = `.pb-tb-svg [aria-label^="Direnç r1"]`;
	await olay("down", X(Number(d1.slice(1))), Y(d1[0]) - 14, parca);
	await olay("move", X(22), Y("h"));
	await olay("up", X(22), Y("h"));
	await bekle(100);
	assert.equal(await bacak("r1.a"), "h22");
	assert.equal(await t.d(kabloSayisi), ilk);
	await cek("09-tasindi");
	await t.tikla(t.metin("Devreyi çalıştır"));
	await bekle(200);
	await t.tikla(t.metin("Ölçü aleti"));
	await delik("j22");
	await delik(bos(await bacak("r2.b")));
	await t.bekle(`/arasında .* V var/.test(document.querySelector(".pb-dv-olcu").innerText)`);
	await cek("10-olcum");
	for (const [w, h] of [[800, 600], [1024, 640], [1920, 1080]]) {
		await t.boyut(w, h);
		await bekle(150);
		assert.ok(await t.d(`document.documentElement.scrollWidth <= innerWidth`), `${w}x${h} yana taşıyor`);
		await cek(`11-${w}x${h}`);
	}
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await cek("99-hata");
	throw e;
} finally {
	await t.kapat();
}
console.log("GEÇTİ: breadboard görünümü");
