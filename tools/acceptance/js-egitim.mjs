// 0.9.5 JavaScript eğitimi (taklit arka uç, görünmez Edge). Laboratuvar, ders içi örnek, uygulama, proje, soru bankası,
// karşılaştırma ve hata rehberi gerçek motorla denenir. Kullanım: node tools/acceptance/js-egitim.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { UYGULAMALAR } from "../../apps/desktop/src/uygulamalar/js.ts";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const cek = (t, ad) => t.cek(join(ekran, `${ad}.png`));
const tasma = (t) => t.d(`document.documentElement.scrollWidth <= innerWidth`);
const konsol = (t) => t.d(`document.querySelector(".pb-js-konsol")?.innerText ?? ""`);
const durum = (t, yazi) => t.bekle(`document.querySelector(".pb-js-durum[role=status]")?.innerText.includes(${JSON.stringify(yazi)})`);
/** Editörün bütün metnini klavye gibi değiştirir. */
const editoreYaz = async (t, kod) => {
	await t.bekle(`document.querySelector(".pb-js-editor .cm-content")`);
	await t.d(`document.querySelector(".pb-js-editor .cm-content").focus()`);
	await t.gonder("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: 2, commands: ["selectAll"] });
	await t.gonder("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: 2 });
	await t.yaz(kod);
};
const calistir = (t) => t.tikla(t.metin("Çalıştır"));

async function lab() {
	const t = await taklitAc({ gorunum: { screen: "labs" }, w: 1366, h: 768 });
	try {
		await t.bekle(`/JavaScript/.test(document.body.innerText)`);
		await cek(t, "01-merkez");
		// Merkezdeki hazır örnek: 1 + 2 + 3 + 4 + 5.
		await t.tikla(`document.querySelector('[aria-label="Örnekle başla: JavaScript"]')`);
		await t.bekle(`document.querySelector(".pb-js-editor .cm-content")`);
		await calistir(t);
		await durum(t, "Program bitti.");
		assert.match(await konsol(t), /Toplam: 15/);
		await cek(t, "02-toplam");

		// Hata: açıklama, satıra gitme.
		await editoreYaz(t, "const a = 1;\nconsole.log(toplam);");
		await calistir(t);
		await durum(t, "hatayla durdu");
		assert.match(await konsol(t), /2\. satıra git[\s\S]*toplam is not defined/);
		await cek(t, "03-hata");

		// Sonsuz döngü kendiliğinden durur; arayüz bu sırada yanıt verir.
		await editoreYaz(t, "console.log('başladı');\nwhile (true) { }");
		await calistir(t);
		const b = Date.now();
		assert.equal(await t.d("1 + 1"), 2);
		assert.ok(Date.now() - b < 1000, "arayüz döngü sırasında dondu");
		await durum(t, "çok uzun süre çalıştı");
		await editoreYaz(t, "setInterval(() => console.log('tık'), 200);");
		await calistir(t);
		await t.bekle(`/tık/.test(document.querySelector(".pb-js-konsol").innerText)`);
		await t.tikla(t.metin("Durdur"));
		await durum(t, "Programı durdurdun");

		// Sayfa: HTML, tıklama, yerel kayıt ve yenilemeden sonra kalıcılık.
		await t.tikla(t.metin("Sayfa (HTML)"));
		await t.deger('.pb-js-panel textarea[aria-label="Sayfanın HTML kodu"]', "<button id='ekle'>Ekle</button><p>0</p>");
		await editoreYaz(t, "let n = Number(localStorage.getItem('n'));\nconst p = document.querySelector('p');\np.textContent = n;\ndocument.querySelector('#ekle').addEventListener('click', () => {\n  n++;\n  p.textContent = n;\n  localStorage.setItem('n', n);\n});");
		await calistir(t);
		await durum(t, "Program hazır");
		for (let i = 1; i <= 2; i++) {
			await t.tikla(`[...document.querySelectorAll(".pb-js-panel button")].find((b) => b.innerText.trim() === "Ekle")`);
			await t.bekle(`[...document.querySelectorAll(".pb-js-panel p")].some((x) => x.innerText.trim() === "${i}")`);
		}
		await cek(t, "04-sayfa");
		await new Promise((r) => setTimeout(r, 900));
		await t.git();
		await t.bekle(`/localStorage.getItem/.test(document.querySelector(".pb-js-editor .cm-content")?.innerText ?? "")`);
		await calistir(t);
		await t.bekle(`[...document.querySelectorAll(".pb-js-panel p")].some((x) => x.innerText.trim() === "2")`);

		// Ders örneği yeni dosya olarak açılır.
		await t.d(`document.querySelectorAll(".pb-js-ornekler details").forEach((x) => { x.open = true; })`);
		await t.tikla(`[...document.querySelectorAll(".pb-js-ornekler button")].find((b) => b.innerText.trim() === "Closure")`);
		await t.bekle(`document.querySelector("#pb-js-baslik").innerText !== "Sayıların toplamı"`);
		await calistir(t);
		await t.bekle(`/Program (bitti|hazır)/.test(document.querySelector(".pb-js-durum[role=status]")?.innerText ?? "")`);

		for (const [w, h] of [[1024, 640], [1366, 768], [1920, 1080], [2560, 1600]]) {
			await t.boyut(w, h);
			await new Promise((r) => setTimeout(r, 200));
			assert.ok(await tasma(t), `lab ${w}x${h} yana taşıyor`);
			const o = await t.d(`(() => { const e = document.querySelector(".pb-js-editor").getBoundingClientRect(), k = document.querySelector(".pb-js-konsol").getBoundingClientRect(); return { ey: e.height, eg: e.width, kt: k.top, h: innerHeight }; })()`);
			assert.ok(o.ey >= 180 && o.eg >= 300 && o.kt < o.h, `${w}x${h} ${JSON.stringify(o)}`);
			await cek(t, `05-lab-${w}x${h}`);
		}
		assert.deepEqual(t.hatalar, []);
	} finally {
		await t.kapat();
	}
}

async function ders() {
	const t = await taklitAc({ gorunum: { screen: "lessons", egitim: "javascript" }, w: 1366, h: 768 });
	try {
		await t.bekle(`/JavaScript/.test(document.querySelector("h1")?.innerText ?? "")`);
		await cek(t, "10-egitim");
		await t.git({ screen: "lessons", lesson: "javascript.j08-dom" });
		await t.bekle(`document.querySelector(".pb-js-ornek")`);
		assert.ok(await tasma(t));
		await t.tikla(`document.querySelector(".pb-js-ornek .pb-button-primary")`);
		await t.bekle(`/Program (bitti|hazır)/.test(document.querySelector(".pb-js-durum")?.innerText ?? "")`);
		await t.d(`document.querySelector(".pb-js-ornek").scrollIntoView(); 1`);
		await cek(t, "11-ders-ornegi");
		// Kodu yerinde değiştirme.
		await t.git({ screen: "lessons", lesson: "javascript.j00-ilk-program" });
		await t.tikla(t.metin("Kodu değiştir"));
		await t.deger(".pb-js-duzenle", "console.log(6 * 7);");
		await t.tikla(`document.querySelector(".pb-js-duzenle").closest(".pb-js-ornek").querySelector(".pb-button-primary")`);
		await t.bekle(`/(^|\\n)42\\n/.test(document.querySelector(".pb-js-konsol")?.innerText ?? "")`);
		await t.tikla(`document.querySelector(".pb-js-duzenle").closest(".pb-js-ornek").querySelector(".pb-js-dugmeler button:last-child")`);
		await t.bekle(`/6 \\* 7/.test(document.querySelector(".pb-js-editor .cm-content")?.innerText ?? "")`);
		assert.deepEqual(t.hatalar, []);
	} finally {
		await t.kapat();
	}
}

async function uygulama() {
	const u = UYGULAMALAR[0];
	const t = await taklitAc({ gorunum: { screen: "lessons", egitim: "javascript", sekme: "uygulamalar" }, w: 1366, h: 768 });
	try {
		await t.tikla(`document.querySelector('[data-uygulama="${u.id}"] button')`);
		await t.bekle(t.q(".pb-uyg-alan"));
		await t.tikla(t.metin("Kodumu denetle"));
		await t.bekle(`document.querySelector(".pb-uyg-sonuc [data-durum=kaldi]")`);
		await t.deger(".pb-uyg-alan", u.cozum.join("\n"));
		await t.tikla(t.metin("Kodumu denetle"));
		await t.bekle(`document.querySelector(".pb-uyg-sonuc p[data-durum=gecti]")`);
		await t.d(`document.querySelector(".pb-uyg-sonuc").scrollIntoView({ block: "center" }); 1`);
		await cek(t, "20-uygulama");
		await t.deger(".pb-uyg-alan", "function (");
		await t.tikla(t.metin("Kodumu denetle"));
		await t.bekle(`/1\\. satır/.test(document.querySelector(".pb-uyg-sonuc").innerText)`);
		assert.ok(await tasma(t));
		await t.tikla(t.metin("Laboratuvarda dene"));
		await t.bekle(`/function \\(/.test(document.querySelector(".pb-js-editor .cm-content")?.innerText ?? "")`);
		assert.deepEqual(t.hatalar, []);
	} finally {
		await t.kapat();
	}
}

async function digerleri() {
	const t = await taklitAc({ gorunum: { screen: "lessons", egitim: "javascript", bolum: "sorular" }, w: 1366, h: 768 });
	try {
		await t.tikla(t.q(".pb-soru-kartlar button"));
		await t.bekle(t.q(".pb-soru-kod input"));
		await cek(t, "30-soru");
		await t.git({ screen: "lessons", egitim: "javascript", bolum: "hatalar" });
		await t.bekle(t.q(".pb-hata-madde"));
		await t.deger(".pb-hata-ara input", "x is not a function");
		await t.bekle(`document.querySelectorAll(".pb-hata-madde").length >= 1 && document.querySelector(".pb-hata-ornek")`);
		await cek(t, "31-hata-rehberi");
		await t.git({ screen: "lessons", egitim: "javascript", bolum: "karsilastirma" });
		await t.bekle(`[...document.querySelectorAll(".pb-kars-dil h3")].some((x) => x.innerText === "JavaScript")`);
		for (const [w, h] of [[1024, 640], [1920, 1080]]) {
			await t.boyut(w, h);
			assert.ok(await tasma(t), `karşılaştırma ${w}`);
			await cek(t, `32-karsilastirma-${w}`);
		}
		assert.deepEqual(t.hatalar, []);
	} finally {
		await t.kapat();
	}
}

/** Adım adım izleme: satır vurgusu, değişken tablosu, ortak nesne, olay döngüsü ve izlenemeyen kod. */
async function izleme() {
	const t = await taklitAc({ gorunum: { screen: "jslab" }, w: 1366, h: 768 });
	const panel = () => t.d(`document.querySelector(".pb-js-panel").innerText`);
	const izle = async () => {
		await t.tikla(t.metin("Adım adım izle"));
		await t.bekle(`document.querySelector(".pb-iz-denetim")`);
	};
	const ileri = () => t.tikla(t.metin("Sonraki adım"));
	const vurgu = () => t.d(`document.querySelector(".cm-content .cm-pb-step")?.innerText ?? ""`);
	try {
		await editoreYaz(t, "let a = 5;\nlet b = 10;\nlet toplam = a + b;\nconsole.log(toplam);");
		await izle();
		assert.match(await panel(), /Adım 1 \/ 5[\s\S]*Sırada 1\. satır[\s\S]*henüz oluşmadı/);
		for (let i = 0; i < 3; i++) await ileri();
		assert.match(await panel(), /Sırada 4\. satır[\s\S]*toplam oluştu: 15/);
		assert.match(await vurgu(), /console\.log/);
		await cek(t, "06-adimlar");
		await t.tikla(t.metin("Önceki adım"));
		assert.match(await panel(), /Sırada 3\. satır/);

		await editoreYaz(t, "const a = { n: [1] };\nconst b = a;\nb.n.push(2);\nconsole.log(a);");
		assert.equal(await t.d(`!!document.querySelector(".pb-iz-denetim")`), false, "kod değişince eski kayıt kapanır");
		await izle();
		for (let i = 0; i < 3; i++) await ileri();
		assert.match(await panel(), /nesne 2 değişti/);
		await cek(t, "07-nesneler");

		await editoreYaz(t, 'console.log("A");\nsetTimeout(() => {\n  console.log("B");\n}, 0);\nPromise.resolve().then(() => {\n  console.log("C");\n});\nconsole.log("D");');
		await izle();
		for (let i = 0; i < 5; i++) await ileri();
		assert.match(await panel(), /Mikro görev[\s\S]*Bekleyen zamanlayıcılar/);
		await cek(t, "08-olay-dongusu");
		for (const [w, h] of [[1024, 640], [1920, 1080]]) {
			await t.boyut(w, h);
			assert.ok(await tasma(t), `izleme ${w}`);
			await cek(t, `08-olay-dongusu-${w}`);
		}
		await editoreYaz(t, "let a = ;");
		await t.tikla(t.metin("Adım adım izle"));
		await t.bekle(`/yazım hatası/.test(document.querySelector(".pb-js-panel").innerText)`);
		await t.tikla(t.metin("Çıktıyı temizle"));
		assert.deepEqual(t.hatalar, []);
	} finally {
		await t.kapat();
	}
}

const secilen = process.argv[3];
const AKIS = { lab, izleme, ders, uygulama, digerleri };
const l = await Promise.allSettled(Object.entries(AKIS).filter(([k]) => !secilen || k === secilen).map(([k, f]) => f().catch((e) => { throw Error(k, { cause: e }); })));
const h = l.filter((x) => x.status === "rejected");
for (const x of h) console.error(x.reason.message, x.reason.cause);
if (h.length) process.exitCode = 1;
else console.log(`JavaScript eğitimi: ${l.length} akış geçti`);
