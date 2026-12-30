// 0.7.8A arayüz sınaması (taklit arka uç): sol panel, girdi ayrılığı, konsol ve kısayollar.
// Kullanım: node tools/acceptance/cpp-arayuz.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
const gorunum = { screen: "cpplab", editor: "codemirror" };
const gecti = (m) => console.log(`GEÇTİ  ${m}`);
const girdi = `document.querySelector("#cpp-girdi")?.value`;
const hazir = `document.querySelector("[data-islem=calistir][aria-disabled=false]")`;
const ornek = (a) => `document.querySelector("[data-ornek=${a}]")`;
const acikDosya = `document.querySelector(".cpp-dosya[aria-current=true]")?.innerText`;

async function calistir(is, secenek, hazirMi = true) {
	const t = await taklitAc({ gorunum, ...secenek });
	try {
		if (hazirMi) await t.bekle(hazir);
		await is(t);
		assert.deepEqual(t.hatalar, []);
		assert.deepEqual(await t.d("__taklit.bilinmeyen ?? []"), []);
	} catch (e) {
		await t.cek(join(ekran, `hata-${is.name}.png`));
		throw e;
	} finally {
		await t.kapat();
	}
}

const akis = (t) => ({
	yeniDosya: async (ad) => {
		await t.tikla(t.metin("Yeni dosya"));
		await t.deger("#cpp-ad", ad);
		await t.tikla(t.metin("Oluştur"));
	},
});

