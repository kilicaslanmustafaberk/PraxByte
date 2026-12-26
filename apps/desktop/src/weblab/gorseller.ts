/**
 * HTML ve CSS görsel denetimleri (0.9.8). Öğrenci değeri değiştirir, sonucu tarayıcı çizer; ölçüler de
 * tarayıcıdan okunur. CSS içindeki `{{ad}}` yerine denetimin değeri yazılır.
 */
export type Denetim =
  | {
      ad: string;
      etiket: string;
      tur: "sec";
      secenek: string[];
      ilk: string;
    }
  | {
      ad: string;
      etiket: string;
      tur: "sayi";
      min: number;
      max: number;
      adim: number;
      ilk: number;
      birim: string;
    };
export interface WebGorseli {
  id: string;
  ders: string;
  ad: string;
  soru: string;
  yanit: string;
  html: string;
  css: string;
  denetimler: Denetim[];
  /** Ölçülecek öğenin seçicisi. */
  olc?: string;
  /** kutu: iç içe kutu çizimi; agac: öğe ağacı; secici: seçici deneme; ozgulluk: kural yarışı. */
  gorunum?: "kutu" | "agac" | "secici" | "ozgulluk";
  /** Seçici denemesinin hazır seçicileri. */
  seciciler?: string[];
  /** Yarışan kurallar; sıraları yazılış sırasıdır. */
  kurallar?: { secici: string; bildirim: string; ad: string }[];
  /** Sayfa genişliği sürgüsü; medya sorguları bu genişliğe göre çalışır. */
  genislik?: [min: number, max: number, ilk: number];
}
const sec = (
  ad: string,
  etiket: string,
  secenek: string[],
  ilk = secenek[0] ?? "",
): Denetim => ({ ad, etiket, tur: "sec", secenek, ilk });
const sayi = (
  ad: string,
  etiket: string,
  min: number,
  max: number,
  ilk: number,
  birim = "px",
  adim = 1,
): Denetim => ({ ad, etiket, tur: "sayi", min, max, adim, ilk, birim });

const KUTULAR = `<div class="kap">
  <div class="oge">1</div>
  <div class="oge">2 iki</div>
  <div class="oge">3</div>
  <div class="oge">4 dört</div>
</div>`;
const OGE = `.oge {
  padding: 10px 14px;
  background: #1f6feb;
  color: white;
  border-radius: 4px;
}`;

