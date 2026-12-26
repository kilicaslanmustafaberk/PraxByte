// HTML ve CSS görsel denetimleri: değer değişince tarayıcının çizdiği sonuç değişir (0.9.8).
// Taklit arka uç, görünmez Edge. Kullanım: node tools/acceptance/web-gorsel.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await taklitAc({ gorunum: { screen: "lessons", lesson: "web.w04-kutu-modeli" }, w: 1366, h: 900 });
const G = `document.querySelector(".pb-web-gorsel")`;
/** Etiketi verilen denetime değer yazar. */
const ayar = async (etiket, v) => {
	await t.d(`(() => { const l = [...${G}.querySelectorAll("label")].find((x) => x.innerText.startsWith(${JSON.stringify(etiket)})); const e = l.control; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(String(v))}); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); })()`);
	await bekle(60);
};
/** Önizlemedeki öğe için tarayıcıda hesaplanan değer. */
const sayfa = (ifade) => t.d(`((d) => ${ifade})(${G}.querySelector("iframe").contentDocument)`);
const ac = async (ders) => {
	await t.git({ screen: "lessons", lesson: ders });
	await t.bekle(`${G} && ${G}.querySelector("iframe")?.contentDocument?.body?.children.length`);
	await t.d(`${G}.scrollIntoView()`);
	await bekle(120);
};
const cek = (ad) => t.cek(join(ekran, `web-gorsel-${ad}.png`));
try {
	await ac("web.w04-kutu-modeli");
	const en = () => sayfa(`d.querySelector(".kutu").getBoundingClientRect().width`);
	assert.equal(await en(), 160 + 32 + 8);
	await ayar("padding", 30);
	assert.equal(await en(), 160 + 60 + 8);
	assert.ok((await t.d(`${G}.innerText`)).includes("= 228 px"));
	await ayar("box-sizing", "border-box");
	assert.equal(await en(), 160);
	assert.ok((await t.d(`${G}.innerText`)).includes("= 160 px"));
	await cek("1-kutu");

	await ac("web.w05-flexbox");
	await ayar("flex-direction", "column");
	await ayar("align-items", "center");
	assert.ok(await sayfa(`(() => { const [a, b] = [...d.querySelectorAll(".oge")].map((e) => e.getBoundingClientRect()); return b.top > a.top && a.left > 20; })()`));
	await cek("2-flex");

	await ac("web.w23-flex-paylasim");
	assert.equal(await sayfa(`Math.round(d.querySelector(".b").getBoundingClientRect().width - d.querySelector(".a").getBoundingClientRect().width) > 0`), true);

	await ac("web.w05-grid");
	await ayar("1fr sütun sayısı", 3);
	assert.equal(await sayfa(`getComputedStyle(d.querySelector(".kap")).gridTemplateColumns.split(" ").length`), 4);

	await ac("web.w05-konumlandirma");
	const yan = () => sayfa(`d.querySelector(".yan").getBoundingClientRect().top`);
	const once = await yan();
	await ayar("position", "absolute");
	assert.ok((await yan()) < once, "absolute öğe akıştan çıkmalı");
	await cek("3-konum");

	await ac("web.w23-katmanlar");
	const ust = () => sayfa(`d.elementFromPoint(100, 75).className`);
	assert.equal(await ust(), "b");
	await ayar("A: z-index", 5);
	assert.equal(await ust(), "a");
	await ayar("A: position", "static");
	assert.equal(await ust(), "b", "static öğede z-index etkisizdir");

	await ac("web.w06-duyarli-tasarim");
	const sutun = () => sayfa(`getComputedStyle(d.querySelector("main")).gridTemplateColumns.split(" ").length`);
	assert.equal(await sutun(), 1);
	await ayar("Sayfa genişliği", 500);
	await bekle(150);
	assert.equal(await sutun(), 3);
	await cek("4-duyarli");

	await ac("web.w03-css-kurali");
	await t.tikla(`[...${G}.querySelectorAll("button")].find((b) => b.innerText === ".onemli")`);
	assert.ok((await t.d(`${G}.innerText`)).includes("2 öğe bulundu"));
	assert.equal(await sayfa(`[...d.querySelectorAll("*")].filter((e) => getComputedStyle(e).outlineStyle === "solid").length`), 2);
	await cek("5-secici");
	await ayar("Seçici", "p >>");
	assert.ok((await t.d(`${G}.innerText`)).includes("Bu seçici okunamadı."));

	// Kural yarışı: ekranda yazan kazanan, bütün açık-kapalı birleşimlerde tarayıcının seçtiği renktir.
	await ac("web.w20-ozgulluk-hesabi");
	const renk = { kırmızı: "rgb(179, 38, 30)", yeşil: "rgb(27, 110, 60)", kahverengi: "rgb(122, 74, 0)", mor: "rgb(106, 27, 154)", mavi: "rgb(11, 87, 208)" };
	await cek("6-ozgulluk");
	let onceki = 31;
	for (let k = 30; k >= 0; k--) {
		for (let i = 0; i < 5; i++) if (((onceki ^ k) >> i) & 1) await t.d(`${G}.querySelectorAll("input[type=checkbox]")[${i}].click()`);
		onceki = k;
		await bekle(20);
		const yazan = /Kazandı: (\S+)/.exec(await t.d(`${G}.innerText`))?.[1];
		assert.equal(await sayfa(`getComputedStyle(d.querySelector("p")).color`), yazan ? renk[yazan] : "rgb(0, 0, 0)", `birleşim ${k}: ${yazan}`);
	}
	await ac("web.w03-oncelik-ve-kalitim");
	await ayar("p: color", "#6a1b9a");
	assert.equal(await sayfa(`getComputedStyle(d.querySelector("p")).color`), renk.mor);
	assert.equal(await sayfa(`getComputedStyle(d.querySelector("p")).borderTopWidth`), "0px");
	await ac("web.w00-html-nedir");
	await cek("7-agac");
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await cek("99-hata");
	throw e;
} finally {
	await t.kapat();
}
console.log("GEÇTİ: web görsel denetimleri");