async function dosyalar(t) {
	const { yeniDosya } = akis(t);
	await t.cek(join(ekran, "lab-acilis.png"));
	// Arama
	await t.deger("#cpp-ara", "sicaklik");
	await t.bekle(ornek("sicaklik"));
	assert.equal(await t.d(`document.querySelectorAll("[data-ornek]").length`), 1);
	await t.d(`${t.q("#cpp-ara")}.focus()`);
	await t.tus("Escape");
	assert.equal(await t.d(`${t.q("#cpp-ara")}.value`), "");
	assert.ok(await t.d(`!!${t.q(".cpp-ekran")}`));
	gecti("Türkçe arama; Esc aramayı temizler, ekrandan çıkmaz");
	// Girdi ayrılığı
	await t.tikla(ornek("iki-sayi-toplam"));
	// 0.8.13: varsayılan kip çalışırken yazmaktır; hazırlanan girdi ayrı seçilir.
	assert.ok(await t.d(`${t.q("input[value=calisirken]")}.checked && !${t.q("#cpp-girdi")}`));
	await t.tikla(t.q("input[value=onceden]"));
	await t.bekle(`${girdi} === "17 25"`);
	await t.deger("#cpp-girdi", "3 4");
	await t.tikla(ornek("raii"));
	await t.bekle(`!${t.q("#cpp-girdi")} && ${t.q("#cpp-konsol")}.innerText.includes("girdi istemez")`);
	await t.tikla(ornek("merhaba"));
	await t.bekle(`${girdi} === "Dünya"`);
	await t.tikla(ornek("iki-sayi-toplam"));
	await t.bekle(`${girdi} === "3 4"`);
	await t.tikla(t.metin("Örnek girdiyi kullan"));
	await t.bekle(`${girdi} === "17 25"`);
	await t.deger("[aria-label='Önceki girdiler']", "0");
	await t.bekle(`${girdi} === "3 4"`);
	gecti("girdi örneğe özel; örnek girdiye dönünce yazılan metin geçmişten geri alınır");
	// Kopya
	await t.tikla(t.metin("Kopyala ve düzenle"));
	await t.bekle(`${acikDosya} === "iki-sayi-toplam.cpp"`);
	assert.equal(await t.d(`__taklit.d.taslaklar["cpp-iki-sayi-toplam"].code.includes("std::cin")`), true);
	await t.bekle(`!${t.q("#cpp-alt")}`);
	await t.cek(join(ekran, "lab-dosya.png"));
	gecti("tek tıkla düzenlenebilir kopya; çalıştırılamayan dosyada editör bütün alanı kullanır");
	// Kayıt durumları
	await t.d(`document.querySelector(".cm-content").focus()`);
	// Otomatik kayıt 650 ms sonra başlar; yoğun bilgisayarda "Değiştirildi" sorulmadan geçebilir.
	// Bu yüzden anlık yazı yerine görünen bütün durumlar kaydedilir.
	await t.d(`(window.__durumlar = [], new MutationObserver(() => __durumlar.push(${t.q(".cpp-kayit")}?.innerText)).observe(document.body, { childList: true, subtree: true, characterData: true }), 1)`);
	await t.yaz("// öğrenci ığş\n");
	await t.bekle(`__durumlar.includes("Değiştirildi")`);
	await t.tus("s", 2);
	await t.bekle(`${t.q(".cpp-kayit")}.innerText === "Kaydedildi"`);
	assert.ok(await t.d(`__taklit.d.taslaklar["cpp-iki-sayi-toplam"].code.includes("öğrenci ığş")`));
	await t.d("__taklit.kayitHatasi = true");
	await t.yaz("// kaybolmasın\n");
	await t.tus("s", 2);
	await t.bekle(`${t.q(".cpp-kayit")}.innerText === "Kaydedilemedi"`);
	await t.d(`${ornek("raii")}.click()`);
	await sleep(200);
	assert.ok(await t.d(`document.querySelector(".cm-content").innerText.includes("kaybolmasın")`));
	await t.cek(join(ekran, "lab-kayit-hatasi.png"));
	await t.d("__taklit.kayitHatasi = false");
	await t.tus("s", 2);
	await t.bekle(`${t.q(".cpp-kayit")}.innerText === "Kaydedildi"`);
	gecti("Değiştirildi, Kaydedildi, Kaydedilemedi; kayıt başarısızken belge değişmez");
	// Yeniden adlandırma
	await t.tikla(t.metin("Yeniden adlandır"));
	assert.equal(await t.d(`${t.q("#cpp-ad")}.value`), "iki-sayi-toplam");
	await t.cek(join(ekran, "lab-adlandir.png"));
	await t.tus("Escape");
	await t.bekle(`!${t.q("#cpp-ad")} && ${t.q(".cpp-ekran")}`);
	await t.tikla(t.metin("Yeniden adlandır"));
	await t.deger("#cpp-ad", "Ödev_Son");
	await t.tus("Enter");
	await t.bekle(`${acikDosya} === "Ödev_Son.cpp" && !${t.q("#cpp-ad")}`);
	assert.equal(
		await t.d(`JSON.parse(localStorage.getItem("cpp-girdi-p1")).find((x) => x[0] === "cpp-Ödev_Son")[1].metin`),
		"3 4",
	);
	gecti("yeniden adlandırma Enter ile, Esc yalnız formu kapatır; girdi dosyayla taşınır");
	await yeniDosya("ödev_son");
	await t.bekle(`document.body.innerText.includes("zaten var")`);
	await yeniDosya("a.b");
	await t.bekle(`document.body.innerText.includes("boşluk ve nokta kullanılamaz")`);
	assert.equal(await t.d(`${t.q("#cpp-ad")}.value`), "a.b");
	await t.tikla(t.metin("Vazgeç"));
	// Silme ve geri alma
	await t.tikla(t.metin("Sil"));
	await t.bekle(t.q(".cpp-geri-al"));
	await t.cek(join(ekran, "lab-silindi.png"));
	await t.tikla(t.metin("Geri al"));
	await t.bekle(`${acikDosya} === "Ödev_Son.cpp"`);
	await t.tikla(t.metin("Sil"));
	await t.d(`${t.q(".cpp-cop")}.open = true`);
	await t.tikla(t.metin("Kalıcı sil"));
	await t.tikla(t.metin("Eminim, kalıcı sil"));
	await t.bekle(`!${t.q(".cpp-cop")}`);
	assert.ok(!(await t.d(`localStorage.getItem("cpp-girdi-p1").includes("Ödev_Son")`)));
	gecti("geçersiz ad formda kalır; silme, geri alma ve kalıcı silme");
}

