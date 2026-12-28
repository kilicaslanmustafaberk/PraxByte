// Kayıt sürerken menüden yapılan son geçerli seçim uygulanır (0132; taklit arka uç, görünmez Edge).
// Assembly, C++, kod editörü ve not defterinde: yavaş kayıt, art arda basış, başarısız kayıt, geri ve yavaş açılan ekran.
// Kullanım: node tools/acceptance/menu-secimi.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const dugme = (ad) => `[...document.querySelectorAll(".pb-rail button")].find((x) => x.innerText.trim() === ${JSON.stringify(ad)})`;
const secili = `document.querySelector('.pb-rail [aria-current="page"]')?.innerText.trim()`;
const kayitli = `Object.values(JSON.parse(sessionStorage.getItem("taklit")).taslaklar).map((x) => x.code).join("\\n")`;
const yol = `JSON.parse(sessionStorage.getItem("praxbyte.gezinme") ?? "{}").girdiler?.map((g) => g.view.screen)`;
/** Menüye aynı anda, sayfa yenilenmeden basar. */
const bas = (t, ...adlar) => t.d(`(() => { ${adlar.map((a) => `${dugme(a)}.click();`).join(" ")} })()`);

const EKRANLAR = [
	{
		ad: "Assembly", gorunum: { screen: "lab", editor: "codemirror" }, editor: ".cm-content",
		hazirla: async (t) => {
			await t.bekle(t.q(".cm-content"));
			await t.d(`(() => { const d = JSON.parse(sessionStorage.getItem("taklit")); d.taslaklar["lab-deneme"] = { id: "lab-deneme", code: "nop\\n", context: { language: "asm8086", step: 0, view: { anchor: { line: 1, column: 1 }, head: { line: 1, column: 1 }, scrollTop: 0 } } }; sessionStorage.setItem("taklit", JSON.stringify(d)); })()`);
			await t.git();
			await t.tikla(`[...document.querySelectorAll(".lab-oge")].find((b) => b.innerText.includes("deneme"))`);
			await t.bekle(`/nop/.test(document.querySelector(".cm-content")?.innerText ?? "")`);
		},
		uyari: /laboratuvardan çıkılmadı/,
	},
	{
		ad: "C++", gorunum: { screen: "cpplab", editor: "codemirror" }, editor: ".cm-content", dosyalar: { deneme: "int main() { return 0; }\n" },
		hazirla: async (t) => {
			await t.tikla(`[...document.querySelectorAll("button")].find((b) => /^deneme(\\.cpp)?\\b/.test(b.innerText.trim()))`);
			await t.bekle(`/return 0/.test(document.querySelector(".cm-content")?.innerText ?? "")`);
		},
		uyari: /Kayıt başarısız|kaydedilemedi/i,
	},
	{
		ad: "Kod editörü", gorunum: { screen: "editor", editor: "codemirror" }, editor: ".cm-content",
		hazirla: (t) => t.bekle(`document.querySelector(".cm-content")?.innerText.trim()`),
		uyari: /kaydedilemedi/i,
	},
];

