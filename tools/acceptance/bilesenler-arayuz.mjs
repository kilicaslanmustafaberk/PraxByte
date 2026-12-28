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
	await t.d(`Object.assign(__taklit.bilesen, { inen: 52508044, asama: "onay" })`);
	await t.bekle(icerir("yönetici izni bekleniyor"));
	// Uzun adım: ne yapıldığı ve geçen süre görünür; süre canlı bölgenin dışındadır.
	await t.d(`Object.assign(__taklit.bilesen, { asama: "kitaplik", gecen: 135 })`);
	await t.bekle(`${icerir("Microsoft Visual C++ kitaplığı kuruluyor")} && ${icerir("2 dk 15 sn")}`);
	assert.ok(!(await t.d(`${satir("wasi")}.querySelector('[role="status"]').innerText.includes("2 dk")`)));
	await t.cek(join(ekran, `bilesenler-${w}-kitaplik.png`));
	await t.d(`Object.assign(__taklit.bilesen, { asama: null, gecen: 0 })`);
	await t.bekle(icerir("Yönetici izni verilmediği için"));
	assert.ok(await t.d(icerir("öğretmeninden veya sistem yöneticisinden")));
	assert.ok(await t.d(icerir("Dersler, sorular ve öteki laboratuvarlar")));
	await t.cek(join(ekran, `bilesenler-${w}-onay-yok.png`));
	assert.equal(await t.d("__taklit.bilesen.inen"), 52508044, "inen dosya durur");
	// Bilinmeyen neden: disk ya da izin denmez; teknik ayrıntı kapalı gelir, açılabilir.
	await t.d(`__taklit.bilesen.sonraki = ["bilinmeyen", "", "Bilinmeyen · Windows 87"]`);
	await t.tikla(dugme("İndirmeyi sürdür"));
	await t.tikla(dugme("İndirmeyi sürdür"));
	await t.bekle(icerir("nedeni belirlenemedi"));
	const uyari = await t.d(`${satir("wasi")}.querySelector('[role="alert"]').innerText`);
	assert.ok(!/disk|boş yer|izin/i.test(uyari), uyari);
	assert.equal(await t.d(`${satir("wasi")}.querySelector(".pb-bilesen-hata details").open`), false);
	await t.tikla(`${satir("wasi")}.querySelector(".pb-bilesen-hata summary")`);
	await t.bekle(icerir("Windows 87"));
	assert.equal(await t.d(`${satir("wasi")}.dataset.durum`), "eksik");
	await t.tikla(dugme("Dosyadan kur"));
	await t.bekle(icerir("tanımadığı dosyayı kurmaz"));
	await t.tikla(`${satir("wasi")}.querySelector(".pb-bilesen-cevrimdisi summary")`);
	await t.bekle(`${icerir("download.visualstudio.microsoft.com")} && ${icerir("Dijital İmzalar")} && ${icerir("releases/tag/derleyici-wasi")}`);
	await t.cek(join(ekran, `bilesenler-${w}-cevrimdisi.png`));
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
	await t.bekle(`${icerir("Paket bozuk ya da eksik.")} && ${satir("wasi")}.dataset.durum === "bozuk"`);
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
// Eksik paket uyarısından doğrudan bileşen ekranı; kurulunca laboratuvar yeniden açılmadan kullanılır (0135-B).
await Promise.all([["cpplab", 'document.querySelector(".cpp-ekran")'], ["clab", "document.body"], ["devrelab", "document.body"]].map(async ([screen, kok]) => {
	const t = await taklitAc({ gorunum: { screen, editor: "codemirror" }, w: 1366, h: 768, izin: true, paketHatasi: hata("paketYok"), ogrenciHatasi: hata("wasiYok") });
	try {
		await t.bekle(kok);
		const ac = `[...document.querySelectorAll("button")].find((b) => b.textContent === "Bileşenler bölümünü aç")`;
		// Arduino programı isteyen kart, devre laboratuvarında elle seçilir.
		if (screen === "devrelab" && !(await t.d(ac))) await t.tikla(`[...document.querySelectorAll("button, [role=tab]")].find((b) => /Arduino/.test(b.textContent))`);
		await t.bekle(ac);
		await t.cek(join(ekran, `uyari-${screen}.png`));
		await t.tikla(ac);
		await t.bekle(`document.getElementById("pb-set-tab-bilesenler")?.getAttribute("aria-selected") === "true"`);
		await t.tikla(dugme("İndir ve kur"));
		await t.tikla(dugme("İndir ve kur"));
		await t.d(`__taklit.bilesen.inen = 52508044`);
		await t.bekle(`${satir("wasi")}.dataset.durum === "kurulu"`);
		await t.tikla(`[...document.querySelectorAll("dialog button, [role=dialog] button")].find((b) => b.textContent === "Kapat")`);
		await t.bekle(`!document.getElementById("pb-set-tab-bilesenler") && !${ac}`);
		await t.cek(join(ekran, `kuruldu-${screen}.png`));
		console.log(`GEÇTİ  ${screen}: uyarıdan bileşen ekranına, kurulumdan sonra laboratuvara`);
	} finally {
		await t.kapat();
	}
}));
