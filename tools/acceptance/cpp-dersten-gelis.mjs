// 0.7.12 regresyon sınaması (taklit arka uç): projeden açılan örnek, laboratuvar çizilirken profil
// bilgisi güncellense de kaybolmaz ve bir sonraki açılışa taşınmaz.
// Kullanım: node tools/acceptance/cpp-dersten-gelis.mjs
import assert from "node:assert/strict";
import { taklitAc } from "./cpp-taklit.mjs";

const lab = { screen: "cpplab", editor: "codemirror" };
const t = await taklitAc({ gorunum: { screen: "start" } });
try {
	// Güncellemeler sık gönderilir; React yarım kalan çizimi atıp baştan başlatmak zorunda kalır.
	await t.gonder("Page.addScriptToEvaluateOnNewDocument", {
		source: `if (location.protocol === "http:") {
			window.__okuma = 0;
			const g = Storage.prototype.getItem;
			Storage.prototype.getItem = function (k) { if (k === "praxbyte.cpp-dersten") window.__okuma++; return g.call(this, k); };
			import("/src/profile/store.ts").then((m) => { let n = 0; const z = setInterval(() => { m.refreshProfileMeta(); if (++n > 300) clearInterval(z); }, 2); });
		}`,
	});
	let yinelenen = 0;
	for (let i = 0; i < 6; i++) {
		await t.d(`sessionStorage.setItem("praxbyte.cpp-dersten", JSON.stringify({ ders: "cpp.proje.market-fisi", ornek: "proje-market-fisi", kaydirma: 0 }))`);
		await t.git(lab);
		await t.bekle(t.q(".cpp-ekran"));
		await t.bekle(t.q(".cpp-dersten"));
		assert.match(await t.d(`${t.q(".cpp-dersten")}.innerText`), /Projeden açıldı/);
		if ((await t.d("window.__okuma")) > 1) yinelenen++;
	}
	// Yarış hiç oluşmadıysa sınama bir şey kanıtlamaz.
	assert.ok(yinelenen > 0, "çizim hiç yeniden başlamadı");
	console.log("GEÇTİ  projeden açılan örnek, çizim yeniden başlasa da kaybolmaz");
	await t.git(lab);
	await t.bekle(t.q(".cpp-ekran"));
	await t.bekle(t.q("[data-islem=calistir]"));
	assert.equal(await t.d(`!!${t.q(".cpp-dersten")}`), false);
	console.log("GEÇTİ  sonraki açılış eski projeden gelmiş sayılmaz");
	assert.deepEqual(t.hatalar, []);
} finally {
	await t.kapat();
}
