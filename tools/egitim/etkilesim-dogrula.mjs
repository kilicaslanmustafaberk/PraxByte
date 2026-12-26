// Etkileşimli C++ anlatımlarını (0.9.1) gerçek derleyiciyle sınar. Çalıştırma: node tools/egitim/etkilesim-dogrula.mjs
// Ekranda gösterilen program, seçilen değerlerle aynen derlenir; yalnız adı main yerine deneme_N yapılır, böylece
// bütün değerler tek programda çalışır. Çıktı, tahminin doğru yanıtı ve bellekteki bayt sırası karşılaştırılır.
// Derleyici: research/cpp-lab/arac içindeki LLVM-MinGW ya da PRAXBYTE_LLVM_MINGW. Yoksa 3 koduyla çıkar.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CPP_KONULARI } from "../../apps/desktop/src/lessons/etkilesim/cpp.ts";
import { CPP_EK } from "../../apps/desktop/src/lessons/etkilesim/cpp-ek.ts";
import { CPP_EK2 } from "../../apps/desktop/src/lessons/etkilesim/cpp-ek2.ts";
import { CONST_TUR, CPP_EK3, HATA_KOD } from "../../apps/desktop/src/lessons/etkilesim/cpp-ek3.ts";
import { ASAMA, cokluMain, CPP_EK4, DOSYALAR } from "../../apps/desktop/src/lessons/etkilesim/cpp-ek4.ts";
import { CPP_EK5 } from "../../apps/desktop/src/lessons/etkilesim/cpp-ek5.ts";
import { varsayilanlar } from "../../apps/desktop/src/lessons/etkilesim/tip.ts";

const llvm = process.env.PRAXBYTE_LLVM_MINGW ||
	fileURLToPath(new URL("../../research/cpp-lab/arac/llvm-mingw-20261215-ucrt-x86_64", import.meta.url));
const derleyici = join(llvm, "bin/clang++.exe");
if (!existsSync(derleyici)) {
	console.log("Doğrulama yapılmadı: LLVM-MinGW bulunamadı.");
	process.exit(3);
}

// Derlenmemesi beklenen kodları da gösteren konular aşağıda ayrı ayrı sınanır.
const AYRI = ["ileti", "derlemeasama", "cokludosya", "beklenen"];
const YENI = Object.fromEntries(Object.entries({ ...CPP_EK, ...CPP_EK2, ...CPP_EK3, ...CPP_EK4, ...CPP_EK5 }).filter(([ad]) => !AYRI.includes(ad)));
const denemeler = [];
const ekle = (konu, p) => {
	const k = CPP_KONULARI[konu] ?? YENI[konu];
	if (k.denetle?.(p)) return;
	denemeler.push({ konu, p, ...k.hesapla(p), tahmin: k.tahmin(p), klavye: k.klavye?.(p) });
};
for (const a of [7, 0, -1, 255, 256, -9999, 9999]) for (const y of [300, 0, -1, 7]) ekle("degisken", { a, y });
for (const sinir of [0, 50, 100]) for (const puan of [0, 49, 50, 51, 65, 99, 100]) ekle("kosul", { puan, sinir });
for (let bas = -20; bas <= 20; bas += 4) for (let bit = -20; bit <= 20; bit++) ekle("for", { bas, bit });
for (const n of [5, -5, 9, -9, 10, 127, 1279, 2550, 2559, 2560, -10, -2560, -2561, 9999]) denemeler.push({ konu: "turdonus", p: { n }, ...CPP_EK5.turdonus.hesapla({ n }), tahmin: CPP_EK5.turdonus.tahmin({ n }) });
for (const v of [[4, 8, 15, 16, 23], [0, 0, 0, 0, 0], [-999, -999, -999, -999, -999], [999, 999, 999, 999, 999], [5, -5, 5, -5, 5]])
	ekle("dizi", Object.fromEntries(v.map((x, i) => [`d${i}`, x])));

