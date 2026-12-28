// Kapanış ve kayıt zinciri (0.9.9, taklit arka uç, görünmez Edge). Gerçek Alt+F4 gönderilmez; Rust tarafının
// gönderdiği kapatma olayı doğrudan yayılır. Yerel depo ve profil dosyası ayrı ayrı bozulur.
// Kullanım: node tools/acceptance/kapanis.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await taklitAc({ izin: true, gorunum: { screen: "pylab" }, w: 1366, h: 900 });
const editor = `document.querySelector(".cm-content")`;
const pencere = `document.querySelectorAll("dialog[open]").length`;
const cikis = "__taklit.cikis";
/** Laboratuvarda da "Farklı kaydet" ve "Vazgeç" vardır; yalnız açık penceredeki düğmeye basılır. */
const p = (ad) => `[...document.querySelectorAll("dialog[open] button")].find((b) => b.innerText.trim() === ${JSON.stringify(ad)})`;
const kapat = `__taklit.yay("pb-kapatma-istegi")`;
const ekle = (m) => t.d(`(() => { const e = ${editor}; e.focus(); getSelection().selectAllChildren(e); getSelection().collapseToEnd(); document.execCommand("insertText", false, ${JSON.stringify(m)}); })()`);
const bozuk = (yerel, profil) => t.d(`(() => {
	window.asilYaz ??= Storage.prototype.setItem;
	Storage.prototype.setItem = ${yerel} ? function (k, v) {
		if (this === localStorage && k.includes("-kayit-")) throw new DOMException("Dolu", "QuotaExceededError");
		return window.asilYaz.call(this, k, v);
	} : window.asilYaz;
	__taklit.profilHatasi = ${profil};
})()`);
const profilde = (m) => t.d(`JSON.stringify(__taklit.d.kayitlar ?? {}).includes(${JSON.stringify(m)})`);
const yerelde = (m) => t.d(`Object.values(localStorage).some((v) => v.includes(${JSON.stringify(m)}))`);
const cikisPaneli = t.q("#pb-exit-title");
const kayitPaneli = t.q("#pb-draft-title");
try {
	await t.bekle(editor);
	await bekle(200);

	// Normal kapanış isteği, hızlı çift istek ve hemen vazgeçme.
	await t.d(`${kapat}, ${kapat}`);
	await t.bekle(cikisPaneli);
	await bekle(900);
	assert.equal(await t.d(pencere), 1, "çift istek tek pencere açmalı");
	await t.tikla(p("Devam et"));
	await bekle(900);
	assert.equal(await t.d(pencere), 0, "kapatılan pencere geri geldi");
	await t.d(kapat);
	await t.bekle(cikisPaneli);
	await t.d(`document.querySelector("dialog[open] [data-autofocus]").click()`);
	await bekle(1000);
	assert.equal(await t.d(pencere), 0, "açılır açılmaz kapatılan pencere geri geldi");
	assert.equal(await t.d(cikis), 0);

	// Bekleyen yazı, otomatik kayıt süresi dolmadan çıkışta yazılır; çift tıklama tek çıkıştır.
	await ekle("# bekleyen_yazi\n");
	await t.d(kapat);
	await t.bekle(cikisPaneli);
	await t.d(`(() => { const b = [...document.querySelectorAll("dialog[open] button")].find((x) => x.innerText.includes("Uygulamadan çık")); b.click(); b.click(); })()`);
	await t.bekle(`${cikis} >= 1`);
	await bekle(200);
	assert.equal(await t.d(cikis), 1);
	assert.ok(await profilde("bekleyen_yazi"));
	await t.tikla(p("Devam et"));

	// Yerel depo dolu, profil dosyası sağlam: metin profile yazılır, sormadan çıkılır.
	await bozuk(true, false);
	await ekle("# yalniz_profilde\n");
	await t.d(kapat);
	await t.bekle(cikisPaneli);
	await t.tikla(p("Uygulamadan çık"));
	await t.bekle(`${cikis} === 2`);
	assert.ok(await profilde("yalniz_profilde"));
	assert.ok(!(await yerelde("yalniz_profilde")));
	await t.tikla(p("Devam et"));

	// İkisi de bozuk: çıkış durur, metin adıyla gösterilir, ikinci istek yeni pencere açmaz.
	await bozuk(true, true);
	await ekle("# hicbir_yerde ÇığİşABC\n");
	await t.d(kapat);
	await t.bekle(cikisPaneli);
	await t.tikla(p("Uygulamadan çık"));
	await t.bekle(kayitPaneli);
	assert.equal(await t.d(cikis), 2, "kaydedilemeyen metin varken çıkıldı");
	assert.match(await t.d(`document.querySelector("dialog[open]").innerText`), /Kaydedilemedi/);
	await t.d(`${kapat}, ${kapat}`);
	await bekle(900);
	assert.equal(await t.d(pencere), 1);
	await t.cek(join(ekran, "kapanis-kaydedilemedi.png"));
	// Kurtarma kopyası metni taşır ama asıl kaydı tamamlamaz.
	await t.d(`(() => { const api = window.__TAURI_INTERNALS__; const invoke = api.invoke; api.invoke = async (k, a) => k === "recovery_copy" ? (__taklit.kopya = a.code, { sonuc: "yazildi", seciciKapandi: true, secimYapildi: true, yazmaBasladi: true, bayt: 1 }) : invoke(k, a); })()`);
	await t.tikla(p("Farklı kaydet"));
	await t.bekle(`document.querySelector("dialog[open]").innerText.includes("Asıl kayıt hâlâ bekliyor")`);
	assert.ok((await t.d("__taklit.kopya")).includes("hicbir_yerde ÇığİşABC"));
	assert.ok(!(await profilde("hicbir_yerde")));
	await t.tikla(p("Yeniden dene"));
	await bekle(300);
	assert.equal(await t.d(cikis), 2, "başarısız yeniden deneme çıkışa izin verdi");
	assert.equal(await t.d(pencere), 1);
	// Vazgeçince metin editörde durur; ekran değişse bile uyarı kaybolmaz.
	await t.tikla(p("Vazgeç"));
	assert.ok((await t.d(`${editor}.innerText`)).includes("hicbir_yerde"));
	await t.tikla(t.metin("Ana sayfa"));
	await t.bekle(`!${editor}`);
	await t.d(kapat);
	await t.bekle(cikisPaneli);
	await t.tikla(p("Uygulamadan çık"));
	await t.bekle(kayitPaneli);
	await t.tikla(p("Kaydetmeden çık"));
	await t.bekle(`document.querySelector("dialog[open]").innerText.includes("Kaydedilmemiş değişiklikler silinecek")`);
	await t.tikla(p("Vazgeç"));
	assert.equal(await t.d(cikis), 2);
	// Profil değişimi aynı kapıdan geçer.
	await t.d(`document.querySelector('[aria-label^="Profil:"]').click()`);
	await t.tikla(`[...document.querySelectorAll('[role^="menuitem"]')].find((x) => x.innerText.trim() === "Profil değiştir")`);
	await t.bekle(`${kayitPaneli} && document.querySelector("dialog[open]").innerText.includes("Kaydetmeden profil değiştir")`);
	// Yazım düzelince yeniden deneme son metni kaydeder.
	await t.tikla(p("Vazgeç"));
	await bozuk(false, false);
	await t.d(kapat);
	await t.bekle(cikisPaneli);
	await t.tikla(p("Uygulamadan çık"));
	await t.bekle(`${cikis} === 3`);
	assert.ok(await profilde("hicbir_yerde ÇığİşABC"));
	await t.tikla(p("Devam et"));

	// Çalışan ve girdi bekleyen program çıkış penceresini engellemez.
	await t.git({ screen: "clab" });
	await t.bekle(editor);
	await bekle(200);
	await t.d("__taklit.derlemeMs = 4000");
	await t.tikla(t.metin("Çalıştır"));
	await bekle(150);
	await t.d(kapat);
	await t.bekle(cikisPaneli);
	assert.equal(await t.d(pencere), 1);
	await t.tikla(p("Uygulamadan çık"));
	// Ekran değişince taklit sayaç sıfırlanır.
	await t.bekle(`${cikis} === 1`);
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await t.cek(join(ekran, "kapanis-99-hata.png"));
	console.error("pencere:", await t.d(`document.querySelector("dialog[open]")?.innerText ?? "yok"`), "çıkış:", await t.d(cikis));
	throw e;
} finally {
	await t.kapat();
}
console.log("GEÇTİ: kapanış kaydedilmemiş metni sormadan bırakmıyor");
