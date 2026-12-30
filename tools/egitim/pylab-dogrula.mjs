// Python laboratuvarını doğrular (0.9.7): ders örnekleri ve laboratuvarın hazır programları, uygulamayla gelen
// Pyodide'de ve aynı konuk.py ile çalıştırılır. Ayrıca güvenli alan ve hata gözlemi sınanır.
// Tarayıcı işçisinin kendisi (ağ kapatma, durdurma, bellek sınırı) burada değil, EXE testlerinde denenir.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "../../apps/desktop/src");
const al = (yol) => import(pathToFileURL(join(SRC, yol)).href);
const { CATALOG } = await al("lessons/catalog.ts");
const { PY_ORNEKLERI } = await al("pylab/ornekler.ts");
const pyodide = createRequire(join(SRC, "x.js")).resolve("pyodide");
const { loadPyodide } = await import(pathToFileURL(join(dirname(pyodide), "pyodide.mjs")).href);
const KONUK = readFileSync(join(SRC, "pylab/konuk.py"), "utf8");

const hatalar = [];
const duz = (s) => s.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").trimEnd();

/** Uygulama her program için yeni işçi açar; burada her işçi bir küme programı taşır, dosyalar arada silinir. */
async function ac() {
	const py = await loadPyodide({ env: { HOME: "/home/ogrenci", PYTHONDONTWRITEBYTECODE: "1", PYTHONHASHSEED: "0" }, jsglobals: { Object, setTimeout, clearTimeout } });
	const alan = py.globals.get("dict")();
	py.runPython(KONUK, { globals: alan });
	const calistir = alan.get("calistir");
	const surum = py.runPython("import sys; sys.version.split()[0]");
	return {
		surum,
		kos(kod, { girdi = [], izle = false, moduller = {}, dosyalar = {} } = {}) {
			py.runPython("import os, shutil\nos.chdir('/')\nfor a in os.listdir('/home/ogrenci'):\n    y = '/home/ogrenci/' + a\n    shutil.rmtree(y) if os.path.isdir(y) else os.remove(y)");
			let yazi = "";
			const metin = calistir(JSON.stringify({ kod, ad: "main.py", girdi, moduller, dosyalar, izle }), (tur, s) => { if (tur !== "hata") yazi += s; }, () => null, () => null);
			return { ...JSON.parse(metin), yazi };
		},
	};
}
const t0 = Date.now();
const p = await ac();
let sayi = 0;
for (const o of PY_ORNEKLERI) {
	const girdi = o.girdi ? o.girdi.split("\n") : [];
	for (const izle of [false, true]) {
		const r = p.kos(o.kod, { girdi, izle });
		sayi++;
		if (r.hata) hatalar.push(`${o.ad}: ${r.hata.ad}: ${r.hata.ileti}`);
		else if (!r.yazi.includes(o.beklenen)) hatalar.push(`${o.ad}: beklenen satır yok: ${o.beklenen}\n${r.yazi.slice(0, 300)}`);
		if (izle && !(r.adimlar?.length > 3)) hatalar.push(`${o.ad}: izleme adımı yok`);
	}
}
for (const m of CATALOG.filter((x) => x.course.id === "python")) {
	const l = await m.load();
	for (const s of [...l.intro, ...l.details]) {
		if (!s.py) continue;
		sayi++;
		const r = p.kos(s.code.join("\n"), { girdi: s.input ?? [] });
		const ad = `${m.id} “${s.heading}”`;
		if (!!r.hata !== !!s.py.hata) hatalar.push(`${ad}: hata durumu farklı: ${JSON.stringify(r.hata)}`);
		if (duz(r.yazi) !== duz((s.output ?? []).join("\n"))) hatalar.push(`${ad}: çıktı farklı\n  beklenen ${JSON.stringify(s.output)}\n  gerçek   ${JSON.stringify(r.yazi)}`);
	}
}
// Güvenli alan: uygulamanın kapattığı modüller ve anlaşılır hata gözlemi.
const bekle = (ad, kod, uygun, ek) => {
	sayi++;
	const r = p.kos(kod, ek);
	if (!uygun(r)) hatalar.push(`${ad}: ${JSON.stringify({ ...r, adimlar: r.adimlar?.length })}`);
};
for (const mod of ["js", "pyodide", "pyodide_js", "pyodide.http"])
	bekle(`import ${mod} kapalı`, `import ${mod}`, (r) => /ImportError|ModuleNotFoundError/.test(r.hata?.ad ?? ""));
