// 0.9.4 soru bankası, sınav modu ve tekrar önerileri (taklit arka uç). Üç eğitimde hata bulma adımları, yanlış
// yanıtın kaydı, bütün soruların dar pencereye sığması, sınavda cevap gösterilmemesi, ara verip sürdürme ve sonuç.
// Kullanım: node tools/acceptance/soru-sinav.mjs <ekran>
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import * as asm from "../../apps/desktop/src/sorular/asm.ts";
import * as cpp from "../../apps/desktop/src/sorular/cpp.ts";
import * as js from "../../apps/desktop/src/sorular/js.ts";
import * as sql from "../../apps/desktop/src/sorular/sql.ts";
import { SECIMLER } from "../../apps/desktop/src/sorular/sec.ts";
import { SIRALAMALAR } from "../../apps/desktop/src/sorular/sirala.ts";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
const istenen = process.argv.slice(3);
const BANKA = { cpp, asm8086: asm, tsql: sql, javascript: js };
const TASMA = `[document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll(".pb-soru *")].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && !x.closest(".pb-soru-kod, .pb-sql-kaydir, .pb-code, .pb-tablo-kaydir, .pb-soru-tablolar")).length]`;
const kayit = (t, e) => t.d(`JSON.parse(localStorage.getItem("soru-kayit-p1/${e}"))`);
const dugme = (t, ad) => `[...document.querySelectorAll(".pb-soru button")].find((x) => x.innerText.trim() === ${JSON.stringify(ad)})`;
const secenek = (ad) => `[...document.querySelectorAll(".pb-soru-sec label")].find((x) => x.innerText.trim() === ${JSON.stringify(ad)})?.querySelector("input")`;
const kod = `[...document.querySelectorAll(".pb-soru-kod code")].map((x) => x.textContent).join("\\n")`;
const bul = async (t, l) => { const k = await t.d(kod); const q = l.find((x) => x.kod.join("\n").trimEnd() === k.trimEnd()); assert.ok(q, `soru bulunamadı:\n${k}`); return q; };

