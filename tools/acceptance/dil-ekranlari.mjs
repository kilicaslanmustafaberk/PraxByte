// İngilizce arayüz taraması (taklit arka uç, 0.9.5). Geliştirme ortamında dili İngilizceye alır, bütün
// ekranları dolaşır ve şunları denetler: çizim hatası yok, sayfa taşmıyor, arayüzde Türkçe metin kalmamış.
// Türkçe harf taşımayan metinleri ("Kaydet") de bulmak için aynı ekran önce Türkçe açılır; iki dilde aynı kalan
// metinler AYNI_KALIR listesinde değilse çevrilmemiş sayılır.
// Ders, soru, proje ve uygulama içeriği henüz Türkçedir; bu kaplar ICERIK listesinde ayrılır ve sayısı yazılır.
// Kullanım: node tools/acceptance/dil-ekranlari.mjs <ekran-klasörü> [--hepsi] [--yalniz=önek]  (--hepsi: içerik metinlerini de listeler)
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
const hepsi = process.argv.includes("--hepsi");
mkdirSync(ekran, { recursive: true });

/** Öğretim içeriği ya da kullanıcı verisi taşıyan kaplar. */
const ICERIK = [
	".cm-editor", "pre", "code", "[data-icerik]",
];
/** Öğretim içeriğinin ekranı kapladığı görünümler: kalan Türkçe sayılır, arayüz eksiği sayılmaz. */
const ICERIK_EKRANI = /^(?:merkez-uygulamalar|sozluk|karsilastirma|ders-|proje-|lab-sql|lab-assembly|lab-cpp|editor)/;
const bolum = (b, egitim) => ({ screen: "lessons", bolum: b, egitim });
const merkez = (egitim, sekme) => ({ screen: "lessons", egitim, sekme });
const ayar = (n) => async (t) => {
	await t.tikla(t.q("[aria-label^='Settings'], [aria-label^='Ayarlar']"));
	await t.tikla(`document.querySelectorAll(".pb-settings-tabs [role=tab]")[${n}]`);
};
const yalniz = process.argv.find((x) => x.startsWith("--yalniz="))?.slice(9);
const GRUPLAR = [
	[
		["ana-sayfa", { screen: "start" }],
		["laboratuvarlar", { screen: "labs" }],
		["egitimler", { screen: "lessons" }],
		...["genel", "dersler", "harita", "projeler", "tekrar", "uygulamalar"].map((s) => [`merkez-${s}`, merkez("cpp", s)]),
		["yanlislar", bolum("yanlislar")],
		["ilerleme", bolum("ilerleme")],
		["sozluk", bolum("sozluk")],
		["karsilastirma", bolum("karsilastirma")],
		["notlar", { screen: "notes" }],
		["pratik", bolum("pratik")],
		["editor", { screen: "editor", editor: "codemirror" }],
	],
	[
		["sorular", bolum("sorular", "cpp")],
		["sinav", bolum("sinav", "asm8086")],
		["hata-rehberi", bolum("hatalar", "asm8086")],
		["sayilar", bolum("sayilar", "asm8086")],
		["adresler", bolum("adresler", "asm8086")],
		["algoritmalar", bolum("algoritmalar", "cpp")],
		["ders-cpp", { screen: "lessons", lesson: "cpp.c02-degiskenler" }],
		["ders-sql", { screen: "lessons", lesson: "tsql.t02-where" }],
		// Bu iki eğitimde alıştırmalar da çevrilidir; kalan Türkçe burada eksik sayılır.
		["tamders-js", { screen: "lessons", lesson: "javascript.j01-let-const-var" }],
		["tamders-web", { screen: "lessons", lesson: "web.w00-basliklar-ve-metin" }],
		["proje-cpp", { screen: "project", projectId: "cpp.proje.market-fisi", editor: "codemirror" }],
		["proje-sql", { screen: "project", projectId: "tsql.proje.ogrenci-raporlari", editor: "codemirror" }],
		["proje-asm", { screen: "project", projectId: "asm8086.proje.otopark", editor: "codemirror" }],
	],
	[
		["lab-assembly", { screen: "lab", editor: "codemirror" }],
		["lab-cpp", { screen: "cpplab", editor: "codemirror" }],
		["lab-sql", { screen: "sqllab" }],
		["lab-js", { screen: "jslab" }],
		["yardim", { screen: "start" }, (t) => t.tikla(t.q("[aria-label^='Help'], [aria-label^='Yardım']"))],
		...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [`ayar-${n}`, { screen: "start" }, ayar(n)]),
	],
].map((g) => g.filter(([ad]) => !yalniz || ad.startsWith(yalniz))).filter((g) => g.length);

