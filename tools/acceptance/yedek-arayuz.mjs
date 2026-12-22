// 0.7.14B yedek ekranı (taklit arka uç): liste, elle yedek, hata iletisi, onaylı geri yükleme ve
// silme, ana sayfa dışında geri yükleme engeli, açılamayan profilin kurtarılması.
// Kullanım: node tools/acceptance/yedek-arayuz.mjs [görsel klasörü]
import assert from "node:assert/strict";
import { join } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const gorsel = process.argv[2];
const t = await taklitAc({ gorunum: { screen: "start" } });
const gecti = (ad) => console.log(`GEÇTİ  ${ad}`);
const cek = (ad) => gorsel && t.cek(join(gorsel, `${ad}.png`));
const ayarlariAc = async () => {
	await t.tikla(t.q('.pb-rail-item[aria-label="Ayarlar"]'));
	await t.tikla(t.q("#pb-set-tab-backup"));
	await t.bekle(t.q(".pb-backup"));
};
const metin = () => t.d(`${t.q(".pb-backup")}.innerText`);
try {
	await t.bekle(t.q(".pb-home"));
	await t.bekle("window.__taklit.yedekIstekleri?.length === 1", 160);
	assert.deepEqual(await t.d("window.__taklit.yedekIstekleri"), [true]);
	gecti("otomatik yedek açılıştan sonra bir kez istenir");

	await ayarlariAc();
	await t.tikla(t.metin("Şimdi yedekle"));
	await t.bekle(`${t.q(".pb-backup")}.innerText.includes("Yedek alındı ve doğrulandı.")`);
	assert.match(await metin(), /Senin aldığın · 176 KB · Sağlam/);
	assert.equal(await t.d(`document.querySelectorAll('.pb-backup-list button[aria-label$="yedeğini sil"]').length`), 1);
	await cek("ayarlar-yedekler");
	gecti("elle yedek listelenir; otomatik yedekte silme düğmesi yok");

	await t.d(`window.__taklit.yedekHatasi = "Yedek alınamadı; önceki yedekler korunuyor. Diskte yeterli boş alan yok."`);
	await t.tikla(t.metin("Şimdi yedekle"));
	await t.bekle(`${t.q(".pb-backup .pb-field-error")}?.innerText.includes("boş alan yok")`);
	assert.equal(await t.d(`document.querySelectorAll(".pb-backup-list > li").length`), 2);
	await cek("ayarlar-yedek-hatasi");
	gecti("hata Türkçe gösterilir, liste değişmez");

	await t.tikla(t.q('button[aria-label$="yedeğini sil"]'));
	await t.tikla(t.metin("Vazgeç"));
	assert.equal(await t.d(`document.querySelectorAll(".pb-backup-list > li").length`), 2);
	await t.tikla(t.q('button[aria-label$="yedeğini sil"]'));
	await t.tikla(t.metin("Kalıcı olarak sil"));
	await t.bekle(`document.querySelectorAll(".pb-backup-list > li").length === 1`);
	gecti("silme yalnız onayla yapılır");

	await t.d(`window.__taklit.geriHatasi = "Geri yükleme yapılmadı; profil olduğu gibi duruyor."`);
	await t.tikla(t.metin("Geri yükle"));
	await cek("ayarlar-geri-yukleme-onayi");
	await t.tikla(t.metin("Bu yedeğe dön"));
	await t.bekle(`${t.q(".pb-backup .pb-field-error")}?.innerText.includes("olduğu gibi")`);
	gecti("geri yükleme hatası ekranda kalır");
	await t.d("window.__taklit.geriHatasi = null; window.__eskiBelge = true");
	await t.tikla(t.metin("Geri yükle"));
	await t.tikla(t.metin("Bu yedeğe dön"));
	await t.bekle(`!window.__eskiBelge && ${t.q(".pb-home")}`);
	assert.equal(await t.d("window.__taklit.d.geriYuklenen"), "otomatik-1");
	gecti("başarılı geri yüklemede sayfa yeniden okunur");

	await t.git({ screen: "lessons" });
	await ayarlariAc();
	assert.equal(await t.d(`${t.metin("Geri yükle")}.disabled`), true);
	assert.match(await metin(), /önce ana sayfaya dön/);
	gecti("ana sayfa dışında geri yükleme kapalı");

	// Açılamayan profil.
	await t.d(`(() => { const d = window.__taklit.d; d.aktif = null; sessionStorage.setItem("taklit", JSON.stringify(d)); })()`);
	await t.git({ screen: "start" });
	await t.bekle(t.q(".pb-profile-card"));
	await t.d(`(() => { const i = window.__TAURI_INTERNALS__.invoke; window.__bozuk = true;
		window.__TAURI_INTERNALS__.invoke = async (k, a) => { if (k === "profile_open" && window.__bozuk) throw "Veri dosyası okunamadı veya bozuk; dosya değiştirilmedi."; const r = await i(k, a); if (k === "backup_restore") window.__bozuk = false; return r; }; })()`);
	await t.tikla(t.q(".pb-profile-card"));
	await t.tikla(t.metin("Bu profili yedekten kurtar"));
	await t.bekle(t.q(".pb-backup-list"));
	assert.equal(await t.d(`!!${t.metin("Şimdi yedekle")}`), false);
	await cek("profil-kurtarma");
	await t.tikla(t.metin("Geri yükle"));
	await t.tikla(t.metin("Bu yedeğe dön"));
	await t.bekle(t.q(".pb-home"));
	gecti("açılamayan profil yedekten açılır");
	assert.deepEqual(t.hatalar, []);
} finally {
	await t.kapat();
}
