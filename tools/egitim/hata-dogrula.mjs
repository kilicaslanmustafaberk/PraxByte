// Hata rehberinin örneklerini gerçek araçlarla sınar: C++ paketteki WASI derleyicisiyle, Assembly NASM ile.
// Yanlış örnek yazılan maddeyi vermeli, düzgün örnek hatasız ve o uyarı olmadan çevrilmelidir. Program çalıştırılmaz.
// PraxByte ön denetimine (DENETIM:) ait Assembly maddeleri burada denenmez; onları Rust birim testleri kapsar.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { HATA_REHBERI, hataMaddesi } from "../../apps/desktop/src/cpplab/hataRehberi.ts";
import { ASM_HATALARI, asmHatasi } from "../../apps/desktop/src/lab/hataRehberi.ts";
import { WASI_DIR, wasiDerle } from "./wasi-arac.mjs";

const hedef = fileURLToPath(new URL("../../apps/desktop/src-tauri/target/", import.meta.url));
const aday = existsSync(hedef) ? readdirSync(hedef).filter((d) => /^aday-/.test(d)).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).at(-1) : null;
const nasm = process.env.PRAXBYTE_NASM || join(hedef, aday ?? "", "nasm/nasm.exe");
if (!existsSync(nasm) || !existsSync(WASI_DIR)) {
	console.log("Doğrulama yapılmadı: NASM ya da WASI paketi bulunamadı.");
	process.exit(3);
}
const kok = mkdtempSync(join(tmpdir(), "pb-hata-"));
const sorunlar = [];
let sayac = 0;
const iletiler = (s) => s.replace(/\r/g, "").split("\n").map((l) => /^(?:main\.cpp:\d+:\d+: |wasm-ld(?:\.exe)?: )(?:fatal )?(error|warning): (.*?)(?: \[-W[^\]]*\])?$/.exec(l)).filter(Boolean).map((m) => ({ uyari: m[1] === "warning", ileti: m[2] }));
async function cpp(ad, m, kod) {
	sayac++;
	const k = join(kok, ad);
	mkdirSync(k);
	writeFileSync(join(k, "main.cpp"), m.tam ? `${kod}\n` : `#include <iostream>\n#include <string>\n#include <vector>\nint main() {\n${kod}\n}\n`);
	try {
		await wasiDerle(k, "main");
		// Başarılı derlemenin uyarıları wasiDerle'den dönmez; yalnız uyarı maddelerinde yeniden okunur.
		return { ok: true, l: [] };
	} catch (e) {
		if (e.code === "ENOENT") throw e;
		return { ok: false, l: iletiler(String(e.stderr)), ham: String(e.stderr).slice(0, 300) };
	}
}
/** Uyarılar için yalnız derleme adımı (bağlama yok). */
async function uyarilar(ad) {
	const { WASI_FLAGS } = await import("./wasi-arac.mjs");
	const { execFile } = await import("node:child_process");
	return new Promise((bitti) => execFile(`${WASI_DIR}/bin/clang.exe`, [...WASI_FLAGS, "main.cpp", "-o", "u.o"], { cwd: join(kok, ad), windowsHide: true, timeout: 60_000 }, (_, __, err) => bitti(iletiler(err))));
}
// main eksikliğini derleyici değil uygulamanın kendi denetimi bildirir (cpp-hata-rehberi.mjs sınar).
const isler = HATA_REHBERI.filter((m) => m.id !== "main-yok").map((m, i) => async () => {
	const y = await cpp(`${i}y`, m, m.yanlis);
	const d = await cpp(`${i}d`, m, m.dogru);
	const yl = y.ok ? await uyarilar(`${i}y`) : y.l;
	const dl = d.ok ? await uyarilar(`${i}d`) : d.l;
	const b = yl.find((x) => hataMaddesi(x.ileti)?.id === m.id);
	if (!b) sorunlar.push(`${m.id}: yanlış örnek başka ileti verdi: ${yl.map((x) => `${x.ileti} → ${hataMaddesi(x.ileti)?.id}`).join(" | ") || `ileti yok ${y.ham ?? ""}`}`);
	else if (b.uyari !== !!m.uyari) sorunlar.push(`${m.id}: ${b.uyari ? "uyarı" : "hata"} geldi`);
	if (!d.ok || dl.some((x) => hataMaddesi(x.ileti)?.id === m.id)) sorunlar.push(`${m.id}: düzgün örnekte ileti: ${dl[0]?.ileti}`);
});
function asm(kod) {
	sayac++;
	writeFileSync(join(kok, "a.asm"), `[bits 16]\n[cpu 8086]\n[org 100h]\n${kod}\n`);
	const r = spawnSync(nasm, ["-a", "-f", "bin", "-o", "a.bin", "a.asm"], { cwd: kok, encoding: "utf8", windowsHide: true, timeout: 20_000 });
	return { ok: r.status === 0, l: r.stderr.replace(/\r/g, "").split("\n").map((x) => /^a\.asm:\d+: (.*)$/.exec(x)?.[1]).filter(Boolean) };
}
try {
	for (const m of ASM_HATALARI) {
		const d = asm(m.dogru);
		if (!d.ok || d.l.length) sorunlar.push(`${m.id}: düzgün örnek: ${d.l.join(" | ")}`);
		if (m.kalip.source.startsWith("^DENETIM")) continue;
		const y = asm(m.yanlis);
		if (!y.l.some((x) => asmHatasi(x)?.id === m.id)) sorunlar.push(`${m.id}: yanlış örnek: ${y.l.map((x) => `${x} → ${asmHatasi(x)?.id}`).join(" | ") || "ileti yok"}`);
		if (y.ok !== !!m.uyari) sorunlar.push(`${m.id}: ${y.ok ? "yalnız uyarı" : "hata"} geldi`);
	}
	await Promise.all(Array.from({ length: Math.max(2, Math.min(6, availableParallelism() - 2)) }, async () => { for (let f = isler.shift(); f; f = isler.shift()) await f(); }));
} finally { rmSync(kok, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
for (const s of sorunlar) console.error(s);
console.log(`${HATA_REHBERI.length} C++ ve ${ASM_HATALARI.length} Assembly maddesi, ${sayac} çeviri; ${sorunlar.length} sorun. SQL Server iletileri denenmedi.`);
process.exitCode = sorunlar.length ? 1 : 0;
