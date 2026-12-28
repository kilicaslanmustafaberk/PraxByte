// 0.9.7: model yönetimi gerçek EXE'de, geçici bir klasörde. Kurulu dosyalara sabit bağlantı (hard link) verilir:
// kaldırma yalnız geçici bağlantıyı siler, gerçek model yerinde kalır. Ağa çıkılmaz; indirme yalnız onay
// kutusuna kadar denenir.
//   node tools/test/calistir.mjs gizli --yalniz=model-yonetimi --exe=<praxbyte.exe>
import assert from "node:assert/strict";
import { existsSync, linkSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const kaynak = process.env.PRAXBYTE_MODEL_KLASORU;
if (!kaynak) throw Error("PRAXBYTE_MODEL_KLASORU verilmeli; kullanıcının kurulu modeli kendiliğinden kullanılmaz.");
const exe = resolve(process.argv[2]);
const ekran = resolve(process.argv[3]);
mkdirSync(ekran, { recursive: true });
const is = mkdtempSync(join(tmpdir(), "pb-model-"));
const klasor = join(is, "yz");
for (const alt of ["motor", "modeller"]) {
	mkdirSync(join(klasor, alt), { recursive: true });
	for (const ad of readdirSync(join(kaynak, alt))) if (statSync(join(kaynak, alt, ad)).isFile()) linkSync(join(kaynak, alt, ad), join(klasor, alt, ad));
}
const model = readdirSync(join(klasor, "modeller")).find((x) => x.endsWith(".gguf"));
const a = await cdpBaslat(exe, {
	env: { ...process.env, PRAXBYTE_MODEL_KLASORU: klasor, PRAXBYTE_AYAR_KLASORU: join(is, "ayar"), PRAXBYTE_VERI_KLASORU: join(is, "veri"), TEMP: is, TMP: is },
	udf: join(is, "web"),
});
const d = async (s) => { const r = await a.deger(s); if (r.hata !== undefined) throw Error(JSON.stringify(r.hata)); return r.ok; };
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
const bekle = async (s, ms = 20000) => {
	for (const son = Date.now() + ms; Date.now() < son; await sleep(80)) if (await d(`!!(${s})`).catch(() => false)) return;
	throw Error(`Beklenen durum yok: ${s} · ${await d(`${q('[role="dialog"]')}?.innerText.slice(0, 1500)`)}`);
};
const tikla = async (s) => { await bekle(`${s} && !${s}.disabled`); await d(`(${s}.click(), true)`); await sleep(100); };
const satir = (ad) => `[...document.querySelectorAll(".pb-yz-modeller > li")].find((x) => x.innerText.includes(${JSON.stringify(ad)}))`;
const dugme = (ad, t) => `[...${satir(ad)}.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
const ileti = (t, ms) => bekle(`[...document.querySelectorAll(".pb-yz-ileti")].some((x) => x.innerText.includes(${JSON.stringify(t)}))`, ms);
const cek = async (ad) => { await sleep(300); const r = await a.gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(join(ekran, `${ad}.png`), Buffer.from(r.result.data, "base64")); };
const AD = "Gemma 4 E4B";
const ayarlar = async () => {
	await tikla(q('.pb-rail [aria-label="Ayarlar"]'));
	await tikla(q("#pb-set-tab-yapayzeka"));
};

try {
	await bekle(q("form .pb-input"));
	await d(`${q("form .pb-input")}.focus()`);
	await a.gonder("Input.insertText", { text: "Deneme" });
	await tikla(q("form button[type=submit]"));
	await tikla(q("#welcome + p + div button:last-child"));
	await bekle(q(".pb-home"));
	await ayarlar();
	await bekle(satir(AD));
	await cek("model-yonetimi");
	await tikla(dugme("Çalışma motoru", "Dosyayı doğrula"));
	await ileti("Motor dosyalarının hepsi sağlam", 60000);
	const t0 = Date.now();
	await tikla(dugme(AD, "Dosyayı doğrula"));
	await ileti("Dosya sağlam", 120000);
	console.log(`GEÇTİ  motor ve model dosyası uygulama içinden doğrulanır (model ${Date.now() - t0} ms)`);

	await tikla(dugme(AD, "Modeli kaldır…"));
	await tikla(dugme(AD, "Vazgeç"));
	assert.ok(existsSync(join(klasor, "modeller", model)), "vazgeçince dosya durmalı");
	await tikla(dugme(AD, "Modeli kaldır…"));
	await tikla(dugme(AD, "Evet, sil"));
	await ileti("Model kaldırıldı");
	assert.ok(!existsSync(join(klasor, "modeller", model)));
	assert.ok(existsSync(join(kaynak, "modeller", model)), "gerçek model yerinde kalmalı");
	console.log("GEÇTİ  kaldırma onay ister, yalnız seçilen dosyayı siler");

	// Yarım ve bozuk dosya: uygulama onu kurulu saymaz.
	writeFileSync(join(klasor, "modeller", `${model}.indiriliyor`), Buffer.alloc(1048576));
	await tikla(q('[aria-label="Ayarları kapat"]'));
	await bekle(`!${q("#pb-set-tab-yapayzeka")}`);
	await ayarlar();
	await bekle(dugme(AD, "İndirmeyi sürdür…"));
	await tikla(dugme(AD, "İndirmeyi sürdür…"));
	await bekle(q(".pb-yz-onay"));
	await cek("model-indirme-onayi");
	console.log("GEÇTİ  yarım dosya kurulu sayılmaz; indirme onaysız başlamaz");
} catch (e) {
	await cek("hata").catch(() => {});
	throw e;
} finally {
	await cdpCikis(a);
	for (let i = 0; i < 20; i++) { try { rmSync(is, { recursive: true, force: true }); break; } catch { await sleep(250); } }
}
