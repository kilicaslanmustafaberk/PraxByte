// Yapay zekâ öğretmeni, sahte modelle (0132, Y05; taklit arka uç, görünmez Edge). Gerçek model ve model dosyası kullanılmaz.
// Durdurma, ardından gelen soru, hızlı sorma, boş yanıt, bağlantı hatası, konuşma temizleme ve modelin kapanması denenir.
// Kullanım: node tools/acceptance/ogretmen-model.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const t = await taklitAc({ gorunum: { screen: "lessons", lesson: "cpp.c05-for-dongusu" }, w: 1600, h: 950 });
const yanitlar = `[...document.querySelectorAll(".pb-og-yanit:not([aria-busy])")]`;
const son = `(${yanitlar}.at(-1)?.innerText ?? "")`;
const yz = (s) => t.d(`(Object.assign(window.__taklit.yz ??= { plan: [], durum: "hazir" }, ${JSON.stringify(s)}), true)`);
const istekler = () => t.d(`window.__taklit.yz.istekler?.length ?? 0`);
const gonder = async (metin) => {
	await t.deger(".pb-og-sor textarea", metin);
	await t.tikla(t.q(".pb-og-sor button[type=submit], .pb-og-sor button"));
};
const sor = async (metin) => {
	const n = await t.d(`${yanitlar}.length`);
	await gonder(metin);
	await t.bekle(`${yanitlar}.length > ${n}`);
	return t.d(son);
};
/** Yazılmakta olan yanıtı durdurur. */
const durdur = async () => {
	await t.bekle(`/Uzun anlatım/.test(document.querySelector(".pb-og-yanit[aria-busy]")?.innerText ?? "")`);
	await t.tikla(t.metin("Durdur"));
};
const gecti = (s) => console.log(`GEÇTİ  ${s}`);
try {
	await t.bekle(t.q(".pb-lesson-page"));
	await yz({});
	await t.tikla(t.metin("Yardımcı"));
	await t.bekle(`/Sahte model açık/.test(document.querySelector("#pb-ogretmen")?.innerText ?? "")`);

	// Durdur → hemen yeni soru, art arda; motor önceki isteği 200 ms sonra bırakır.
	for (let i = 0; i < 4; i++) {
		await yz({ plan: [{ sonsuz: true }, `KAYNAK: 1\nDizi yanıtı ${i}.`] });
		await gonder("for döngüsünü uzun anlat");
		await durdur();
		await t.bekle(`/Yanıt burada durdu/.test(${son})`);
		const y = await sor("dizi nedir?");
		assert.match(y, new RegExp(`Sahte model[^]*Dizi yanıtı ${i}`));
		assert.doesNotMatch(y, /yapay zekâ yazmadı/);
	}
	gecti("durdurmadan sonraki soru dört kez de modele gitti");
	await t.cek(join(ekran, "durdurma-sonrasi.png"));

	await yz({ plan: ["KAYNAK: 1. Dizi, 5 öğe tutabilir."] });
	assert.match(await sor("dizi nedir?"), /Sahte model[^]*Dizi, 5 öğe tutabilir/);
	gecti("kaynak satırında başlayan yanıt gösterildi");

	let n = await istekler();
	await yz({ plan: ["KAYNAK: 1\n", "KAYNAK: 1\nİkinci deneme."] });
	assert.match(await sor("dizi nedir?"), /Sahte model[^]*İkinci deneme/);
	assert.equal(await istekler(), n + 2);
	gecti("boş yanıt bir kez yeniden soruldu");

	await yz({ plan: [{ hata: "baglanti" }, { hata: "baglanti" }] });
	const h = await sor("dizi nedir?");
	assert.match(h, /Bu yanıtı yapay zekâ yazmadı; hazır ders içeriğinden geldi\. Neden: Modelle bağlantı kesildi/);
	assert.doesNotMatch(h, /Sahte model/);
	await t.cek(join(ekran, "neden.png"));
	gecti("model yanıt vermeyince hazır içerik olduğu ve nedeni yazıldı");

	// Hızlı çift gönderme tek soru sayılır.
	n = await istekler();
	await yz({ plan: ["KAYNAK: 1\nTek yanıt."] });
	await t.deger(".pb-og-sor textarea", "dizi nedir?");
	await t.d(`(() => { const b = document.querySelector(".pb-og-sor button[type=submit]") ?? document.querySelector(".pb-og-sor button"); b.click(); b.click(); })()`);
	await t.bekle(`/Tek yanıt/.test(${son})`);
	assert.equal(await istekler(), n + 1);
	gecti("hızlı çift basış tek istek gönderdi");

	// Konuşma temizlenince süren yanıt yeni konuşmaya yazılmaz; sıradaki soru modele gider.
	await yz({ plan: [{ sonsuz: true }, "KAYNAK: 1\nTemiz yanıt."] });
	await gonder("for döngüsünü uzun anlat");
	await t.bekle(`/Uzun anlatım/.test(document.querySelector(".pb-og-yanit[aria-busy]")?.innerText ?? "")`);
	await t.d(`[...document.querySelectorAll(".pb-og-gecmis button")].at(-1).click()`);
	await sleep(400);
	assert.equal(await t.d(`${yanitlar}.length`), 0, "durdurulan yanıt temizlenen konuşmaya geldi");
	assert.match(await sor("dizi nedir?"), /Temiz yanıt/);
	gecti("temizlenen konuşmaya eski yanıt karışmadı");

	// Durum denetimi yavaşken de model seçilir; model kapanınca çalışıyor gibi görünmez.
	await yz({ durumGecikme: 2200, plan: ["KAYNAK: 1\nYavaş durum."] });
	assert.match(await sor("dizi nedir?"), /Yavaş durum/);
	await yz({ durumGecikme: 0, durum: "kapali", plan: [] });
	assert.match(await sor("dizi nedir?"), /yapay zekâ yazmadı[^]*Neden: Model kapalı/);
	await t.bekle(`/Yapay zekâ kapalı/.test(document.querySelector("#pb-ogretmen").innerText)`);
	assert.doesNotMatch(await sor("dizi nedir?"), /Sahte model|Neden:/);
	gecti("yavaş durum denetimi beklendi; kapanan model açık gibi gösterilmedi");
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	await t.cek(join(ekran, "hata.png")).catch(() => {});
	console.log(await t.d(`document.querySelector("#pb-ogretmen")?.innerText.slice(-900)`).catch(() => ""));
	throw e;
} finally { await t.kapat(); }
