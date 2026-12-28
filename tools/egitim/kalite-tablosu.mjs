// Ders kalite takibi (0136). Dersler ve sorular katalogdan, inceleme sonuçları egitim/ders-incelemesi.json dosyasından okunur;
// EGITIM-KALITE.md ve EGITIM-KALITE.html buradan üretilir, elle düzeltilmez.
//   node tools/egitim/kalite-tablosu.mjs                      iki dosyayı yeniler
//   node tools/egitim/kalite-tablosu.mjs --denetle            dosyalar güncel mi bakar
//   node tools/egitim/kalite-tablosu.mjs --ozet <ders kimliği> inceleme kaydına yazılacak içerik özetini verir
// İçerik özeti dersin anlatımından ve her sorunun sabit tohumlu 24 örneğinden çıkar. İnceleme kaydındaki özet bundan
// farklıysa ders incelemeden sonra değişmiştir ve kayıt "eskidi" olur. Özeti olmayan eski kayıt da geçerli sayılmaz.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";

const kok = resolve(import.meta.dirname, "../..");
const TOHUM = 24;
const ozetle = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 12);
export const icerikOzeti = (m, d) => ozetle([m.title, m.summary, { ...d, exercises: d.exercises.map((g) => [g.id, g.version, ...Array.from({ length: TOHUM }, (_, i) => g.make(i))]) }]);

/** Yapay zekâ ve insan incelemesi ayrı alanlardır; biri ötekinin yerine geçmez. */
export const DURUMLAR = {
	incelenmedi: "Ayrıntılı incelenmedi",
	kismi: "Kısmen okundu (yapay zekâ)",
	incelendi: "Baştan sona incelendi (yapay zekâ)",
	eskidi: "İçerik değişti, yeniden incelenmeli",
	eski: "Eski kayıt: hangi içeriğin okunduğu belli değil",
	insan: "İnsan onayladı",
};
const SONRAKI = {
	incelenmedi: "Baştan sona incele", kismi: "Okunmayan bölümü incele", incelendi: "İnsan incelemesi",
	eskidi: "Değişen içeriği yeniden incele", eski: "Bugünkü içerikle yeniden incele", insan: "Yok",
};
export function satir(m, d, k, otomatik, kod) {
	const ozet = icerikOzeti(m, d);
	const insanGecerli = k?.insan?.ozet === ozet && k.insan.sonuc === "onaylandi";
	const durum = insanGecerli ? "insan" : !k ? "incelenmedi" : !k.ozet ? "eski" : k.ozet !== ozet ? "eskidi" : k.kapsam === "tam" ? "incelendi" : "kismi";
	const guncel = durum === "incelendi" || durum === "kismi" || durum === "insan";
	const deger = (a) => (guncel && k?.[a]) || "Yapılmadı";
	return {
		id: m.id, egitim: m.course.title, modul: `${m.module.code} ${m.module.title}`, baslik: m.title, soru: d.exercises.length,
		otomatik: otomatik.length ? `${otomatik.length} bulgu` : "Geçti", durum, kaynak: deger("kaynak"), kod: kod ?? "Yapılmadı", soruDenetimi: deger("soru"), gorsel: deger("gorsel"),
		insan: insanGecerli ? `${k.insan.rol}, ${k.insan.tarih}` : k?.insan ? "Eskidi ya da düzeltme istendi" : "Yapılmadı",
		hata: k?.hata ?? null, tarih: k?.tarih ?? "Yok", ozet, incelenen: k?.ozet ?? "Yok", not: k?.not ?? "", sonraki: SONRAKI[durum],
	};
}
/** Her ders için ucuz yapısal denetim. Geçmesi içeriğin doğru olduğunu göstermez. */
function yapi(m, d) {
	const l = [];
	if (!m.title.trim() || !m.summary.trim()) l.push("başlık ya da özet yok");
	if (!d.intro.length || !d.why.trim() || !d.use.trim()) l.push("giriş, neden ya da kullanım yok");
	if (!d.realWorld.length) l.push("gerçek kullanım yok");
	if (!d.sources.length) l.push("kaynak yok");
	if (!d.exercises.length) l.push("soru yok");
	for (const g of d.exercises) for (let i = 0; i < TOHUM; i++) {
		const e = g.make(i);
		if (e.kind !== "choice") continue;
		for (const q of e.questions) if (!q.options.includes(q.answer) || new Set(q.options).size !== q.options.length) l.push(`${g.id}: seçenek hatası`);
	}
	return [...new Set(l)];
}
export async function topla() {
	const kayit = JSON.parse(readFileSync(join(kok, "egitim/ders-incelemesi.json"), "utf8"));
	const fazla = Object.keys(kayit.dersler).filter((id) => !CATALOG.some((m) => m.id === id));
	if (fazla.length) throw Error(`Katalogda olmayan ders: ${fazla.join(", ")}`);
	return Promise.all(CATALOG.map(async (m) => {
		const d = await m.load();
		const k = kayit.kodDenetimi?.[m.course.id];
		return satir(m, d, kayit.dersler[m.id], yapi(m, d), k && `${k.betik} (otomatik), ${k.surum}`);
	}));
}
const tarih = (t) => (/^\d{4}-/.test(t) ? t.split("-").reverse().join(".") : t);
function markdown(l) {
	const say = (d) => l.filter((x) => x.durum === d).length;
	const egitimler = [...new Set(l.map((x) => x.egitim))];
	const guvenli = (s) => String(s).replaceAll("|", "\\|");
	return `# Eğitim kalite takibi

Bu dosya \`node tools/egitim/kalite-tablosu.mjs\` ile üretilir, elle düzeltilmez. Aranabilir görünüm: \`EGITIM-KALITE.html\`. Bağlı işler: \`YOL-HARITASI.md\` içindeki E01, E02 ve E15.

Otomatik denetimin geçmesi dersin doğru olduğunu göstermez. Yapay zekâ incelemesi insan incelemesinin yerine geçmez. Kaydı olmayan ders incelenmiş sayılmaz.

## Özet

| Durum | Ders |
|---|---:|
${Object.entries(DURUMLAR).map(([k, ad]) => `| ${ad} | ${say(k)} |`).join("\n")}
| **Toplam** | **${l.length}** |

Toplam soru: ${l.reduce((n, x) => n + x.soru, 0)} · Otomatik denetimde bulgusu olan ders: ${l.filter((x) => x.otomatik !== "Geçti").length}

## Eğitime göre

| Eğitim | Ders | Baştan sona incelenen | Kısmen | Yeniden incelenecek | İnsan onaylı | Hiç incelenmeyen |
|---|---:|---:|---:|---:|---:|---:|
${egitimler.map((e) => { const x = l.filter((y) => y.egitim === e), n = (...d) => x.filter((y) => d.includes(y.durum)).length; return `| ${e} | ${x.length} | ${n("incelendi")} | ${n("kismi")} | ${n("eskidi", "eski")} | ${n("insan")} | ${n("incelenmedi")} |`; }).join("\n")}

## İncelenen dersler

| Ders | Başlık | Durum | Kaynak | Kod | Soru | Görsel | İnsan | Hata | Tarih | İçerik özeti |
|---|---|---|---|---|---|---|---|---:|---|---|
${l.filter((x) => x.durum !== "incelenmedi").map((x) => `| \`${x.id}\` | ${guvenli(x.baslik)} | ${DURUMLAR[x.durum]} | ${guvenli(x.kaynak)} | ${guvenli(x.kod)} | ${guvenli(x.soruDenetimi)} | ${guvenli(x.gorsel)} | ${x.insan} | ${x.hata ?? "Yazılmadı"} | ${tarih(x.tarih)} | ${x.incelenen} |`).join("\n")}

