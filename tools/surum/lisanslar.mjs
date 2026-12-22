// 0.7.9: sürüm adayına giren üçüncü taraf bileşenlerin lisans dökümü (çevrimdışı).
// Rust: Windows x64 için `cargo metadata` çözümündeki normal bağımlılıklar (derleme ve sınama
// bağımlılıkları ile yordamsal makrolar hariç). npm: package-lock içindeki üretim bağımlılıkları.
// Metinler yerel paket kaynaklarından birebir alınır; bulunamayan metin uydurulmaz, listelenir.
// Bu teknik bir dökümdür, hukukî görüş değildir.
// Paketinde metin bulunmayan bileşenin resmî deposundan alınan metni tools/surum/ek-lisanslar
// içindedir; KAYNAKLAR.md her metnin adresini ve sürümünü gösterir.
// Kullanım: node tools/surum/lisanslar.mjs <çıktı klasörü> [--kosucu]
// --kosucu (0.7.10): masaüstü uygulaması yerine WebAssembly koşucusunun bağımlılıkları.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const kok = fileURLToPath(new URL("../../", import.meta.url));
const hedef = resolve(process.argv[2] ?? "");
if (!process.argv[2]) throw Error("çıktı klasörü gerekli");
const LISANS = /^(licen[cs]e|copying|notice|unlicense|copyright)|third.?party/i;
const KOSUCU = process.argv.includes("--kosucu");
const EK = fileURLToPath(new URL("ek-lisanslar/", import.meta.url));
const ekMetin = (ad, surum, bulunan) => {
	const dosya = `${ad}-${surum}.txt`;
	return bulunan.length || !existsSync(join(EK, dosya))
		? bulunan
		: [{ dosya: "resmî depodan", metin: readFileSync(join(EK, dosya), "utf8") }];
};
const metinler = (k) =>
	existsSync(k)
		? readdirSync(k, { withFileTypes: true })
				.filter((e) => e.isFile() && LISANS.test(e.name))
				.map((e) => ({ dosya: e.name, metin: readFileSync(join(k, e.name), "utf8") }))
		: [];

const m = JSON.parse(
	execFileSync("cargo", [
		"metadata", "--offline", "--locked", "--format-version", "1", "--filter-platform", "x86_64-pc-windows-msvc",
		"--manifest-path", join(kok, KOSUCU ? "crates/wasi-kosucu/Cargo.toml" : "apps/desktop/src-tauri/Cargo.toml"),
	], { encoding: "utf8", maxBuffer: 1 << 28 }),
);
const paket = new Map(m.packages.map((p) => [p.id, p]));
const dugum = new Map(m.resolve.nodes.map((n) => [n.id, n]));
const makro = (p) => p.targets.some((t) => t.kind.includes("proc-macro"));
const gorulen = new Set();
const sira = [m.resolve.root];
while (sira.length) {
	const id = sira.pop();
	if (gorulen.has(id)) continue;
	gorulen.add(id);
	for (const d of dugum.get(id).deps)
		if (d.dep_kinds.some((k) => k.kind === null) && !makro(paket.get(d.pkg))) sira.push(d.pkg);
}
const bilesen = [...gorulen]
	.map((id) => paket.get(id))
	.filter((p) => p.source)
	.map((p) => ({ tur: "Rust", ad: p.name, surum: p.version, lisans: p.license ?? "belirtilmemiş", kaynak: p.repository ?? "", metin: ekMetin(p.name, p.version, metinler(dirname(p.manifest_path))) }));
const kilit = JSON.parse(readFileSync(join(kok, "apps/desktop/package-lock.json"), "utf8"));
for (const [yol, p] of Object.entries(kilit.packages))
	if (!KOSUCU && yol && !p.dev && !p.optional && !p.devOptional) {
		const k = join(kok, "apps/desktop", yol);
		bilesen.push({ tur: "npm", ad: yol.split("node_modules/").pop(), surum: p.version, lisans: p.license ?? "belirtilmemiş", kaynak: p.resolved ?? "", metin: ekMetin(yol.split("node_modules/").pop(), p.version, metinler(k)) });
	}
bilesen.sort((a, b) => a.tur.localeCompare(b.tur) || a.ad.localeCompare(b.ad));

const benzersiz = new Map();
for (const b of bilesen)
	for (const x of b.metin) {
		const metin = x.metin.replace(/\r\n/g, "\n").trim();
		const ozet = createHash("sha256").update(metin).digest("hex");
		const kayit = benzersiz.get(ozet) ?? { metin, kim: [] };
		kayit.kim.push(`${b.ad} ${b.surum} (${x.dosya})`);
		benzersiz.set(ozet, kayit);
	}
mkdirSync(hedef, { recursive: true });
const cizgi = "=".repeat(78);
writeFileSync(
	join(hedef, "UCUNCU-TARAF-BILDIRIMLERI.txt"),
	`PraxByte üçüncü taraf bildirimleri\nUygulamaya giren Rust ve npm bileşenlerinin lisans metinleri, kaynaklarından birebir alınmıştır.\n\n${[...benzersiz.values()].map((k) => `${cizgi}\n${k.kim.join("\n")}\n${cizgi}\n${k.metin}\n`).join("\n")}`,
);
const eksik = bilesen.filter((b) => b.metin.length === 0);
writeFileSync(
	join(hedef, "BILESENLER.md"),
	`# Bileşen dökümü\n\nTeknik dökümdür, hukukî görüş değildir.\n\n| Tür | Bileşen | Sürüm | Bildirilen lisans | Metin |\n| --- | --- | --- | --- | --- |\n${bilesen.map((b) => `| ${b.tur} | ${b.ad} | ${b.surum} | ${b.lisans} | ${b.metin.length ? "var" : "**pakette yok**"} |`).join("\n")}\n`,
);
const say = {};
for (const b of bilesen) say[b.lisans] = (say[b.lisans] ?? 0) + 1;
console.log(`${bilesen.length} bileşen, ${benzersiz.size} ayrı metin, metni pakette olmayan ${eksik.length}`);
console.log(Object.entries(say).sort((a, b) => b[1] - a[1]).map(([l, n]) => `  ${n} × ${l}`).join("\n"));
if (eksik.length) console.log(`Metni olmayan: ${eksik.map((b) => `${b.ad} ${b.surum} [${b.lisans}]`).join(", ")}`);
