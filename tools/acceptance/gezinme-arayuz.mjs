// 0.8.12 geri/ileri gezinme kabulü (taklit arka uç): düğmeler, mouse yan tuşları ve Alt+ok.
// Kullanım: node tools/acceptance/gezinme-arayuz.mjs
// Yan tuşlar tarayıcıya gönderilen gerçek giriş olaylarıdır; fiziksel mouse ayrıca denenmelidir.
import assert from "node:assert/strict";
import { taklitAc } from "./cpp-taklit.mjs";

const t = await taklitAc({ gorunum: { screen: "start" } });
const bekletme = (ms) => new Promise((r) => setTimeout(r, ms));
const yan = async (button) => {
	for (const type of ["mousePressed", "mouseReleased"])
		await t.gonder("Input.dispatchMouseEvent", { type, x: 900, y: 500, button, clickCount: 1 });
};
const altOk = async (key, ek = {}) => {
	const kod = key === "ArrowLeft" ? 37 : 39;
	for (const type of ["rawKeyDown", "keyUp"])
		await t.gonder("Input.dispatchKeyEvent", { type, key, code: key, windowsVirtualKeyCode: kod, modifiers: 1, ...ek });
};
const iz = () => t.d(`document.querySelector(".pb-trail").innerText.replace(/\\s+/g, " ")`);
const izBekle = (m) => t.bekle(`document.querySelector(".pb-trail")?.innerText.replace(/\\s+/g, " ").includes(${JSON.stringify(m)})`);
const gecmis = () => t.d(`(() => { const g = JSON.parse(sessionStorage.getItem("praxbyte.gezinme")); return [g.konum, g.girdiler.length]; })()`);
const kay = `document.querySelector(".pb-lessons")`;
const ozet = `[...document.querySelectorAll(".pb-seviyeler details.pb-modul")]`;
const ray = (ad) => `document.querySelector('.pb-rail [aria-label=${JSON.stringify(ad)}]')`;
const dersKarti = (ad) => `[...document.querySelectorAll(".pb-seviyeler .pb-ders-satiri")].find((b) => b.querySelector(".pb-ders-satiri-ad > span").innerText === ${JSON.stringify(ad)})`;
const adim = async (ad, f) => { await f(); console.log(`GEÇTİ  ${ad}`); };

