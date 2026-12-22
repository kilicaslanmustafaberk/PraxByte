// Eğitim kapaklarını uygulama için durağan SVG dosyaları olarak yazar (0.9.0).
// Çizimler prototiple aynıdır (kaynak/gorseller.js). Kullanım: node research/egitim-merkezi/kapak-uret.mjs
// "meet" sayesinde çizim hiçbir en-boy oranında kesilmez; boş kalan yeri zemin doldurur.
import { readFileSync, writeFileSync } from "node:fs";

const kaynak = readFileSync(new URL("kaynak/gorseller.js", import.meta.url), "utf8");
const { kapak, CIZIM } = new Function(`${kaynak}; return { kapak, CIZIM };`)();
const AD = { asm8086: "8086 işlemcisi", cpp: "C++ kodu gösteren ekran", tsql: "Veritabanı ve tablolar" };
for (const id of Object.keys(CIZIM)) {
	const svg = kapak(id)
		.replace(/<svg class="[^"]*"/, '<svg xmlns="http://www.w3.org/2000/svg"')
		.replace("<defs>", `<title>${AD[id]}</title><defs>`)
		.replace("xMidYMid slice", "xMidYMid meet")
		.replace(' aria-hidden="true" focusable="false"', "");
	writeFileSync(new URL(`../../apps/desktop/src/lessons/kapaklar/${id}.svg`, import.meta.url), `${svg}\n`);
	console.log(`${id}.svg ${(svg.length / 1024).toFixed(1)} KiB`);
}
