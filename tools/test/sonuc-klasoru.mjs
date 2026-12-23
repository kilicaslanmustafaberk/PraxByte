// Her test koşusunun kendi sonuç klasörü vardır; aynı anda çalışan iki koşu birbirinin çıktısını silemez.
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const AD = /^kosu-\d{8}T\d{6}-(\d+)$/;
/// Bitmiş koşulardan en yeni kaç tanesi saklanır.
export const SAKLANAN = 10;

const calisiyor = (pid) => {
	try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; }
};

/// Yeni klasörü açar ve en eski bitmiş koşuları siler. Çalışan koşuya ve tanınmayan adlara dokunmaz.
export function sonucKlasoru(ust, simdi = new Date(), pid = process.pid, saklanan = SAKLANAN) {
	mkdirSync(ust, { recursive: true });
	const biten = readdirSync(ust).filter((f) => AD.test(f) && !calisiyor(Number(AD.exec(f)[1]))).sort();
	for (const f of biten.slice(0, Math.max(0, biten.length - saklanan + 1))) {
		try { rmSync(join(ust, f), { recursive: true, force: true }); } catch {}
	}
	const zaman = simdi.toISOString().replace(/[-:]|\.\d+Z$/g, "");
	const klasor = join(ust, `kosu-${zaman}-${pid}`);
	mkdirSync(klasor);
	return klasor;
}
