// 0.8.14 erişilebilirlik denetimi (taklit arka uç): ERISILEBILIRLIK.md içindeki "otomatik" ölçütler.
// Ad, etiket, başlık sırası, sekme sırası, karşıtlık, tıklama alanı, yazı boyutu, tablo başlığı,
// yinelenen kimlik, yatay taşma ve ekran dışı düğme. Ekran okuyucu ve gerçek kullanıcı sınaması değildir.
// Kullanım: node tools/acceptance/erisim.mjs <ekran-klasörü> [--ayrinti] [--cozunurluk[=1|2|3]]
// --cozunurluk: aynı ölçütler on üç ekran boyutunda; Windows ölçeği, CSS pikseli ve yoğunluk olarak öykünülür.
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";
import { sqlSunucusu } from "./sql-motor.mjs";

const sql = await sqlSunucusu();

const ekran = resolve(process.argv[2]);
const ayrinti = process.argv.includes("--ayrinti");
mkdirSync(ekran, { recursive: true });

function denetim() {
	const kok = [...document.querySelectorAll("[role=dialog], dialog[open]")].at(-1) ?? document;
	const gor = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && !e.closest(".pb-sr"); };
	const kisa = (e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ""}${typeof e.className === "string" && e.className ? `.${e.className.trim().split(/\s+/).join(".")}` : ""} "${(e.innerText ?? e.value ?? "").trim().slice(0, 30)}"`;
	const ad = (e) => (e.getAttribute("aria-label") || (e.getAttribute("aria-labelledby") ?? "").split(" ").map((i) => document.getElementById(i)?.textContent ?? "").join("") || e.labels?.[0]?.textContent || e.textContent || e.title || "").trim();
	const s = { ad: [], etiket: [], baslik: [], sira: [], karsitlik: [], alan: [], yazi: [], tablo: [], kimlik: [], tasma: [] };
	const hepsi = [...kok.querySelectorAll("*")].filter((e) => !e.closest("svg *") && gor(e));
	const ed = (e) => e.closest(".cm-editor, .monaco-editor");
	for (const e of hepsi) {
		if (ed(e)) continue;
		if (e.matches("button, a[href], [role=button], [role=tab], summary") && !ad(e)) s.ad.push(kisa(e));
		if (e.matches("input, select, textarea") && !(e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || e.labels?.length)) s.etiket.push(kisa(e));
		if (e.tabIndex > 0) s.sira.push(kisa(e));
		if (e.matches("button, select, summary, input, a[href], [role=tab]")) {
			// Etiketin tamamı tıklanabilen küçük kutular etiketle birlikte ölçülür.
			const r = (e.matches("input[type=radio], input[type=checkbox]") ? (e.closest("label") ?? e.labels?.[0] ?? e) : e).getBoundingClientRect();
			if ((r.width < 23.5 || r.height < 23.5) && !(getComputedStyle(e).display === "inline" && e.closest("p, li, td"))) s.alan.push(`${kisa(e)} ${r.width.toFixed(0)}×${r.height.toFixed(0)}`);
			if (r.right > innerWidth + 1 && !e.closest("[data-kayar], .pb-panel, table, pre")) s.tasma.push(kisa(e));
		}
	}
	if (document.documentElement.scrollWidth > innerWidth + 1) s.tasma.push("sayfa yatay kayıyor");
	const h = hepsi.filter((e) => /^H[1-6]$/.test(e.tagName));
	if (kok === document && document.querySelectorAll("h1").length !== 1) s.baslik.push(`h1 sayısı ${document.querySelectorAll("h1").length}`);
	h.forEach((e, i) => { const d = +e.tagName[1], o = i ? +h[i - 1].tagName[1] : d; if (d > o + 1) s.baslik.push(`h${o} → h${d} ${kisa(e)}`); });
	for (const t of hepsi.filter((e) => e.matches("table") && !ed(e))) if (!t.querySelector("th")) s.tablo.push(kisa(t));
	const ids = {};
	for (const e of document.querySelectorAll("[id]")) if (!e.closest("svg")) ids[e.id] = (ids[e.id] ?? 0) + 1;
	for (const [k, n] of Object.entries(ids)) if (n > 1) s.kimlik.push(`${k} ×${n}`);
	const coz = (c) => { const m = c.match(/[\d.]+/g).map(Number); return c.startsWith("color(srgb") ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1]; };
	const bas = (u, a) => [0, 1, 2].map((i) => u[i] * u[3] + a[i] * (1 - u[3]));
	const zemin = (e) => { const k = []; for (let x = e; x; x = x.parentElement) { const st = getComputedStyle(x); if (st.backgroundImage !== "none") return null; const c = coz(st.backgroundColor); if (c[3]) k.push(c); if (c[3] === 1) break; } return k.reverse().reduce((a, u) => bas(u, a), [16, 18, 17]); };
	const isik = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
	for (const e of hepsi) {
		if (![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || ed(e)) continue;
		if (e.closest(":disabled, [aria-disabled=true], fieldset[disabled]")) continue;
		const st = getComputedStyle(e), px = parseFloat(st.fontSize);
		if (px < 12.9) s.yazi.push(`${px}px ${kisa(e)}`);
		const z = zemin(e);
		if (!z) continue;
		let op = 1;
		for (let x = e; x; x = x.parentElement) op *= Number(getComputedStyle(x).opacity);
		const y = coz(st.color); y[3] *= op;
		const a = isik(bas(y, z)), b = isik(z), o = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
		if (o < (px >= 24 || (px >= 18.66 && +st.fontWeight >= 700) ? 3 : 4.5)) s.karsitlik.push(`${o.toFixed(2)} ${kisa(e)}`);
	}
	return s;
}

const ders = (lesson) => ({ screen: "lessons", lesson });
const merkez = (egitim, sekme) => ({ screen: "lessons", egitim, sekme });
const bolum = (b) => ({ screen: "lessons", bolum: b });
const ac = (secici) => (t) => t.tikla(t.q(secici));
/** 0.9.1: devam eden öğrencinin ana sayfası; hızlı pratik ve ilerleme yalnız kayıt varken görünür. */
const devamEden = async (t) => {
	await t.d(`(() => { const d = JSON.parse(sessionStorage.getItem("taklit")); d.ogrenme = { progress: [{ lessonId: "cpp.c02-degiskenler", completed: true, review: false }], history: [], activity: [{ lessonId: "cpp.c05-for-dongusu", lastAt: new Date().toISOString(), section: null, seen: false, bookmark: false }] }; sessionStorage.setItem("taklit", JSON.stringify(d)); })()`);
	await t.git({ screen: "start" });
	await t.bekle(`document.querySelector(".pb-home")?.innerText.includes("Hızlı pratik") && document.querySelector(".pb-home input[type=radio], .pb-home form input, .pb-home .pb-ex")`);
};
/** Ekranlar üç ayrı tarayıcıda aynı anda denetlenir. */
const GRUPLAR = [
	[
		["ana-sayfa", { screen: "start" }],
		["ana-sayfa-devam", { screen: "start" }, devamEden],
		["laboratuvarlar", { screen: "labs" }],
		["egitimler", { screen: "lessons" }],
		["merkez-cpp", merkez("cpp", "genel")],
		["merkez-dersler", merkez("cpp", "dersler")],
		["merkez-harita", merkez("asm8086", "harita"), (t) => t.bekle(`document.querySelector(".pb-harita-modul")`)],
		["merkez-projeler", merkez("tsql", "projeler")],
		...["cpp", "asm8086", "tsql", "javascript"].flatMap((e) => [
			[`uygulamalar-${e}`, merkez(e, "uygulamalar"), (t) => t.bekle(t.q("[data-uygulama]"))],
			[`uygulama-${e}`, merkez(e, "uygulamalar"), async (t) => {
				await t.tikla(t.q("[data-uygulama] button"));
				await t.d(`document.querySelectorAll(".pb-uyg details").forEach((x) => { x.open = true; })`);
			}],
		]),
		["merkez-tekrar", merkez("tsql", "tekrar")],
		["yanlislarim", bolum("yanlislar")],
		["ilerleme", bolum("ilerleme")],
		["sozluk", bolum("sozluk")],
		["karsilastirma", bolum("karsilastirma")],
		["not-defteri", { screen: "notes" }],
	],
	// 0.9.4 ekranları: soru bankası, sınav ve hata rehberi (bütün açıklamalar açıkken).
	[
		["soru-giris", { ...bolum("sorular"), egitim: "cpp" }, (t) => t.bekle(t.q(".pb-soru-kartlar button"))],
		...["cpp", "asm8086", "tsql", "javascript"].map((e) => [`soru-${e}`, { ...bolum("sorular"), egitim: e }, async (t) => { await t.bekle(t.q(".pb-soru-kartlar button")); await t.tikla(t.q(".pb-soru-kartlar button")); await t.bekle(t.q(".pb-soru-kod input")); }]),
		["sayi-donusturucu", { ...bolum("sayilar"), egitim: "asm8086" }, (t) => t.bekle(t.q(".pb-bitler button"))],
		["algoritmalar", { ...bolum("algoritmalar"), egitim: "cpp" }, (t) => t.bekle(t.q(".pb-sayim-cubuk"))],
		["sekiller", { ...bolum("sekiller"), egitim: "cpp" }, async (t) => { await t.bekle(t.q(".pb-sekil")); await t.tikla(t.metin("Kuralı ve kodu göster")); await t.bekle(t.q(".pb-lesson-page .pb-code")); }],
		["bellek-adresi", { ...bolum("adresler"), egitim: "asm8086" }, (t) => t.bekle(t.q(".pb-sekil"))],
		["sinav-kur", { ...bolum("sinav"), egitim: "asm8086" }, (t) => t.bekle(t.q(".pb-soru .pb-button-primary"))],
		["sinav-soru", { ...bolum("sinav"), egitim: "tsql" }, async (t) => { const b = `[...document.querySelectorAll(".pb-soru button")].find((x) => /^(?:Sınavı başlat|Sınava devam et)$/.test(x.innerText.trim()) && !x.disabled)`; await t.bekle(b); await t.tikla(b); await t.bekle(t.q(".pb-sinav-yol")); }],
		...["cpp", "asm8086", "tsql", "javascript"].map((e) => [`rehber-${e}`, { ...bolum("hatalar"), egitim: e }, async (t) => { await t.bekle(t.q(".pb-hata-madde")); await t.d(`document.querySelectorAll(".pb-hata-madde").forEach((x) => { x.open = true; })`); }]),
	],
	[
		["ders-cpp", ders("cpp.c05-for-dongusu")],
		["ders-odak", ders("cpp.c05-for-dongusu"), (t) => t.tikla(t.metin("Odak modu"))],
		["ders-listesi", ders("cpp.c05-for-dongusu"), async (t) => { if (!(await t.d(`!!document.querySelector("#pb-ders-sol")`))) await t.tikla(t.q("[aria-label='Ders listesi']")); }],
		["ders-assembly", ders("asm8086.a02-genel-yazmaclar")],
		["ders-assembly-etkilesim", ders("asm8086.a04-add"), (t) => t.bekle(t.q(".pb-et"))],
		["ders-sql", ders("tsql.t06-left-join")],
		["proje-cpp", { screen: "project", projectId: "cpp.proje.market-fisi", editor: "codemirror" }],
		["proje-sql", { screen: "project", projectId: "tsql.proje.ogrenci-raporlari", editor: "codemirror" }],
		["laboratuvar-assembly", { screen: "lab", editor: "codemirror" }],
		["proje-assembly", { screen: "project", projectId: "asm8086.proje.otopark", editor: "codemirror" }],
	],
	[
		["cpp-laboratuvari", { screen: "cpplab", editor: "codemirror" }],
		["gorsel-sql", { screen: "sqllab" }],
		["editor", { screen: "editor", editor: "codemirror" }],
		["ayarlar", { screen: "start" }, ac("[aria-label^='Ayarlar']")],
		["ayarlar-tanilama", { screen: "start" }, async (t) => { await t.tikla(t.q("[aria-label^='Ayarlar']")); await t.tikla(t.metin("Yardım ve tanılama")); }],
		["yardim", { screen: "start" }, ac("[aria-label^='Yardım']")],
	],
	// 0.9.5 ekranları: yeni laboratuvarlar, HTML ve CSS eğitimi, meslek görevi ve ders yardımcısı.
	[
		["laboratuvar-js", { screen: "jslab" }, async (t) => { await t.tikla(t.metin("Çalıştır")); await t.bekle(`/Program/.test(document.querySelector(".pb-js-durum[role=status]")?.innerText ?? "")`); }],
		["laboratuvar-web", { screen: "weblab" }, (t) => t.bekle(t.q(".pb-web .pb-onizleme iframe"))],
		["laboratuvar-web-denetim", { screen: "weblab" }, (t) => t.tikla(`[...document.querySelectorAll(".pb-web-sag > .pb-js-sekme button")].find((b) => b.innerText.trim().startsWith("Denetim"))`)],
		["sql-ortam", { screen: "sqllab" }, async (t) => { if (!(await t.d(`!!document.querySelector(".pb-so-editor")`))) await t.tikla(t.metin("Kendi sorgunu yaz")); await t.bekle(t.q(".pb-so-editor .cm-content")); }],
		["merkez-web", merkez("web", "genel")],
		["projeler-web", merkez("web", "projeler")],
		["ders-web", ders("web.w05-flexbox")],
		["laboratuvar-git", { screen: "gitlab" }],
		["merkez-git", merkez("git", "genel")],
		["merkez-python", merkez("python", "genel")],
		["ders-python", { screen: "lessons", lesson: "python.p03-sozlukler" }, async (t) => { await t.tikla(t.metin("Adım adım izle")); await t.tikla(t.metin("Sonraki adım")); await t.bekle(t.q(".pb-py-cerceve")); }],
		["seviye-git", merkez("git", "genel"), async (t) => { await t.tikla(t.metin("Seviyeni bul")); await t.bekle(t.q(".pb-seviye-soru")); }],
		["ders-js-etkilesim", ders("javascript.j09-olay-dongusu"), (t) => t.bekle(t.q(".pb-et"))],
	],
];
/** Pencere boyutları: 100, 150 ölçekli Full HD ve arayüz %150 iken kalan alan. */
const BOYUT = process.argv.some((a) => a.startsWith("--cozunurluk"))
	? [
		[1366, 768, "-1366x768"], [1440, 900, "-1440x900"], [1536, 864, "-1920x1080-yuzde125", 1.25],
		[1920, 1200, "-1920x1200"], [2560, 1440, "-2560x1440"], [2560, 1600, "-2560x1600"],
		[1707, 1067, "-2560x1600-yuzde150", 1.5], [3440, 1440, "-3440x1440"], [3840, 2160, "-3840x2160"],
		[1024, 640, "-en-kucuk"], [1097, 617, "-1920x1080-yuzde175", 1.75],
		[960, 540, "-1920x1080-yuzde200", 2], [1600, 900, "-1600x900"],
	].filter((_, i) => { if (process.argv.includes("--cozunurluk=3")) return i === 12; const y = process.argv.find((a) => a.startsWith("--cozunurluk="))?.slice(-1); return !y || (i < 6) === (y === "1"); })
	: [[1920, 1080, ""], [1280, 720, "-1280"], [1138, 711, "-buyuk-yazi"]];
/** Çözünürlük taramasında yalnız öncelikli boyutların görüntüsü saklanır. */
const goruntule = (ek) => !process.argv.some((a) => a.startsWith("--cozunurluk")) || /2560x1600$|3440|en-kucuk/.test(ek);
let toplam = 0;
const satir = [];
async function grup(liste) {
	const t = await taklitAc({ gorunum: { screen: "start" }, sqlAdres: sql.adres, w: 1920, h: 1080 });
	try {
		for (const [ad, gorunum, hazirla] of liste) {
			for (const [w, h, ek, olcek = 1] of BOYUT) {
				await t.boyut(w, h, olcek);
				// Önceki belgenin h1'i yeni sayfanın hazır olduğu anlamına gelmez.
				await t.d("window.__pbEskiBelge = true");
				await t.git(gorunum);
				const hazir = `!window.__pbEskiBelge && document.readyState === "complete" && document.querySelector("main") && document.querySelector("h1") && !document.querySelector(".pb-iskelet")`;
				try {
					await t.bekle(hazir);
				} catch (e) {
					// Yalnız geliştirme sunucusundan betik gelmediyse sayfa bir kez yeniden açılır ve kayda yazılır.
					// Gerçek uygulamada betikler EXE'nin içindedir; orada bu durum gizli EXE testleriyle sınanır.
					if (!/Failed to fetch dynamically imported module|betik yüklenemedi/.test(e.message)) throw e;
					satir.push(`YİNELENDİ  ${ad}${ek} · ${e.message.split(" · ").at(-1)}`);
					t.hatalar.length = 0;
					await t.git(gorunum);
					await t.bekle(hazir);
				}
				await new Promise((r) => setTimeout(r, 500));
				if (hazirla) await hazirla(t);
				await new Promise((r) => setTimeout(r, 200));
				// Sabit içeriğin karşıtlığı ölçülür. Geçişin kendisini gecisler.mjs sınar.
				await t.bekle(`${hazir} && !document.getAnimations().some(a =>
					(a.pending || a.playState === "running") && Number.isFinite(a.effect?.getComputedTiming().endTime))`);
				const s = await t.d(`(${denetim})()`);
				if (goruntule(ek)) await t.cek(join(ekran, `erisim-${ad}${ek}.png`));
				const n = Object.values(s).flat().length;
				toplam += n;
				satir.push(`${n ? "KALDI" : "GEÇTİ"}  ${ad}${ek}${n ? ` ${Object.entries(s).filter(([, l]) => l.length).map(([k, l]) => `${k}:${l.length}`).join(" ")}` : ""}`);
				if (n && ayrinti) for (const [k, l] of Object.entries(s)) for (const x of [...new Set(l)].slice(0, 8)) satir.push(`    ${k}: ${x}`);
			}
		}
	} finally {
		await t.kapat();
	}
}
// Her grup ayrı sunucu ve ayrı Edge açar. Hepsi birden açılınca bilgisayar boğuluyor ve sağlam ekranlar
// yanıt vermiyor gibi görünüyordu; bu yüzden aynı anda en çok iki grup çalışır.
const sira = [...GRUPLAR], son = [];
await Promise.all([0, 1].map(async () => { while (sira.length) son.push(...(await Promise.allSettled([grup(sira.shift())]))); }));
console.log(satir.join("\n"));
for (const r of son) if (r.status === "rejected") { toplam++; console.log("HATA", r.reason.message); }
console.log(toplam ? `${toplam} bulgu` : "Bütün ekranlar otomatik ölçütleri karşılıyor.");
sql.kapat();
process.exit(toplam ? 1 : 0);
