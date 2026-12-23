// Boşluk doldurma sorularındaki eşdeğerlik kurallarını (0.9.2) sınar: node tools/egitim/esdeger-dogrula.mjs
// Kabul edilen yazımlardan mekanik değişikliklerle yeni yazımlar üretilir. Denetleyicinin doğru saydığı her yeni
// C++ yazımı LLVM ile derlenip çalıştırılır ve sorunun beklenen çıktısıyla karşılaştırılır. SQL yazımları, SQLite'ın
// çalıştırabildiği sorgularda ilk kabul edilen yazımın sonucuyla karşılaştırılır; SQLite, SQL Server değildir.
// Yalnız ders içeriğindeki sabit örnekler derlenir. Derleyici yoksa 3 koduyla çıkar.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import { checkFill, normalizeCode, normalizeSql, outputLines } from "../../apps/desktop/src/lessons/types.ts";

const llvm = process.env.PRAXBYTE_LLVM_MINGW ||
	fileURLToPath(new URL("../../research/cpp-lab/arac/llvm-mingw-20261215-ucrt-x86_64", import.meta.url));
const derleyici = join(llvm, "bin/clang++.exe");
if (!existsSync(derleyici)) {
	console.log("Doğrulama yapılmadı: LLVM-MinGW bulunamadı.");
	process.exit(3);
}
const TERS = { "<": ">", ">": "<", "<=": ">=", ">=": "<=", "==": "==", "=": "=", "!=": "!=", "<>": "<>" };
/** Bir yazımdan üretilen yeni yazımlar; bir kısmı bilerek yanlıştır. */
const degistir = (a) => {
	const s = new Set([`(${a})`, `${a};`, ` ${a} `, a.replaceAll("std::", ""), a.replace(/ AS (\w+)$/, " $1"), a.toLowerCase()]);
	const k = (re, f) => { for (const m of a.matchAll(re)) s.add(a.slice(0, m.index) + f(m) + a.slice(m.index + m[0].length)); };
	const T = "[\\w.:@()*]+?";
	k(new RegExp(`(?<![\\w.:])(${T}) (<=|>=|==|!=|<>|<|>|=) (${T})(?=$|[ );?])`, "g"), (m) => `${m[3]} ${TERS[m[2]]} ${m[1]}`);
	k(/(<=|<) (\d+)/g, (m) => (m[1] === "<" ? `<= ${m[2] - 1}` : `< ${+m[2] + 1}`));
	k(/(>=|>) (\d+)/g, (m) => (m[1] === ">" ? `>= ${+m[2] + 1}` : `> ${m[2] - 1}`));
	k(/(<=|>=|<|>)/g, (m) => ({ "<": "<=", ">": ">=", "<=": "<", ">=": ">" })[m[1]]);
	k(/(\w+) ([+*/-]) (\w+)/g, (m) => `${m[3]} ${m[2]} ${m[1]}`);
	k(/(\w+)\+\+/g, (m) => `++${m[1]}`); k(/(\w+)\+\+/g, (m) => `${m[1]} = ${m[1]} + 1`); k(/(\w+)\+\+/g, (m) => `${m[1]} += 2`);
	k(/(@?\w+) ([-*+])= (\w+)/g, (m) => `${m[1]} = ${m[1]} ${m[2]} ${m[3]}`);
	k(/ (AND|OR|&&|\|\|) /g, (m) => ({ AND: " OR ", OR: " AND ", "&&": " || ", "||": " && " })[m[1]]);
	k(/"\\n"/g, () => "'\\n'"); k(/"\\n"/g, () => "std::endl");
	k(/N'/g, () => "'"); k(/ DESC/g, () => ""); k(/LEFT JOIN/g, () => "INNER JOIN");
	return s;
};
const cpp = new Map();
const sql = new Map();
let denenen = 0;
for (const meta of CATALOG.filter((m) => /^(cpp|tsql)\./.test(m.id))) {
	const ders = await meta.load();
	for (const g of ders.exercises) for (let t = 0; t < 8; t++) {
		const e = g.make(t);
		if (e.kind !== "fill") continue;
		const sade = e.sql ? normalizeSql : normalizeCode;
		e.accept.forEach((liste, i) => {
			const bilinen = new Set(liste.map(sade));
			for (const yeni of new Set(liste.flatMap((a) => [...degistir(a)]))) {
				denenen++;
				if (bilinen.has(sade(yeni))) continue;
				const v = [...e.answer]; v[i] = yeni;
				if (checkFill(e, v).status !== "ok") continue;
				const doldur = (y) => { let k = 0; return e.code.map((l) => l.replace(/___/g, () => y[k++] ?? "")); };
				const d = { yer: `${meta.id} t${t}: ${yeni}`, e, kod: doldur(v), asil: doldur(e.answer) };
				(e.sql ? sql : cpp).set(d.kod.join("\n"), d);
			}
		});
	}
}
const hatalar = [];
const programlar = [...cpp.values()].filter((d) => d.e.expected && d.kod.some((l) => l.includes("int main(")));
const klasor = mkdtempSync(join(tmpdir(), "pb-esdeger-"));
try {
	const dosya = join(klasor, "a.cpp");
	const exe = join(klasor, "a.exe");
	writeFileSync(dosya, `${[...new Set(programlar.flatMap((d) => d.kod.filter((s) => s.startsWith("#include"))))].join("\n")}
#include <iostream>
#include <sstream>
${programlar.map((d, n) => `namespace d${n} {\n${d.kod.filter((s) => !s.startsWith("#include")).join("\n").replace("int main() {", "int calis() {").replace(/\}\s*$/, "return 0; }")}\n}`).join("\n")}
int main() { ${programlar.map((_, n) => `{ std::istringstream g(${JSON.stringify((programlar[n].e.input ?? []).map((x) => `${x}\n`).join(""))}); auto* e = std::cin.rdbuf(g.rdbuf()); std::cin.clear(); d${n}::calis(); std::cin.rdbuf(e); std::cout << '\\x1f'; }`).join("\n")} }`);
	execFileSync(derleyici, ["-std=c++20", "-static", "-w", dosya, "-o", exe], { stdio: "inherit", timeout: 120_000 });
	const cikti = execFileSync(exe, { encoding: "utf8", timeout: 5000 }).split("\x1f");
	programlar.forEach((d, n) => {
		if (outputLines(cikti[n]).join("\n") !== outputLines(d.e.expected).join("\n")) hatalar.push(`${d.yer}: çıktı farklı`);
	});
} finally {
	rmSync(klasor, { recursive: true, force: true });
}
let calisan = 0;
const calisamayan = [];
for (const d of sql.values()) {
	const kos = (kod) => {
		const db = new DatabaseSync(":memory:");
		try {
			for (const t of d.e.tablolar ?? [d.e.tablo]) {
				db.exec(`CREATE TABLE ${t.ad} (${t.sutunlar.map((s) => `${s.ad} ${/int|decimal/.test(s.tur) ? "NUMERIC" : "TEXT"}`).join(",")})`);
				const x = db.prepare(`INSERT INTO ${t.ad} VALUES (${t.sutunlar.map(() => "?").join(",")})`);
				for (const r of t.satirlar) x.run(...r);
			}
			const metin = kod.join("\n").replace(/\bN'/g, "'").replace(/\bdbo\./gi, "");
			const satir = /^\s*(SELECT|WITH)/i.test(metin) ? db.prepare(metin).all() : (db.exec(metin), (d.e.tablolar ?? [d.e.tablo]).map((t) => db.prepare(`SELECT * FROM ${t.ad}`).all()));
			return JSON.stringify(satir.map((r) => Object.values(r)));
		} finally { db.close(); }
	};
	let asil;
	try { asil = kos(d.asil); } catch (x) { calisamayan.push(`${d.yer} (${x.message})`); continue; }
	// Doğru yazım çalışıp yeni yazım çalışmıyorsa kural yanlıştır.
	if (/\bCONVERT\(/i.test(d.kod.join())) { calisamayan.push(`${d.yer} (CONVERT yalnız SQL Server'da)`); continue; }
	try { const yeni = kos(d.kod); calisan++; if (yeni !== asil) hatalar.push(`${d.yer}: sonuç farklı`); } catch (x) { hatalar.push(`${d.yer}: ${x.message}`); }
}
if (calisan + calisamayan.length !== sql.size) hatalar.push("SQL sayımı eksik veya tekrarlı");
for (const h of hatalar) console.error(h);
if (process.argv.includes("--liste")) for (const d of [...cpp.values(), ...sql.values()]) console.log(d.yer);
if (process.argv.includes("--liste")) for (const d of calisamayan) console.log("SQLite çalıştıramadı:", d);
console.log(`${denenen} yazım denendi. Yeni kabul: ${cpp.size} C++ (${programlar.length} çalıştırıldı), ${sql.size} SQL (${calisan} çalıştırıldı, ${calisamayan.length} SQLite'ta çalışmaz). ${hatalar.length} uyuşmazlık.`);
process.exit(hatalar.length ? 1 : 0);
