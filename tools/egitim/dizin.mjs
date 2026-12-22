// Eğitim dizinini derslerden üretir (0.8.7). Çalıştırma: node tools/egitim/dizin.mjs
// `--denetle` yalnız karşılaştırır. Ders, soru sürümü ya da terim değişince yeniden çalıştırılır;
// kalite aracı (kalite.mjs) eski kalan dizini hata sayar.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DERSLER = join(ROOT, "apps/desktop/src/lessons");
export const DIZIN_YOLU = join(DERSLER, "dizin.json");

/** Aynı kavramın yazım farklarını birleştirir: `stack pointer, sp` ve `stack pointer (sp)`. */
export const terimAnahtari = (dil, en) =>
	`${dil}|${en
		.replace(/\s*\([^)]*\)\s*$/, "")
		.replace(/,.*$/, "")
		.trim()
		.toLowerCase()}`;

/** `icerikler`: katalog sırasıyla [katalog girdisi, ders içeriği] çiftleri. */
export function dizinKur(icerikler) {
	const dersler = {};
	const terimler = new Map();
	for (const [m, c] of icerikler) {
		dersler[m.id] = {
			basliklar: [...c.intro, ...c.details].map((s) => s.heading),
			sorular: c.exercises.map((g) => {
				const ornek = g.families.map((_, i) => g.make(i));
				return {
					id: g.id,
					surum: g.version,
					zorluk: ornek[0].level,
					baslik: ornek[0].title,
					turler: ornek.map((e) => e.kind),
				};
			}),
		};
		for (const t of c.terms) {
			const anahtar = terimAnahtari(m.course.id, t.en);
			const eski = terimler.get(anahtar);
			if (!eski)
				terimler.set(anahtar, {
					anahtar,
					dil: m.course.id,
					en: t.en,
					tr: t.tr,
					anlam: t.meaning,
					dersler: [m.id],
				});
			else if (!eski.dersler.includes(m.id)) eski.dersler.push(m.id);
		}
	}
	return { dersler, terimler: [...terimler.values()] };
}

/** Her ders ve terim ayrı satırda; değişiklik farkı okunur kalır. */
export const dizinMetni = (d) =>
	`{"dersler":{\n${Object.entries(d.dersler)
		.map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`)
		.join(",\n")}\n},"terimler":[\n${d.terimler.map((t) => JSON.stringify(t)).join(",\n")}\n]}\n`;

export async function dizinUret() {
	const { CATALOG } = await import(pathToFileURL(join(DERSLER, "catalog.ts")).href);
	const icerikler = [];
	for (const m of CATALOG) icerikler.push([m, await m.load()]);
	return dizinKur(icerikler);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const d = await dizinUret();
	const metin = dizinMetni(d);
	const ozet = `${Object.keys(d.dersler).length} ders, ${d.terimler.length} terim, ${metin.length} karakter`;
	if (process.argv.includes("--denetle")) {
		const ayni = readFileSync(DIZIN_YOLU, "utf8").replace(/\r\n/g, "\n") === metin;
		console.log(ayni ? `Dizin güncel: ${ozet}` : "Dizin eski: node tools/egitim/dizin.mjs çalıştır.");
		process.exitCode = ayni ? 0 : 1;
	} else {
		writeFileSync(DIZIN_YOLU, metin);
		console.log(`Dizin yazıldı: ${ozet}`);
	}
}
