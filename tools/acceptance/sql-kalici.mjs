// 0132 gerçek EXE kabulü: öğrencinin kendi SQLite veritabanı kapanışta, profil değişince ve sıfırlamada kaybolmaz;
// sınama kipindeki uygulama gerçek veritabanı motorlarını görmez ve işaretsiz klasörü açmaz.
// Kullanım: node tools/test/calistir.mjs gizli --yalniz=sql-kalici --exe=<praxbyte.exe>
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";
import { gizliBaslat } from "../test/masaustu.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-sql-kalici-"));
const env = { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), PRAXBYTE_SQL_KLASORU: join(work, "sql"), TEMP: work, TMP: work };
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const metin = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
let a;
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
const bekle = async (s) => { for (let i = 0; i < 200; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(80); } throw Error(`Beklenen durum yok: ${s}`); };
const tikla = async (s) => { await bekle(`${s} && !${s}.disabled`); await d(`${s}.click()`).catch(() => {}); await sleep(200); };
const cek = async (ad) => { const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); };
const ac = async () => { a = await cdpBaslat(exe, { env, udf: join(work, "web") }); };
const tablolar = `document.querySelectorAll(".pb-so .pb-sg-sol details").length`;
const govde = `${q(".pb-so")}.innerText`;
const sec = (n, v) => d(`(() => { const s = document.querySelectorAll(".pb-so select")[${n}]; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, ${JSON.stringify(v)}); s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
let oturum;
/** Uygulama kaydı 0,4 saniye içinde profil dosyasına yazar; olağan kapanış da bunu bekler. app_exit beklemez. */
const profilde = async () => {
	let ad;
	for (let i = 0; i < 40; i++) {
		const r = await a.inv("records_load", { session: oturum });
		ad = r.ok?.map((x) => x.name) ?? r;
		if (r.ok?.some((x) => x.name === "sql-kayit/vt" && x.body.includes("Yazar"))) return;
		await sleep(100);
	}
	throw Error(`Veritabanı profil dosyasına yazılmadı: ${JSON.stringify(ad)}`);
};
/** Profile girer ve "Kendi veritabanım" alanını açar. */
const alaniAc = async (id) => {
	oturum = (await a.inv("profile_open", { id })).ok.session;
	await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", JSON.stringify({ screen: "sqllab" })), location.reload(), true)`).catch(() => {});
	await bekle(`!window.__eski && ${q(".pb-rail")}`);
	// Önceki ekran hatırlanırsa düğme çıkmaz; çalışma ortamı doğrudan açılır.
	await bekle(`${metin("Kendi sorgunu yaz")} || ${q(".pb-so-editor")}`);
	if (!(await d(`!!${q(".pb-so-editor")}`))) await tikla(metin("Kendi sorgunu yaz"));
	await bekle(`${q(".pb-so-editor .cm-content")}?.innerText.trim()`);
	await sec(0, "kendi");
	await bekle(`/profiline kaydedilir/.test(${govde})`);
};
const calistir = async (sql, sonra) => {
	await d(`${q(".pb-so-editor .cm-content")}.focus()`);
	for (const type of ["keyDown", "keyUp"]) await a.gonder("Input.dispatchKeyEvent", { type, key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: 2 });
	await a.gonder("Input.insertText", { text: sql });
	await tikla(metin("Çalıştır"));
	await bekle(sonra);
};

try {
	await ac();
	const p1 = (await a.inv("profile_create", { name: "Yapay Çığır", avatar: 1 })).ok.id;
	const p2 = (await a.inv("profile_create", { name: "Yapay İki", avatar: 2 })).ok.id;
	const motorlar = JSON.stringify((await a.inv("sql_motorlar")).ok ?? null);
	console.log("motorlar", motorlar.slice(0, 400));
	assert.doesNotMatch(motorlar, /"kurulu":true/, "sınama kipinde kurulu motor görülmemeli");
	gecti("sınama kipinde gerçek MySQL ve SQL Server görünmüyor");

	await alaniAc(p1);
	await bekle(`${tablolar} === 0`);
	await calistir(
		"CREATE TABLE Yazar (Id INTEGER PRIMARY KEY, Ad TEXT NOT NULL);\nCREATE TABLE Kitap (Id INTEGER PRIMARY KEY, YazarId INTEGER REFERENCES Yazar(Id), Ad TEXT, Kapak BLOB);\nCREATE VIEW Liste AS SELECT y.Ad AS Yazar, k.Ad AS Kitap FROM Kitap k JOIN Yazar y ON y.Id = k.YazarId;\nINSERT INTO Yazar VALUES (1, 'Çağrı Işık''ın');\nINSERT INTO Kitap VALUES (1, 1, 'Ğüneş; -- değil', x'00ff'), (2, 1, NULL, NULL);",
		`/Değişiklikler kaydedildi/.test(${govde}) && ${tablolar} === 3`,
	);
	await cek("kendi-veritabanim");
	await profilde();
	await cdpCikis(a);
	await ac();
	await alaniAc(p1);
	await bekle(`${tablolar} === 3`);
	await calistir("SELECT Yazar, Kitap FROM Liste ORDER BY Kitap DESC;", `/Çağrı Işık'ın/.test(${q("#pb-so-panel")}.innerText) && /Ğüneş; -- değil/.test(${q("#pb-so-panel")}.innerText)`);
	gecti("tablo, ilişki, görünüm ve Türkçe veri uygulama kapanıp açılınca duruyor");

	await alaniAc(p2);
	await sleep(500);
	assert.equal(await d(tablolar), 0, "ikinci profil birincinin tablolarını görmemeli");
	await calistir("CREATE TABLE Baska (Id INTEGER);", `/Değişiklikler kaydedildi/.test(${govde})`);
	await alaniAc(p1);
	await bekle(`${tablolar} === 3`);
	gecti("iki profilin veritabanı ayrı");

	await tikla(metin("Sıfırla…"));
	await tikla(metin("Sakla ve sıfırla"));
	await bekle(`${tablolar} === 0`);
	await tikla(metin("Sıfırlamadan önceki hâline dön"));
	await bekle(`${tablolar} === 3`);
	gecti("sıfırlama onay istedi ve geri alındı");
	await cdpCikis(a);

	// Koruma: betik denetimi atlansa da uygulama işaretsiz klasörü kullanmaz.
	const ust = mkdtempSync(join(dirname(process.env.TEMP), "pb-isaretsiz-"));
	try {
		await assert.rejects(cdpBaslat(exe, { env: { ...env, PRAXBYTE_VERI_KLASORU: ust }, udf: join(work, "web2") }), /sınama alanı değil/);
		assert.deepEqual(readdirSync(ust), []);
		// Test aracı atlansa da: WebView2 klasörü verilmeyen sınama süreci hiç açılmaz (0133).
		const dogrudan = await gizliBaslat(exe, { env: { ...env, PRAXBYTE_SINAMA: "1", WEBVIEW2_USER_DATA_FOLDER: ust } });
		const kod = await Promise.race([new Promise((r) => dogrudan.once("exit", r)), sleep(15_000)]);
		if (kod === undefined) dogrudan.kill();
		assert.equal(kod, 3);
		gecti("işaretsiz klasörle uygulama başlatılmadı");
	} finally { rmSync(ust, { recursive: true, force: true }); }
	assert.ok(existsSync(join(work, "veri")));
} catch (e) {
	if (!a.cikti()) await cek("hata").catch(() => {});
	throw e;
} finally {
	if (!a.cikti()) await cdpCikis(a);
	try { rmSync(work, { recursive: true, force: true }); } catch {}
}
