// Bellek anlatımları: ders içinde oklar, değişen yerler, ileri-geri, oynatma, klavye ve dar ekran (0.9.8).
// Taklit arka uç, görünmez Edge. Kullanım: node tools/acceptance/bellek.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await taklitAc({ gorunum: { screen: "lessons", lesson: "python.p05-ic-ice-veri" }, w: 1366, h: 900 });
const F = (n) => `document.querySelectorAll(".pb-bellek-anlatim")[${n}]`;
const dugme = (n, ad) => `[...(${F(n)}?.querySelectorAll("button") ?? [])].find((b) => b.innerText.trim() === "${ad}")`;
const ileri = async (n, kez) => {
	for (let i = 0; i < kez; i++) await t.tikla(dugme(n, "İleri"));
};
const oklar = (n) => t.d(`[...${F(n)}.querySelectorAll("[data-ok]")].map((x) => x.dataset.ok)`);
try {
	await t.bekle(F(1));
	// a = [1, 2]; b = a → iki ad aynı kutuya bağlanır, kopya ayrı kutudur.
	await ileri(0, 2);
	const iki = await oklar(0);
	assert.equal(iki.length, 2);
	assert.equal(iki[0], iki[1], "a ile b aynı listeyi göstermeli");
	assert.equal(await t.d(`${F(0)}.querySelectorAll(".pb-bellek-oklar > path").length`), 2);
	assert.equal(await t.d(`${F(0)}.querySelectorAll(".pb-bellek-kutu").length`), 1);
	await ileri(0, 3);
	assert.equal(new Set(await oklar(0)).size, 2, "copy ayrı liste kurmalı");
	await t.d(`${F(0)}.scrollIntoView()`);
	await bekle(150);
	await t.cek(join(ekran, "bellek-1-python.png"));
	await ileri(1, 3);
	await t.d(`${F(1)}.scrollIntoView()`);
	await bekle(150);
	await t.cek(join(ekran, "bellek-2-sig-kopya.png"));
	await t.tikla(dugme(1, "Baştan"));
	assert.ok((await t.d(`${F(1)}.innerText`)).includes("Adım 1 / 7"));
	await t.tikla(dugme(1, "Oynat"));
	await t.bekle(`${F(1)}.innerText.includes("Adım 2 / 7")`);
	await t.tikla(dugme(1, "Beklet"));

	for (const [ders, adim, ad, sart] of [
		["c.k08-bagli-liste", 14, "bellek-3-bagli-liste", `${F(0)}.querySelectorAll(".pb-bellek-kutu").length >= 2`],
		["c.k06-isaretci-parametre", 6, "bellek-4-adresle", `${F(0)}.querySelectorAll(".pb-bellek-cerceve").length === 2`],
		["c.k05-metinler", 2, "bellek-5-metin", `${F(0)}.querySelectorAll("[data-yatay] li").length === 8`],
		["c.k08-malloc-ve-free", 8, "bellek-6-free", `!!${F(0)}.querySelector("[data-bos]")`],
	]) {
		await t.git({ screen: "lessons", lesson: ders });
		await t.bekle(F(0));
		await ileri(0, adim);
		assert.ok(await t.d(sart), `${ders}: beklenen görünüm yok`);
		await t.d(`${F(0)}.scrollIntoView()`);
		await bekle(150);
		await t.cek(join(ekran, `${ad}.png`));
	}
	// 1366 piksel ve %150 ölçekte de taşma olmaz.
	await t.boyut(911, 620, 1.5);
	await bekle(250);
	assert.ok(await t.d(`${F(0)}.scrollWidth <= ${F(0)}.clientWidth + 1`), "anlatım kutusundan taşıyor");
	await t.d(`${F(0)}.scrollIntoView()`);
	await t.cek(join(ekran, "bellek-7-dar.png"));
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await t.cek(join(ekran, "bellek-99-hata.png"));
	throw e;
} finally {
	await t.kapat();
}
console.log("GEÇTİ: bellek anlatımları");
