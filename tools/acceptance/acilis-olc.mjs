// Gerçek bilgisayarda açılış süresi (0136). Pencerenin görünmesi, ilk gerçek içerik (React'in çizdiği düğme ya da form) ve
// ilk etkileşim (tıklamaya yanıt) ayrı ölçülür; boş pencere zemini içerik sayılmaz. Yazılımla çizim yalnız karşılaştırma içindir.
// Kullanım: node tools/acceptance/acilis-olc.mjs <EXE> [tekrar=5]
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { isaretle } from "../test/koruma.mjs";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]), tekrar = Number(process.argv[3] ?? 5);
const orta = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const work = isaretle(mkdtempSync(join(tmpdir(), "pb-acilis-")));
const env = (k) => ({ ...process.env, PRAXBYTE_AYAR_KLASORU: join(work, k, "ayar"), PRAXBYTE_VERI_KLASORU: join(work, k, "veri") });
/** Sayfa başlangıcı ile olay arasını sayfanın kendi saatinden okur; sürecin başlaması Date.now ile eklenir. */
async function bir(k, udf, bayrak, kaynak) {
	const t0 = Date.now();
	const a = await cdpBaslat(exe, { env: env(k), udf: join(work, udf), bayrak, sabit: true });
	const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
	try {
		// Açılış katmanı düğmeyi örterken ekran kullanılabilir sayılmaz: öğenin ortasında gerçekten kendisi bulunmalı.
		// Çizim kaydı kare ekrana verilince oluşur; donanımla çizimde biraz geç gelir, bu yüzden beklenir.
		const s = await d(`(async () => {
			const o = performance.timeOrigin, kare = () => new Promise((r) => requestAnimationFrame(r)), son = performance.now() + 15000;
			const bul = () => document.querySelector("form .pb-input, .pb-profile-card, .pb-header button");
			const boya = () => performance.getEntriesByType("paint").find((x) => x.name === "first-contentful-paint");
			const ustte = (b) => { const g = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(g.left + g.width / 2, g.top + g.height / 2)); };
			while (!(bul() && ustte(bul()) && boya())) { if (performance.now() > son) return { hata: "ekran 15 saniyede kullanılabilir olmadı" }; await kare(); }
			const hazir = o + performance.now(), t = performance.now();
			bul().focus(); await kare(); await kare();
			return { sayfa: o, icerik: o + boya().startTime, hazir, etkilesim: performance.now() - t };
		})()`);
		if (s.hata) throw Error(s.hata);
		const r = { sayfa: s.sayfa - t0, icerik: s.icerik - t0, kullanilabilir: s.hazir - t0, yanit: s.etkilesim };
		if (kaynak) {
			await sleep(8000);
			const olc = () => JSON.parse(execFileSync("powershell", ["-NoProfile", "-Command", `$h=@{}; $q=@(${a.pid}); while($q){ $n=@(); foreach($i in $q){ $h[$i]=1; $n+=@(Get-CimInstance Win32_Process -Filter "ParentProcessId=$i" | % { [int]$_.ProcessId }) }; $q=$n }; $p=Get-Process -Id @($h.Keys) -EA SilentlyContinue; @{ cpu=($p|measure CPU -Sum).Sum; ozel=($p|measure PrivateMemorySize64 -Sum).Sum/1MB; surec=@($p).Count; an=[DateTimeOffset]::Now.ToUnixTimeMilliseconds() } | ConvertTo-Json -Compress`], { encoding: "utf8", windowsHide: true }));
			const x = olc(); await sleep(8000); const y = olc();
			r.bostaCpu = +(100 * 1000 * (y.cpu - x.cpu) / (y.an - x.an)).toFixed(2); r.ozelMiB = Math.round(y.ozel); r.surec = y.surec;
		}
		return r;
	} finally { await cdpCikis(a).catch(() => {}); a.kapat(); }
}
const ozet = (l) => Object.fromEntries(["sayfa", "icerik", "kullanilabilir", "yanit"].map((x) => [x, { ortanca: Math.round(orta(l.map((y) => y[x]))), hepsi: l.map((y) => Math.round(y[x])) }]));
const sonuc = {};
try {
	for (const [ad, bayrak] of [["donanim", ""], ["yazilim-cizimi", "--use-angle=warp"], ["gpu-kapali", "--disable-gpu"]]) {
		const soguk = [], sicak = [];
		for (let i = 0; i < tekrar; i++) soguk.push(await bir(`${ad}-s${i}`, `${ad}-web-s${i}`, bayrak));
		for (let i = 0; i < tekrar; i++) sicak.push(await bir(`${ad}-sicak`, `${ad}-web-sicak`, bayrak, i === tekrar - 1));
		sonuc[ad] = { ilkAcilis: ozet(soguk), sonraki: ozet(sicak), kaynak: Object.fromEntries(["bostaCpu", "ozelMiB", "surec"].map((k) => [k, sicak.at(-1)[k]])) };
		console.log(ad, JSON.stringify(sonuc[ad]));
	}
} finally { await sleep(500); rmSync(work, { recursive: true, force: true, maxRetries: 10 }); }
console.log("Süreler ms; sürecin başlatılmasından ölçülür. 'ilkAcilis' yeni profil ve boş WebView2 klasörüdür, bilgisayar yeniden başlatılmadığı için disk önbelleği sıcaktır.");
process.exit(0);
