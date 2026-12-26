// 0.9.7: Python ve C uygulamalı çalışmaları. Python gerçek yorumlayıcıda (Pyodide) çalışır; C'nin derleyicisi
// taklit arka uçta yoktur, gerçek çalışması gizli EXE testindedir.
// Kullanım: node tools/acceptance/calisma-python-c.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { UYGULAMALAR as PYTHON } from "../../apps/desktop/src/uygulamalar/python.ts";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const t = await taklitAc({ gorunum: { screen: "lessons", egitim: "python", sekme: "uygulamalar" }, w: 1366, h: 900 });
const ac = (id) => `document.querySelector('[data-uygulama="${id}"] button')`;
const yaz = async (kod) => {
	await t.d(`(() => { const e = document.querySelector(".pb-uyg textarea"); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(e, ${JSON.stringify(kod)}); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
};
const sonuc = `document.querySelector(".pb-uyg-sonuc")?.innerText`;
const calistir = async () => {
	await t.tikla(t.metin("Örneklerle çalıştır"));
	await t.bekle(`${sonuc} && !/^(Çalışıyor|Derleniyor)/.test(${sonuc})`, 60000);
	return t.d(sonuc);
};
try {
	for (const u of PYTHON) {
		await t.git({ screen: "lessons", egitim: "python", sekme: "uygulamalar" });
		await t.bekle(ac(u.id));
		await t.tikla(ac(u.id));
		await t.bekle(t.metin("Örneklerle çalıştır"));
		await yaz(u.cozum.join("\n"));
		assert.match(await calistir(), new RegExp(`${u.ornekler.length + u.uclar.length} `), u.id);
		assert.ok(!(await t.d(`!!document.querySelector(".pb-uyg-fark")`)), `${u.id}: çözüm geçmeli · ${await t.d(sonuc)}`);
		await yaz(u.cozum.join("\n").replace(...u.yanlis));
		await calistir();
		assert.ok(await t.d(`!!document.querySelector(".pb-uyg-fark")`), `${u.id}: bozulan çözüm yakalanmalı`);
		console.log(`GEÇTİ  ${u.id}`);
	}
	await t.cek(join(ekran, "python-fark.png"));
	await yaz("while True\n    pass");
	assert.match(await calistir(), /1\. satır/);
	await yaz("print(input())\nprint(input())\nprint(input())\nprint(input())\nprint(input())\nprint(input())\nprint(input())");
	assert.match(await calistir(), /fazlasını okumak istedi/);
	await yaz("while True:\n    pass");
	await t.tikla(t.metin("Örneklerle çalıştır"));
	await t.bekle(t.metin("Durdur"));
	await t.tikla(t.metin("Durdur"));
	await t.bekle(`${sonuc}.includes("urduruldu") || ${sonuc}.includes("urdurdun")`);
	console.log("GEÇTİ  yazım hatası, eksik girdi ve bitmeyen döngü anlatılır; durdurma çalışır");
	await t.git({ screen: "lessons", egitim: "c", sekme: "uygulamalar" });
	await t.bekle(ac("c.uygulama.otopark"));
	assert.equal(await t.d(`document.querySelectorAll("[data-uygulama]").length`), 8);
	await t.tikla(ac("c.uygulama.otopark"));
	await t.bekle(`document.querySelector(".pb-uyg textarea")`);
	await t.cek(join(ekran, "c-calisma.png"));
	assert.deepEqual(t.hatalar, []);
	console.log("GEÇTİ  C çalışmaları listelenir ve açılır");
} finally {
	await t.kapat();
}
