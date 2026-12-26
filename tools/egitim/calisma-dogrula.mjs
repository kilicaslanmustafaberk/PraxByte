// Python ve C uygulamalı çalışmalarını (0.9.7) gerçek Python yorumlayıcısı ve gerçek C derleyicisiyle dener:
// çözüm ve öteki yol her girişte yazılan çıktıyı verir; başlangıç kodu ve bilerek bozulan çözüm yakalanır.
// Kullanım: node tools/egitim/calisma-dogrula.mjs
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { UYGULAMALAR as C } from "../../apps/desktop/src/uygulamalar/c.ts";
import { UYGULAMALAR as PYTHON } from "../../apps/desktop/src/uygulamalar/python.ts";
import { KOSUCU, wasiDerle } from "./wasi-arac.mjs";

const is = mkdtempSync(join(tmpdir(), "pb-calisma-"));
const hatalar = [];
let say = 0;
const kos = (program, arg, girdi) =>
	new Promise((bitir) => {
		const p = execFile(program, arg, { windowsHide: true, timeout: 20_000, encoding: "utf8" }, (e, o) => {
			say++;
			bitir({ kod: e ? 1 : 0, cikti: o.replaceAll("\r\n", "\n").trimEnd() });
		});
		p.stdin.on("error", () => {});
		p.stdin.end(`${girdi}\n`);
	});
let sira = 0;
async function hazirla(dil, kod) {
	if (dil === "python") return (g) => kos("python", ["-I", "-X", "utf8", "-c", kod], g);
	const d = join(is, String(sira++));
	mkdirSync(d);
	writeFileSync(join(d, "main.c"), kod);
	const w = await wasiDerle(d, "main", "c");
	return (g) => kos(KOSUCU, [w, "--bellek", "64"], g);
}
async function dene(dil, u) {
	const durumlar = [...u.ornekler.map((o) => [o.giris, o.cikis]), ...u.uclar];
	const kalan = async (kod) => {
		const calistir = await hazirla(dil, kod);
		const l = await Promise.all(durumlar.map(async ([g, c]) => ({ g, c, r: await calistir(g) })));
		return l.filter((x) => x.r.kod || x.r.cikti !== x.c);
	};
	const cozum = u.cozum.join("\n");
	for (const [ad, kod] of [["çözüm", cozum], [u.alternatif.ad, u.alternatif.kod.join("\n")]])
		for (const x of await kalan(kod)) hatalar.push(`${u.id} ${ad} · ${JSON.stringify(x)}`);
	if (!cozum.includes(u.yanlis[0])) hatalar.push(`${u.id}: bozulacak parça çözümde yok`);
	for (const [ad, kod] of [["başlangıç kodu", u.baslangic.join("\n")], ["bozulan çözüm", cozum.replace(...u.yanlis)]])
		if (!(await kalan(kod)).length) hatalar.push(`${u.id}: ${ad} bütün denemelerden geçiyor`);
}
try {
	for (const [dil, l] of [["python", PYTHON], ["c", C]])
		await Promise.all(l.map((u) => dene(dil, u).catch((e) => hatalar.push(`${u.id}: ${e.stderr ?? e.message}`))));
} finally {
	rmSync(is, { recursive: true, force: true });
}
for (const h of hatalar) console.error(h);
console.log(`${PYTHON.length} Python ve ${C.length} C çalışması, ${say} çalıştırma, ${hatalar.length} hata`);
process.exit(hatalar.length ? 1 : 0);
