// Gerçek EXE, gizli masaüstü (0130, yol haritası P02): 0127–0128 ekranlarından birer uçtan uca senaryo.
// Ders içi deneme, bellek görünümü, İngilizce kartı, donanım, meslek görevi ve zorla kapanma. Bütün veri geçici klasördedir.
// Kullanım: node tools/acceptance/yeni-ekranlar.mjs <exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { UYGULAMALAR as ASM } from "../../apps/desktop/src/uygulamalar/asm.ts";
import { UYGULAMALAR as SQL } from "../../apps/desktop/src/uygulamalar/sql.ts";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const is = mkdtempSync(join(tmpdir(), "pb-yeni-"));
const env = { ...process.env, PRAXBYTE_VERI_KLASORU: join(is, "veri"), PRAXBYTE_AYAR_KLASORU: join(is, "ayar"), PRAXBYTE_MODEL_KLASORU: join(is, "yz"), PRAXBYTE_SQL_KLASORU: join(is, "sql"), TEMP: is, TMP: is };
delete env.PRAXBYTE_GORUNUR_TEST;
let a;
const ac = async () => { a = await cdpBaslat(exe, { env, udf: join(is, "web") }); await a.gonder("Emulation.setDeviceMetricsOverride", { width: 1600, height: 950, deviceScaleFactor: 1, mobile: false }); };
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(`${s}: ${JSON.stringify(r.hata)}`); return r.ok; };
const inv = async (k, p) => { const r = await a.inv(k, p); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const btn = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const icerir = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.includes(${JSON.stringify(t)}))`;
async function bekle(s, ms = 20000) { for (const son = Date.now() + ms; Date.now() < son; await sleep(40)) if (await d(`!!(${s})`).catch(() => false)) return; throw Error(`Beklenen durum yok: ${s}\n${await d("document.body.innerText.slice(-700)").catch(() => "")}`); }
async function tik(s, ms) { await bekle(`${s} && !${s}.disabled`, ms); await d(`(${s}.click(), true)`).catch(() => {}); await sleep(100); }
const alan = (s, v) => d(`(() => { const e = ${q(s)}; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); return true; })()`);
const VK = { F5: 116, F7: 118, a: 65, Enter: 13 };
const tus = async (key, modifiers = 0, commands) => { for (const type of ["keyDown", "keyUp"]) await a.gonder("Input.dispatchKeyEvent", { type, key, code: key.length === 1 ? `Key${key.toUpperCase()}` : key, windowsVirtualKeyCode: VK[key], modifiers, ...(commands && type === "keyDown" ? { commands } : {}) }); await sleep(80); };
const yaz = (text) => a.gonder("Input.insertText", { text });
/** Editördeki metni gerçek yazma yoluyla değiştirir. */
const kod = async (metin) => { await bekle(q(".cm-content")); await d(`(${q(".cm-content")}.focus(), true)`); await tus("a", 2, ["selectAll"]); await yaz(metin); await sleep(60); };
const kodOku = () => d(`[...document.querySelectorAll(".cm-line")].map((x) => x.textContent).join("\\n")`);
const cek = async (ad) => { await sleep(250); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `yeni-${ad}.png`), Buffer.from(r.result.data, "base64")); };
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
const git = async (g, kok) => { await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(g))}), setTimeout(() => location.reload(), 60), true)`); await bekle(`!window.__eski && ${kok}`); };
const hazir = q("[data-islem=calistir][aria-disabled=false]");
const kutu = q(".pb-ornek-dene");
const kd = (ad) => `[...(${kutu}?.querySelectorAll("button") ?? [])].find((b) => b.innerText.trim() === ${JSON.stringify(ad)})`;
const DENEME = "toplam = 0\nfor i in range(3):\n    toplam += i\nprint(toplam)";
const sakli = () => d(`Object.keys(localStorage).filter((k) => /^py-kayit-[^/]+\\/ders-/.test(k)).map((k) => JSON.parse(localStorage[k]).kod)`);
const profil = async () => { await tik(q(".pb-profile-card")); await bekle(q(".pb-home")); };

