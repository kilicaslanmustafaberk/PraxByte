// Gerçek EXE, gizli masaüstü (0130): silinen profil yedekten yeni profil olarak açılır; var olan profil ve yedekler değişmez.
// Kullanım: node tools/acceptance/profil-kurtarma.mjs <exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const is = mkdtempSync(join(tmpdir(), "pb-kurtarma-"));
const veri = join(is, "veri");
const env = { ...process.env, PRAXBYTE_VERI_KLASORU: veri, PRAXBYTE_AYAR_KLASORU: join(is, "ayar"), PRAXBYTE_MODEL_KLASORU: join(is, "yz"), TEMP: is, TMP: is };
delete env.PRAXBYTE_GORUNUR_TEST;
let a;
const ac = async () => { a = await cdpBaslat(exe, { env, udf: join(is, "web") }); };
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(`${s}: ${JSON.stringify(r.hata)}`); return r.ok; };
const inv = async (k, p) => { const r = await a.inv(k, p); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const btn = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
async function bekle(s, ms = 15000) { for (const son = Date.now() + ms; Date.now() < son; await sleep(40)) if (await d(`!!(${s})`).catch(() => false)) return; throw Error(`Beklenen durum yok: ${s}\n${await d("document.body.innerText.slice(-700)").catch(() => "")}`); }
async function tik(s) { await bekle(`${s} && !${s}.disabled`); await d(`(${s}.click(), true)`).catch(() => {}); await sleep(100); }
const alan = (s, v) => d(`(() => { const e = ${q(s)}; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`);
const cek = async (ad) => { await sleep(250); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `kurtarma-${ad}.png`), Buffer.from(r.result.data, "base64")); };
const kart = (ad) => `[...document.querySelectorAll(".pb-profile-card")].find((b) => b.querySelector(".pb-profile-name").textContent === ${JSON.stringify(ad)})`;
const GERI = "Silinen profili geri getir…";
/** Yedek klasöründeki her dosyanın özeti; kurtarma hiçbirini değiştirmemelidir. */
const ozetler = () => { const l = {}; const gez = (k) => { for (const x of readdirSync(k, { withFileTypes: true })) { const y = join(k, x.name); if (x.isDirectory()) gez(y); else l[y] = createHash("sha256").update(readFileSync(y)).digest("hex"); } }; gez(join(veri, "yedekler")); return l; };
const yenile = async () => { await d("(window.__eski = true, setTimeout(() => location.reload(), 60), true)"); await bekle("!window.__eski && document.readyState === 'complete'"); };

