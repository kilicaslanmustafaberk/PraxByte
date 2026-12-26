// JavaScript derslerinin bütün örneklerini, çıktı ve boşluk sorularını çalıştırır (0.9.5). Her program
// uygulamadaki yalıtılmış motorda, sayfa gerektirmeyenler ayrıca Node.js'te çalışır; iki sonuç da içerikte
// yazan çıktıyla karşılaştırılır. Kullanım: node tools/egitim/js-dogrula.mjs [--ders j05] [--goster] [--motor]
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "../../apps/desktop/src");
const al = (p) => import(pathToFileURL(join(SRC, p)).href);
const arg = (ad) => {
	const i = process.argv.indexOf(ad);
	return i < 0 ? null : (process.argv[i + 1] ?? "");
};
const suzgec = arg("--ders") ?? "";
const goster = process.argv.includes("--goster");
const { motorYukle } = await al("jslab/motor/yukle.ts");
const { sonunaKadar, dosyalaraAyir } = await al("jslab/motor/motor.ts");
const { ORNEK_SUNUCU } = await al("jslab/sunucu.ts");
const { checkFill, checkOutput, checkChoice } = await al("lessons/types.ts");

let motor = await motorYukle();
const hatalar = [];
let motorSay = 0;
const bul = (sayfa, secici) => {
	const uyar = (d) =>
		secici.split(/(?=[#.])/).every((p) =>
			p[0] === "#" ? d.o.id === p.slice(1) : p[0] === "." ? (d.o.class ?? "").split(" ").includes(p.slice(1)) : d.e === p,
		);
	const hepsi = [];
	const gez = (l) => {
		for (const d of l)
			if (typeof d !== "string") {
				if (uyar(d)) hepsi.push(d.n);
				gez(d.k);
			}
	};
	gez(sayfa);
	return hepsi;
};
/** "tikla li:2" ikinci li öğesini tıklar. */
const olayUygula = (o, metin) => {
	const [, tur, hedef, deger = ""] = /^(\w+)\s+([^=]+?)(?:=(.*))?$/.exec(metin) ?? [];
	const [secici, sira = "1"] = (hedef ?? "").split(":");
	const no = secici === "sayfa" ? 0 : bul(o.sayfa(), secici)[Number(sira) - 1];
	if (no === undefined) throw new Error(`Olayın öğesi yok: ${metin}`);
	o.olay({ no, tur, ...(tur === "tus" ? { tus: deger } : tur === "tikla" ? {} : { deger }) });
};
export async function motorda(kod, ek = {}) {
	motorSay++;
	const r = sonunaKadar(motor, { kod, html: ek.html, girdi: ek.girdi, sunucu: ORNEK_SUNUCU }, (o) => {
		for (const x of ek.olaylar ?? []) olayUygula(o, x);
	});
	if (r.bitis === "bellek") motor = await motorYukle();
	return {
		cikti: r.satirlar.filter((s) => s.tur !== "girdi" && s.tur !== "pencere").map((s) => s.metin).join("\n"),
		hata: r.hata ? `${r.hata.ad}: ${r.hata.ileti}` : r.bitis === "bitti" ? "" : r.bitis,
		yazim: r.hata?.yazim === true,
		yerel: r.yerel,
		sayfa: r.sayfa,
	};
}

const is = mkdtempSync(join(tmpdir(), "pb-js-"));
writeFileSync(join(is, "package.json"), "{}");
let sira = 0;
let nodeSay = 0;
const kuyruk = [];
const YALNIZ_SAYFA = /\b(document|localStorage|sessionStorage|prompt|alert|confirm|FormData|window|addEventListener|fetch)\b/;
const nodeda = (kod) =>
	new Promise((bitti) => {
		const d = join(is, String(sira++));
		mkdirSync(d);
		const l = dosyalaraAyir(kod);
		const modul = l.length > 1 || /^\s*(?:import\s*(?:[\w{*"'])|export\s)/m.test(kod);
		if (modul) writeFileSync(join(d, "package.json"), '{"type":"module"}');
		for (const x of l) writeFileSync(join(d, x.ad), x.kod);
		kuyruk.push(() =>
			new Promise((r) =>
				execFile(process.execPath, [join(d, (l.find((x) => x.ad === "ana.js") ?? l.at(-1)).ad)], { windowsHide: true, timeout: 15000, env: { ...process.env, NO_COLOR: "1", TZ: "Europe/Istanbul" } }, (e, out, err) => {
					nodeSay++;
					bitti({ cikti: out, err, hata: e ? err : "" });
					r();
				}),
			),
		);
	});
const duz = (s) => s.replace(/\r/g, "").split("\n").map((x) => x.trimEnd()).join("\n").replace(/\n+$/, "");

const bekleyen = [];
/** Programın çıktısı `beklenen` olmalı; `hata` verilirse program o iletiyle bitmeli. */
async function sina(yer, kod, beklenen, ek = {}) {
	let m;
	try {
		m = await motorda(kod, ek);
	} catch (e) {
		hatalar.push(`${yer}: motor çöktü: ${e.message}`);
		return;
	}
	if (goster) console.log(`--- ${yer}\n${m.cikti}${m.hata ? `\n!! ${m.hata}` : ""}`);
	if (ek.hata ? !m.hata.includes(ek.hata) : m.hata) hatalar.push(`${yer}: motorda hata: ${m.hata || "yok, beklenen " + ek.hata}`);
	if (duz(m.cikti) !== duz(beklenen)) hatalar.push(`${yer}: motor çıktısı farklı\n  beklenen: ${JSON.stringify(duz(beklenen))}\n  çıkan:    ${JSON.stringify(duz(m.cikti))}`);
	if (ek.html || YALNIZ_SAYFA.test(kod) || ek.yalnizMotor || process.argv.includes("--motor")) return;
	bekleyen.push(
		nodeda(kod).then((n) => {
			if (ek.hata ? !n.hata.includes(ek.hata.split(":")[0]) : n.hata) hatalar.push(`${yer}: Node.js'te hata: ${n.hata.slice(0, 300) || "yok"}`);
			// console.warn ve console.error Node.js'te ayrı akışa gider; sıra karşılaştırılmaz.
			const cikan = /console\.(warn|error|assert)/.test(kod) ? null : duz(n.cikti);
			if (cikan !== null && cikan !== duz(beklenen)) hatalar.push(`${yer}: Node.js çıktısı farklı\n  beklenen: ${JSON.stringify(duz(beklenen))}\n  çıkan:    ${JSON.stringify(cikan)}`);
		}),
	);
}

const dosyalar = readdirSync(join(SRC, "lessons/javascript")).filter((f) => /^j\d\d\.ts$/.test(f) && f.startsWith(suzgec.slice(0, 3)));
let dersSay = 0;
for (const f of dosyalar) {
	const { LESSONS } = await al(`lessons/javascript/${f}`);
	for (const l of Object.values(LESSONS)) {
		if (suzgec.length > 3 && !l.id.includes(suzgec)) continue;
		dersSay++;
		for (const s of [...l.intro, ...l.details]) {
			if (!s.code) continue;
			if (!s.output) hatalar.push(`${l.id} / ${s.heading}: çıktı yazılmamış`);
			await sina(`${l.id} / ${s.heading}`, s.code.join("\n"), (s.output ?? []).join("\n"), {
				html: s.js?.html, olaylar: s.js?.olaylar, hata: s.js?.hata, girdi: s.input,
				yalnizMotor: /Node\.js/.test(s.js?.not ?? ""),
			});
		}
		for (const g of l.exercises) {
			if (g.families.length < 3) hatalar.push(`${g.id}: üçten az kurgu`);
			const gorulen = new Set();
			for (let t = 0; t < 60; t++) {
				const e = g.make(t);
				const anahtar = JSON.stringify([e.code, e.kind === "choice" ? e.prompt : ""]);
				if (gorulen.has(anahtar)) continue;
				gorulen.add(anahtar);
				const yer = `${g.id} tohum ${t}`;
				if (e.kind === "choice") {
					if (checkChoice(e, { q: e.questions[0].answer }).status !== "ok") hatalar.push(`${yer}: doğru seçenek kabul edilmiyor`);
					if (new Set(e.questions[0].options).size !== e.questions[0].options.length) hatalar.push(`${yer}: yinelenen seçenek`);
				} else if (e.kind === "output") {
					await sina(yer, e.code.join("\n"), e.expected.join("\n"), { girdi: e.input, ...(gorulen.size > 6 ? { yalnizMotor: true } : {}) });
					for (const x of e.traps ?? []) if (checkOutput(e, x.output.join("\n")).status === "ok") hatalar.push(`${yer}: tuzak doğru sayılıyor`);
				} else if (e.kind === "fill") {
					const doldur = (v) => {
						let i = 0;
						return e.code.join("\n").replace(/___/g, () => v[i++] ?? "?");
					};
					if (e.code.join("\n").split("___").length - 1 !== e.accept.length) hatalar.push(`${yer}: boşluk sayısı tutmuyor`);
					await sina(yer, doldur(e.answer), e.expected.join("\n"), gorulen.size > 6 ? { yalnizMotor: true } : {});
					if (gorulen.size > 8) continue;
					e.accept.forEach((liste, b) => liste.slice(1).forEach((v) => {
						const y = e.answer.with(b, v);
						bekleyen.push(sina(`${yer} kabul edilen ${v}`, doldur(y), e.expected.join("\n"), { yalnizMotor: true }));
						if (checkFill(e, y).status !== "ok") hatalar.push(`${yer}: kabul listesindeki ${v} reddediliyor`);
					}));
					for (const x of e.traps ?? [])
						for (const v of x.values) {
							const y = e.answer.with(x.blank, v);
							if (checkFill(e, y).status === "ok") hatalar.push(`${yer}: tuzak ${v} kabul ediliyor`);
							const m = await motorda(doldur(y)).catch(() => ({ cikti: "", hata: "x" }));
							if (!m.hata && duz(m.cikti) === duz(e.expected.join("\n"))) hatalar.push(`${yer}: tuzak ${v} aslında doğru çıktıyı veriyor`);
						}
				}
			}
		}
	}
}
// Uygulamalı çalışmalar: çözüm ve başka yol bütün sınamalardan geçmeli, başlangıç kodu geçmemeli.
let uygSay = 0;
if (!suzgec || suzgec === "uygulama") {
	const { UYGULAMALAR } = await al("uygulamalar/js.ts");
	const { evaluateJs } = await al("projects/js/degerlendir.ts");
	for (const u of UYGULAMALAR) {
		uygSay++;
		const p = { id: u.id, requirements: [], evaluation: { sinamalar: u.sinamalar } };
		const dene = (k) => evaluateJs(motor, p, k.join("\n"), "full", 1);
		for (const [ad, k] of [["çözüm", u.cozum], ["başka yol", u.alternatif.kod]]) {
			const r = dene(k);
			if (r.status !== "passed") hatalar.push(`${u.id} ${ad}: ${r.message} ${JSON.stringify([r.problems, r.cases.filter((x) => !x.passed).map((x) => [x.id, x.failures.map((f) => f.message)])])}`);
		}
		const r = dene(u.baslangic);
		if (r.status !== "failed") hatalar.push(`${u.id} başlangıç kodu ${r.status}: ${r.message} ${JSON.stringify(r.problems)}`);
	}
}
// Soru bankası: doğru seçenek gerçek çıktı olmalı, hatalı kod ve yanlış düzeltmeler beklenen sonucu vermemeli.
let soruSay = 0;
if (!suzgec || suzgec === "soru") {
	const { HATALAR, TAHMINLER } = await al("sorular/js.ts");
	const { duzelt } = await al("sorular/tip.ts");
	const cikti = async (kod) => {
		const r = await motorda(kod);
		return { ...r, metin: r.cikti.trim() };
	};
	for (const q of HATALAR) {
		soruSay++;
		const ilk = await cikti(q.kod.join("\n"));
		if (!ilk.hata && ilk.metin === q.sonuc) hatalar.push(`${q.id}: hatalı kod doğru sonucu veriyor`);
		const tur = !ilk.hata ? "mantik" : ilk.yazim ? "derleme" : "calisma";
		if (tur !== q.tur) hatalar.push(`${q.id}: tür ${q.tur}, gerçekte ${tur}`);
		await sina(q.id, duzelt(q, q.duzeltmeler[0]).join("\n"), q.sonuc);
		for (const d of q.duzeltmeler.slice(1)) {
			const r = await cikti(duzelt(q, d).join("\n"));
			if (!r.hata && r.metin === q.sonuc) hatalar.push(`${q.id}: yanlış düzeltme de doğru sonuç veriyor: ${d}`);
		}
	}
	for (const q of TAHMINLER) {
		soruSay++;
		const r = await cikti(q.kod.join("\n"));
		if (new Set(q.secenekler).size !== 4) hatalar.push(`${q.id}: seçenek yineleniyor`);
		if (q.id.endsWith(".sirayla")) { if (r.metin !== "A\nB\nAB") hatalar.push(`${q.id}: ${r.metin}`); }
		else await sina(q.id, q.kod.join("\n"), q.secenekler[0]);
	}
}
// Karşılaştırmalar: yazılı sonuç konsol çıktısıyla aynı olmalı.
let karsSay = 0;
if (!suzgec || suzgec === "karsilastirma") {
	const { KARSILASTIRMALAR } = await al("lessons/karsilastirmalar.ts");
	const { JS_YAKLASIMLARI } = await al("lessons/karsilastirmalar-js.ts");
	for (const id of Object.keys(JS_YAKLASIMLARI)) if (!KARSILASTIRMALAR.some((k) => k.id === id)) hatalar.push(`Karşılaştırma yok: ${id}`);
	for (const k of KARSILASTIRMALAR) {
		if (!k.diller.javascript) { hatalar.push(`${k.id}: JavaScript bölümü yok`); continue; }
		// Karşılığı olmayan konularda (0.9.8) yalnız açıklama vardır.
		if (!k.diller.javascript.kod) continue;
		karsSay++;
		await sina(`karşılaştırma ${k.id}`, k.diller.javascript.kod.join("\n"), k.diller.javascript.sonuc);
	}
}
// Projeler: örnek çözüm bütün sınamalardan geçmeli, başlangıç kodu geçmemeli, her gereksinim sınanmalı.
let projeSay = 0;
if (!suzgec || suzgec === "proje") {
	const { PROJECTS, loadProject } = await al("projects/catalog.ts");
	const { evaluateJs } = await al("projects/js/degerlendir.ts");
	for (const m of PROJECTS.filter((p) => p.language === "javascript")) {
		projeSay++;
		const c = await loadProject(m.id);
		const tam = evaluateJs(motor, c, c.help.solution.join("\n"), "full", 1);
		if (tam.status !== "passed") hatalar.push(`${m.id}: örnek çözüm geçmiyor: ${tam.message} ${JSON.stringify([tam.problems, tam.cases.filter((x) => !x.passed).map((x) => [x.id, x.failures])])}`);
		const eksik = c.requirements.filter((g) => !tam.requirements.some((x) => x.id === g.id));
		if (eksik.length) hatalar.push(`${m.id}: sınanmayan gereksinim ${eksik.map((g) => g.id)}`);
		const ilk = evaluateJs(motor, c, c.starter.join("\n"), "full", 2);
		if (ilk.status !== "failed") hatalar.push(`${m.id}: başlangıç kodu ${ilk.status}: ${ilk.message}`);
		if (goster) for (const e of c.help.explained) console.log(`${m.id} ${e.line}: ${c.help.solution[e.line - 1]}  <- ${e.text}`);
	}
}
await Promise.all(Array.from({ length: 10 }, async () => { while (kuyruk.length) await kuyruk.shift()(); }));
await Promise.all(bekleyen);
rmSync(is, { recursive: true, force: true });
console.log(`${dersSay} ders, ${projeSay} proje, ${uygSay} uygulama, ${soruSay} soru, ${karsSay} karşılaştırma; motorda ${motorSay}, Node.js'te ${nodeSay} program çalıştı.`);
console.log(hatalar.length ? hatalar.join("\n") : "Bütün çıktılar içerikle aynı.");
process.exitCode = hatalar.length ? 1 : 0;
