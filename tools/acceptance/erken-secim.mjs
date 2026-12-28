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
	await t.git({ screen: "labs" });
	await t.tikla(t.q('[aria-label^="Örnekle başla: Assembly"]'));
	const oge = (ad) => `[...document.querySelectorAll(".lab-oge")].find((b) => b.innerText.includes(${JSON.stringify(ad)}))`;
	await t.tikla(oge("Yedi parçalı göstergede sayma"));
	const editor = `(${t.q(".pb-editor-host")}?.innerText ?? "")`;
	// Editör hazırlık sürerken başlangıç örneğini gösterebilir; seçilen örnek ise dosyalar okununca açılır.
	assert.equal(await t.d(`/82h, al/.test(${editor})`), false, "seçim, dosyalar okunmadan yapılmalı");
	await t.d("(window.__taklit.dosyaKapali = false, true)");
	await t.bekle(`/82h, al/.test(${editor})`);
	await new Promise((r) => setTimeout(r, 1000));
	assert.equal(await t.d(`/82h, al/.test(${editor})`), true, "seçilen örnek yerinde kalmalı");
	assert.equal(await t.d(`${oge("Yedi parçalı göstergede sayma")}.getAttribute("aria-current")`), "true");
	assert.deepEqual(t.hatalar, []);
	console.log("erken seçim: hazırlık sürerken seçilen örnek açıldı ve yerinde kaldı");
} finally {
	await t.kapat();
}
