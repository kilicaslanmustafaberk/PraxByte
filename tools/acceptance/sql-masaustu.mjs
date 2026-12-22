// 0.8.6 gerçek EXE kabulü: SQL dersi, görsel SQL, SQL projesi kaydı ve profil yedeği.
// Ayar, profil, WebView2 ve geçici klasörler yapaydır; gerçek kullanıcı profillerine dokunulmaz.
// Kullanım: node tools/acceptance/sql-masaustu.mjs <praxbyte.exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-sql-masaustu-"));
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const metin = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
let a;
async function ac() {
	a = await cdpBaslat(exe, {
		env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), TEMP: work, TMP: work },
		udf: join(work, "web"),
	});
	await a.gonder("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
}
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
async function bekle(s, tur = 200) { for (let i = 0; i < tur; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(80); } throw Error(`Beklenen durum yok: ${s}`); }
async function tikla(s) { await bekle(`${s} && !${s}.disabled`); await d(`${s}.click()`).catch(() => {}); await sleep(200); }
async function cek(ad) { await sleep(300); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); }
async function git(gorunum) { const t = performance.now(); await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(gorunum))}), location.reload(), true)`).catch(() => {}); await bekle("!window.__eski && document.readyState === 'complete'"); return t; }
const PROJE = { screen: "project", projectId: "tsql.proje.satis-ve-stok", editor: "codemirror" };
const yazi = `document.querySelector(".pb-sql-gorev textarea")`;
const SQL = "SELECT SiparisId, SUM(Adet * BirimFiyat) AS Tutar -- şğıİöüç\nFROM SiparisDetay\nGROUP BY SiparisId;";
const sqlYaz = (m) => d(`(() => { const e = ${yazi}; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(e, ${JSON.stringify(m)}); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
const kaydoldu = () => bekle(`${q(".pb-statusbar")}?.innerText.includes("Kaydedildi")`);
const yedekAc = async () => { await tikla(q('.pb-rail-item[aria-label="Ayarlar"]')); await tikla(q("#pb-set-tab-backup")); await bekle(q(".pb-backup")); };

try {
	await ac();
	await bekle(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Çağrı Işık" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	const olcum = { hazirMs: a.hazirMs };

	let t = await git({ screen: "sqllab" });
	await bekle(metin("Sonraki adım"));
	olcum.gorselSqlMs = Math.round(performance.now() - t);
	await tikla(`[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === "İlişki şeması")`);
	await bekle(q(".pb-sg-sema svg"));
	await cek("gorsel-sql");
	gecti("görsel SQL gerçek uygulamada açılıyor");

	t = await git({ screen: "lessons", lesson: "tsql.t06-inner-join" });
	await bekle(`document.body.innerText.includes("INNER JOIN") && ${q("h1")}`);
	olcum.dersMs = Math.round(performance.now() - t);
	await cek("ders-inner-join");
	gecti("T06 INNER JOIN dersi açılıyor");

	t = await git(PROJE);
	await bekle(yazi);
	olcum.projeMs = Math.round(performance.now() - t);
	await sqlYaz(SQL);
	await kaydoldu();
	await cek("proje");
	await tikla(q('.pb-rail-item[aria-label="Ana sayfa"]'));
	await bekle(q(".pb-home"));
	await yedekAc();
	await tikla(metin("Şimdi yedekle"));
	await bekle(`/Yedek alındı ve doğrulandı|değişmedi|güncel/.test(${q(".pb-backup")}.innerText)`);
	await cek("yedek");
	gecti("proje sorgusu kaydedildi, elle yedek alındı ve doğrulandı");

	await git(PROJE);
	await bekle(yazi);
	assert.equal(await d(`${yazi}.value`), SQL);
	await sqlYaz("SELECT 1; -- yedekten sonra");
	await kaydoldu();
	console.log("çıkış ms", await cdpCikis(a));
	await ac();
	if (!(await d(`!!${q(".pb-home")}`))) { await bekle(`${q(".pb-home")} || ${q(".pb-profile-card")}`); if (await d(`!!${q(".pb-profile-card")}`)) await tikla(q(".pb-profile-card")); }
	await bekle(q(".pb-home"));
	await git(PROJE);
	await bekle(yazi);
	assert.equal(await d(`${yazi}.value`), "SELECT 1; -- yedekten sonra");
	gecti("uygulama kapanıp açılınca son sorgu duruyor");

	await tikla(q('.pb-rail-item[aria-label="Ana sayfa"]'));
	await bekle(q(".pb-home"));
	await yedekAc();
	await tikla(`[...document.querySelectorAll(".pb-backup-list > li")].find((x) => x.innerText.includes("Senin aldığın")).querySelector("button")`);
	await tikla(metin("Bu yedeğe dön"));
	await sleep(1500);
	await bekle(q(".pb-home"));
	await git(PROJE);
	await bekle(yazi);
	assert.equal(await d(`${yazi}.value`), SQL);
	gecti("geri yüklemeden sonra yedekteki sorgu Türkçe harfleriyle geldi");
	console.log("ölçüm", JSON.stringify(olcum));
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	if (!a.cikti()) console.log("çıkış ms", await cdpCikis(a));
	try { rmSync(work, { recursive: true, force: true }); } catch {}
}
