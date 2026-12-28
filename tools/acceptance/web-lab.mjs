// 0.9.5 web laboratuvarı ve HTML/CSS eğitimi (taklit arka uç, görünmez Edge): canlı önizleme, JavaScript, cihaz genişliği,
// öğe ağacı, projeler, kalıcılık, ders içi örnek ve öğrenci sayfasının yalıtımı.
// Kullanım: node tools/acceptance/web-lab.mjs <ekran-klasörü> [lab|site|guvenlik|proje|ders]
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const cek = (t, ad) => t.cek(join(ekran, `web-${ad}.png`));
/** Önizlemedeki belgede ifade çalıştırır; `d` belgedir. */
const sayfada = (ifade) => `(() => { const d = document.querySelector(".pb-web .pb-onizleme iframe")?.contentDocument; return d?.body ? (${ifade}) : null; })()`;
const editoreYaz = async (t, kod) => {
	await t.bekle(`document.querySelector(".pb-js-editor .cm-content")`);
	await t.d(`document.querySelector(".pb-js-editor .cm-content").focus()`);
	const tus = { key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: 2 };
	await t.gonder("Input.dispatchKeyEvent", { type: "keyDown", ...tus, commands: ["selectAll"] });
	await t.gonder("Input.dispatchKeyEvent", { type: "keyUp", ...tus });
	if (kod) await t.yaz(kod);
	else await t.gonder("Input.dispatchKeyEvent", { type: "keyDown", key: "Delete", code: "Delete", windowsVirtualKeyCode: 46, commands: ["deleteForward"] });
};
const dil = async (t, ad) => {
	await t.tikla(`[...document.querySelectorAll(".pb-web-sol .pb-js-sekme button")].find((b) => b.innerText.trim() === "${ad}")`);
	await t.bekle(`document.querySelector('.pb-web-sol .pb-js-sekme [aria-pressed="true"]').innerText.trim() === "${ad}" && document.querySelector(".pb-js-editor .cm-content")`);
};
const panel = (t, ad) => t.tikla(`[...document.querySelectorAll(".pb-web-sag > .pb-js-sekme button")].find((b) => b.innerText.trim().startsWith("${ad}"))`);
const tasma = (t) => t.d(`document.documentElement.scrollWidth <= innerWidth`);
const sayfadaTikla = async (t, secici) => {
	const p = await t.d(`(() => { const f = document.querySelector(".pb-web .pb-onizleme iframe"); const r = f.getBoundingClientRect(); const o = r.width / f.clientWidth; const e = f.contentDocument.querySelector(${JSON.stringify(secici)}); e.scrollIntoView({ block: "nearest" }); const k = e.getBoundingClientRect(); return { x: r.x + (k.x + k.width / 2) * o, y: r.y + (k.y + k.height / 2) * o }; })()`);
	for (const type of ["mousePressed", "mouseReleased"])
		await t.gonder("Input.dispatchMouseEvent", { type, ...p, button: "left", clickCount: 1 });
};

