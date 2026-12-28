// Ayarlar → Bileşenler (0134, 0135; taklit arka uç, görünmez Edge). Gerçek bileşen indirilmez, kurulmaz.
// Kullanım: node tools/acceptance/bilesenler-arayuz.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const hata = (tur) => ({ tur, mesaj: "deneme" });
const satir = (id) => `document.querySelector('[data-bilesen="${id}"]')`;
const dugme = (yazi) => `[...${satir("wasi")}.querySelectorAll("button")].find((b) => b.textContent.startsWith(${JSON.stringify(yazi)}))`;
const icerir = (yazi) => `${satir("wasi")}.innerText.includes(${JSON.stringify(yazi)})`;
/** Eksik paket: onay, indirme, durdurma, sürdürme, reddedilen yönetici onayı, kurulum. */
async function kurulum(t, w) {
	await t.d(`__taklit.bilesen.vcEksik = true`);
	await t.bekle(dugme("İndir ve kur"));
	assert.ok(!(await t.d(dugme("Kaldır…"))) && !(await t.d(dugme("Doğrula"))), "kurulu olmayan paket kaldırılamaz");
	await t.tikla(dugme("İndir ve kur"));
	await t.bekle(icerir("SHA-256"));
	assert.ok(await t.d(`document.activeElement === ${satir("wasi")}.querySelector(".pb-bilesen-onay")`), "odak onaya gelir");
	assert.deepEqual(await t.d("__taklit.bilesen.cagri"), [], "onaydan önce indirme başlamaz");
	await t.cek(join(ekran, `bilesenler-${w}-onay.png`));
	await t.tikla(dugme("Vazgeç"));
	await t.tikla(dugme("İndir ve kur"));
	await t.tikla(dugme("İndir ve kur"));
	await t.d(`__taklit.bilesen.inen = 20000000`);
	await t.bekle(icerir("19 MB / 50 MB"));
	await t.cek(join(ekran, `bilesenler-${w}-iniyor.png`));
	await t.tikla(dugme("Durdur"));
	await t.bekle(icerir("kaldığı yerden sürer"));
	await t.bekle(dugme("İnen bölümü sil"));
	await t.d(`__taklit.bilesen.sonraki = ["onayYok", "Yönetici onayı verilmedi. Hiçbir şey değişmedi."]`);
	await t.tikla(dugme("İndirmeyi sürdür"));
	await t.tikla(dugme("İndirmeyi sürdür"));
	await t.d(`__taklit.bilesen.inen = 52508044`);
	await t.bekle(icerir("Yönetici onayı verilmedi"));
	assert.equal(await t.d(`${satir("wasi")}.dataset.durum`), "eksik");
	await t.tikla(dugme("Dosyadan kur"));
	await t.bekle(icerir("tanımadığı dosyayı kurmaz"));
	await t.tikla(dugme("Dosyayı seç"));
	await t.bekle(icerir("Paket kuruldu ve doğrulandı"));
	await t.bekle(`${satir("wasi")}.dataset.durum === "kurulu"`);
	await t.cek(join(ekran, `bilesenler-${w}-kuruldu.png`));
}
/** Kurulu paket: doğrulama, bozulma, onarma, kaldırma. */
async function yonetim(t, w) {
	await t.bekle(dugme("Doğrula"));
	assert.ok(!(await t.d(dugme("İndir ve kur"))));
	await t.tikla(dugme("Doğrula"));
	await t.bekle(icerir("bütün dosyaları doğru"));
	await t.d(`__taklit.bilesen.sonraki = ["paketBozuk", "Bir dosya değişmiş."]`);
	await t.tikla(dugme("Doğrula"));
	await t.bekle(`${icerir("Bir dosya değişmiş.")} && ${satir("wasi")}.dataset.durum === "bozuk"`);
	await t.cek(join(ekran, `bilesenler-${w}-bozuk.png`));
	await t.d(`__taklit.bilesen.inen = 0`);
	await t.tikla(dugme("Onar"));
	await t.tikla(dugme("Onar"));
	await t.d(`__taklit.bilesen.inen = 52508044`);
	await t.bekle(`${satir("wasi")}.dataset.durum === "kurulu"`);
	await t.tikla(dugme("Kaldır…"));
	await t.bekle(icerir("ilerlemen durur"));
	await t.tikla(dugme("Paketi kaldır"));
	await t.bekle(`${satir("wasi")}.dataset.durum === "eksik" && ${icerir("Paket kaldırıldı.")}`);
	assert.deepEqual(await t.d("__taklit.bilesen.cagri"), ["dogrula", "dogrula", "kur", "kaldir"]);
}
for (const [w, h, yok] of [[1366, 768, true], [800, 600, false]]) {
	const t = await taklitAc({ gorunum: { screen: "lessons" }, w, h, izin: true, ...(yok ? { paketHatasi: hata("paketYok"), ogrenciHatasi: hata("wasiYok") } : {}) });
	try {
		await t.tikla(`document.querySelector('.pb-rail-ikincil[aria-label="Ayarlar"], .pb-rail-item[aria-label="Ayarlar"]')`);
		await t.tikla(`document.getElementById("pb-set-tab-bilesenler")`);
		await t.bekle(satir("wasi"));
		await t.cek(join(ekran, `bilesenler-${w}.png`));
		assert.equal(await t.d(`${satir("wasi")}.dataset.durum`), yok ? "eksik" : "kurulu");
		assert.equal(await t.d(`${satir("llvm")}`), null, "isteğe bağlı yerel paket öğrenciye eksik gösterilmez");
		assert.equal(await t.d(`document.querySelectorAll('[data-durum="yerlesik"]').length`), 4);
		// Yapılamayan işlem için düğme yoktur.
		assert.equal(await t.d(`${satir("sqlserver")}.querySelectorAll("button").length`), 0);
		await (yok ? kurulum : yonetim)(t, w);
		assert.ok(await t.d(`(() => { const p = document.querySelector(".pb-bilesenler"); return p.scrollWidth <= p.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth; })()`), "yatay taşma");
		await t.d(`document.querySelector('.pb-bilesenler [data-bilesen="nasm"]').scrollIntoView()`);
		await t.cek(join(ekran, `bilesenler-${w}-son.png`));
		await t.tikla(`[...document.querySelectorAll(".pb-bilesenler button")].at(-1)`);
		await t.bekle(satir("wasi"));
		await t.tikla(`${satir("yapayzeka")}.querySelector("button")`);
		await t.bekle(`document.getElementById("pb-set-tab-yapayzeka").getAttribute("aria-selected") === "true"`);
		console.log(`GEÇTİ  ${w}×${h}: ${yok ? "paketler eksik" : "paketler kurulu"}`);
	} finally {
		await t.kapat();
	}
}
