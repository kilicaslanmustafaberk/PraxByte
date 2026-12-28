// 0.9.6: Git eğitiminin örneklerini, sorularını ve kabul edilen yazımlarını gerçek Git ile çalıştırıp sanal
// depoyla karşılaştırır. Ayrıca sabit senaryolar ve rastgele komut dizileri denenir. İnternet ve kullanıcının Git
// ayarı kullanılmaz. Git kurulu değilse çıkış kodu 3'tür. Seçenekler: --rastgele=20, --ders=g03, --yalniz-ders
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { bashVar, karsilastir } from "./git-karsilastir.mjs";
import { adimIsle, bosDepo } from "../../apps/desktop/src/gitdepo/depo.ts";
import { GOREVLER } from "../../apps/desktop/src/gitdepo/gorevler.ts";
import { HATALAR, TAHMINLER } from "../../apps/desktop/src/sorular/git.ts";
import { duzelt } from "../../apps/desktop/src/sorular/tip.ts";
import { HATA_DENETIMI, komutlari, TAHMIN_DENETIMI } from "./git-sorular.mjs";
import { dizi, SENARYOLAR } from "./git-senaryolar.mjs";

if (!bashVar()) {
	console.log("Git bulunamadı; karşılaştırma yapılmadı.");
	process.exit(3);
}
// İş parçalara bölünür; her parça ayrı süreçte ve kendi geçici klasöründe çalışır.
const parca = process.argv.find((a) => a.startsWith("--parca="))?.split("=")[1].split("/").map(Number);
if (!parca) {
	const n = Math.max(1, Math.min(8, availableParallelism() - 2));
	const son = await Promise.all(Array.from({ length: n }, (_, i) => new Promise((coz) => {
		const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2), `--parca=${i}/${n}`], { windowsHide: true });
		let metin = "";
		c.stdout.on("data", (x) => { metin += x; });
		c.stderr.on("data", (x) => { metin += x; });
		c.on("close", (kod) => coz({ kod, metin }));
	})));
	let betik = 0;
	for (const { metin } of son) {
		betik += Number(/^BETIK (\d+)$/m.exec(metin)?.[1] ?? 0);
		process.stdout.write(metin.replace(/^BETIK \d+\n/m, ""));
	}
	const kotu = son.filter((x) => x.kod !== 0).length;
	console.log(`${betik} betik gerçek Git ile karşılaştırıldı, ${kotu ? "uyuşmazlık var" : "0 uyuşmazlık"}.`);
	process.exit(kotu ? 1 : 0);
}
const al = (ad, v) => process.argv.find((a) => a.startsWith(`--${ad}=`))?.split("=")[1] ?? v;
const KOK = join(dirname(fileURLToPath(import.meta.url)), "../../apps/desktop/src");
const { CATALOG } = await import(pathToFileURL(join(KOK, "lessons/catalog.ts")).href);
const sec = al("ders", "");
const hatalar = [];
const gorulen = new Set();
let betik = 0;
const dene = (once, komutlar, ad) => {
	const l = [...(once ?? []), ...komutlar];
	const k = JSON.stringify(l);
	if (gorulen.has(k)) return;
	gorulen.add(k);
	if (gorulen.size % parca[1] !== parca[0]) return;
	betik++;
	// Hata bulma bankası bilerek yasak komut da önerir (ör. push --force); yalnız orada aranmaz.
	// Ders ve soru, sanal deponun tanımadığı komuta dayanamaz: komut çalışmaz, yanıt yanlış hesaplanır.
	let d = bosDepo();
	for (const a of l) {
		const s = adimIsle(d, a);
		if (s.bilgi && !/^(git\.hata|senaryo|rastgele)/.test(ad)) hatalar.push(`${ad}: sanal depo desteklemiyor: ${a}\n  ${s.cikti.join(" ")}`);
		d = s.depo;
	}
	hatalar.push(...karsilastir(l, { ad }).fark);
};
const TOHUM = 6;
for (const m of CATALOG.filter((x) => x.course.id === "git" && x.id.includes(sec))) {
	const l = await m.load();
	for (const b of [...l.intro, ...l.details]) if (b.git) dene(b.git.once, b.git.komutlar, `${m.id} “${b.heading}”`);
	for (const u of l.exercises)
		for (let s = 1; s <= TOHUM * u.families.length; s++) {
			const a = u.make(s);
			if (!a.git) continue;
			if (a.kind !== "fill") dene(a.git.once, a.git.komutlar, `${a.id}`);
			else {
				// Her kabul edilen yazım gerçek Git'te de aynı sonuca götürmeli.
				const en = Math.max(...a.accept.map((x) => x.length));
				for (let i = 0; i < en; i++) {
					let n = 0;
					const kod = a.git.komutlar.map((k) => k.replace(/___/g, () => { const x = a.accept[n++]; return x[i] ?? x[0]; }));
					dene(a.git.once, kod, `${a.id} yazım ${i + 1}`);
				}
			}
		}
}
if (!sec) {
	for (const g of GOREVLER) dene(g.once, g.cozum, `görev ${g.id}`);
	for (const q of HATALAR) {
		const [once] = HATA_DENETIMI[q.id.slice(9)];
		dene(once, komutlari(q.kod), q.id);
		for (const d of q.duzeltmeler) dene(once, komutlari(duzelt(q, d)), `${q.id}: ${d}`);
	}
	for (const q of TAHMINLER) dene(TAHMIN_DENETIMI[q.id.slice(11)][0], komutlari(q.kod), q.id);
}
if (!process.argv.includes("--yalniz-ders")) {
	for (const [ad, s] of Object.entries(SENARYOLAR)) dene([], s, `senaryo ${ad}`);
	const adet = Number(al("rastgele", "20"));
	for (let t = 1; t <= adet; t++) dene([], dizi(t, t % 2 === 0), `rastgele ${t}`);
}
for (const h of hatalar) console.log(`UYUŞMAZLIK ${h}`);
console.log(`BETIK ${betik}`);
process.exit(hatalar.length ? 1 : 0);
