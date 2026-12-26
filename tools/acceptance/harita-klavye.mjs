// 0.9.7: öğrenme haritası yalnız klavyeyle kullanılır (taklit arka uç, gerçek tuş olayları).
// Kullanım: node tools/acceptance/harita-klavye.mjs
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const t = await taklitAc({ gorunum: { screen: "start" } });
const { q } = t;
const TUS = { ArrowRight: 39, ArrowLeft: 37, ArrowDown: 40, ArrowUp: 38, Enter: 13, Tab: 9 };
const bas = async (key, modifiers = 0) => {
	for (const type of ["rawKeyDown", ...(key === "Enter" ? ["char"] : []), "keyUp"])
		await t.gonder("Input.dispatchKeyEvent", { type, key, code: key, windowsVirtualKeyCode: TUS[key], modifiers, ...(type === "char" ? { text: "\r" } : {}) });
	await sleep(80);
};
const odak = () => t.d(`document.activeElement?.getAttribute("data-durak") ?? ""`);
const secili = () => t.d(`${q(".pb-metro-durak[aria-pressed=true]")}?.getAttribute("data-durak") ?? ""`);
try {
	// Ana sayfadaki "Haritanın tamamını aç" düğmesine Tab ile gidilir, Enter ile açılır.
	await t.bekle(q(".pb-metro"));
	const dugmede = `document.activeElement?.innerText?.trim() === "Haritanın tamamını aç"`;
	for (let i = 0; i < 20 && !(await t.d(dugmede)); i++) await bas("Tab");
	assert.ok(await t.d(dugmede), "Tab ile harita düğmesine ulaşılamadı");
	await bas("Enter");
	await t.bekle(`document.querySelectorAll(".pb-metro-durak").length > 40 && document.title`);
	await sleep(500);

	// Harita tek bir Tab durağıdır; duraklar arasında ok tuşlarıyla gezilir.
	assert.equal(await t.d(`document.querySelectorAll('.pb-metro-durak[tabindex="0"]').length`), 1);
	for (let i = 0; i < 40 && !(await odak()); i++) await bas("Tab");
	const ilk = await odak();
	assert.ok(ilk, "Tab ile haritadaki durağa ulaşılamadı");
	const gezilen = [ilk];
	for (let i = 0; i < 4; i++) {
		await bas("ArrowRight");
		gezilen.push(await odak());
	}
	assert.ok(new Set(gezilen).size >= 3, `Sağ ok ilerletmedi: ${gezilen.join(", ")}`);
	const son = gezilen.at(-1);
	assert.equal(await secili(), son, "Odaklanan durak seçilmedi");
	assert.ok(await t.d(`getComputedStyle(document.activeElement).outlineStyle !== "none" || !!document.activeElement.matches(":focus-visible")`), "Odak görünmüyor");
	await bas("ArrowLeft");
	assert.notEqual(await odak(), son, "Sol ok geri götürmedi");
	await bas("Enter");
	assert.equal(await secili(), await odak());

	// 0.9.8: durum süzgeci durakları soldurur ama kaldırmaz; komşu durağa panelden geçilir.
	const soluk = () => t.d(`document.querySelectorAll(".pb-metro-durak[data-soluk]").length`);
	const sec = (v) => t.d(`(() => { const e = document.querySelector(".pb-hs-suz select"); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, "${v}"); e.dispatchEvent(new Event("change", { bubbles: true })); })()`);
	assert.equal(await soluk(), 0);
	await sec("tamam");
	await sleep(100);
	assert.equal(await soluk(), await t.d(`document.querySelectorAll(".pb-hs-alan .pb-metro-durak").length`), "Bitmiş durak yokken hepsi solmalı");
	assert.ok(await t.d(`document.body.innerText.includes("Bu türden durak yok.")`));
	await sec("eksik");
	await sleep(100);
	assert.equal(await soluk(), 0);
	assert.match(await t.d(`${q(".pb-metro-durak title")}.textContent`), /ders tamam, kalan yaklaşık \d/);
	const onceki = await secili();
	await t.tikla(`[...document.querySelectorAll(".pb-hs-komsu button")].at(-1)`);
	await sleep(100);
	assert.notEqual(await secili(), onceki, "Komşu durağa geçilmedi");
	if (process.argv[2]) {
		mkdirSync(process.argv[2], { recursive: true });
		await t.cek(join(process.argv[2], "harita.png"));
	}

	// Alt+Sol tarayıcı gezinmesidir; harita onu yutmaz ve durak değiştirmez.
	await t.d(`document.querySelector(".pb-metro-durak[aria-pressed=true]").focus()`);
	const durak = await odak();
	await bas("ArrowLeft", 1);
	assert.ok([durak, ""].includes(await odak()));
	console.log(`GEÇTİ  harita klavyeyle gezildi: ${gezilen.join(" > ")}`);
	assert.deepEqual(t.hatalar, []);
} finally {
	await t.kapat();
}
