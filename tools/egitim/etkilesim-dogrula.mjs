// Etkileşimli C++ anlatımlarını (0.9.1) gerçek derleyiciyle sınar. Çalıştırma: node tools/egitim/etkilesim-dogrula.mjs
// Ekranda gösterilen program, seçilen değerlerle aynen derlenir; yalnız adı main yerine deneme_N yapılır, böylece
// bütün değerler tek programda çalışır. Çıktı, tahminin doğru yanıtı ve bellekteki bayt sırası karşılaştırılır.
// Derleyici: research/cpp-lab/arac içindeki LLVM-MinGW ya da PRAXBYTE_LLVM_MINGW. Yoksa 3 koduyla çıkar.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CPP_KONULARI } from "../../apps/desktop/src/lessons/etkilesim/cpp.ts";
import { CPP_EK } from "../../apps/desktop/src/lessons/etkilesim/cpp-ek.ts";
import { varsayilanlar } from "../../apps/desktop/src/lessons/etkilesim/tip.ts";

const llvm = process.env.PRAXBYTE_LLVM_MINGW ||
	fileURLToPath(new URL("../../research/cpp-lab/arac/llvm-mingw-20261215-ucrt-x86_64", import.meta.url));
const derleyici = join(llvm, "bin/clang++.exe");
if (!existsSync(derleyici)) {
	console.log("Doğrulama yapılmadı: LLVM-MinGW bulunamadı.");
	process.exit(3);
}

const denemeler = [];
const ekle = (konu, p) => {
	const k = CPP_KONULARI[konu] ?? CPP_EK[konu];
	if (k.denetle?.(p)) return;
	denemeler.push({ konu, p, ...k.hesapla(p), tahmin: k.tahmin(p), klavye: k.klavye?.(p) });
};
for (const a of [7, 0, -1, 255, 256, -9999, 9999]) for (const y of [300, 0, -1, 7]) ekle("degisken", { a, y });
for (const sinir of [0, 50, 100]) for (const puan of [0, 49, 50, 51, 65, 99, 100]) ekle("kosul", { puan, sinir });
for (let bas = -20; bas <= 20; bas += 4) for (let bit = -20; bit <= 20; bit++) ekle("for", { bas, bit });
for (const v of [[4, 8, 15, 16, 23], [0, 0, 0, 0, 0], [-999, -999, -999, -999, -999], [999, 999, 999, 999, 999], [5, -5, 5, -5, 5]])
	ekle("dizi", Object.fromEntries(v.map((x, i) => [`d${i}`, x])));

// Yeni konular (0.9.2): her girdinin uç ve orta değerleri, diğerleri varsayılanda; ayrıca sabit tohumlu karışımlar.
const METIN = { cin: ["12 30", "", "abc", "7", "7 x", "  5    6 ", "12a 3", "0 0", "99999999999", "1_2 3"], metin: ["a", "kalem", "Kasa", "ABCDEFGH"] };
let tohum = 7;
const rastgele = (n) => (tohum = (tohum * 48271) % 2147483647) % n;
for (const [konu, k] of Object.entries(CPP_EK)) {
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
	yapi: (c) => c.split(" ")[0],
	yiginkuyruk: (c) => c.split(" ")[0],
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
try {
	const cpp = join(klasor, "a.cpp");
	const exe = join(klasor, "a.exe");
	writeFileSync(cpp, kaynak);
	execFileSync(derleyici, ["-std=c++20", "-static", "-Wall", "-Wextra", "-Werror", "-pedantic-errors", cpp, "-o", exe], { stdio: "inherit", timeout: 120_000 });
	const cikti = execFileSync(exe, { encoding: "utf8", timeout: 5000 }).replaceAll("\r\n", "\n").split("\x1f");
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
} finally {
	rmSync(klasor, { recursive: true, force: true });
}
for (const h of hatalar) console.error(h);
console.log(`${denemeler.length} program derlendi ve çalıştı, ${hatalar.length} uyuşmazlık.`);
process.exit(hatalar.length ? 1 : 0);