## Henüz incelenmeyen dersler

${egitimler.map((e) => { const x = l.filter((y) => y.egitim === e && y.durum === "incelenmedi"); return x.length ? `### ${e}\n\n${x.map((y) => `- \`${y.id}\` ${y.baslik}`).join("\n")}` : ""; }).filter(Boolean).join("\n\n")}
`;
}
const html = (l) => readFileSync(join(import.meta.dirname, "kalite-sablonu.html"), "utf8").replaceAll("\r\n", "\n").replace("/*VERI*/null", () => JSON.stringify({ dersler: l, durumlar: DURUMLAR }).replaceAll("<", "\\u003c"));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const l = await topla();
	const i = process.argv.indexOf("--ozet");
	if (i > 0) for (const id of process.argv.slice(i + 1)) console.log(id, l.find((x) => x.id === id)?.ozet ?? "ders yok");
	else {
		const cikti = [["EGITIM-KALITE.md", markdown(l)], ["EGITIM-KALITE.html", html(l)]];
		for (const [ad, yeni] of cikti) {
			const yol = join(kok, ad);
			if (process.argv.includes("--denetle")) {
				if (!existsSync(yol) || readFileSync(yol, "utf8").replaceAll("\r\n", "\n") !== yeni) throw Error(`${ad} güncel değil: node tools/egitim/kalite-tablosu.mjs`);
			} else { writeFileSync(`${yol}.tmp`, yeni); renameSync(`${yol}.tmp`, yol); }
		}
		console.log(`Eğitim kalite tablosu: ${l.length} ders; ${Object.keys(DURUMLAR).map((d) => `${d} ${l.filter((x) => x.durum === d).length}`).join(", ")}`);
	}
}
