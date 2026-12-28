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
	"Özellik geliştirildi", "Kaynak doğrulandı", "Birim testi", "Tarayıcı testi", "Gerçek EXE testi",
	"Görünür masaüstü testi", "Sandbox testi", "Gerçek ikinci bilgisayar", "Kullanıcı ya da eğitmen onayı",
];
const ALANLAR = ["Durum", "Öncelik", "Açıklama", "Bağımlılık", "Kabul", "Doğrulama", "Son doğrulama", "Rapor", "Sıradaki"];
// Sürüm isteğe bağlıdır: işin en son hangi sürümde sınandığı. Yeni sürümde geçti anlamına gelmez.
const SECMELI = ["Sürüm"];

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
			if (![...ALANLAR, ...SECMELI].includes(m[1]) || is[m[1]]) hata(`${is.id}: "${m[1]}" alanı geçersiz ya da yinelenmiş`);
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
		if (simge === "✅" && !/testi|Gerçek ikinci|onayı/.test(i.Doğrulama)) hata(`${i.id}: tamamlandı denmiş ama doğrulama düzeyi yok`);
		if (!/^(\d{2}\.\d{2}\.\d{4}|Yok)$/.test(i["Son doğrulama"])) hata(`${i.id}: tarih GG.AA.YYYY ya da "Yok" olmalı`);
	}
	for (const k of ozet) for (const s of k.satirlar)
		for (const x of s.match(/\*\*([A-Z]\d{2})\*\*/g) ?? []) if (!kimlikler.has(x.slice(2, 5))) hata(`"${k.ad}" içinde olmayan iş: ${x}`);
	return { ozet, bolumler };
}

const sayi = (n) => n.toLocaleString("tr-TR");
/** Ders ve soru sayısı elle yazılmaz: eğitim dizininden alınır, README de aynı sayıyı taşımalıdır. */
export function sayilar() {
	const { dersler } = JSON.parse(readFileSync(join(kok, "apps/desktop/src/lessons/dizin.json"), "utf8"));
	const l = Object.values(dersler);
	return { ders: l.length, soru: l.reduce((n, d) => n + d.sorular.length, 0) };
}
export function sayilariYaz(md, { ders, soru }) {
	const yeni = md.replace(/^- Ders sayısı: .*/m, `- Ders sayısı: ${sayi(ders)}`).replace(/^- Soru sayısı: .*/m, `- Soru sayısı: ${sayi(soru)}`);
	if (!yeni.includes("- Ders sayısı: ") || !yeni.includes("- Soru sayısı: ")) throw Error("YOL-HARITASI.md: ders ya da soru sayısı satırı yok");
	return yeni;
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
	const denetle = process.argv.includes("--denetle");
	const kaynak = join(kok, "YOL-HARITASI.md");
	const eski = readFileSync(kaynak, "utf8").replaceAll("\r\n", "\n");
	const n0 = sayilar(), md = sayilariYaz(eski, n0);
	if (!readFileSync(join(kok, "README.md"), "utf8").includes(`${sayi(n0.ders)} ders, ${sayi(n0.soru)} soru`)) throw Error(`README.md içindeki sayı eski; doğrusu: ${sayi(n0.ders)} ders, ${sayi(n0.soru)} soru`);
	if (denetle && md !== eski) throw Error("YOL-HARITASI.md içindeki sayılar eski: node tools/yol-haritasi/uret.mjs");
	const cikti = join(kok, "YOL-HARITASI.html");
	const veri = coz(md);
	raporlariDenetle(md);
	const yeni = html(veri);
	const n = veri.bolumler.reduce((t, b) => t + b.isler.length, 0);
	if (denetle) {
		if (!existsSync(cikti) || readFileSync(cikti, "utf8").replaceAll("\r\n", "\n") !== yeni)
			throw Error("YOL-HARITASI.html güncel değil: node tools/yol-haritasi/uret.mjs");
		console.log(`Yol haritası güncel: ${veri.bolumler.length} alan, ${n} iş`);
	} else {
		if (md !== eski) writeFileSync(kaynak, md);
		writeFileSync(`${cikti}.tmp`, yeni);
		renameSync(`${cikti}.tmp`, cikti);
		console.log(`YOL-HARITASI.html yazıldı: ${veri.bolumler.length} alan, ${n} iş`);
	}
}
