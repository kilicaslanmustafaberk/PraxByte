// 0.7.6A arayüz denetimi: C++ laboratuvarı, etkileşimli konsol ve bitirme projesi sayfası
// 1920×1080 ve 2560×1600 görünümlerinde yatay taşma olmadan açılır mı? Geçici profil kullanılır.
// Kullanım: node tools/acceptance/cpp-cozunurluk.mjs <exe> <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe = resolve(process.argv[2]);
const shots = resolve(process.argv[3]);
mkdirSync(shots, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "pb-cpp-cozunurluk-"));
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
	throw Error(`Beklenen durum yok: ${s}`);
}
async function hit(s) {
	await wait(`${s} && !${s}.disabled`);
	await d(`${s}.click()`).catch(() => {});
	await sleep(160);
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
		});
	await sleep(90);
}
const boyutlar = [
	[1920, 1080],
	[2560, 1600],
];
async function denetle(ad) {
	for (const [w, h] of boyutlar) {
		await a.gonder("Emulation.setDeviceMetricsOverride", {
			width: w,
			height: h,
			deviceScaleFactor: 1,
			mobile: false,
		});
		await sleep(500);
		const tasma = await d(
			"document.documentElement.scrollWidth - document.documentElement.clientWidth",
		);
		assert.ok(tasma <= 0, `${ad} ${w}×${h} yatay taşma ${tasma} px`);
		const r = await a.gonder("Page.captureScreenshot", { format: "png" });
		writeFileSync(
			join(shots, `${ad}-${w}x${h}.png`),
			Buffer.from(r.result.data, "base64"),
		);
		console.log(`GEÇTİ  ${ad} ${w}×${h}: yatay taşma yok`);
	}
	await a.gonder("Emulation.clearDeviceMetricsOverride", {});
	await sleep(300);
}

try {
	await wait(q("form .pb-input"));
	await a.gonder("Input.insertText", { text: "Çözünürlük Öz" });
	await click("form button[type=submit]");
	await click("#welcome + p + div button:last-child");
	await wait(q(".pb-home"));
	await button("C++ laboratuvarı");
	await wait(q(".pb-guide"));
	await button("Öğreticiyi geç");
	await wait(q("[data-islem=calistir][aria-disabled=false]"), 400);
	await d(`${q(".cpp-grup")}.open=true`);
	await click("[data-ornek=iki-sayi-toplam]");
	await key("F5", 116);
	await wait(`${q(".cpp-stdout")}?.innerText.includes('Toplam: 42')`);
	await denetle("cpp-laboratuvar");

	await click("[data-ornek=merhaba]");
	await d(`${q(".cpp-etkilesim-secim input")}.click()`);
	// Önceki örneğin girdisi gitmesin: program girdi bekler hâlde görüntülenir.
	await d(
		`(()=>{const t=${q("#cpp-girdi")};Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(t,'');t.dispatchEvent(new Event('input',{bubbles:true}));return true})()`,
	);
	await key("F5", 116);
	await wait(q("#cpp-canli-girdi"), 400);
	await wait(
		`document.querySelector('.cpp-canli-giris label')?.innerText.includes('bekliyor')`,
		100,
	);
	await denetle("cpp-etkilesimli-konsol");
	assert.ok(
		await d(`!!${q("#cpp-canli-girdi")}`),
		"program girdi beklerken bitti",
	);
	await click("[data-islem=durdur]");
	await wait(`${q(".cpp-son")}`);

	await click('.pb-rail-item[aria-label="Ana sayfa"]');
	await wait(q(".pb-home"));
	await d(
		`(sessionStorage.setItem("praxbyte.gorunum", JSON.stringify({screen:"project",projectId:"cpp.proje.market-fisi",editor:"codemirror"})), location.reload(), true)`,
	).catch(() => {});
	await sleep(1200);
	await wait(q(".pb-cpp-project"), 300);
	await denetle("cpp-bitirme-projesi");
	console.log("çıkış ms", await cdpCikis(a));
} finally {
	if (!a.cikti()) console.log("test çıkışı", await cdpCikis(a));
	try {
		rmSync(work, { recursive: true, force: true });
	} catch {}
}
