// 0.8.7–0.8.8 arayüz sınaması (taklit arka uç): yanlış sorular, pratik, ilerleme, sözlük ve arama.
// Kullanım: node tools/acceptance/ogrenme-arayuz.mjs <ekran-klasörü> [senaryo…]
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
const DERS = "cpp.c03-aritmetik";
const tasma = (t) => t.d(`(() => { const p = document.querySelector(".pb-lessons"); return p.scrollWidth - p.clientWidth; })()`);
const durum = (t) => t.d("window.__taklit.d.ogrenme");
const bolum = async (t, ad) => {
	await t.tikla(`[...document.querySelectorAll(".pb-egitim-bolumleri button")].find((b) => b.innerText === ${JSON.stringify(ad)})`);
	await t.bekle(`!document.body.innerText.includes("Bölüm yükleniyor")`);
};
const secim = (ad) => `[...document.querySelectorAll(".pb-secim")].find((l) => l.querySelector("span").innerText === ${JSON.stringify(ad)}).querySelector("select, input")`;
const sec = async (t, ad, v) => {
	await t.bekle(secim(ad));
	await t.d(`(() => { const e = ${secim(ad)}; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); })()`);
	await t.d("new Promise((r) => setTimeout(r, 80))");
};
const kartDugme = (kart, ad) => `[...(${kart})?.querySelectorAll("button") ?? []].find((b) => b.innerText.trim() === ${JSON.stringify(ad)})`;

