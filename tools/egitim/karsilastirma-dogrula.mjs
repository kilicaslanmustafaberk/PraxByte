// Diller arası karşılaştırmadaki C++ örneklerini derleyip çalıştırır, sonucu ekrandakiyle karşılaştırır.
// Kullanım: node tools/egitim/karsilastirma-dogrula.mjs [llvm-mingw klasörü]
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { KARSILASTIRMALAR } from "../../apps/desktop/src/lessons/karsilastirmalar.ts";

const llvm = process.argv[2] ?? join(import.meta.dirname, "../../research/cpp-lab/arac/llvm-mingw-20261215-ucrt-x86_64");
const is = mkdtempSync(join(tmpdir(), "pb-kars-"));
try {
	for (const k of KARSILASTIRMALAR) {
		const { kod, sonuc } = k.diller.cpp;
		const govde = kod.join("\n");
		const tam = govde.includes("int main()") ? govde : `int main() {\n${govde}\n}`;
		writeFileSync(join(is, "a.cpp"), `#include <iostream>\n#include <stdexcept>\n#include <string>\n#include <vector>\n${tam}\n`);
		execFileSync(join(llvm, "bin/clang-23.exe"), ["--no-default-config", "--driver-mode=g++", "--target=x86_64-w64-mingw32", "-rtlib=compiler-rt", "-unwindlib=libunwind", "-stdlib=libc++", "-fuse-ld=lld", "-static", "-std=c++20", "-Wall", "-Wextra", "-pedantic-errors", "-o", join(is, "a.exe"), join(is, "a.cpp")], { windowsHide: true });
		assert.equal(execFileSync(join(is, "a.exe"), { encoding: "utf8", timeout: 5000 }), sonuc, k.id);
	}
	console.log(`GEÇTİ  ${KARSILASTIRMALAR.length} C++ örneği. T-SQL örnekleri SQL Server'da denenmedi.`);
} finally { rmSync(is, { recursive: true, force: true }); }
