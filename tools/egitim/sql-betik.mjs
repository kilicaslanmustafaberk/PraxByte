// T-SQL ders betiklerini SQLite üzerinde yürüten denetim yardımcısı (0.8.1). SQL Server DEĞİLDİR.
// Ders içeriğindeki beklenen sonuçlar başka bir hesapla (JS) üretilir; burada T-SQL METNİ okunup ayrı bir
// motorda çalıştırılır. SQLite'ta olmayan T-SQL fonksiyonları aşağıda Microsoft Learn'deki tanıma göre yazıldı.
// Çevrilemeyen yazımda `Desteklenmiyor` fırlatılır; çağıran bunu SQL Server envanterine yazar.
import { DatabaseSync } from "node:sqlite";

export class Desteklenmiyor extends Error {}
const buyuk = (s) => s.toLocaleUpperCase("tr");
const olcek = (t) => Number(/^(?:decimal|numeric)\(\d+, ?(\d+)\)$/i.exec(t)?.[1] ?? 0);
const yuv = (x, b) => { const k = 10 ** b; return (Math.sign(x) * Math.round(Math.abs(x) * k + 1e-9)) / k; };
const gun = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 864e5;
const tarih = (g) => new Date(g * 864e5).toISOString().slice(0, 10);
class TurHatasi extends Error {}

function donustur(v, tur, stil) {
	if (v === null) return null;
	const t = tur.toLowerCase();
	if (/^(tiny|small|big)?int$/.test(t)) {
		if (typeof v === "string" && !/^\s*[+-]?\d+\s*$/.test(v)) throw new TurHatasi("Dönüştürme hatası");
		return BigInt(Math.trunc(Number(v)));
	}
	if (/^(decimal|numeric)/.test(t)) {
		if (typeof v === "string" && !/^\s*[+-]?\d+(\.\d+)?\s*$/.test(v)) throw new TurHatasi("Dönüştürme hatası");
		return yuv(Number(v), olcek(t));
	}
	if (t === "date") {
		if (stil === 104n) { const [g, a, y] = v.split("."); v = `${y}-${a}-${g}`; }
		const m = /^(\d{4})-?(\d{2})-?(\d{2})/.exec(v);
		if (!m || tarih(gun(`${m[1]}-${m[2]}-${m[3]}`)) !== `${m[1]}-${m[2]}-${m[3]}`) throw new TurHatasi("Dönüştürme hatası");
		return `${m[1]}-${m[2]}-${m[3]}`;
	}
	const n = /^n?(?:var)?char\((\d+)\)$/.exec(t);
	if (n) {
		let s = typeof v === "number" ? null : String(v);
		if (s === null) throw new Desteklenmiyor("ondalık sayıdan metne dönüşüm");
		if (stil === 104n) s = s.split("-").reverse().join(".");
		return s.slice(0, Number(n[1]));
	}
	throw new Desteklenmiyor(tur);
}

