// Hazır devreleri ve elektronik derslerinin Arduino örneklerini gerçek derleyicide, devreye bağlı çalıştırır (0.9.7).
import { bulgular } from "../../apps/desktop/src/devre/bulgular.ts";
import { coz, dugumler } from "../../apps/desktop/src/devre/cozucu.ts";
import { SAHNELER } from "../../apps/desktop/src/devre/sahneler.ts";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import { ELEKTRONIK_TERIMLERI } from "../../apps/desktop/src/lessons/terimElektronik.ts";
import {
	HATALAR,
	TAHMINLER,
} from "../../apps/desktop/src/sorular/elektronik.ts";
import { duzelt } from "../../apps/desktop/src/sorular/tip.ts";
import { arduinoCalistir } from "./arduino-arac.mjs";

const hatalar = [];
const h = (yer, s) => hatalar.push(`${yer}: ${s}`);
const isler = [];
const BOS = SAHNELER.find((x) => x.id === "led-yak").devre;
for (const s of SAHNELER) {
	const uclar = new Set(dugumler(s.devre).keys());
	for (const k of s.devre.kablolar)
		for (const u of [k.a, k.b]) if (!uclar.has(u)) h(s.id, `olmayan uç ${u}`);
	const b = bulgular(s.devre, coz(s.devre)).filter((x) => x.tur === "hata");
	if (b.length && s.id !== "direncsiz-led")
		h(s.id, b.map((x) => x.ad).join(", "));
	if (s.ders && !CATALOG.some((l) => l.id === s.ders))
		h(s.id, `ders yok: ${s.ders}`);
	if (s.kod) isler.push({ ad: s.id, kod: s.kod, devre: s.devre, ...s.dene });
}
/** Ders örnekleri: çalışan taslak bir hazır devreye bağlanır; beklenen seri çıktı bölümün çıktısıdır. */
for (const m of CATALOG.filter((x) => x.course.id === "elektronik")) {
	const l = await m.load();
	// Seri çıktı soruları: aynı kod bir kez derlenir.
	const gorulen = new Set();
	for (const u of l.exercises)
		for (let n = 0; n < 12; n++) {
			const e = u.make(n);
			const kod = e.code?.join("\n");
			if (
				e.kind !== "output" ||
				!kod.includes("void setup") ||
				!e.prompt.includes("Seri monitör") ||
				gorulen.has(kod)
			)
				continue;
			gorulen.add(kod);
			isler.push({
				ad: `${e.id} tohum ${n}`,
				kod,
				devre: BOS,
				sure: 1000,
				tam: e.expected.join("\n"),
			});
		}
	for (const s of [...l.intro, ...l.details]) {
		if (s.devre && !SAHNELER.some((x) => x.id === s.devre.sahne))
			h(m.id, `hazır devre yok: ${s.devre.sahne}`);
		if (!s.code || !s.devre?.arduino) continue;
		const { sure = 1000, olaylar, bacak } = s.devre.arduino;
		isler.push({
			ad: `${m.id} “${s.heading}”`,
			kod: s.code.join("\n"),
			devre:
				SAHNELER.find((x) => x.id === s.devre.sahne)?.devre ??
				SAHNELER.find((x) => x.id === "led-yak").devre,
			sure,
			olaylar,
			bacak,
			seri: s.output ? [s.output.join("\n")] : undefined,
			hataBekle: s.compileError,
			basla: true,
		});
	}
}
const sinirla = (x) => x.trimEnd();
// Terim örneği komut içeriyorsa derlenir; setup yazılmamışsa parça setup içine konur.
for (const [ad, x] of Object.entries(ELEKTRONIK_TERIMLERI)) {
	const o = x.ornek;
	if (!/;|void setup|#include/.test(o)) continue;
	const ust = /void setup/.test(o)
		? o
		: /^#include/.test(o) || /^Servo /.test(o)
			? `#include <Servo.h>\n${o}\nvoid setup() {}\nvoid loop() {}`
			: `int isik, sayac, onceki, simdi, a, b;\nunsigned long son;\nbool kapi, dugme;\nvoid setup() {\nSerial.begin(9600);\n${/\bacik\b/.test(o) && !/bool acik/.test(o) ? "bool acik = false;\n" : ""}{ ${o}\n}\n}\nvoid loop() {}`;
	isler.push({
		ad: `terim ${ad}`,
		kod: ust.replace(/(unsigned long simdi)/, "$1"),
		devre: BOS,
		sure: 200,
	});
}
for (const q of HATALAR) {
	isler.push({
		ad: q.id,
		kod: q.kod.join("\n"),
		devre: BOS,
		sure: 1000,
		hata: q,
	});
	q.duzeltmeler.forEach((d, i) => {
		isler.push({
			ad: `${q.id}: ${d}`,
			kod: duzelt(q, d).join("\n"),
			devre: BOS,
			sure: 1000,
			duzeltme: i,
			sonuc: q.sonuc,
		});
	});
}
for (const q of TAHMINLER) {
	if (!q.devre) {
		isler.push({
			ad: q.id,
			kod: q.kod.join("\n"),
			devre: BOS,
			sure: 1000,
			tam: q.secenekler[0],
		});
		continue;
	}
	const [parca, alan, deger] = q.olc;
	const c = Math.abs(coz(q.devre).parcalar[parca][alan]);
	if (Math.abs(c - deger) > Math.max(1e-4, deger * 0.02))
		h(q.id, `${parca}.${alan} = ${c}, beklenen ${deger}`);
	if (
		deger &&
		!q.secenekler[0].startsWith(
			`${String(alan === "akim" ? +(deger * 1000).toFixed(3) : deger).replace(".", ",")} `,
		)
	)
		h(q.id, `ilk seçenek ölçülen değer değil: ${q.secenekler[0]}`);
}
// --yalniz=ad,ad: yalnız adı bunlardan biriyle başlayan programlar çalışır.
const yalniz = process.argv.find((a) => a.startsWith("--yalniz="))?.slice(9).split(",");
if (yalniz) isler.splice(0, isler.length, ...isler.filter((x) => yalniz.some((y) => x.ad.startsWith(y))));
const t = Date.now();
const r = await arduinoCalistir(isler);
for (const [i, x] of isler.entries()) {
	const y = r[i];
	if (x.hata) {
		const q = x.hata;
		if (q.tur === "derleme") {
			if (y.derlendi) h(x.ad, "derlenmemesi gerekiyordu");
		} else if (!y.derlendi) h(x.ad, `derlenmedi: ${y.ham}`);
		else if (q.tur === "calisma") {
			if (!y.tuzak) h(x.ad, "çalışırken durmadı");
		} else if (sinirla(y.seri) === q.sonuc)
			h(x.ad, "hatalı program doğru sonucu veriyor");
		continue;
	}
	if (x.duzeltme !== undefined) {
		const dogru = y.derlendi && !y.tuzak && sinirla(y.seri) === x.sonuc;
		if (dogru !== (x.duzeltme === 0))
			h(
				x.ad,
				`${x.duzeltme ? "yanlış düzeltme doğru sonucu veriyor" : "doğru düzeltme sonucu vermiyor"}: ${JSON.stringify(y.seri)} ${y.ham}`,
			);
		continue;
	}
	if (x.hataBekle) {
		if (y.derlendi) h(x.ad, "derlenmemesi gerekiyordu");
		else if (typeof x.hataBekle === "string" && !y.ham.includes(x.hataBekle))
			h(x.ad, y.ham);
		continue;
	}
	if (x.ad.startsWith("terim ")) y.tanilar = y.tanilar?.filter((z) => !z.ileti.includes("unused"));
	if (!y.derlendi || y.tanilar.length) {
		h(x.ad, `${y.ham} ${JSON.stringify(y.tanilar)}`);
		continue;
	}
	if (y.tuzak) h(x.ad, `durdu: ${JSON.stringify(y.tuzak)}`);
	if (y.seriYok) h(x.ad, "Serial.begin yok");
	if (
		x.tam !== undefined &&
		sinirla(y.seri) !== x.tam &&
		!y.seri.startsWith(`${x.tam}\n`)
	)
		h(
			x.ad,
			`beklenen ${JSON.stringify(x.tam)}, gerçek ${JSON.stringify(y.seri.slice(0, 200))}`,
		);
	let yer = 0;
	for (const s of x.seri ?? []) {
		const k = y.seri.indexOf(s, yer);
		if (k < 0 || (x.basla && k !== 0))
			h(
				x.ad,
				`seri çıktıda yok: ${JSON.stringify(s)}\n   gerçek: ${JSON.stringify(y.seri.slice(0, 300))}`,
			);
		else yer = k + s.length;
	}
	for (const [ms, no, alan, deger] of x.bacak ?? []) {
		// İletinin zamanı, içindeki bacak durumunun süreceği andır.
		const a = y.izler.find((z) => z.ms >= ms)?.bacaklar[no]?.[alan];
		if (a === undefined || Math.abs(a - deger) > (alan === "aci" ? 1 : 0.03))
			h(x.ad, `${ms} ms: ${no}.${alan} = ${a}, beklenen ${deger}`);
	}
	const d = structuredClone(x.devre);
	const son = y.izler.at(-1);
	const b = bulgular(d, son.cozum, son.bacaklar).filter(
		(z) => z.tur === "hata",
	);
	if (b.length) h(x.ad, b.map((z) => `${z.ad}: ${z.neden}`).join(" "));
}
for (const x of hatalar) console.log(`HATA ${x}`);
console.log(
	`${SAHNELER.length} hazır devre, ${isler.length} Arduino programı, ${hatalar.length} hata, ${((Date.now() - t) / 1000).toFixed(1)} sn.`,
);
process.exitCode = hatalar.length ? 1 : 0;
