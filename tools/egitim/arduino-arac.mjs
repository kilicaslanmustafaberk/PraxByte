// Arduino taslaklarını ürünle aynı yoldan sınar (0.9.7): gerçek derleme, aynı koşucu, aynı devre çözücü. Ekranın yerini
// bu betik tutar; zamanı beklemeden ilerletir ve istenen anda butona basar ya da düğmeyi çevirir.
import { execFile, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { arduinoProgrami } from "../../apps/desktop/src/devre/arduinoKaynak.ts";
import { DevreKosusu } from "../../apps/desktop/src/devre/kosu.ts";
import {
	DENETIM,
	KOSUCU,
	WASI_DIR,
	WASI_FLAGS,
	WASI_LINK,
} from "./wasi-arac.mjs";

const exec = promisify(execFile);

async function derle(yer, taslak) {
	writeFileSync(join(yer, "izinli.txt"), DENETIM.join("\n"));
	writeFileSync(join(yer, "main.cpp"), arduinoProgrami(taslak));
	const sec = { cwd: yer, windowsHide: true, maxBuffer: 1 << 24 };
	try {
		const { stderr } = await exec(
			`${WASI_DIR}/bin/clang.exe`,
			[...WASI_FLAGS, "main.cpp", "-o", "main.o"],
			sec,
		);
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
		return { tamam: true, tani: stderr };
	} catch (e) {
		return { tamam: false, tani: `${e.stdout ?? ""}${e.stderr ?? e.message}` };
	}
}

/**
 * Taslağı `sure` ms benzetim zamanı boyunca çalıştırır. olaylar: [{ ms, parca, basili?, deger?, seri? }].
 * Sonuç: seri metin, bacak değişimleri [{ms, bacaklar}], tuzak ve eşitleme sayısı.
 */
function calistir(yer, devre, sure, olaylar = []) {
	return new Promise((bitti) => {
		const p = spawn(KOSUCU, ["main.wasm", "--bellek", "64", "--im", "PBIM"], {
			cwd: yer,
			windowsHide: true,
		});
		let hata = "";
		const kosu = new DevreKosusu(devre, sure, olaylar, (m) =>
			m === null ? p.stdin.end() : p.stdin.write(m),
		);
		const zaman = setTimeout(() => p.kill(), 20_000);
		p.stdin.on("error", () => {});
		p.stderr.setEncoding("utf8").on("data", (x) => {
			hata += x;
		});
		p.stdout.setEncoding("utf8").on("data", (x) => kosu.ver(x));
		p.on("close", (kod) => {
			clearTimeout(zaman);
			const t = hata.match(/\u0001PBIM tuzak (\S+)(?: (\d+))?/);
			bitti({
				kosu,
				seri: kosu.seri,
				izler: kosu.izler,
				kod,
				esitleme: kosu.esitleme,
				seriYok: kosu.seriYok,
				tuzak: t ? { neden: t[1], satir: t[2] ? Number(t[2]) : null } : null,
			});
		});
	});
}

/** iş: { kod, devre, sure, olaylar } → { derlendi, tanilar, ...koşu } */
export async function arduinoCalistir(isler) {
	const dir = mkdtempSync(join(tmpdir(), "praxbyte-ino-"));
	const sonuc = [];
	const sira = isler.map((x, i) => [x, i]);
	const isci = async () => {
		for (let y = sira.pop(); y; y = sira.pop()) {
			const [x, i] = y;
			const yer = join(dir, `p${i}`);
			mkdirSync(yer);
			const r = await derle(yer, x.kod);
			const tanilar = [
				...r.tani.matchAll(
					/^main\.cpp:(\d+):\d+: (?:fatal )?(error|warning): (.*)$/gm,
				),
			].map((m) => ({
				tur: m[2] === "error" ? "hata" : "uyari",
				satir: Number(m[1]),
				ileti: m[3],
			}));
			sonuc[i] = {
				derlendi: r.tamam,
				tanilar,
				ham: r.tamam ? "" : r.tani.slice(0, 900),
				...(r.tamam
					? await calistir(yer, x.devre, x.sure ?? 3000, x.olaylar)
					: {}),
			};
		}
	};
	await Promise.all(
		Array.from({ length: Math.max(2, Math.min(10, cpus().length - 4)) }, isci),
	);
	rmSync(dir, { recursive: true, force: true });
	return sonuc;
}
