// 0.8.15 gerçek EXE kabulü: arayüz yazı boyutu ve karşıtlık uygulanır, ekran değişince ve uygulama
// kapanıp açılınca korunur, büyük yazıda taşma olmaz; mouse yan tuşları ve Alt+ok WebView2 içinde çalışır.
// Mouse olayları tarayıcı protokolüyle üretilir; fiziksel mouse sınaması değildir. Veriler geçicidir.
// Kullanım: node tools/acceptance/erisim-masaustu.mjs <exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-erisim-"));
let a;
const ac = async () => {
	a = await cdpBaslat(exe, {
		env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), TEMP: work, TMP: work },
		udf: join(work, "web"),
	});
};
const d = async (s) => {
	const r = await a.deger(s);
	if (r.hata !== undefined) throw Error(JSON.stringify(r.hata));
	return r.ok;
};
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const metin = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const bekle = async (s, tur = 200) => {
	for (let i = 0; i < tur; i++) {
		if (await d(`!!(${s})`).catch(() => false)) return;
		await sleep(80);
	}
	throw Error(`Beklenen durum yok: ${s}`);
};
const tikla = async (s) => {
	await bekle(`${s} && !${s}.disabled`);
	await d(`${s}.click()`).catch(() => {});
	await sleep(200);
};
const gecti = (m) => console.log(`GEÇTİ  ${m}`);
const sec = (deger) => d(`(() => { const s = [...document.querySelectorAll("label")].find((l) => l.innerText.startsWith("Arayüz yazı boyutu")).querySelector("select"); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, "${deger}"); s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
const ayarAc = async () => { await tikla(q("[aria-label^='Ayarlar']")); await tikla(q("#pb-set-tab-access")); };
const git = async (g, hazir) => {
	await d(`(sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(g))}), setTimeout(() => location.reload(), 0), true)`);
	await sleep(1200);
	await bekle(q(hazir), 300);
	await sleep(400);
};
const oran = () => d("devicePixelRatio");
try {
	await ac();
	await bekle(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Erişim Öz" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	const ilk = await oran();
	await ayarAc();
	await sec(150);
	for (let i = 0; i < 50 && Math.abs((await oran()) / ilk - 1.5) > 0.02; i++) await sleep(80);
	assert.ok(Math.abs((await oran()) / ilk - 1.5) < 0.02, `yakınlaştırma oranı ${(await oran()) / ilk}`);
	await tikla(q("input[type=radio][value=yuksek]"));
	await bekle(`${q(".pb-save-state")}?.dataset.state === "saved"`);
	gecti("yazı boyutu %150 ve yüksek karşıtlık anında uygulanır ve kaydedilir");
	for (const [ad, g, hazir] of [
		["ana-sayfa", { screen: "start" }, ".pb-home"],
		["ders", { screen: "lessons", lesson: "cpp.c05-for-dongusu" }, "h1"],
		["cpp-laboratuvari", { screen: "cpplab", editor: "codemirror" }, ".cpp-ekran"],
		["editor-monaco", { screen: "editor", editor: "monaco" }, ".monaco-editor"],
	]) {
		await git(g, hazir);
		assert.ok(Math.abs((await oran()) / ilk - 1.5) < 0.02, `${ad}: yakınlaştırma korunmadı`);
		assert.equal(await d("document.documentElement.dataset.karsitlik"), "yuksek", ad);
		assert.ok((await d("document.documentElement.scrollWidth - innerWidth")) <= 1, `${ad}: yatay taşma`);
		const r = await a.gonder("Page.captureScreenshot", { format: "png" });
		writeFileSync(join(ekran, `masaustu-${ad}-buyuk.png`), Buffer.from(r.result.data, "base64"));
	}
	gecti("dört ekranda (Monaco belgesi dahil) ayar korunur, yatay taşma yok");
	await cdpCikis(a);
	await ac();
	await bekle(`${q(".pb-profile-card")} || ${q(".pb-home")}`);
	if (await d(`!!${q(".pb-profile-card")}`)) await tikla(q(".pb-profile-card"));
	await bekle(q(".pb-home"));
	await sleep(500);
	assert.ok(Math.abs((await oran()) / ilk - 1.5) < 0.02, "yeniden açılışta yakınlaştırma");
	await ayarAc();
	await tikla(metin("Bu bölümü varsayılana döndür"));
	for (let i = 0; i < 50 && Math.abs((await oran()) - ilk) > 0.02; i++) await sleep(80);
	assert.ok(Math.abs((await oran()) - ilk) < 0.02, "varsayılana dönüş");
	await tikla(metin("Kapat"));
	gecti("uygulama kapanıp açılınca ayar durur; varsayılana dönüş çalışır");

	const iz = (m) => bekle(`${q(".pb-trail")}?.innerText.includes(${JSON.stringify(m)})`);
	const yan = async (button) => {
		for (const type of ["mousePressed", "mouseReleased"])
			await a.gonder("Input.dispatchMouseEvent", { type, x: 700, y: 400, button, clickCount: 1 });
	};
	await tikla(metin("Eğitimler"));
	await iz("Eğitimler");
	await tikla(q(".pb-rail-item[aria-label='Not defterim'], .pb-rail-item[aria-label='Not defteri']"));
	await iz("Not defterim");
	await yan("back");
	await iz("Eğitimler");
	await yan("back");
	await iz("Ana sayfa");
	await yan("forward");
	await iz("Eğitimler");
	for (const type of ["rawKeyDown", "keyUp"])
		await a.gonder("Input.dispatchKeyEvent", { type, key: "ArrowLeft", code: "ArrowLeft", windowsVirtualKeyCode: 37, modifiers: 1 });
	await iz("Ana sayfa");
	gecti("mouse geri/ileri tuşu ve Alt+Sol gerçek WebView2 içinde birer adım gider");
	console.log("çıkış ms", await cdpCikis(a));
} finally {
	if (a && !a.cikti()) console.log("test çıkışı", await cdpCikis(a));
	try { rmSync(work, { recursive: true, force: true }); } catch {}
}
