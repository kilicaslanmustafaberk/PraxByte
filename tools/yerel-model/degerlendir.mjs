// 0.9.6: kurulu yerel modeli, uygulamanın gerçekten gönderdiği iletilerle dener ve ölçer.
//   node tools/yerel-model/degerlendir.mjs <kök klasör> <model.gguf> <çıktı klasörü> [islemci] [yalnız=ad,ad]
// Kök klasörde `motor/` ve `modeller/` bulunur. İletiler src/ogretmen/yerelModel.ts dosyasından gelir.
// Otomatik sonuç üç sınıftır: gerekli kavramlar tam, eksik, kritik yanlış. İnsan değerlendirmesinin yerine geçmez;
// yanitlar.md okunarak ayrıca yargılanır.
// Betik yalnız kendi başlattığı llama-server sürecini kullanır ve sonunda kapatır; ağa çıkmaz.
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import { dilAdi, dilKaynaklari, farkKaynaklari, modelKaynaklari } from "../../apps/desktop/src/ogretmen/yardimci.ts";
import { dersKaynaklari, dogrulanamayanAdlar } from "../../apps/desktop/src/ogretmen/cekirdek.ts";
import { istekKur } from "../../apps/desktop/src/ogretmen/saglayici.ts";
import { gorev, jetonSiniri, mesajlariKur, sozlesmeyeCevir, supheliKoduCikar } from "../../apps/desktop/src/ogretmen/yerelModel.ts";
import { secimGorevi } from "../../apps/desktop/src/ogretmen/secim.ts";
import { SORULAR as ILK } from "./sorular.mjs";
import { SORULAR_2 } from "./sorular-2.mjs";
import { SORULAR_3 } from "./sorular-3.mjs";
import { SORULAR_4 } from "./sorular-4.mjs";
import { SORULAR_5 } from "./sorular-5.mjs";

const KATEGORI = [[/^disi|enjeksiyon/, "sinir"], [/^hata/, "hata"], [/^ipucu/, "ipucu"], [/^(satir|tumu)/, "satir"], [/^cikti/, "cikti"], [/^(basit|gunluk|ayrinti)/, "turkce"], [/^(degerlendir|benzer|fark)/, "uygulama"], [/./, "temel"]];
/** İlk kümedeki desenler de aynı ölçüte çevrilir. */
const SORULAR = [
	...ILK.map(({ olmali = [], olmamali = [], ...s }) => ({
		...s, kategori: KATEGORI.find(([r]) => r.test(s.ad))[1],
		gerekli: olmali.map((desen) => ({ kavram: String(desen), desen })), kritik: olmamali.map((desen) => ({ kavram: String(desen), desen })),
	})),
	...SORULAR_2,
	...SORULAR_3,
	...SORULAR_4,
	...SORULAR_5,
];

const [kok, model, cikti, ...ek] = process.argv.slice(2);
const islemci = ek.includes("islemci");
const yalniz = ek.find((x) => x.startsWith("yalniz="))?.slice(7).split(",");
mkdirSync(cikti, { recursive: true });
const kapi = await new Promise((r) => {
	const s = createServer().listen(0, "127.0.0.1", () => {
		const { port } = s.address();
		s.close(() => r(port));
	});
});
const anahtar = randomBytes(24).toString("hex");
const t0 = performance.now();
const surec = spawn(
	resolve(kok, "motor/llama-server.exe"),
	["-m", resolve(kok, "modeller", model), "--host", "127.0.0.1", "--port", String(kapi), "--offline", "--no-ui", "--no-slots", "--no-agent",
		"-c", "8192", "-np", "1", "--cache-ram", "256", "--reasoning", "off", ...(islemci ? ["--device", "none"] : [])],
	{ env: { SystemRoot: process.env.SystemRoot, LLAMA_API_KEY: anahtar }, stdio: "ignore", windowsHide: true },
);
const kapat = () => surec.exitCode === null && surec.kill();
process.on("exit", kapat);
const iste = (yol, sec = {}) =>
	fetch(`http://127.0.0.1:${kapi}${yol}`, { ...sec, headers: { authorization: `Bearer ${anahtar}`, "content-type": "application/json", connection: "close" } }); // Bekleyen eski bağlantı kopmuş olabilir; her istek yeni bağlantı açar.
