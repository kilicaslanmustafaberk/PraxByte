// 0.9.6 Git laboratuvarı ve dersleri (taklit arka uç, görünmez Edge): komutlar, geçmiş, tamamlama, görev, dosya düzenleme,
// arkadaşın commit'i, kalıcılık, dar pencere ve dersten laboratuvara geçiş.
// Kullanım: node tools/acceptance/git-lab.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const cek = (t, ad) => t.cek(join(ekran, `git-${ad}.png`));
const GIRIS = `document.querySelector("#pb-git-giris")`;
const PENCERE = `document.querySelector(".pb-git-pencere .pb-git-terminal").innerText`;
const dugme = (ad) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim().startsWith(${JSON.stringify(ad)}))`;
const tus = async (t, key, kod) => {
	for (const type of ["keyDown", "keyUp"]) await t.gonder("Input.dispatchKeyEvent", { type, key, code: key, windowsVirtualKeyCode: kod, ...(key === "Enter" && type === "keyDown" ? { text: "\r" } : {}) });
};
const komut = async (t, k) => {
	await t.d(`${GIRIS}.focus()`);
	await t.yaz(k);
	await tus(t, "Enter", 13);
	await t.bekle(`${GIRIS}.value === ""`);
};
const nokta = (t) => t.d(`document.querySelectorAll(".pb-git-cizge .pb-git-nokta").length`);
const tasma = (t) => t.d(`document.documentElement.scrollWidth <= innerWidth`);

async function lab() {
	const t = await taklitAc({ gorunum: { screen: "labs" }, w: 1366, h: 768 });
	try {
		await t.bekle(`document.querySelector('[aria-label="Örnekle başla: Git ve GitHub"]')`);
		await t.tikla(`document.querySelector('[aria-label="Örnekle başla: Git ve GitHub"]')`);
		await t.bekle(GIRIS);
		assert.equal(await nokta(t), 2);
		await komut(t, "git merge tatli");
		await t.bekle(`${PENCERE}.includes("Fast-forward")`);
		// Geçmiş ve tamamlama
		await t.d(`${GIRIS}.focus()`);
		await tus(t, "ArrowUp", 38);
		assert.equal(await t.d(`${GIRIS}.value`), "git merge tatli");
		await tus(t, "ArrowDown", 40);
		await t.yaz("git comm");
		await tus(t, "Tab", 9);
		assert.equal(await t.d(`${GIRIS}.value`), "git commit ");
		await tus(t, "Enter", 13);
		await komut(t, "git help");
		await t.bekle(`${PENCERE}.includes("Bu klasörde depo başlatır")`);
		await komut(t, "git yok");
		assert.ok(await t.d(`!!document.querySelector(".pb-git-cikti[data-hata]")`));
		await cek(t, "01-lab");

		// Görev: yapılmış iş varken sorulur, çakışma dosya düzenlenerek çözülür.
		await t.tikla(dugme("İki farklı fiyat"));
		await t.tikla(dugme("Sil ve aç"));
		await t.bekle(`document.querySelector(".pb-git-gorev h2")?.innerText === "İki farklı fiyat"`);
		await komut(t, "git merge zam");
		await t.bekle(`${PENCERE}.includes("CONFLICT")`);
		await t.tikla(`[...document.querySelectorAll(".pb-git-dosyalar button")].find((b) => b.innerText.includes("fiyat.txt"))`);
		await t.bekle(`document.querySelector("#pb-git-metin")?.value.includes("<<<<<<<")`);
		await cek(t, "02-cakisma");
		await t.d(`(() => { const e = document.querySelector("#pb-git-metin"); e.focus(); e.select(); })()`);
		await t.yaz("Çay: 30");
		await t.tikla(dugme("Dosyayı kaydet"));
		await komut(t, "git add fiyat.txt");
		await komut(t, "git commit -m 'zam dalını birleştir'");
		await t.bekle(`document.querySelector(".pb-git-sonuc").innerText === "Görev tamamlandı."`);
		assert.equal(await nokta(t), 4);
		await cek(t, "03-gorev-tamam");

		// Arkadaşın commit'i ve reddedilen push
		await t.tikla(dugme("Reddedilen push"));
		await t.bekle(`document.querySelector(".pb-git-gorev h2")?.innerText === "Reddedilen push"`);
		await t.tikla(dugme("Deniz bir commit göndersin"));
		await komut(t, "git push");
		await t.bekle(`${PENCERE}.includes("[rejected]")`);
		await komut(t, "git pull --no-rebase");
		await komut(t, "git push");
		await t.bekle(`document.querySelector(".pb-git-sonuc").innerText === "Görev tamamlandı."`);
		await cek(t, "04-uzak");
		const adet = await nokta(t);

		// Kalıcılık: sayfa yenilenince depo, görev ve tamamlananlar durur.
		await t.gonder("Page.reload", {});
		await bekle(500);
		await t.bekle(GIRIS);
		assert.equal(await nokta(t), adet);
		assert.equal(await t.d(`document.querySelectorAll(".pb-git-gorevler small svg").length`), 2);
		assert.ok(await tasma(t));
		for (const [w, h] of [[900, 700], [420, 780]]) {
			await t.gonder("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
			await bekle(300);
			assert.ok(await tasma(t), `${w} genişlikte yatay taşma`);
			await cek(t, `05-dar-${w}`);
		}
	} finally {
		await t.kapat();
	}
}

async function ders() {
	const t = await taklitAc({ gorunum: { screen: "lessons", lesson: "git.g03-birlestirme" }, w: 1366, h: 900 });
	try {
		await t.bekle(`document.querySelector(".pb-git-ornek .pb-git-cizge")`);
		await bekle(500);
		await t.d(`document.querySelector(".pb-git-ornek").scrollIntoView({ block: "start" })`);
		await bekle(300);
		await cek(t, "06-ders");
		const once = await nokta(t);
		await t.tikla(`document.querySelector(".pb-git-ornek .pb-git-adim button")`);
		assert.ok(await t.d(`document.querySelectorAll(".pb-git-ornek [data-sonra]").length === 1`));
		assert.ok((await nokta(t)) <= once);
		assert.ok(await tasma(t));
		await t.tikla(dugme("Buradan kendin devam et"));
		await t.bekle(GIRIS);
		assert.ok((await nokta(t)) > 0);
	} finally {
		await t.kapat();
	}
}
async function merkez() {
	const t = await taklitAc({ gorunum: { screen: "lessons" }, w: 1366, h: 900 });
	try {
		await t.bekle(`document.querySelector('[data-egitim="git"]')`);
		await bekle(400);
		await t.d(`document.querySelector('[data-egitim="git"]').scrollIntoView({ block: "center" })`);
		await bekle(300);
		await cek(t, "07-egitimler");
	} finally {
		await t.kapat();
	}
}
await lab();
await ders();
await merkez();
console.log("Git laboratuvarı ve dersleri: tamam");