async function lab() {
	const t = await taklitAc({ gorunum: { screen: "labs" }, w: 1366, h: 768 });
	try {
		await t.bekle(`document.querySelector('[aria-label="Örnekle başla: HTML, CSS ve JavaScript"]')`);
		await bekle(400);
		await cek(t, "00-merkez");
		await t.tikla(`document.querySelector('[aria-label="Örnekle başla: HTML, CSS ve JavaScript"]')`);
		await t.bekle(sayfada(`d.querySelector("h1")?.textContent === "Türk kahvesi"`));
		assert.equal(await t.d(sayfada(`getComputedStyle(d.querySelector(".kart")).paddingLeft`)), "20px");
		await cek(t, "01-lab");

		// Yazdıkça güncellenir; CSS gerçek tarayıcıyla çizilir.
		await editoreYaz(t, '<h1 id="b">Merhaba</h1>\n<div class="iki"><p>A</p><p>B</p></div>\n<button id="e">Ekle</button>\n<ul id="l"></ul>');
		await t.bekle(sayfada(`d.querySelector("#b")?.textContent === "Merhaba"`));
		await dil(t, "CSS");
		await editoreYaz(t, ".iki {\n  display: grid;\n  grid-template-columns: 100px 200px;\n}\n@media (max-width: 400px) {\n  h1 { color: rgb(255, 0, 0); }\n}");
		await t.bekle(sayfada(`d.querySelectorAll(".iki p")[1]?.getBoundingClientRect().width === 200`));

		// JavaScript yalnız düğmeyle ve ayrı motorda çalışır.
		await dil(t, "JavaScript");
		await editoreYaz(t, 'let n = 0;\ndocument.querySelector("#e").addEventListener("click", () => {\n  const li = document.createElement("li");\n  li.textContent = "Satır " + ++n;\n  document.querySelector("#l").append(li);\n  console.log("eklendi", n);\n});');
		await bekle(600);
		await sayfadaTikla(t, "#e");
		await bekle(200);
		assert.equal(await t.d(sayfada(`d.querySelectorAll("li").length`)), 0);
		await t.tikla(t.metin("JavaScript ile çalıştır"));
		await t.bekle(`[...document.querySelectorAll(".pb-web button")].find((b) => b.innerText.trim() === "Durdur" && !b.disabled)`);
		await bekle(500);
		for (let i = 1; i <= 2; i++) {
			await sayfadaTikla(t, "#e");
			await t.bekle(sayfada(`d.querySelectorAll("li").length === ${i}`));
		}
		await t.bekle(`/eklendi 2/.test(document.querySelector(".pb-web-sag .pb-js-panel").innerText)`);
		await cek(t, "02-calisan");
		await t.tikla(t.metin("Sayfayı yenile"));
		await t.bekle(sayfada(`d.querySelectorAll("li").length === 0`));

		// Telefon genişliği: ekran sorgusu gerçekten 375 piksele göre uygulanır.
		const sec = (v) => t.d(`(() => { const s = document.querySelector(".pb-web-cihaz select"); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, ${JSON.stringify(v)}); s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
		const secenek = await t.d(`[...document.querySelectorAll(".pb-web-cihaz option")].map((o) => [o.value, o.innerText])`);
		assert.equal(secenek.length, 4);
		for (const [i, g] of [375, 768, 1280].entries()) {
			await sec(secenek[i + 1][0]);
			await t.bekle(sayfada(`d.documentElement.clientWidth === ${g}`));
			assert.equal(await t.d(sayfada(`getComputedStyle(d.querySelector("h1")).color === "rgb(255, 0, 0)"`)), g === 375);
			await cek(t, `03-genislik-${g}`);
		}
		await sec(secenek[0][0]);

		// Öğe seçme, ağaç ve kutu ölçüsü.
		await t.tikla(t.metin("Sayfadan öğe seç"));
		await sayfadaTikla(t, "h1");
		await t.bekle(`/h1/.test(document.querySelector(".pb-web-sag .pb-js-panel").innerText)`);
		await bekle(200);
		await cek(t, "04-ogeler");
		await t.tikla(t.metin("Sayfadan öğe seç"));

		// Denetim: açık kalan etiket ve bilinmeyen özellik satırıyla bildirilir.
		await dil(t, "HTML");
		await editoreYaz(t, "<div>\n<p>Bir\n</div>\n<img src='kahve.svg'>");
		await dil(t, "CSS");
		await editoreYaz(t, "p {\n  colr: red;\n}");
		await panel(t, "Denetim");
		await t.bekle(`/colr/.test(document.querySelector(".pb-web-sag .pb-js-panel").innerText) && /alt/.test(document.querySelector(".pb-web-sag .pb-js-panel").innerText)`);
		await cek(t, "05-denetim");
		// Her bulgunun hazır açıklaması ve doğru yazımı yerinde açılır.
		await t.d(`[...document.querySelectorAll(".pb-web-neden")].forEach((e) => { e.open = true; })`);
		const neden = await t.d(`document.querySelector(".pb-web-sag .pb-js-panel").innerText`);
		for (const s of [/Tarayıcı bu adda bir özellik tanımaz/, /alt niteliği unutulmuş/, /Bu konunun dersini aç/]) assert.match(neden, s);
		await cek(t, "05-denetim-neden");

		// Yenilemeden sonra yazılanlar durur.
		await bekle(900);
		await t.git();
		await t.bekle(sayfada(`d.querySelector("p")?.textContent.trim() === "Bir"`));
		for (const [w, h] of [[1024, 640], [1366, 768], [1920, 1080], [2560, 1600], [800, 600]]) {
			await t.boyut(w, h);
			await bekle(250);
			assert.ok(await tasma(t), `lab ${w}x${h} yana taşıyor`);
			const o = await t.d(`(() => { const e = document.querySelector(".pb-js-editor").getBoundingClientRect(), f = document.querySelector(".pb-onizleme").getBoundingClientRect(); return { ey: e.height, eg: e.width, fy: f.height, fg: f.width }; })()`);
			assert.ok(o.ey >= 160 && o.eg >= 280 && o.fy >= 120 && o.fg >= 240, `${w}x${h} ${JSON.stringify(o)}`);
			await cek(t, `06-lab-${w}x${h}`);
		}
		assert.deepEqual(t.hatalar, []);
	} finally {
		await t.kapat();
	}
	console.log("GEÇTİ: web laboratuvarı");
}

/** Öğrencinin sayfası uygulamaya, komutlarına ve internete ulaşamaz. */
async function guvenlik() {
	const t = await taklitAc({ gorunum: { screen: "weblab" }, w: 1366, h: 768 });
	try {
		await t.bekle(sayfada("true"));
		await t.gonder("Network.enable");
		await editoreYaz(t, [
			"<script>parent.KACTI = 'betik'; top.document.title = 'KACTI'</script>",
			"<img src='yok.png' alt='' onerror=\"parent.KACTI = 'onerror'\">",
			"<svg onload=\"parent.KACTI = 'svg'\"></svg>",
			"<button id='b' onclick=\"parent.KACTI = 'onclick'\">Bas</button>",
			"<a id='j' href=\"javascript:parent.KACTI='baglanti'\">Bağlantı</a>",
			"<a id='u' href='https://ornek.invalid/' target='_top'>Dış</a>",
			"<img alt='' src='https://ornek.invalid/izle.png'>",
			"<iframe src='https://ornek.invalid/'></iframe>",
			"<object data='https://ornek.invalid/'></object>",
			"<meta http-equiv='refresh' content='0;url=https://ornek.invalid/'>",
			"<link rel='stylesheet' href='https://ornek.invalid/a.css'>",
			"<form id='f' action='https://ornek.invalid/' method='post'><input name='a' value='1'><button id='g'>Gönder</button></form>",
			"<style>@import url('https://ornek.invalid/b.css'); body { background: url(https://ornek.invalid/c.png) }</style>",
		].join("\n"));
		await t.bekle(sayfada(`d.querySelector("#b")`));
		await bekle(700);
		const adres = await t.d("location.href");
		for (const s of ["#b", "#j", "#u", "#g"]) {
			await sayfadaTikla(t, s);
			await bekle(200);
		}
		assert.equal(await t.d("typeof window.KACTI"), "undefined");
		assert.notEqual(await t.d("document.title"), "KACTI");
		assert.equal(await t.d("location.href"), adres);
		const durum = await t.d(sayfada(`({ betik: d.querySelectorAll("script, iframe, object, embed, meta[http-equiv], link").length, on: [...d.querySelectorAll("*")].filter((e) => [...e.attributes].some((a) => /^on/i.test(a.name))).length, izin: document.querySelector(".pb-onizleme iframe").getAttribute("sandbox"), istek: [...d.defaultView.performance.getEntriesByType("resource"), ...performance.getEntriesByType("resource")].map((x) => x.name).filter((x) => /invalid/.test(x)) })`));
		assert.deepEqual(durum, { betik: 0, on: 0, izin: "allow-same-origin", istek: [] });

		// Motordaki kod da tarayıcıyı, Tauri komutlarını ve gerçek ağı görmez.
		await editoreYaz(t, "<p id='s'></p>");
		await dil(t, "JavaScript");
		await editoreYaz(t, 'const yaz = [];\nfor (const ad of ["__TAURI__", "__TAURI_INTERNALS__", "parent", "top", "process", "require", "indexedDB", "XMLHttpRequest", "WebSocket", "importScripts"]) {\n  let v = globalThis[ad];\n  if (v !== undefined && v !== globalThis) yaz.push(ad);\n}\nconsole.log("görünen:", yaz.length ? yaz.join() : "yok");\nfetch("https://ornek.invalid/").then(() => console.log("BAĞLANDI"), (h) => console.log("ağ kapalı"));');
		await t.tikla(t.metin("JavaScript ile çalıştır"));
		await t.bekle(`/görünen: yok[\\s\\S]*ağ kapalı/.test(document.querySelector(".pb-web-sag .pb-js-panel").innerText)`);
		assert.equal(await t.d(`/BAĞLANDI/.test(document.querySelector(".pb-web-sag .pb-js-panel").innerText)`), false);
		await cek(t, "10-guvenlik");
		assert.deepEqual(t.hatalar.filter((x) => !/ornek\.invalid|yok\.png/.test(x)), []);
	} finally {
		await t.kapat();
	}
	console.log("GEÇTİ: sayfa yalıtımı");
}

async function proje() {
	const t = await taklitAc({ gorunum: { screen: "weblab" }, w: 1600, h: 900 });
	try {
		await t.bekle(sayfada("true"));
		await t.tikla(`[...document.querySelectorAll(".pb-web aside button")].find((b) => /Telefonda da çalışan/.test(b.innerText))`);
		await t.bekle(sayfada(`d.querySelectorAll(".kart").length === 6`));
		await t.tikla(t.metin("Görevleri denetle"));
		await t.bekle(`/6 görevden 1 tanesi/.test(document.querySelector(".pb-web-sag .pb-js-panel").innerText)`);
		await cek(t, "20-proje-basta");
		await dil(t, "CSS");
		await editoreYaz(t, ".urunler {\n  display: grid;\n  gap: 16px;\n  padding: 0;\n  list-style: none;\n}\n.kart {\n  padding: 16px;\n  border: 1px solid #767f76;\n}\n.fiyat {\n  font-weight: 700;\n  color: #17531b;\n}\n@media (min-width: 700px) {\n  .urunler {\n    grid-template-columns: repeat(3, 1fr);\n  }\n}");
		await bekle(600);
		await t.tikla(t.metin("Görevleri denetle"));
		await t.bekle(`/Bütün görevler tamam/.test(document.querySelector(".pb-web-sag .pb-js-panel").innerText)`);
		await cek(t, "21-proje-tamam");
		await t.tikla(t.metin("Başlangıca dön"));
		await t.tikla(`[...document.querySelectorAll('.pb-web [role="alert"] button')].find((b) => b.innerText.trim() === "Başlangıca dön")`);
		await t.bekle(sayfada(`getComputedStyle(d.querySelector(".kart")).paddingLeft === "0px"`));
		assert.deepEqual(t.hatalar, []);
	} finally {
		await t.kapat();
	}
	console.log("GEÇTİ: web projesi");
}

async function ders() {
	const t = await taklitAc({ gorunum: { screen: "lessons", egitim: "web" }, w: 1366, h: 768 });
	try {
		await t.bekle(`/HTML ve CSS/.test(document.body.innerText)`);
		await bekle(400);
		await cek(t, "30-merkez");
		for (const [id, ad] of [["web.w04-kutu-modeli", "31-kutu"], ["web.w05-flexbox", "32-flex"], ["web.w07-uc-dil-birlikte", "33-uc-dil"]]) {
			await t.git({ screen: "lessons", lesson: id });
			await t.bekle(`document.querySelector(".pb-onizleme iframe")?.contentDocument?.body?.children.length`);
			await bekle(300);
			assert.ok(await tasma(t), `${id} yana taşıyor`);
			await t.d(`document.querySelector(".pb-onizleme").scrollIntoView({ block: "center" })`);
			await bekle(200);
			await cek(t, ad);
		}
		// Ders örneği laboratuvarda yeni dosya olarak açılır.
		await t.tikla(t.metin("Laboratuvarda aç"));
		await t.bekle(`document.querySelector(".pb-web .pb-js-editor .cm-content")`);
		await cek(t, "34-labda");
		assert.deepEqual(t.hatalar, []);
	} finally {
		await t.kapat();
	}
	console.log("GEÇTİ: HTML ve CSS dersleri");
}

/** %125 ekran ölçeğinde kenarlık kesirli ölçülür; panel bunun nedenini yazar, %100'de yazmaz. */
async function olcek() {
	for (const [oran, yazmali] of [[1.25, true], [0, false]]) {
		const t = await taklitAc({ gorunum: { screen: "weblab" }, w: 1600, h: 900, olcek: oran });
		try {
			await t.bekle(sayfada("true"));
			await dil(t, "HTML");
			await editoreYaz(t, "<h1>Bir</h1>");
			await dil(t, "CSS");
			await editoreYaz(t, "h1 {\n  border: 1px solid;\n}");
			await bekle(600);
			await t.tikla(t.metin("Sayfadan öğe seç"));
			await sayfadaTikla(t, "h1");
			await t.bekle(`document.querySelector(".pb-kutu-modeli")`);
			await bekle(200);
			assert.equal(await t.d(`/Ekran ölçeğin %125/.test(document.querySelector(".pb-kutu-modeli").innerText)`), yazmali, `ölçek ${oran}`);
			if (oran) await cek(t, "40-olcek");
		} finally {
			await t.kapat();
		}
	}
	console.log("GEÇTİ: ekran ölçeği açıklaması");
}

/** Çok sayfalı site, düzenleme düğmeleri ve büyütülmüş önizleme (0.9.6). */
async function site() {
	const t = await taklitAc({ gorunum: { screen: "weblab" }, w: 1366, h: 768 });
	const konsol = `document.querySelector(".pb-web-sag .pb-js-panel").innerText`;
	const acik = `document.querySelector(".pb-web-sayfalar [aria-current]").innerText.trim()`;
	const deger = `document.querySelector(".pb-js-editor .cm-content").innerText`;
	try {
		await t.bekle(sayfada("true"));
		await t.tikla(t.metin("Üç sayfalık örnek site aç"));
		await t.bekle(sayfada(`d.querySelector("h1")?.textContent === "Mahallenin okuma odası"`));
		assert.equal(await t.d(`document.querySelectorAll(".pb-web-sayfalar li").length`), 3);
		// Çalışmayan sayfada bağlantı doğrudan açılır; ortak CSS yeni sayfada da geçerlidir.
		await sayfadaTikla(t, 'main a[href]');
		await t.bekle(sayfada(`d.querySelector("h1")?.textContent === "İletişim"`));
		assert.equal(await t.d(acik), "iletisim.html");
		assert.equal(await t.d(sayfada(`getComputedStyle(d.querySelector("nav")).display`)), "flex");
		await cek(t, "50-site");
		// Çalışan sayfada bağlantı: kod yeni sayfada baştan çalışır, localStorage taşınır.
		await t.tikla(t.metin("JavaScript ile çalıştır"));
		await t.bekle(sayfada(`/sayısı: 1$/.test(d.querySelector("#saat").textContent)`));
		await sayfadaTikla(t, 'nav a[data-pb-href="hakkimizda.html"]');
		await t.bekle(sayfada(`d.querySelector("h1")?.textContent === "Hakkımızda" && /sayısı: 2$/.test(d.querySelector("#saat").textContent)`));
		assert.equal(await t.d(acik), "hakkimizda.html");
		// Geçiş sırasında bir sayfanın metni ötekine yazılmaz.
		await t.bekle(`/<h1>Hakkımızda/.test(${deger})`);
		// Yeni sayfa: ad çevrilir, var olan ad kabul edilmez.
		await t.tikla(t.metin("Sayfa ekle"));
		await t.bekle(`document.querySelector("#pb-web-sayfa-ad")`);
		await t.yaz("İletişim");
		await t.bekle(`/iletisim.html zaten var/.test(document.querySelector("#pb-web-sayfa-not").innerText)`);
		await t.d(`document.querySelector("#pb-web-sayfa-ad").select()`);
		await t.yaz("Söyleşi Günleri");
		await t.bekle(`/soylesi-gunleri\\.html/.test(document.querySelector("#pb-web-sayfa-not").innerText)`);
		await cek(t, "51-sayfa-ekle");
		await t.tikla(t.metin("Oluştur"));
		await t.bekle(`${acik} === "soylesi-gunleri.html"`);
		// Kırık bağlantı denetimde ve tıklayınca söylenir.
		await editoreYaz(t, '<main>\n<p>\n<a href="Index.html">Ana</a>\n</p>\n</main>');
		await t.bekle(sayfada(`d.querySelector("a")?.dataset.pbHref === "Index.html"`));
		await panel(t, "Denetim");
		await t.bekle(`/dosyanın adı “index.html”/.test(${konsol})`);
		await sayfadaTikla(t, "a");
		await t.bekle(`/404/.test(${konsol})`);
		await cek(t, "52-kirik");
		// Düzenle, geri al, yinele.
		const once = await t.d(deger);
		await t.tikla(t.metin("Biçimlendir"));
		await t.bekle(`/\\n    <a href/.test(${deger})`);
		const sonra = await t.d(deger);
		await t.tikla(t.metin("Geri al"));
		await t.bekle(`${deger} === ${JSON.stringify(once)}`);
		await t.tikla(t.metin("Yinele"));
		await t.bekle(`${deger} === ${JSON.stringify(sonra)}`);
		await t.tikla(t.metin("Bul"));
		await t.bekle(`document.querySelector(".pb-js-editor .cm-search")`);
		await cek(t, "53-bul");
		// Büyütülmüş önizleme; Escape geri getirir, ekrandan çıkmaz.
		const en = `document.querySelector(".pb-onizleme").getBoundingClientRect().width`;
		const kucuk = await t.d(en);
		await t.tikla(t.metin("Önizlemeyi büyüt"));
		await t.bekle(`${en} > ${kucuk} * 1.5 && document.querySelector(".pb-onizleme").getBoundingClientRect().height > 480`);
		assert.ok(await tasma(t));
		await cek(t, "54-buyuk");
		for (const type of ["keyDown", "keyUp"]) await t.gonder("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
		await t.bekle(`document.querySelector(".pb-js-editor").getBoundingClientRect().height > 100 && document.querySelector(".pb-web")`);
		// Kayıt yenilemeden sonra durur; sayfa silinir, ana sayfa silinemez.
		await t.bekle(`/Kaydedildi/.test(document.querySelector(".pb-js-ust small").innerText)`);
		await t.git();
		await t.bekle(`document.querySelectorAll(".pb-web-sayfalar li").length === 4`);
		await t.tikla(`[...document.querySelectorAll(".pb-web-sayfalar li button")].at(-1)`);
		await t.bekle(`${acik} === "soylesi-gunleri.html"`);
		await t.tikla(t.metin("Bu sayfayı sil"));
		await t.bekle(`/kalıcı olarak silinsin mi/.test(document.querySelector(".pb-web-sol").innerText)`);
		await t.tikla(t.metin("Sayfayı sil"));
		await t.bekle(`document.querySelectorAll(".pb-web-sayfalar li").length === 3 && ${acik} === "index.html"`);
		assert.equal(await t.d(`!!(${t.metin("Bu sayfayı sil")})`), false);
		// SVG, canvas ve srcset gerçek önizlemede çizilir; dış SVG öğeleri elenir.
		await editoreYaz(t, '<svg id="s" viewBox="0 0 10 10" width="50"><circle cx="5" cy="5" r="4" fill="red"/><script>globalThis.parent && (parent.KACTI = 1)</script></svg><canvas id="c" width="40" height="40"></canvas><img id="i" alt="Dağ" src="dag.svg" srcset="https://ornek.invalid/x.png 2x, deniz.svg 1x"><dialog open id="g">Pencere</dialog>');
		await dil(t, "JavaScript");
		await editoreYaz(t, 'const x = document.querySelector("#c").getContext("2d");\nx.fillStyle = "rgb(0, 0, 255)";\nx.fillRect(0, 0, 40, 40);');
		await t.tikla(t.metin("JavaScript ile çalıştır"));
		await t.bekle(sayfada(`d.querySelector("#c")?.getContext("2d").getImageData(5, 5, 1, 1).data[2] === 255`));
		assert.ok(await t.d(sayfada(`d.querySelector("#s circle").getBoundingClientRect().width > 30 && !d.querySelector("#s script") && !/invalid/.test(d.querySelector("#i").srcset) && d.querySelector("#i").naturalWidth === 640 && d.querySelector("#g").open`)));
		assert.equal(await t.d("window.KACTI ?? null"), null);
		await cek(t, "55-svg-canvas");
		// 0.9.9: Flexbox kabının çocukları önizlemedeki yerleriyle çizilir; ters sırada birinci çocuk sağdadır.
		await dil(t, "HTML");
		await editoreYaz(t, '<div id="kap" style="display:flex;flex-direction:row-reverse;gap:10px"><p style="width:50px">A</p><p style="width:80px">B</p></div>');
		// Yazar yazmaz sekme değişse bile çalışan eski sayfa önizlemede kalmaz.
		await dil(t, "CSS");
		await t.bekle(sayfada(`!!d.querySelector("#kap") && !d.querySelector("#s")`));
		await t.tikla(t.metin("Öğeler ve ölçüler"));
		await t.tikla(`[...document.querySelectorAll(".pb-web-agac button")].find((b) => b.innerText.startsWith("div#kap"))`);
		await t.bekle(`document.querySelectorAll(".pb-yerlesim g rect").length === 2`);
		const kutu = await t.d(`[...document.querySelectorAll(".pb-yerlesim g rect")].map((r) => [Number(r.getAttribute("x")), Math.round(Number(r.getAttribute("width")))])`);
		assert.deepEqual(kutu.map((k) => k[1]), [50, 80]);
		assert.ok(kutu[0][0] > kutu[1][0], JSON.stringify(kutu));
		await t.d(`(document.querySelector(".pb-yerlesim").scrollIntoView({ block: "start" }), true)`);
		await cek(t, "56-yerlesim");
		assert.deepEqual(t.hatalar, []);
	} catch (e) {
		await cek(t, "59-hata");
		throw e;
	} finally {
		await t.kapat();
	}
	console.log("GEÇTİ: çok sayfalı site ve araç çubuğu");
}

const bolumler = { lab, site, guvenlik, proje, ders, olcek };
const secilen = process.argv[3];
for (const [ad, f] of Object.entries(bolumler)) if (!secilen || secilen === ad) await f();
