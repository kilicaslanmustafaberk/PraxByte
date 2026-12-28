// Bellek görevi ve yer ayrıntısı (0128; taklit arka uç, görünmez Edge). Kayıt gerçek derleyici ve koşucudan gelir.
// Kullanım: node tools/acceptance/bellek-gorevi.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { izliC } from "../../apps/desktop/src/bellek/cIzle.ts";
import { izliCpp } from "../../apps/desktop/src/bellek/cppIzle.ts";
import { BELLEK_GOREVLERI } from "../../apps/desktop/src/bellek/gorevler.ts";
import { cCalistir } from "../egitim/c-arac.mjs";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const [adres, vektor] = [BELLEK_GOREVLERI[2], BELLEK_GOREVLERI.at(-1)];
const { sonuclar: [c, cpp] } = await cCalistir([{ kod: izliC(adres.kod) }, { kod: izliCpp(vektor.kod), dil: "cpp" }]);
assert.ok(c.derlendi && cpp.derlendi);
const t = await taklitAc({ izin: true, gorunum: { screen: "clab" }, w: 1600, h: 900, dosyalar: {} });
const git = (n) => t.d(`(() => { const e = document.querySelector('.pb-izle-kumanda input[type=range]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, ${n} < 0 ? e.max : ${n}); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
const program = (r) => t.d(`__taklit.program = () => (${JSON.stringify({ cikis: r.kod, stdout: r.cikti })})`);
const kaynakYaz = (m) => t.d(`(() => { const e = document.querySelector(".cm-content"); e.focus(); getSelection().selectAllChildren(e); document.execCommand("insertText", false, ${JSON.stringify(m)}); })()`);
const sec = (ad) => t.tikla(`[...document.querySelectorAll(".pb-bellek-sec")].filter((b) => b.innerText.trim().startsWith(${JSON.stringify(ad)})).at(-1)`);
const yer = `document.querySelector(".pb-yer")?.innerText`;
const gorev = `document.querySelector(".pb-bellek-gorev")?.innerText`;
try {
	await t.bekle(`document.querySelector(".cm-content")`);
	await program(c);
	await kaynakYaz(adres.kod);
	await t.tikla(t.metin("Adım adım izle"));
	await t.bekle(yer.replace(".pb-yer", ".pb-izle-yer"));
	assert.doesNotMatch(await t.d(gorev), /Tahminin/, "tahminden önce yanıt söylenmez");
	await t.tikla(`document.querySelectorAll(".pb-bellek-gorev input")[0]`);
	await t.bekle(`${gorev}.includes("doğrusu: 6")`);
	const son = await t.d(`Number(document.querySelector('.pb-izle-kumanda input[type=range]').max)`);
	// Fonksiyonun içindeki adım: p, main'deki sayi'yi gösterir.
	for (let i = 0; i <= son; i++) {
		await git(i);
		if (await t.d(`document.querySelectorAll(".pb-bellek-cerceve").length === 2 && !!document.querySelector(".pb-bellek-ok")`)) break;
	}
	await sec("p");
	await t.bekle(`${yer}?.includes("artir() çerçevesinde")`);
	const p = await t.d(yer);
	assert.match(p, /int \*, 4 bayt/);
	await t.tikla(`[...document.querySelectorAll(".pb-yer button")].find((b) => b.innerText.trim() === "sayi")`);
	await t.bekle(`${yer}?.includes("main() çerçevesinde")`);
	await git(-1);
	await t.bekle(`${yer}?.includes("0x00000006")`);
	const s = await t.d(yer);
	assert.match(s, /06\s/);
	assert.match(s, /00000000 00000000 00000000 00000110/);
	assert.match(s, /5\. satır çalışınca değişti\.\s*\*p = \*p \+ 1;/, s);
	// İşaretçinin baytları, hedefin gösterilen adresiyle aynıdır.
	const hedef = /adres 0x([0-9A-F]+)/.exec(s)[1];
	const baytlar = p.slice(p.indexOf("Bellekteki baytlar")).match(/\b[0-9A-F]{2}\b(?!\w)/g).slice(-4).reverse().join("");
	assert.equal(Number.parseInt(baytlar, 16), Number.parseInt(hedef, 16), "p'nin baytları sayi'nin adresidir");
	await t.cek(join(ekran, "bellek-gorev-c.png"));
	await t.tikla(`[...document.querySelectorAll(".pb-yer-gecmis button")][0]`);
	assert.match(await t.d(yer), /101/);
	console.log("GEÇTİ  C: tahmin, gerçek adres, baytlar, değeri yazan satır ve geçmişe dönüş");

	await t.git({ screen: "cpplab", editor: "codemirror" });
	await t.bekle(t.q("#cpp-sekme-adim"));
	await t.tikla(t.q("#cpp-sekme-adim"));
	await t.d(`(document.querySelector(".pb-bellek-gorevler").open = true)`);
	await t.tikla(t.metin(vektor.ad));
	await t.bekle(`document.querySelector(".cm-content")?.innerText.includes("push_back") && document.querySelector(".cm-content").getAttribute("contenteditable") === "true"`);
	await program(cpp);
	await t.bekle(gorev);
	await t.tikla(`document.querySelectorAll(".pb-bellek-gorev input")[1]`);
	await t.tikla(t.metin("Adım adım izle"));
	await t.bekle(`${gorev}?.includes("Tahminin doğru.")`);
	await git(-1);
	await t.cek(join(ekran, "bellek-gorev-cpp.png"));
	console.log("GEÇTİ  C++: görev ayrı dosya olarak açılır ve izlenir");
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await t.cek(join(ekran, "bellek-gorev-hata.png")).catch(() => {});
	throw e;
} finally {
	await t.kapat();
}
