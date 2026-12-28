// Gizli masaüstünde aynı sentetik akışın süre ve bellek ölçümü (0129-C). Gerçek profil, model ve MySQL kullanılmaz.
// Kullanım: node tools/performance/gizli-olcum.mjs <sonuç.json> <tekrar> <boşta saniye> <ad=exe> [<ad=exe> ...]
// Süre sınırı: kapalı masaüstünde ekrana gerçek yansıma ölçülmez; "görüldü" öğenin sayfada oluşup çizim karesi geçmesidir.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { cpus, freemem, tmpdir, totalmem } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { cdpBaslat, cdpCikis, sleep } from "../acceptance/lab-cdp.mjs";
import { isaretle } from "../test/koruma.mjs";

const [cikti, tekrar, bosta, ...adaylar] = process.argv.slice(2);
const ps = spawn(`${process.env.SystemRoot}/System32/WindowsPowerShell/v1.0/powershell.exe`, ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", join(import.meta.dirname, "surec-ornek.ps1")], { windowsHide: true, stdio: ["pipe", "pipe", "inherit"] });
const bekleyen = [];
createInterface({ input: ps.stdout }).on("line", (s) => bekleyen.shift()?.(JSON.parse(s)));
const ornek = (pid) => new Promise((r) => { bekleyen.push(r); ps.stdin.write(`${pid}\n`); });
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const metin = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const rail = (t) => q(`.pb-rail-item[aria-label="${t}"]`);

async function tur(exe, no) {
	const is = isaretle(mkdtempSync(join(tmpdir(), "pb-olcum-")));
	const env = { ...process.env, PRAXBYTE_VERI_KLASORU: join(is, "veri"), PRAXBYTE_AYAR_KLASORU: join(is, "ayar"), PRAXBYTE_MODEL_KLASORU: join(is, "yz"), PRAXBYTE_SQL_KLASORU: join(is, "sql"), TEMP: is, TMP: is };
	delete env.PRAXBYTE_GORUNUR_TEST;
	const s = { no, ms: {}, bellek: {} };
	let a;
	const d = async (x) => { const r = await a.deger(x); if (r.hata !== undefined) throw Error(`${x}: ${JSON.stringify(r.hata)}`); return r.ok; };
	const bekle = async (x, ms = 60000) => { for (const son = Date.now() + ms; Date.now() < son; await sleep(15)) if (await d(`!!(${x})`).catch(() => false)) return Date.now(); throw Error(`Beklenen durum yok: ${x}\n${await d("document.body.innerText.slice(-600)").catch(() => "")}`); };
	/// Tıklama ile hedefin çizilmesi arasını sayfanın kendi saatiyle ölçer.
	const olc = async (ad, tik, hazir) => {
		await bekle(`${tik} && !${tik}.disabled`);
		s.ms[ad] = await d(`new Promise((tamam, ret) => { const t = performance.now(); ${tik}.click(); const bak = () => { if (${hazir}) return requestAnimationFrame(() => tamam(Math.round(performance.now() - t))); if (performance.now() - t > 60000) return ret("süre doldu: ${ad}"); setTimeout(bak, 4); }; bak(); })`);
		await sleep(400);
	};
	const al = async (ad) => {
		await sleep(1500);
		await a.gonder("HeapProfiler.collectGarbage", {}).catch(() => {});
		const js = (await a.gonder("Runtime.getHeapUsage", {})).result;
		const o = await ornek(a.pid);
		s.bellek[ad] = { ...o, jsMiB: js ? js.usedSize / 2 ** 20 : null };
		return o;
	};
	// Laboratuvarlar doğrudan ekran kaydıyla açılır; süre sayfanın yeniden yüklenmesini de içerir.
	const git = async (ad, g, hazir) => {
		await d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(g))}), setTimeout(() => location.reload(), 60), true)`);
		const t = await bekle(`!window.__eski && ${hazir}`);
		if (ad) s.ms[ad] = Math.round(t - await d("performance.timeOrigin"));
		await sleep(500);
	};
	const ac = async (ad, hazir) => {
		a = await cdpBaslat(exe, { env, udf: join(is, "web"), });
		const t = await bekle(hazir);
		const o = await ornek(a.pid);
		const ilk = await d(`(() => { const p = performance.getEntriesByType("paint").find((x) => x.name === "first-contentful-paint"); return p ? performance.timeOrigin + p.startTime : null; })()`);
		s.ms[`${ad}: ilk içerik çizimi`] = ilk && Math.round(ilk - o.dogum);
		s.ms[`${ad}: kullanılabilir`] = Math.round(t - o.dogum);
		s.ms[`${ad}: sayfa başlangıcı`] = Math.round(await d("performance.timeOrigin") - o.dogum);
	};
	try {
		await ac("soğuk profil ekranı", q("form .pb-input"));
		await al("profil ekranı");
		const { ok: p } = await a.inv("profile_create", { name: "Ölçüm", avatar: 1 });
		await d(`(localStorage.setItem("welcome-${p.id}", "0"), setTimeout(() => location.reload(), 60), true)`);
		await bekle(q(".pb-profile-card"));
		await olc("ana sayfa (profil seçince)", q(".pb-profile-card"), q(".pb-home"));
		// İlk kullanım karşılaması varsa kapat; ölçüme girmez.
		await sleep(800);
		await al("ana sayfa");
		await olc("Eğitimler", rail("Eğitimler"), `!${q(".pb-home")} && ${q("main button")}`);
		await git("ilk ders (yenilemeyle)", { screen: "lessons", egitim: "cpp", lesson: "cpp.c00-program-ve-algoritma" }, `${q("main h1")} && document.body.innerText.length > 1500`);
		await al("ders");
		await olc("Not defteri", rail("Not defterim"), q(".pb-notes"));
		await olc("Harita", rail("Harita"), q(".pb-hs"));
		await olc("CodeMirror editörü", rail("Kod editörü"), q(".cm-content"));
		await al("CodeMirror");
		const { ok: o } = await a.inv("profile_active");
		const ayar = { version: 1, ...(o.settings ?? {}), editor: { ...(o.settings?.editor ?? {}), kind: "monaco" } };
		const y = await a.inv("profile_settings_save", { session: o.session, document: ayar });
		if (y.hata !== undefined) throw Error(JSON.stringify(y.hata));
		// Açık sayfa kendi ayarını yeniden yazabilir; seçim profil yeniden açılınca okunur.
		await a.inv("profile_close");
		await git(null, { screen: "start" }, q(".pb-profile-card"));
		await d(`(${q(".pb-profile-card")}.click(), true)`);
		await bekle(q(".pb-home"));
		// Monaco ayrı belgede açılır; giriş ve çıkış sayfayı yeniler. Süre dışarıdan, yaklaşık 20 ms adımla ölçülür.
		await bekle(rail("Kod editörü"));
		const m0 = Date.now();
		await d(`(${rail("Kod editörü")}.click(), true)`).catch(() => {});
		s.ms["Monaco editörü"] = await bekle(q(".monaco-editor .view-line")) - m0;
		await sleep(400);
		await al("Monaco");
		const c0 = Date.now();
		await d(`(${rail("Ana sayfa")}.click(), true)`).catch(() => {});
		s.ms["Monaco'dan ana sayfaya"] = await bekle(q(".pb-home")) - c0;
		await sleep(400);
		await git("Python laboratuvarı (yenilemeyle)", { screen: "pylab" }, metin("Çalıştır"));
		// Konsolda önceden açıklama yazısı bulunur; sonuç yazının değişmesi ve düğmenin yeniden açılmasıdır.
		const kon = `(${q(".pb-js-konsol")}?.innerText ?? "")`;
		const hazirla = () => d(`(window.__k = ${kon}, true)`);
		const bitti = `${kon} !== window.__k && ${kon}.trim().length > 3 && !/açılıyor…|Derleniyor…|Çalışıyor…/.test(${kon}) && ${metin("Çalıştır")} && !${metin("Çalıştır")}.disabled`;
		await hazirla();
		await olc("Python ilk çalıştırma", metin("Çalıştır"), bitti);
		s.pyCikti = (await d(kon)).slice(0, 80);
		await al("Python çalıştıktan sonra");
		await git("C laboratuvarı (yenilemeyle)", { screen: "clab" }, `${metin("Çalıştır")} && ${q(".cm-content, .monaco-editor")}`);
		await sleep(300);
		await hazirla();
		await olc("C derleme ve ilk çalıştırma", metin("Çalıştır"), `(${bitti}) || ${q(".pb-term-yanit input")}`).then(async () => { s.cCikti = (await d(kon)).slice(0, 80); }).catch((e) => { s.ms["C derleme ve ilk çalıştırma"] = null; s.not = String(e).slice(0, 200); });
		await git("Devre laboratuvarı (yenilemeyle)", { screen: "devrelab" }, q(".pb-dv-orta svg"));
		await al("devre");
		const uc = `[...document.querySelectorAll("select")].find((x) => [...x.options].some((o) => /Robot el/.test(o.text)))`;
		s.ms["3B robot el"] = await d(`new Promise((tamam, ret) => { const t = performance.now(); const e = ${uc}; e.value = [...e.options].find((o) => /Robot el/.test(o.text)).value; e.dispatchEvent(new Event("change", { bubbles: true })); const bak = () => { if (${q(".pb-el3b canvas")}) return requestAnimationFrame(() => tamam(Math.round(performance.now() - t))); if (performance.now() - t > 30000) return ret("3B açılmadı"); setTimeout(bak, 4); }; bak(); })`).catch((e) => { s.not3b = String(e).slice(0, 200); return null; });
		await al("3B açık");
		// Beş giriş çıkış: ağır ekranlara girip ana sayfaya dönülür.
		const cik = async () => { await bekle(rail("Ana sayfa")); await d(`(${rail("Ana sayfa")}.click(), true)`).catch(() => {}); await bekle(q(".pb-home")); await sleep(400); };
		await cik();
		const once = await al("beş tur öncesi ana sayfa");
		for (let i = 0; i < 5; i++) {
			for (const [r, h] of [["Kod editörü", ".monaco-editor .view-line"], ["Harita", ".pb-hs"], ["Not defterim", ".pb-notes"]]) { await bekle(rail(r)); await d(`(${rail(r)}.click(), true)`).catch(() => {}); await bekle(q(h)); await sleep(150); }
			await cik();
		}
		const sonra = await al("beş tur sonrası");
		await sleep(Number(bosta) * 1000);
		const son = await al("bekleme sonrası");
		s.kalan = { ozelMiB: son.ozelMiB - once.ozelMiB, surec: son.surec - once.surec, bostaCpuYuzde: ((son.cpuSn - sonra.cpuSn) / (Number(bosta) + 1.5) / cpus().length) * 100, bostaYazMiB: son.yazMiB - sonra.yazMiB, bostaOkuMiB: son.okuMiB - sonra.okuMiB };
		s.kapanisMs = await cdpCikis(a);
		await sleep(800);
		await ac("ısınmış profil ekranı", q(".pb-profile-card"));
		await olc("ana sayfa (ısınmış)", q(".pb-profile-card"), q(".pb-home"));
		await cdpCikis(a);
	} finally {
		if (a && !a.cikti()) { await cdpCikis(a); if (!a.cikti()) a.proc.kill(); }
		await sleep(500);
		try { rmSync(is, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 }); } catch (e) { console.error(`Geçici klasör kaldı: ${e.code}`); }
	}
	return s;
}
const ozetle = (l) => { const x = l.filter((v) => typeof v === "number").sort((a, b) => a - b); if (!x.length) return null; const o = x.length % 2 ? x[(x.length - 1) / 2] : (x[x.length / 2 - 1] + x[x.length / 2]) / 2; const y = (v) => Math.round(v * 10) / 10; return { ortanca: y(o), en_az: y(x[0]), en_cok: y(x.at(-1)), n: x.length }; };
const sonuc = existsSync(cikti) ? JSON.parse(readFileSync(cikti, "utf8")) : { bilgisayar: { islemci: cpus()[0].model, ramGiB: Math.round(totalmem() / 2 ** 30) }, kosullar: [], turlar: {} };
mkdirSync(join(resolve(cikti), ".."), { recursive: true });
let hata = 0;
for (let n = 1; n <= Number(tekrar); n++)
	for (const x of adaylar) {
		const [ad, yol] = x.split("=");
		sonuc.kosullar.push({ zaman: new Date().toISOString(), ad, n, bosRamGiB: Math.round(freemem() / 2 ** 30 * 10) / 10 });
		try {
			const t = await tur(resolve(yol), n);
			(sonuc.turlar[ad] ??= []).push(t);
			console.log(`${ad} tur ${n} tamam${t.not ? ` (${t.not})` : ""}${t.not3b ? ` (${t.not3b})` : ""}`);
		} catch (e) { hata++; (sonuc.hatalar ??= []).push({ ad, n, hata: String(e.stack ?? e).slice(0, 900) }); console.log(`${ad} tur ${n} KALDI ${String(e).slice(0, 500)}`); }
		writeFileSync(cikti, JSON.stringify(sonuc, null, 1));
	}
sonuc.ozet = {};
for (const [ad, l] of Object.entries(sonuc.turlar)) {
	const o = (sonuc.ozet[ad] = { ms: {}, bellek: {}, kalan: {} });
	for (const k of Object.keys(l[0].ms)) o.ms[k] = ozetle(l.map((t) => t.ms[k]));
	for (const k of Object.keys(l[0].bellek)) o.bellek[k] = { ozelMiB: ozetle(l.map((t) => t.bellek[k]?.ozelMiB)), jsMiB: ozetle(l.map((t) => t.bellek[k]?.jsMiB)), surec: ozetle(l.map((t) => t.bellek[k]?.surec)), okuMiB: ozetle(l.map((t) => t.bellek[k]?.okuMiB)), yazMiB: ozetle(l.map((t) => t.bellek[k]?.yazMiB)), cpuSn: ozetle(l.map((t) => t.bellek[k]?.cpuSn)), adlar: l[0].bellek[k]?.adlar };
	for (const k of Object.keys(l[0].kalan)) o.kalan[k] = ozetle(l.map((t) => t.kalan[k]));
	o.kapanisMs = ozetle(l.map((t) => t.kapanisMs));
}
writeFileSync(cikti, JSON.stringify(sonuc, null, 1));
ps.stdin.end();
process.exit(hata ? 1 : 0);