// Yeni konular (0.9.2): her girdinin uç ve orta değerleri, diğerleri varsayılanda; ayrıca sabit tohumlu karışımlar.
const METIN = { cin: ["12 30", "", "abc", "7", "7 x", "  5    6 ", "12a 3", "0 0", "99999999999", "1_2 3"], metin: ["a", "kalem", "Kasa", "ABCDEFGH"],
	dosya: ["70 85 x 90", "", "x 5", "1 2 3", "12a 4", "  7", "5  ", "007 1"], karakter: ["a", "k", "z", "m"], harita: ["masal", "aaaa", "z", "abcdefgh", "karanlik"],
	ilkprogram: ["Ada", "Dunya", "Çiğdem", "I"], getline: ["Ali Can", "Su", "A B C", "Zeynep"], pencere: ["abc", "kitaplik", "abcdefghij"] };
let tohum = 7;
const rastgele = (n) => (tohum = (tohum * 48271) % 2147483647) % n;
for (const [konu, k] of Object.entries(YENI)) {
	const degerler = (g) =>
		g.tur === "kutu" ? [true, false] : g.tur === "sec" ? g.sec.map((x) => x[0]) : g.tur === "metin" ? METIN[konu]
			: g.max - g.min < 12 ? Array.from({ length: g.max - g.min + 1 }, (_, i) => g.min + i) : [g.min, -1, 0, 1, 2, 7, g.max].filter((v) => v >= g.min && v <= g.max);
	for (const g of k.girdiler) for (const v of degerler(g)) ekle(konu, { ...varsayilanlar(k), [g.id]: v });
	for (let n = 0; n < 24; n++) ekle(konu, Object.fromEntries(k.girdiler.map((g) => { const d = degerler(g); return [g.id, d[rastgele(d.length)]]; })));
}
/** Tahminin yanıtı, programın çıktısından bağımsız okunur. */
const YANIT = {
	for: (c) => c.split(" ").filter(Boolean).length,
	bolme: (c) => c.split("\n")[0],
	switch: (c) => c.trim(),
	while: (c) => c.split("|")[1].split(" ").filter(Boolean).length,
	icice: (c, p) => (p.sekil === "tablo" ? c.split(/\s+/).filter(Boolean).length : c.split("*").length - 1),
	kesme: (c) => c.split(" ").filter(Boolean).length,
	parametre: (c) => c.split(" ")[0],
	vektor: (c) => c.split(" ")[0],
	ikiliarama: (c) => c.split(" ")[1],
	harita: (c) => c.split(" ")[0],
	yapi: (c) => c.split(" ")[0],
	yiginkuyruk: (c) => c.split(" ")[0],
	enbuyuk: (c) => c.split(" ")[1],
	ilkprogram: (c) => c.trimEnd(),
	coutakis: (c) => c.length,
	getline: (c) => c.slice(1, -1).trimEnd() || "boş",
	constp: (_, p) => (derlenir(["int main() {", "int a = 5; int b = 7;", `${CONST_TUR[p.t][0]} = &a;`, p.i === "deger" ? "*p = 9;" : "p = &b;", "return a + b + *p; }"]) ? "evet" : "hayır"),
	statikyerel: (c) => c.trim().split(" ").at(-1),
	durummak: (c) => ["Kirmizi", "Yesil", "Sari"][c],
	varyant: (c) => c.split(" ")[0],
	statikuye: (c) => c.split(" ").at(-1),
	sabit: (c) => c.split(" ")[1],
	setkume: (c) => c.split(":")[0],
	kaplar: (c) => c.split(" ")[0],
	lambda: (c) => c.split(" ")[0],
	ranges: (c) => c.trim().split(" ").length,
	sablon: (_, p) => ["int", "double", "char"].find((t) => derlenir(["#include <type_traits>", "template <typename T> T buyuk(T a, T b) { return a > b ? a : b; }", `static_assert(std::is_same_v<decltype(${YENI.sablon.hesapla(p).kod.find((s) => s.includes("cout")).split("<< ")[1].replace(/;$/, "")}), ${t}>);`])),
	sinifsablon: (c) => c.split(" ")[1],
	raii: (c) => (c.includes("kapat") ? "evet" : "hayır"),
	akilli: (c) => (c.split("son")[0].includes("silindi") ? "evet" : "hayır"),
	tasima: (c) => c.split(" ")[0],
	autoref: (c) => c.split(" ")[0],
	derlemesabiti: (_, p) => (p.z === "boyut" ? "derlenirken" : "çalışırken"),
	pencere: (c) => c.split(" ").at(-1),
	agac: (c) => c.split(" ")[0],
	turdonus: (c) => c.split(" ")[1],
	kurulus: (c) => c.trim().split(" ").indexOf("Taksi") + 1,
	siralama: (c) => c.trim().split(" ").at(-1),
};

