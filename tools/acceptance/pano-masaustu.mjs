// 0.9.5 gerçek EXE kabulü: Assembly laboratuvarının sanal panosu. Hazır örnek NASM ile derlenir, MartyPC'de
// çalışır; porta yazılan bayt LED ve yedi parçalı göstergede görünür, geri adımda eski değere döner, anahtarlarla
// hazırlanan bayt IN ile okunur. Profil ve ayarlar yapaydır.
// Kullanım: node tools/acceptance/pano-masaustu.mjs <praxbyte.exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-pano-"));
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const dugme = (t, k = "button") => `[...document.querySelectorAll(${JSON.stringify(k)})].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
const a = await cdpBaslat(exe, {
	env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), TEMP: work, TMP: work },
	udf: join(work, "web"),
});
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
async function bekle(s, tur = 150) { for (let i = 0; i < tur; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(80); } throw Error(`Beklenen durum yok: ${s}\n${await d("document.querySelector('main')?.innerText.slice(-900)").catch(() => "")}`); }
async function tikla(s) { await bekle(`${s} && !${s}.disabled`); await d(`(${s}.click(), true)`).catch(() => {}); await sleep(120); }
async function cek(ad) { await sleep(300); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); }
const boyut = (width, height) => a.gonder("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
async function tus(key, shift = false) {
	const kod = { F5: 116, F7: 118, F8: 119 }[key];
	for (const type of ["rawKeyDown", "keyUp"]) await a.gonder("Input.dispatchKeyEvent", { type, key, code: key, windowsVirtualKeyCode: kod, nativeVirtualKeyCode: kod, modifiers: shift ? 8 : 0 });
	await sleep(120);
}
const deger = (port) => `${q(`.lab-pano [data-port="${port}"] .lab-pano-ad b`)}?.textContent`;
const etiket = `${q(".lab-pano [role=img]")}?.getAttribute("aria-label")`;

try {
	await boyut(1920, 1080);
	await bekle(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Deneme" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	await d(`(sessionStorage.setItem("praxbyte.gorunum", JSON.stringify({ screen: "labs" })), window.__eski = true, location.reload(), true)`).catch(() => {});
	await bekle("!window.__eski && document.readyState === 'complete'");
	await tikla(`document.querySelector('[aria-label^="Örnekle başla: Assembly"]')`);
	await tikla(dugme("Öğreticiyi geç"));
	await tikla(`[...document.querySelectorAll(".lab-oge")].find((b) => b.innerText.includes("Yedi parçalı göstergede sayma"))`);
	await bekle(`/82h, al/.test(${q(".pb-editor-host")}?.innerText ?? "")`);
	await tus("F7");
	await bekle(`/^Hazır$/.test(${q(".lab-durum")}?.textContent ?? "")`);
	await tikla(q("#lab-sekme-port"));
	await tus("F5");
	await bekle(`/İşlemci durdu/.test(${q(".lab-durum")}?.textContent ?? "")`);
	await bekle(`${deger("0082")} === "6Fh"`);
	assert.equal(await d(etiket), "Yanan LED’ler: 6, 5, 3, 2, 1, 0");
	await cek("pano-led");
	await tikla(dugme("Gösterge", ".lab-pano button"));
	assert.equal(await d(etiket), "Yanan parçalar: a, b, c, d, f, g");
	await cek("pano-gosterge");
	gecti("on rakam göstergeye yazılır; LED ve gösterge son baytı gösterir");

	// HLT, LOOP, INC, OUT geri alınınca gösterge bir önceki rakama (8 = 7Fh) döner.
	for (let i = 0; i < 6 && (await d(deger("0082"))) !== "7Fh"; i++) { await tus("F8", true); await sleep(250); }
	await bekle(`${deger("0082")} === "7Fh"`);
	assert.equal(await d(etiket), "Yanan parçalar: a, b, c, d, e, f, g");
	gecti("geri adımda gösterge önceki rakama döner");

	// Çekirdek, duraklatılmış programa girdi kabul etmez; düğme kapalıdır ve nedeni yazar.
	assert.equal(await d(`${dugme("Sanal girdi ekle")}.disabled`), true);
	assert.ok(await d(`/Önce Sıfırla/.test(${q(".lab-anahtarlar")}.closest("form").innerText)`));
	await tikla(dugme("Sıfırla"));
	await bekle(`/^Hazır$/.test(${q(".lab-durum")}?.textContent ?? "")`);
	for (const b of [0, 2]) await tikla(q(`.lab-anahtarlar [aria-label="Bit ${b}"]`));
	const kutu = await d(`[...document.querySelectorAll(".lab-arac-satir input")].map((x) => x.value)`);
	assert.equal(Number.parseInt(kutu[1], 16), 0x41 ^ 0x05);
	assert.equal(await d(`document.querySelectorAll('.lab-anahtarlar [aria-checked="true"]').length`), 2);
	await tikla(dugme("Sanal girdi ekle"));
	await bekle(`/giriş kuyruğuna eklendi/.test(${q(".lab-anahtarlar")}.closest("form").innerText)`);
	gecti("anahtarlar giriş baytını bit bit hazırlar");
	await tus("F5");
	await bekle(q(".lab-pano"));
	for (const [w, h] of [[1024, 640], [1366, 768], [2560, 1600]]) {
		await boyut(w, h);
		await sleep(250);
		assert.ok(await d(`document.documentElement.scrollWidth <= innerWidth && ${q(".lab-pano")}.scrollWidth <= ${q(".lab-pano")}.clientWidth + 1`), `${w}x${h} yana taşıyor`);
		await cek(`pano-${w}x${h}`);
	}
	gecti("pano üç boyutta taşmaz");
} catch (e) {
	await cek("pano-hata").catch(() => {});
	console.error(await d(`${q(".lab-anahtarlar")}?.closest("form")?.outerHTML`).catch(() => ""));
	console.error(e);
	process.exitCode = 1;
} finally {
	await cdpCikis(a).catch(() => {});
	rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