async function senaryo(e) {
	const t = await taklitAc({ gorunum: e.gorunum, dosyalar: e.dosyalar, w: 1366, h: 768 });
	const yaz = async (metin) => {
		await t.d(`document.querySelector(${JSON.stringify(e.editor)}).focus()`);
		await t.gonder("Input.insertText", { text: metin });
		await sleep(60);
	};
	const taklit = (s) => t.d(`(Object.assign(window.__taklit, ${JSON.stringify(s)}), true)`);
	const don = async () => { await t.git(e.gorunum); await e.hazirla(t); };
	try {
		await e.hazirla(t);
		// 1. Kayıt sürerken basılan üç menüden sonuncusu açılır; yazılan metin kaybolmaz.
		await yaz(" ; ilkMetin ");
		await taklit({ yavasKayit: 600 });
		await bas(t, "Eğitimler");
		await sleep(100);
		await bas(t, "Harita", "Not defterim");
		await sleep(150);
		assert.equal(await t.d(secili).then((x) => x !== "Not defterim"), true, "kayıt bitmeden ekran değişmemeli");
		await t.bekle(`${secili} === "Not defterim"`);
		await sleep(700);
		assert.equal(await t.d(secili), "Not defterim", `${e.ad}: geç biten iş başka ekran açtı`);
		assert.match(await t.d(kayitli), /ilkMetin/, `${e.ad}: metin kayboldu`);
		// Vazgeçilen ekranlar geçmişe girmez: Geri, editörlü ekrana döner.
		assert.deepEqual((await t.d(yol)).slice(-2), [e.gorunum.screen, "notes"]);

		// 2. Kayıt başarısızsa ekranda kalınır, metin durur ve nedeni yazılır; kayıt düzelince çıkılır.
		await don();
		await yaz(" ; ikinciMetin ");
		await taklit({ yavasKayit: 200, kayitHatasi: true });
		await bas(t, "Eğitimler", "Harita");
		await t.bekle(`${e.uyari}.test(document.body.innerText)`);
		await sleep(400);
		assert.match(await t.d(`document.querySelector(${JSON.stringify(e.editor)}).innerText`), /ikinciMetin/);
		await t.cek(join(ekran, `kayit-hatasi-${e.gorunum.screen}.png`));
		await taklit({ yavasKayit: 0, kayitHatasi: false });
		await t.d(`[...document.querySelectorAll("[role=dialog] button, dialog button")].find((b) => /Vazgeç|dön/i.test(b.innerText))?.click()`);
		await sleep(100);
		await bas(t, "Laboratuvarlar");
		await t.bekle(`${secili} === "Laboratuvarlar" && ${secili} && !document.querySelector(".cm-content")`);
		assert.match(await t.d(kayitli), /ikinciMetin/);

		// 3. Kayıt sürerken Geri, ardından menü: son istek menüdür. Tersi: son istek Geri'dir.
		await don();
		await yaz(" ; ucuncuMetin ");
		await taklit({ yavasKayit: 400 });
		await t.d(`(window.dispatchEvent(new KeyboardEvent("keydown", { key: "BrowserBack" })), true)`);
		await sleep(50);
		await bas(t, "Harita");
		await t.bekle(`${secili} === "Harita"`);
		await sleep(500);
		assert.equal(await t.d(secili), "Harita");
		assert.match(await t.d(kayitli), /ucuncuMetin/);
		assert.deepEqual(t.hatalar.filter((x) => !/taklit|Kayıt başarısız/.test(x)), []);
		return `${e.ad}: son seçim, başarısız kayıt, geri + menü`;
	} catch (h) {
		await t.cek(join(ekran, `hata-${e.gorunum.screen}.png`)).catch(() => {});
		throw Error(`${e.ad}: ${h.message}`, { cause: h });
	} finally { await t.kapat(); }
}

/** Not defterinde kayıt yavaşken iki menü ve ardından açılan ekranın geç gelmesi. */
async function notlar() {
	const t = await taklitAc({ gorunum: { screen: "notes" }, w: 1366, h: 768 });
	try {
		await t.tikla(t.metin("Yeni not"));
		await t.bekle(t.q("textarea"));
		await t.d(`document.querySelector("textarea").focus()`);
		await t.gonder("Input.insertText", { text: "sakla beni" });
		await t.d("(window.__taklit.notGecikmesi = 500, true)");
		await bas(t, "Eğitimler");
		await sleep(50);
		await bas(t, "Harita", "Laboratuvarlar");
		await t.bekle(`${secili} === "Laboratuvarlar"`);
		await sleep(600);
		assert.equal(await t.d(secili), "Laboratuvarlar");
		assert.match(await t.d(`JSON.stringify(JSON.parse(sessionStorage.getItem("taklit")).notlar)`), /sakla beni/);
		assert.deepEqual(t.hatalar, []);
		return "Not defteri: son seçim";
	} finally { await t.kapat(); }
}

const l = await Promise.allSettled([...EKRANLAR.map(senaryo), notlar()]);
for (const x of l) console.log(x.status === "fulfilled" ? `GEÇTİ  ${x.value}` : `KALDI  ${x.reason.stack}`);
process.exit(l.some((x) => x.status === "rejected") ? 1 : 0);
