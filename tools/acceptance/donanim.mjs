// Sanal donanım laboratuvarı (0128; taklit arka uç, görünmez Edge): parça seçimi, uyum, açılış sırası ve arıza bulma.
// Kullanım: node tools/acceptance/donanim.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const t = await taklitAc({ gorunum: { screen: "labs" }, w: 1366, h: 900 });
const cek = (ad) => t.cek(join(ekran, `donanim-${ad}.png`));
const sec = (i, id) => t.d(`(() => { const s = document.querySelectorAll(".pb-donanim select")[${i}]; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, ${JSON.stringify(id)}); s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
const metin = `document.querySelector(".pb-donanim").innerText`;
try {
	await t.tikla(t.metin("Donanım laboratuvarını aç"));
	await t.bekle(`document.querySelectorAll(".pb-donanim select").length === 7`);
	for (const [i, id] of ["ak-atx5", "is-am4", "ram-5", "dp-nvme", "ek-orta", "gk-450", "ks-buyuk"].entries()) await sec(i, id);
	await t.bekle(`/İşlemci AM4 soketine göre/.test(${metin})`);
	assert.equal(await t.d(`[...document.querySelectorAll(".pb-donanim-acilis li")].map((x) => x.dataset.durum).join()`), "tamam,durdu,gelmedi,gelmedi,gelmedi,gelmedi");
	await cek("uyumsuz");
	await sec(1, "is-am5");
	await t.bekle(`document.querySelectorAll('.pb-donanim-acilis [data-durum="tamam"]').length === 6`);
	// Başka ekrana gidip dönünce seçim durur.
	await t.git({ screen: "labs" });
	await t.git({ screen: "donanimlab" });
	await t.bekle(`document.querySelectorAll(".pb-donanim select")[1]?.value === "is-am5"`);
	await cek("uyumlu");
	await t.tikla(t.metin("Arıza bul"));
	await t.tikla(`document.querySelectorAll('.pb-donanim-vaka input[type="radio"]')[0]`);
	await t.bekle(`/kanıt görmeden/.test(${metin})`);
	await t.tikla(`document.querySelectorAll(".pb-donanim-vaka li button")[1]`);
	await t.bekle(`!/kanıt görmeden/.test(${metin})`);
	await cek("ariza");
	// Seçim ve bulunan arıza oturum belleğinde değil, profil kaydında durur (0132).
	for (const i of [0, 1, 2]) await t.d(`document.querySelectorAll('.pb-donanim-vaka input[type="radio"]')[${i}].click()`);
	await t.bekle(`/Nedenini bulduğun arıza: 1 [/] /.test(${metin})`);
	const kayit = JSON.parse(await t.d(`localStorage[Object.keys(localStorage).find((k) => k.startsWith("donanim-kayit-"))]`));
	assert.equal(kayit.secim.islemci, "is-am5");
	assert.equal(kayit.bulunan.length, 1);
	for (const [w, h] of [[800, 600], [1024, 640], [1920, 1080], [2560, 1600]]) {
		await t.boyut(w, h);
		assert.ok(await t.d(`document.documentElement.scrollWidth <= innerWidth`), `${w}x${h} yana taşıyor`);
	}
	await t.boyut(1366, 900);
	// Laboratuvardan derse, dersten laboratuvara (0133).
	await t.tikla(t.metin("Bu konunun dersini aç"));
	await t.bekle(`/Düğmeden masaüstüne/.test(document.querySelector("h1")?.innerText ?? "")`);
	await t.bekle(`!!document.getElementById("pb-don-bag")`);
	await cek("ders");
	await t.tikla(t.metin("Laboratuvarı aç"));
	await t.bekle(`!!document.querySelector(".pb-donanim")`);
	assert.deepEqual(t.hatalar, []);
	console.log("GEÇTİ  donanım laboratuvarı");
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	await t.kapat();
}
