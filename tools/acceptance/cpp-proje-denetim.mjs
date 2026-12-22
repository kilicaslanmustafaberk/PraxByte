// 0.7.7C arayüz sınaması (taklit arka uç): C++ projesi denetim bölümü. Üründeki kapalı hâl ve
// yalnız taklitte açılan değerlendirme akışı. Kullanım: node tools/acceptance/cpp-proje-denetim.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { CPP_DEGERLENDIRME } from "../../apps/desktop/src/projects/cpp/senaryolar.ts";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
const ID = "cpp.proje.market-fisi";
const T = CPP_DEGERLENDIRME[ID];
const gorunum = { screen: "project", projectId: ID, editor: "codemirror" };
const senaryo = Object.fromEntries(
	T.senaryolar.map((s) => [s.girdi, { stdout: s.cikti ?? "hata\n", cikis: s.cikis }]),
);
const gecti = (m) => console.log(`GEÇTİ  ${m}`);
const kaydir = (t) =>
	t.d(`document.querySelector(".pb-cpp-denetim").scrollIntoView()`);

async function kapali() {
	const t = await taklitAc({ gorunum });
	try {
		await t.bekle(t.q(".pb-cpp-denetim"));
		await sleep(300);
		assert.ok(!(await t.d(`!!${t.metin("Tümünü değerlendir")}`)));
		assert.match(await t.d(`${t.q(".pb-cpp-denetim")}.innerText`), /sonuç üretmez/);
		gecti("kapalı hâl: değerlendirme düğmesi yok, durum açıkça yazıyor");
		// Üründe de çalışan akış: iskelet yeni dosyaya yazılır ve laboratuvarda açılır.
		for (const ad of ["market-fisi", "market-fisi-2"]) {
			await t.tikla(t.metin("İskeletle yeni dosya aç"));
			await t.bekle(`document.querySelector(".cm-content")?.innerText.includes("fiyatOku")`);
			assert.match(await t.d(`__taklit.d.taslaklar["cpp-${ad}"].code`), /using Kurus/);
			await t.git(gorunum);
			await t.bekle(t.metin(`${ad}.cpp dosyasını düzenle`));
		}
		gecti("iskelet her seferinde yeni dosyaya aktarılır, var olan dosya ezilmez");
		await t.d(`${t.q(".pb-cpp-denetim details")}.open = true`);
		await t.tikla(t.metin("İpucu göster"));
		assert.equal(await t.d(`document.querySelectorAll(".pb-cpp-ipucu").length`), 1);
		await t.tikla(t.metin("Bir ipucu daha"));
		assert.equal(await t.d(`document.querySelectorAll(".pb-cpp-ipucu").length`), 2);
		gecti("ipuçları tek tek açılır");
		for (const i of [0, 1, 3])
			await t.d(`document.querySelectorAll(".pb-cpp-denetim-liste input")[${i}].click()`);
		await t.bekle(`[...document.querySelectorAll(".pb-cpp-denetim-liste input")].filter(x => x.checked).length === 3`);
		await kaydir(t);
		await t.cek(join(ekran, "proje-denetim-kapali.png"));
		await t.git(gorunum);
		await t.bekle(`[...document.querySelectorAll(".pb-cpp-denetim-liste input")].filter(x => x.checked).length === 3`);
		assert.equal(await t.d(`__taklit.d.projeler["${ID}"].summary.status`), "devam");
		gecti("hızlı işaretler kaybolmadan profile yazılır, proje tamamlandı sayılmaz");
		assert.deepEqual(t.hatalar, []);
	} finally {
		await t.kapat();
	}
}

