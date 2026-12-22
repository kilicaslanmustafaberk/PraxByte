// 0.7.12 arayüz sınaması (taklit arka uç): uzun dosya adı, uzun derleyici hatası ve çok satırlı çıktı;
// izin verilen en küçük pencereden (640×480) büyük ekrana kadar sayfa taşmaz, konsol içinde kayar.
// Kullanım: node tools/acceptance/cpp-uzun-icerik.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

/** 0.8.13: bu sınama önceden hazırlanan girdiyi kullanır; konsolun varsayılanı çalışırken yazmaktır. */
const ONCEDEN = `document.querySelector("input[value=onceden]:not(:disabled)")?.click()`;
const ekran = resolve(process.argv[2]);
const UZUN_AD = "veri_yapilari_odevi_ogrenci_not_ortalamasi_hesaplama_son_hali_2";
const HATA = `no matching function for call to 'std::vector<std::pair<std::basic_string<char, std::char_traits<char>, std::allocator<char>>, std::map<int, std::vector<double>>>>::push_back(${"std::tuple<int, double>, ".repeat(8)}int)'`;
const CIKTI = Array.from({ length: 400 }, (_, i) => `${i + 1}. satır: Çağrı, Işıl, Öykü, Şule ve Ümit ${i === 199 ? "uzun ".repeat(120) : ""}`).join("\n");
const BOYUTLAR = [[1920, 1080, 1], [2560, 1600, 1.5], [1280, 800, 1], [900, 640, 1], [640, 480, 1]];
const t = await taklitAc({
	izin: true, gorunum: { screen: "cpplab", editor: "codemirror" },
	dosyalar: { [UZUN_AD]: "#include <iostream>\nint main() { return yok; }\n", temiz: "int main() {}\n" },
});
let kod = 0;
try {
	const dosya = (ad) => `[...document.querySelectorAll(".cpp-dosya")].find((x) => x.innerText.includes(${JSON.stringify(ad)}))`;
	const kucultulmus = async (ad, ek) => {
		for (const [w, h, o] of BOYUTLAR) {
			await t.boyut(Math.round(w / o), Math.round(h / o), o);
			await sleep(250);
			const s = await t.d(`(() => { const e = document.documentElement; return {
				yatay: e.scrollWidth - innerWidth, dikey: e.scrollHeight - innerHeight,
				tasan: [...document.querySelectorAll(".cpp-ekran button, .cpp-ekran input, .pb-status *")].filter((x) => { const k = x.getBoundingClientRect(); return k.width && x.checkVisibility() && (k.right > innerWidth + 1 || k.left < -1); }).map((x) => x.innerText || x.id).slice(0, 5) }; })()`);
			await t.cek(join(ekran, `uzun-${ad}-${w}x${h}-${o * 100}.png`));
			assert.ok(s.yatay <= 0 && s.dikey <= 0, `${ad} ${w}x${h}: sayfa taşıyor ${JSON.stringify(s)}`);
			assert.deepEqual(s.tasan, [], `${ad} ${w}x${h}: ekran dışında denetim`);
			if (ek) await ek(`${ad} ${w}x${h}`);
		}
		await t.boyut(1920, 1080);
	};
	await t.bekle(dosya(UZUN_AD));
	await t.tikla(dosya(UZUN_AD));
	await t.d(`__taklit.uzunHata = ${JSON.stringify(HATA)}`);
	await t.bekle(t.q("[data-islem=derle][aria-disabled=false]"));
	await t.tus("F7");
	await t.bekle(t.q(".cpp-sorun"));
	await kucultulmus("hata", async (yer) => {
		assert.ok(await t.d(`${t.q(".cpp-sorun")}.innerText.includes("push_back")`), `${yer}: ham ileti okunmuyor`);
	});
	console.log("GEÇTİ  uzun dosya adı ve uzun derleyici hatası 5 pencere boyutunda taşmaz");
	await t.tikla(dosya("temiz"));
	await t.d(`__taklit.uzunCikti = ${JSON.stringify(CIKTI)}`);
	await t.bekle(t.q("[data-islem=calistir][aria-disabled=false]"));
	await t.d(ONCEDEN);
	await t.tus("F5");
	await t.bekle(`${t.q(".cpp-stdout")}?.innerText.includes("400. satır")`);
	await kucultulmus("cikti", async (yer) => {
		const s = await t.d(`(() => { let e = ${t.q(".cpp-stdout")}; e.scrollIntoView({ block: "end" });
			while (e && !(e.scrollHeight > e.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement;
			return e && { sayfa: e === document.documentElement, boy: e.clientHeight }; })()`);
		assert.ok(s && !s.sayfa, `${yer}: çıktı kendi içinde kaymıyor`);
		assert.ok(s.boy >= 60, `${yer}: konsol çok kısa (${s.boy} px)`);
	});
	assert.ok(await t.d(`${t.q(".cpp-stdout")}.innerText.includes("Çağrı, Işıl, Öykü, Şule ve Ümit")`));
	console.log("GEÇTİ  400 satırlık Türkçe çıktı konsol içinde kayar");
	assert.deepEqual(t.hatalar, []);
} catch (e) {
	kod = 1;
	console.log("KALDI ", e.stack);
} finally {
	await t.kapat();
}
process.exit(kod);
