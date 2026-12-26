// C programının gerçek belleğini satır satır okur (0.9.8). Program satırlarının arasına kayıt çağrıları eklenir,
// WASI derleyicisiyle derlenip çalıştırılır ve her satırdan önce değişkenlerin baytları yazılır. Baytları burada
// türüne göre çözeriz. Yalnız bellek görsellerinin yalın programları içindir: her satırda tek deyim, `{` satır sonunda.
const ONSOZ = `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static struct { const char *ad, *tur; void *yer; int boy; } iz_v[200];
static struct { const char *ad; int bas; } iz_c[50];
static struct { unsigned char *yer; int boy, bos; } iz_h[50];
static int iz_cn, iz_hn;
static void iz_bayt(const unsigned char *p, int n) { for (int i = 0; i < n; i++) printf("%02x", p[i]); }
static void iz_gir(const char *ad, int bas) { iz_c[iz_cn].ad = ad; iz_c[iz_cn++].bas = bas; }
static void iz_var(int k, const char *ad, const char *tur, void *yer, int boy) {
  int n = iz_c[iz_cn - 1].bas + k; iz_v[n].ad = ad; iz_v[n].tur = tur; iz_v[n].yer = yer; iz_v[n].boy = boy; }
static int iz_n;
static int iz(int satir, int adet) {
  iz_n = iz_c[iz_cn - 1].bas + adet;
  printf("\\001%d", satir);
  for (int c = 0; c < iz_cn; c++) {
    printf("|C%s", iz_c[c].ad);
    int son = c + 1 < iz_cn ? iz_c[c + 1].bas : iz_n;
    for (int i = iz_c[c].bas; i < son; i++) { printf("|V%s;%s;%u;", iz_v[i].ad, iz_v[i].tur, (unsigned)(size_t)iz_v[i].yer); iz_bayt(iz_v[i].yer, iz_v[i].boy); }
  }
  for (int i = 0; i < iz_hn; i++) { printf("|H%u;%d;%d;", (unsigned)(size_t)iz_h[i].yer, iz_h[i].boy, iz_h[i].bos); if (!iz_h[i].bos) iz_bayt(iz_h[i].yer, iz_h[i].boy); }
  printf("\\002"); return 1; }
static void *iz_malloc(size_t n) { unsigned char *p = malloc(n); memset(p, 0xa5, n); iz_h[iz_hn].yer = p; iz_h[iz_hn].bos = 0; iz_h[iz_hn++].boy = (int)n; return p; }
static void *iz_calloc(size_t a, size_t b) { void *p = iz_malloc(a * b); memset(p, 0, a * b); return p; }
static void iz_free(void *p) { for (int i = 0; i < iz_hn; i++) if (iz_h[i].yer == p && !iz_h[i].bos) iz_h[i].bos = 1; }
static void *iz_realloc(void *p, size_t n) { void *y = iz_malloc(n); for (int i = 0; i < iz_hn - 1; i++) if (iz_h[i].yer == p && !iz_h[i].bos) memcpy(y, p, (size_t)iz_h[i].boy < n ? (size_t)iz_h[i].boy : n); iz_free(p); return y; }
#define malloc iz_malloc
#define calloc iz_calloc
#define realloc iz_realloc
#define free iz_free
`;
const TUR = String.raw`(?:struct \w+|unsigned char|int|char|double)`;

/** `int a = 1, *p = &a` gibi tanımdaki adlar ve türleri. */
function tanim(satir) {
	const m = new RegExp(`^\\s*(?:static |const )?(${TUR}) (.*);\\s*$`).exec(satir);
	if (!m) return null;
	const parca = [];
	let der = 0;
	let y = "";
	for (const c of `${m[2]},`) {
		if ("({[".includes(c)) der++;
		if (")}]".includes(c)) der--;
		if (c === "," && !der) {
			parca.push(y.trim());
			y = "";
		} else y += c;
	}
	return parca.map((p) => {
		const x = /^(\**)\s*(\w+)(?:\[(\d+)\])?(\s*=)?/.exec(p);
		return { ad: x[2], tur: `${m[1]}${x[1] ? ` ${x[1]}` : ""}${x[3] ? `[${x[3]}]` : ""}`, degersiz: !x[4] };
	});
}

