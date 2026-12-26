// Python derslerinin bütün örneklerini ve sorularını gerçek Python'da çalıştırıp yazılan çıktıyla karşılaştırır (0.9.6).
// Ders örneklerinin adım kaydı src/lessons/python/iz.json dosyasıdır; ders sayfası bu kaydı gösterir, laboratuvar Python'u gerçekten çalıştırır.
// Kullanım: node tools/egitim/python-dogrula.mjs [--yaz]   (--yaz adım kaydını yeniler)
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const BU = dirname(fileURLToPath(import.meta.url));
const SRC = join(BU, "../../apps/desktop/src");
const al = (p) => import(pathToFileURL(join(SRC, p)).href);
const { CATALOG } = await al("lessons/catalog.ts");
const { HATALAR, TAHMINLER } = await al("sorular/python.ts");
const { PY_HATALARI, pyHatasi } = await al("lessons/python/hataRehberi.ts");
const { PYTHON_TERIMLERI } = await al("lessons/terimPython.ts");
const { duzelt } = await al("sorular/tip.ts");

const isler = [];
const hatalar = [];
const ekle = (ad, istek, denetle) => isler.push({ ad, istek, denetle });
const duz = (s) => s.split("\n").map((x) => x.trimEnd()).join("\n").trimEnd();
const son = (h) => h?.split("\n").at(-1) ?? null;
const ayni = (ad, r, cikti, hata = null) => {
	if (duz(r.cikti) !== duz(cikti)) hatalar.push(`${ad}\n  beklenen: ${JSON.stringify(cikti)}\n  gerçek:   ${JSON.stringify(r.cikti)}`);
	if (son(r.hata) !== hata) hatalar.push(`${ad}\n  beklenen hata: ${hata}\n  gerçek hata:   ${son(r.hata)}`);
};
const TOHUM = 40;
const izler = {};
let bolum = 0;
for (const m of CATALOG.filter((x) => x.course.id === "python")) {
	const l = await m.load();
	for (const s of [...l.intro, ...l.details]) {
		if (!s.py) continue;
		bolum++;
		ekle(`${m.id} “${s.heading}”`, { kod: s.code.join("\n"), girdi: s.input, yanki: true, iz: true }, (r, ad) => {
			ayni(ad, r, (s.output ?? []).join("\n"), s.py.hata ?? null);
			izler[s.py.iz] = { adimlar: r.adimlar, cikti: r.cikti, ...(r.hata ? { hata: r.hata } : {}) };
		});
	}
	for (const u of l.exercises)
		for (let t = 0; t < TOHUM; t++) {
			const e = u.make(t);
			const ad = `${e.id} tohum ${t}`;
			if (e.kind === "output")
				ekle(ad, { kod: e.code.join("\n"), girdi: e.input }, (r) => ayni(ad, r, e.expected.join("\n")));
			if (e.kind !== "fill") continue;
			const koy = (y) => {
				let n = 0;
				return e.code.join("\n").replace(/___/g, () => y[n++]);
			};
			e.accept.forEach((a, i) => {
				for (const y of a) {
					const k = `${ad} “${y}”`;
					ekle(k, { kod: koy(e.answer.map((x, j) => (j === i ? y : x))) }, (r) => ayni(k, r, e.expected.join("\n")));
				}
			});
			for (const x of e.traps ?? [])
				for (const y of x.values) {
					const k = `${ad} tuzak “${y}”`;
					ekle(k, { kod: koy(e.answer.map((v, j) => (j === x.blank ? y : v))) }, (r) => {
						if (!r.hata && duz(r.cikti) === duz(e.expected.join("\n"))) hatalar.push(`${k}: yanlış denen yazım aynı çıktıyı veriyor`);
					});
				}
		}
}
/** Programın sonucu: çıktı, hata varsa son satırıyla. */
const sonuc = (r) => [duz(r.cikti), r.hata && son(r.hata).split(":")[0]].filter(Boolean).join("\n");
for (const q of HATALAR) {
	const girdi = q.girdi?.split("\n");
	ekle(q.id, { kod: q.kod.join("\n"), girdi }, (r) => {
		if (sonuc(r) === duz(q.sonuc)) hatalar.push(`${q.id}: hatalı program doğru sonucu veriyor`);
		if (q.tur === "derleme" && !/^(Syntax|Indentation)Error/.test(son(r.hata) ?? "")) hatalar.push(`${q.id}: yazım hatası değil (${son(r.hata)})`);
		if (q.tur === "calisma" && !r.hata) hatalar.push(`${q.id}: çalışırken hata vermiyor`);
		if (q.tur === "mantik" && r.hata) hatalar.push(`${q.id}: mantık hatası sanılan program durdu (${son(r.hata)})`);
	});
	q.duzeltmeler.forEach((d, i) => {
		ekle(`${q.id}: ${d}`, { kod: duzelt(q, d).join("\n"), girdi }, (r, ad) => {
			if ((sonuc(r) === duz(q.sonuc)) !== (i === 0)) hatalar.push(`${ad}: ${i ? "yanlış düzeltme de doğru sonucu veriyor" : `doğru düzeltmenin sonucu ${JSON.stringify(sonuc(r))}`}`);
		});
	});
}
for (const q of TAHMINLER)
	ekle(q.id, { kod: q.kod.join("\n") }, (r) => {
		if (sonuc(r) !== duz(q.secenekler[0])) hatalar.push(`${q.id}: gerçek sonuç ${JSON.stringify(sonuc(r))}`);
	});
