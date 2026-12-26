// Yardımcı araçların (sayı, bellek adresi, algoritma, şekil) görünmez etkileşim testi (0.9.4).
// Kullanım: node tools/acceptance/araclar.mjs <ekran-klasörü>. Dış ağ isteği yapılmadığı da denetlenir.
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { HATA_REHBERI } from "../../apps/desktop/src/cpplab/hataRehberi.ts";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
const t = await taklitAc({ gorunum: { screen: "lessons" }, w: 1280, h: 800 });
const ac = async (egitim, bolum, bekle) => { await t.git({ screen: "lessons", egitim, bolum }); await t.bekle(t.q(bekle)); };
const yaz = (i, v, sec = "input") => t.d(`(() => { const e = document.querySelectorAll(".pb-filtreler ${sec}")[${i}]; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event(${JSON.stringify(sec === "input" ? "input" : "change")}, { bubbles: true })); })()`);
const icerir = (s) => t.bekle(`${t.q(".pb-lesson-page")}.innerText.includes(${JSON.stringify(s)})`);
try {
	await ac("asm8086", "sayilar", ".pb-bitler button");
	await yaz(0, "-1"); await icerir("işaretsiz okununca 255");
	await t.tikla(t.q(".pb-bitler button")); await icerir("0111 1111b");
	await yaz(0, "300"); await icerir("8 bite sığmıyor");
	await yaz(0, "merhaba"); await icerir("tanınmadı");
	await ac("asm8086", "adresler", ".pb-sekil");
	await icerir("Fiziksel adres 10200h.");
	await yaz(0, "0FFFFh"); await yaz(1, "0FFFFh"); await icerir("20 bite sığmıyor");
	await yaz(1, "x"); await icerir("Üç kutuya da");
	await ac("cpp", "algoritmalar", ".pb-sayim-cubuk");
	await yaz(1, "sirali", "select"); await icerir("ilk geçişte anlar");
	assert.equal(await t.d(`${t.q(".pb-sayim tbody tr td")}.innerText`), "31");
	await ac("cpp", "sekiller", ".pb-sekil");
	await yaz(0, "piramit", "select");
	await t.tikla(t.metin("Döngüyü adım adım çalıştır")); await icerir("1. karakteri yazıldı (boşluk)");
	for (let i = 0; i < 4; i++) await t.tikla(t.metin("İleri"));
	await icerir("5. karakteri yazıldı (*)");
	await t.cek(join(ekran, "araclar-sekil-adim.png"));
	await t.tikla(t.metin("Tamamını göster")); await icerir("*********");
	// Kendi hedefim: konur, sayfa yenilenince sürer, kaldırılır.
	await ac("cpp", "ilerleme", ".pb-hedef");
	await t.d(`${t.q(".pb-hedef")}.open = true`);
	await t.cek(join(ekran, "araclar-hedef.png"));
	await t.tikla(t.metin("Hedefi koy")); await icerir("3 ders hedefinden 0 tamam.");
	await ac("cpp", "ilerleme", ".pb-hedef progress"); await icerir("3 ders hedefinden 0 tamam.");
	await t.tikla(t.metin("Hedefi kaldır")); await t.bekle(t.metin("Hedefi koy"));
	// Ders içi arama: Türkçe harf farkı, renkli koddaki parça, kapalı bölüm, ESC ve odak dönüşü.
	await t.git({ screen: "lessons", lesson: "cpp.c02-degiskenler" });
	await t.tikla(t.metin("Bu derste ara"));
	const kutu = t.q(".pb-ders-ici input");
	const araYaz = (v) => t.d(`(() => { const e = ${kutu}; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
	const secili = `[...(CSS.highlights.get("ders-arama-secili") ?? [])].map(String)[0]`;
	await araYaz("degisken"); await t.bekle(`/^değişken$/i.test(${secili})`);
	await t.tikla(t.metin("Sonraki")); await t.bekle(`${t.q(".pb-ders-ici [role=status]")}.innerText.startsWith("2 / ")`);
	await araYaz("int x = 5;"); await t.bekle(`${secili} === "int x = 5;"`);
	assert.equal(await t.d(`[...CSS.highlights.get("ders-arama-secili")][0].startContainer.parentElement.checkVisibility()`), true, "kapalı bölüm açıldı");
	await t.cek(join(ekran, "araclar-ders-arama.png"));
	await araYaz("zzzz"); await t.bekle(`${t.q(".pb-ders-ici")}.innerText.includes("bulunamadı")`);
	await t.d(`${kutu}.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
	await t.bekle(`document.activeElement?.innerText.trim() === "Bu derste ara" && !CSS.highlights.has("ders-arama")`);
	// Sık karşılaşılan hatalar: sıralı görünür, maddeyi açar, silinir.
	const [ilkHata, ikinciHata] = HATA_REHBERI;
	await t.d(`localStorage.setItem("hata-sayac-p1/cpp", ${JSON.stringify(JSON.stringify({ [ilkHata.id]: 1, [ikinciHata.id]: 4 }))})`);
	await ac("cpp", "hatalar", "#pb-sik-hata");
	assert.equal(await t.d(`${t.q("#pb-sik-hata ~ ol li")}.innerText.trim()`), `${ikinciHata.ad} · 4 derlemede`);
	await t.cek(join(ekran, "araclar-sik-hata.png"));
	await t.tikla(t.metin("Bu listeyi sil")); await t.bekle(`!${t.q("#pb-sik-hata")} || null`);
	assert.equal(await t.d(`localStorage.getItem("hata-sayac-p1/cpp")`), null);
	const dis = await t.d(`performance.getEntriesByType("resource").map((x) => x.name).filter((x) => !x.startsWith(location.origin) && !/^(?:data|blob):/.test(x))`);
	assert.deepEqual(dis, [], "dış ağ isteği yok");
	assert.deepEqual(t.hatalar, []);
	console.log("GEÇTİ  dört yardımcı araç: geçerli ve geçersiz değer, bit düğmesi, adımlama; dış ağ isteği yok");
} finally { await t.kapat(); }
