// gizli-olcum.mjs sonucunu okunur Markdown tablosuna çevirir: node tools/performance/ozet-yaz.mjs <sonuç.json>
import { readFileSync } from "node:fs";
const s = JSON.parse(readFileSync(process.argv[2], "utf8"));
const adlar = Object.keys(s.ozet ?? {});
const y = (o) => (o ? `${o.ortanca} (${o.en_az}–${o.en_cok})` : "—");
const tablo = (baslik, bolum, al) => {
	console.log(`\n| ${baslik} | ${adlar.join(" | ")} |\n|---|${adlar.map(() => "---").join("|")}|`);
	for (const k of new Set(adlar.flatMap((a) => Object.keys(s.ozet[a][bolum])))) console.log(`| ${k} | ${adlar.map((a) => y(al(s.ozet[a][bolum][k]))).join(" | ")} |`);
};
tablo("Süre, ms", "ms", (x) => x);
tablo("Özel çalışma kümesi, MiB", "bellek", (x) => x?.ozelMiB);
tablo("JS heap, MiB", "bellek", (x) => x?.jsMiB);
tablo("Süreç sayısı", "bellek", (x) => x?.surec);
tablo("Toplam okuma, MiB", "bellek", (x) => x?.okuMiB);
tablo("Toplam yazma, MiB", "bellek", (x) => x?.yazMiB);
tablo("Beş turdan sonra fark", "kalan", (x) => x);
for (const a of adlar) console.log(`\n${a} süreçleri: ${JSON.stringify(Object.fromEntries(Object.entries(s.ozet[a].bellek).map(([k, v]) => [k, v.adlar])))}`);
if (s.hatalar) console.log("\nHatalar:", JSON.stringify(s.hatalar));
