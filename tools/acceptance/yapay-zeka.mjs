// 0.9.6: yerel yapay zekâ öğretmeni gerçek EXE'de. Kurulu model klasörünü (ya da PRAXBYTE_MODEL_KLASORU) kullanır:
//   node tools/test/calistir.mjs gizli --yalniz=yapay-zeka --exe=<praxbyte.exe>
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { freemem, tmpdir, totalmem } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const modelKlasoru = process.env.PRAXBYTE_MODEL_KLASORU;
if (!modelKlasoru) throw Error("PRAXBYTE_MODEL_KLASORU verilmeli; kullanıcının kurulu modeli kendiliğinden kullanılmaz.");
const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const is = mkdtempSync(join(tmpdir(), "pb-yz-"));
const a = await cdpBaslat(exe, {
	env: { ...process.env, PRAXBYTE_MODEL_KLASORU: modelKlasoru, PRAXBYTE_AYAR_KLASORU: join(is, "ayar"), PRAXBYTE_VERI_KLASORU: join(is, "veri"), TEMP: is, TMP: is },
	udf: join(is, "web"),
});
const d = async (s) => {
	const r = await a.deger(s);
	if (r.hata) throw Error(JSON.stringify(r.hata));
	return r.ok;
};
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const dugme = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const bekle = async (s, ms = 20000) => {
	const son = Date.now() + ms;
	while (Date.now() < son) {
		if (await d(`!!(${s})`).catch(() => false)) return;
		await sleep(50);
	}
	throw Error(`Beklenen durum yok: ${s} · ${await d(`${q("#pb-ogretmen")}?.innerText.slice(-700)`)}`);
};
const tikla = async (s) => {
	await bekle(`${s} && !${s}.disabled`);
	await d(`${s}.click()`);
	await sleep(80);
};
const cek = async (ad) => {
	await sleep(300);
	const r = await a.gonder("Page.captureScreenshot", { format: "png" });
	writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64"));
};
const motorlar = () =>
	execFileSync("tasklist", ["/fi", "imagename eq llama-server.exe", "/fo", "csv", "/nh"], { encoding: "utf8", windowsHide: true })
		.split(/\r?\n/).filter((x) => x.startsWith('"llama')).length;
const onceki = motorlar();
/** Bilgisayarın tamamındaki kullanım (MB); model açılmadan, açıkken ve kapanınca karşılaştırılır. */
const bellek = () => {
	let vram = null;
	try { vram = Number(execFileSync("nvidia-smi", ["--query-gpu=memory.used", "--format=csv,noheader,nounits"], { encoding: "utf8", windowsHide: true }).trim()); } catch { /* NVIDIA kartı yoksa ölçülmez */ }
	return { ram: Math.round((totalmem() - freemem()) / 1048576), vram };
};
const bos = bellek();
const yanit = () => d(`[...document.querySelectorAll(".pb-og-yanit:not([aria-busy])")].at(-1)?.innerText ?? ""`);
const sayi = () => d(`document.querySelectorAll(".pb-og-yanit:not([aria-busy])").length`);
const sonrakiYanit = async (is) => {
	const n = await sayi();
	const t = Date.now();
	await is();
	await bekle(`document.querySelectorAll(".pb-og-yanit:not([aria-busy])").length > ${n}`, 90000);
	const y = await yanit();
	console.log(`-- ${Date.now() - t} ms: ${y.replace(/\s+/g, " ").slice(0, 220)}`);
	return y;
};
const sor = (s) => sonrakiYanit(async () => {
	await d(`${q(".pb-og-sor textarea")}.focus()`);
	await a.gonder("Input.insertText", { text: s });
	await tikla(q(".pb-og-sor button[type=submit]"));
});
const secenek = (t) => sonrakiYanit(async () => {
	await d(`${q(".pb-og-secenekler details")}.open = true`);
	await tikla(dugme(t));
});

