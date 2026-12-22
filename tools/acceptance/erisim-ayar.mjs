// 0.8.14 Ayarlar > Erişilebilirlik sınaması (taklit arka uç): karşıtlık uygulanır, saklanır, sıfırlanır.
// Gerçek yazı büyütme WebView2 yakınlaştırmasıdır; erisim-masaustu.mjs gerçek uygulamada sınar.
// Kullanım: node tools/acceptance/erisim-ayar.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const t = await taklitAc({ gorunum: { screen: "start" }, w: 1280, h: 800 });
const karsitlik = () => t.d("document.documentElement.dataset.karsitlik");
const ayarAc = async () => {
	await t.tikla(t.q("[aria-label^='Ayarlar']"));
	await t.tikla(t.q("#pb-set-tab-access"));
};
try {
	await t.bekle(`document.querySelector("h1")`);
	assert.equal(await karsitlik(), "normal");
	await ayarAc();
	await t.tikla(t.q("input[type=radio][value=yuksek]"));
	assert.equal(await karsitlik(), "yuksek");
	await t.cek(join(ekran, "erisim-ayar.png"));
	await t.bekle(`document.querySelector(".pb-save-state")?.dataset.state === "saved"`);
	await t.git({ screen: "cpplab", editor: "codemirror" });
	await t.bekle(`document.querySelector(".cpp-ekran")`);
	assert.equal(await karsitlik(), "yuksek", "seçim başka ekranda da geçerli");
	await t.git({ screen: "start" });
	await ayarAc();
	await t.tikla(t.metin("Bu bölümü varsayılana döndür"));
	assert.equal(await karsitlik(), "normal");
	assert.deepEqual(t.hatalar, []);
	console.log("GEÇTİ  erişilebilirlik ayarı uygulanır, saklanır ve varsayılana döner");
} finally {
	await t.kapat();
}
