// Sandbox içinde kurulu PraxByte'ı öğrenci gibi kullanır (0134). Uygulama başlat menüsünden açılmıştır; buraya yalnız
// tarayıcı hata ayıklama kapısından (9333) bağlanılır. Yalnız geçici Sandbox hesabındaki yapay profil kullanılır.
//   node ogrenci.mjs olustur <etiket>   profil ve bütün çalışmalar; sonunda kayıt özeti C:\cikti\kayit-<etiket>.json
//   node ogrenci.mjs dogrula <etiket> <önceki etiket>   profili açar, kayıtları önceki özetle karşılaştırır
//   node ogrenci.mjs paket <etiket> <önceki|-> <adım>...   derleyici paketi (0135): durum, dosya=<zip>, indir, indir-kes=<yüzde>, onar-kes=<yüzde>,
//                                   dogrula, onar, kaldir, sil-artik, programlar, paketsiz
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
if (process.env.USERNAME !== "WDAGUtilityAccount") throw Error("Yalnız Windows Sandbox içinde çalışır.");

const [islem, etiket, onceki] = process.argv.slice(2);
const uyku = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0;
const bekleyen = new Map();
for (let i = 0; i < 100 && !ws; i++) {
	try {
		const s = (await (await fetch("http://127.0.0.1:9333/json/list")).json()).find((x) => x.type === "page");
		if (s) ws = new WebSocket(s.webSocketDebuggerUrl);
	} catch {}
	if (!ws) await uyku(200);
}
if (!ws) throw Error("Uygulamaya bağlanılamadı.");
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
ws.onmessage = (m) => { const d = JSON.parse(m.data); bekleyen.get(d.id)?.(d); bekleyen.delete(d.id); };
const gonder = (method, params = {}) => new Promise((r, j) => {
	const no = ++id, sayac = setTimeout(() => { bekleyen.delete(no); j(Error(`Yanıt yok: ${method}`)); }, 20_000);
	bekleyen.set(no, (v) => { clearTimeout(sayac); r(v); });
	ws.send(JSON.stringify({ id: no, method, params }));
});
const d = async (s) => {
	const r = (await gonder("Runtime.evaluate", { expression: `(async () => { try { return { ok: await (${s}) }; } catch (e) { return { hata: String(e?.message ?? JSON.stringify(e)) }; } })()`, awaitPromise: true, returnByValue: true })).result?.result?.value;
	if (r?.hata !== undefined) throw Error(`${s.slice(0, 160)}: ${r.hata}`);
	return r?.ok;
};
const inv = (k, p = {}) => d(`window.__TAURI_INTERNALS__.invoke(${JSON.stringify(k)}, ${JSON.stringify(p)})`);
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const btn = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim().startsWith(${JSON.stringify(t)}))`;
const bekle = async (s, ms = 12000) => { for (const son = Date.now() + ms; Date.now() < son; await uyku(60)) if (await d(`!!(${s})`).catch(() => false)) return; throw Error(`Beklenen durum yok: ${s.slice(0, 200)}\n  ekran: ${(await d("document.querySelector('main, #root').innerText.slice(0, 500)")).replace(/\s+/g, " ")}`); };
const tik = async (s, ms) => { await bekle(`${s} && !${s}.disabled`, ms); await d(`(${s}.click(), true)`).catch(() => {}); await uyku(200); };
const alan = (s, v) => d(`(() => { const e = ${s}; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); return true; })()`);
const tus = async (key, vk, ek = {}) => { for (const type of ["keyDown", "keyUp"]) await gonder("Input.dispatchKeyEvent", { type, key, code: key.length === 1 ? "KeyA" : key, windowsVirtualKeyCode: vk, ...(type === "keyDown" ? ek : {}) }); };
const kod = async (metin, kok = "") => { const e = q(`${kok} .cm-content`.trim()); await bekle(e); await d(`(${e}.focus(), true)`); await tus("a", 65, { modifiers: 2, commands: ["selectAll"] }); await gonder("Input.insertText", { text: metin }); await uyku(400); };
const cek = async (ad) => { await uyku(300); const r = await gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(`C:\\cikti\\ekran\\${etiket}-${ad}.png`, Buffer.from(r.result.data, "base64")); };
const git = async (g, kok) => { await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(g))}), setTimeout(() => location.reload(), 40), true)`); await bekle(`!window.__eski && ${kok}`, 20000); };
const metni = (s) => d(`${q(s)}?.innerText ?? ""`);
let kalan = 0;
const adim = async (ad, f) => {
	const t = Date.now();
	try { const r = await f(); console.log(`GEÇTİ  ${ad}${r ? ` · ${r}` : ""} (${Date.now() - t} ms)`); }
	catch (e) { kalan++; console.log(`KALDI  ${ad} · ${e.message}`); await cek(`hata-${kalan}`).catch(() => {}); }
};

