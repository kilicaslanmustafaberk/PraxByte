// 0.9.4 uygulamalı çalışmaların kalıcı kaydı (taklit arka uç): taslak, ipucu, biten adım ve öz değerlendirme
// sayfa yenilenince durur, profiller karışmaz, sıfırlama onay ister. Her çalışma dar pencerede taşmadan açılır.
// Kullanım: node tools/acceptance/uygulama-kayit.mjs <ekran>
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
const merkez = (egitim) => ({ screen: "lessons", egitim, sekme: "uygulamalar" });
/** Kartların ekrandaki sırası öğretim sırasına bağlıdır; sınanan iki çalışma kimliğiyle seçilir. */
const SINANAN = {
	cpp: ["cpp.uygulama.harf-notu", "cpp.uygulama.ogrenci-siralama"],
	asm8086: ["asm8086.uygulama.tek-cift", "asm8086.uygulama.toplam"],
	tsql: ["tsql.uygulama.kutuphane", "tsql.uygulama.restoran"],
	javascript: ["javascript.uygulama.not-ortalamasi", "javascript.uygulama.sepet"],
};
const kart = (id) => `document.querySelector('[data-uygulama="${id}"]')`;
const ac = async (t, e, n) => {
	await t.git(merkez(e));
	await t.bekle(`${t.q(".pb-uyg")} || ${t.q("[data-uygulama]")}`);
	if (await t.d(`!!${t.q(".pb-uyg")}`)) await t.tikla(t.q(".pb-uyg > button"));
	await t.tikla(`${kart(SINANAN[e][n])}.querySelector("button")`);
	await t.bekle(t.q(".pb-uyg"));
};
const taslak = (t) => t.d(`${t.q(".pb-uyg-alan")}.value`);

