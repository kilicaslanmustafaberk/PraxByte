// Derslere eklenen örnekleri (ekAnlatim) gerçek araçlarla sınar: C++ programları WASI derleyicisiyle derlenip
// çalıştırılır ve çıktıları karşılaştırılır; Assembly kaynakları NASM ile (CPU 8086) çevrilir.
// Kullanım: node tools/egitim/ek-dogrula.mjs   NASM: PRAXBYTE_NASM ya da son aday klasörü.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { EK as ASM } from "../../apps/desktop/src/lessons/ekAnlatim/asm.ts";
import { EK as CPP } from "../../apps/desktop/src/lessons/ekAnlatim/cpp.ts";
import { KOSUCU, wasiDerle } from "./wasi-arac.mjs";

const hedef = fileURLToPath(new URL("../../apps/desktop/src-tauri/target/", import.meta.url));
const aday = existsSync(hedef) ? readdirSync(hedef).filter((d) => /^aday-/.test(d)).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).at(-1) : null;
const nasm = process.env.PRAXBYTE_NASM || join(hedef, aday ?? "", "nasm/nasm.exe");
if (!existsSync(nasm)) {
	console.log("Doğrulama yapılmadı: NASM bulunamadı.");
	process.exit(3);
}
const is = mkdtempSync(join(tmpdir(), "pb-ek-"));
const hatalar = [];
let say = 0;
try {
	for (const [id, l] of Object.entries(ASM)) for (const s of l) {
		say++;
		writeFileSync(join(is, "a.asm"), `bits 16\ncpu 8086\n${s.code.join("\n")}\n`);
		const r = spawnSync(nasm, ["-f", "bin", "-o", "a.bin", "a.asm"], { cwd: is, encoding: "utf8", windowsHide: true, timeout: 20_000 });
		if (r.status !== 0 || r.stderr.trim()) hatalar.push(`${id}: ${r.stderr.trim()}`);
	}
	await Promise.all(Object.entries(CPP).flatMap(([id, l]) => l.filter((s) => s.code).map(async (s, i) => {
		say++;
		const d = join(is, `${id}-${i}`);
		mkdirSync(d);
		writeFileSync(join(d, "main.cpp"), s.code.join("\n"));
		try {
			const r = spawnSync(KOSUCU, [await wasiDerle(d, "main"), "--bellek", "64"], { encoding: "utf8", windowsHide: true, timeout: 10_000 });
			if (r.status !== 0 || r.stdout.replace(/\n$/, "") !== s.output.join("\n")) hatalar.push(`${id} / ${s.heading}: çıkış ${r.status}\n${r.stdout}`);
		} catch (e) { hatalar.push(`${id} / ${s.heading}: ${e.stderr ?? e.message}`); }
	})));
} finally {
	rmSync(is, { recursive: true, force: true });
}
for (const h of hatalar) console.log(`KALDI: ${h}`);
console.log(`${say} örnek, ${hatalar.length} hata`);
process.exit(hatalar.length ? 1 : 0);
