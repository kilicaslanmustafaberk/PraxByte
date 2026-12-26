// Algoritma karşılaştırma ve konsol şekilleri ekranlarındaki C++ kodunu derler; sayımları ve çıktıyı ekranın
// hesabıyla karşılaştırır (0.9.4). Kullanım: node tools/egitim/arac-dogrula.mjs [llvm-mingw]
import { execFile, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { BOYLAR, DUZENLER, diziYap, SIRALAMALAR } from "../../apps/desktop/src/lessons/algoritma.ts";
import { SEKILLER, sekilCiz, sekilKodu } from "../../apps/desktop/src/lessons/sekiller.ts";

const calistir = promisify(execFile);
const llvm = process.argv[2] ?? join(import.meta.dirname, "../../research/cpp-lab/arac/llvm-mingw-20261215-ucrt-x86_64");
const is = mkdtempSync(join(tmpdir(), "pb-arac-"));
const hatalar = [];
let denetim = 0;
async function derle(ad, kod) {
	const [cpp, exe] = [join(is, `${ad}.cpp`), join(is, `${ad}.exe`)];
	writeFileSync(cpp, kod);
	await calistir(join(llvm, "bin/clang-23.exe"), ["--no-default-config", "--driver-mode=g++", "--target=x86_64-w64-mingw32", "-rtlib=compiler-rt", "-unwindlib=libunwind", "-stdlib=libc++", "-fuse-ld=lld", "-static", "-std=c++20", "-Wall", "-Wextra", "-Werror", "-pedantic-errors", "-o", exe, cpp], { windowsHide: true, timeout: 60_000 });
	return exe;
}
const kos = (exe, girdi = "") => spawnSync(exe, { input: girdi, encoding: "utf8", windowsHide: true, timeout: 5000 }).stdout;
const esit = (ad, a, b) => { denetim++; if (a !== b) hatalar.push(`${ad}: ${JSON.stringify(a)} / ${JSON.stringify(b)}`); };
const isler = [
	...SIRALAMALAR.map((s) => async () => {
		const exe = await derle(s.id, `#include <iostream>\n#include <utility>\n#include <vector>\nlong long karsilastirma = 0, yazma = 0;\n${s.kod}\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> d(static_cast<std::size_t>(n));\n    for (int& x : d) std::cin >> x;\n    sirala(d);\n    std::cout << karsilastirma << ' ' << yazma;\n    for (int x : d) std::cout << ' ' << x;\n}\n`);
		for (const duzen of DUZENLER) for (const n of [1, 2, 7, ...BOYLAR]) {
			const d = diziYap(duzen, n);
			const girdi = `${n} ${d.join(" ")}`;
			const c = s.sirala(d);
			esit(`${s.id} ${duzen} ${n}`, kos(exe, girdi), [c.karsilastirma, c.yazma, ...d].join(" "));
		}
	}),
	...SEKILLER.map((s) => async () => {
		// Ekrandaki programın aynısı; yalnız n sabiti girdiden okunur, böylece tek derleme her boyu dener.
		const exe = await derle(s.id, sekilKodu(s, 5).replace("const int n = 5;", "int n; std::cin >> n;"));
		for (let n = 2; n <= 9; n++) esit(`${s.id} ${n}`, kos(exe, String(n)).replaceAll("\r", ""), `${sekilCiz(s, n).join("\n")}\n`);
	}),
];
try {
	await Promise.all(Array.from({ length: 4 }, async () => { for (let f = isler.shift(); f; f = isler.shift()) await f().catch((e) => hatalar.push(String(e.stderr || e.message).slice(0, 600))); }));
} finally { rmSync(is, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
for (const h of hatalar) console.error(h);
console.log(`${SIRALAMALAR.length} sıralama ve ${SEKILLER.length} şekil; ${denetim} karşılaştırma, ${hatalar.length} hata`);
process.exitCode = hatalar.length || !denetim ? 1 : 0;
