// 0.9.5 gerçek EXE taraması: JavaScript ve SQL uygulamalı çalışmalarının örnek ve öteki çözümleri, öğrencinin gördüğü
// ekranda yazılıp denetlenir. Assembly çözümleri uygulama-masaustu.mjs içindedir. SQL Server'a özgü yazım kullanan
// SQL çalışması uygulamada çalıştırılamaz; o zaman ekranda bunun yazdığı denetlenir ve sayısı ayrıca verilir.
// Kullanım: node tools/acceptance/calisma-tarama.mjs <praxbyte.exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { UYGULAMALAR as JS } from "../../apps/desktop/src/uygulamalar/js.ts";
import { UYGULAMALAR as SQL } from "../../apps/desktop/src/uygulamalar/sql.ts";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-calisma-tarama-"));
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
async function bekle(s, tur = 200) { for (let i = 0; i < tur; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(80); } throw Error(`Beklenen durum yok: ${s}\n${await d("document.querySelector('main')?.innerText.slice(0, 1500)").catch(() => "")}`); }
async function tikla(s) { await bekle(`${s} && !${s}.disabled`); await d(`(${s}.click(), true)`).catch(() => {}); await sleep(150); }
async function cek(ad) { await sleep(300); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); }
async function git(g) { await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(g))}), location.reload(), true)`).catch(() => {}); await bekle("!window.__eski && document.readyState === 'complete'"); }
const sonuc = q(".pb-uyg-sonuc");
async function calisma(egitim, id) {
	await bekle(`${q(".pb-uyg")} || ${q("[data-uygulama]")}`);
	if (await d(`!!${q(".pb-uyg")}`)) await tikla(q(".pb-uyg > button"));
	await tikla(`${q(`[data-uygulama="${id}"]`)}.querySelector("button")`);
	await bekle(q(".pb-uyg-alan"));
}
const alan = (kod) => d(`(() => { const e = ${q(".pb-uyg-alan")}; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(e, ${JSON.stringify(kod)}); e.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`);

const kalan = [];
try {
	await ac();
	// Yazı, kutu odağı almadan gönderilirse kaybolur.
	await bekle(`${q("form .pb-input")} && (${q("form .pb-input")}.focus(), document.activeElement === ${q("form .pb-input")})`);
	await a.gonder("Input.insertText", { text: "Deneme" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	await git({ screen: "lessons", egitim: "javascript", sekme: "uygulamalar" });
	for (const u of JS) {
		await calisma("javascript", u.id);
		// Başlangıç kodu araya girer: geçmemesi hem denetimin ayırt ettiğini hem de ekranda eski sonucun kalmadığını gösterir.
		for (const [kod, gecmeli] of [[u.cozum, true], [u.baslangic, false], [u.alternatif.kod, true]]) {
			const gecti = `(!!${sonuc}?.querySelector("[data-durum]") && !${sonuc}.querySelector("[data-durum=kaldi]"))`;
			await alan(kod.join("\n"));
			await tikla(metin("Kodumu denetle"));
			await bekle(`${sonuc}?.innerText && !${metin("Kodumu denetle")}?.disabled && ${gecti} === ${gecmeli}`, 60).catch(async () => kalan.push(`${u.id} (${gecmeli ? "çözüm geçmedi" : "başlangıç kodu geçti"}): ${await d(`${sonuc}?.innerText ?? "sonuç yok"`)}`));
		}
	}
	console.log(`${JS.length} JavaScript çalışması, ${kalan.length} sorunlu`);
	const once = kalan.length;
	let calisan = 0, sunucu = 0;
	await git({ screen: "lessons", egitim: "tsql", sekme: "uygulamalar" });
	for (const u of SQL) {
		await calisma("tsql", u.id);
		const dugme = metin("Örnek tablolarda dene");
		if (!(await d(`!!${dugme}`))) {
			sunucu++;
			if (!(await d(`/SQL Server’a özgü bir yazım kullanır/.test(document.body.innerText)`))) kalan.push(`${u.id}: neden denenemediği yazmıyor`);
			continue;
		}
		calisan++;
		await alan(u.cozum.join("\n"));
		await tikla(dugme);
		await bekle(`${sonuc}?.querySelector("li") && !${dugme}?.disabled`).catch(() => {});
		if (!(await d(`/Sonucun doğru/.test(${sonuc}?.innerText ?? "")`))) kalan.push(`${u.id}: ${await d(`${sonuc}?.innerText ?? "sonuç yok"`)}`);
	}
	await cek("sql-son");
	console.log(`${SQL.length} SQL çalışması: ${calisan} çalıştı, ${sunucu} SQL Server'a özgü, ${kalan.length - once} sorunlu`);
	for (const x of kalan) console.log(`KALDI  ${x.slice(0, 500)}`);
	console.log("çıkış ms", await cdpCikis(a));
	assert.equal(kalan.length, 0);
} catch (e) {
	console.error(e);
	process.exitCode = 1;
	await cdpCikis(a).catch(() => {});
} finally {
	rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
