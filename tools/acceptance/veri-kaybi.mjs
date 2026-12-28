// Yazıp hemen çıkınca kod kaybolmaz (0.9.8, taklit arka uç, görünmez Edge). Laboratuvarlar yazılanı kısa bir
// beklemeyle kaydeder; ekran o bekleme dolmadan değişse ya da kapansa da son metin durmalıdır.
// Kullanım: node tools/acceptance/veri-kaybi.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await taklitAc({ gorunum: { screen: "lessons" }, w: 1366, h: 900 });
const editor = `document.querySelector(".cm-content")`;
/** Yerel depodaki öğrenci kayıtlarının tamamı. */
const depo = `Object.entries(localStorage).filter(([k]) => /-kayit-/.test(k)).map(([, v]) => v).join("\\n")`;
/** Editöre yazar ve aynı anda ekrandan çıkar; ara vermez. */
const yazVeCik = (metin) =>
	t.d(`(() => { const e = ${editor}; e.focus(); getSelection().selectAllChildren(e); getSelection().collapseToEnd(); document.execCommand("insertText", false, ${JSON.stringify(metin)}); [...document.querySelectorAll("button")].find((b) => b.innerText.trim() === "Ana sayfa").click(); })()`);
try {
	// Kayıt sürerken iki depo da dolarsa dosya seçimi son metni düşürmemeli.
	await t.git({ screen: "devrelab" });
	await t.bekle(t.q(".pb-dv-sol select"));
	await t.d(`(() => { const e = document.querySelector(".pb-dv-sol select"); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, "s:led-yak"); e.dispatchEvent(new Event("change", { bubbles: true })); })()`);
	await t.bekle(editor);
	await bekle(150);
	await t.d(`(() => {
		window.ilkYaz = Storage.prototype.setItem;
		__taklit.profilHatasi = true;
		Storage.prototype.setItem = function(k,v) {
			if (k.startsWith("devre-kayit-")) throw new DOMException("Dolu","QuotaExceededError");
			return window.ilkYaz.call(this,k,v);
		};
		${editor}.focus();
		document.execCommand("insertText",false,"// koru0129");
	})()`);
	await t.bekle(`${editor}.textContent.includes("koru0129")`);
	await t.tikla(t.metin("Boş devre"));
	assert.ok(await t.d(`${editor}?.textContent.includes("koru0129")`), "kayıt hatasında devre değişti");
	await t.d("Storage.prototype.setItem = window.ilkYaz; __taklit.profilHatasi = false");
	await t.tikla(t.metin("Boş devre"));
	await t.bekle(`(${depo}).includes("koru0129")`);
	const sonuc = [];
	for (const [ad, onek] of [["devrelab", "//"], ["pylab", "#"], ["clab", "//"], ["jslab", "//"], ["weblab", ""], ["sqllab", "--"]]) {
		await t.git({ screen: ad });
		if (ad === "devrelab") {
			await t.bekle(`document.querySelector(".pb-dv-sol select")`);
			await t.d(`(() => { const e = document.querySelector(".pb-dv-sol select"); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, "s:led-yak"); e.dispatchEvent(new Event("change", { bubbles: true })); })()`);
		}
		if (ad === "sqllab") await t.tikla(t.metin("Kendi sorgunu yaz"));
		await t.bekle(editor);
		await bekle(150);
		const im = `son_yazilan_${ad}`;
		await yazVeCik(`${onek} ${im}\n`);
		await t.bekle(`!${editor}`);
		sonuc.push([ad, (await t.d(depo)).includes(im)]);
	}
	assert.deepEqual(sonuc.filter(([, v]) => !v), [], "yazılan metin kayboldu");

	// Uygulama kapanırken bekleyen metin yazılır.
	await t.git({ screen: "pylab" });
	await t.bekle(editor);
	await bekle(150);
	await t.d(`(() => { const e = ${editor}; e.focus(); getSelection().selectAllChildren(e); getSelection().collapseToEnd(); document.execCommand("insertText", false, "# kapanista_yazilan"); return new Promise((r) => setTimeout(() => { window.dispatchEvent(new Event("pagehide")); r(); }, 60)); })()`);
	assert.ok((await t.d(depo)).includes("kapanista_yazilan"));

	// Dersten gelen depo, Git laboratuvarındaki kendi deponun yerine sessizce geçmez.
	const komut = async (k) => {
		await t.d(`(() => { const e = document.querySelector("form input"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, ${JSON.stringify(k)}); e.dispatchEvent(new Event("input", { bubbles: true })); e.form.requestSubmit(); })()`);
		await bekle(60);
	};
	await t.git({ screen: "gitlab" });
	await t.bekle(`document.querySelector("form input")`);
	await komut("git init");
	await komut("echo 'benim' > kendi_dosyam.txt");
	assert.ok((await t.d(depo)).includes("kendi_dosyam.txt"));
	await t.d(`sessionStorage.setItem("praxbyte.gitlab-istek", JSON.stringify({ ...JSON.parse(Object.entries(localStorage).find(([k]) => k.startsWith("git-kayit-"))[1]).depo, dosyalar: { "ders.txt": "x\\n" } }))`);
	await t.git({ screen: "gitlab" });
	await t.bekle(t.metin("Kendi depona dön"));
	await t.cek(join(ekran, "veri-kaybi-git.png"));
	await t.tikla(t.metin("Kendi depona dön"));
	await t.bekle(`!${t.metin("Kendi depona dön")} && document.body.innerText.includes("kendi_dosyam.txt")`);
	// Windows seçicisi açılmaz. Asıl kayıt ve kurtarma kopyası ayrı sınanır.
	await t.git({ screen: "editor", editor: "codemirror" });
	await t.bekle(editor);
	await t.d(`(() => {
		const api = window.__TAURI_INTERNALS__;
		const invoke = api.invoke;
		api.invoke = async (key, args) => {
			if (key !== "recovery_copy") return invoke(key, args);
			const sonuc = __taklit.secim;
			if (sonuc === "hata") throw Error("IO");
			if (sonuc === "yazildi") __taklit.kopya = args.code;
			return { sonuc, seciciKapandi: sonuc !== "secici-acilmadi", secimYapildi: !/iptal|secici/.test(sonuc), yazmaBasladi: /yazil|dolu/.test(sonuc), bayt: 1 };
		};
		${editor}.focus();
	})()`);
	await t.yaz("son_gecerli_");
	await t.tus("s", 2);
	const asil = "Object.values(__taklit.d.taslaklar).find(x => x.code.includes('son_gecerli_'))?.code";
	await t.bekle(asil);
	const once = await t.d(asil);
	await t.d("__taklit.kayitHatasi = true");
	await t.yaz("ÇığİşABC");
	await t.tus("s", 2);
	await t.bekle(t.q("#pb-draft-title"));
	for (const [secim, durum] of [["iptal", "Dosya seçimi iptal edildi"], ["hata", "Kopya oluşturulamadı"], ["secici-acilmadi", "Windows kaydetme penceresi açılamadı"], ["dosya-var", "üzerine yazılmadı"], ["izin-yok", "yazma iznin yok"], ["disk-dolu", "Diskte yer kalmadığı"], ["gecersiz-konum", "Bu konuma kaydedilemez"], ["yazildi", "Kurtarma kopyası oluşturuldu"]]) {
		await t.d(`__taklit.secim = "${secim}"`);
		await t.tikla(t.metin("Farklı kaydet"));
		await t.bekle(`document.querySelector("dialog[open]")?.innerText.includes("${durum}")`);
		assert.equal(await t.d(asil), once);
		assert.equal(await t.d("typeof __taklit.kopya === 'string'"), secim === "yazildi");
	}
	const kopya = await t.d("__taklit.kopya");
	assert.ok(kopya.includes("son_gecerli_ÇığİşABC"));
	await t.d("__taklit.kayitHatasi = false");
	await t.tikla(t.metin("Yeniden dene"));
	await t.bekle(`${asil} === __taklit.kopya`);
	assert.equal(await t.d(asil), kopya);
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await t.cek(join(ekran, "veri-kaybi-99-hata.png"));
	throw e;
} finally {
	await t.kapat();
}
console.log("GEÇTİ: yazıp çıkınca kod kaybolmuyor");