const eskiIslev = (kod, n) =>
	kod.slice(1).join("\n").replace("int main() {", `void deneme_${n}() {`);
// Yeni konularda main dışında fonksiyon ve sınıf da vardır; her program kendi ad alanına konur.
const islev = (kod, n) =>
	CPP_KONULARI[denemeler[n].konu] ? eskiIslev(kod, n)
		: `namespace d${n} {\n${kod.filter((s) => !s.startsWith("#include")).join("\n").replace("int main() {", "void calis() {")}\n}\nvoid deneme_${n}() { d${n}::calis(); }`;
const bayt = denemeler.filter((d) => d.konu === "degisken").map((d) => d.p.a);
const kaynak = `#include <cstring>
#include <sstream>
${[...new Set(denemeler.flatMap((d) => d.kod.filter((s) => s.startsWith("#include"))))].join("\n")}
${denemeler.map((d, n) => islev(d.kod, n)).join("\n")}
int main() {
${denemeler.map((d, n) => `    ${d.klavye === undefined ? "" : `{ std::istringstream g(${JSON.stringify(d.klavye)}); auto* e = std::cin.rdbuf(g.rdbuf()); std::cin.clear(); deneme_${n}(); std::cin.rdbuf(e); } if (false)`} deneme_${n}(); std::cout << '\\x1f';`).join("\n")}
    for (int v : {${bayt.join(", ")}}) {
        unsigned char b[4]; std::memcpy(b, &v, 4);
        std::cout << (int)b[0] << ' ' << (int)b[1] << ' ' << (int)b[2] << ' ' << (int)b[3] << '\\x1f';
    }
}
`;
const klasor = mkdtempSync(join(tmpdir(), "pb-etkilesim-"));
const hatalar = [];
let ekSinama = 0;
/** Kaynağı ayrı derler; ilk hata iletisini ya da null döndürür. */
function derle(dosyalar, ...ek) {
	ekSinama++;
	const yol = mkdtempSync(join(klasor, "k-"));
	for (const [ad, satir] of Object.entries(dosyalar)) writeFileSync(join(yol, ad), satir.join("\n"));
	const r = spawnSync(derleyici, ["-std=c++20", "-Wall", "-fno-color-diagnostics", ...ek, ...Object.keys(dosyalar).filter((d) => d.endsWith(".cpp"))], { cwd: yol, encoding: "utf8", timeout: 60_000 });
	return { yol, kod: r.status, ileti: r.stderr };
}
const derlenir = (satir) => derle({ "a.cpp": satir }, "-fsyntax-only").kod === 0;
try {
	const cpp = join(klasor, "a.cpp");
	const exe = join(klasor, "a.exe");
	writeFileSync(cpp, kaynak);
	execFileSync(derleyici, ["-std=c++20", "-static", "-Wall", "-Wextra", "-Werror", "-pedantic-errors", cpp, "-o", exe], { stdio: "inherit", timeout: 120_000 });
	const cikti = execFileSync(exe, { cwd: klasor, encoding: "utf8", timeout: 20_000 }).replaceAll("\r\n", "\n").split("\x1f");
	denemeler.forEach((d, n) => {
		const son = d.adimlar.at(-1).durum;
		const ad = `${d.konu} ${JSON.stringify(d.p)}`;
		if (son.cikti !== cikti[n]) hatalar.push(`${ad}: ekran "${son.cikti}", program "${cikti[n]}"`);
		const gercek = String(YANIT[d.konu]?.(cikti[n], d.p) ?? cikti[n]);
		if (d.tahmin.cevap !== gercek) hatalar.push(`${ad}: yanıt "${d.tahmin.cevap}", program "${gercek}"`);
	});
	bayt.forEach((v, i) => {
		const beklenen = [0, 8, 16, 24].map((k) => (v >> k) & 255).join(" ");
		if (cikti[denemeler.length + i] !== beklenen) hatalar.push(`bayt sırası ${v}: ${cikti[denemeler.length + i]}`);
	});
	for (const [ad, h] of Object.entries(HATA_KOD)) {
		const r = derle({ "ornek.cpp": CPP_EK3.ileti.hesapla({ h: ad }).kod }, "-fsyntax-only");
		if (!r.ileti.split("\n")[0].match(new RegExp(`^ornek\\.cpp:${h.satir}:\\d+: ${h.tur}: `)) || !r.ileti.split("\n")[0].includes(h.ileti)) hatalar.push(`ileti ${ad}: ${r.ileti.split("\n")[0]}`);
		if ((r.kod === 0) !== (h.tur === "warning")) hatalar.push(`ileti ${ad}: derleme sonucu ${r.kod}`);
	}
	for (const [ad, a] of Object.entries(ASAMA)) {
		const kod = { "a.cpp": CPP_EK4.derlemeasama.hesapla({ h: ad }).kod };
		const on = derle(kod, "-E", "-o", "a.i").kod === 0, der = on && derle(kod, "-c", "-o", "a.o").kod === 0;
		const bag = der ? derle(kod, "-static", "-o", "a.exe") : null;
		const yazi = bag?.kod === 0 ? execFileSync(join(bag.yol, "a.exe"), { encoding: "utf8" }) : "";
		const gercek = !on ? 0 : !der ? 1 : bag.kod !== 0 ? 2 : yazi === "9" ? 4 : 3;
		if (gercek !== a.asama) hatalar.push(`aşama ${ad}: beklenen ${a.asama}, gerçek ${gercek}`);
	}
	for (const b of [true, false]) for (const l of [true, false]) {
		const r = { "topla.h": DOSYALAR.baslik, "main.cpp": cokluMain({ b }), ...(l ? { "topla.cpp": DOSYALAR.topla } : {}) };
		const der = derle(r, "-fsyntax-only").kod === 0;
		const bag = der ? derle(r, "-static", "-o", "a.exe") : null;
		const gercek = !der ? "derlenmez" : bag.kod !== 0 ? "baglanmaz" : execFileSync(join(bag.yol, "a.exe"), { encoding: "utf8" });
		if (gercek !== CPP_EK4.cokludosya.tahmin({ b, l }).cevap) hatalar.push(`çoklu dosya ${b} ${l}: ${gercek}`);
	}
	// std::expected C++23 ister; öteki konular C++20 ile derlenir.
	for (const p of [{ a: 20, b: 4, d: false }, { a: 20, b: 4, d: true }, { a: 7, b: 0, d: true }, { a: 7, b: 0, d: false }, { a: 0, b: 9, d: true }, { a: 99, b: 7, d: false }]) {
		const r = derle({ "a.cpp": CPP_EK4.beklenen.hesapla(p).kod }, "-std=c++23", "-static", "-Wextra", "-Werror", "-o", "a.exe");
		const yazi = r.kod === 0 ? execFileSync(join(r.yol, "a.exe"), { encoding: "utf8" }) : r.ileti;
		if (yazi !== CPP_EK4.beklenen.tahmin(p).cevap || yazi !== CPP_EK4.beklenen.hesapla(p).adimlar.at(-1).durum.cikti) hatalar.push(`beklenen ${JSON.stringify(p)}: ${yazi}`);
	}
} finally {
	rmSync(klasor, { recursive: true, force: true });
}
for (const h of hatalar) console.error(h);
console.log(`${denemeler.length} program derlendi ve çalıştı, ${ekSinama} ayrı derleme denendi, ${hatalar.length} uyuşmazlık.`);
process.exit(hatalar.length ? 1 : 0);