export const WEB_GORSELLERI: WebGorseli[] = [
  {
    id: "ic-ice",
    ders: "web.w00-html-nedir",
    ad: "Etiketler iç içe durur",
    soru: "strong öğesinin üstünde hangi öğe var?",
    yanit:
      "p. Bir öğe açılıp kapanmadan yazılan öğeler onun çocuğudur; ağaç bu yüzden dallanır.",
    html: `<main>
  <h1>Kampüs</h1>
  <p>Kütüphane <strong>22.00</strong>’ye dek açık.</p>
  <ul>
    <li>Salon A</li>
    <li>Salon B</li>
  </ul>
</main>`,
    css: "body { font-family: sans-serif; }",
    denetimler: [],
    gorunum: "agac",
  },
  {
    id: "secici",
    ders: "web.w03-css-kurali",
    ad: "Seçici hangi öğeleri bulur?",
    soru: ".not seçicisi kaç öğe bulur?",
    yanit:
      "İki. Nokta, class adını arar; öğenin etiketi fark etmez. Bir öğenin birden çok class’ı olabilir.",
    html: `<h1 id="baslik">Notlar</h1>
<p class="not">Vize</p>
<p class="not onemli">Final</p>
<ul>
  <li class="onemli">Ödev</li>
  <li>Proje</li>
</ul>`,
    css: "body { font-family: sans-serif; }",
    denetimler: [],
    gorunum: "secici",
    seciciler: ["p", ".not", ".onemli", "#baslik", "p.onemli", "ul", "li", "*"],
  },
  {
    id: "birlesik",
    ders: "web.w20-birlesik-seciciler",
    ad: "Boşluk, >, + ve ~",
    soru: "“nav > a” ile “nav a” aynı bağlantıları mı bulur?",
    yanit:
      "Hayır. > yalnız doğrudan çocuğu, boşluk ise her derinlikteki torunu da bulur.",
    html: `<nav>
  <a href="#a">Ana</a>
  <span><a href="#b">İç</a></span>
  <a href="#c">Son</a>
</nav>
<h2>Haber</h2>
<p>Birinci</p>
<p>İkinci</p>`,
    css: "body { font-family: sans-serif; }\na { margin-right: 12px; }",
    denetimler: [],
    gorunum: "secici",
    seciciler: [
      "nav a",
      "nav > a",
      "h2 + p",
      "h2 ~ p",
      "nav a:first-child",
      "p:not(h2 + p)",
    ],
  },
  {
    id: "ozgulluk",
    ders: "web.w20-ozgulluk-hesabi",
    ad: "Hangi kural kazanır?",
    soru: "#duyuru kuralı ilk yazılsa da kazanır mı?",
    yanit:
      "Evet. Önce özgüllük karşılaştırılır; yazılış sırasına yalnız özgüllük eşitse bakılır.",
    html: '<p id="duyuru" class="kart yeni">Sınav ertelendi</p>',
    css: "body { font-family: sans-serif; font-size: 22px; }",
    denetimler: [],
    gorunum: "ozgulluk",
    kurallar: [
      { secici: "#duyuru", bildirim: "color: #b3261e", ad: "kırmızı" },
      { secici: "p", bildirim: "color: #1b6e3c", ad: "yeşil" },
      { secici: ".kart", bildirim: "color: #7a4a00", ad: "kahverengi" },
      { secici: ".kart.yeni", bildirim: "color: #6a1b9a", ad: "mor" },
      { secici: "p", bildirim: "color: #0b57d0", ad: "mavi" },
    ],
  },
  {
    id: "miras",
    ders: "web.w03-oncelik-ve-kalitim",
    ad: "Kalıtım: hangi özellik çocuğa geçer?",
    soru: "Karta verilen border içindeki paragrafa da geçer mi?",
    yanit:
      "Hayır. color ve font-size çocuklara geçer; border, padding ve margin geçmez.",
    html: `<section class="kart">
  <h2>Yemekhane</h2>
  <p>Bugün mercimek var.</p>
</section>`,
    css: `.kart {
  color: {{renk}};
  font-size: {{boy}};
  border: {{kenar}} solid #1f6feb;
}
p {
  color: {{p}};
}`,
    denetimler: [
      sec("renk", "Kart: color", ["#0b57d0", "#1b6e3c", "#b3261e"]),
      sayi("boy", "Kart: font-size", 12, 28, 18),
      sayi("kenar", "Kart: border", 0, 8, 2),
      sec("p", "p: color", ["inherit", "#444444", "#6a1b9a"]),
    ],
    olc: "p",
  },
  {
    id: "kutu",
    ders: "web.w04-kutu-modeli",
    ad: "Kutunun katmanları",
    soru: "content-box iken padding artınca kutu genişler mi?",
    yanit:
      "Evet. width yalnız içeriğin genişliğidir. border-box seçilince padding ve kenar bu genişliğin içinde kalır.",
    html: '<div class="kutu">İçerik</div>\n<div>Sonraki öğe</div>',
    css: `.kutu {
  box-sizing: {{kutu}};
  width: {{en}};
  padding: {{ic}};
  border: {{kenar}} solid #1f6feb;
  margin: {{dis}};
  background: #dbe9ff;
}`,
    denetimler: [
      sayi("en", "width", 80, 240, 160, "px", 10),
      sayi("ic", "padding", 0, 40, 16),
      sayi("kenar", "border", 0, 16, 4),
      sayi("dis", "margin", 0, 40, 12),
      sec("kutu", "box-sizing", ["content-box", "border-box"]),
    ],
    olc: ".kutu",
    gorunum: "kutu",
  },
  {
    id: "flex",
    ders: "web.w05-flexbox",
    ad: "Esnek kutunun iki ekseni",
    soru: "flex-direction column olunca justify-content hangi yönde çalışır?",
    yanit:
      "Dikey yönde. justify-content ana eksende, align-items çapraz eksende hizalar; yön değişince eksenler de değişir.",
    html: KUTULAR,
    css: `.kap {
  display: flex;
  flex-direction: {{yon}};
  justify-content: {{ana}};
  align-items: {{capraz}};
  flex-wrap: {{sar}};
  gap: {{ara}};
  height: 190px;
  background: #eef2f8;
}
${OGE}`,
    denetimler: [
      sec("yon", "flex-direction", ["row", "row-reverse", "column"]),
      sec("ana", "justify-content", [
        "flex-start",
        "center",
        "flex-end",
        "space-between",
        "space-evenly",
      ]),
      sec("capraz", "align-items", [
        "stretch",
        "flex-start",
        "center",
        "flex-end",
      ]),
      sec("sar", "flex-wrap", ["nowrap", "wrap"]),
      sayi("ara", "gap", 0, 60, 8),
    ],
  },
  {
    id: "flex-pay",
    ders: "web.w23-flex-paylasim",
    ad: "Boş yer nasıl paylaşılır?",
    soru: "2. öğenin flex-grow değeri 2 iken boş yerin kaçta kaçını alır?",
    yanit:
      "Üçte ikisini. Bir öğenin payı, kendi değerinin toplam grow değerine oranıdır (2 / (1 + 2)).",
    html: `<div class="kap">
  <div class="oge a">A</div>
  <div class="oge b">B</div>
</div>`,
    css: `.kap { display: flex; width: 420px; background: #eef2f8; }
.a { flex: {{ag}} {{as}} {{ab}}; }
.b { flex: {{bg}} {{bs}} {{bb}}; background: #1b6e3c; }
${OGE.replace("  background: #1f6feb;\n", "")}
.a { background: #1f6feb; }`,
    denetimler: [
      sayi("ag", "A: flex-grow", 0, 4, 1, ""),
      sayi("bg", "B: flex-grow", 0, 4, 2, ""),
      sayi("as", "A: flex-shrink", 0, 4, 1, ""),
      sayi("bs", "B: flex-shrink", 0, 4, 1, ""),
      sayi("ab", "A: flex-basis", 0, 360, 60, "px", 20),
      sayi("bb", "B: flex-basis", 0, 360, 60, "px", 20),
    ],
    olc: ".b",
  },
  {
    id: "grid",
    ders: "web.w05-grid",
    ad: "Izgaranın sütunları",
    soru: "Dört öğe üç sütuna sığmazsa ne olur?",
    yanit: "Izgara kendiliğinden yeni bir satır açar.",
    html: KUTULAR,
    css: `.kap {
  display: grid;
  grid-template-columns: {{ilk}} repeat({{sutun}}, 1fr);
  gap: {{ara}};
  background: #eef2f8;
}
.oge:first-child {
  grid-column: span {{yayil}};
}
${OGE}`,
    denetimler: [
      sayi("sutun", "1fr sütun sayısı", 1, 5, 2, ""),
      sec("ilk", "İlk sütun", ["1fr", "2fr", "80px", "auto"]),
      sayi("yayil", "1. öğe: span", 1, 3, 1, ""),
      sayi("ara", "gap", 0, 40, 8),
    ],
  },
  {
    id: "konum",
    ders: "web.w05-konumlandirma",
    ad: "position değişince yer kime göre belirlenir?",
    soru: "absolute olan öğenin eski yeri boş kalır mı?",
    yanit:
      "Hayır. absolute ve fixed öğe akıştan çıkar, ardındaki öğe yukarı kayar. relative öğenin eski yeri boş kalır.",
    html: `<div class="cerceve">
  <div class="kutu">Kutu</div>
  <div class="yan">Sonraki öğe</div>
</div>`,
    css: `.cerceve {
  position: relative;
  height: 150px;
  margin: 12px;
  background: #eef2f8;
  border: 1px dashed #56657a;
}
.kutu {
  position: {{konum}};
  top: {{ust}};
  left: {{sol}};
  padding: 10px;
  background: #1f6feb;
  color: white;
}
.yan { padding: 10px; }`,
    denetimler: [
      sec("konum", "position", ["static", "relative", "absolute", "fixed"]),
      sayi("ust", "top", 0, 100, 30),
      sayi("sol", "left", 0, 200, 40),
    ],
    olc: ".kutu",
  },
  {
    id: "katman",
    ders: "web.w23-katmanlar",
    ad: "Üste kim çıkar?",
    soru: "position: static iken z-index: 9 işe yarar mı?",
    yanit:
      "Hayır. Bu örnekte z-index yalnız konumlandırılmış öğede etkilidir; static öğede yok sayılır.",
    html: `<div class="a">A</div>
<div class="b">B</div>`,
    css: `div { width: 120px; height: 80px; padding: 8px; color: white; }
.a {
  position: {{ka}};
  z-index: {{za}};
  background: #1f6feb;
}
.b {
  position: {{kb}};
  z-index: {{zb}};
  margin: -50px 0 0 60px;
  background: #b3261e;
}`,
    denetimler: [
      sec("ka", "A: position", ["static", "relative"], "relative"),
      sayi("za", "A: z-index", -1, 9, 1, ""),
      sec("kb", "B: position", ["static", "relative"], "relative"),
      sayi("zb", "B: z-index", -1, 9, 2, ""),
    ],
  },
  {
    id: "duyarli",
    ders: "web.w06-duyarli-tasarim",
    ad: "Genişlik değişince yerleşim",
    soru: "Sütunlar hangi genişlikte yan yana geçer?",
    yanit:
      "Seçtiğin eşikte. Medya sorgusu, sayfa genişliği eşiğe ulaşınca içindeki kuralları açar.",
    html: `<header>PraxKafe</header>
<main>
  <article>Menü</article>
  <article>Saatler</article>
  <article>Adres</article>
</main>`,
    css: `body { margin: 0; font-family: sans-serif; }
header { padding: 10px; background: #1f6feb; color: white; }
main { display: grid; gap: 8px; padding: 8px; }
article { padding: 14px; background: #dbe9ff; }
@media (min-width: {{esik}}) {
  main { grid-template-columns: repeat(3, 1fr); }
  header { background: #1b6e3c; }
}`,
    denetimler: [sayi("esik", "min-width eşiği", 240, 560, 420, "px", 20)],
    genislik: [220, 640, 360],
  },
];

