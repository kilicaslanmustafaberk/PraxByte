// JavaScript kapağı (0.9.5). 0.9.1'deki yol izleyiciye 3 numaralı sahne eklendi.
// Kullanım: node kapak-uret.mjs [örnek sayısı] [genişlik] [yükseklik]
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ac } from "../0.9.1-tasarim/arac/tarayici.mjs";
const [n = 40, w = 800, h = 450] = process.argv.slice(2).map(Number);
const t = await ac(join(import.meta.dirname, "isin.html"));
try {
	const t0 = Date.now();
	const [u, gpu, e] = await t.js(`ciz(3,${w},${h},${n})`);
	writeFileSync(join(import.meta.dirname, "javascript.png"), Buffer.from(u.split(",")[1], "base64"));
	console.log(gpu, e, Date.now() - t0, "ms");
} finally {
	await t.kapat();
}
