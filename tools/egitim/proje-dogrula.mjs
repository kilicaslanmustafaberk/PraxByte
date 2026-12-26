// Python, C ve Arduino bitirme projelerini (0.9.8) ürünle aynı değerlendirme kurallarıyla sınar: örnek çözüm bütün
// durumlardan geçer, başlangıç kodu geçmez, bilerek bozulan her çözüm yakalanır. Python gerçek yorumlayıcıda, C ve
// Arduino gerçek derleyici ile ürünün koşucusunda çalışır.
// Kullanım: node tools/egitim/proje-dogrula.mjs [--yalniz=c.proje.stok] [--satir]   (--satir açıklanan satırları yazar)
import { spawn } from "node:child_process";
import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sahne } from "../../apps/desktop/src/devre/sahneler.ts";
import { loadProject, PROJECTS } from "../../apps/desktop/src/projects/catalog.ts";
import { CppDegerlendirici } from "../../apps/desktop/src/projects/cpp/degerlendir.ts";
import { arduinoSonucu } from "../../apps/desktop/src/projects/kosu/arduinoDenetim.ts";
import { pyCalistirici } from "../../apps/desktop/src/projects/kosu/py.ts";
import { arduinoCalistir } from "./arduino-arac.mjs";
import { cCalistir } from "./c-arac.mjs";
import { BOZUKLAR } from "./proje-bozuklar.mjs";

const yalniz = process.argv.find((x) => x.startsWith("--yalniz="))?.slice(9);
const kok = mkdtempSync(join(tmpdir(), "praxbyte-proje-"));
const hatalar = [];
let kosu = 0;
let sira = 0;

/** Pyodide işçisinin yerini tutar: aynı dosyalar, aynı girdi, aynı sonuç biçimi. */
const python = (i) =>
	new Promise((bitti) => {
		kosu++;
		const yer = join(kok, String(sira++));
		mkdirSync(yer);
		for (const [ad, m] of Object.entries(i.dosyalar))
			writeFileSync(join(yer, ad), m);
		const p = spawn("python", ["-I", "-X", "utf8", "-c", KABUK], {
			cwd: yer,
			windowsHide: true,
		});
		let o = "";
		let e = "";
		const zaman = setTimeout(() => p.kill(), 20_000);
		p.stdout.setEncoding("utf8").on("data", (x) => {
			o += x;
		});
		p.stderr.setEncoding("utf8").on("data", (x) => {
			e += x;
		});
		p.on("close", () => {
			clearTimeout(zaman);
			const h = e.match(/\u0001(.*)$/s);
			bitti({
				cikti: o.replaceAll("\r\n", "\n"),
				sonuc: {
					bitis: h ? "hata" : "bitti",
					hata: h ? JSON.parse(h[1]) : null,
					degiskenler: [],
					dosyalar: Object.fromEntries(
						["stok.json", "rapor.json"].flatMap((ad) => {
							try {
								return [[ad, readFileSync(join(yer, ad), "utf8")]];
							} catch {
								return [];
							}
						}),
					),
				},
			});
		});
		p.stdin.end(JSON.stringify({ kod: i.kod, girdi: i.girdi }));
	});
