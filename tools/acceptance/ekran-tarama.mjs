// 0.9.5 gerçek EXE taraması: başlıca ekranlar üretimdeki güvenlik kuralı (CSP) altında tek tek açılır; tarayıcının
// bildirdiği kural ihlali, betik hatası ya da yüklenemeyen dosya varsa test kalır. Geliştirme sunucusunda bu kural
// uygulanmadığı için yalnız burada görülen kusurlar vardır (web önizlemesindeki CSS böyle bulundu).
// Kullanım: node tools/acceptance/ekran-tarama.mjs <praxbyte.exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-ekran-tarama-"));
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
const ders = (lesson) => ({ screen: "lessons", lesson });
const bolum = (b, egitim = "cpp") => ({ screen: "lessons", bolum: b, egitim });
const EGITIM = ["cpp", "asm8086", "tsql", "javascript", "web", "git", "python", "c", "elektronik", "donanim"];
// Git eğitiminde proje ve uygulama sekmesi yoktur; görevleri laboratuvardadır.
const SEKMESIZ = new Set(["git-projeler", "git-uygulamalar", "python-projeler", "c-projeler", "elektronik-projeler", "elektronik-uygulamalar", "donanim-projeler", "donanim-uygulamalar", "web-uygulamalar"]);
/** [ad, görünüm, ekrana özgü öğe] */
const EKRANLAR = [
	["ana-sayfa", { screen: "start" }, ".pb-home"],
	["laboratuvarlar", { screen: "labs" }, "main h1"],
	["not-defteri", { screen: "notes" }, "main"],
	...EGITIM.flatMap((e) => ["genel", "dersler", "harita", "projeler"].filter((s) => !SEKMESIZ.has(`${e}-${s}`)).map((s) => [`merkez-${e}-${s}`, { screen: "lessons", egitim: e, sekme: s }, "main h1"])),
	...EGITIM.filter((e) => !SEKMESIZ.has(`${e}-uygulamalar`)).map((e) => [`uygulamalar-${e}`, { screen: "lessons", egitim: e, sekme: "uygulamalar" }, "[data-uygulama]"]),
	...EGITIM.map((e) => [`sorular-${e}`, bolum("sorular", e), ".pb-soru-kartlar button"]),
	...EGITIM.map((e) => [`hatalar-${e}`, bolum("hatalar", e), ".pb-hata-madde"]),
	...["yanlislar", "ilerleme", "sozluk", "karsilastirma"].map((b) => [b, bolum(b), "main h1"]),
	["sayilar", bolum("sayilar", "asm8086"), ".pb-bitler button"],
	["algoritmalar", bolum("algoritmalar"), ".pb-sayim-cubuk"],
	["sekiller", bolum("sekiller"), ".pb-sekil"],
	["adresler", bolum("adresler", "asm8086"), ".pb-sekil"],
	["sinav", bolum("sinav", "tsql"), ".pb-soru .pb-button-primary"],
	["ders-cpp", ders("cpp.c17-algoritmalar"), ".pb-et"],
	["ders-asm", ders("asm8086.a04-add"), ".pb-et"],
	["ders-sql", ders("tsql.t06-left-join"), ".pb-et"],
	["ders-js", ders("javascript.j09-olay-dongusu"), ".pb-et"],
	["ders-web-kutu", ders("web.w04-kutu-modeli"), ".pb-onizleme iframe"],
	["ders-web-resim", ders("web.w06-resim-orani"), ".pb-onizleme iframe"],
	["ders-web-uc-dil", ders("web.w07-uc-dil-birlikte"), ".pb-onizleme iframe"],
	["lab-asm", { screen: "lab", editor: "codemirror" }, ".cm-content"],
	["lab-cpp", { screen: "cpplab", editor: "codemirror" }, ".cm-content"],
	["lab-sql", { screen: "sqllab" }, "main h1"],
	["lab-js", { screen: "jslab" }, ".cm-content"],
	["lab-web", { screen: "weblab" }, ".pb-onizleme iframe"],
	["ders-git", ders("git.g03-birlestirme"), ".pb-git-cizge"],
	["ders-python", ders("python.p03-sozlukler"), ".pb-py-kumanda"],
	["harita", { screen: "harita" }, "main h1"],
	["lab-python", { screen: "pylab" }, ".cm-content"],
	["lab-c", { screen: "clab" }, ".cm-content"],
	["lab-sql-motor", { screen: "sqlmotor" }, "main h1"],
	["lab-devre", { screen: "devrelab" }, "main svg"],
	["lab-donanim", { screen: "donanimlab" }, ".pb-donanim"],
	["ders-c", ders("c.k00-c-nedir"), ".pb-lesson-page"],
	["lab-git", { screen: "gitlab" }, ".pb-git-terminal"],
	["editor", { screen: "editor", editor: "codemirror" }, ".cm-content"],
];

let kalan = 0;
try {
	await ac();
	await bekle(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Deneme" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	await a.gonder("Log.enable");
	await a.gonder("Runtime.enable");
	// Algılayıcı önce kendini kanıtlar: bilerek üretilen ihlal görülmezse tarama güvenilmezdir.
	await d(`(document.head.append(Object.assign(document.createElement("style"), { textContent: "a{}" })), true)`);
	await sleep(400);
	assert.ok(a.bildirimler.some((b) => b.method === "Log.entryAdded" && /Content Security Policy/.test(b.params.entry.text)), "kural ihlali algılanmıyor");
	for (const [ad, gorunum, secici] of EKRANLAR) {
		a.bildirimler.length = 0;
		let hata = null;
		await git(gorunum);
		await bekle(q(secici), 100).catch((e) => { hata = e.message.slice(0, 200); });
		await sleep(400);
		const l = a.bildirimler.flatMap((b) => {
			if (b.method === "Runtime.exceptionThrown") return [b.params.exceptionDetails.exception?.description ?? b.params.exceptionDetails.text];
			if (b.method === "Runtime.consoleAPICalled" && b.params.type === "error") return [b.params.args.map((x) => x.value ?? x.description).join(" ")];
			if (b.method === "Log.entryAdded" && b.params.entry.level === "error") return [`${b.params.entry.text} ${b.params.entry.url ?? ""}`];
			return [];
		});
		if (hata) l.push(hata);
		if (await d(`document.documentElement.scrollWidth > innerWidth + 1`)) l.push("sayfa yana taşıyor");
		if (l.length) {
			kalan++;
			await cek(`hata-${ad}`);
		}
		console.log(l.length ? `KALDI  ${ad}\n   ${[...new Set(l)].slice(0, 4).map((x) => x.slice(0, 400)).join("\n   ")}` : `GEÇTİ  ${ad}`);
	}
	console.log(`${EKRANLAR.length} ekran, ${kalan} sorunlu`);
	console.log("çıkış ms", await cdpCikis(a));
	assert.equal(kalan, 0);
} catch (e) {
	console.error(e);
	process.exitCode = 1;
	await cdpCikis(a).catch(() => {});
} finally {
	rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
