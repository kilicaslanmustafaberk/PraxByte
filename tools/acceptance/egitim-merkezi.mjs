// 0.9.0 arayüz sınaması (taklit arka uç): merkez sekmeleri, öğrenme haritası, ders panelleri ve odak modu.
// Kullanım: node tools/acceptance/egitim-merkezi.mjs <ekran-klasörü> [senaryo…]
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { sleep, taklitAc } from "./cpp-taklit.mjs";
import { PANEL_AC } from "./lab-cdp.mjs";

const ekran = resolve(process.argv[2]);
const FOR = "cpp.c05-for-dongusu";
const ders = (lesson, w = 1920, h = 1080) => taklitAc({ gorunum: { screen: "lessons", lesson }, w, h });
const alan = `document.querySelector(".pb-lessons")`;
const panel = `document.querySelector("#pb-ders-sag")`;
const sol = `document.querySelector("#pb-ders-sol")`;
const dugme = (ad) => `document.querySelector('.pb-header [aria-label="${ad}"]')`;
const adimYazisi = `document.querySelector(".pb-demo-regs caption")?.innerText`;
const odakta = (t) => t.d(`(() => { const e = document.activeElement; return e.dataset.modul ?? e.id ?? e.tagName; })()`);
const ok = async (t, key) => {
	const kod = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Home: 36, End: 35, Tab: 9 }[key];
	for (const type of ["keyDown", "keyUp"]) await t.gonder("Input.dispatchKeyEvent", { type, key, code: key, windowsVirtualKeyCode: kod });
	await sleep(120);
};
/** Ekranın üstünde görünen ilk paragraf ve yeri. */
const okunan = (t) => t.d(`(() => { const u = ${alan}.getBoundingClientRect().top; const e = [...document.querySelectorAll(".pb-lesson-section > p")].find((x) => x.getBoundingClientRect().bottom > u + 1); return { metin: e.innerText.slice(0, 60), y: Math.round(e.getBoundingClientRect().top - u) }; })()`);

async function odak() {
	const t = await ders(FOR);
	try {
		await t.bekle(PANEL_AC);
		await t.bekle(`${panel} && ${sol}`);
		await t.tikla(t.metin("Sonraki adım"));
		await t.tikla(t.metin("Sonraki adım"));
		// Ders notuna yazılan ve henüz kaydedilmemiş metin panel değişince kaybolmaz.
		await t.d(`document.querySelector(".pb-ders-notu summary").click()`);
		await t.bekle(`document.querySelector(".pb-ders-notu-metin")`);
		await t.d(`document.querySelector(".pb-ders-notu-metin").focus()`);
		await t.yaz("odakta da dursun");
		// 0.9.1: etkileşimli anlatım panel genişliğine göre yeniden dizilir; içindeyken de okuma yeri kaymaz.
		await t.bekle(`document.querySelector(".pb-et-anlatim")`);
		const kutuYeri = () => t.d(`Math.round(document.querySelector(".pb-et-anlatim").getBoundingClientRect().top - ${alan}.getBoundingClientRect().top)`);
		await t.d(`${alan}.scrollTop += document.querySelector(".pb-et-anlatim").getBoundingClientRect().top - ${alan}.getBoundingClientRect().top + 20`);
		await sleep(400);
		const kutu = await kutuYeri();
		await t.tikla(t.metin("Odak modu"));
		await t.bekle(t.metin("Odak modundan çık"));
		assert.ok(Math.abs((await kutuYeri()) - kutu) <= 3, "etkileşimli anlatımda okuma yeri korunur");
		await t.tikla(t.metin("Odak modundan çık"));
		await t.bekle(PANEL_AC);
		await t.bekle(`${panel} && ${sol}`);
		await t.d(`document.querySelector(".pb-et ~ .pb-lesson-section > p").scrollIntoView({ block: "start" })`);
		await sleep(400);
		const once = await okunan(t);
		await t.tikla(t.metin("Odak modu"));
		await t.bekle(t.metin("Odak modundan çık"));
		assert.deepEqual(await t.d(`[!!${panel}, !!${sol}, document.querySelector(".pb-rail").offsetWidth, document.querySelector(".pb-statusbar").offsetHeight]`), [false, false, 0, 0]);
		const icinde = await okunan(t);
		assert.equal(icinde.metin, once.metin, "okunan paragraf aynı");
		assert.ok(Math.abs(icinde.y - once.y) <= 3, `okuma yeri ${once.y} → ${icinde.y}`);
		assert.match(await t.d(adimYazisi), /Adım 2/);
		assert.equal(await t.d(`document.querySelector(".pb-ders-notu-metin").value`), "odakta da dursun");
		assert.ok(await t.d(`document.querySelector(".pb-lesson-page .pb-lesson-marks") !== null`), "ders sonu düğmeleri yazının içinde");
		assert.equal(await t.d(`!!document.fullscreenElement`), false, "odak modu tam ekran değildir");
		await t.cek(join(ekran, "odak-modu.png"));
		// ESC önce odak modundan çıkar, ders açık kalır; ikinci ESC eskisi gibi bir üst sayfaya döner.
		await t.tus("Escape");
		await t.bekle(PANEL_AC);
		await t.bekle(`${panel} && ${sol}`);
		const sonra = await okunan(t);
		assert.equal(sonra.metin, once.metin);
		assert.ok(Math.abs(sonra.y - once.y) <= 3, `dönüşte okuma yeri ${once.y} → ${sonra.y}`);
		assert.match(await t.d(adimYazisi), /Adım 2/);
		await t.tus("Escape");
		await t.bekle(`document.querySelector('.pb-egitim[data-egitim="cpp"]')`);
		assert.deepEqual(t.hatalar, []);
		return "odak modu: paneller gizlenir ve geri gelir; okuma yeri, izleme adımı ve yazılan not korunur; ESC sırası doğru";
	} finally { await t.kapat(); }
}

