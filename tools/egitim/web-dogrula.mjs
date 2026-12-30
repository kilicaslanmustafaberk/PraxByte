// HTML ve CSS içeriğini gerçek tarayıcıda ölçer (0.9.5; görünmez Edge). Ders örnekleri, ölçü ve boşluk soruları,
// soru bankası ve web projeleri uygulamadaki kısıtlı çerçevede çizilir; ölçü, renk ve öğe sayıları içerikte
// yazanla karşılaştırılır. Kullanım: node tools/egitim/web-dogrula.mjs [--ders w05] [--tohum 24]

import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import { taklitAc } from "../acceptance/cpp-taklit.mjs";
import { SECENEKLER } from "./web-secenekler.mjs";

const arg = (ad) => {
  const i = process.argv.indexOf(ad);
  return i < 0 ? undefined : process.argv[i + 1];
};

/** Soru bankası: düzeltilmiş hâlin sağladığı, hatalı hâlin sağlamadığı ölçüler. */
const HATA_OLCUSU = {
  // 0.9.6: W10-W25 soruları.
  "ust-klasor": [['a[data-pb-href="../index.html"]', "say", 1]],
  "tarih-ogesi": [['time[datetime="2026-03-07"]', "say", 1]],
  "ic-liste-yeri": [
    [".alis > li > ul > li", "metin", "Elma"],
    [".alis > ul", "say", 0],
    [".alis > li", "say", 1],
  ],
  "fazla-hucre": [['th[colspan="2"]', "say", 1]],
  "cift-sinif": [
    ["p", "color", "rgb(255, 0, 0)"],
    ["p", "font-style", "italic"],
  ],
  "yazi-alani-degeri": [["textarea", "metin", "Merhaba"]],
  "adim-uyumsuz": [["input:valid", "say", 1]],
  "istenmeyen-gonderme": [['button[type="button"]', "say", 1]],
  "video-denetimsiz": [["video[controls]", "say", 1]],
  "svg-olcek": [["rect", "g", 96]],
  "uyarlanan-birim": [['img[srcset*=" 640w"][srcset$=" 1280w"]', "say", 1]],
  "adsiz-dugme": [['button[aria-label="Kapat"]', "say", 1]],
  "bulunulan-sayfa": [['a[aria-current="page"]', "say", 1]],
  "kardes-secici": [
    [".bir", "font-weight", 700],
    [".iki", "font-weight", 400],
  ],
  "sonu-pdf": [
    [".d", "font-weight", 700],
    [".s", "font-weight", 400],
  ],
  "not-secici": [
    ["li:first-child", "border-bottom-width", 2],
    ["li:last-child", "border-bottom-width", 0],
  ],
  "kimlik-gucu": [["p", "color", "rgb(255, 0, 0)"]],
  devralinmayan: [[".ic", "border-top-width", 3]],
  "saydam-zemin": [
    ["p", "background-color", "rgba(0, 0, 0, 0.5)"],
    ["p", "opacity", 1],
  ],
  "gecis-ozelligi": [
    [
      ".k",
      "background-image",
      "linear-gradient(90deg, rgb(0, 0, 128), rgb(0, 128, 128))",
    ],
  ],
  "genel-aile-tirnak": [["p", "font-family", "monospace"]],
  "uc-nokta": [["p", "overflow-x", "hidden"]],
  "ortalama-sinir": [
    ["main", "g", 400, 600],
    ["main", "g", 300, 300],
  ],
  "yer-kaplayan-gizleme": [[".son", "y", 8]],
  "ezilen-simge": [[".i", "g", 50]],
  "tasan-izgara": [
    ["b:last-child", "g", 190],
    ["b:last-child", "x", 218],
  ],
  "katman-etkisiz": [
    [".bir", "position", "relative"],
    [".bir", "z-index", 5],
  ],
  "mobil-ters": [
    [".k > b:last-child", "x", 8, 300],
    [".k > b:last-child", "x", 400, 800],
  ],
  "kapsayici-yok": [["p", "font-size", 24]],
  "degisken-okuma": [["h1", "color", "rgb(0, 128, 0)"]],
  "iki-donusum": [
    [".k", "x", 58],
    [".k", "g", 80],
  ],
  "kare-adi": [[".y", "animation-name", "don"]],
  "eksik-bitis": [["p", "say", 2]],
  "sayfa-ici": [['a[href="#ulasim"]', "say", 1]],
  "etiket-bagi": [['label[for="posta"]', "say", 1]],
  "radyo-grubu": [['input[type=radio][name="boy"]', "say", 2]],
  "noktasiz-sinif": [[".uyari", "color", "rgb(255, 0, 0)"]],
  "gecersiz-ozellik": [["h1", "text-align", "center"]],
  "tasan-kart": [[".kart", "g", 300]],
  "flex-yanlis-yer": [[".grup > div:last-child", "y", 8]],
  "rozet-konumu": [[".rozet", "y", 8]],
  "sabit-genislik": [
    ["main", "g", 359, 375],
    ["main", "g", 700, 1280],
  ],
  "sorgu-sirasi": [["p", "font-size", 24, 768]],
  "gecersiz-tablo": [["th", "say", 2]],
  "secici-gucu": [[".uyari", "background-color", "rgb(255, 0, 0)"]],
  "sutun-sayisi": [
    ["h2", "g", 300],
    ["h2", "x", 8],
  ],
  "alt-eksik": [['img[alt="Ulaşım haritası"]', "say", 1]],
  "gezinme-ogesi": [["nav > a", "say", 1]],
  "eposta-turu": [["input:invalid", "say", 1]],
  "yapiskan-baslik": [
    [".b", "position", "sticky"],
    [".b", "top", 0],
  ],
  "dikey-ortala": [["b", "y", 48]],
  "gecis-yeri": [[".d", "transition-duration", "0.3s"]],
  "sinif-yazimi": [["p", "display", "none"]],
  "baslik-duzeyi": [
    ["h2", "say", 1],
    ["h2", "font-size", 16],
  ],
  "alan-tirnakli": [["header", "g", 584]],
  "content-eksik": [["p", "h", 26]],
  "cift-satirlar": [
    ["li:nth-child(4)", "color", "rgb(255, 0, 0)"],
    ["li:nth-child(2)", "color", "rgb(255, 0, 0)"],
    ["li:nth-child(1)", "color", "rgb(0, 0, 0)"],
  ],
  "calc-bosluk": [["main", "g", 400]],
  "min-max-ters": [
    ["main", "g", 375, 375],
    ["main", "g", 500, 1280],
  ],
  "oran-iki-boyut": [
    [".v", "h", 180],
    [".v", "g", 320],
  ],
  "kalin-kapanmamis": [
    ["strong", "say", 1],
    ["strong", "metin", "Dikkat:"],
  ],
  "birlesik-hucre": [["tr:last-child > td", "g", 300]],
  "en-kucuk-yas": [["input:invalid", "say", 1]],
  "noktali-virgul": [
    ["p", "color", "rgb(0, 128, 0)"],
    ["p", "font-weight", 700],
  ],
  "baglanti-rengi": [["a", "color", "rgb(0, 128, 0)"]],
  "renk-kodu": [["p", "color", "rgb(26, 107, 60)"]],
  "satirici-olcu": [
    [".etiket", "g", 120],
    [".etiket", "display", "inline-block"],
  ],
  "ic-bosluk-sirasi": [
    ["p", "padding-top", 30],
    ["p", "padding-bottom", 30],
    ["p", "padding-left", 10],
    ["p", "padding-right", 10],
  ],
  "butun-sutunlar": [["h2", "g", 300]],
  "ilk-oge": [
    ["li:nth-child(1)", "font-weight", 700],
    ["li:nth-child(2)", "font-weight", 400],
  ],
  "sorgu-birimi": [
    ["p", "color", "rgb(0, 128, 0)", 375],
    ["p", "color", "rgb(0, 0, 0)", 900],
  ],
  "kaydirma-birimi": [[".k", "x", 28]],
};
/** Sonucu tahmin et: doğru seçeneğin ölçülebilir karşılığı. */
const TAHMIN_OLCUSU = {
  "bosluk-birlesir": [["p", "metin", "Bir iki üç"]],
  "ol-numara": [['ol[start="3"] > li', "say", 2]],
  "karakter-karsiligi": [
    ["p", "metin", "<em>Dikkat</em>"],
    ["em", "say", 0],
  ],
  "son-kural": [["p", "color", "rgb(0, 128, 0)"]],
  "kimlik-gucu": [["p", "color", "rgb(255, 0, 0)"]],
  "kalitim-kenarlik": [
    ["p", "color", "rgb(0, 128, 0)"],
    ["p", "border-top-width", 0],
    ["div", "border-top-width", 2],
  ],
  "toplam-genislik": [[".k", "g", 130]],
  "margin-birlesir": [
    [".a", "margin-bottom", 25],
    [".b", "margin-top", 15],
  ],
  "satirici-genislik": [[".s", "display", "inline"]],
  "space-between": [["b:first-child", "x", 8]],
  "fr-paylari": [["p:last-child", "g", 300]],
  "relative-komsu": [[".k:last-of-type", "y", 88]],
  "gecisli-yuzde": [[".ic", "g", 180]],
  "em-zinciri": [["p", "h", 60]],
  "flex-buyume": [[".b", "g", 300]],
  "sorgu-sinir": [["p", "color", "rgb(0, 128, 0)"]],
  "yorum-gorunmez": [
    ["p", "metin", "Hafta sonu açığız."],
    ["p", "y", 16],
  ],
  "sekme-basligi": [
    ["title", "say", 0],
    ["h1", "metin", "Menü"],
    ["p", "metin", "Çay"],
  ],
  "br-ve-paragraf": [
    ["p", "say", 2],
    ["p:first-child > br", "say", 1],
  ],
  "href-siz": [
    ["a:any-link", "say", 1],
    ["a:any-link", "metin", "Saatler"],
  ],
  "altbilgi-yeri": [
    ["footer", "y", 8],
    ["footer", "g", 584],
    ["main", "g", 584],
  ],
  "bos-zorunlu": [["input:invalid", "say", 2]],
  "virgullu-secici": [
    [".not", "color", "rgb(0, 128, 0)"],
    ["h2:not(.not)", "color", "rgb(0, 0, 0)"],
    ["p", "color", "rgb(0, 128, 0)"],
  ],
  "bitisik-secici": [
    ["p.not", "color", "rgb(0, 128, 0)"],
    ["div", "color", "rgb(0, 0, 0)"],
    ["p:last-child", "color", "rgb(0, 0, 0)"],
  ],
  "gizli-yer-tutar": [["div:last-child", "y", 48]],
  "satir-ici-blok": [["b:last-child", "x", 208]],
  "span-ve-aralik": [[".u", "g", 210]],
  "absolute-baba": [["b", "x", 0]],
  "en-cok-genislik": [
    ["main", "g", 400],
    ["main", "g", 320, 320],
  ],
  "kaydirma-komsu": [[".b", "y", 48]],
  "iki-sinif": [
    ["p:first-child", "display", "none"],
    [".ileti.acik", "display", "block"],
    ["p:last-child", "display", "block"],
  ],
  "alan-iki-satir": [[".c", "g", 500]],
  "uclu-gizle": [
    ["li:nth-child(3)", "display", "none"],
    ["li:nth-child(6)", "display", "none"],
    ["li:nth-child(7)", "display", "list-item"],
  ],
  "max-yazi": [["h1", "font-size", 20]],
  "orandan-genislik": [[".k", "g", 160]],
  "cover-kutusu": [
    ["img", "g", 200],
    ["img", "h", 100],
  ],
  "dar-ekranda-tasma": [
    ["table", "g", 500],
    ["table", "g", 500, 375],
  ],
  "taninmayan-etiket": [["p", "metin", "Bugün açığız."]],
  "ic-ice-liste": [
    [".alis > li", "say", 2],
    ["li", "say", 4],
  ],
  "cift-secili": [
    ["input:checked", "say", 1],
    ['input[value="b"]:checked', "say", 1],
  ],
  "bos-eposta": [
    ["input:invalid", "say", 1],
    ["#ev:invalid", "say", 1],
  ],
  "dogrudan-cocuk": [
    [".m > b", "color", "rgb(0, 128, 0)"],
    ["p > b", "color", "rgb(0, 0, 0)"],
  ],
  "rem-kok": [["p", "font-size", 32]],
  "kalan-genislik": [[".ic", "g", 260]],
  "icerik-alani": [[".ic", "g", 150]],
  "flex-kuculme": [
    ["b:nth-child(1)", "g", 100],
    ["b:nth-child(3)", "g", 100],
  ],
  "kendiliginden-sutun": [
    ["b:nth-child(4)", "x", 8],
    ["b:nth-child(3)", "x", 274.67],
  ],
  "bos-alan": [
    [".a", "g", 100],
    [".b", "g", 300],
  ],
  "sag-kenar": [["b", "x", 148]],
  "son-cizgi": [
    ["li:nth-child(1)", "border-bottom-width", 2],
    ["li:nth-child(2)", "border-bottom-width", 2],
    ["li:nth-child(3)", "border-bottom-width", 0],
  ],
  "clamp-ust": [["main", "g", 400]],
  "kucuk-resim": [["img", "g", 100]],
  "gecersiz-son": [["p", "color", "rgb(0, 128, 0)"]],
  // 0.9.6: W10-W25 soruları.
  "adres-parcasi": [['a[data-pb-href^="https://ornek.com/"]', "say", 1]],
  "iki-baslik-title": [["h1", "metin", "Çalışma saatleri"]],
  "numara-baslangici": [['ol[start="5"][reversed] > li', "say", 3]],
  "satir-birlestirme": [["tr:nth-child(2) > *", "say", 1]],
  "isaretli-kutular": [["input:checked", "say", 2]],
  "secenek-degeri": [['option[value="s"]:checked', "say", 1]],
  "sirali-araliklar": [["input:invalid", "say", 1]],
  "kapali-ayrinti": [
    ["details[open]", "say", 0],
    ["details", "h", 18],
  ],
  "acik-pencere": [
    [".a", "display", "none"],
    [".b", "display", "block"],
  ],
  "svg-konum": [["rect", "g", 40]],
  "tuval-esneme": [["canvas", "h", 150]],
  "kaynak-secimi": [['img[sizes="50vw"]', "say", 1]],
  "gizli-simge": [["button > span[aria-hidden]", "say", 1]],
  "aramada-gorunen": [["h1", "say", 1]],
  "bolge-sayisi": [["main", "say", 1]],
  "uc-yol": [["p", "color", "rgb(0, 128, 0)"]],
  "yalniz-cocuklar": [
    [".k > p", "say", 2],
    ["section > p", "font-weight", 400],
  ],
  "katman-sonucu": [["p", "color", "rgb(0, 128, 0)"]],
  currentcolor: [[".i", "border-top-color", "rgb(0, 128, 0)"]],
  "kisa-hex": [["p", "color", "rgb(0, 255, 0)"]],
  "kapsayan-zemin": [
    [".k", "background-size", "cover"],
    [".k", "g", 400],
  ],
  "em-carpimi": [[".i", "padding-left", 40]],
  "satir-boyu": [["p", "h", 90]],
  "min-kazanir": [[".k", "g", 180]],
  "cizgi-yer": [[".b", "y", 38]],
  "tasma-yukseklik": [[".son", "y", 48]],
  "aradaki-bosluk": [["b:nth-child(2)", "x", 158]],
  "iki-sutunluk": [[".a", "g", 220]],
  "baglam-ici": [
    [".b", "z-index", 2],
    [".a", "z-index", 1],
  ],
  "iki-sorgu": [["p", "font-size", 20, 700]],
  "kapsayici-olcusu": [["p", "font-size", 16, 1200]],
  "degisken-bolgesi": [
    [".a", "padding-left", 10],
    [".b", "padding-left", 30],
  ],
  "donusum-yerlesim": [[".b", "y", 48]],
  "tema-niteligi": [[".s", "background-color", "rgb(20, 26, 20)"]],
  "buyuyen-kutu": [[".k", "h", 90]],
  "govde-olcusu": [["p", "x", 70, 600]],
  "mutlak-kok": [['a[data-pb-href="/kurslar/"], a[href="/kurslar/"]', "say", 1]],
  "vurgu-okuma": [["strong", "font-weight", 700]],
  "satir-ici-genislik": [[".a", "display", "inline"]],
  "en-cok-harf": [['input[value="ABCDEF"]', "say", 1]],
  "gonderilen-dugme": [["input:enabled", "say", 1]],
  "yedek-metin": [["canvas", "h", 80]],
  "ozgun-sayfa": [["h1", "metin", "Yüzme kursu"]],
  "nitelik-basi": [["a:nth-of-type(2)", "color", "rgb(0, 0, 238)"]],
  "ucuncu-cocuk": [
    ["li:nth-child(3)", "font-weight", 700],
    ["li:nth-child(4)", "font-weight", 400],
  ],
  "sondaki-kural": [["p", "color", "rgb(0, 128, 0)"]],
  "buyuk-harf-gorunum": [["p", "text-transform", "uppercase"]],
  "yuzde-genislik": [[".i", "g", 200]],
  "golge-yer-kaplamaz": [[".b", "y", 48]],
  "gizli-ama-yerinde": [[".b", "y", 28]],
  "dikey-orta": [["b", "y", 48]],
  "orana-gore-pay": [[".b", "g", 300]],
  "fr-kalani": [[".b", "g", 380]],
  "eksi-cizgi": [[".a", "g", 150]],
  "son-kare-kalir": [[".k", "x", 8]],
  "esnek-taban": [["p", "font-size", 24]],
};