async function banka(e) {
	const { HATALAR, TAHMINLER } = BANKA[e];
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768 });
	try {
		// Dersten gelince konu seçili açılır; geri dönünce aynı ders görünür.
		const ders = CATALOG.find((l) => l.id === HATALAR[0].ders);
		await t.git({ screen: "lessons", lesson: ders.id });
		await t.bekle(t.q("#pb-ders-sorular"));
		await t.tikla(`document.querySelector("#pb-ders-sorular").parentElement.querySelector("button")`);
		await t.bekle(t.q(".pb-soru-kartlar button"));
		assert.equal(await t.d(`document.querySelectorAll(".pb-soru .pb-filtreler select")[1].value`), ders.module.code);
		await t.tikla(`document.querySelector('button[aria-label^="Geri"]')`);
		await t.bekle(t.q("#pb-ders-sorular"));
		await t.git({ screen: "lessons", egitim: e, bolum: "sorular" });
		await t.bekle(t.q(".pb-soru-kartlar button"));
		await t.cek(join(ekran, `soru-giris-${e}.png`));
		// Konu süzgeci: ilk konuda yalnız onun soruları kalır; bitirilen ders yoksa boş durum yazılır.
		const konuSec = (v) => t.d(`(() => { const s = document.querySelectorAll(".pb-soru .pb-filtreler select")[1]; s.value = ${v}; s.dispatchEvent(new Event("change", { bubbles: true })); return s.value; })()`);
		const sayi = () => t.d(`Number(document.querySelector(".pb-soru-kartlar .pb-lesson-summary").innerText.match(/^\\d+/)?.[0] ?? 0)`);
		const tum = await sayi();
		assert.equal(tum, HATALAR.length);
		const secilenKonu = await konuSec("s.options[3].value");
		await t.bekle(`Number(document.querySelector(".pb-soru-kartlar .pb-lesson-summary").innerText.match(/^\\d+/)?.[0] ?? 0) !== ${tum}`);
		const beklenen = HATALAR.filter((q) => CATALOG.find((l) => l.id === q.ders).module.code === secilenKonu).length;
		assert.equal(await sayi(), beklenen);
		await konuSec('"bitenler"');
		await t.bekle(`/Bu seçimde soru yok/.test(document.querySelector(".pb-soru-kartlar").innerText)`);
		await konuSec('""');
		await t.bekle(`document.querySelectorAll(".pb-soru-kartlar button").length >= 2`);
		await t.tikla(`document.querySelectorAll(".pb-soru-kartlar button")[0]`);
		await t.bekle(t.q(".pb-soru-kod input"));
		const q = await bul(t, HATALAR);
		// Seçim yapmadan ve yanlış satırla denetleme
		await t.tikla(dugme(t, "Kontrol et"));
		assert.match(await t.d(`${t.q(".pb-soru-ileti")}.innerText`), /Önce bir seçim/);
		await t.tikla(`[...document.querySelectorAll(".pb-soru-kod input")].find((x) => x.value !== "${q.satir}")`);
		await t.tikla(dugme(t, "Kontrol et"));
		assert.match(await t.d(`${t.q(".pb-soru-ileti")}.innerText`), /Bu satır değil/);
		await t.cek(join(ekran, `hata-1-${e}.png`));
		await t.tikla(`document.querySelector('.pb-soru-kod input[value="${q.satir}"]')`);
		await t.tikla(dugme(t, "Kontrol et"));
		await t.bekle(secenek(q.nedenler[0]));
		assert.ok(await t.d(`document.activeElement.matches(".pb-soru-sec input")`), "odak yeni adımda");
		await t.tikla(secenek(q.nedenler[0]));
		await t.tikla(dugme(t, "Kontrol et"));
		await t.bekle(secenek(q.duzeltmeler[0].trim()));
		await t.cek(join(ekran, `hata-2-${e}.png`));
		await t.tikla(secenek(q.duzeltmeler[0].trim()));
		await t.tikla(dugme(t, "Kontrol et"));
		await t.bekle(t.q(".pb-soru-aciklama"));
		await t.cek(join(ekran, `hata-3-${e}.png`));
		assert.ok((await t.d(kod)).includes(q.duzeltmeler[0].trim()), "düzeltilmiş kod görünür");
		let k = await kayit(t, e);
		assert.deepEqual([k.sonuc[q.id].yanlis, k.sonuc[q.id].dogru, k.sonuc[q.id].ders], [1, 0, q.ders]);
		// Tahmin sorusu ilk denemede doğru
		await t.tikla(dugme(t, "Soru listesine dön"));
		await t.bekle(t.q(".pb-soru-kartlar button"));
		assert.match(await t.d(`${t.q(".pb-soru-kartlar")}.innerText`), /1 soru/);
		await t.tikla(`document.querySelectorAll(".pb-soru-kartlar button")[1]`);
		await t.bekle(t.q(".pb-soru-sec input"));
		const p = await bul(t, TAHMINLER);
		await t.tikla(secenek(p.secenekler[0]));
		await t.tikla(dugme(t, "Kontrol et"));
		await t.bekle(t.q(".pb-soru-aciklama"));
		await t.cek(join(ekran, `tahmin-${e}.png`));
		k = await kayit(t, e);
		assert.deepEqual([k.sonuc[p.id].yanlis, k.sonuc[p.id].dogru], [0, 1]);
		// Çözülen sorudan derse gidip dönünce aynı soru yeniden çözülse de bir kez sayılır.
		await t.tikla(dugme(t, "Soru listesine dön"));
		await t.bekle(t.q(".pb-soru-kartlar button"));
		const grup = Object.entries(Object.groupBy(TAHMINLER, (x) => `${CATALOG.find((l) => l.id === x.ders).module.code}|${x.zorluk}`)).sort((a, b) => a[1].length - b[1].length)[0];
		const [grupKonu, grupZorluk] = grup[0].split("|");
		await t.d(`(() => { const s = document.querySelector(".pb-soru .pb-filtreler select"); s.value = "${grupZorluk}"; s.dispatchEvent(new Event("change", { bubbles: true })); return 1; })()`);
		await konuSec(`"${grupKonu}"`);
		await t.bekle(`document.querySelectorAll(".pb-soru-kartlar .pb-lesson-summary")[1].innerText.startsWith("${grup[1].length} ")`);
		await t.tikla(`document.querySelectorAll(".pb-soru-kartlar section")[1].querySelector("button")`);
		const dogruCoz = async () => { await t.bekle(t.q(".pb-soru-sec input")); const x = await bul(t, TAHMINLER); await t.tikla(secenek(x.secenekler[0])); await t.tikla(dugme(t, "Kontrol et")); await t.bekle(t.q(".pb-soru-aciklama")); };
		await dogruCoz();
		await t.tikla(`document.querySelector(".pb-soru-aciklama .pb-metin-dugme")`);
		await t.bekle(t.q("#pb-ders-sorular"));
		await t.tikla(`document.querySelector('button[aria-label^="Geri"]')`);
		for (let i = 0; i < grup[1].length; i++) { await dogruCoz(); await t.tikla(`document.querySelector(".pb-soru-aciklama .pb-button-primary")`); }
		await t.bekle(`!${t.q(".pb-soru-aciklama")} && !${t.q(".pb-soru-sec")}`);
		assert.deepEqual((await t.d(`document.querySelector(".pb-soru h1 + p").innerText`)).match(/\d+/g).map(Number).sort(), [grup[1].length, grup[1].length], "aynı soru iki kez sayılmaz");
		// Merkezde öneri ve nedeni
		await t.git({ screen: "lessons", egitim: e, sekme: "tekrar" });
		await t.bekle(t.q(".pb-oneriler"));
		assert.match(await t.d(`${t.q(".pb-oneriler")}.innerText`), /soruyu yeniden çözebilirsin/);
		await t.cek(join(ekran, `oneri-${e}.png`));
		assert.deepEqual(t.hatalar, []);
	} finally { await t.kapat(); }
}