try {
	await ac();
	await bekle(q("form .pb-input"));
	const { id } = await inv("profile_create", { name: "Şule", avatar: 1 });
	await d(`(localStorage.setItem("welcome-${id}", "0"), localStorage.setItem("cpp-guide-${id}", "0"), setTimeout(() => location.reload(), 60), true)`);
	await sleep(500);
	await profil();

	// 1. Ders içi Python denemesi: gerçek çalışma, saklama; asıl kod ve saklanan ayrı durur.
	await git({ screen: "lessons", lesson: "python.p04-def-ve-return" }, kd("Adım adım izle"));
	const asil = await d(`${kutu}.innerText`);
	await tik(kd("Kodu değiştir"));
	await alan(".pb-ornek-dene textarea", DENEME);
	await tik(kd("Adım adım izle"));
	await bekle(q(".pb-ornek-iz .pb-ornek-satir"), 60000);
	assert.match(await d(`${q(".pb-ornek-satir")}.innerText`), /1\. satır: toplam = 0/);
	await tik(kd("Denememi sakla"));
	await bekle(`/Saklandı/.test(${kutu}.innerText)`);
	assert.deepEqual(await sakli(), [DENEME]);
	await tik(kd("Asıl koda dön"));
	assert.notEqual(asil.length, 0);
	assert.deepEqual(await sakli(), [DENEME], "asıl koda dönmek saklananı silmez");
	await cek("ders-ici");
	gecti("ders içi Python denemesi gerçek EXE'de izlenir ve saklanır");

	// 2. Bellek görünümü: adresle geçirilen değişken iki çerçevede görünür.
	await git({ screen: "lessons", lesson: "c.k06-isaretci-parametre" }, q(".pb-bellek-anlatim"));
	for (let i = 0; i < 6; i++) await tik(`[...${q(".pb-bellek-anlatim")}.querySelectorAll("button")].find((b) => b.innerText.trim() === "İleri")`);
	assert.equal(await d(`${q(".pb-bellek-anlatim")}.querySelectorAll(".pb-bellek-cerceve").length`), 2);
	assert.ok(await d(`${q(".pb-bellek-anlatim")}.querySelectorAll("[data-ok]").length`) >= 1, "işaretçi oku görünür");
	await d(`(${q(".pb-bellek-anlatim")}.scrollIntoView(), true)`);
	await cek("bellek");
	gecti("işaretçi parametresinde iki çerçeve ve ok görünür");

	// 3. Teknik İngilizce kartı.
	await git({ screen: "lessons", bolum: "sozluk" }, btn("Teknik İngilizce"));
	await tik(btn("Teknik İngilizce"));
	await tik(`[...document.querySelectorAll(".pb-kelime button")].find((b) => b.innerText.startsWith("Beş temel"))`);
	await bekle(`${q(".pb-kelime-kart h2")}?.innerText === "variable"`);
	await tik(btn("Yanıtı göster"));
	await tik(btn("Biliyorum"));
	await bekle(`${q(".pb-kelime-kart h2")}?.innerText === "function"`);
	await cek("kart");
	gecti("İngilizce kartı ilerler ve kaydolur");

	// 4. Donanım: uyumsuz işlemci açılışı durdurur, uyumlu işlemci sürdürür.
	await git({ screen: "donanimlab" }, `document.querySelectorAll(".pb-donanim select").length === 7`);
	const sec = (i, v) => d(`(() => { const e = document.querySelectorAll(".pb-donanim select")[${i}]; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event("change", { bubbles: true })); return true; })()`);
	for (const [i, v] of ["ak-atx5", "is-am4", "ram-5", "dp-nvme", "ek-orta", "gk-450", "ks-buyuk"].entries()) await sec(i, v);
	await bekle(`/İşlemci AM4 soketine göre/.test(${q(".pb-donanim")}.innerText)`);
	await sec(1, "is-am5");
	await bekle(`document.querySelectorAll('.pb-donanim-acilis [data-durum="tamam"]').length === 6`);
	await cek("donanim");
	gecti("donanım uyumu ve açılış sırası");

	// 5. Meslek görevi: gerçek NASM/MartyPC ve gerçek SQL yolu; yanlış kod kalır, doğru çözüm geçer, not saklanır.
	const rapor = `${q(".pb-is-teslim dl")}.innerText`;
	for (const [egitim, liste, dene] of [["asm8086", ASM, "Çalıştır ve denetle"], ["tsql", SQL, "Örnek tablolarda dene"]]) {
		const u = liste.find((x) => x.is);
		await git({ screen: "lessons", egitim, sekme: "uygulamalar" }, q(`[data-uygulama="${u.id}"]`));
		await tik(q(`[data-uygulama="${u.id}"] button`));
		await bekle(q(".pb-is blockquote"));
		await alan(".pb-uyg-alan", `${u.baslangic.join("\n")}\n`);
		await tik(btn(dene), 30000);
		await bekle(`${rapor}.includes("bütün denetimlerden geçmedi")`, 40000);
		await alan(".pb-uyg-alan", u.alternatif.kod.join("\n"));
		await tik(btn(dene), 30000);
		await bekle(`${rapor}.includes("Bütün denetimlerden geçti")`, 40000);
		await alan("#pb-is-not", `Teslim notu ${egitim}`);
		await cek(`gorev-${egitim}`);
	}
	gecti("Assembly ve SQL meslek görevi: yanlış kalır, doğru geçer");

	// 6. C++ çalışması yazılır, kaydedilir ve süreç zorla durdurulur; açılınca aynı kod ve ders denemesi yerindedir.
	await git({ screen: "cpplab", editor: "codemirror" }, q("[data-islem=calistir]"));
	await tik(btn("Yeni dosya"));
	await bekle(q("#cpp-ad"));
	await alan("#cpp-ad", "kesinti");
	await tik(btn("Oluştur"));
	await bekle(q(".cpp-dosya[aria-current=true]"));
	const KOD = '#include <iostream>\nint main() {\n    int x = 7;\n    int* p = &x;\n    *p += 1;\n    std::cout << "x " << x;\n}\n';
	await kod(KOD);
	await tik(hazir, 60000);
	await bekle(`/x 8/.test(${q(".cpp-cikti")}?.innerText ?? "")`, 60000);
	const oturum = (await inv("profile_active")).session;
	const taslak = async (s) => (await inv("workspace_load", { session: s })).drafts.filter((x) => x.id.startsWith("cpp-")).map((x) => x.code);
	for (let i = 0; i < 50 && !(await taslak(oturum)).some((x) => x.includes("*p += 1")); i++) await sleep(100);
	assert.ok((await taslak(oturum)).some((x) => x.includes("*p += 1")));
	a.proc.kill("SIGKILL");
	for (let i = 0; i < 100 && !a.cikti(); i++) await sleep(50);
	a.kapat();
	await sleep(1500);
	await ac();
	await profil();
	assert.ok((await taslak((await inv("profile_active")).session)).some((x) => x.includes("*p += 1")), "zorla kapanınca C++ kodu durur");
	assert.deepEqual(await sakli(), [DENEME], "ders denemesi durur");
	await git({ screen: "lessons", lesson: "python.p04-def-ve-return" }, kd("Sakladığım denemeyi aç"));
	await tik(kd("Sakladığım denemeyi aç"));
	assert.equal((await d(`${kutu}.querySelector("textarea").value`)).trim(), DENEME);
	gecti("süreç zorla durdurulunca C++ çalışması ve ders denemesi kaybolmaz");
} catch (e) {
	await cek("hata-ani").catch(() => {});
	console.error(e);
	process.exitCode = 1;
} finally {
	if (a && !a.cikti()) await cdpCikis(a);
	// Kapanan süreç dosyayı kısa süre tutabilir; bu, asıl hatanın üstünü örtmemelidir.
	try { rmSync(is, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 }); } catch (e) { console.error(`Geçici klasör kaldı: ${e.code} ${is}`); }
}
