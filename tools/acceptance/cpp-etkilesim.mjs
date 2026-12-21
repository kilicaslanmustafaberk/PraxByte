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
/** Toplu girdi kutusunu React'in göreceği biçimde doldurur. */
const girdiYaz = (t) =>
	d(
		`(()=>{const t=${q("#cpp-girdi")};const s=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;s.call(t,${JSON.stringify(t)});t.dispatchEvent(new Event('input',{bubbles:true}));return true})()`,
	);
const tamam = (m) => console.log(`GEÇTİ  ${m}`);

try {
	await wait(q("form .pb-input"));
	await input("Etkileşim Çığ");
	await click("form button[type=submit]");
	await click("#welcome + p + div button:last-child");
	await wait(q(".pb-home"));
	await button("C++ laboratuvarı");
	await wait(q(".cpp-ekran"));
	await wait(q(".pb-guide"));
	await button("Öğreticiyi geç");
	await hazir();

	// 1. Toplu kip değişmeden çalışır (varsayılan kapalı).
	assert.equal(await d(`${q(".cpp-etkilesim-secim input")}.checked`), false);

	// 2. Çalışırken bir satır: istem görünür, Türkçe ad gönderilir, sonuç canlı gelir.
	await click("[data-ornek=merhaba]");
	await d(`${q(".cpp-etkilesim-secim input")}.click()`);
	await girdiYaz("");
	assert.equal(await d(`${q(".cpp-etkilesim-secim input")}.checked`), true);
	await key("F5", 116);
	await wait(q("#cpp-canli-girdi"), 400);
	await wait(
		`document.querySelector('.cpp-canli-giris label')?.innerText.includes('bekliyor')`,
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
	await d(
		`Array.from(document.querySelectorAll('.cpp-grup')).forEach(g=>g.open=true)`,
	);
	await click("[data-ornek=vector-kullanimi]");
	await girdiYaz("4 8");
	await key("F5", 116);
	await wait(q("#cpp-canli-girdi"), 400);
	await satirGonder("15 16");
	await satirGonder("23 42");
	await sleep(300);
	assert.equal(await d(`${canli}?.includes('Okunan')`), false);
	await button("Girdiyi bitir");
	await wait(`${canli}?.includes('Toplam: 108')`, 100);
	await wait(`${q(".cpp-son")}?.innerText.includes('Çıkış kodu 0')`);
	await shot("etkilesim-cok-satir");
	tamam("İlk girdi + iki canlı satır + Girdiyi bitir: Toplam 108");

	// 4. Girdi beklerken durdurma.
	await click("[data-ornek=merhaba]");
	await girdiYaz("");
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
	await wait(`${q(".cpp-son")}`, 200);
	const son = await d(`${q(".cpp-son")}.innerText`);
	assert.match(son, /süresi aşıldı/);
	await shot("etkilesim-cpu");
	tamam(`Sonsuz döngü etkileşimli kipte de CPU sınırında durdu: ${son}`);

	// 6. Tekrar çalıştırma: aynı program art arda 5 kez.
	await click("[data-ornek=merhaba]");
	await girdiYaz("");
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
