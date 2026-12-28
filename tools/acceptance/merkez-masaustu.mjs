// 0.9.0 gerçek EXE kabulü ve ekran görüntüleri: Eğitimler, merkezler, harita, ders ekranı ve odak modu.
// Ayar, profil, WebView2 ve geçici klasörler yapaydır; gerçek profillere dokunulmaz. İlerleme, gerçek
// "Dersi tamamla" düğmesiyle oluşturulur.
// Kullanım: node tools/acceptance/merkez-masaustu.mjs <praxbyte.exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import { cdpBaslat, cdpCikis, PANEL_AC, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-merkez-"));
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const metin = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
let a;
async function ac() {
	a = await cdpBaslat(exe, {
		env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), TEMP: work, TMP: work },
		udf: join(work, "web"),
	});
	await boyut(1920, 1080);
}
const boyut = (width, height, deviceScaleFactor = 1) => a.gonder("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile: false });
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
async function bekle(s, tur = 200) { for (let i = 0; i < tur; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(50); } throw Error(`Beklenen durum yok: ${s}`); }
async function tikla(s) { await bekle(`${s} && !${s}.disabled`); await d(`(${s}.click(), true)`); await sleep(100); }
async function cek(ad) { await sleep(400); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); }
async function git(g) {
	await d(`(sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify({ screen: "lessons", ...g }))}), window.__eski = true, location.reload(), true)`).catch(() => {});
	await bekle("!window.__eski && document.readyState === 'complete'");
	await bekle(g.lesson ? q("#pb-lesson-title") : q(".pb-egitim"));
}
const esc = async () => { for (const type of ["keyDown", "keyUp"]) await a.gonder("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await sleep(150); };
const kaymaz = async (ad) => assert.ok((await d(`(() => { const p = ${q(".pb-lessons")}; return p.scrollWidth - p.clientWidth; })()`)) <= 0, `${ad}: yana taşma`);

try {
	await ac();
	await bekle(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Deneme" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	await git({});
	await bekle(`document.querySelectorAll(".pb-egitim-karti").length === 10`);
	assert.equal(await d(`!!${q(".pb-devam")}`), false, "yeni öğrencide uydurma ilerleme yok");
	assert.ok(await d(`[...document.querySelectorAll(".pb-egitim-karti img, .pb-devam img")].every((i) => i.complete && i.naturalWidth > 0)`), "kapaklar yüklendi");
	await cek("egitimler-yeni-ogrenci");
	gecti("yeni profilde üç eğitim başlanmamış görünür; kapaklar CSP altında yüklenir");

	const cpp = CATALOG.filter((l) => l.course.id === "cpp");
	const tamam = [...cpp.slice(0, cpp.findIndex((l) => l.id === "cpp.c05-for-dongusu")), ...CATALOG.filter((l) => l.course.id === "asm8086").slice(0, 6)];
	await git({ lesson: tamam[0].id });
	for (const [i, l] of tamam.entries()) {
		if (i && tamam[i - 1].course.id !== l.course.id) await git({ lesson: l.id });
		await bekle(`${q("#pb-lesson-title")}?.innerText === ${JSON.stringify(l.title)}`);
		await tikla(q(".pb-lesson-marks button"));
		await bekle(q('.pb-lesson-marks button[aria-pressed="true"]'));
		if (tamam[i + 1]?.course.id === l.course.id) await tikla(q('.pb-komsu-ders[data-yon="sonraki"]'));
	}
	await git({ lesson: "cpp.c05-for-dongusu" });
	await sleep(500);
	const sayi = tamam.filter((l) => l.course.id === "cpp").length;
	await git({});
	await bekle(`${q('.pb-egitim-karti[data-egitim="cpp"]')}.innerText.includes("${sayi} / 87")`);
	await bekle(`${q(".pb-devam")}?.innerText.includes("for döngüsü")`);
	await cek("egitimler");
	gecti(`ilerleme gerçek işaretlerden gelir (${sayi} / 87); kaldığın yer for döngüsü`);

	for (const [e, s, ad] of [["cpp", "genel", "merkez-cpp"], ["cpp", "dersler", "merkez-cpp-dersler"], ["cpp", "harita", "harita-cpp"], ["cpp", "projeler", "merkez-cpp-projeler"], ["asm8086", "genel", "merkez-assembly"], ["asm8086", "harita", "harita-assembly"], ["tsql", "genel", "merkez-sql"], ["tsql", "tekrar", "merkez-sql-tekrar"]]) {
		await git({ egitim: e, sekme: s });
		if (s === "harita") await bekle(q('.pb-harita-modul[aria-pressed="true"]'));
		await sleep(300);
		await kaymaz(ad);
		await cek(ad);
	}
	gecti("üç merkez, harita, projeler ve tekrar sekmesi açılır");

	await git({ lesson: "cpp.c05-for-dongusu" });
	await bekle(PANEL_AC);
	await bekle(q("#pb-ders-sag"));
	for (let i = 0; i < 3; i++) await tikla(metin("Sonraki adım"));
	assert.equal(await d(`getComputedStyle(${q("#pb-ders-sag .pb-demo-grid")}).gridTemplateColumns.split(" ").length`), 1, "dar panelde kod ve değerler alt alta durur");
	await cek("ders-for");
	const kip = async () => (await a.inv("window_info"))?.ok?.mode;
	const onceki = await kip();
	assert.ok(onceki, "pencere bilgisi okunur");
	await tikla(metin("Odak modu"));
	await bekle(metin("Odak modundan çık"));
	await cek("odak-modu");
	assert.equal(await kip(), onceki, "odak modu pencere kipini değiştirmez");
	await esc();
	assert.equal(await kip(), onceki, "odak modundan ESC ile çıkış pencere kipini değiştirmez");
	await bekle(q("#pb-ders-sag"));
	gecti("ders ekranı, akış şeması, odak modu ve ESC ile dönüş");
	await tikla(q('.pb-header [aria-label="Ders listesi"]'));
	await sleep(900);
	console.log("çıkış ms", await cdpCikis(a));
	await ac();
	await bekle(`${q(".pb-profile-card")} || ${q(".pb-home")}`);
	if (await d(`!!${q(".pb-profile-card")}`)) await tikla(q(".pb-profile-card"));
	await bekle(q(".pb-home"));
	await git({ lesson: "cpp.c05-for-dongusu" });
	await bekle(PANEL_AC);
	await bekle(q("#pb-ders-sag"));
	assert.equal(await d(`!!${q("#pb-ders-sol")}`), false, "kapatılan panel yeniden açılınca kapalı kalır");
	await tikla(q('.pb-header [aria-label="Ders listesi"]'));
	await bekle(q("#pb-ders-sol"));
	gecti("panel tercihi uygulama kapanıp açılınca korunur");

	for (const [id, ad] of [["asm8086.a04-add", "ders-assembly"], ["cpp.c12-sinif-nesne", "ders-cpp-sinif"], ["tsql.t06-inner-join", "ders-sql"]]) {
		await git({ lesson: id });
		await bekle(PANEL_AC);
		await bekle(metin("Sonraki adım"));
		for (let i = 0; i < 3; i++) await tikla(metin("Sonraki adım"));
		await kaymaz(ad);
		await cek(ad);
	}
	for (const [w, h, o, ek] of [[1280, 720, 1, "1280x720"], [1366, 768, 1, "1366x768"], [1536, 864, 1.25, "1920x1080-yuzde125"], [2560, 1600, 1, "2560x1600"], [1707, 1067, 1.5, "2560x1600-yuzde150"], [3840, 2160, 1, "3840x2160"]]) {
		await boyut(w, h, o);
		await git({});
		await kaymaz(ek);
		await cek(`egitimler-${ek}`);
		await git({ lesson: "cpp.c05-for-dongusu" });
		await sleep(300);
		await kaymaz(ek);
		await cek(`ders-for-${ek}`);
	}
	gecti("üç dilde ders ve altı boyut (öykünme) yana taşmadan açılır");
} catch (e) {
	await cek("hata").catch(() => {});
	console.log("KALDI ", e.message);
	process.exitCode = 1;
} finally {
	if (!a.cikti()) console.log("çıkış ms", await cdpCikis(a));
	try { rmSync(work, { recursive: true, force: true }); } catch {}
}