export function veritabani(tablolar) {
	const db = new DatabaseSync(":memory:");
	const tip = (t) => (/int/.test(t) ? "INTEGER" : /decimal/.test(t) ? "REAL" : "TEXT");
	db.exec("BEGIN");
	for (const t of tablolar) {
		db.exec(`CREATE TABLE ${t.ad} (${t.sutunlar.map((s) => `${s.ad} ${tip(s.tur)}${s.bos ? "" : " NOT NULL"}${s.anahtar === "PK" ? " PRIMARY KEY" : ""}${s.hedef ? ` REFERENCES ${s.hedef.tablo}(${s.hedef.sutun})` : ""}`).join(", ")})`);
		const ekle = db.prepare(`INSERT INTO ${t.ad} VALUES (${t.sutunlar.map(() => "?").join(",")})`);
		for (const r of t.satirlar) ekle.run(...r);
	}
	db.exec("COMMIT; PRAGMA foreign_keys = ON");
	const f = (ad, is) => db.function(ad, { useBigIntArguments: true, deterministic: true, varargs: true }, is);
	const bosla = (is) => (...a) => (a.some((x) => x === null) ? null : is(...a));
	f("_LEN", bosla((s) => String(s).replace(/ +$/, "").length));
	f("_UPPER", bosla((s) => buyuk(s)));
	f("_LOWER", bosla((s) => s.toLocaleLowerCase("tr")));
	f("_LEFT", bosla((s, n) => String(s).slice(0, Number(n))));
	f("_RIGHT", bosla((s, n) => (n ? String(s).slice(-Number(n)) : "")));
	f("_CHARINDEX", (a, s, b) => (a === null || s === null ? null : buyuk(s).indexOf(buyuk(a), b ? Number(b) - 1 : 0) + 1));
	f("_CONCAT", (...a) => a.map((x) => x ?? "").join(""));
	f("_CONCAT_WS", (s, ...a) => a.filter((x) => x !== null).join(s));
	f("_ISNULL", (a, b) => a ?? b);
	f("_YEAR", bosla((d) => +d.slice(0, 4)));
	f("_MONTH", bosla((d) => +d.slice(5, 7)));
	f("_DAY", bosla((d) => +d.slice(8, 10)));
	f("_DATEADD", bosla((p, n, d) => {
		n = Number(n);
		if (p === "day") return tarih(gun(d) + n);
		if (p === "week") return tarih(gun(d) + 7 * n);
		const ay = +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1 + (p === "year" ? 12 * n : n);
		const son = new Date(Date.UTC(Math.floor(ay / 12), (ay % 12) + 1, 0)).getUTCDate();
		return new Date(Date.UTC(Math.floor(ay / 12), ay % 12, Math.min(+d.slice(8, 10), son))).toISOString().slice(0, 10);
	}));
	f("_DATEDIFF", bosla((p, a, b) => {
		if (p === "day") return gun(b) - gun(a);
		const y = +b.slice(0, 4) - +a.slice(0, 4);
		if (p === "year") return y;
		if (p === "month") return y * 12 + +b.slice(5, 7) - +a.slice(5, 7);
		throw new Desteklenmiyor(p);
	}));
	f("_EOMONTH", bosla((d) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7), 0)).toISOString().slice(0, 10)));
	f("_CAST", (v, t) => donustur(v, t));
	f("_CONVERT", (t, v, s) => donustur(v, t, s));
	const dene = (is) => (...a) => { try { return is(...a); } catch (e) { if (e instanceof TurHatasi) return null; throw e; } };
	f("_TRY_CAST", dene((v, t) => donustur(v, t)));
	f("_TRY_CONVERT", dene((t, v, s) => donustur(v, t, s)));
	f("_ROUND", bosla((x, n) => (typeof x === "bigint" ? BigInt(yuv(Number(x), Number(n))) : yuv(x, Number(n)))));
	f("_CEILING", bosla((x) => (typeof x === "bigint" ? x : Math.ceil(x))));
	f("_FLOOR", bosla((x) => (typeof x === "bigint" ? x : Math.floor(x))));
	// AVG(int) tam sayıdır; decimal ortalaması en az 6 basamakla kesilir.
	db.aggregate("_AVG", {
		useBigIntArguments: true,
		start: () => JSON.stringify([0, 0, 1]),
		step: (a, x) => { const [t, n, i] = JSON.parse(a); return x === null ? a : JSON.stringify([t + Number(x), n + 1, i && typeof x === "bigint" ? 1 : 0]); },
		inverse: (a, x) => { const [t, n, i] = JSON.parse(a); return x === null ? a : JSON.stringify([t - Number(x), n - 1, i]); },
		result: (a) => { const [t, n, i] = JSON.parse(a); if (!n) return null; return i ? BigInt(Math.trunc(t / n)) : Math.trunc(yuv((t / n) * 1e6, 3)) / 1e6; },
	});
	return db;
}