try {
	await ac();
	await bekle(q("form .pb-input"));
	assert.equal(await d(`!!${btn(GERI)}`), false, "silinen profil yokken düğme görünmez");
	const ada = await inv("profile_create", { name: "Ada", avatar: 3 });
	const bora = await inv("profile_create", { name: "Bora", avatar: 1 });
	await d(`(localStorage.setItem("welcome-${ada.id}", "0"), localStorage.setItem("welcome-${bora.id}", "0"), true)`);
	let { session } = await inv("profile_open", { id: bora.id });
	const gizli = await inv("note_create", { session });
	await inv("note_save", { session, id: gizli.id, revision: gizli.revision, title: "Bora", body: "bora-özel" });
	await inv("profile_close");
	({ session } = await inv("profile_open", { id: ada.id }));
	await inv("lesson_mark", { session, lessonId: "cpp.c00-program-ve-algoritma", completed: true, review: true });
	const not = await inv("note_create", { session });
	await inv("note_save", { session, id: not.id, revision: not.revision, title: "Ada", body: "ada-özel" });
	await inv("records_save", { session, records: [{ name: "devre-kayit/deneme", body: JSON.stringify({ ad: "Deneme", kod: "", html: "{}", girdi: "", yerel: {}, zaman: 1 }) }] });
	await inv("profile_close");
	await yenile();

	// Arayüzden silme: ileti geri getirmenin sınırını doğru söyler.
	await tik(btn("Profilleri yönet"));
	await tik(kart("Ada"));
	await tik(btn("Profili sil…"));
	await bekle(q("dialog[open]"));
	await cek("silme");
	assert.equal(await d(`${q("dialog[open] input[type=checkbox]")}.checked`), true, "yedek önerisi açık gelir");
	await alan(".pb-yonet-onay .pb-input", "Ada");
	await tik(btn("Profili sil"));
	await bekle(`!${q("dialog[open]")}`);
	assert.deepEqual((await inv("profile_list")).profiles.map((p) => p.displayName), ["Bora"]);
	assert.equal(existsSync(join(veri, ada.id, "profil.sqlite")), false);
	const once = ozetler();
	const adaKlasor = join(veri, "yedekler", ada.id);
	const [saglam] = readdirSync(adaKlasor);
	// Aynı klasöre bozuk ve başka profile ait birer dosya konur; ikisi de ayrı söylenmelidir.
	writeFileSync(join(adaKlasor, saglam.replace(/-(\d+)-/, (_, n) => `-${String(Number(n) + 1).padStart(n.length, "0")}-`)), Buffer.from("bozuk"));

	if (await d(`!!${btn("Profil seçimine dön")}`)) await tik(btn("Profil seçimine dön"));
	await yenile();
	await tik(btn(GERI));
	await bekle(q("#pb-kurtar-ad"));
	assert.equal(await d("document.activeElement.id"), "pb-kurtar-ad", "odak başlığa gelir");
	await bekle(`document.body.innerText.includes("Tamamlanan ders: 1 · Not: 1")`);
	assert.equal(await d(`document.body.innerText.includes("Bozuk, geri getirilemez")`), true);
	assert.equal(await d(`/Bora|bora-özel|ada-özel/.test(document.body.innerText)`), false, "önizleme başka profili ve not içeriğini göstermez");
	assert.equal(await d(`[...document.querySelectorAll("button")].filter((b) => b.innerText.trim() === "Bu yedeği seç").length`), 1, "yalnız sağlam yedek seçilir");
	await cek("liste");

	// Vazgeçme hiçbir şey yazmaz.
	await tik(btn("Bu yedeği seç"));
	await bekle(q(".pb-kurtar-form"));
	assert.equal(await d(`${q(".pb-kurtar-form .pb-input")}.value`), "Ada");
	await tik(btn("Vazgeç"));
	await bekle(`!${q(".pb-kurtar-form")}`);
	assert.equal((await inv("profile_list")).profiles.length, 1);
	// Var olan adla çakışınca uyarır ama ayrı profil açılabilir; boş ad kabul edilmez.
	await tik(btn("Bu yedeği seç"));
	await alan(".pb-kurtar-form .pb-input", "bora");
	await bekle(`${q("#pb-kurtar-not")}.innerText.includes("Benzer adlı profil var: Bora")`);
	await alan(".pb-kurtar-form .pb-input", "   ");
	await bekle(`${btn("Yeni profil olarak aç")}.disabled`);
	await alan(".pb-kurtar-form .pb-input", "Ada geri");
	await cek("onay");
	await d(`(() => { const b = ${btn("Yeni profil olarak aç")}; b.click(); b.click(); return true; })()`);
	await bekle(kart("Ada geri"));
	const liste = (await inv("profile_list")).profiles;
	assert.equal(liste.length, 2, "çift tıklama ikinci profil kurmaz");
	const yeni = liste.find((p) => p.displayName === "Ada geri");
	assert.ok(![ada.id, bora.id].includes(yeni.id), "yeni kimlik");
	const sonra = ozetler();
	for (const [y, h] of Object.entries(once)) assert.equal(sonra[y], h, "yedek değişti");
	console.log("GEÇTİ  silme, önizleme, vazgeçme, ad çakışması ve yeni profil olarak geri getirme");

	assert.notEqual(await cdpCikis(a), null);
	await ac();
	await bekle(kart("Ada geri"));
	await d(`(localStorage.setItem("welcome-${yeni.id}", "0"), true)`);
	await tik(kart("Ada geri"));
	await bekle(q(".pb-home"));
	await bekle(q('.pb-hat[data-egitim=cpp] [aria-valuenow="1"]'));
	session = (await inv("profile_active")).session;
	assert.equal(session.profileId, yeni.id);
	const kayit = JSON.stringify(await inv("records_load", { session }));
	assert.match(kayit, /devre-kayit\/deneme/);
	await tik(q('.pb-rail-item[aria-label="Not defterim"]'));
	await bekle(`${q(".pb-note-body")}?.value === "ada-özel"`);
	assert.equal(await d(`document.querySelectorAll(".pb-note-item").length`), 1, "yalnız kendi notu");
	await inv("profile_close");
	({ session } = await inv("profile_open", { id: bora.id }));
	console.log("GEÇTİ  yeniden açılışta ders, not ve devre kaydı yerinde; öteki profil değişmedi");
} catch (e) {
	await cek("hata-ani").catch(() => {});
	console.error(e);
	process.exitCode = 1;
} finally {
	if (a && !a.cikti()) await cdpCikis(a);
	// Kapanan süreç dosyayı kısa süre tutabilir; bu, asıl hatanın üstünü örtmemelidir.
	try { rmSync(is, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 }); } catch (e) { console.error(`Geçici klasör kaldı: ${e.code} ${is}`); }
}
