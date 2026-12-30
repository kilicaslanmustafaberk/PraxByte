/**
 * Yerel kayıtlar bozulmuşken bütün ana ekranlar açılmalıdır (0.9.5): yarım yazılmış, türü değişmiş ya da boş kayıt
 * öğrenciyi boş veya çökmüş bir sayfayla karşılamaz.
 * Kullanım: node tools/acceptance/bozuk-kayit.mjs
 */
import assert from "node:assert/strict";
import { taklitAc } from "./cpp-taklit.mjs";

const egitim = (e, sekme) => ({ screen: "lessons", egitim: e, sekme });
const EKRANLAR = {
	ana: { screen: "start" },
	harita: egitim("javascript", "harita"),
	uygulamalar: egitim("asm8086", "uygulamalar"),
	tekrar: egitim("cpp", "tekrar"),
	projeler: egitim("web", "projeler"),
	ders: { screen: "lessons", lesson: "javascript.j03-for" },
	sinav: { screen: "lessons", egitim: "javascript", bolum: "sinav" },
	js: { screen: "jslab" },
	web: { screen: "weblab" },
	git: { screen: "gitlab" },
	sql: { screen: "sqllab" },
	cpp: { screen: "cpplab", editor: "codemirror" },
	asm: { screen: "lab", editor: "codemirror" },
	python: { screen: "pylab" },
	c: { screen: "clab" },
	devre: { screen: "devrelab" },
	metro: { screen: "harita" },
	editor: { screen: "editor", editor: "codemirror" },
};
const DILLER = ["cpp", "asm8086", "tsql", "javascript", "web", "git", "python", "c", "elektronik"];
const ANAHTARLAR = [
	...DILLER.flatMap((d) => [`soru-kayit-p1/${d}`, `hata-sayac-p1/${d}`]),
	"sql-kayit-p1", "hedef-p1", "cpp-girdi-p1", "cpp-son-p1", "cpp-guide-p1", "lab-guide-p1", "lesson-p1", "kayit-geri-p1", "kayit-esitleme-p1",
	"js-kayit-p1", "js-kayit-p1/abc", "web-kayit-p1", "web-kayit-p1/abc", "py-kayit-p1", "py-kayit-p1/abc", "c-kayit-p1", "c-kayit-p1/abc", "devre-kayit-p1", "devre-kayit-p1/abc", "uygulama-kayit-p1/python.uygulama.kumbara", "uygulama-kayit-p1/javascript.uygulama.dolap-numarasi", "meslek-kayit-p1", "yardimci-kayit-p1", "kelime-kayit-p1",
];
const BOZUKLAR = ["{", "null", "5", '[null,5,"x"]', '{"a":1}'];

const t = await taklitAc({ gorunum: EKRANLAR.ana, w: 1366, h: 768 });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
/** Ekranı baştan yükler; sayfadaki metnin uzunluğunu döndürür. */
async function ac(gorunum, kayit, enAz = 300) {
	await t.d(`(() => {
		window.__eski = true;
		const k = ${JSON.stringify(kayit)};
		if (k !== null) for (const a of ${JSON.stringify(ANAHTARLAR)}) localStorage.setItem(a, k);
		sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(gorunum))});
		location.reload();
	})()`).catch(() => {});
	// Yükleniyor iskeleti de metin taşır; uzunluk art arda üç kez aynıysa ekran oturmuştur. Geç gelen içerikten
	// önceki kısa metin de sabit kalabildiği için, beklenen uzunluk (enAz) görülene ya da süre dolana kadar beklenir.
	let onceki = -1, ayni = 0;
	for (let i = 0; i < 80; i++) {
		await bekle(150);
		const n = await t.d(`window.__eski || document.readyState !== "complete" || document.querySelector(".pb-iskelet") ? -1 : document.body.innerText.trim().length`).catch(() => -1);
		ayni = n === onceki ? ayni + 1 : 0;
		if (n > enAz && ayni === 3) return n;
		onceki = n;
	}
	return onceki;
}
try {
	const saglam = {};
	for (const [ad, g] of Object.entries(EKRANLAR)) saglam[ad] = await ac(g, null);
	const kalan = [];
	for (const b of BOZUKLAR)
		for (const [ad, g] of Object.entries(EKRANLAR)) {
			const n = await ac(g, b, Math.max(300, saglam[ad] * 0.4));
			if (n < saglam[ad] * 0.4) kalan.push(`${ad} ${b}: ${n} karakter, sağlamken ${saglam[ad]}`);
		}
	assert.deepEqual(kalan, []);
	console.log(`bozuk kayıt: ${Object.keys(EKRANLAR).length} ekran, ${BOZUKLAR.length} bozuk değer; hepsi açıldı`);
} finally {
	await t.kapat();
}
