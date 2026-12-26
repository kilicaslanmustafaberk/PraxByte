// 0.7.3F arayüz kabulü: etkileşimli konsol. Üretim EXE'si geçici profille açılır; yalnız
// uygulamanın kendi sabit örnekleri çalışır. Program çalışırken girdi gönderilir, çıktı canlı
// izlenir, girdi kapatılır, bekleyen program durdurulur ve CPU sınırı korunur.
// Kullanım: node tools/acceptance/cpp-etkilesim.mjs <exe> <ekran-klasörü>
import assert from "node:assert/strict";
import {
	mkdirSync,
	mkdtempSync,
	readdirSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const shots = resolve(process.argv[3]);
mkdirSync(shots, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-cpp-etkilesim-"));
const a = await cdpBaslat(exe, {
	env: {
		...process.env,
		PRAXBYTE_AYAR_KLASORU: join(work, "ayar"),
		PRAXBYTE_VERI_KLASORU: join(work, "veri"),
		TEMP: work,
		TMP: work,
	},
	udf: join(work, "web"),
});
const d = async (s) => {
	const r = await a.deger(s);
	if (r.hata !== undefined) throw Error(JSON.stringify(r.hata));
	return r.ok;
};
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const byText = (t) =>
	`Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim()===${JSON.stringify(t)})`;
async function wait(s, tur = 220) {
	for (let i = 0; i < tur; i++) {
		if (await d(`!!(${s})`).catch(() => false)) return;
		await sleep(80);
	}
	throw Error(
		`Beklenen durum yok: ${s} · ${await d("document.body.innerText.slice(0,300)").catch(() => "")}`,
	);
}
async function hit(s) {
	await wait(`${s} && !${s}.disabled`);
	await d(`${s}.click()`).catch(() => {});
	await sleep(140);
}
const click = (s) => hit(q(s));
const button = (t) => hit(byText(t));
async function key(k, code) {
	for (const type of ["keyDown", "keyUp"])
		await a.gonder("Input.dispatchKeyEvent", {
			type,
			key: k,
			code: k,
			windowsVirtualKeyCode: code,
			...(k === "Enter" && type === "keyDown" ? { text: "\r" } : {}),
		});
	await sleep(90);
}
const input = (text) => a.gonder("Input.insertText", { text });
async function shot(name) {
	await sleep(260);
	const r = await a.gonder("Page.captureScreenshot", { format: "png" });
	writeFileSync(
		join(shots, `${name}.png`),
		Buffer.from(r.result.data, "base64"),
	);
}
const canli = `${q(".cpp-canli")}?.innerText`;
async function satirGonder(t) {
	await d(`${q("#cpp-canli-girdi")}.focus()`);
	await input(t);
	await key("Enter", 13);
}
async function hazir() {
	await wait(q("[data-islem=calistir][aria-disabled=false]"), 400);
}
/** 0.7.8A: girdi ya önceden ya çalışırken yazılır; iki kip birbirine karışmaz. */
const kip = (v) => d(`${q(`input[value=${v}]`)}.click()`);
const canliMi = `${q("input[value=calisirken]")}.checked`;
const tamam = (m) => console.log(`GEÇTİ  ${m}`);

try {
	await wait(q("form .pb-input"));
	await input("Etkileşim Çığ");
	await click("form button[type=submit]");
	await click("#welcome + p + div button:last-child");
	await wait(q(".pb-home"));
	await click('.pb-home [data-lab="cpp"]');
	await wait(q(".cpp-ekran"));
	await wait(q(".pb-guide"));
	await button("Öğreticiyi geç");
	await hazir();

	// 1. Varsayılan kullanım çalışırken yazmaktır (0.8.13); hazırlama kutusu görünmez.
	await d(`Array.from(document.querySelectorAll('.cpp-grup')).forEach(g=>g.open=true)`);
	await click("[data-ornek=yas-sor]");
	assert.equal(await d(canliMi), true);
	assert.equal(await d(`!!${q("#cpp-girdi")}`), false);
	/** Ekrandaki döküm: programın çıktısı ve öğrencinin yazdığı, konsoldaki sırayla. */
	const dokum = () => d(`[...document.querySelectorAll(".cpp-canli-cikti, .cpp-canli-girdi")].map((e) => e.lastChild.data).join("").replaceAll("\\r\\n", "\\n")`);
	const bitti = (kod) => wait(`${q(".cpp-son")}?.innerText.includes('Çıkış kodu ${kod}')`);
	const basla = async (ad) => { await click(`[data-ornek=${ad}]`); await hazir(); await key("F5", 116); await wait(q("#cpp-canli-girdi"), 400); };
	const kopya = async () => {
		await d(`Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (m) => { window.__kopya = m; } } })`);
		await button("Çıktıyı kopyala");
		return (await d("window.__kopya")).replaceAll("\r\n", "\n");
	};
	await basla("yas-sor");
	await wait(`${canli}?.includes('Yaşınızı giriniz: ')`, 100);
	await shot("konsol-soru");
	await satirGonder("20");
	await bitti(0);
	assert.equal(await dokum(), "Yaşınızı giriniz: 20\nYaşınız: 20\n");
	assert.equal(await kopya(), "Yaşınızı giriniz: Yaşınız: 20\n");
	await shot("konsol-yanit");
	tamam("Soru ve yanıt normal konsoldaki gibi yan yana; kopyada yalnız programın çıktısı var");
	await basla("yas-sor");
	// Soru görünmeden yazılan satır gerçek konsolda da sorudan önce görünür; öğrenci gibi soruyu bekle.
	await wait(`${canli}?.includes('Yaşınızı giriniz: ')`, 100);
	await satirGonder("yirmi");
	await bitti(1);
	assert.equal(await dokum(), "Yaşınızı giriniz: yirmi\nLütfen bir sayı yaz.\n");
	await basla("yas-sor");
	await button("Girdiyi bitir");
	await bitti(1);
	assert.ok(!(await kopya()).includes("Girdiyi"), "durum iletisi kopyalanmaz");
	tamam("Geçersiz değer ve girdi sonu (EOF) doğru işlendi");
	await basla("iki-sayi-toplam");
	await button("Örnek girdiyi kullan");
	assert.equal(await d(`${q("#cpp-canli-girdi")}.value`), "17 25");
	await key("Enter", 13);
	await bitti(0);
	assert.match(await dokum(), /^17 25\nToplam: 42\n$/);
	await basla("isim-al");
	await satirGonder("Ayşe Işıl Çığ");
	await bitti(0);
	assert.match(await dokum(), /Merhaba, Ayşe Işıl Çığ!/);
	tamam("Örnek girdi, iki sayı ve boşluklu Türkçe satır (getline)");
	// Beklerken başka örneğe geçilir: eski program durur, yarım satır ve çıktı taşınmaz.
	await basla("yas-sor");
	await d(`${q("#cpp-canli-girdi")}.focus()`);
	await input("yarım kalan");
	await click("[data-ornek=isim-al]");
	await wait(`!${q("#cpp-canli-girdi")}`);
	assert.equal(await d(`${q("#cpp-konsol")}.innerText.includes("Yaşınızı")`), false);
	await hazir();
	await key("F5", 116);
	await wait(q("#cpp-canli-girdi"), 400);
	assert.equal(await d(`${q("#cpp-canli-girdi")}.value`), "");
	await satirGonder("Ece");
	await bitti(0);
	assert.ok(!(await dokum()).includes("yarım"));
	tamam("Yeni örneğe geçince eski girdi ve çıktı taşınmadı");
	// Girdi istemeyen örnek: seçim ve kutu yok, eski girdi çıktıya karışmaz.
	await click("[data-ornek=raii]");
	assert.equal(await d(`!!${q("#cpp-konsol input, #cpp-konsol textarea")}`), false);
	await hazir();
	await key("F5", 116);
	await bitti(0);
	assert.ok(await d(`!!${q(".cpp-stdout")}`));
	tamam("Girdi istemeyen örnekte girdi alanı görünmüyor");

	// 2. Çalışırken bir satır: istem görünür, Türkçe ad gönderilir, sonuç canlı gelir.
	await click("[data-ornek=merhaba]");
	await kip("calisirken");
	assert.equal(await d(canliMi), true);
	await key("F5", 116);
	await wait(q("#cpp-canli-girdi"), 400);
	await wait(
		`document.querySelector('.cpp-canli-alt')?.innerText.includes('bekliyor')`,
		100,
	);
	await shot("etkilesim-bekliyor");
	tamam(
		"Program çalışırken giriş kutusu açıldı ve 'girdi bekliyor' gösterildi",
	);
	const t0 = Date.now();
	await satirGonder("Çağrı Öz");
	await wait(`${canli}?.includes('Merhaba Çağrı Öz')`, 100);
	const gecikme = Date.now() - t0;
	await wait(`${q(".cpp-son")}?.innerText.includes('Çıkış kodu 0')`);
	assert.equal(await d(`!!${q("#cpp-canli-girdi")}`), false);
	await shot("etkilesim-tamam");
	tamam(
		`Türkçe satır Enter ile gönderildi, yanıt ${gecikme} ms içinde görüldü, program bitti`,
	);

	// 3. Birden çok satır ve dosya sonu (Girdiyi bitir).
	await click("[data-ornek=vector-kullanimi]");
	await key("F5", 116);
	await wait(q("#cpp-canli-girdi"), 400);
	await satirGonder("4 8");
	await satirGonder("15 16");
	await satirGonder("23 42");
	await sleep(300);
	assert.equal(await d(`${canli}?.includes('Okunan')`), false);
	await button("Girdiyi bitir");
	await wait(`${canli}?.includes('Toplam: 108')`, 100);
	await wait(`${q(".cpp-son")}?.innerText.includes('Çıkış kodu 0')`);
	await shot("etkilesim-cok-satir");
	tamam("Üç canlı satır + Girdiyi bitir: Toplam 108");

	// 4. Girdi beklerken durdurma.
	await click("[data-ornek=merhaba]");
	await key("F5", 116);
	await wait(q("#cpp-canli-girdi"), 400);
	const t1 = Date.now();
	await click("[data-islem=durdur]");
	await wait(`${q(".cpp-son")}?.innerText.includes('iptal edildi')`, 100);
	tamam(`Girdi bekleyen program durduruldu (${Date.now() - t1} ms)`);

	// 5. Etkileşimli kipte de CPU sınırı korunur.
	await click("[data-ornek=sonsuz-dongu]");
	await hazir();
	await key("F5", 116);
	await wait(q("[data-islem=durdur][aria-disabled=false]"));
	await sleep(300);
	await click("[data-islem=durdur]");
	await wait(`${q(".cpp-son")}?.innerText.includes('iptal edildi')`, 100);
	await hazir();
	await key("F5", 116);
	await wait(`!${q(".cpp-son")}`);
	await wait(`${q(".cpp-son")}`, 200);
	const son = await d(`${q(".cpp-son")}.innerText`);
	assert.match(son, /süresi aşıldı/);
	await shot("etkilesim-cpu");
	tamam(`Sonsuz döngü etkileşimli kipte de CPU sınırında durdu: ${son}`);

	// 6. Tekrar çalıştırma: aynı program art arda 5 kez.
	await click("[data-ornek=merhaba]");
	for (let i = 0; i < 5; i++) {
		await hazir();
		await key("F5", 116);
		await wait(q("#cpp-canli-girdi"), 400);
		await satirGonder(`koşu ${i}`);
		await wait(`${canli}?.includes('Merhaba koşu ${i}')`, 100);
		await wait(`${q(".cpp-son")}?.innerText.includes('Çıkış kodu 0')`);
	}
	tamam("Beş ardışık etkileşimli çalıştırma");

	console.log("çıkış ms", await cdpCikis(a));
	assert.equal(a.cikti()?.kod, 0);
	assert.deepEqual(readdirSync(join(work, "PraxByte-Cpp")).length, 0);
	tamam("Çıkış kodu 0, geçici iş klasörü boş");
} finally {
	if (!a.cikti()) {
		await shot("etkilesim-hata").catch(() => {});
		console.log("test çıkışı", await cdpCikis(a));
	}
	try {
		rmSync(work, { recursive: true, force: true });
	} catch {}
}