async function sigma(e) {
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1024, h: 640 });
	try {
		for (const tur of [0, 1]) {
			await t.git({ screen: "lessons", egitim: e, bolum: "sorular" });
			await t.bekle(t.q(".pb-soru-kartlar button"));
			await t.tikla(`document.querySelectorAll(".pb-soru-kartlar button")[${tur}]`);
			const n = BANKA[e][tur ? "TAHMINLER" : "HATALAR"].length;
			for (let i = 0; i < n; i++) {
				await t.bekle(`${t.q(".pb-lesson-num")}?.innerText.startsWith("Soru ${i + 1} /") && ${t.q(".pb-soru-kod")}`);
				for (const an of ["soru", "cevap"]) {
					const r = await t.d(TASMA);
					assert.ok(r[0] <= 0 && r[1] === 0, `${e} ${tur} ${i} ${an} taşıyor: ${r}`);
					if (an === "soru") { await t.tikla(dugme(t, "Cevabı göster")); await t.bekle(t.q(".pb-soru-aciklama")); }
				}
				await t.tikla(t.q(".pb-soru-aciklama .pb-button-primary"));
			}
			await t.bekle(`${t.q(".pb-soru h1")}.innerText === "Bu bölüm bitti"`);
		}
		assert.deepEqual(t.hatalar, []);
	} finally { await t.kapat(); }
}