try {
	await bekle(q("form .pb-input"));
	await d(`${q("form .pb-input")}.focus()`);
	await a.gonder("Input.insertText", { text: "Deneme" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	assert.equal((await a.inv("yz_durum")).ok.durum, "kapali");
	assert.equal(motorlar(), onceki);
	console.log("GEÇTİ  uygulama açılınca model kendiliğinden yüklenmez");

	await d(`sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify({ screen: "lessons", bolum: "dersler", egitim: "cpp", lesson: "cpp.c05-for-dongusu" }))})`);
	await a.gonder("Page.reload", {});
	await tikla(q(".pb-og-dugme"));
	await bekle(q("#pb-ogretmen"));
	const dersten = await sor("for döngüsü nedir");
	assert.doesNotMatch(dersten, /Gemma/);
	console.log("GEÇTİ  model kapalıyken yanıt derslerden gelir");
	const t0 = Date.now();
	await tikla(dugme("Yapay zekâyı aç"));
	await bekle(dugme("Yapay zekâyı kapat"), 120000);
	console.log(`GEÇTİ  model açıldı (${Date.now() - t0} ms)`);
	assert.equal(motorlar(), onceki + 1);

	const y = await sor("for ile while arasındaki fark ne?");
	assert.match(y, /Gemma 4 E4B yazdı/);
	assert.match(y, /Dayandığı ders/);
	await cek("yapay-zeka-ogretmen");
	assert.match(await secenek("Daha basit anlat"), /Gemma/);
	assert.match(await secenek("Benzer soru oluştur"), /Gemma/);
	await cek("yapay-zeka-secenek");
	console.log("GEÇTİ  serbest soru ve seçenekler modelle yanıtlanır, dayandığı ders gösterilir");

	// 0.9.8: yanıtın altındaki düğmeler ve çıktı tahmini uyarısı.
	assert.match(await sonrakiYanit(() => tikla(`[...document.querySelectorAll("button")].filter((b) => b.innerText.trim() === "Daha kısa").at(-1)`)), /Gemma/);
	assert.match(await sor("Bu kod ne yazar: for (int i = 0; i < 3; i++) std::cout << i;"), /çıktı modelin tahminidir/);
	console.log("GEÇTİ  yanıt kısaltılır; çıktı sorusunda tahmin uyarısı görünür");

	const n = await sayi();
	await d(`${q(".pb-og-secenekler details")}.open = true`);
	await tikla(dugme("Daha ayrıntılı anlat"));
	await bekle(`${q(".pb-og-yanit[aria-busy]")}?.innerText.length > 120`, 60000);
	await tikla(dugme("Durdur"));
	await bekle(`document.querySelectorAll(".pb-og-yanit:not([aria-busy])").length > ${n}`, 3000);
	assert.match(await yanit(), /Yanıt burada durdu/);
	console.log("GEÇTİ  yazılan yanıt durdurulur, yazılan bölüm kalır");
	assert.match(await sor("dizi nedir?"), /Gemma/);
	console.log("GEÇTİ  durdurduktan sonra yeni soru yanıtlanır");

	const acik = bellek();
	await tikla(dugme("Yapay zekâyı kapat"));
	await bekle(dugme("Yapay zekâyı aç"));
	await sleep(3000);
	const son = bellek();
	console.log(`ÖLÇÜM  kullanılan bellek (RAM / ekran kartı, MB): önce ${bos.ram} / ${bos.vram}, açıkken ${acik.ram} / ${acik.vram}, kapanınca ${son.ram} / ${son.vram}`);
	if (bos.vram !== null) assert.ok(son.vram < bos.vram + 300, "ekran kartı belleği bırakılmalı");
	assert.equal(motorlar(), onceki);
	console.log("GEÇTİ  model kapanınca süreç ve belleği bırakılır");
	await tikla(dugme("Yapay zekâyı aç"));
	await bekle(dugme("Yapay zekâyı kapat"), 60000);
	await cdpCikis(a);
	await sleep(500);
	assert.equal(motorlar(), onceki);
	console.log("GEÇTİ  model açıkken uygulama kapanınca motor süreci kalmaz");
} catch (e) {
	if (!a.cikti()) await cek("yapay-zeka-hata").catch(() => {});
	throw e;
} finally {
	if (!a.cikti()) await cdpCikis(a);
}
