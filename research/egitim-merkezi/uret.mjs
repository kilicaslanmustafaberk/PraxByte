// Eğitim merkezi tasarım prototipini tek HTML dosyası olarak üretir (0.9.0 hazırlığı, K51 ve K54).
// Ders adları, özetler, modüller ve "for döngüsü" dersi uygulamanın kendi kaynağından okunur;
// profil, veritabanı ve ağ kullanılmaz. İlerleme bilgisi örnektir.
// Kullanım: node research/egitim-merkezi/uret.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import { LESSONS } from "../../apps/desktop/src/lessons/cpp/c05.ts";
import { dersKarsilastirmalari } from "../../apps/desktop/src/lessons/karsilastirmalar.ts";
import { PROJECTS } from "../../apps/desktop/src/projects/catalog.ts";

const burasi = dirname(fileURLToPath(import.meta.url));
const oku = (...p) => readFileSync(join(burasi, ...p), "utf8");
const DERS = "cpp.c05-for-dongusu";

const egitimler = ["asm8086", "cpp", "tsql"].map((id) => {
	const dersler = CATALOG.filter((d) => d.course.id === id);
	const moduller = [];
	for (const d of dersler) {
		let m = moduller.find((x) => x.kod === d.module.code);
		if (!m) moduller.push((m = { kod: d.module.code, ad: d.module.title, seviye: d.level, dersler: [] }));
		m.dersler.push({ id: d.id, ad: d.title, ozet: d.summary });
	}
	const projeler = PROJECTS.filter((p) => p.language === id).map((p) => ({ id: p.id, ad: p.title, ozet: p.summary }));
	return { id, ad: dersler[0].course.title, sayi: dersler.length, moduller, projeler };
});

/** Müfredattaki ön bilgi bağları: ders → önce ve sonra gelen konular. */
function baglar(dosya) {
	const m = JSON.parse(oku("../../egitim/mufredat", dosya));
	const konular = [];
	const gez = (x) => {
		if (Array.isArray(x)) x.forEach(gez);
		else if (x && typeof x === "object") {
			if (x.uygulamaDersi && x.onBilgi) konular.push(x);
			Object.values(x).forEach(gez);
		}
	};
	gez(m);
	const ders = Object.fromEntries(konular.map((k) => [k.id, k.uygulamaDersi]));
	const s = {};
	for (const k of konular) {
		s[k.uygulamaDersi] ??= { once: [], sonra: [] };
		for (const o of k.onBilgi) {
			const od = ders[o];
			if (!od || od === k.uygulamaDersi) continue;
			s[k.uygulamaDersi].once.push(od);
			(s[od] ??= { once: [], sonra: [] }).sonra.push(k.uygulamaDersi);
		}
	}
	return s;
}

const d = LESSONS[DERS];
const uret = (id, tohum) => {
	const { hints, solution, traps, ...e } = d.exercises.find((g) => g.id === id).make(tohum);
	return { ...e, ipucu: hints, cozum: solution, tuzak: traps ?? [] };
};
const veri = {
	egitimler,
	baglar: { ...baglar("cpp.json"), ...baglar("asm8086.json"), ...baglar("tsql.json") },
	ders: {
		id: DERS,
		neden: d.why,
		kullanim: d.use,
		giris: d.intro,
		ayrinti: d.details,
		izleme: d.trace,
		terimler: d.terms,
		hatalar: d.mistakes,
		gercek: d.realWorld,
		kaynaklar: d.sources.map((k) => k.title),
		sorular: [uret("kolay-for", 1), uret("kolay-for", 3), uret("orta-for", 3)],
		karsilastirma: dersKarsilastirmalari(DERS)[0],
	},
};
const simgeler = oku("../../apps/desktop/src/ui/icons.tsx").match(/const paths = (\{[\s\S]*?\}) as const/)[1];
const js = [
	`const VERI = ${JSON.stringify(veri).replaceAll("<", "\\u003c")};`,
	`const SIMGE = ${simgeler};`,
	oku("kaynak/gorseller.js"),
	oku("kaynak/uygulama.js"),
].join("\n");
const html = `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>PraxByte tasarım prototipi</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<style>${oku("kaynak/stil.css")}</style></head>
<body><div id="kok"></div><script>${js.replaceAll("</script", "<\\/script")}</script></body></html>
`;
writeFileSync(join(burasi, "prototip.html"), html);
console.log(egitimler.map((e) => `${e.ad}: ${e.sayi} ders, ${e.moduller.length} modül, ${e.projeler.length} proje`).join("\n"));
console.log(`prototip.html ${(html.length / 1024).toFixed(0)} KiB`);
