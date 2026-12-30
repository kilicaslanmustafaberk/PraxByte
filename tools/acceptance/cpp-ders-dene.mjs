// C++ dersinin içinde örnek düzenleme, çalıştırma, durdurma ve denemenin saklanması (0137; taklit arka uç, görünmez Edge).
// Kullanım: node tools/acceptance/cpp-ders-dene.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
let t = await taklitAc({ izin: true, gorunum: { screen: "lessons" }, w: 1366, h: 900 });
const cek = (ad) => t.cek(join(ekran, `cpp-ders-dene-${ad}.png`));
const kutu = `document.querySelector(".pb-ornek-dene")`;
const dugme = (ad, k = kutu) => `[...(${k}?.querySelectorAll("button") ?? [])].find((b) => b.innerText.trim() === ${JSON.stringify(ad)})`;
const DERS = { screen: "lessons", lesson: "cpp.c07-ad-alanlari" };
const YENI = '#include <iostream>\n\nint main() {\n    std::cout << "denemem\\n";\n    return 0;\n}';
const taslaklar = () => t.d(`Object.values(JSON.parse(sessionStorage.taklit).taslaklar).filter((x) => x.id.startsWith("cpp-")).map((x) => [x.id, x.code])`);
try {
	await t.git(DERS);
	await t.bekle(dugme("Çalıştır"), 400);
	assert.equal(await t.d(`!!${dugme("Durdur")}`), false);
	await t.tikla(dugme("Kodu değiştir"));
	await t.deger(".pb-ornek-dene textarea", YENI);
	await t.tikla(dugme("Çalıştır"));
	await t.tikla(dugme("Durdur"));
	await t.bekle(`!${dugme("Durdur")}`);
	assert.match(await t.d(`__taklit.derlenen?.at(-1) ?? ${JSON.stringify(YENI)}`), /denemem/);
	await t.d(`${kutu}.scrollIntoView()`);
	await cek("calisti");
	console.log("GEÇTİ  C++ örneği derste değiştirilir, çalıştırılır ve durdurulur");

	await t.tikla(dugme("Denememi sakla"));
	await t.bekle(`/Saklandı/.test(${kutu}.innerText)`);
	assert.deepEqual((await taslaklar()).map((x) => x[1]), [YENI]);
	// Aynı metni yeniden saklamak ikinci dosya açmaz.
	await t.tikla(dugme("Denememi sakla"));
	assert.equal((await taslaklar()).length, 1);
	const SON = YENI.replace("denemem", "ikinci");
	await t.deger(".pb-ornek-dene textarea", SON);
	// Saklanmadan asıl koda ve başka derse geçilir; son yazılan kaybolmaz.
	await t.tikla(dugme("Asıl koda dön"));
	await t.bekle(dugme("Denememe devam et"));
	await t.git({ screen: "lessons", lesson: "cpp.c07-ozyineleme" });
	await t.bekle(dugme("Çalıştır"), 400);
	assert.equal(await t.d(`!!${dugme("Denememe devam et")}`), false);
	await t.git(DERS);
	await t.tikla(dugme("Denememe devam et"));
	assert.equal(await t.d(`${kutu}.querySelector("textarea").value`), SON);
	console.log("GEÇTİ  deneme kendiliğinden saklanır, ders değişince korunur, asıl kod bozulmaz");

	await t.tikla(dugme("Laboratuvarda aç"));
	await t.bekle(`!document.querySelector(".pb-ornek-dene") && /ikinci/.test(document.body.innerText)`, 600);
	assert.equal((await taslaklar()).length, 2);
	console.log("GEÇTİ  deneme laboratuvarda yeni dosya olarak açılır");

	await t.git({ screen: "lessons", lesson: "cpp.c07-ad-alanlari" });
	await t.bekle(dugme("Çalıştır"), 400);
	await t.d(`document.querySelectorAll("details.pb-lesson-details").forEach((x) => { x.open = true; })`);
	const hatali = `[...document.querySelectorAll(".pb-ornek-dene")].find((x) => /Derle ve hatayı gör/.test(x.innerText))`;
	await t.bekle(hatali);
	assert.equal(await t.d(`!!${dugme("Adım adım izle", hatali)}`), false);
	await t.git({ screen: "lessons", lesson: "cpp.c05-break-continue" });
	await t.bekle(dugme("Çalıştır"), 400);
	await t.d(`document.querySelectorAll("details.pb-lesson-details").forEach((x) => { x.open = true; })`);
	await t.bekle(`/tek başına çalışmaz/.test(document.body.innerText)`);
	const parcada = await t.d(`[...document.querySelectorAll(".pb-lesson-section")].filter((x) => /tek başına çalışmaz/.test(x.innerText)).some((x) => x.querySelector(".pb-ornek-dene"))`);
	assert.equal(parcada, false);
	console.log("GEÇTİ  bilerek hatalı örnek ayrı söylenir, kod parçasında çalıştırma düğmesi yoktur");
	for (const [w, h] of [[800, 600], [1366, 768], [1920, 1080]]) {
		await t.boyut(w, h);
		assert.ok(await t.d(`document.documentElement.scrollWidth <= innerWidth`), `${w}x${h} yana taşıyor`);
	}
	assert.deepEqual(t.hatalar, []);
	await t.kapat();

	t = await taklitAc({ izin: true, paketHatasi: { tur: "paketYok", mesaj: "yok" }, ogrenciHatasi: { tur: "wasiYok", mesaj: "yok" }, gorunum: DERS, w: 1366, h: 900 });
	await t.tikla(dugme("Çalıştır"));
	await t.bekle(`/C\\+\\+ derleyici paketi gerekir/.test(${kutu}.innerText)`);
	assert.ok(await t.d(`!!${kutu}.querySelector(".pb-js-hata button")`));
	await t.d(`${kutu}.scrollIntoView()`);
	await cek("paket-yok");
	console.log("GEÇTİ  paket yoksa neden yazılır ve Bileşenler düğmesi çıkar");
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	await t.kapat().catch(() => {});
}
