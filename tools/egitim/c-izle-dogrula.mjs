// C ve C++ adım izleyicilerini gerçek derleyicide sınar (0.9.9): derslerin ve C laboratuvarının çalışan bütün programları bir kez
// yalın, bir kez izlenerek çalıştırılır. İzleme programın çıktısını, bitişini ve hatanın satırını değiştirmemelidir.
// Kullanım: node tools/egitim/c-izle-dogrula.mjs [--dil cpp] [--ders c.k06] [--gorev] [--goster]
import { cIzCoz } from "../../apps/desktop/src/bellek/cIzCoz.ts";
import { IzlenemezC, izliC } from "../../apps/desktop/src/bellek/cIzle.ts";
import { cppIzCoz } from "../../apps/desktop/src/bellek/cppIzCoz.ts";
import { BELLEK_GOREVLERI } from "../../apps/desktop/src/bellek/gorevler.ts";
import { izliCpp } from "../../apps/desktop/src/bellek/cppIzle.ts";
import { C_ORNEKLERI } from "../../apps/desktop/src/clab/ornekler.ts";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import { cCalistir } from "./c-arac.mjs";

const secim = process.argv[process.argv.indexOf("--ders") + 1];
const yalniz = process.argv.includes("--ders") ? secim : null;
const dil = process.argv.includes("--dil") ? process.argv[process.argv.indexOf("--dil") + 1] : "c";
const [izli, coz] = dil === "cpp" ? [izliCpp, cppIzCoz] : [izliC, cIzCoz];
const isler = [];
// --gorev: yalnız bellek görevleri (0128); beklenen çıktıları da denetlenir.
const gorev = process.argv.includes("--gorev");
for (const m of CATALOG.filter((x) => !gorev && x.course.id === dil && (!yalniz || x.id.startsWith(yalniz)))) {
	const l = await m.load();
	for (const s of [...l.intro, ...l.details])
		if (s.code?.some((k) => /\bmain\s*\(/.test(k)) && !s.compileError)
			isler.push({ ad: `${m.id} “${s.heading}”`, kod: `${s.code.join("\n")}\n`, girdi: (s.input ?? []).map((x) => `${x}\n`).join("") });
}
if (!yalniz) for (const g of BELLEK_GOREVLERI.filter((x) => x.dil === dil)) isler.push({ ad: `görev ${g.no}`, kod: g.kod, girdi: "", beklenen: g.beklenen });
if (!yalniz && !gorev && dil === "c") for (const o of C_ORNEKLERI) isler.push({ ad: `örnek: ${o.ad}`, kod: o.kod, girdi: o.girdi ? `${o.girdi}\n` : "" });
const izlenemeyen = [];
const l = isler.flatMap((x) => {
	try {
		return [{ ...x, izli: izli(x.kod) }];
	} catch (e) {
		if (!(e instanceof IzlenemezC)) throw e;
		izlenemeyen.push(`${x.ad}: ${e.message} (satır ${e.satir})`);
		return [];
	}
});
const { sonuclar } = await cCalistir(l.flatMap((x) => [{ kod: x.kod, girdi: x.girdi, dil }, { kod: x.izli, girdi: x.girdi, dil }]));
const hatalar = [];
let adim = 0;
let sinirli = 0;
// Belirsiz değer okuyan ve saate ya da adrese bakan programların çıktısı koşudan koşuya değişebilir.
// 0xa5 ile dolu yer: program değer verilmemiş bir değişkeni okumuş.
const belirsiz = (s) => /-15158708\d\d/.test(s);
const DEGISKEN = /%p|\btime\(|\bclock\(|\brand\(/;
l.forEach((x, i) => {
	const [a, b] = [sonuclar[i * 2], sonuclar[i * 2 + 1]];
	const h = (m) => hatalar.push(`${x.ad}: ${m}`);
	if (!a.derlendi) return;
	if (!b.derlendi) return h(`izli kaynak derlenmedi\n${b.ham.slice(0, 500)}`);
	if (x.beklenen && a.cikti.trim() !== x.beklenen) h(`beklenen “${x.beklenen}”, çıkan “${a.cikti.trim()}”`);
	const r = coz(b.cikti, true);
	adim += r.adimlar.length;
	if (process.argv.includes("--goster")) console.log(x.ad, JSON.stringify(r.adimlar.slice(-3), null, 1));
	if (!r.adimlar.length) return h("adım yok");
	if (r.sinir) return sinirli++;
	if (r.cikti !== a.cikti && !DEGISKEN.test(x.kod) && !a.tuzak && !r.adimlar.some((s) => s.uyari) && !belirsiz(r.cikti)) h(`çıktı değişti\n   yalın ${JSON.stringify(a.cikti)}\n   izli  ${JSON.stringify(r.cikti)}`);
	if ((a.tuzak?.neden ?? "") !== (b.tuzak?.neden ?? "") || a.tuzak?.satir !== b.tuzak?.satir) h(`duruş değişti: ${JSON.stringify([a.tuzak, b.tuzak])}`);
	if (!a.tuzak && a.kod !== b.kod) h(`çıkış kodu ${a.kod} yerine ${b.kod}`);
	const satirlar = x.kod.split("\n");
	for (const s of r.adimlar) if (!satirlar[s.s - 1]?.trim()) h(`boş satır gösteriliyor: ${s.s}`);
});
for (const x of izlenemeyen) console.log(`İZLENEMEZ ${x}`);
for (const x of hatalar) console.log(`HATA ${x}`);
console.log(`${isler.length} program, ${izlenemeyen.length} izlenemeyen, ${adim} adım, ${sinirli} sınırda duran, ${hatalar.length} hata`);
process.exitCode = hatalar.length ? 1 : 0;
