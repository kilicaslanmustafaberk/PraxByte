// 0.9.9: harita, süreç görseli ve başlıca ekranlar altı pencere boyunda ve dört ölçekte denenir (taklit arka uç, görünmez
// tarayıcı). Yatay taşma, haritada birbirinin üstüne binen ya da kesilen durak adı varsa test kalır.
// Laboratuvarlarda ayrıca düğmenin pencere dışında ya da kaydırılamayan bir alanın dışında kalması aranır.
// Kullanım: node tools/acceptance/boyutlar.mjs <ekran-klasörü> [genel|lab|yalniz=ad,ad]
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const ekran = process.argv[2];
mkdirSync(ekran, { recursive: true });
// Son dördü 1920×1080 ekranın %125, %150 ve %175 ölçeği ile 1366×768'in %125 ölçeğidir: CSS pikseli küçülür.
const BOYLAR = [[1366, 768], [1536, 864], [1600, 900], [1920, 1080], [2560, 1440], [2560, 1600], [1280, 720], [1097, 617], [1093, 614]];
const EKRANLAR = [
	["harita", { screen: "harita" }, ".pb-hs-alan .pb-metro-durak"],
	["surec", { screen: "lessons", lesson: "c.k00-derleme" }, ".pb-surec"],
	["ana", { screen: "start" }, "main h1"],
	["meslek", { screen: "lessons", bolum: "meslekler" }, "main h1"],
];
const LABLAR = [["clab"], ["cpplab"], ["pylab"], ["jslab"], ["weblab"], ["lab"], ["sqllab"], ["gitlab"], ["devrelab"]].map(([s]) => [s, { screen: s, editor: "codemirror" }, "main button"]);
/** Görünmesi gerekirken pencerenin ya da kaydırılamayan bir atasının dışında kalan düğmeler. */
const KESIK = `(() => {
	const l = [];
	for (const b of document.querySelectorAll("main button, main select, main input")) {
		const k = b.getBoundingClientRect();
		if (!k.width || !k.height || getComputedStyle(b).visibility === "hidden") continue;
		let sag = innerWidth, kayar = false;
		for (let e = b.parentElement; e; e = e.parentElement) {
			const o = getComputedStyle(e).overflowX;
			if (o === "auto" || o === "scroll") { kayar = true; break; }
			if (o === "hidden" || o === "clip") sag = Math.min(sag, e.getBoundingClientRect().right);
		}
		if (!kayar && k.right > sag + 2) l.push((b.innerText || b.getAttribute("aria-label") || b.name || b.tagName).slice(0, 30));
	}
	return l;
})()`;
const kume = process.argv[3];
const t = await taklitAc({ gorunum: { screen: "harita" } });
const liste = kume?.startsWith("yalniz=") ? [...EKRANLAR, ...LABLAR].filter(([ad]) => kume.slice(7).split(",").includes(ad)) : kume === "lab" ? LABLAR : kume === "genel" ? EKRANLAR : [...EKRANLAR, ...LABLAR];
const sorun = [];
try {
	for (const [ad, gorunum, oge] of liste) {
		const lab = LABLAR.some(([x]) => x === ad);
		await t.git(gorunum);
		await t.bekle(t.q(oge));
		// Tanınmayan ekran adı ana sayfaya düşer; o zaman sonuç bu ekran için sayılmaz.
		if (ad !== "ana") assert.equal(await t.d(`JSON.parse(sessionStorage.getItem("praxbyte.gorunum")).screen`), gorunum.screen, `${ad} açılmadı`);
		for (const [w, h] of BOYLAR) {
			await t.boyut(w, h);
			await sleep(250);
			const tasma = await t.d(`(() => { const k = document.scrollingElement; const m = document.querySelector("main"); return Math.max(k.scrollWidth - k.clientWidth, m ? m.scrollWidth - m.clientWidth : 0); })()`);
			if (tasma > 1) sorun.push(`${ad} ${w}x${h}: ${tasma} piksel yatay taşma`);
			if (lab) for (const x of await t.d(KESIK)) sorun.push(`${ad} ${w}x${h}: “${x}” kesiliyor`);
			if (ad === "harita") {
				await t.d(`([...document.querySelectorAll(".pb-hs-dugmeler button")].find((b) => b.innerText.trim() === "Ekrana sığdır" && !b.disabled)?.click(), true)`);
				await sleep(150);
				const c = await t.d(`(() => {
					const s = document.querySelector(".pb-hs-alan").getBoundingClientRect();
					const l = [...document.querySelectorAll(".pb-hs-alan .pb-metro-durak > text")].map((x) => [x.textContent, x.getBoundingClientRect()]);
					const r = l.filter(([, k]) => k.left < s.left - 1 || k.right > s.right + 1 || k.top < s.top - 1 || k.bottom > s.bottom + 1).map(([a]) => a + " kesiliyor");
					l.forEach(([a, k], i) => l.slice(i + 1).forEach(([b, m]) => { if (Math.min(k.right, m.right) - Math.max(k.left, m.left) > 2 && Math.min(k.bottom, m.bottom) - Math.max(k.top, m.top) > 2) r.push(a + " / " + b); }));
					return [...r, "yazı " + Math.round(l[0][1].height) + " px, alan " + Math.round(s.width) + "x" + Math.round(s.height)];
				})()`);
				const son = c.pop();
				console.log(`harita ${w}x${h}: ${son}`);
				for (const x of c) sorun.push(`harita ${w}x${h}: ${x}`);
			}
			if (ad === "surec") {
				await t.d(`(document.querySelector(".pb-surec").scrollIntoView({ block: "center" }), true)`);
				if (w === 1366) {
					const ilk = await t.d(t.q(".pb-surec [role=status]") + ".innerText");
					for (const _ of [1, 2]) await t.tikla(t.metin("İleri"));
					assert.notEqual(await t.d(t.q(".pb-surec [role=status]") + ".innerText"), ilk, "adım ilerlemedi");
				}
			}
			if ([1366, 1920, 1097].includes(w)) await t.cek(join(ekran, `${ad}-${w}.png`));
		}
	}
	// Aramadan seçilen durak görünür alanın ortasına gelir ve odağı alır.
	await t.git({ screen: "harita" });
	await t.boyut(1366, 768);
	await t.bekle(t.q(".pb-hs-alan .pb-metro-durak"));
	await t.deger(".pb-hs-ara input", "Yayın ve sunum");
	await t.tikla(t.q(".pb-hs-ara li button"));
	await sleep(300);
	const [uzak, odak] = await t.d(`(() => { const s = document.querySelector(".pb-hs-alan").getBoundingClientRect(); const k = document.querySelector(".pb-metro-durak[aria-pressed=true]").getBoundingClientRect(); return [k.left >= s.left && k.right <= s.right && k.top >= s.top && k.bottom <= s.bottom, document.activeElement?.getAttribute("data-durak")]; })()`);
	assert.ok(uzak, "seçilen durak alanın dışında kaldı");
	assert.equal(odak, "git-G06");
	assert.deepEqual(t.hatalar, []);
	assert.deepEqual(sorun, []);
	console.log("GEÇTİ  boyutlar");
} finally {
	await t.kapat();
}
