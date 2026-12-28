// Uygulama kaynağının parmak izi (0134). Test sonucu, aday ve günlük sürüm bu değerle eşleştirilir.
// Testler ve belgeler izin dışındadır: onlar değişince EXE değişmez.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const git = (kok, ...a) => execFileSync("git", ["-c", "core.quotepath=false", ...a], { cwd: kok, encoding: "utf8", windowsHide: true, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] }).trimEnd();
export const dosyaOzeti = (yol) => createHash("sha256").update(readFileSync(yol)).digest("hex");
/// crates/lab8086/Cargo.lock izlenmeyen bir derleme yan ürünüdür; uygulama kendi kilit dosyasını kullanır.
export const uygulamaDosyasi = (f) => /^(apps|crates|Marka)\//.test(f) && !/^apps\/desktop\/tests\/|\.md$|^crates\/lab8086\/Cargo\.lock$/.test(f);

export function kaynakIzi(kok) {
	const h = createHash("sha256");
	const dosyalar = git(kok, "ls-files", "-co", "--exclude-standard", "--", "apps", "crates", "Marka").split("\n").filter(uygulamaDosyasi);
	for (const f of [...new Set(dosyalar)].sort()) {
		if (!existsSync(join(kok, f))) continue;
		let v = readFileSync(join(kok, f));
		// Git satır sonunu değiştirebilir; metin dosyasında CRLF ile LF aynı sayılır.
		if (!v.subarray(0, 8000).includes(0)) v = Buffer.from(v.toString("latin1").replaceAll("\r\n", "\n"), "latin1");
		h.update(f).update("\0").update(createHash("sha256").update(v).digest());
	}
	return h.digest("hex");
}
