// Yol haritası: tek kaynak kökteki YOL-HARITASI.md dosyasıdır. HTML görünümü buradan üretilir, elle düzeltilmez.
// Kullanım: node tools/yol-haritasi/uret.mjs [--denetle]
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const kok = resolve(import.meta.dirname, "../..");
export const DURUMLAR = {
	"✅": "Tamamlandı ve doğrulandı",
	"🟡": "Kısmen tamamlandı",
	"🔵": "Devam ediyor",
	"⬜": "Başlanmadı",
	"🔴": "Engellendi",
	"🟣": "Kullanıcı kararı gerekiyor",
	"⏸": "Ertelendi",
};
export const DUZEYLER = [
	"Kaynak kodda mevcut", "Birim testinden geçti", "Tarayıcı testinden geçti",
	"Gerçek EXE'de doğrulandı", "Temiz bilgisayarda doğrulandı", "Gerçek kullanıcı tarafından doğrulandı",
];
const ALANLAR = ["Durum", "Öncelik", "Açıklama", "Bağımlılık", "Kabul", "Doğrulama", "Son doğrulama", "Rapor", "Sıradaki"];

export function coz(md) {
	const hata = (m) => { throw Error(`YOL-HARITASI.md: ${m}`); };
	const ozet = [], bolumler = [];
	let kisim = null, bolum = null, is = null;
	for (const satir of md.replaceAll("\r\n", "\n").split("\n")) {
		let m;
		if ((m = /^## (.+)$/.exec(satir))) {
			is = null;
			bolum = null;
			if (m[1].startsWith("Alan: ")) bolumler.push((bolum = { ad: m[1].slice(6), isler: [] }));
			else ozet.push((kisim = { ad: m[1], satirlar: [] }));
		} else if ((m = /^### ([A-Z]\d{2}) · (.+)$/.exec(satir))) {
			if (!bolum) hata(`${m[1]} bir alanın altında değil`);
			bolum.isler.push((is = { id: m[1], ad: m[2] }));
		} else if (is && (m = /^- ([^:]+): (.+)$/.exec(satir))) {
			if (!ALANLAR.includes(m[1]) || is[m[1]]) hata(`${is.id}: "${m[1]}" alanı geçersiz ya da yinelenmiş`);
			is[m[1]] = m[2].trim();
		} else if (satir.trim() && is) hata(`${is.id}: okunamayan satır: ${satir}`);
		else if (satir.trim() && !bolum && kisim) kisim.satirlar.push(satir.replace(/^(- |\d+\. )/, ""));
	}
	const isler = bolumler.flatMap((b) => b.isler);
	const kimlikler = new Set(isler.map((i) => i.id));
	if (!isler.length || kimlikler.size !== isler.length) hata("iş yok ya da kimlik yineleniyor");
	for (const b of bolumler) if (!b.isler.length) hata(`"${b.ad}" alanı boş`);
	for (const i of isler) {
		for (const a of ALANLAR) if (!i[a]) hata(`${i.id}: "${a}" eksik`);
		const [simge, ...ad] = i.Durum.split(" ");
		if (DURUMLAR[simge] !== ad.join(" ")) hata(`${i.id}: durum tanınmıyor: ${i.Durum}`);
		if (!["Kritik", "Yüksek", "Orta", "Düşük"].includes(i.Öncelik)) hata(`${i.id}: öncelik tanınmıyor`);
		for (const k of i.Bağımlılık.match(/[A-Z]\d{2}/g) ?? []) if (!kimlikler.has(k)) hata(`${i.id}: ${k} diye bir iş yok`);
		if (i.Doğrulama !== "Yok")
			for (const d of i.Doğrulama.split(" · ")) if (!DUZEYLER.includes(d)) hata(`${i.id}: doğrulama düzeyi tanınmıyor: ${d}`);
		if (simge === "✅" && !/testinden|doğrulandı/.test(i.Doğrulama)) hata(`${i.id}: tamamlandı denmiş ama doğrulama düzeyi yok`);
		if (!/^(\d{2}\.\d{2}\.\d{4}|Yok)$/.test(i["Son doğrulama"])) hata(`${i.id}: tarih GG.AA.YYYY ya da "Yok" olmalı`);
	}
	for (const k of ozet) for (const s of k.satirlar)
		for (const x of s.match(/\*\*([A-Z]\d{2})\*\*/g) ?? []) if (!kimlikler.has(x.slice(2, 5))) hata(`"${k.ad}" içinde olmayan iş: ${x}`);
	return { ozet, bolumler };
}

/** Raporlar Git'e girmez; yerelde varsa bağlantı verilen dosyanın da bulunması gerekir. */
function raporlariDenetle(md) {
	if (!existsSync(join(kok, "Raporlar"))) return;
	for (const [, yol] of md.matchAll(/\]\(([^)#]+)\)/g))
		if (!/^https?:/.test(yol) && !existsSync(join(kok, decodeURI(yol)))) throw Error(`Bağlantı verilen dosya yok: ${yol}`);
}

export const html = (veri) =>
	readFileSync(join(import.meta.dirname, "sablon.html"), "utf8").replaceAll("\r\n", "\n")
		.replace("/*VERI*/null", () => JSON.stringify({ ...veri, durumlar: DURUMLAR, duzeyler: DUZEYLER }).replaceAll("<", "\\u003c"));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const md = readFileSync(join(kok, "YOL-HARITASI.md"), "utf8");
	const cikti = join(kok, "YOL-HARITASI.html");
	const veri = coz(md);
	raporlariDenetle(md);
	const yeni = html(veri);
	const n = veri.bolumler.reduce((t, b) => t + b.isler.length, 0);
	if (process.argv.includes("--denetle")) {
		if (!existsSync(cikti) || readFileSync(cikti, "utf8").replaceAll("\r\n", "\n") !== yeni)
			throw Error("YOL-HARITASI.html güncel değil: node tools/yol-haritasi/uret.mjs");
		console.log(`Yol haritası güncel: ${veri.bolumler.length} alan, ${n} iş`);
	} else {
		writeFileSync(`${cikti}.tmp`, yeni);
		renameSync(`${cikti}.tmp`, cikti);
		console.log(`YOL-HARITASI.html yazıldı: ${veri.bolumler.length} alan, ${n} iş`);
	}
}
