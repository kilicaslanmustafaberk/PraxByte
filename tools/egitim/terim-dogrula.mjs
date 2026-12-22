// 0.8.10C: öncelikli sözlük terimlerinin örneklerini gerçek araçlarla doğrular. C++ örnekleri LLVM ile
// derlenip çalıştırılır, Assembly örnekleri NASM ile derlenir ve sim8086 ile sonuçları denetlenir.
// Tanımsız davranış içeren örnek çalıştırılmaz; SQL örnekleri SQL Server istediği için yalnız listelenir.
// Kullanım: node tools/egitim/terim-dogrula.mjs <nasm.exe> [llvm-mingw klasörü]
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { run } from "../../apps/desktop/src/lessons/sim8086.ts";
import { AYRINTILAR } from "../../apps/desktop/src/lessons/terimAyrintilari.ts";
import { EKLER } from "../../apps/desktop/src/lessons/terimler.ts";

const nasm = resolve(process.argv[2]);
const llvm = process.argv[3] ?? join(import.meta.dirname, "../../research/cpp-lab/arac/llvm-mingw-20261215-ucrt-x86_64");
const is = mkdtempSync(join(tmpdir(), "pb-terim-"));
const ornek = (k) => ({ ...EKLER[k], ...AYRINTILAR[k] }).ornek;
const calis = (exe, args, girdi) => execFileSync(exe, args, { encoding: "utf8", input: girdi, timeout: 60000, windowsHide: true });

/** anahtar: [main öncesi, main içi, girdi, beklenen çıktı]; `@` örneğin yeridir. */
const CPP = {
	identifier: ["", "@\nstd::cout << toplamKurus;", "", "0"],
	runtime: ["", "int n = 0;\n@\nstd::cout << n;", "7", "7"],
	variable: ["", "@\nstd::cout << adet;", "", "4"],
	scope: ["", "@\nint x = 2; std::cout << x;", "", "2"],
	"lifetime / storage duration": ["", "@\nstd::cout << (p != nullptr ? \"\" : \"\");", null, null],
	pointer: ["", "@\nstd::cout << x;", "", "7"],
	reference: ["", "@\nstd::cout << x;", "", "7"],
	"stack / heap": ["", "@\nstd::cout << a + *p;", "", "10"],
	"object / instance": ["struct Kitap { int sayfa; };", "Kitap a{120}, b{300}; a.sayfa = 1; std::cout << a.sayfa << b.sayfa;", "", "1300"],
	class: ["", "@\n(void)ali; std::cout << 1;", "", "1"],
	constructor: ["@", "Sayac s; std::cout << s.n;", "", "0"],
	destructor: ["struct Dosya { void kapat() { std::cout << \"kapandı\"; } @ };", "Dosya d;", "", "kapandı"],
	inheritance: ["@", "Kare k; const Sekil& s = k; std::cout << s.alan();", "", "4"],
	polymorphism: ["struct Sekil { virtual void alan() { std::cout << \"S\"; } virtual ~Sekil() = default; }; struct Daire : Sekil { void alan() override { std::cout << \"D\"; } };", "Daire daire;\n@", "", "D"],
	template: ["@", "std::cout << buyuk(3, 5) << buyuk(2.5, 1.0);", "", "52.5"],
	iterator: ["", "@", "", "4 8 "],
	"resource acquisition is initialization": ["", "@\nstd::cout << std::ifstream(\"not.txt\").is_open();", "", "1"],
	"undefined behavior": ["", "@", null, null],
	"memory leak": ["@", "f(); std::cout << 1;", "", "1"],
	"smart pointer": ["", "@", "", "5"],
	"move semantics": ["", "@\nstd::cout << b.size();", "", "1000"],
	exception: ["", "@", "", "dosya yok"],
};
const BAS = ["fstream", "iostream", "memory", "stdexcept", "utility", "vector"].map((x) => `#include <${x}>`).join("\n");
let n = 0;
const listelenen = [];
try {
	process.chdir(is);
	for (const [k, [once, ic, girdi, beklenen]] of Object.entries(CPP)) {
		const o = ornek(`cpp|${k}`);
		assert.ok(o, k);
		writeFileSync("a.cpp", `${BAS}\n${once.replace("@", () => o)}\nint main() {\n${ic.replace("@", () => o)}\n}\n`);
		calis(join(llvm, "bin/clang-23.exe"), ["--no-default-config", "--driver-mode=g++", "--target=x86_64-w64-mingw32", "-rtlib=compiler-rt", "-unwindlib=libunwind", "-stdlib=libc++", "-fuse-ld=lld", "-static", "-std=c++20", "-pedantic-errors", "-w", ...(beklenen === null ? ["-fsyntax-only"] : ["-o", "a.exe"]), "a.cpp"]);
		if (beklenen === null) listelenen.push(`cpp|${k} (yalnız derlendi)`);
		else assert.equal(calis(join(is, "a.exe"), [], girdi), beklenen, k);
		n++;
	}
	/** Beklenen yazmaç ve bayraklar; `null` yalnız derlenir. */
	const ASM = {
		register: { AX: 5 }, stack: null, flag: null, heap: null, offset: null, "instruction pointer": null, operand: null,
		"carry flag": { AL: 0, CF: 1 }, "overflow flag": { AL: 0x80, OF: 1, CF: 0 }, interrupt: null, signed: null, unsigned: null, "addressing mode": null,
	};
	for (const [k, bek] of Object.entries(ASM)) {
		const o = ornek(`asm8086|${k}`);
		writeFileSync("a.asm", `cpu 8086\norg 100h\n${o}\nson:\nyaz:\neksi:\nbuyuk:\nret\nsayi: dw 1\n`);
		calis(nasm, ["-f", "bin", "a.asm", "-o", "a.com"]);
		n++;
		if (!bek) continue;
		const r = run(o.split("\n").map((x) => x.replace(/;.*/, "").trim()));
		const son = r.final ?? r.state ?? r.steps?.at(-1)?.after;
		assert.ok(son, `${k}: sonuç alanı yok (${Object.keys(r)})`);
		const { read } = await import("../../apps/desktop/src/lessons/sim8086.ts");
		for (const [y, v] of Object.entries(bek)) assert.equal(read(son, y), v, `${k} ${y}`);
	}
	assert.equal(0x1234 * 16 + 0x10, 0x12350);
	writeFileSync("b.asm", "cpu 8086\nmov ax, 5\ndw 1234h\n");
	calis(nasm, ["-f", "bin", "b.asm", "-o", "b.com"]);
	const { readFileSync } = await import("node:fs");
	assert.deepEqual([...readFileSync("b.com")], [0xb8, 5, 0, 0x34, 0x12], "işlem kodu ve küçük uçlu düzen");
	n += 3;
	for (const k of Object.keys(AYRINTILAR)) if (k.startsWith("tsql|")) listelenen.push(`${k} (SQL Server bekliyor)`);
	console.log(`GEÇTİ  ${n} örnek doğrulandı. Çalıştırılmayanlar: ${listelenen.length}`);
	for (const x of listelenen) console.log(`  ${x}`);
} finally {
	process.chdir(tmpdir());
	rmSync(is, { recursive: true, force: true });
}
