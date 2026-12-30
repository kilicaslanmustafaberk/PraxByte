// Ders içindeki deneme (izleme, saklama) ve teknik İngilizce kartları (0128; taklit arka uç, görünmez Edge).
// Kullanım: node tools/acceptance/ders-ici.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const t = await taklitAc({ izin: true, gorunum: { screen: "lessons" }, w: 1366, h: 900 });
const cek = (ad) => t.cek(join(ekran, `ders-ici-${ad}.png`));
const kutu = `document.querySelector(".pb-ornek-dene")`;
const dugme = (ad) => `[...${kutu}.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(ad)})`;
const yaz = (sec, m) => t.d(`(() => { const e = document.querySelector(${JSON.stringify(sec)}); const s = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set; s.call(e, ${JSON.stringify(m)}); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); })()`);
const dosyalar = () => t.d(`Object.keys(localStorage).filter((k) => /^py-kayit-[^/]+\\/ders-/.test(k)).map((k) => JSON.parse(localStorage[k]).kod)`);
try {
	await t.git({ screen: "lessons", lesson: "python.p04-def-ve-return" });
	await t.bekle(`${kutu} && ${dugme("Adım adım izle")}`, 15000);
	await t.tikla(dugme("Kodu değiştir"));
	await yaz(".pb-ornek-dene textarea", "toplam = 0\nfor i in range(3):\n    toplam += i\nprint(toplam)");
	await t.tikla(dugme("Adım adım izle"));
	await t.bekle(`document.querySelector(".pb-ornek-iz .pb-ornek-satir")`, 30000);
	await t.d(`${kutu}.scrollIntoView()`);
	assert.match(await t.d(`document.querySelector(".pb-ornek-satir").innerText`), /1\. satır: toplam = 0/);
	await cek("izleme");
	await t.tikla(dugme("Denememi sakla"));
	await t.bekle(`/Saklandı/.test(${kutu}.innerText)`);
	assert.equal((await dosyalar()).length, 1);
	await t.tikla(dugme("Asıl koda dön"));
	await t.tikla(dugme("Sakladığım denemeyi aç"));
	assert.match(await t.d(`${kutu}.querySelector("textarea").value`), /toplam \+= i/);
	console.log("GEÇTİ  ders içinde değiştir, adım adım izle, sakla ve yeniden aç");

	await t.git({ screen: "lessons", bolum: "sozluk" });
	await t.tikla(t.metin("Teknik İngilizce"));
	await t.tikla(`[...document.querySelectorAll(".pb-kelime button")].find((b) => b.innerText.startsWith("Beş temel"))`);
	await t.bekle(`document.querySelector(".pb-kelime-kart h2")?.innerText === "variable"`);
	await t.tikla(t.metin("Yanıtı göster"));
	await cek("kart");
	await t.tikla(t.metin("Biliyorum"));
	await t.bekle(`document.querySelector(".pb-kelime-kart h2")?.innerText === "function"`);
	await t.tikla(`document.querySelectorAll(".pb-kelime-yon input")[1]`);
	await yaz(".pb-kelime-kart input", "function");
	await t.tikla(t.metin("Yanıtı göster"));
	await t.bekle(`/Doğru yazdın/.test(document.querySelector(".pb-kelime-kart").innerText)`);
	await t.tikla(t.metin("Öğreniyorum"));
	const kayit = await t.d(`JSON.parse(localStorage[Object.keys(localStorage).find((k) => k.startsWith("kelime-kayit-"))])`);
	assert.equal(kayit["en|variable"].kutu, 1);
	assert.equal(kayit["en|function"].kutu, 0);
	assert.equal(Object.keys(kayit).length, 5);
	await yaz(".pb-kelime-ileti:last-child select", "NameError: name 'toplam' is not defined");
	await t.d(`document.querySelector(".pb-kelime-ileti:last-child").scrollIntoView()`);
	assert.match(await t.d(`document.querySelector(".pb-kelime-ileti:last-child dl").innerText`), /ad \+ hata[\s\S]*'toplam'/);
	await cek("ileti");
	console.log("GEÇTİ  kelime kartı, iki yön, tekrar kaydı ve ileti çözümleme");
	for (const [w, h] of [[800, 600], [1024, 640], [1920, 1080]]) {
		await t.boyut(w, h);
		assert.ok(await t.d(`document.documentElement.scrollWidth <= innerWidth`), `${w}x${h} yana taşıyor`);
	}
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	await t.kapat();
}