async function sinav(e) {
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768 });
	const GIZLI = /Doğru yanıt|Senin yanıtın|Neden değişti|Düzeltilmiş/;
	try {
		await t.git({ screen: "lessons", egitim: e, bolum: "sinav" });
		await t.bekle(`${t.q(".pb-soru .pb-button-primary")} && !${t.q(".pb-soru .pb-button-primary")}.disabled`);
		await t.cek(join(ekran, `sinav-kur-${e}.png`));
		await t.d(`(() => { const s = [...document.querySelectorAll(".pb-filtreler select")]; const f = (x, v) => { Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(x, v); x.dispatchEvent(new Event("change", { bubbles: true })); }; f(s[0], "20"); f(s[2], "1"); })()`);
		await t.tikla(dugme(t, "Sınavı başlat"));
		await t.bekle(t.q(".pb-sinav-yol"));
		assert.equal(await t.d(`document.querySelectorAll(".pb-sinav-yol button").length`), 20);
		const cevapla = `(() => { const g = {}; for (const x of document.querySelectorAll(".pb-soru input[type=radio]")) g[x.name] ??= x; for (const x of Object.values(g)) x.click(); const y = [...document.querySelectorAll(".pb-soru .pb-code-blank")]; for (const x of y) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(x, "nop"); x.dispatchEvent(new Event("input", { bubbles: true })); } return Object.keys(g).length + y.length; })()`;
		for (let i = 0; i < 9; i++) {
			assert.ok((await t.d(cevapla)) > 0, `soru ${i + 1} yanıtlanabilir`);
			assert.doesNotMatch(await t.d(`${t.q(".pb-soru")}.innerText`), GIZLI);
			if (i < 2) await t.cek(join(ekran, `sinav-${i + 1}-${e}.png`));
			await t.tikla(dugme(t, "Sonraki soru"));
		}
		await t.tikla(dugme(t, "Sonra dönmek için işaretle"));
		await t.bekle(t.q(".pb-sinav-yol [data-isaret]"));
		assert.match(await t.d(`${t.q(".pb-sinav-yol [data-isaret]")}.getAttribute("aria-label")`), /Soru 10, boş, işaretli/);
		// Sayfa yenilenince sınav kaldığı yerden sürer; süre baştan başlamaz.
		const once = (await kayit(t, e)).sinav;
		assert.equal(once.yanitlar.filter((y) => Object.keys(y).length).length, 9);
		assert.ok(!/"(?:dogru|answer|cevap)":/.test(JSON.stringify(once)), "kayıtta cevap yok");
		await t.git({ screen: "lessons", egitim: e, bolum: "sinav" });
		await t.bekle(`${dugme(t, "Sınava devam et")} && !${dugme(t, "Sınava devam et")}.disabled`);
		assert.match(await t.d(`${t.q(".pb-soru")}.innerText`), /20 sorunun 9 tanesi yanıtlandı/);
		await t.tikla(dugme(t, "Sınava devam et"));
		await t.bekle(t.q(".pb-sinav-yol"));
		assert.equal(await t.d(`${t.q(".pb-soru h1")}.innerText`), "Soru 10 / 20");
		const sonra = (await kayit(t, e)).sinav;
		assert.ok(sonra.kalan <= 1200 && sonra.kalan > 1000);
		assert.match(await t.d(`${t.q(".pb-sinav-sure")}.innerText`), /^Kalan süre: (1\d|20):\d\d$/);
		await t.tikla(dugme(t, "Sınavı bitir"));
		await t.bekle(`${t.q(".pb-soru [role=alert]")}?.innerText.includes("11 soru boş, 1 soru işaretli")`);
		await t.tikla(`document.querySelector(".pb-soru [role=alert] button:last-child")`);
		await t.bekle(`${t.q(".pb-soru h1")}.innerText === "Sınav sonucu"`);
		const s = await kayit(t, e);
		const g = s.gecmis[0];
		const belirsiz = Number(/(\d+) yanıtın yazımını/.exec(await t.d(`${t.q(".pb-soru")}.innerText`))?.[1] ?? 0);
		assert.equal(s.sinav, null);
		assert.deepEqual([g.toplam, g.bos, g.dogru + g.yanlis], [20, 11, 9 - belirsiz]);
		assert.match(await t.d(`${t.q(".pb-soru")}.innerText`), /resmî not değildir/);
		await t.cek(join(ekran, `sinav-sonuc-${e}.png`));
		await t.d(`document.querySelectorAll(".pb-sinav-incele details").forEach((x) => { x.open = true; })`);
		await t.boyut(1024, 640);
		const r = await t.d(TASMA);
		assert.ok(r[0] <= 0 && r[1] === 0, `${e} sonuç taşıyor: ${r}`);
		assert.equal(await t.d(`document.querySelectorAll(".pb-sinav-incele details").length`), 20);
		// Yanlışlar yeni sorularla sorulur; geçmişte ilk denemeden ayrı görünür.
		const eksik = g.toplam - g.dogru;
		await t.tikla(dugme(t, `Eksik kalan ${eksik} soruyu yenileriyle dene`));
		await t.bekle(t.q(".pb-sinav-yol"));
		const yeni = (await kayit(t, e)).sinav;
		assert.equal(yeni.sorular.length, eksik);
		assert.equal(yeni.tekrar, true);
		const kim = (k) => k.id ?? `${k.ders}|${k.soru}|${k.seed}`;
		const ayni = yeni.sorular.filter((k) => once.sorular.some((x) => kim(x) === kim(k))).length;
		assert.ok(ayni <= eksik / 3, `${e}: ${ayni}/${eksik} soru aynı kaldı`);
		await t.d(cevapla);
		await t.tikla(dugme(t, "Sınavı bitir"));
		await t.bekle(t.q(".pb-soru [role=alert]"));
		await t.tikla(`document.querySelector(".pb-soru [role=alert] button:last-child")`);
		await t.bekle(`${t.q(".pb-soru h1")}.innerText === "Sınav sonucu"`);
		assert.match(await t.d(`${t.q(".pb-soru")}.innerText`), /önceki yanlışlarından kuruldu/);
		await t.tikla(dugme(t, "Yeni sınav"));
		await t.bekle(`${t.q("#pb-sinav-gecmis")}?.parentElement.innerText.includes("yanlışların tekrarı")`);
		// Süre dolunca kendiliğinden biter.
		await t.d(`(() => { const k = "soru-kayit-p1/${e}"; const v = JSON.parse(localStorage.getItem(k)); v.sinav = ${JSON.stringify({ ...once, kalan: 2 })}; localStorage.setItem(k, JSON.stringify(v)); })()`);
		await t.git({ screen: "lessons", egitim: e, bolum: "sinav" });
		await t.bekle(`${dugme(t, "Sınava devam et")} && !${dugme(t, "Sınava devam et")}.disabled`);
		await t.tikla(dugme(t, "Sınava devam et"));
		await t.bekle(`${t.q(".pb-soru")}?.innerText.includes("Süre doldu")`);
		assert.deepEqual(t.hatalar, []);
	} finally { await t.kapat(); }
}

