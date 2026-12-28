// C derslerinin bütün örneklerini, sorularını, hata rehberini ve laboratuvarın hazır programlarını gerçek C derleyicisinde
// (Clang, C17) derler, çalıştırır ve yazılan çıktıyla karşılaştırır (0.9.7).
// Kullanım: node tools/egitim/c-dogrula.mjs [--ders <metin>]
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { cCalistir, cHazir } from "./c-arac.mjs";

/** Hatanın başka satırda görünmesi sorunun konusudur; açıklamalarında da söylenir. */
const BASKA_SATIR = new Set([
	"c.hata.baslik-korumasi-ters",
	"c.hata.govdesiz-bildirim",
]);
if (!cHazir()) {
	console.log("C derleyicisi bulunamadı; doğrulama yapılmadı.");
	process.exit(3);
}
const SRC = join(
	dirname(fileURLToPath(import.meta.url)),
	"../../apps/desktop/src",
);
const al = (p) => import(pathToFileURL(join(SRC, p)).href);
const { CATALOG } = await al("lessons/catalog.ts");
const { HATALAR, TAHMINLER } = await al("sorular/c.ts");
const { C_HATALARI, cHatasi } = await al("lessons/c/hataRehberi.ts");
const { C_ORNEKLERI } = await al("clab/ornekler.ts");
const { C_TERIMLERI } = await al("lessons/terimC.ts");
const { sarmala } = await al("lessons/c/ortak.ts");
const { duzelt } = await al("sorular/tip.ts");
const YALNIZ = process.argv.includes("--ders")
	? process.argv[process.argv.indexOf("--ders") + 1]
	: "";

const isler = [];
const hatalar = [];
const ekle = (ad, kod, denetle, girdi) =>
	isler.push({
		ad,
		kod: sarmala(kod),
		girdi: girdi?.length ? `${girdi.join("\n")}\n` : "",
		denetle,
	});
const duz = (s) =>
	s
		.split("\n")
		.map((x) => x.trimEnd())
		.join("\n")
		.trimEnd();
const ilk = (r) => r.tanilar.find((t) => t.tur === "hata")?.ileti ?? r.ham;
/** Çalışan programın sonucu; duran programda durma nedeni de yazılır. */
const calisir = (ad, r, cikti) => {
	if (!r.derlendi) return hatalar.push(`${ad}: derlenmedi (${ilk(r)})`);
	if (r.tuzak)
		return hatalar.push(
			`${ad}: program durdu (${r.tuzak.neden} ${r.tuzak.satir})`,
		);
	if (duz(r.cikti) !== duz(cikti))
		hatalar.push(
			`${ad}\n  beklenen: ${JSON.stringify(cikti)}\n  gerçek:   ${JSON.stringify(r.cikti)}`,
		);
};
const uyarisiz = (ad, r) => {
	const u = r.tanilar.filter(
		(t) => t.tur === "uyari" && !/unused/.test(t.ileti),
	);
	if (r.derlendi && u.length)
		hatalar.push(`${ad}: derleyici uyarısı (${u[0].satir}: ${u[0].ileti})`);
};
let bolum = 0;
for (const m of CATALOG.filter(
	(x) => x.course.id === "c" && new RegExp(YALNIZ).test(x.id),
)) {
	const l = await m.load();
	for (const s of [...l.intro, ...l.details]) {
		if (!s.c) continue;
		bolum++;
		const ad = `${m.id} “${s.heading}”`;
		ekle(
			ad,
			s.code,
			(r) => {
				if (s.compileError) {
					if (r.derlendi || !ilk(r).includes(s.compileError))
						hatalar.push(`${ad}: beklenen derleme hatası yok (${ilk(r)})`);
				} else if (s.c.tuzak) {
					if (r.tuzak?.neden !== s.c.tuzak[0] || r.tuzak.satir !== s.c.tuzak[1])
						hatalar.push(
							`${ad}: beklenen durma ${s.c.tuzak}, gerçek ${JSON.stringify(r.tuzak)}`,
						);
					if (s.output && duz(r.cikti) !== duz(s.output.join("\n")))
						hatalar.push(
							`${ad}: durmadan önceki çıktı ${JSON.stringify(r.cikti)}`,
						);
				} else {
					calisir(ad, r, (s.output ?? []).join("\n"));
					if (!s.c.uyari) uyarisiz(ad, r);
					else if (!r.tanilar.some((t) => t.ileti.includes(s.c.uyari)))
						hatalar.push(
							`${ad}: beklenen uyarı yok (${r.tanilar.map((t) => t.ileti).join(" | ")})`,
						);
				}
			},
			s.input,
		);
	}
	for (const u of l.exercises)
		for (let t = 0; t < 6; t++) {
			const e = u.make(t);
			const ad = `${e.id} tohum ${t}`;
			if (e.kind === "output")
				ekle(ad, e.code, (r) => calisir(ad, r, e.expected.join("\n")), e.input);
			if (e.kind !== "fill") continue;
			const koy = (y) => {
				let n = 0;
				return e.code
					.join("\n")
					.replace(/___/g, () => y[n++])
					.split("\n");
			};
			e.accept.forEach((a, i) => {
				for (const y of a) {
					const k = `${ad} “${y}”`;
					ekle(k, koy(e.answer.map((x, j) => (j === i ? y : x))), (r) =>
						calisir(k, r, e.expected.join("\n")),
					);
				}
			});
			for (const x of e.traps ?? [])
				for (const y of x.values) {
					const k = `${ad} tuzak “${y}”`;
					ekle(k, koy(e.answer.map((v, j) => (j === x.blank ? y : v))), (r) => {
						if (
							r.derlendi &&
							!r.tuzak &&
							duz(r.cikti) === duz(e.expected.join("\n")) &&
							!r.tanilar.length
						)
							hatalar.push(`${k}: yanlış denen yazım aynı çıktıyı veriyor`);
					});
				}
		}
}
/** Soru bankasındaki sonuç: çıktı ya da programın neden durduğu. */
const sonuc = (r) =>
	!r.derlendi
		? "derlenmez"
		: r.tuzak
			? `durur: ${r.tuzak.neden}`
			: duz(r.cikti);