/** Denetim değerleri CSS metnine yerleştirilir. */
export function cssYaz(g: WebGorseli, d: Record<string, string | number>) {
  return g.css.replace(/\{\{(\w+)\}\}/g, (_, ad: string) => {
    const x = g.denetimler.find((y) => y.ad === ad);
    return `${d[ad] ?? x?.ilk ?? ""}${x?.tur === "sayi" ? x.birim : ""}`;
  });
}

/** Seçicinin özgüllüğü: [id, class, etiket]. Yalnız örneklerdeki yalın seçiciler için. */
export function ozgulluk(s: string): [number, number, number] {
  const say = (r: RegExp) => s.match(r)?.length ?? 0;
  return [say(/#[\w-]+/g), say(/\.[\w-]+/g), say(/(?:^|[\s>+~])[a-z]+/g)];
}
/** Açık kurallardan kazananın sırası; yoksa -1. */
export function kazanan(l: { secici: string; acik: boolean }[]): number {
  let k = -1;
  let en = [-1, -1, -1];
  l.forEach((x, i) => {
    if (!x.acik) return;
    const o = ozgulluk(x.secici);
    const fark = o.map((v, j) => v - (en[j] ?? 0)).find((v) => v) ?? 0;
    if (fark >= 0) [k, en] = [i, o];
  });
  return k;
}
