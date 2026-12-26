// 0.9.4 hata rehberi (taklit arka uç): dört eğitimde açılış, yapıştırılan iletinin tek maddeyi bulması, olmayan iletide
// uydurma yanıt verilmemesi, ders bağlantısı ve 1024x640'ta taşma olmaması.
// Kullanım: node tools/acceptance/hata-rehberi.mjs <ekran>
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
const yaz = (t, s) => t.d(`(() => { const i = document.querySelector(".pb-hata-ara input"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, ${JSON.stringify(s)}); i.dispatchEvent(new Event("input", { bubbles: true })); })()`);
const t = await taklitAc({ gorunum: { screen: "start" }, w: 1024, h: 640 });
try {
	for (const [e, ileti, ad] of [
		["cpp", "main.cpp:3:19: error: expected ';' at end of declaration", "Noktalı virgül eksik"],
		["asm8086", "error: symbol `FFh' not defined", "Tanımsız ad"],
		["tsql", "Msg 8120, Level 16, State 1, Line 2", "Sütun GROUP BY'da yok"],
		["web", '"padding: 16" geçersiz: sayının birimi eksik. Örneğin 16px.', "Sayının birimi eksik"],
		["python", "NameError: name 'toplm' is not defined", "Bu ad tanımlı değil"],
		["git", "fatal: not a git repository (or any of the parent directories): .git", "Bu klasör Git deposu değil"],
	]) {
		await t.git({ screen: "lessons", egitim: e, bolum: "hatalar" });
		await t.bekle(t.q(".pb-hata-madde"));
		assert.ok((await t.d(`document.querySelectorAll(".pb-hata-madde").length`)) >= 15);
		await t.cek(join(ekran, `rehber-${e}.png`));
		await yaz(t, ileti);
		await t.bekle(t.q(".pb-hata-madde[open]"));
		assert.equal(await t.d(`document.querySelectorAll(".pb-hata-madde").length`), 1);
		assert.equal(await t.d(`${t.q(".pb-hata-madde strong")}.innerText`), ad);
		await t.cek(join(ekran, `rehber-bulundu-${e}.png`));
		await t.d(`document.querySelectorAll(".pb-hata-madde").forEach((x) => { x.open = true; })`);
		assert.ok((await t.d(`document.documentElement.scrollWidth - innerWidth`)) <= 0, "yatay taşma yok");
		await yaz(t, "zzz qqq");
		await t.bekle(`!document.querySelector(".pb-hata-madde") || null`);
		assert.match(await t.d(`${t.q('.pb-lesson-page [role="status"]')}.innerText`), /rehberde yok/);
		await yaz(t, "");
		await t.bekle(t.q(".pb-hata-madde"));
		await t.d(`document.querySelectorAll(".pb-hata-madde").forEach((x) => { x.open = true; })`);
		assert.ok((await t.d(`document.documentElement.scrollWidth - innerWidth`)) <= 0, `${e}: bütün maddeler sığar`);
	}
	await t.tikla(t.q(".pb-hata-madde .pb-metin-dugme"));
	await t.bekle(t.q("[data-bolum]"));
	assert.deepEqual(t.hatalar, []);
	console.log("hata rehberi: dört eğitim geçti");
} finally { await t.kapat(); }
