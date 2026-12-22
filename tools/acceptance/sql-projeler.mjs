// 0.8.5 SQL bitirme projeleri (taklit arka uç): kayıt, aşamalı yardım, beklenen sonuç ve denemeler.
// Kullanım: node tools/acceptance/sql-projeler.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const kart = (n) => `document.querySelectorAll(".pb-sql-gorev")[${n}]`;
const dugme = (n, ad) => `[...${kart(n)}.querySelectorAll("button")].find((b) => b.innerText.includes(${JSON.stringify(ad)}))`;
const yaz = (t, n, metin) => t.d(`(() => { const e = ${kart(n)}.querySelector("textarea");
	Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(e, ${JSON.stringify(metin)});
	e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
const ac = (projectId, w, h) => taklitAc({ gorunum: { screen: "project", projectId, editor: "codemirror" }, w, h });

async function kolay() {
	const t = await ac("tsql.proje.ogrenci-raporlari", 1920, 1080);
	try {
		await t.bekle(kart(5));
		assert.match(await t.d(`document.querySelector(".pb-sql-proje").innerText`), /çalıştırmaz/);
		assert.equal(await t.d(`${kart(0)}.innerText.includes("Örnek çözüm")`), false, "çözüm başta görünmemeli");
		await yaz(t, 0, "SELECT OgrenciNo FROM Ogrenci;");
		await t.tikla(dugme(0, "Beklenen sonucu göster"));
		await t.tikla(`${kart(0)}.querySelector("input[type=checkbox]")`);
		await t.bekle(`${kart(0)}.innerText.includes("Kendin denetledin")`);
		// Sorgu değişince işaret kalkar.
		await yaz(t, 0, "SELECT OgrenciNo, Ad FROM Ogrenci;");
		await t.bekle(`!${kart(0)}.innerText.includes("Kendin denetledin")`);
		await t.cek(join(ekran, "1-kolay.png"));
		for (let i = 0; i < 3; i++) await t.tikla(dugme(0, "ipucunu aç"));
		assert.equal(await t.d(`${kart(0)}.innerText.includes("Örnek çözüm\\n")`), false);
		await t.tikla(dugme(0, "Örnek çözümü göster"));
		await t.tikla(dugme(0, "Diğer yazımları"));
		assert.match(await t.d(`${kart(0)}.innerText`), /Sık yapılan hata/);
		await t.cek(join(ekran, "2-cozum.png"));
		// Kayıt yazılır, sayfa yenilenince sorgu ve yardım aynı kalır.
		await t.bekle(`document.querySelector(".pb-statusbar").innerText.includes("Kaydedildi")`);
		assert.deepEqual(t.hatalar, []);
		return "kolay: yazma, denetim işareti, aşamalı yardım, kayıt";
	} finally { await t.kapat(); }
}
async function diger(id, n, w, h, desen, ad) {
	const t = await ac(id, w, h);
	try {
		await t.bekle(kart(n));
		await t.tikla(dugme(n, "Beklenen sonucu göster"));
		assert.match(await t.d(`${kart(n)}.innerText`), desen);
		await t.d(`${kart(n)}.scrollIntoView()`);
		await t.cek(join(ekran, `${ad}.png`));
		assert.equal(await t.d(`(() => { const p = document.querySelector(".pb-sql-proje"); return p.scrollWidth - p.clientWidth; })()`), 0);
		assert.deepEqual(t.hatalar, []);
		return `${ad} ${w}x${h}`;
	} finally { await t.kapat(); }
}
const r = await Promise.allSettled([
	kolay(),
	diger("tsql.proje.satis-ve-stok", 6, 2560, 1600, /107[\s\S]*eklendi[\s\S]*Stok yetersiz[\s\S]*Hiçbir tablo değişmez/, "3-orta"),
	diger("tsql.proje.personel-yonetimi", 5, 1920, 1080, /59400\.00[\s\S]*50001 · Departman bulunamadı/, "4-zor"),
]);
for (const x of r) console.log(x.status === "fulfilled" ? `GEÇTİ  ${x.value}` : `KALDI  ${x.reason.stack}`);
process.exit(r.every((x) => x.status === "fulfilled") ? 0 : 1);