const FONK = "LEN|UPPER|LOWER|LEFT|RIGHT|CHARINDEX|CONCAT|CONCAT_WS|ISNULL|YEAR|MONTH|DAY|DATEADD|DATEDIFF|EOMONTH|ROUND|CEILING|FLOOR|AVG";
/** `ad(`…`)` çağrısının içini bulur; iç içe parantez ve tırnak sayılır. */
function cagri(s, bas) {
	let d = 0, t = false;
	for (let i = bas; i < s.length; i++) {
		if (s[i] === "'") t = !t;
		else if (!t && s[i] === "(") d++;
		else if (!t && s[i] === ")" && --d === 0) return i;
	}
	throw new Error(`Kapanmayan parantez: ${s}`);
}
const degis = (s, re, yap) => {
	for (let m = re.exec(s); m; m = re.exec(s)) {
		const ac = m.index + m[0].length - 1;
		const son = cagri(s, ac);
		s = s.slice(0, m.index) + yap(m, s.slice(ac + 1, son)) + s.slice(son + 1);
	}
	return s;
};

/** T-SQL ifadesini/komutunu SQLite yazımına çevirir. */
export function cevir(metin, degiskenler = {}) {
	if (/WITH TIES|\bAPPLY\b|\bFOR XML\b|\bPIVOT\b|\bMERGE\b|\bSTRING_AGG\b|\bOUTPUT\b/i.test(metin)) throw new Desteklenmiyor("yalnız T-SQL");
	if (/LIKE N?'[^']*\[/.test(metin)) throw new Desteklenmiyor("LIKE aralığı");
	if (/GETDATE\(|SYSDATETIME\(/i.test(metin)) throw new Desteklenmiyor("bugünün tarihi");
	let s = metin.trim().replace(/;\s*$/, "").replace(/\bN'/g, "'").replace(/\bdbo\./g, "");
	s = s.replace(/(?<![\w@])@(\w+)/g, (h, ad) => {
		if (!(ad in degiskenler)) throw new Error(`Tanımsız değişken ${h}`);
		const v = degiskenler[ad];
		return v === null ? "NULL" : typeof v === "string" ? `'${v.replaceAll("'", "''")}'` : v < 0 ? `(${v})` : String(v);
	});
	s = degis(s, /\b(TRY_CAST|CAST) ?\(/i, (m, ic) => { const i = ic.toUpperCase().lastIndexOf(" AS "); return `_${m[1]}(${ic.slice(0, i)}, '${ic.slice(i + 4).trim()}')`; });
	s = degis(s, /(?<!_)\b(TRY_CONVERT|CONVERT) ?\(/i, (m, ic) => { const x = /^\s*(\w+(?:\([^)]*\))?)\s*,/.exec(ic); return `_${m[1]}('${x[1]}',${ic.slice(x[0].length)})`; });
	s = s.replace(new RegExp(`(?<![\\w_])(${FONK}) ?\\(`, "gi"), (_, f) => `_${f.toUpperCase()}(`).replace(/\b(LEFT|RIGHT) JOIN/g, "$1 JOIN");
	s = s.replace(/(_DATEADD|_DATEDIFF)\((\w+),/g, (_, f, b) => `${f}('${{ d: "day", dd: "day", m: "month", mm: "month", yy: "year", yyyy: "year", wk: "week", ww: "week" }[b] ?? b}',`);
	// Metin birleştirme: yanında metin sabiti ya da metin dönüşümü olan +
	s = s.replace(/('(?:[^']|'')*'(?:\))?) \+ /g, "$1 || ").replace(/ \+ (?='|_CAST\(\w+, 'nvarchar)/g, " || ");
	if (/_CAST\([^()]*(?:\([^()]*\))?[^()]*, 'nvarchar\(\d+\)'\) \+ /.test(s)) s = s.replace(/('nvarchar\(\d+\)'\)) \+ /g, "$1 || ");
	s = s.replace(/\bSET (\w+) ([+-])= /g, "SET $1 = $1 $2 ");
	const sayfa = /OFFSET (\d+) ROWS(?: FETCH (?:NEXT|FIRST) (\d+) ROWS ONLY)?/i.exec(s.replace(/\n/g, " "));
	if (sayfa) s = s.replace(/\n/g, " ").replace(sayfa[0], `LIMIT ${sayfa[2] ?? -1} OFFSET ${sayfa[1]}`);
	const ust = [...s.matchAll(/\bTOP ?\(?(\d+)\)? /gi)];
	if (ust.length > 1) throw new Desteklenmiyor("birden çok TOP");
	if (ust.length) {
		const once = s.slice(0, ust[0].index);
		const derin = (once.match(/\(/g) ?? []).length - (once.match(/\)/g) ?? []).length;
		s = s.replace(ust[0][0], "");
		if (!derin) s += ` LIMIT ${ust[0][1]}`;
		else {
			let i = ust[0].index, d = 0;
			for (; i < s.length; i++) { if (s[i] === "(") d++; if (s[i] === ")" && --d < 0) break; }
			s = `${s.slice(0, i)} LIMIT ${ust[0][1]}${s.slice(i)}`;
		}
	}
	// DDL
	if (/^CREATE TABLE/i.test(s)) {
		if (/\bAS \(|IDENTITY\((?!1, ?1\))/.test(s)) throw new Desteklenmiyor("hesaplanan sütun ya da başka IDENTITY");
		s = s.replace(/\bint IDENTITY(?:\(1, ?1\))?( NOT NULL)?( CONSTRAINT \w+)? PRIMARY KEY/gi, "INTEGER PRIMARY KEY AUTOINCREMENT").replace(/ IDENTITY(\(\d+, ?\d+\))?/gi, "");
	}
	if (/^ALTER TABLE \w+ (ALTER COLUMN|(WITH \w+ )?(ADD|DROP) CONSTRAINT)/i.test(s)) throw new Desteklenmiyor("ALTER TABLE kısıt ya da sütun değişikliği");
	if (/^(CREATE|DROP) DATABASE/i.test(s)) throw new Desteklenmiyor("veritabanı komutu");
	s = s.replace(/^CREATE (?:OR ALTER )?VIEW/i, "CREATE VIEW");
	if (/^TRUNCATE TABLE/i.test(s)) s = s.replace(/^TRUNCATE TABLE/i, "DELETE FROM");
	return s;
}

const deger = (v) => (typeof v === "bigint" ? Number(v) : v);
const oku = (db, sql) => {
	const p = db.prepare(sql);
	p.setReturnArrays(true);
	return { sutunlar: p.columns().map((c) => c.name), satirlar: p.all().map((r) => r.map(deger)) };
};

/** Betiği satır satır okuyup yürütür; ileti, son sonuç kümesi ve hatayı döndürür. */
export function calistir(db, satirlar) {
	let v = {}, tur = {};
	const yordam = {};
	const cikti = { iletiler: [], sonuclar: [], hata: null };
	const d = { satir: 0, acik: 0, bozuk: false, hata: null, abort: false, dene: 0 };
	// Geçici tablo ve tablo değişkeni olağan tabloya çevrilir. Tablo değişkeni ROLLBACK'ten etkilenmez; o birleşim sınanamaz.
	const metin = satirlar.join("\n");
	const td = [...metin.matchAll(/DECLARE @(\w+)(?: AS)? TABLE/gi)].map((m) => m[1]);
	if (td.length && /ROLLBACK/i.test(metin)) throw new Desteklenmiyor("tablo değişkeni ve ROLLBACK");
	const duz = (s) => { s = s.replace(/##?(\w+)/g, "tmp_$1"); for (const t of td) s = s.replace(new RegExp(`@${t}\\b`, "g"), `tv_${t}`); return s.replace(/DECLARE (tv_\w+)(?: AS)? TABLE/i, "CREATE TABLE $1"); };
	const T = satirlar.map(duz).map((s) => (s.startsWith("--") ? "" : s.replace(/^((?:[^'-]|'[^']*'|-(?!-))*)--.*$/, "$1")).trim()).filter(Boolean);
	const ayristir = (L) => {
	let i = 0;
	const blokMu = (s) => /^BEGIN;?$/i.test(s);
	function komut() {
		const s = L[i];
		let m;
		if ((m = /^(IF|WHILE) (.*)$/is.exec(s))) {
			i++;
			const o = blok();
			let e = null;
			if (m[1].toUpperCase() === "IF" && /^ELSE\b/i.test(L[i] ?? "")) {
				const kalan = L[i].replace(/^ELSE\s*/i, "");
				if (kalan) L[i] = kalan; else i++;
				e = blok();
			}
			return { k: m[1].toUpperCase(), kosul: m[2], o, e };
		}
		if (/^GO$/i.test(s)) { i++; return { k: "GO" }; }
		if (/^BEGIN TRY/i.test(s)) {
			i++;
			const o = kadar(/^END TRY/i), e = (i++, kadar(/^END CATCH/i));
			return { k: "TRY", o, e };
		}
		if ((m = /^CREATE (?:OR ALTER )?(PROC|FUNCTION)\w* (?:dbo\.)?(\w+)/i.exec(s))) {
			const son = L.findIndex((x, n) => n > i && /^GO$/i.test(x));
			const hepsi = L.slice(i, son < 0 ? L.length : son);
			i += hepsi.length;
			const as = hepsi.findIndex((x) => /^AS$/i.test(x));
			const govde = hepsi.slice(as + 1);
			if (!blokMu(govde[0])) throw new Desteklenmiyor("BEGIN ile başlamayan gövde");
			const par = [...hepsi.slice(0, as).join(" ").matchAll(/@(\w+) (\w+(?:\([\d, ]+\))?)(?: = (N?'[^']*'|[\w.-]+))?( OUTPUT)?/gi)].map((x) => ({ ad: x[1], tur: x[2], ilk: x[3], cikis: !!x[4] }));
			return { k: m[1].toUpperCase(), ad: m[2], par, doner: /RETURNS (\w+(?:\([\d, ]+\))?)/i.exec(hepsi.slice(0, as).join(" "))?.[1], o: ayristir(govde.slice(1, -1)) };
		}
		if (/^(CREATE|ALTER) (OR ALTER )?(PROC|FUNCTION|TRIGGER)|^USE /i.test(s)) throw new Desteklenmiyor(s.split(" ").slice(0, 2).join(" "));
		const p = [];
		do p.push(L[i]); while (!/;$/.test(L[i++]) && i < L.length);
		return { k: "SQL", s: p.join("\n") };
	}
	function kadar(son) {
		const out = [];
		while (i < L.length && !son.test(L[i])) out.push(komut());
		if (i >= L.length) throw new Error(`Blok kapanmadı: ${son}`);
		i++;
		return out;
	}
	const blok = () => (blokMu(L[i]) ? (i++, kadar(/^END;?$/i)) : [komut()]);
	const agac = [];
	while (i < L.length) agac.push(komut());
	return agac;
	};
	const agac = ayristir(T);

	const yerine = (s) =>
		s.replace(/@@ROWCOUNT/gi, String(d.satir)).replace(/SCOPE_IDENTITY\(\)/gi, "last_insert_rowid()").replace(/@@TRANCOUNT/gi, String(d.acik)).replace(/XACT_STATE\(\)/gi, d.bozuk ? "(-1)" : d.acik ? "1" : "0")
			.replace(/ERROR_NUMBER\(\)/gi, d.hata ? String(d.hata.no) : "NULL").replace(/ERROR_MESSAGE\(\)/gi, d.hata ? `'${d.hata.ileti.replaceAll("'", "''")}'` : "NULL");
	const ifade = (s) => { const p = db.prepare(`SELECT ${cevir(yerine(s), v)}`); p.setReadBigInts(true); p.setReturnArrays(true); return p.get()[0]; };
	const ata = (ad, x) => { v[ad] = x === null || !/char|int|decimal|date/.test(tur[ad]) ? x : typeof x === "number" && /char/.test(tur[ad]) ? String(x) : donustur(x, tur[ad]); };
	const HATA = { CHECK: 547, "FOREIGN KEY": 547, UNIQUE: 2627, "NOT NULL": 515 };
	class Sql extends Error { constructor(no, ileti, tip) { super(ileti); this.no = no; this.ileti = ileti; this.tip = tip; } }
	const geri = () => { if (d.acik) db.exec("ROLLBACK"); d.acik = 0; d.bozuk = false; };
	const at = (e, dur) => {
		if (d.abort && d.acik) { if (d.dene) d.bozuk = true; else geri(); }
		cikti.hata = e.tip ?? cikti.hata;
		if (d.dene || dur || d.abort) throw e;
	};
	const yurut = (liste) => {
		for (const c of liste) {
			if (c.k === "GO") { for (const x of Object.keys(v)) delete v[x]; continue; } // değişkenler yığının (batch) sonunda biter
			if (c.k === "PROC") { yordam[c.ad] = c; continue; }
			if (c.k === "FUNCTION") {
				db.function(c.ad, { useBigIntArguments: true, varargs: true }, (...a) => {
					const eski = [v, tur, d.satir];
					[v, tur] = [{}, {}];
					c.par.forEach((x, n) => { tur[x.ad] = x.tur; ata(x.ad, a[n]); });
					try { yurut(c.o); } catch (e) { if (e?.donus === undefined) throw e; return e.donus === null ? null : donustur(e.donus, c.doner); } finally { [v, tur, d.satir] = eski; }
					return null;
				});
				continue;
			}
			if (c.k === "IF") { yurut((ifade(c.kosul) ? c.o : c.e) ?? []); continue; }
			if (c.k === "WHILE") {
				for (let n = 0; ifade(c.kosul); n++) {
					if (n > 500) throw new Error("Sonsuz döngü");
					try { yurut(c.o); } catch (e) { if (e === "BREAK") break; if (e !== "CONTINUE") throw e; }
				}
				continue;
			}
			if (c.k === "TRY") {
				d.dene++;
				try { yurut(c.o); d.dene--; }
				catch (e) { d.dene--; if (!(e instanceof Sql)) throw e; d.hata = e; yurut(c.e); d.hata = null; cikti.hata = null; }
				continue;
			}
			const s = c.s.replace(/;$/, "");
			let m;
			if ((m = /^DECLARE (.*)$/is.exec(s))) {
				for (const p of m[1].split(/,\s*(?=@\w+ \w)/)) {
					const [, ad, t, ilk] = /^@(\w+) (\w+(?:\([^)]*\))?)(?: = (.*))?$/s.exec(p.trim());
					tur[ad] = t;
					ata(ad, ilk ? ifade(ilk) : null);
				}
			} else if ((m = /^SET @(\w+) (\+|-)?= (.*)$/is.exec(s))) ata(m[1], ifade(m[2] ? `@${m[1]} ${m[2]} (${m[3]})` : m[3]));
			else if ((m = /^SELECT @(\w+) = (.*)$/is.exec(s))) {
				const p = db.prepare(cevir(yerine(`SELECT ${m[2]}`), v));
				p.setReadBigInts(true); p.setReturnArrays(true);
				const r = p.all();
				if (r.length) ata(m[1], r.at(-1)[0]); // satır yoksa değişken eski değerini korur
				d.satir = r.length;
			} else if (/^SET XACT_ABORT ON/i.test(s)) d.abort = true;
			else if (/^SET NOCOUNT ON/i.test(s)) continue;
			else if ((m = /^RETURN(?: (.*))?$/is.exec(s))) throw { donus: m[1] ? ifade(m[1]) : null };
			else if ((m = /^EXEC(?:UTE)? (?:dbo\.)?(\w+)(?:\s+(.*))?$/is.exec(s))) {
				const y = yordam[m[1]];
				if (!y) throw new Error(`Yordam yok: ${m[1]}`);
				const verilen = {}, cikis = [];
				(m[2] ? m[2].split(/,\s*(?=@|N?'|[\d-])/) : []).forEach((x, n) => {
					const [, ad, deger, o] = /^(?:@(\w+) = )?(.*?)( OUTPUT)?$/is.exec(x.trim());
					const p = ad ?? y.par[n]?.ad;
					if (!y.par.some((q) => q.ad === p)) throw new Error(`Parametre yok: ${p}`);
					verilen[p] = ifade(deger);
					if (o) cikis.push([p, deger.trim().slice(1)]);
				});
				const eski = [v, tur];
				const yv = {}, yt = {};
				for (const p of y.par) {
					if (!(p.ad in verilen) && p.ilk === undefined) throw new Error(`Parametre verilmedi: ${p.ad}`);
					yt[p.ad] = p.tur;
					yv[p.ad] = p.ad in verilen ? verilen[p.ad] : ifade(p.ilk);
				}
				[v, tur] = [{}, yt];
				for (const [a, x] of Object.entries(yv)) ata(a, x);
				let ic;
				try { yurut(y.o); } catch (e) { if (e?.donus === undefined) throw e; } finally { ic = v; [v, tur] = eski; }
				for (const [p, hedef] of cikis) ata(hedef, ic[p]);
			}
			else if (/^SET /i.test(s)) throw new Desteklenmiyor(s);
			else if ((m = /^PRINT (.*)$/is.exec(s))) { const x = ifade(m[1]); cikti.iletiler.push(x === null ? "NULL" : String(x)); }
			else if (/^BREAK$|^CONTINUE$/i.test(s)) throw s.toUpperCase();
			else if (/^BEGIN TRAN/i.test(s)) { if (d.acik) throw new Desteklenmiyor("iç içe işlem"); db.exec("BEGIN"); d.acik = 1; }
			else if (/^COMMIT/i.test(s)) { db.exec("COMMIT"); d.acik = 0; }
			else if (/^ROLLBACK/i.test(s)) geri();
			else if (/^THROW$/i.test(s)) throw d.hata;
			else if ((m = /^THROW (\d+), N?'((?:[^']|'')*)', 1$/i.exec(s))) at(new Sql(+m[1], m[2]), true);
			else {
				let sql = cevir(yerine(s), v);
				const into = /^(SELECT [\s\S]*?)\s+INTO (tmp_\w+)([\s\S]*)$/i.exec(sql);
				if (into) { db.exec(`CREATE TABLE ${into[2]} AS ${into[1]}${into[3]}`); d.satir = Number(db.prepare(`SELECT COUNT(*) AS n FROM ${into[2]}`).get().n); continue; }
				try {
					if (/^(SELECT|WITH)/i.test(sql)) { const r = oku(db, sql); cikti.sonuclar.push(r); d.satir = r.satirlar.length; }
					else d.satir = Number(db.prepare(sql).run().changes);
				} catch (e) {
					const t = Object.keys(HATA).find((k) => e.message.includes(`${k} constraint`));
					if (!t) throw e;
					d.satir = 0;
					at(new Sql(HATA[t], e.message, t));
				}
			}
		}
	};
	// Yakalanmayan hata yalnız kendi yığınını (batch) durdurur; GO'dan sonrası çalışır.
	const yiginlar = [[]];
	for (const c of agac) { yiginlar.at(-1).push(c); if (c.k === "GO") yiginlar.push([]); }
	for (const y of yiginlar) {
		try { yurut(y); }
		catch (e) { if (!(e instanceof Sql)) { if (d.acik) db.exec("ROLLBACK"); throw e; } cikti.durdu = e; for (const x of Object.keys(v)) delete v[x]; }
	}
	cikti.acik = d.acik;
	if (d.acik) db.exec("COMMIT");
	return cikti;
}
export { oku };