export function izliKod(kod) {
	const cikan = [ONSOZ];
	/** Açık bloklar: o bloktan önceki değişken sayısı. */
	const blok = [];
	let islev = null;
	let adlar = [];
	const kayit = (l) => l.map(({ ad, tur, degersiz }) => {
		const k = adlar.length;
		adlar.push(ad);
		return `${degersiz ? `memset(&${ad}, 0xa5, sizeof ${ad});` : ""} iz_var(${k}, "${ad}", "${tur}", &${ad}, sizeof ${ad});`;
	}).join("");
	kod.split("\n").forEach((s, i) => {
		const no = i + 1;
		const t = s.trim();
		if (!islev) {
			const f = new RegExp(`^(?:void|${TUR}) \\**(\\w+)\\((.*)\\) \\{$`).exec(s);
			cikan.push(s);
			if (!f) return;
			islev = { ad: f[1], bos: s.startsWith("void") };
			adlar = [];
			const l = f[2] === "void" ? [] : f[2].split(",").map((p) => ({ ...tanim(`${p.trim()};`)[0], degersiz: false }));
			cikan.push(`iz_gir("${f[1]}", iz_n); ${kayit(l)}`);
			return;
		}
		if (t === "}") {
			if (blok.length) {
				adlar.length = blok.pop();
				return cikan.push("}");
			}
			cikan.push(islev.bos ? `iz(${no}, ${adlar.length}); iz_n = iz_c[--iz_cn].bas; }` : "}");
			islev = null;
			return;
		}
		if (t.startsWith("} else")) {
			adlar.length = blok.at(-1);
			return cikan.push(t);
		}
		const dongu = /^(for|while) \((.*)\) \{$/.exec(t);
		if (dongu) {
			blok.push(adlar.length);
			if (dongu[1] === "while") return cikan.push(`while ((iz(${no}, ${adlar.length}), ${dongu[2]})) {`);
			const [bas, kosul, art] = dongu[2].split(";").map((x) => x.trim());
			const v = tanim(`${bas};`) ?? [];
			const k = kayit(v).replace(/;$/, "").trim();
			return cikan.push(`for (${bas}; (${k ? `${k}, ` : ""}iz(${no}, ${adlar.length}), ${kosul}); ${art}) {`);
		}
		cikan.push(`iz(${no}, ${adlar.length});`);
		if (t.endsWith("{")) {
			blok.push(adlar.length);
			return cikan.push(t);
		}
		const don = t.replace(/return (.+);$/, "{ __typeof__($1) iz_r = $1; iz_n = iz_c[--iz_cn].bas; return iz_r; }");
		cikan.push(don);
		const v = tanim(t);
		if (v) cikan.push(kayit(v));
	});
	return cikan.join("\n");
}

const BOY = { int: 4, char: 1, "unsigned char": 1, double: 8 };
/** struct tanımları: ad → alanlar (tür, ad, uzaklık). */
function yapilar(kod) {
	const y = {};
	for (const m of kod.matchAll(/struct (\w+) \{\n([\s\S]*?)\n\};/g)) {
		let u = 0;
		const alan = m[2].split("\n").flatMap((s) => tanim(s) ?? []).map((a) => {
			const boy = a.tur.includes("*") ? 4 : BOY[a.tur];
			u = Math.ceil(u / boy) * boy;
			const r = { ...a, u };
			u += boy;
			return r;
		});
		y[`struct ${m[1]}`] = { alan, boy: Math.ceil(u / 4) * 4 };
	}
	return y;
}

/** Kayıt akışını çizim adımlarına çevirir. */
export function cGoruntuleri(kod, akis) {
	const Y = yapilar(kod);
	const boyu = (t) => (t.includes("*") ? 4 : (BOY[t] ?? Y[t].boy));
	const adimlar = [];
	let o = "";
	const numaralar = new Map();
	for (const p of akis.split("\u0001")) {
		const [kayit, yazi] = p.includes("\u0002") ? p.split("\u0002") : [null, p];
		if (kayit !== null) {
			const [satir, ...l] = kayit.split("|");
			const cerceve = [];
			const heap = [];
			for (const x of l) {
				const [a, b, c, d] = x.slice(1).split(";");
				const oku = (h) => new Uint8Array((h.match(/../g) ?? []).map((v) => Number.parseInt(v, 16)));
				if (x[0] === "C") cerceve.push({ ad: a, v: [] });
				else if (x[0] === "V") cerceve.at(-1).v.push({ ad: a, tur: b, yer: Number(c), b: oku(d) });
				else heap.push({ yer: Number(a), boy: Number(b), bos: c === "1", b: oku(d), sira: heap.length });
			}
			const blokTuru = (h) => {
				for (const v of [...cerceve.flatMap((c) => c.v)])
					if (/ \*$/.test(v.tur) && new DataView(v.b.buffer).getUint32(0, true) === h.yer) return v.tur.slice(0, -2);
				return numaralar.get(h.sira);
			};
			for (const h of heap) {
				const t = blokTuru(h);
				if (t) numaralar.set(h.sira, t);
			}
			const yerler = [];
			const parcala = (id, tur, yer, b) => {
				const dizi = /^(.*)\[(\d+)\]$/.exec(tur);
				const e = dizi ? dizi[1] : tur;
				if (dizi) return Array.from({ length: Number(dizi[2]) }, (_, i) => ({ id: `${id}[${i}]`, ad: String(i), tur: e, yer: yer + i * boyu(e), b: b.slice(i * boyu(e), (i + 1) * boyu(e)) }));
				return Y[e]?.alan.map((a) => ({ id: `${id}.${a.ad}`, ad: a.ad, tur: a.tur, yer: yer + a.u, b: b.slice(a.u, a.u + boyu(a.tur)) }));
			};
			const c = cerceve.map((f, i) => ({ ad: f.ad, l: f.v.map((v) => {
				const id = `${i}.${v.ad}`;
				const ic = parcala(id, v.tur, v.yer, v.b);
				yerler.push({ id, yer: v.yer, boy: v.b.length }, ...(ic ?? []).map((x) => ({ id: x.id, yer: x.yer, boy: x.b.length })));
				return { ...v, id, ic };
			}) }));
			const k = heap.filter((h, i) => !h.bos || !heap.some((g, j) => j > i && !g.bos && g.yer === h.yer)).map((h) => {
				const id = `h${h.sira + 1}`;
				const t = numaralar.get(h.sira) ?? "int";
				const tek = !!Y[t];
				const ic = h.bos ? [] : parcala(id, tek ? t : `${t}[${h.boy / boyu(t)}]`, h.yer, h.b);
				yerler.push({ id, yer: h.yer, boy: h.boy }, ...(tek ? [] : ic.slice(1).map((x) => ({ id: x.id, yer: x.yer, boy: x.b.length }))));
				return { id, h, ic, yatay: !tek };
			});
			const deger = (x) => {
				const { id, ad, tur, b } = x;
				if (b.every((v) => v === 0xa5)) return { id, ad, deger: "?" };
				const g = new DataView(b.buffer, b.byteOffset, b.length);
				if (tur.includes("*")) {
					const y = g.getUint32(0, true);
					if (!y) return { id, ad, deger: "NULL" };
					// Dizinin adresi ilk elemanın, struct'ın adresi kendisinindir.
					const uygun = yerler.filter((r) => r.yer === y);
					const h = uygun.find((r) => r.boy === boyu(tur.slice(0, -2))) ?? uygun[0];
					return { id, ad, deger: "", ...(h ? { ok: h.id } : {}) };
				}
				if (tur === "char") return { id, ad, deger: b[0] ? `'${String.fromCharCode(b[0])}'` : "'\\0'" };
				if (tur === "unsigned char") return { id, ad, deger: String(b[0]) };
				return { id, ad, deger: String(tur === "double" ? g.getFloat64(0, true) : g.getInt32(0, true)) };
			};
			adimlar.push({
				s: Number(satir), o,
				c: c.map((f) => ({ ad: f.ad, l: f.l.map((v) => v.ic
					? { id: v.id, ad: v.ad, deger: "", tur: v.tur, ic: v.ic.map(deger), yatay: v.tur.includes("[") }
					: { ...deger(v), tur: v.tur }) })),
				k: k.map(({ id, h, ic, yatay }) => ({ id, ad: `heap, ${h.boy} bayt`, yatay, ic: ic.map(deger), ...(h.bos ? { bos: true } : {}) })),
			});
		}
		o += yazi;
	}
	return { adimlar, cikti: o };
}
