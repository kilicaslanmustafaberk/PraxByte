import { cev } from "../dil/index.ts";
/**
 * Etkileşimli HTML ve CSS araçlarının tanımları (0.9.6). Araç yalnız denetimlerden HTML ve CSS üretir;
 * sonucu tarayıcının kendisi, laboratuvardaki kısıtlı çerçevede çizer. Yazılan ölçüler o çizimden okunur.
 */

export type Degerler = Record<string, string>;
export type Denetim = {
  k: string;
  ad: string;
  ilk: string;
  /** Bu denetim yalnız koşul sağlanınca işe yarar; öbür durumda kapalıdır. */
  acik?: (d: Degerler) => boolean;
} & (
  | { tur: "sec"; secenekler: readonly string[] }
  | { tur: "sayi"; enAz: number; enCok: number; adim?: number; birim?: string }
);
export interface Arac {
  id: string;
  ad: string;
  giris: string;
  gruplar: { ad: string; denetimler: Denetim[] }[];
  kur: (d: Degerler) => { html: string; css: string };
  /** Ölçüsü yazılacak öğe. */
  olculen: string;
  /** Seçilen değerlerin sonucunu anlatan cümle. */
  not: (d: Degerler) => string;
  gorevler: { metin: string; tamam: (d: Degerler) => boolean }[];
  /** Kaydırılan örnekler için sabit önizleme yüksekliği. */
  yukseklik?: number;
  dersler: string[];
}

const sec = (
  k: string,
  secenekler: string,
  acik?: Denetim["acik"],
): Denetim => ({
  k,
  ad: k,
  tur: "sec",
  secenekler: secenekler.split("|"),
  ilk: secenekler.split("|")[0] ?? "",
  ...(acik ? { acik } : {}),
});
const sayi = (
  k: string,
  ilk: number,
  enAz: number,
  enCok: number,
  birim = "px",
  ek: { ad?: string; adim?: number; acik?: Denetim["acik"] } = {},
): Denetim => ({
  k,
  ad: k,
  tur: "sayi",
  ilk: String(ilk),
  enAz,
  enCok,
  birim,
  ...ek,
});
const kural = (secici: string, l: (string | false)[]) =>
  `${secici} {\n${l
    .filter(Boolean)
    .map((x) => `  ${x};\n`)
    .join("")}}`;
const n = (d: Degerler, k: string) => Number(d[k]);
const kutular = (d: Degerler) =>
  `<div class="kap">\n${Array.from(
    { length: n(d, "kutu") },
    (_, i) =>
      `  <div class="kutu${i === 1 ? " secili" : ""}">${i + 1}${i === 2 ? "<br>uzun" : ""}</div>`,
  ).join("\n")}\n</div>`;
const KUTU_BICIMI =
  ".kutu {\n  padding: 8px 14px;\n  background-color: #dff0e0;\n  border: 1px solid #17531b;\n}\n.secili {\n  background-color: #f6c945;\n}";

