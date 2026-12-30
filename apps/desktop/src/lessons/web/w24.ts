/** W24 Uyarlanan yerleşim (0.9.6): mobil öncelikli yazım, kapsayıcı sorguları. */
import {
  bc,
  bolum,
  css,
  ders,
  dersler,
  int,
  kodlu,
  kv,
  mdn,
  ogren,
  ornek,
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("w24-mobil-oncelikli", {
    neden:
      "Önce geniş ekranı yazıp telefonda her şeyi geri almak iki kat iş çıkarır. Küçükten büyüğe yazınca telefon için kural silmezsin, geniş ekran için eklersin.",
    nerede: "Her genel siteye açık sayfa.",
    hedefler: [
      "Temel kuralı dar ekran için yazar, min-width ile genişletir.",
      "Kırılma noktasını cihaza değil içeriğe göre seçer.",
    ],
    on: ["w06-duyarli-tasarim", "w23-grid-sutunlari"],
    sure: 35,
    zorluk: 3,
    giris: [
      ornek(
        "Tek sütundan üç sütuna",
        "Medya sorgusu dışındaki kurallar her ekranda geçerlidir. Dar ekranda bloklar zaten alt alta durduğu için tek sütun kuralı yazmaya gerek yoktur; sorgular yalnız ekler. Laboratuvarda genişliği değiştirip izle.",
        [
          '<div class="k"><b>1</b><b class="o">2</b><b>3</b></div>',
          ".k {\n  display: grid;\n  gap: 10px;\n}\nb {\n  height: 40px;\n  background-color: rgb(223, 240, 224);\n}\n@media (min-width: 600px) {\n  .k {\n    grid-template-columns: 1fr 1fr;\n  }\n}\n@media (min-width: 900px) {\n  .k {\n    grid-template-columns: 1fr 1fr 1fr;\n  }\n}",
        ],
        [
          [".o", "y", 58, 375],
          [".o", "x", 305, 600],
          [".o", "g", 288, 900],
        ],
      ),
      kodlu(
        "Bu satır olmadan olmaz",
        "Telefon tarayıcısı, viewport bilgisi yazılmayan sayfayı geniş ekran için sayar ve küçültüp gösterir; medya sorguların beklediğin gibi çalışmaz.",
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
      ),
      bolum("Kırılma noktası seçmek", [
        "Belirli telefon modellerinin genişliğini ezberleme; her yıl değişir. Pencereyi yavaşça genişlet, yerleşimin zorlandığı yerde bir kırılma noktası koy.",
        "Çoğu sayfaya iki kırılma noktası yeter. Sorgu gerektirmeyen araçları önce dene: flex-wrap, auto-fit, clamp().",
      ]),
    ],
    ayrinti: [
      bolum(
        "Dokunma ve fare",
        "Ekran genişliği, kullanıcının parmak mı fare mi kullandığını söylemez. Bunun için ayrı sorgular vardır.",
        tablo(
          ["Sorgu", "Anlamı"],
          ["(hover: hover)", "Üzerine gelme destekleniyor"],
          ["(pointer: coarse)", "Parmak gibi kaba işaretleme; hedefleri büyüt"],
          ["(orientation: landscape)", "Pencere yatay"],
          ["(400px <= width <= 800px)", "Aralık yazımı"],
        ),
      ),
      ornek(
        "Dokunma hedefi",
        "Parmakla basılan düğme en az 44 piksel yüksek olmalı, komşusuyla arasında boşluk bulunmalıdır. Erişilebilirlik ölçütünün alt sınırı 24 pikseldir; rahat kullanım için 44 hedeflenir.",
        [
          '<button class="d">Ara</button>',
          ".d {\n  min-width: 44px;\n  min-height: 44px;\n  padding: 0 16px;\n}",
        ],
        [[".d", "h", 44]],
      ),
    ],
    terimler: [
      [
        "mobil öncelikli",
        "mobile first",
        "Kuralları önce dar ekran için yazma yöntemi.",
      ],
      ["kırılma noktası", "breakpoint", "Yerleşimin değiştiği genişlik."],
      ["dokunma hedefi", "touch target", "Parmakla basılacak alanın boyutu."],
    ],
    hatalar: [
      [
        "min-width sorgularını büyükten küçüğe sıralamak.",
        "Geniş ekranda ikisi de uyar; sonra yazılan küçük olan kazanır.",
        "min-width sorgularını küçükten büyüğe yaz.",
      ],
      [
        "Telefonda içeriği display: none ile kaldırmak.",
        "Telefon kullanan kişi de o bilgiyi isteyebilir.",
        "İçeriği yeniden düzenle; gerekirse details içine al.",
      ],
    ],
    gercek: [
      "Bankacılık ve alışveriş sitelerinde ziyaretlerin çoğu telefondandır; tasarım da önce telefon ekranında onaylanır.",
    ],
    kavram: [
      kv(
        "Mobil öncelikli CSS'de hangi sorgu ağırlıktadır?",
        "min-width",
        {
          "max-width": "Bu, genişten dara yazımın sorgusudur.",
          orientation: "Yalnız yönü sorar.",
          print: "Yazdırma içindir.",
        },
        "Temel dar ekrandır; genişledikçe eklenir.",
        "Dar ekrandan genişe giderken ne sorarsın?",
      ),
      kv(
        "Kırılma noktasını nasıl seçersin?",
        "Yerleşimin bozulduğu genişliğe bakarak",
        {
          "En çok satan telefonun genişliğini alarak":
            "Modeller sürekli değişir.",
          "Her 100 pikselde bir": "Gereksiz kural birikir.",
          "Yalnız 1920 pikselde": "Dar ekranlar unutulur.",
        },
        "İçerik ne zaman yer istiyorsa o zaman değiştirilir.",
        "Cihaz mı, içerik mi?",
      ),
      kv(
        "min-width: 600px ve min-width: 900px kuralları yazılı. Ekran 1000 piksel. Hangileri geçerli?",
        "İkisi de; çakışmada sonra yazılan",
        {
          "Yalnız 900 olan": "600 koşulu da sağlanır.",
          "Yalnız 600 olan": "1000, 900'den de büyüktür.",
          Hiçbiri: "İki koşul da doğrudur.",
        },
        "Bu yüzden küçükten büyüğe sıralanır.",
        "1000 iki koşulu da sağlıyor mu?",
      ),
    ],
    olcu: [
      (r) => {
        const [a, b, c] = [int(r, 14, 17), int(r, 18, 22), int(r, 23, 30)];
        const g = pick(r, [375, 600, 768, 1000]);
        const s = g >= 900 ? c : g >= 600 ? b : a;
        return {
          s: `Pencere ${g} piksel genişliğinde. Yazı boyutu kaç pikseldir?`,
          html: "<p>Metin</p>",
          css: `p {\n  font-size: ${a}px;\n}\n@media (min-width: 600px) {\n  p {\n    font-size: ${b}px;\n  }\n}\n@media (min-width: 900px) {\n  p {\n    font-size: ${c}px;\n  }\n}`,
          a: "Yazı boyutu (piksel)",
          o: ["p", "font-size", s, g],
          n: `${g} pikselde uyan son kural ${s} verir. min-width: 600px, 600'ü de kapsar.`,
          i: "Hangi koşullar sağlanıyor? Sonuncusunu al.",
          t: [
            [a, "Bu yalnız 600'den dar ekranda geçerlidir."],
            [c, "Bu 900 ve üstünde geçerlidir."],
          ],
        };
      },
      (r) => {
        const b = int(r, 18, 22);
        const c = int(r, 24, 30);
        return {
          s: "Sorguların sırası ters. Pencere 1000 piksel; yazı boyutu kaç pikseldir?",
          html: "<p>Metin</p>",
          css: `@media (min-width: 900px) {\n  p {\n    font-size: ${c}px;\n  }\n}\n@media (min-width: 600px) {\n  p {\n    font-size: ${b}px;\n  }\n}`,
          a: "Yazı boyutu (piksel)",
          o: ["p", "font-size", b, 1000],
          n: `İki koşul da doğru ve puanlar eşit; sonra yazılan ${b} geçerlidir.`,
          i: "Eşit puanda hangisi kazanır?",
          t: [[c, "Bu kural önce yazıldığı için geçilir."]],
        };
      },
      (r) => {
        const g = pick(r, [375, 600, 800]);
        const n = g >= 600 ? 2 : 1;
        const h = int(r, 3, 8) * 10;
        return {
          s: `Pencere ${g} piksel. Izgara kaç piksel yüksektir?`,
          html: '<div class="k"><b>1</b><b>2</b><b>3</b><b>4</b></div>',
          css: `.k {\n  display: grid;\n}\nb {\n  height: ${h}px;\n}\n@media (min-width: 600px) {\n  .k {\n    grid-template-columns: 1fr 1fr;\n  }\n}`,
          a: "Yükseklik (piksel)",
          o: [".k", "h", (4 / n) * h, g],
          n: `${n} sütunda 4 öğe ${4 / n} satır eder: ${4 / n} × ${h} = ${(4 / n) * h}.`,
          i: "Bu genişlikte kaç sütun var?",
          t: [
            [n === 1 ? 2 * h : 4 * h, "Medya sorgusunun koşuluna yeniden bak."],
          ],
        };
      },
    ],
    bosluk: [
      bc(
        "600 pikselden geniş ekranda yazı 24 piksel olsun.",
        "<p>Metin</p>",
        "p {\n  font-size: 16px;\n}\n@media (___: 600px) {\n  p {\n    font-size: 24px;\n  }\n}",
        [["min-width"]],
        [["p", "font-size", "24px"]],
        "min-width “en az bu genişlikte” demektir.",
        "“En az genişlik”.",
      ),
      bc(
        "Geniş ekran sorgusunu aralık yazımıyla kur: genişlik 600 piksel ve üstü.",
        "<p>Metin</p>",
        "@media (width ___ 600px) {\n  p {\n    font-size: 30px;\n  }\n}",
        [[">="]],
        [["p", "font-size", "30px"]],
        "width >= 600px, min-width: 600px ile aynıdır.",
        "Büyük ya da eşit işareti.",
        [
          [
            0,
            ["<", ">"],
            "600 pikselin kendisi de kapsanmalı ve üstü istenmeli.",
          ],
        ],
      ),
      bc(
        "Düğme parmakla rahat basılsın: en az 44 piksel yüksek.",
        "<button>Ara</button>",
        "button {\n  ___: 44px;\n}",
        [["min-height"]],
        [
          ["button", "h", 44],
          ["button", "buyuyen", "evet"],
        ],
        "min-height, yazı büyürse düğmenin de büyümesine izin verir.",
        "“En az yükseklik”.",
        [[0, ["height"], "height sabittir; büyüyen yazı taşar."]],
      ),
    ],
    kaynaklar: [
      ogren("CSS_layout/Responsive_Design", "Uyarlanan tasarım"),
      ogren("CSS_layout/Media_queries", "Medya sorguları"),
    ],
  }),
  ders("w24-kapsayici-sorgulari", {
    neden:
      "Aynı kart ana bölümde geniş, kenar çubuğunda dar durur; ekran ise aynıdır. Medya sorgusu bunu göremez, kapsayıcı sorgusu görür.",
    nerede: "Yeniden kullanılan kart, pano kutusu, bileşen kitaplığı.",
    hedefler: [
      "Kapsayıcı tanımlar ve genişliğine göre kural yazar.",
      "Medya ve kapsayıcı sorgusu arasında seçim yapar.",
    ],
    on: ["w24-mobil-oncelikli"],
    sure: 30,
    zorluk: 4,
    giris: [
      ornek(
        "Aynı kart, iki yer",
        "Önce ölçülecek öğeye container-type: inline-size verilir. @container, sorguyu en yakın kapsayıcının iç genişliğine sorar. Aşağıda ekran aynı ama iki kart farklı görünür.",
        [
          '<div class="yer genis"><article class="kart a"><b>Kahve</b><p>Taze çekilmiş</p></article></div>\n<div class="yer dar"><article class="kart c"><b>Kahve</b><p>Taze çekilmiş</p></article></div>',
          ".yer {\n  container-type: inline-size;\n  margin-bottom: 10px;\n}\n.genis {\n  width: 500px;\n}\n.dar {\n  width: 200px;\n}\n.kart {\n  padding: 10px;\n  border: 1px solid;\n}\n@container (min-width: 400px) {\n  .kart {\n    display: flex;\n    gap: 16px;\n  }\n}",
        ],
        [
          [".a", "display", "flex"],
          [".c", "display", "block"],
        ],
      ),
      bolum(
        "Kendini sorgulayamaz",
        "Kural, kapsayıcının içindekilere uygulanır; kapsayıcının kendisine değil. Öyle olsaydı kural genişliği, genişlik kuralı değiştirir ve sonsuz döngü oluşurdu. Bu yüzden kartın dışına bir sarmalayıcı konur.",
      ),
      bolum(
        "Hangi sorgu?",
        "İkisi birbirinin yerine geçmez, birlikte kullanılır.",
        tablo(
          ["Soru", "Sorgu"],
          ["Sayfa kaç sütun olsun?", "@media"],
          ["Kart bu yerde nasıl dursun?", "@container"],
          ["Kullanıcı koyu tema mı istiyor?", "@media"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Kapsayıcı birimleri",
        "cqi, kapsayıcının iç genişliğinin yüzde biridir. vw pencereye, cqi kutuya bakar.",
        [
          '<div class="yer"><p>Başlık</p></div>',
          ".yer {\n  container-type: inline-size;\n  width: 400px;\n}\np {\n  font-size: 5cqi;\n}",
        ],
        [["p", "font-size", "20px"]],
      ),
      bolum(
        "Ad vermek",
        "İç içe kapsayıcılarda hangisinin sorulacağını adla söylersin: container: kart / inline-size; ardından @container kart (min-width: 400px). Ad yazılmazsa en yakın kapsayıcı kullanılır.",
      ),
    ],
    terimler: [
      [
        "kapsayıcı sorgusu",
        "container query",
        "Ekrana değil, kapsayıcının ölçüsüne bakan koşul.",
      ],
      [
        "kapsayıcı türü",
        "container-type",
        "Öğeyi ölçülebilir kapsayıcı yapan özellik.",
      ],
      ["kapsayıcı birimi", "cqi", "Kapsayıcı genişliğinin yüzde biri."],
    ],
    hatalar: [
      [
        "container-type yazmayı unutmak.",
        "Ölçülecek kapsayıcı bulunmaz; kural hiç uygulanmaz.",
        "Sarmalayıcıya container-type: inline-size ver.",
      ],
      [
        "Kuralı kapsayıcının kendisine yazmak.",
        "Kapsayıcı kendini sorgulayamaz; kural bir üst kapsayıcıya bakar.",
        "İçteki öğeyi seç.",
      ],
    ],
    gercek: [
      "Haber sitesinde aynı haber kartı manşette yatay, yan sütunda dikey durur; tek bileşen ve bir kapsayıcı sorgusu yeter.",
    ],
    kavram: [
      kv(
        "Kart, 1920 piksellik ekranda 220 piksellik yan sütunda duruyor. Dar görünümü ne seçtirir?",
        "@container",
        {
          "@media (max-width: 400px)": "Ekran 1920 piksel; koşul sağlanmaz.",
          "@supports": "Tarayıcı desteğini sorar.",
          "@layer": "Kural önceliğini düzenler.",
        },
        "Kapsayıcının genişliği 220'dir.",
        "Ekran mı dar, kutu mu?",
      ),
      kv(
        "container-type: inline-size hangi öğeye yazılır?",
        "Kartı saran öğeye",
        {
          "Değişecek öğeye": "Kapsayıcı kendini sorgulayamaz.",
          "Yalnız body'ye": "O zaman ekranı sormuş gibi olursun.",
          "Medya sorgusunun içine": "Gerek yoktur.",
        },
        "Ölçülen, içindekileri etkiler.",
        "Kim ölçülüyor, kim değişiyor?",
      ),
      kv(
        "Kapsayıcı 300 piksel. 10cqi kaç pikseldir?",
        "30",
        {
          10: "cqi yüzde birdir.",
          300: "Bu 100cqi'dir.",
          3: "Bu 1cqi'dir.",
        },
        "300'ün yüzde onu.",
        "Yüzdesini al.",
      ),
    ],
    olcu: [
      (r) => {
        const w = int(r, 20, 58) * 10;
        const a = int(r, 14, 18);
        const b = int(r, 20, 30);
        const s = w >= 400 ? b : a;
        return {
          s: "Paragrafın yazı boyutu kaç pikseldir? (Pencere 600 piksel.)",
          html: '<div class="y"><p>Metin</p></div>',
          css: `.y {\n  container-type: inline-size;\n  width: ${w}px;\n}\np {\n  font-size: ${a}px;\n}\n@container (min-width: 400px) {\n  p {\n    font-size: ${b}px;\n  }\n}`,
          a: "Yazı boyutu (piksel)",
          o: ["p", "font-size", s],
          n: `Kapsayıcı ${w} piksel; koşul ${w >= 400 ? "sağlanır" : "sağlanmaz"}: ${s}.`,
          i: "400'ü kapsayıcıyla karşılaştır, pencereyle değil.",
          t: [[s === a ? b : a, "Kapsayıcının genişliğine yeniden bak."]],
        };
      },
      (r) => {
        const w = int(r, 2, 5) * 100;
        const k = int(r, 2, 9) * 10;
        return {
          s: "Kutu kaç piksel genişliktedir?",
          html: '<div class="y"><div class="k"></div></div>',
          css: `.y {\n  container-type: inline-size;\n  width: ${w}px;\n}\n.k {\n  width: ${k}cqi;\n  height: 20px;\n}`,
          a: "Genişlik (piksel)",
          o: [".k", "g", (w * k) / 100],
          n: `${w} × ${k} ÷ 100 = ${(w * k) / 100}.`,
          i: "Kapsayıcının yüzdesini al.",
          t: [[6 * k, "Bu vw olsaydı (pencere 600) doğru olurdu."]],
        };
      },
      (r) => {
        const a = int(r, 25, 39) * 10;
        const b = int(r, 40, 58) * 10;
        return {
          s: "Aynı kart iki yerde duruyor; yalnız biri geniş görünümü (flex) alır. O kart kaç piksel genişliktedir?",
          html: '<div class="y bir"><div class="k">A</div></div>\n<div class="y iki"><div class="k">B</div></div>',
          css: `.y {\n  container-type: inline-size;\n}\n.bir {\n  width: ${a}px;\n}\n.iki {\n  width: ${b}px;\n}\n@container (min-width: 400px) {\n  .k {\n    display: flex;\n  }\n}`,
          a: "Geniş kartın genişliği (piksel)",
          o: [".iki .k", "g", b],
          n: `400 ve üstünde olan yalnız ikinci yerdir; kart ${b} pikseli doldurur.`,
          i: "Hangi kapsayıcı 400'den geniş?",
          t: [[a, "Bu kapsayıcı 400'den dar."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Sarmalayıcıyı ölçülebilir yap.",
        '<div class="y"><p>Metin</p></div>',
        ".y {\n  ___: inline-size;\n}\n@container (min-width: 400px) {\n  p {\n    font-size: 24px;\n  }\n}",
        [["container-type"]],
        [["p", "font-size", "24px"]],
        "container-type olmadan sorgunun bakacağı kapsayıcı yoktur.",
        "“Kapsayıcı” ve “tür”.",
        [
          [
            0,
            ["container"],
            "Kısa yazım önce ad ister: container: ad / inline-size.",
          ],
        ],
      ),
      bc(
        "Sorguyu ekrana değil kapsayıcıya sor.",
        '<div class="y"><p>Metin</p></div>',
        ".y {\n  container-type: inline-size;\n  width: 300px;\n}\np {\n  font-size: 16px;\n}\n@___ (min-width: 400px) {\n  p {\n    font-size: 24px;\n  }\n}",
        [["container"]],
        [["p", "font-size", "16px"]],
        "Kapsayıcı 300 piksel olduğu için kural uygulanmaz; @media yazılsaydı uygulanırdı.",
        "“Kapsayıcı” sözcüğünün İngilizcesi.",
        [
          [
            0,
            ["media"],
            "@media pencereye bakar; 600 piksellik pencerede kural uygulanırdı.",
          ],
        ],
      ),
      bc(
        "Kutu, kapsayıcısının yarısı genişliğinde olsun; kapsayıcı birimi kullan.",
        '<div class="y"><div class="k"></div></div>',
        ".y {\n  container-type: inline-size;\n  width: 400px;\n}\n.k {\n  width: 50___;\n  height: 10px;\n}",
        [["cqi", "cqw"]],
        [[".k", "g", 200]],
        "cqi ve cqw kapsayıcı genişliğinin yüzde biridir.",
        "container query inline.",
        [[0, ["vw"], "vw pencereye bakar."]],
      ),
    ],
    kaynaklar: [
      mdn(
        "Web/CSS/Guides/Containment/Container_queries",
        "Kapsayıcı sorguları",
      ),
      css("Properties/container-type", "container-type"),
    ],
  }),
);