/** Satır sıralama (0.9.5): düğme ve klavyeyle taşıma, yanlışta ipucu, benzer soru, doğru sırada kayıt, dar pencere. */
async function sirala(e) {
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768 });
	const LI = `[...document.querySelectorAll(".pb-sirala li")]`;
	const yazi = () => t.d(`document.querySelector(".pb-soru").innerText`);
	const soru = async () => { await t.bekle(t.q(".pb-sirala li")); const a = await t.d(`document.querySelector(".pb-soru-bilgi dd").innerText`); return SIRALAMALAR[e].find((q) => q.amac === a); };
	try {
		await t.git({ screen: "lessons", egitim: e, bolum: "sorular" });
		await t.bekle(t.q(`[aria-label="Başla: Satırları sırala"]`));
		await t.tikla(t.q(`[aria-label="Başla: Satırları sırala"]`));
		const q = await soru();
		await t.cek(join(ekran, `sirala-1-${e}.png`));
		assert.equal(await t.d(`${LI}[0].querySelector("button").disabled && ${LI}.at(-1).querySelectorAll("button")[1].disabled`), true, "uçlarda dışarı taşınamaz");
		await t.tikla(dugme(t, "Kontrol et"));
		await t.bekle(`/satır yerinde|İlk satır başka/.test(${t.q(".pb-soru-ileti")}.innerText)`);
		// Klavyeyle taşıma; odak taşınan satırda kalır.
		const ilk = await t.d(`${LI}[0].dataset.satir`);
		await t.d(`(() => { const b = ${LI}[0].querySelectorAll("button")[1]; b.focus(); b.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true, cancelable: true })); })()`);
		await t.bekle(`${LI}[1].dataset.satir === "${ilk}" && ${LI}[1].contains(document.activeElement)`);
		assert.match(await yazi(), /2\. sıraya taşındı/);
		// Doğru sıraya getirme: her satır yerine kadar yukarı taşınır.
		for (let i = 0; i < q.satirlar.length; i++)
			for (let n = 0; n < 6 && (await t.d(`${LI}[${i}].dataset.satir`)) !== String(i); n++)
				await t.tikla(`document.querySelector('.pb-sirala li[data-satir="${i}"] button')`);
		await t.cek(join(ekran, `sirala-2-${e}.png`));
		await t.tikla(dugme(t, "Kontrol et"));
		await t.bekle(t.q(".pb-soru-aciklama"));
		assert.equal(await t.d(`document.activeElement === ${t.q(".pb-soru-aciklama")}`), true);
		await t.cek(join(ekran, `sirala-3-${e}.png`));
		assert.equal((await kayit(t, e)).sonuc[q.id].yanlis, 1, "ilk denemede yanlış sayılır");
		// Takılınan soruda benzer soru önerilir ve oturuma eklenir.
		const toplam = SIRALAMALAR[e].length;
		if (await t.d(`!!${dugme(t, "Benzer bir soru çöz")}`)) {
			await t.tikla(dugme(t, "Benzer bir soru çöz"));
			await t.bekle(`document.querySelector(".pb-soru").innerText.includes("Soru 2 / ${toplam + 1}")`);
			await t.tikla(dugme(t, "Soru listesine dön"));
			await t.tikla(t.q(`[aria-label="Başla: Satırları sırala"]`));
		}
		await t.boyut(700, 800);
		for (let i = 0; i < toplam; i++) {
			await t.bekle(`document.querySelector(".pb-soru").innerText.includes("Soru ${i + 1} /") && ${t.q(".pb-soru .pb-uyg-dugmeler")}`);
			if (await t.d(`!${t.q(".pb-sirala")}`)) break;
			const r = await t.d(TASMA);
			assert.ok(r[0] <= 0 && r[1] === 0, `${e} ${i} taşıyor: ${r}`);
			await t.tikla(dugme(t, "Cevabı göster"));
			await t.bekle(t.q(".pb-soru-aciklama"));
			await t.tikla(t.q(".pb-soru-aciklama .pb-button-primary"));
		}
		assert.deepEqual(t.hatalar, []);
	} finally { await t.kapat(); }
}