/** Dersteki ikinci alıştırma (saniye → dakika) çıktı sorusudur; doğru yanıtı "2 dk 15 sn". */
async function yanlislar() {
	const t = await taklitAc({ gorunum: { screen: "lessons", lesson: DERS } });
	const kart = `document.querySelectorAll(".pb-ex")[1]`;
	const yaz = async (k, v) => {
		await t.d(`(() => { const e = (${k}).querySelector("textarea"); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
		await t.tikla(kartDugme(k, "Kontrol et"));
	};
	try {
		await t.bekle(`(${kart})?.querySelector("textarea")`);
		await yaz(kart, "2 dk 25 sn");
		await t.bekle(`window.__taklit.d.ogrenme.history.length === 1`);
		// Uygulama kapanıp açılmış gibi: sayfa yeniden yüklenir, kayıt profilden okunur.
		await t.git({ screen: "lessons", bolum: "yanlislar" });
		await t.bekle(`document.querySelector(".pb-yanlis")`);
		assert.match(await t.d(`document.querySelector(".pb-yanlis").innerText`), /Henüz düzeltilmedi[\s\S]*1 yanlış · 1 deneme/);
		await t.tikla(t.metin("Tekrar çöz"));
		await t.bekle(`document.querySelector(".pb-yanlis-kart textarea")`);
		const k = `document.querySelector(".pb-yanlis-kart .pb-ex")`;
		assert.match(await t.d(`document.querySelector(".pb-yanlis-kart").innerText`), /Son yanlışının nedeni: .+/);
		await t.cek(join(ekran, "yanlislar.png"));
		await yaz(k, "2 dk 15 sn");
		// Çözülen soru listeden düşer ama sonucu ekranda kalır.
		await t.bekle(`document.querySelector(".pb-yanlis-acik")`);
		await sec(t, "Göster", "duzeltilen");
		await t.bekle(`document.querySelector(".pb-yanlis")?.innerText.includes("Düzeltildi")`);
		const [h] = (await durum(t)).history;
		assert.deepEqual([h.wrongCount, h.attempts, h.firstOk, h.lastOk], [1, 2, false, true]);
		// Filtreler: başka dil seçilince boş, konu seçimi dile bağlı.
		assert.equal(await t.d(`${secim("Konu")}.disabled`), true);
		await sec(t, "Dil", "tsql");
		await t.bekle(`document.body.innerText.includes("Bu seçime uyan soru yok.")`);
		await sec(t, "Dil", "cpp");
		await sec(t, "Konu", "C03");
		await sec(t, "Zorluk", "Orta");
		await t.bekle(`document.querySelectorAll(".pb-yanlis").length === 1`);
		await t.tikla(t.metin("Derse git"));
		await t.bekle(`document.querySelector("#pb-lesson-title")`);
		await t.tikla(`document.querySelector('[aria-label^="Geri"]')`);
		await t.bekle(`document.querySelector(".pb-filtreler")`);
		assert.deepEqual(t.hatalar, []);
		assert.equal(await t.d("window.__taklit.bilinmeyen ?? null"), null);
		return "yanlışlar: kayıt kalıcı, aynı soru yeniden çözülüyor, düzeltme geçmişi silmiyor, filtreler çalışıyor";
	} finally { await t.kapat(); }
}

/** İçeriği değişen, kaldırılan ve kaydedilemeyen sorular. */
async function degisen() {
	const t = await taklitAc({ gorunum: { screen: "lessons" }, w: 700, h: 900 });
	try {
		const temel = { seed: 0, attempts: 1, wrongCount: 1, firstOk: false, lastOk: false, helped: false, reason: "eski", lastAt: "2026-12-01T10:00:00Z" };
		await t.d(`(() => { const d = window.__taklit.d; d.ogrenme = { progress: [], activity: [], history: [
			{ ...${JSON.stringify(temel)}, lessonId: "${DERS}", exerciseId: "orta-tahmin", generator: 1, digest: "deadbeef" },
			{ ...${JSON.stringify(temel)}, lessonId: "cpp.kaldirilan", exerciseId: "yok", generator: 1, digest: null } ] };
			sessionStorage.setItem("taklit", JSON.stringify(d)); })()`);
		const id = await t.d(`import("/src/lessons/dizin.ts").then((m) => m.dizinYukle()).then((d) => d.dersler["${DERS}"].sorular[1])`);
		await t.d(`(() => { const d = window.__taklit.d; Object.assign(d.ogrenme.history[0], { exerciseId: ${JSON.stringify(id.id)}, generator: ${id.surum} }); sessionStorage.setItem("taklit", JSON.stringify(d)); })()`);
		await t.git({ screen: "lessons", bolum: "yanlislar" });
		await t.bekle(`document.body.innerText.includes("1 eski kayıt")`);
		// Pratik de değişen içeriği eski yanlışmış gibi sormaz.
		await bolum(t, "Pratik");
		await sec(t, "Dil", "cpp");
		await sec(t, "Sorular", "yanlis");
		await t.tikla(t.metin("Pratiğe başla"));
		await t.bekle(`document.querySelector("[role=alert]")?.innerText.includes("uyan soru bulunamadı")`);
		await bolum(t, "Yanlışlarım");
		await t.tikla(t.metin("Tekrar çöz"));
		await t.bekle(`document.body.innerText.includes("Bu sorunun içeriği güncellendi")`);
		assert.ok((await tasma(t)) <= 0, "dar pencerede yana taşma olmamalı");
		await t.cek(join(ekran, "yanlislar-dar.png"));
		await t.d(`window.__taklit.denemeHatasi = "disk dolu"`);
		await t.d(`(() => { const e = document.querySelector(".pb-yanlis-kart textarea"); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, "x"); e.dispatchEvent(new Event("input", { bubbles: true })); })()`);
		await t.tikla(kartDugme(`document.querySelector(".pb-yanlis-kart")`, "Kontrol et"));
		await t.bekle(`document.querySelector("[role=alert]")?.innerText.includes("Yanıt kaydedilemedi")`);
		return "değişen içerik eski soru gibi gösterilmiyor; kayıt hatası bildiriliyor; 700 pikselde taşma yok";
	} finally { await t.kapat(); }
}

const isaret = (t, yazi) => t.tikla(`[...document.querySelectorAll(".pb-coklu label")].find((l) => l.innerText.trim() === ${JSON.stringify(yazi)}).querySelector("input")`);

async function pratik() {
	const t = await taklitAc({ gorunum: { screen: "lessons" } });
	try {
		await bolum(t, "Pratik");
		await sec(t, "Dil", "cpp");
		await sec(t, "Soru sayısı", "5");
		await isaret(t, "C03 · İşlemler");
		await isaret(t, "Seçmeli");
		await t.cek(join(ekran, "pratik-kurulum.png"));
		await t.tikla(t.metin("Pratiğe başla"));
		await t.bekle(`document.querySelector(".pb-ex fieldset")`);
		// İlk soru: her alt soruda ilk seçenek; sonuç doğru ya da yanlış olabilir.
		await t.d(`document.querySelectorAll(".pb-ex fieldset").forEach((f) => f.querySelector("input").click())`);
		await t.tikla(t.metin("Kontrol et"));
		await t.bekle(`window.__taklit.d.ogrenme?.history.length === 1`);
		const ilk = (await durum(t)).history[0];
		assert.equal(await t.d(`!!${t.metin("Soruyu değiştir")}`), false);
		await t.cek(join(ekran, "pratik-soru.png"));
		// Başka bölüme gidip dönünce oturum sürer.
		await bolum(t, "Yanlışlarım");
		await bolum(t, "Pratik");
		await t.bekle(`document.body.innerText.includes("Soru 1 / 5")`);
		await t.tikla(t.metin("Sonraki soru"));
		for (let n = 2; n <= 5; n++) {
			await t.bekle(`document.body.innerText.includes("Soru ${n} / 5") && document.querySelector(".pb-ex")`);
			if (n === 2) {
				await t.tikla(t.metin("Çözümü göster"));
				await t.tikla(t.metin("Boş bırak ve geç"));
			} else if (n < 5) await t.tikla(t.metin("Boş bırak ve geç"));
		}
		assert.equal(await t.d(`!!${t.metin("Boş bırak ve geç")}`), false, "son soruda geçiş yok");
		await t.tikla(t.metin("Pratiği bitir"));
		await t.bekle(`document.querySelector(".pb-sayilar")`);
		const kutu = await t.d(`Object.fromEntries([...document.querySelectorAll(".pb-sayilar div")].map((d) => [d.querySelector("dt").innerText, Number(d.querySelector("dd").innerText)]))`);
		assert.deepEqual(kutu, { Doğru: ilk.lastOk ? 1 : 0, Yanlış: ilk.lastOk ? 0 : 1, Boş: 4 });
		assert.ok((await tasma(t)) <= 0);
		await t.cek(join(ekran, "pratik-sonuc.png"));
		await t.tikla(t.metin("Yeni pratik"));
		// Yanlışlardan pratik: ilk soru yanlışsa aynı değerle gelir, değilse başlatılamaz.
		await sec(t, "Sorular", "yanlis");
		assert.equal(await t.d(`${t.metin("Pratiğe başla")}.disabled`), ilk.lastOk);
		assert.deepEqual(t.hatalar, []);
		return "pratik: kurulum, boş geçme, oturumun sürmesi, sonuç ve konu dökümü";
	} finally { await t.kapat(); }
}

/** 0.8.9D: uygulama kapanıp açılınca oturum sürer. Yeni açılış, oturum deposunun boşalmasıdır. */
async function yarim() {
	const t = await taklitAc({ gorunum: { screen: "lessons" } });
	const kayit = () => t.d(`structuredClone(window.__taklit.d.pratik ?? null)`);
	const kapatAc = async (degistir = "") => {
		await t.d(`(() => { const d = window.__taklit.d; ${degistir}; for (const k of ["praxbyte.pratik-acik", "praxbyte.pratik"]) sessionStorage.removeItem(k);
			for (const k of Object.keys(sessionStorage)) { try { const v = JSON.parse(sessionStorage.getItem(k)); if (v && "taslaklar" in v) sessionStorage.setItem(k, JSON.stringify(d)); } catch {} } })()`);
		await t.git({ screen: "lessons" });
		await bolum(t, "Pratik");
	};
	const kutular = () => t.d(`Object.fromEntries([...document.querySelectorAll(".pb-sayilar div")].map((d) => [d.querySelector("dt").innerText, Number(d.querySelector("dd").innerText)]))`);
	const yanitla = async () => {
		await t.d(`document.querySelectorAll(".pb-ex fieldset").forEach((f) => f.querySelector("input").click())`);
		await t.tikla(t.metin("Kontrol et"));
	};
	try {
		await bolum(t, "Pratik");
		await sec(t, "Dil", "cpp");
		await sec(t, "Soru sayısı", "5");
		await isaret(t, "C03 · İşlemler");
		await isaret(t, "Seçmeli");
		await t.tikla(t.metin("Pratiğe başla"));
		await t.bekle(`document.querySelector(".pb-ex fieldset")`);
		await t.tikla(t.metin("Boş bırak ve geç"));
		await t.bekle(`document.body.innerText.includes("Soru 2 / 5") && document.querySelector(".pb-ex fieldset")`);
		await yanitla();
		await t.bekle(`window.__taklit.d.pratik?.oturum.yanitlar[1]`);
		const once = await kayit();
		assert.equal(once.oturum.sorular.length, 2);
		assert.ok(once.oturum.sorular.every((s) => /^[0-9a-f]{8}$/.test(s.ozet)));
		assert.deepEqual(Object.keys(once.oturum.yanitlar[1]).sort(), ["duzeldi", "ilk"], "yalnız sonuç saklanır");

		await kapatAc();
		await t.bekle(`document.querySelector(".pb-yarim")`);
		const metin = await t.d(`document.querySelector(".pb-yarim").innerText`);
		assert.match(metin, /5 sorunun 2\. sorusu/);
		assert.match(metin, /1 boş/);
		await t.cek(join(ekran, "pratik-yarim.png"));
		// Yeni pratik formu eski oturumu silmez; geri dönülebilir.
		await t.tikla(t.metin("Yeni pratik başlat"));
		await t.bekle(t.metin("Pratiğe başla"));
		assert.deepEqual((await kayit()).oturum, once.oturum);
		await t.cek(join(ekran, "pratik-yeni-uyari.png"));
		await t.tikla(t.metin("Yarım kalan pratiğe dön"));
		await t.tikla(t.metin("Pratiğe devam et"));
		await t.bekle(`document.body.innerText.includes("Soru 2 / 5") && document.querySelector(".pb-ex fieldset")`);
		assert.ok(await t.d(`document.body.innerText.includes("Bu soruyu yanıtlamıştın")`));
		// Aynı soruyu yeniden yanıtlamak oturumda ikinci kez sayılmaz.
		await yanitla();
		await t.bekle(`window.__taklit.d.ogrenme.history[0].attempts === 2`);
		assert.deepEqual((await kayit()).oturum, once.oturum);
		await t.tikla(t.metin("Sonraki soru"));
		await t.bekle(`window.__taklit.d.pratik.oturum.sorular.length === 3`);

		// İçerik değişirse bekleyen soru eski hâliyle gösterilmez; sayı artmaz.
		await kapatAc(`d.pratik.oturum.sorular[2].ozet = "00000000"`);
		const eski = (await kayit()).oturum.sorular[2];
		assert.equal(eski.ozet, "00000000");
		await t.tikla(t.metin("Pratiğe devam et"));
		await t.bekle(`document.body.innerText.includes("Soru 3 / 5") && document.querySelector(".pb-ex")`);
		assert.ok(await t.d(`document.body.innerText.includes("Ders içeriği güncellendiği için")`));
		const yeni = (await kayit()).oturum;
		assert.equal(yeni.sorular.length, 3);
		assert.notEqual(yeni.sorular[2].ozet, "00000000");

		// Sonlandırma sonucu gösterir; sonraki açılışta yarım oturum kalmaz.
		await kapatAc();
		await t.tikla(t.metin("Yarım kalan pratiği sonlandır"));
		await t.bekle(`document.querySelector(".pb-sayilar")`);
		const k = await kutular();
		assert.equal(k.Boş, 2);
		assert.equal(k.Doğru + k.Yanlış, 1);
		await kapatAc();
		await t.bekle(t.metin("Pratiğe başla"));
		assert.equal(await t.d(`!!document.querySelector(".pb-yarim")`), false);

		// Serbest pratik de sürer.
		await sec(t, "Dil", "tsql");
		await sec(t, "Soru sayısı", "0");
		await t.tikla(t.metin("Pratiğe başla"));
		await t.bekle(`document.querySelector(".pb-ex")`);
		await kapatAc();
		await t.bekle(`document.querySelector(".pb-yarim")?.innerText.includes("serbest pratik, 1. soru")`);
		await t.boyut(700, 900);
		await bekletme(200);
		assert.ok((await tasma(t)) <= 0, "dar pencerede yana taşma olmamalı");
		assert.deepEqual(t.hatalar, []);
		return "yarım pratik: kapat-aç, tek sayım, içerik değişimi, yeni başlatma, sonlandırma ve serbest oturum";
	} finally { await t.kapat(); }
}

const alan = `document.querySelector(".pb-lessons")`;
const bekletme = (ms) => new Promise((r) => setTimeout(r, ms));

async function ilerleme() {
	const t = await taklitAc({ gorunum: { screen: "lessons", lesson: DERS } });
	const etkin = async () => (await durum(t)).activity.find((a) => a.lessonId === "cpp.c03-aritmetik");
	try {
		await t.bekle(`document.querySelectorAll(".pb-ex").length === 3`);
		await t.bekle(`window.__taklit.d.ogrenme?.activity.length === 1`);
		// Yalnız açmak: konum ve "incelendi" yok.
		await bekletme(500);
		assert.deepEqual([(await etkin()).section, (await etkin()).seen], [null, false]);
		// Sona atlamak incelenmiş saymaz.
		await t.d(`${alan}.scrollTop = ${alan}.scrollHeight`);
		await t.bekle(`window.__taklit.d.ogrenme.activity[0].section === "Uygulamalar"`);
		assert.equal((await etkin()).seen, false);
		// Ortadaki bölüme dön ve kapat-aç: bölüm hatırlanır.
		const bolumler = await t.d(`[...document.querySelectorAll("[data-bolum]")].map((e) => e.dataset.bolum)`);
		assert.ok(bolumler.length >= 3);
		await t.d(`document.querySelectorAll("[data-bolum]")[1].scrollIntoView({ block: "start" })`);
		await t.bekle(`window.__taklit.d.ogrenme.activity[0].section === ${JSON.stringify(bolumler[1])}`);
		await t.git({ screen: "start" });
		await t.bekle(`document.querySelector(".pb-hero .pb-button-primary")`);
		assert.match(await t.d(`document.querySelector(".pb-hero").innerText`), /Aritmetik işlemler/);
		await t.cek(join(ekran, "ana-sayfa-ozet.png"));
		await t.tikla(t.q(".pb-hero .pb-button-primary"));
		await t.bekle(`document.querySelector(".pb-kalinan")?.innerText.includes(${JSON.stringify(bolumler[1])})`);
		await bekletme(300);
		const ust = await t.d(`document.querySelectorAll("[data-bolum]")[1].getBoundingClientRect().top - ${alan}.getBoundingClientRect().top`);
		assert.ok(Math.abs(ust) < 40, `bölüm üstte açılmalı: ${ust}`);
		// Bölüm bölüm okununca "İçerik incelendi"; tamamlandı yalnız düğmeyle.
		const n = bolumler.length;
		for (let i = 0; i < n; i++) {
			await t.d(`document.querySelectorAll("[data-bolum]")[${i}].scrollIntoView({ block: "start" })`);
			await bekletme(400);
		}
		await t.bekle(`window.__taklit.d.ogrenme.activity.find((a) => a.lessonId === "${DERS}").seen`);
		// Ana sayfadan gelindiği için Geri ana sayfaya döner; eğitim merkezine raydan geçilir (0.8.12, 0.9.0).
		await t.tikla(`document.querySelector('.pb-rail [aria-label="Eğitimler"]')`);
		const kart = `document.querySelector('.pb-seviyeler .pb-ders-satiri[data-ders="${DERS}"]')`;
		await t.tikla(`document.querySelector("#pb-sekme-dersler")`);
		await t.bekle(`${kart}?.innerText.includes("İçerik incelendi")`);
		await t.tikla(kart);
		await t.tikla(`document.querySelector(".pb-lesson-marks button")`);
		await t.tikla(`document.querySelector('[aria-label^="Geri"]')`);
		await t.bekle(`${kart}?.textContent.includes("Tamamlandı")`);
		await t.tikla(`document.querySelector("#pb-sekme-genel")`);
		await t.tikla(`[...document.querySelectorAll(".pb-araclar button")].find((b) => b.innerText.startsWith("İlerleme"))`);
		await t.bekle(`document.querySelector(".pb-dil-karti[aria-pressed=true]")?.innerText.includes("1 / 90 ders tamamlandı (%1)")`);
		await t.cek(join(ekran, "ilerleme.png"));
		await t.boyut(700, 900);
		await bekletme(200);
		assert.ok((await tasma(t)) <= 0, "dar pencerede yana taşma olmamalı");
		assert.deepEqual(t.hatalar, []);
		return "ilerleme: açmak ve sona atlamak tamamlamıyor; bölüm hatırlanıyor; durumlar ve yüzde doğru";
	} finally { await t.kapat(); }
}

const kartlar = `[...document.querySelectorAll("button.pb-lesson-card strong")].map((e) => e.innerText)`;
const yazTus = async (t, metin) => {
	for (const c of metin) await t.gonder("Input.insertText", { text: c });
};

async function sozluk() {
	const t = await taklitAc({ gorunum: { screen: "lessons" } });
	try {
		await bolum(t, "Sözlük");
		await t.bekle(`document.querySelectorAll(".pb-sozluk-oge").length === 60`);
		// Klavye: arama kutusuna odaklan, yaz, Tab ile sonuca in, Enter ile aç.
		await t.d(`${secim("Terim ara")}.focus()`);
		await yazTus(t, "isaretci");
		await t.bekle(`document.querySelector(".pb-sozluk-ad")?.innerText === "İşaretçi"`);
		await sec(t, "Dil", "cpp");
		await t.bekle(`[...document.querySelectorAll(".pb-sozluk-oge .pb-badge")].every((b) => b.innerText === "C++")`);
		await sec(t, "Terim ara", "reference");
		await t.d(`${secim("Sıra")}.focus()`);
		await t.tus("Tab");
		assert.equal(await t.d(`document.activeElement.tagName`), "SUMMARY");
		await t.tus("Enter");
		await t.bekle(`document.querySelector(".pb-sozluk-ayrinti pre")`);
		await t.cek(join(ekran, "sozluk.png"));
		// Karıştırılan terim başka dile götürür; geri düğmesi aramayı, dili ve kaydırmayı geri getirir.
		await t.boyut(1280, 600);
		const kay = `document.querySelector(".pb-lessons")`;
		await t.d(`${kay}.scrollTop = 180`);
		const onceki = await t.d(`${kay}.scrollTop`);
		assert.ok(onceki > 0, "liste kaydırılabilmeli");
		await t.d(`[...document.querySelectorAll(".pb-sozluk-ayrinti .pb-metin-dugme")].find((b) => b.innerText.startsWith("SQL")).click()`);
		await t.bekle(`document.querySelector(".pb-sozluk-ayrinti")?.innerText.includes("Yabancı anahtar")`);
		assert.equal(await t.d(`document.activeElement.tagName`), "SUMMARY");
		await t.tikla(`[...document.querySelectorAll(".pb-lesson-page .pb-button")].find((b) => b.innerText.startsWith("‹ Geri"))`);
		await t.bekle(`${secim("Terim ara")}.value === "reference" && ${secim("Dil")}.value === "cpp"`);
		await t.bekle(`document.querySelector(".pb-sozluk-ayrinti pre")`);
		assert.equal(await t.d(`${kay}.scrollTop`), onceki);
		assert.ok(await t.d(`![...document.querySelectorAll(".pb-button")].some((b) => b.innerText.startsWith("‹ Geri"))`));
		await t.boyut(1920, 1080);
		// Ders düğmesi dersi açar; dönünce açık terim de durur.
		await t.tikla(`[...document.querySelectorAll(".pb-sozluk-ayrinti .pb-metin-dugme")].find((b) => b.innerText.startsWith("SQL"))`);
		await t.bekle(`document.querySelector(".pb-sozluk-ayrinti")?.innerText.includes("Yabancı anahtar")`);
		await t.boyut(700, 900);
		await bekletme(200);
		assert.ok((await tasma(t)) <= 0, "dar pencerede yana taşma olmamalı");
		await t.boyut(1920, 1080);
		await t.tikla(`document.querySelector(".pb-sozluk-ayrinti .pb-actions button")`);
		await t.bekle(`document.querySelector("#pb-lesson-title")`);
		await t.tikla(`document.querySelector('[aria-label^="Geri"]')`);
		await t.bekle(`${secim("Terim ara")}?.value === "REFERENCES" && !!document.querySelector(".pb-sozluk-ayrinti")`);
		assert.deepEqual(t.hatalar, []);
		return "sözlük: arama, dil, klavye, karıştırılan terim, derse geçiş ve geri dönüş";
	} finally { await t.kapat(); }
}

async function karsilastirma() {
	const t = await taklitAc({ gorunum: { screen: "lessons", lesson: "cpp.c05-for-dongusu" } });
	const adlar = `[...document.querySelectorAll(".pb-kars-dil h3")].map((e) => e.innerText)`;
	const d320 = (t) => t.d(`innerWidth < 500 || [...document.querySelectorAll(".pb-kars-dil")].every((e) => e.getBoundingClientRect().width >= 319)`);
	const sutun = `new Set([...document.querySelectorAll(".pb-kars-dil")].map((e) => Math.round(e.getBoundingClientRect().left))).size`;
	try {
		// Dersten karşılaştırmaya, oradan başka dilin dersine geçilir; seçim korunur.
		await t.bekle(`document.querySelector("#pb-diger-diller")`);
		await t.tikla(t.metin("Döngüler ve toplama"));
		await t.bekle(`${adlar}.length === 4`);
		assert.ok((await t.d(sutun)) >= 2, "geniş ekranda yan yana");
		assert.ok((await tasma(t)) <= 0);
		assert.ok(!(await t.d(`document.querySelector(".pb-genis").innerText`)).includes("&& ("), "kaynak kod parçası görünmemeli");
		await t.cek(join(ekran, "karsilastirma.png"));
		await t.tikla(`document.querySelectorAll(".pb-dil-secimi input")[0]`);
		await t.bekle(`${adlar}.length === 3`);
		await t.tikla(`document.querySelectorAll(".pb-dil-secimi input")[3]`);
		await t.bekle(`${adlar}.length === 2`);
		assert.equal(await t.d(`document.querySelectorAll(".pb-dil-secimi input:disabled").length`), 2, "en az iki dil kalır");
		await sec(t, "Konu", "sabitler");
		await t.bekle(`document.querySelector(".pb-kars").innerText.includes("Karşılığı yoktur")`);
		await t.tikla(`document.querySelectorAll(".pb-kars-dil .pb-metin-dugme")[0]`);
		await t.bekle(`document.querySelector("#pb-lesson-title")`);
		await t.tikla(`document.querySelector('[aria-label^="Geri"]')`);
		await t.bekle(`${secim("Konu")}?.value === "sabitler" && ${adlar}.length === 2`);
		for (const g of [700, 420]) {
			await t.boyut(g, 900);
			await bekletme(200);
			// Gezinme çubuğu üstte olduğu için 700 pikselde iki sütun sığar; sütun 320 pikselin altına inmez.
			assert.equal(await t.d(sutun), g === 420 ? 1 : 2, "sığan sütun sayısı");
			assert.ok(await d320(t), "sütun 320 pikselden dar olmamalı");
			assert.ok((await tasma(t)) <= 0, "yana taşma olmamalı");
		}
		await t.cek(join(ekran, "karsilastirma-dar.png"));
		assert.deepEqual(t.hatalar, []);
		return "karşılaştırma: dersten geçiş, dil seçimi, karşılığı olmayan konu, geri dönüş, dar pencere";
	} finally { await t.kapat(); }
}

async function arama() {
	const t = await taklitAc({ gorunum: { screen: "lessons" } });
	try {
		// Eğitimler ana sayfası uzun ders listesi göstermez; arama bütün eğitimlerde çalışır.
		await t.bekle(`document.querySelectorAll(".pb-egitim-karti").length === 10 && document.querySelector(".pb-arama input")`);
		assert.equal(await t.d(`document.querySelectorAll("button.pb-lesson-card").length`), 0);
		await t.d(`${secim("Eğitim veya ders ara")}.focus()`);
		await yazTus(t, "join");
		await t.bekle(`document.querySelectorAll("button.pb-lesson-card").length < 40`);
		assert.match((await t.d(kartlar))[0], /JOIN/);
		// Dersin adını bilmeden yazılan arama da derse ulaşır.
		await t.deger(".pb-arama input", "div nasıl ortalanır");
		await t.bekle(`document.querySelectorAll("button.pb-lesson-card").length === 1 && document.querySelector("button.pb-lesson-card").innerText.includes("Flexbox")`);
		await t.deger(".pb-arama input", "join");
		await t.bekle(`document.querySelectorAll("button.pb-lesson-card").length > 1`);
		await t.cek(join(ekran, "ders-arama.png"));
		// Derse git, yer imi koy, dön: arama korunur.
		await t.tikla(`document.querySelector("button.pb-lesson-card")`);
		await t.tikla(`document.querySelector(".pb-yerimi")`);
		await t.bekle(`document.querySelector('.pb-yerimi[aria-pressed="true"]')`);
		await t.tikla(`document.querySelector('.pb-gezinme [aria-label^="Geri"]')`);
		await t.bekle(`${secim("Eğitim veya ders ara")}?.value === "join"`);
		await sec(t, "Dil", "cpp");
		await t.bekle(`document.body.innerText.includes("Bu seçime uyan ders yok.") || [...document.querySelectorAll("button.pb-lesson-card .pb-lesson-num")].every((e) => e.innerText.startsWith("C++"))`);
		await t.tikla(t.metin("Aramayı temizle"));
		await t.tikla(`document.querySelector('.pb-egitim-karti[data-egitim="tsql"] h2 button')`);
		await t.tikla(`document.querySelector("#pb-sekme-dersler")`);
		await t.bekle(`document.querySelector('[aria-label="Son açtığın dersler"] button')?.innerText.includes("JOIN")`);
		await sec(t, "Durum", "yerimi");
		await t.bekle(`document.querySelectorAll("button.pb-lesson-card").length === 1`);
		await sec(t, "Durum", "tamam");
		await t.bekle(`document.body.innerText.includes("Bu seçime uyan ders yok.")`);
		await sec(t, "Durum", "");
		await t.tikla(`document.querySelector('.pb-rail [aria-label="Eğitimler"]')`);
		await t.tikla(`document.querySelector('.pb-egitim-karti[data-egitim="cpp"] h2 button')`);
		await t.tikla(`document.querySelector("#pb-sekme-dersler")`);
		await sec(t, "Durum", "eksik");
		await t.bekle(`document.querySelectorAll("button.pb-lesson-card").length === 90`);
		await sec(t, "Ders ara", "dizi");
		await t.bekle(`document.querySelectorAll("button.pb-lesson-card").length < 30`);
		// Terim eşleşmesi sözlüğe götürür.
		await t.tikla(`document.querySelector('[aria-label="Arama sonuçları"] .pb-metin-dugme')`);
		await t.bekle(`${secim("Terim ara")}?.value === "array"`);
		await t.tikla(`document.querySelector('.pb-gezinme [aria-label^="Geri"]')`);
		await t.bekle(`document.querySelector("#pb-sekme-dersler")`);
		await t.boyut(700, 900);
		await bekletme(200);
		assert.ok((await tasma(t)) <= 0, "dar pencerede yana taşma olmamalı");
		assert.deepEqual(t.hatalar, []);
		return "arama: sıra, yer imi, durum ve dil filtresi, son dersler, sözlüğe geçiş";
	} finally { await t.kapat(); }
}

/** 0.8.10A: derse bağlı not; otomatik kayıt, silme, geri alma, arama ve derse geçiş. */
async function notlar() {
	const t = await taklitAc({ gorunum: { screen: "lessons", lesson: DERS } });
	const liste = () => t.d(`structuredClone(Object.values(window.__taklit.d.notlar ?? {}))`);
	const kutu = `document.querySelector(".pb-ders-notu-metin")`;
	const ac = async () => {
		await t.bekle(`document.querySelector(".pb-ders-notu")`);
		await t.d(`(() => { const s = document.querySelector(".pb-ders-notu summary"); s.scrollIntoView({ block: "center" }); s.click(); })()`);
		await t.bekle(kutu);
	};
	try {
		await t.bekle(`document.querySelector(".pb-ders-notu")`);
		assert.equal(await t.d(`document.querySelector(".pb-ders-notu").open`), false, "bölüm kapalı başlar");
		await ac();
		await bekletme(300);
		assert.equal((await liste()).length, 0, "yazmadan not oluşmaz");
		await t.d(`${kutu}.focus()`);
		await yazTus(t, "Çift tırnağa dikkat: ĞÜŞİÖÇ ığ");
		await t.bekle(`document.querySelector(".pb-ders-notu").innerText.includes("Kaydedildi")`);
		const [n] = await liste();
		assert.deepEqual([n.body, n.lessonId], ["Çift tırnağa dikkat: ĞÜŞİÖÇ ığ", DERS]);
		await t.cek(join(ekran, "ders-notu.png"));
		// 0.9.3: not listesi yüklenmeden açılan bölüm boş kutu göstermez; var olan not gelir, ikincisi oluşmaz.
		const gecikme = (ms) => t.d(`(() => { window.__taklit.d.notBekle = ${ms}; sessionStorage.setItem("taklit", JSON.stringify(window.__taklit.d)); })()`);
		await gecikme(1200);
		await t.git({ screen: "lessons", lesson: DERS });
		await ac();
		assert.equal(await t.d(`${kutu}.value`), "Çift tırnağa dikkat: ĞÜŞİÖÇ ığ", "yavaş listede var olan not görünür");
		await gecikme(0);
		await t.d(`(() => { const e = ${kutu}; e.focus(); e.setSelectionRange(e.value.length, e.value.length); })()`);
		// Bekleme süresi dolmadan çıkmak son tuşları kaybettirmez.
		await yazTus(t, "!");
		await t.tikla(`document.querySelector('[aria-label^="Geri"]')`);
		await t.tikla(`document.querySelector("#pb-sekme-dersler")`);
		await t.bekle(`document.querySelector(".pb-seviyeler .pb-ders-satiri")`);
		assert.match((await liste())[0].body, /ığ!$/);
		await sec(t, "Durum", "notlu");
		await t.bekle(`document.querySelectorAll("button.pb-lesson-card").length === 1`);
		assert.ok(await t.d(`[...document.querySelectorAll("button.pb-lesson-card .pb-badge")].some((b) => b.innerText === "Not")`));
		// Silme çöpe taşır ve geri alınır.
		await t.tikla(`document.querySelector("button.pb-lesson-card")`);
		await ac();
		await t.tikla(t.metin("Notu sil"));
		await t.bekle(t.metin("Geri al"));
		assert.ok((await liste())[0].deletedAt);
		assert.equal(await t.d(`${kutu}.value`), "");
		await t.tikla(t.metin("Geri al"));
		await t.bekle(`${kutu}.value.endsWith("ığ!")`);
		// Kayıt başarısızsa dersten çıkılmaz.
		await t.d(`window.__taklit.notHatasi = "Yazılamadı (taklit)."`);
		await t.d(`${kutu}.focus()`);
		await yazTus(t, "?");
		await t.tikla(`document.querySelector('[aria-label^="Geri"]')`);
		await t.bekle(`document.querySelector("#pb-draft-title")`);
		await t.tikla(t.metin("Vazgeç"));
		assert.ok(await t.d(`${kutu}.value.includes("?")`));
		await t.d(`window.__taklit.notHatasi = null`);
		// Not defteri: arama, ders süzgeci ve derse geçiş.
		await t.tikla(t.metin("Not defterinde aç"));
		await t.bekle(`document.querySelector(".pb-note-body")?.value.includes("ĞÜŞİÖÇ")`);
		await t.tikla(t.metin("Yeni not"));
		await t.bekle(`document.querySelectorAll(".pb-note-item").length === 2`);
		await t.tikla(`document.querySelector(".pb-note-ders-filtre input")`);
		await t.bekle(`document.querySelectorAll(".pb-note-item").length === 1`);
		await t.d(`document.querySelector(".pb-note-search input").focus()`);
		await yazTus(t, "ğüşiöç");
		await bekletme(500);
		assert.equal(await t.d(`document.querySelectorAll(".pb-note-item").length`), 1);
		await t.tikla(`document.querySelector(".pb-note-item")`);
		await t.bekle(t.metin("Derse git"));
		await t.cek(join(ekran, "ders-notu-defter.png"));
		await t.tikla(t.metin("Derse git"));
		await t.bekle(`document.querySelector("#pb-lesson-title")`);
		await ac();
		await t.bekle(`${kutu}.value.includes("ĞÜŞİÖÇ")`);
		await t.boyut(700, 900);
		await bekletme(200);
		assert.ok((await tasma(t)) <= 0, "dar pencerede yana taşma olmamalı");
		assert.deepEqual(t.hatalar, []);
		return "ders notu: otomatik kayıt, çıkışta yazma, silme ve geri alma, kayıt hatası, arama, derse geçiş";
	} finally { await t.kapat(); }
}

/** 0.9.4: ders sonundaki bağlantılar müfredattaki dersi açar ve dar pencerede taşmaz. */
async function baglar() {
	const t = await taklitAc({ gorunum: { screen: "lessons", lesson: "cpp.c06-diziler" } });
	try {
		const ilk = `document.querySelector("[aria-labelledby=pb-bag-once] button")`;
		await t.bekle(ilk);
		assert.equal(await t.d(`document.querySelectorAll("[aria-labelledby=pb-bag-sonra] button").length`), 4);
		await t.boyut(700, 900);
		await t.d("new Promise((r) => setTimeout(r, 200))");
		assert.ok((await tasma(t)) <= 0, "dar pencerede yana taşma olmamalı");
		const ad = await t.d(`${ilk}.innerText`);
		await t.tikla(ilk);
		await t.bekle(`document.querySelector("#pb-lesson-title")?.innerText.includes(${JSON.stringify(ad)})`);
		assert.deepEqual(t.hatalar, []);
		return "bağlantılı dersler: önce ve sonra listesi, dar pencere, derse geçiş";
	} finally { await t.kapat(); }
}

/** 0.9.4: laboratuvardan ya da başka sayfadan dönünce ders, geç yüklenen bölüme rağmen aynı yerde açılır. */
async function konum(gecikme = null) {
	const t = await taklitAc({ gorunum: { screen: "lessons", lesson: "cpp.c02-cin" }, w: 1366, h: 768, gecikme });
	const dugme = `document.querySelector("[data-cpp-ornek=iki-sayi-toplam]")`;
	const ust = () => t.d(`Math.round(${dugme}.getBoundingClientRect().top)`);
	const bekle = (ms) => t.d(`new Promise((r) => setTimeout(r, ${ms}))`);
	try {
		const git = async () => {
			await t.bekle(`${dugme} && document.querySelector(".pb-et")`);
			await bekle(300);
		};
		await git();
		await t.d(`(${dugme}.scrollIntoView({ block: "center" }), 1)`);
		await bekle(300);
		const once = await ust();
		await t.d(`(${dugme}.click(), 1)`);
		await t.bekle(`document.querySelector(".cpp-dersten")`);
		await t.d(`([...document.querySelectorAll("button")].find((b) => b.innerText === "Derse dön").click(), 1)`);
		await git();
		// Dönüşte dersin başına "kaldığın yer" satırı eklenir; onun boyu (35 piksel) kadar fark olağandır.
		const don = await ust();
		assert.ok(Math.abs(don - once) <= 40, `laboratuvardan dönüşte düğme ${once} → ${don}`);
		await t.d(`([...document.querySelectorAll("nav button")].find((b) => b.innerText.trim() === "Not defterim").click(), 1)`);
		await t.bekle(`!document.querySelector("#pb-lesson-title")`);
		await t.bekle(`document.querySelector('.pb-gezinme [aria-label^="Geri"]:not(:disabled)')`);
		await t.tikla(`document.querySelector('.pb-gezinme [aria-label^="Geri"]')`);
		await git();
		const geri = await ust();
		assert.ok(Math.abs(geri - once) <= 40, `Geri ile dönüşte düğme ${once} → ${geri}`);
		assert.deepEqual(t.hatalar, []);
		return `ders konumu: laboratuvardan ve Geri ile dönüşte korunur${gecikme ? `; ${gecikme.yol} ${gecikme.ms} ms geç gelse de` : ""}`;
	} finally { await t.kapat(); }
}

/** 0137: üstteki etkileşimli bölüm 2 saniyelik ilk bekleyişten sonra gelirse konum onun boyu kadar kayıyordu. */
const gecKonum = () => konum({ yol: "/etkilesim/Etkilesim.tsx", ms: 4000 });
/** 0137: kod örneklerinin altındaki çalıştırma satırı geç gelince de konum iki satır boyu (94 piksel) kayıyordu. */
const gecOrnek = () => konum({ yol: "/cpp/CppOrnek.tsx", ms: 500 });

const senaryolar = { konum: () => konum(), gecKonum, gecOrnek, baglar, notlar, yanlislar, degisen, pratik, yarim, ilerleme, sozluk, karsilastirma, arama };
const istenen = process.argv.slice(3);
const sonuc = await Promise.allSettled(
	Object.entries(senaryolar).filter(([ad]) => !istenen.length || istenen.includes(ad)).map(([ad, f]) => f().catch((e) => { throw Error(`${ad}: ${e.message}`); })),
);
for (const s of sonuc) console.log(s.status === "fulfilled" ? `GEÇTİ ${s.value}` : `KALDI ${s.reason.message}`);
process.exit(sonuc.some((s) => s.status === "rejected") ? 1 : 0);
