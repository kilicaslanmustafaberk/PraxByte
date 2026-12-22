// T-SQL derslerindeki hazır sonuçların bağımsız denetimi (0.8.0A). Çalıştırma: node tools/egitim/sql-dogrula.mjs [--seeds 200]
//
// Bu araç SQL Server DEĞİLDİR ve T-SQL uyumluluğunu kanıtlamaz. Ders sonuçları tsql/tablo.ts içinde
// hesaplanır; burada aynı sorgular Node ile gelen SQLite motorunda da çalıştırılıp iki hesap karşılaştırılır.
// Yalnız iki ürünün ortak davrandığı bölüm denetlenir: süzme, üç değerli mantık, DISTINCT, sayısal sıralama,
// NULL sırası. TOP yerine LIMIT yazılır. Atlananlar sayılarak raporlanır:
//  - Türkçe metin sıralaması (SQLite'ta Türk alfabesi sırası yok), - WITH TIES, - [..] içeren LIKE deseni.
// Kod sorularında boşluğun kabul edilen her yazımı da çalıştırılır ve hepsinin aynı sonucu verdiği denetlenir.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath, pathToFileURL } from "node:url";

const KOK = join(dirname(fileURLToPath(import.meta.url)), "../../apps/desktop/src/lessons");
const al = (p) => import(pathToFileURL(join(KOK, p)).href);
const { CATALOG } = await al("catalog.ts");
const { TABLOLAR } = await al("tsql/veri.ts");
const { sorguMetni, sorguSonucu } = await al("tsql/tablo.ts");
const arg = process.argv.indexOf("--seeds");
const TOHUM = arg > 0 ? Number(process.argv[arg + 1]) : 200;

// --envanter <yeni.json> özgün T-SQL metnini, veri kümelerini ve denetim
// beklentilerini saklar. SQL Server yürütmesi ayrı bir aşamadır.
if (!Number.isSafeInteger(TOHUM) || TOHUM < 1) throw Error("Pozitif tam sayı tohum adedi gerekli");
const hedef = process.argv.indexOf("--envanter");
const bekleyen = new Map();
function kaydet(yer, sql, neden, beklenti) {
	if (hedef < 0) return;
	const anahtar = JSON.stringify([sql, neden, beklenti]);
	if (!bekleyen.has(anahtar)) bekleyen.set(anahtar, { sql, neden, beklenti, yerler: [] });
	bekleyen.get(anahtar).yerler.push(yer);
}

const db = new DatabaseSync(":memory:");
const tip = (t) => (/int/.test(t) ? "INTEGER" : /decimal/.test(t) ? "REAL" : "TEXT");
for (const t of TABLOLAR) {
	db.exec(`CREATE TABLE ${t.ad} (${t.sutunlar.map((s) => `${s.ad} ${tip(s.tur)}${s.bos ? "" : " NOT NULL"}${s.anahtar === "PK" ? " PRIMARY KEY" : ""}`).join(", ")})`);
	const ekle = db.prepare(`INSERT INTO ${t.ad} VALUES (${t.sutunlar.map(() => "?").join(",")})`);
	for (const r of t.satirlar) ekle.run(...r);
}

const hatalar = [];
const say = { sorgu: 0, sira: 0, siraAtlanan: 0, bosluk: 0, atlanan: 0 };

