// 0.9.5 Ayarlar'daki C++ paket durumu (taklit arka uç): kapalı öğrenci kodu, eksik ve bozuk paket, yeniden denetleme.
// Kullanım: node tools/acceptance/cpp-paket.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const metin = `document.querySelector(".pb-cpp-paket")?.innerText ?? ""`;
async function dene(ad, secenek, ...beklenen) {
	const t = await taklitAc({ gorunum: { screen: "cpplab" }, w: 1366, h: 768, ...secenek });
	try {
		await t.tikla(t.metin("Ayarlar"));
		await t.tikla(`document.querySelector("#pb-set-tab-help")`);
		for (const b of beklenen) await t.bekle(`${b}.test(${metin})`);
		await t.tikla(t.metin("Paketleri yeniden denetle"));
		await t.bekle(`${beklenen[0]}.test(${metin})`);
		await t.d(`document.querySelector(".pb-cpp-paket").scrollIntoView()`);
		await t.cek(join(ekran, `cpp-paket-${ad}.png`));
		assert.deepEqual(t.hatalar, []);
		return ad;
	} finally { await t.kapat(); }
}
const l = await Promise.allSettled([
	dene("hazir", {}, /Kurulu ve doğrulandı: LLVM-MinGW/, /Bu derlemede kapalı/),
	dene("eksik", { paketHatasi: { tur: "paketYok", mesaj: "yok" } }, /paketi bulunamadı/, /yönetici onayı/),
	dene("bozuk", { izin: true, ogrenciHatasi: { tur: "wasiBozuk", mesaj: "özet" } }, /eksik ya da değiştirilmiş/, /elle değiştirme/),
]);
for (const x of l) console.log(x.status === "fulfilled" ? `GEÇTİ  ${x.value}` : `KALDI  ${x.reason?.stack}`);
assert.ok(l.every((x) => x.status === "fulfilled"));
