// Prototiplerin ekran görüntüleri ve ölçümleri (görünmez Edge).
// Kullanım: node research/0.9.6-tasarim/arac/cek.mjs <çıktı-klasörü> [tasarımlar: a,b,c] [1920x1080,2560x1600] [koyu,acik] [ekranlar]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { ac, bekle } from "../../0.9.1-tasarim/arac/tarayici.mjs";

const [k, d = "a,b,c", b = "1920x1080,2560x1600", tm = "koyu,acik", ek = "ana,egitim,ders,cpp,web,ogretmen,harita"] = process.argv.slice(2);
mkdirSync(k, { recursive: true });
const OLC = `(() => {
	const lum = (c) => { const p = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]; };
	const t = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
	const rgba = (s) => { t.clearRect(0, 0, 1, 1); t.fillStyle = s; t.fillRect(0, 0, 1, 1); return [...t.getImageData(0, 0, 1, 1).data]; };
	const zemin = (e) => { const l = []; for (let x = e; x; x = x.parentElement) { const c = rgba(getComputedStyle(x).backgroundColor); if (c[3]) l.push(c); if (c[3] === 255) break; } let s = [255, 255, 255]; for (const c of l.reverse()) s = s.map((v, i) => v + (c[i] - v) * c[3] / 255); return s; };
	const kotu = new Set();
	for (const e of document.querySelectorAll("body *")) {
		if (e.closest("svg, :disabled") || !e.offsetWidth || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
		if (e.closest(".agac") && getComputedStyle(e).visibility === "hidden") continue;
		const s = getComputedStyle(e), y = lum(rgba(s.color)), z = lum(zemin(e)), o = (Math.max(y, z) + 0.05) / (Math.min(y, z) + 0.05), boy = parseFloat(s.fontSize);
		if (o < (boy >= 24 ? 3 : 4.5)) kotu.add(e.textContent.trim().slice(0, 25) + " " + o.toFixed(1));
		if (boy < 13) kotu.add(e.textContent.trim().slice(0, 25) + " " + boy + "px");
	}
	return { tasma: document.documentElement.scrollWidth - innerWidth, kotu: [...kotu] };
})()`;
await Promise.all(d.split(",").map(async (x) => {
	const t = await ac(join(import.meta.dirname, "..", `${x}.html`));
	for (const boy of b.split(",")) for (const tema of tm.split(",")) {
		await t.boyut(...boy.split("x").map(Number));
		await t.js(`document.documentElement.dataset.tema = ${JSON.stringify(tema)}`);
		for (const e of ek.split(",")) {
			await t.js(`location.hash = ${JSON.stringify(e)}`);
			await bekle(250);
			const m = await t.js(OLC);
			if (m.tasma > 0 || m.kotu.length) console.log(x, boy, tema, e, JSON.stringify(m));
			await t.cek(join(k, `${x}-${e}-${tema}-${boy}.png`));
		}
	}
	if (t.hatalar.length) console.log(x, "HATA", t.hatalar.slice(0, 3));
	await t.kapat();
}));
console.log("bitti");
process.exit();