export const ARACLAR: Arac[] = [
  {
    id: "kutu",
    ad: cev("Kutu modeli"),
    giris: cev(
      "Kaydırıcıları oynat. Turuncu alan dış boşluk, yeşil çerçeve kenarlık, açık yeşil iç boşluk, beyaz bölüm içeriktir.",
    ),
    gruplar: [
      {
        ad: cev("Kart"),
        denetimler: [
          sayi("width", 200, 80, 400),
          sayi("height", 80, 40, 200),
          sayi("padding", 20, 0, 60),
          sayi("border-width", 6, 0, 30),
          sayi("margin", 24, 0, 60),
          sec("box-sizing", "content-box|border-box"),
        ],
      },
    ],
    olculen: ".kart",
    kur: (d) => ({
      html: '<div class="alan">\n  <div class="kart"><div class="icerik">İçerik</div></div>\n</div>',
      css: `${kural(".kart", [
        `box-sizing: ${d["box-sizing"]}`,
        `width: ${d.width}px`,
        `height: ${d.height}px`,
        `padding: ${d.padding}px`,
        `border: ${d["border-width"]}px solid #17531b`,
        `margin: ${d.margin}px`,
        "background-color: #b9e2bc",
      ])}\n${kural(".icerik", ["height: 100%", "background-color: white"])}\n${kural(
        ".alan",
        ["display: inline-block", "background-color: #f3c38b"],
      )}`,
    }),
    not: (d) => {
      const [g, p, b, m] = [
        n(d, "width"),
        n(d, "padding"),
        n(d, "border-width"),
        n(d, "margin"),
      ];
      const ek = 2 * p + 2 * b;
      return d["box-sizing"] === "border-box"
        ? cev(
            "border-box: width kenarlık dahil genişliktir. Görünen genişlik {0}, içeriğe kalan {1}, sayfada kapladığı yer {2} piksel.",
            Math.max(g, ek),
            Math.max(0, g - ek),
            Math.max(g, ek) + 2 * m,
          )
        : cev(
            "content-box: width yalnız içeriğin genişliğidir. Görünen genişlik {0} + {1} = {2}, sayfada kapladığı yer {3} piksel.",
            g,
            ek,
            g + ek,
            g + ek + 2 * m,
          );
    },
    gorevler: [
      {
        metin: cev("width 200 iken kartın görünen genişliği de 200 olsun."),
        tamam: (d) =>
          d.width === "200" &&
          (d["box-sizing"] === "border-box" ||
            n(d, "padding") + n(d, "border-width") === 0) &&
          2 * (n(d, "padding") + n(d, "border-width")) <= 200,
      },
      {
        metin: cev(
          "Kart sayfada tam 300 piksel yer kaplasın (dış boşluk dahil).",
        ),
        tamam: (d) => {
          const ek = 2 * (n(d, "padding") + n(d, "border-width"));
          const g =
            d["box-sizing"] === "border-box"
              ? Math.max(n(d, "width"), ek)
              : n(d, "width") + ek;
          return g + 2 * n(d, "margin") === 300;
        },
      },
    ],
    dersler: ["web.w04-kutu-modeli", "web.w22-olcu-sinirlari"],
  },
  {
    id: "flex",
    ad: "Flexbox",
    giris: cev(
      "Üstteki ayarlar kapsayıcıya, alttakiler yalnız sarı kutuya uygulanır.",
    ),
    gruplar: [
      {
        ad: cev("Kapsayıcı"),
        denetimler: [
          sec("flex-direction", "row|row-reverse|column|column-reverse"),
          sec("flex-wrap", "nowrap|wrap|wrap-reverse"),
          sec(
            "justify-content",
            "flex-start|center|flex-end|space-between|space-around|space-evenly",
          ),
          sec("align-items", "stretch|flex-start|center|flex-end|baseline"),
          sec(
            "align-content",
            "stretch|flex-start|center|flex-end|space-between|space-around",
            (d) => d["flex-wrap"] !== "nowrap",
          ),
          sayi("gap", 10, 0, 40),
          sayi("kutu", 4, 2, 12, "", { ad: cev("Kutu sayısı") }),
        ],
      },
      {
        ad: cev("Sarı kutu (2)"),
        denetimler: [
          sayi("flex-grow", 0, 0, 5, ""),
          sayi("flex-shrink", 1, 0, 5, ""),
          sec("flex-basis", "auto|80px|160px|50%"),
          sec("align-self", "auto|flex-start|center|flex-end|stretch"),
          sayi("order", 0, -5, 5, ""),
        ],
      },
    ],
    olculen: ".secili",
    kur: (d) => ({
      html: kutular(d),
      css: `${kural(".kap", [
        "display: flex",
        `flex-direction: ${d["flex-direction"]}`,
        `flex-wrap: ${d["flex-wrap"]}`,
        `justify-content: ${d["justify-content"]}`,
        `align-items: ${d["align-items"]}`,
        d["flex-wrap"] !== "nowrap" && `align-content: ${d["align-content"]}`,
        `gap: ${d.gap}px`,
        "height: 260px",
        "border: 2px dashed #767f76",
      ])}\n${KUTU_BICIMI.replace(
        "\n.secili {\n",
        `\n.secili {\n${["flex-grow", "flex-shrink", "flex-basis", "align-self", "order"].map((k) => `  ${k}: ${d[k]};\n`).join("")}`,
      )}`,
    }),
    not: (d) => {
      const dikey = d["flex-direction"]?.startsWith("column");
      return dikey
        ? cev(
            "Ana eksen dikey: justify-content yukarıdan aşağıya, align-items yana doğru dizer.",
          )
        : cev(
            "Ana eksen yatay: justify-content yana doğru, align-items yukarıdan aşağıya dizer.",
          );
    },
    gorevler: [
      {
        metin: cev("Kutuları hem yatayda hem dikeyde ortala."),
        tamam: (d) =>
          d["justify-content"] === "center" &&
          d["align-items"] === "center" &&
          d["align-self"] === "auto" &&
          d["flex-grow"] === "0" &&
          (d["flex-wrap"] === "nowrap" || d["align-content"] === "center"),
      },
      {
        metin: cev(
          "Sarı kutu boş kalan bütün yeri kaplasın, öbürleri kendi boyunda kalsın.",
        ),
        tamam: (d) => n(d, "flex-grow") > 0,
      },
      {
        metin: cev(
          "HTML'ye dokunmadan sarı kutuyu en başa al. (Okunan sıra değişmez.)",
        ),
        tamam: (d) =>
          n(d, "order") < 0 && !d["flex-direction"]?.endsWith("reverse"),
      },
    ],
    dersler: [
      "web.w05-flexbox",
      "web.w23-flex-hizalama",
      "web.w23-flex-paylasim",
    ],
  },
  {
    id: "grid",
    ad: "Grid",
    giris: cev(
      "Sütunları seç, sonra sarı kutuyu çizgi numarasıyla yerleştir. Çizgiler 1'den başlar.",
    ),
    gruplar: [
      {
        ad: cev("Kapsayıcı"),
        denetimler: [
          sec(
            "grid-template-columns",
            "1fr 1fr 1fr|1fr 2fr 1fr|120px 1fr|100px 100px 100px|repeat(auto-fit, minmax(120px, 1fr))|repeat(auto-fill, minmax(120px, 1fr))",
          ),
          sec("grid-auto-rows", "auto|60px|minmax(60px, auto)"),
          sayi("column-gap", 10, 0, 40),
          sayi("row-gap", 10, 0, 40),
          sec("justify-items", "stretch|start|center|end"),
          sec("align-items", "stretch|start|center|end"),
          sec("justify-content", "start|center|end|space-between"),
          sec("align-content", "start|center|end|space-between"),
          sec("grid-auto-flow", "row|column|row dense"),
          sayi("kutu", 6, 2, 12, "", { ad: cev("Kutu sayısı") }),
        ],
      },
      {
        ad: cev("Sarı kutu (2)"),
        denetimler: [
          sec("grid-column", "auto|1 / 3|2 / 4|span 2|1 / -1"),
          sec("grid-row", "auto|1|2|span 2"),
          sec("justify-self", "auto|start|center|end|stretch"),
          sec("align-self", "auto|start|center|end|stretch"),
        ],
      },
    ],
    olculen: ".secili",
    kur: (d) => ({
      html: kutular(d),
      css: `${kural(".kap", [
        "display: grid",
        ...[
          "grid-template-columns",
          "grid-auto-rows",
          "grid-auto-flow",
          "justify-items",
          "align-items",
          "justify-content",
          "align-content",
        ].map((k) => `${k}: ${d[k]}`),
        `column-gap: ${d["column-gap"]}px`,
        `row-gap: ${d["row-gap"]}px`,
        "min-height: 260px",
        "border: 2px dashed #767f76",
      ])}\n${KUTU_BICIMI.replace(
        "\n.secili {\n",
        `\n.secili {\n${["grid-column", "grid-row", "justify-self", "align-self"].map((k) => `  ${k}: ${d[k]};\n`).join("")}`,
      )}`,
    }),
    not: (d) =>
      /auto-fi/.test(d["grid-template-columns"] ?? "")
        ? cev(
            "Sütun sayısını tarayıcı seçer: en az 120 piksellik kaç sütun sığıyorsa. auto-fit boş sütunları kapatır, auto-fill yerlerini korur.",
          )
        : /fr/.test(d["grid-template-columns"] ?? "")
          ? cev(
              "fr, sabit sütunlar ve boşluklar düşüldükten sonra kalan yeri paylaşır. fr varken justify-content için boş yer kalmaz.",
            )
          : cev(
              "Bütün sütunlar sabit. Artan boş yeri justify-content dağıtır.",
            ),
    gorevler: [
      {
        metin: cev("Sarı kutu ilk satırda baştan sona uzansın."),
        tamam: (d) =>
          d["grid-column"] === "1 / -1" &&
          d["grid-row"] === "1" &&
          ["auto", "stretch"].includes(d["justify-self"] ?? "") &&
          (d["justify-self"] === "stretch" || d["justify-items"] === "stretch"),
      },
      {
        metin: cev("Ortadaki sütun, yanlardakilerin iki katı pay alsın."),
        tamam: (d) => d["grid-template-columns"] === "1fr 2fr 1fr",
      },
    ],
    dersler: [
      "web.w05-grid",
      "web.w23-grid-sutunlari",
      "web.w23-grid-yerlestirme",
    ],
  },
  {
    id: "konum",
    ad: cev("Konumlandırma"),
    giris: cev(
      "Sarı kutunun position değerini değiştir ve önizlemeyi kaydır. Kesik çizgili alan, konumlandırılmış kapsayıcıdır.",
    ),
    gruplar: [
      {
        ad: cev("Sarı kutu"),
        denetimler: [
          sec("position", "static|relative|absolute|fixed|sticky"),
          sayi("top", 0, -40, 120, "px", {
            acik: (d) => d.position !== "static",
          }),
          sayi("left", 0, -40, 200, "px", {
            acik: (d) => d.position !== "static",
          }),
          sayi("z-index", 1, -1, 3, "", {
            acik: (d) => d.position !== "static",
          }),
        ],
      },
      {
        ad: cev("Kapsayıcı"),
        denetimler: [
          {
            ...sec("kap", "relative|static"),
            ad: cev("Kapsayıcının position değeri"),
          },
        ],
      },
    ],
    olculen: ".secili",
    yukseklik: 300,
    kur: (d) => ({
      html: '<p>Kapsayıcıdan önceki metin.</p>\n<div class="kap">\n  <div class="kutu">1</div>\n  <div class="kutu secili">2</div>\n  <div class="kutu">3</div>\n</div>\n<p class="uzun">Kaydırmak için uzun metin.</p>',
      css: `${kural(".secili", [
        `position: ${d.position}`,
        d.position !== "static" && `top: ${d.top}px`,
        d.position !== "static" && `left: ${d.left}px`,
        d.position !== "static" && `z-index: ${d["z-index"]}`,
        "width: 120px",
        "background-color: #f6c945",
      ])}\n${kural(".kap", [`position: ${d.kap}`, "height: 260px", "padding: 10px", "border: 2px dashed #767f76"])}\n${kural(".kutu", ["position: relative", "padding: 8px 14px", "border: 1px solid #17531b"]).replace("  position: relative;\n", "")}\n${kural(".uzun", ["height: 600px"])}`,
    }),
    not: (d) =>
      ({
        static: cev(
          "static: olağan akış. top, left ve z-index bu kutuda işlemez.",
        ),
        relative: cev(
          "relative: kutu kendi yerinden kayar, akıştaki yeri boş kalır; 3 numara yukarı çıkmaz.",
        ),
        absolute:
          d.kap === "relative"
            ? cev(
                "absolute: kutu akıştan çıkar ve kapsayıcının köşesine göre yerleşir; 3 numara onun yerine geçer.",
              )
            : cev(
                "absolute: konumlandırılmış kapsayıcı olmadığı için kutu sayfanın köşesine göre yerleşir.",
              ),
        fixed: cev(
          "fixed: kutu önizleme penceresine göre durur; kaydırınca yerinde kalır.",
        ),
        sticky: cev(
          "sticky: kutu kaydırılırken top sınırına gelince yapışır, kapsayıcısı bitince onunla birlikte gider.",
        ),
      })[d.position ?? "static"] ?? "",
    gorevler: [
      {
        metin: cev(
          "Kutu, kapsayıcının sol üst köşesinden 20 piksel içeride dursun ve akıştan çıksın.",
        ),
        tamam: (d) =>
          d.position === "absolute" &&
          d.kap === "relative" &&
          d.top === "20" &&
          d.left === "20",
      },
      {
        metin: cev(
          "Kaydırınca kutu pencerenin üstüne yapışsın, kapsayıcı bitince gitsin.",
        ),
        tamam: (d) => d.position === "sticky" && n(d, "top") >= 0,
      },
    ],
    dersler: ["web.w05-konumlandirma", "web.w23-katmanlar"],
  },
];

/* Renk hesabı: WCAG 2.2 bağıl parlaklık ve karşıtlık oranı. */
export type Rgb = [number, number, number];
export const hexOku = (s: string): Rgb | null => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s.trim())?.[1];
  if (!m) return null;
  const u = m.length === 3 ? [...m].map((c) => c + c).join("") : m;
  return [0, 2, 4].map((i) => Number.parseInt(u.slice(i, i + 2), 16)) as Rgb;
};
export const hexYaz = (r: Rgb) =>
  `#${r.map((x) => x.toString(16).padStart(2, "0")).join("")}`;
export function hslYap([r, g, b]: Rgb): Rgb {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const u = Math.max(R, G, B);
  const a = Math.min(R, G, B);
  const f = u - a;
  const l = (u + a) / 2;
  const s = f ? f / (1 - Math.abs(2 * l - 1)) : 0;
  const h = !f
    ? 0
    : u === R
      ? ((G - B) / f + 6) % 6
      : u === G
        ? (B - R) / f + 2
        : (R - G) / f + 4;
  return [Math.round(h * 60) % 360, Math.round(s * 100), Math.round(l * 100)];
}
export function hsldenRgb([h, s, l]: Rgb): Rgb {
  const S = s / 100;
  const L = l / 100;
  const a = S * Math.min(L, 1 - L);
  const f = (i: number) => {
    const k = (i + h / 30) % 12;
    return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}
const parlaklik = (r: Rgb) => {
  const [R, G, B] = r.map((x) => {
    const c = x / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
};
/** 1 ile 21 arasında karşıtlık oranı. */
export function karsitlik(a: Rgb, b: Rgb): number {
  const [x, y] = [parlaklik(a), parlaklik(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
/** Yazı renginin aynı ton ve doygunlukta, istenen orana ulaşan en yakın hâli. */
export function okunurYap(yazi: Rgb, zemin: Rgb, oran: number): Rgb | null {
  const [h, s, l] = hslYap(yazi);
  for (let f = 0; f <= 100; f++)
    for (const y of [l - f, l + f])
      if (y >= 0 && y <= 100) {
        const r = hsldenRgb([h, s, y]);
        if (karsitlik(r, zemin) >= oran) return r;
      }
  return null;
}
