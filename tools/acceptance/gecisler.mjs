// 0.9.2 kabulü (taklit arka uç): ekran geçişleri, uzun yükleme, hızlı tıklama, hareket azaltma ve düğme önceliği.
// Kullanım: node tools/acceptance/gecisler.mjs [ekran klasörü]
import assert from "node:assert/strict";
import { join } from "node:path";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const klasor = process.argv[2];
const t = await taklitAc({ gorunum: { screen: "start" } });
const { q } = t;
const adim = async (ad, f) => { await f(); console.log(`GEÇTİ  ${ad}`); };
const cek = (ad) => klasor && t.cek(join(klasor, `${ad}.png`));
const menu = (ad) => `document.querySelector('.pb-rail [aria-label="${ad}"]')`;
const gecikme = (latency) => t.gonder("Network.emulateNetworkConditions", { offline: false, latency, downloadThroughput: -1, uploadThroughput: -1 });
/** Her karede çerçevenin durup durmadığını ve yer tutucunun görünüp görünmediğini kaydeder. */
const izle = () => t.d(`(() => { const k = window.__k = { kare: 0, cercevesiz: 0, iskelet: 0, duyuru: new Set() };
	const f = () => { if (window.__k !== k) return; k.kare++; if (!document.querySelector(".pb-shell")) k.cercevesiz++; if (document.querySelector(".pb-iskelet")) k.iskelet++;
		const y = document.querySelector("p.pb-sr[role=status]")?.textContent; if (y) k.duyuru.add(y); requestAnimationFrame(f); }; f(); })()`);
const sonuc = () => t.d(`(() => { const k = window.__k; window.__k = null; return { ...k, duyuru: [...k.duyuru] }; })()`);
const sure = (s) => t.d(`(() => { const e = getComputedStyle(${q(s)}); return e.animationName === "none" ? 0 : parseFloat(e.animationDuration) * 1000; })()`);

