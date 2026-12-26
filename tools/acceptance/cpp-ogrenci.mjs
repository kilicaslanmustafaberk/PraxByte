// 0.7.10B: öğrenci dosyasının gerçek masaüstünde uçtan uca kabulü. 0.9.6 ile
// ürün EXE'sinde, Program Files'a kurulu paketle çalışır:
//   node tools/test/calistir.mjs gizli --yalniz=cpp-ogrenci --exe=<praxbyte.exe>
// Bütün programlar bu depodaki sabit metinlerdir; profil ve geçici klasör sınamaya özeldir.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

/** 0.8.13: bu sınama önceden hazırlanan girdiyi kullanır; konsolun varsayılanı çalışırken yazmaktır. */
const ONCEDEN = `document.querySelector("input[value=onceden]:not(:disabled)")?.click()`;
const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const gecti = (m) => console.log(`GEÇTİ  ${m}`);
const is = mkdtempSync(join(tmpdir(), "pb-ogrenci-"));
const a = await cdpBaslat(exe, {
	env: { ...process.env, PRAXBYTE_AYAR_KLASORU: join(is, "ayar"), PRAXBYTE_VERI_KLASORU: join(is, "veri"), TEMP: is, TMP: is },
	udf: join(is, "web"),
});
const d = async (s) => (await a.deger(s)).ok;
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const dugme = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const bekle = async (s, ms = 20000) => {
	const son = Date.now() + ms;
	while (Date.now() < son) {
		if (await d(`!!(${s})`).catch(() => false)) return;
		await sleep(50);
	}
	throw Error(`Beklenen durum yok: ${s} · ${await d(`document.querySelector("#cpp-alt")?.innerText.slice(0, 400)`)}`);
};
const tikla = async (s) => {
	await bekle(`${s} && !${s}.disabled`);
	await d(`${s}.click()`);
	await sleep(100);
};
const VK = { F5: 116, F7: 118, Enter: 13 };
const tus = async (key, modifiers = 0) => {
	for (const type of ["keyDown", "keyUp"])
		await a.gonder("Input.dispatchKeyEvent", {
			type, key, code: key, windowsVirtualKeyCode: VK[key], modifiers,
			...(key === "Enter" && type === "keyDown" ? { text: "\r" } : {}),
		});
	await sleep(80);
};
const yaz = (text) => a.gonder("Input.insertText", { text });
const deger = (s, v) =>
	d(`(() => { const e = ${q(s)}; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); })()`);
