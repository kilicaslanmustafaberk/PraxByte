// 0.7.3E paket kilidi ölçümü: C++ laboratuvarına ilk ve sonraki girişte dil paketi doğrulama
// süresi, ana sürecin tanıtıcı (handle) sayısı ve özel belleği, laboratuvardan çıkışta
// kaynakların bırakılması ve uygulama kapanışı. Üretim EXE'si geçici profille açılır.
// Kullanım: node tools/performance/cpp-paket-olcum.mjs <exe> [tur]
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "../acceptance/lab-cdp.mjs";
import { isaretle } from "../test/koruma.mjs";

const exe = resolve(process.argv[2]);
const tur = Number(process.argv[3] ?? 5);
const work = isaretle(mkdtempSync(join(tmpdir(), "pb-cpp-olcum-")));
const a = await cdpBaslat(exe, {
	env: {
		...process.env,
		PRAXBYTE_AYAR_KLASORU: join(work, "ayar"),
		PRAXBYTE_VERI_KLASORU: join(work, "veri"),
		TEMP: work,
		TMP: work,
	},
	udf: join(work, "web"),
});
const d = async (s) => {
	const r = await a.deger(s);
	if (r.hata !== undefined) throw Error(JSON.stringify(r.hata));
	return r.ok;
};
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
async function wait(s, n = 1500) {
	for (let i = 0; i < n; i++) {
		if (await d(`!!(${s})`).catch(() => false)) return;
		await sleep(20);
	}
	throw Error(`Beklenen durum yok: ${s}`);
}
const tikla = async (s) => {
	await wait(s);
	await d(`${s}.click()`);
};
const dugme = (t) =>
	`Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim()===${JSON.stringify(t)})`;
/** Ana sürecin tanıtıcı sayısı, özel bellek ve çalışma kümesi (MiB). */
function surec() {
	const c = execFileSync(
		"powershell.exe",
		[
			"-NoProfile",
			"-Command",
			`$p=Get-Process -Id ${a.pid}; "$($p.HandleCount) $($p.PrivateMemorySize64) $($p.WorkingSet64)"`,
		],
		{ windowsHide: true, encoding: "utf8" },
	)
		.trim()
		.split(" ")
		.map(Number);
	return {
		tanitici: c[0],
		ozel: +(c[1] / 1048576).toFixed(1),
		calisma: +(c[2] / 1048576).toFixed(1),
	};
}
const satirlar = [];
const kaydet = (ad, ek = {}) => {
	const s = { ad, ...surec(), ...ek };
	satirlar.push(s);
	console.log(JSON.stringify(s));
};
const hazir = q("[data-islem=derle][aria-disabled=false]");

try {
	await wait(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Ölçüm" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await wait(q(".pb-home"));
	await sleep(3000);
	kaydet("ana-sayfa");
	for (let i = 1; i <= tur; i++) {
		const t0 = Date.now();
		await tikla(q('.pb-home [data-lab="cpp"]'));
		if (i === 1) {
			await wait(q(".pb-guide"));
			await tikla(dugme("Öğreticiyi geç"));
		}
		await wait(hazir);
		const ms = Date.now() - t0;
		await sleep(1500);
		kaydet(`lab-giris-${i}`, { hazirMs: ms });
		await tikla(q('.pb-rail-item[aria-label="Ana sayfa"]'));
		await wait(q(".pb-home"));
		await sleep(2500);
		kaydet(`lab-cikis-${i}`);
	}
	const t0 = Date.now();
	const kod = await cdpCikis(a);
	console.log(JSON.stringify({ ad: "kapanis", ms: Date.now() - t0, kod }));
} finally {
	if (!a.cikti()) await cdpCikis(a).catch(() => {});
	await sleep(500);
	rmSync(work, { recursive: true, force: true });
}
