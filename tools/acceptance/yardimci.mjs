// 0.9.5 ders yardımcısı paneli (taklit arka uç): on iki seçenek, serbest soru, hata ve satır bağlamı, sınavda
// kapalı olma, kaynak dersi açma ve dört ekran boyutunda yerleşim.
// Kullanım: node tools/acceptance/yardimci.mjs <ekran-klasörü>
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { taklitAc } from "./cpp-taklit.mjs";
import { sqlSunucusu } from "./sql-motor.mjs";

const ekran = resolve(process.argv[2]);
mkdirSync(ekran, { recursive: true });
const sunucu = await sqlSunucusu();
const son = `[...document.querySelectorAll(".pb-og-yanit")].at(-1)?.innerText ?? ""`;
const say = `document.querySelectorAll(".pb-og-yanit").length`;
const panelAc = async (t) => {
	await t.tikla(t.q(".pb-og-dugme"));
	await t.bekle(t.q(".pb-og-secenekler"));
};
const sec = async (t, ad) => {
	if (!(await t.d(`document.querySelector(".pb-og-secenekler details").open`))) await t.tikla(t.q(".pb-og-secenekler summary"));
	const n = await t.d(say);
	await t.tikla(`[...document.querySelectorAll(".pb-og-secenekler button")].find((b) => b.innerText === ${JSON.stringify(ad)})`);
	await t.bekle(`${say} > ${n}`);
	return t.d(son);
};
const sor = async (t, metin) => {
	const n = await t.d(say);
	await t.deger(".pb-og-sor textarea", metin);
	await t.tikla(t.q(".pb-og-sor button"));
	await t.bekle(`${say} > ${n}`);
	return t.d(son);
};

async function ders() {
	const t = await taklitAc({ gorunum: { screen: "lessons", lesson: "cpp.c05-for-dongusu" }, w: 1920, h: 1080 });
	try {
		await t.bekle(t.q(".pb-lesson-page"));
		await panelAc(t);
		const bas = await t.d(`document.querySelector(".pb-og-bas").innerText`);
		assert.match(bas, /Yanıtlar derslerden ve hata rehberinden gelir/);
		assert.equal(await t.d(`document.querySelectorAll(".pb-og-secenekler button").length`), 18);
		assert.equal(await t.d(`document.querySelector(".pb-og-ayar select").value`), "cpp.c05-for-dongusu");
		await t.cek(join(ekran, "1-bos.png"));
		assert.match(await sec(t, "Daha basit anlat"), /Dayandığı ders:/);
		assert.match(await sec(t, "Günlük hayattan örnek ver"), /Ne zaman işine yarar/);
		const [a, b] = [await sec(t, "Başka bir örnek göster"), await sec(t, "Başka bir örnek göster")];
		assert.notEqual(a, b, "ikinci basış sıradaki örneği gösterir");
		await t.cek(join(ekran, "2-ornek.png"));
		assert.match(await sec(t, "Öteki dillerde nasıl yazılır?"), /Assembly[^]*JavaScript/);
		assert.match(await sec(t, "Önce hangi derse bakmalıyım?"), /yararlı olur/);
		assert.match(await sec(t, "Kodu satır satır anlat"), /kodu aşağıdaki kutuya yapıştır/);
		assert.match(await sor(t, "Bana ipucu ver"), /takılınıyor/);
		assert.match(await sec(t, "Bana ipucu ver"), /takılınıyor/);
		assert.match(await sec(t, "Bu satır ne işe yarıyor?"), /kutuya yaz/);
		assert.match(await sec(t, "Hangi konuyu tekrar etmeliyim?"), /tekrar/i);
		// Soru sor: yanlış seçince yeniden denenir, doğru seçince açıklama gelir.
		await sec(t, "Bana soru sor");
		const secim = `[...document.querySelectorAll(".pb-og-secim button")]`;
		assert.equal(await t.d(`${secim}.length >= 2`), true);
		const n = await t.d(`${secim}.length`);
		for (let i = 0; i < n; i++) {
			await t.d(`${secim}[${i}].click()`);
			if (await t.d(`/Doğru\\./.test(${son})`)) break;
		}
		assert.match(await t.d(son), /Doğru\./);
		await t.cek(join(ekran, "3-soru.png"));
		assert.match(await sor(t, "referans nedir"), /[Rr]eferans/);
		assert.match(await sor(t, "fotosentez nedir"), /derslerde yok/);
		// Konuşmada arama yalnız eşleşen yanıtları bırakır; kutu boşalınca hepsi döner.
		const hepsi = await t.d(say);
		await t.deger(".pb-og-gecmis input", "fotosentez");
		await t.bekle(`${say} === 1`);
		assert.match(await t.d(`document.querySelector(".pb-og-gecmis [role=status]").innerText`), /1 yanıtta bulundu/);
		await t.cek(join(ekran, "3b-arama.png"));
		await t.deger(".pb-og-gecmis input", "");
		await t.bekle(`${say} === ${hepsi}`);
		// Kaynak bağlantısı dersi açar, panel ve yanıtlar durur.
		await sor(t, "vector nedir");
		await t.tikla(`[...document.querySelectorAll(".pb-og-yanit")].at(-1).querySelector(".pb-og-kaynak button")`);
		await t.bekle(`document.querySelector(".pb-og") && document.querySelector(".pb-lesson-page")`);
		// Esc paneli kapatır, dersten çıkmaz.
		await t.tus("Escape");
		await t.bekle(`!document.querySelector(".pb-og")`);
		assert.equal(await t.d(`!!${t.q(".pb-lesson-page")}`), true);
	} finally {
		await t.kapat();
	}
}

