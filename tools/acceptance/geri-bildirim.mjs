// Geri bildirim penceresi (0131; taklit arka uç, görünmez Edge). Gerçek GitHub sayfası açılmaz, dışarıya bir şey gitmez.
// Kullanım: node tools/acceptance/geri-bildirim.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const DERS = "cpp.c01-cout";
const t = await taklitAc({ gorunum: { screen: "lessons" }, w: 1366, h: 768 });
const cek = (ad) => t.cek(join(ekran, `geri-bildirim-${ad}.png`));
const pencere = `document.querySelector("dialog.pb-bildirim[open]")`;
const p = (ad) => `[...${pencere}.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(ad)})`;
const alan = (id) => `document.getElementById("pb-bildirim-${id}")`;
const yaz = (id, m, olay = "input") => t.d(`(() => { const e = ${alan(id)}; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(m)}); e.dispatchEvent(new Event(${JSON.stringify(olay)}, { bubbles: true })); })()`);
// Çağrılan komutlar ve pano kaydedilir; komutlar gerçek arka uca gitmez.
const dinle = () => t.d(`(() => { window.__bildirim = { cagri: [], pano: null };
	const api = window.__TAURI_INTERNALS__, asil = api.invoke;
	api.invoke = async (k, a) => /^bildirim_/.test(k) ? (__bildirim.cagri.push([k, a]), k === "bildirim_kaydet" ? { sonuc: __bildirim.sonuc ?? "yazildi" } : null) : asil(k, a);
	Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (m) => { if (__bildirim.panoKapali) throw Error("kapalı"); __bildirim.pano = m; } } }); })()`);
