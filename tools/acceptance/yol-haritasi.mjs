// Yol haritası görünümü (0131; görünmez Edge): dosyadan açılır, ağ kullanmaz; arama, süzme ve bağlantılar çalışır.
// Kullanım: node tools/acceptance/yol-haritasi.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { coz, html } from "../yol-haritasi/uret.mjs";
import { taklitAc } from "./cpp-taklit.mjs";

const kok = resolve(import.meta.dirname, "../..");
const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const md = readFileSync(join(kok, "YOL-HARITASI.md"), "utf8").replaceAll("\r\n", "\n");
const toplam = coz(md).bolumler.reduce((n, b) => n + b.isler.length, 0);
// Bozuk veri sessizce üretilmez.
const bozuk = (a, b, desen) => { assert.ok(md.includes(a), a); assert.throws(() => coz(md.replace(a, b)), desen); };
bozuk("### A02 ·", "### A01 ·", /yineleniyor/);
bozuk("- Öncelik: Yüksek\n", "", /eksik/);
bozuk("- Durum: ✅ Tamamlandı ve doğrulandı", "- Durum: ✅ Bitti", /durum tanınmıyor/);
bozuk("- Bağımlılık: A09", "- Bağımlılık: Z99", /Z99/);
assert.throws(() => coz(md.replace(/(✅[\s\S]*?- Doğrulama: ).+/, "$1Özellik geliştirildi")), /doğrulama düzeyi yok/);
const kotu = html(coz(md.replace(/- Açıklama: .+/, () => "- Açıklama: </script><img src=x onerror=alert(1)>")));
assert.ok(!kotu.includes("</script><img"), "veri sayfaya HTML olarak girdi");

const t = await taklitAc({ gorunum: { screen: "home" }, w: 1366, h: 768 });
const istekler = [];
try {
	await t.gonder("Page.navigate", { url: pathToFileURL(join(kok, "YOL-HARITASI.html")).href });
	await t.bekle(`document.querySelectorAll("details.is").length === ${toplam}`);
	istekler.push(...(await t.d(`performance.getEntriesByType("resource").map((x) => x.name)`)));
	assert.deepEqual(istekler, [], "sayfa dışarıdan kaynak istedi");
	assert.equal(await t.d(`document.querySelectorAll(".ozet section").length`), 5);
	await t.cek(join(ekran, "yol-haritasi.png"));
	const ara = (m) => t.d(`(() => { const e = document.getElementById("ara"); e.value = ${JSON.stringify(m)}; e.dispatchEvent(new Event("input")); return [...document.querySelectorAll("details.is")].map((x) => x.id); })()`);
	assert.deepEqual(await ara("p06"), (await ara("P06")));
	assert.ok((await ara("P06")).includes("P06"));
	assert.ok((await ara("ISLETIM sistemleri")).includes("N03"), "Türkçe harf farkı aramayı bozdu");
	assert.deepEqual(await ara("böylebirişyok"), []);
	assert.match(await t.d(`document.getElementById("sayi").innerText`), /uyan iş yok/);
	await ara("");
	await t.d(`[...document.querySelectorAll("#suz button")].find((b) => b.innerText.includes("Engellendi")).click()`);
	assert.ok(await t.d(`(() => { const x = [...document.querySelectorAll(".durum")]; return x.length > 0 && x.every((d) => d.innerText.includes("Engellendi")); })()`));
	await t.d(`document.querySelector("details.is").open = true`);
	assert.ok(await t.d(`document.querySelector("details.is a").href.startsWith("file:") && document.querySelector("details.is a").href.includes("/Raporlar/")`));
	await t.cek(join(ekran, "yol-haritasi-suzgec.png"));
	for (const w of [360, 640, 1920]) {
		await t.boyut(w, 800);
		assert.ok(await t.d(`document.documentElement.scrollWidth <= innerWidth`), `${w} px yana taşıyor`);
	}
	console.log(`GEÇTİ  yol haritası (${toplam} iş)`);
} finally {
	await t.kapat();
}
