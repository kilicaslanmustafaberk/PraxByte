// 0.9.7 görünür masaüstü kabulü: gerçek pencere davranışı. Alt+Tab ile gidip gelince editör odağı ve yazı korunur,
// farenin geri ve ileri tuşları sayfa değiştirir, tekerlek uzun dersi kaydırır, pencere bağlı bütün monitörlere
// taşınır, her monitörün kendi Windows ölçeğinde çizilir ve F11 o monitörü kaplar. Profil ve ayarlar yapaydır.
// Alt+Tab için testin kendi açtığı yardımcı pencere kullanılır; başka programa dokunulmaz.
// Kullanım (yalnız kullanıcı izniyle): node tools/test/calistir.mjs masaustu --izin --exe=<praxbyte.exe>
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { gorunurSart } from "../test/masaustu.mjs";
import { cdpBaslat, sleep } from "./lab-cdp.mjs";

gorunurSart("Gerçek pencere açar, tuş ve fare olayı gönderir.");
const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-pencere-"));
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
const T = { enter: 13, a: 65, f11: 122, ctrl: 17 };

const a = await cdpBaslat(exe, {
	env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), TEMP: work, TMP: work },
	udf: join(work, "web"),
});
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
async function bekle(s, tur = 120) { for (let i = 0; i < tur; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(80); } throw Error(`Beklenen durum yok: ${s}\n${await d("document.body.innerText.slice(0, 700)").catch(() => "")}`); }
async function tikla(s) { await bekle(`${s} && !${s}.disabled`); await d(`(${s}.click(), true)`).catch(() => {}); await sleep(200); }
async function cek(ad) { await sleep(300); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); }
async function git(g) {
	await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(g))}), location.reload(), true)`).catch(() => {});
	await bekle("!window.__eski && document.readyState === 'complete'");
}
const ps = (dosya, ...ek) => spawn("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", ...dosya, ...ek], { stdio: ["pipe", "pipe", "inherit"], windowsHide: true });
const satirOku = (p) => {
	const it = createInterface({ input: p.stdout })[Symbol.asyncIterator]();
	return async () => { const r = await it.next(); if (r.done || r.value === "KULLANICI") throw Error("Kullanıcı bilgisayarı kullanıyor ya da yardımcı kapandı; test durduruldu."); return r.value; };
};

await bekle("document.readyState === 'complete' && document.querySelector('button')");
const yardimci = ps(["-Command", "Add-Type -A System.Windows.Forms; $f = New-Object Windows.Forms.Form; $f.Text = 'PraxByte sinama yardimcisi'; $f.Width = 420; $f.Height = 200; $f.Add_Shown({ $f.WindowState = 'Minimized'; $f.WindowState = 'Normal'; [Console]::WriteLine('ACIK') }); [void]$f.ShowDialog()"]);
await satirOku(yardimci)();
const girdi = ps(["-File", resolve(import.meta.dirname, "../test/GercekTus.ps1"), "-SurecNo", String(a.pid)]);
const oku = satirOku(girdi);
await oku();
const yap = async (k) => { girdi.stdin.write(`${k}\n`); const c = await oku(); if (c === "False") throw Error(`Girdi gönderilemedi, pencere önde değil: ${k}`); await sleep(300); return c; };
const bas = (tus, ...ek) => yap(`TUS ${ek.join() || "-"} ${tus}`);
const yaz = (t) => yap(`YAZ ${JSON.stringify(t)}`);
const boyut = async () => (await yap("BOYUT")).split(",").map(Number);
const tasma = () => d("document.documentElement.scrollWidth - innerWidth");

try {
	await yap("ONE");
	await d("(window.focus(), true)");
	await bekle(q("form .pb-input"));
	await d(`(${q("form .pb-input")}.focus(), true)`);
	await yaz("Işıl");
	await bas(T.enter);
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));

	// Uzun ders: gerçek tekerlek, sonra farenin yan tuşları.
	await tikla(q('.pb-rail-item[aria-label="Laboratuvarlar"]'));
	await bekle(q('[aria-label="Örnekle başla: JavaScript"]'));
	await tikla(q('.pb-rail-item[aria-label="Not defterim"]'));
	await bekle(q('[placeholder="Notlarda ara"], [aria-label="Notlarda ara"]'));
	await yap("FARE geri");
	await bekle(q('[aria-label="Örnekle başla: JavaScript"]'));
	await yap("FARE geri");
	await bekle(q(".pb-home"));
	await yap("FARE ileri");
	await bekle(q('[aria-label="Örnekle başla: JavaScript"]'));
	gecti("farenin geri ve ileri tuşları sayfa değiştirir");

	await git({ screen: "lessons", lesson: "cpp.c05-break-continue" });
	const kaydir = `[...document.querySelectorAll("main, main *, html")].filter((e) => e.scrollHeight > e.clientHeight + 400 && e.clientHeight > 300 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((x, y) => y.clientWidth - x.clientWidth)[0]`;
	await bekle(kaydir);
	const once = await d(`${kaydir}.scrollTop`);
	for (let i = 0; i < 6; i++) await yap("TEKER 3");
	await sleep(600);
	const sonra = await d(`${kaydir}.scrollTop`);
	assert.ok(sonra > once + 600, `tekerlek dersi kaydırmalı: ${once} → ${sonra}`);
	gecti(`tekerlek uzun dersi kaydırır (${Math.round(once)} → ${Math.round(sonra)} piksel)`);

	// Alt+Tab: yazı yarım kalır, odak geri gelir.
	await git({ screen: "labs" });
	await tikla(q('[aria-label="Örnekle başla: JavaScript"]'));
	const editor = q(".pb-js-editor .cm-content");
	await bekle(editor);
	await d(`(${editor}.focus(), true)`);
	await bas(T.a, T.ctrl);
	await yaz("console.log('yarım");
	// Yardımcı pencere, uygulamadan hemen önceki pencere olsun diye bir kez öne gelir.
	await yap(`YARDIMCIONE ${yardimci.pid}`);
	await yap("ONE");
	await yap(`ALTTAB ${yardimci.pid}`);
	if (Number(await yap("ONDEKI")) !== yardimci.pid) throw Error("Alt+Tab testin yardımcı penceresine gitmedi; başka programa dokunmamak için test durduruldu.");
	assert.equal(await d("document.hasFocus()"), false);
	await yap(`ALTTAB ${yardimci.pid}`);
	assert.equal(Number(await yap("ONDEKI")), a.pid);
	await yaz(" kaldı');");
	await bekle(`${editor}.innerText.includes("console.log('yarım kaldı');")`);
	gecti("Alt+Tab ile gidip gelince editör odağı sürer, yazı kaldığı yerden devam eder");

	// Monitörler: her biri kendi Windows ölçeğiyle.
	const ekranlar = (await yap("EKRANLAR")).split(";").map((x) => { const [sol, ust, sag, alt, dpi] = x.split(",").map(Number); return { sol, ust, sag, alt, olcek: dpi / 96 }; });
	let ilk = await boyut();
	const tamMi = (r, e) => r[0] <= e.sol && r[1] <= e.ust && r[2] >= e.sag && r[3] >= e.alt;
	if (ekranlar.some((e) => tamMi(ilk, e))) { await bas(T.f11); await sleep(900); }
	for (const [i, e] of ekranlar.entries()) {
		const g = Math.min(1100 * e.olcek, e.sag - e.sol - 80), y = Math.min(700 * e.olcek, e.alt - e.ust - 120);
		// Farklı ölçekli monitöre geçince Windows pencereyi yeniden boyutlar; ikinci taşıma son boyutu verir.
		for (let k = 0; k < 2; k++) { await yap(`TASI ${[e.sol + 40, e.ust + 40, g, y].map(Math.round)}`); await sleep(700); }
		assert.equal(await d("Math.round(devicePixelRatio * 100)"), Math.round(e.olcek * 100), "sayfa monitörün ölçeğini kullanmalı");
		assert.ok((await tasma()) <= 0, `monitör ${i + 1}: yana taşma`);
		assert.ok(await d(`${editor}.innerText.includes("yarım kaldı")`), "taşıma yazıyı silmemeli");
		await cek(`monitor-${i + 1}-pencere`);
		await yap("ONE");
		await bas(T.f11);
		await sleep(1000);
		assert.ok(tamMi(await boyut(), e), `F11 ${i + 1}. monitörü kaplamalı`);
		assert.ok((await tasma()) <= 0, `monitör ${i + 1}: tam ekranda yana taşma`);
		await cek(`monitor-${i + 1}-tam-ekran`);
		await bas(T.f11);
		await sleep(1000);
		assert.ok(!tamMi(await boyut(), e), "ikinci F11 pencereye dönmeli");
		gecti(`${i + 1}. monitör: ${e.sag - e.sol}x${e.alt - e.ust}, Windows ölçeği %${Math.round(e.olcek * 100)}; pencere ve F11 tamam`);
	}

	// Boyut değişimi: üç ekran, dört pencere boyutu, gerçek ölçekte.
	const e = ekranlar.find((x) => x.sol === 0 && x.ust === 0) ?? ekranlar[0];
	for (const [ad, g] of [["ana", { screen: "start" }], ["ders", { screen: "lessons", lesson: "cpp.c05-break-continue" }], ["harita", { screen: "harita" }]]) {
		await git(g);
		await bekle("document.querySelector('main')?.innerText.length > 200");
		for (const [gen, yuk] of [[700, 560], [900, 600], [1100, 680], [1260, 690]]) {
			await yap(`TASI ${[e.sol + 10, e.ust + 10, Math.min(gen * e.olcek, e.sag - e.sol - 20), Math.min(yuk * e.olcek, e.alt - e.ust - 60)].map(Math.round)}`);
			await sleep(350);
			assert.ok((await tasma()) <= 0, `${ad} ${gen}x${yuk}: yana taşma ${await tasma()}`);
		}
	}
	gecti("ana sayfa, ders ve harita dört pencere boyutunda yana taşmaz");
	await a.inv("app_exit").catch(() => {});
	for (let i = 0; i < 100 && !a.cikti(); i++) await sleep(80);
	assert.ok(a.cikti(), "uygulama kapanmadı");
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	girdi.kill();
	yardimci.kill();
	a.kapat();
	for (let i = 0; i < 20; i++) { try { rmSync(work, { recursive: true, force: true }); break; } catch { await sleep(250); } }
}
process.exit();
