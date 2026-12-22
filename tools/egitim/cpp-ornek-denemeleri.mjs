// 0.7.8B: hazır örneklerin "Kendin dene" sonuçlarını ve dayanıklılığını gerçek derleyiciyle sınar.
// Programlar tanımsız davranışta duracak biçimde (UBSan tuzağı) ve başlatılmamış değişkenler
// bozuk değerle dolacak biçimde derlenir. Yalnız depodaki güvenilir örnekler çalışır.
// Kullanım: node tools/egitim/cpp-ornek-denemeleri.mjs [llvm-mingw klasörü | --wasi]
// --wasi (0.7.10): aynı denemeler öğrenci kodunun hattıyla (WebAssembly) yapılır.
import { execFile } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ORNEK_ANLATIMI } from "../../apps/desktop/src/cpplab/ornekAnlatim.ts";

import { KOSUCU, wasiDerle } from "./wasi-arac.mjs";

const WASI = process.argv[2] === "--wasi";
const kok = fileURLToPath(new URL("../../", import.meta.url));
const llvm = process.argv[2] ?? join(kok, "research/cpp-lab/arac/llvm-mingw-20261215-ucrt-x86_64");
const clang = join(llvm, "bin/clang-23.exe");
const SECENEK = [
	"--no-default-config", "--driver-mode=g++", "--target=x86_64-w64-mingw32", "-rtlib=compiler-rt",
	"-unwindlib=libunwind", "-stdlib=libc++", "-fuse-ld=lld", "-static", "-std=c++20", "-Wall", "-Wextra",
	"-Werror", "-pedantic-errors", "-finput-charset=UTF-8", "-fexec-charset=UTF-8",
	"-fsanitize=signed-integer-overflow,integer-divide-by-zero,shift,float-cast-overflow,bounds,null,return,unreachable,bool,enum,alignment",
	"-fsanitize-trap=all", "-ftrivial-auto-var-init=pattern", "-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_EXTENSIVE",
];
const B = "9223372036854775807";
/** Sınır ve bozuk girdiler: hepsinde program 0 ya da 1 ile, düzgün bitmeli. */
const KOTU = [
	"", " \n", "x", "0", "-1", "1", "2147483647 2147483647", "-2147483648 -1", `${B} ${B}`, `-9223372036854775808 -1 ${B}`,
	`${B} `.repeat(30), "1000000000000 ".repeat(1000), "-1000000000000 ".repeat(1200), "99999999999999999999 1",
	"100\n5", "1e9 1e9", "3.7 2.2", "nan inf", "1000000 1000000 ".repeat(6), "-1000000 1000000 ".repeat(6),
	"20 " + "1000 100000 ".repeat(20), "3 10000 ".repeat(150), "market 1000000\n".repeat(200), "çğış ".repeat(300), "999999.99", "0.00", "1..50", ".50", "1000000000000 100",
];
const is = mkdtempSync(join(tmpdir(), "pb-ornek-"));
const kosu = (exe, args, girdi) =>
	new Promise((r) => {
		if (exe.endsWith(".wasm")) [exe, args] = [KOSUCU, [exe, "--bellek", "64"]];
		const p = execFile(exe, args, { encoding: "utf8", timeout: girdi === undefined ? 60000 : 5000, maxBuffer: 1 << 22, windowsHide: true }, (e, out, err) =>
			r({ kod: e ? (e.killed ? "süre" : e.code) : 0, out: out.replace(/\r\n/g, "\n"), err }));
		p.stdin.on("error", () => {});
		p.stdin.end(girdi ?? "");
	});
let hata = 0;
let deneme = 0;
let kotu = 0;
const kaldi = (m) => {
	hata++;
	console.log(`KALDI  ${m}`);
};
async function derle(ad, kaynak) {
	const cpp = join(is, `${ad}.cpp`);
	const exe = join(is, `${ad}.exe`);
	writeFileSync(cpp, kaynak);
	if (WASI) return wasiDerle(is, ad);
	const r = await kosu(clang, [...SECENEK, cpp, "-o", exe]);
	if (r.kod !== 0) throw Error(r.err.slice(0, 600));
	return exe;
}
try {
	const klasor = join(kok, "crates/cpplab/ornekler");
	const isler = readdirSync(klasor).filter((f) => f.endsWith(".cpp")).map((f) => async () => {
		const ad = f.slice(0, -4);
		const exe = await derle(ad, readFileSync(join(klasor, f), "utf8"));
		for (const x of ORNEK_ANLATIMI[ad]?.dene ?? []) {
			deneme++;
			const r = await kosu(exe, [], x.girdi);
			if (r.out !== `${x.sonuc.join("\n")}\n` || ![0, 1].includes(r.kod))
				kaldi(`${ad} · ${JSON.stringify(x.girdi)}: beklenen ${JSON.stringify(x.sonuc)} gözlenen ${JSON.stringify(r.out)} (${r.kod})`);
		}
		for (const g of KOTU) {
			kotu++;
			const r = await kosu(exe, [], g);
			if (![0, 1].includes(r.kod)) kaldi(`${ad} · ${JSON.stringify(g.slice(0, 50))} → ${r.kod}`);
		}
	});
	// Olumlu denetim: düzenek gerçekten taşmayı ve sınır dışı erişimi yakalıyor mu?
	const kontrol = {
		"kontrol-tasma": "#include <iostream>\nint main() { long long t = 0, x = 0; while (std::cin >> x) t += x; std::cout << t; }\n",
		"kontrol-sinir": "#include <iostream>\nint main() { int d[3] = {}; int i = 0; std::cin >> i; std::cout << d[i]; }\n",
	};
	for (const [ad, kaynak] of Object.entries(kontrol))
		isler.push(async () => {
			const r = await kosu(await derle(ad, kaynak), [], ad === "kontrol-tasma" ? `${B} 1` : "3");
			if ([0, 1].includes(r.kod)) kaldi(`${ad}: tanımsız davranış yakalanmadı`);
			else console.log(`GEÇTİ  ${ad}: hatalı program durduruldu`);
		});
	await Promise.all(Array.from({ length: Math.max(2, availableParallelism() >> 1) }, async () => {
		for (let x = isler.shift(); x; x = isler.shift()) await x().catch((e) => kaldi(String(e)));
	}));
} finally {
	rmSync(is, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
console.log(`${deneme} deneme, ${kotu} sınır girdisi, ${hata} hata`);
process.exit(hata ? 1 : 0);
