// Gerçek EXE'de görüntü niteliği (0136). Ayarlar açılmadan önce, açılırken, açıkken ve kapandıktan sonra kayıpsız PNG alır;
// kullanılan gerçek yazı tiplerini, kalan dönüşümleri ve odak çerçevesinin nerede durduğunu yazar.
// Kullanım: node tools/acceptance/goruntu-olc.mjs <EXE> <çıktı klasörü> [ad] [ek tarayıcı seçeneği]
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { isaretle } from "../test/koruma.mjs";
import { gorunurIzni } from "../test/masaustu.mjs";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const [exe, cikti] = [resolve(process.argv[2]), resolve(process.argv[3])];
const ad = process.argv[4] ?? "varsayilan";
mkdirSync(cikti, { recursive: true });
const work = isaretle(mkdtempSync(join(tmpdir(), "pb-goruntu-")));
const a = await cdpBaslat(exe, {
	env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri") },
	udf: join(work, "web"),
	bayrak: process.argv[5],
});
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
const bekle = async (s) => { for (let i = 0; i < 120; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(80); } throw Error(`Beklenen durum yok: ${s}`); };
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const cek = async (n) => { const r = await a.gonder("Page.captureScreenshot", { format: "png" }); const b = Buffer.from(r.result.data, "base64"); writeFileSync(join(cikti, `${ad}-${n}.png`), b); return b; };
/** Gerçek fare olayı: otomasyonun click() çağrısından farklı olarak odağı da taşır. */
const fare = async (s) => {
	await bekle(s);
	const [x, y] = await d(`(() => { const r = ${s}.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
	for (const type of ["mousePressed", "mouseReleased"]) await a.gonder("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
	await sleep(250);
};
const tus = async (key, code, vk) => { for (const type of ["keyDown", "keyUp"]) await a.gonder("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: vk }); await sleep(250); };
const odak = () => d(`(() => { const e = document.activeElement; return { oge: e.id || e.getAttribute("aria-label") || e.localName, cerceve: e.matches(":focus-visible"), secili: ${q(".pb-settings-tabs [aria-selected=true]")}?.id ?? null }; })()`);
const yaziTipi = async (secici) => {
	await a.gonder("DOM.enable"); await a.gonder("CSS.enable");
	const { result: { root } } = await a.gonder("DOM.getDocument", { depth: 1 });
	const { result: { nodeId } } = await a.gonder("DOM.querySelector", { nodeId: root.nodeId, selector: secici });
	if (!nodeId) return null;
	const r = await a.gonder("CSS.getPlatformFontsForNode", { nodeId });
	return r.result.fonts.map((f) => `${f.familyName}${f.postScriptName ? ` (${f.postScriptName})` : ""}`).join(" + ");
};
/** Görünür izin varsa: ekrandaki gerçek pikseller ve her monitörde konum, ölçek, taşma. Yalnız PraxByte penceresi yakalanır. */
async function ikiEkran() {
	const ps = spawn("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(import.meta.dirname, "../test/PencereYakala.ps1"), "-SurecNo", String(a.pid)], { stdio: ["pipe", "pipe", "inherit"], windowsHide: true });
	const it = createInterface({ input: ps.stdout })[Symbol.asyncIterator]();
	const oku = async () => (await it.next()).value;
	const yap = (k) => { ps.stdin.write(`${k}\n`); return oku(); };
	await oku();
	rapor.acilisKonumu = await yap("BILGI");
	rapor.ekranlar = {};
	// Uygulama tam ekran açılır; pencere boyutları denenmeden önce tam ekrandan öğrenci gibi F11 ile çıkılır.
	await tus("F11", "F11", 122);
	await sleep(700);
	const ekranlar = (await yap("EKRANLAR")).split(" ");
	for (const [i, e] of ekranlar.entries()) {
		const [x, y] = e.split(",").map(Number);
		for (const durum of ["NORMAL", "BUYUK"]) {
			await yap(`TASI ${x + 60} ${y + 60} ${durum}`);
			await sleep(700);
			await fare(q("[aria-label^='Ayarlar']"));
			await sleep(500);
			const anahtar = `ekran${i + 1}-${durum.toLowerCase()}`;
			await yap(`YAKALA ${join(cikti, `${ad}-${anahtar}.png`)}`);
			rapor.ekranlar[anahtar] = {
				ekran: e, pencere: await yap("BILGI"),
				...(await d(`(() => { const g = ${q("dialog[open]")}.getBoundingClientRect(); return { olcek: devicePixelRatio, icerik: [innerWidth, innerHeight], tasma: document.documentElement.scrollWidth - innerWidth, iletisimSigiyor: g.left >= 0 && g.top >= 0 && g.right <= innerWidth && g.bottom <= innerHeight, ortada: Math.abs(g.left + g.right - innerWidth) < 3 }; })()`)),
			};
			await tus("Escape", "Escape", 27);
		}
	}
	// Pencere hangi ekrandaysa F11 o ekranı kaplamalı.
	rapor.tamEkran = [];
	for (const e of ekranlar) {
		const [x, y] = e.split(",").map(Number);
		await yap(`TASI ${x + 60} ${y + 60} NORMAL`);
		await sleep(500);
		await tus("F11", "F11", 122);
		await sleep(900);
		rapor.tamEkran.push({ ekran: e, pencere: await yap("BILGI") });
		await tus("F11", "F11", 122);
		await sleep(700);
	}
	const [x, y] = ekranlar[0].split(",").map(Number);
	await yap(`TASI ${x + 60} ${y + 60} NORMAL`);
	ps.stdin.end();
	for (const t of rapor.tamEkran) assert(t.pencere.startsWith(t.ekran), `tam ekran yanlış yerde: ${JSON.stringify(t)}`);
	for (const [k, v] of Object.entries(rapor.ekranlar)) assert(v.tasma <= 0 && v.iletisimSigiyor && v.ortada, `${k}: ${JSON.stringify(v)}`);
}
const rapor = { ad, bayrak: process.argv[5] ?? "" };
try {
	await bekle(q("form .pb-input"));
	await fare(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Sınama Öğrenci" });
	await tus("Enter", "Enter", 13);
	await bekle(`${q("[aria-label^='Ayarlar']")} && !${q(".pb-acilis")}`);
	await sleep(700);
	rapor.olcek = await d("devicePixelRatio");
	rapor.pencere = await d("[innerWidth, innerHeight]");
	rapor.cizici = await d(`(() => { const g = document.createElement("canvas").getContext("webgl"); const x = g?.getExtension("WEBGL_debug_renderer_info"); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : "yok"; })()`);
	await d("(document.activeElement.blur(), true)");
	const once = await cek("1-once");
	await fare(q("[aria-label^='Ayarlar']"));
	await cek("2-acilirken");
	await sleep(500);
	rapor.fareyleAcilinca = await odak();
	await cek("3-ayarlar");
	await d(`(document.getElementById("pb-set-tab-bilesenler").click(), true)`);
	await sleep(400);
	rapor.otomasyonTiklamasi = await odak();
	await cek("4-otomasyon-tiklamasi");
	await fare(`document.getElementById("pb-set-tab-bilesenler")`);
	rapor.gercekFare = await odak();
	await cek("5-gercek-fare");
	await tus("ArrowDown", "ArrowDown", 40);
	rapor.okTusu = await odak();
	await cek("6-ok-tusu");
	rapor.kalanDonusum = await d(`[...document.querySelectorAll("dialog[open], dialog[open] *")].filter((e) => { const s = getComputedStyle(e); return s.transform !== "none" || s.filter !== "none" || s.willChange !== "auto"; }).length`);
	rapor.yaziTipleri = { govde: await yaziTipi(".pb-settings-tabs button"), baslik: await yaziTipi("dialog[open] h2"), sayfaBasligi: await yaziTipi("h1") };
	await tus("Escape", "Escape", 27);
	await bekle(`!${q("dialog[open]")}`);
	rapor.esctenSonra = await odak();
	await d("(document.activeElement.blur(), true)");
	await a.gonder("Input.dispatchMouseEvent", { type: "mouseMoved", x: 2, y: 2 });
	await sleep(500);
	rapor.kapaninca = once.equals(await cek("7-sonra")) ? "önceki kareyle bire bir aynı" : "önceki kareden farklı";
	if (gorunurIzni()) await ikiEkran();
	assert.equal(rapor.kalanDonusum, 0, "Animasyondan sonra dönüşüm ya da süzgeç kaldı");
} finally {
	writeFileSync(join(cikti, `${ad}.json`), JSON.stringify(rapor, null, 1));
	console.log(JSON.stringify(rapor, null, 1));
	await cdpCikis(a).catch(() => {});
	await sleep(500);
	rmSync(work, { recursive: true, force: true, maxRetries: 10 });
}
process.exit(0);
