// 0.7.10A: eğitim doğrulama betiklerinin ortak WASI hattı. Seçenekler ürünün Rust kaynağından
// (crates/cpplab/src/wasi.rs) okunur; böylece ürünle sınama aynı ayarları kullanır.
import { execFile } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const KOK = fileURLToPath(new URL("../../", import.meta.url));
export const WASI_DIR = (
	process.env.PRAXBYTE_WASI ?? join(KOK, "research/cpp-lab/arac/cpp-wasi-35")
).replaceAll("\\", "/");
export const KOSUCU = `${WASI_DIR}/kosucu/praxbyte-wasi-kosucu.exe`;

const kaynak = readFileSync(join(KOK, "crates/cpplab/src/wasi.rs"), "utf8");
function liste(ad) {
	const g = new RegExp(
		`pub const ${ad}: &\\[&str\\] = &\\[([^;]*?)\\n\\];`,
	).exec(kaynak);
	if (!g) throw Error(`wasi.rs içinde ${ad} listesi bulunamadı`);
	return [...g[1].matchAll(/^\s*"([^"]*)",$/gm)].map((m) =>
		m[1].replace("{kok}", WASI_DIR),
	);
}
export const WASI_FLAGS = liste("DERLEME");
export const C_FLAGS = liste("DERLEME_C");
export const WASI_LINK = liste("BAGLAMA");
export const DENETIM = liste("DENETIM");

const exec = promisify(execFile);
/** `klasor/ad.cpp` (ya da `uzanti` "c" ise `ad.c`) dosyasını derler ve modülün yolunu döndürür; hata iletisi istisnayla gelir. */
export async function wasiDerle(klasor, ad, uzanti = "cpp") {
	writeFileSync(join(klasor, "izinli.txt"), DENETIM.join("\n"));
	const sec = { cwd: klasor, windowsHide: true, maxBuffer: 1 << 24 };
	await exec(
		`${WASI_DIR}/bin/clang.exe`,
		[...(uzanti === "c" ? C_FLAGS : WASI_FLAGS), `${ad}.${uzanti}`, "-o", `${ad}.o`],
		sec,
	);
	await exec(
		`${WASI_DIR}/bin/wasm-ld.exe`,
		WASI_LINK.map((x) =>
			x
				.replace("{izinli}", "izinli.txt")
				.replace("{obj}", `${ad}.o`)
				.replace("{wasm}", `${ad}.wasm`),
		),
		sec,
	);
	return join(klasor, `${ad}.wasm`);
}
