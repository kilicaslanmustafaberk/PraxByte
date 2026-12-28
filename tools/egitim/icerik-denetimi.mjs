// Ders içeriğinin otomatik denetimi (0.9.8). Çalıştırma: node tools/egitim/icerik-denetimi.mjs [--ayrinti]
// Boş ve eksik alanları, yinelenen paragraf ve örnekleri, bozuk karakterleri ve İngilizce kalmış cümleleri arar; ders bağlantılarını
// ve ön koşulları kalite.mjs ile harita testleri denetler. Bulgu iki türlüdür: "hata" düzeltilir, "bak" insanın okuyup karar vereceği yerdir.
// Bu betik anlamı değerlendirmez; geçmesi içeriğin doğru olduğunu göstermez ve insan incelemesinin yerini tutmaz.
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";

const ayrinti = process.argv.includes("--ayrinti");
const hata = [];
const bak = [];
const sade = (s) => s.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
const paragraf = new Map();
const ornek = new Map();
const say = {};
const metinleri = (x, l = []) => {
	if (typeof x === "string") l.push(x);
	else if (Array.isArray(x)) for (const y of x) metinleri(y, l);
	else if (x && typeof x === "object") for (const [k, y] of Object.entries(x)) if (!["code", "url", "id", "en", "output", "input", "trace", "table"].includes(k)) metinleri(y, l);
	return l;
};
const dersler = await Promise.all(CATALOG.map(async (m) => [m, await m.load()]));
const KISA = 170;
const kisa = [], sorusuz = [];
for (const [m, d] of dersler) {
	const dil = m.course.id;
	say[dil] ??= { ders: 0, neden: 0, gunluk: 0, terim: 0, yanlis: 0, kod: 0, sozcuk: 0 };
	const s = say[dil];
	s.ders++;
	const bolumler = [...d.intro, ...d.details];
	if (!m.title.trim()) hata.push(`${m.id}: başlık boş`);
	if (!m.summary.trim()) hata.push(`${m.id}: özet boş`);
	// Öğrencinin üç sorusu: bu nedir (giriş), neden öğreniyorum (why, use), gerçek hayatta nerede (realWorld).
	if (!d.intro.length) hata.push(`${m.id}: giriş yok`);
	if (!d.why.trim() || !d.use.trim()) hata.push(`${m.id}: neden öğrenildiği yazılmamış`);
	else s.neden++;
	if (!d.realWorld.some((x) => x.trim())) hata.push(`${m.id}: gerçek hayat örneği yok`);
	else s.gunluk++;
	if (d.terms.length) s.terim++;
	if (d.mistakes.length) s.yanlis++;
	if (!d.sources.length) hata.push(`${m.id}: kaynak yok`);
	for (const [i, b] of bolumler.entries()) {
		if (!b.heading.trim()) hata.push(`${m.id}: ${i + 1}. bölümün başlığı boş`);
		if (!b.paragraphs.length && !b.code && !b.table) hata.push(`${m.id}: ${i + 1}. bölüm boş`);
		for (const t of b.paragraphs) {
			if (!t.trim()) hata.push(`${m.id}: boş paragraf`);
			if (t.length > 60) paragraf.set(sade(t), [...(paragraf.get(sade(t)) ?? []), m.id]);
		}
		if (b.code?.length > 2) {
			const k = b.code.join("\n");
			ornek.set(k, [...(ornek.get(k) ?? []), m.id]);
		}
	}
	const metinler = metinleri({ ozet: m.summary, ad: m.title, ...d, exercises: null, sources: null, demo: null, trace: null, sahne: null, betik: null, topic: null });
	const hepsi = metinler.join("\n");
	if (/\uFFFD|Ã.|Ä[±°Ÿ]|Å[Ÿž]/.test(hepsi)) hata.push(`${m.id}: bozuk Türkçe karakter`);
	const ing = /\b(?:the|that|your|should|because|which|is not)\b/.exec(metinler.map((x) => x.replace(/["“'`][^"”'`]*["”'`]/g, "")).join("\n"));
	if (ing) bak.push(`${m.id}: İngilizce sözcük olabilir (${ing[0]})`);
	if (bolumler.some((b) => b.code)) s.kod++;
	s.sozcuk += hepsi.split(/\s+/).length;
	// 0.9.9: kısa anlatım ve sorusu olmayan ders. Bunlar hata değil, önce okunacak derslerin listesidir.
	const n = hepsi.split(/\s+/).length;
	if (n < KISA) kisa.push([n, m.id]);
	if (!d.exercises.length) sorusuz.push(m.id);
}
for (const [t, l] of paragraf) if (l.length > 1) (new Set(l).size === 1 ? hata : bak).push(`yinelenen paragraf (${l.join(", ")}): ${t.slice(0, 80)}…`);
for (const [, l] of ornek) if (l.length > 1) bak.push(`aynı kod örneği: ${l.join(", ")}`);
console.log("eğitim         ders  neden gerçek  terim yanlış  kodlu sözcük");
for (const [k, s] of Object.entries(say)) console.log(k.padEnd(12), ...[s.ders, s.neden, s.gunluk, s.terim, s.yanlis, s.kod, Math.round(s.sozcuk / s.ders)].map((x) => String(x).padStart(6)));
for (const x of hata) console.log("HATA", x);
if (ayrinti) for (const x of bak) console.log("BAK ", x);
console.log(`${dersler.length} ders, ${hata.length} hata, ${bak.length} elle bakılacak yer`);
process.exitCode = hata.length ? 1 : 0;

console.log(`kısa anlatım (${KISA} sözcükten az): ${kisa.length}; sorusuz ders: ${sorusuz.length}`);
if (ayrinti) for (const l of [kisa.sort((a, b) => a[0] - b[0]).map(([n, id]) => `${id} (${n})`), sorusuz]) console.log(l.length ? `  ${l.join("\n  ")}\n` : "  yok\n");
