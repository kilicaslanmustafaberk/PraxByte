// C derslerinin ve C laboratuvarının ortak derleme hattı (0.9.7). Seçenekler ürünün Rust kaynağından (wasi.rs,
// DERLEME_C) okunur; program ürünle aynı koşucuda çalışır. Sonuçlar koda göre saklanır, değişmeyen yeniden derlenmez.
import { execFile, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { cpus, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { C_FLAGS, DENETIM, KOSUCU, WASI_DIR, WASI_FLAGS, WASI_LINK } from "./wasi-arac.mjs";

const exec = promisify(execFile);
const KOK = join(dirname(fileURLToPath(import.meta.url)), "../..");
const BELLEK_YOLU = join(KOK, "research/cpp-lab/arac/onbellek/c.json");
const AYAR = createHash("sha256")
	.update(JSON.stringify([C_FLAGS, WASI_LINK, "main.cpp"]))
	.digest("hex")
	.slice(0, 12);
export const cHazir = () => existsSync(`${WASI_DIR}/bin/clang.exe`);

function calistir(wasm, cwd, girdi) {
	return new Promise((bitti) => {
		const p = spawn(KOSUCU, [wasm, "--bellek", "64", "--im", "PBIM"], {
			cwd,
			windowsHide: true,
		});
		let cikti = "";
		let hata = "";
		const zaman = setTimeout(() => p.kill(), 10_000);
		p.stdout.setEncoding("utf8").on("data", (x) => {
			cikti += x;
		});
		p.stderr.setEncoding("utf8").on("data", (x) => {
			hata += x;
		});
		p.stdin.on("error", () => {});
		p.stdin.end(girdi);
		p.on("close", (kod) => {
			clearTimeout(zaman);
			const t = hata.match(/\u0001PBIM tuzak (\S+)(?: (\d+))?/);
			bitti({
				cikti,
				kod,
				tuzak: t ? { neden: t[1], satir: t[2] ? Number(t[2]) : null } : null,
			});
		});
	});
}

/**
 * Programları derleyip çalıştırır. iş: { kod, girdi?, dil?: "cpp" } → { derlendi, tanilar: [{tur, satir, ileti}], cikti, kod, tuzak }
 */
export async function cCalistir(isler) {
	const bellek = existsSync(BELLEK_YOLU)
		? JSON.parse(readFileSync(BELLEK_YOLU, "utf8"))
		: {};
	const anahtar = (x) =>
		createHash("sha256")
			.update(JSON.stringify([AYAR, x.kod, x.girdi ?? "", ...(x.dil === "cpp" ? [WASI_FLAGS] : [])]))
			.digest("hex")
			.slice(0, 32);
	const kuyruk = new Map();
	for (const x of isler) if (!bellek[anahtar(x)]) kuyruk.set(anahtar(x), x);
	const dir = mkdtempSync(join(tmpdir(), "praxbyte-c-"));
	const sira = [...kuyruk.entries()].map((x, n) => [...x, n]);
	const isci = async () => {
		for (let y = sira.pop(); y; y = sira.pop()) {
			const [k, x, n] = y;
			// Koşucu satır numarasını yalnız main.cpp adlı dosya için bildirir; her program kendi klasöründedir.
			const yer = join(dir, `p${n}`);
			mkdirSync(yer);
			writeFileSync(join(yer, "izinli.txt"), DENETIM.join("\n"));
			writeFileSync(join(yer, "main.cpp"), x.kod);
			const sec = { cwd: yer, windowsHide: true, maxBuffer: 1 << 24 };
			let tani = "";
			let derlendi = true;
			try {
				tani += (
					await exec(
						`${WASI_DIR}/bin/clang.exe`,
						[...(x.dil === "cpp" ? WASI_FLAGS : C_FLAGS), "main.cpp", "-o", "main.o"],
						sec,
					)
				).stderr;
				await exec(
					`${WASI_DIR}/bin/wasm-ld.exe`,
					WASI_LINK.map((s) =>
						s
							.replace("{izinli}", "izinli.txt")
							.replace("{obj}", "main.o")
							.replace("{wasm}", "main.wasm"),
					),
					sec,
				);
			} catch (e) {
				derlendi = false;
				tani += `${e.stdout ?? ""}${e.stderr ?? e.message}`;
			}
			const tanilar = [
				...tani.matchAll(
					/^main\.cpp:(\d+):\d+: (?:fatal )?(error|warning): (.*)$/gm,
				),
			].map((m) => ({
				tur: m[2] === "error" ? "hata" : "uyari",
				satir: Number(m[1]),
				ileti: m[3],
			}));
			const r = derlendi
				? await calistir("main.wasm", yer, x.girdi ?? "")
				: { cikti: "", kod: null, tuzak: null };
			bellek[k] = {
				derlendi,
				tanilar,
				ham: derlendi ? "" : tani.slice(0, 600),
				...r,
			};
		}
	};
	const yeni = kuyruk.size;
	await Promise.all(
		Array.from({ length: Math.max(2, Math.min(10, cpus().length - 4)) }, isci),
	);
	rmSync(dir, { recursive: true, force: true });
	if (yeni) {
		mkdirSync(dirname(BELLEK_YOLU), { recursive: true });
		writeFileSync(BELLEK_YOLU, JSON.stringify(bellek));
	}
	return { sonuclar: isler.map((x) => bellek[anahtar(x)]), yeni };
}