/** İki dilde aynı yazılan adlar, kısaltmalar ve komutlar. */
const AYNI_KALIR = /^(?:[^A-Za-z]*|[A-Z0-9 .:,;()+/*=<>_-]+|.*\b(?:Assembly|C\+\+|SQL|JavaScript|Python|Git|GitHub|PraxByte|SQLite|CodeMirror|Monaco)\b.*|.{1,2}|(?:Ctrl|Esc|Shift|F\d+ \/ Shift).*|[0-9a-f:]+h?(?:[0-9a-f:]+h)?|[a-z][\w-]*|MDN: .*|https?:.*|[A-Z][a-z]+(?:_[\w.()-]+)+|(?:const|let|var) .*;?|puan == 0;|MySQL|Flexbox|Grid|Promise|LocalStorage|Segment|Normal|English \(test\)|Dil \/ Language|Courier New|Consolas|Cascadia Mono)$/;
/** Ekrandaki bütün arayüz metinleri; iki dilin karşılaştırması için. */
function metinler(icerik) {
	const l = new Map();
	const ekle = (e, x) => {
		x = x.replace(/\s+/g, " ").trim();
		if (x && !e.closest(icerik) && !e.closest(".pb-oniz,.pb-profile-button-name")) l.set(x, e.closest("[class]")?.getAttribute("class")?.split(" ")[0] ?? "");
	};
	const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	while (w.nextNode()) if (!w.currentNode.parentElement.closest("script,style")) ekle(w.currentNode.parentElement, w.currentNode.data);
	for (const e of document.querySelectorAll("[aria-label],[placeholder],[title]"))
		for (const a of ["aria-label", "placeholder", "title"]) if (e.hasAttribute(a)) ekle(e, e.getAttribute(a));
	return [...l];
}
function tara(icerik) {
	const TR = /[çğıöşüÇĞİÖŞÜ]|(?<![\w-])(ve|bir|ile|yok|ders|satır|kod|dosya|soru|sonra|adım|seviye|Temel|Orta|Devam|Yeni|Kaydet|Ekran)(?![\w-])/;
	const arayuz = new Map(), ders = new Map();
	const ekle = (e, x) => {
		x = x.replace(/\s+/g, " ").trim();
		// Taklit profilin adı ile örnek tablodaki kişi ve bölüm adları veridir.
		if (!x || !TR.test(x.replace(/Taklit Öğrenci/g, "")) || e.closest(".pb-oniz")) return;
		const k = e.closest(icerik) ? ders : arayuz;
		const p = e.closest("[class]");
		if (!k.has(x)) k.set(x, typeof p?.className === "string" ? p.className.split(" ")[0] : "");
	};
	const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	while (w.nextNode()) if (!w.currentNode.parentElement.closest("script,style")) ekle(w.currentNode.parentElement, w.currentNode.data);
	for (const e of document.querySelectorAll("[aria-label],[placeholder],[title]"))
		for (const a of ["aria-label", "placeholder", "title"]) if (e.hasAttribute(a)) ekle(e, e.getAttribute(a));
	return { arayuz: [...arayuz], ders: [...ders], tasma: document.documentElement.scrollWidth > innerWidth + 1 };
}

let kalan = 0, icerikte = 0, bakilan = 0;
const satir = [];
async function grup(liste) {
	const trMetin = new Map();
	const tr = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768 });
	try {
		for (const [ad, gorunum, hazirla] of liste) {
			await tr.d("window.__pbEskiBelge = true");
			await tr.git(gorunum);
			await tr.bekle(`!window.__pbEskiBelge && document.querySelector("main") && !document.querySelector(".pb-iskelet")`);
			await new Promise((r) => setTimeout(r, 500));
			if (hazirla) await hazirla(tr, "tr");
			trMetin.set(ad, new Set((await tr.d(`(${metinler})(${JSON.stringify(ICERIK.join(","))})`)).map(([x]) => x)));
		}
	} finally {
		await tr.kapat();
	}
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768 });
	try {
		await t.d(`localStorage.setItem("praxbyte.dil", "en")`);
		for (const [ad, gorunum, hazirla] of liste) {
			await t.d("window.__pbEskiBelge = true");
			await t.git(gorunum);
			await t.bekle(`!window.__pbEskiBelge && document.querySelector("main") && !document.querySelector(".pb-iskelet")`);
			await new Promise((r) => setTimeout(r, 700));
			if (hazirla) await hazirla(t);
			const s = await t.d(`(${tara})(${JSON.stringify(ICERIK.join(","))})`);
			await t.cek(join(ekran, `dil-${ad}.png`));
			bakilan++;
			const zaten = new Set([...s.arayuz, ...s.ders].map(([x]) => x));
			for (const [x, c] of await t.d(`(${metinler})(${JSON.stringify(ICERIK.join(","))})`))
				if (trMetin.get(ad).has(x) && !zaten.has(x) && !AYNI_KALIR.test(x)) s.arayuz.push([x, `${c} =`]);
			// Tırnak içindeki veri (örneğin yazılması istenen “Koşu” başlığı) çevrilmez.
			s.arayuz = s.arayuz.filter(([x]) => /[çğışÇĞİŞ]/.test(x.replace(/“[^”]*”|“[^”]*$/g, "")) || !x.includes("“"));
			if (ICERIK_EKRANI.test(ad)) s.ders.push(...s.arayuz.splice(0));
			kalan += s.arayuz.length + (s.tasma ? 1 : 0);
			icerikte += s.ders.length;
			satir.push(`${s.arayuz.length || s.tasma ? "KALDI" : "GEÇTİ"}  ${ad}: arayüzde ${s.arayuz.length}, içerikte ${s.ders.length} Türkçe metin${s.tasma ? ", TAŞMA" : ""}`);
			for (const [x, c] of hepsi ? [...s.arayuz, ...s.ders] : s.arayuz) satir.push(`    [${c}] ${x.slice(0, 90)}`);
		}
		assert.deepEqual(t.hatalar, []);
	} finally {
		await t.kapat();
	}
}
const son = await Promise.allSettled(GRUPLAR.map(grup));
console.log(satir.join("\n"));
for (const r of son) if (r.status === "rejected") { kalan++; console.log("HATA", r.reason.message); }
console.log(`${bakilan} ekran · arayüzde kalan Türkçe metin ${kalan} · henüz çevrilmemiş içerik ${icerikte}`);
process.exit(kalan ? 1 : 0);
