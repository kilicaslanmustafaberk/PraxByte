// Assembly ile elektronik (0.9.6, taklit arka uç, görünmez Edge): dokuz devre, giriş anahtarları, oynatma, görevler ve hata iletisi.
// Kullanım: node tools/acceptance/elektronik.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await taklitAc({ gorunum: { screen: "lessons" }, w: 1366, h: 768 });
const cek = (ad) => t.cek(join(ekran, `elektronik-${ad}.png`));
const sema = `document.querySelector(".lab-sema")?.getAttribute("aria-label")`;
const an = `document.querySelector(".lab-devre-an span").innerText`;
const yaz = (kod) => t.d(`(() => { const e = document.querySelector(".lab-devre-editor textarea"); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(e, ${JSON.stringify(kod)}); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
const tamam = `document.querySelectorAll(".pb-arac-gorev [data-tamam]").length`;
try {
	await t.git({ screen: "lessons", egitim: "asm8086", bolum: "elektronik" });
	await t.bekle(`document.querySelector(".lab-devre")`);
	assert.equal(await t.d(`document.querySelectorAll(".pb-web-araclar > .pb-js-sekme button").length`), 9);
	assert.equal(await t.d(sema), "Yanan: LED");
	await cek("01-tek-led");
	// Görev kod değişince hemen denetlenir.
	assert.equal(await t.d(tamam), 0);
	await yaz("org 100h\n    mov al, 1\n    out 80h, al\n    mov al, 0\n    out 80h, al\n    hlt\n");
	await t.bekle(`${tamam} === 1 && ${sema} === "Hiçbiri yanmıyor"`);
	await yaz("org 100h\n    mov al, 1\n    outt 80h, al\n");
	await t.bekle(`/3\\. satır/.test(document.querySelector(".lab-devre [role=alert]").innerText)`);
	await t.tikla(t.metin("Başlangıç kodu"));
	await t.bekle(`!document.querySelector(".lab-devre [role=alert]")`);

	await t.tikla(t.metin("Sekiz LED"));
	await t.bekle(`${sema} === "Yanan: LED 7"`);
	await t.tikla(t.metin("Oynat"));
	await t.bekle(`${an} === "OUT 3 / 8" && ${sema} === "Yanan: LED 2"`);
	await t.tikla(t.metin("Duraklat"));
	await cek("02-sekiz-led");

	await t.tikla(t.metin("Buton ve basış sayma"));
	await t.bekle(`${sema} === "Yanan: LED 1"`);
	await t.tikla(t.metin("Titreyen düğmeyi dene"));
	await t.bekle(`document.querySelectorAll('.lab-devre-giris [aria-checked="true"]').length === 4`);
	await cek("03-buton");

	await t.tikla(t.metin("Dört anahtar"));
	await t.bekle(`${sema} === "Yanan: LED 0, LED 2"`);
	await t.tikla(`[...document.querySelectorAll(".lab-devre-giris button")].find((b) => b.innerText.includes("S3"))`);
	await t.bekle(`${sema} === "Yanan: LED 0, LED 2, LED 3"`);

	await t.tikla(t.metin("Mantık kapıları"));
	await t.bekle(`${sema} === "Yanan: OR: en az biri, XOR: yalnız biri"`);
	await cek("09-kapilar");
	await t.tikla(t.metin("Yedi parçalı gösterge"));
	await t.bekle(`document.querySelector(".lab-gostergeler figcaption")?.innerText === "82h: 6Dh"`);
	await cek("04-gosterge");
	await t.tikla(t.metin("Trafik lambası"));
	await t.bekle(`${sema} === "Yanan: kırmızı" && document.querySelectorAll('.lab-trafik [data-yanik="true"]').length === 1`);
	await cek("05-trafik");
	await t.tikla(t.metin("İki basamaklı sayıcı"));
	await t.bekle(`[...document.querySelectorAll(".lab-gostergeler figcaption")].map((e) => e.innerText).join() === "83h: 06h,82h: 5Bh"`);
	await cek("06-sayici");
	await t.tikla(t.metin("Kontrol paneli"));
	await t.bekle(`${sema} === "Yanan: uyarı"`);
	const anahtar = (ad) => t.tikla(`[...document.querySelectorAll(".lab-devre-giris button")].find((b) => b.innerText.includes("${ad}"))`);
	await anahtar("Kapak kapalı");
	await t.bekle(`${sema} === "Yanan: motor"`);
	await anahtar("Acil durdurma");
	await t.bekle(`${sema} === "Yanan: alarm"`);
	await cek("07-panel");
	for (const [w, h] of [[800, 600], [1024, 640], [1920, 1080], [2560, 1600]]) {
		await t.boyut(w, h);
		await bekle(200);
		assert.ok(await t.d(`document.documentElement.scrollWidth <= innerWidth && document.querySelector(".pb-web-araclar").scrollWidth <= document.querySelector(".pb-web-araclar").clientWidth + 1`), `${w}x${h} yana taşıyor`);
		await cek(`08-${w}x${h}`);
	}
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await cek("99-hata");
	throw e;
} finally {
	await t.kapat();
}
console.log("GEÇTİ: dokuz elektronik devre");
