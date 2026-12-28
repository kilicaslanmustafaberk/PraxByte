/** W06 Duyarlı tasarım: esnek genişlik ve ekran sorguları. */
import { bolum, ders, dersler, ogren, pick, sayfa, tablo } from "./ortak.ts";
import { HESAPLANAN_OLCULER, RESIM_ORANI } from "./w06-ek.ts";

export const LESSONS = dersler(
  ders("w06-duyarli-tasarim", {
    neden:
      "Aynı sayfa 360 piksellik telefonda da 1920 piksellik ekranda da açılır. Sabit genişlik telefonda yana kaydırma ister.",
    nerede: "Bugün yayımlanan her sitede.",
    hedefler: [
      "Resim ve kapsayıcıyı ekrana sığdırır.",
      "Ekran sorgusuyla yerleşimi değiştirir.",
    ],
    on: ["w05-grid"],
    sure: 35,
    zorluk: 3,
    giris: [
      sayfa(
        "Sabit değil, en çok",
        "width: 800px telefonda taşar. max-width: 800px ise “en çok 800, yer azsa daralt” demektir. Önizlemeyi telefon genişliğine alıp dene.",
        {
          html: '<div class="kap">\n  <h1>Gezi notları</h1>\n  <p>Bu bölüm geniş ekranda ortada durur, telefonda ekrana sığar.</p>\n</div>',
          css: "body {\n  margin: 0;\n}\n.kap {\n  box-sizing: border-box;\n  max-width: 500px;\n  margin: 0 auto;\n  padding: 16px;\n  background: #e4f0e2;\n}",
          ac: "css",
          genis: true,
        },
        [
          [".kap", "g", 500, 1280],
          [".kap", "g", 375, 375],
        ],
      ),
      sayfa(
        "Ekran sorgusu",
        [
          "@media içindeki kurallar yalnız koşul doğruysa uygulanır. (min-width: 600px), “ekran en az 600 piksel ise” demektir.",
          "Önce telefon için yaz, sonra geniş ekranda ekle. Buna önce mobil (mobile first) denir: küçük ekranın kuralları daha yalındır.",
        ],
        {
          html: '<div class="liste">\n  <div class="k">1</div>\n  <div class="k">2</div>\n  <div class="k">3</div>\n</div>',
          css: "body {\n  margin: 0;\n}\n.liste {\n  display: grid;\n}\n.k {\n  height: 50px;\n  border: 1px solid #1a5aa8;\n  box-sizing: border-box;\n}\n@media (min-width: 600px) {\n  .liste {\n    grid-template-columns: repeat(3, 1fr);\n  }\n}",
          ac: "css",
          genis: true,
        },
        [
          [".k", "g", 375, 375],
          [".k", "g", 256, 768],
        ],
      ),
      sayfa(
        "Resmi sığdırmak",
        "max-width: 100% resmi kabından taşırmaz. height: auto oranını korur; yoksa resim oranı bozuk görünür.",
        {
          html: '<img src="deniz.svg" alt="Denizde yelkenli" width="800" height="500">',
          css: "body {\n  margin: 0;\n}\nimg {\n  max-width: 100%;\n  height: auto;\n}",
          ac: "css",
          genis: true,
        },
        [
          ["img", "g", 375, 375],
          ["img", "g", 800, 1280],
        ],
      ),
    ],
    ayrinti: [
      bolum(
        "viewport satırı",
        'head bölümünde <meta name="viewport" content="width=device-width, initial-scale=1"> yoksa telefon sayfayı geniş ekran gibi çizip küçültür; ekran sorguları beklediğin gibi çalışmaz.',
      ),
      bolum(
        "Kırılma noktası nasıl seçilir?",
        "Belirli telefon modellerine göre değil, içeriğe göre seç. Önizlemeyi yavaşça daralt; yerleşimin bozulduğu genişlik doğru kırılma noktasıdır.",
        tablo(
          ["Koşul", "Ne zaman doğru?"],
          ["(min-width: 600px)", "600 piksel ve üstü"],
          ["(max-width: 599px)", "599 piksel ve altı"],
          [
            "(prefers-reduced-motion: reduce)",
            "Kullanıcı az hareket istediğinde",
          ],
          ["(prefers-color-scheme: dark)", "Kullanıcı koyu görünüm seçtiğinde"],
        ),
      ),
      sayfa(
        "Dokunma alanı",
        "Parmak fare imlecinden kalındır. Telefonda düğmelerin en az 44 piksel yüksek olması yanlış dokunmayı azaltır.",
        {
          html: "<button>Öde</button>",
          css: "button {\n  min-height: 44px;\n  padding: 0 20px;\n}",
          ac: "css",
        },
        [["button", "h", 44]],
      ),
    ],
    terimler: [
      [
        "duyarlı tasarım",
        "responsive design",
        "Sayfanın ekran genişliğine uymasını sağlayan yaklaşım.",
      ],
      [
        "ekran sorgusu",
        "media query",
        "Ekranın özelliğine göre CSS uygulayan @media kuralı.",
      ],
      ["kırılma noktası", "breakpoint", "Yerleşimin değiştiği genişlik."],
      [
        "önce mobil",
        "mobile first",
        "Önce küçük ekranı yazıp geniş ekranda ekleme yapmak.",
      ],
    ],
    hatalar: [
      [
        "Kapsayıcıya width: 1200px yazmak.",
        "Telefonda sayfa yana kayar.",
        "max-width: 1200px kullan.",
      ],
      [
        "Ekran sorgusunu ana kuraldan önce yazmak.",
        "Aynı güçteki sonraki kural onu ezer.",
        "@media bloklarını ilgili kuraldan sonra koy.",
      ],
    ],
    gercek: [
      "Site ziyaretlerinin büyük bölümü telefondan gelir; tasarımcılar bu yüzden çizime dar ekrandan başlar.",
    ],
    kavram: [
      {
        s: "Kapsayıcı geniş ekranda en çok 900 piksel olsun, telefonda daralsın. Hangisi?",
        d: "max-width: 900px",
        y: {
          "width: 900px": "Telefonda taşar.",
          "min-width: 900px": "En az 900 olur; telefonda taşar.",
          "height: 900px": "Yüksekliği belirler.",
        },
        n: "max-width üst sınırdır; yer azsa öğe daralır.",
        i: "“En çok” sözünün karşılığı.",
      },
      {
        s: "(min-width: 768px) koşulu hangi ekranda doğrudur?",
        d: "1024 piksel genişliğinde",
        y: {
          "375 piksel genişliğinde": "768'den küçük.",
          "767 piksel genişliğinde": "Bir piksel eksik.",
          "Yalnız tam 768 pikselde":
            "min “en az” demektir; üstü de geçerlidir.",
        },
        n: "Koşul 768 ve üstünde doğrudur.",
        i: "En az 768.",
      },
      {
        s: "Resim daralınca oranı bozuk görünüyor. Ne eklenir?",
        k: 'img {\n  max-width: 100%;\n}\n\n<img src="deniz.svg" width="800" height="500">',
        d: "height: auto",
        y: {
          "width: 800px": "Resim yeniden taşar.",
          "display: none": "Resim gizlenir.",
          "max-height: 500px": "Yükseklik zaten 500; oran yine bozulur.",
        },
        n: "Genişlik daralırken yükseklik 500'de kalıyordu; auto oranı korur.",
        i: "Hangi boyut sabit kaldı?",
      },
    ],
    olcu: [
      (r) => {
        const w = pick(r, [320, 375, 500, 768]);
        return {
          s: `Sayfa ${w} piksel genişlikte. Kutu kaç piksel olur?`,
          html: '<div class="kap">İçerik</div>',
          css: "body {\n  margin: 0;\n}\n.kap {\n  max-width: 480px;\n}",
          a: "Genişlik (piksel)",
          o: [".kap", "g", Math.min(w, 480), w],
          n:
            w > 480
              ? "Yer var; üst sınır olan 480'de durur."
              : `Yer 480'den az; kutu ${w} piksele daralır.`,
          i: "480 ile sayfa genişliğinden küçük olanı seç.",
          t: [
            [
              Math.max(w, 480),
              "max-width üst sınırdır; kutu sayfadan ya da sınırdan geniş olamaz.",
            ],
          ],
        };
      },
      (r) => {
        const w = pick(r, [400, 700, 800]);
        const g = w >= 700;
        return {
          s: `Sayfa ${w} piksel genişlikte. Bir kutu kaç piksel genişlikte olur?`,
          html: '<div class="g">\n  <div class="k">1</div>\n  <div class="k">2</div>\n</div>',
          css: "body {\n  margin: 0;\n}\n.g {\n  display: grid;\n}\n@media (min-width: 700px) {\n  .g {\n    grid-template-columns: 1fr 1fr;\n  }\n}",
          a: "Genişlik (piksel)",
          o: [".k", "g", g ? w / 2 : w, w],
          n: g
            ? `${w} ≥ 700: iki sütun var, her biri ${w / 2}.`
            : `${w} < 700: koşul yanlış, tek sütun ${w}.`,
          i: "Önce koşulun doğru olup olmadığına bak.",
          t: [
            [
              g ? w : w / 2,
              g
                ? "Koşul doğru; iki sütun oluşur. min-width sınırı da içerir."
                : "Koşul yanlış; tek sütun kalır.",
            ],
          ],
        };
      },
      (r) => {
        const w = pick(r, [320, 400, 480]);
        return {
          s: `Sayfa ${w} piksel genişlikte. Resim kaç piksel yükseklikte görünür? (Asıl boyutu 800 × 500.)`,
          html: '<img src="deniz.svg" alt="Deniz" width="800" height="500">',
          css: "body {\n  margin: 0;\n}\nimg {\n  max-width: 100%;\n  height: auto;\n}",
          a: "Yükseklik (piksel)",
          o: ["img", "h", (w * 5) / 8, w],
          n: `Genişlik ${w} olur; oran 8:5 korunur: ${w} × 5 ÷ 8 = ${(w * 5) / 8}.`,
          i: "Genişlik 800'den kaça indi? Yüksekliği de aynı oranda küçült.",
          t: [[500, "height: auto olduğu için yükseklik de küçülür."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Kural yalnız 600 piksel ve üstünde uygulansın.",
        alan: "css",
        yan: '<p class="a">Metin</p>',
        k: ".a {\n  font-size: 16px;\n}\n@media (___: 600px) {\n  .a {\n    font-size: 20px;\n  }\n}",
        a: [["min-width"]],
        o: [
          [".a", "font-size", "16px", 375],
          [".a", "font-size", "20px", 768],
        ],
        n: "min-width “en az bu genişlikte” demektir.",
        i: "En az = minimum.",
        t: [[0, ["max-width"], "Bu, 600 piksel ve altında uygulanır."]],
      },
      {
        s: "Resim kabından taşmasın.",
        alan: "css",
        yan: '<img src="dag.svg" alt="Dağ" width="900" height="600">',
        k: "body {\n  margin: 0;\n}\nimg {\n  ___: 100%;\n  height: auto;\n}",
        a: [["max-width"]],
        o: [
          ["img", "g", 375, 375],
          ["img", "g", 900, 1280],
        ],
        n: "max-width: 100% resmi büyütmez, yalnız gerektiğinde küçültür.",
        i: "En çok kabı kadar.",
        t: [
          [
            0,
            ["width"],
            "width: 100% küçük resmi de büyütür; geniş ekranda bulanıklaşır.",
          ],
        ],
      },
      {
        s: "Ekran sorgusunu başlatan sözcüğü yaz.",
        alan: "css",
        yan: '<div class="m">Menü</div>',
        k: "___ (max-width: 500px) {\n  .m {\n    display: none;\n  }\n}",
        a: [["@media"]],
        o: [
          [".m", "display", "none", 375],
          [".m", "display", "block", 768],
        ],
        n: "@media, koşullu kural bloğunu açar.",
        i: "@ işaretiyle başlar; “ortam” anlamına gelir.",
        t: [[0, ["media"], "@ işareti olmadan geçersizdir."]],
      },
    ],
    kaynaklar: [
      ogren("CSS_layout/Responsive_Design", "Duyarlı tasarım"),
      ogren("CSS_layout/Media_queries", "Ekran sorguları"),
    ],
  }),
  HESAPLANAN_OLCULER,
  RESIM_ORANI,
  ders("w06-gecis-ve-hareket", {
    neden:
      "Küçük bir geçiş, düğmenin tepki verdiğini hissettirir. Fazlası dikkati dağıtır, bazı kişilerde baş dönmesi yapar.",
    nerede: "Düğme tepkileri, açılan menüler, yükleniyor göstergeleri.",
    hedefler: [
      "transition ile yumuşak geçiş kurar.",
      "Az hareket isteyen kullanıcıya uyar.",
    ],
    on: ["w06-duyarli-tasarim"],
    sure: 25,
    zorluk: 2,
    giris: [
      sayfa(
        "Yumuşak geçiş",
        "transition hangi özelliğin ne kadar sürede değişeceğini söyler. Kural öğenin olağan hâline yazılır; böylece hem gidişte hem dönüşte çalışır. İşaretçiyi düğmenin üstüne getir.",
        {
          html: "<button>Sepete ekle</button>",
          css: "button {\n  padding: 10px 16px;\n  background: #e4f0e2;\n  transition: background 0.2s;\n}\nbutton:hover {\n  background: #9cc29a;\n}",
          ac: "css",
        },
        [["button", "transition-duration", "0.2s"]],
      ),
      sayfa(
        "Yerinden oynatmadan dönüştürmek",
        "transform öğeyi kaydırır (translate), büyütür (scale) ya da döndürür (rotate). Komşularının yeri değişmez; bu yüzden hareket akıcı olur.",
        {
          html: '<div class="k">Kart</div>\n<p>Komşu</p>',
          css: "body {\n  margin: 0;\n}\n.k {\n  width: 100px;\n  height: 50px;\n  background: #dfe8f5;\n  transform: translateX(40px);\n}",
          ac: "css",
        },
        [
          [".k", "x", 40],
          [".k", "g", 100],
        ],
      ),
      sayfa(
        "Az hareket isteyenler",
        "İşletim sisteminde hareketi azaltan bir ayar vardır. prefers-reduced-motion bu isteği CSS'ye bildirir; geçişleri kapatarak uy.",
        {
          html: '<div class="k">Kart</div>',
          css: ".k {\n  padding: 12px;\n  background: #fff3c4;\n  transition: transform 0.3s;\n}\n.k:hover {\n  transform: scale(1.1);\n}\n@media (prefers-reduced-motion: reduce) {\n  .k {\n    transition: none;\n  }\n}",
          ac: "css",
        },
        [[".k", "padding-left", "12px"]],
      ),
    ],
    ayrinti: [
      bolum(
        "Süre ne kadar olmalı?",
        "Düğme tepkisi için 0,1–0,2 saniye yeterlidir. Yarım saniyeyi aşan geçiş kullanıcıyı bekletir. Bilgi yalnız hareketle verilmemelidir.",
      ),
    ],
    terimler: [
      [
        "geçiş",
        "transition",
        "Bir özelliğin değerinin belirli sürede değişmesi.",
      ],
      ["dönüştürme", "transform", "Öğeyi kaydırma, büyütme ya da döndürme."],
      [
        "azaltılmış hareket",
        "reduced motion",
        "Kullanıcının daha az hareket istediğini bildiren ayar.",
      ],
    ],
    hatalar: [
      [
        "transition kuralını yalnız :hover içine yazmak.",
        "Üstüne gelince yumuşak, ayrılınca ani değişir.",
        "Öğenin olağan kuralına yaz.",
      ],
      [
        "Hareketi kapatmayan sayfa yapmak.",
        "Hareket bazı kişilerde baş dönmesi ve bulantı yapar.",
        "prefers-reduced-motion için geçişleri kapat.",
      ],
    ],
    gercek: [
      "Telefonların erişilebilirlik ayarlarındaki “hareketi azalt” seçeneği, siteler bu sorguyu kullandığında web'de de işe yarar.",
    ],
    kavram: [
      {
        s: "Renk hem üstüne gelince hem ayrılınca yumuşak değişsin. transition nereye yazılır?",
        d: "button { … } kuralına",
        y: {
          "button:hover { … } kuralına":
            "Yalnız gelişte yumuşak olur; ayrılınca kural kalkar.",
          "html öğesine": "transition kalıtılmaz.",
          "HTML'deki title niteliğine": "Nitelik geçiş tanımlamaz.",
        },
        n: "Olağan kural her iki yönde de geçerlidir.",
        i: "Ayrılınca hangi kural kalıyor?",
      },
      {
        s: "Öğeyi kaydırırken komşuların kıpırdamaması için hangisi uygundur?",
        d: "transform: translateX(20px)",
        y: {
          "margin-left: 20px": "Komşuların yerini de değiştirebilir.",
          "padding-left: 20px": "Kutuyu büyütür.",
          "width: calc(100% - 20px)": "Boyutu değiştirir, kaydırmaz.",
        },
        n: "transform yerleşimi yeniden hesaplatmaz.",
        i: "Yerleşimi değiştirmeyen özellik hangisi?",
      },
      {
        s: "prefers-reduced-motion: reduce neyi bildirir?",
        d: "Kullanıcının az hareket istediğini",
        y: {
          "Bilgisayarın yavaş olduğunu": "Hızla ilgisi yoktur; bir tercihtir.",
          "Pilin azaldığını": "Pil durumunu bildirmez.",
          "Ekranın küçük olduğunu":
            "Bunun için min-width gibi sorgular vardır.",
        },
        n: "İşletim sistemindeki ayardan gelir.",
        i: "“prefers” yeğler, ister demektir.",
      },
    ],
    olcu: [
      (r) => {
        const x = pick(r, [30, 50, 80]);
        const m = pick(r, [10, 20]);
        return {
          s: "Kutunun sol kenarı soldan kaç piksel uzakta görünür?",
          html: '<div class="k">Kutu</div>',
          css: `body {\n  margin: 0;\n}\n.k {\n  width: 100px;\n  margin-left: ${m}px;\n  transform: translateX(${x}px);\n}`,
          a: "Soldan uzaklık (piksel)",
          o: [".k", "x", m + x],
          n: `Kutu ${m} pikselde durur, ${x} piksel daha kayar: ${m + x}.`,
          i: "İki uzaklık toplanır.",
          t: [
            [m, "transform görünen yeri de kaydırır."],
            [x, "Dış boşluğu da ekle."],
          ],
        };
      },
      (r) => {
        const w = pick(r, [100, 200]);
        const s = pick(r, [1.5, 2, 0.5]);
        return {
          s: "Kutu ekranda kaç piksel genişlikte görünür?",
          html: '<div class="k">Kutu</div>',
          css: `.k {\n  width: ${w}px;\n  transform: scale(${s});\n}`,
          a: "Genişlik (piksel)",
          o: [".k", "g", w * s],
          n: `scale çarpandır: ${w} × ${s} = ${w * s}.`,
          i: "scale değeriyle çarp.",
          t: [[w, "scale görünen boyutu değiştirir."]],
        };
      },
      (r) => {
        const h = pick(r, [40, 60]);
        const y = pick(r, [20, 30]);
        return {
          s: "body'nin dış boşluğu 0. İkinci kutu üstten kaç piksel uzaktadır?",
          html: '<div class="k">1</div>\n<div id="iki">2</div>',
          css: `body {\n  margin: 0;\n}\n.k {\n  height: ${h}px;\n  transform: translateY(${y}px);\n}`,
          a: "Üstten uzaklık (piksel)",
          o: ["#iki", "y", h],
          n: `transform komşuyu itmez; ikinci kutu ${h} pikselde kalır.`,
          i: "transform komşuların yerini değiştirir mi?",
          t: [[h + y, "Yalnız ilk kutunun görüntüsü kaydı."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Arka plan 0,2 saniyede değişsin.",
        alan: "css",
        yan: "<button>Tamam</button>",
        k: "button {\n  ___: background 0.2s;\n}\nbutton:hover {\n  background: yellow;\n}",
        a: [["transition"]],
        o: [["button", "transition-duration", "0.2s"]],
        n: "transition, özelliği ve süreyi alır.",
        i: "“Geçiş” sözcüğünün İngilizcesi.",
        t: [
          [
            0,
            ["transform"],
            "transform öğeyi kaydırır ya da büyütür; süre vermez.",
          ],
        ],
      },
      {
        s: "Kutuyu görünürde 60 piksel sağa kaydır.",
        alan: "css",
        yan: '<div class="k">Kutu</div>',
        k: "body {\n  margin: 0;\n}\n.k {\n  transform: ___(60px);\n}",
        a: [["translateX", "translate"]],
        o: [[".k", "x", 60]],
        n: "translateX yatayda kaydırır.",
        i: "Kaydırma işlevi ve yatay eksenin harfi.",
        t: [
          [0, ["translateY"], "Y dikey eksendir."],
          [0, ["scale"], "scale büyütür."],
        ],
      },
      {
        s: "Az hareket isteyen kullanıcıda geçişi kapat.",
        alan: "css",
        yan: '<div class="k">Kart</div>',
        k: ".k {\n  transition: transform 0.3s;\n}\n@media (prefers-reduced-motion: ___) {\n  .k {\n    transition: none;\n  }\n}",
        a: [["reduce"]],
        o: [["html", "sorgu", "tanindi"]],
        n: "reduce, hareketin azaltılmasının istendiğini söyler.",
        i: "“Azalt” fiilinin İngilizcesi.",
        t: [
          [
            0,
            ["true", "none"],
            "Bu sorgunun değerleri reduce ve no-preference'tır.",
          ],
        ],
      },
    ],
    kaynaklar: [
      {
        title: "MDN: Geçişler",
        where: "Using_CSS_transitions",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Transitions/Using",
      },
      {
        title: "MDN: prefers-reduced-motion",
        where: "prefers-reduced-motion",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion",
      },
    ],
  }),
);