async function konsol(t) {
	await t.tikla(ornek("iki-sayi-toplam"));
	await t.tikla(t.q("input[value=onceden]"));
	await t.bekle(`${girdi} === "17 25"`);
	await t.tus("F5");
	await t.bekle(`${t.q(".cpp-stdout")}?.innerText.includes("Toplam: 42")`);
	await t.cek(join(ekran, "lab-calisti.png"));
	await t.tikla(t.metin("Temizle"));
	await t.bekle(`!${t.q(".cpp-stdout")}`);
	assert.equal(await t.d(girdi), "17 25");
	gecti("F5 çalıştırır; Temizle yalnız çıktıyı siler, girdi kalır");
	await t.tikla(ornek("derleme-hatasi"));
	await t.tus("F7");
	await t.tikla(t.q(".cpp-sorun"));
	await t.bekle(`document.body.innerText.includes("Satır 2, Sütun 25")`);
	assert.ok(await t.d(`document.activeElement.closest(".cm-editor") !== null`));
	await t.cek(join(ekran, "lab-hata.png"));
	gecti("derleme hatasına basınca ilgili satıra gidilir");
	// Etkileşimli kip
	await t.tikla(ornek("merhaba"));
	await t.tikla(t.q("input[value=calisirken]"));
	assert.ok(!(await t.d(`!!${t.q("#cpp-girdi")}`)));
	await t.tus("F5");
	await t.bekle(`${t.q("[role=status].lab-durum")}.innerText.includes("girdi bekliyor")`);
	await t.cek(join(ekran, "lab-bekliyor.png"));
	// Yazma yeri sorunun yanındadır; örnek girdi kutuya konur ama gönderilmez.
	const yan = `(() => { const s = document.querySelector(".cpp-canli-cikti").getBoundingClientRect(), k = document.querySelector("#cpp-canli-girdi").getBoundingClientRect(); return Math.abs(s.top - k.top) < 8 && k.left >= s.right - 2; })()`;
	assert.ok(await t.d(yan), "yazma yeri sorunun yanında");
	await t.tikla(t.metin("Örnek girdiyi kullan"));
	assert.equal(await t.d(`${t.q("#cpp-canli-girdi")}.value`), "Dünya");
	await t.deger("#cpp-canli-girdi", "Çağrı Öz");
	assert.equal(await t.d("document.activeElement.id"), "cpp-canli-girdi");
	await t.tus("Enter");
	await t.bekle(`${t.q(".cpp-canli")}.innerText.includes("Merhaba Çağrı Öz")`);
	assert.deepEqual(await t.d("__taklit.calisan.at(-1)"), { girdi: "", etkilesimli: true });
	// Döküm konsoldaki gibidir; kopyalanan metinde yalnız programın çıktısı vardır.
	assert.equal(await t.d(`[...document.querySelectorAll(".cpp-canli-cikti, .cpp-canli-girdi")].map((e) => e.lastChild.data).join("")`), "Adınız: Çağrı Öz\nMerhaba Çağrı Öz\n");
	await t.d(`window.__kopya = null; Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (m) => { window.__kopya = m; } } })`);
	await t.tikla(t.metin("Çıktıyı kopyala"));
	assert.equal(await t.d("window.__kopya"), "Adınız: Merhaba Çağrı Öz\n");
	await t.cek(join(ekran, "lab-konsol.png"));
	// 0.7.12: iş kimliği gelmeden kutu açılmaz; yoksa ilk satır sessizce kaybolurdu.
	await t.d("__taklit.olayGecikmesi = 1500");
	await t.tus("F5");
	// İki koşul aynı anda okunur; ayrı okunursa yoğun bilgisayarda olay arada gelebilir.
	await t.bekle(`document.querySelector("[role=status].lab-durum").innerText.includes("Çalışıyor") && !${t.q("#cpp-canli-girdi")}`);
	await t.bekle(t.q("#cpp-canli-girdi"));
	await t.d("__taklit.olayGecikmesi = 0; __taklit.sonParcaDuser = true");
	await t.deger("#cpp-canli-girdi", "ilk satır");
	await t.tus("Enter");
	// Son canlı parça gelmese de komut sonucundaki tam çıktıyla tamamlanır.
	await t.bekle(`${t.q(".cpp-canli")}.innerText.includes("Merhaba ilk satır")`);
	await t.d("__taklit.sonParcaDuser = false");
	gecti("ilk canlı satır ve son çıktı parçası kaybolmaz");
	await t.tikla(t.q("input[value=onceden]"));
	assert.equal(await t.d(girdi), "Dünya");
	gecti("iki girdi kipi ayrı; önceden yazılan metin canlı kipte gönderilmez ve kaybolmaz");
	// Durdurma ve süre aşımı
	await t.tikla(ornek("sonsuz-dongu"));
	await t.tus("F5");
	await t.bekle(t.q("[data-islem=durdur][aria-disabled=false]"));
	await t.tus("F5", 8);
	await t.bekle(`${t.q(".cpp-son")}?.innerText.includes("iptal edildi")`);
	await t.tus("F5");
	await t.bekle(`${t.q(".cpp-son")}?.innerText.includes("süresi aşıldı")`, 120);
	gecti("Shift+F5 durdurur; süre aşımı ayrı gösterilir");
	// Yazı boyutu ve panel
	await t.tikla(t.q("[aria-label='Yazı boyutu']"));
	await t.cek(join(ekran, "lab-yazi.png"));
	await t.tikla(t.q("[aria-label='Editör yazısını büyüt']"));
	await t.bekle(`getComputedStyle(document.querySelector(".cm-content")).fontSize === "15px"`);
	await t.d(`document.querySelector("[role=separator][aria-label='Sol panel genişliği']").focus()`);
	const once = await t.d(`${t.q("#cpp-sol")}.offsetWidth`);
	await t.gonder("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 });
	await t.bekle(`${t.q("#cpp-sol")}.offsetWidth > ${once}`);
	gecti("editör yazı boyutu ve sol panel genişliği değişir");
}

/** 0.7.8B: örnek ayrıntıları, "Girdiye koy" ve projedeki hazırlık örnekleri. */
async function anlatim(t) {
	await t.tikla(ornek("vector-kullanimi"));
	await t.bekle(t.q(".cpp-anlatim"));
	assert.equal(await t.d(`document.querySelectorAll(".cpp-anlatim > details[open]").length`), 0);
	await t.d(`document.querySelectorAll(".cpp-anlatim details").forEach((e) => { e.open = true; })`);
	await t.cek(join(ekran, "lab-anlatim.png"));
	assert.ok(await t.d(`(() => { const e = document.querySelector("#cpp-ornek-listesi"); return e.scrollWidth <= e.clientWidth + 1; })()`));
	await t.tikla(t.q("input[value=calisirken]"));
	const once = await t.d("__taklit.calisan?.length ?? 0");
	await t.tikla(t.metin("Girdiye koy"));
	await t.bekle(`${girdi} === "4 8 elma 15"`);
	assert.equal(await t.d("__taklit.calisan?.length ?? 0"), once);
	gecti("ayrıntılar kapalı başlar; Girdiye koy yalnız girdiyi değiştirir, program çalıştırmaz");
}

/** 0.7.9A: öğrenci dosyası açıkken (yalnız taklitte) derleme sonucu ile dosya durumunun tutarlılığı. */
async function serbest(t) {
	const { yeniDosya } = akis(t);
	const kod = "int main() { return yok; }\n";
	const isaret = `document.querySelectorAll(".cm-lintRange, .cm-lint-marker").length`;
	await yeniDosya("ilk");
	await t.bekle(`${acikDosya} === "ilk.cpp"`);
	await t.d(`document.querySelector(".cm-content").focus()`);
	await t.yaz(kod);
	// Yeniden adlandırılan dosya yeni adıyla derlenir.
	await t.tikla(t.metin("Yeniden adlandır"));
	await t.deger("#cpp-ad", "ikinci");
	await t.tus("Enter");
	await t.bekle(`${acikDosya} === "ikinci.cpp"`);
	await t.tus("F7");
	await t.bekle(t.q(".cpp-sorun"));
	assert.ok(await t.d(`${isaret} > 0`));
	gecti("yeniden adlandırılan dosya yeni adıyla derlenir");
	// Derleme sürerken yazılırsa eski konumlar işaretlenmez.
	await t.d("__taklit.derlemeMs = 600");
	await t.d(`document.querySelector(".cm-content").focus()`);
	await t.tus("F7");
	await t.yaz("\n\n");
	await t.bekle(t.q(".cpp-sorun"));
	await t.bekle(`document.body.innerText.includes("önceki metne ait")`);
	assert.equal(await t.d(isaret), 0);
	gecti("derleme sürerken değişen kodda eski hata konumu işaretlenmez, uyarı çıkar");
	// Başka dosyada eski sonucun uyarısı kalmaz.
	await t.d("__taklit.derlemeMs = 60");
	await yeniDosya("temiz");
	await t.bekle(`${acikDosya} === "temiz.cpp"`);
	assert.ok(!(await t.d(`document.body.innerText.includes("önceki metne ait")`)));
	gecti("dosya değişince önceki dosyanın uyarısı taşınmaz");
	await t.tikla(t.q("input[value=onceden]"));
	// Uyarı veren program ikinci kez çalıştırılınca derleme bilgisi silinmez.
	await t.tus("F5");
	await t.bekle(t.q(".cpp-stdout"));
	await t.tus("F5");
	await t.bekle(t.q(".cpp-stdout"));
	await t.tikla(t.metin("Sorunlar"));
	assert.ok(await t.d(`document.body.innerText.includes("Derleyici sorun bildirmedi")`));
	assert.equal(await t.d("__taklit.derlenen.length"), 3);
	gecti("değişmeyen kod yeniden derlenmez, derleme bilgisi durur");
	// Geri yükleme sürerken yazılan metin de kaydedilir.
	await t.tikla(t.metin("Sil"));
	await t.bekle(t.q(".cpp-geri-al"));
	await t.tikla(`[...document.querySelectorAll(".cpp-dosya")].find((b) => b.innerText === "ikinci.cpp")`);
	await t.bekle(`${acikDosya} === "ikinci.cpp"`);
	await t.d("__taklit.yavasGeri = 1500");
	await t.d(`${t.q(".cpp-cop")}.open = true`);
	await t.tikla(t.metin("Geri yükle"));
	await t.d(`document.querySelector(".cm-content").focus()`);
	await t.yaz("// araya giren\n");
	await t.bekle(`!${t.q(".cpp-cop")} && ${t.q(".cpp-kayit")}.innerText === "Kaydedildi"`);
	assert.ok(await t.d(`__taklit.d.taslaklar["cpp-ikinci"].code.includes("araya giren")`));
	gecti("geri yükleme sürerken yazılan metin kaybolmaz ve sürüm çakışması vermez");
}

/** 0.7.10D: şablon, geri alma, bulma ve sorunlar arasında gezinme düğmeleri. */
async function serbestYazma(t) {
	const kod = `document.querySelector(".cm-content").innerText`;
	await t.tikla(t.metin("Yeni dosya"));
	await t.deger("#cpp-ad", "sablon");
	await t.d(`${t.q(".cpp-temel input")}.click()`);
	await t.cek(join(ekran, "lab-yeni-dosya.png"));
	await t.tikla(t.metin("Oluştur"));
	await t.bekle(`${acikDosya} === "sablon.cpp"`);
	assert.match(await t.d(kod), /#include <iostream>[\s\S]*int main\(\)/);
	await t.tikla(t.metin("Yeni dosya"));
	assert.equal(await t.d(`${t.q(".cpp-temel input")}.checked`), true);
	await t.d(`${t.q(".cpp-temel input")}.click()`);
	await t.deger("#cpp-ad", "bos");
	await t.tikla(t.metin("Oluştur"));
	await t.bekle(`${acikDosya} === "bos.cpp"`);
	assert.equal((await t.d(kod)).trim(), "");
	gecti("boş dosya ya da temel program; seçim hatırlanır");
	await t.d(`document.querySelector(".cm-content").focus()`);
	await t.yaz("int main() { return yok; }\nint x() { return yok; }\n");
	await t.tikla(t.q("[aria-label='Geri al']"));
	assert.ok(!(await t.d(kod)).includes("main"));
	await t.tikla(t.q("[aria-label='Yinele']"));
	assert.ok((await t.d(kod)).includes("main"));
	await t.tikla(t.q("[aria-label='Bul ve değiştir']"));
	await t.bekle(t.q(".cm-search [name=replace]"));
	assert.match(await t.d(`${t.q(".cm-search")}.innerText`), /sonraki[\s\S]*tümünü değiştir/);
	await t.cek(join(ekran, "lab-bul.png"));
	await t.tus("Escape");
	assert.ok(await t.d(`!${t.q(".cm-search")} && !!${t.q(".cpp-ekran")}`));
	gecti("geri al, yinele, bul ve değiştir düğmeleri; Esc yalnız aramayı kapatır");
	// Biçimlendirme tek adımda geri alınır; geri alınınca sonraki adımların kodu değişmemiş olur.
	const onceki = await t.d(kod);
	await t.d(`document.querySelector(".cm-content").focus()`);
	await t.yaz("if (a) {\nb();\n");
	const bozuk = await t.d(kod);
	await t.tikla(t.q("[aria-label='Biçimlendir']"));
	await t.bekle(`(${kod}) !== ${JSON.stringify(bozuk)}`);
	await t.tikla(t.q("[aria-label='Geri al']"));
	assert.equal(await t.d(kod), bozuk);
	await t.tikla(t.q("[aria-label='Geri al']"));
	assert.equal(await t.d(kod), onceki);
	gecti("biçimlendirme girintiyi düzeltir ve geri alınır");
	await t.tus("F7");
	await t.bekle(t.q(".cpp-sorun"));
	await t.tus("F8");
	await t.bekle(`document.body.innerText.includes("Satır 1, Sütun 21")`);
	gecti("F8 sıradaki soruna gider");
	assert.match(await t.d(`${t.q(".cpp-sorun")}.innerText`), /Tanımlanmamış ad\.[\s\S]*use of undeclared identifier/);
	// Hata sayacı yalnız madde adını ve sayıyı tutar; kod ve ileti kayda girmez.
	assert.match(await t.d(`localStorage.getItem("hata-sayac-p1/cpp")`), /^\{"[a-z0-9-]+":\d+\}$/);
	await t.d(`${t.q(".cpp-hata-ayrinti")}.open = true`);
	assert.match(await t.d(`${t.q(".cpp-hata-ayrinti")}.innerText`), /Olası neden:[\s\S]*Hatalı örnek[\s\S]*Düzeltilmiş örnek/);
	await t.d(`${t.q(".cpp-hata-ayrinti")}.scrollIntoView()`);
	await t.cek(join(ekran, "lab-hata-rehberi.png"));
	await t.tikla(t.metin("Derse git: Değişkenler"));
	await t.bekle(`!${t.q(".cpp-ekran")} && ${t.q("h1")}?.innerText.includes("Değişken")`);
	assert.match(await t.d(`__taklit.d.taslaklar["cpp-bos"].code`), /yok/);
	gecti("hata rehberi açılır; derse giderken dosya kaydedilir");
}

/** 0.7.10B: örnek yerel derleyicide, kopyası WebAssembly ortamında; durma nedeni satırıyla. */
async function ortam(t) {
	const kimlik = `${t.q(".lab-kimlik")}.innerText`;
	assert.match(await t.d(kimlik), /Yerel derleyici · hazır örnek/);
	await t.tus("F7");
	await t.bekle("__taklit.ortamlar?.length === 1");
	await t.tikla(t.metin("Kopyala ve düzenle"));
	await t.bekle(`${kimlik}.includes("WebAssembly")`);
	await t.bekle(hazir);
	await t.tus("F7");
	await t.bekle("__taklit.ortamlar.length === 2");
	assert.deepEqual(await t.d("__taklit.ortamlar"), ["yerel", "wasi"]);
	gecti("değiştirilmemiş kopya da öğrenci dosyası sayılır ve güvenli ortama gider");
	await akis(t).yeniDosya("bolme");
	await t.bekle(`${acikDosya} === "bolme.cpp"`);
	await t.d(`document.querySelector(".cm-content").focus()`);
	await t.tikla(t.q("input[value=onceden]"));
	await t.d(`document.querySelector(".cm-content").focus()`);
	await t.yaz("int main() {\nint sifir = 0;\nreturn 1 / sifir;\n}\n");
	await t.tus("F5");
	await t.bekle(t.q(".cpp-tuzak"));
	assert.match(await t.d(`${t.q(".cpp-tuzak")}.innerText`), /Sıfıra bölme[\s\S]*3\. satıra git/);
	assert.ok(await t.d(`document.querySelectorAll(".cm-lintRange, .cm-lint-marker").length > 0`));
	assert.ok(!(await t.d(`${t.q(".cpp-cikti")}.innerText.includes("201")`)));
	await t.cek(join(ekran, "lab-tuzak.png"));
	await t.tikla(t.metin("3. satıra git"));
	assert.match(await t.d("document.body.innerText"), /Satır 3, Sütun/);
	gecti("durma nedeni Türkçe, satır editörde işaretli ve satıra gidiliyor");
	// 0.9.3: bitmeyen döngüde neden, hatırlatma, satır ve ders birlikte; satır işaretlenip kesinlik iddia edilmez.
	await akis(t).yeniDosya("dongu");
	await t.bekle(`${acikDosya} === "dongu.cpp"`);
	await t.d(`document.querySelector(".cm-content").focus()`);
	await t.yaz("int main() {\nfor (;;) {\n}\n}\n");
	await t.tus("F5");
	await t.bekle(t.q(".cpp-yardim"));
	assert.match(await t.d(`${t.q(".cpp-yardim")}.innerText`), /Hatırla:[\s\S]*2\. satıra git[\s\S]*Derse git/);
	await t.d(`${t.q(".cpp-yardim")}.scrollIntoView({ block: "center" })`);
	await t.cek(join(ekran, "lab-yardim.png"));
	await t.tikla(t.metin("2. satıra git"));
	assert.match(await t.d("document.body.innerText"), /Satır 2, Sütun/);
	gecti("bitmeyen döngüde kural tabanlı yardım: hatırlatma, satır ve ders bağlantısı");
}

/** 0.7.10B: öğrenci paketi yokken yalnız öğrenci dosyası çalışmaz. */
async function yalnizWasi(t) {
    // 0135: yerel paket isteğe bağlıdır; yokken hazır örnek de çalışır ve uyarı çıkmaz.
    await t.bekle(hazir);
    assert.ok(!(await t.d('document.body.innerText.includes("paketi bulunamadı")')));
    await t.tikla(t.q("input[value=onceden]"));
    await t.tus("F5");
    await t.bekle(t.q(".cpp-stdout"));
    await t.tikla(t.metin("Kopyala ve düzenle"));
    await t.bekle(hazir);
    await t.tikla(t.q("input[value=onceden]"));
    await t.tus("F5");
    await t.bekle(t.q(".cpp-stdout"));
    await t.tikla(ornek("raii"));
    await t.bekle(hazir);
    gecti("yalnız WASI ile dosya ve hazır örnek çalışır");
}

async function ogrenciPaketsiz(t) {
	await t.tikla(t.metin("Kopyala ve düzenle"));
	await t.bekle(`document.body.innerText.includes("Derleyici paketi kurulu değil")`);
	// Uyarıdan doğrudan Ayarlar → Bileşenler açılır, Esc ile laboratuvara dönülür (0135-B).
	await t.tikla(t.metin("Bileşenler bölümünü aç"));
	await t.bekle(`document.getElementById("pb-set-tab-bilesenler")?.getAttribute("aria-selected") === "true"`);
	await t.bekle(`document.querySelector('[data-bilesen="wasi"]')`);
	await t.tus("Escape");
	await t.bekle(`!document.getElementById("pb-set-tab-bilesenler")`);
	await t.tus("F5");
	assert.ok(!(await t.d(hazir)));
	assert.equal(await t.d("__taklit.derlenen.length"), 0);
	await t.cek(join(ekran, "lab-ogrenci-paketi-yok.png"));
	await t.tikla(ornek("raii"));
	await t.bekle(hazir);
	await t.tus("F5");
	await t.bekle(t.q(".cpp-stdout"));
	gecti("öğrenci paketi yokken dosya yerel derleyiciye gitmez, hazır örnek çalışır");
}

/** 0.7.9A: başlama olayı gelmeden başka örnek seçilirse laboratuvar kilitli kalmaz. */
async function yaris(t) {
	await t.bekle(`${ornek("raii")} && !${ornek("raii")}.disabled`);
	await t.d("__taklit.derlemeMs = 3000");
	await t.d(`(() => { document.querySelector("[data-islem=derle]").click(); ${ornek("raii")}.click(); })()`);
	await t.bekle(`${ornek("raii")}.getAttribute("aria-current") === "true" && ${hazir}`, 30);
	gecti("derleme başlarken örnek değiştirilince iş durur, düğmeler açık kalır");
}

async function hazirlik(t) {
	await t.git({ screen: "project", projectId: "cpp.proje.market-fisi", editor: "codemirror" });
	await t.bekle(t.q(".pb-cpp-hazirlik"));
	await t.d(`${t.q(".pb-cpp-hazirlik")}.scrollIntoView()`);
	await t.cek(join(ekran, "proje-hazirlik.png"));
	await t.tikla(t.metin("Laboratuvarda aç: Fiyat metnini kuruşa çevirme"));
	await t.bekle(`${ornek("fiyat-okuma")}?.getAttribute("aria-current") === "true"`);
	await t.tikla(t.metin("Projeye dön"));
	await t.bekle(t.q(".pb-cpp-hazirlik"));
	gecti("projeden hazırlık örneği açılır ve projeye dönülür");
}

/** 0.7.9: dil paketi yokken ya da bozukken dosyalar ve örnekler kullanılır, çalıştırma kapalıdır. */
async function paketsiz(t, baslik) {
	await t.bekle(`document.body.innerText.includes(${JSON.stringify(baslik)})`);
	for (const i of ["derle", "calistir"])
		assert.equal(await t.d(`${t.q(`[data-islem=${i}]`)}.getAttribute("aria-disabled")`), "true");
	await t.tikla(ornek("vector-kullanimi"));
	await t.bekle(`document.querySelector(".cm-content").innerText.includes("push_back")`);
	await akis(t).yeniDosya("paketsiz");
	await t.bekle(`${acikDosya} === "paketsiz.cpp"`);
	await t.d(`document.querySelector(".cm-content").focus()`);
	await t.yaz("// kalıcı\n");
	await t.tus("s", 2);
	await t.bekle(`${t.q(".cpp-kayit")}.innerText === "Kaydedildi"`);
	assert.ok(await t.d(`__taklit.d.taslaklar["cpp-paketsiz"].code.includes("kalıcı")`));
	await t.tus("F5");
	await sleep(200);
	assert.equal(await t.d("__taklit.calisan.length + __taklit.derlenen.length"), 0);
	await t.cek(join(ekran, `lab-paketsiz-${baslik.includes("bulunamadı") ? "yok" : "bozuk"}.png`));
	gecti(`"${baslik}" açıkça yazılır; örnek okuma ve dosya kaydı sürer, F5 bir şey çalıştırmaz`);
}

/** Yoğun liste: 40 dosya ve bütün örnek grupları açık; farklı ekran ve ölçeklerde taşma yok. */
async function boyutlar(t) {
	// Yoğun bilgisayarda editör ve dosya listesi geç gelir; ölçü ancak hepsi varken anlamlıdır.
	await t.bekle(`[".cpp-dosyalarim", ".cpp-hazir", "#cpp-sol", ".pb-editor-host"].every((s) => document.querySelector(s))`);
	for (const [w, h, olcek] of [
		[1920, 1080, 1], [1920, 1080, 1.25], [1920, 1080, 1.5], [2560, 1600, 1], [2560, 1600, 1.5], [2560, 1600, 2],
	]) {
		await t.boyut(Math.round(w / olcek), Math.round(h / olcek), olcek);
		await t.d(`document.querySelectorAll(".cpp-grup").forEach((g) => { g.open = true; })`);
		await sleep(300);
		const s = await t.d(`(() => {
			const k = (e) => document.querySelector(e).getBoundingClientRect();
			const kay = [...document.querySelectorAll(".cpp-kaydir")];
			return {
				sayfa: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight,
				dosyaUst: k(".cpp-dosyalarim").top, dosyaAlt: k(".cpp-dosyalarim").bottom, ornekAlt: k(".cpp-hazir").bottom, solAlt: k("#cpp-sol").bottom,
				kayan: kay.map((e) => e.scrollHeight > e.clientHeight), ornekBoy: kay[1].clientHeight, dosyaBoy: kay[0].clientHeight,
				editor: k(".pb-editor-host").height, yatay: kay.some((e) => e.scrollWidth > e.clientWidth + 1),
				tasan: [...document.querySelectorAll(".cpp-ekran .lab-dugme, .pb-status, .cpp-ekran .pb-tab, .cpp-girdi *")].filter((e) => e.offsetWidth && (e.getBoundingClientRect().right > innerWidth + 1)).map((e) => e.innerText),
			};
		})()`);
		const ad = `${w}x${h} %${olcek * 100}`;
		assert.ok(s.sayfa, `${ad} sayfa taşıyor`);
		assert.ok(s.ornekAlt <= s.solAlt + 1 && s.dosyaUst < h / olcek / 3, `${ad} ${JSON.stringify(s)}`);
		assert.deepEqual(s.kayan, [true, true], ad);
		assert.ok(s.ornekBoy > 120 && s.dosyaBoy > 90 && s.editor > 180, `${ad} ${JSON.stringify(s)}`);
		assert.ok(!s.yatay, `${ad} sol panel yatay kayıyor`);
		assert.deepEqual(s.tasan, [], ad);
		await t.cek(join(ekran, `lab-${w}x${h}-${olcek * 100}.png`));
	}
	gecti("6 ekran ve ölçekte taşma yok; dosyalar ve örnekler ayrı kayar");
}
const cok = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`ödev-${String(i + 1).padStart(2, "0")}`, "int main() {}\n"]));
const r = await Promise.allSettled([calistir(dosyalar), calistir(konsol), calistir(anlatim), calistir(hazirlik),
	calistir(function paketYok(t) { return paketsiz(t, "C++ dil paketi bulunamadı."); }, { paketHatasi: { tur: "paketYok", mesaj: "klasör yok" } }, false),
	calistir(function paketBozuk(t) { return paketsiz(t, "Dil paketi doğrulanamadı."); }, { paketHatasi: { tur: "paketBozuk", mesaj: "özet farklı" } }, false),
	calistir(serbest, { izin: true }), calistir(yaris), calistir(ortam, { izin: true }), calistir(serbestYazma, { izin: true }),
	calistir(yalnizWasi, { izin: true, paketHatasi: {tur:"paketYok", mesaj:"LLVM yok"} }, false),
	calistir(ogrenciPaketsiz, { izin: true, ogrenciHatasi: { tur: "wasiYok", mesaj: "klasör yok" } }),
	calistir(boyutlar, { dosyalar: cok })]);
for (const x of r) if (x.status === "rejected") console.log("KALDI ", x.reason);
process.exit(r.every((x) => x.status === "fulfilled") ? 0 : 1);