try {
	await t.gonder("Network.enable");
	await t.gonder("Network.setCacheDisabled", { cacheDisabled: true });
	await t.bekle(q(".pb-shell"));
	await adim("uzun yüklemede eski ekranın çerçevesi kalır, yer tutucu ve duyuru gelir", async () => {
		await gecikme(500);
		await izle();
		await t.d(`${menu("Laboratuvarlar")}.click()`);
		await t.bekle(q(".pb-iskelet"));
		await cek("uzun-yukleme");
		await t.bekle(`document.querySelector("h1")?.innerText === "Laboratuvarlar"`, 600);
		const k = await sonuc();
		assert.ok(k.kare > 10);
		assert.equal(k.cercevesiz, 0, "çerçeve hiç kaybolmaz");
		assert.ok(k.iskelet > 0);
		assert.deepEqual(k.duyuru, ["Laboratuvarlar açılıyor…"]);
		assert.equal(await t.d(`!!${q(".pb-iskelet")}`), false);
	});
	await adim("art arda basınca yalnız son istenen ekran açılır", async () => {
		await izle();
		for (const ad of ["Not defterim", "Ana sayfa", "Eğitimler"]) await t.d(`${menu(ad)}.click()`);
		await t.bekle(`${menu("Eğitimler")}?.getAttribute("aria-current") === "true" || ${menu("Eğitimler")}?.getAttribute("aria-current") === "page"`, 900);
		await t.bekle(q(".pb-egitim-karti"), 600);
		await gecikme(0);
		await sleep(1500);
		assert.ok(await t.d(`!!${q(".pb-egitim-karti")} && ${menu("Eğitimler")}.hasAttribute("aria-current") && !${menu("Not defterim")}.hasAttribute("aria-current")`));
		assert.equal((await sonuc()).cercevesiz, 0);
	});
	await adim("yüklenmiş ekranlar arasında yer tutucu hiç görünmez", async () => {
		await izle();
		for (const ad of ["Laboratuvarlar", "Ana sayfa", "Eğitimler", "Ana sayfa"]) {
			await t.tikla(menu(ad));
			await t.bekle(`${menu(ad)}.hasAttribute("aria-current")`);
		}
		const k = await sonuc();
		assert.deepEqual([k.cercevesiz, k.iskelet, k.duyuru], [0, 0, []]);
	});
	await adim("süreler hedef aralıkta; ayar ve Windows tercihi hareketi kapatır", async () => {
		assert.equal(await sure(".pb-content"), 150);
		await t.tikla(menu("Ayarlar"));
		assert.equal(await sure(".pb-dialog"), 150);
		await t.tikla(`document.getElementById("pb-set-tab-access")`);
		await cek("hareket-ayari");
		const anahtar = `[...document.querySelectorAll(".pb-toggle-row")].find((e) => e.innerText.includes("Hareketleri azalt")).querySelector("input")`;
		await t.tikla(anahtar);
		assert.equal(await t.d(`document.documentElement.dataset.hareket`), "az");
		assert.deepEqual([await sure(".pb-content"), await sure(".pb-dialog")], [0, 0]);
		await t.tikla(anahtar);
		assert.equal(await sure(".pb-content"), 150);
		await t.gonder("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
		assert.deepEqual([await sure(".pb-content"), await sure(".pb-dialog")], [0, 0]);
		await t.gonder("Emulation.setEmulatedMedia", { features: [] });
		await t.tikla(`document.querySelector('[aria-label="Ayarları kapat"]')`);
	});
	await adim("pratikte her an tek ana düğme vardır", async () => {
		await t.git({ screen: "lessons", egitim: "cpp", bolum: "pratik" });
		await t.tikla(t.metin("Pratiğe başla"));
		await t.bekle(q(".pb-ex .pb-ex-actions"));
		const ana = () => t.d(`[...document.querySelectorAll(".pb-content .pb-button-primary")].map((b) => b.innerText)`);
		assert.deepEqual(await ana(), ["Kontrol et"]);
		await cek("pratik-once");
		// Yanlış da olsa yanıt verilince asıl işlem sonraki sorudur.
		await t.d(`(() => { for (const f of document.querySelectorAll(".pb-ex fieldset")) f.querySelector("input")?.click(); document.querySelector('.pb-ex input[type="checkbox"]')?.click(); })()`);
		for (const e of await t.d(`[...document.querySelectorAll(".pb-ex input:not([type=radio]):not([type=checkbox]), .pb-ex textarea")].map((_, i) => i)`))
			await t.d(`(() => { const e = document.querySelectorAll(".pb-ex input:not([type=radio]):not([type=checkbox]), .pb-ex textarea")[${e}]; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, "1"); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
		await t.tikla(t.metin("Kontrol et"));
		await t.bekle(t.metin("Sonraki soru"));
		assert.deepEqual(await ana(), ["Sonraki soru"]);
		await cek("pratik-sonra");
	});
	await adim("yeni öğrenci sıfır dolu tablo yerine başlangıç durumunu görür", async () => {
		for (const [bolum, baslik, dugme] of [["ilerleme", "C++ eğitimine henüz başlamadın", "İlk derse başla"], ["yanlislar", "Burada bekleyen soru yok", "Karışık pratik yap"]]) {
			await t.d(`(() => { const d = JSON.parse(sessionStorage.getItem("taklit")); d.ogrenme = { progress: [], history: [], activity: [] }; sessionStorage.setItem("taklit", JSON.stringify(d)); })()`);
			await t.git({ screen: "lessons", egitim: "cpp", bolum });
			await t.bekle(t.metin(dugme));
			const metin = await t.d(`document.querySelector(".pb-content").innerText`);
			assert.ok(metin.includes(baslik), metin);
			assert.equal(await t.d(`document.querySelectorAll(".pb-content .pb-sayilar, .pb-content table:not([hidden] table)").length`), 0);
			await cek(`bos-${bolum}`);
		}
		await t.tikla(t.metin("Karışık pratik yap"));
		// Önceki adımdaki yarım pratik sürer. Yanıtlanmış soruda da tek öne çıkan düğme kalır.
		await t.bekle(t.metin("Sonraki soru"));
		await t.bekle(q(".pb-content .pb-ex"));
		assert.deepEqual(await t.d(`[...document.querySelectorAll(".pb-content .pb-button-primary")].map((b) => b.innerText)`), ["Sonraki soru"]);
	});
	await adim("boşluğa yazılan uzun ve eşdeğer cevap bütünüyle görünür ve doğru sayılır", async () => {
		await t.git({ screen: "lessons", lesson: "cpp.c05-for-dongusu" });
		const kart = `document.querySelectorAll(".pb-ex")[1]`;
		const dugme = (ad) => `[...${kart}.querySelectorAll("button")].find((b) => b.innerText === "${ad}")`;
		await t.bekle(kart);
		for (let i = 0; i < 40 && !(await t.d(`!!${kart}.querySelector(".pb-code-inline")`)); i++) await t.tikla(dugme("Soruyu değiştir"));
		const [son, ad] = await t.d(`${kart}.innerText.match(/1'den (\\d+)'[^]*sayaç adı (\\w+)/).slice(1)`);
		await t.d(`${kart}.querySelector(".pb-code-inline").focus()`);
		await t.yaz(`int ${ad} = 1; ${son} >= ${ad}; ${ad} += 1`);
		assert.equal(await t.d(`(() => { const g = ${kart}.querySelector(".pb-code-inline"); return g.scrollWidth <= g.clientWidth; })()`), true, "cevap kutuya sığar");
		await t.tikla(dugme("Kontrol et"));
		assert.match(await t.d(`${kart}.querySelector(".pb-ex-result").innerText`), /^Doğru!/);
		await cek("esdeger-cevap");
	});
	await adim("dil denemesi: menü ve ana sayfa İngilizce çizilir, taşmaz; uygulamada dil seçeneği yoktur", async () => {
		await t.git({ screen: "start" });
		await t.bekle(q(".pb-hero button"));
		await t.d(`import("/src/dil/index.ts").then((m) => m.dilDene())`);
		await t.tikla(menu("Laboratuvarlar"));
		await t.tikla(menu("Home"));
		await t.bekle(`${q("h1")}?.innerText.startsWith("Hello, ")`);
		await t.bekle(q(".pb-hero button"));
		assert.match(await t.d(`${q(".pb-rail")}.innerText.replace(/\\s+/g, " ")`), /Home Courses Map Labs Code editor My notes Help Settings/);
		assert.equal(await t.d("document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight"), true);
		await cek("dil-denemesi");
		// Üç eğitimden birer ders: dil değişince anlatım İngilizce, kod ve alıştırmalar aynı kalır.
		for (const [id, ad] of [["cpp.c02-degiskenler", "Variables"], ["asm8086.a02-isaretci-indis", "Pointer and index registers"], ["tsql.t02-where", "WHERE and comparison operators"]]) {
			await t.git({ screen: "lessons", lesson: id });
			await t.bekle(q(".pb-yerimi"));
			const soru = `document.querySelectorAll(".pb-ex").length`;
			await t.bekle(q(".pb-ex"));
			const once = await t.d(soru);
			await t.d(`import("/src/dil/index.ts").then((m) => m.dilDene())`);
			await t.tikla(q(".pb-yerimi"));
			await t.bekle(`${q("h1")}?.innerText === ${JSON.stringify(ad)}`);
			assert.match(await t.d(`${q(".pb-lesson-page")}.innerText`), /Why learn this\?/);
			assert.equal(await t.d(soru), once);
			assert.equal(await t.d("document.documentElement.scrollWidth <= innerWidth"), true);
			await cek(`dil-ders-${id.split(".")[0]}`);
		}
		await t.git({ screen: "start" });
		await t.tikla(menu("Ayarlar"));
		assert.equal(await t.d(`/English|İngilizce/.test(${q(".pb-settings")}.innerText)`), false);
	});
	assert.deepEqual(t.hatalar, []);
	console.log("Kabul geçti.");
} catch (e) {
	if (klasor) await cek("hata").catch(() => {});
	throw e;
} finally {
	await t.kapat();
}