async function kayit(e) {
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768 });
	try {
		await ac(t, e, 0);
		const ilk = await taslak(t);
		await t.deger(".pb-uyg-alan", "benim kodum\nikinci satır");
		await t.tikla(t.q(".pb-uyg-ipucu button"));
		await t.tikla(t.q(".pb-uyg-bitti input"));
		await t.tikla(t.q(".pb-uyg-oz input"));
		const denetle = async (ad) => {
			assert.equal(await taslak(t), "benim kodum\nikinci satır", ad);
			assert.equal(await t.d(`document.querySelectorAll(".pb-uyg-ipucu p").length`), 1, ad);
			assert.equal(await t.d(`${t.q(".pb-uyg-bitti input")}.checked && ${t.q(".pb-uyg-oz input")}.checked`), true, ad);
		};
		await denetle("yazınca");
		if (e === "cpp") {
			// Derslerde işlenmeyen araçlar kapalı bölümde durur, açılınca örneği ve çıktısı görünür.
			await t.d(`${t.q("details:has(.pb-uyg-arac)")}.open = true; 1`);
			await t.bekle(t.q(".pb-uyg-arac dd pre, .pb-uyg-arac dd code"));
			await t.d(`${t.q(".pb-uyg-arac")}.scrollIntoView({ block: "center" }); 1`);
			await t.cek(join(ekran, "uygulama-arac.png"));
		}
		await ac(t, e, 1);
		assert.notEqual(await taslak(t), "benim kodum\nikinci satır", "başka çalışmaya karışmaz");
		await ac(t, e, 0);
		await denetle("sayfa yenilenince");
		await t.cek(join(ekran, `kayit-${e}.png`));
		await t.tikla(t.q(".pb-uyg > button"));
		assert.match(await t.d(`${kart(SINANAN[e][0])}.innerText`), /1\/3 adım bitti[^]*Kaldığın yerden devam et/);
		await t.cek(join(ekran, `liste-${e}.png`));
		// Süzgeç: yarım kalan tek çalışma ayrılır, boş liste açıklanır, geri dönünce seçim korunur.
		const suz = (n) => t.tikla(`document.querySelectorAll(".pb-suzgec button")[${n}]`);
		const sayi = () => t.d(`document.querySelectorAll("[data-uygulama]").length`);
		const hepsi = await sayi();
		await suz(1);
		const yeni = await sayi();
		await suz(2);
		const devam = await sayi();
		assert.ok(devam >= 1);
		assert.equal(yeni + devam, hepsi);
		await t.cek(join(ekran, `suzgec-${e}.png`));
		await t.tikla(t.q("[data-uygulama] button"));
		await t.bekle(t.q(".pb-uyg"));
		await t.tikla(t.q(".pb-uyg > button"));
		assert.equal(await sayi(), devam);
		await suz(3);
		assert.match(await t.d(`${t.q(".pb-bos")}.innerText`), /Henüz tamamladığın çalışma yok/);
		await suz(0);
		assert.equal(await sayi(), hepsi);
		// Başka profil aynı çalışmayı boş görür; kaydın anahtarında profil kimliği vardır.
		const anahtar = await t.d(`Object.keys(localStorage).filter((k) => k.startsWith("uygulama-kayit-"))`);
		assert.equal(anahtar.length, 1);
		assert.match(anahtar[0], /^uygulama-kayit-p1\//);
		await t.d(`(() => { const k = ${JSON.stringify(anahtar[0])}; localStorage.setItem(k.replace("p1/", "p2/"), localStorage.getItem(k)); localStorage.removeItem(k); })()`);
		await ac(t, e, 0);
		assert.equal(await taslak(t), ilk, "başka profilin taslağı görünmez");
		// Sıfırlama: vazgeçilebilir, onaylanınca yalnız bu çalışma silinir.
		await t.deger(".pb-uyg-alan", "x");
		await t.tikla(t.metin("Bu çalışmayı baştan başlat"));
		await t.tikla(t.metin("Vazgeç"));
		assert.equal(await taslak(t), "x");
		await t.tikla(t.metin("Bu çalışmayı baştan başlat"));
		await t.tikla(t.metin("Sil ve baştan başlat"));
		assert.equal(await taslak(t), ilk);
		assert.equal(await t.d(`Object.keys(localStorage).filter((k) => k.startsWith("uygulama-kayit-p2/")).length`), 1);
		if (e === "javascript") {
			const kod = "console.log(7);";
			await t.deger(".pb-uyg-alan", kod);
			for (let i = 0; i < 2; i++) {
				await t.tikla(t.metin("Laboratuvarda dene"));
				await t.bekle(`document.querySelector(".cm-content")?.innerText.trim() === ${JSON.stringify(kod)}`);
				assert.equal(await t.d(`Object.entries(localStorage).filter(([k, v]) => k.startsWith("js-kayit-") && v.includes("console.log(7);")).length`), 1, "tek dosya");
				await ac(t, e, 0);
			}
		} else if (e !== "tsql") {
			// Taslak laboratuvarda yeni dosya olur; ikinci açış kopya üretmez. Çalıştırma kapalıyken bu açıkça yazar.
			const kod = e === "cpp" ? "int main() {}" : "mov ax, 7";
			await t.deger(".pb-uyg-alan", kod);
			if (e === "cpp") await t.bekle(`${t.q(".pb-uyg")}.innerText.includes("kendi C++ kodun çalıştırılamıyor")`);
			for (let i = 0; i < 2; i++) {
				await t.tikla(t.metin("Kodumu laboratuvarda aç"));
				await t.bekle(`document.querySelector(".cm-content")?.innerText.trim() === ${JSON.stringify(kod)}`);
				assert.equal(await t.d(`Object.values(__taklit.d.taslaklar).filter((x) => x.code === ${JSON.stringify(kod)}).length`), 1, "tek dosya");
				await t.cek(join(ekran, `uygulama-labda-${e}.png`));
				await ac(t, e, 0);
			}
		}
		// Depo doluyken yazılan kaybolmaz, öğrenciye söylenir.
		await t.d(`Storage.prototype.setItem = () => { throw new Error("dolu"); }`);
		await t.deger(".pb-uyg-alan", "sığmayan");
		await t.bekle(`${t.q(".pb-uyg [role=alert]")}?.innerText.includes("kaydedilemedi")`);
		assert.equal(await taslak(t), "sığmayan");
		assert.deepEqual(t.hatalar, []);
	} finally { await t.kapat(); }
}

