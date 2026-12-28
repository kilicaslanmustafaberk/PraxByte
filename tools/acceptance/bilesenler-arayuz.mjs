// Ayarlar → Bileşenler (0134; taklit arka uç, görünmez Edge). Bileşen indirilmez, kurulmaz.
// Kullanım: node tools/acceptance/bilesenler-arayuz.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const hata = (tur) => ({ tur, mesaj: "deneme" });
const satir = (id) => `document.querySelector('[data-bilesen="${id}"]')`;
for (const [w, h, yok] of [[1366, 768, true], [800, 600, false]]) {
	const t = await taklitAc({ gorunum: { screen: "lessons" }, w, h, izin: true, ...(yok ? { paketHatasi: hata("paketYok"), ogrenciHatasi: hata("wasiYok") } : {}) });
	try {
		await t.tikla(`document.querySelector('.pb-rail-ikincil[aria-label="Ayarlar"], .pb-rail-item[aria-label="Ayarlar"]')`);
		await t.tikla(`document.getElementById("pb-set-tab-bilesenler")`);
		await t.bekle(satir("wasi"));
		await t.cek(join(ekran, `bilesenler-${w}.png`));
		for (const id of ["wasi", "llvm"]) assert.equal(await t.d(`${satir(id)}.dataset.durum`), yok ? "eksik" : "kurulu", id);
		assert.equal(await t.d(`document.querySelectorAll('[data-durum="yerlesik"]').length`), 4);
		// Yapılamayan işlem için düğme yoktur: kurulamayan paketlerin satırında düğme bulunmaz.
		assert.equal(await t.d(`${satir("wasi")}.querySelectorAll("button").length + ${satir("sqlserver")}.querySelectorAll("button").length`), 0);
		assert.ok(await t.d(`(() => { const p = document.querySelector(".pb-bilesenler"); return p.scrollWidth <= p.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth; })()`), "yatay taşma");
		await t.d(`document.querySelector('.pb-bilesenler [data-bilesen="nasm"]').scrollIntoView()`);
		await t.cek(join(ekran, `bilesenler-${w}-son.png`));
		await t.tikla(`[...document.querySelectorAll(".pb-bilesenler button")].at(-1)`);
		await t.bekle(satir("wasi"));
		await t.tikla(`${satir("yapayzeka")}.querySelector("button")`);
		await t.bekle(`document.getElementById("pb-set-tab-yapayzeka").getAttribute("aria-selected") === "true"`);
		console.log(`GEÇTİ  ${w}×${h}: ${yok ? "paketler eksik" : "paketler kurulu"}`);
	} finally {
		await t.kapat();
	}
}
