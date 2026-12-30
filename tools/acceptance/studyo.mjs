// Kod Stüdyosu prototipi: giriş, kayıt, sekme ve ağaç, çalıştırma, kurtarma, boyutlar (0137; görünmez Edge).
// Kullanım: node tools/acceptance/studyo.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const t = await taklitAc({ izin: true, gorunum: { screen: "editor", editor: "codemirror" }, w: 1366, h: 768 });
const cek = (ad) => t.cek(join(ekran, `studyo-${ad}.png`));
const dugme = (ad) => t.metin(ad);
const editor = `document.querySelector(".pb-st-editor .cm-content")`;
const metin = () => t.d(`[...document.querySelectorAll(".pb-st-editor .cm-line")].map((x) => x.textContent).join("\\n")`);
/** Editörün bütün metnini gerçek tuş olaylarıyla değiştirir (yalnız bu görünmez sayfada). */
const yaz = async (kod) => {
	await t.bekle(editor);
	await t.d(`${editor}.focus()`);
	await t.d(`(() => { const s = getSelection(); s.selectAllChildren(${editor}); })()`);
	await t.yaz(kod);
};
const satirlar = () => t.d(`[...document.querySelectorAll(".pb-st-agac [role=treeitem]")].map((x) => x.title)`);
const kayitlar = () => t.d(`Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith("studyo-kayit-p1/")).map((k) => [k.slice(16), JSON.parse(localStorage[k])]))`);
const kaydedildi = () => t.bekle(`document.querySelector(".pb-st-durum")?.innerText.includes("Kaydedildi")`);
const form = async (deger) => {
	await t.bekle(`document.querySelector("#pb-st-ad")`);
	await t.deger("#pb-st-ad", deger);
	await t.tikla(dugme("Tamam"));
};
try {
	await t.tikla(dugme("Kod Stüdyosu (deneysel)"));
	await t.bekle(dugme("Proje oluştur"), 400);
	assert.equal(await t.d(`[...document.querySelectorAll(".pb-rail-item")].filter((x) => /Stüdyo/.test(x.innerText)).length`), 0);
	assert.ok(await t.d(`[...document.querySelectorAll(".pb-rail-item")].some((x) => /Kod editörü/.test(x.innerText))`));
	await cek("giris");
	console.log("GEÇTİ  deneysel giriş kod editöründedir; ana menü değişmez");

	await t.tikla(dugme("JavaScript"));
	await yaz('console.log("birinci");');
	await t.tikla(dugme("Çalıştır"));
	await t.bekle(`/birinci/.test(document.querySelector("#pb-st-panel-cikti").innerText)`);
	await kaydedildi();
	assert.equal(await t.d(`!!document.querySelector(".pb-st-agac")`), false);
	assert.equal(Object.values(await kayitlar())[0].dosyalar[0].kod, 'console.log("birinci");');
	await yaz("let a = 1;\nyok();");
	await t.tikla(dugme("Çalıştır"));
	await t.tikla(`document.querySelector("#pb-st-alt-hatalar")`);
	await t.tikla(dugme("main.js, satır 2"));
	await t.bekle(`/Satır 2/.test(document.querySelector(".pb-st-durum").innerText)`);
	await cek("hizli-hata");
	console.log("GEÇTİ  hızlı çalışma: yaz, çalıştır, hatadan satıra git, kendiliğinden kaydet");

	await t.tikla(dugme("Projeye dönüştür"));
	assert.deepEqual(await satirlar(), ["main.js"]);
	assert.equal(await metin(), "let a = 1;\nyok();");
	await t.tikla(dugme("Yeni dosya"));
	await form("../disari.js");
	await t.bekle(`document.querySelector("#pb-st-sorun")`);
	await form("araclar/topla.js");
	await t.bekle(`document.querySelectorAll(".pb-st-agac [role=treeitem]").length === 3`);
	assert.equal(await t.d(`${dugme("Çalıştır")}.disabled`), true);
	await yaz("export const topla = (a, b) => a + b;");
	assert.ok(await t.d(`!!document.querySelector(".pb-st-sekmeler .pb-st-kirli")`));
	await t.tikla(`document.querySelector("#pb-st-sekme-0")`);
	assert.equal(await metin(), "let a = 1;\nyok();");
	await kaydedildi();
	// Ağaç yalnız klavyeyle: yukarı, kapat, aç, adını değiştir, sil, geri al.
	await t.d(`document.querySelector('.pb-st-agac [tabindex="0"]').focus()`);
	await t.tus("ArrowUp");
	assert.equal(await t.d(`document.activeElement.title`), "araclar/topla.js");
	await t.d(`document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "F2", bubbles: true }))`);
	await form("araclar/hesap.js");
	await t.bekle(`document.querySelector('.pb-st-agac [title="araclar/hesap.js"]')`);
	await t.d(`document.querySelector('.pb-st-agac [title="araclar"]').dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }))`);
	await t.bekle(`document.querySelectorAll(".pb-st-agac [role=treeitem]").length === 2`);
	await t.d(`document.querySelector('.pb-st-agac [title="araclar"]').dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", bubbles: true }))`);
	await t.bekle(`document.querySelectorAll(".pb-st-agac [role=treeitem]").length === 1`);
	await t.tikla(dugme("Geri al"));
	await t.bekle(`document.querySelector('.pb-st-agac [title="araclar"]')`);
	console.log("GEÇTİ  proje: dosya, klasör, sekme ve ağaç; silme geri alınır, dışarı çıkan yol reddedilir");

	await t.tikla(`document.querySelector('.pb-st-sekmeler [title="main.js"]')`);
	await yaz("// yarım kalan");
	await t.bekle(`localStorage["studyo-kayit-p1/" + JSON.parse(localStorage["studyo-kayit-p1"])[0]].includes("yarım kalan")`);
	await t.git({ screen: "studyo" });
	await t.bekle(editor, 400);
	assert.equal(await metin(), "// yarım kalan");
	assert.equal(await t.d(`!!${dugme("Kurtar")}`), false);
	// Beklenmedik kapanıştan kalan taslak: kapanışın kendisi taklit edilmez, geride bıraktığı kayıt yazılır.
	const taslak = `${await t.d(`JSON.parse(localStorage["studyo-kayit-p1"])[0]`)}.taslak`;
	await t.d(`(localStorage["studyo-kayit-p1/${taslak}"] = ${JSON.stringify(JSON.stringify({ "main.js": "// kurtarılacak" }))}, 0)`);
	await t.git({ screen: "studyo" });
	await t.bekle(dugme("Kurtar"), 400);
	await cek("kurtarma");
	await t.tikla(dugme("Kurtar"));
	await t.bekle(editor, 400);
	assert.equal(await metin(), "// kurtarılacak");
	assert.equal(Object.keys(await kayitlar()).some((k) => k.endsWith(".taslak")), false);
	console.log("GEÇTİ  kaydedilmemiş metin sorularak kurtarılır, taslak temizlenir");

	await t.git({ screen: "studyo" });
	await t.bekle(editor, 400);
	await t.tikla(dugme("Kod Stüdyosu (deneysel)"));
	await t.bekle(dugme("Proje oluştur"));
	await t.deger(".pb-st-baslat input", "Uzun adlı öğrenci notu hesaplama projesi 2026");
	await t.tikla(dugme("Proje oluştur"));
	await yaz('#include <iostream>\nint main() {\n    std::cout << "stüdyo\\n";\n}');
	await t.tikla(dugme("Çalıştır"));
	await t.bekle(`document.querySelector("#pb-st-panel-cikti pre")`);
	assert.match(await t.d(`__taklit.derlenen.at(-1)`), /stüdyo/);
	// Sahte program yanıt bekler; durdurulunca yeniden çalıştırılabilir.
	await t.tikla(dugme("Durdur"));
	await yaz("int main() {\n    yok;\n}");
	await t.tikla(dugme("Çalıştır"));
	await t.bekle(`/Hatalar \\(1\\)/.test(document.querySelector("#pb-st-alt-hatalar").innerText)`);
	await t.tikla(`document.querySelector("#pb-st-alt-hatalar")`);
	for (const [w, h] of [[1366, 768], [1920, 1080], [2560, 1600], [900, 640]]) {
		await t.boyut(w, h);
		await t.bekle("true");
		assert.ok(await t.d(`document.documentElement.scrollWidth <= innerWidth`), `${w}x${h} yana taşıyor`);
		const r = await t.d(`(() => { const e = document.querySelector(".pb-st-editor").getBoundingClientRect(), a = document.querySelector("#pb-st-alt").getBoundingClientRect(); return [e.height, e.width, a.bottom <= innerHeight, a.height]; })()`);
		assert.ok(r[0] >= 80 && r[1] > 300 && r[2] && r[3] >= 80, `${w}x${h}: ${r}`);
		await cek(`${w}x${h}`);
	}
	console.log("GEÇTİ  C++ aynı yalıtılmış derleyiciyle çalışır; ekran dört boyutta da sığar");

	await t.boyut(1366, 768);
	await t.tikla(dugme("Kod Stüdyosu (deneysel)"));
	await t.bekle(dugme("Proje oluştur"));
	const sil = `document.querySelector('.pb-st-liste [title="Çöp kutusuna taşı"]')`;
	const n = await t.d(`document.querySelectorAll(".pb-st-liste time").length`);
	await t.tikla(sil);
	await t.bekle(`document.querySelectorAll(".pb-st-liste time").length === ${n - 1}`);
	await cek("cop");
	await t.tikla(dugme("Geri al"));
	await t.bekle(`document.querySelectorAll(".pb-st-liste time").length === ${n}`);
	console.log("GEÇTİ  silinen çalışma çöp kutusuna gider ve geri alınır");
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	await t.kapat().catch(() => {});
}
