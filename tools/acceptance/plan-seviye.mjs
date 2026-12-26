// Çok eğitimli çalışma planı, son 7/30 gün özeti ve üç türlü seviye testi (0.9.8). Taklit arka uç, görünmez Edge.
// Kullanım: node tools/acceptance/plan-seviye.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 900 });
const cek = (ad) => t.cek(join(ekran, `plan-${ad}.png`));
const govde = () => t.d("document.body.innerText");
const once = (gun) => new Date(Date.now() - gun * 864e5).toISOString();
const soru = (lessonId, n, gun, ok) => ({ lessonId, exerciseId: `a${n}`, seed: 0, generator: 1, digest: null, attempts: 1, wrongCount: ok ? 0 : 1, firstOk: ok, lastOk: ok, helped: false, reason: null, lastAt: once(gun) });
const ders = ["cpp.c00-program-ve-algoritma", "asm8086.a00-program-ve-islemci"];
try {
	await t.d(`(() => { const d = JSON.parse(sessionStorage.getItem("taklit")); d.ogrenme = ${JSON.stringify({
		progress: [{ lessonId: ders[1], completed: true, review: false }],
		activity: ders.map((lessonId, i) => ({ lessonId, lastAt: once(i), section: null, seen: true, bookmark: false })),
		history: Array.from({ length: 12 }, (_, i) => soru(ders[0], i, i % 5, i > 8)),
	})}; sessionStorage.setItem("taklit", JSON.stringify(d)); })()`);
	await t.git({ screen: "start" });
	await t.tikla(t.metin("2 saat"));
	await t.d(`document.querySelector(".pb-plan-egitim").open = true`);
	for (const ad of ["C++", "Assembly 8086", "SQL ve T-SQL"])
		await t.d(`(() => { const b = [...document.querySelectorAll(".pb-plan-egitim button")].find((x) => x.innerText.trim() === ${JSON.stringify(ad)}); if (!b) throw Error("düğme yok: " + [...document.querySelectorAll(".pb-plan-egitim button")].map((x) => x.innerText)); b.click(); })()`);
	await bekle(100);
	const plan = `document.querySelector(".pb-plan")`;
	const metin = await t.d(`${plan}.innerText`);
	for (const ad of ["C++", "Assembly 8086", "SQL ve T-SQL", "Mola ver"]) assert.ok(metin.includes(ad), `${ad} planda yok:\n${metin}`);
	const dakika = () => t.d(`[...${plan}.querySelectorAll("small")].reduce((n, x) => n + (Number(/(\\d+) dk/.exec(x.innerText)?.[1]) || 0), 0)`);
	assert.equal(await dakika(), 120);
	await t.d(`${plan}.scrollIntoView({ block: "center" })`);
	await cek("1-uc-egitim");
	// Atlanan adım silinmez, geri alınabilir; toplam süre düşer.
	await t.tikla(`${plan}.querySelector("[aria-label^='Atla']")`);
	assert.ok((await t.d(`${plan}.innerText`)).includes("atlandı"));
	assert.ok((await dakika()) < 120);
	await t.tikla(`${plan}.querySelector("[aria-label^='Geri al']")`);
	assert.equal(await dakika(), 120);
	const ilk = await t.d(`${plan}.querySelector("li").innerText`);
	await t.tikla(`${plan}.querySelector("[aria-label^='Değiştir']")`);
	assert.notEqual(await t.d(`${plan}.querySelector("li").innerText`), ilk);
	assert.equal(await dakika(), 120);
	// Özel süre ve seçim, ekran yeniden açılınca durur.
	await t.d(`(() => { const e = document.querySelector(".pb-plan-ozel input"); e.focus(); e.value = "45"; e.blur(); })()`);
	await t.bekle(`document.body.innerText.includes("Toplam 45 dakika.")`);
	await t.git({ screen: "start" });
	await t.bekle(`document.body.innerText.includes("Toplam 45 dakika.")`);

	await t.git({ screen: "lessons", bolum: "ilerleme" });
	await t.bekle(`document.querySelector(".pb-donem-gunler li:nth-child(7)")`);
	assert.match(await govde(), /Çözülen soru\s+12/);
	await cek("2-yedi-gun");
	await t.tikla(t.metin("Son 30 gün"));
	await t.bekle(`document.querySelectorAll(".pb-donem-gunler li").length === 5`);

	// JavaScript testi iki yanıtla sonuç vermez (0.9.7'deki kusur).
	await t.git({ screen: "lessons", egitim: "javascript" });
	await t.bekle(t.metin("Seviyeni bul"));
	await t.d(`${t.metin("Seviyeni bul")}.scrollIntoView({ block: "center" })`);
	await cek("3-seviye-secim");
	await t.tikla(t.metin("Seviyeni bul"));
	let n = 0;
	for (; await t.d(`!!${t.metin("Bilmiyorum")}`); n++) await t.tikla(t.metin("Bilmiyorum"));
	assert.ok(n >= 5, `yalnız ${n} soruyla sonuç verildi`);
	assert.match(await govde(), /kesin bir seviye değil/);
	assert.match(await govde(), /Denenmeyen konular/);
	assert.match(await govde(), /tahmini çalışma süresi/);
	await cek("4-seviye-sonuc");
	await t.tikla(t.metin("Kapat"));
	await t.d(`(() => { const e = document.querySelector(".pb-seviye select"); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, "konu"); e.dispatchEvent(new Event("change", { bubbles: true })); })()`);
	await t.tikla(t.metin("Seviyeni bul"));
	assert.match(await govde(), /Soru 1 \/ en çok 6/);
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await cek("99-hata");
	throw e;
} finally {
	await t.kapat();
}
console.log("GEÇTİ: çalışma planı, dönem özeti ve seviye testi");
