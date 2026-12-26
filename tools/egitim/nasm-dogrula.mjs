// Etkileşimli Assembly kodlarını gerçek NASM ile çevirir (CPU 8086) ve makine kodu konusunun baytlarını
// karşılaştırır. NASM: PRAXBYTE_NASM ya da son aday klasörü. Bulunamazsa 3 koduyla çıkar.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEVRELER } from "../../apps/desktop/src/lab/devreler.ts";
import { ASM_TERIMLERI } from "../../apps/desktop/src/lessons/terimAsm.ts";
import { ASM_KONULARI } from "../../apps/desktop/src/lessons/etkilesim/asm.ts";
import { ASM_EK } from "../../apps/desktop/src/lessons/etkilesim/asm-ek.ts";
import { ASM_EK2 } from "../../apps/desktop/src/lessons/etkilesim/asm-ek2.ts";
import { ARAC, ASM_EK3, MOVB, SONRA } from "../../apps/desktop/src/lessons/etkilesim/asm-ek3.ts";
import { ASM_EK4 } from "../../apps/desktop/src/lessons/etkilesim/asm-ek4.ts";
import { HATALAR, TAHMINLER } from "../../apps/desktop/src/sorular/asm.ts";
import { duzelt } from "../../apps/desktop/src/sorular/tip.ts";
import { UYGULAMALAR } from "../../apps/desktop/src/uygulamalar/asm.ts";
import { varsayilanlar } from "../../apps/desktop/src/lessons/etkilesim/tip.ts";

const hedef = fileURLToPath(new URL("../../apps/desktop/src-tauri/target/", import.meta.url));
const aday = existsSync(hedef) ? readdirSync(hedef).filter((d) => /^aday-/.test(d)).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).at(-1) : null;
const nasm = process.env.PRAXBYTE_NASM || join(hedef, aday ?? "", "nasm/nasm.exe");
if (!existsSync(nasm)) {
	console.log("Doğrulama yapılmadı: NASM bulunamadı.");
	process.exit(3);
}
const klasor = mkdtempSync(join(tmpdir(), "pb-nasm-"));
const hatalar = [];
let sayac = 0;
function cevir(satir) {
	sayac++;
	const org = satir.some((s) => /^org /i.test(s)) ? "" : "org 100h\n";
	writeFileSync(join(klasor, "a.asm"), `bits 16\ncpu 8086\n${org}${satir.join("\n")}\n`);
	const r = spawnSync(nasm, ["-f", "bin", "-o", "a.bin", "a.asm"], { cwd: klasor, encoding: "utf8", windowsHide: true, timeout: 20_000 });
	return { tamam: r.status === 0, ileti: r.stderr.trim(), bayt: r.status === 0 ? readFileSync(join(klasor, "a.bin")) : null };
}
try {
	const surum = execFileSync(nasm, ["-v"], { encoding: "utf8" }).trim();
	for (const [id, k] of Object.entries({ ...ASM_KONULARI, ...ASM_EK, ...ASM_EK2, ...ASM_EK3, ...ASM_EK4 })) {
		const v = varsayilanlar(k);
		// Her girdinin bütün seçenekleri ve uç değerleri, diğerleri varsayılanda.
		const l = [v, ...k.girdiler.flatMap((g) => (g.tur === "sec" ? g.sec.map((x) => x[0]) : g.tur === "kutu" ? [true, false] : g.tur === "sayi" ? [g.min, g.max] : g.tur === "hex" ? [0, 16 ** g.hane - 1] : [g.v]).map((x) => ({ ...v, [g.id]: x })))];
		for (const p of l) {
			if (k.denetle?.(p)) continue;
			const gecersiz = (id === "iskelet" && ARAC[p.h].nerede === "cevirici") || (id === "gecersizmov" && !MOVB[p.m].g);
			const r = cevir(k.hesapla(p).kod);
			if (r.tamam === gecersiz) hatalar.push(`${id} ${JSON.stringify(p)}: ${r.ileti || "NASM kabul etti"}`);
		}
	}
	const k = ASM_EK3.makinekod;
	const Y = k.girdiler[1].sec.map((x) => x[0]);
	for (const o of ["mov", "add"]) for (const h of Y) for (const y of Y) {
		const p = { o, h, k: y };
		const beklenen = `${o === "mov" ? "89" : "01"}${k.tahmin(p).cevap}`.toLowerCase();
		const gercek = cevir(k.hesapla(p).kod).bayt?.toString("hex");
		if (gercek !== beklenen) hatalar.push(`makine kodu ${o} ${h},${y}: ${beklenen} / NASM ${gercek}`);
	}
	for (const s of Object.values(SONRA)) if (cevir([s.y]).tamam) hatalar.push(`${s.y}: NASM 8086 kipinde kabul etti`);
	// Soru bankası: tahmin kodları ve düzeltilmiş programlar çevrilir. Derlenmediği söylenen kodu NASM da reddeder;
	// kabul ediyorsa sorunun açıklaması bu farkı söylemek zorundadır.
	for (const t of TAHMINLER) { const r = cevir(t.kod); if (!r.tamam) hatalar.push(`${t.id}: ${r.ileti}`); }
	for (const h of HATALAR) {
		const d = cevir(duzelt(h, h.duzeltmeler[0]));
		if (!d.tamam) hatalar.push(`${h.id} düzeltme: ${d.ileti}`);
		const r = cevir(h.kod);
		if (h.tur === "derleme" ? r.tamam && !h.aciklama.includes("NASM") : !r.tamam) hatalar.push(`${h.id} bozuk kod: ${r.ileti || "NASM kabul etti, açıklamada yazmıyor"}`);
	}
	for (const d of DEVRELER)
		for (const k of [d.kod, ...d.gorevler.map((g) => g.cozum)]) {
			const r = cevir(k.trimEnd().split("\n"));
			if (!r.tamam) hatalar.push(`devre ${d.id}: ${r.ileti}`);
		}
	for (const u of UYGULAMALAR)
		for (const [ad, k] of [["başlangıç", u.baslangic], ["çözüm", u.cozum], ["alternatif", u.alternatif.kod]]) {
			const r = cevir(k);
			if (!r.tamam) hatalar.push(`${u.id} ${ad}: ${r.ileti}`);
		}
	// Sözlükteki terim örnekleri (0.9.5).
	for (const [k, t] of Object.entries(ASM_TERIMLERI)) {
		const r = cevir(t.ornek.split("\n"));
		if (!r.tamam) hatalar.push(`sözlük ${k}: ${r.ileti}`);
	}
	for (const h of hatalar) console.error(h);
	console.log(`${surum}: ${sayac} kaynak çevrildi, ${hatalar.length} uyuşmazlık.`);
} finally {
	rmSync(klasor, { recursive: true, force: true });
}
process.exit(hatalar.length ? 1 : 0);
