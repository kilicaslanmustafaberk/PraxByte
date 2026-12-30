/**
 * Laboratuvar daha hazırlanırken seçilen örnek açılmalıdır; hazırlık bitince ilk örnek onun yerine geçmez.
 * Yavaş bilgisayar, test açana kadar yanıt vermeyen dosya deposuyla taklit edilir (0123'teki pano-masaustu hatasının nedeni).
 * Kullanım: node tools/acceptance/erken-secim.mjs
 */
import assert from "node:assert/strict";
import { taklitAc } from "./cpp-taklit.mjs";

const t = await taklitAc({ gorunum: { screen: "labs" }, w: 1366, h: 768 });
try {
	await t.bekle(t.q('[aria-label^="Örnekle başla: Assembly"]'));
	// Depo sayfa açılmadan kapatılır; sonradan verilirse dosyalar bazen çoktan okunmuş olur.
	await t.gonder("Page.addScriptToEvaluateOnNewDocument", { source: "if (window.__taklit) window.__taklit.dosyaKapali = true;" });
	const oge = (ad) => `[...document.querySelectorAll(".lab-oge")].find((b) => b.innerText.includes(${JSON.stringify(ad)}))`;
	const editor = `(${t.q(".pb-editor-host")}?.innerText ?? "")`;
	// Editör yavaş bilgisayarda seçimden önce de sonra da gelebilir; iki sırada da seçilen örnek kalmalıdır.
	for (const editorOnce of [false, true]) {
		await t.git({ screen: "labs" });
		await t.tikla(t.q('[aria-label^="Örnekle başla: Assembly"]'));
		if (editorOnce) await t.bekle(`/org 100h/.test(${editor})`);
		await t.tikla(oge("Yedi parçalı göstergede sayma"));
		assert.equal(await t.d("window.__taklit.dosyaKapali"), true, "seçim, dosyalar okunmadan yapılmalı");
		await t.d("(window.__taklit.dosyaKapali = false, true)");
		await t.bekle(`/82h, al/.test(${editor})`);
		await new Promise((r) => setTimeout(r, 1000));
		assert.equal(await t.d(`/82h, al/.test(${editor})`), true, "seçilen örnek yerinde kalmalı");
		assert.equal(await t.d(`${oge("Yedi parçalı göstergede sayma")}.getAttribute("aria-current")`), "true");
	}
	assert.deepEqual(t.hatalar, []);
	console.log("erken seçim: hazırlık sürerken seçilen örnek açıldı ve yerinde kaldı");
} finally {
	await t.kapat();
}
