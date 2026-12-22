// Testlerin program açma kapısı. Varsayılan: görünmez, ayrı Windows masaüstü. Görünür açılış yalnız
// kullanıcı izin verdiğinde (PRAXBYTE_GORUNUR_TEST=izin) yapılır. Gizli açılış başarısız olursa
// görünür açılışa geçilmez; test hata verir.
import { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { join } from "node:path";

export const IZIN_BEKLIYOR = 3;
export const gorunurIzni = () => process.env.PRAXBYTE_GORUNUR_TEST === "izin";

/// Yalnız gerçek masaüstünde anlamlı olan betikler en başta çağırır.
export function gorunurSart(neden) {
	if (gorunurIzni()) return;
	console.error(`İZİN BEKLİYOR: ${neden} Çalıştırılmadı.`);
	process.exit(IZIN_BEKLIYOR);
}

/// `spawn` ile aynı temel yüzü verir: pid, kill(), "exit" olayı. Ek: altF4(), say().
export async function gizliBaslat(exe, { args = "", env, cwd } = {}) {
	const ps = spawn(`${process.env.SystemRoot}/System32/WindowsPowerShell/v1.0/powershell.exe`, [
		"-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass",
		"-File", join(import.meta.dirname, "Gizli-Baslat.ps1"),
		"-Exe", exe, ...(args ? ["-Argumanlar", args] : []), ...(cwd ? ["-Klasor", cwd] : []),
	], { env, windowsHide: true, stdio: ["pipe", "pipe", "pipe"] });
	const s = new EventEmitter();
	const bekleyen = new Map();
	let hata = "";
	let bitti = false;
	ps.stdin.on("error", () => {});
	ps.stderr.setEncoding("utf8").on("data", (v) => { hata += v; });
	const cik = (kod) => {
		if (bitti) return;
		bitti = true;
		// Betiğin bitmesini engelleme; betik bitince giriş kapanır, başlatıcı kalanı temizler.
		for (const x of [ps, ps.stdin, ps.stdout, ps.stderr]) x.unref?.();
		s.emit("exit", kod);
	};
	const sor = (komut) => new Promise((r) => { bekleyen.set(komut, r); ps.stdin.write(`${komut}\n`); });
	s.altF4 = async () => Number(await sor("ALTF4"));
	s.say = async () => { const [gizli, gorunur] = (await sor("SAY")).split(" ").map(Number); return { gizli, gorunur }; };
	s.kill = () => { try { return process.kill(s.pid); } catch { return false; } };
	await new Promise((tamam, ret) => {
		let tampon = "";
		ps.stdout.setEncoding("utf8").on("data", (v) => {
			const satirlar = (tampon + v).split(/\r?\n/);
			tampon = satirlar.pop();
			for (const satir of satirlar) {
				const [ad, ...kalan] = satir.split(" ");
				if (ad === "PID") { s.pid = Number(kalan[0]); tamam(); }
				else if (ad === "CIKIS") cik(Number(kalan[0]));
				else if (ad === "SIZINTI") console.error("Görünmez test penceresi kullanıcı masaüstünde belirdi; test durduruldu.");
				else bekleyen.get(ad)?.(kalan.join(" "));
			}
		});
		ps.on("exit", (k) => { ret(new Error(`Gizli masaüstü açılamadı (${k}): ${hata.trim().slice(0, 600)}`)); cik(k); });
	});
	return s;
}