async function tasma(e) {
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1024, h: 640 });
	try {
		await t.git(merkez(e));
		await t.bekle(t.q("[data-uygulama]"));
		const n = await t.d(`document.querySelectorAll("[data-uygulama]").length`);
		for (let i = 0; i < n; i++) {
			await t.tikla(`document.querySelectorAll("[data-uygulama] button")[${i}]`);
			await t.bekle(t.q(".pb-uyg"));
			await t.d(`document.querySelectorAll(".pb-uyg details").forEach((x) => { x.open = true; })`);
			const r = await t.d(`[document.querySelector(".pb-uyg h2").innerText, document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll(".pb-uyg *")].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && !x.closest(".pb-uyg-kod, .pb-sql-kaydir, .pb-uyg-alan, .pb-sql-sorgu")).length]`);
			assert.ok(r[1] <= 0 && r[2] === 0, `${r[0]} taşıyor: ${r[1]} ${r[2]}`);
			await t.tikla(t.q(".pb-uyg > button"));
		}
		assert.deepEqual(t.hatalar, []);
		return n;
	} finally { await t.kapat(); }
}

/** Dersin sonundaki öneri çalışmayı açar; geri düğmesi derse, listeye dönüş bütün çalışmalara götürür. */
async function dersten(e, ders, id) {
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768 });
	try {
		await t.git({ screen: "lessons", egitim: e, lesson: ders });
		await t.bekle(t.q(".pb-ders-calisma button"));
		const n = await t.d(`document.querySelectorAll(".pb-ders-calisma li").length`);
		assert.ok(n >= 1 && n <= 3, `${ders}: ${n}`);
		await t.d(`${t.q("#pb-ders-calismalari")}.scrollIntoView({ block: "center" }); 1`);
		await t.cek(join(ekran, `dersten-${e}.png`));
		const ad = await t.d(`${t.q(".pb-ders-calisma button")}.innerText`);
		await t.tikla(t.q(".pb-ders-calisma button"));
		await t.bekle(`${t.q(".pb-uyg h2")}?.innerText === ${JSON.stringify(ad)}`);
		await t.tikla(t.q('button[aria-label^="Geri"]'));
		await t.bekle(t.q(".pb-ders-calisma button"));
		await t.tikla(t.q(".pb-ders-calisma button"));
		await t.bekle(t.q(".pb-uyg"));
		await t.tikla(t.q(".pb-uyg > button"));
		await t.bekle(t.q(`[data-uygulama="${id}"]`));
		// Başka sekmeye gidip dönünce çalışma yeniden kendiliğinden açılmaz.
		await t.tikla(t.metin("Bütün dersler"));
		await t.tikla(t.metin("Uygulamalı çalışmalar"));
		await t.bekle(t.q(`[data-uygulama="${id}"]`));
		assert.deepEqual(t.hatalar, []);
	} finally { await t.kapat(); }
}

const E = ["cpp", "asm8086", "tsql", "javascript"];
await dersten("cpp", "cpp.c04-if-else", "cpp.uygulama.su-faturasi");
await dersten("asm8086", "asm8086.a09-loop", "asm8086.uygulama.tribun");
await dersten("tsql", "tsql.t05-having", "tsql.uygulama.spor-salonu");
await dersten("javascript", "javascript.j05-map-filter-reduce", "javascript.uygulama.not-ortalamasi");
const s = await Promise.all([...E.map(kayit), ...E.map(tasma)]);
console.log(`Uygulamalı çalışmalar: 4 eğitimde kalıcı kayıt, ${s.slice(4).join(" + ")} çalışma 1024×640'ta taşmadan açılır`);