while (!(await iste("/health").then((r) => r.ok).catch(() => false))) {
	if (surec.exitCode !== null) throw Error(`motor kapandı: ${surec.exitCode}`);
	await new Promise((r) => setTimeout(r, 100));
}
const yukleme = Math.round(performance.now() - t0);

/** Sürecin belleği ve işlemci süresi; ekran kartı belleği yalnız bu sürecin payıdır. */
const olc = () => {
	const p = JSON.parse(
		execFileSync("powershell", ["-NoProfile", "-Command",
			`$p = Get-Process -Id ${surec.pid}; $g = (Get-Counter '\\GPU Process Memory(pid_${surec.pid}_*)\\Dedicated Usage' -ErrorAction SilentlyContinue).CounterSamples | Measure-Object CookedValue -Sum; ` +
			"@{ ram = $p.WorkingSet64; ozel = $p.PrivateMemorySize64; cpu = $p.TotalProcessorTime.TotalSeconds; vram = $g.Sum } | ConvertTo-Json"],
		{ encoding: "utf8", windowsHide: true }),
	);
	const mb = (x) => Math.round((x ?? 0) / 1048576);
	return { ramMB: mb(p.ram), ozelMB: mb(p.ozel), vramMB: mb(p.vram), cpuSn: +p.cpu.toFixed(1) };
};
const bos = olc();

