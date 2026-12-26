// 0.9.6 görünür masaüstü kabulü: gerçek pencere, gerçek odak ve gerçek klavye. F11, ESC, Alt+F4, kod yazma,
// çalıştırma, ayarlar, not kaydı, profil değişimi ve yeniden açılış denenir. Profil ve ayarlar yapaydır.
// Tuşlar yalnız bu testin penceresi öndeyken gider; kullanıcı klavyeye ya da fareye dokunursa test durur.
// Kullanım (yalnız kullanıcı izniyle): node tools/test/calistir.mjs masaustu --izin --exe=<praxbyte.exe>
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { gorunurSart } from "../test/masaustu.mjs";
import { cdpBaslat, sleep } from "./lab-cdp.mjs";

gorunurSart("Gerçek pencere açar ve gerçek tuş gönderir.");
const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-klavye-"));
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const metin = (t) => `[...document.querySelectorAll("button, a")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
let a;
let tuslar;
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
async function bekle(s, tur = 120) { for (let i = 0; i < tur; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(80); } throw Error(`Beklenen durum yok: ${s}\n${await d("document.body.innerText.slice(0, 700)").catch(() => "")}`); }
async function tikla(s) { await bekle(`${s} && !${s}.disabled`); await d(`(${s}.click(), true)`).catch(() => {}); await sleep(200); }
async function cek(ad) { await sleep(300); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); }

function klavye(pid) {
	const p = spawn("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", resolve(import.meta.dirname, "../test/GercekTus.ps1"), "-SurecNo", String(pid)], { stdio: ["pipe", "pipe", "inherit"], windowsHide: true });
	const satirlar = createInterface({ input: p.stdout })[Symbol.asyncIterator]();
	const oku = async () => { const r = await satirlar.next(); if (r.done || r.value === "KULLANICI") throw Error("Kullanıcı bilgisayarı kullanıyor ya da tuş yardımcısı kapandı; test durduruldu."); return r.value; };
	const yap = async (k) => { p.stdin.write(`${k}\n`); const c = await oku(); if (c === "False") throw Error(`Tuş gönderilemedi, pencere önde değil: ${k}`); await sleep(250); return c; };
	return { hazir: oku, one: () => yap("ONE"), bas: (tus, ...ek) => yap(`TUS ${ek.join() || "-"} ${tus}`), yaz: (t) => yap(`YAZ ${JSON.stringify(t)}`), boyut: async () => (await yap("BOYUT")).split(",").map(Number), kapat: () => p.kill() };
}
const T = { enter: 13, esc: 27, a: 65, n: 78, f4: 115, f5: 116, f11: 122, ctrl: 17, alt: 18 };
async function ac() {
	a = await cdpBaslat(exe, {
		env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), TEMP: work, TMP: work },
		udf: join(work, "web"),
	});
	await bekle("document.readyState === 'complete' && document.querySelector('button')");
	tuslar = klavye(a.pid);
	await tuslar.hazir();
	await tuslar.one();
	await d("(window.focus(), true)");
}
const cikisAcik = q("#pb-exit-title");
const kapandi = async () => { for (let i = 0; i < 100 && !a.cikti(); i++) await sleep(80); assert.ok(a.cikti(), "uygulama kapanmadı"); tuslar.kapat(); a.kapat(); };

try {
	await ac();
	await bekle(q("form .pb-input"));
	await d(`(${q("form .pb-input")}.focus(), true)`);
	await tuslar.yaz("Çağrı Işık");
	assert.equal(await d(`${q("form .pb-input")}.value`), "Çağrı Işık");
	await tuslar.bas(T.enter);
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	gecti("gerçek klavyeyle Türkçe ad yazıldı, Enter profil oluşturdu");

	const ilk = await tuslar.boyut();
	await tuslar.bas(T.f11);
	await sleep(900);
	const iki = await tuslar.boyut();
	assert.notDeepEqual(iki, ilk, "F11 pencereyi değiştirmeli");
	await cek("f11");
	await tuslar.bas(T.f11);
	await sleep(900);
	assert.deepEqual(await tuslar.boyut(), ilk, "ikinci F11 eski boyuta dönmeli");
	gecti(`F11 tam ekran ile pencere arasında geçer (${ilk} / ${iki})`);

	await tuslar.bas(T.esc);
	await bekle(cikisAcik);
	await cek("esc-cikis");
	await tuslar.bas(T.esc);
	await bekle(`!${cikisAcik}`);
	gecti("ESC ana sayfada çıkış sorusunu açar, ikinci ESC kapatır");

	await tikla(q('.pb-rail-item[aria-label="Ayarlar"]'));
	await bekle(q('[id^="pb-set-tab-"]'));
	await tuslar.bas(T.esc);
	await bekle(`!${q('[id^="pb-set-tab-"]')}`);
	assert.equal(await d(`!!${cikisAcik}`), false);
	gecti("ESC ayarları kapatır, çıkış sorusu açılmaz");

	await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", JSON.stringify({ screen: "labs" })), location.reload(), true)`).catch(() => {});
	await bekle("!window.__eski && document.readyState === 'complete'");
	await tikla(`document.querySelector('[aria-label="Örnekle başla: JavaScript"]')`);
	const editor = q(".pb-js-editor .cm-content");
	await bekle(editor);
	const durum = `${q(".pb-js-durum[role=status]")}?.innerText ?? ""`;
	const yeniKod = async (kod) => { await d(`(${editor}.focus(), true)`); await tuslar.bas(T.a, T.ctrl); await tuslar.yaz(kod); };
	await yeniKod("console.log('Çıktı', 6 * 7);");
	await tikla(metin("Çalıştır"));
	await bekle(`(${q(".pb-js-konsol")}?.innerText ?? "").includes("Çıktı 42")`);
	await cek("klavye-kod");
	gecti("editöre gerçek tuşlarla yazılan kod çalıştı");
	await yeniKod("while (true) {}");
	await tikla(metin("Çalıştır"));
	await bekle(`/uzun süre|durduruldu/i.test(${durum})`);
	gecti("sonsuz döngü durdu, pencere yanıt vermeyi sürdürdü");

	await tuslar.bas(T.f4, T.alt);
	await bekle(cikisAcik);
	assert.equal(a.cikti(), null, "Alt+F4 sormadan kapatmamalı");
	await cek("alt-f4");
	await tikla(`[...document.querySelectorAll(".pb-exit .pb-button-danger")][0]`);
	await kapandi();
	gecti("Alt+F4 önce sorar, onayla uygulama kapanır");

	await ac();
	await bekle(`document.body.innerText.includes("Çağrı Işık")`);
	gecti("yeniden açılışta profil duruyor");
	await a.inv("app_exit").catch(() => {});
	await kapandi();
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	tuslar?.kapat();
	if (a && !a.cikti()) a.proc.kill();
	await sleep(500);
	try { rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}
}
