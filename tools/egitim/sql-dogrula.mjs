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
import { calistir as yurut, Desteklenmiyor, veritabani } from "./sql-betik.mjs";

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
// --hepsi: SQLite ile karşılaştırılan yazımlar da envantere girer; onlar da SQL Server'da sınanmamıştır.
const HEPSI = process.argv.includes("--hepsi");
const hepsine = (yer, sql, beklenti) => { if (HEPSI) kaydet(yer, sql, "SQLite ile karşılaştırıldı", beklenti); };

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
	if (!metinSira) hepsine(yer, metin.join("\n"), { sonuc });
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
			kaydet(yer, metin.replace(/^SELECT [^\n]*/, `SELECT ${e.tablo.sutunlar[0].ad}`), "LIKE aralığı", { anahtarlar: e.answer.map(i => e.tablo.satirlar[i][0]) });
			return void say.atlanan++;
		}
		const sart = /WHERE[\s\S]*?(?=\nORDER BY|;?$)/.exec(metin)?.[0]?.replace(/;$/, "") ?? "";
		const pk = e.tablo.sutunlar[0].ad;
		const bulunan = calistir(cevir([`SELECT ${pk} FROM ${e.tablo.ad} ${sart}`])).sort();
		const cevap = e.answer.map((i) => yuvarla([e.tablo.satirlar[i][0]])).sort();
		hepsine(yer, `SELECT ${pk}\nFROM ${e.tablo.ad}${sart ? `\n${sart}` : ""};`, { anahtarlar: e.answer.map((i) => e.tablo.satirlar[i][0]) });
		say.sorgu++;
		if (String(bulunan) !== String(cevap)) hatalar.push(`${yer}: satır cevabı farklı: ${bulunan} / ${cevap}\n${metin}`);
	}
	if (e.kind === "predict" && /WITH TIES/.test(metin)) kaydet(yer, metin, "WITH TIES", { alanlar: e.fields });
	if (e.kind === "predict" && metin && !/WITH TIES/.test(metin)) {
		hepsine(yer, metin, { alanlar: e.fields });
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
				if (/WITH TIES/i.test(dolu)) { kaydet(yer, dolu, "WITH TIES", { bosOlmamali: true, kabul: e.accept }); say.atlanan++; continue; }
				say.bosluk++;
				hepsine(yer, dolu, { bosOlmamali: true });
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

/** 0.8.0C soru biçimleri: sonuçtan sorguya, iki sorguyu karşılaştırma ve satır satır koşul sonucu. */
function secmeliDenetle(e, yer) {
	const atla = (sql, neden, beklenti) => { kaydet(yer, sql, neden, beklenti); say.atlanan++; };
	const ozel = (sql) => (/WITH TIES/.test(sql) ? "WITH TIES" : /LIKE N?'[^']*\[/.test(sql) ? "LIKE aralığı" : null);
	const q = e.questions[0];
	if (e.sonuc && !e.tablolar) {
		const sirali = /ORDER BY/.test(q.answer);
		const kimlik = (sql) => { const p = db.prepare(cevir([sql])); const ad = p.columns().map((c) => c.name); const r = calistir(cevir([sql])); return JSON.stringify([ad, sirali ? r : r.sort()]); };
		const satir = e.sonuc.satirlar.map(yuvarla);
		const hedef = JSON.stringify([e.sonuc.sutunlar.map((s) => s.ad), sirali ? satir : satir.sort()]);
		for (const o of q.options) {
			const neden = ozel(o);
			if (neden) { atla(o, neden, { sonuc: e.sonuc.satirlar, sutunlar: e.sonuc.sutunlar.map((s) => s.ad), ayniMi: o === q.answer }); continue; }
			say.sorgu++;
			hepsine(yer, o, { sonuc: e.sonuc.satirlar, sutunlar: e.sonuc.sutunlar.map((s) => s.ad), ayniMi: o === q.answer });
			if ((kimlik(o) === hedef) !== (o === q.answer)) hatalar.push(`${yer}: seçenek denetimi tutmadı: ${o}`);
		}
	}
	if (e.code[0] === "-- A") {
		const b = e.code.indexOf("-- B");
		const iki = [e.code.slice(1, b), e.code.slice(b + 1)];
		if (iki.some((x) => ozel(x.join(" ")))) return atla(iki.map((x) => x.join("\n")).join("\n"), "WITH TIES", { cevap: q.answer });
		const pk = e.tablo.sutunlar[0].ad;
		const [ka, kb] = iki.map((x) => new Set(calistir(cevir([`SELECT ${pk}`, ...x.slice(1)]))));
		const a = [...ka].some((x) => !kb.has(x)), c = [...kb].some((x) => !ka.has(x));
		const bas = a && c ? "Her sorguda" : a ? "A, B" : c ? "B, A" : "İki sorgu aynı";
		say.sorgu++;
		if (!q.answer.startsWith(bas)) hatalar.push(`${yer}: karşılaştırma ${bas}, cevap ${q.answer}\n${e.code.join("\n")}`);
	}
	if (q.options.includes("bilinmiyor")) {
		const kosul = e.code[0].replace(/^WHERE /, "").replace(/\bN'/g, "'");
		const pk = e.tablo.sutunlar[0].ad;
		for (const x of e.questions) {
			const id = e.tablo.satirlar[Number.parseInt(x.label, 10) - 1][0];
			const v = JSON.parse(calistir(`SELECT (${kosul}) FROM ${e.tablo.ad} WHERE ${pk} = ${id}`)[0])[0];
			say.sorgu++;
			if ((v === null ? "bilinmiyor" : v ? "doğru" : "yanlış") !== x.answer) hatalar.push(`${yer}: ${x.label} için ${v}, cevap ${x.answer}\n${kosul}`);
		}
	}
}

// 0.8.1 ve sonrası: çok tablolu sorgular, komutlar ve betikler T-SQL metninden yürütülür (sql-betik.mjs).
const say2 = { betik: 0, sunucu: 0 };
let vt = null;
function yurutBetik(satirlar, kur = []) {
	vt ??= veritabani(TABLOLAR);
	const okur = !kur.length && !/^\s*(INSERT|UPDATE|DELETE|TRUNCATE|CREATE|ALTER|DROP|INTO|BEGIN TRAN)/im.test(satirlar.join("\n"));
	const db = vt;
	if (!okur) vt = null; // veri değişti; sıradaki betik temiz veritabanıyla başlar
	try {
		if (kur.length) yurut(db, kur);
		const c = yurut(db, satirlar);
		c.oku = (t) => { const p = db.prepare(`SELECT * FROM ${t}`); p.setReturnArrays(true); return p.all(); };
		return c;
	} catch (e) { vt = null; throw e; }
}
const dizi2 = (r) => r.map(yuvarla);
const sirali2 = (sql) => /ORDER BY [^()]*;?$/.test(sql.join(" "));
const metinSirali = (sql, sutunlar) => { const o = /ORDER BY ([^();]*);?$/.exec(sql.join(" "))?.[1] ?? ""; return o.split(",").some((x) => { const ad = x.trim().split(" ")[0]; const k = ad.split(".").at(-1); const s = sutunlar.find((y) => y.ad === ad || y.ad === k) ?? TABLOLAR.flatMap((t) => t.sutunlar).find((y) => y.ad === k); return /char/.test(s?.tur ?? ""); }); };
/** Sonuç eşitliği; metne göre sıralamada sıra SQLite'ta sınanamaz ve envantere yazılır. */
function ayniSonuc(sql, r, beklenen, yer) {
	const a = dizi2(r.satirlar), b = dizi2(beklenen.satirlar);
	const adlar = JSON.stringify(r.sutunlar.map((x) => x.split(".").at(-1))) === JSON.stringify(beklenen.sutunlar.map((x) => x.ad.split(".").at(-1)));
	const ozel = beklenen.sutunlar.some((x) => /[(]/.test(x.ad)); // adsız sütun
	let sira = sirali2(sql);
	if (sira && metinSirali(sql, beklenen.sutunlar)) { kaydet(yer, sql.join("\n"), "Türkçe sıra", { sonuc: beklenen.satirlar }); say.siraAtlanan++; sira = false; }
	return (adlar || ozel) && JSON.stringify(sira ? a : a.sort()) === JSON.stringify(sira ? b : b.sort());
}
function sunucuya(yer, sql, e, beklenti) { say2.sunucu++; kaydet(yer, sql.join("\n"), e?.message ?? "yalnız SQL Server", beklenti); }
function betikDenetle(b, yer) {
	const beklenti = { sonuc: b.sonuc?.satirlar, tablo: b.degisen && { [b.degisen.ad]: b.degisen.satirlar }, iletiler: b.iletiler };
	if (b.yalnizSunucu) return sunucuya(yer, b.sql, null, beklenti);
	try {
		const c = yurutBetik(b.sql);
		say2.betik++;
		hepsine(yer, b.sql.join("\n"), beklenti);
		if (b.sonuc && !ayniSonuc(b.sql, c.sonuclar.at(-1), b.sonuc, yer)) hatalar.push(`${yer}: betik sonucu farklı\n${b.sql.join("\n")}\nbeklenen ${dizi2(b.sonuc.satirlar)}\nbulunan ${dizi2(c.sonuclar.at(-1).satirlar)}`);
		if (b.iletiler && JSON.stringify(b.iletiler.filter((x) => !/^Hata \d+:/.test(x))) !== JSON.stringify(c.iletiler)) hatalar.push(`${yer}: iletiler farklı\n${b.sql.join("\n")}\nbeklenen ${b.iletiler}\nbulunan ${c.iletiler}`);
		if (b.degisen) tabloKarsilastir(c, { [b.degisen.ad]: b.degisen.satirlar }, b.sql, yer);
	} catch (e) {
		if (e instanceof Desteklenmiyor) return sunucuya(yer, b.sql, e, beklenti);
		hatalar.push(`${yer}: ${e.message}\n${b.sql.join("\n")}`);
	}
}
function tabloKarsilastir(c, tablolar, sql, yer) {
	for (const [t, r] of Object.entries(tablolar)) {
		const a = dizi2(c.oku(t)).sort(), b = dizi2(r).sort();
		if (JSON.stringify(a) !== JSON.stringify(b)) hatalar.push(`${yer}: ${t} tablosu farklı\n${sql.join("\n")}\nbeklenen ${b}\nbulunan ${a}`);
	}
}
function yeniDenetle(e, yer) {
	const d = e.denetim ?? {};
	const dene = (sql, is, beklenti) => {
		if (d.kur) beklenti = { ...beklenti, kur: d.kur };
		if (d.yalnizSunucu) return sunucuya(yer, sql, null, beklenti);
		try { const c = yurutBetik(sql, d.kur); say2.betik++; hepsine(yer, sql.join("\n"), beklenti); is(c); }
		catch (h) { if (h instanceof Desteklenmiyor) sunucuya(yer, sql, h, beklenti); else hatalar.push(`${yer}: ${h.message}\n${sql.join("\n")}`); }
	};
	const denetim = (sql) => dene(sql, (c) => {
		if (d.tablolar) tabloKarsilastir(c, d.tablolar, sql, yer);
		if (d.iletiler && JSON.stringify(d.iletiler.filter((x) => !/^Hata \d+:/.test(x))) !== JSON.stringify(c.iletiler)) hatalar.push(`${yer}: iletiler farklı\n${sql.join("\n")}\nbeklenen ${d.iletiler}\nbulunan ${c.iletiler}`);
		if (d.hata !== undefined && d.hata !== c.hata) hatalar.push(`${yer}: kısıt hatası ${c.hata}, beklenen ${d.hata}\n${sql.join("\n")}`);
	}, { ...d, cevap: e.questions?.[0]?.answer });
	if (e.kind === "rows" && d.satirPk) {
		const sql = e.code.join("\n").replace(/SELECT (?:DISTINCT )?[^\n]*(?=\nFROM (?!.*\)))/, `SELECT ${d.satirPk}`).split("\n");
		return dene(sql, (c) => {
			const a = String([...new Set(c.sonuclar.at(-1).satirlar.map((x) => x[0]))].sort()), b = String(e.answer.map((i) => e.tablo.satirlar[i][0]).sort());
			if (a !== b) hatalar.push(`${yer}: satır cevabı farklı: ${a} / ${b}\n${sql.join("\n")}`);
		}, { anahtarlar: e.answer.map((i) => e.tablo.satirlar[i][0]) });
	}
	if (e.kind === "fill") {
		const metin = e.code.join("\n");
		let ilk;
		for (const [b, liste] of e.accept.entries()) for (const y of liste) {
			let k = 0;
			const sql = metin.replace(/___/g, () => (k === b ? (k++, y) : e.answer[k++])).split("\n");
			if (e.denetim) { say.bosluk++; denetim(sql); continue; }
			dene(sql, (c) => {
				say.bosluk++;
				const r = JSON.stringify(c.sonuclar.map((x) => dizi2(x.satirlar)));
				ilk ??= r;
				if (r !== ilk) hatalar.push(`${yer}: kabul edilen yazımlar farklı sonuç veriyor\n${sql.join("\n")}`);
				if (!c.sonuclar.at(-1)?.satirlar.length) hatalar.push(`${yer}: doğru cevap boş sonuç veriyor\n${sql.join("\n")}`);
			}, { bosOlmamali: true, kabul: e.accept });
		}
		return;
	}
	if (e.sonuc) {
		for (const o of e.questions[0].options) dene([o], (c) => {
			if (d.sonHal) {
				const dizi = (x) => JSON.stringify(dizi2(x).sort());
				if ((dizi(c.oku(d.sonHal)) === dizi(e.sonuc.satirlar)) !== (o === e.questions[0].answer)) hatalar.push(`${yer}: son hâl denetimi tutmadı: ${o}`);
				return;
			}
			if (ayniSonuc([o], c.sonuclar.at(-1), e.sonuc, yer) !== (o === e.questions[0].answer)) hatalar.push(`${yer}: seçenek denetimi tutmadı: ${o}\n${dizi2(c.sonuclar.at(-1).satirlar)}`);
		}, { sonuc: e.sonuc.satirlar, sutunlar: e.sonuc.sutunlar.map((s) => s.ad), sonHal: d.sonHal, ayniMi: o === e.questions[0].answer });
		return;
	}
	if (e.code[0] === "-- A") {
		const k = e.code.indexOf("-- B");
		return dene([...e.code.slice(1, k), ...e.code.slice(k + 1)], (c) => {
			const eksilt = (x, y) => { const z = dizi2(y); return dizi2(x).filter((s) => { const i = z.indexOf(s); if (i >= 0) z.splice(i, 1); return i < 0; }).length; };
			const [a, b] = c.sonuclar.map((x) => x.satirlar);
			const p = eksilt(a, b), q = eksilt(b, a);
			const bas = p && q ? "Her sonuçta" : p ? "A, B" : q ? "B, A" : "İki sorgunun sonucu aynı";
			if (!e.questions[0].answer.startsWith(bas)) hatalar.push(`${yer}: karşılaştırma ${bas}, cevap ${e.questions[0].answer}\n${e.code.join("\n")}`);
		}, { cevap: e.questions[0].answer });
	}
	if (e.kind === "predict" && e.fields.every((f) => /^(satir|h\d+_\d+)$/.test(f.key)))
		return dene(e.code, (c) => {
			const r = c.sonuclar.at(-1).satirlar;
			for (const f of e.fields) {
				const m = /^h(\d+)_(\d+)$/.exec(f.key);
				const v = m ? r[+m[1]]?.[+m[2]] : r.length;
				if (Math.abs(v - f.answer) > 1e-6 || typeof v !== "number") hatalar.push(`${yer}: ${f.label} ${v}, cevap ${f.answer}\n${e.code.join("\n")}`);
			}
		}, { alanlar: e.fields });
	if (e.denetim) denetim(e.code);
}

const yalniz = process.argv.indexOf("--ders");
const dersler = CATALOG.filter((m) => m.course.id === "tsql" && (yalniz < 0 || m.id.includes(process.argv[yalniz + 1])));
for (const m of dersler) {
	const l = await m.load();
	for (const s of [...l.intro, ...l.details]) if (s.sql?.sorgu) sorguDenetle(s.sql.sorgu, `${m.id} / ${s.heading}`);
	if (l.sahne) sorguDenetle(l.sahne, `${m.id} / sahne`);
	for (const s of [...l.intro, ...l.details]) if (s.sql?.betik) betikDenetle(s.sql.betik, `${m.id} / ${s.heading}`);
	if (l.betik) betikDenetle(l.betik, `${m.id} / sahne`);
	for (const g of l.exercises)
		for (let t = 0; t < TOHUM; t++) {
			const e = g.make(t);
			if (e.tablolar || e.denetim) { yeniDenetle(e, `${m.id}/${g.id}/${t}`); continue; }
			alistirmaDenetle(e, `${m.id}/${g.id}/${t}`);
			if (e.kind === "choice") secmeliDenetle(e, `${m.id}/${g.id}/${t}`);
		}
}
// Görsel SQL ortamının örnekleri (0.8.4)
if (yalniz < 0 || process.argv[yalniz + 1] === "gorsel") {
	const { VERITABANLARI } = await al("../sqlgorsel/veritabanlari.ts");
	for (const v of VERITABANLARI) for (const x of v.ornekler) betikDenetle(x.betik(), `gorsel/${v.id}/${x.id}`);
}
// Bitirme projeleri (0.8.5): örnek çözüm ve diğer doğru yazımlar beklenen sonucu, tuzak yazım farklı sonucu vermeli.
if (yalniz < 0 || process.argv[yalniz + 1] === "proje") {
	const { PROJECTS, loadProject } = await al("../projects/catalog.ts");
	const { sonucFarki, denemeTablosu } = await al("../projects/sql/tanim.ts");
	const { VERITABANLARI } = await al("tsql/veri.ts");
	for (const p of PROJECTS.filter((x) => x.language === "tsql")) {
		const { veritabani: kimlik, gorevler } = (await loadProject(p.id)).evaluation;
		const tablolar = VERITABANLARI.find((x) => x.kimlik === kimlik).tablolar;
		/** Yazımın beklenenden farkı; aynıysa null. Her deneme temiz veritabanında yürür. */
		const farki = (g, sql, yer) => {
			if (g.beklenen) {
				if (yer) kaydet(yer, sql.join("\n"), "proje", { beklenen: g.beklenen, sirali: !!g.sirali });
				const c = yurut(veritabani(tablolar), sql);
				return sonucFarki(g.beklenen, c.sonuclar.at(-1), g.sirali);
			}
			for (const d of g.denemeler) {
				const s = [...(d.degistir ? sql.map((x) => x.replace(...d.degistir)) : sql), ...(d.cagri ? ["GO", ...d.cagri] : [])];
				if (yer) kaydet(`${yer} / ${d.ad}`, s.join("\n"), "proje", d);
				const db = veritabani(tablolar);
				const c = yurut(db, s);
				if (c.acik) return `${d.ad}: işlem açık kaldı`;
				if ((c.durdu?.no ?? null) !== (d.hata?.no ?? null)) return `${d.ad}: hata ${c.durdu?.no ?? "yok"}, beklenen ${d.hata?.no ?? "yok"}`;
				if (d.hata && c.durdu.ileti !== d.hata.ileti) return `${d.ad}: ileti ${c.durdu.ileti}`;
				if (d.ileti && !c.iletiler.includes(d.ileti)) return `${d.ad}: ileti yok`;
				for (const t of tablolar) {
					const q = db.prepare(`SELECT * FROM ${t.ad}`); q.setReturnArrays(true);
					const b = denemeTablosu(t, d.degisen[t.ad] ?? []);
					const f = sonucFarki({ sutunlar: t.sutunlar.map((x) => [x.ad, x.tur]), satirlar: b.satirlar }, { sutunlar: t.sutunlar.map((x) => x.ad), satirlar: q.all() });
					if (f) return `${d.ad}: ${t.ad}: ${f}`;
				}
			}
			return null;
		};
		for (const g of gorevler) {
			const yer = `${p.id}/${g.id}`;
			for (const [ad, sql] of [["çözüm", g.cozum], ...g.diger.map((x) => [x.ad, x.sql])]) {
				say2.betik++;
				try { const f = farki(g, sql, `${yer} / ${ad}`); if (f) hatalar.push(`${yer} (${ad}): ${f}`); }
				catch (e) { hatalar.push(`${yer} (${ad}): ${e.message}`); }
			}
			try { const f = farki(g, g.tuzak.sql); if (process.argv.includes("--tuzak")) console.log(`${yer}: ${f}`); if (f === null) hatalar.push(`${yer}: tuzak yazım beklenen sonucu veriyor`); }
			catch (e) { hatalar.push(`${yer} (tuzak): ${e.message}`); }
		}
	}
}
console.log(`${dersler.length} ders · ${say.sorgu} sonuç · ${say.sira} sıralama · ${say.bosluk} kabul edilen yazım denetlendi; ${say.atlanan} sorgu ve ${say.siraAtlanan} metin sıralaması kapsam dışı`);
console.log(`${say2.betik} betik SQLite ile yürütüldü; ${say2.sunucu} betik yalnız SQL Server'da sınanabilir`);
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
