// Eğitim dizinini derslerden üretir (0.8.7). Çalıştırma: node tools/egitim/dizin.mjs
// `--denetle` yalnız karşılaştırır. Ders, soru sürümü ya da terim değişince yeniden çalıştırılır;
// kalite aracı (kalite.mjs) eski kalan dizini hata sayar.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DERSLER = join(ROOT, "apps/desktop/src/lessons");
export const DIZIN_YOLU = join(DERSLER, "dizin.json");
export const HARITA_YOLU = join(DERSLER, "harita.json");
export const SURE_YOLU = join(DERSLER, "sure.json");

/**
 * Ders süresi tahmini (0.9.7), dakika: metin 160 sözcük/dk, kod satırı 4 sn, etkileşimli bölüm 3 dk,
 * alıştırma 2 dk. En az 5 dakikadır. Arayüzde her zaman "yaklaşık" diye yazılır.
 */
export function sureMetni(icerikler) {
	const satirlar = icerikler.map(([m, l]) => {
		let sozcuk = 0;
		let satir = 0;
		const gez = (x, ad) => {
			if (typeof x === "string") {
				if (ad === "code" || ad === "output") satir += x.split("\n").length;
				else sozcuk += x.split(/\s+/).length;
			} else if (Array.isArray(x)) for (const y of x) gez(y, ad);
			else if (x && typeof x === "object")
				for (const [k, y] of Object.entries(x)) gez(y, k);
		};
		gez([l.intro, l.details], "");
		const dk =
			sozcuk / 160 +
			satir / 15 +
			(l.etkilesim ? 3 : 0) +
			2 * (l.exercises?.length ?? 0);
		return `${JSON.stringify(m.id)}:${Math.max(5, Math.round(dk))}`;
	});
	return `{\n${satirlar.join(",\n")}\n}\n`;
}

/**
 * Öğrenme haritasının ön bilgi bağları (0.9.0): ders → önce bilinmesi yararlı dersler. Bağlar
 * müfredattaki `onBilgi` alanından gelir; dersi olmayan konu ve dersin kendisi atlanır.
 */
export function haritaMetni() {
	const konular = [
		"asm8086",
		"cpp",
		"tsql",
		"javascript",
		"web",
		"git",
		"python",
		"c",
		"elektronik",
		"donanim",
	].flatMap((d) => {
		const liste = [];
		const gez = (x) => {
			if (Array.isArray(x)) x.forEach(gez);
			else if (x && typeof x === "object") {
				if (x.uygulamaDersi && x.onBilgi) liste.push(x);
				Object.values(x).forEach(gez);
			}
		};
		gez(
			JSON.parse(
				readFileSync(join(ROOT, "egitim/mufredat", `${d}.json`), "utf8"),
			),
		);
		return liste;
	});
	const ders = new Map(konular.map((k) => [k.id, k.uygulamaDersi]));
	const bag = new Map();
	for (const k of konular)
		for (const o of k.onBilgi) {
			const on = ders.get(o);
			if (!on || on === k.uygulamaDersi) continue;
			bag.set(k.uygulamaDersi, (bag.get(k.uygulamaDersi) ?? new Set()).add(on));
		}
	return `{\n${[...bag].map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify([...v])}`).join(",\n")}\n}\n`;
}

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
		.join(
			",\n",
		)}\n},"terimler":[\n${d.terimler.map((t) => JSON.stringify(t)).join(",\n")}\n]}\n`;

export async function dizinUret() {
	const { CATALOG } = await import(
		pathToFileURL(join(DERSLER, "catalog.ts")).href
	);
	const icerikler = [];
	for (const m of CATALOG) icerikler.push([m, await m.load()]);
	return Object.assign(dizinKur(icerikler), {
		// Biome ile aynı biçim: üretimden sonra dosya elle düzeltilmesin.
		sure: `${JSON.stringify(JSON.parse(sureMetni(icerikler)), null, 2)}\n`,
	});
}

if (
	process.argv[1] &&
	import.meta.url === pathToFileURL(process.argv[1]).href
) {
	const d = await dizinUret();
	const metin = dizinMetni(d);
	const ozet = `${Object.keys(d.dersler).length} ders, ${d.terimler.length} terim, ${metin.length} karakter`;
	if (process.argv.includes("--denetle")) {
		const oku = (yol) => readFileSync(yol, "utf8").replace(/\r\n/g, "\n");
		const ayni =
			oku(DIZIN_YOLU) === metin &&
			oku(HARITA_YOLU) === haritaMetni() &&
			oku(SURE_YOLU) === d.sure;
		console.log(
			ayni
				? `Dizin güncel: ${ozet}`
				: "Dizin eski: node tools/egitim/dizin.mjs çalıştır.",
		);
		process.exitCode = ayni ? 0 : 1;
	} else {
		writeFileSync(DIZIN_YOLU, metin);
		writeFileSync(HARITA_YOLU, haritaMetni());
		writeFileSync(SURE_YOLU, d.sure);
		console.log(`Dizin yazıldı: ${ozet}`);
	}
}