/** Profildeki bütün kalıcı kayıtların özeti: taslaklar, ders durumu, notlar, laboratuvar ve veritabanı kayıtları. */
async function kayitlar() {
	const { session } = await inv("profile_active");
	const h = (x) => createHash("sha256").update(typeof x === "string" ? x : JSON.stringify(x)).digest("hex").slice(0, 16);
	const o = {};
	const w = await inv("workspace_load", { session });
	for (const [k, v] of Object.entries(w)) {
		if (Array.isArray(v)) for (const x of v) o[`${k}/${x.id ?? x.name ?? x.lesson ?? h(x)}`] = h(x.code ?? x.body ?? x);
		else if (typeof v !== "object") o[k] = String(v);
	}
	for (const x of await inv("records_load", { session })) o[`kayit/${x.name}`] = h(x.body);
	return o;
}

if (islem === "olustur") {
	await adim("ilk açılış: profil oluşturma ekranı", async () => { await bekle(q("form .pb-input")); await cek("01-ilk-ekran"); });
	await adim("profil oluşturma", async () => {
		await d(`(${q("form .pb-input")}.focus(), true)`);
		await gonder("Input.insertText", { text: "Şule Öğrenci" });
		await tik(q("form button[type=submit]"));
		await bekle(q("#welcome"));
		await cek("02-hos-geldin");
		return (await d(`[...document.querySelectorAll("#welcome + p + div button")].map((b) => b.innerText.trim()).join(" / ")`));
	});
	await adim("uygulama turu ve ana sayfa", async () => {
		await tik(q("#welcome + p + div button:first-child"));
		await uyku(900);
		await cek("03-tur");
		const tur = (await d("document.body.innerText")).slice(-400).replace(/\s+/g, " ");
		for (let i = 0; i < 25 && !(await d(`!!${q(".pb-home")}`) && !(await d(`!!${btn("Öğreticiyi geç")}`))); i++) await tik(`(${btn("Öğreticiyi geç")} ?? ${btn("Bitir")} ?? ${btn("İleri")})`, 3000).catch(() => {});
		await bekle(q(".pb-home"));
		await cek("04-ana-sayfa");
		return tur.slice(0, 120);
	});
	await adim("eğitim listesinde donanım eğitimi", async () => { await tik(q('.pb-rail-item[aria-label="Eğitimler"]')); await bekle(q(".pb-egitim-karti")); await cek("05-egitimler"); const n = await d(`document.querySelectorAll(".pb-egitim-karti").length`); if (!(await metni("main")).includes("donanım") && !(await d(`!!${q('[data-egitim=donanim]')}`))) throw Error("donanım kartı yok"); return `${n} eğitim`; });
	await adim("ilk ders, yanlış yanıt, yer imi, tamamlama", async () => {
		await git({ screen: "lessons", egitim: "cpp", lesson: "cpp.c03-aritmetik" }, q("#pb-lesson-title"));
		await cek("06-ders");
		const kart = `document.querySelectorAll(".pb-ex")[1]`;
		await bekle(`${kart}?.querySelector("textarea")`);
		await alan(`${kart}.querySelector("textarea")`, "bilerek yanlış");
		await tik(`[...${kart}.querySelectorAll("button")].find((b) => b.innerText.trim() === "Kontrol et")`);
		await cek("07-yanlis-yanit");
		await tik(q(".pb-yerimi"));
		await tik(btn("Dersi tamamla"));
		await bekle(btn("✓ Tamamlandı"));
		await git({ screen: "lessons", bolum: "yanlislar" }, `(${q(".pb-yanlis")})`);
		await cek("08-tekrar");
		return `${await d(`document.querySelectorAll(".pb-yanlis").length`)} soru tekrar listesinde`;
	});
	await adim("not yazma", async () => { await tik(q('.pb-rail-item[aria-label="Not defterim"]')); await tik(btn("Yeni not")); await bekle(q(".pb-note-body")); await alan(q(".pb-note-body"), "Işık, çığır, ğüneş: noktalı virgülü unutma"); await uyku(1200); await cek("09-not"); });
	await adim("kod editöründe taslak", async () => { await tik(q('.pb-rail-item[aria-label="Kod editörü"]')); await kod("#include <iostream>\nint main() { std::cout << \"Şule taslağı\"; }\n"); await uyku(1200); await cek("10-editor"); });
	const lab = (ad) => tik(`document.querySelector('[aria-label="Örnekle başla: ${ad}"]')`);
	await adim("laboratuvar merkezi", async () => { await git({ screen: "labs" }, `document.querySelector('[aria-label^="Örnekle başla"]')`); await cek("11-laboratuvarlar"); return d(`[...document.querySelectorAll('[aria-label^="Örnekle başla"]')].map((b) => b.getAttribute("aria-label").slice(16)).join(", ")`); });
	await adim("Python", async () => { await lab("Python"); await kod("toplam = 0\nfor i in range(5):\n    toplam += i\nprint('Şule', toplam)\n"); await tik(btn("Çalıştır"), 60000); await bekle(`${q(".pb-js-konsol")}?.innerText.includes("Şule 10")`, 60000); await cek("12-python"); await uyku(1200); });
	await adim("JavaScript", async () => { await git({ screen: "labs" }, `document.querySelector('[aria-label^="Örnekle başla"]')`); await lab("JavaScript"); await kod("console.log('Şule', [1, 2, 3].map((x) => x * 2).join('-'));"); await tik(btn("Çalıştır")); await bekle(`${q(".pb-js-konsol")}?.innerText.includes("Şule 2-4-6")`, 20000); await cek("13-javascript"); await uyku(1200); });
	await adim("HTML ve CSS", async () => {
		await git({ screen: "weblab" }, q(".pb-web-sol .cm-content"));
		const sekme = (ad) => tik(`[...document.querySelectorAll(".pb-web-sol .pb-js-sekme button")].find((b) => b.innerText.trim() === "${ad}")`);
		await kod("<h1>Şule'nin sayfası</h1><p class=\"a\">Merhaba</p>", ".pb-web-sol"); await sekme("CSS"); await kod(".a { width: 210px; color: rgb(200, 0, 0); }", ".pb-web-sol");
		await bekle(`[...document.querySelectorAll("iframe")].some((f) => { const p = f.contentDocument?.querySelector("p.a"); return p && p.getBoundingClientRect().width === 210; })`); await cek("14-web"); await uyku(1200);
	});
	await adim("SQLite kendi veritabanım", async () => {
		await git({ screen: "sqllab" }, `(${btn("Kendi sorgunu yaz")} || ${q(".pb-so-editor")})`);
		if (!(await d(`!!${q(".pb-so-editor")}`))) await tik(btn("Kendi sorgunu yaz"));
		await bekle(`${q(".pb-so-editor .cm-content")}?.innerText.trim()`);
		await alan(`[...document.querySelectorAll("select")].find((x) => [...x.options].some((o) => o.value === "kendi"))`, "kendi");
		await bekle(`document.body.innerText.includes("profiline kaydedilir")`);
		await kod("CREATE TABLE Kitap (Id INTEGER PRIMARY KEY, Ad TEXT);\nINSERT INTO Kitap VALUES (1, 'Çalıkuşu'), (2, 'Işık');", ".pb-so-editor"); await tik(btn("Çalıştır"));
		await bekle(`document.body.innerText.includes("Değişiklikler kaydedildi")`); await cek("15-sqlite"); await uyku(1500);
	});
	await adim("Assembly", async () => {
		await git({ screen: "labs" }, `document.querySelector('[aria-label^="Örnekle başla"]')`); await tik(`[...document.querySelectorAll('[aria-label^="Örnekle başla"]')].find((b) => /8086|Assembly/.test(b.getAttribute("aria-label")))`);
		await uyku(1200); if (await d(`!!${btn("Öğreticiyi geç")}`)) await tik(btn("Öğreticiyi geç"));
		await bekle(q(".cm-content")); await tik(`(${btn("Derle")} ?? ${btn("Çalıştır")})`, 20000); await uyku(2500); await cek("16-assembly");
		return (await d(`[...document.querySelectorAll("[role=status], [role=alert]")].map((x) => x.innerText.trim()).filter(Boolean).join(" | ")`)).slice(0, 200);
	});
	await adim("Git görevi", async () => {
		await git({ screen: "labs" }, `document.querySelector('[aria-label^="Örnekle başla"]')`); await lab("Git ve GitHub");
		const komut = async (k) => { await d(`(${q("#pb-git-giris")}.focus(), true)`); await gonder("Input.insertText", { text: k }); await tus("Enter", 13, { text: "\r" }); await uyku(300); };
		await bekle(q("#pb-git-giris")); await komut("git merge tatli"); await bekle(`${q(".pb-git-pencere .pb-git-terminal")}.innerText.includes("Fast-forward")`); await uyku(1200); await cek("17-git");
		return (await metni(".pb-git-sonuc")) || "birleştirme yapıldı";
	});
	await adim("elektronik devresi", async () => {
		await git({ screen: "devrelab" }, q(".pb-dv .pb-dv-palet")); await uyku(500); await tik(btn("Boş devre"));
		for (const p of ["Arduino Uno", "Servo motor"]) await tik(btn(p));
		await uyku(1800); await cek("18-devre"); return `${await d(`document.querySelectorAll(".pb-dv-parca").length`)} parça`;
	});
	await adim("donanım laboratuvarı", async () => {
		await git({ screen: "donanimlab" }, `document.querySelectorAll(".pb-donanim select").length === 7`);
		for (const [i, v] of ["ak-atx5", "is-am5", "ram-5", "dp-nvme", "ek-orta", "gk-450", "ks-buyuk"].entries()) await alan(`document.querySelectorAll(".pb-donanim select")[${i}]`, v);
		await uyku(1500); await cek("19-donanim"); return `${await d(`document.querySelectorAll('.pb-donanim-acilis [data-durum="tamam"]').length`)} açılış adımı tamam`;
	});
	await adim("C++, C ve Arduino paketi yokken ekran", async () => {
		const l = [];
		for (const s of ["cpplab", "clab"]) { await git({ screen: s, editor: "codemirror" }, q(".cm-content")); await uyku(1500); await cek(`20-${s}`); l.push(`${s}: ${(await d(`[...document.querySelectorAll("[role=status], [role=alert], .cpp-eksik, .pb-uyari")].map((x) => x.innerText.trim()).filter(Boolean).join(" | ")`)).slice(0, 400)}`); }
		return l.join("\n       ");
	});
	await adim("öğrenme haritası", async () => { await tik(q('.pb-rail-item[aria-label="Harita"]')); await bekle(q(".pb-metro-durak")); await d(`document.querySelector(".pb-metro-durak").dispatchEvent(new MouseEvent("click", { bubbles: true }))`); await bekle(q(".pb-metro-durak[aria-pressed=true]")); await cek("21-harita"); return `${await d(`document.querySelectorAll(".pb-metro-durak").length`)} durak`; });
	await adim("ayarlar: arama, geri bildirim, sürüm, tema", async () => {
		await tik(q('.pb-rail-item[aria-label="Ayarlar"]')); await bekle(q('[aria-label="Ayarları kapat"]')); await cek("22-ayarlar");
		await tik(q("#pb-set-tab-help")); await uyku(700); await cek("23-yardim"); const s = (await metni("[aria-labelledby=pb-set-tab-help]")).match(/v\d[^\n]*/)?.[0]; const g = await d(`!!${btn("Geri bildirim")}`);
		await tik(q("#pb-set-tab-performans")); await tik(`[...document.querySelectorAll("#pb-set-panel-performans label")].find((l) => l.innerText.includes("Yavaş ya da belleği az"))?.querySelector("input")`); await bekle(`document.documentElement.dataset.hareket === "az"`); await uyku(900);
		await tik(q('[aria-label="Ayarları kapat"]')); return `${s}; geri bildirim ${g ? "var" : "yok"}; sekmeler ${await d(`document.querySelectorAll("[id^=pb-set-tab-]").length`)}`;
	});
}
if (islem === "dogrula") {
	await adim("açılışta profil seçimi ve giriş", async () => { const b = Date.now(); await bekle(`${q(".pb-profile-card")} || ${q(".pb-home")} || ${q("form .pb-input")}`); const ilk = Date.now() - b, t = Date.now(), sure = []; await cek("01-acilis"); sure.push(`görüntü ${Date.now() - t}`); if (!(await d(`!!${q(".pb-home")}`))) await tik(q(".pb-profile-card"), 5000); sure.push(`tık ${Date.now() - t}`); await bekle(q(".pb-home")); sure.push(`ana sayfa ${Date.now() - t}`); await cek("02-ana-sayfa"); return `${sure.join(", ")} ms; ilk yanıt ${ilk} ms`; });
	await adim("ayar korunmuş", async () => { const h = await d("document.documentElement.dataset.hareket"); if (h !== "az") throw Error(`hareket ${h}`); });
	await adim("not ekranda", async () => { await tik(q('.pb-rail-item[aria-label="Not defterim"]')); await bekle(`(${q(".pb-note-body")}?.value ?? "").includes("noktalı virgülü unutma")`); });
	await adim("kod taslağı ekranda", async () => { await tik(q('.pb-rail-item[aria-label="Kod editörü"]')); await bekle(`${q(".cm-content")}?.innerText.includes("Şule taslağı")`); });
	await adim("ders tamamlandı ve yer imi", async () => { await git({ screen: "lessons", egitim: "cpp", lesson: "cpp.c03-aritmetik" }, btn("✓ Tamamlandı")); if ((await d(`${q(".pb-yerimi")}.getAttribute("aria-pressed")`)) !== "true") throw Error("yer imi yok"); });
	await adim("SQLite tablosu", async () => { await git({ screen: "sqllab" }, `(${btn("Kendi sorgunu yaz")} || ${q(".pb-so-editor")})`); if (!(await d(`!!${q(".pb-so-editor")}`))) await tik(btn("Kendi sorgunu yaz")); await bekle(q(".pb-so-editor .cm-content")); await alan(`[...document.querySelectorAll("select")].find((x) => [...x.options].some((o) => o.value === "kendi"))`, "kendi"); await bekle(`document.body.innerText.includes("Kitap")`); await kod("SELECT Ad FROM Kitap ORDER BY Id;", ".pb-so-editor"); await tik(btn("Çalıştır")); await bekle(`document.body.innerText.includes("Çalıkuşu")`); await cek("03-sqlite"); });
	await adim("devre ve donanım seçimi", async () => { await git({ screen: "devrelab" }, q(".pb-dv .pb-dv-palet")); await bekle(`document.querySelectorAll(".pb-dv-parca").length === 2`); await git({ screen: "donanimlab" }, `document.querySelectorAll(".pb-donanim select").length === 7`); const v = await d(`[...document.querySelectorAll(".pb-donanim select")].map((x) => x.value).join()`); if (!v.startsWith("ak-atx5,is-am5,ram-5")) throw Error(v); });
	await adim("sürüm yazısı", async () => { await tik(q('.pb-rail-item[aria-label="Ayarlar"]')); await tik(q("#pb-set-tab-help")); await uyku(700); return (await metni("[aria-labelledby=pb-set-tab-help]")).match(/v\d[^\n]*/)?.[0]; });
}
if (islem === "paket") {
	const satir = q('[data-bilesen="wasi"]');
	const dg = (t) => `[...${satir}.querySelectorAll("button")].find((b) => b.innerText.trim().startsWith(${JSON.stringify(t)}))`;
	// Laboratuvardan menüyle çıkılır; sayfa yenilenirse oturum açık kalır ve paket kilitli görünür.
	const ac = async () => { if (await d(`!!${q('[aria-label="Ayarları kapat"]')}`)) await tik(q('[aria-label="Ayarları kapat"]')); await tik(q('.pb-rail-item[aria-label="Not defterim"]')); await uyku(1200); await tik(q('.pb-rail-item[aria-label="Ayarlar"]')); await tik(q("#pb-set-tab-bilesenler")); await bekle(`${satir}?.querySelector(".pb-bilesen-islem button")`); };
	const yazi = async () => (await d(`${satir}.innerText`)).replace(/\s+/g, " ");
	/** İşlem bitene kadar bekler; uygulamanın söylediği sonucu verir. Beklenen metin yoksa adım kalır. */
	const sonuc = async (beklenen, ms = 480000) => {
		const t = Date.now();
		await uyku(600);
		await bekle(`!${satir}.querySelector("progress") && !/Çalışıyor…/.test(${satir}.innerText) && (${satir}.querySelector("[role=alert]") || ${satir}.querySelector("[role=status]").innerText.trim())`, ms);
		const m = (await d(`(${satir}.querySelector("[role=alert]") ?? ${satir}.querySelector("[role=status]")).innerText`)).trim();
		await uyku(1200);
		if (!beklenen.test(m)) throw Error(`beklenmeyen sonuç: ${m}`);
		return `${m} [${await d(`${satir}.dataset.durum`)}] ${Date.now() - t} ms`;
	};
	const KURULDU = /kuruldu ve doğrulandı/;
	const calistir = async (yer, desen, dugme) => { const t = Date.now(); await tik(dugme, 60000); await bekle(`${desen}.test(${yer}?.innerText ?? "")`, 60000); return `${Date.now() - t} ms`; };
	const islemler = {
		durum: async () => { await ac(); await cek("durum"); return yazi(); },
		dosya: async (yol, beklenen) => {
			await ac(); await tik(dg("Dosyadan kur")); await cek("dosya-onay"); await tik(dg("Dosyayı seç"));
			// Windows'un dosya penceresi: ad yazılır, "Aç" düğmesine basılır.
			execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `. C:\\girdi\\yardimci.ps1; $p = Pencere 'derleyici paketini seç' 20; Start-Sleep -Milliseconds 800; Yaz $p '${yol}'; Ekran '${etiket}-dosya-penceresi'; [void][W]::Birak($p.h, 0x111, 1, 0)`]);
			const r = await sonuc(beklenen ? new RegExp(beklenen) : KURULDU); await cek("dosya-sonuc"); return r;
		},
		indir: async (_, beklenen) => { await ac(); const b = (await d(`!!${dg("İndirmeyi sürdür")}`)) ? "İndirmeyi sürdür" : "İndir ve kur"; await tik(dg(b)); await cek("indir-onay"); await tik(dg(b)); const r = await sonuc(beklenen ? new RegExp(beklenen) : KURULDU); await cek("indir-sonuc"); return `${b}: ${r}`; },
		"indir-kes": async (y) => { await ac(); await tik(dg("İndir ve kur")); await tik(dg("İndir ve kur")); await bekle(`${satir}.querySelector("progress")?.value > ${Number(y) / 100} * ${satir}.querySelector("progress").max`, 120000); await cek("iniyor"); await d(`(${dg("Durdur")}.click(), true)`); const r = await sonuc(/kaldığı yerden/); return `${r}; ${await yazi()}`; },
		// Çalışan paket varken yenisi inerken durdurulur (0135-B).
		"onar-kes": async (y) => { await ac(); const b = (await d(`!!${dg("İndirmeyi sürdür")}`)) ? "İndirmeyi sürdür" : "Onar"; await tik(dg(b)); await uyku(600); await tik(`(${dg("İndir ve kur")} || ${dg(b)})`); await bekle(`${satir}.querySelector("progress")?.value > ${Number(y) / 100} * ${satir}.querySelector("progress").max`, 120000); await d(`(${dg("Durdur")}.click(), true)`); return sonuc(/yarıda kaldı|kaldığı yerden/); },
		dogrula: async (_, beklenen) => { await ac(); await tik(dg("Doğrula")); const r = await sonuc(new RegExp(beklenen ?? "bütün dosyaları doğru")); await cek("dogrula"); return r; },
		onar: async () => { await ac(); await tik(dg("Onar")); await uyku(600); await cek("onar-onay"); await tik(`(${dg("İndir ve kur")} || ${dg("Onar")})`); return sonuc(KURULDU); },
		kaldir: async () => { await ac(); await tik(dg("Kaldır…")); await cek("kaldir-onay"); await tik(dg("Paketi kaldır")); const r = await sonuc(/kaldırıldı/); await cek("kaldirildi"); return r; },
		"sil-artik": async () => { await ac(); await tik(dg("İnen bölümü sil")); return sonuc(/silindi/); },
		paketsiz: async () => { await git({ screen: "cpplab", editor: "codemirror" }, q(".cm-content")); await uyku(1500); await cek("cpplab"); return d(`[...document.querySelectorAll("[role=alert]")].map((x) => x.innerText).join(" ").slice(0, 300)`); },
		programlar: async () => {
			const l = [], stdout = q(".cpp-stdout"), kosu = q("[data-islem=calistir]");
			await git({ screen: "cpplab", editor: "codemirror" }, q(".cm-content"));
			await bekle(`${kosu}.getAttribute("aria-disabled") !== "true"`, 30000);
			await tik(q("input[value=onceden]"));
			l.push(`hazır C++ örneği ${await calistir(stdout, "/\\S/", kosu)}: ${(await metni(".cpp-stdout")).trim().slice(0, 60)}`); await cek("cpp-ornek");
			await tik(btn("Kopyala ve düzenle")); await uyku(1500); await kod('#include <iostream>\n#include <vector>\nint main() { std::vector<int> v{1, 2, 3}; int t = 0; for (int x : v) t += x; std::cout << "Şule toplam " << t << "\\n"; }\n');
			await tik(q("input[value=onceden]")).catch(() => {});
			l.push(`kendi C++ dosyası ${await calistir(stdout, "/Şule toplam 6/", kosu)}`); await cek("cpp-dosya");
			await git({ screen: "clab" }, q(".cm-content")); await kod('#include <stdio.h>\nint main(void) { int d[] = {4, 5, 6}, t = 0; for (int i = 0; i < 3; i++) t += d[i]; printf("Toplam %d\\n", t); return 0; }');
			l.push(`C ${await calistir(q(".pb-js-konsol"), "/Toplam 15/", btn("Çalıştır"))}`); await cek("c");
			await git({ screen: "devrelab" }, q(".pb-dv-orta")); await alan(`[...document.querySelectorAll("select")].find((x) => [...x.options].some((o) => o.value === "s:led-yak"))`, "s:led-yak"); await uyku(600);
			await kod('void setup() {\n  pinMode(13, OUTPUT);\n  Serial.begin(9600);\n}\nvoid loop() {\n  digitalWrite(13, HIGH);\n  Serial.println("acik");\n  delay(500);\n  digitalWrite(13, LOW);\n  Serial.println("kapali");\n  delay(500);\n}');
			l.push(`Arduino ${await calistir(q(".pb-dv-seri .pb-term"), "/acik\\s+kapali/", btn("Derle ve çalıştır"))}`); await cek("arduino"); await tik(btn("Durdur"));
			return l.join("\n       ");
		},
	};
	await bekle(`${q(".pb-profile-card")} || ${q(".pb-home")} || ${q(".pb-rail-item")}`);
	if (await d(`!!${q(".pb-profile-card")}`)) { if (await d(`!!${q('[aria-label="Ayarları kapat"]')}`)) await tik(q('[aria-label="Ayarları kapat"]')); await tik(q(".pb-profile-card")); await bekle(q(".pb-home")); }
	for (const a of process.argv.slice(5)) { const [ad, deger, beklenen] = a.split("="); await adim(a, () => islemler[ad](deger, beklenen)); }
}
await uyku(1500);
const simdi = await kayitlar();
writeFileSync(`C:\\cikti\\kayit-${etiket}.json`, JSON.stringify(simdi, null, 1));
console.log(`kayıt sayısı ${Object.keys(simdi).length}`);
if (onceki && existsSync(`C:\\cikti\\kayit-${onceki}.json`)) {
	const o = JSON.parse(readFileSync(`C:\\cikti\\kayit-${onceki}.json`, "utf8"));
	const eksik = Object.keys(o).filter((k) => !(k in simdi)), fark = Object.keys(o).filter((k) => k in simdi && simdi[k] !== o[k]);
	console.log(`${eksik.length ? "KALDI " : "GEÇTİ "} önceki ${Object.keys(o).length} kayıttan eksik ${eksik.length}, değişen ${fark.length}: ${[...eksik, ...fark].join(", ")}`);
	if (eksik.length) kalan++;
}
console.log(`SONUÇ kalan ${kalan}`);
ws.close();
process.exit(kalan ? 1 : 0);