const cek = async (ad) => {
	await sleep(250);
	const r = await a.gonder("Page.captureScreenshot", { format: "png" });
	writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64"));
};
const hazir = q("[data-islem=calistir][aria-disabled=false]");
const cikti = () => d(`${q(".cpp-cikti")}?.innerText`);
const surec = () => {
	const s = execFileSync("tasklist", ["/fo", "csv", "/nh"], { encoding: "utf8", windowsHide: true });
	return s.split(/\r?\n/).filter((x) => /praxbyte-wasi-kosucu|wasm-ld|"clang/i.test(x));
};
const yeniDosya = async (ad, kod) => {
	await tikla(dugme("Yeni dosya"));
	await deger("#cpp-ad", ad);
	await tikla(dugme("Oluştur"));
	await bekle(`${q(".cpp-dosya[aria-current=true]")}?.innerText === ${JSON.stringify(`${ad}.cpp`)}`);
	await d(`${q(".cm-content")}.focus()`);
	await yaz(kod);
	await bekle(hazir);
};
const program = (govde) => `#include <iostream>\n#include <string>\n#include <vector>\nint main() {\n${govde}\n}\n`;
const sure = () => d(`[...document.querySelectorAll("footer span, [class*=status] span")].map((e) => e.innerText).filter((x) => /^(Derleme|Çalışma) /.test(x)).join(" · ")`);

try {
	await bekle(q("form .pb-input"));
	await d(`${q("form .pb-input")}.focus()`);
	await yaz("Deneme");
	await bekle(`${q("form .pb-input")}.value === "Deneme"`);
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	await tikla(q('.pb-home [data-lab="cpp"]'));
	await bekle(q(".pb-guide"));
	await tikla(dugme("Öğreticiyi geç"));
	// Paketin ilk denetimi soğuk diskte yirmi saniyeyi aşabilir.
	await bekle(hazir, 90000);
	const paket = (await a.inv("cpp_durum")).ok;
	assert.equal(paket.kullaniciKodu, true, "bu EXE ogrenci-sinama özelliğiyle derlenmemiş");
	assert.equal(paket.ogrenciHata, null);

	await tikla(q("[data-ornek=iki-sayi-toplam]"));
	await d(ONCEDEN);
	await tus("F5");
	await bekle(q(".cpp-stdout"));
	// Yerel program Windows satır sonu (\r\n), WebAssembly programı \n yazar.
	const yerel = (await d(`${q(".cpp-stdout")}.innerText`)).replaceAll("\r\n", "\n");
	console.log("yerel ", await sure());
	assert.match(await d(`${q(".lab-kimlik")}.innerText`), /Yerel derleyici/);
	await tikla(dugme("Kopyala ve düzenle"));
	// Eski örneğin Çalıştır düğmesi de etkin olabilir. Dosya geçişini doğrula.
	await bekle(`${q(".cpp-dosya[aria-current=true]")} && ${q(".lab-kimlik")}?.innerText.includes("WebAssembly") && !${q(".cpp-stdout")} && ${hazir}`);
	await d(ONCEDEN);
	await bekle(`${q("input[value=onceden]")}?.checked && ${hazir}`);
	await tus("F5");
	await bekle(q(".cpp-stdout"));
	assert.equal(await d(`${q(".cpp-stdout")}.innerText`), yerel);
	assert.match(await d(`${q(".lab-kimlik")}.innerText`), /WebAssembly/);
	console.log("wasi 1", await sure());
	await cek("ogrenci-kopya");
	gecti("hazır örnek ve düzenlenebilir kopyası iki ayrı ortamda aynı çıktıyı verir");

	const oturumlar = (await a.inv("profile_active")).ok.session;
	const dis = await a.deger(`(async () => {
		const inv = window.__TAURI_INTERNALS__.invoke;
		const s = ${JSON.stringify(oturumlar)};
		const dene = (k, x) => inv(k, { session: s, ...x }).then(() => "kabul", (e) => e.tur);
		const w = await inv("workspace_load", { session: s });
		const sonuc = {};
		for (let o = 1; o < 40; o++) {
			const r = await dene("cpp_derle", { oturum: o, kaynak: "int main() { return 0; }\\n" });
			sonuc[r] = (sonuc[r] ?? 0) + 1;
		}
		return sonuc;
	})()`);
	assert.deepEqual(dis.ok, { kapali: 39 });
	gecti("yerel derleyici komutu öğrenci metnini hiçbir oturumda kabul etmez");

	await yeniDosya("Türkçe-ğüşİ", program(`  std::string ad;\n  std::getline(std::cin, ad);\n  std::cout << "Şu an: " << ad << "\\n";`));
	await d(ONCEDEN);
	await deger("#cpp-girdi", "Çağrı Öğütçü");
	await d(ONCEDEN);
	await tus("F5");
	await bekle(`${q(".cpp-stdout")}?.innerText.includes("Şu an: Çağrı Öğütçü")`);
	console.log("wasi 2", await sure());
	gecti("Türkçe dosya adı, girdi ve çıktı");

	await yeniDosya("sınır", program("  std::vector<int> v{1, 2, 3};\n  std::cout << \"başladı\" << std::endl;\n  std::size_t i = 7;\n  return v[i];"));
	await d(ONCEDEN);
	await tus("F5");
	await bekle(q(".cpp-tuzak"));
	assert.match(await cikti(), /başladı[\s\S]*Dizi sınırının dışına/);
	console.log("tuzak ", (await d(`${q(".cpp-tuzak")}.innerText`)).replaceAll("\n", " | "));
	await cek("ogrenci-tuzak");
	gecti("vector sınırı aşılınca program durur, neden Türkçe yazılır");

	await yeniDosya("bölme", "#include <iostream>\nint main() {\n  int bolen = 0;\n  std::cin >> bolen;\n  std::cout << 10 / bolen;\n}\n");
	await d(ONCEDEN);
	await deger("#cpp-girdi", "0");
	await d(ONCEDEN);
	await tus("F5");
	await bekle(q(".cpp-tuzak"));
	assert.match(await d(`${q(".cpp-tuzak")}.innerText`), /Sıfıra bölme[\s\S]*5\. satıra git/);
	gecti("sıfıra bölme doğru satırı gösterir");

	await yeniDosya("hatalı", "#include <windows.h>\nint main() {\n  Sleep(5);\n}\n");
	await tus("F7");
	await bekle(q(".cpp-sorun"));
	assert.match(await d(`${q(".cpp-sorun")}.innerText`), /Satır 1/);
	await cek("ogrenci-desteklenmeyen");
	assert.match(await d(`${q(".cpp-sorun")}.innerText`), /Bu ortamda olmayan bir özellik/);
	gecti("desteklenmeyen başlık derleme hatası olarak açıklanır");

	await yeniDosya("gövdesiz", "int kare(int x);\nint main() { return kare(2); }\n");
	await tus("F7");
	await bekle(q(".cpp-sorun"));
	assert.match(await d(`${q(".cpp-sorun")}.innerText`), /bağlayıcı hatası[\s\S]*undefined symbol: kare\(int\)/);
	await yeniDosya("mainsiz", "int Main() { return 0; }\n");
	await tus("F7");
	await bekle(`${q(".cpp-sorun")}?.innerText.includes("main fonksiyonu yok")`);
	await cek("ogrenci-main-yok");
	gecti("bağlayıcı hataları ve eksik main Türkçe açıklanır");

	await yeniDosya("döngü", program("  int n = 0;\n  while (true) { n = (n + 1) % 1000; }"));
	await d(ONCEDEN);
	await tus("F5");
	await bekle(`${q(".cpp-durum-calisiyor")} && ${q("[data-islem=durdur][aria-disabled=false]")}`);
	await sleep(300);
	const t0 = Date.now();
	await tus("F5", 8);
	await bekle(q(".cpp-durum-durduruldu"));
	console.log("durdurma", Date.now() - t0, "ms");
	await d(ONCEDEN);
	await tus("F5");
	await bekle(q(".cpp-durum-sinir"), 30000);
	assert.match(await cikti(), /süresi aşıldı/);
	gecti("bitmeyen döngü Shift+F5 ile durur; bırakılırsa süre sınırı durdurur");

	await yeniDosya("sohbet", program(`  int toplam = 0, x;\n  std::cout << "Sayı: " << std::flush;\n  while (std::cin >> x) { toplam += x; std::cout << "Toplam " << toplam << "\\nSayı: " << std::flush; }\n  std::cout << "bitti\\n";`));
	await tikla(q("input[value=calisirken]"));
	await tus("F5");
	await bekle(q("#cpp-canli-girdi"));
	for (const [s, b] of [["5", "Toplam 5"], ["12", "Toplam 17"]]) {
		await deger("#cpp-canli-girdi", s);
		await d(`${q("#cpp-canli-girdi")}.focus()`);
		await tus("Enter");
		await bekle(`${q(".cpp-canli")}.innerText.includes(${JSON.stringify(b)})`);
	}
	await tikla(dugme("Girdiyi bitir"));
	await bekle(`${q(".cpp-canli")}.innerText.includes("bitti")`);
	await cek("ogrenci-canli");
	gecti("çalışırken yazılan girdi satır satır işlenir");
	await tikla(q("input[value=onceden]"));

	// 0.9.5: boş ve uzun dosya, ad kuralı, mantık hatası, art arda çalıştırma ve derlerken iptal.
	await yeniDosya("bos", " ");
	await tus("F7");
	await bekle(q(".cpp-sorun"));
	assert.match(await d(`${q(".cpp-sorun")}.innerText`), /main fonksiyonu yok/);
	gecti("boş dosya çökmez; main eksikliği söylenir");

	await tikla(dugme("Yeni dosya"));
	await deger("#cpp-ad", "iki kelime");
	await d(`${dugme("Oluştur")}.click()`);
	await bekle(`document.body.innerText.includes("boşluk ve nokta kullanılamaz")`);
	await deger("#cpp-ad", "uzun_ğüş-1");
	await tikla(dugme("Oluştur"));
	await bekle(`${q(".cpp-dosya[aria-current=true]")}?.innerText === "uzun_ğüş-1.cpp"`);
	gecti("adında boşluk olan dosya açıklamayla reddedilir; Türkçe harf, tire ve alt çizgi kabul edilir");
	const satirlar = Array.from({ length: 1200 }, (_, i) => i % 7);
	await d(`${q(".cm-content")}.focus()`);
	await yaz(program(`  int t = 0;\n${satirlar.map((x) => `  t += ${x};`).join("\n")}\n  std::cout << "uzun " << t << "\\n";`));
	await bekle(hazir);
	await d(ONCEDEN);
	await tus("F5");
	await bekle(`${q(".cpp-stdout")}?.innerText.includes("uzun ${satirlar.reduce((x, y) => x + y, 0)}")`, 60000);
	gecti(`1200 satırlık dosya çalışır (${await sure()})`);

	await yeniDosya("mantık", program("  int en = 8, boy = 3;\n  std::cout << \"Alan: \" << en + boy << \"\\n\";"));
	await d(ONCEDEN);
	for (let i = 0; i < 5; i++) {
		await tus("F5");
		await sleep(150);
		await bekle(hazir, 30000);
		assert.match(await d(`${q(".cpp-stdout")}?.innerText`), /^Alan: 11\s*$/, `${i + 1}. çalıştırma`);
	}
	assert.equal(await d(`!!${q(".cpp-sorun")}`), false, "mantık hatası derleme hatası gibi gösterilmez");
	gecti("mantık hatalı program derlenir ve yazıldığı gibi çalışır; art arda beş çalıştırma aynı çıktıyı verir");

	await d(`${q(".cm-content")}.focus()`);
	await yaz("// değişti\n");
	await bekle(hazir);
	await tus("F5");
	await tus("F5", 8);
	await bekle(hazir, 30000);
	await sleep(500);
	assert.deepEqual(surec(), []);
	await tus("F5");
	await bekle(`${q(".cpp-stdout")}?.innerText.includes("Alan: 11")`, 30000);
	gecti("derlerken iptal süreç bırakmaz; ardından program yeniden çalışır");

	// Bitirme projeleri: gerçek değerlendirme, gerçek derleyici.
	const oku = (ad) => readFileSync(join(import.meta.dirname, `../../crates/cpplab/ornekler/${ad}.cpp`), "utf8").replace(/\r\n/g, "\n");
	const PROJE = {
		"cpp.proje.market-fisi": ["proje-market-fisi", [/\b10\b/, "11"]],
		"cpp.proje.ogrenci-notlari": ["proje-ogrenci-notlari", [/\b50\b/, "51"]],
		"cpp.proje.envanter": ["proje-envanter", [/0(?=;)/, "1"]],
	};
	const kaydet = async (id, code) => {
		const r = await a.deger(`(async () => { const inv = window.__TAURI_INTERNALS__.invoke; const s = ${JSON.stringify(oturumlar)};
			const w = await inv("workspace_load", { session: s });
			return inv("draft_save", { session: s, revision: w.revision, draft: { id: ${JSON.stringify(id)}, code: ${JSON.stringify(code)}, context: { language: "cpp", step: 0, view: { anchor: { line: 1, column: 1 }, head: { line: 1, column: 1 }, scrollTop: 0 } } } }); })()`);
		assert.ok(!r.hata, JSON.stringify(r.hata));
	};
	await tikla(q('[aria-label^="Ana sayfa"], .pb-rail button'));
	await bekle(`!${q(".cpp-ekran")}`);
	for (const [id, [ornek]] of Object.entries(PROJE)) await kaydet(`cpp-${ornek}`, oku(ornek));
	await kaydet("cpp-boş-main", "int main() {}\n");
	for (const [id, [ornek]] of Object.entries(PROJE)) {
		await d(`sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify({ screen: "project", projectId: id, editor: "codemirror" }))})`);
		await a.gonder("Page.reload", {});
		await bekle(`${q(".pb-cpp-denetim select option")}`);
		const kos = async (dosya) => {
			await deger(".pb-cpp-denetim select", `cpp-${dosya}`);
			const t = Date.now();
			await tikla(dugme("Tümünü değerlendir"));
			await bekle(`!${dugme("Durdur")} && ${q(".pb-cpp-sonuc")}`, 90000);
			return [await d(`${q(".pb-cpp-denetim output")}.innerText`), Date.now() - t];
		};
		const [iyi, ms] = await kos(ornek);
		assert.match(iyi, /hepsi doğru/, `${id}: ${iyi}`);
		const [kotu] = await kos("boş-main");
		assert.match(kotu, /beklenen sonucu vermedi/, `${id}: ${kotu}`);
		if (ornek === "proje-market-fisi") {
			await d(`${q(".pb-cpp-denetim")}.scrollIntoView()`);
			await cek("ogrenci-degerlendirme");
		}
		gecti(`${id}: örnek çözüm geçer, boş program kalır (${ms} ms)`);
	}

	// Program çalışırken uygulama kapanır.
	await d(`sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify({ screen: "cpplab", editor: "codemirror" }))})`);
	await a.gonder("Page.reload", {});
	const dongu = `[...document.querySelectorAll(".cpp-dosya")].find((b) => b.innerText === "döngü.cpp")`;
	await tikla(dongu);
	await bekle(hazir);
	await d(ONCEDEN);
	await tus("F5");
	await bekle(q(".cpp-durum-calisiyor"));
	console.log("çalışırken kapanış", await cdpCikis(a), "ms");
	await sleep(500);
	assert.deepEqual(surec(), []);
	const kalan = join(is, "PraxByte-Cpp");
	assert.deepEqual(existsSync(kalan) ? readdirSync(kalan) : [], []);
	gecti("program çalışırken kapanınca süreç ve geçici dosya kalmaz");
} catch (e) {
	await cek("ogrenci-hata").catch(() => {});
	throw e;
} finally {
	if (!a.cikti()) await cdpCikis(a);
}
