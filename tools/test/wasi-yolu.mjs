import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

// Yalnız gizli öğrenci kabulü. Paketin kendisi ve AppContainer izinleri değişmez.
export async function ogrenciYolu(kok, env, calistir, subst = (...args) =>
	execFileSync(join(process.env.SystemRoot, "System32", "subst.exe"), args, { windowsHide: true, encoding: "utf8" })) {
	const paket = resolve(kok, "research/cpp-lab/arac/cpp-wasi-35");
	const verilen = env.PRAXBYTE_WASI_PAKET;
	if (verilen && resolve(verilen).toLowerCase() !== paket.toLowerCase()) return calistir(env);
	if (!verilen && existsSync(join(process.env.ProgramFiles, "PraxByte/Toolchains/cpp-wasi-35"))) return calistir(env);
	if (!existsSync(join(paket, "praxbyte-paket.txt"))) throw Error("WASI araştırma paketi eksik.");
	const hedef = dirname(paket);
	for (const harf of ["W:", "V:", "U:", "T:"]) {
		try { subst(harf, hedef); } catch { continue; } // Dolu sürücüyü değiştirme.
		try {
			return await calistir({ ...env, PRAXBYTE_WASI_PAKET: join(harf + "\\", basename(paket)) });
		} finally {
			const bizden = subst().split(/\r?\n/).some(s => s.toLowerCase() === (harf + "\\: => " + hedef).toLowerCase());
			if (!bizden) throw Error(harf + " eşlemesi değişti, kaldırılmadı.");
			subst(harf, "/D");
		}
	}
	throw Error("WASI sınaması için boş geçici sürücü bulunamadı.");
}
