// 0.8.0A arayüz sınaması (taklit arka uç): T-SQL dersleri, ilişki izleme, sorgu adımları, satır seçme ve yazma.
// Kullanım: node tools/acceptance/sql-dersleri.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";
import { PANEL_AC } from "./lab-cdp.mjs";

const ekran = resolve(process.argv[2]);
const ac = (lesson) => taklitAc({ gorunum: { screen: "lessons", ...(lesson ? { lesson } : {}) } });
const git = (t, secici) => t.d(`document.querySelector(${JSON.stringify(secici)}).scrollIntoView({ block: "start" })`);
const tasma = (t) => t.d(`(() => { const p = document.querySelector(".pb-lessons"); return p.scrollWidth - p.clientWidth; })()`);
const kart = `[...document.querySelectorAll(".pb-ex")][0]`;

async function katalog() {
	const t = await taklitAc({ gorunum: { screen: "lessons", egitim: "tsql", sekme: "dersler" } });
	try {
		await t.bekle(`document.querySelector('[data-egitim="tsql"] .pb-seviyeler')`);
		const s = await t.d(`(() => { const b = document.querySelector('[data-egitim="tsql"] .pb-seviyeler'); b.scrollIntoView(); return {
			ders: b.querySelectorAll(".pb-ders-satiri").length, plan: [...b.querySelectorAll(".pb-modul-sayi")].filter((x) => x.innerText.includes("Hazırlanıyor")).length }; })()`);
		assert.deepEqual(s, { ders: 65, plan: 0 });
		await t.cek(join(ekran, "sql-katalog.png"));
		assert.deepEqual(t.hatalar, []);
		return "katalog: 65 ders, planlanan modül yok";
	} finally { await t.kapat(); }
}

async function iliski() {
	const t = await ac("tsql.t00-yabanci-anahtar");
	try {
		await t.bekle(t.metin("Sonraki satır"));
		const durum = `document.querySelector(".pb-sql-iliski [role=status]").innerText`;
		assert.match(await t.d(durum), /BolumId = 1.*Bolum tablosunun 1\. satırındaki/);
		await t.tikla(t.metin("Sonraki satır"));
		assert.match(await t.d(durum), /2\. satırında BolumId = 2/);
		assert.equal(await t.d(`document.querySelectorAll(".pb-sql-iliski")[0].querySelectorAll("tr[data-vurgu]").length`), 2);
		assert.ok((await tasma(t)) <= 0, "sayfa yana taşmamalı");
		await git(t, ".pb-lesson-section");
		await t.cek(join(ekran, "sql-iliski.png"));
		assert.deepEqual(t.hatalar, []);
		return "ilişki: FK satırı ve gösterdiği satır birlikte vurgulanıyor";
	} finally { await t.kapat(); }
}

async function sahne() {
	const t = await ac("tsql.t02-where");
	try {
		await t.bekle(PANEL_AC);
		await t.bekle(t.metin("Sonuca git"));
		for (let i = 0; i < 3; i++) await t.tikla(t.metin("Sonraki adım"));
		const a = await t.d(`(() => { const s = document.querySelector("#pb-ornek-baslik").closest("section"); return {
			not: s.querySelector("[role=status]").innerText, etkin: s.querySelector("[aria-current]").innerText.trim(),
			durum: [...s.querySelectorAll("tr[data-durum]")].map((x) => x.dataset.durum) }; })()`);
		assert.match(a.not, /3\. satır: 64\.90 >= 48 → doğru\. Satır kalır/);
		assert.match(a.etkin, /^WHERE Fiyat >= 48/);
		assert.deepEqual(a.durum.slice(0, 4), ["elendi", "elendi", "inceleniyor", "bekliyor"]);
		await t.d(`document.querySelector("#pb-ornek-baslik").scrollIntoView()`);
		await t.cek(join(ekran, "sql-adimlar.png"));
		await t.tikla(t.metin("Sonuca git"));
		assert.match(await t.d(`document.querySelector("#pb-ornek-baslik").closest("section").innerText`), /Beklenen sonuç · 3 satır/);
		await t.d(`document.querySelector("#pb-ornek-baslik").scrollIntoView()`);
		await t.cek(join(ekran, "sql-sonuc.png"));
		assert.ok((await tasma(t)) <= 0, "sayfa yana taşmamalı");
		// Satır seçme alıştırması: önce boş, sonra yanlış, sonra doğru.
		const dugme = `[...${kart}.querySelectorAll("button")].find((b) => b.innerText === "Kontrol et")`;
		const sonuc = `${kart}.querySelector(".pb-ex-result").innerText`;
		await t.tikla(dugme);
		assert.match(await t.d(sonuc), /Dönecek satırları işaretle/);
		const satirSayisi = await t.d(`${kart}.querySelectorAll("tbody input").length`);
		assert.ok(satirSayisi >= 6);
		await t.tikla(`[...${kart}.querySelectorAll("label")].find((l) => l.innerText.includes("Hiçbir satır dönmez")).querySelector("input")`);
		await t.tikla(dugme);
		assert.match(await t.d(sonuc), /Henüz değil\. \d+ satır eksik/);
		await t.tikla(`[...${kart}.querySelectorAll("button")].find((b) => b.innerText === "Çözümü göster")`);
		const donen = await t.d(`[...${kart}.querySelectorAll(".pb-ex-solution p")].flatMap((p, i) => /Döner\\.$/.test(p.innerText) ? [i] : [])`);
		for (const i of donen) await t.tikla(`${kart}.querySelectorAll("tbody input")[${i}]`);
		await t.tikla(dugme);
		assert.match(await t.d(sonuc), /Doğru! Dönen satırları doğru seçtin/);
		await t.d(`${kart}.scrollIntoView()`);
		await t.cek(join(ekran, "sql-satir-secme.png"));
		assert.deepEqual(t.hatalar, []);
		return "WHERE: satır satır gerekçe, sonuç ve satır seçme alıştırması";
	} finally { await t.kapat(); }
}
const r = await Promise.allSettled([katalog(), iliski(), sahne()]);
for (const x of r) console.log(x.status === "fulfilled" ? `GEÇTİ  ${x.value}` : `KALDI  ${x.reason.stack}`);
process.exit(r.every((x) => x.status === "fulfilled") ? 0 : 1);