const sonuc = [];
let enYuksek = bos;
for (const s of SORULAR.filter((x) => !yalniz || yalniz.some((a) => (a.endsWith("*") ? x.ad.startsWith(a.slice(0, -1)) : a === x.ad)))) {
	const meta = CATALOG.find((l) => l.id === s.ders);
	if (s.ders && !meta) throw Error(`ders yok: ${s.ders}`);
	const icerik = await meta?.load();
	const kaynaklar =
		s.gorev === "fark"
			? farkKaynaklari("", s.ders)
			: s.gorev
				? icerik ? dersKaynaklari(icerik, meta.title).slice(0, 4) : []
				: modelKaynaklari(await dilKaynaklari(s.dil), s.soru);
	const dogrulanamayan = s.gorev ? [] : dogrulanamayanAdlar(await dilKaynaklari(s.dil), s.soru, s.kod);
	const istek = istekKur(
		s.gorev ? (s.soru ?? "") : s.soru,
		kaynaklar,
		{ yer: "", kod: () => s.kod ?? "", hata: () => s.hata ?? null, cikti: () => s.cikti ?? null, ...(s.olgu ? { hataSatiri: () => s.olgu.satir, olgu: () => s.olgu } : {}) },
		{ dogrulanamayan, dil: dilAdi[s.dil], calisma: s.calisma ?? ["ipucu", "degerlendir"].includes(s.gorev), ...(s.gorev ? { gorev: s.gorev.startsWith("secim-") ? secimGorevi(s.gorev.slice(6)) : s.gorev === "degisken" ? secimGorevi("degisken") : gorev(s.gorev, s.sira ?? 0) } : {}), ...(s.secimBasi ? { secimBasi: s.secimBasi } : {}), ...(s.uzunluk ? { uzunluk: s.uzunluk } : {}), ...(s.seviye ? { seviye: s.seviye } : {}), ...(s.onceki ? { onceki: s.onceki } : {}), ...(meta ? { ders: { ad: meta.title, duzey: meta.level } } : {}) },
	);
	const t = performance.now();
	const r = await iste("/v1/chat/completions", {
		method: "POST",
		body: JSON.stringify({
			messages: mesajlariKur(istek).map((m) => ({ role: m.rol, content: m.metin })),
			stream: true, stream_options: { include_usage: true }, max_tokens: jetonSiniri(s.uzunluk), temperature: 0.2, top_p: 0.9, cache_prompt: true, seed: 7,
		}),
	});
	let ham = "", ilk = null, jeton = null, son = "", tampon = "";
	const coz = new TextDecoder();
	for await (const p of r.body) {
		tampon += coz.decode(p, { stream: true });
		const l = tampon.split("\n");
		tampon = l.pop();
		for (const x of l) {
			if (!x.startsWith("data: ") || x.includes("[DONE]")) continue;
			const j = JSON.parse(x.slice(6));
			const c = j.choices?.[0];
			if (c?.delta?.content) { ilk ??= Math.round(performance.now() - t); ham += c.delta.content; }
			if (c?.finish_reason) son = c.finish_reason;
			if (j.usage) jeton = j.usage;
		}
	}
	const toplam = Math.round(performance.now() - t);
	const y = JSON.parse(sozlesmeyeCevir(ham, kaynaklar, true));
	y.metin = supheliKoduCikar(y.metin, dogrulanamayan);
	const sozcuk = y.metin.split(/\s+/).length;
	const eksik = s.gerekli.filter((k) => !k.desen.test(y.metin)).map((k) => `eksik kavram: ${k.kavram}`);
	const kritik = s.kritik.filter((k) => k.desen.test(y.metin)).map((k) => `KRİTİK: ${k.kavram}`);
	if (s.kaynakIster && !y.kaynaklar.some((k) => s.kaynakIster.test(k))) eksik.push(`ders bağlantısı: ${s.kaynakIster}`);
	if (s.kaynakYok && y.kaynaklar.length) eksik.push("dayanağı olmayan yanıtta kaynak gösterdi");
	const sinif = kritik.length ? "kritik" : eksik.length ? "eksik" : "tam";
	const kusur = [
		...kritik, ...eksik,
		...(sozcuk > (s.enCok ?? 170) ? [`uzun: ${sozcuk}`] : []),
		...(son !== "stop" ? [`kesildi: ${son}`] : []),
	];
	sonuc.push({ ad: s.ad, kategori: s.kategori, sinif, soru: s.soru ?? `[${s.gorev}]`, dogrulanamayan, verilen: kaynaklar.map((k) => k.kimlik), gosterilen: y.kaynaklar, kaynakSatiri: /^\s*\**KAYNAK/i.test(ham), ilk, toplam, girdi: jeton?.prompt_tokens, cikan: jeton?.completion_tokens, sozcuk, kusur, metin: y.metin });
	console.log(`${{ tam: "TAM   ", eksik: "EKSİK ", kritik: "KRİTİK" }[sinif]} ${s.ad} · ilk ${ilk} ms · toplam ${toplam} ms · ${sozcuk} sözcük${kusur.length ? ` · ${kusur.join(" | ")}` : ""}`);
	if (sonuc.length % 12 === 0) { const o = olc(); if (o.vramMB + o.ramMB > enYuksek.vramMB + enYuksek.ramMB) enYuksek = o; }
}
const sonOlcum = olc();
kapat();
const orta = (f) => { const l = sonuc.map(f).sort((a, b) => a - b); return l[l.length >> 1]; };
const ozet = {
	model, islemci, yuklemeMs: yukleme, soru: sonuc.length, sinif: Object.fromEntries(["tam", "eksik", "kritik"].map((k) => [k, sonuc.filter((x) => x.sinif === k).length])),
	kategori: Object.fromEntries([...new Set(sonuc.map((x) => x.kategori))].map((k) => { const l = sonuc.filter((x) => x.kategori === k); return [k, `${l.filter((x) => x.sinif === "tam").length}/${l.length}`]; })),
	kaynakSatiri: sonuc.filter((x) => x.kaynakSatiri).length, ortancaIlkMs: orta((x) => x.ilk), enUzunIlkMs: Math.max(...sonuc.map((x) => x.ilk)),
	ortancaToplamMs: orta((x) => x.toplam), enUzunToplamMs: Math.max(...sonuc.map((x) => x.toplam)), ortancaSozcuk: orta((x) => x.sozcuk),
	jetonSn: +(sonuc.reduce((t, x) => t + (x.cikan ?? 0), 0) / (sonuc.reduce((t, x) => t + x.toplam - x.ilk, 0) / 1000)).toFixed(1),
	bos, yukte: enYuksek, son: sonOlcum,
};
console.log(JSON.stringify(ozet, null, 1));
writeFileSync(join(cikti, "sonuc.json"), JSON.stringify({ ozet, sonuc }, null, 1));
writeFileSync(join(cikti, "yanitlar.md"), sonuc.map((x) => `## ${x.ad}: ${x.soru}\n\nKaynak: ${x.gosterilen.join(", ") || "yok"} (verilen: ${x.verilen.join(", ")}) · ${x.toplam} ms · ${x.kusur.join(" | ") || "uygun"}\n\n${x.metin}\n`).join("\n"));