async function paneller() {
	const t = await ders(FOR);
	try {
		await t.bekle(PANEL_AC);
		await t.bekle(`${panel} && ${sol}`);
		// Panel ve anlatım aynı örneği gösterir.
		const kod = (s) => t.d(`[...document.querySelectorAll(${JSON.stringify(`${s} .pb-code`)})][0].innerText`);
		assert.equal(await kod("#pb-ders-sag"), await kod(".pb-lesson-section"));
		await t.bekle(`${panel}.innerText.includes("for satırının üç bölümü")`);
		for (let i = 0; i < 7; i++) await t.tikla(t.metin("Sonraki adım"));
		assert.match(await t.d(`document.querySelector(".pb-akis svg").getAttribute("aria-label")`), /Şu an: güncelleme, koşul, koşul yanlış\./);
		assert.match(await t.d(`${panel}.innerText.replace(/\\s+/g, " ")`), /i 3 4 · değişti.*Tur 1 Tur 2 Tur 3/);
		await t.cek(join(ekran, "ders-paneli.png"));
		// Farklı örnek yalnız öğrenci seçince açılır; adı görünür.
		const ikinci = await t.d(`document.querySelector(".pb-ornek-secim select").options[1].text`);
		await t.d(`(() => { const e = document.querySelector(".pb-ornek-secim select"); e.selectedIndex = 1; e.dispatchEvent(new Event("change", { bubbles: true })); })()`);
		await sleep(100);
		assert.equal(await t.d(`document.querySelector(".pb-ornek-secim select").selectedOptions[0].text`), ikinci);
		// Ayırıcı klavyeyle çalışır ve genişlik kaydedilir.
		const en = await t.d(`${panel}.offsetWidth`);
		await t.d(`document.querySelector('[role=separator][aria-label="Çalışma panelinin genişliği"]').focus()`);
		for (let i = 0; i < 4; i++) await ok(t, "ArrowLeft");
		const yeni = await t.d(`${panel}.offsetWidth`);
		assert.ok(yeni > en, `${en} → ${yeni}`);
		await t.tikla(dugme("Çalışma paneli"));
		assert.equal(await t.d(`!!${panel}`), false);
		assert.ok(await t.d(`!!document.querySelector(".pb-lesson-page .pb-ornek")`), "panel kapanınca örnek yazının içinde");
		await t.tikla(dugme("Çalışma paneli"));
		assert.equal(await t.d(`${panel}.offsetWidth`), yeni);
		await t.tikla(dugme("Ders listesi"));
		assert.equal(await t.d(`!!${sol}`), false);
		// Ders değişince ve daralınca anlatım sıkışmaz.
		await t.tikla(dugme("Ders listesi"));
		for (const [w, h] of [[1280, 720], [1100, 700], [800, 700], [640, 600]]) {
			await t.boyut(w, h);
			await sleep(200);
			const s = await t.d(`({ t: ${alan}.scrollWidth - ${alan}.clientWidth, o: ${alan}.clientWidth, p: !!${panel} })`);
			assert.ok(s.t <= 0, `${w}: yana taşma ${s.t}`);
			if (s.p) assert.ok(s.o >= 460, `${w}: anlatım ${s.o}`);
		}
		await t.cek(join(ekran, "ders-dar.png"));
		assert.deepEqual(t.hatalar, []);
		return "paneller: aynı örnek, akış şeması, adlı seçim, klavyeyle genişlik, kapatma, dar pencere";
	} finally { await t.kapat(); }
}