for (const h of PY_HATALARI) {
	ekle(h.id, { kod: h.yanlis }, (r) => {
		if (pyHatasi(son(r.hata) ?? "")?.id !== h.id) hatalar.push(`${h.id}: hatalı örnek bu maddeye uymuyor (${son(r.hata)})`);
	});
	ekle(`${h.id} düzeltilmiş`, { kod: h.dogru }, (r, ad) => {
		if (r.hata) hatalar.push(`${ad}: ${son(r.hata)}`);
	});
}

for (const [ad, x] of Object.entries(PYTHON_TERIMLERI))
	ekle(ad, { kod: x.ornek, girdi: ["Ada"] }, (r) => {
		if (r.hata) hatalar.push(`${ad} örneği: ${son(r.hata)}`);
	});

// Küme yazımının sırası her çalıştırmada aynı kalsın diye PYTHONHASHSEED sabittir.
const p = spawnSync("python", ["-X", "utf8", join(BU, "python-calistir.py")], {
	input: JSON.stringify(isler.map((x) => x.istek)), env: { ...process.env, PYTHONHASHSEED: "0" }, encoding: "utf8", windowsHide: true, maxBuffer: 1 << 28,
});
if (p.error || p.status !== 0) {
	console.log(p.error?.code === "ENOENT" ? "Python bulunamadı; doğrulama yapılmadı." : p.stderr);
	process.exit(p.error ? 3 : 1);
}
const { surum, sonuclar } = JSON.parse(p.stdout);
isler.forEach((x, i) => { x.denetle(sonuclar[i], x.ad); });
const IZ = join(SRC, "lessons/python/iz.json");
const metin = `{\n${Object.entries(izler).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(",\n")}\n}\n`;
if (process.argv.includes("--yaz")) writeFileSync(IZ, metin);
else if (JSON.stringify(JSON.parse(readFileSync(IZ, "utf8"))) !== JSON.stringify(izler)) hatalar.push("Adım kaydı eski: node tools/egitim/python-dogrula.mjs --yaz");
for (const h of hatalar) console.log(`HATA ${h}`);
console.log(`Python ${surum}: ${isler.length} program, ${bolum} izlenen örnek, ${hatalar.length} hata.`);
process.exit(hatalar.length ? 1 : 0);
