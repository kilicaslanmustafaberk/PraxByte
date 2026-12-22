// Kullanım: node tools/sqlserver/uret.mjs <yeni-klasör> [tohum sayısı]
// Veritabanı betiklerini, sınama listesini ve envanteri üretir. Sunucuya bağlanmaz, kurulum yapmaz.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { betikler, SINAMA_VT, sinamaListesi, TABLOLAR, VERITABANLARI } from "./ortak.mjs";

if (!process.argv[2]) throw new Error("Çıktı klasörü gerekli");
const cikti = resolve(process.argv[2]);
mkdirSync(cikti); // var olan klasörün üzerine yazılmaz
// BOM: sqlcmd ve SSMS dosyayı UTF-8 olarak tanır; Türkçe harfler bozulmaz.
const yaz = (ad, metin) => writeFileSync(join(cikti, ad), `\ufeff${metin.replaceAll("\n", "\r\n")}`, { flag: "wx" });
for (const v of [...VERITABANLARI, { kimlik: SINAMA_VT, tablolar: TABLOLAR }])
	for (const [ad, sql] of Object.entries(betikler(v))) yaz(`${v.kimlik}-${ad}.sql`, sql);

const envanter = join(cikti, "envanter.json");
execFileSync(process.execPath, [fileURLToPath(new URL("../egitim/sql-dogrula.mjs", import.meta.url)), "--seeds", process.argv[3] ?? "60", "--hepsi", "--envanter", envanter]);
const liste = sinamaListesi(JSON.parse(readFileSync(envanter, "utf8")));
// PowerShell 5.1'in JSON sınırı nedeniyle her satır ayrı bir JSON nesnesidir.
writeFileSync(join(cikti, "sinamalar.jsonl"), `${liste.map((x) => JSON.stringify(x)).join("\n")}\n`);
const say = (f) => Object.entries(liste.reduce((a, x) => { a[f(x)] = (a[f(x)] ?? 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]);
console.log(`${liste.length} sınama · SQL Server'da henüz hiçbiri çalıştırılmadı`);
for (const [k, n] of say((x) => x.tur)) console.log(`${String(n).padStart(6)}  ${k}`);
// Sözlükteki öncelikli terimlerin örnekleri (0.8.10C): elle, geçici bir veritabanında denenmek üzere.
const { AYRINTILAR } = await import("../../apps/desktop/src/lessons/terimAyrintilari.ts");
const { EKLER } = await import("../../apps/desktop/src/lessons/terimler.ts");
const terimler = Object.keys(AYRINTILAR).filter((k) => k.startsWith("tsql|"))
	.map((k) => ({ terim: k.slice(5), ornek: { ...EKLER[k], ...AYRINTILAR[k] }.ornek, durum: "çalıştırılmadı" }));
yaz("terim-ornekleri.json", `${JSON.stringify(terimler, null, 2)}\n`);
console.log(`${terimler.length} sözlük örneği · elle denenecek`);