try {
	await t.bekle(`document.querySelector(".pb-trail")`);
	const evAdi = await iz();
	await adim("ana sayfa → Eğitimler → C++ merkezi → ders → C++ laboratuvarı yolu kurulur", async () => {
		await t.tikla(ray("Eğitimler"));
		await t.tikla(`document.querySelector('.pb-egitim-karti[data-egitim="cpp"] h2 button')`);
		await t.tikla(`document.querySelector("#pb-sekme-dersler")`);
		await t.tikla(t.metin("Bütün modülleri aç"));
		await t.bekle(`${ozet}.length > 10`);
		await t.d(`${ozet}[1].open = false`);
		await t.d(`${dersKarti("for döngüsü")}.scrollIntoView({ block: "center" })`);
		await t.tikla(dersKarti("for döngüsü"));
		await t.bekle(`document.querySelector("#pb-lesson-title") && document.querySelector("[data-cpp-ornek]")`);
		await t.d(`document.querySelector("[data-cpp-ornek]").scrollIntoView({ block: "center" })`);
		await bekletme(300);
		await t.d(`sessionStorage.setItem("dersY", ${kay}.scrollTop)`);
		await t.tikla(`document.querySelector("[data-cpp-ornek]")`);
		await izBekle("C++ laboratuvarı");
		await t.bekle(`document.querySelector(".cm-editor, .monaco-editor")`);
		assert.deepEqual(await gecmis(), [4, 5]);
	});
	await adim("mouse geri tuşu tek adım gider; ders bıraktığı yerden açılır", async () => {
		await yan("back");
		await izBekle("for döngüsü");
		await t.bekle(`Math.abs(${kay}.scrollTop - Number(sessionStorage.getItem("dersY"))) < 3`);
		await bekletme(300);
		assert.deepEqual(await gecmis(), [3, 5]);
	});
	await adim("Alt+Sol merkezin ders listesine döner; kaydırma ve kapalı modül korunur, odak kaybolmaz", async () => {
		await altOk("ArrowLeft");
		await t.bekle(`${ozet}.length > 10 && ${kay}.scrollTop > 200`);
		assert.equal(await t.d(`${ozet}[1].open`), false);
		assert.ok(await t.d(`(() => { const r = ${dersKarti("for döngüsü")}.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; })()`), "açılan ders görünür yerde");
		assert.notEqual(await t.d(`document.activeElement.tagName`), "BODY");
		assert.deepEqual(await gecmis(), [2, 5]);
	});
	await adim("basılı tutulan Alt+Sol yinelenmez; düğme Eğitimler'e, sonra ana sayfaya döner ve Geri kapanır", async () => {
		await altOk("ArrowLeft", { autoRepeat: true });
		await bekletme(150);
		assert.deepEqual(await gecmis(), [2, 5]);
		await t.tikla(`document.querySelector('.pb-gezinme [aria-label^="Geri"]')`);
		await t.bekle(`document.querySelector(".pb-egitim-karti")`);
		assert.deepEqual(await gecmis(), [1, 5]);
		await t.tikla(`document.querySelector('.pb-gezinme [aria-label^="Geri"]')`);
		await izBekle(evAdi);
		assert.ok(await t.d(`document.querySelector('.pb-gezinme [aria-label^="Geri"]').disabled`));
		await yan("back");
		await bekletme(150);
		assert.deepEqual(await gecmis(), [0, 5]);
	});
	await adim("mouse ileri, Alt+Sağ ve düğme sırayla laboratuvara götürür", async () => {
		await yan("forward");
		await t.bekle(`document.querySelector(".pb-egitim-karti")`);
		await yan("forward");
		await t.bekle(`${ozet}.length > 10`);
		await altOk("ArrowRight");
		await izBekle("for döngüsü");
		await t.tikla(`document.querySelector('.pb-gezinme [aria-label^="İleri"]')`);
		await izBekle("C++ laboratuvarı");
		await t.bekle(`document.querySelector(".cm-editor, .monaco-editor")`);
		assert.deepEqual(await gecmis(), [4, 5]);
	});
	await adim("editörde Alt+Sol editörde kalır; açık pencerede ve menüde sayfa değişmez", async () => {
		await t.d(`document.querySelector(".cm-content, .monaco-editor textarea, .monaco-editor .native-edit-context").focus()`);
		await altOk("ArrowLeft");
		await bekletme(200);
		assert.deepEqual(await gecmis(), [4, 5]);
		await t.tikla(ray("Ayarlar"));
		await t.bekle(`document.querySelector("dialog[open]")`);
		await yan("back");
		await bekletme(200);
		assert.deepEqual(await gecmis(), [4, 5]);
		await t.tus("Escape");
		await t.bekle(`!document.querySelector("dialog[open]")`);
		await t.tikla(`document.querySelector(".pb-profile-button .pb-menu-button")`);
		await t.bekle(`document.querySelector('[role="menu"]')`);
		await yan("back");
		await t.bekle(`!document.querySelector('[role="menu"]')`);
		assert.deepEqual(await gecmis(), [4, 5]);
	});
	await adim("“Derse dön” ve Esc önceki adıma döner, yinelenen kayıt oluşmaz", async () => {
		await t.tikla(`[...document.querySelectorAll("button")].find((b) => b.innerText.includes("Derse dön"))`);
		await izBekle("for döngüsü");
		assert.deepEqual(await gecmis(), [3, 5]);
		await t.bekle(`document.querySelector("#pb-lesson-title")`);
		await t.tus("Escape");
		await t.bekle(`${ozet}.length > 10 && ${kay}.scrollTop > 200`);
		assert.deepEqual(await gecmis(), [2, 5]);
	});
	await adim("arama ve filtre korunur; bölüm sekmesi adım eklemez; yeni sayfa ileri geçmişi siler", async () => {
		await yan("back");
		await t.bekle(`document.querySelector(".pb-egitim-bolumleri")`);
		await t.tikla(`[...document.querySelectorAll(".pb-egitim-bolumleri button")].find((b) => b.innerText === "Sözlük")`);
		await t.bekle(`document.querySelector('.pb-arama input')`);
		assert.deepEqual(await gecmis(), [1, 5]);
		await t.d(`document.querySelector(".pb-arama input").focus()`);
		await t.gonder("Input.insertText", { text: "işaretçi" });
		await t.bekle(`document.querySelectorAll(".pb-sozluk-oge").length < 60`);
		const sayi = await t.d(`document.querySelectorAll(".pb-sozluk-oge").length`);
		await t.tikla(ray("Not defterim"));
		await izBekle("Not defterim");
		assert.deepEqual(await gecmis(), [2, 3]);
		await yan("back");
		await t.bekle(`document.querySelector(".pb-arama input")?.value === "işaretçi" && document.querySelectorAll(".pb-sozluk-oge").length === ${sayi}`);
	});
	await adim("hızlı çift basış iki adım gider; sayfa yenilenince geçmiş sürer", async () => {
		await yan("back");
		await izBekle(evAdi);
		await yan("forward"); await yan("forward");
		await izBekle("Not defterim");
		assert.deepEqual(await gecmis(), [2, 3]);
		await t.d("location.reload()").catch(() => {});
		await izBekle("Not defterim");
		assert.deepEqual(await gecmis(), [2, 3]);
	});
	await adim("laboratuvarda seçilen başka örnek, geri ve ileri gidince yine açılır", async () => {
		await t.git({ screen: "cpplab", editor: "codemirror" });
		await t.bekle(`document.querySelector('[data-ornek="sepet-toplami"]')`);
		await t.tikla(`document.querySelector('[data-ornek="sepet-toplami"]')`);
		await t.bekle(`document.querySelector('[data-ornek="sepet-toplami"]')?.getAttribute("aria-current")`);
		const ad = await iz();
		await yan("back");
		await izBekle("Not defterim");
		await yan("forward");
		await izBekle(ad);
	});
	for (const [ad, proje] of [["Assembly 8086", "asm8086.proje.otopark"], ["SQL ve T-SQL", null]])
		await adim(`${ad} projesinde ESC, eğitimin proje listesine döner`, async () => {
			const kimlik = proje ?? (await t.d(`import("/src/projects/catalog.ts").then((m) => m.PROJECTS.find((p) => p.course.id === "tsql").id)`));
			await t.git({ screen: "project", projectId: kimlik, editor: "codemirror" });
			await t.bekle(`document.querySelector("main h1, main h2") && !document.querySelector(".loading-screen")`);
			await t.d(`(document.activeElement?.blur(), window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })), true)`);
			await t.bekle(`document.getElementById("pb-sekme-projeler")?.getAttribute("aria-selected") === "true"`);
		});
	await adim("profil değişince önceki profilin geçmişi silinir", async () => {
		await t.tikla(`document.querySelector(".pb-profile-button .pb-menu-button")`);
		await t.tikla(`[...document.querySelectorAll('[role="menuitem"]')].find((b) => b.innerText.includes("Profil değiştir"))`);
		await t.bekle(`!sessionStorage.getItem("praxbyte.gezinme")`);
	});
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	console.log(`KALDI  ${e.message}`);
	console.log(await iz().catch(() => ""), await gecmis().catch(() => ""), t.hatalar.slice(0, 3));
	process.exitCode = 1;
} finally { await t.kapat(); }
process.exit();
