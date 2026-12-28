// Görünmez arayüz sınamaları için yerel SQL sunucusu (0.9.5). Uygulamanın motoru DEĞİLDİR: Node'un
// SQLite'ıyla aynı komut biçimini verir, böylece arayüz gerçek sonuç ve hata iletileriyle denenir.
// Yetki, süre ve bellek sınırları burada yoktur; onlar Rust testlerinde ve gerçek EXE ile sınanır.
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";

const hucre = (v) => v === null ? { tur: "bos", deger: "" } : typeof v === "number" ? { tur: Number.isInteger(v) ? "tam" : "ondalik", deger: String(v) }
	: typeof v === "string" ? { tur: "metin", deger: v } : { tur: "ikili", deger: `${v.length} bayt` };
function calistir(vt, betik) {
	const ifadeler = [];
	let yer = 0;
	for (const ham of betik.split(/(?<=;)/)) {
		const bas = yer + ham.search(/\S|$/);
		yer += ham.length;
		const metin = ham.trim().replace(/;$/, "");
		if (!metin.replace(/--[^\n]*/g, "").trim()) continue;
		const satir = betik.slice(0, bas).split("\n").length;
		try {
			const s = vt.prepare(metin);
			s.setReturnArrays(true);
			const sutunlar = s.columns().map((c) => c.name);
			const once = vt.prepare("SELECT total_changes() n").get().n;
			const l = sutunlar.length ? s.all() : (s.run(), []);
			const fark = vt.prepare("SELECT total_changes() n").get().n - once;
			ifadeler.push({ satir, metin, sonuc: sutunlar.length ? { sutunlar, satirlar: l.slice(0, 500).map((r) => r.map(hucre)), toplam: l.length } : null, etkilenen: /^\s*(INSERT|UPDATE|DELETE)/i.test(metin) ? fark : null });
		} catch (e) {
			return { ifadeler, hata: { kod: "sql", ileti: e.message, satir, sutun: null } };
		}
	}
	return { ifadeler, hata: null };
}
const tablolar = (vt) => vt.prepare("SELECT name ad, type FROM sqlite_schema WHERE type IN ('table','view') ORDER BY rowid").all().map((t) => {
	const fk = new Map(vt.prepare(`PRAGMA foreign_key_list("${t.ad}")`).all().map((f) => [f.from, [f.table, f.to]]));
	return {
		ad: t.ad, gorunum: t.type === "view", satir: vt.prepare(`SELECT count(*) n FROM "${t.ad}"`).get().n,
		sutunlar: vt.prepare(`PRAGMA table_info("${t.ad}")`).all().map((c) => ({ ad: c.name, tur: c.type, bosOlabilir: !c.notnull && !c.pk, birincil: c.pk > 0, hedef: fk.get(c.name) ?? null })),
	};
});
const ac = (k, ek) => { const vt = new DatabaseSync(":memory:"); vt.exec(k); if (ek) vt.exec(ek); return vt; };
/** Veritabanını yeniden kuran SQL metni; uygulamadaki döküm (sqlortam.rs) gibi yalnız COMMIT edilen veriyi verir. */
const dok = (vt) => vt.prepare("SELECT name, type, sql FROM sqlite_schema WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY type <> 'table', rowid").all().map((t) => [
	`${t.sql};`,
	...(t.type === "table" ? vt.prepare(`SELECT * FROM "${t.name}"`).all().map((r) => `INSERT INTO "${t.name}" VALUES (${Object.values(r).map((x) => x === null ? "NULL" : typeof x === "string" ? `'${x.replaceAll("'", "''")}'` : x).join(", ")});`) : []),
].join("\n")).join("\n");
const deger = (s) => JSON.stringify(s.satirlar.map((r) => r.map((h) => h.deger)));

export async function sqlSunucusu() {
	// Paralel açılan sayfalar birbirinin veritabanını görmesin.
	const acik = new Map();
	let oturum = 0;
	const komut = {
		sql_ac: ({ kurulum }) => { const vt = ac(kurulum); acik.set(++oturum, vt); return { oturum, surum: "taklit", tablolar: tablolar(vt) }; },
		sql_calistir: ({ oturum: o, betik, dokum }) => {
			const vt = acik.get(o);
			const s = calistir(vt, betik);
			return { ...s, sureMs: 1, islemAcik: vt.isTransaction, tablolar: tablolar(vt), dokum: dokum && !vt.isTransaction ? dok(vt) : null, dokumHatasi: false };
		},
		sql_iptal: () => null, sql_kapat: ({ oturum: o }) => { acik.delete(o); return null; },
		sql_degerlendir: (i) => {
			const bos = { dogru: false, neden: null, hata: null, beklenen: null, gelen: null, adlarFarkli: false };
			for (const [n, ek] of [null, ...i.degisiklikler].entries()) {
				const al = (b) => { const v = ac(i.kurulum, ek); const r = calistir(v, b); if (r.hata) return r; if (i.kontrol) return { sonuc: calistir(v, i.kontrol).ifadeler[0].sonuc }; return { sonuc: r.ifadeler.findLast((x) => x.sonuc)?.sonuc }; };
				const b = al(i.cevap).sonuc;
				const o = al(i.ogrenci);
				if (o.hata) return { ...bos, neden: "hata", hata: o.hata };
				if (!o.sonuc) return { ...bos, neden: "sonucYok", beklenen: b };
				if (n === 0) Object.assign(bos, { beklenen: b, gelen: o.sonuc });
				const f = b.sutunlar.length !== o.sonuc.sutunlar.length ? "sutunSayisi" : b.toplam !== o.sonuc.toplam ? "satirSayisi" : deger(b) !== deger(o.sonuc) ? "deger" : null;
				if (f) return { ...bos, neden: n ? "baskaVeri" : f };
			}
			return { ...bos, dogru: true };
		},
	};
	const s = createServer(async (req, res) => {
		let g = "";
		for await (const x of req) g += x;
		const { k, a } = JSON.parse(g || "{}");
		res.writeHead(200, { "access-control-allow-origin": "*", "content-type": "application/json" });
		res.end(JSON.stringify(komut[k]?.(a) ?? null));
	});
	await new Promise((r) => s.listen(0, "127.0.0.1", r));
	return { adres: `http://127.0.0.1:${s.address().port}/`, kapat: () => { s.closeAllConnections(); s.close(); } };
}
