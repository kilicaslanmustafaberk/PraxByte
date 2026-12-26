// 0.7.3D–0.7.4B arayüz kabulü: C++ dosya işlemleri, hazır örnek kütüphanesi ve dersten
// laboratuvara geçiş. Üretim EXE'si geçici profille açılır; yalnız uygulamanın kendi sabit
// örnekleri çalışır. Kullanım: node tools/acceptance/cpp-dosya-ders.mjs <exe> <ekran-klasörü>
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
import { ORNEK_BILGI } from "../../apps/desktop/src/cpplab/bicim.ts";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

/** 0.8.13: bu sınama önceden hazırlanan girdiyi kullanır; konsolun varsayılanı çalışırken yazmaktır. */
const ONCEDEN = `document.querySelector("input[value=onceden]:not(:disabled)")?.click()`;
const exe = resolve(process.argv[2]);
const shots = resolve(process.argv[3]);
mkdirSync(shots, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-cpp-dosya-"));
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
		`Beklenen durum yok: ${s} · ${await d("document.body.innerText.slice(0,200)").catch(() => "")}`,
	);
}
async function hit(s) {
	await wait(`${s} && !${s}.disabled`);
	await d(`${s}.click()`).catch(() => {});
	await sleep(140);
}
const click = (s) => hit(q(s));
const button = (t) => hit(byText(t));
const inv = async (c, args = {}) => {
	const r = await a.inv(c, args);
	if (r.hata !== undefined) throw Error(JSON.stringify(r.hata));
	return r.ok;
};
async function key(k, code, modifiers = 0) {
	for (const type of ["keyDown", "keyUp"])
		await a.gonder("Input.dispatchKeyEvent", {
			type,
			key: k,
			code: k.length === 1 ? `Key${k.toUpperCase()}` : k,
			windowsVirtualKeyCode: code,
			modifiers,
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
async function ad(t) {
	await d(`${q("#cpp-ad")}.select()`);
	await input(t);
}
/** 0.7.8A: ad kutusu yalnız "Yeni dosya" veya "Yeniden adlandır" ile açılır. */
async function yeniDosya(t) {
	await button("Yeni dosya");
	await ad(t);
	await button("Oluştur");
}
async function adlandir(t) {
	await button("Yeniden adlandır");
	await ad(t);
	await button("Adı değiştir");
}
const ws = async () =>
	inv("workspace_load", { session: (await inv("profile_active")).session });
const cppIds = async () =>
	(await ws()).drafts
		.map((x) => x.id)
		.filter((i) => i.startsWith("cpp-"))
		.sort();
const cop = async () =>
	(
		await inv("cpp_file_trash", {
			session: (await inv("profile_active")).session,
		})
	).map((x) => x.id);
const sonuc = [];
const tamam = (m) => {
	sonuc.push(m);
	console.log(`GEÇTİ  ${m}`);
};

async function gorunumeGit(v) {
	await d(
		`(sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(v))}), location.reload(), true)`,
	).catch(() => {});
	await sleep(900);
	for (let i = 0; i < 100; i++) {
		const v2 = await a.deger("document.readyState").catch(() => ({}));
		if (v2.ok === "complete") break;
		await sleep(100);
	}
}

try {
	await wait(q("form .pb-input"));
	await input("Kabul Çığ");
	await click("form button[type=submit]");
	await click("#welcome + p + div button:last-child");
	await wait(q(".pb-home"));
	await click('.pb-home [data-lab="cpp"]');
	await wait(q(".cpp-ekran"));
	await wait(q(".pb-guide"));
	await button("Öğreticiyi geç");
	const t0 = Date.now();
	await wait(q("[data-islem=derle][aria-disabled=false]"), 1500);
	console.log(`dil paketi doğrulama ve oturum: ${Date.now() - t0} ms`);

	// --- Hazır örnek kütüphanesi: gruplar ve gerçek çalışma
	const gruplar = await d(
		"Array.from(document.querySelectorAll('.cpp-grup > summary')).map(s=>s.innerText)",
	);
	// Proje çözümleri listede kendiliğinden görünmez; beklenen sayılar örnek bilgisinden hesaplanır.
	const gorunen = Object.values(ORNEK_BILGI).filter(
		(b) => b.grup !== "Proje çözümleri",
	);
	assert.equal(gruplar.length, new Set(gorunen.map((b) => b.grup)).size);
	const sayi = await d("document.querySelectorAll('[data-ornek]').length");
	assert.equal(sayi, gorunen.length);
	tamam(`Kütüphane ${sayi} örnek, ${gruplar.length} grup`);
	await d(`${q(".cpp-grup")}.open=true`);
	await click("[data-ornek=iki-sayi-toplam]");
	await d(ONCEDEN);
	await wait(`${q("#cpp-girdi")}.value==='17 25'`);
	await d(ONCEDEN);
	await key("F5", 116);
	await wait(`${q(".cpp-stdout")}?.innerText.includes('Toplam: 42')`);
	await shot("kutuphane");
	tamam("İki sayının toplamı örnek girdisiyle çalıştı (Toplam: 42)");
	await d(
		`Array.from(document.querySelectorAll('.cpp-grup')).forEach(g=>g.open=true)`,
	);
	await click("[data-ornek=raii]");
	await d(ONCEDEN);
	await key("F5", 116);
	await wait(
		`${q(".cpp-stdout")}?.innerText.includes('Kaynak kapatıldı: dosya-1')`,
	);
	await shot("basarili-calisma");
	tamam("RAII örneği gerçek derleyiciyle çalıştı");

	// --- Dosya işlemleri
	await click("[data-ornek=iki-sayi-toplam]");
	await button("Kopyala ve düzenle");
	await wait(q(".cpp-dosya[aria-current=true]"));
	await shot("yeni-dosya");
	await wait(q(".cm-content[contenteditable=true]"));
	await d(`${q(".cm-content")}.focus()`);
	await input("// çalışma notu\n");
	// Otomatik kayıt beklenmeden yeniden adlandırma: önce kayıt yapılmalı.
	await adlandir("Toplam_ödev");
	await wait(
		`${q(".cpp-dosya[aria-current=true]")}?.innerText==='Toplam_ödev.cpp'`,
	);
	let ids = await cppIds();
	assert.deepEqual(ids, ["cpp-Toplam_ödev"]);
	assert.ok(
		(await ws()).drafts
			.find((x) => x.id === "cpp-Toplam_ödev")
			.code.includes("çalışma notu"),
	);
	await shot("yeniden-adlandirma");
	tamam("Kaydedilmemiş değişiklikle yeniden adlandırma; Türkçe ad");

	await yeniDosya("toplam_ÖDEV");
	await wait("document.body.innerText.includes('zaten var')");
	await yeniDosya("a.b");
	await wait(
		"document.body.innerText.includes('boşluk ve nokta kullanılamaz')",
	);
	await button("Vazgeç");
	await adlandir("TOPLAM_ödev");
	await wait(
		`${q(".cpp-dosya[aria-current=true]")}?.innerText==='TOPLAM_ödev.cpp'`,
	);
	tamam(
		"Büyük-küçük harf çakışması ve geçersiz ad reddedildi; harf büyüklüğü değişikliği serbest",
	);

	await yeniDosya("ikinci");
	await wait("document.querySelectorAll('.cpp-dosya').length===2");
	// Hızlı dosya geçişi
	for (let i = 0; i < 4; i++) {
		await click(".cpp-ornekler .cpp-dosya:not([aria-current=true])");
	}
	await wait(q(".cpp-dosya[aria-current=true]"));
	tamam("Hızlı dosya geçişi");

	// Açık dosyayı silme → geri al
	const acik = await d(`${q(".cpp-dosya[aria-current=true]")}.innerText`);
	await button("Sil");
	await wait(q(".cpp-geri-al"));
	assert.equal((await cppIds()).length, 1);
	assert.deepEqual(await cop(), [`cpp-${acik.replace(/\.cpp$/, "")}`]);
	await shot("silme");
	await hit(`${q(".cpp-geri-al")}.querySelector('button')`);
	await wait(
		`${q(".cpp-dosya[aria-current=true]")}?.innerText===${JSON.stringify(acik)}`,
	);
	assert.equal((await cppIds()).length, 2);
	tamam("Açık dosyayı silme ve Geri al");

	// Çöp kutusundan geri yükleme ve kalıcı silme
	await button("Sil");
	await wait(q(".cpp-cop"));
	await d(`${q(".cpp-cop")}.open=true`);
	await shot("cop-kutusu");
	await button("Geri yükle");
	await wait(`!${q(".cpp-cop")}`);
	assert.equal((await cppIds()).length, 2);
	await click(".cpp-ornekler .cpp-dosya");
	await button("Sil");
	await wait(q(".cpp-cop"));
	await d(`${q(".cpp-cop")}.open=true`);
	await button("Kalıcı sil");
	await button("Eminim, kalıcı sil");
	await wait(`!${q(".cpp-cop")}`);
	assert.deepEqual(await cop(), []);
	assert.equal((await cppIds()).length, 1);
	tamam("Çöp kutusundan geri yükleme ve iki adımlı kalıcı silme");

	// Son dosyaya dönüş: dosya açıkken ana sayfaya çık ve geri gel.
	await click(".cpp-ornekler .cpp-dosya");
	const son = await d(`${q(".cpp-dosya[aria-current=true]")}.innerText`);
	await gorunumeGit({ screen: "start" });
	await wait(q(".pb-home"));
	await click('.pb-home [data-lab="cpp"]');
	await wait(
		`${q(".cpp-dosya[aria-current=true]")}?.innerText===${JSON.stringify(son)}`,
	);
	tamam(`Son kullanılan dosyaya dönüş (${son})`);

	// --- Dersten laboratuvara geçiş ve geri dönüş
	await gorunumeGit({ screen: "lessons", lesson: "cpp.c02-cin" });
	// Uygulama bölümü geç yüklenir ve sayfayı uzatır; konum o geldikten sonra ölçülür.
	await wait(`${q("[data-cpp-ornek=iki-sayi-toplam]")} && ${q(".pb-et")}`);
	await d(
		`${q("[data-cpp-ornek=iki-sayi-toplam]")}.scrollIntoView({block:'center'})`,
	);
	await sleep(200);
	const y = await d(`${q(".pb-lessons")}.scrollTop`);
	assert.ok(y > 50);
	await shot("ders-baglantisi");
	await click("[data-cpp-ornek=iki-sayi-toplam]");
	await wait(q(".cpp-dersten"));
	await wait(q("[data-ornek=iki-sayi-toplam][aria-current=true]"));
	await d(ONCEDEN);
	assert.equal(await d(`${q("#cpp-girdi")}.value`), "17 25");
	// Dersten açılınca kullanıcının dosyası değil, dersin örneği açılır; dosya korunur.
	assert.equal((await cppIds()).length, 1);
	await wait(q("[data-islem=calistir][aria-disabled=false]"));
	await d(ONCEDEN);
	await key("F5", 116);
	await wait(`${q(".cpp-stdout")}?.innerText.includes('Toplam: 42')`);
	await shot("dersten-laboratuvar");
	tamam("Dersten laboratuvara geçiş, kaynak ders şeridi ve çalışma");
	await button("Derse dön");
	await wait(`${q("[data-cpp-ornek=iki-sayi-toplam]")} && ${q(".pb-et")}`);
	await sleep(400);
	const y2 = await d(`${q(".pb-lessons")}.scrollTop`);
	assert.ok(Math.abs(y2 - y) <= 4, `kaydırma ${y} → ${y2}`);
	tamam(`Derse dönüşte kaydırma konumu korundu (${y} → ${y2})`);

	// --- 0.7.5A bitirme projesi: görev sayfası, sırayla açılan yardım, örnek çözüm
	await gorunumeGit({
		screen: "project",
		projectId: "cpp.proje.market-fisi",
		editor: "codemirror",
	});
	await wait(
		`${q(".pb-cpp-project h1")}?.innerText==='Market fişi hesaplayıcı'`,
	);
	const basliklar = await d(
		"Array.from(document.querySelectorAll('.pb-cpp-project h2')).map(h=>h.innerText)",
	);
	for (const h of [
		"Senaryo",
		"Gereksinimler",
		"Veri ve sınırlar",
		"Ara hedefler",
		"Yardım",
	])
		assert.ok(basliklar.includes(h), h);
	assert.equal(await d(`!!${byText("Örnek çözümü laboratuvarda aç")}`), false);
	await shot("bitirme-projesi");
	for (let i = 1; i <= 6; i++)
		await hit(
			`Array.from(document.querySelectorAll('button')).find(b=>b.innerText.startsWith('${i}. yardımı aç'))`,
		);
	await wait(`${q(".pb-project-help[open] pre, .pb-project-help[open] code")}`);
	tamam(
		`Bitirme projesi sayfası: ${basliklar.length} bölüm, 6 yardım düzeyi sırayla açıldı`,
	);
	await button("Örnek çözümü laboratuvarda aç");
	await wait(q(".cpp-dersten"));
	assert.match(
		await d(`${q(".cpp-dersten")}.innerText`),
		/Projeden açıldı: Market fişi/,
	);
	await wait(
		q(
			"[data-ornek=proje-market-fisi][aria-current=true], [data-ornek=proje-market-fisi]",
		),
	);
	await d(ONCEDEN);
	await wait(`${q("#cpp-girdi")}.value.startsWith('4')`);
	await wait(q("[data-islem=calistir][aria-disabled=false]"), 600);
	await d(ONCEDEN);
	await key("F5", 116);
	await wait(
		`${q(".cpp-stdout")}?.innerText.includes('Genel toplam: 567.80 TL')`,
		600,
	);
	await shot("proje-ornek-cozum");
	tamam("Örnek çözüm laboratuvarda çalıştı (Genel toplam: 567.80 TL)");
	await button("Projeye dön");
	await wait(
		`${q(".pb-cpp-project h1")}?.innerText==='Market fişi hesaplayıcı'`,
	);
	await wait(q(".pb-cpp-project-actions"));
	tamam("Projeye dönüş");
	await click('.pb-rail-item[aria-label="Ana sayfa"]');
	await wait(q(".pb-home"));
	await click('.pb-home [data-lab="cpp"]');
	await wait(q("[data-ornek]"));
	assert.equal(await d(`!!${q("[data-ornek=proje-market-fisi]")}`), false);
	tamam("Proje çözümü laboratuvar listesinde kendiliğinden görünmüyor");

	// Laboratuvar ekranından çıkış ve geçici iş klasörü
	console.log("çıkış ms", await cdpCikis(a));
	assert.equal(a.cikti()?.kod, 0);
	assert.deepEqual(readdirSync(join(work, "PraxByte-Cpp")).length, 0);
	tamam("Çıkış kodu 0, geçici iş klasörü boş");
} finally {
	if (!a.cikti()) {
		await shot("hata").catch(() => {});
		console.log("test çıkışı", await cdpCikis(a));
	}
	try {
		rmSync(work, { recursive: true, force: true });
	} catch {}
}
console.log(`Sonuç: ${sonuc.length} kontrol geçti`);