bekle("liste sınırı gözlemi", "l = [1, 2, 3]\nprint(l[3])", (r) => r.hata?.ad === "IndexError" && r.hata.satir === 2 && r.hata.gozlem?.uzunluk === 3 && r.hata.gozlem.deger === 3);
bekle("ad önerisi", "toplam = 3\nprint(topam)", (r) => r.hata?.gozlem?.yakin === "toplam");
bekle("klasördeki modül", "from araclar.sinama_topla import topla\nprint(topla(2, 3))", (r) => r.yazi === "5\n", { moduller: { "araclar/sinama_topla.py": "def topla(a, b):\n    return a + b\n" } });
bekle("kendi modülü", "import sinama_modulu\nprint(sinama_modulu.iki())", (r) => r.yazi === "2\n", { moduller: { "sinama_modulu.py": "def iki():\n    return 2\n" } });
bekle("dosya yazma", "open('a.txt', 'w').write('merhaba')", (r) => r.dosyalar["a.txt"] === "merhaba");
bekle("sonsuz özyineleme", "def f():\n    return f()\nf()", (r) => r.hata?.ad === "RecursionError");
bekle("izleme sınırı", "while True:\n    x = 1", (r) => r.bitis === "adim", { izle: true });

// 0.9.9: koşul sonucu, programın o satırdan sonra nereye geçtiğinden okunur.
bekle("izlemede koşul sonuçları", "def cift(n):\n    return n % 2 == 0\nt = 0\nfor i in range(2):\n    if cift(i):\n        t += 1\n    elif t > 5:\n        t = 0\nwhile t < 1:\n    t += 1\nprint(t)", (r) => {
	const k = r.adimlar.filter((a) => a.k).map((a) => `${a.s}${a.k[0][0]}${a.k[1] ? 1 : 0}`).join(" ");
	return k === "4f1 5k1 4f1 5k0 7k0 4f0 9k0";
}, { izle: true });
// 0.9.8: ayrıntılı izleme, hata anı ve sanal klasörler.
bekle("tür ve içerik", "l = [1, 'a']\nprint(l)", (r) => {
	const v = r.adimlar.at(-1).y[0][1][0];
	return v[2] === "list" && v[3][1][1] === "'a'" && v[3][1][2] === "str" && v[4] === 2;
}, { izle: true });
bekle("çağrı yığınında bekleyen satır", "def f(x):\n    return x + 1\na = f(2)", (r) => {
	const a = r.adimlar.find((x) => x.d === "3");
	return a.y[0][2] === 3 && a.y[1][0] === "f";
}, { izle: true });
bekle("hata anındaki değişkenler", "def bol(a, b):\n    return a / b\nbol(8, 0)", (r) => r.hataAni.at(-1)[1].some(([ad, d]) => ad === "b" && d === "0") && r.adimlar.at(-1).h.startsWith("ZeroDivisionError") && r.adimlar.at(-1).s === 2, { izle: true });
bekle("alt klasör", "import os\nos.makedirs('veri/yeni', exist_ok=True)\nopen('veri/yeni/b.txt', 'w').write(open('veri/a.csv').read())", (r) => r.dosyalar["veri/yeni/b.txt"] === "1,2", { dosyalar: { "veri/a.csv": "1,2" } });
bekle("izleme boyu", `m = {i: 'y' * 150 for i in range(40)}\n${Array.from({ length: 35 }, (_, i) => `d${i} = m`).join("\n")}\nwhile True:\n    a = 1`, (r) => r.bitis === "izboyu", { izle: true });

for (const h of hatalar) console.log(`HATA ${h}`);
console.log(`Pyodide (Python ${p.surum}): ${sayi} program, ${hatalar.length} hata, ${((Date.now() - t0) / 1000).toFixed(1)} sn.`);
process.exit(hatalar.length ? 1 : 0);
