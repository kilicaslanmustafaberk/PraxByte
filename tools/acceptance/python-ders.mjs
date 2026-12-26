// 0.9.6 Python dersleri (taklit arka uç, görünmez Edge): adım adım izleme, değişkenler, çağrı katmanları, hata çıktısı,
// klavye, dar pencere, eğitim merkezi ve hata rehberi. Adım kaydının doğruluğunu python-dogrula.mjs denetler.
// Kullanım: node tools/acceptance/python-ders.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const cek = (t, ad) => t.cek(join(ekran, `python-${ad}.png`));
const tasma = (t) => t.d(`document.documentElement.scrollWidth <= innerWidth`);
const ORNEK = (i) => `document.querySelectorAll(".pb-py")[${i}]`;
const dugme = (i, ad) => `[...${ORNEK(i)}.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(ad)})`;
const durum = (t, i) => t.d(`${ORNEK(i)}.querySelector('[role="status"]')?.innerText ?? ""`);
const cikti = (t, i) => t.d(`${ORNEK(i)}.querySelector(".pb-py-alt section:last-child pre").innerText.trim()`);

async function ders(lesson, w, h, is) {
	const t = await taklitAc({ gorunum: { screen: "lessons", lesson }, w, h });
	try {
		await t.bekle(`document.querySelectorAll(".pb-py-kumanda").length > 1`);
		await is(t);
		assert.ok(await tasma(t), `${lesson} ${w}px: yana taşma`);
	} finally {
		await t.kapat();
	}
}

await ders("python.p03-sozlukler", 1366, 900, async (t) => {
	// İkinci örnek harf sayar; başta bitmiş çıktı görünür, değişken tablosu görünmez.
	assert.equal(await cikti(t, 1), "{'n': 2, 'a': 1, 'e': 1}");
	assert.equal(await t.d(`${ORNEK(1)}.querySelectorAll("dl").length`), 0);
	await t.tikla(dugme(1, "Adım adım izle"));
	assert.match(await durum(t, 1), /^Adım 1 \/ \d+: sırada 1\. satır var$/);
	assert.equal(await cikti(t, 1), "");
	assert.equal(await t.d(`${ORNEK(1)}.querySelector("[data-simdi]").innerText.trim()`), "1sayac = {}");
	for (let i = 0; i < 4; i++) await t.tikla(dugme(1, "Sonraki adım"));
	assert.equal(await t.d(`${ORNEK(1)}.querySelector("dl").innerText.replace(/\\s+/g, " ").trim()`), "sayac {'n': 1} harf 'a'");
	await t.d(`${ORNEK(1)}.scrollIntoView({ block: "center" })`);
	await bekle(300);
	await cek(t, "01-izleme");
	await t.tikla(dugme(1, "Önceki adım"));
	assert.match(await durum(t, 1), /^Adım 4 /);
	await t.tikla(dugme(1, "Sona git"));
	assert.match(await durum(t, 1), /program bitti$/);
	assert.equal(await cikti(t, 1), "{'n': 2, 'a': 1, 'e': 1}");
	assert.ok(await t.d(`${dugme(1, "Baştan izle")} && true`));
	// Bilerek hata veren örnek: çıktı ve hata iletisi birlikte görünür.
	assert.match(await t.d(`${ORNEK(2)}.querySelector(".pb-py-hata").textContent`), /Traceback[\s\S]*line 4[\s\S]*KeyError: 'Can'/);
});
await ders("python.p04-def-ve-return", 1366, 900, async (t) => {
	// Çağrının içindeyken iki katman, dönerken dönüş değeri görünür.
	await t.tikla(dugme(0, "Adım adım izle"));
	for (let i = 0; i < 4; i++) await t.tikla(dugme(0, "Sonraki adım"));
	assert.match(await durum(t, 0), /fonksiyon 120\.0 döndürüyor$/);
	assert.deepEqual(await t.d(`[...${ORNEK(0)}.querySelectorAll("small")].map((x) => x.innerText)`), ["Ana program", "kdvli()"]);
	await t.d(`${ORNEK(0)}.scrollIntoView({ block: "center" })`);
	await bekle(300);
	await cek(t, "02-fonksiyon");
});
await ders("python.p02-while", 1024, 640, async (t) => {
	// Girdi alan örnekte istem ve yazılan değer ekranda görünür.
	assert.equal(await cikti(t, 1), "Parola: kapı\nYanlış, yeniden dene\nParola: acil\nHoş geldin");
	await cek(t, "03-dar");
});

const t = await taklitAc({ gorunum: { screen: "lessons", egitim: "python" }, w: 1366, h: 900 });
try {
	await t.bekle(`document.querySelector("[role=tab]") && document.body.innerText.includes("Python nedir?")`);
	const sekmeler = await t.d(`[...document.querySelectorAll('[role="tab"]')].map((x) => x.innerText.trim())`);
	assert.ok(!sekmeler.includes("Projeler") && !sekmeler.includes("Uygulamalar"), sekmeler.join());
	// 0.9.7: Python laboratuvarı vardır ve eğitimden açılır.
	assert.equal(await t.d(`[...document.querySelectorAll("button")].some((b) => /laboratuvarı/i.test(b.innerText))`), true);
	assert.ok(await tasma(t));
	await bekle(400);
	await cek(t, "04-merkez");
} finally {
	await t.kapat();
}
console.log("Python dersleri: tamam");