/** Doğru kodu seç: seçimsiz ve yanlış denetim, sonuç dökümü ve odak; bütün sorular dar pencerede taşmaz. */
async function sec(e) {
	const t = await taklitAc({ gorunum: { screen: "start" }, w: 1366, h: 768 });
	const parca = (p) => `[...document.querySelectorAll(".pb-kod-sec label")].find((x) => x.querySelector("pre").textContent === ${JSON.stringify(p.kod.join("\n"))}).querySelector("input")`;
	const basla = `[aria-label="Başla: Doğru kodu seç"]`;
	const ileti = (desen) => t.bekle(`${desen}.test(${t.q(".pb-soru-ileti")}.innerText)`);
	try {
		await t.git({ screen: "lessons", egitim: e, bolum: "sorular" });
		await t.bekle(t.q(basla));
		await t.tikla(t.q(basla));
		await t.bekle(t.q(".pb-kod-sec input"));
		const amac = await t.d(`document.querySelector(".pb-soru-bilgi dd").innerText`);
		const q = SECIMLER[e].find((x) => x.amac === amac);
		await t.tikla(dugme(t, "Kontrol et"));
		await ileti("/Önce bir seçim/");
		await t.tikla(parca(q.parcalar[1]));
		await t.tikla(dugme(t, "Kontrol et"));
		await ileti("/istenen sonucu vermiyor/");
		await t.cek(join(ekran, `sec-1-${e}.png`));
		await t.tikla(parca(q.parcalar[0]));
		await t.tikla(dugme(t, "Kontrol et"));
		await t.bekle(t.q(".pb-soru-aciklama"));
		assert.equal(await t.d(`document.activeElement === ${t.q(".pb-soru-aciklama")}`), true);
		assert.equal(await t.d(`document.querySelectorAll(".pb-kod-fark li").length`), q.parcalar.length);
		assert.ok((await t.d(`document.querySelector(".pb-kod-fark [data-dogru]").innerText`)).includes(q.parcalar[0].neden));
		await t.cek(join(ekran, `sec-2-${e}.png`));
		assert.equal((await kayit(t, e)).sonuc[q.id].yanlis, 1, "ilk denemede yanlış sayılır");
		await t.tikla(dugme(t, "Soru listesine dön"));
		await t.tikla(t.q(basla));
		await t.boyut(700, 800);
		for (let i = 0; i < SECIMLER[e].length; i++) {
			await t.bekle(`document.querySelector(".pb-soru").innerText.includes("Soru ${i + 1} /") && ${t.q(".pb-kod-sec")}`);
			const once = await t.d(TASMA);
			await t.tikla(dugme(t, "Cevabı göster"));
			await t.bekle(t.q(".pb-soru-aciklama"));
			const sonra = await t.d(TASMA);
			assert.ok(once[0] <= 0 && once[1] === 0 && sonra[0] <= 0 && sonra[1] === 0, `${e} ${i} taşıyor: ${once} / ${sonra}`);
			await t.tikla(t.q(".pb-soru-aciklama .pb-button-primary"));
		}
		assert.deepEqual(t.hatalar, []);
	} finally { await t.kapat(); }
}

const hatalar = [];
const isler = ["cpp", "asm8086", "tsql", "javascript"].flatMap((e) => [banka, sigma, sinav, sirala, sec].filter((f) => !istenen.length || istenen.includes(f.name)).map((f) => async () => {
	try { await f(e); console.log(`geçti: ${f.name} ${e}`); } catch (x) { hatalar.push(`${f.name} ${e}: ${x.stack ?? x}`); }
}));
await Promise.all([1, 2, 3, 4].map(async () => { for (let f = isler.shift(); f; f = isler.shift()) await f(); }));
for (const h of hatalar) console.error(h);
process.exit(hatalar.length ? 1 : 0);
