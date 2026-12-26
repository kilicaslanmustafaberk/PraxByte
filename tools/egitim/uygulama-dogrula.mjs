// C++ uygulamalı çalışmalarının çözümünü ve alternatifini gerçek derleyiciyle (WASI) derler, her örnek girişle
// çalıştırır ve çıktıyı içerikte yazan çıktıyla karşılaştırır. Kullanım: node tools/egitim/uygulama-dogrula.mjs
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARACLAR } from "../../apps/desktop/src/uygulamalar/araclar.ts";
import { UYGULAMALAR } from "../../apps/desktop/src/uygulamalar/cpp.ts";
import { SINIR } from "../../apps/desktop/src/uygulamalar/cppSinir.ts";
import { KOSUCU, wasiDerle } from "./wasi-arac.mjs";

const YAZ = process.argv.includes("--yaz");
const is = mkdtempSync(join(tmpdir(), "pb-uygulama-"));
const calistir = (wasm, girdi) =>
	new Promise((r) => {
		const s = spawn(KOSUCU, [wasm, "--bellek", "64"], { windowsHide: true, timeout: 10000 });
		let o = "";
		s.stdout.setEncoding("utf8").on("data", (x) => (o += x));
		s.on("close", (kod) => r(kod === 0 ? o.trimEnd() : `çıkış ${kod}: ${o}`));
		s.stdin.on("error", () => {});
		s.stdin.end(`${girdi}\n`);
	});
let say = 0;
const hatalar = [];
try {
	await Promise.all(
		UYGULAMALAR.flatMap((u, i) =>
			[["baslangic", u.baslangic]].map(async ([, k]) => {
				const d = join(is, `b${i}`);
				mkdirSync(d);
				writeFileSync(join(d, "main.cpp"), k.join("\n"));
				await wasiDerle(d, "main").catch((e) => hatalar.push(`${u.id} başlangıç kodu derlenmiyor: ${e.stderr ?? e.message}`));
				say++;
			}),
		),
	);
	// Araç açıklamalarındaki örnekler yalnız yazan başlıkla derlenir ve yazan çıktıyı verir.
	await Promise.all(
		ARACLAR.map(async (a, i) => {
			const d = join(is, `a${i}`);
			mkdirSync(d);
			writeFileSync(join(d, "main.cpp"), `#include <iostream>\n#include <vector>\n#include <${a.baslik}>\nint main() {\n${a.ornek}\n}\n`);
			say++;
			try {
				const o = await calistir(await wasiDerle(d, "main"), "");
				if (o !== a.cikti) hatalar.push(`${a.ad}: ${o} ≠ ${a.cikti}`);
			} catch (e) { hatalar.push(`${a.ad}: ${e.stderr ?? e.message}`); }
		}),
	);
	// Çalışmalar birbirinden bağımsızdır; altışarlı gruplar hâlinde aynı anda denenir.
	const dene = async (i, u) => {
		const cikti = await Promise.all(
			[u.cozum, u.alternatif.kod].map(async (k, j) => {
				const d = join(is, `${i}-${j}`);
				mkdirSync(d);
				writeFileSync(join(d, "main.cpp"), k.join("\n"));
				const w = await wasiDerle(d, "main");
				const l = [];
				for (const g of [...u.ornekler.map((o) => o.giris), ...SINIR[u.id].map(([g]) => g)]) l.push(await calistir(w, g));
				return l;
			}),
		);
		for (const [j, l] of cikti.entries())
			u.ornekler.forEach((o, n) => {
				say++;
				if (l[n] !== o.cikis) hatalar.push(`${u.id} ${j ? "alternatif" : "çözüm"} / ${o.ad}:\n${l[n]}\n--- beklenen\n${o.cikis}`);
			});
		SINIR[u.id].forEach(([g, beklenen], n) => {
			const m = u.ornekler.length + n;
			say++;
			if (cikti[0][m] !== cikti[1][m] || /^çıkış/.test(cikti[0][m])) hatalar.push(`${u.id} farklı: ${JSON.stringify(g)}\n${cikti[0][m]}\n---\n${cikti[1][m]}`);
			else if (cikti[0][m] !== beklenen) {
				if (YAZ) SINIR[u.id][n][1] = cikti[0][m];
				else hatalar.push(`${u.id} uç durum ${JSON.stringify(g)}:\n${cikti[0][m]}\n--- beklenen\n${beklenen}`);
			}
		});
	};
	const kuyruk = [...UYGULAMALAR.entries()];
	await Promise.all(Array.from({ length: 6 }, async () => {
		for (let x = kuyruk.shift(); x; x = kuyruk.shift()) await dene(...x);
	}));
} finally {
	rmSync(is, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
// Beklenen çıktılar iki bağımsız çözümün ortak sonucudur; dosya yalnız `--yaz` ile yenilenir.
if (YAZ && !hatalar.length) {
	const yol = fileURLToPath(new URL("../../apps/desktop/src/uygulamalar/cppSinir.ts", import.meta.url));
	const bas = readFileSync(yol, "utf8").split("= {")[0];
	writeFileSync(yol, `${bas}= ${JSON.stringify(SINIR, null, 2)};\n`);
}
for (const h of hatalar) console.error(h);
console.log(`${say} denetim, ${hatalar.length} hata`);
process.exit(hatalar.length ? 1 : 0);
