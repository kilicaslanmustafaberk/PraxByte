// Görsel denetim (0136; taklit arka uç, görünmez Edge). Her ekranda odaklanabilen öğelerin odak çerçevesi, kaydırma kabı
// tarafından kırpılıyor mu; metin taşıyor ya da kesiliyor mu; kesirli dönüşüm kalmış mı bakar.
// Kullanım: node tools/acceptance/gorsel-denetim.mjs <ekran-klasörü> [--en] [--yalniz=önek]
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const yalniz = process.argv.find((x) => x.startsWith("--yalniz="))?.slice(9);
const ders = (o) => ({ screen: "lessons", ...o });
const ayar = (b) => async (t) => { await t.tikla(t.q("[aria-label^='Settings'], [aria-label^='Ayarlar']")); await t.tikla(`document.getElementById("pb-set-tab-${b}")`); };
const yardim = (t) => t.tikla(t.q("[aria-label^='Help'], [aria-label^='Yardım']"));
const GRUPLAR = [
	[["ana-sayfa", { screen: "start" }], ["laboratuvarlar", { screen: "labs" }], ["egitimler", ders({})], ["harita", ders({ egitim: "cpp", sekme: "harita" })], ["merkez", ders({ egitim: "cpp", sekme: "dersler" })], ["sozluk", ders({ bolum: "sozluk" })], ["sorular", ders({ bolum: "sorular", egitim: "cpp" })], ["notlar", { screen: "notes" }], ["yardim", { screen: "start" }, yardim]],
	[["editor", { screen: "editor", editor: "codemirror" }], ["ders", ders({ lesson: "cpp.c02-degiskenler" })], ["ilerleme", ders({ bolum: "ilerleme" })], ...["editor", "behavior", "yapayzeka", "bilesenler", "access", "performans", "backup"].map((b) => [`ayar-${b}`, { screen: "start" }, ayar(b)])],
	[["lab-assembly", { screen: "lab", editor: "codemirror" }], ["lab-cpp", { screen: "cpplab", editor: "codemirror" }], ["lab-c", { screen: "clab" }], ["lab-python", { screen: "pylab" }], ["lab-sql", { screen: "sqllab" }], ["lab-js", { screen: "jslab" }], ["lab-web", { screen: "weblab" }], ["lab-git", { screen: "gitlab" }], ["lab-devre", { screen: "devrelab" }], ["lab-donanim", { screen: "donanimlab" }]],
];
/** Sayfada çalışır. Odak çerçevesi gerçek klavye odağıyla çizilir (focusVisible). */
async function denetle() {
	const cikti = [], ad = (e) => `${e.localName}${e.id ? `#${e.id}` : ""}.${String(e.getAttribute("class") ?? "").split(" ")[0]} "${(e.getAttribute("aria-label") ?? e.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 32)}"`;
	const kap = document.querySelector("dialog[open]") ?? document.body;
	const gorunur = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }); };
	for (const e of kap.querySelectorAll("button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex='-1'])")) {
		if (e.disabled || !gorunur(e) || e.closest(".cm-editor, [inert]")) continue;
		e.focus({ focusVisible: true });
		if (document.activeElement !== e) continue;
		const s = getComputedStyle(e), dis = s.outlineStyle === "none" ? 0 : Number.parseFloat(s.outlineWidth) + Number.parseFloat(s.outlineOffset);
		if (dis <= 0) continue;
		const r = e.getBoundingClientRect();
		for (let k = e.parentElement; k && k !== document.documentElement; k = k.parentElement) {
			const ks = getComputedStyle(k);
			if (ks.overflowX === "visible" && ks.overflowY === "visible") { if (ks.position === "fixed" || k.localName === "dialog") break; continue; }
			const kr = k.getBoundingClientRect(), sol = kr.left + k.clientLeft, ust = kr.top + k.clientTop;
			// Kaydırılınca açılabilen kenar sayılmaz.
			const kes = [];
			if (r.left >= sol - 1 && r.left - dis < sol - 0.6 && k.scrollLeft <= 0) kes.push("sol");
			if (r.top >= ust - 1 && r.top - dis < ust - 0.6 && k.scrollTop <= 0) kes.push("üst");
			if (r.right <= sol + k.clientWidth + 1 && r.right + dis > sol + k.clientWidth + 0.6 && k.scrollLeft + k.clientWidth >= k.scrollWidth - 1) kes.push("sağ");
			if (r.bottom <= ust + k.clientHeight + 1 && r.bottom + dis > ust + k.clientHeight + 0.6 && k.scrollTop + k.clientHeight >= k.scrollHeight - 1) kes.push("alt");
			if (kes.length) { cikti.push(`odak kırpık (${kes.join(",")}) ${ad(e)} ← ${k.localName}.${String(k.className).split(" ")[0]}`); break; }
			if (ks.position === "fixed") break;
		}
	}
	document.activeElement?.blur?.();
	for (const e of kap.querySelectorAll("button, label, h1, h2, h3, th, summary, [role=tab]")) {
		if (!gorunur(e) || e.closest("svg, .cm-editor, [aria-hidden=true]")) continue;
		const s = getComputedStyle(e);
		if (e.scrollWidth > e.clientWidth + 1 && s.overflowX !== "visible" && s.textOverflow !== "ellipsis" && e.clientWidth > 1) cikti.push(`metin kesik ${ad(e)}`);
		else if (e.scrollWidth > e.clientWidth + 2 && s.display !== "inline" && e.clientWidth > 1 && e.childElementCount === 0) cikti.push(`metin taşıyor ${ad(e)}`);
	}
	for (const e of kap.querySelectorAll("*")) {
		const m = getComputedStyle(e).transform;
		if (m === "none" || e.closest("svg, canvas, .cm-editor")) continue;
		const x = m.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number);
		if (gorunur(e) && e.textContent.trim() && x.some((n, i) => (x.length === 6 && i > 3 ? Math.abs(n * devicePixelRatio - Math.round(n * devicePixelRatio)) > 0.01 : false))) cikti.push(`kesirli dönüşüm ${ad(e)} ${m}`);
	}
	if (document.documentElement.scrollWidth > innerWidth + 1) cikti.push("sayfa yatay taşıyor");
	return [...new Set(cikti)];
}
let kalan = 0;
const satir = [];
await Promise.all(GRUPLAR.map(async (g) => {
	const l = g.filter(([a]) => !yalniz || a.startsWith(yalniz));
	if (!l.length) return;
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768, izin: true });
	try {
		if (process.argv.includes("--en")) await t.d(`localStorage.setItem("praxbyte.dil", "en")`);
		for (const [a, gorunum, hazirla] of l) {
			await t.d("window.__pbEskiBelge = true");
			await t.git(gorunum);
			await t.bekle(`!window.__pbEskiBelge && document.querySelector("main") && !document.querySelector(".pb-iskelet, .pb-acilis")`);
			await new Promise((r) => setTimeout(r, 600));
			if (hazirla) { await hazirla(t); await new Promise((r) => setTimeout(r, 350)); }
			await t.cek(join(ekran, `${a}.png`));
			const s = await t.d(`(${denetle})()`);
			kalan += s.length;
			satir.push(`${s.length ? "KALDI" : "GEÇTİ"}  ${a}${s.map((x) => `\n    ${x}`).join("")}`);
		}
	} finally { await t.kapat(); }
}));
console.log(satir.sort().join("\n"));
console.log(`Kalan bulgu: ${kalan}`);
process.exit(kalan ? 1 : 0);
