// Python ve C bellek görsellerinin adımlarını gerçek çalışmadan üretir ve denetler (0.9.8).
// Kullanım: node tools/egitim/bellek-uret.mjs            → izler.json güncel mi, çıktılar tutuyor mu?
//           node tools/egitim/bellek-uret.mjs --yaz      → dosyayı yeniden üretir
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { cGoruntuleri, izliKod } from "./bellek-c-izi.mjs";
import { cCalistir } from "./c-arac.mjs";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "../../apps/desktop/src");
const al = (yol) => import(pathToFileURL(join(SRC, yol)).href);
const { BELLEK_GORSELLERI } = await al("bellek/konular.ts");
const { pyGoruntu } = await al("bellek/pyGoruntu.ts");
const { CATALOG } = await al("lessons/catalog.ts");
const pyodide = createRequire(join(SRC, "x.js")).resolve("pyodide");
const { loadPyodide } = await import(pathToFileURL(join(dirname(pyodide), "pyodide.mjs")).href);
const py = await loadPyodide({ env: { HOME: "/home/ogrenci", PYTHONDONTWRITEBYTECODE: "1", PYTHONHASHSEED: "0" }, jsglobals: { Object, setTimeout, clearTimeout } });
const alan = py.globals.get("dict")();
py.runPython(readFileSync(join(SRC, "pylab/konuk.py"), "utf8"), { globals: alan });
const kos = (kod) => {
	let yazi = "";
	const r = JSON.parse(alan.get("calistir")(JSON.stringify({ kod, ad: "main.py", girdi: [], moduller: {}, dosyalar: {}, izle: true }), (tur, s) => { if (tur !== "hata") yazi += s; }, () => null, () => null));
	return { ...r, yazi };
};
const hatalar = [];
const izler = {};
const cler = BELLEK_GORSELLERI.filter((g) => g.dil === "c");
const { sonuclar } = await cCalistir(cler.flatMap((g) => [{ kod: `${g.kod}\n` }, { kod: izliKod(g.kod) }]));
cler.forEach((g, i) => {
	const [yalin, izli] = [sonuclar[i * 2], sonuclar[i * 2 + 1]];
	if (!yalin.derlendi || !izli.derlendi) return hatalar.push(`${g.id}: derlenmedi\n${yalin.ham}${izli.ham}`);
	if (yalin.tanilar.length) hatalar.push(`${g.id}: ${JSON.stringify(yalin.tanilar)}`);
	const { adimlar, cikti } = cGoruntuleri(g.kod, izli.cikti);
	if (cikti !== yalin.cikti) hatalar.push(`${g.id}: izli çıktı farklı: ${JSON.stringify([yalin.cikti, cikti])}`);
	izler[g.id] = [...adimlar, { s: null, c: [], k: [], o: cikti }];
});
for (const g of BELLEK_GORSELLERI.filter((x) => x.dil === "python")) {
	const r = kos(g.kod);
	if (r.hata) hatalar.push(`${g.id}: ${r.hata.ad}: ${r.hata.ileti}`);
	izler[g.id] = r.adimlar.map((a) => pyGoruntu(a, r.yazi));
}
const dersler = new Set(CATALOG.map((m) => m.id));
for (const g of BELLEK_GORSELLERI) {
	const satirlar = g.kod.split("\n");
	const gecen = new Set((izler[g.id] ?? []).map((a) => a.s).filter(Boolean));
	if (!dersler.has(g.ders)) hatalar.push(`${g.id}: ders yok: ${g.ders}`);
	for (const s of gecen) if (!g.notlar[s]) hatalar.push(`${g.id}: ${s}. satırın açıklaması yok: ${satirlar[s - 1]}`);
	for (const s of Object.keys(g.notlar)) if (!satirlar[s - 1]?.trim()) hatalar.push(`${g.id}: ${s}. satır boş`);
	if (process.argv.includes("--goster")) console.log(`${g.id}: ${izler[g.id]?.length} adım · ${JSON.stringify(izler[g.id]?.at(-1)?.o)}`);
}
const yol = join(SRC, "bellek/izler.json");
const metin = `${JSON.stringify(izler)}\n`;
if (process.argv.includes("--yaz")) writeFileSync(yol, metin);
else if (readFileSync(yol, "utf8").replaceAll("\r\n", "\n") !== metin) hatalar.push("izler.json güncel değil: --yaz ile yeniden üret");
for (const h of hatalar) console.error(`HATA ${h}`);
console.log(`${BELLEK_GORSELLERI.length} görsel, ${Object.values(izler).flat().length} adım, ${hatalar.length} hata, ${Math.round(metin.length / 1024)} KB`);
process.exit(hatalar.length ? 1 : 0);
