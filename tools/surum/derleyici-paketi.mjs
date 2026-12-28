// Yayımlanan C, C++ ve Arduino derleyici paketini üretir ve denetler (0135). Hiçbir şey yayımlamaz.
// Kullanım: node tools/surum/derleyici-paketi.mjs <boş-çıktı-klasörü>
// Kaynak: research/cpp-lab/Hazirla-WASI.ps1 ile özeti doğrulanıp açılmış WASI SDK 35.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir, userInfo } from "node:os";
import { join, resolve } from "node:path";

const kok = resolve(import.meta.dirname, "../..");
const cikti = resolve(process.argv[2] ?? "");
if (!process.argv[2] || (existsSync(cikti) && readdirSync(cikti).length)) throw Error("Boş bir çıktı klasörü verin.");
const sdk = join(kok, "research/cpp-lab/arac/wasi-sdk-35-cekirdek");
const surum = readFileSync(join(kok, "crates/cpplab/src/paket.rs"), "utf8").match(/WASI_SURUM: &str = "([^"]+)"/)[1];
const kos = (ad, arg, ek = {}) => {
	const r = spawnSync(ad, arg, { encoding: "utf8", maxBuffer: 1 << 26, ...ek });
	if (r.status !== 0) throw Error(`${ad} başarısız: ${r.stderr || r.stdout || r.error}`);
	return r.stdout;
};
const ozet = (yol) => createHash("sha256").update(readFileSync(yol)).digest("hex");
mkdirSync(cikti, { recursive: true });

// Derleyici, kaynak dosyaların tam yolunu programa yazar; kullanıcı klasörü bu yüzden değiştirilir.
const hedef = join(cikti, "derleme");
kos("cargo", ["build", "--release", "--locked", "--quiet"], {
	cwd: join(kok, "crates/wasi-kosucu"),
	env: {
		...process.env, CARGO_TARGET_DIR: hedef,
		CARGO_ENCODED_RUSTFLAGS: ["-Ctarget-feature=+crt-static", `--remap-path-prefix=${homedir()}=praxbyte`, `--remap-path-prefix=${kok}=kaynak`].join("\x1f"),
	},
});
const paket = join(cikti, "cpp-wasi-35");
const uretim = kos("cargo", ["run", "--locked", "--quiet", "--features", "gelistirme", "--bin", "cpplab-sinama", "--", "wasi-paket-uret", sdk, join(hedef, "release/praxbyte-wasi-kosucu.exe"), paket], { cwd: join(kok, "crates/cpplab") });

// Kişisel iz: kullanıcı adı, kullanıcı klasörü, anahtar biçimleri. Bütün dosyalarda bayt bayt aranır.
const ad = userInfo().username;
const izler = [homedir(), homedir().replaceAll("\\", "/")].flatMap((x) => [Buffer.from(x), Buffer.from(x, "utf16le")]);
// Kullanıcı adı tam sözcük olarak aranır; "Berkeley" gibi telif satırları eşleşmez.
const adDeseni = new RegExp(`(?<![A-Za-z])${RegExp.escape(ad)}(?![A-Za-z])`);
const DESEN = /[A-Za-z]:[\\/]Users[\\/]\w+|ghp_[A-Za-z0-9]{20,}|github_pat_\w{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|AKIA[0-9A-Z]{16}/;
const GEREKSIZ = /\.(pdb|ilk|log|tmp|bak|env|orig)$|(^|[\\/])(\.git|\.env|Thumbs\.db|desktop\.ini)/i;
const bulgu = [];
let dosya = 0, bayt = 0;
for (const g of readdirSync(paket, { recursive: true })) {
	const yol = join(paket, g);
	if (statSync(yol).isDirectory()) continue;
	const b = readFileSync(yol);
	dosya++;
	bayt += b.length;
	if (izler.some((x) => b.includes(x)) || [DESEN, adDeseni].some((d) => d.test(b.toString("latin1")) || d.test(b.toString("utf16le")))) bulgu.push(`kişisel iz: ${g}`);
	if (GEREKSIZ.test(g)) bulgu.push(`gereksiz dosya: ${g}`);
}
for (const l of ["WASI-BILDIRIMLERI.txt", "KOSUCU-BILDIRIMLERI.txt", "PRAXBYTE-BENIOKU.txt"]) if (!existsSync(join(paket, l))) bulgu.push(`lisans dosyası yok: ${l}`);
if (bulgu.length) throw Error(`Paket yayımlanamaz:\n${bulgu.join("\n")}`);

const zipAdi = `praxbyte-derleyici-cpp-wasi-${surum}.zip`, zip = join(cikti, zipAdi);
kos(join(process.env.SystemRoot, "System32/tar.exe"), ["-a", "-cf", zip, "-C", paket, ...readdirSync(paket)]);
const z = ozet(zip);
writeFileSync(join(cikti, "SHA256SUMS.txt"), `${z}  ${zipAdi}\n`);
console.log(`${uretim.trim()}\nKişisel iz taraması: ${dosya} dosya, ${bayt} bayt, bulgu yok.\n${zipAdi}: ${statSync(zip).size} bayt, SHA-256 ${z}`);
