// 0.9.4 büyütülmüş ders anlatımı (taklit arka uç): büyütünce adım, değer ve tahmin korunur; sekme tuşu
// arkaya geçmez; ESC derse, aynı yere döner. Kullanım: node tools/acceptance/buyutme.mjs <ekran>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { sleep, taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768 });
const sayac = () => t.d(`document.querySelector(".pb-et-sayac").innerText`);
try {
	for (const id of ["cpp.c06-diziler", "asm8086.a04-add", "tsql.t06-coklu-birlestirme"]) {
		await t.boyut(1366, 768);
		await t.git({ screen: "lessons", lesson: id });
		await t.bekle(t.q(".pb-et-kumanda"));
		await t.d(`document.querySelector(".pb-et").scrollIntoView()`);
		await t.deger(".pb-et-tahmin input", "7");
		await t.tikla(t.metin("Tahminimi sakla"));
		await t.tikla(t.metin("İleri"));
		const once = [await sayac(), await t.d(`document.querySelector(".pb-et-metin").innerText`)];
		const yer = await t.d(`document.querySelector(".pb-et").getBoundingClientRect().top`);
		await t.tikla(t.metin("Büyüt"));
		await sleep(80);
		assert.deepEqual([await sayac(), await t.d(`document.querySelector(".pb-et-metin").innerText`)], once, `${id}: adım korunmadı`);
		assert.match(await t.d(`document.querySelector(".pb-et-tahmin p").innerText`), /Tahminin/);
		for (const [w, h] of [[1024, 640], [1366, 768], [1920, 1080], [2560, 1600]]) {
			await t.boyut(w, h);
			await sleep(60);
			const r = await t.d(`(() => { const e = document.querySelector(".pb-et"), r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height, e.scrollWidth - e.clientWidth, document.elementFromPoint(5, 5)?.closest(".pb-et") === e]; })()`);
			assert.deepEqual(r.slice(0, 4).map(Math.round), [0, 0, w, h], `${id} ${w}`);
			assert.ok(r[4] <= 1, `${id} ${w}: yana taşıyor`);
			assert.equal(r[5], true);
			await t.cek(join(ekran, `buyuk-${id.split(".")[0]}-${w}.png`));
		}
		await t.boyut(1366, 768);
		// Sekme tuşu bütün turda büyütülmüş bölümde kalır.
		for (let i = 0; i < 24; i++) {
			await t.tus("Tab");
			assert.equal(await t.d(`!!document.activeElement.closest(".pb-et")`), true, `${id}: odak dışarı çıktı`);
		}
		await t.d(`document.querySelector(".pb-et-bas button").focus()`);
		await t.tus("ArrowRight");
		assert.notEqual(await sayac(), once[0], "ok tuşu ilerletir");
		await t.tus("ArrowLeft");
		assert.equal(await sayac(), once[0]);
		await t.tus("Escape");
		await sleep(80);
		assert.equal(await t.d(`document.querySelector(".pb-et").matches(":popover-open")`), false);
		assert.equal(await sayac(), once[0]);
		assert.equal(await t.d(`document.activeElement.innerText.trim()`), "Büyüt", "odak düğmede");
		assert.ok(Math.abs((await t.d(`document.querySelector(".pb-et").getBoundingClientRect().top`)) - yer) < 2, `${id}: sayfa yeri kaydı`);
		// Kod satırına basınca o satırın adımına gidilir.
		await t.tikla(t.metin("Baştan"));
		const git = await t.d(`(() => { const l = [...document.querySelectorAll(".pb-et-kod li")]; const n = l.length - 1; l[n].click(); return n; })()`);
		await sleep(40);
		if ((await sayac()).startsWith("Adım 1 ")) assert.notEqual(await t.d(`document.querySelectorAll(".pb-et-kod li")[${git}].getAttribute("aria-current")`), "true");
		else assert.equal(await t.d(`document.querySelectorAll(".pb-et-kod li")[${git}].getAttribute("aria-current")`), "step");
	}
	assert.deepEqual(t.hatalar, []);
	console.log("Büyütülmüş anlatım: 3 ders, 4 boyut, 0 sorun");
} finally { await t.kapat(); }
