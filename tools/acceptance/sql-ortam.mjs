// 0.9.5 SQLite çalışma ortamı (taklit arka uç + Node SQLite): sorgu, hata, değerlendirme, kayıt, yerleşim.
// Kullanım: node tools/acceptance/sql-ortam.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";
import { sqlSunucusu } from "./sql-motor.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const panel = `document.querySelector("#pb-so-panel").innerText`;
const sunucu = await sqlSunucusu();
const secim = (t, n, deger) => t.d(`(() => { const s = document.querySelectorAll(".pb-so select")[${n}];
	Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, ${JSON.stringify(deger)});
	s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
/** Editöre gerçek tuş girişiyle yazar. */
async function yaz(t, sql) {
	// Editör sonradan yüklenir ve taslağı koyar; ondan önce yazılan metin yerine ulaşmaz.
	await t.bekle(`document.querySelector(".pb-so-editor .cm-content")?.innerText.trim() && !${t.metin("Seçileni çalıştır")}?.disabled`);
	await t.d(`document.querySelector(".pb-so-editor .cm-content").focus()`);
	await t.gonder("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: 2 });
	await t.gonder("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: 2 });
	await t.gonder("Input.insertText", { text: sql });
}
const ac = async (w, h) => {
	const t = await taklitAc({ gorunum: { screen: "sqllab" }, sqlAdres: sunucu.adres, w, h });
	await t.tikla(t.metin("Kendi sorgunu yaz"));
	await t.bekle(`document.querySelector(".pb-so-editor .cm-content") && document.querySelectorAll(".pb-so .pb-sg-sol details").length === 4`);
	// Başlangıç metni editör göründükten hemen sonra yazılır; o yazılmadan tuş gönderilirse iki metin karışır.
	await t.bekle(`document.querySelector(".pb-so-editor .cm-content").innerText.trim() !== ""`);
	return t;
};

async function akis() {
	const t = await ac(1920, 1080);
	try {
		// Ctrl+Enter çalıştırır, satır eklemez.
		await yaz(t, "SELECT Ad, Soyad FROM Ogrenci WHERE GirisYili = 2023;");
		await t.gonder("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, modifiers: 2 });
		await t.bekle(`/Sonuç · 3 satır/i.test(${panel})`);
		assert.equal(await t.d(`document.querySelectorAll(".pb-so-editor .cm-line").length`), 1);
		await t.cek(join(ekran, "1-sonuc.png"));
		await t.tikla(t.metin("Çözümümü değerlendir"));
		await t.bekle(`/Sonucun doğru/.test(${panel})`);
		assert.match(await t.d(`document.querySelectorAll(".pb-so select")[1].selectedOptions[0].innerText`), /^✓ /);
		assert.match(await t.d(`document.querySelectorAll(".pb-so select")[0].selectedOptions[0].innerText`), /1\/6/);
		await t.cek(join(ekran, "2-dogru.png"));
		await t.tikla(t.metin("Sonraki görev"));
		await t.bekle(`/Notu girilmemiş/.test(document.querySelector("#pb-so-baslik").innerText)`);
		// Rastlantıyla tutan çözüm.
		await yaz(t, "SELECT OgrenciId, DersKodu FROM Kayit WHERE OgrenciId IN (102, 104) AND DersKodu <> 'BIL101'");
		await t.tikla(t.metin("Çözümümü değerlendir"));
		await t.bekle(`/başka veride tutmuyor/.test(${panel})`);
		await t.cek(join(ekran, "3-rastlanti.png"));
		await yaz(t, "SELECT OgrenciId, DersKodu FROM Kayit WHERE Puan = NULL");
		await t.tikla(t.metin("Çözümümü değerlendir"));
		await t.bekle(`/Eksik satır var/.test(${panel}) && /eşi yok/.test(${panel})`);
		// Hata: Türkçe açıklama, öneri, işaret ve satıra gitme.
		await yaz(t, "SELECT Ad\nFROM Ogrencii");
		await t.tikla(t.metin("Çalıştır"));
		await t.bekle(`/Ogrencii adında tablo yok/.test(${panel})`);
		assert.match(await t.d(panel), /2\. satıra git[\s\S]*Ogrenci demek istemiş/);
		assert.ok(await t.d(`!!document.querySelector(".pb-so-editor .cm-lintRange-error, .pb-so-editor .cm-lint-marker-error")`));
		await t.cek(join(ekran, "4-hata.png"));
		// Tamamlama: takma addan sonra yalnız o tablonun sütunları önerilir, Enter ile eklenir.
		await yaz(t, "SELECT * FROM Ogrenci o WHERE o");
		await t.gonder("Input.dispatchKeyEvent", { type: "char", text: "." });
		await t.gonder("Input.dispatchKeyEvent", { type: "char", text: "S" });
		await t.gonder("Input.dispatchKeyEvent", { type: "keyDown", key: " ", code: "Space", windowsVirtualKeyCode: 32, modifiers: 2 });
		await t.bekle(`/Soyad/.test(document.querySelector(".cm-tooltip-autocomplete")?.innerText ?? "")`);
		assert.match(await t.d(`document.querySelector(".cm-tooltip-autocomplete li").innerText`), /^Soyad[\s\S]*Ogrenci/);
		assert.equal(await t.d(`document.querySelectorAll(".cm-tooltip-autocomplete li").length`), 1, "noktadan sonra yalnız sütunlar");
		await t.cek(join(ekran, "4b-tamamlama.png"));
		await new Promise((r) => setTimeout(r, 120)); // CodeMirror yanlışlıkla seçimi önlemek için kısa süre bekletir.
		await t.gonder("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
		await t.bekle(`/WHERE o\\.Soyad/.test(document.querySelector(".pb-so-editor .cm-content").innerText)`);
		await yaz(t, "SELECT TOP (2) Ad FROM Ogrenci");
		await t.tikla(t.metin("Çalıştır"));
		await t.bekle(`/TOP SQLite'ta yok/.test(${panel})`);
		await t.cek(join(ekran, "5-tsql-farki.png"));
		// Yeni tablo şemada görünür, başlangıca dönünce gider.
		await yaz(t, "CREATE TABLE Deneme (Id INTEGER PRIMARY KEY); INSERT INTO Deneme VALUES (1), (2);");
		await t.tikla(t.metin("Çalıştır"));
		await t.bekle(`/2 satır etkilendi/.test(${panel}) && document.querySelectorAll(".pb-so .pb-sg-sol details").length === 5`);
		await t.tikla(t.metin("Başlangıç durumuna dön"));
		await t.bekle(`document.querySelectorAll(".pb-so .pb-sg-sol details").length === 4`);
		// Saklama ve geçmiş.
		await t.tikla(t.metin("Sakladıklarım"));
		await t.d(`document.querySelector(".pb-so-sakla input").focus()`);
		await t.gonder("Input.insertText", { text: "Deneme tablosu" });
		await t.tikla(t.metin("Sakla"));
		await t.bekle(`/Deneme tablosu/.test(${panel})`);
		await t.tikla(t.metin("Geçmiş"));
		assert.ok(await t.d(`document.querySelectorAll(".pb-so-liste li").length`) >= 4);
		// Sayfa yenilenince taslak ve görev kalır; kayıtlar profile de yazılmıştır.
		await new Promise((r) => setTimeout(r, 1500));
		assert.match(await t.d(`JSON.parse(sessionStorage.getItem("taklit")).kayitlar["sql-kayit"]`), /Deneme tablosu/);
		await t.git();
		await t.bekle(`/CREATE TABLE Deneme/.test(document.querySelector(".pb-so-editor .cm-content")?.innerText ?? "")`);
		assert.match(await t.d(`document.querySelector("#pb-so-baslik").innerText`), /Notu girilmemiş/);
		// Görsel ortama ve geri.
		await t.tikla(t.metin("Hazır örnekleri adım adım izle"));
		await t.bekle(t.metin("Sonraki adım"));
		assert.deepEqual(t.hatalar, []);
		return "akış: sorgu, değerlendirme, hata, şema, saklama, yenileme";
	} finally { await t.kapat(); }
}
/** 0132: öğrencinin kendi veritabanı ekrandan çıkınca, uygulama yenilenince ve örnek değişince silinmez. */
async function kendiVeritabani() {
	const t = await ac(1366, 768);
	const kod = `document.querySelector(".pb-so-editor .cm-content")?.innerText ?? ""`;
	const tablolar = `document.querySelectorAll(".pb-so .pb-sg-sol details").length`;
	const calistir = async (sql, bekle) => { await yaz(t, sql); await t.tikla(t.metin("Çalıştır")); await t.bekle(bekle); };
	try {
		assert.match(await t.d(`document.querySelector(".pb-so").innerText`), /Bu örnek geçicidir/);
		await secim(t, 0, "kendi");
		await t.bekle(`${tablolar} === 0 && /profiline kaydedilir/.test(document.querySelector(".pb-so").innerText)`);
		await calistir("CREATE TABLE Kitap (Id INTEGER PRIMARY KEY, Ad TEXT); INSERT INTO Kitap VALUES (1, 'Işık''ın Günlüğü'), (2, NULL);", `${tablolar} === 1 && /Değişiklikler kaydedildi/.test(document.querySelector(".pb-so").innerText)`);
		await t.cek(join(ekran, "7-kendi-veritabanim.png"));
		// Açık işlem kaydedilmez; öğrenciye söylenir.
		await calistir("BEGIN; INSERT INTO Kitap VALUES (3, 'yarım');", `/Açık işlem var/.test(document.querySelector(".pb-so").innerText)`);
		// Örneğe geçip dönmek ve sayfayı yenilemek veriyi silmez.
		await secim(t, 0, "servis");
		await t.bekle(`${tablolar} === 6`);
		await secim(t, 0, "kendi");
		await t.bekle(`${tablolar} === 1`);
		await new Promise((r) => setTimeout(r, 1200));
		await t.git();
		await t.bekle(`${tablolar} === 1`);
		await calistir("SELECT count(*) AS n, max(Ad) AS a FROM Kitap;", `/Işık'ın Günlüğü/.test(${panel})`);
		assert.match(await t.d(`${panel}`), /\b2\b/);
		assert.match(await t.d(kod), /count/);
		// Sıfırlama onay ister ve geri alınabilir.
		await t.tikla(t.metin("Sıfırla…"));
		await t.bekle(t.metin("Sakla ve sıfırla"));
		assert.equal(await t.d(tablolar), 1, "onaydan önce silinmemeli");
		await t.tikla(t.metin("Sakla ve sıfırla"));
		await t.bekle(`${tablolar} === 0`);
		await t.tikla(t.metin("Sıfırlamadan önceki hâline dön"));
		await t.bekle(`${tablolar} === 1`);
		assert.deepEqual(t.hatalar, []);
		return "kendi veritabanı: kalıcılık, açık işlem, sıfırlama onayı ve geri alma";
	} catch (e) { await t.cek(join(ekran, "hata-kendi.png")).catch(() => {}); throw e;
	} finally { await t.kapat(); }
}
async function yerlesim(w, h) {
	const t = await ac(w, h);
	try {
		await secim(t, 0, "servis");
		await t.bekle(`document.querySelectorAll(".pb-so .pb-sg-sol details").length === 6`);
		await yaz(t, "SELECT * FROM ServisKaydi JOIN Cihaz USING (CihazId);");
		await t.tikla(t.metin("Çalıştır"));
		await t.bekle(`/Sonuç · 6 satır/i.test(${panel})`);
		assert.equal(await t.d(`document.documentElement.scrollWidth - innerWidth`), 0, `yatay taşma ${w}`);
		assert.equal(await t.d(`(() => { const p = document.querySelector(".pb-so"); return p.scrollWidth - p.clientWidth; })()`), 0, `bölüm taşması ${w}`);
		await t.cek(join(ekran, `6-yerlesim-${w}.png`));
		assert.deepEqual(t.hatalar, []);
		return `yerleşim ${w}x${h}`;
	} finally { await t.kapat(); }
}
async function duzen() {
	const t = await ac(1366, 768);
	const kod = `document.querySelector(".pb-so-editor .cm-content")?.innerText ?? ""`;
	const ilkSutun = `[...document.querySelectorAll(".pb-so .pb-sql-tablo tbody tr")].map((r) => r.cells[0].innerText)`;
	try {
		await secim(t, 0, "servis");
		await t.bekle(`document.querySelectorAll(".pb-so .pb-sg-sol details").length === 6`);
		await secim(t, 1, "");
		// Sekmeler: her sorgu kendi metnini saklar, kapatılan geri gelir.
		await yaz(t, "SELECT * FROM Cihaz;");
		await t.tikla(t.metin("Yeni sorgu"));
		await t.bekle(`/Kendi sorgunu yaz/.test(${kod})`);
		await yaz(t, "SELECT 42 AS Yanit;");
		await t.tikla(t.metin("Sorgu 1"));
		await t.bekle(`/FROM Cihaz/.test(${kod})`);
		await t.tikla(t.metin("Sorgu 2"));
		await t.bekle(`/42 AS Yanit/.test(${kod})`);
		await t.tikla(t.metin("Sorgu 2 sekmesini kapat"));
		await t.bekle(`/FROM Cihaz/.test(${kod}) && document.querySelectorAll(".pb-so-sorgular [aria-pressed]").length === 1`);
		await t.tikla(t.metin("Kapatılanı geri aç"));
		await t.bekle(`/42 AS Yanit/.test(${kod})`);
		await t.tikla(t.metin("Sorgu 1"));
		await t.bekle(`/FROM Cihaz/.test(${kod})`);
		// Ekran sırası ve arama gerçek sonucun üzerinde çalışır.
		await t.tikla(t.metin("Çalıştır"));
		await t.bekle(`document.querySelectorAll(".pb-so-sirala").length > 1`);
		const once = await t.d(ilkSutun);
		await t.d(`document.querySelector(".pb-so-sirala").click()`);
		await t.d(`document.querySelector(".pb-so-sirala").click()`);
		await t.bekle(`document.querySelector(".pb-so th").ariaSort === "descending"`);
		assert.deepEqual(await t.d(ilkSutun), [...once].sort((a, b) => b - a));
		assert.match(await t.d(`document.querySelector(".pb-so-arac output").innerText`), /ORDER BY belirler/);
		await t.cek(join(ekran, "7-siralama.png"));
		await t.d(`document.querySelector(".pb-so-sirala").click()`);
		assert.deepEqual(await t.d(ilkSutun), once, "üçüncü tıklama sorgunun sırasına döner");
		// Şema açık veritabanından çizilir.
		await t.tikla(t.metin("Tablo ilişkileri"));
		await t.bekle(`document.querySelectorAll(".pb-so-bag").length > 1`);
		assert.equal(await t.d(`document.querySelectorAll(".pb-so-bag").length === document.querySelectorAll("#pb-so-panel li").length`), true);
		await t.cek(join(ekran, "8-sema.png"));
		assert.deepEqual(t.hatalar, []);
		return "düzen: sekmeler, sıralama, ilişki şeması";
	} finally { await t.kapat(); }
}
/** 0.9.6: düzenleme, önizleme, WHERE'siz komut onayı, sorgunun okunuşu, tablo tasarımı, motor farkları. */
async function araclar() {
	const t = await ac(1920, 1080);
	const kod = `document.querySelector(".pb-so-editor .cm-content")?.innerText ?? ""`;
	const satir = `document.querySelector(".pb-so .pb-sg-sol details summary small").innerText`;
	try {
		await secim(t, 1, "");
		await t.bekle(`document.querySelector(".pb-so-sorgular")`);
		await yaz(t, "select Ad from Ogrenci where OgrenciId>101 order by Ad");
		await t.tikla(t.metin("Sorguyu düzenle"));
		await t.bekle(`/SELECT Ad\\nFROM Ogrenci\\nWHERE/.test(${kod})`);
		await t.gonder("Input.dispatchKeyEvent", { type: "keyDown", key: "z", code: "KeyZ", windowsVirtualKeyCode: 90, modifiers: 2 });
		await t.bekle(`/^select Ad from/.test(${kod})`);
		await t.tikla(t.metin("Çalıştır"));
		await t.bekle(`document.querySelector(".pb-so-adim") || document.querySelector("#pb-so-panel summary")`);
		await t.d(`document.querySelector("#pb-so-panel summary").click()`);
		assert.deepEqual(await t.d(`[...document.querySelectorAll(".pb-so-adim code")].map((x) => x.innerText.split(" ")[0].toUpperCase())`), ["FROM", "WHERE", "SELECT", "ORDER"]);
		await t.cek(join(ekran, "9-okunus.png"));
		// WHERE yoksa komut onaysız çalışmaz; önizleme hiçbir satırı değiştirmez.
		const once = await t.d(satir);
		await yaz(t, "DELETE FROM Kayit;");
		await t.tikla(t.metin("Etkilenecek satırlar"));
		await t.bekle(`/Hiçbir satır değişmedi/.test(document.querySelector(".pb-so-duyuru").innerText)`);
		await t.tikla(t.metin("Çalıştır"));
		await t.bekle(`/WHERE yok/.test(document.querySelector(".pb-so-onay")?.innerText ?? "")`);
		await t.cek(join(ekran, "10-onay.png"));
		await t.tikla(t.metin("Vazgeç"));
		assert.equal(await t.d(satir), once);
		await t.tikla(t.metin("Çalıştır"));
		await t.tikla(t.metin("Yine de çalıştır"));
		await t.bekle(`/satır etkilendi/.test(${panel})`);
		// Tablo tasarımı yeni sorguya geçer ve gerçekten çalışır.
		await t.tikla(t.metin("Tablo tasarla"));
		await t.bekle(`document.querySelectorAll(".pb-tt-tablo").length === 2`);
		await t.cek(join(ekran, "11-tasarim.png"));
		await t.tikla(t.metin("Kodu yeni sorguda aç"));
		await t.bekle(`/CREATE TABLE Yazar/.test(${kod})`);
		await t.tikla(t.metin("Çalıştır"));
		await t.bekle(`document.querySelectorAll(".pb-so .pb-sg-sol details").length === 6`);
		await t.tikla(t.metin("Motor farkları"));
		await t.bekle(`document.querySelectorAll(".pb-so-motor").length === 3`);
		await t.cek(join(ekran, "12-motor-farklari.png"));
		assert.deepEqual(t.hatalar, []);
		return "araçlar: düzenleme, önizleme, onay, okunuş, tasarım, motor farkları";
	} finally { await t.kapat(); }
}
try {
	const l = await Promise.allSettled([araclar(), akis(), duzen(), kendiVeritabani(), yerlesim(1024, 640), yerlesim(1366, 768), yerlesim(2560, 1600)]);
	for (const x of l) console.log(x.status === "fulfilled" ? `GEÇTİ  ${x.value}` : `KALDI  ${x.reason?.stack}`);
	assert.ok(l.every((x) => x.status === "fulfilled"));
} finally { sunucu.kapat(); }
