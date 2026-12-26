// Diller arası karşılaştırmadaki C++ örneklerini derleyip çalıştırır, sonucu ekrandakiyle karşılaştırır; sözlüğün
// 0.9.4 C++ örneklerinin de derlendiğini denetler. Python ve C örnekleri gerçek yorumlayıcıda ve derleyicide,
// yeni konuların JavaScript örnekleri Node içinde koşar (0.9.8). Kullanım: node tools/egitim/karsilastirma-dogrula.mjs [llvm-mingw]
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { KARSILASTIRMALAR } from "../../apps/desktop/src/lessons/karsilastirmalar.ts";
import { YENI_KARSILASTIRMALAR } from "../../apps/desktop/src/lessons/karsilastirmalar-pyc.ts";
import { TERIM_EKLERI } from "../../apps/desktop/src/lessons/terimEkleri.ts";

const calistir = promisify(execFile);
const llvm = process.argv[2] ?? join(import.meta.dirname, "../../research/cpp-lab/arac/llvm-mingw-20261215-ucrt-x86_64");
const is = mkdtempSync(join(tmpdir(), "pb-kars-"));
const BASLIK = ["algorithm", "array", "cctype", "climits", "compare", "fstream", "functional", "iostream", "limits", "map", "memory", "numeric", "optional", "queue", "set", "sstream", "stack", "stdexcept", "string", "unordered_map", "utility", "variant", "vector"].map((x) => `#include <${x}>`).join("\n");
const hatalar = [];
const YENI = new Set(YENI_KARSILASTIRMALAR.map((k) => k.id));
async function derle(ad, kod, sonuc) {
	const tam = kod.includes("int main()") ? kod : `int main() {\n${kod}\n}`;
	const cpp = join(is, `${ad}.cpp`);
	const exe = join(is, `${ad}.exe`);
	writeFileSync(cpp, `${BASLIK}\n${tam}\n`);
	try {
		await calistir(join(llvm, "bin/clang-23.exe"), ["--no-default-config", "--driver-mode=g++", "--target=x86_64-w64-mingw32", "-rtlib=compiler-rt", "-unwindlib=libunwind", "-stdlib=libc++", "-fuse-ld=lld", "-static", "-std=c++20", "-Wall", "-Wextra", "-Wno-unused", "-pedantic-errors", ...(sonuc === undefined ? ["-fsyntax-only"] : ["-o", exe]), cpp], { windowsHide: true, timeout: 60_000 });
		if (sonuc === undefined) return;
		const { stdout } = await calistir(exe, { cwd: is, encoding: "utf8", timeout: 5000, windowsHide: true });
		if (stdout !== sonuc) hatalar.push(`${ad}: ${JSON.stringify(stdout)} / ${JSON.stringify(sonuc)}`);
	} catch (e) { hatalar.push(`${ad}: ${String(e.stderr || e.message).slice(0, 600)}`); }
}
const temiz = (s) => s.replaceAll("\r\n", "\n").replace(/\n$/, "");
const C_BASLIK = ["ctype", "stdio", "stdlib", "string"].map((x) => `#include <${x}.h>`).join("\n");
async function digerDil(id, dil, { kod, sonuc }) {
	const d = join(is, `${dil}-${id}`);
	mkdirSync(d);
	const metin = kod.join("\n");
	const sec = { cwd: d, encoding: "utf8", timeout: 20_000, windowsHide: true };
	try {
		let cikti;
		if (dil === "python") ({ stdout: cikti } = await calistir("python", ["-I", "-X", "utf8", "-c", metin], sec));
		else if (dil === "javascript") ({ stdout: cikti } = await calistir(process.execPath, ["-e", metin], sec));
		else {
			const tam = metin.includes("int main(void)") ? metin : `int main(void) {\n${metin}\n}`;
			writeFileSync(join(d, "main.c"), `${C_BASLIK}\n${tam}\n`);
			// Uyarılar da hatadır; yalnız kasıtlı taşma örneğindeki daraltma serbesttir.
			await calistir(join(llvm, "bin/clang-23.exe"), ["--no-default-config", "--target=x86_64-w64-mingw32", "-rtlib=compiler-rt", "-fuse-ld=lld", "-static", "-std=c17", "-Wall", "-Wextra", "-Werror", "-pedantic-errors", "-Wno-tautological-compare", "-o", join(d, "a.exe"), "main.c"], { ...sec, timeout: 60_000 });
			({ stdout: cikti } = await calistir(join(d, "a.exe"), sec));
		}
		if (temiz(cikti) !== sonuc) hatalar.push(`${dil} ${id}: ${JSON.stringify(cikti)} / ${JSON.stringify(sonuc)}`);
	} catch (e) { hatalar.push(`${dil} ${id}: ${String(e.stderr || e.message).slice(0, 600)}`); }
}
const digerleri = KARSILASTIRMALAR.flatMap((k) => ["python", "c", ...(YENI.has(k.id) ? ["javascript"] : [])].flatMap((dil) => k.diller[dil]?.kod ? [[k.id, dil, k.diller[dil]]] : []));
const terimler = Object.entries(TERIM_EKLERI).filter(([k, t]) => k.startsWith("cpp|") && t.ornek);
const isler = [
	...KARSILASTIRMALAR.map((k) => () => derle(k.id, k.diller.cpp.kod.join("\n"), k.diller.cpp.sonuc)),
	...digerleri.map((x) => () => digerDil(...x)),
	...terimler.map(([, t], i) => () => derle(`terim-${i}`, t.ornek)),
];
try {
	await Promise.all(Array.from({ length: Math.max(2, Math.min(6, availableParallelism() - 2)) }, async () => { for (let f = isler.shift(); f; f = isler.shift()) await f(); }));
} finally { rmSync(is, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
for (const h of hatalar) console.error(h);
console.log(`${KARSILASTIRMALAR.length} karşılaştırma, ${digerleri.length} Python/C/JavaScript örneği, ${terimler.length} sözlük örneği; ${hatalar.length} hata. T-SQL örnekleri SQL Server'da denenmedi.`);
process.exitCode = hatalar.length ? 1 : 0;
