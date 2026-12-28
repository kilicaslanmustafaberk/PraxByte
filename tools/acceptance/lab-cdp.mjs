// Laboratuvar masaüstü kabul düzeneklerinin ortak parçası: üretim EXE'sini verilen ortamla açar ve
// WebView2 uzak hata ayıklama bağlantısı (CDP) üzerinden sayfanın kendi Tauri köprüsünü
// (window.__TAURI_INTERNALS__.invoke) çağırır. Arayüze düğme eklenmez; komutlar gerçek IPC, izin
// ve Rust zincirinden geçer. Yeni paket gerekmez (Node 22+ WebSocket ve fetch).
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { dirname, resolve } from "node:path";
import { sinamaOrtami } from "../test/koruma.mjs";
import { gizliBaslat, gorunurIzni } from "../test/masaustu.mjs";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/// Etkileşimli derste izleme paneli kapalı başlar (K65). Kapalıysa başlıktaki düğmesiyle açar; düğme yoksa false döner.
export const PANEL_AC = `(() => { const b = document.querySelector('.pb-header [aria-label="Çalışma paneli"]'); if (!b) return false; if (b.getAttribute("aria-pressed") === "false") b.click(); return true; })()`;

// Varsayılan olarak Windows boş bir bağlantı noktası seçer. Açıkça verilen
// başlangıç numarasında da dolu bir WebView2 oturumuna bağlanma.
let baslangic = Number(process.env.PB_CDP_PORT) || 0;
export async function bosPort(istenen = 0) {
	const sunucu = createServer();
	await new Promise((resolve, reject) => {
		sunucu.once("error", reject);
		sunucu.listen(istenen, "127.0.0.1", resolve);
	});
	const { port } = sunucu.address();
	await new Promise((resolve) => sunucu.close(resolve));
	return port;
}

/// `env` sürecin ortamının tamamıdır (birleştirme çağıranda yapılır). `cwd` verilmezse
/// Node'un çalışma klasörü kullanılır. `udf` WebView2 kullanıcı verisi klasörüdür, `sabit` açıkken klasör yeniden kullanılır, `bayrak` yalnız o süreç için ek tarayıcı seçeneğidir. Uygulama, kullanıcı
/// görünür test izni vermedikçe ayrı ve görünmez bir Windows masaüstünde açılır (tools/test).
export async function cdpBaslat(exe, { env, cwd, udf, bayrak = "", sabit = false }) {
	const port = await bosPort(baslangic ? ++baslangic : 0);
	const gorunur = gorunurIzni();
	const tam = {
		...sinamaOrtami(env, dirname(resolve(udf))),
		WEBVIEW2_USER_DATA_FOLDER: sabit ? udf : `${udf}-${port}`,
		WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}${gorunur ? "" : " --disable-features=CalculateNativeWinOcclusion"}${bayrak && ` ${bayrak}`}`,
	};
	const t0 = performance.now();
	const proc = gorunur
		? spawn(exe, [], { env: tam, cwd, stdio: "ignore" })
		: await gizliBaslat(exe, { env: tam, cwd });
	let cikti = null;
	proc.on("exit", (c) => {
		cikti = { kod: c, t: performance.now() };
	});
	let ws = null;
	for (let i = 0; i < 200 && !ws; i++) {
		await sleep(100);
		try {
			const l = await (
				await fetch(`http://127.0.0.1:${port}/json/list`)
			).json();
			const s = l.find((x) => x.type === "page" && x.webSocketDebuggerUrl);
			if (s) ws = new WebSocket(s.webSocketDebuggerUrl);
		} catch {}
	}
	if (!ws) {
		proc.kill();
		throw new Error("WebView2 hata ayıklama bağlantısı kurulamadı");
	}
	await new Promise((r, j) => {
		ws.onopen = r;
		ws.onerror = j;
	});
	let id = 0;
	const bekleyen = new Map();
	/// Etkinleştirilen CDP alanlarından gelen bildirimler (ör. Log.entryAdded); yoksa boş kalır.
	const bildirimler = [];
	ws.onmessage = (m) => {
		const d = JSON.parse(m.data);
		if (d.id && bekleyen.has(d.id)) {
			bekleyen.get(d.id).resolve(d);
			bekleyen.delete(d.id);
		} else if (d.method) bildirimler.push(d);
	};
	ws.onclose = () => {
		for (const p of bekleyen.values()) p.reject(new Error("WebView2 yanıt gelmeden kapandı"));
		bekleyen.clear();
	};
	const gonder = (method, params) =>
		new Promise((resolve, reject) => {
			if (ws.readyState !== WebSocket.OPEN) throw new Error("WebView2 bağlantısı kapalı");
			id += 1;
			// Sayfa tam bu sırada değişirse yanıt hiç gelmeyebilir; test sonsuza dek beklemek yerine kalır.
			const no = id;
			const sayac = setTimeout(() => {
				bekleyen.delete(no);
				reject(new Error(`WebView2 120 saniyede yanıt vermedi: ${method} ${params?.expression ?? ""}`.slice(0, 400)));
			}, 120_000);
			bekleyen.set(no, {
				resolve: (v) => { clearTimeout(sayac); resolve(v); },
				reject: (e) => { clearTimeout(sayac); reject(e); },
			});
			ws.send(JSON.stringify({ id: no, method, params }));
		});
	const deger = async (ifade) => {
		const d = await gonder("Runtime.evaluate", {
			expression: `(async () => { try { return { ok: await (${ifade}) }; } catch (e) { return { hata: e }; } })()`,
			awaitPromise: true,
			returnByValue: true,
		});
		if (d.exceptionDetails) throw new Error(JSON.stringify(d.exceptionDetails));
		return d.result.result.value;
	};
	for (let i = 0; i < 200; i++) {
		const v = await deger(
			"typeof window.__TAURI_INTERNALS__?.invoke === 'function' && document.readyState",
		);
		if (v.ok === "complete") break;
		await sleep(100);
	}
	const hazirMs = Math.round(performance.now() - t0);
	// Gizli masaüstünde pencere hiç ön plana geçmez; sayfanın odak davranışı öykünülür.
	if (!gorunur) await gonder("Emulation.setFocusEmulationEnabled", { enabled: true });
	const inv = (komut, args = {}) =>
		deger(
			`window.__TAURI_INTERNALS__.invoke(${JSON.stringify(komut)}, ${JSON.stringify(args)})`,
		);
	return {
		proc,
		pid: proc.pid,
		hazirMs,
		deger,
		gonder,
		bildirimler,
		inv,
		cikti: () => cikti,
		kapat: () => ws.close(),
	};
}

/// Uygulamadan çıkar; kapanma süresini (ms) ya da kapanmadıysa null döner.
export async function cdpCikis(a) {
	const t = performance.now();
	// Süreç kapanırken yanıt gelmeyebilir; bekleme süreyle sınırlanır (yoksa Node olay döngüsü
	// boşalır ve betik sessizce biter).
	await Promise.race([a.inv("app_exit").catch(() => {}), sleep(3000)]);
	for (let i = 0; i < 100 && !a.cikti(); i++) await sleep(50);
	a.kapat();
	return a.cikti() ? Math.round(a.cikti().t - t) : null;
}
