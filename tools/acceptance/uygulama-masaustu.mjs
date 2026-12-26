// 0.9.4 gerçek EXE kabulü: uygulamalı çalışmadaki kod laboratuvarda yeni dosya olarak açılır.
// Assembly'de 28 çalışmanın örnek çözümü eğitim modelinde denetlenir, sonra gerçek NASM ve MartyPC ile
// çalıştırılıp aynı yazmaç değerlerini verir. Ayar, profil ve WebView2 klasörleri yapaydır.
// Kullanım: node tools/acceptance/uygulama-masaustu.mjs <praxbyte.exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { UYGULAMALAR } from "../../apps/desktop/src/uygulamalar/asm.ts";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-uygulama-masaustu-"));
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const metin = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
let a;
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
async function bekle(s, tur = 200) { for (let i = 0; i < tur; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(80); } throw Error(`Beklenen durum yok: ${s}`); }
async function tikla(s) { await bekle(`${s} && !${s}.disabled`); await d(`${s}.click()`).catch(() => {}); await sleep(150); }
async function cek(ad) { await sleep(300); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); }
async function tus(key, kod) { for (const type of ["rawKeyDown", "keyUp"]) await a.gonder("Input.dispatchKeyEvent", { type, key, code: key, windowsVirtualKeyCode: kod }); await sleep(80); }
async function yenile() { await d("(window.__eski = true, location.reload(), true)").catch(() => {}); await bekle("!window.__eski && document.readyState === 'complete'"); }
async function git(gorunum) { await d(`(sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(gorunum))}), true)`); await yenile(); }
async function calisma(egitim, id, kod) {
	await git({ screen: "lessons", egitim, sekme: "uygulamalar" });
	await bekle(`${q(".pb-uyg")} || ${q("[data-uygulama]")}`);
	if (await d(`!!${q(".pb-uyg")}`)) await tikla(q(".pb-uyg > button"));
	await tikla(`${q(`[data-uygulama="${id}"]`)}.querySelector("button")`);
	await bekle(q(".pb-uyg-alan"));
	await d(`(() => { const e = ${q(".pb-uyg-alan")}; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(e, ${JSON.stringify(kod)}); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
}
const yazmaclar = () => d(`Object.fromEntries([...document.querySelectorAll("[data-yazmac]")].map((e) => [e.dataset.yazmac, parseInt(e.querySelector(".lab-deger")?.textContent, 16)]))`);
/** 8 bitlik beklenti, laboratuvarda görünen 16 bitlik yazmacın yarısından okunur. */
const deger = (y, ad) => {
	const m = /^([abcd])([hl])$/.exec(ad);
	return m ? (m[2] === "h" ? y[`${m[1]}x`] >> 8 : y[`${m[1]}x`] & 255) : y[ad];
};

try {
	a = await cdpBaslat(exe, {
		env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), TEMP: work, TMP: work },
		udf: join(work, "web"),
	});
	await a.gonder("Emulation.setDeviceMetricsOverride", { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
	await bekle(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Çalışma Öğrencisi" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));

	let karsilastirilan = 0;
	for (const u of UYGULAMALAR) {
		const kod = u.cozum.join("\n");
		await calisma("asm8086", u.id, kod);
		await tikla(metin("Çalıştır ve denetle"));
		await bekle(`${q(".pb-uyg-sonuc")}.innerText.includes("Bütün denetimler geçti")`);
		await tikla(metin("Kodumu laboratuvarda aç"));
		// İlk açılışta öğretici sorulur; kapatılınca yine istenen dosya açılmalıdır.
		await bekle(`${q(".pb-guide")} || ${q(".lab-arac")}`);
		await sleep(300);
		if (await d(`!!${q('.pb-guide [aria-label="Kapat"]')}`)) await tikla(q('.pb-guide [aria-label="Kapat"]'));
		const ad = `${u.id.split(".").at(-1)}.asm`;
		await bekle(`document.body.innerText.includes(${JSON.stringify(ad)}) && /Derlenmedi/.test(${q(".lab-durum")}?.textContent ?? "")`);
		await bekle(`${q(".pb-editor-host .cm-content, .pb-editor-host .monaco-editor")}`);
		await d(`${q(".pb-editor-host .cm-content, .pb-editor-host textarea")}?.focus()`);
		await tus("F7", 118);
		await bekle(`/Hazır/.test(${q(".lab-durum")}?.textContent ?? "")`);
		// Port girişi isteyen programlarda değerler laboratuvarda elle verilir; burada yalnız derlenmesi denetlenir.
		const ilk = u.denetim[0];
		if (ilk.giris || !ilk.yazmac) continue;
		await tus("F5", 116);
		const beklenen = Object.entries(ilk.yazmac).filter(([k]) => /^([abcd][xhl]|si|di|bp|sp)$/.test(k));
		let y;
		let uygun = false;
		for (let i = 0; i < 100 && !uygun; i++) {
			await sleep(80);
			y = await yazmaclar();
			uygun = beklenen.every(([k, v]) => deger(y, k) === v);
			// "Hazır" yazısı derleme isteği kapanmadan görünebilir; laboratuvar o anda gelen F5'i geri çevirir.
			if (!uygun && i % 12 === 11 && y.ip === 0x100) await tus("F5", 116);
		}
		assert.ok(uygun, `${u.id}: beklenen ${JSON.stringify(ilk.yazmac)}, laboratuvar ${JSON.stringify(y)}`);
		karsilastirilan++;
		if (u.id.endsWith("kasa-hizmeti")) await cek("uygulama-lab-asm");
	}
	assert.ok(karsilastirilan >= 15, `az karşılaştırma: ${karsilastirilan}`);
	gecti(`${UYGULAMALAR.length} Assembly çözümü laboratuvara aktarıldı ve derlendi; ${karsilastirilan} tanesinde yazmaçlar eğitim modeliyle aynı`);

	// C++: kod dosya olur, yeniden açınca kopya üretilmez; kendi kodun yalıtılmış ortamda çalıştığı yazar (0.9.6).
	for (let i = 0; i < 2; i++) {
		await calisma("cpp", "cpp.uygulama.para-ustu", "int main() { return 7; }");
		await bekle(`${q(".pb-uyg")}.innerText.includes("yalıtılmış bir ortamda gerçekten çalışır")`);
		await tikla(metin("Kodumu laboratuvarda aç"));
		await bekle(`${q(".cm-content, .view-lines")}?.innerText.includes("return") && document.body.innerText.includes("para-ustu.cpp")`);
	}
	assert.equal(await d(`document.querySelectorAll(".cpp-dosya").length`), 1);
	await cek("uygulama-lab-cpp");
	gecti("C++ çalışması laboratuvarda tek dosya olarak açıldı");
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	if (a && !a.cikti()) console.log("çıkış ms", await cdpCikis(a));
	try { rmSync(work, { recursive: true, force: true }); } catch {}
}