const KABUK = `
import builtins, json, sys, traceback
i = json.loads(sys.stdin.buffer.read().decode("utf-8"))
satirlar = list(i["girdi"])
def girdi(istem="", /):
    sys.stdout.write(str(istem))
    if not satirlar: raise EOFError("EOF when reading a line")
    s = satirlar.pop(0)
    return s
builtins.input = girdi
import types
alan = types.ModuleType("__main__"); alan.__file__ = "proje.py"; sys.modules["__main__"] = alan
try:
    exec(compile(i["kod"], "proje.py", "exec"), alan.__dict__)
except BaseException as h:
    satir = getattr(h, "lineno", None) or next((s for c, s in reversed(list(traceback.walk_tb(h.__traceback__))) if c.f_code.co_filename == "proje.py"), None)
    sys.stdout.flush()
    sys.stderr.write("\\1" + json.dumps({"ad": type(h).__name__, "ileti": str(h), "satir": satir, "sutun": None, "dosya": None, "yigin": [], "gozlem": None}))
`;
const SONUC = {
	oturum: 0,
	istek: 0,
	durum: "bitti",
	cikis: 0,
	stdout: "",
	stderr: "",
	sureMs: 0,
	tepeBellek: 0,
	tuzak: null,
};
/** C önbelleği tek dosyadır; toplu işler sırayla girer, her toplu işin içi paraleldir. */
let cSirasi = Promise.resolve();
const cToplu = (isler) => {
	const is = cSirasi.then(() => cCalistir(isler)).then((x) => x.sonuclar);
	cSirasi = is.catch(() => {});
	return is;
};
async function metinSina(p, kod) {
	const girdiler = p.evaluation.senaryolar.map((s) => s.girdi);
	const toplu = p.language === "c" && cToplu(girdiler.map((girdi) => ({ kod, girdi })));
	const c =
		p.language === "python"
			? pyCalistirici(kod, p.evaluation, "full", python, () => {})
			: {
					derle: async () => {
						const [r] = await toplu;
						return {
							...SONUC,
							basarili: r.derlendi,
							tanilar: r.tanilar.map((t) => ({ ...t, sutun: null })),
						};
					},
					calistir: async (girdi) => {
						kosu++;
						const r = (await toplu)[girdiler.indexOf(girdi)];
						return { ...SONUC, stdout: r.cikti, cikis: r.kod, tuzak: r.tuzak };
					},
					iptal: () => {},
				};
	return new CppDegerlendirici().run(p.id, p.evaluation, c, "full");
}
async function arduinoSina(p, kod) {
	const { sahne: ad, senaryolar } = p.evaluation;
	const l = await arduinoCalistir(
		senaryolar.map((s) => ({
			kod,
			devre: sahne(ad).devre,
			sure: s.sure,
			olaylar: s.olaylar ?? [],
		})),
	);
	kosu += l.length;
	if (!l[0].derlendi) return { status: "error", problems: l[0].tanilar, cases: [] };
	const cases = senaryolar.map((s, i) =>
		arduinoSonucu(s, l[i].kosu, l[i].tuzak ? l[i].tuzak.neden : null),
	);
	return {
		status: cases.every((c) => c.passed) ? "passed" : "failed",
		problems: l[0].tanilar,
		cases,
	};
}
const anlat = (r) =>
	JSON.stringify(
		{
			durum: r.status,
			sorun: r.problems.slice(0, 3),
			kalan: r.cases
				.filter((c) => !c.passed)
				.slice(0, 3)
				.map((c) => [c.id, c.failures.map((f) => f.message), c.fark, c.gercek?.map((x) => x.metin).slice(0, 14)]),
		},
		null,
		1,
	);

const isler = PROJECTS.filter(
	(m) =>
		["python", "c", "arduino"].includes(m.language) &&
		(!yalniz || m.id === yalniz),
).map(async (m) => {
	const p = await loadProject(m.id);
	const sina = p.language === "arduino" ? arduinoSina : metinSina;
	const cozum = p.help.solution.join("\n");
	if (process.argv.includes("--satir"))
		for (const e of p.help.explained)
			console.log(`${m.id} ${e.line}: ${p.help.solution[e.line - 1]}\n      → ${e.text}`);
	const r = await sina(p, `${cozum}\n`);
	if (r.status !== "passed") hatalar.push(`${m.id} örnek çözüm kalıyor ${anlat(r)}`);
	const uyari = r.problems.filter((x) => x.severity !== "info");
	if (uyari.length) hatalar.push(`${m.id} örnek çözüm uyarı veriyor ${JSON.stringify(uyari)}`);
	const b = await sina(p, `${p.starter.join("\n")}\n`);
	if (b.status !== "failed") hatalar.push(`${m.id} başlangıç kodu “${b.status}” ${anlat(b)}`);
	const bozuk = BOZUKLAR[m.id] ?? [];
	if (bozuk.length < 3) hatalar.push(`${m.id}: en az üç bozuk çözüm gerekir`);
	await Promise.all(
		bozuk.map(async ([ad, eski, yeni, gereksinim]) => {
			if (!cozum.includes(eski)) return hatalar.push(`${m.id} “${ad}”: bozulacak parça çözümde yok`);
			const x = await sina(p, `${cozum.replace(eski, yeni)}\n`);
			const kalan = new Set(x.cases.flatMap((c) => c.failures.map((f) => f.requirement)));
			if (x.status !== "failed" || !kalan.has(gereksinim))
				hatalar.push(`${m.id} “${ad}” yakalanmadı: ${x.status}, kalan ${[...kalan]}`);
		}),
	);
	// Her gereksinim en az bir durumla sınanır.
	const sinanan = new Set(
		p.evaluation.senaryolar.flatMap((s) => [
			...(s.gereksinimler ?? []),
			...(s.kontroller ?? []).map((k) => k.gereksinim),
			...(s.seri ?? []).map((k) => k.gereksinim),
			...(s.seriYok ?? []).map((k) => k.gereksinim),
			...(s.yumusak ? [s.yumusak.gereksinim] : []),
		]),
	);
	for (const g of p.requirements)
		if (!sinanan.has(g.id)) hatalar.push(`${m.id}: ${g.id} hiçbir durumda sınanmıyor`);
	return p.evaluation.senaryolar.length;
});
try {
	const n = await Promise.all(isler);
	for (const h of hatalar) console.error(`HATA ${h}`);
	console.log(
		`${n.length} proje, ${n.reduce((a, b) => a + b, 0)} durum, ${kosu} çalıştırma, ${hatalar.length} hata`,
	);
} finally {
	rmSync(kok, { recursive: true, force: true });
}
process.exit(hatalar.length ? 1 : 0);