async function lab() {
	const t = await taklitAc({ gorunum: { screen: "cpplab", editor: "codemirror" }, izin: true, dosyalar: { deneme: "for (int i = 0; i < 3; i++) {}\n" }, w: 1366, h: 768 });
	try {
		await t.bekle(t.q(".cpp-dosya"));
		await t.tikla(t.q(".cpp-dosya"));
		await t.bekle(`document.querySelector(".cm-content")?.innerText.startsWith("for")`);
		await panelAc(t);
		assert.match(await sec(t, "Bu satır ne işe yarıyor?"), /1\. satır[^]*for döngüsüdür/);
		assert.match(await sor(t, "use of undeclared identifier 'cout'").then(() => sec(t, "Bu hatayı neden aldım?")), /hata iletisi yok|std/);
		await t.deger(".pb-og-sor textarea", "expected ';' after expression");
		assert.match(await sec(t, "Bu hatayı neden aldım?"), /Olası neden/);
		await t.cek(join(ekran, "4-lab.png"));
	} finally {
		await t.kapat();
	}
}

/** Eğitim sayfasında yardımcı, son çalışılan dersin değil açık eğitimin diline bağlanır. */
async function egitimSayfasi() {
	const t = await taklitAc({ gorunum: { screen: "lessons", lesson: "cpp.c05-for-dongusu" }, w: 1366, h: 768 });
	try {
		await t.bekle(t.q(".pb-lesson-page"));
		const git = (g) => t.d(`(window.__eski = true, sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(g))}), location.reload(), true)`).catch(() => {});
		await git({ screen: "lessons", egitim: "web", sekme: "harita" });
		await t.bekle(`!window.__eski && ${t.q(".pb-egitim")}`);
		await panelAc(t);
		assert.match(await t.d(`document.querySelector(".pb-og").innerText`), /HTML/);
		assert.match(await sor(t, "flexbox nedir"), /flex/i);
		await git({ screen: "lessons", egitim: "javascript", sekme: "uygulamalar" });
		await t.bekle(`!window.__eski && ${t.q("[data-uygulama]")}`);
		await t.tikla(`[...document.querySelectorAll("[data-uygulama]")].find((x) => x.dataset.uygulama.endsWith("dolap-numarasi")).querySelector("button")`);
		await t.bekle(t.q(".pb-uyg"));
		// Çalışmanın kendi bağlamı eğitim sayfasınınkinden önce gelir.
		assert.equal(await t.d(`document.querySelector(".pb-og-ayar select").value`), "javascript.j04-kapsam");
	} finally {
		await t.kapat();
	}
}

async function sinav() {
	const t = await taklitAc({ gorunum: { screen: "lessons", egitim: "cpp", bolum: "sinav" }, w: 1366, h: 768 });
	try {
		await t.bekle(t.metin("Sınavı başlat"));
		await t.tikla(t.metin("Sınavı başlat"));
		await t.tikla(t.q(".pb-og-dugme"));
		await t.bekle(t.q(".pb-og-sinav"));
		assert.equal(await t.d(`!!${t.q(".pb-og-secenekler")} || !!${t.q(".pb-og-sor")}`), false);
		await t.cek(join(ekran, "5-sinav.png"));
	} finally {
		await t.kapat();
	}
}

async function yerlesim() {
	const t = await taklitAc({ gorunum: { screen: "sqllab" }, sqlAdres: sunucu.adres, w: 1024, h: 640 });
	try {
		await t.tikla(t.metin("Kendi sorgunu yaz"));
		await t.bekle(t.q(".pb-so-editor .cm-content"));
		await panelAc(t);
		assert.match(await sec(t, "Bana ipucu ver"), /1\. ipucu/);
		for (const [w, h] of [[1024, 640], [1366, 768], [1920, 1080], [2560, 1600]]) {
			await t.boyut(w, h);
			await new Promise((r) => setTimeout(r, 150));
			const o = await t.d(`(() => { const p = document.querySelector(".pb-og"), r = p.getBoundingClientRect(), s = document.querySelector(".pb-og-sor button"); s.scrollIntoView(); const b = s.getBoundingClientRect();
				return { sag: r.right, yatay: p.scrollWidth <= p.clientWidth + 1, sayfa: document.documentElement.scrollWidth <= innerWidth, sor: b.bottom <= innerHeight && b.top >= 0, liste: document.querySelector(".pb-og-liste").clientHeight }; })()`);
			assert.equal(Math.round(o.sag), w);
			assert.ok(o.yatay && o.sayfa && o.sor && o.liste >= 180, `${w}x${h} ${JSON.stringify(o)}`);
			await t.cek(join(ekran, `6-${w}x${h}.png`));
		}
	} finally {
		await t.kapat();
	}
}

try {
	const l = await Promise.allSettled([ders(), lab(), egitimSayfasi(), sinav(), yerlesim()]);
	const h = l.filter((x) => x.status === "rejected");
	for (const x of h) console.error(x.reason);
	if (h.length) process.exitCode = 1;
	else console.log("ders yardımcısı: ders, eğitim sayfası, laboratuvar, sınav ve yerleşim akışları geçti");
} finally {
	sunucu.kapat();
}