async function acik() {
	const t = await taklitAc({
		gorunum, izin: true, senaryo, paketHatasi: { tur: "paketYok", mesaj: "LLVM yok" },
		dosyalar: { "doğru-fiş": "// doğru\nint main() {}\n", "yanlış-fiş": "// yanlış\nint main() {}\n", bozuk: "int main() { yok; }\n", döngü: "int main() { for (;;) {} }\n" },
	});
	const sonuc = () => t.d(`${t.q(".pb-cpp-denetim output")}.innerText`);
	const kos = async (dosya, dugme = "Tümünü değerlendir") => {
		await t.deger(".pb-cpp-denetim select", `cpp-${dosya}`);
		await t.tikla(t.metin(dugme));
		await t.bekle(`!${t.metin("Durdur")}`, 400);
	};
	try {
		await t.bekle(t.q(".pb-cpp-denetim select option"));
		await t.d("__taklit.acilisMs = 900");
		await t.deger(".pb-cpp-denetim select", "cpp-doğru-fiş");
		await t.tikla(t.metin("Tümünü değerlendir"));
		await t.tikla(t.metin("Durdur"));
		await t.bekle(`!${t.metin("Durdur")}`, 400);
		assert.equal(await t.d("__taklit.derlenen.length"), 0);
		assert.match(await sonuc(), /durduruldu/);
		gecti("oturum açılırken durdurulan değerlendirme derlemeye başlamaz");
		await kos("yanlış-fiş");
		assert.match(await sonuc(), /beklenen sonucu vermedi/);
		assert.match(await t.d(`${t.q(".pb-cpp-sonuc")}.innerText`), /İndirim: 50\.00 TL[\s\S]*İndirim: 40\.00 TL/);
		assert.match(await t.d(`${t.q(".pb-cpp-ozet")}.innerText`), /\d+\/15 durum geçti/);
		await t.d(`document.querySelector('.pb-cpp-sonuc li[data-gecti="false"] details').open = true`);
		assert.ok(await t.d(`document.querySelectorAll('.pb-cpp-karsilastir [data-farkli="true"]').length >= 2`));
		await kaydir(t);
		await t.cek(join(ekran, "proje-denetim-yanlis.png"));
		gecti("yanlış program: beklenen ve yazılan satır yan yana");
		await t.deger(".pb-cpp-denetim select", "cpp-bozuk");
		assert.ok(!(await t.d(`!!${t.q(".pb-cpp-sonuc")}`)));
		assert.doesNotMatch(await sonuc(), /Son değerlendirme/);
		assert.doesNotMatch(await t.d(`${t.q(".pb-cpp-denetim-liste")}.innerText`), /Denenen durumlarda/);
		gecti("dosya değişince önceki dosyanın sonucu silinir");
		await kos("bozuk");
		assert.match(await t.d(`${t.q(".pb-cpp-ozet")}.innerText`), /Derlenmedi/);
		assert.match(await t.d(`${t.q(".pb-cpp-sorunlar")}.innerText`), /Hata · \d+\. satır/);
		assert.match(await sonuc(), /derlenmedi/);
		gecti("derleme hatası açıklanır");
		await kos("doğru-fiş");
		assert.match(await sonuc(), /kanıtlamaz/);
		const p = `__taklit.d.projeler["${ID}"]`;
		await t.bekle(`JSON.parse(${p}.lastEval ?? "{}").durum === "passed"`);
		assert.equal(await t.d(`${p}.summary.status`), "devam");
		assert.match(await t.d(`${p}.code`), /doğru/);
		gecti("doğru program kaydedilir; insan ölçütü işaretlenmeden tamamlanmaz");
		await kaydir(t);
		await t.cek(join(ekran, "proje-denetim-dogru.png"));
		await t.d(`document.querySelectorAll(".pb-cpp-denetim-liste input")[3].click()`);
		await t.bekle(`${p}.summary.status === "tamam"`);
		gecti("kalan ölçüt işaretlenince proje tamamlanır");
		await t.deger(".pb-cpp-denetim select", "cpp-döngü");
		await t.tikla(t.metin("Tümünü değerlendir"));
		await sleep(300);
		await t.tikla(t.metin("Durdur"));
		await t.bekle(`!${t.metin("Durdur")}`);
		assert.match(await sonuc(), /durduruldu/);
		await kos("doğru-fiş", "Açık durumları dene");
		assert.match(await sonuc(), /hepsi doğru/);
		gecti("durdurma ve ardından yeniden değerlendirme");
		assert.deepEqual(t.hatalar, []);
		assert.deepEqual(await t.d("__taklit.bilinmeyen ?? []"), []);
	} finally {
		await t.kapat();
	}
}
const r = await Promise.allSettled([kapali(), acik()]);
for (const x of r) if (x.status === "rejected") console.log("KALDI ", x.reason);
process.exit(r.every((x) => x.status === "fulfilled") ? 0 : 1);
