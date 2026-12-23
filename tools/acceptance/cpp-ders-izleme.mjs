// 0.7.11C arayüz sınaması (taklit arka uç): adım izlemede satır, tur ve koşul; C++ ders sırası.
// Kullanım: node tools/acceptance/cpp-ders-izleme.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";
import { PANEL_AC } from "./lab-cdp.mjs";

const ekran = resolve(process.argv[2]);
const ac = (lesson) => taklitAc({ gorunum: { screen: "lessons", lesson } });
const bilgi = `document.querySelector(".pb-iz-bilgi")?.innerText.replace(/\\s+/g, " ")`;

async function dongu() {
	const t = await ac("cpp.c05-ic-ice-donguler");
	try {
		await t.bekle(PANEL_AC);
		await t.bekle(t.metin("Sonraki adım"));
		for (let i = 0; i < 12; i++) await t.tikla(t.metin("Sonraki adım"));
		assert.match(await t.d(bilgi), /Çalışan satır 8 Dış döngü turu 2 İç döngü turu 2/);
		await t.tikla(t.metin("Sonraki adım"));
		assert.match(await t.d(bilgi), /Döngü turu 2 Koşul sutun <= satir → 3 <= 2 → yanlış/);
		await t.d(`document.querySelector("#pb-ornek-baslik").scrollIntoView()`);
		await t.cek(join(ekran, "ders-izleme.png"));
		// Uzun kod satırı yandaki değişken tablosunun üstüne taşmamalı; satır numaraları hizalı kalmalı.
		const kod = await t.d(`(() => { const b = document.querySelector(".pb-demo .pb-code"); return {
			kayar: getComputedStyle(b).overflowX,
			solLar: [...new Set([...b.querySelectorAll("code")].map((c) => Math.round(c.getBoundingClientRect().left)))].length }; })()`);
		assert.deepEqual(kod, { kayar: "auto", solLar: 1 });
		const sira = await t.d(`[...document.querySelectorAll(".pb-lesson-page > h2, .pb-lesson-page > section > h2, .pb-lesson-page > details > summary")].map((e) => e.innerText)`);
		const yer = ["İzlenen örnek", "Ayrıntılar", "Gerçek hayatta", "Uygulamalar", "Sık yapılan hatalar"].map((x) => sira.findIndex((s) => s.startsWith(x)));
		assert.ok(yer.every((x, i) => x >= 0 && (!i || x > yer[i - 1])), sira.join(" | "));
		assert.deepEqual(t.hatalar, []);
		console.log("GEÇTİ  tur sayıları, koşulun değerli hâli ve ders sırası");
	} finally {
		await t.kapat();
	}
}

async function sirala() {
	const t = await ac("cpp.c22-siralama");
	try {
		await t.bekle(PANEL_AC);
		await t.bekle(t.metin("Sonraki adım"));
		for (let i = 0; i < 7; i++) await t.tikla(t.metin("Sonraki adım"));
		assert.match(await t.d(`document.querySelector(".pb-demo-regs").innerText.replace(/\\s+/g, " ")`), /a\[1\] 1 3 · değişti/);
		await t.d(`document.querySelector("#pb-ornek-baslik").scrollIntoView()`);
		await t.cek(join(ekran, "ders-siralama.png"));
		assert.deepEqual(t.hatalar, []);
		console.log("GEÇTİ  sıralama izlemesinde önceki ve yeni değer");
	} finally {
		await t.kapat();
	}
}
const r = await Promise.allSettled([dongu(), sirala()]);
for (const x of r) if (x.status === "rejected") console.log("KALDI ", x.reason);
process.exit(r.every((x) => x.status === "fulfilled") ? 0 : 1);