const t = await taklitAc({
  gorunum: { screen: "start" },
  w: 1366,
  h: 768,
  olcek: Number(arg("--olcek") ?? 0),
});
// Denetim modül modül istenir. Bir modül yoğun bilgisayarda 30 saniyeyi aşabildiği için uzun iş olarak izlenir.
const moduller = [
  ...new Set(
    CATALOG.filter((l) => l.id.startsWith("web.")).map(
      (l) => l.id.split(".")[1].split("-")[0],
    ),
  ),
];
const bolumler = arg("--ders")
  ? [arg("--ders")]
  : [...moduller, "terim", "soru", "proje"];
const sonuc = { say: {}, hatalar: [], uyarilar: [], kasitli: [] };
const denetle = (bolum) =>
  t.uzun(`(async () => {
	const SECENEKLER = ${JSON.stringify(SECENEKLER)};
	const S = await import("/src/weblab/sina.ts");
	const { CATALOG } = await import("/src/lessons/catalog.ts");
	const { PROJELER } = await import("/src/weblab/projeler.ts");
	const { HATALAR, TAHMINLER } = await import("/src/sorular/web.ts");
	const { duzelt } = await import("/src/sorular/tip.ts");
	const { checkFill } = await import("/src/lessons/types.ts");
	const { htmlDenetle, cssDenetle, tarayiciDestegi } = await import("/src/weblab/denetle.ts");
	const suzgec = ${JSON.stringify(bolum)};
	const tohum = ${Number(arg("--tohum") ?? 24)};
	const HO = ${JSON.stringify(HATA_OLCUSU)}, TO = ${JSON.stringify(TAHMIN_OLCUSU)};
	const hatalar = [], uyarilar = [], kasitli = [];
	// Dersin konusu olduğu için bilerek yanlış yazılmış örnekler.
	const KASITLI = ["web.w20-css-ekleme-yollari / Açıklama ve yanlış satır", "web.w07-sayfayi-denetlemek / Neden uygulanmadı?"];
	const say = { ornek: 0, olcum: 0, soru: 0, bosluk: 0, banka: 0, gorev: 0 };
	const oku = (d, [s, o]) => {
		if (o === "say") return d.say(s);
		if (o === "metin") return d.metin(s);
		// Zemin renginin tek kanalı (0-255).
		const kanal = ["kirmizi", "yesil", "mavi"].indexOf(o);
		if (kanal >= 0) return +d.stil(s, "background-color").match(/[0-9.]+/g)[kanal];
		// Çizim alanında bir noktanın rengi: "piksel 20 10".
		if (o.startsWith("piksel ")) { const [, x, y] = o.split(" "); return [...d.belge.querySelector(s).getContext("2d").getImageData(+x, +y, 1, 1).data].join(" "); }
		if ("xygh".includes(o) && o.length === 1) return Math.round(d.kutu(s)[o] * 100) / 100;
		const bir = () => d.belge.querySelector(s), pen = d.belge.defaultView;
		// Davranış ölçütleri (0.9.9): yalnız doğru yanıtta tutan sonuçlar.
		if (o === "tasma") return bir().scrollWidth > bir().clientWidth ? "var" : "yok";
		if (o.startsWith("nokta ")) { const [, x, y] = o.split(" "); return d.belge.elementFromPoint(+x, +y)?.tagName; }
		if (o.startsWith("kok ")) { const k = d.belge.documentElement; k.style.fontSize = o.slice(4) + "px"; const v = d.stil(s, "font-size"); k.style.fontSize = ""; return v; }
		if (o === "buyuyen") { const e = bir(), b = d.kutu(s).h; e.style.lineHeight = "90px"; const v = d.kutu(s).h > b ? "evet" : "hayir"; e.style.lineHeight = ""; return v; }
		if (o === "canlandirma") return bir().getAnimations().length;
		// Tarayıcının tanımadığı medya sorgusu ne kendisi ne tersi olarak eşleşir.
		if (o === "sorgu") {
			const l = [...d.belge.styleSheets, ...(d.belge.adoptedStyleSheets ?? [])].flatMap((t) => [...t.cssRules]).filter((k) => k.media).map((k) => k.media.mediaText);
			if (!l.length) throw new Error("medya kuralı yok");
			return l.every((q) => pen.matchMedia(q + " or (not " + q + ")").matches) ? "tanindi" : "taninmadi: " + l;
		}
		if (o.startsWith("odak ")) { bir().focus(); const v = d.stil(s, o.slice(5)); bir().blur(); return v; }
		return d.stil(s, o);
	};
	const ayni = (v, b) => typeof b === "number" ? Math.abs(parseFloat(v) - b) < 0.02 : v === b;
	// "kaynak": önizleme güvenlik için kaldırdığı nitelikleri (form yolu, dış adres) yazılan HTML'de arar.
	const olc = async (nerede, kaynak, denetim, olaylar, sessiz) => {
		let tamam = true;
		for (const g of new Set(denetim.map((x) => x[3] ?? 600))) {
			const l = denetim.filter((x) => (x[3] ?? 600) === g);
			const r = await S.sina({ html: "", css: "", js: "", ...kaynak }, { genislik: g, olaylar }, (d) => l.map((x) => { try { if (x[1] === "kaynak") return new DOMParser().parseFromString(kaynak.html, "text/html").querySelectorAll(x[0]).length; return x[1] === "yazim" ? htmlDenetle(kaynak.html).length + cssDenetle(kaynak.css ?? "", tarayiciDestegi).length : oku(d, x); } catch (e) { return "HATA " + e.message; } }));
			if (r.hata) { tamam = false; if (!sessiz) hatalar.push(nerede + ": " + r.hata); }
			l.forEach((x, i) => {
				say.olcum++;
				if (!ayni(r.sonuc?.[i], x[2])) { tamam = false; if (!sessiz) hatalar.push(nerede + ": " + x[0] + " " + x[1] + " @" + g + " = " + r.sonuc?.[i] + ", beklenen " + x[2]); }
			});
		}
		return tamam;
	};
	const dugmeSagi = async (k) => { const r = await S.sina({ html: "", css: "", js: "", ...k }, { genislik: 600 }, (d) => { const a = d.kutu(".kapat"), b = d.kutu(".pencere"); return Math.abs(a.x + a.g - b.x - b.g) < 1; }); return r.sonuc === true; };
	const ayir = (kod) => { const i = kod.indexOf(""); return i < 0 ? { html: kod.join("\\n") } : { html: kod.slice(0, i).join("\\n"), css: kod.slice(i + 1).join("\\n") }; };
	for (const m of CATALOG.filter((l) => l.course.id === "web" && l.id.includes(suzgec))) {
		const c = await m.load();
		for (const s of [...c.intro, ...c.details]) if (s.web) {
			say.ornek++;
			await olc(m.id + " / " + s.heading, s.web, s.web.denetim, s.web.olaylar ?? (s.web.js ? [] : undefined));
			for (const b of [...htmlDenetle(s.web.html), ...cssDenetle(s.web.css ?? "", tarayiciDestegi)])
				(KASITLI.includes(m.id + " / " + s.heading) ? kasitli : uyarilar).push(m.id + " / " + s.heading + ": " + b.dil + " " + b.satir + " " + b.metin);
		}
		for (const g of c.exercises) {
			const gorulen = new Set();
			for (let i = 0; i < tohum; i++) {
				const e = g.make(i);
				const k = JSON.stringify([e.code, e.prompt]);
				if (!e.web || gorulen.has(k)) continue;
				gorulen.add(k);
				const yer = g.id + " tohum " + i;
				if (e.kind === "predict") { say.soru++; await olc(yer, { html: e.web.html, css: e.web.css }, e.web.denetim); }
				else {
					const doldur = (v) => { let n = 0; const kod = e.code.join("\\n").replace(/___/g, () => v[n++] ?? ""); return { html: e.web.html, css: e.web.css, [e.web.alan]: kod }; };
					const en = Math.max(...e.accept.map((a) => a.length));
					for (let j = 0; j < en; j++) { say.bosluk++; const v = e.accept.map((a) => a[j] ?? a[0]); await olc(yer + " " + v.join(" | "), doldur(v), e.web.denetim); if (checkFill(e, v).status !== "ok") hatalar.push(yer + ": kabul edilmedi " + v); }
					for (const x of e.traps ?? []) for (const y of x.values) {
						const v = [...e.answer]; v[x.blank] = y;
						if (checkFill(e, v).status === "ok") hatalar.push(yer + ": tuzak kabul edildi " + y);
						if (await olc(yer, doldur(v), e.web.denetim, undefined, true)) hatalar.push(yer + ": tuzak ölçümü geçiyor: " + y);
					}
				}
			}
		}
	}
	if (!suzgec || suzgec === "terim") {
		const { WEB_TERIMLERI } = await import("/src/lessons/terimWeb.ts");
		for (const [k, x] of Object.entries(WEB_TERIMLERI)) {
			const html = x.ornek.trimStart().startsWith("<");
			say.terim = (say.terim ?? 0) + 1;
			for (const b of html ? htmlDenetle(x.ornek) : cssDenetle(x.ornek, tarayiciDestegi)) hatalar.push(k + ": " + b.metin);
			const r = await S.sina({ html: html ? x.ornek : "", css: html ? "" : x.ornek, js: "" }, {}, (d) => d.belge.styleSheets.length);
			if (r.hata) hatalar.push(k + ": " + r.hata);
		}
	}
	if (!suzgec || suzgec === "soru") {
		for (const h of HATALAR) {
			if (h.id.endsWith(".kapat-dugmesi")) {
				say.banka++;
				const l = await Promise.all([h.kod, ...h.duzeltmeler.map((d) => duzelt(h, d))].map((k) => dugmeSagi(ayir(k))));
				if (l.join() !== "false,true,false,false") hatalar.push(h.id + ": " + l);
				continue;
			}
			const o = HO[h.id.split(".").at(-1)];
			if (!o) { hatalar.push(h.id + ": ölçü yok"); continue; }
			say.banka++;
			await olc(h.id + " düzeltilmiş", ayir(duzelt(h, h.duzeltmeler[0])), o);
			if (await olc(h.id, ayir(h.kod), o, undefined, true)) hatalar.push(h.id + ": hatalı kod da istenen sonucu veriyor");
			for (const d of h.duzeltmeler.slice(1)) if (await olc(h.id, ayir(duzelt(h, d)), o, undefined, true)) hatalar.push(h.id + ": yanlış seçenek de çalışıyor: " + d);
		}
		for (const x of TAHMINLER) {
			const o = TO[x.id.split(".").at(-1)];
			if (!o) { hatalar.push(x.id + ": ölçü yok"); continue; }
			say.banka++;
			await olc(x.id, ayir(x.kod), o);
		}
	}
	if (!suzgec || suzgec === "proje") for (const p of PROJELER) for (const [i, g] of p.gorevler.entries()) {
		say.gorev++;
		const bas = await S.sina(p.baslangic, g, (d) => { try { return g.sart(d); } catch { return false; } });
		const coz = await S.sina(p.cozum, g, (d) => g.sart(d));
		if (!!bas.sonuc !== !!g.koru) hatalar.push(p.id + " görev " + (i + 1) + ": başlangıç durumu beklenenden farklı");
		if (!coz.sonuc) hatalar.push(p.id + " görev " + (i + 1) + ": çözüm sağlamıyor " + (coz.hata ?? ""));
		const baska = { ...p.baslangic, ...SECENEKLER[p.id] };
		const bsk = await S.sina(baska, g, (d) => { try { return g.sart(d); } catch { return false; } });
		if (!bsk.sonuc) hatalar.push(p.id + " görev " + (i + 1) + ": farklı ama doğru çözüm reddediliyor: " + g.metin + " " + (bsk.hata ?? ""));
	}
	return { say, hatalar, uyarilar, kasitli };
})()`);
try {
  for (const b of bolumler) {
    const r = await denetle(b);
    for (const [k, n] of Object.entries(r.say))
      sonuc.say[k] = (sonuc.say[k] ?? 0) + n;
    sonuc.hatalar.push(...r.hatalar);
    sonuc.uyarilar.push(...r.uyarilar);
    sonuc.kasitli.push(...r.kasitli);
  }
} finally {
  await t.kapat();
}
// Windows ekran ölçeği (%125, %150, %175) kenarlık gibi ince ölçüleri kesirli yapar; doğru çözüm yine geçmelidir.
const secim = arg("--ders") ?? "";
if (!secim || secim === "proje")
  for (const olcek of [1.25, 1.5, 1.75]) {
    const o = await taklitAc({
      gorunum: { screen: "start" },
      w: 1366,
      h: 768,
      olcek,
    });
    try {
      const r = await o.uzun(`(async () => {
			const S = await import("/src/weblab/sina.ts");
			const { PROJELER } = await import("/src/weblab/projeler.ts");
			const kenar = (await S.sina({ html: "<p>a</p>", css: "p { border: 1px solid }", js: "" }, {}, (d) => parseFloat(d.stil("p", "border-top-width")))).sonuc;
			const l = [];
			for (const p of PROJELER) for (const [i, g] of p.gorevler.entries())
				if (!(await S.sina(p.cozum, g, (d) => g.sart(d))).sonuc) l.push(p.id + " görev " + (i + 1) + ": çözüm ${olcek} ekran ölçeğinde sağlamıyor");
			return { kenar, l };
		})()`);
      if (!(r.kenar < 1))
        r.l.push(
          `${olcek} ekran ölçeği uygulanmadı: 1 piksellik çizgi ${r.kenar}`,
        );
      sonuc.hatalar.push(...r.l);
    } finally {
      await o.kapat();
    }
  }
for (const h of sonuc.hatalar) console.error(`HATA ${h}`);
if (process.argv.includes("--ayrinti"))
{
  for (const u of sonuc.uyarilar) console.log(`uyarı ${u}`);
  for (const u of sonuc.kasitli) console.log(`kasıtlı ${u}`);
}
const { ornek, olcum, soru, bosluk, banka, gorev } = sonuc.say;
console.log(
  `${ornek} ders örneği, ${soru} ölçü sorusu, ${bosluk} boşluk yanıtı, ${banka} soru bankası sorusu, ${gorev} proje görevi, ${sonuc.say.terim ?? 0} terim örneği; ${olcum} ölçüm. ${sonuc.hatalar.length} hata, ${sonuc.uyarilar.length} uyarı, ${sonuc.kasitli.length} kasıtlı yanlış örnek.`,
);
process.exitCode = sonuc.hatalar.length ? 1 : 0;
