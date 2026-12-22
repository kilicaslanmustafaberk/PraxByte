// 0.8.8 gerçek EXE kabulü: yanlış sorular, kalınan bölüm, yer imi, sözlük, arama, profil ayrımı ve
// yedekten geri yükleme. Ayar, profil, WebView2 ve geçici klasörler yapaydır; gerçek profillere dokunulmaz.
// Kullanım: node tools/acceptance/ogrenme-masaustu.mjs <praxbyte.exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-ogrenme-masaustu-"));
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const metin = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
let a;
const boyut = (width, height, deviceScaleFactor = 1) =>
	a.gonder("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile: false });
async function ac() {
	a = await cdpBaslat(exe, {
		env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), TEMP: work, TMP: work },
		udf: join(work, "web"),
	});
	await boyut(1920, 1080);
}
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
async function bekle(s, tur = 200) { for (let i = 0; i < tur; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(80); } throw Error(`Beklenen durum yok: ${s}`); }
async function tikla(s) { await bekle(`${s} && !${s}.disabled`); await d(`${s}.click()`).catch(() => {}); await sleep(200); }
async function cek(ad) { await sleep(300); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); }
async function yenile() { await d("(window.__eski = true, location.reload(), true)").catch(() => {}); await bekle("!window.__eski && document.readyState === 'complete'"); }
async function git(gorunum) { await d(`(sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(gorunum))}), true)`); await yenile(); }
async function profileGir(ad) {
	await bekle(`${q(".pb-profile-card")} || ${q(".pb-home")}`);
	if (await d(`!!${q(".pb-profile-card")}`)) await tikla(q(`.pb-profile-card[aria-label^="${ad}"]`));
	await bekle(q(".pb-home"));
}
const yanit = async (kart, v) => {
	await bekle(`(${kart})?.querySelector("textarea")`);
	await d(`(() => { const e = (${kart}).querySelector("textarea"); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
	await tikla(`[...(${kart}).querySelectorAll("button")].find((b) => b.innerText.trim() === "Kontrol et")`);
};
const DERS = "cpp.c03-aritmetik";
const yanlisSayisi = async () => {
	await git({ screen: "lessons", bolum: "yanlislar" });
	await bekle(`${q(".pb-filtreler")} || ${q(".pb-lesson-page")}?.innerText.includes("yanlış")`);
	await sleep(500);
	return d(`document.querySelectorAll(".pb-yanlis").length`);
};
const yedekAc = async () => { await git({ screen: "start" }); await bekle(q(".pb-home")); await tikla(q('.pb-rail-item[aria-label="Ayarlar"]')); await tikla(q("#pb-set-tab-backup")); await bekle(q(".pb-backup")); };

try {
	await ac();
	await bekle(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Çağrı Işık" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	await tikla(q('.pb-rail-item[aria-label="Ayarlar"]'));
	await tikla(q("#pb-set-tab-help"));
	await bekle(`${q("[aria-labelledby=pb-set-tab-help]")}?.innerText.includes("aday (deneme) sürümü")`);
	await tikla(q('[aria-label="Ayarları kapat"]'));
	assert.equal(await d(`!!${q("#pb-pratik-baslik")}`), false, "kayıt yokken özet gösterilmez");
	gecti("ana sayfa sade; sürüm aday olarak yazılıyor");

	await git({ screen: "lessons", lesson: DERS });
	await yanit(`document.querySelectorAll(".pb-ex")[1]`, "2 dk 25 sn");
	await tikla(q(".pb-yerimi"));
	const bolum = await d(`document.querySelectorAll("[data-bolum]")[1].dataset.bolum`);
	await d(`document.querySelectorAll("[data-bolum]")[1].scrollIntoView({ block: "start" })`);
	await sleep(900);
	assert.equal(await yanlisSayisi(), 1);
	await cek("yanlislar");
	await yedekAc();
	await tikla(metin("Şimdi yedekle"));
	await bekle(`/Yedek alındı ve doğrulandı|değişmedi|güncel/.test(${q(".pb-backup")}.innerText)`);
	console.log("çıkış ms", await cdpCikis(a));

	await ac();
	await profileGir("Çağrı");
	await bekle(q("#pb-pratik-baslik"));
	assert.ok((await d(`${q(".pb-hero")}.innerText`)).includes(bolum));
	await cek("ana-sayfa");
	await tikla(q(".pb-hero .pb-button-primary"));
	await bekle(`${q(".pb-kalinan")}?.innerText.includes(${JSON.stringify(bolum)})`);
	await sleep(400);
	assert.ok(Math.abs(await d(`document.querySelectorAll("[data-bolum]")[1].getBoundingClientRect().top - ${q(".pb-lessons")}.getBoundingClientRect().top`)) < 40);
	assert.equal(await d(`${q(".pb-yerimi")}.getAttribute("aria-pressed")`), "true");
	gecti("kapat-aç sonrası son ders, bölüm ve yer imi duruyor");

	assert.equal(await yanlisSayisi(), 1);
	await tikla(metin("Tekrar çöz"));
	await yanit(q(".pb-yanlis-kart .pb-ex"), "2 dk 15 sn");
	await sleep(500);
	const kayit = await d(`(async () => { const p = await window.__TAURI_INTERNALS__.invoke("profile_list"); return p.active; })()`).catch(() => null);
	assert.ok(kayit);
	assert.equal(await yanlisSayisi(), 0);
	gecti("aynı soru yeniden üretildi ve düzeltildi; liste boşaldı");

	// 0.8.9D ve 0.8.10A: süreç zorla sonlandırılınca yarım pratik ve ders notu kaybolmaz.
	await git({ screen: "lessons", lesson: DERS });
	await tikla(q(".pb-ders-notu summary"));
	await bekle(q(".pb-ders-notu-metin"));
	await d(`${q(".pb-ders-notu-metin")}.focus()`);
	await a.gonder("Input.insertText", { text: "Kalan işlemi: ğüşiöç İI" });
	await bekle(`${q(".pb-ders-notu")}.innerText.includes("Kaydedildi")`);
	await git({ screen: "lessons", bolum: "pratik" });
	await tikla(metin("Pratiğe başla"));
	await bekle(q(".pb-ex"));
	await tikla(metin("Boş bırak ve geç"));
	await bekle(`document.body.innerText.includes("Soru 2 / 10")`);
	await sleep(500);
	const soruMetni = await d(`${q(".pb-ex")}.innerText`);
	a.proc.kill("SIGKILL");
	await sleep(1500);
	await ac();
	await profileGir("Çağrı");
	await git({ screen: "lessons", bolum: "pratik" });
	await bekle(q(".pb-yarim"));
	assert.match(await d(`${q(".pb-yarim")}.innerText`), /10 sorunun 2\. sorusu.*1 boş/);
	await cek("pratik-yarim");
	await tikla(metin("Pratiğe devam et"));
	await bekle(`document.body.innerText.includes("Soru 2 / 10") && ${q(".pb-ex")}`);
	assert.equal(await d(`${q(".pb-ex")}.innerText`), soruMetni);
	await git({ screen: "lessons", lesson: DERS });
	await tikla(q(".pb-ders-notu summary"));
	await bekle(`${q(".pb-ders-notu-metin")}?.value === "Kalan işlemi: ğüşiöç İI"`);
	await cek("ders-notu");
	gecti("zorla kapatma sonrası yarım pratik aynı soruyla, ders notu aynı metinle duruyor");

	for (const [gorunum, ad] of [["ilerleme", "ilerleme"], ["pratik", "pratik"], ["sozluk", "sozluk"], ["dersler", "dersler"]]) {
		await git({ screen: "lessons", bolum: gorunum });
		await bekle(`${q(".pb-filtreler")} || ${q(".pb-dil-karti")} || ${q(".pb-egitim-karti")} || ${q(".pb-lessons h1")}`);
		await sleep(500);
		await cek(ad);
		await boyut(2560, 1600);
		await cek(`${ad}-2560x1600`);
		await boyut(1920, 1080);
		assert.ok((await d(`(() => { const p = ${q(".pb-lessons")}; return p.scrollWidth - p.clientWidth; })()`)) <= 0);
	}
	await d(`${q(".pb-arama input")}.focus()`);
	await a.gonder("Input.insertText", { text: "işaretçi" });
	await bekle(`document.querySelectorAll("button.pb-lesson-card").length < 30 && document.querySelectorAll("button.pb-lesson-card").length > 0`);
	await cek("ders-arama");
	gecti("ilerleme, pratik, sözlük ve arama gerçek uygulamada açılıyor (1920x1080 ve 2560x1600)");

	await a.inv("profile_create", { name: "İkinci", avatar: 2 });
	await a.inv("profile_close");
	await yenile();
	await profileGir("İkinci");
	assert.equal(await d(`!!${q("#pb-pratik-baslik")}`), false);
	assert.equal(await yanlisSayisi(), 0);
	await a.inv("profile_close");
	await yenile();
	await profileGir("Çağrı");
	gecti("ikinci profil birincinin kayıtlarını görmüyor");

	await yedekAc();
	await tikla(`[...document.querySelectorAll(".pb-backup-list > li")].find((x) => x.innerText.includes("Senin aldığın")).querySelector("button")`);
	await tikla(metin("Bu yedeğe dön"));
	await sleep(1500);
	await bekle(q(".pb-home"));
	assert.equal(await yanlisSayisi(), 1, "yedekteki düzeltilmemiş yanlış geri gelir");
	gecti("yedekten dönünce soru geçmişi yedekteki hâline geldi");
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	if (!a.cikti()) console.log("çıkış ms", await cdpCikis(a));
	try { rmSync(work, { recursive: true, force: true }); } catch {}
}
