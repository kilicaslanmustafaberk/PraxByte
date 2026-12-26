// C++ soru bankasını gerçek derleyiciyle (WASI) doğrular: düzeltme istenen çıktıyı verir, hatalı kod ve öbür
// düzeltmeler vermez; tahmin sorularının cevabı programın çıktısıdır. Kullanım: node tools/egitim/soru-dogrula.mjs
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { HATALAR, TAHMINLER } from "../../apps/desktop/src/sorular/cpp.ts";
import { duzelt } from "../../apps/desktop/src/sorular/tip.ts";
import { KOSUCU, wasiDerle } from "./wasi-arac.mjs";

const is = mkdtempSync(join(tmpdir(), "pb-soru-"));
const BASLIK = ["algorithm", "deque", "iostream", "map", "memory", "optional", "ranges", "set", "stack", "stdexcept", "string", "string_view", "unordered_map", "utility", "variant", "vector"].map((x) => `#include <${x}>`).join("\n");
const tam = (kod) => `${BASLIK}\n${kod.some((s) => s.includes("int main()")) ? kod.join("\n") : `int main() {\n${kod.join("\n")}\n}`}\n`;
let no = 0;
async function sonuc(kod, girdi = "") {
	const d = join(is, String(no++));
	mkdirSync(d);
	writeFileSync(join(d, "main.cpp"), tam(kod));
	let w;
	try { w = await wasiDerle(d, "main"); } catch { return { derlenmedi: true }; }
	return new Promise((r) => {
		const s = spawn(KOSUCU, [w, "--bellek", "64"], { windowsHide: true, timeout: 5000 });
		let o = "";
		s.stdout.setEncoding("utf8").on("data", (x) => { o += x; if (o.length > 10_000) s.kill(); });
		s.on("close", (c) => r({ cikti: c === 0 ? o.trimEnd() : `çıkış ${c}` }));
		s.stdin.on("error", () => {});
		s.stdin.end(`${girdi}\n`);
	});
}
const hatalar = [];
let say = 0;
const isler = [];
const ekle = (f) => isler.push(async () => { say++; const h = await f(); if (h) hatalar.push(h); });
for (const h of HATALAR) {
	const yap = (s) => duzelt(h, s);
	const [iyi, ...kotu] = h.duzeltmeler;
	ekle(async () => { const r = await sonuc(yap(iyi), h.girdi); return r.cikti !== h.sonuc && `${h.id} düzeltme: ${JSON.stringify(r)}`; });
	ekle(async () => {
		// Tanımsız davranışın sonucu sınanmaz; yalnız kodun derlendiği denetlenir.
		if (h.tur === "calisma") return (await wasiDenemesi(h.kod)) && `${h.id}: çalışma hatası denmiş ama derlenmiyor`;
		const r = await sonuc(h.kod, h.girdi);
		return h.tur === "derleme" ? !r.derlenmedi && `${h.id}: derleniyor` : (r.derlenmedi || r.cikti === h.sonuc) && `${h.id} hatalı kod: ${JSON.stringify(r)}`;
	});
	for (const k of kotu)
		if (h.tur !== "calisma") ekle(async () => { const r = await sonuc(yap(k), h.girdi); return r.cikti === h.sonuc && `${h.id} yanlış düzeltme doğru çıktı: ${k}`; });
}
async function wasiDenemesi(kod) {
	const d = join(is, String(no++));
	mkdirSync(d);
	writeFileSync(join(d, "main.cpp"), tam(kod));
	return wasiDerle(d, "main").then(() => false, () => true);
}
for (const t of TAHMINLER)
	ekle(async () => { const r = await sonuc(t.kod); return r.cikti !== t.secenekler[0] && `${t.id}: ${JSON.stringify(r)}`; });
try {
	const n = Math.max(2, Math.min(14, availableParallelism() - 4));
	await Promise.all(Array.from({ length: n }, async () => { for (let f = isler.shift(); f; f = isler.shift()) await f(); }));
} finally { rmSync(is, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
console.log(`${say} denetim, ${hatalar.length} hata`);
for (const h of hatalar) console.log(h);
process.exitCode = hatalar.length ? 1 : 0;
