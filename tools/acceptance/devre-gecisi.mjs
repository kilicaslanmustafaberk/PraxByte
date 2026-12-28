// 0128: yeni parçalı devrenin eski sürümle gidiş-dönüşü (yeni → eski → yeni). Eski sürüm parçayı tanımaz ve kod
// değişince boş devre yazar; yeni sürümde özgün devre geri getirilebilmelidir. İki gerçek EXE, yapay profil.
// Kullanım: node tools/acceptance/devre-gecisi.mjs <yeni.exe> <eski.exe> [ekran-klasörü]
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const [yeni, eski] = process.argv.slice(2, 4).map((p) => resolve(p));
const ekran = process.argv[4] && resolve(process.argv[4]);
if (ekran) mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-devre-gecis-"));
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const metin = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
let a;
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
async function bekle(s, tur = 200) { for (let i = 0; i < tur; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(80); } throw Error(`Beklenen durum yok: ${s}\n${await d("document.body.innerText.slice(0, 1200)").catch(() => "")}`); }
async function tikla(s) { await bekle(`${s} && !${s}.disabled`); await d(`(${s}.click(), true)`).catch(() => {}); await sleep(150); }
async function ac(exe, ilk) {
	a = await cdpBaslat(exe, {
		env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), TEMP: work, TMP: work },
		udf: join(work, "web"),
	});
	await a.gonder("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
	if (ilk) {
		await bekle(q("form .pb-input"));
		await a.gonder("Input.insertText", { text: "Deneme" });
		await tikla(q("form button[type=submit]"));
		await tikla(q("#welcome + p + div button:last-child"));
	} else {
		await bekle(`${q(".pb-home")} || [...document.querySelectorAll("button")].some((b) => b.innerText.includes("Deneme"))`);
		if (!(await d(`!!${q(".pb-home")}`))) await tikla(`[...document.querySelectorAll("button")].find((b) => b.innerText.includes("Deneme"))`);
	}
	await bekle(q(".pb-home"));
	await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify({ screen: "devrelab" }))}), location.reload(), true)`).catch(() => {});
	await bekle("!window.__eski && document.readyState === 'complete'");
	await bekle(q(".pb-dv .pb-dv-palet"));
	await sleep(400);
}
async function yaz(kod) {
	await bekle(q(".pb-dv .cm-content"));
	await d(`(${q(".pb-dv .cm-content")}.focus(), true)`);
	for (const type of ["keyDown", "keyUp"]) await a.gonder("Input.dispatchKeyEvent", { type, key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: 2, ...(type === "keyDown" ? { commands: ["selectAll"] } : {}) });
	await a.gonder("Input.insertText", { text: kod });
	await sleep(1500);
}
const parcalar = () => d(`[...document.querySelectorAll(".pb-dv-palet, .pb-dv-parca")].filter((x) => x.matches(".pb-dv-parca")).map((x) => x.getAttribute("aria-label"))`);
async function cek(ad) { if (!ekran) return; const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); }

const YENI = ["DC motor", "Röle", "Hareket sensörü", "Mesafe sensörü"];
try {
	await ac(yeni, true);
	await tikla(metin("Boş devre"));
	const adlar = await d(`[...document.querySelectorAll(".pb-dv-palet button")].map((b) => b.innerText.trim())`);
	const sec = YENI.map((y) => adlar.find((x) => x.toLocaleLowerCase("tr").startsWith(y.toLocaleLowerCase("tr").slice(0, 5)))).filter(Boolean);
	assert.ok(sec.length >= 3, `yeni parçalar palette yok: ${adlar}`);
	for (const x of ["Arduino Uno", "Servo motor", ...sec]) if (adlar.includes(x)) await tikla(metin(x));
	await yaz("// yeni sürümde\nvoid setup() {}\nvoid loop() {}\n");
	const once = await parcalar();
	assert.ok(once.length >= 4, once.join());
	await cdpCikis(a);
	gecti(`yeni sürümde ${once.length} parçalı devre kuruldu`);

	await ac(eski);
	const eskide = await parcalar();
	// Eski sürüm tanımadığı parça yüzünden devreyi boş açar; kart eklenince devrenin üzerine yazar.
	if (!eskide.some((x) => x.startsWith("Arduino"))) await tikla(metin("Arduino Uno"));
	await yaz("// eski sürümde değişti\nvoid setup() {}\nvoid loop() {}\n");
	await cek("devre-eski-surumde");
	await cdpCikis(a);
	gecti(`eski sürüm açıldı, ${eskide.length} parça gördü ve kodu değiştirdi`);

	await ac(yeni);
	if (eskide.length < once.length) {
		await bekle(q(".pb-dv-surum"), 40);
		await cek("devre-surum-uyarisi");
		await tikla(metin("Özgün devreyi geri getir"));
	}
	assert.deepEqual((await parcalar()).length, once.length, "özgün parçalar geri gelir");
	assert.match(await d(`${q(".pb-dv .cm-content")}.innerText`), /eski sürümde değişti/, "eski sürümde yazılan kod korunur");
	assert.equal(await d(`!!${q(".pb-dv-surum")}`), false);
	// cdpCikis uygulamayı son yazımı beklemeden durdurur (çökme gibi). Karar kaydedilmeden durursa kopya yerinde kalmalıdır.
	await cdpCikis(a);
	await ac(yeni);
	if ((await parcalar()).length !== once.length) {
		await bekle(q(".pb-dv-surum"), 40);
		await tikla(metin("Özgün devreyi geri getir"));
		gecti("karar kaydedilmeden süreç durunca kopya kaybolmadı, uyarı yeniden göründü");
	}
	await sleep(1500);
	await cdpCikis(a);
	await ac(yeni);
	assert.equal(await d(`!!${q(".pb-dv-surum")}`), false);
	assert.equal((await parcalar()).length, once.length, "geri gelen devre yeniden açılışta durur");
	await cdpCikis(a);
	gecti("yeni sürümde özgün devre ve eski sürümde yazılan kod birlikte duruyor");
} catch (e) {
	console.error(e);
	await cek("devre-gecisi-hata").catch(() => {});
	process.exitCode = 1;
	if (a && !a.cikti()) await cdpCikis(a).catch(() => {});
} finally {
	await sleep(500);
	rmSync(work, { recursive: true, force: true, maxRetries: 9, retryDelay: 400 });
}
