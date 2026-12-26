// 0.9.4 ders taraması (taklit arka uç). Dersin her biri açılır, kapalı bölümleri ve çözümleri açılır, etkileşimi yürütülür; konsol hatası
// olmadığı ve hiçbir parçanın ders sütunundan taşmadığı denetlenir. Geniş (1366) ve dar (900) pencere kullanılır.
// Kullanım: node tools/acceptance/ders-tarama.mjs <ekran>
import assert from "node:assert/strict";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import { ETKILESIMLI } from "../../apps/desktop/src/lessons/etkilesim/dersler.ts";
import { taklitAc } from "./cpp-taklit.mjs";

const PENCERE = 4;
const HAZIR = `document.querySelector(".pb-lesson-sources") && !document.querySelector("[data-yukleniyor]")`;
/** Kendi içinde kayan kod, tablo ve şekiller sayılmaz. */
const TASAN = `(() => {
	const p = document.querySelector(".pb-lesson-page").getBoundingClientRect();
	const kayan = (e) => {
		for (let a = e.parentElement; a; a = a.parentElement)
			if (/auto|scroll|hidden/.test(getComputedStyle(a).overflowX)) return !a.contains(document.querySelector(".pb-lesson-page"));
		return false;
	};
	return [...document.querySelectorAll(".pb-lesson-page *")]
		.filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > p.right + 3 && !e.closest("pre, svg") && !kayan(e); })
		.slice(0, 3).map((e) => e.tagName + "." + e.className);
})()`;
const COZUM = "/çözümü (göster|aç)/i";
const sorunlar = [];
let sayi = 0;
let acilan = 0;
let adim = 0;
await Promise.all([...Array(PENCERE).keys()].map(async (k) => {
	const w = k % 2 ? 1366 : 900;
	const t = await taklitAc({ gorunum: { screen: "start" }, w, h: 768 });
	let gorulen = 0;
	try {
		for (const l of CATALOG.filter((_, i) => i % PENCERE === k)) {
			await t.git({ screen: "lessons", lesson: l.id });
			await t.bekle(HAZIR);
			// Etkileşim ve alıştırmalar ayrı yüklenir; gelmeden sayılırsa tarama onları sessizce atlar.
			const etkilesimli = l.id in ETKILESIMLI;
			await t.bekle(`${etkilesimli ? `document.querySelector(".pb-et-kumanda") && ` : ""}[...document.querySelectorAll(".pb-lesson-page button")].filter((b) => ${COZUM}.test(b.innerText)).length === 3`);
			assert.equal(await t.d(`document.querySelector(".pb-lesson-page h1").innerText.length > 0`), true, l.id);
			await t.d(`document.querySelectorAll(".pb-lesson-page details:not([open])").forEach((d) => { d.open = true; }); 1`);
			// Alıştırmaların çözümü açılır, etkileşim sonuna kadar yürütülür.
			// Toplama beklemeden sonra yapılır; "x += await" paralel sekmelerin sayısını ezer.
			const cozum = await t.d(`(() => { const l = [...document.querySelectorAll(".pb-lesson-page button")].filter((b) => ${COZUM}.test(b.innerText)); l.forEach((b) => b.click()); return l.length; })()`);
			acilan += cozum;
			const ilerleyen = await t.d(`(async () => { let n = 0; for (; n < 60; n++) { const b = [...document.querySelectorAll(".pb-et-kumanda button")].find((x) => /^(İleri|Sonraki)/.test((x.innerText || x.ariaLabel || "").trim())); if (!b || b.disabled) break; b.click(); await new Promise((r) => setTimeout(r, 0)); } return n; })()`);
			adim += ilerleyen;
			if (cozum !== 3 || (etkilesimli && !ilerleyen)) sorunlar.push(`${l.id} (${w}): ${cozum} çözüm, ${ilerleyen} adım`);
			await new Promise((r) => setTimeout(r, 120));
			for (const x of await t.d(TASAN)) sorunlar.push(`${l.id} (${w}) taşan: ${x}`);
			for (const x of t.hatalar.slice(gorulen)) sorunlar.push(`${l.id} (${w}) konsol: ${String(x).slice(0, 200)}`);
			gorulen = t.hatalar.length;
			sayi++;
		}
	} finally { await t.kapat(); }
}));
assert.deepEqual(sorunlar, []);
assert.equal(sayi, CATALOG.length);
console.log(`geçti: ${sayi} ders, ${acilan} çözüm, ${adim} etkileşim adımı`);
