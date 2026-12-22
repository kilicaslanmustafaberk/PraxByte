// 0.8.4 görsel SQL ortamı (taklit arka uç): veritabanı seçimi, adımlar, eleme nedeni, şema ve yerleşim.
// Kullanım: node tools/acceptance/sql-gorsel.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const sec = (t, n, deger) => t.d(`(() => { const s = document.querySelectorAll(".pb-sg select")[${n}];
	Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, ${JSON.stringify(deger)});
	s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
const durum = `document.querySelector(".pb-sg-orta [role=status]").innerText`;
const tasma = (t) => t.d(`(() => { const p = document.querySelector(".pb-sg"); return [p.scrollWidth - p.clientWidth, p.scrollHeight - p.clientHeight]; })()`);

async function adimlar(w, h) {
	const t = await taklitAc({ gorunum: { screen: "sqllab" }, w, h });
	try {
		await t.bekle(t.metin("Sonraki adım"));
		assert.deepEqual(await t.d(`[...document.querySelectorAll(".pb-sg-asama button")].map((b) => b.innerText)`),
			["FROM", "WHERE", "GROUP BY", "Özetleme", "HAVING", "SELECT", "ORDER BY"]);
		await t.cek(join(ekran, `1-from-${w}.png`));
		await t.tikla(`[...document.querySelectorAll(".pb-sg-asama button")][1]`);
		for (let i = 0; i < 3; i++) await t.tikla(t.metin("Sonraki adım"));
		assert.match(await t.d(durum), /WHERE · adım 5/);
		assert.match(await t.d(`document.querySelector(".pb-sg-sag tr[data-durum=elendi]").innerText`), /yanlış[\s\S]*elendi/);
		assert.match(await t.d(`document.querySelector(".pb-sg-orta [aria-current=step]").innerText`), /WHERE/);
		await t.cek(join(ekran, `2-where-${w}.png`));
		await t.tikla(t.metin("Özetleme"));
		assert.ok(await t.d(`document.querySelectorAll(".pb-sg-sag tr[data-grup]").length`) >= 5);
		await t.cek(join(ekran, `3-grup-${w}.png`));
		await t.tikla(t.metin("Sonuca git"));
		assert.match(await t.d(`document.querySelector(".pb-sg-sag").innerText`), /Beklenen sonuç/);
		await t.tikla(t.metin("Baştan"));
		assert.match(await t.d(durum), /FROM · adım 1/);
		assert.deepEqual(await tasma(t), [0, 0], "ekran taşmamalı");
		await t.tikla(t.metin("İlişki şeması"));
		await t.d(`document.querySelectorAll(".pb-sg-kutu")[1].dispatchEvent(new MouseEvent("click", { bubbles: true }))`);
		assert.ok(await t.d(`document.querySelectorAll(".pb-sg-cizgi[data-secili]").length`) > 0, "seçilen tablonun ilişkileri vurgulanmalı");
		await t.cek(join(ekran, `4-sema-${w}.png`));
		assert.deepEqual(t.hatalar, []);
		return `adımlar ${w}x${h}`;
	} finally { await t.kapat(); }
}

async function gezinti() {
	const t = await taklitAc({ gorunum: { screen: "start" } });
	try {
		await t.bekle(t.q('.pb-home [data-lab="sql"]'));
		await t.tikla(t.q('.pb-home [data-lab="sql"]'));
		await t.bekle(t.metin("Sonraki adım"));
		for (const [vt, tablo] of [["market", 7], ["kutuphane", 3], ["personel", 5]]) {
			await sec(t, 0, vt);
			assert.equal(await t.d(`document.querySelectorAll(".pb-sg-sol details").length`), tablo);
			await t.tikla(t.metin("İlişki şeması"));
			assert.equal(await t.d(`document.querySelectorAll(".pb-sg-kutu").length`), tablo);
			await t.cek(join(ekran, `5-sema-${vt}.png`));
		}
		await sec(t, 0, "market");
		await sec(t, 1, "satir-cogalmasi");
		for (let i = 0; i < 2; i++) await t.tikla(t.metin("Sonraki adım"));
		assert.match(await t.d(durum), /birden çok kez yazılır/);
		await t.cek(join(ekran, "6-join.png"));
		await sec(t, 1, "guvenli-guncelleme");
		await t.tikla(t.metin("Sonuca git"));
		assert.match(await t.d(`document.querySelector(".pb-sg-sag").innerText`), /değişti/);
		await t.cek(join(ekran, "7-update.png"));
		// Kenar çubuğundan tablo verisi, ardından ders ve geri dönüş
		await t.tikla(`document.querySelectorAll(".pb-sg-sol summary")[1]`);
		await t.tikla(t.metin("Urun verisini göster"));
		assert.match(await t.d(`document.querySelector(".pb-sg-sag").innerText`), /decimal\(10,2\)/);
		await t.cek(join(ekran, "8-veri.png"));
		await t.tikla(t.metin("Bu konunun dersini aç"));
		await t.bekle(`document.querySelector(".pb-lesson-page h1")?.innerText.includes("UPDATE")`);
		assert.deepEqual(t.hatalar, []);
		return "gezinti: ana sayfa, dört veritabanı, JOIN, UPDATE, tablo verisi ve ders bağlantısı";
	} finally { await t.kapat(); }
}
const r = await Promise.allSettled([adimlar(1920, 1080), adimlar(2560, 1600), gezinti()]);
for (const x of r) console.log(x.status === "fulfilled" ? `GEÇTİ  ${x.value}` : `KALDI  ${x.reason.stack}`);
process.exit(r.every((x) => x.status === "fulfilled") ? 0 : 1);
