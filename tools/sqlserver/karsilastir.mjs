// Kullanım: node tools/sqlserver/karsilastir.mjs <klasör>
// sina.ps1'in yazdığı ham.jsonl dosyasını beklenen sonuçlarla karşılaştırır.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as tanim from "../../apps/desktop/src/projects/sql/tanim.ts";
import { fark, KISIT } from "./ortak.mjs";

const oku = (ad) => readFileSync(join(process.argv[2], ad), "utf8").replace(/^\ufeff/, "").split(/\r?\n/).filter(Boolean).map((x) => JSON.parse(x));
const [bas, ...ham] = oku("ham.jsonl");
const hamlar = new Map(ham.map((x) => [x.no, x]));
const sonuc = { sunucu: bas.sunucu, tuttu: [], kaldi: [], elle: [], calismadi: [], kisitHatasiyla: [] };
for (const s of oku("sinamalar.jsonl")) {
	const h = hamlar.get(s.no);
	if (!s.calistir) { sonuc.elle.push({ no: s.no, tur: s.tur, yer: s.yerler[0], beklenti: s.beklenti }); continue; }
	if (!h || h.kesildi) { sonuc.calismadi.push({ no: s.no, yer: s.yerler[0], neden: h?.kesildi ?? "çıktı yok" }); continue; }
	if (s.tur !== "otomatik") { sonuc.elle.push({ no: s.no, tur: s.tur, yer: s.yerler[0], beklenti: s.beklenti, ham: h }); continue; }
	const f = fark(s, h, tanim);
	if (f) sonuc.kaldi.push({ no: s.no, yer: s.yerler[0], neden: f, yiginlar: s.yiginlar }); else sonuc.tuttu.push(s.no);
	if (!f && s.beklenti.hata === undefined && h.hatalar.some((x) => KISIT.includes(x.no))) sonuc.kisitHatasiyla.push({ no: s.no, yer: s.yerler[0], hatalar: h.hatalar });
}
writeFileSync(join(process.argv[2], "sonuc.json"), JSON.stringify(sonuc, null, 1));
console.log(`Sunucu: ${sonuc.sunucu}`);
console.log(`${sonuc.tuttu.length} tuttu · ${sonuc.kaldi.length} kaldı · ${sonuc.calismadi.length} çalışmadı · ${sonuc.elle.length} elle okunacak · tutanların ${sonuc.kisitHatasiyla.length} tanesinde kısıt hatası oluştu`);
for (const x of sonuc.kaldi.slice(0, 20)) console.log(`KALDI  ${x.no} ${x.yer}: ${x.neden}`);
process.exitCode = sonuc.kaldi.length || sonuc.calismadi.length ? 1 : 0;