if (!YALNIZ) {
	for (const q of HATALAR) {
		const girdi = q.girdi?.split("\n");
		ekle(
			q.id,
			q.kod,
			(r) => {
				if (sonuc(r) === duz(q.sonuc) && !r.tanilar.length)
					hatalar.push(`${q.id}: hatalı program doğru sonucu veriyor`);
				if ((q.tur === "derleme") === r.derlendi)
					hatalar.push(
						`${q.id}: tür “${q.tur}” ama derlenme durumu ${r.derlendi}`,
					);
				if (
					q.tur === "derleme" &&
					!BASKA_SATIR.has(q.id) &&
					!r.tanilar.some((t) => t.satir === q.satir)
				)
					hatalar.push(
						`${q.id}: derleyici ${q.satir}. satırı göstermiyor (${r.tanilar.map((t) => t.satir)})`,
					);
			},
			girdi,
		);
		q.duzeltmeler.forEach((d, i) => {
			const ad = `${q.id}: ${d}`;
			ekle(
				ad,
				duzelt(q, d),
				(r) => {
					if ((sonuc(r) === duz(q.sonuc)) !== (i === 0))
						hatalar.push(
							`${ad}: ${i ? "yanlış düzeltme de doğru sonucu veriyor" : `doğru düzeltmenin sonucu ${JSON.stringify(sonuc(r))} ${ilk(r)}`}`,
						);
				},
				girdi,
			);
		});
	}
	for (const q of TAHMINLER)
		ekle(q.id, q.kod, (r) => {
			if (sonuc(r) !== duz(q.secenekler[0]))
				hatalar.push(
					`${q.id}: gerçek sonuç ${JSON.stringify(sonuc(r))} ${ilk(r)}`,
				);
		});
	for (const h of C_HATALARI) {
		ekle(h.id, h.yanlis.split("\n"), (r) => {
			if (!r.tanilar.some((t) => cHatasi(t.ileti)?.id === h.id))
				hatalar.push(
					`${h.id}: hatalı örnek bu maddeye uymuyor (${r.tanilar.map((t) => t.ileti).join(" | ")})`,
				);
		});
		ekle(`${h.id} düzeltilmiş`, h.dogru.split("\n"), (r) => {
			if (!r.derlendi || r.tanilar.length)
				hatalar.push(`${h.id} düzeltilmiş: ${r.tanilar[0]?.ileti}`);
		});
	}
	for (const o of C_ORNEKLERI)
		ekle(
			`örnek “${o.ad}”`,
			o.kod.split("\n"),
			(r) => {
				if (
					!r.derlendi ||
					r.tuzak ||
					r.tanilar.length ||
					!r.cikti.includes(o.beklenen)
				)
					hatalar.push(`örnek “${o.ad}”: ${JSON.stringify(r)}`);
			},
			o.girdi ? o.girdi.split("\n") : undefined,
		);
	for (const [ad, x] of Object.entries(C_TERIMLERI))
		ekle(`terim ${ad}`, x.ornek.split("\n"), (r) => {
			if (!r.derlendi || r.tuzak)
				hatalar.push(`terim ${ad}: ${ilk(r) || r.tuzak?.neden}`);
		});
}
const { sonuclar, yeni } = await cCalistir(isler);
isler.forEach((x, i) => {
	x.denetle(sonuclar[i]);
});
for (const h of hatalar) console.log(`HATA ${h}`);
console.log(
	`C17 (Clang): ${isler.length} program (${yeni} yeni derleme), ${bolum} ders örneği, ${hatalar.length} hata.`,
);
process.exit(hatalar.length ? 1 : 0);
