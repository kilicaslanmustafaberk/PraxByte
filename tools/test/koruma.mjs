// Testlerin gerçek öğrenci verisine ulaşmasını önleyen tek kapı (0132).
//
// Bir klasör ancak içinde ya da üstünde `.praxbyte-sinama` işareti varsa sınama alanıdır. İşaretin içinde klasörün
// kendi tam yolu yazar; başka yere kopyalanan işaret ve dışarıyı gösteren bağlantı geçersizdir. İşareti yalnız bu
// dosya, yalnız boş ya da yeni bir klasöre koyar. Uygulama aynı kuralı kendi içinde de uygular (src/sinama.rs):
// PRAXBYTE_SINAMA=1 iken işaretsiz klasörü ve varsayılan (gerçek) klasörü kullanmaz.
//   node tools/test/koruma.mjs <yeni klasör>   ayrı bir model ya da MySQL sınama klasörü hazırlar
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

export const ISARET = ".praxbyte-sinama";
export const DEPOLAR = ["PRAXBYTE_VERI_KLASORU", "PRAXBYTE_AYAR_KLASORU", "PRAXBYTE_MODEL_KLASORU", "PRAXBYTE_SQL_KLASORU"];
const KIMLIK = JSON.parse(readFileSync(new URL("../../apps/desktop/src-tauri/tauri.conf.json", import.meta.url), "utf8")).identifier;

const ustler = (p) => { const l = [p]; while (dirname(p) !== p) l.push((p = dirname(p))); return l; };
const gercekYol = (p) => realpathSync.native(ustler(resolve(p)).find((x) => existsSync(x)));
const ayni = (a, b) => a.toLowerCase() === b.toLowerCase();
/// Uygulamanın bu Windows hesabındaki gerçek klasörleri.
const gercekler = () => [process.env.APPDATA, process.env.LOCALAPPDATA].filter(Boolean).map((k) => join(k, KIMLIK));
const icinde = (p, k) => `${p}${sep}`.toLowerCase().startsWith(`${k}${sep}`.toLowerCase());

export function sinamaMi(yol) {
	const g = gercekYol(yol);
	if (gercekler().some((k) => icinde(g, existsSync(k) ? realpathSync.native(k) : k))) return false;
	return ustler(g).some((k) => {
		try { return ayni(realpathSync.native(readFileSync(join(k, ISARET), "utf8").trim()), k); } catch { return false; }
	});
}

/// Boş ya da yeni klasörü sınama alanı yapar. Dolu klasör işaretlenmez: içinde gerçek veri olabilir.
export function isaretle(yol) {
	const k = resolve(yol);
	mkdirSync(k, { recursive: true });
	if (readdirSync(k).length) throw Error(`Dolu klasör sınama alanı yapılamaz: ${k}`);
	const g = realpathSync.native(k);
	if (gercekler().some((x) => icinde(g, x))) throw Error(`Uygulamanın gerçek klasörü sınama alanı yapılamaz: ${k}`);
	writeFileSync(join(g, ISARET), g);
	return k;
}

/// Uygulamaya verilecek ortam. Verilen her depo denetlenir; verilmeyen, `bos` altında olmayan bir yere bağlanır ki
/// sınama kipini bilmeyen eski sürümler de gerçek modele ve SQL klasörüne düşmesin.
export function sinamaOrtami(env, bos) {
	if (!sinamaMi(bos)) throw Error(`Sınama alanı değil: ${bos}. Testi tools/test/calistir.mjs ile çalıştır.`);
	const o = { ...env, PRAXBYTE_SINAMA: "1" };
	for (const ad of DEPOLAR) {
		if (!o[ad]) o[ad] = join(bos, `verilmedi-${ad.split("_")[1].toLowerCase()}`);
		else if (!sinamaMi(o[ad])) throw Error(`${ad} bir sınama alanı değil: ${o[ad]}`);
	}
	return o;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	if (!process.argv[2]) throw Error("Yeni klasörün yolu verilmeli.");
	console.log(`Sınama alanı: ${isaretle(process.argv[2])}`);
}
