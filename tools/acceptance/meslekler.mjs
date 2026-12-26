// Meslek görevleri (0.9.6, taklit arka uç, görünmez Edge): yedi rol, görev açma, web projesine geçiş.
// Kullanım: node tools/acceptance/meslekler.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await taklitAc({ gorunum: { screen: "lessons" }, w: 1366, h: 768 });
const cek = (ad) => t.cek(join(ekran, `meslek-${ad}.png`));
const rol = (ad) => t.tikla(`[...document.querySelectorAll(".pb-meslek-roller button")].find((b) => b.innerText.startsWith(${JSON.stringify(ad)}))`);
const adlar = `[...document.querySelectorAll(".pb-meslek-isler h3")].map((h) => h.innerText).join("|")`;
try {
	await t.git({ screen: "lessons" });
	await t.tikla(t.metin("Meslek görevleri"));
	await t.bekle(`document.querySelectorAll(".pb-meslek-isler > li").length === 2`);
	assert.equal(await t.d(`document.querySelectorAll(".pb-meslek-roller button").length`), 9);
	await cek("01-cpp");
	for (const [ad, sayi] of [["SQL veri analisti", 2], ["Veritabanı geliştiricisi", 2], ["Frontend geliştiricisi", 4], ["JavaScript geliştiricisi", 2], ["Yazılım test uzmanı", 2], ["Gömülü sistem geliştiricisi", 3]]) {
		await rol(ad);
		await t.bekle(`document.querySelector(".pb-meslek h2").innerText === ${JSON.stringify(ad)} && document.querySelectorAll(".pb-meslek-isler > li").length === ${sayi}`);
	}
	assert.match(await t.d(adlar), /Yanlış sırada yanan trafik lambası/);
	await cek("02-gomulu");
	await t.tikla(`document.querySelector(".pb-meslek-isler li .pb-button")`);
	await t.bekle(`document.querySelector(".pb-is")?.innerText.includes("Yaman Sinyalizasyon")`);
	await cek("03-gorev");
	// Geri gelince seçilen rol durur.
	await t.d(`document.querySelector('[aria-label^="Geri"]').click()`);
	await t.bekle(`document.querySelector(".pb-meslek h2")?.innerText === "Gömülü sistem geliştiricisi"`);
	for (const [w, h] of [[800, 600], [1024, 640], [1920, 1080], [2560, 1600]]) {
		await t.boyut(w, h);
		await bekle(200);
		assert.ok(await t.d(`document.documentElement.scrollWidth <= innerWidth && document.querySelector(".pb-meslekler").scrollWidth <= document.querySelector(".pb-meslekler").clientWidth + 1`), `${w}x${h} yana taşıyor`);
		await cek(`04-${w}x${h}`);
	}
	await t.boyut(1366, 768);
	await rol("Frontend geliştiricisi");
	await t.bekle(`document.querySelectorAll(".pb-meslek-isler > li").length === 4`);
	await t.tikla(`document.querySelector(".pb-meslek-isler li .pb-button")`);
	await t.bekle(`document.querySelector("#pb-web-proje-baslik")?.innerText === "Telefonda bozulan duyuru sayfası"`);
	await cek("05-web");
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await cek("99-hata");
	throw e;
} finally {
	await t.kapat();
}
console.log("GEÇTİ: meslek görevleri");