const durum = (m) => t.bekle(`document.querySelector(".pb-bildirim-durum")?.innerText.includes(${JSON.stringify(m)})`);
const metin = () => t.d(`${alan("metin")}.value`);
try {
	// 1. Yardım penceresinden açılır; boş form önizlenmez, odak eksik alana gider.
	await dinle();
	await t.tikla(`document.querySelector('.pb-rail-ikincil[aria-label^="Yardım"]')`);
	await t.tikla(t.metin("Geri bildirim gönder"));
	await t.bekle(pencere);
	assert.equal(await t.d("document.activeElement.id"), "pb-bildirim-tur");
	assert.equal(await t.d(`document.querySelectorAll("dialog[open]").length`), 1, "yardım penceresi açık kaldı");
	await t.tikla(p("Bildirimi önizle"));
	assert.equal(await t.d("document.activeElement.id"), "pb-bildirim-ad");
	await t.bekle(`/Başlık ve açıklama gerekli/.test(${pencere}.innerText)`);
	// Tür kutusunun yazısı kesilmez, alanlar pencerenin kenarına yapışmaz.
	assert.ok(await t.d(`(() => { const k = ${alan("tur")}, c = getComputedStyle(k); return k.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) >= parseFloat(c.fontSize) * 1.2 && k.getBoundingClientRect().left - ${pencere}.getBoundingClientRect().left >= 12; })()`), "tür kutusu dar ya da kenara yapışık");
	await cek("bos");

	// 2. Yazılanlar Esc ile kaybolmaz.
	await yaz("ad", "Harita <b>açılmıyor</b>");
	await yaz("aciklama", "Öğrenme haritasına basınca ğüşıöç yazısı kayboluyor.");
	await t.tus("Escape");
	await t.bekle(`!${pencere}`);
	await t.tikla(`document.querySelector('.pb-rail-ikincil[aria-label^="Yardım"]')`);
	await t.tikla(t.metin("Geri bildirim gönder"));
	await t.bekle(`${alan("ad")}?.value === "Harita <b>açılmıyor</b>"`);

	// 3. Önizleme düzeltilebilir ve dışarıya giden metin düzeltilmiş hâlidir.
	await yaz("adimlar", "C:\\Users\\Ayse\\odev.cpp dosyasını aç");
	await t.tikla(p("Bildirimi önizle"));
	await t.bekle(alan("metin"));
	assert.equal(await t.d("document.activeElement.id"), "pb-bildirim-metin");
	assert.match(await metin(), /# Harita <b>açılmıyor<\/b>[\s\S]*Tür: Uygulama hatası[\s\S]*Ekran: Eğitimler/);
	assert.ok(!/Pencere:|Teknik/.test(await metin()), "teknik bilgi izinsiz eklendi");
	assert.ok(!(await metin()).includes(await t.d(`__taklit.d.profil?.p1?.name ?? "Deneme profili adı"`)), "profil adı metinde");
	await t.bekle(`/dosya yolu/.test(${pencere}.innerText)`);
	await cek("onizleme");
	await yaz("metin", "# Düzeltilmiş ÇığİşABC");
	await t.bekle(`!/dosya yolu/.test(${pencere}.innerText)`);
	await t.tikla(p("Panoya kopyala"));
	await durum("panoya kopyalandı");
	assert.equal(await t.d("__bildirim.pano"), "# Düzeltilmiş ÇığİşABC");
	await t.tikla(p("Dosyaya kaydet"));
	await durum("dosyaya kaydedildi");
	await t.d(`__bildirim.sonuc = "disk-dolu"`);
	await t.tikla(p("Dosyaya kaydet"));
	await durum("Diskte yer kalmadığı");
	await t.d(`__bildirim.sonuc = "iptal"`);
	await t.tikla(p("Dosyaya kaydet"));
	await durum("vazgeçildi");
	assert.equal(await metin(), "# Düzeltilmiş ÇığİşABC");
	await t.tikla(p("Kopyala ve GitHub’da aç"));
	await durum("GitHub sayfası tarayıcında açıldı");
	assert.deepEqual(await t.d("__bildirim.cagri.at(-1)"), ["bildirim_sayfasi", { sablon: "hata" }], "adrese metin eklendi");
	await t.d("__bildirim.panoKapali = true");
	await t.tikla(p("Panoya kopyala"));
	await durum("Panoya kopyalanamadı");

	// 4. İnternet yokken dosyaya kaydetme açık kalır.
	await t.gonder("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
	await t.bekle(`${p("Kopyala ve GitHub’da aç")}.disabled && /İnternet bağlantısı görünmüyor/.test(${pencere}.innerText)`);
	assert.equal(await t.d(`${p("Dosyaya kaydet")}.disabled`), false);
	await t.gonder("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

	// 5. Güvenlik sorunu herkese açık sayfaya yönlendirilmez.
	await t.tikla(p("Forma dön"));
	await yaz("tur", "guvenlik", "change");
	await t.bekle(`/özel bir bildirim kanalı henüz yok/.test(${pencere}.innerText)`);
	await t.tikla(p("Bildirimi önizle"));
	await t.bekle(alan("metin"));
	assert.ok(!(await t.d(`!!${p("Kopyala ve GitHub’da aç")}`)));
	await cek("guvenlik");

	// 6. Dersten ve sorudan açılınca kimlik kendiliğinden gelir.
	await t.git({ screen: "lessons", lesson: DERS });
	await t.bekle(t.metin("Hata bildir"));
	await dinle();
	const dersDugmesi = `[...document.querySelectorAll(".pb-lesson-marks button")].find((b) => b.innerText.trim() === "Hata bildir")`;
	await t.d(`${dersDugmesi}.focus()`);
	await t.tikla(dersDugmesi);
	await t.bekle(pencere);
	assert.equal(await t.d(`${alan("tur")}.value`), "ders");
	assert.match(await t.d(`${pencere}.innerText`), /Eğitim: cpp · Ders: cpp\.c01-cout/);
	await t.tus("Escape");
	await t.bekle(`!${pencere}`);
	assert.equal(await t.d("document.activeElement.innerText.trim()"), "Hata bildir", "odak düğmeye dönmedi");
	await t.d(`[...document.querySelectorAll("button, [role=tab], summary")].find((b) => /^(Sorular|Alıştırmalar)/.test(b.innerText.trim()))?.click()`);
	await t.tikla(`[...document.querySelectorAll(".pb-ex-actions button")].find((b) => b.innerText.trim() === "Hata bildir")`);
	await t.bekle(pencere);
	assert.equal(await t.d(`${alan("tur")}.value`), "soru");
	assert.match(await t.d(`${pencere}.innerText`), /Soru: \S+ \(sürüm \d+, kurgu \d+\)/);
	await t.tikla(`${pencere}.querySelectorAll('input[type="checkbox"]')[1]`);
	await yaz("ad", "Yanıt");
	await yaz("aciklama", "Yanlış");
	await cek("soru");
	await t.tikla(p("Bildirimi önizle"));
	await t.bekle(alan("metin"));
	assert.match(await metin(), /Pencere: 1366 × 768/);

	// 7. Küçük pencerelerde yana taşma olmaz ve düğmelere ulaşılır.
	await t.tikla(p("Forma dön"));
	for (const [w, h] of [[640, 480], [800, 600], [1366, 768], [2560, 1440]]) {
		await t.boyut(w, h);
		assert.ok(await t.d(`${pencere}.scrollWidth <= ${pencere}.clientWidth && document.documentElement.scrollWidth <= innerWidth`), `${w}x${h} yana taşıyor`);
		await t.d(`${p("Bildirimi önizle")}.scrollIntoView()`);
		assert.ok(await t.d(`(() => { const r = ${p("Bildirimi önizle")}.getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= 0; })()`), `${w}x${h} düğme görünmüyor`);
		if (w === 640) await cek("dar");
	}
	assert.deepEqual(t.hatalar, []);
	console.log("GEÇTİ  geri bildirim");
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	await t.kapat();
}
