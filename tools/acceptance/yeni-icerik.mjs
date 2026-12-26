// 0.9.3 yeni içerik (taklit arka uç): 0.9.3 ve 0.9.4 etkileşimli konularının her adımı iki pencere boyutunda açılır, taşma ve
// hata aranır; uygulamalı çalışmalar öğrenci gibi kullanılır. Kullanım: node tools/acceptance/yeni-icerik.mjs <ekran> [--uygulama]
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { ETKILESIMLI } from "../../apps/desktop/src/lessons/etkilesim/dersler.ts";
import { UYGULAMALAR as ASM } from "../../apps/desktop/src/uygulamalar/asm.ts";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
// 0.9.3'te eklenen dersler; eşleme dosyasında 0.9.2'nin son dersinden sonra gelir.
const tumu = Object.keys(ETKILESIMLI);
const yeni = tumu.slice(tumu.indexOf("cpp.c07-ozyineleme"));
assert.ok(yeni.length >= 45);

const TASMA = `(() => { const k = document.querySelector(".pb-et"), r = k.getBoundingClientRect();
	return [...k.querySelectorAll("*")].filter((e) => { const x = e.getBoundingClientRect();
		return x.width > 0 && x.right > r.right + 1 && !e.closest("pre, table, .pb-code, .pb-sql-sorgu, .pb-sr, [data-kayar]"); })
		.slice(0, 3).map((e) => e.tagName + "." + e.className + " +" + Math.round(e.getBoundingClientRect().right - r.right)); })()`;
async function dersler(liste) {
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768 });
	const kotu = [];
	try {
		for (const id of liste) {
			await t.boyut(1366, 768);
			await t.git({ screen: "lessons", lesson: id });
			await t.bekle(t.q(".pb-et-kumanda"));
			await t.d(`document.querySelector(".pb-et").scrollIntoView()`);
			const [, son] = (await t.d(`document.querySelector(".pb-et-sayac").innerText`)).match(/\d+/g).map(Number);
			for (let i = 1; i <= son; i++) {
				for (const [w, h] of [[1024, 640], [1366, 768]]) {
					await t.boyut(w, h);
					const x = await t.d(TASMA);
					if (x.length) kotu.push(`${id} adım ${i} ${w}: ${x.join(", ")}`);
				}
				if (i === Math.ceil(son / 2)) await t.cek(join(ekran, `${id}.png`));
				if (i < son) await t.d(`[...document.querySelectorAll(".pb-et-kumanda button")].find((b) => b.innerText.trim() === "İleri").click()`);
				await sleep(20);
			}
			assert.equal(await t.d(`document.querySelector(".pb-et-sayac").innerText`), `Adım ${son} / ${son}`, id);
		}
		assert.deepEqual(t.hatalar, []);
		return kotu;
	} finally { await t.kapat(); }
}
/** Kartların sırası öğretim sırasına bağlıdır; çalışma kimliğiyle seçilir. */
const kart = (id) => `document.querySelector('[data-uygulama="${id}"] button')`;
async function uygulama() {
	const t = await taklitAc({ gorunum: { screen: "lessons", egitim: "asm8086", sekme: "uygulamalar" }, w: 1920, h: 1080 });
	const yazi = (s) => t.d(`document.querySelector(${JSON.stringify(s)})?.innerText ?? ""`);
	try {
		await t.bekle(t.q("[data-uygulama]"));
		await t.cek(join(ekran, "uygulama-liste.png"));
		await t.tikla(kart(ASM[0].id));
		assert.equal(await t.d(`document.activeElement.tagName + document.activeElement.innerText`), `H2${ASM[0].ad}`, "odak başlıkta");
		assert.equal(await t.d(`document.querySelectorAll(".pb-uyg details[open]").length`), 0, "çözüm başta kapalı");
		assert.doesNotMatch(await yazi(".pb-uyg"), /1\. ipucu:/);
		await t.tikla(t.q(".pb-uyg-ipucu button"));
		assert.match(await yazi(".pb-uyg-ipucu"), /1\. ipucu:/);
		const dene = async (kod) => { await t.deger(".pb-uyg-alan", kod.join("\n")); await t.tikla(t.metin("Çalıştır ve denetle")); return yazi(".pb-uyg-sonuc"); };
		assert.match(await dene(["mov ax"]), /1\. satırda hata/);
		assert.match(await dene(["dur: jmp dur"]), /hata/);
		assert.match(await dene(ASM[0].baslangic), /1 denetim geçmedi[\s\S]*hiç değer gönderilmedi/);
		assert.match(await dene(ASM[0].cozum), /Bütün denetimler geçti/);
		await t.d(`document.querySelector(".pb-uyg-iki").scrollIntoView()`);
		await t.cek(join(ekran, "uygulama-asm-denetim.png"));
		// Kod, derse gidip geri dönünce durur.
		await t.tikla(t.q(".pb-uyg-iki .pb-metin-dugme"));
		await t.bekle(`document.querySelector("h1")?.innerText.includes("XLAT")`);
		await t.tikla(t.q("button[aria-label^='Geri']"));
		await t.bekle(t.q(".pb-uyg-alan"));
		const alan = () => t.d(`document.querySelector(".pb-uyg-alan").value`);
		assert.equal(await alan(), ASM[0].cozum.join("\n"));
		// Sekme ve çalışma değişince de durur.
		await t.tikla(t.q("#pb-sekme-genel"));
		await t.tikla(t.q("#pb-sekme-uygulamalar"));
		await t.bekle(t.q("[data-uygulama], .pb-uyg"));
		if (await t.d(`!!document.querySelector("[data-uygulama]")`)) await t.tikla(kart(ASM[0].id));
		await t.bekle(t.q(".pb-uyg-alan"));
		assert.equal(await alan(), ASM[0].cozum.join("\n"));
		for (const [e, ad, id] of [["cpp", "Kodumu laboratuvarda aç", "cpp.uygulama.sinav-analizi"], ["tsql", "SQL çalışma alanını aç", "tsql.uygulama.universite"]]) {
			await t.git({ screen: "lessons", egitim: e, sekme: "uygulamalar" });
			await t.tikla(kart(id));
			await t.bekle(t.metin(ad));
			await t.cek(join(ekran, `uygulama-${e}.png`));
			for (const [w, h] of [[1024, 640], [2560, 1600]]) {
				await t.boyut(w, h);
				await t.d(`document.querySelectorAll(".pb-uyg details").forEach((x) => { x.open = true; })`);
				if (e === "tsql") assert.match(await yazi(".pb-uyg-kod table"), /MAT101\s+Matematik I\s+4\s+3\s+73\.80/);
				assert.ok(await t.d(`document.querySelector(".pb-uyg").scrollWidth <= document.querySelector(".pb-uyg").clientWidth + 1`), `${e} ${w} taşıyor`);
			}
			await t.boyut(1920, 1080);
			await t.tikla(t.metin(ad));
			await t.bekle(`!document.querySelector(".pb-uyg")`);
		}
		assert.deepEqual(t.hatalar, []);
		return [];
	} finally { await t.kapat(); }
}
const N = process.argv.includes("--uygulama") ? 0 : 5;
const r = await Promise.allSettled([
	...Array.from({ length: N }, (_, i) => dersler(yeni.filter((_, j) => j % N === i))),
	uygulama(),
]);
const hata = r.flatMap((x) => (x.status === "rejected" ? [x.reason?.stack ?? String(x.reason)] : x.value));
for (const h of hata) console.error(h);
console.log(`${yeni.length} ders, ${hata.length} sorun`);
process.exit(hata.length ? 1 : 0);