async function cekmece() {
	const t = await ders(FOR, 1000, 700);
	try {
		await t.bekle(`document.querySelector("#pb-lesson-title")`);
		assert.equal(await t.d(`!!document.querySelector(".pb-ders-sol")`), false);
		await t.d(`${dugme("Ders listesi")}.focus()`);
		await t.tikla(dugme("Ders listesi"));
		await t.bekle(`document.querySelector(".pb-cekmece")?.contains(document.activeElement)`);
		await t.cek(join(ekran, "ders-cekmece.png"));
		await t.tus("Escape");
		await t.bekle(`!document.querySelector(".pb-cekmece")`);
		assert.equal(await t.d(`document.activeElement === ${dugme("Ders listesi")}`), true, "odak düğmeye döner");
		assert.ok(await t.d(`!!document.querySelector("#pb-lesson-title")`), "ESC yalnız listeyi kapatır");
		await t.tikla(dugme("Ders listesi"));
		await t.tikla(`document.querySelector('.pb-cekmece [data-ders="cpp.c05-ic-ice-donguler"]')`);
		await t.bekle(`document.querySelector("#pb-lesson-title")?.innerText === "İç içe döngüler" && !document.querySelector(".pb-cekmece")`);
		await t.tikla(`document.querySelector('.pb-komsu-ders[data-yon="onceki"]')`);
		await t.bekle(`document.querySelector("#pb-lesson-title")?.innerText === "for döngüsü"`);
		assert.equal(await t.d(`${alan}.scrollTop`), 0);
		assert.deepEqual(t.hatalar, []);
		return "ders listesi dar pencerede üstte açılır; ESC, odak dönüşü, ders seçimi, önceki ders";
	} finally { await t.kapat(); }
}

