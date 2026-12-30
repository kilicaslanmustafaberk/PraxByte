// Sözlükteki C++ örneklerini gerçek derleyiciyle derler, çalıştırır ve yorumda yazan çıktıyla karşılaştırır (0.9.5).
// Çalıştırma: node tools/egitim/cpp-sozluk.mjs [--llvm <klasör>] [--yalniz <terim>]
// Paket yoksa "doğrulama yapılmadı" diyerek 3 koduyla çıkar. Yalnız uygulamayla gelen sabit örnekler
// derlenir; öğrencinin kodu buraya gelmez. Dosyalar geçici klasörde tutulur ve sonunda silinir.
//
// Örnek biçimi: `main` yazılmışsa olduğu gibi derlenir. Yazılmamışsa ilk boş satırdan önceki bölüm dosya
// düzeyine, sonrası `main` içine konur. `std::cout` satırının sonundaki yorum o satırın çıktısıdır; çıktı
// olmayan açıklama ayrı satıra yazılır. Yorumu olmayan örneklerin yalnız derlenmesi denetlenir.
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { join } from "node:path";
import { CPP_TERIMLERI } from "../../apps/desktop/src/lessons/terimCpp.ts";

const arg = process.argv.slice(2);
const deger = (ad) => (arg.includes(ad) ? arg[arg.indexOf(ad) + 1] : null);
const PAKET = deger("--llvm") || process.env.PRAXBYTE_LLVM_MINGW ||
	join(import.meta.dirname, "../../research/cpp-lab/arac/llvm-mingw-20261215-ucrt-x86_64");
const CLANG = ["clang++.exe", "clang.exe"].map((a) => join(PAKET, "bin", a)).find(existsSync);
if (!CLANG) {
	console.log("Doğrulama yapılmadı: LLVM-MinGW paketi bulunamadı.");
	process.exit(3);
}
const BASLIKLAR = ["algorithm", "array", "cctype", "cmath", "cstdint", "deque", "fstream", "functional", "iostream", "list", "map", "memory", "numeric", "optional", "queue", "ranges", "set", "sstream", "stack", "stdexcept", "string", "type_traits", "unordered_map", "unordered_set", "utility", "variant", "vector"]
	.map((b) => `#include <${b}>`).join("\n");

const kaliplar = (k) => {
	if (/\bint main\(/.test(k)) return [k];
	const eklenen = k.split("\n").filter((s) => /^#include/.test(s)).join("\n");
	const s = k.split("\n").filter((x) => !/^#include/.test(x)).join("\n");
	const i = s.indexOf("\n\n");
	const bas = `${BASLIKLAR}\n${eklenen}\n`;
	if (i > 0) return [`${bas}${s.slice(0, i)}\nint main() {\n${s.slice(i)}\n}\n`];
	return [`${bas}int main() {\n${s}\n}\n`, `${bas}${s}\nint main() {}\n`];
};
const beklenen = (k) => k.split("\n").flatMap((s) => {
	const m = /std::cout.*[;})]\s*\/\/ (.+)$/.exec(s);
	return m ? [m[1]] : [];
});
const calistir = (exe, a, cwd) => new Promise((r) =>
	execFile(exe, a, { cwd, timeout: 60_000, windowsHide: true, env: { ...process.env, PATH: `${join(PAKET, "bin")};${process.env.PATH}` } }, (hata, cikti, ileti) => r({ hata, cikti, ileti })));
const sade = (s) => s.replace(/\s+/g, " ").trim();

const klasor = mkdtempSync(join(tmpdir(), "praxbyte-sozluk-"));
const hatalar = [];
let derlenen = 0;
let ciktili = 0;
const isler = Object.entries(CPP_TERIMLERI).filter(([k]) => !deger("--yalniz") || k === `cpp|${deger("--yalniz")}`);
let sira = 0;
async function isci() {
	while (sira < isler.length) {
		const no = sira++;
		const [ad, t] = isler[no];
		const exe = join(klasor, `${no}.exe`);
		let ileti = "";
		let tamam = false;
		for (const kod of kaliplar(t.ornek)) {
			writeFileSync(join(klasor, `${no}.cpp`), kod);
			const d = await calistir(CLANG, ["--driver-mode=g++", /<expected>/.test(kod) ? "-std=c++23" : "-std=c++20", "-pedantic-errors", "-static", `${no}.cpp`, "-o", exe], klasor);
			if (!d.hata) {
				tamam = true;
				break;
			}
			ileti ||= d.ileti.split("\n").find((s) => /error/.test(s)) ?? String(d.hata.message);
		}
		if (!tamam) {
			hatalar.push(`${ad}: derlenmedi: ${ileti}`);
			continue;
		}
		derlenen++;
		const b = beklenen(t.ornek);
		if (!b.length) continue;
		const c = await calistir(exe, [], klasor);
		if (c.hata) hatalar.push(`${ad}: çalışmadı: ${c.hata.message.split("\n")[0]}`);
		else if (sade(c.cikti) !== sade(b.join(" "))) hatalar.push(`${ad}: beklenen "${sade(b.join(" "))}", çıkan "${sade(c.cikti)}"`);
		else ciktili++;
	}
}
try {
	await Promise.all(Array.from({ length: Math.min(6, Math.max(1, cpus().length - 2)) }, isci));
} finally {
	rmSync(klasor, { recursive: true, force: true, maxRetries: 5 });
}
for (const h of hatalar) console.log("KALDI", h);
console.log(`Derlenen ${derlenen}/${isler.length} · çıktısı doğrulanan ${ciktili} · hata ${hatalar.length}`);
process.exit(hatalar.length ? 1 : 0);
