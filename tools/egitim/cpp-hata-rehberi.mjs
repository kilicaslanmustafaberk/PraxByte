// 0.7.11B: Türkçe hata rehberinin gerçek derleyici çıktısıyla denetimi. Her maddenin yanlış
// örneği o maddenin iletisini vermeli, düzgün örneği hatasız (uyarı maddesinde o uyarı olmadan)
// derlenmeli. Örnekler sabittir ve yalnız derlenir; çalıştırılmaz.
// Kullanım: node tools/egitim/cpp-hata-rehberi.mjs <cpplab-sinama.exe> [--wasi <paket>]
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { HATA_REHBERI, hataMaddesi } from "../../apps/desktop/src/cpplab/hataRehberi.ts";

const exe = resolve(process.argv[2]);
const wasi = process.argv.indexOf("--wasi");
const paket = join(process.env.ProgramFiles, "PraxByte/Paketler/cpp-llvm-mingw-20261215");
const sar = (m, k) =>
	m.tam ? `${k}\n` : `#include <iostream>\n#include <string>\n#include <vector>\nint main() {\n${k}\n}\n`;
const kok = mkdtempSync(join(tmpdir(), "pb-hata-rehberi-"));
let hata = 0;
try {
	// conio.h yerel pakette vardır; bu madde yalnız öğrenci kodunun ortamını anlatır.
	const liste = HATA_REHBERI.filter((m) => wasi > 0 || m.id !== "windows-ozel");
	for (const m of liste) {
		writeFileSync(join(kok, `${m.id}--yanlis.cpp`), sar(m, m.yanlis));
		writeFileSync(join(kok, `${m.id}--dogru.cpp`), sar(m, m.dogru));
	}
	execFileSync(exe, [
		"senaryo", "--yalniz-derle", "--klasor", kok,
		...(wasi > 0 ? ["--wasi", process.argv[wasi + 1]] : ["--paket", paket]),
	]);
	const oku = (ad) => {
		// "praxbyte:" ön eki uygulamanın kendi bağlama denetimidir (main eksikliği).
		const [ok, ...s] = readFileSync(join(kok, `${ad}.derleme`), "utf8").replace(/\r/g, "").split("\n");
		const iletiler = s
			.map((l) => /^(?:main\.cpp:\d+:\d+: |(?:ld\.lld|wasm-ld|praxbyte): )(?:fatal )?(error|warning): (.*?)(?: \[-W[^\]]*\])?$/.exec(l))
			.filter(Boolean)
			.map(([, tur, ileti]) => ({ tur, ileti }));
		return { ok: ok === "1", iletiler, ham: s };
	};
	for (const m of liste) {
		const y = oku(`${m.id}--yanlis`);
		const d = oku(`${m.id}--dogru`);
		const bulunan = y.iletiler.find((i) => hataMaddesi(i.ileti)?.id === m.id);
		const sorun = [
			!bulunan && `yanlış örnek bu maddeyi vermedi: ${JSON.stringify(y.ham)}`,
			bulunan && !!m.uyari !== (bulunan.tur === "warning") && `tür ${bulunan.tur}`,
			!!m.uyari !== y.ok && `yanlış örnek ${y.ok ? "derlendi" : "derlenmedi"}`,
			!d.ok && `düzgün örnek derlenmedi: ${JSON.stringify(d.ham)}`,
			d.iletiler.length && `düzgün örnekte ileti: ${d.iletiler[0].ileti}`,
		].filter(Boolean);
		if (sorun.length) hata++;
		console.log(`${sorun.length ? "KALDI " : "GEÇTİ "} ${m.id}${sorun.length ? `: ${sorun.join(" | ")}` : ` ← ${bulunan.ileti}`}`);
	}
	console.log(hata ? `${hata} madde kaldı` : `Bütün maddeler geçti (${liste.length})`);
} finally {
	rmSync(kok, { recursive: true, force: true });
}
process.exit(hata ? 1 : 0);