/** T-SQL metnini iki ürünün ortak yazımına çevirir. */
function cevir(satirlar) {
	let s = satirlar.join("\n").replace(/;\s*$/, "").replace(/\bN'/g, "'");
	const ust = /TOP ?\(?(\d+)\)?/i.exec(s);
	if (ust) s = `${s.replace(ust[0], "")} LIMIT ${ust[1]}`;
	return s;
}
const yuvarla = (r) => JSON.stringify(r.map((d) => (typeof d === "number" ? Math.round(d * 1e6) / 1e6 : d)));
const calistir = (sql) => {
	const p = db.prepare(sql);
	p.setReturnArrays(true);
	return p.all().map(yuvarla);
};

function sorguDenetle(q, yer) {
	const metin = sorguMetni(q);
	const yazi = JSON.stringify(q.kosul ?? null);
	const sinirli = q.ust?.esitlerle || /"desen":"[^"]*\[/.test(yazi);
	const sonuc = sorguSonucu(q).satirlar;
	if (sinirli) {
		kaydet(yer, metin.join("\n"), q.ust?.esitlerle ? "WITH TIES" : "LIKE aralığı", { sonuc });
		return void say.atlanan++;
	}
	const turler = Object.fromEntries(q.tablo.sutunlar.map((s) => [s.ad, s.tur]));
	const metinSira = (q.sirala ?? []).some((s) => /char/.test(turler[s.sutun] ?? ""));
	if (metinSira) kaydet(yer, metin.join("\n"), "Türkçe sıra", { sonuc });
	if (metinSira && q.ust) return void say.atlanan++;
	let gercek;
	try {
		gercek = calistir(cevir(metin));
	} catch (e) {
		return void hatalar.push(`${yer}: ${e.message}\n${metin.join("\n")}`);
	}
	const beklenen = sonuc.map(yuvarla);
	const kume = (x) => [...x].sort().join("\n");
	say.sorgu++;
	if (kume(gercek) !== kume(beklenen))
		hatalar.push(`${yer}: sonuç farklı\n${metin.join("\n")}\nbeklenen ${beklenen}\nbulunan ${gercek}`);
	if (!q.sirala?.length) return;
	if (metinSira) return void say.siraAtlanan++;
	say.sira++;
	// Eşit değerlerin iç sırası tanımsızdır; yalnız sıralama sütunları karşılaştırılır.
	const ad = q.sutunlar === "*" ? q.tablo.sutunlar.map((s) => s.ad) : q.sutunlar.map((s) => s.ad ?? s);
	const no = q.sirala.map((s) => ad.indexOf(s.sutun)).filter((n) => n >= 0);
	const dizi = (x) => x.map((r) => no.map((n) => JSON.parse(r)[n]).join("|")).join("\n");
	if (dizi(gercek) !== dizi(beklenen)) hatalar.push(`${yer}: sıra farklı\n${metin.join("\n")}`);
}

/** Alıştırma koddan (metinden) çalıştırılır ve sorunun cevabıyla karşılaştırılır. */
function alistirmaDenetle(e, yer) {
	const metin = e.code.join("\n");
	if (e.kind === "rows") {
		if (/LIKE N'[^']*\[/.test(metin)) {
			kaydet(yer, metin, "LIKE aralığı", { anahtarlar: e.answer.map(i => e.tablo.satirlar[i][0]) });
			return void say.atlanan++;
		}
		const sart = /WHERE[\s\S]*?(?=\nORDER BY|;?$)/.exec(metin)?.[0]?.replace(/;$/, "") ?? "";
		const pk = e.tablo.sutunlar[0].ad;
		const bulunan = calistir(cevir([`SELECT ${pk} FROM ${e.tablo.ad} ${sart}`])).sort();
		const cevap = e.answer.map((i) => yuvarla([e.tablo.satirlar[i][0]])).sort();
		say.sorgu++;
		if (String(bulunan) !== String(cevap)) hatalar.push(`${yer}: satır cevabı farklı: ${bulunan} / ${cevap}\n${metin}`);
	}
	if (e.kind === "predict" && /WITH TIES/.test(metin)) kaydet(yer, metin, "WITH TIES", { alanlar: e.fields });
	if (e.kind === "predict" && metin && !/WITH TIES/.test(metin)) {
		const f = e.fields.find((x) => x.key === "satir");
		if (f) {
			say.sorgu++;
			const n = calistir(cevir(e.code)).length;
			if (n !== f.answer) hatalar.push(`${yer}: satır sayısı ${n}, cevap ${f.answer}\n${metin}`);
		}
		const s = e.fields.find((x) => x.key === "sonuc");
		if (s) {
			say.sorgu++;
			const v = JSON.parse(calistir(cevir(e.code))[0]).at(-1);
			if (Math.abs(v - s.answer) > 1e-6) hatalar.push(`${yer}: hesap ${v}, cevap ${s.answer}`);
		}
	}
	// "Sonucun ilk/son satırı" soruları: cevap, SQLite sonucunun aynı yerdeki satırı olmalı.
	const yerSor = /^Sonucun (ilk|son) satırı/.exec(e.prompt)?.[1];
	if (yerSor) {
		const olcut = /ORDER BY ([^;]*)/.exec(metin)[1].split(", ").map((x) => x.split(" ")[0]);
		if (olcut.some((s) => /char/.test(e.tablo.sutunlar.find((x) => x.ad === s).tur))) { say.siraAtlanan++; kaydet(yer, metin, "Türkçe sıra", { yerSor, cevap: e.questions[0].answer }); }
		else {
			say.sira++;
			const r = JSON.parse(calistir(cevir(e.code)).at(yerSor === "ilk" ? 0 : -1));
			const c = e.questions[0].answer.split(" | ");
			if (r.some((d, i) => (typeof d === "number" ? Number(c[i]) !== d : (d ?? "NULL") !== c[i])))
				hatalar.push(`${yer}: ${yerSor} satır ${r}, cevap ${c}\n${metin}`);
		}
	}
	if (e.kind === "fill") {
		// Olmayan sütun içeren tek soru ailesi (boşluklu ad) çalıştırılamaz.
		if (e.accept[0][0].startsWith("[")) { kaydet(yer, metin.replace("___", e.answer[0]), "Örnek şema gerekli", { kabul: e.accept }); return void say.atlanan++; }
		let ilk;
		for (const [b, liste] of e.accept.entries())
			for (const y of liste) {
				let k = 0;
				const dolu = metin.replace(/___/g, () => (k === b ? (k++, y) : e.answer[k++]));
				if (/LIKE N?'[^']*\[/.test(dolu)) { kaydet(yer, dolu, "LIKE aralığı", { bosOlmamali: true, kabul: e.accept }); say.atlanan++; continue; }
				say.bosluk++;
				try {
					const r = calistir(cevir([dolu])).join("\n");
					ilk ??= r;
					if (r !== ilk) hatalar.push(`${yer}: kabul edilen yazımlar farklı sonuç veriyor\n${dolu}`);
					if (!r) hatalar.push(`${yer}: sorunun doğru cevabı boş sonuç veriyor\n${dolu}`);
				} catch (h) {
					hatalar.push(`${yer}: kabul edilen yazım çalışmıyor: ${h.message}\n${dolu}`);
				}
			}
	}
}

const dersler = CATALOG.filter((m) => m.course.id === "tsql");
for (const m of dersler) {
	const l = await m.load();
	for (const s of [...l.intro, ...l.details]) if (s.sql?.sorgu) sorguDenetle(s.sql.sorgu, `${m.id} / ${s.heading}`);
	if (l.sahne) sorguDenetle(l.sahne, `${m.id} / sahne`);
	for (const g of l.exercises)
		for (let t = 0; t < TOHUM; t++) alistirmaDenetle(g.make(t), `${m.id}/${g.id}/${t}`);
}
console.log(`${dersler.length} ders · ${say.sorgu} sonuç · ${say.sira} sıralama · ${say.bosluk} kabul edilen yazım denetlendi; ${say.atlanan} sorgu ve ${say.siraAtlanan} metin sıralaması kapsam dışı`);
console.log("Not: SQLite ile bağımsız hesap karşılaştırmasıdır; gerçek SQL Server sınaması yapılmadı.");
const tekil = [...new Set(hatalar)];
for (const h of tekil.slice(0, 15)) console.log(`HATA  ${h}`);
console.log(`${tekil.length} hata`);
process.exitCode = tekil.length ? 1 : 0;

if (hedef > 0 && !tekil.length) {
	const sorgular = [...bekleyen.values()];
	writeFileSync(process.argv[hedef + 1], JSON.stringify({ tohumSayisi: TOHUM, tablolar: TABLOLAR, sorgular }, null, 2), { flag: "wx" });
	console.log(sorgular.length, "ayrı SQL Server denetimi");
}
