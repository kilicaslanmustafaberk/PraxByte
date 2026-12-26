// C++ öğrenci paketinin kurma, onarma, reddetme ve kaldırma denemesi (0.9.5). Yönetici izni
// istemez: Program Files yerine geçici bir klasör kullanılır. Bu sınama gerçek Program Files
// kurulumunun kanıtı değildir; orada yalnız izinlerin sahibi ve klasörün yeri değişir.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, linkSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const kok = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const paket = join(kok, "research/cpp-lab/arac/cpp-wasi-35");
const is = mkdtempSync(join(tmpdir(), "pb-paket-kurulum-"));
after(() => rmSync(is, { recursive: true, force: true }));
const atla = existsSync(join(paket, "praxbyte-paket.txt")) ? false : "WASI araştırma paketi yok";

const calistir = (betik, ...arg) => {
	const r = spawnSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(kok, "crates/cpplab/kur", betik), "-Tur", "Wasi", ...arg], { encoding: "utf8", windowsHide: true });
	return { kod: r.status, metin: r.stdout + r.stderr };
};
/** Büyük dosyaları kopyalamadan değiştirilebilir kaynak: sabit bağlantılar, değişen dosya ayrı yazılır. */
const kaynakKopya = (ad) => {
	const hedef = join(is, ad);
	const gez = (a, b) => {
		mkdirSync(b, { recursive: true });
		for (const e of readdirSync(a, { withFileTypes: true }))
			if (e.isDirectory()) gez(join(a, e.name), join(b, e.name));
			else try { linkSync(join(a, e.name), join(b, e.name)); } catch { cpSync(join(a, e.name), join(b, e.name)); }
	};
	gez(paket, hedef);
	return hedef;
};
const degistir = (yol, veri) => { rmSync(yol); writeFileSync(yol, veri); };

test("bozuk, eksik ve fazla dosyalı paket kurulmaz", { skip: atla }, () => {
	const k = kaynakKopya("bozuk");
	const kur = (sina) => {
		const r = calistir("Kur-CppPaketi.ps1", "-Kaynak", k, "-SinamaKoku", join(is, "red"));
		assert.equal(r.kod, 8, r.metin);
		assert.match(r.metin, sina);
		assert.ok(!existsSync(join(is, "red/PraxByte/Toolchains/cpp-wasi-35")));
		assert.ok(!existsSync(join(is, "red/PraxByte/Toolchains/cpp-wasi-35.kuruluyor")));
	};
	const surum = readFileSync(join(k, "VERSION"));
	degistir(join(k, "VERSION"), "x".repeat(surum.length));
	kur(/VERSION/);
	rmSync(join(k, "VERSION"));
	kur(/1 dosya eksik/);
	writeFileSync(join(k, "VERSION"), surum);
	writeFileSync(join(k, "fazla.dll"), "x");
	kur(/fazla\.dll/);
	rmSync(join(k, "fazla.dll"));
	const b = join(k, "praxbyte-paket.txt");
	degistir(b, `${readFileSync(b, "utf8")}\n`);
	const r = calistir("Kur-CppPaketi.ps1", "-Kaynak", k, "-SinamaKoku", join(is, "red"));
	assert.equal(r.kod, 4, r.metin);
});

test("kurulur, onarılır, yarım kalan değişim geri alınır ve kaldırılır", { skip: atla }, () => {
	const pf = join(is, "Program Files Taklidi");
	const ust = join(pf, "PraxByte/Toolchains");
	const hedef = join(ust, "cpp-wasi-35");
	const kur = (...a) => calistir("Kur-CppPaketi.ps1", "-Kaynak", paket, "-SinamaKoku", pf, ...a);
	let r = kur();
	assert.equal(r.kod, 0, r.metin);
	assert.match(r.metin, /\(1616 dosya /);
	assert.equal(kur().kod, 6);
	// Kurulu paket bozulursa onarım yenisini koyar.
	writeFileSync(join(hedef, "VERSION"), "bozuk");
	r = kur("-Onar");
	assert.equal(r.kod, 0, r.metin);
	assert.deepEqual(readFileSync(join(hedef, "VERSION")), readFileSync(join(paket, "VERSION")));
	// Değişim iki yeniden adlandırma arasında kesilmiş gibi: eski paket yerine döner.
	renameSync(hedef, `${hedef}.eski`);
	r = kur();
	assert.equal(r.kod, 6, r.metin);
	assert.deepEqual(readdirSync(ust), ["cpp-wasi-35"]);
	writeFileSync(join(pf, "PraxByte/baska.txt"), "kalsın");
	r = calistir("Kaldir-CppPaketi.ps1", "-SinamaKoku", pf);
	assert.equal(r.kod, 0, r.metin);
	assert.deepEqual(readdirSync(join(pf, "PraxByte")), ["baska.txt"]);
});

test("yönetici izni olmadan Program Files'a kurulmaz", { skip: atla }, () => {
	const r = calistir("Kur-CppPaketi.ps1", "-Kaynak", paket);
	assert.equal(r.kod, 2, r.metin);
	const pf = join(process.env.ProgramFiles, "PraxByte");
	assert.equal(calistir("Kur-CppPaketi.ps1", "-Kaynak", paket, "-SinamaKoku", pf).kod, 5);
});
