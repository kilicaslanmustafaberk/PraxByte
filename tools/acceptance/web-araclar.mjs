// Etkileşimli web araçlarının ve HTML/CSS yollarının görünmez testi (0.9.6).
// Kullanım: node tools/acceptance/web-araclar.mjs <ekran-klasörü>. Ölçüler gerçek çizimden okunur.
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
const t = await taklitAc({ gorunum: { screen: "lessons" }, w: 1440, h: 900 });
const deger = (etiket, v, n = 0) => t.d(`(() => {
	const l = [...document.querySelectorAll(".pb-arac-alan label, .pb-arac-ayar > label")].filter((x) => x.innerText.trim() === ${JSON.stringify(etiket)})[${n}];
	const e = document.getElementById(l.htmlFor);
	Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(v)});
	e.dispatchEvent(new Event(e.localName === "select" ? "change" : "input", { bubbles: true }));
})()`);
const sayfa = `document.querySelector(".pb-onizleme iframe").contentDocument`;
const kutu = (sec) => t.d(`(() => { const r = ${sayfa}.querySelector(${JSON.stringify(sec)}).getBoundingClientRect(); return { x: r.x, y: r.y, g: r.width, h: r.height }; })()`);
const bekle = (kosul) => t.bekle(`(() => { const d = ${sayfa}; const k = (s) => d.querySelector(s).getBoundingClientRect(); return ${kosul} || null; })()`);
const arac = async (ad) => { await t.tikla(`[...document.querySelectorAll(".pb-web-araclar > .pb-js-sekme button")].find((b) => b.innerText.trim() === ${JSON.stringify(ad)})`); };
const icerir = (s) => t.bekle(`${t.q(".pb-lesson-page")}.innerText.includes(${JSON.stringify(s)})`);
try {
	// Yollar: seçim sürer, ders sayısı değişir, kayıtlar aynı kalır.
	await t.git({ screen: "lessons", egitim: "web" });
	await t.bekle(t.q(".pb-yollar button"));
	assert.equal(await t.d(`document.querySelectorAll(".pb-yollar button").length`), 3);
	await t.cek(join(ekran, "web-yollar.png"));
	await t.tikla(t.q(".pb-yollar button")); // HTML
	await t.bekle(t.metin("Bütün dersleri göster (28)"));
	await t.git({ screen: "lessons", egitim: "web" });
	await t.bekle(t.metin("Bütün dersleri göster (28)"));
	await t.tikla(`document.querySelectorAll(".pb-yollar button")[1]`); // CSS
	await t.bekle(t.metin("Bütün dersleri göster (43)"));
	await t.git({ screen: "lessons", egitim: "web", sekme: "harita" });
	await t.bekle(`document.querySelector("#pb-sekme-icerik")?.innerText.includes("Seçiciler") || null`);
	await t.cek(join(ekran, "web-yol-css-harita.png"));

	await t.git({ screen: "lessons", egitim: "web", bolum: "web-araclari" });
	await bekle(`k(".kart").width === 252`);
	await icerir("sayfada kapladığı yer 300 piksel");
	await deger("box-sizing", "border-box");
	await bekle(`k(".kart").width === 200`);
	await icerir("içeriğe kalan 148");
	assert.ok(await t.d(`document.querySelectorAll(".pb-arac-gorev [data-tamam]").length`) >= 1);
	await t.cek(join(ekran, "arac-kutu.png"));

	await arac("Flexbox");
	await deger("justify-content", "space-between");
	await bekle(`Math.abs(k(".kutu:last-child").right - (k(".kap").right - 2)) < 1`);
	await deger("flex-grow", "1");
	await bekle(`k(".secili").width > 200`);
	assert.equal(await t.d(`document.getElementById([...document.querySelectorAll(".pb-arac-alan label")].find((l) => l.innerText === "align-content").htmlFor).disabled`), true);
	await deger("order", "-1"); await bekle(`k(".secili").x < k(".kutu").x`);
	await t.cek(join(ekran, "arac-flex.png"));

	await arac("Grid");
	await deger("grid-column", "1 / -1"); await deger("grid-row", "1");
	await bekle(`Math.abs(k(".secili").width - (k(".kap").width - 4)) < 1`);
	await t.cek(join(ekran, "arac-grid.png"));

	await arac("Konumlandırma");
	await deger("position", "absolute"); await deger("top", "20"); await deger("left", "20");
	await bekle(`Math.abs(k(".secili").x - k(".kap").x - 22) < 1`);
	await deger("Kapsayıcının position değeri", "static"); await bekle(`k(".secili").x === 20`);
	await deger("position", "sticky"); await deger("top", "0");
	await t.d(`${sayfa}.documentElement.scrollTop = 130`); await bekle(`Math.abs(k(".secili").y) < 1`);
	await t.cek(join(ekran, "arac-konum.png"));

	await arac("Renk");
	await deger("HEX", "#777777"); await icerir("Karşıtlık 4,47 : 1"); await icerir("Yetersiz");
	await t.tikla(t.metin("Bu rengi kullan")); await bekle(`d.defaultView.getComputedStyle(d.querySelector(".kart")).color !== "rgb(119, 119, 119)"`);
	await deger("HEX", "#zz"); await icerir("3 ya da 6 hane");
	await t.cek(join(ekran, "arac-renk.png"));

	await arac("Ekrana uyum");
	for (const [g, n] of [["375", 1], ["768", 2], ["1280", 4]]) {
		await deger("Ekran genişliği", g);
		await bekle(`d.defaultView.innerWidth === ${g} && d.defaultView.getComputedStyle(d.querySelector(".kartlar")).gridTemplateColumns.split(" ").length === ${n}`);
	}
	await t.cek(join(ekran, "arac-ekran.png"));

	await arac("Öğe ağacı");
	await t.tikla(`[...document.querySelectorAll(".pb-web-agac button")].find((b) => b.innerText.startsWith("p.not"))`);
	await t.bekle(t.q(".pb-onizleme-isaret")); await icerir("Görünen genişlik");
	await t.d(`${sayfa}.querySelector("h2").click()`);
	await t.bekle(`document.querySelector('.pb-web-agac button[aria-pressed="true"]')?.innerText.startsWith("h2") || null`);
	await t.cek(join(ekran, "arac-agac.png"));
	await t.tikla(t.metin("Laboratuvarda aç"));
	await t.bekle(`document.querySelector(".pb-onizleme iframe")?.contentDocument?.querySelector("#saat")`);
	assert.deepEqual(t.hatalar ?? [], []);
	console.log("GEÇTİ: yollar ve yedi araç");
} finally {
	await t.kapat();
}
