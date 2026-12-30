// Teknik İngilizce modüllerindeki her iletiyi gerçekten üretir (0137): C++ uygulamanın WASI derleyicisiyle, Python
// uygulamanın Pyodide'siyle, JavaScript Node ile. Kodlar projenin kendi kısa örnekleridir.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { WASI_DIR, WASI_FLAGS } from "./wasi-arac.mjs";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "../../apps/desktop/src");
const { INGILIZCE_MODULLERI } = await import(pathToFileURL(join(SRC, "lessons/ingilizce.ts")).href);
const { loadPyodide } = await import(pathToFileURL(join(dirname(createRequire(join(SRC, "x.js")).resolve("pyodide")), "pyodide.mjs")).href);
const py = await loadPyodide();
const klasor = mkdtempSync(join(tmpdir(), "pb-ingilizce-"));
const uret = {
	cpp(kod) {
		writeFileSync(join(klasor, "main.cpp"), `${kod}\n`);
		const r = spawnSync(`${WASI_DIR}/bin/clang.exe`, [...WASI_FLAGS, "main.cpp", "-o", "main.o"], { cwd: klasor, encoding: "utf8", windowsHide: true, timeout: 60_000 });
		return r.stderr;
	},
	python(kod) {
		try {
			py.runPython(kod, { globals: py.globals.get("dict")() });
			return "";
		} catch (e) {
			return String(e.message);
		}
	},
	javascript(kod) {
		const r = spawnSync(process.execPath, ["--input-type=module", "-e", kod], { encoding: "utf8", windowsHide: true, timeout: 20_000 });
		return r.stderr;
	},
};
let hata = 0;
let sayi = 0;
try {
	for (const m of INGILIZCE_MODULLERI)
		for (const d of m.iletiler) {
			sayi++;
			const cikan = uret[d.dil](d.kod);
			// Satırın sonunda uyarı adı ([-Wreturn-type]) gelebilir; iletinin kendisi aynen bulunmalıdır.
			if (cikan.split(/\r?\n/).some((s) => s.replace(/ \[-W[^\]]+\]$/, "").replace(/^.*: (error|warning): /, "") === d.ileti)) continue;
			hata++;
			console.error(`${d.id}: ileti çıkmadı.\n  beklenen: ${d.ileti}\n  çıkan: ${cikan.trim().split("\n").slice(-4).join("\n         ")}`);
		}
} finally {
	rmSync(klasor, { recursive: true, force: true });
}
console.log(`Teknik İngilizce: ${sayi} ileti gerçek araçla üretildi, ${hata} uyuşmazlık.`);
process.exit(hata ? 1 : 0);
