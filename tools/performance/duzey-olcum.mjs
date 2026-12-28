// Aynı EXE'de hafif, dengeli ve tam düzeyin bellek, işlemci ve açılma süresi farkı (0130). Gizli masaüstü, sentetik profil.
// Kullanım: node tools/performance/duzey-olcum.mjs <exe> <sonuç.json> <tekrar>
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { cdpBaslat, cdpCikis, sleep } from "../acceptance/lab-cdp.mjs";
import { isaretle } from "../test/koruma.mjs";

const [exe, cikti, tekrar] = process.argv.slice(2);
const ps = spawn(`${process.env.SystemRoot}/System32/WindowsPowerShell/v1.0/powershell.exe`, ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", join(import.meta.dirname, "surec-ornek.ps1")], { windowsHide: true, stdio: ["pipe", "pipe", "inherit"] });
const bekleyen = [];
createInterface({ input: ps.stdout }).on("line", (s) => bekleyen.shift()?.(JSON.parse(s)));
const ornek = (pid) => new Promise((r) => { bekleyen.push(r); ps.stdin.write(`${pid}\n`); });
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const rail = (t) => q(`.pb-rail-item[aria-label="${t}"]`);

async function tur(duzey) {
	const is = isaretle(mkdtempSync(join(tmpdir(), "pb-duzey-")));
	const env = { ...process.env, PRAXBYTE_VERI_KLASORU: join(is, "veri"), PRAXBYTE_AYAR_KLASORU: join(is, "ayar"), PRAXBYTE_MODEL_KLASORU: join(is, "yz"), PRAXBYTE_SQL_KLASORU: join(is, "sql"), TEMP: is, TMP: is };
	delete env.PRAXBYTE_GORUNUR_TEST;
	const a = await cdpBaslat(resolve(exe), { env, udf: join(is, "web") });
	const d = async (x) => { const r = await a.deger(x); if (r.hata !== undefined) throw Error(`${x}: ${JSON.stringify(r.hata)}`); return r.ok; };
	const bekle = async (x) => { for (const son = Date.now() + 30000; Date.now() < son; await sleep(15)) if (await d(`!!(${x})`).catch(() => false)) return Date.now(); throw Error(`Beklenen durum yok: ${x}`); };
	const tik = async (x) => { await bekle(x); await d(`(${x}.click(), true)`).catch(() => {}); };
	const s = {};
	try {
		await bekle(q("form .pb-input"));
		const { ok: p } = await a.inv("profile_create", { name: "Ölçüm", avatar: 1 });
		await d(`(localStorage.setItem("welcome-${p.id}", "0"), setTimeout(() => location.reload(), 60), true)`);
		await sleep(400);
		await tik(q(".pb-profile-card"));
		await bekle(q(".pb-home"));
		await tik(q('.pb-rail-item[aria-label="Ayarlar"]'));
		await tik(q("#pb-set-tab-performans"));
		await tik(`[...document.querySelectorAll("#pb-set-panel-performans label")].find((l) => l.innerText.trim().startsWith(${JSON.stringify(duzey)}))?.querySelector("input")`);
		await tik(q('[aria-label="Ayarları kapat"]'));
		await sleep(900);
		const t0 = Date.now();
		await tik(rail("Kod editörü"));
		s.editorMs = await bekle(q(".cm-content, .monaco-editor .view-line")) - t0;
		s.editor = await d(`${q(".monaco-editor")} ? "Monaco" : "CodeMirror"`);
		await sleep(2500);
		s.editorMiB = (await ornek(a.pid)).ozelMiB;
		await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify({ screen: "devrelab" }))}), setTimeout(() => location.reload(), 60), true)`);
		await bekle(`!window.__eski && ${q(".pb-dv-orta svg")}`);
		await sleep(500);
		await d(`(() => { const e = [...document.querySelectorAll("select")].find((x) => [...x.options].some((o) => /Robot el: tutuş/.test(o.text))); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, [...e.options].find((o) => /Robot el: tutuş/.test(o.text)).value); e.dispatchEvent(new Event("change", { bubbles: true })); return true; })()`);
		await sleep(2500);
		s.uc = await d(`!!${q(".pb-el3b canvas")}`);
		const x = await ornek(a.pid);
		await sleep(5000);
		const y = await ornek(a.pid);
		s.robotElMiB = y.ozelMiB;
		s.robotElCpuYuzde = ((y.cpuSn - x.cpuSn) / 5 / cpus().length) * 100;
	} finally {
		await cdpCikis(a);
		if (!a.cikti()) a.proc.kill();
		await sleep(300);
		try { rmSync(is, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 }); } catch (e) { console.error(`Geçici klasör kaldı: ${e.code}`); }
	}
	return s;
}
const turlar = { Hafif: [], Dengeli: [], Tam: [] };
for (let n = 0; n < Number(tekrar); n++) for (const k of Object.keys(turlar)) turlar[k].push(await tur(k));
const ozet = {};
for (const [k, l] of Object.entries(turlar)) {
	ozet[k] = { editor: l[0].editor, ucBoyutluAcik: l[0].uc };
	for (const a of ["editorMs", "editorMiB", "robotElMiB", "robotElCpuYuzde"]) { const x = l.map((t) => t[a]).sort((m, n) => m - n); const y = (v) => Math.round(v * 10) / 10; ozet[k][a] = `${y(x[Math.floor(x.length / 2)])} (${y(x[0])}–${y(x.at(-1))})`; }
}
writeFileSync(cikti, JSON.stringify({ zaman: new Date().toISOString(), ozet, turlar }, null, 1));
console.table(ozet);
ps.stdin.end();
