// Gerçek EXE, gizli masaüstü (0129-C, 0130): öğrencinin baştan sona yolu. Her adımda yalnız tıklama değil,
// açılan ekranın kimliği, etkin menü, odak ve içerik doğrulanır. Bütün veri geçici klasördedir.
// Kullanım: node tools/acceptance/ogrenci-akisi.mjs <exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const is = mkdtempSync(join(tmpdir(), "pb-akis-"));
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
const cek = async (ad) => { await sleep(250); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `akis-${ad}.png`), Buffer.from(r.result.data, "base64")); };
/** Açılan yer: üst menüdeki etkin düğme, konum yazısı ve ekranın kendi öğesi birlikte tutmalıdır. */
async function burada(menu, kok, konum) {
	await bekle(q(kok));
	if (menu) await bekle(`${q(".pb-rail-item[aria-current=page]")}?.getAttribute("aria-label") === ${JSON.stringify(menu)}`);
	if (konum) await bekle(`${q(".pb-trail")}?.innerText.includes(${JSON.stringify(konum)})`);
	assert.equal(await d(`document.querySelectorAll(".pb-rail-item[aria-current=page]").length <= 1`), true);
	assert.equal(await d(`!!document.activeElement && document.activeElement.isConnected`), true, "odak kaybolmaz");
}
const menu = async (ad, kok, konum) => { await tik(q(`.pb-rail-item[aria-label="${ad}"]`)); await burada(ad, kok, konum); };
const cikti = (re, ms = 60000) => bekle(`${re}.test(${q(".cpp-cikti")}?.innerText ?? "")`, ms);
const hazir = q("[data-islem=calistir][aria-disabled=false]");
const gecti = (x) => console.log(`GEÇTİ  ${x}`);
/** Not gövdesi yazı alanındadır; listede yalnız başlığı görünür. */
const notVar = `(document.querySelector(".pb-note-body")?.value ?? "").includes("noktalı virgülü unutma")`;
const DERS = "cpp.c00-program-ve-algoritma";
const git = async (g, kok) => { await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(g))}), setTimeout(() => location.reload(), 60), true)`); await bekle(`!window.__eski && ${kok}`); };

try {
	// 1. İlk profil, C++ dersi, laboratuvar, hata, düzeltme.
	await ac();
	await bekle(q("form .pb-input"));
	await alan("form .pb-input", "Çağrı");
	await tik(q("form button[type=submit]"));
	await tik(q("#welcome + p + div button:last-child"));
	await burada("Ana sayfa", ".pb-home");
	await menu("Eğitimler", ".pb-egitim-karti");
	await tik(q(".pb-egitim-karti[data-egitim=cpp] h2 button"));
	await burada("Eğitimler", ".pb-genel-devam", "C++");
	await git({ screen: "lessons", egitim: "cpp", lesson: DERS }, q("#pb-lesson-title"));
	const dersAdi = await d(`${q("#pb-lesson-title")}.innerText`);
	await burada("Eğitimler", "#pb-lesson-title", "C++");
	const { session } = await inv("profile_active");
	await cek("ders");
	const lab = icerir("Laboratuvarda aç:");
	if (await d(`!!${lab}`)) {
		await tik(lab);
		await burada(null, ".cpp-dersten");
			gecti("dersten açılan örnek laboratuvarda, geldiği ders yazılı");
	} else {
		await menu("Laboratuvarlar", ".pb-lablar");
		await tik(icerir("C++ laboratuvarı")).catch(() => {});
		await git({ screen: "cpplab", editor: "codemirror" }, q(".cm-content"));
	}
	await sleep(500);
	await bekle(hazir, 90000);
	await tik(btn("Yeni dosya"));
	await alan("#cpp-ad", "ilk-programım");
	await tik(btn("Oluştur"));
	await bekle(`${q(".cpp-dosya[aria-current=true]")}?.innerText === "ilk-programım.cpp"`);
	await kod("#include <iostream>\nint main() {\n    int sayi = 5\n    std::cout << \"Sonuç \" << sayi * 2;\n}\n");
	await bekle(hazir);
	await tus("F7");
	await bekle(q(".cpp-sorun"), 60000);
	assert.match(await d(`${q(".cpp-sorun")}.innerText`), /Satır 3/);
	await cek("hata");
	await kod("#include <iostream>\nint main() {\n    int sayi = 5;\n    std::cout << \"Sonuç \" << sayi * 2;\n}\n");
	await bekle(hazir);
	await tus("F5");
	await cikti("/Sonuç 10/");
	assert.equal(await d(`!!${q(".cpp-sorun")}`), false, "düzeltilen hatanın iletisi kalmaz");
	gecti("hatalı kod satırıyla gösterilir, düzeltince çalışır");

	// 2. Not, Harita, arama, durak, editör, not; geri ve ileri.
	await menu("Not defterim", ".pb-notes");
	await tik(btn("Yeni not"));
	await bekle(q(".pb-note-body"));
	await alan(".pb-note-body", "noktalı virgülü unutma");
	// Yazar yazmaz başka ekrana geçilir: gecikmeli kayıt yetişmelidir.
	await menu("Harita", ".pb-hs");
	assert.equal(await d(`!!${q(".pb-notes")}`), false);
	await alan(".pb-hs-ara input", "Python");
	await bekle(q(".pb-hs-ara li"));
	await alan(".pb-hs-ara input", "");
	await d(`document.querySelector(".pb-metro-durak").dispatchEvent(new MouseEvent("click", { bubbles: true }))`);
	await bekle(q(".pb-metro-durak[aria-pressed=true]"));
	await menu("Kod editörü", ".cm-content", "Kod editörü");
	await bekle(`${q(".pb-editor-amac")}.innerText.includes("kod burada çalışmaz")`);
	await cek("editor");
	await menu("Not defterim", ".pb-notes");
	await bekle(notVar);
	await tik(q('[aria-label^="Geri"]'));
	await burada("Kod editörü", ".cm-content");
	await tik(q('[aria-label^="İleri"]'));
	await burada("Not defterim", ".pb-notes");
	gecti("not, Harita, arama, durak, editör, geri ve ileri aynı kimliği gösterir");

	// 3. Kod editöründeki örnekler laboratuvarda yeni çalışma olur, açık dosya ezilmez.
	const editorde = async (dosya) => { await menu("Kod editörü", ".cm-content"); await tik(`[...document.querySelectorAll("button")].find((b) => b.innerText.trim().endsWith(${JSON.stringify(dosya)}))`); await bekle(`${q(".pb-tabs [aria-selected=true], .pb-breadcrumb, main")} && document.body.innerText.includes(${JSON.stringify(dosya)}) && !${btn("Laboratuvarda yeni çalışma olarak aç")}?.disabled`); await sleep(300); };
	const aktar = async () => { await tik(btn("Laboratuvarda yeni çalışma olarak aç")); await bekle(`!${btn("Laboratuvarda yeni çalışma olarak aç")}`); };
	await editorde("ornek.cpp");
	await aktar();
	await bekle(q(".cpp-dosya[aria-current=true]"));
	await burada(null, ".cpp-dosya[aria-current=true]");
	await bekle(`${q(".cpp-dosya[aria-current=true]")}.innerText.startsWith("ornek")`);
	assert.ok(await d(`[...document.querySelectorAll(".cpp-dosya")].some((x) => x.innerText === "ilk-programım.cpp")`), "önceki dosya listede");
	await bekle(hazir, 60000);
	await tus("F5");
	await cikti("/Toplam: 15 parça/");
	const taslak = async (id) => (await inv("workspace_load", { session })).drafts.find((x) => x.id === id)?.code;
	assert.match(await taslak("cpp-ilk-programım"), /int sayi = 5;/, "önceki dosya değişmedi");
	await cek("cpp-aktar");
	await editorde("ornek.py");
	await aktar();
	await bekle(btn("Çalıştır"), 30000);
	await tik(btn("Çalıştır"), 60000);
	await bekle(`${q(".pb-js-konsol")}?.innerText.includes("Geçenler: Ayşe, Şule")`, 60000);
	await editorde("ornek.js");
	await aktar();
	await tik(btn("Çalıştır"), 60000);
	await bekle(`${q(".pb-js-konsol")}?.innerText.includes("En çok kitap: gizem (2)")`, 30000);
	await editorde("ornek.asm");
	await aktar();
	// İlk girişte öğretici sorusu yanıtlanınca istenen dosya açılır.
	await tik(btn("Öğreticiyi geç"), 30000);
	await bekle(`${q(".cm-content")}?.innerText.includes("DIZI") && !${q(".cm-content")}.innerText.includes("OFFSET")`, 30000);
	await cek("asm-aktar");
	assert.ok((await inv("workspace_load", { session })).drafts.some((x) => x.id.startsWith("lab-ornek") && x.code.includes("MOV  SI, DIZI")));
	await editorde("ornek.sql");
	await aktar();
	await bekle(`${q(".pb-so-sorgular")} && ${q(".cm-content")}?.innerText.includes("stok_hareketleri")`, 30000);
	assert.match(await d(`${q(".pb-so-sorgular [aria-current=true], .pb-so-sorgular [aria-pressed=true], .pb-so-sorgular [aria-selected=true]")}?.innerText ?? ""`), /2/, "ilk sekme ezilmez");
	await tik(icerir("Çalıştır"), 30000);
	await bekle(`document.querySelector("main, #root").innerText.includes("Çelik levha")`, 30000);
	await cek("sql-aktar");
	gecti("beş dilde örnek ilgili laboratuvarda yeni çalışma olarak açılır ve çalışır");

	// 4. Hafif düzey: ayar uygulanır, geri alınır, yeniden açılınca korunur.
	await tik(q('.pb-rail-item[aria-label="Ayarlar"]'));
	await tik(q("#pb-set-tab-performans"));
	const sec = (ad) => tik(`[...document.querySelectorAll("#pb-set-panel-performans label")].find((l) => l.innerText.includes(${JSON.stringify(ad)}))?.querySelector("input")`);
	await cek("duzey");
	await sec("Yavaş ya da belleği az");
	await bekle(`document.documentElement.dataset.hareket === "az"`);
	await sec("Kendi seçtiğin ayarlar");
	await bekle(`document.documentElement.dataset.hareket === "normal"`);
	await sec("Yavaş ya da belleği az");
	await bekle(`document.documentElement.dataset.hareket === "az"`);
	await tik(q('[aria-label="Ayarları kapat"]'));
	// Ayar yazımı 400 ms bekler; buradaki zorla yenileme uygulamanın kendi geçişi değildir.
	await sleep(900);
	await git({ screen: "devrelab" }, q(".pb-dv-orta svg"));
	const sahne = `[...document.querySelectorAll("select")].find((x) => [...x.options].some((o) => /Robot el: tutuş/.test(o.text)))`;
	await d(`(() => { const e = ${sahne}; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, [...e.options].find((o) => /Robot el: tutuş/.test(o.text)).value); e.dispatchEvent(new Event("change", { bubbles: true })); return true; })()`);
	await bekle(btn("Üç boyutlu eli göster"));
	assert.equal(await d(`!!${q(".pb-el3b canvas")}`), false);
	await tik(btn("Üç boyutlu eli göster"));
	await bekle(q(".pb-el3b canvas"));
	gecti("hafif düzey uygulanır, geri alınır; üç boyutlu çizim yalnız istenince açılır");

	// 5. Kapat, aç: her şey yerinde. İkinci profil birincinin çalışmasını görmez.
	assert.notEqual(await cdpCikis(a), null);
	await ac();
	await tik(q(".pb-profile-card"));
	await burada("Ana sayfa", ".pb-home");
	assert.equal(await d("document.documentElement.dataset.hareket"), "az");
	await menu("Not defterim", ".pb-notes");
	await bekle(notVar);
	const son = (await inv("profile_active")).session;
	const w = await inv("workspace_load", { session: son });
	assert.ok(w.drafts.some((x) => x.id === "cpp-ilk-programım" && x.code.includes("sayi * 2")));
	const { id: ikinci } = await inv("profile_create", { name: "Deniz", avatar: 2 });
	await d(`(localStorage.setItem("welcome-${ikinci}", "0"), true)`);
	await inv("profile_close");
	await git({ screen: "start" }, q(".pb-profile-card"));
	await tik(`[...document.querySelectorAll(".pb-profile-card")].find((b) => b.innerText.includes("Deniz"))`);
	await bekle(q(".pb-home"));
	await menu("Not defterim", ".pb-notes");
	await sleep(400);
	assert.equal(await d(notVar), false);
	const o2 = (await inv("profile_active")).session;
	assert.notEqual(o2.profileId, son.profileId);
	assert.equal((await inv("workspace_load", { session: o2 })).drafts.some((x) => x.id.startsWith("cpp-ilk")), false);
	assert.equal(await d("document.documentElement.dataset.hareket"), "normal", "ayar profile aittir");
	gecti(`kapatıp açınca çalışma yerinde, ikinci profil ayrı (${dersAdi})`);
} catch (e) {
	await cek("hata-ani").catch(() => {});
	console.error(e);
	process.exitCode = 1;
} finally {
	if (a && !a.cikti()) await cdpCikis(a);
	// Kapanan süreç dosyayı kısa süre tutabilir; bu, asıl hatanın üstünü örtmemelidir.
	try { rmSync(is, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 }); } catch (e) { console.error(`Geçici klasör kaldı: ${e.code} ${is}`); }
}