async function harita() {
	const t = await taklitAc({ gorunum: { screen: "lessons", egitim: "cpp", sekme: "genel" } });
	try {
		await t.bekle(`document.querySelector("#pb-sekme-genel")`);
		await t.d(`document.querySelector("#pb-sekme-genel").focus()`);
		await ok(t, "ArrowRight");
		await ok(t, "ArrowRight");
		assert.equal(await odakta(t), "pb-sekme-harita");
		await t.bekle(`document.querySelectorAll(".pb-harita-modul").length === 24`);
		// Sekme durağı tektir; oklar komşu modüle gider, hiçbir modül kilitli değildir.
		assert.equal(await t.d(`document.querySelectorAll('.pb-harita-modul[tabindex="0"]').length`), 1);
		assert.equal(await t.d(`document.querySelectorAll(".pb-harita-modul:disabled, .pb-harita-modul[aria-disabled=true]").length`), 0);
		await t.d(`document.querySelector('.pb-harita-modul[tabindex="0"]').focus()`);
		await ok(t, "ArrowRight");
		assert.equal(await odakta(t), "C01");
		await ok(t, "End");
		assert.equal(await odakta(t), "C23");
		await t.tikla(`document.querySelector('[data-modul="C05"]')`);
		const yazi = await t.d(`document.querySelector(".pb-harita-secili").innerText`);
		assert.match(yazi, /Döngüler/);
		assert.match(yazi, /for döngüsü/);
		// Bağlar yalnız renkle değil yazıyla da belirtilir.
		assert.ok(await t.d(`[...document.querySelectorAll(".pb-harita-modul[data-bag]")].every((e) => /Önce|Sonra/.test(e.innerText))`));
		await t.cek(join(ekran, "harita.png"));
		// Tamamlanmamış hazırlık dersleri ve modülün kullanıldığı işler; ikisi de tıklanır.
		await t.bekle(`document.querySelector(".pb-harita-secili").innerText.includes("Bu modülü nerede kullanırsın?")`);
		const isler = await t.d(`document.querySelector(".pb-harita-secili").innerText`);
		assert.match(isler, /Henüz tamamlamadığın hazırlık dersleri/);
		assert.match(isler, /(Çalışma|Proje): \S/);
		assert.doesNotMatch(isler, /tekrar etmen yararlı/, "yanlışı olmayan öğrenciye tekrar önerilmez");
		await t.tikla(`document.querySelector('.pb-harita-secili [data-ders="${FOR}"]')`);
		await t.bekle(`document.querySelector("#pb-lesson-title")`);
		await t.tikla(`document.querySelector('.pb-gezinme [aria-label^="Geri"]')`);
		await t.bekle(`document.querySelector('[data-modul="C05"][aria-pressed="true"]')`);
		for (const w of [1100, 700]) {
			await t.boyut(w, 800);
			// Yoğun bilgisayarda yerleşim geç biter; taşma kalıcıysa bekleme zaman aşımıyla kalır.
			await t.bekle(`innerWidth === ${w} && ${alan}.scrollWidth <= ${alan}.clientWidth`);
		}
		await t.tikla(t.metin("Liste olarak göster"));
		await t.bekle(`document.querySelectorAll(".pb-seviyeler .pb-ders-satiri").length === 90`);
		assert.deepEqual(t.hatalar, []);
		return "harita: sekme ve ok tuşları, bağlar, dersten dönüşte seçim, dar pencere, liste görünümü";
	} finally { await t.kapat(); }
}

/** Her dilden derslerde panel ile anlatım aynı örneği anlatır; hata ve taşma yoktur. */
async function diller() {
	const t = await ders("asm8086.a04-add");
	try {
		for (const id of ["asm8086.a04-add", "asm8086.a11-xlat", "cpp.c12-sinif-nesne", "cpp.c06-diziler", "tsql.t06-inner-join", "tsql.t09-update", "tsql.t00-null"]) {
			await t.git({ screen: "lessons", lesson: id });
			await t.bekle(`document.querySelector("#pb-lesson-title")`).catch(() => { throw Error(`${id} açılmadı`); });
			await sleep(200);
			const s = await t.d(`(() => { const p = ${panel}; const ad = p?.querySelector(".pb-ornek-ad strong")?.innerText ?? p?.querySelector(".pb-ornek-secim select")?.selectedOptions[0].text; const b = [...document.querySelectorAll(".pb-lesson-page h2, .pb-lesson-page h3")].map((e) => e.innerText); return { ad, var: !p || b.some((x) => x.includes(ad.replace(" (yalnız kod ve çıktı)", ""))), t: ${alan}.scrollWidth - ${alan}.clientWidth }; })()`);
			assert.ok(s.var, `${id}: “${s.ad}” anlatımda yok`);
			assert.ok(s.t <= 0, `${id}: yana taşma`);
		}
		assert.deepEqual(t.hatalar, []);
		return "üç dilde paneldeki örneğin adı ve karşılığı anlatımda var";
	} finally { await t.kapat(); }
}

const senaryolar = { odak, paneller, cekmece, harita, diller };
const istenen = process.argv.slice(3);
const r = await Promise.allSettled(Object.entries(senaryolar).filter(([a]) => !istenen.length || istenen.includes(a)).map(([ad, f]) => f().catch((e) => { throw Error(`${ad}: ${e.message}`); })));
for (const x of r) console.log(x.status === "fulfilled" ? `GEÇTİ  ${x.value}` : `KALDI  ${x.reason.message}`);
process.exit(r.some((x) => x.status === "rejected") ? 1 : 0);
