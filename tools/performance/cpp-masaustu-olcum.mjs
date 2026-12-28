// 0.7.12: üretim EXE'siyle C++ laboratuvarı ölçümü. Açılış, ilk ve sonraki derleme, çalıştırma, bellek,
// boşta CPU, kapanış ve artık süreç. Geçici profil kullanılır; yalnız uygulamanın kendi örneği çalışır.
// Kullanım: node tools/performance/cpp-masaustu-olcum.mjs <praxbyte.exe> [tur=3]
// Açılış süresi, WebView2 hata ayıklama bağlantısı dâhil ölçülür; çift tıklamadan biraz uzundur.
// Bellek süreç ağacının toplamıdır ve K24 ölçümü değildir (K24 için Measure-PraxByte.ps1).
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cdpBaslat, cdpCikis, sleep } from "../acceptance/lab-cdp.mjs";
import { isaretle } from "../test/koruma.mjs";

const exe = resolve(process.argv[2]);
const TUR = Number(process.argv[3] ?? 3);
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const dugme = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;

/** Snapshot-PraxByte.ps1'i açık tutar; her istekte 300 ms'lik bir örnek alır. */
async function olcer(pid) {
	const ps = spawn("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
		join(dirname(fileURLToPath(import.meta.url)), "Snapshot-PraxByte.ps1"), "-RootPid", String(pid), "-CpuSampleMs", "300", "-Serve"],
		{ windowsHide: true, stdio: ["pipe", "pipe", "inherit"] });
	let tampon = "";
	const bekleyen = [];
	ps.stdout.setEncoding("utf8").on("data", (v) => {
		const p = (tampon + v).split("\n");
		tampon = p.pop();
		for (const s of p) if (s.trim()) bekleyen.shift()?.(s.trim());
	});
	const oku = () => new Promise((r) => bekleyen.push(r));
	await oku();
	return { al: async () => { const p = oku(); ps.stdin.write("\n"); return JSON.parse(await p); }, kapat: () => ps.stdin.end() };
}

async function tur() {
	const work = isaretle(mkdtempSync(join(tmpdir(), "pb-cpp-olcum-")));
	const t0 = performance.now();
	const a = await cdpBaslat(exe, {
		env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, "veri"), TEMP: work, TMP: work },
		udf: join(work, "web"),
	});
	const d = async (s) => (await a.deger(s)).ok;
	const bekle = async (s) => {
		for (let i = 0; i < 1500; i++) { if (await d(`!!(${s})`).catch(() => false)) return; await sleep(10); }
		throw Error(`Beklenen durum yok: ${s}`);
	};
	const tikla = async (s) => { await bekle(`${s} && !${s}.disabled`); await d(`${s}.click()`); await sleep(140); };
	const tus = async (k, c) => { for (const type of ["keyDown", "keyUp"]) await a.gonder("Input.dispatchKeyEvent", { type, key: k, code: k, windowsVirtualKeyCode: c, ...(k === "Enter" && type === "keyDown" ? { text: "\r" } : {}) }); };
	/** Durum çubuğundaki "Derleme 537 ms" ya da "Derleme 1.01 sn" değerini ms olarak okur. */
	const sure = async (ad) => {
		const m = await d(`[...document.querySelectorAll("span")].map((x) => x.textContent).find((x) => /^${ad} [\\d.]+ (ms|sn)$/.test(x))`);
		const [, v, b] = /([\d.]+) (ms|sn)$/.exec(m ?? "") ?? [];
		if (!v) throw Error(`${ad} süresi okunamadı: ${m}`);
		return b === "sn" ? v * 1000 : Number(v);
	};
	const r = {};
	try {
		await bekle(q("form .pb-input"));
		r.acilisMs = performance.now() - t0;
		await a.gonder("Input.insertText", { text: "Ölçüm" });
		await tikla(q("form button[type=submit]"));
		await tikla(q("#welcome + p + div button:last-child"));
		await tikla(q('.pb-home [data-lab="cpp"]'));
		await tikla(dugme("Öğreticiyi geç"));
		const hazir = q("[data-islem=calistir][aria-disabled=false]");
		await bekle(hazir);
		const o = await olcer(a.pid);
		await tikla(q("[data-ornek=iki-sayi-toplam]"));
		await bekle(hazir);
		const derle = async () => {
			await tus("F7", 118);
			await bekle(`${q("[role=status].lab-durum")}.innerText.includes("Derleniyor")`).catch(() => {});
			await bekle(hazir);
			return await sure("Derleme");
		};
		// Derleme sürerken art arda örnek alınır; en büyük değer tepe sayılır.
		let surer = true;
		const ornekler = [];
		const izle = (async () => { while (surer) ornekler.push(await o.al()); })();
		await sleep(400);
		r.ilkDerlemeMs = await derle();
		r.sonrakiDerlemeMs = [];
		for (let i = 0; i < 5; i++) r.sonrakiDerlemeMs.push(await derle());
		surer = false;
		await izle;
		r.derlemeTepeOzelMib = Math.max(...ornekler.map((x) => x.ozel_calisma_kumesi_mib));
		await tus("F5", 116);
		// Örnek iki sayı ister; canlı konsola tek satırda verilir. Süre, yazma beklemesini de içerir.
		await bekle(q("#cpp-canli-girdi"));
		await d(`(${q("#cpp-canli-girdi")}.focus(), true)`);
		await a.gonder("Input.insertText", { text: "2 3" });
		await tus("Enter", 13);
		await bekle(q(".cpp-son"));
		r.calistirmaMs = await sure("Çalışma");
		await sleep(5000);
		const bos = [];
		for (let i = 0; i < 10; i++) { bos.push(await o.al()); await sleep(200); }
		const ort = (k) => Math.round((bos.reduce((t, x) => t + x[k], 0) / bos.length) * 100) / 100;
		r.labBostaOzelMib = ort("ozel_calisma_kumesi_mib");
		r.labBostaOrantiliMib = ort("orantili_mib");
		r.labBostaCpuYuzde = ort("cpu_yuzde");
		o.kapat();
		r.kapanisMs = await cdpCikis(a);
		await sleep(500);
		r.artikIsKlasoru = (() => { try { return readdirSync(join(work, "PraxByte-Cpp")).length; } catch { return 0; } })();
	} finally {
		a.kapat();
		for (let i = 0; i < 20; i++) { try { rmSync(work, { recursive: true, force: true }); break; } catch { await sleep(250); } }
	}
	return r;
}
const s = [];
for (let i = 0; i < TUR; i++) { s.push(await tur()); console.log(JSON.stringify(s.at(-1), (_, v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v))); }
process.exit(0);
