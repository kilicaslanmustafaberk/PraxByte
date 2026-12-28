// Açılış geçişi (0131; taklit arka uç, görünmez Edge): hazır olmayı geciktirmez, bir kez oynar, kapatılabilir.
// Kullanım: node tools/acceptance/acilis.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const t = await taklitAc({ gorunum: { screen: "home" }, w: 1366, h: 768 });
const ortanca = (d) => d.toSorted((a, b) => a - b)[d.length >> 1];
try {
	// Katmanın ve uygulamanın çizildiği anlar sayfanın içinden ölçülür.
	await t.gonder("Page.addScriptToEvaluateOnNewDocument", { source: `if (location.protocol === "http:") {
		window.__acilis = { katman: null, hazir: null, bitti: null, sayi: 0 };
		new MutationObserver(() => {
			const a = __acilis, k = document.querySelector(".pb-acilis"), s = performance.now();
			if (k && a.katman === null) { a.katman = s; a.sayi++; a.odak = document.activeElement?.tagName; a.gizli = k.getAttribute("aria-hidden"); }
			if (a.hazir === null && document.querySelector(".pb-rail")) a.hazir = s;
			if (!k && a.katman !== null && a.bitti === null) a.bitti = s;
		}).observe(document, { childList: true, subtree: true }); }` });
	const ac = async (bekle = true) => {
		await t.d(`sessionStorage.removeItem("praxbyte.acildi")`);
		await t.git({ screen: "home" });
		await t.bekle(`document.querySelector(".pb-rail")`);
		if (bekle) await sleep(1100);
		return t.d("__acilis");
	};
	await ac();
	const acik = [];
	for (let i = 0; i < 5; i++) acik.push(await ac());
	for (const a of acik) {
		assert.equal(a.sayi, 1);
		assert.equal(a.gizli, "true");
		const sure = a.bitti - a.katman;
		assert.ok(sure >= 400 && sure <= 800, `geçiş ${Math.round(sure)} ms sürdü`);
		assert.ok(a.hazir < a.bitti, "uygulama geçişin bitmesini bekledi");
	}
	// Geçiş sürerken uygulama altta tıklanabilir ve katman beyaz değildir.
	await t.d(`sessionStorage.removeItem("praxbyte.acildi")`);
	await t.gonder("Page.reload");
	await t.bekle(`document.querySelector(".pb-acilis") && document.querySelector(".pb-rail")`, 2000);
	const an = await t.d(`(() => { const k = document.querySelector(".pb-acilis"); if (!k) return null; const b = document.querySelector(".pb-rail button").getBoundingClientRect(); return { renk: getComputedStyle(k).backgroundColor, alt: !!document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest(".pb-rail") }; })()`);
	if (an) assert.deepEqual(an, { renk: await t.d(`(() => { const e = document.body.appendChild(document.createElement("i")); e.style.background = "var(--bg)"; const r = getComputedStyle(e).backgroundColor; e.remove(); return r; })()`), alt: true });
	await t.bekle(`!document.querySelector(".pb-acilis")`);
	// Orta anın görüntüsü: geçiş durdurulup çizilir.
	await t.d(`(() => { const k = document.createElement("div"); k.className = "pb-acilis"; k.innerHTML = '<img src="' + document.querySelector(".pb-rail img, .pb-rail-logo img, img").src + '" alt=""><span>PraxByte</span>'; document.body.append(k); for (const a of k.getAnimations({ subtree: true })) { a.pause(); a.currentTime = 330; } })()`);
	await t.cek(join(ekran, "acilis-gecisi.png"));
	await t.d(`document.querySelector(".pb-acilis").remove()`);
	// Yenileme ve ekran geçişi geçişi yeniden oynatmaz.
	await t.git({ screen: "lessons" });
	await t.bekle(`document.querySelector(".pb-rail")`);
	await sleep(300);
	assert.equal((await t.d("__acilis")).sayi, 0);
	// Azaltılmış harekette hiç görünmez.
	await t.gonder("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
	assert.equal((await ac()).sayi, 0);
	await t.gonder("Emulation.setEmulatedMedia", { features: [] });
	// Ayarlar'dan kapatılınca görünmez; hazır olma süresi karşılaştırılır.
	await t.d(`document.querySelector('.pb-rail-ikincil[aria-label^="Ayarlar"]').click()`);
	await t.bekle(`document.querySelector("dialog[open]")`);
	await t.d(`[...document.querySelectorAll("dialog[open] button, dialog[open] [role=tab]")].find((b) => /^Erişilebilirlik|^Görünüm/.test(b.innerText.trim()))?.click()`);
	const kutu = `[...document.querySelectorAll("dialog[open] label")].find((l) => l.innerText.includes("Açılışta logoyu göster"))`;
	await t.bekle(kutu);
	await t.cek(join(ekran, "acilis-ayari.png"));
	await t.d(`(${kutu}.querySelector("input") ?? ${kutu}.control).click()`);
	await sleep(900);
	const kapali = [];
	for (let i = 0; i < 5; i++) {
		const a = await ac(false);
		assert.equal(a.sayi, 0, "kapatılan geçiş göründü");
		kapali.push(a);
	}
	const olcum = { acikHazirMs: Math.round(ortanca(acik.map((a) => a.hazir))), kapaliHazirMs: Math.round(ortanca(kapali.map((a) => a.hazir))), gecisMs: Math.round(ortanca(acik.map((a) => a.bitti - a.katman))) };
	writeFileSync(join(ekran, "acilis.json"), JSON.stringify({ ...olcum, acik, kapali }, null, 2));
	assert.ok(olcum.acikHazirMs - olcum.kapaliHazirMs < 100, `geçiş açılışı geciktirdi: ${JSON.stringify(olcum)}`);
	assert.deepEqual(t.hatalar, []);
	console.log("GEÇTİ  açılış geçişi", JSON.stringify(olcum));
} catch (e) {
	await t.cek(join(ekran, "acilis-hata.png")).catch(() => {});
	throw e;
} finally {
	await t.kapat();
}
